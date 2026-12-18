using FluentAssertions;
using Moq;
using Xunit;

namespace GameGuild.Identity.Tenants.UnitTests.Commands;

/// <summary>
///     The self-service default-tenant seam: joins (or reactivates) the platform default
///     tenant membership with NO actor context — the default-tenant restriction is the
///     gate. Any non-default target fails closed.
/// </summary>
public sealed class AddDefaultTenantMemberCommandHandlerTests
{
    private readonly Mock<ITenantRepository> _tenantRepositoryMock = new();
    private readonly Mock<ITenantMemberRepository> _memberRepositoryMock = new();

    private AddDefaultTenantMemberCommandHandler CreateHandler() =>
        new(_tenantRepositoryMock.Object, _memberRepositoryMock.Object);

    [Fact]
    public async Task Handle_WhenTenantNotFound_ShouldReturnFailure()
    {
        var tenantId = Guid.NewGuid();
        _tenantRepositoryMock.Setup(r => r.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant?)null);

        var result = await CreateHandler().Handle(new AddDefaultTenantMemberCommand(tenantId, Guid.NewGuid()), CancellationToken.None);

        result.Success.Should().BeFalse();
        result.Message.Should().Contain("not found");
        _memberRepositoryMock.Verify(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task Handle_WhenTenantIsNotDefault_ShouldFailClosedWithoutAnActorContext()
    {
        var tenantId = Guid.NewGuid();
        _tenantRepositoryMock.Setup(r => r.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Tenant { Id = tenantId, Name = "Studio", Slug = "studio" });

        var act = () => CreateHandler().Handle(new AddDefaultTenantMemberCommand(tenantId, Guid.NewGuid()), CancellationToken.None);

        // No actor scope exists at all: the default-tenant restriction must refuse
        // regardless of who (or what process) sent the command.
        await act.Should().ThrowAsync<AccessDeniedException>();
        _memberRepositoryMock.Verify(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
        _memberRepositoryMock.Verify(r => r.UpdateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task Handle_OnDefaultTenantWithoutActorContext_ShouldCreateTheBaseMembership()
    {
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var tenant = new Tenant { Id = tenantId, Name = "GameGuild", Slug = "gameguild", IsDefault = true };
        TenantMember? capturedMember = null;
        _tenantRepositoryMock.Setup(r => r.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);
        _memberRepositoryMock
            .Setup(r => r.GetByUserAndTenantAsync(userId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember?)null);
        _memberRepositoryMock
            .Setup(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()))
            .Callback<TenantMember, CancellationToken>((member, _) => capturedMember = member)
            .ReturnsAsync((TenantMember member, CancellationToken _) => member);

        var result = await CreateHandler().Handle(new AddDefaultTenantMemberCommand(tenantId, userId), CancellationToken.None);

        result.Success.Should().BeTrue();
        result.Message.Should().Be("Member added successfully");
        result.MemberId.Should().Be(capturedMember!.Id);
        capturedMember.TenantId.Should().Be(tenantId);
        capturedMember.UserId.Should().Be(userId);
        capturedMember.Role.Should().Be("Member");
        capturedMember.IsActive.Should().BeTrue();
        capturedMember.Metadata.Should().BeNull("the default tenant ignores acceptance: base memberships are immediately active");
    }

    [Fact]
    public async Task Handle_WhenDefaultMembershipIsInactive_ShouldReactivateAndPreserveTheRole()
    {
        // The seam's role-preservation contract: a cancelled SystemAdmin is never
        // silently downgraded to Member when the lapsed default membership reactivates.
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var now = DateTime.UtcNow;
        var tenant = new Tenant { Id = tenantId, Name = "GameGuild", Slug = "gameguild", IsDefault = true };
        var member = new TenantMember
        {
            TenantId = tenantId,
            UserId = userId,
            Role = "SystemAdmin",
            IsActive = false,
            LeftAt = now,
            LeaveReason = "Invite cancelled",
            Metadata = TenantMemberInviteMetadata.CreatePending("admin@example.test", now, "member@example.test")
                .MarkCancelled(now)
                .ToJson()
        };
        _tenantRepositoryMock.Setup(r => r.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);
        _memberRepositoryMock
            .Setup(r => r.GetByUserAndTenantAsync(userId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);
        _memberRepositoryMock
            .Setup(r => r.UpdateAsync(member, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);

        var result = await CreateHandler().Handle(new AddDefaultTenantMemberCommand(tenantId, userId), CancellationToken.None);

        result.Success.Should().BeTrue();
        result.Message.Should().Be("Member reactivated successfully");
        member.IsActive.Should().BeTrue();
        member.Role.Should().Be("SystemAdmin", "reactivation must never downgrade an existing platform role");
        member.LeftAt.Should().BeNull();
        member.LeaveReason.Should().BeNull();
        TenantMemberInviteMetadata.FromJson(member.Metadata).InviteStatus
            .Should().Be(TenantMemberInviteStatuses.Accepted);
    }

    [Fact]
    public async Task Handle_WhenDefaultTenantMemberAlreadyActive_ShouldReconfirmWithoutDowngrade()
    {
        // On the default tenant the add core is idempotent: an already-active member is
        // re-confirmed (role preserved, no downgrade) instead of failing — exactly the
        // behavior the provisioner relied on with the manager-gated command.
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var tenant = new Tenant { Id = tenantId, Name = "GameGuild", Slug = "gameguild", IsDefault = true };
        var member = new TenantMember { TenantId = tenantId, UserId = userId, Role = "Moderator", IsActive = true };
        _tenantRepositoryMock.Setup(r => r.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);
        _memberRepositoryMock
            .Setup(r => r.GetByUserAndTenantAsync(userId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);
        _memberRepositoryMock
            .Setup(r => r.UpdateAsync(member, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);

        var result = await CreateHandler().Handle(new AddDefaultTenantMemberCommand(tenantId, userId), CancellationToken.None);

        result.Success.Should().BeTrue();
        result.Message.Should().Be("Member reactivated successfully");
        member.Role.Should().Be("Moderator", "an existing role is never overwritten by the seam");
        _memberRepositoryMock.Verify(r => r.UpdateAsync(member, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task Handle_WhenLapsedDefaultMembershipHasNoRole_ShouldReactivateWithTheBaseMemberRole()
    {
        // The seam takes no role from any sender, so a blank stored role can only come
        // out as the base member role — never as an administrative one.
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var tenant = new Tenant { Id = tenantId, Name = "GameGuild", Slug = "gameguild", IsDefault = true };
        var member = new TenantMember { TenantId = tenantId, UserId = userId, Role = " ", IsActive = false };
        _tenantRepositoryMock.Setup(r => r.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);
        _memberRepositoryMock
            .Setup(r => r.GetByUserAndTenantAsync(userId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);
        _memberRepositoryMock
            .Setup(r => r.UpdateAsync(member, It.IsAny<CancellationToken>()))
            .ReturnsAsync(member);

        var result = await CreateHandler().Handle(new AddDefaultTenantMemberCommand(tenantId, userId), CancellationToken.None);

        result.Success.Should().BeTrue();
        member.IsActive.Should().BeTrue();
        member.Role.Should().Be("Member");
    }

    [Fact]
    public async Task Handle_ShouldNeverQueueAnInviteEmail()
    {
        // The seam command carries no invite fields: the platform flow cannot create a
        // pending invite (RequiresAcceptance is forced off on the default tenant anyway).
        var tenantId = Guid.NewGuid();
        var userId = Guid.NewGuid();
        var tenant = new Tenant { Id = tenantId, Name = "GameGuild", Slug = "gameguild", IsDefault = true };
        TenantMember? capturedMember = null;
        _tenantRepositoryMock.Setup(r => r.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);
        _memberRepositoryMock
            .Setup(r => r.GetByUserAndTenantAsync(userId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantMember?)null);
        _memberRepositoryMock
            .Setup(r => r.CreateAsync(It.IsAny<TenantMember>(), It.IsAny<CancellationToken>()))
            .Callback<TenantMember, CancellationToken>((member, _) => capturedMember = member)
            .ReturnsAsync((TenantMember member, CancellationToken _) => member);

        await CreateHandler().Handle(new AddDefaultTenantMemberCommand(tenantId, userId), CancellationToken.None);

        capturedMember!.IntegrationEvents.Should().BeEmpty();
    }
}
