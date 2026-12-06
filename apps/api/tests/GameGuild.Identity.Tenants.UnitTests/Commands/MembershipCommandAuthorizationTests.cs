using FluentAssertions;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Authorization.Caching;
using GameGuild.Identity.Context.Actors;
using Microsoft.Extensions.Configuration;
using Moq;
using Xunit;

namespace GameGuild.Identity.Tenants.UnitTests.Commands;

/// <summary>
///     Handler-level authorization matrix for the five gated membership commands,
///     exercising the REAL <see cref="TenantAdministrationGuard"/> end to end (issue
///     parity with <see cref="UserMembershipsController"/>: the members:manage tier of
///     issue #294, evaluated against the TARGET tenant, fail closed).
/// </summary>
/// <remarks>
///     Every denial here must leave the repositories untouched — the gate runs before
///     any lookup or mutation, exactly like the lifecycle handlers of issue #1287 T1.
/// </remarks>
public sealed class MembershipCommandAuthorizationTests : IDisposable
{
    private static readonly string ManageMembers = ManageMembersPermission.Keys.Manage;

    private readonly Guid _tenantId = Guid.NewGuid();
    private readonly Guid _otherTenantId = Guid.NewGuid();
    private readonly Guid _actorId = Guid.NewGuid();

    private readonly Mock<ITenantRepository> _tenantRepository = new();
    private readonly Mock<ITenantMemberRepository> _memberRepository = new();
    private readonly Mock<ICacheInvalidationService> _cacheInvalidation = new();
    private readonly Mock<IUserAuthorizationTokenVersionService> _tokenVersions = new();
    private readonly ActorContextAccessor _actorAccessor = new();

    private TenantAdministrationGuard CreateGuard() => new(_actorAccessor, _memberRepository.Object);

    public void Dispose() => _actorAccessor.ClearActorContext();

    // ── actor scopes ──────────────────────────────────────────────────────────

    private void BeginScope(Guid? tenantId, string[] roles, Guid? userId = null, IReadOnlyCollection<string>? permissions = null)
    {
        var builder = ActorContextBuilder.ForUser(userId ?? _actorId)
            .WithTenantId(tenantId)
            .WithRoles(roles);
        if (permissions is not null)
        {
            builder = builder.WithPermissions(permissions);
        }

        _actorAccessor.BeginActorContextScope(builder.Build());
    }

    // ── AddTenantMemberCommand ─────────────────────────────────────────────────

    private AddTenantMemberCommandHandler CreateAddHandler(IConfiguration? configuration = null) =>
        new(_tenantRepository.Object, _memberRepository.Object, CreateGuard(), configuration);

    [Fact]
    public async Task AddMember_AnonymousActor_ShouldBeDeniedWithoutTouchingRepositories()
    {
        // No actor scope — the old handler performed no check at all.
        var act = () => CreateAddHandler().Handle(new AddTenantMemberCommand(_tenantId, Guid.NewGuid(), "Member"), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _tenantRepository.Verify(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
        _memberRepository.Verify(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
        _memberRepository.Verify(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task AddMember_AuthenticatedNonMemberOfTargetTenant_ShouldBeDenied()
    {
        BeginScope(_otherTenantId, roles: []);

        var act = () => CreateAddHandler().Handle(new AddTenantMemberCommand(_tenantId, Guid.NewGuid(), "Member"), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task AddMember_ActorWithoutResolvedStanding_ShouldBeDenied()
    {
        // A lapsed (inactive or soft-deleted) membership resolves to a context with no
        // administrative standing for the target tenant — fail closed, parity with the
        // controller rule.
        BeginScope(_tenantId, roles: []);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new TenantMember
            {
                Id = Guid.NewGuid(),
                TenantId = _tenantId,
                UserId = _actorId,
                Role = "Owner",
                IsActive = false,
                DeletedAt = DateTime.UtcNow
            });

        var act = () => CreateAddHandler().Handle(new AddTenantMemberCommand(_tenantId, Guid.NewGuid(), "Member"), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task AddMember_PlainMemberAddingAMember_ShouldNowBeDenied()
    {
        // Exactly the scenario the pre-gate code allowed: any in-process sender (here an
        // ordinary member of the target tenant) could grow the tenant's electorate.
        var adderId = Guid.NewGuid();
        BeginScope(_tenantId, roles: ["Member"], userId: adderId);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(adderId, _tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new TenantMember { TenantId = _tenantId, UserId = adderId, Role = "Member", IsActive = true });

        var act = () => CreateAddHandler().Handle(new AddTenantMemberCommand(_tenantId, Guid.NewGuid(), "Member"), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Theory]
    [InlineData("Owner")]
    [InlineData("Admin")]
    [InlineData("SystemAdmin")]
    public async Task AddMember_ManagerActingWithinTargetTenant_ShouldBeAllowed(string role)
    {
        var tenant = new Tenant { Id = _tenantId, Name = "Tenant", Slug = "tenant" };
        var newUserId = Guid.NewGuid();
        BeginScope(_tenantId, roles: [role]);
        _tenantRepository.Setup(r => r.GetByIdAsync(_tenantId, It.IsAny<CancellationToken>())).ReturnsAsync(tenant);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(newUserId, _tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember?)null);
        _memberRepository
            .Setup(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember member, CancellationToken _) => member);

        var result = await CreateAddHandler().Handle(new AddTenantMemberCommand(_tenantId, newUserId, "Member"), CancellationToken.None);

        result.Success.Should().BeTrue();
        _memberRepository.Verify(r => r.CreateAsync(It.Is<TenantMember>(member => member.UserId == newUserId), It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task AddMember_DelegatedMembersManageManager_ControllerPath_ShouldWorkEndToEnd()
    {
        // The controller accepts a manager whose authority is a delegated members:manage
        // grant (UserMembershipsControllerTests.DelegatedMemberManager_*); the handler
        // must accept exactly the same actor.
        var delegatedManagerId = Guid.NewGuid();
        var tenant = new Tenant { Id = _tenantId, Name = "Tenant", Slug = "tenant" };
        var newUserId = Guid.NewGuid();
        BeginScope(_tenantId, roles: ["Member"], userId: delegatedManagerId, permissions: [ManageMembers]);
        _tenantRepository.Setup(r => r.GetByIdAsync(_tenantId, It.IsAny<CancellationToken>())).ReturnsAsync(tenant);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(newUserId, _tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember?)null);
        _memberRepository
            .Setup(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember member, CancellationToken _) => member);

        var result = await CreateAddHandler().Handle(
            new AddTenantMemberCommand(_tenantId, newUserId, "Moderator", "manager@example.test", RequiresAcceptance: true, InviteeEmail: "invitee@example.test"),
            CancellationToken.None);

        result.Success.Should().BeTrue();
        _memberRepository.Verify(
            r => r.CreateAsync(It.Is<TenantMember>(member => member.Role == "Moderator"), It.IsAny<CancellationToken>()),
            Times.Once);
    }

    // ── UpdateTenantMemberRoleCommand ──────────────────────────────────────────

    private UpdateTenantMemberRoleCommandHandler CreateUpdateRoleHandler() =>
        new(_memberRepository.Object, _tenantRepository.Object, _cacheInvalidation.Object, _tokenVersions.Object, CreateGuard());

    [Fact]
    public async Task UpdateRole_AnonymousActor_ShouldBeDeniedWithoutTouchingRepositories()
    {
        var act = () => CreateUpdateRoleHandler().Handle(new UpdateTenantMemberRoleCommand(_tenantId, Guid.NewGuid(), "Admin"), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.GetByUserAndTenantAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
        _memberRepository.Verify(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task UpdateRole_RegularMemberOfTargetTenant_ShouldBeDenied()
    {
        BeginScope(_tenantId, roles: ["Member"]);

        var act = () => CreateUpdateRoleHandler().Handle(new UpdateTenantMemberRoleCommand(_tenantId, Guid.NewGuid(), "Admin"), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Theory]
    [InlineData("Owner")]
    [InlineData("Admin")]
    [InlineData("SystemAdmin")]
    public async Task UpdateRole_Manager_ShouldBeAllowed(string role)
    {
        var member = new TenantMember { TenantId = _tenantId, UserId = Guid.NewGuid(), Role = "Member" };
        BeginScope(_tenantId, roles: [role]);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(member.UserId, member.TenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);
        _memberRepository.Setup(r => r.UpdateAsync(member, It.IsAny<CancellationToken>())).ReturnsAsync(member);

        var result = await CreateUpdateRoleHandler().Handle(new UpdateTenantMemberRoleCommand(_tenantId, member.UserId, "Moderator"), CancellationToken.None);

        result.Success.Should().BeTrue();
        member.Role.Should().Be("Moderator");
    }

    [Fact]
    public async Task UpdateRole_TenantAdminAssigningSystemAdmin_ShouldBeDenied()
    {
        BeginScope(_tenantId, roles: ["TenantAdmin"]);

        var act = () => CreateUpdateRoleHandler().Handle(new UpdateTenantMemberRoleCommand(_tenantId, Guid.NewGuid(), "SystemAdmin"), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>(
            "only platform administration assigns the SystemAdmin membership role");
        _memberRepository.Verify(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task UpdateRole_SystemAdminAssigningSystemAdmin_ShouldBeAllowed()
    {
        var requestedTenant = new Tenant { Id = _tenantId, Name = "Tenant", Slug = "tenant" };
        var defaultTenant = new Tenant { Id = Guid.NewGuid(), Name = "GameGuild", Slug = "gameguild", IsDefault = true };
        var member = new TenantMember { TenantId = _tenantId, UserId = Guid.NewGuid(), Role = "Member", Tenant = requestedTenant };
        BeginScope(_otherTenantId, roles: ["SystemAdmin"]);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(member.UserId, member.TenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);
        _memberRepository.Setup(r => r.GetByUserIdAsync(member.UserId, true, It.IsAny<CancellationToken>()))
            .ReturnsAsync([member]);
        _tenantRepository.Setup(r => r.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync([requestedTenant, defaultTenant]);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantIncludingDeletedAsync(member.UserId, defaultTenant.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember?)null);
        _memberRepository
            .Setup(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember created, CancellationToken _) => created);
        _memberRepository.Setup(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember updated, CancellationToken _) => updated);

        var result = await CreateUpdateRoleHandler().Handle(new UpdateTenantMemberRoleCommand(_tenantId, member.UserId, "SystemAdmin"), CancellationToken.None);

        // Platform administration promotes into the default tenant (the handler's own
        // promotion contract); the regular membership of the requested tenant is untouched.
        result.Success.Should().BeTrue();
        member.Role.Should().Be("Member");
        _memberRepository.Verify(
            r => r.CreateAsync(It.Is<TenantMember>(created => created.TenantId == defaultTenant.Id && created.Role == "SystemAdmin"), It.IsAny<CancellationToken>()),
            Times.Once);
    }

    // ── SetTenantMembershipStatusCommand ───────────────────────────────────────

    private SetTenantMembershipStatusCommandHandler CreateSetStatusHandler() =>
        new(_memberRepository.Object, CreateGuard());

    [Fact]
    public async Task SetStatus_AnonymousActor_ShouldBeDeniedWithoutTouchingRepositories()
    {
        var act = () => CreateSetStatusHandler().Handle(new SetTenantMembershipStatusCommand(_tenantId, Guid.NewGuid(), false), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.GetByUserAndTenantAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
        _memberRepository.Verify(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task SetStatus_RegularMemberOfTargetTenant_ShouldBeDenied()
    {
        BeginScope(_tenantId, roles: ["Member"]);

        var act = () => CreateSetStatusHandler().Handle(new SetTenantMembershipStatusCommand(_tenantId, Guid.NewGuid(), false), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Theory]
    [InlineData("Owner")]
    [InlineData("Admin")]
    [InlineData("SystemAdmin")]
    public async Task SetStatus_Manager_ShouldBeAllowed(string role)
    {
        var member = new TenantMember { Id = Guid.NewGuid(), TenantId = _tenantId, UserId = Guid.NewGuid(), Role = "Member", IsActive = true };
        BeginScope(_tenantId, roles: [role]);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(member.UserId, member.TenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);
        _memberRepository.Setup(r => r.UpdateAsync(member, It.IsAny<CancellationToken>())).ReturnsAsync(member);

        var result = await CreateSetStatusHandler().Handle(new SetTenantMembershipStatusCommand(_tenantId, member.UserId, false, "Suspension"), CancellationToken.None);

        result.Success.Should().BeTrue();
        member.IsActive.Should().BeFalse();
    }

    [Fact]
    public async Task SetStatus_DelegatedMembersManageManager_ShouldBeAllowed()
    {
        var member = new TenantMember { Id = Guid.NewGuid(), TenantId = _tenantId, UserId = Guid.NewGuid(), Role = "Member", IsActive = false, LeftAt = DateTime.UtcNow };
        BeginScope(_tenantId, roles: ["Member"], permissions: [ManageMembers]);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(member.UserId, member.TenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);
        _memberRepository.Setup(r => r.UpdateAsync(member, It.IsAny<CancellationToken>())).ReturnsAsync(member);

        var result = await CreateSetStatusHandler().Handle(new SetTenantMembershipStatusCommand(_tenantId, member.UserId, true), CancellationToken.None);

        result.Success.Should().BeTrue();
        member.IsActive.Should().BeTrue();
    }

    // ── UpdateTenantMemberInviteCommand ────────────────────────────────────────

    private UpdateTenantMemberInviteCommandHandler CreateInviteHandler() =>
        new(_memberRepository.Object, CreateGuard());

    private TenantMember CreatePendingInvite(Guid? inviteeId = null) => new()
    {
        Id = Guid.NewGuid(),
        TenantId = _tenantId,
        UserId = inviteeId ?? Guid.NewGuid(),
        Role = "Member",
        IsActive = false,
        Tenant = new Tenant { Id = _tenantId, Name = "Tenant", Slug = "tenant" },
        Metadata = TenantMemberInviteMetadata
            .CreatePending("manager@example.test", DateTime.UtcNow, "invitee@example.test", "Invitee")
            .ToJson()
    };

    [Fact]
    public async Task Invite_InviteeAcceptingOwnInvite_ShouldBeAllowedWithoutManageStanding()
    {
        var inviteeId = Guid.NewGuid();
        var invite = CreatePendingInvite(inviteeId);
        BeginScope(_tenantId, roles: [], userId: inviteeId);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(invite.UserId, invite.TenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(invite);
        _memberRepository.Setup(r => r.UpdateAsync(invite, It.IsAny<CancellationToken>())).ReturnsAsync(invite);

        var result = await CreateInviteHandler().Handle(
            new UpdateTenantMemberInviteCommand(_tenantId, inviteeId, TenantMemberInviteAction.Accept),
            CancellationToken.None);

        result.Success.Should().BeTrue();
        invite.IsActive.Should().BeTrue();
        TenantMemberInviteMetadata.FromJson(invite.Metadata).InviteStatus.Should().Be(TenantMemberInviteStatuses.Accepted);
    }

    [Theory]
    [InlineData(TenantMemberInviteAction.Accept)]
    [InlineData(TenantMemberInviteAction.Resend)]
    [InlineData(TenantMemberInviteAction.Cancel)]
    public async Task Invite_AnotherRegularMember_ShouldBeDenied(TenantMemberInviteAction action)
    {
        var invite = CreatePendingInvite(Guid.NewGuid());
        BeginScope(_tenantId, roles: ["Member"]);

        var act = () => CreateInviteHandler().Handle(
            new UpdateTenantMemberInviteCommand(_tenantId, invite.UserId, action),
            CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.GetByUserAndTenantAsync(It.IsAny<Guid>(), It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
        _memberRepository.Verify(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task Invite_InviteeResendingOrCancelling_ShouldBeDenied()
    {
        var inviteeId = Guid.NewGuid();
        BeginScope(_tenantId, roles: [], userId: inviteeId);

        var resend = () => CreateInviteHandler().Handle(new UpdateTenantMemberInviteCommand(_tenantId, inviteeId, TenantMemberInviteAction.Resend), CancellationToken.None);
        var cancel = () => CreateInviteHandler().Handle(new UpdateTenantMemberInviteCommand(_tenantId, inviteeId, TenantMemberInviteAction.Cancel), CancellationToken.None);

        await resend.Should().ThrowAsync<AccessDeniedException>("self-service covers Accept only");
        await cancel.Should().ThrowAsync<AccessDeniedException>("self-service covers Accept only");
    }

    [Theory]
    [InlineData(TenantMemberInviteAction.Resend)]
    [InlineData(TenantMemberInviteAction.Cancel)]
    [InlineData(TenantMemberInviteAction.Accept)]
    public async Task Invite_TenantAdmin_ShouldBeAllowed(TenantMemberInviteAction action)
    {
        var invite = CreatePendingInvite();
        BeginScope(_tenantId, roles: ["TenantAdmin"]);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(invite.UserId, invite.TenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(invite);
        _memberRepository.Setup(r => r.UpdateAsync(invite, It.IsAny<CancellationToken>())).ReturnsAsync(invite);

        var result = await CreateInviteHandler().Handle(
            new UpdateTenantMemberInviteCommand(_tenantId, invite.UserId, action),
            CancellationToken.None);

        result.Success.Should().BeTrue();
    }

    [Fact]
    public async Task Invite_AnonymousActor_ShouldBeDenied()
    {
        var act = () => CreateInviteHandler().Handle(
            new UpdateTenantMemberInviteCommand(_tenantId, Guid.NewGuid(), TenantMemberInviteAction.Accept),
            CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    // ── RemoveTenantMemberCommand ──────────────────────────────────────────────

    private RemoveTenantMemberCommandHandler CreateRemoveHandler() =>
        new(_tenantRepository.Object, _memberRepository.Object, CreateGuard());

    [Fact]
    public async Task RemoveMember_AnonymousActor_ShouldBeDeniedWithoutTouchingRepositories()
    {
        var act = () => CreateRemoveHandler().Handle(new TestRemoveTenantMemberCommand(_tenantId, Guid.NewGuid()), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.DeleteAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task RemoveMember_RegularMemberOfTargetTenant_ShouldBeDenied()
    {
        BeginScope(_tenantId, roles: ["Member"]);

        var act = () => CreateRemoveHandler().Handle(new TestRemoveTenantMemberCommand(_tenantId, Guid.NewGuid()), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepository.Verify(r => r.DeleteAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Theory]
    [InlineData("Owner")]
    [InlineData("Admin")]
    [InlineData("SystemAdmin")]
    public async Task RemoveMember_Manager_ShouldBeAllowed(string role)
    {
        var tenant = new Tenant { Id = _tenantId, Name = "Tenant", Slug = "tenant" };
        var member = new TenantMember { Id = Guid.NewGuid(), TenantId = _tenantId, UserId = Guid.NewGuid(), Role = "Member", Tenant = tenant };
        BeginScope(_tenantId, roles: [role]);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(member.UserId, member.TenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);
        _tenantRepository.Setup(r => r.GetByIdAsync(_tenantId, It.IsAny<CancellationToken>())).ReturnsAsync(tenant);
        _memberRepository.Setup(r => r.DeleteAsync(member.Id, It.IsAny<CancellationToken>())).Returns(Task.CompletedTask);

        var result = await CreateRemoveHandler().Handle(new TestRemoveTenantMemberCommand(_tenantId, member.UserId), CancellationToken.None);

        result.Success.Should().BeTrue();
        _memberRepository.Verify(r => r.DeleteAsync(member.Id, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task RemoveMember_DelegatedMembersManageManager_ShouldBeAllowed()
    {
        var tenant = new Tenant { Id = _tenantId, Name = "Tenant", Slug = "tenant" };
        var member = new TenantMember { Id = Guid.NewGuid(), TenantId = _tenantId, UserId = Guid.NewGuid(), Role = "Member", Tenant = tenant };
        BeginScope(_tenantId, roles: ["Member"], permissions: [ManageMembers]);
        _memberRepository
            .Setup(r => r.GetByUserAndTenantAsync(member.UserId, member.TenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);
        _tenantRepository.Setup(r => r.GetByIdAsync(_tenantId, It.IsAny<CancellationToken>())).ReturnsAsync(tenant);
        _memberRepository.Setup(r => r.DeleteAsync(member.Id, It.IsAny<CancellationToken>())).Returns(Task.CompletedTask);

        var result = await CreateRemoveHandler().Handle(new TestRemoveTenantMemberCommand(_tenantId, member.UserId), CancellationToken.None);

        result.Success.Should().BeTrue();
    }

    private sealed record TestRemoveTenantMemberCommand(Guid TenantId, Guid UserId)
        : RemoveTenantMemberCommand(TenantId, UserId);
}
