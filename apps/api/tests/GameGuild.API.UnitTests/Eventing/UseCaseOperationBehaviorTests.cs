using System.Text.Json;
using System.Data.Common;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using GameGuild.API.Database;
using GameGuild.API.Eventing;
using GameGuild.Compliance.Audit;
using GameGuild.CQRS;
using GameGuild.Identity.Authentication;
using GameGuild.Identity.Context.Actors;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Tenants;
using Moq;

namespace GameGuild.API.UnitTests.Eventing;

public sealed class UseCaseOperationBehaviorTests
{
    [Fact]
    public async Task Handle_WhenCommandRuns_EstablishesAmbientOperationContext()
    {
        // Given
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out var tenantId, out var actorId);
        await using var context = new ApplicationDbContext(options, null, operationAccessor);
        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context,
            actorAccessor,
            operationAccessor);
        UseCaseOperationContext? observed = null;

        // When
        var response = await behavior.Handle(
            new TestMutationCommand(),
            async () =>
            {
                observed = operationAccessor.Current;
                context.Add(new Tenant
                {
                    Name = "Operation tenant",
                    Slug = $"operation-{Guid.NewGuid():N}",
                    AdminEmail = "admin@example.com"
                });
                await context.SaveChangesAsync();
                return true;
            },
            CancellationToken.None);

        // Then
        response.Should().BeTrue();
        observed.Should().NotBeNull();
        observed!.OperationCode.Should().Be("test-mutation");
        observed.CommandType.Should().Be(nameof(TestMutationCommand));
        observed.TenantId.Should().Be(tenantId);
        observed.ActorId.Should().Be(actorId);
        operationAccessor.Current.Should().BeNull();
        var operationEvent = await context.Set<OutboxMessage>().SingleAsync();
        operationEvent.EventName.Should().Be("platform.use-case-operation.occurred.v1");
        operationEvent.TenantId.Should().Be(tenantId);
        operationEvent.ActorId.Should().Be(actorId);
    }

    [Fact]
    public async Task Handle_WhenPermissionChanges_LogsBeforeAndAfterStateAfterSuccessfulCommand()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out var tenantId, out var actorId);
        var targetUserId = Guid.NewGuid();
        var auditService = new Mock<IAuditService>();
        auditService
            .Setup(service => service.LogAsync(It.IsAny<CreateAuditLogRequest>()))
            .Returns(Task.CompletedTask);
        var auditHook = new RecordingPermissionAuditHook();
        await using var context = new ApplicationDbContext(
            options,
            null,
            operationAccessor,
            auditService.Object,
            permissionAuditHooks: [auditHook]);

        context.Add(new TenantPermission
        {
            UserId = targetUserId,
            TenantId = tenantId,
            Permissions = ["project:read"],
            GrantedBy = actorId
        });
        await context.SaveChangesAsync();
        ((CreateAuditLogRequest)auditService.Invocations.Single().Arguments[0]!)
            .ActionType.Should().Be(AuditActionTypes.PermissionGranted);
        auditService.Invocations.Clear();
        auditHook.LastContext = null;

        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context,
            actorAccessor,
            operationAccessor);
        var auditWasWrittenBeforeHandlerReturned = false;

        var response = await behavior.Handle(
            new TestMutationCommand(),
            async () =>
            {
                var permission = await context.Set<TenantPermission>().SingleAsync();
                permission.Permissions = ["project:read", "project:write"];
                await context.SaveChangesAsync();
                auditWasWrittenBeforeHandlerReturned = auditService.Invocations.Count > 0;
                return true;
            },
            CancellationToken.None);

        response.Should().BeTrue();
        auditWasWrittenBeforeHandlerReturned.Should().BeFalse();
        var request = (CreateAuditLogRequest)auditService.Invocations.Single().Arguments[0]!;
        request.ActionType.Should().Be(AuditActionTypes.PermissionChanged);
        request.Category.Should().Be(AuditCategory.Permission);
        request.UserId.Should().Be(actorId);
        request.TenantId.Should().Be(tenantId);
        request.CorrelationId.Should().NotBeNullOrWhiteSpace();

        var metadata = JsonDocument.Parse(JsonSerializer.Serialize(request.Metadata)).RootElement;
        var change = metadata.GetProperty("Changes")[0];
        change.GetProperty("TargetUserId").GetGuid().Should().Be(targetUserId);
        change.GetProperty("BeforeState").GetString().Should().Contain("project:read").And.NotContain("project:write");
        change.GetProperty("AfterState").GetString().Should().Contain("project:read").And.Contain("project:write");
        auditHook.LastContext.Should().NotBeNull();
        auditHook.LastContext!.Changes.Should().ContainSingle();
        auditHook.LastContext.Changes[0].TargetUserId.Should().Be(targetUserId);
    }

    [Fact]
    public async Task Handle_WhenPermissionIsRevoked_LogsRevocationAction()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out var tenantId, out var actorId);
        var auditService = new Mock<IAuditService>();
        auditService
            .Setup(service => service.LogAsync(It.IsAny<CreateAuditLogRequest>()))
            .Returns(Task.CompletedTask);
        await using var context = new ApplicationDbContext(options, null, operationAccessor, auditService.Object);
        context.Add(new TenantPermission
        {
            UserId = Guid.NewGuid(),
            TenantId = tenantId,
            Permissions = ["project:read", "project:write"],
            GrantedBy = actorId
        });
        await context.SaveChangesAsync();
        auditService.Invocations.Clear();
        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context,
            actorAccessor,
            operationAccessor);

        var response = await behavior.Handle(
            new TestMutationCommand(),
            async () =>
            {
                var permission = await context.Set<TenantPermission>().SingleAsync();
                permission.Permissions = ["project:read"];
                await context.SaveChangesAsync();
                return true;
            },
            CancellationToken.None);

        response.Should().BeTrue();
        var request = (CreateAuditLogRequest)auditService.Invocations.Single().Arguments[0]!;
        request.ActionType.Should().Be(AuditActionTypes.PermissionRevoked);
    }

    [Fact]
    public async Task SaveChangesAsync_WhenRoleAssignmentChanges_LogsPermissionGrantAndRevocation()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var auditService = new Mock<IAuditService>();
        auditService
            .Setup(service => service.LogAsync(It.IsAny<CreateAuditLogRequest>()))
            .Returns(Task.CompletedTask);
        await using var context = new ApplicationDbContext(options, null, operationAccessor, auditService.Object);
        var tenantId = Guid.NewGuid();
        var targetUserId = Guid.NewGuid();
        var actorId = Guid.NewGuid();
        var role = new Role("auditable", "Auditable role", tenantId) { Id = Guid.NewGuid() };
        context.Add(role);
        await context.SaveChangesAsync();
        auditService.Invocations.Clear();

        role.Permissions = "[\"project:read\",\"project:write\"]";
        await context.SaveChangesAsync();
        auditService.Invocations.Clear();
        role.Permissions = "[\"project:read\"]";
        await context.SaveChangesAsync();
        ((CreateAuditLogRequest)auditService.Invocations.Single().Arguments[0]!)
            .ActionType.Should().Be(AuditActionTypes.PermissionRevoked);
        auditService.Invocations.Clear();

        var assignment = new UserRole(targetUserId, role.Id, actorId)
        {
            Id = Guid.NewGuid(),
            Role = role
        };
        context.Add(assignment);
        await context.SaveChangesAsync();

        var grantRequest = (CreateAuditLogRequest)auditService.Invocations.Single().Arguments[0]!;
        grantRequest.ActionType.Should().Be(AuditActionTypes.PermissionGranted);
        grantRequest.UserId.Should().Be(actorId);
        var grantMetadata = JsonDocument.Parse(JsonSerializer.Serialize(grantRequest.Metadata)).RootElement;
        grantMetadata.GetProperty("Changes")[0].GetProperty("TargetUserId").GetGuid().Should().Be(targetUserId);

        auditService.Invocations.Clear();
        context.Remove(assignment);
        await context.SaveChangesAsync();

        var revokeRequest = (CreateAuditLogRequest)auditService.Invocations.Single().Arguments[0]!;
        revokeRequest.ActionType.Should().Be(AuditActionTypes.PermissionRevoked);
        revokeRequest.UserId.Should().Be(actorId);
    }

    [Fact]
    public async Task SaveChangesAsync_WhenPermissionEntityIsExcluded_SkipsItsAuditRecord()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var auditService = new Mock<IAuditService>();
        auditService
            .Setup(service => service.LogAsync(It.IsAny<CreateAuditLogRequest>()))
            .Returns(Task.CompletedTask);
        await using var context = new ApplicationDbContext(
            options,
            null,
            operationAccessor,
            auditService.Object,
            permissionAuditOptions: Options.Create(new PermissionAuditOptions
            {
                ExcludedEntityTypes = new(StringComparer.OrdinalIgnoreCase) { nameof(TenantPermission) }
            }));

        context.Add(new TenantPermission
        {
            UserId = Guid.NewGuid(),
            TenantId = Guid.NewGuid(),
            Permissions = ["project:read"]
        });

        await context.SaveChangesAsync();

        (await context.Set<TenantPermission>().CountAsync()).Should().Be(1);
        auditService.Verify(service => service.LogAsync(It.IsAny<CreateAuditLogRequest>()), Times.Never);
    }

    [Fact]
    public async Task Handle_WhenCentralAuditServiceFails_KeepsSuccessfulPermissionMutation()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out var tenantId, out var actorId);
        var auditService = new Mock<IAuditService>();
        auditService
            .Setup(service => service.LogAsync(It.IsAny<CreateAuditLogRequest>()))
            .ThrowsAsync(new InvalidOperationException("Audit storage is unavailable"));
        var throwingHook = new ThrowingPermissionAuditHook();
        await using var context = new ApplicationDbContext(
            options,
            null,
            operationAccessor,
            auditService.Object,
            permissionAuditHooks: [throwingHook]);
        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context,
            actorAccessor,
            operationAccessor);

        var response = await behavior.Handle(
            new TestMutationCommand(),
            async () =>
            {
                context.Add(new TenantPermission
                {
                    UserId = Guid.NewGuid(),
                    TenantId = tenantId,
                    Permissions = ["project:read"],
                    GrantedBy = actorId
                });
                await context.SaveChangesAsync();
                return true;
            },
            CancellationToken.None);

        response.Should().BeTrue();
        (await context.Set<TenantPermission>().CountAsync()).Should().Be(1);
        auditService.Verify(service => service.LogAsync(It.IsAny<CreateAuditLogRequest>()), Times.Once);
        throwingHook.CallCount.Should().Be(1);
    }

    [Fact]
    public async Task Handle_WhenSuccessfulCommandDoesNotMutate_DoesNotInventAnOperationEvent()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out _, out _);
        await using var context = new ApplicationDbContext(options, null, operationAccessor);
        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context,
            actorAccessor,
            operationAccessor);

        var response = await behavior.Handle(
            new TestMutationCommand(),
            () => Task.FromResult(true),
            CancellationToken.None);

        response.Should().BeTrue();
        (await context.Set<OutboxMessage>().CountAsync()).Should().Be(0);
    }

    [Fact]
    public async Task Handle_WhenRelationalCommandRuns_UsesProviderExecutionStrategyAroundTransaction()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseSqlite("Data Source=:memory:")
            .ReplaceService<IExecutionStrategyFactory, CountingExecutionStrategyFactory>()
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out _, out _);
        await using var context = new ApplicationDbContext(options, null, operationAccessor);
        await context.Database.OpenConnectionAsync();
        CountingExecutionStrategyFactory.Reset();
        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context,
            actorAccessor,
            operationAccessor);

        var response = await behavior.Handle(
            new TestMutationCommand(),
            () => Task.FromResult(true),
            CancellationToken.None);

        response.Should().BeTrue();
        CountingExecutionStrategyFactory.CreateCount.Should().Be(1);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Handle_WhenRequestIsCanceled_RollsBackWithoutRequestTokenAndPreservesOriginalFailure(bool rollbackFails)
    {
        var rollback = new CancellationRollbackInterceptor(rollbackFails);
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseSqlite("Data Source=:memory:")
            .AddInterceptors(rollback)
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out var tenantId, out _);
        await using var context = new ApplicationDbContext(options, null, operationAccessor);
        await context.Database.OpenConnectionAsync();
        using var requestCancellation = new CancellationTokenSource();
        var original = new OperationCanceledException("The command was canceled during credential issuance.", requestCancellation.Token);
        UseCaseOperationContext? observed = null;
        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(context, actorAccessor, operationAccessor);

        Func<Task> act = async () => await behavior.Handle(new TestMutationCommand(), () =>
        {
            observed = operationAccessor.Current;
            observed!.MarkBusinessMutationObserved();
            context.Add(new TenantPermission { UserId = Guid.NewGuid(), TenantId = tenantId, Permissions = ["project:read"] });
            requestCancellation.Cancel();
            throw original;
        }, requestCancellation.Token);

        var failure = await act.Should().ThrowAsync<OperationCanceledException>();
        failure.Which.Should().BeSameAs(original);
        rollback.CallCount.Should().Be(1);
        rollback.RequestTokenWasPassed.Should().BeFalse();
        context.ChangeTracker.Entries().Should().BeEmpty();
        context.Database.CurrentTransaction.Should().BeNull();
        observed!.BusinessMutationObserved.Should().BeFalse();
        operationAccessor.Current.Should().BeNull();
    }

    private sealed class CancellationRollbackInterceptor(bool rollbackFails) : DbTransactionInterceptor
    {
        public int CallCount { get; private set; }
        public bool RequestTokenWasPassed { get; private set; }

        public override ValueTask<InterceptionResult> TransactionRollingBackAsync(DbTransaction transaction,
            TransactionEventData eventData, InterceptionResult result, CancellationToken cancellationToken = default)
        {
            ArgumentNullException.ThrowIfNull(transaction);
            ArgumentNullException.ThrowIfNull(eventData);
            CallCount++;
            RequestTokenWasPassed = cancellationToken.CanBeCanceled;
            cancellationToken.ThrowIfCancellationRequested();
            if (rollbackFails) { throw new InvalidOperationException("The rollback transport failed."); }
            return ValueTask.FromResult(result);
        }
    }

    private static ActorContextAccessor NewActorAccessor(out Guid tenantId, out Guid actorId)
    {
        tenantId = Guid.NewGuid();
        actorId = Guid.NewGuid();
        var accessor = new ActorContextAccessor();
        accessor.SetActorContext(ActorContextBuilder.ForUser(actorId).WithTenantId(tenantId).Build());
        return accessor;
    }

    [Fact]
    public async Task Handle_WhenNoCommandMayStart_AnswersBusyWithoutPreparingOrRunningTheCommand()
    {
        // Given the only turn is taken and nothing may wait
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out _, out _);
        await using var context = new ApplicationDbContext(options, null, operationAccessor);
        using var services = new ServiceCollection().BuildServiceProvider();
        using var scope = services.CreateScope();
        var admission = new CommandAdmission(1, new CommandAdmissionOptions { QueueWaitSeconds = 0 });
        using var taken = await admission.EnterAsync(CancellationToken.None);
        var preparation = new Mock<IPasswordHashPreparation>();
        preparation.Setup(item => item.CanPrepare(It.IsAny<object>())).Returns(true);
        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context,
            actorAccessor,
            operationAccessor,
            provider: scope.ServiceProvider,
            admission: admission,
            passwordPreparations: [preparation.Object]);
        var handlerRan = false;

        // When the command arrives
        var act = () => behavior.Handle(
            new TestMutationCommand(),
            () => { handlerRan = true; return Task.FromResult(true); },
            CancellationToken.None);

        // Then it is answered at once, and no password is hashed for a command that will not run
        (await act.Should().ThrowAsync<ServerBusyException>()).Which.RetryAfter.Should().Be(TimeSpan.FromSeconds(1));
        handlerRan.Should().BeFalse();
        preparation.Verify(item => item.PrepareAsync(It.IsAny<object>(), It.IsAny<CancellationToken>()), Times.Never);
        ReservedConnectionScope.IsInsideCommand.Should().BeFalse();
    }

    [Fact]
    public async Task Handle_BeforeTheCommandRuns_PreparesWhatNeedsNoTransaction()
    {
        // Given a preparation that remembers a value for the command
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out _, out _);
        await using var context = new ApplicationDbContext(options, null, operationAccessor);
        using var services = new ServiceCollection().BuildServiceProvider();
        using var scope = services.CreateScope();
        var hashes = new Dictionary<object, string>();
        var preparation = new Mock<IPasswordHashPreparation>();
        preparation.Setup(item => item.CanPrepare(It.IsAny<object>())).Returns(true);
        preparation.Setup(item => item.PrepareAsync(It.IsAny<object>(), It.IsAny<CancellationToken>()))
            .Callback<object, CancellationToken>((request, _) => hashes[request] = "prepared-hash")
            .Returns(ValueTask.CompletedTask);
        preparation.Setup(item => item.GetPreparedHash(It.IsAny<object>()))
            .Returns((object request) => hashes.TryGetValue(request, out var hash) ? hash : null);
        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context,
            actorAccessor,
            operationAccessor,
            provider: scope.ServiceProvider,
            passwordPreparations: [preparation.Object]);
        var request = new TestMutationCommand();
        string? hashSeenByTheCommand = null;

        // When the command runs
        var response = await behavior.Handle(
            request,
            () =>
            {
                // Its scope owns the transaction: scopes created under it are the reserved ones.
                ReservedConnectionScope.IsInsideCommand.Should().BeTrue();
                ReservedConnectionScope.IsNested(scope.ServiceProvider).Should().BeFalse();
                hashSeenByTheCommand = preparation.Object.GetPreparedHash(request);
                return Task.FromResult(true);
            },
            CancellationToken.None);

        // Then the command found the work done, once, and the flow is no longer inside a command
        response.Should().BeTrue();
        hashSeenByTheCommand.Should().Be("prepared-hash");
        preparation.Verify(item => item.PrepareAsync(request, It.IsAny<CancellationToken>()), Times.Once);
        ReservedConnectionScope.IsInsideCommand.Should().BeFalse();
    }

    [Fact]
    public async Task Handle_ForACommandSentFromInsideAnotherCommand_TakesNoSecondTurn()
    {
        // Given a single turn, taken by the command that is running
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out _, out _);
        await using var context = new ApplicationDbContext(options, null, operationAccessor);
        using var services = new ServiceCollection().BuildServiceProvider();
        using var scope = services.CreateScope();
        var admission = new CommandAdmission(1, new CommandAdmissionOptions { QueueWaitSeconds = 0 });
        var outer = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context, actorAccessor, operationAccessor, provider: scope.ServiceProvider, admission: admission);
        var inner = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context, actorAccessor, operationAccessor, provider: scope.ServiceProvider, admission: admission);

        // When the command sends another one
        var response = await outer.Handle(
            new TestMutationCommand(),
            () => inner.Handle(new TestMutationCommand(), () => Task.FromResult(true), CancellationToken.None),
            CancellationToken.None);

        // Then the inner command shares the turn of the outer one instead of waiting for it
        response.Should().BeTrue();
        admission.Snapshot().Available.Should().Be(1);
    }

    [Fact]
    public async Task Handle_ForACommandOfTheServerItself_WaitsForItsTurnInsteadOfAnsweringBusy()
    {
        // Given the only turn is taken, nothing may wait, and no request is being served
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out _, out _);
        await using var context = new ApplicationDbContext(options, null, operationAccessor);
        using var services = new ServiceCollection().BuildServiceProvider();
        using var scope = services.CreateScope();
        var admission = new CommandAdmission(1, new CommandAdmissionOptions { QueueWaitSeconds = 0 });
        var taken = await admission.EnterAsync(CancellationToken.None);
        var background = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context, actorAccessor, operationAccessor, provider: scope.ServiceProvider, admission: admission,
            httpContextAccessor: new HttpContextAccessor());

        // When a background service sends its command
        var handling = background.Handle(new TestMutationCommand(), () => Task.FromResult(true), CancellationToken.None);
        await Task.Delay(100);

        // Then it waits for the turn instead of failing with the load: its work is not lost
        handling.IsCompleted.Should().BeFalse();
        admission.Snapshot().Shed.Should().Be(0);
        taken.Dispose();
        (await handling).Should().BeTrue();
    }

    [Fact]
    public async Task Handle_ForACommandOfARequestThatCannotStart_MarksTheAnswerBeforeThrowing()
    {
        // Given the only turn is taken, nothing may wait, and a request is waiting for its command
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var operationAccessor = new UseCaseOperationContextAccessor();
        var actorAccessor = NewActorAccessor(out _, out _);
        await using var context = new ApplicationDbContext(options, null, operationAccessor);
        using var services = new ServiceCollection().BuildServiceProvider();
        using var scope = services.CreateScope();
        var admission = new CommandAdmission(1, new CommandAdmissionOptions { QueueWaitSeconds = 0 });
        using var taken = await admission.EnterAsync(CancellationToken.None);
        var accessor = new HttpContextAccessor { HttpContext = new DefaultHttpContext() };
        var behavior = new UseCaseOperationBehavior<TestMutationCommand, bool>(
            context, actorAccessor, operationAccessor, provider: scope.ServiceProvider, admission: admission,
            httpContextAccessor: accessor);

        // When its command arrives
        var act = () => behavior.Handle(new TestMutationCommand(), () => Task.FromResult(true), CancellationToken.None);

        // Then the request is answered busy, and its log tells a shed request from a failed one
        (await act.Should().ThrowAsync<ServerBusyException>()).Which.RetryAfter.Should().Be(TimeSpan.FromSeconds(1));
        accessor.HttpContext!.Response.StatusCode.Should().Be(StatusCodes.Status503ServiceUnavailable);
        accessor.HttpContext.Response.Headers.RetryAfter.ToString().Should().Be("1");
    }

    private sealed record TestMutationCommand : ICommand<bool>;

    private sealed class RecordingPermissionAuditHook : IPermissionAuditHook
    {
        public PermissionAuditHookContext? LastContext { get; set; }

        public Task OnPermissionChangesAuditedAsync(
            PermissionAuditHookContext context,
            CancellationToken cancellationToken = default)
        {
            LastContext = context;
            return Task.CompletedTask;
        }
    }

    private sealed class ThrowingPermissionAuditHook : IPermissionAuditHook
    {
        public int CallCount { get; private set; }

        public Task OnPermissionChangesAuditedAsync(
            PermissionAuditHookContext context,
            CancellationToken cancellationToken = default)
        {
            CallCount++;
            throw new InvalidOperationException("The custom audit hook failed");
        }
    }

    private sealed class CountingExecutionStrategyFactory(ExecutionStrategyDependencies dependencies)
        : IExecutionStrategyFactory
    {
        private static int _createCount;

        public static int CreateCount => _createCount;

        public static void Reset() => _createCount = 0;

        public IExecutionStrategy Create()
        {
            Interlocked.Increment(ref _createCount);
            return new NonRetryingExecutionStrategy(dependencies);
        }
    }
}
