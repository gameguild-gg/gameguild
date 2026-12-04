using System.Security.Claims;
using FluentAssertions;
using FluentValidation;
using GameGuild.CQRS;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Context.Actors;
using GameGuild.Learning.Assessments;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Abstractions;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using Xunit;

namespace GameGuild.Learning.Courses.UnitTests;

public sealed class CodingAssignmentEndpointsTests
{
    // ── (a) GET student view as enrolled → Public tests + Public files only ──────

    [Fact]
    public async Task GetPublicAsync_StripsPrivateTestsAndPrivateFiles()
    {
        await using var fixture = new ServiceFixture();
        var programId = Guid.NewGuid();
        var content = PersistCodingContent(fixture, programId, BuildFullContent());

        var result = await fixture.Service.GetPublicAsync(programId, content.Id, Guid.NewGuid());

        result.Should().NotBeNull();
        result!.Tests.Public.Should().HaveCount(2);
        result.Tests.Private.Should().BeEmpty();
        result.Data.Files.Should().NotContainKey("secret.cpp");
        result.Data.Files.Should().ContainKey("main.cpp");
    }

    [Fact]
    public async Task GetPublicAsync_PreservesProblemButNeverReturnsAuthorReferenceSolutions()
    {
        await using var fixture = new ServiceFixture();
        var programId = Guid.NewGuid();
        var body = BuildFullContent() with
        {
            Problem = new CodingProblem { Statement = "Print ok.", Examples = [], Constraints = [] },
            ValidationSolutions = [new CodingValidationSolution
            {
                Id = "reference", Name = "Reference", Role = "reference",
                Files = [new CodingSolutionFile { FileId = "main-file", Path = "main.cpp", Content = "SYNTHETIC-TEACHER-REFERENCE" }],
            }],
        };
        var content = PersistCodingContent(fixture, programId, body);
        var learner = await fixture.Service.GetPublicAsync(programId, content.Id, Guid.NewGuid());
        var author = await fixture.Service.GetFullAsync(programId, content.Id);
        learner!.Problem!.Statement.Should().Be("Print ok.");
        learner.ValidationSolutions.Should().BeNull();
        System.Text.Json.JsonSerializer.Serialize(learner).Should().NotContain("SYNTHETIC-TEACHER-REFERENCE");
        author!.ValidationSolutions.Should().ContainSingle();
    }

    // ── (c) GET full view returns everything ──────────────────────────────────────

    [Fact]
    public async Task GetFullAsync_ReturnsPrivateTestsAndFiles()
    {
        await using var fixture = new ServiceFixture();
        var programId = Guid.NewGuid();
        var content = PersistCodingContent(fixture, programId, BuildFullContent());

        var result = await fixture.Service.GetFullAsync(programId, content.Id);

        result.Should().NotBeNull();
        result!.Tests.Public.Should().HaveCount(2);
        result.Tests.Private.Should().HaveCount(1);
        result.Data.Files.Should().ContainKey("secret.cpp");
    }

    [Fact]
    public async Task GetFullAsync_WhenPersistedJsonIsMalformed_ReturnsNull()
    {
        await using var fixture = new ServiceFixture();
        var programId = Guid.NewGuid();
        var content = new ProgramContent
        {
            Id = Guid.NewGuid(),
            ProgramId = programId,
            Title = "Malformed coding assignment",
            Type = ProgramContentType.Code,
            JsonBody = "{",
        };
        fixture.Context.Set<ProgramContent>().Add(content);
        await fixture.Context.SaveChangesAsync();

        var result = await fixture.Service.GetFullAsync(programId, content.Id);

        result.Should().BeNull();
    }

    [Fact]
    public async Task GetFullAsync_WhenPersistedJsonIsBlank_ReturnsNull()
    {
        await using var fixture = new ServiceFixture();
        var programId = Guid.NewGuid();
        var content = new ProgramContent
        {
            Id = Guid.NewGuid(),
            ProgramId = programId,
            Title = "Blank coding assignment",
            Type = ProgramContentType.Code,
            JsonBody = "   ",
        };
        fixture.Context.Set<ProgramContent>().Add(content);
        await fixture.Context.SaveChangesAsync();

        var result = await fixture.Service.GetFullAsync(programId, content.Id);

        result.Should().BeNull();
    }

    // ── (e) PUT valid payload on null JsonBody → creates ─────────────────────────

    [Fact]
    public async Task UpsertAsync_OnNullJsonBody_CreatesAndPersists()
    {
        await using var fixture = new ServiceFixture();
        var programId = Guid.NewGuid();
        var content = new ProgramContent
        {
            ProgramId = programId,
            Title = "Coding",
            Type = ProgramContentType.Code,
            JsonBody = null,
            Version = 1,
        };
        fixture.Context.Set<ProgramContent>().Add(content);
        await fixture.Context.SaveChangesAsync();

        var body = BuildFullContent() with { Grading = new GradingConfig { MaxScore = 80 } };
        var result = await fixture.Service.UpsertAsync(programId, content.Id, body, Guid.NewGuid());

        result.IsSuccess.Should().BeTrue();
        await fixture.Context.Entry(content).ReloadAsync();
        content.JsonBody.Should().NotBeNull();
        var persisted = System.Text.Json.JsonSerializer.Deserialize<CodingAssignmentContent>(content.JsonBody!);
        persisted!.Grading.MaxScore.Should().Be(80);
    }

    // ── (f) PUT valid payload on existing JsonBody → replaces ────────────────────

    [Fact]
    public async Task UpsertAsync_OnExistingJsonBody_Replaces()
    {
        await using var fixture = new ServiceFixture();
        var programId = Guid.NewGuid();
        var content = PersistCodingContent(fixture, programId, BuildFullContent());

        var replacement = BuildFullContent() with
        {
            Grading = new GradingConfig { MaxScore = 50 }
        };
        var result = await fixture.Service.UpsertAsync(programId, content.Id, replacement, Guid.NewGuid());

        result.IsSuccess.Should().BeTrue();
        await fixture.Context.Entry(content).ReloadAsync();
        var persisted = System.Text.Json.JsonSerializer.Deserialize<CodingAssignmentContent>(content.JsonBody!);
        persisted!.Grading.MaxScore.Should().Be(50);
    }

    // ── (g) PUT with empty tests (open-ended assignment) → succeeds ──────────────

    [Fact]
    public async Task UpsertAsync_WithEmptyTests_Succeeds()
    {
        await using var fixture = new ServiceFixture();
        var programId = Guid.NewGuid();
        var content = PersistCodingContent(fixture, programId, BuildFullContent());

        var openEnded = BuildFullContent() with
        {
            Tests = new TestSuite { Public = new List<Test>(), Private = new List<Test>() }
        };

        var result = await fixture.Service.UpsertAsync(programId, content.Id, openEnded, Guid.NewGuid());

        result.IsSuccess.Should().BeTrue();
        await fixture.Context.Entry(content).ReloadAsync();
        var persisted = System.Text.Json.JsonSerializer.Deserialize<CodingAssignmentContent>(content.JsonBody!);
        persisted!.Tests.Public.Should().BeEmpty();
        persisted.Tests.Private.Should().BeEmpty();
    }

    // ── (h) PUT syncs Assessment.MaxScore via IAssessmentGradingSync ─

    [Fact]
    public async Task UpsertAsync_InvokesAssessmentGradingSync()
    {
        await using var fixture = new ServiceFixture();
        var programId = Guid.NewGuid();
        var content = PersistCodingContent(fixture, programId, BuildFullContent());

        var body = BuildFullContent() with
        {
            Grading = new GradingConfig { MaxScore = 90 }
        };

        await fixture.Service.UpsertAsync(programId, content.Id, body, Guid.NewGuid());

        fixture.GradingSyncMock.Verify(
            s => s.SyncAsync(content.Id, 90, It.IsAny<CancellationToken>()),
            Times.Once);
    }

    // ── (b) Student denied when not enrolled → controller returns Forbid ────────

    [Fact]
    public async Task GetCodingAssignmentPublic_NotEnrolled_ReturnsForbid()
    {
        var controller = await Task.FromResult(BuildController(
            out var programMock, out var codingMock,
            enrollProgress: false));
        programMock.Setup(s => s.GetUserProgressDtoAsync(It.IsAny<Guid>(), It.IsAny<Guid>()))
            .ReturnsAsync((UserProgressDto?)null);

        var result = await controller.GetCodingAssignmentPublic(Guid.NewGuid(), Guid.NewGuid());

        result.Result.Should().BeOfType<ForbidResult>();
        codingMock.Verify(s => s.GetPublicAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Theory]
    [InlineData("owner", true)]
    [InlineData("editor", true)]
    [InlineData("learner", false)]
    [InlineData("outsider", false)]
    [InlineData("publisher", false)]
    [InlineData("reviewer", false)]
    [InlineData("non-member-owner", false)]
    [InlineData("cross-tenant-owner", false)]
    [InlineData("cross-tenant-editor", false)]
    [InlineData("missing-tenant", false)]
    [InlineData("missing-course", false)]
    [InlineData("anonymous", false)]
    public async Task GetCodingAssignmentFull_UsesContextualAuthoringAccess(string persona, bool allowed)
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var course = new Program
        {
            Id = Guid.NewGuid(),
            TenantId = tenantId,
            CreatorId = persona.Contains("owner", StringComparison.Ordinal) ? userId : Guid.NewGuid(),
        };
        var actor = new ActorContext
        {
            ActorKind = persona == "anonymous" ? ActorKind.Anonymous : ActorKind.User,
            SubjectId = userId.ToString(),
            TenantId = persona == "missing-tenant" ? null
                : persona.StartsWith("cross-tenant", StringComparison.Ordinal) ? Guid.NewGuid() : tenantId,
            IsAuthenticated = persona != "anonymous",
            Roles = new HashSet<string> { "Member" },
            Permissions = new HashSet<string>(),
            TypedAttributes = ActorAttributes.Empty,
        };
        var actors = Mock.Of<IActorContextAccessor>(accessor => accessor.ActorContext == actor);
        var programs = new Mock<IProgramReadService>();
        programs.Setup(service => service.GetProgramByIdAsync(course.Id))
            .ReturnsAsync(persona == "missing-course" ? null : course);
        var memberships = new Mock<ICourseEnrollmentAccessReader>();
        memberships.Setup(service => service.HasActiveEnrollmentAsync(course.Id, userId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(persona == "learner");
        var permissions = new Mock<IPermissionQueryService>();
        permissions.Setup(service => service.IsUserInTenantAsync(userId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(persona != "non-member-owner");
        foreach (var capability in new[] { CourseCapability.Edit, CourseCapability.Publish, CourseCapability.StaffReview })
        {
            permissions.Setup(service => service.HasTenantPermissionAsync(
                    userId, tenantId, CoursePermissionNames.For(course.Id, capability), It.IsAny<CancellationToken>()))
                .ReturnsAsync(((persona is "editor" or "cross-tenant-editor") && capability == CourseCapability.Edit)
                    || (persona == "publisher" && capability == CourseCapability.Publish)
                    || (persona == "reviewer" && capability == CourseCapability.StaffReview));
        }
        var evaluator = new CourseAccessEvaluator(programs.Object, memberships.Object, actors, permissions.Object);
        using var services = new ServiceCollection()
            .AddSingleton<ICourseAccessEvaluator>(evaluator)
            .BuildServiceProvider();
        var controller = BuildController(out _, out var codingMock);
        controller.HttpContext.User = new ClaimsPrincipal(new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, userId.ToString())], "Test"));
        controller.HttpContext.RequestServices = services;
        controller.HttpContext.Request.RouteValues["programId"] = course.Id;
        var filterContext = new AuthorizationFilterContext(
            new ActionContext(controller.HttpContext, new RouteData(), new ActionDescriptor()), []);
        var attribute = typeof(ProgramContentController)
            .GetMethod(nameof(ProgramContentController.GetCodingAssignmentFull))!
            .GetCustomAttributes(typeof(RequireCourseCapabilityAttribute), true)
            .Cast<RequireCourseCapabilityAttribute>()
            .Should().ContainSingle().Subject;
        attribute.Capability.Should().Be(CourseCapability.Edit);
        attribute.RouteParameterName.Should().Be("programId");

        await attribute.OnAuthorizationAsync(filterContext);

        if (!allowed)
        {
            filterContext.Result.Should().BeOfType<ForbidResult>();
            codingMock.VerifyNoOtherCalls();
            if (persona.StartsWith("cross-tenant", StringComparison.Ordinal))
            {
                permissions.VerifyNoOtherCalls();
                memberships.VerifyNoOtherCalls();
            }
            return;
        }

        filterContext.Result.Should().BeNull();
        var contentId = Guid.NewGuid();
        var assignment = BuildFullContent();
        codingMock.Setup(service => service.GetFullAsync(course.Id, contentId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(assignment);
        var result = await controller.GetCodingAssignmentFull(course.Id, contentId);
        result.Result.Should().BeOfType<OkObjectResult>().Which.Value.Should().BeSameAs(assignment);
        assignment.Tests.Private.Should().NotBeEmpty();
        assignment.Data.Files.Should().ContainKey("secret.cpp");
    }

    [Fact]
    public async Task GetFullAsync_DoesNotReturnContentFromAnotherCourse()
    {
        await using var fixture = new ServiceFixture();
        var content = PersistCodingContent(fixture, Guid.NewGuid(), BuildFullContent());

        var result = await fixture.Service.GetFullAsync(Guid.NewGuid(), content.Id);

        result.Should().BeNull();
    }

    // ── fixtures & helpers ─────────────────────────────────────────────────────

    private static CodingAssignmentContent BuildFullContent() => new()
    {
        ExerciseType = "standard-io",
        Environment = new CodingEnvironment { Language = "cpp", Tools = "clang" },
        Data = new WorkspaceData
        {
            Files = new()
            {
                ["main.cpp"] = new() { Content = "int main(){}", Visibility = "Public", Modifiable = true },
                ["secret.cpp"] = new() { Content = "private", Visibility = "Private", Modifiable = false },
            }
        },
        Tests = new TestSuite
        {
            Public = new() { new StandardTest { Stdout = "ok" }, new StandardTest { Stdout = "ok2" } },
            Private = new() { new StandardTest { Stdout = "hidden" } }
        },
        Grading = new GradingConfig { MaxScore = 100 }
    };

    private static ProgramContent PersistCodingContent(ServiceFixture fixture, Guid programId, CodingAssignmentContent body)
    {
        var content = new ProgramContent
        {
            ProgramId = programId,
            Title = "Coding",
            Type = ProgramContentType.Code,
            JsonBody = System.Text.Json.JsonSerializer.Serialize(body),
            Version = 1,
        };
        fixture.Context.Set<ProgramContent>().Add(content);
        fixture.Context.SaveChanges();
        return content;
    }

    private static ProgramContentController BuildController(
        out Mock<IProgramCrudService> programMock,
        out Mock<ICodingAssignmentContentService> codingMock,
        bool enrollProgress = true,
        bool hasManagementAccess = false)
    {
        programMock = new Mock<IProgramCrudService>();
        codingMock = new Mock<ICodingAssignmentContentService>();
        var authorizationMock = new Mock<IAuthorizationService>();
        var contentMock = new Mock<IProgramContentService>();

        authorizationMock
            .Setup(service => service.AuthorizeAsync(
                It.IsAny<ClaimsPrincipal>(),
                It.IsAny<object>(),
                Policies.CourseContentLearner))
            .ReturnsAsync(enrollProgress ? AuthorizationResult.Success() : AuthorizationResult.Failed());
        authorizationMock
            .Setup(service => service.AuthorizeAsync(
                It.IsAny<ClaimsPrincipal>(),
                It.IsAny<object>(),
                Policies.CourseContentManage))
            .ReturnsAsync(hasManagementAccess ? AuthorizationResult.Success() : AuthorizationResult.Failed());

        var controller = new ProgramContentController(
            contentMock.Object,
             programMock.Object,
             codingMock.Object,
             authorizationMock.Object,
             [],
             [],
            Mock.Of<ILogger<ProgramContentController>>(),
             Mock.Of<ISender>());

        var userId = Guid.NewGuid();
        var identity = new ClaimsIdentity(new[]
        {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim("sub", userId.ToString()),
        }, "Test");

        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(identity),
            }
        };

        return controller;
    }

    private sealed class ServiceFixture : IAsyncDisposable
    {
        public CodingAssignmentTestContext Context { get; }
        public CodingAssignmentContentService Service { get; }
        public Mock<IAssessmentGradingSync> GradingSyncMock { get; } = new();

        public ServiceFixture()
        {
            var options = new DbContextOptionsBuilder<CodingAssignmentTestContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;
            Context = new CodingAssignmentTestContext(options);
            Service = new CodingAssignmentContentService(
                Context,
                new CodingAssignmentContentValidator(),
                GradingSyncMock.Object);
        }

        public ValueTask DisposeAsync() => Context.DisposeAsync();
    }

    private sealed class CodingAssignmentTestContext(DbContextOptions<CodingAssignmentTestContext> options)
        : DbContext(options), IApplicationDbContext
    {
        public DbSet<ProgramContent> ProgramContents => Set<ProgramContent>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<ProgramContent>(entity =>
            {
                entity.Ignore(c => c.Program);
                entity.Ignore(c => c.Parent);
                entity.Ignore(c => c.Children);
                entity.Ignore(c => c.ContentInteractions);
                entity.HasKey(c => c.Id);
            });
            base.OnModelCreating(modelBuilder);
        }

        public Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default)
            => throw new NotSupportedException();
    }
}
