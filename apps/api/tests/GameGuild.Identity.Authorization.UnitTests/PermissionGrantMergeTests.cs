using FluentAssertions;
using Moq;
using Xunit;
using GameGuild.Identity.Authorization;
using GameGuild.Identity.Context.Actors;
using Microsoft.Extensions.Logging.Abstractions;

namespace GameGuild.Identity.Authorization.UnitTests;

/// <summary>
///     Regression tests for repeat permission grants. A unique index on
///     (TenantId, UserId) allows one permission row per user and tenant, so a
///     second grant must merge into the existing row instead of inserting a
///     duplicate (which previously threw a 500 to every caller).
/// </summary>
public class PermissionGrantMergeTests
{
    private readonly Mock<ITenantPermissionRepository> _repository = new();
    private readonly Mock<IPermissionAuditService> _audit = new();
    private readonly Mock<ITenantSecurityVersionStore> _versionStore = new();
    private readonly Mock<IActorContextAccessor> _actorAccessor = new();

    public PermissionGrantMergeTests()
    {
        _actorAccessor
            .SetupGet(accessor => accessor.ActorContext)
            .Returns(ActorContextBuilder.ForUser(Guid.NewGuid()).Build());
        _repository
            .Setup(repository => repository.CreateAsync(It.IsAny<TenantPermission>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantPermission permission, CancellationToken _) => permission);
        _repository
            .Setup(repository => repository.UpdateAsync(It.IsAny<TenantPermission>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantPermission permission, CancellationToken _) => permission);
    }

    private PermissionGrantService CreateService() =>
        new(_repository.Object, _audit.Object, _versionStore.Object, _actorAccessor.Object,
            NullLogger<PermissionGrantService>.Instance);

    [Fact]
    public async Task Grant_WithoutExistingRow_CreatesNewPermission()
    {
        _repository
            .Setup(x => x.GetByUserAndTenantAsync(It.IsAny<Guid?>(), It.IsAny<Guid?>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((TenantPermission?)null);

        var svc = CreateService();
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();

        await svc.GrantTenantPermissionAsync(userId, tenantId, new[] { "users:read" }, Guid.NewGuid());

        _repository.Verify(
            x => x.CreateAsync(
                It.Is<TenantPermission>(permission =>
                    permission.UserId == userId &&
                    permission.TenantId == tenantId &&
                    permission.Permissions.Contains("users:read")),
                It.IsAny<CancellationToken>()),
            Times.Once);
        _repository.Verify(
            x => x.UpdateAsync(It.IsAny<TenantPermission>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task Grant_WithExistingRow_MergesPermissionsIntoIt()
    {
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var existing = new TenantPermission
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TenantId = tenantId,
            Permissions = new[] { "users:read" },
        };
        _repository
            .Setup(x => x.GetByUserAndTenantAsync(userId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(existing);

        var svc = CreateService();
        await svc.GrantTenantPermissionAsync(userId, tenantId, new[] { "products:read" }, Guid.NewGuid());

        _repository.Verify(
            x => x.UpdateAsync(
                It.Is<TenantPermission>(permission =>
                    permission.Id == existing.Id &&
                    permission.Permissions.Contains("users:read") &&
                    permission.Permissions.Contains("products:read")),
                It.IsAny<CancellationToken>()),
            Times.Once);
        _repository.Verify(
            x => x.CreateAsync(It.IsAny<TenantPermission>(), It.IsAny<CancellationToken>()),
            Times.Never);
    }

    [Fact]
    public async Task Grant_TwiceWithSamePermission_DoesNotDuplicateIt()
    {
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var existing = new TenantPermission
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TenantId = tenantId,
            Permissions = new[] { "users:read" },
        };
        _repository
            .Setup(x => x.GetByUserAndTenantAsync(userId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(existing);

        var svc = CreateService();
        await svc.GrantTenantPermissionAsync(userId, tenantId, new[] { "users:read" }, Guid.NewGuid());

        _repository.Verify(
            x => x.UpdateAsync(
                It.Is<TenantPermission>(permission =>
                    permission.Permissions.Count(permission => permission == "users:read") == 1),
                It.IsAny<CancellationToken>()),
            Times.Once);
    }

    [Fact]
    public async Task Grant_WithExpiry_UpdatesExistingExpiry()
    {
        var userId = Guid.NewGuid();
        var tenantId = Guid.NewGuid();
        var expiresAt = DateTimeOffset.UtcNow.AddDays(7).UtcDateTime;
        var existing = new TenantPermission
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TenantId = tenantId,
            Permissions = new[] { "users:read" },
        };
        _repository
            .Setup(x => x.GetByUserAndTenantAsync(userId, tenantId, It.IsAny<CancellationToken>()))
            .ReturnsAsync(existing);

        var svc = CreateService();
        await svc.GrantTenantPermissionAsync(userId, tenantId, new[] { "products:read" }, Guid.NewGuid(), expiresAt);

        _repository.Verify(
            x => x.UpdateAsync(
                It.Is<TenantPermission>(permission => permission.ExpiresAt == expiresAt),
                It.IsAny<CancellationToken>()),
            Times.Once);
    }
}
