using FluentAssertions;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Context.Actors;
using Moq;
using Xunit;

namespace GameGuild.Identity.Tenants.UnitTests.Services;

/// <summary>
///     Ownership/role semantics of the tenant administration gate (issue #1287 T1).
///     Tenancy model (TenantRole): Owner carries full control INCLUDING deletion;
///     Admin carries full management EXCEPT deletion; SystemAdmin administers any
///     tenant; everyone else — including ordinary members and non-members — is denied.
/// </summary>
public class TenantAdministrationGuardTests : IDisposable
{
    private readonly Mock<ITenantMemberRepository> _memberRepositoryMock = new();
    private readonly ActorContextAccessor _actorAccessor = new();
    private readonly TenantAdministrationGuard _guard;
    private readonly Guid _actorId = Guid.NewGuid();
    private readonly Guid _tenantId = Guid.NewGuid();

    public TenantAdministrationGuardTests()
    {
        _guard = new TenantAdministrationGuard(_actorAccessor, _memberRepositoryMock.Object);
    }

    public void Dispose() => _actorAccessor.ClearActorContext();

    [Fact]
    public async Task EnsureCanMutateAsync_AnonymousActor_Should_Throw()
    {
        // No actor scope set — the accessor reports Anonymous; the guard fails closed.
        var act = () => _guard.EnsureCanMutateAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>();
    }

    [Fact]
    public async Task EnsureCanPurgeAsync_AnonymousActor_Should_Throw()
    {
        var act = () => _guard.EnsureCanPurgeAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>();
    }

    [Fact]
    public async Task EnsureCanMutateAsync_NonMember_Should_Throw()
    {
        BeginScope(roles: []);
        SetupMembership(null);

        var act = () => _guard.EnsureCanMutateAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>(
            "an authenticated principal with no membership of the target tenant must not mutate it (the #1287 takeover class)");
    }

    [Theory]
    [InlineData("Member")]
    [InlineData("Moderator")]
    [InlineData("Guest")]
    public async Task EnsureCanMutateAsync_NonAdministrativeMember_Should_Throw(string role)
    {
        BeginScope(roles: []);
        SetupMembership(role);

        var act = () => _guard.EnsureCanMutateAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>(
            "ordinary members are not tenant administrators");
    }

    [Theory]
    [InlineData("Admin")]
    [InlineData("Owner")]
    [InlineData("TenantAdmin")]
    public async Task EnsureCanMutateAsync_AdministrativeMember_Should_BeAllowed(string role)
    {
        BeginScope(roles: []);
        SetupMembership(role);

        var act = () => _guard.EnsureCanMutateAsync(_tenantId);

        await act.Should().NotThrowAsync("active Owner/Admin memberships carry tenant management");
    }

    [Fact]
    public async Task EnsureCanMutateAsync_InactiveMembership_Should_Throw()
    {
        BeginScope(roles: []);
        SetupMembership("Admin", isActive: false);

        var act = () => _guard.EnsureCanMutateAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>("inactive memberships never confer authority");
    }

    [Fact]
    public async Task EnsureCanMutateAsync_SoftDeletedMembership_Should_Throw()
    {
        BeginScope(roles: []);
        var membership = new TenantMember
        {
            Id = Guid.NewGuid(),
            TenantId = _tenantId,
            UserId = _actorId,
            Role = "Admin",
            IsActive = true,
            DeletedAt = DateTime.UtcNow
        };
        _memberRepositoryMock
            .Setup(r => r.GetByUserAndTenantAsync(_actorId, _tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(membership);

        var act = () => _guard.EnsureCanMutateAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>();
    }

    [Fact]
    public async Task EnsureCanPurgeAsync_AdminMembership_Should_Throw()
    {
        // Tenancy model: "Administrator - Full management capabilities except tenant deletion".
        BeginScope(roles: []);
        SetupMembership("Admin");

        var act = () => _guard.EnsureCanPurgeAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>(
            "the Admin membership role explicitly excludes tenant deletion");
    }

    [Fact]
    public async Task EnsureCanPurgeAsync_OwnerMembership_Should_BeAllowed()
    {
        BeginScope(roles: []);
        SetupMembership("Owner");

        var act = () => _guard.EnsureCanPurgeAsync(_tenantId);

        await act.Should().NotThrowAsync("the Owner membership carries deletion rights");
    }

    [Fact]
    public async Task EnsureCanMutateAsync_SystemAdminRole_Should_BeAllowedWithoutMembership()
    {
        BeginScope(roles: ["SystemAdmin"]);
        _memberRepositoryMock
            .Setup(r => r.GetByUserAndTenantAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember?)null);

        var act = () => _guard.EnsureCanMutateAsync(_tenantId);

        await act.Should().NotThrowAsync("platform administrators administer any tenant");
    }

    [Fact]
    public async Task EnsureCanPurgeAsync_SystemAdminRole_Should_BeAllowedWithoutMembership()
    {
        BeginScope(roles: ["SystemAdmin"]);
        _memberRepositoryMock
            .Setup(r => r.GetByUserAndTenantAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember?)null);

        var act = () => _guard.EnsureCanPurgeAsync(_tenantId);

        await act.Should().NotThrowAsync();
    }

    [Fact]
    public async Task EnsureCanPurgeAsync_NonMember_Should_Throw()
    {
        BeginScope(roles: []);
        SetupMembership(null);

        var act = () => _guard.EnsureCanPurgeAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>();
    }

    [Fact]
    public async Task EnsureCanPurgeAsync_UnresolvableSubjectIdentity_Should_Throw()
    {
        // Authenticated actor whose subject cannot be parsed as a user id.
        _actorAccessor.SetActorContext(new ActorContext
        {
            ActorKind = ActorKind.Service,
            SubjectId = "not-a-guid",
            Roles = new HashSet<string>(),
            Permissions = new HashSet<string>(),
            IsAuthenticated = true
        });

        var act = () => _guard.EnsureCanPurgeAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>();
    }

    // ── Members management tier (issue #294 parity, mirrors CanManageTenant) ──

    [Fact]
    public async Task EnsureCanManageMembersAsync_AnonymousActor_Should_Throw()
    {
        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>();
    }

    [Fact]
    public async Task EnsureCanManageMembersAsync_NonMember_Should_Throw()
    {
        BeginScope(roles: [], tenantId: Guid.NewGuid());

        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>(
            "membership changes to a tenant the actor does not manage are the same takeover class as the #1287 lifecycle gap");
    }

    [Theory]
    [InlineData("Member")]
    [InlineData("Moderator")]
    [InlineData("Guest")]
    public async Task EnsureCanManageMembersAsync_RegularMemberOfTargetTenant_Should_Throw(string role)
    {
        BeginScope(roles: [role]);

        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>(
            "ordinary members never manage the tenant's electorate");
    }

    [Theory]
    [InlineData("Owner")]
    [InlineData("Admin")]
    [InlineData("TenantAdmin")]
    public async Task EnsureCanManageMembersAsync_TenantAdministratorOfTargetTenant_Should_BeAllowed(string role)
    {
        BeginScope(roles: [role]);

        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId);

        await act.Should().NotThrowAsync("administrative standing within the target tenant carries member management");
    }

    [Fact]
    public async Task EnsureCanManageMembersAsync_DelegatedMembersManagePermission_Should_BeAllowed()
    {
        // Issue #294 parity: members:manage is delegable per tenant, so a manager who
        // holds only the grant (no administrative role) manages their own tenant's
        // members — exactly what UserMembershipsController accepts at the HTTP boundary.
        BeginScope(roles: ["Member"], permissions: [ManageMembersPermission.Keys.Manage]);

        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId);

        await act.Should().NotThrowAsync("a delegated members:manage grant within the target tenant manages its members");
    }

    [Fact]
    public async Task EnsureCanManageMembersAsync_DelegatedPermissionForAnotherTenant_Should_Throw()
    {
        // The permission set is scoped to the actor's resolved tenant context: a grant
        // held in another tenant never reaches across (fail closed).
        BeginScope(roles: ["Member"], permissions: [ManageMembersPermission.Keys.Manage], tenantId: Guid.NewGuid());

        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId);

        await act.Should().ThrowAsync<AccessDeniedException>();
    }

    [Fact]
    public async Task EnsureCanManageMembersAsync_SystemAdmin_Should_BeAllowedWithoutMembership()
    {
        BeginScope(roles: ["SystemAdmin"], tenantId: Guid.NewGuid());

        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId);

        await act.Should().NotThrowAsync("platform administrators administer any tenant");
    }

    [Fact]
    public async Task EnsureCanManageMembersAsync_TenantAdminAssigningSystemAdmin_Should_Throw()
    {
        // Parity with UserMembershipsController.CanAssignRole: only platform
        // administration assigns the SystemAdmin membership role.
        BeginScope(roles: ["TenantAdmin"]);

        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId, "SystemAdmin");

        await act.Should().ThrowAsync<AccessDeniedException>("SystemAdmin is a platform role, not a tenant role");
    }

    [Fact]
    public async Task EnsureCanManageMembersAsync_SystemAdminAssigningSystemAdmin_Should_BeAllowed()
    {
        BeginScope(roles: ["SystemAdmin"], tenantId: Guid.NewGuid());

        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId, "SystemAdmin");

        await act.Should().NotThrowAsync();
    }

    [Fact]
    public async Task EnsureCanManageMembersAsync_DelegatedManagerAssigningRegularRole_Should_BeAllowed()
    {
        BeginScope(roles: ["Member"], permissions: [ManageMembersPermission.Keys.Manage]);

        var act = () => _guard.EnsureCanManageMembersAsync(_tenantId, "Moderator");

        await act.Should().NotThrowAsync();
    }

    // ── Invite actions (parity with CanUpdateInvite) ──────────────────────────

    [Fact]
    public async Task EnsureCanManageInviteAsync_InviteeAcceptingOwnInvite_Should_BeAllowed()
    {
        var inviteeId = Guid.NewGuid();
        BeginScope(roles: ["Member"], userId: inviteeId);

        var act = () => _guard.EnsureCanManageInviteAsync(_tenantId, inviteeId, TenantMemberInviteAction.Accept);

        await act.Should().NotThrowAsync("accepting an invite is self-service for the invited user");
    }

    [Fact]
    public async Task EnsureCanManageInviteAsync_AnotherRegularMemberAccepting_Should_Throw()
    {
        BeginScope(roles: ["Member"], userId: Guid.NewGuid());

        var act = () => _guard.EnsureCanManageInviteAsync(_tenantId, Guid.NewGuid(), TenantMemberInviteAction.Accept);

        await act.Should().ThrowAsync<AccessDeniedException>("only the invitee (or a manager) accepts an invite");
    }

    [Theory]
    [InlineData(TenantMemberInviteAction.Resend)]
    [InlineData(TenantMemberInviteAction.Cancel)]
    public async Task EnsureCanManageInviteAsync_InviteeResendingOrCancelling_Should_Throw(TenantMemberInviteAction action)
    {
        var inviteeId = Guid.NewGuid();
        BeginScope(roles: ["Member"], userId: inviteeId);

        var act = () => _guard.EnsureCanManageInviteAsync(_tenantId, inviteeId, action);

        await act.Should().ThrowAsync<AccessDeniedException>("Resend/Cancel are management actions, not self-service");
    }

    [Theory]
    [InlineData(TenantMemberInviteAction.Resend)]
    [InlineData(TenantMemberInviteAction.Cancel)]
    [InlineData(TenantMemberInviteAction.Accept)]
    public async Task EnsureCanManageInviteAsync_TenantAdminManagingInvite_Should_BeAllowed(TenantMemberInviteAction action)
    {
        BeginScope(roles: ["TenantAdmin"]);

        var act = () => _guard.EnsureCanManageInviteAsync(_tenantId, Guid.NewGuid(), action);

        await act.Should().NotThrowAsync();
    }

    [Fact]
    public async Task EnsureCanManageInviteAsync_AnonymousActor_Should_Throw()
    {
        var act = () => _guard.EnsureCanManageInviteAsync(_tenantId, Guid.NewGuid(), TenantMemberInviteAction.Accept);

        await act.Should().ThrowAsync<AccessDeniedException>();
    }

    private void BeginScope(string[] roles, Guid? tenantId = null, Guid? userId = null, IReadOnlyCollection<string>? permissions = null)
    {
        var builder = ActorContextBuilder.ForUser(userId ?? _actorId)
            .WithTenantId(tenantId ?? _tenantId)
            .WithRoles(roles);
        if (permissions is not null)
        {
            builder = builder.WithPermissions(permissions);
        }

        _actorAccessor.BeginActorContextScope(builder.Build());
    }

    private void SetupMembership(string? role, bool isActive = true)
    {
        var membership = role is null
            ? null
            : new TenantMember
            {
                Id = Guid.NewGuid(),
                TenantId = _tenantId,
                UserId = _actorId,
                Role = role,
                IsActive = isActive
            };
        _memberRepositoryMock
            .Setup(r => r.GetByUserAndTenantAsync(_actorId, _tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(membership);
    }
}
