using FluentAssertions;
using Moq;
using Xunit;

namespace GameGuild.Identity.Tenants.UnitTests.Commands;

public class BulkTenantsCommandHandlerTests
{
    [Fact]
    public async Task BulkActivate_Should_Count_Success_And_Failures()
    {
        var repo = new Mock<ITenantRepository>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid() };
        var activeTenant = new Tenant { Id = ids[1], Name = "Active", Slug = "active", IsActive = true };
        var inactiveTenant = new Tenant { Id = ids[2], Name = "Inactive", Slug = "inactive", IsActive = false };

        repo.SetupSequence(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant?)null)
            .ReturnsAsync(activeTenant)
            .ReturnsAsync(inactiveTenant);

        var handler = new BulkActivateTenantsCommandHandler(repo.Object, new AllowAllTenantAdministrationGuard());
        var result = await handler.Handle(new TestBulkActivateTenantsCommand(ids), CancellationToken.None);

        result.TotalRequested.Should().Be(3);
        result.SuccessfulOperations.Should().Be(2);
        result.FailedOperations.Should().Be(1);
        repo.Verify(r => r.UpdateAsync(inactiveTenant, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task BulkDeactivate_Should_Count_Success_And_Failures()
    {
        var repo = new Mock<ITenantRepository>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid() };
        var inactiveTenant = new Tenant { Id = ids[1], Name = "Inactive", Slug = "inactive", IsActive = false };
        var activeTenant = new Tenant { Id = ids[2], Name = "Active", Slug = "active", IsActive = true };

        repo.SetupSequence(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant?)null)
            .ReturnsAsync(inactiveTenant)
            .ReturnsAsync(activeTenant);

        var handler = new BulkDeactivateTenantsCommandHandler(repo.Object, new AllowAllTenantAdministrationGuard());
        var result = await handler.Handle(new TestBulkDeactivateTenantsCommand(ids), CancellationToken.None);

        result.TotalRequested.Should().Be(3);
        result.SuccessfulOperations.Should().Be(2);
        result.FailedOperations.Should().Be(1);
        repo.Verify(r => r.UpdateAsync(activeTenant, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task BulkArchive_Should_Count_Success_And_Failures()
    {
        var repo = new Mock<ITenantRepository>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid() };
        var archivedTenant = new Tenant { Id = ids[1], Name = "Archived", Slug = "archived", IsArchived = true };
        var activeTenant = new Tenant { Id = ids[2], Name = "Active", Slug = "active", IsArchived = false };

        repo.SetupSequence(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant?)null)
            .ReturnsAsync(archivedTenant)
            .ReturnsAsync(activeTenant);

        var handler = new BulkArchiveTenantsCommandHandler(repo.Object, new AllowAllTenantAdministrationGuard());
        var result = await handler.Handle(new TestBulkArchiveTenantsCommand(ids), CancellationToken.None);

        result.TotalRequested.Should().Be(3);
        result.SuccessfulOperations.Should().Be(2);
        result.FailedOperations.Should().Be(1);
        repo.Verify(r => r.UpdateAsync(activeTenant, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task BulkDelete_Should_Soft_Delete_When_Not_HardDelete()
    {
        var repo = new Mock<ITenantRepository>();
        var ids = new[] { Guid.NewGuid() };
        var tenant = new Tenant { Id = ids[0], Name = "Tenant", Slug = "tenant" };
        typeof(EntityBase).GetProperty(nameof(EntityBase.Version))!.SetValue(tenant, 1);

        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);

        var handler = new BulkDeleteTenantsCommandHandler(repo.Object, new AllowAllTenantAdministrationGuard());
        var result = await handler.Handle(new TestBulkDeleteTenantsCommand(ids, HardDelete: false), CancellationToken.None);

        result.SuccessfulOperations.Should().Be(1);
        repo.Verify(r => r.UpdateAsync(tenant, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task BulkDelete_Should_Hard_Delete_When_Configured()
    {
        var repo = new Mock<ITenantRepository>();
        var ids = new[] { Guid.NewGuid() };
        var tenant = new Tenant { Id = ids[0], Name = "Tenant", Slug = "tenant" };

        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);

        var handler = new BulkDeleteTenantsCommandHandler(repo.Object, new AllowAllTenantAdministrationGuard());
        var result = await handler.Handle(new TestBulkDeleteTenantsCommand(ids, HardDelete: true), CancellationToken.None);

        result.SuccessfulOperations.Should().Be(1);
        repo.Verify(r => r.DeleteAsync(tenant, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task BulkCreate_Should_Count_Success_UniqueConflicts_And_Exceptions()
    {
        var repo = new Mock<ITenantRepository>();
        var items = new[]
        {
            new BulkCreateTenantItem("Created", "created", "created@example.com", "created description"),
            new BulkCreateTenantItem("Duplicate", "duplicate", "duplicate@example.com"),
            new BulkCreateTenantItem("Broken", "broken", "broken@example.com")
        };
        Tenant? createdTenant = null;

        repo.Setup(r => r.IsSlugUniqueAsync("created", It.IsAny<Guid?>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        repo.Setup(r => r.IsSlugUniqueAsync("duplicate", It.IsAny<Guid?>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(false);
        repo.Setup(r => r.IsSlugUniqueAsync("broken", It.IsAny<Guid?>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        repo.Setup(r => r.CreateAsync(It.Is<Tenant>(tenant => tenant.Slug == "created"), It.IsAny<CancellationToken>()))
            .Callback<Tenant, CancellationToken>((tenant, _) => createdTenant = tenant)
            .ReturnsAsync((Tenant tenant, CancellationToken _) => tenant);
        repo.Setup(r => r.CreateAsync(It.Is<Tenant>(tenant => tenant.Slug == "broken"), It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("boom"));

        var handler = new BulkCreateTenantsCommandHandler(repo.Object);
        var result = await handler.Handle(new BulkCreateTenantsCommand(items), CancellationToken.None);

        result.TotalRequested.Should().Be(3);
        result.SuccessfulOperations.Should().Be(1);
        result.FailedOperations.Should().Be(2);
        result.Errors.Should().BeEmpty();
        createdTenant.Should().NotBeNull();
        createdTenant!.Name.Should().Be("Created");
        createdTenant.Description.Should().Be("created description");
        createdTenant.IsActive.Should().BeTrue();
    }

    [Fact]
    public async Task BulkPurge_Should_Count_Success_MissingTenants_And_Exceptions()
    {
        var repo = new Mock<ITenantRepository>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid() };
        var deletedTenant = new Tenant { Id = ids[1], Name = "Delete Me", Slug = "delete-me" };
        var brokenTenant = new Tenant { Id = ids[2], Name = "Broken", Slug = "broken" };

        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant?)null);
        repo.Setup(r => r.GetByIdAsync(ids[1], It.IsAny<CancellationToken>()))
            .ReturnsAsync(deletedTenant);
        repo.Setup(r => r.GetByIdAsync(ids[2], It.IsAny<CancellationToken>()))
            .ReturnsAsync(brokenTenant);
        repo.Setup(r => r.DeleteAsync(deletedTenant, It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask);
        repo.Setup(r => r.DeleteAsync(brokenTenant, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("boom"));

        var handler = new BulkPurgeTenantsCommandHandler(repo.Object, new AllowAllTenantAdministrationGuard());
        var result = await handler.Handle(new BulkPurgeTenantsCommand(ids), CancellationToken.None);

        result.TotalRequested.Should().Be(3);
        result.SuccessfulOperations.Should().Be(1);
        result.FailedOperations.Should().Be(2);

        // Issue #1468: every resolved target still reaches DeleteAsync(Tenant) — the
        // deletion contract (archived, no persisted active members) is enforced inside
        // the real repository, so a refusal surfaces here as a failed item.
        repo.Verify(r => r.DeleteAsync(deletedTenant, It.IsAny<CancellationToken>()), Times.Once);
        repo.Verify(r => r.DeleteAsync(brokenTenant, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task BulkUndelete_Should_Count_Success_MissingTenants_And_Exceptions()
    {
        var repo = new Mock<ITenantRepository>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid() };
        var alreadyActiveTenant = new Tenant { Id = ids[1], Name = "Active", Slug = "active" };
        var deletedTenant = new Tenant { Id = ids[2], Name = "Deleted", Slug = "deleted" };
        var brokenTenant = new Tenant { Id = ids[3], Name = "Broken", Slug = "broken" };
        typeof(EntityBase).GetProperty(nameof(EntityBase.Version))!.SetValue(deletedTenant, 1);
        typeof(EntityBase).GetProperty(nameof(EntityBase.Version))!.SetValue(brokenTenant, 1);
        deletedTenant.SoftDelete();
        brokenTenant.SoftDelete();

        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant?)null);
        repo.Setup(r => r.GetByIdAsync(ids[1], It.IsAny<CancellationToken>()))
            .ReturnsAsync(alreadyActiveTenant);
        repo.Setup(r => r.GetByIdAsync(ids[2], It.IsAny<CancellationToken>()))
            .ReturnsAsync(deletedTenant);
        repo.Setup(r => r.GetByIdAsync(ids[3], It.IsAny<CancellationToken>()))
            .ReturnsAsync(brokenTenant);
        repo.Setup(r => r.UpdateAsync(deletedTenant, It.IsAny<CancellationToken>()))
            .ReturnsAsync(deletedTenant);
        repo.Setup(r => r.UpdateAsync(brokenTenant, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("boom"));

        var handler = new BulkUndeleteTenantsCommandHandler(repo.Object, new AllowAllTenantAdministrationGuard());
        var result = await handler.Handle(new BulkUndeleteTenantsCommand(ids), CancellationToken.None);

        result.TotalRequested.Should().Be(4);
        result.SuccessfulOperations.Should().Be(2);
        result.FailedOperations.Should().Be(2);
        deletedTenant.IsDeleted.Should().BeFalse();
    }

    [Fact]
    public async Task BulkUpdate_Should_Count_Success_MissingTenants_And_Exceptions()
    {
        var repo = new Mock<ITenantRepository>();
        var existingTenant = new Tenant { Id = Guid.NewGuid(), Name = "Old", Slug = "old" };
        var brokenTenant = new Tenant { Id = Guid.NewGuid(), Name = "Broken", Slug = "broken" };
        var missingId = Guid.NewGuid();
        var updates = new[]
        {
            new BulkUpdateTenantItem(missingId, "Missing"),
            new BulkUpdateTenantItem(existingTenant.Id, "Updated", "updated description"),
            new BulkUpdateTenantItem(brokenTenant.Id, "Broken Updated")
        };

        repo.Setup(r => r.GetByIdAsync(missingId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant?)null);
        repo.Setup(r => r.GetByIdAsync(existingTenant.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(existingTenant);
        repo.Setup(r => r.GetByIdAsync(brokenTenant.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(brokenTenant);
        repo.Setup(r => r.UpdateAsync(existingTenant, It.IsAny<CancellationToken>()))
            .ReturnsAsync(existingTenant);
        repo.Setup(r => r.UpdateAsync(brokenTenant, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new InvalidOperationException("boom"));

        var handler = new BulkUpdateTenantsCommandHandler(repo.Object, new AllowAllTenantAdministrationGuard());
        var result = await handler.Handle(new BulkUpdateTenantsCommand(updates), CancellationToken.None);

        result.TotalRequested.Should().Be(3);
        result.SuccessfulOperations.Should().Be(1);
        result.FailedOperations.Should().Be(2);
        existingTenant.Name.Should().Be("Updated");
        existingTenant.Description.Should().Be("updated description");
    }

    // ── Guard consultation (issue #1287 T1): every bulk verb authorizes over every
    //    resolved target BEFORE the first mutation, in target order; a denial anywhere
    //    fails closed with nothing changed. Missing tenants never reach the guard. ──

    [Fact]
    public async Task BulkActivate_Should_ConsultTheMutationGuardForEveryResolvedTargetInOrder()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid(), Guid.NewGuid() };
        var first = new Tenant { Id = ids[1], Name = "First", Slug = "first" };
        var second = new Tenant { Id = ids[2], Name = "Second", Slug = "second" };
        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>())).ReturnsAsync((Tenant?)null);
        repo.Setup(r => r.GetByIdAsync(ids[1], It.IsAny<CancellationToken>())).ReturnsAsync(first);
        repo.Setup(r => r.GetByIdAsync(ids[2], It.IsAny<CancellationToken>())).ReturnsAsync(second);
        var sequence = new MockSequence();
        guard.InSequence(sequence).Setup(g => g.EnsureCanMutateAsync(first.Id, It.IsAny<CancellationToken>())).Returns(Task.CompletedTask);
        guard.InSequence(sequence).Setup(g => g.EnsureCanMutateAsync(second.Id, It.IsAny<CancellationToken>())).Returns(Task.CompletedTask);

        var handler = new BulkActivateTenantsCommandHandler(repo.Object, guard.Object);
        await handler.Handle(new TestBulkActivateTenantsCommand(ids), CancellationToken.None);

        guard.Verify(g => g.EnsureCanMutateAsync(first.Id, It.IsAny<CancellationToken>()), Times.Once);
        guard.Verify(g => g.EnsureCanMutateAsync(second.Id, It.IsAny<CancellationToken>()), Times.Once);
        guard.Verify(g => g.EnsureCanMutateAsync(ids[0], It.IsAny<CancellationToken>()), Times.Never,
            "a missing tenant is not a mutation target and must not reach the guard");
    }

    [Fact]
    public async Task BulkActivate_WhenTheGuardDeniesAnyTarget_ShouldFailClosedWithoutMutating()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        var first = new Tenant { Id = ids[0], Name = "First", Slug = "first", IsActive = false };
        var second = new Tenant { Id = ids[1], Name = "Second", Slug = "second", IsActive = false };
        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>())).ReturnsAsync(first);
        repo.Setup(r => r.GetByIdAsync(ids[1], It.IsAny<CancellationToken>())).ReturnsAsync(second);
        guard.SetupSequence(g => g.EnsureCanMutateAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .Returns(Task.CompletedTask)
            .ThrowsAsync(new AccessDeniedException("denied"));

        var handler = new BulkActivateTenantsCommandHandler(repo.Object, guard.Object);
        var act = () => handler.Handle(new TestBulkActivateTenantsCommand(ids), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        repo.Verify(r => r.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task BulkDeactivate_WhenTheGuardDeniesAnyTarget_ShouldFailClosedWithoutMutating()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Tenant { Id = ids[0], Name = "First", Slug = "first", IsActive = true });
        repo.Setup(r => r.GetByIdAsync(ids[1], It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Tenant { Id = ids[1], Name = "Second", Slug = "second", IsActive = true });
        guard.Setup(g => g.EnsureCanMutateAsync(ids[1], It.IsAny<CancellationToken>()))
            .ThrowsAsync(new AccessDeniedException("denied"));

        var handler = new BulkDeactivateTenantsCommandHandler(repo.Object, guard.Object);
        var act = () => handler.Handle(new TestBulkDeactivateTenantsCommand(ids), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        repo.Verify(r => r.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task BulkDeactivate_Should_ConsultTheMutationGuardForEveryResolvedTarget()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        repo.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Guid id, CancellationToken _) => new Tenant { Id = id, Name = "Tenant", Slug = "tenant", IsActive = true });

        var handler = new BulkDeactivateTenantsCommandHandler(repo.Object, guard.Object);
        await handler.Handle(new TestBulkDeactivateTenantsCommand(ids), CancellationToken.None);

        guard.Verify(g => g.EnsureCanMutateAsync(ids[0], It.IsAny<CancellationToken>()), Times.Once);
        guard.Verify(g => g.EnsureCanMutateAsync(ids[1], It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task BulkArchive_WhenTheGuardDeniesAnyTarget_ShouldFailClosedWithoutMutating()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Tenant { Id = ids[0], Name = "First", Slug = "first" });
        repo.Setup(r => r.GetByIdAsync(ids[1], It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Tenant { Id = ids[1], Name = "Second", Slug = "second" });
        guard.Setup(g => g.EnsureCanMutateAsync(ids[1], It.IsAny<CancellationToken>()))
            .ThrowsAsync(new AccessDeniedException("denied"));

        var handler = new BulkArchiveTenantsCommandHandler(repo.Object, guard.Object);
        var act = () => handler.Handle(new TestBulkArchiveTenantsCommand(ids), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        repo.Verify(r => r.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task BulkArchive_Should_ConsultTheMutationGuardForEveryResolvedTarget()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        repo.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Guid id, CancellationToken _) => new Tenant { Id = id, Name = "Tenant", Slug = "tenant" });

        var handler = new BulkArchiveTenantsCommandHandler(repo.Object, guard.Object);
        await handler.Handle(new TestBulkArchiveTenantsCommand(ids), CancellationToken.None);

        guard.Verify(g => g.EnsureCanMutateAsync(ids[0], It.IsAny<CancellationToken>()), Times.Once);
        guard.Verify(g => g.EnsureCanMutateAsync(ids[1], It.IsAny<CancellationToken>()), Times.Once);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task BulkDelete_Should_ConsultTheTierMatchingTheDeleteKind(bool hardDelete)
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        repo.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Guid id, CancellationToken _) => new Tenant { Id = id, Name = "Tenant", Slug = "tenant" });

        var handler = new BulkDeleteTenantsCommandHandler(repo.Object, guard.Object);
        await handler.Handle(new TestBulkDeleteTenantsCommand(ids, HardDelete: hardDelete), CancellationToken.None);

        var expectedPurgeTimes = hardDelete ? Times.Exactly(2) : Times.Exactly(0);
        var expectedMutateTimes = hardDelete ? Times.Exactly(0) : Times.Exactly(2);
        guard.Verify(g => g.EnsureCanPurgeAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), expectedPurgeTimes,
            "hard deletes are the destructive tier (purge guard); soft deletes are the management tier");
        guard.Verify(g => g.EnsureCanMutateAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), expectedMutateTimes);
    }

    [Fact]
    public async Task BulkDelete_WhenTheGuardDeniesAnyTarget_ShouldFailClosedWithoutMutating()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        var second = new Tenant { Id = ids[1], Name = "Second", Slug = "second" };
        typeof(EntityBase).GetProperty(nameof(EntityBase.Version))!.SetValue(second, 1);
        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Tenant { Id = ids[0], Name = "First", Slug = "first" });
        repo.Setup(r => r.GetByIdAsync(ids[1], It.IsAny<CancellationToken>())).ReturnsAsync(second);
        guard.Setup(g => g.EnsureCanMutateAsync(ids[1], It.IsAny<CancellationToken>()))
            .ThrowsAsync(new AccessDeniedException("denied"));

        var handler = new BulkDeleteTenantsCommandHandler(repo.Object, guard.Object);
        var act = () => handler.Handle(new TestBulkDeleteTenantsCommand(ids, HardDelete: false), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        repo.Verify(r => r.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
        repo.Verify(r => r.DeleteAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task BulkPurge_Should_ConsultThePurgeGuardForEveryResolvedTarget()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        repo.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Guid id, CancellationToken _) => new Tenant { Id = id, Name = "Tenant", Slug = "tenant" });

        var handler = new BulkPurgeTenantsCommandHandler(repo.Object, guard.Object);
        await handler.Handle(new BulkPurgeTenantsCommand(ids), CancellationToken.None);

        guard.Verify(g => g.EnsureCanPurgeAsync(ids[0], It.IsAny<CancellationToken>()), Times.Once,
            "hard purge is the destructive tier and must be gated per tenant");
        guard.Verify(g => g.EnsureCanPurgeAsync(ids[1], It.IsAny<CancellationToken>()), Times.Once);
        guard.Verify(g => g.EnsureCanMutateAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task BulkPurge_WhenTheGuardDeniesAnyTarget_ShouldFailClosedWithoutMutating()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        var second = new Tenant { Id = ids[1], Name = "Second", Slug = "second" };
        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Tenant { Id = ids[0], Name = "First", Slug = "first" });
        repo.Setup(r => r.GetByIdAsync(ids[1], It.IsAny<CancellationToken>())).ReturnsAsync(second);
        guard.Setup(g => g.EnsureCanPurgeAsync(ids[1], It.IsAny<CancellationToken>()))
            .ThrowsAsync(new AccessDeniedException("denied"));

        var handler = new BulkPurgeTenantsCommandHandler(repo.Object, guard.Object);
        var act = () => handler.Handle(new BulkPurgeTenantsCommand(ids), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        repo.Verify(r => r.DeleteAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task BulkUndelete_WhenTheGuardDeniesAnyTarget_ShouldFailClosedWithoutMutating()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        var second = new Tenant { Id = ids[1], Name = "Second", Slug = "second" };
        typeof(EntityBase).GetProperty(nameof(EntityBase.Version))!.SetValue(second, 1);
        second.SoftDelete();
        repo.Setup(r => r.GetByIdAsync(ids[0], It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Tenant { Id = ids[0], Name = "First", Slug = "first" });
        repo.Setup(r => r.GetByIdAsync(ids[1], It.IsAny<CancellationToken>())).ReturnsAsync(second);
        repo.Setup(r => r.UpdateAsync(second, It.IsAny<CancellationToken>())).ReturnsAsync(second);
        guard.Setup(g => g.EnsureCanMutateAsync(ids[1], It.IsAny<CancellationToken>()))
            .ThrowsAsync(new AccessDeniedException("denied"));

        var handler = new BulkUndeleteTenantsCommandHandler(repo.Object, guard.Object);
        var act = () => handler.Handle(new BulkUndeleteTenantsCommand(ids), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        repo.Verify(r => r.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task BulkUndelete_Should_ConsultTheMutationGuardForEveryResolvedTarget()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var ids = new[] { Guid.NewGuid(), Guid.NewGuid() };
        repo.Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Guid id, CancellationToken _) => new Tenant { Id = id, Name = "Tenant", Slug = "tenant" });

        var handler = new BulkUndeleteTenantsCommandHandler(repo.Object, guard.Object);
        await handler.Handle(new BulkUndeleteTenantsCommand(ids), CancellationToken.None);

        guard.Verify(g => g.EnsureCanMutateAsync(ids[0], It.IsAny<CancellationToken>()), Times.Once);
        guard.Verify(g => g.EnsureCanMutateAsync(ids[1], It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task BulkUpdate_Should_ConsultTheMutationGuardForEveryResolvedTargetInOrder()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var first = new Tenant { Id = Guid.NewGuid(), Name = "First", Slug = "first" };
        var second = new Tenant { Id = Guid.NewGuid(), Name = "Second", Slug = "second" };
        var updates = new[]
        {
            new BulkUpdateTenantItem(first.Id, "First Updated"),
            new BulkUpdateTenantItem(second.Id, "Second Updated")
        };
        repo.Setup(r => r.GetByIdAsync(first.Id, It.IsAny<CancellationToken>())).ReturnsAsync(first);
        repo.Setup(r => r.GetByIdAsync(second.Id, It.IsAny<CancellationToken>())).ReturnsAsync(second);
        repo.Setup(r => r.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant tenant, CancellationToken _) => tenant);
        var sequence = new MockSequence();
        guard.InSequence(sequence).Setup(g => g.EnsureCanMutateAsync(first.Id, It.IsAny<CancellationToken>())).Returns(Task.CompletedTask);
        guard.InSequence(sequence).Setup(g => g.EnsureCanMutateAsync(second.Id, It.IsAny<CancellationToken>())).Returns(Task.CompletedTask);

        var handler = new BulkUpdateTenantsCommandHandler(repo.Object, guard.Object);
        await handler.Handle(new BulkUpdateTenantsCommand(updates), CancellationToken.None);

        guard.Verify(g => g.EnsureCanMutateAsync(first.Id, It.IsAny<CancellationToken>()), Times.Once);
        guard.Verify(g => g.EnsureCanMutateAsync(second.Id, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task BulkUpdate_WhenTheGuardDeniesAnyTarget_ShouldFailClosedWithoutMutating()
    {
        var repo = new Mock<ITenantRepository>();
        var guard = new Mock<ITenantAdministrationGuard>();
        var first = new Tenant { Id = Guid.NewGuid(), Name = "First", Slug = "first" };
        var second = new Tenant { Id = Guid.NewGuid(), Name = "Second", Slug = "second" };
        var updates = new[]
        {
            new BulkUpdateTenantItem(first.Id, "First Updated"),
            new BulkUpdateTenantItem(second.Id, "Second Updated")
        };
        repo.Setup(r => r.GetByIdAsync(first.Id, It.IsAny<CancellationToken>())).ReturnsAsync(first);
        repo.Setup(r => r.GetByIdAsync(second.Id, It.IsAny<CancellationToken>())).ReturnsAsync(second);
        guard.Setup(g => g.EnsureCanMutateAsync(second.Id, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new AccessDeniedException("denied"));

        var handler = new BulkUpdateTenantsCommandHandler(repo.Object, guard.Object);
        var act = () => handler.Handle(new BulkUpdateTenantsCommand(updates), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        repo.Verify(r => r.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
        first.Name.Should().Be("First");
        second.Name.Should().Be("Second");
    }

    private sealed record TestBulkActivateTenantsCommand(IEnumerable<Guid> TenantIds) : BulkActivateTenantsCommand(TenantIds);

    private sealed record TestBulkDeactivateTenantsCommand(IEnumerable<Guid> TenantIds) : BulkDeactivateTenantsCommand(TenantIds);

    private sealed record TestBulkArchiveTenantsCommand(IEnumerable<Guid> TenantIds) : BulkArchiveTenantsCommand(TenantIds);

    private sealed record TestBulkDeleteTenantsCommand(IEnumerable<Guid> TenantIds, bool HardDelete) : BulkDeleteTenantsCommand(TenantIds, HardDelete);
}
