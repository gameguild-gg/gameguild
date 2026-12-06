using FluentAssertions;
using Moq;
using Xunit;

namespace GameGuild.Identity.Tenants.UnitTests.Commands;

public class ActivateTenantCommandHandlerTests
{
    private readonly Mock<ITenantRepository> _tenantRepositoryMock;
    private readonly ActivateTenantCommandHandler _handler;

    public ActivateTenantCommandHandlerTests()
    {
        _tenantRepositoryMock = new Mock<ITenantRepository>();
        _handler = new ActivateTenantCommandHandler(_tenantRepositoryMock.Object, new AllowAllTenantAdministrationGuard());
    }

    [Fact]
    public async Task Handle_WithValidTenant_ShouldActivateTenant()
    {
        // Arrange
        var tenantId = Guid.NewGuid();
        var tenant = new Tenant
        {
            Id = tenantId,
            Name = "Test Tenant",
            Slug = "test-tenant",
            IsActive = false
        };

        var command = new ActivateTenantCommand(tenantId);

        _tenantRepositoryMock.Setup(x => x.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);

        _tenantRepositoryMock.Setup(x => x.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.TenantId.Should().Be(tenantId);
        result.Message.Should().Contain("activated successfully");
        tenant.IsActive.Should().BeTrue();
        _tenantRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task Handle_WhenTenantNotFound_ShouldReturnFailure()
    {
        // Arrange
        var tenantId = Guid.NewGuid();
        var command = new ActivateTenantCommand(tenantId);

        _tenantRepositoryMock.Setup(x => x.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync((Tenant?)null);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeFalse();
        result.Message.Should().Contain("not found");
        _tenantRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task Handle_WhenTenantAlreadyActive_ShouldReturnSuccessWithoutUpdate()
    {
        // Arrange
        var tenantId = Guid.NewGuid();
        var tenant = new Tenant
        {
            Id = tenantId,
            Name = "Test Tenant",
            Slug = "test-tenant",
            IsActive = true
        };

        var command = new ActivateTenantCommand(tenantId);

        _tenantRepositoryMock.Setup(x => x.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(tenant);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        result.Should().NotBeNull();
        result.Success.Should().BeTrue();
        result.Message.Should().Contain("already active");
        _tenantRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task Handle_WithNullCommand_ShouldThrowArgumentNullException()
    {
        // Act & Assert
        await Assert.ThrowsAsync<ArgumentNullException>(() => _handler.Handle(null!, CancellationToken.None));
    }

    [Fact]
    public async Task Handle_Should_ConsultTheMutationGuardForTheTargetTenant()
    {
        var tenantId = Guid.NewGuid();
        var guard = new Mock<ITenantAdministrationGuard>();
        var repository = new Mock<ITenantRepository>();
        repository.Setup(r => r.GetByIdAsync(tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(new Tenant { Id = tenantId, Name = "Tenant", Slug = "tenant", IsActive = false });
        var handler = new ActivateTenantCommandHandler(repository.Object, guard.Object);

        await handler.Handle(new ActivateTenantCommand(tenantId), CancellationToken.None);

        guard.Verify(g => g.EnsureCanMutateAsync(tenantId, It.IsAny<CancellationToken>()), Times.Once,
            "issue #1287 T1: activation is a lifecycle mutation and must be gated");
    }

    [Fact]
    public async Task Handle_WhenTheGuardDenies_ShouldRethrowWithoutMutating()
    {
        var tenantId = Guid.NewGuid();
        var guard = new Mock<ITenantAdministrationGuard>();
        guard.Setup(g => g.EnsureCanMutateAsync(tenantId, It.IsAny<CancellationToken>()))
            .ThrowsAsync(new AccessDeniedException("denied"));
        var repository = new Mock<ITenantRepository>();
        var handler = new ActivateTenantCommandHandler(repository.Object, guard.Object);

        var act = () => handler.Handle(new ActivateTenantCommand(tenantId), CancellationToken.None);

        await act.Should().ThrowAsync<AccessDeniedException>();
        repository.Verify(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()), Times.Never);
        repository.Verify(r => r.UpdateAsync(It.IsAny<Tenant>(), It.IsAny<CancellationToken>()), Times.Never);
    }
}
