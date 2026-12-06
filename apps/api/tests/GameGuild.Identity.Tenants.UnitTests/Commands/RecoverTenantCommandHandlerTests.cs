using FluentAssertions;
using Moq;
using Xunit;

namespace GameGuild.Identity.Tenants.UnitTests.Commands;

public class RecoverTenantCommandHandlerTests
{
    [Fact]
    public async Task Handle_WithArchivedTenant_ShouldUnarchiveAndPersistTenant()
    {
        var tenantId = Guid.NewGuid();
        var tenant = new Tenant
        {
            Id = tenantId,
            Name = "Archived tenant",
            Slug = "archived-tenant",
            IsActive = true,
        };
        tenant.Archive("test fixture");

        var repository = new Mock<ITenantRepository>();
        repository.Setup(candidate => candidate.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);
        repository.Setup(candidate => candidate.UpdateAsync(tenant, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);
        var handler = new RecoverTenantCommandHandler(repository.Object, new AllowAllTenantAdministrationGuard());

        var result = await handler.Handle(new RecoverTenantCommand(tenantId, "restore fixture"), CancellationToken.None);

        result.Success.Should().BeTrue();
        result.TenantId.Should().Be(tenantId);
        tenant.IsArchived.Should().BeFalse();
        tenant.IsActive.Should().BeTrue();
        repository.Verify(candidate => candidate.UpdateAsync(tenant, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task Handle_WithMissingTenant_ShouldReturnFailureWithoutPersisting()
    {
        var tenantId = Guid.NewGuid();
        var repository = new Mock<ITenantRepository>();
        repository.Setup(candidate => candidate.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant?)null);
        var handler = new RecoverTenantCommandHandler(repository.Object, new AllowAllTenantAdministrationGuard());

        var result = await handler.Handle(new RecoverTenantCommand(tenantId, "restore fixture"), CancellationToken.None);

        result.Success.Should().BeFalse();
        result.TenantId.Should().Be(tenantId);
        result.Message.Should().Contain("not found");
        repository.Verify(candidate => candidate.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task Handle_WithActiveTenant_ShouldSucceedWithoutPersisting()
    {
        var tenantId = Guid.NewGuid();
        var tenant = new Tenant
        {
            Id = tenantId,
            Name = "Active tenant",
            Slug = "active-tenant",
            IsActive = true,
        };
        var repository = new Mock<ITenantRepository>();
        repository.Setup(candidate => candidate.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);
        var handler = new RecoverTenantCommandHandler(repository.Object, new AllowAllTenantAdministrationGuard());

        var result = await handler.Handle(new RecoverTenantCommand(tenantId, "restore fixture"), CancellationToken.None);

        result.Success.Should().BeTrue();
        result.Message.Should().Be("Tenant is not archived");
        repository.Verify(candidate => candidate.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task Handle_Should_ConsultTheMutationGuardForTheTargetTenant()
    {
        var tenantId = Guid.NewGuid();
        var tenant = new Tenant { Id = tenantId, Name = "Archived tenant", Slug = "archived-tenant" };
        tenant.Archive("test fixture");
        var guard = new Mock<ITenantAdministrationGuard>();
        var repository = new Mock<ITenantRepository>();
        repository.Setup(candidate => candidate.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);
        var handler = new RecoverTenantCommandHandler(repository.Object, guard.Object);

        await handler.Handle(new RecoverTenantCommand(tenantId, "restore fixture"), CancellationToken.None);

        guard.Verify(candidate => candidate.EnsureCanMutateAsync(tenantId, It.IsAny<CancellationToken>()), Times.Once,
            "issue #1287 T1: un-archiving is a lifecycle mutation and must be gated");
    }

    [Fact]
    public async Task Handle_WhenTheGuardDenies_ShouldRethrowWithoutMutating()
    {
        var tenantId = Guid.NewGuid();
        var guard = new Mock<ITenantAdministrationGuard>();
        guard.Setup(candidate => candidate.EnsureCanMutateAsync(tenantId, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new AccessDeniedException("denied"));
        var repository = new Mock<ITenantRepository>();
        var handler = new RecoverTenantCommandHandler(repository.Object, guard.Object);

        var act = () => handler.Handle(new RecoverTenantCommand(tenantId, "restore fixture"), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        repository.Verify(candidate => candidate.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
        repository.Verify(candidate => candidate.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }
}