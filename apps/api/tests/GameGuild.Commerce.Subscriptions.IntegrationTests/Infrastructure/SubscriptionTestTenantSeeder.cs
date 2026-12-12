using GameGuild.API.Database;
using GameGuild.Identity.Tenants;
using Microsoft.Extensions.DependencyInjection;

namespace GameGuild.Commerce.Subscriptions.IntegrationTests.Infrastructure;

internal static class SubscriptionTestTenantSeeder
{
    public static void EnsureTenantExists(IServiceProvider services, Guid tenantId)
    {
        if (tenantId == Guid.Empty)
        {
            return;
        }

        using var scope = services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        if (dbContext.Set<Tenant>().Any(tenant => tenant.Id == tenantId))
        {
            return;
        }

        dbContext.Set<Tenant>().Add(new Tenant
        {
            Id = tenantId,
            Name = $"Test Tenant {tenantId:N}",
            Slug = $"test-tenant-{tenantId:N}",
            AdminEmail = $"tenant-{tenantId:N}@example.test",
            IsActive = true
        });

        dbContext.SaveChanges();
    }

    /// <summary>
    ///     Registers a user as an active member of a tenant, creating the tenant when needed.
    ///     The tenant middleware answers 403 to an authenticated user whose subject is a GUID
    ///     and who holds no active membership, so a test client that names its subject
    ///     (<see cref="SubscriptionTestPermissions.ActAsBackOffice" />) must be seeded here.
    /// </summary>
    public static void EnsureTenantMembership(IServiceProvider services, Guid tenantId, Guid userId)
    {
        if (tenantId == Guid.Empty || userId == Guid.Empty)
        {
            return;
        }

        EnsureTenantExists(services, tenantId);

        using var scope = services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        if (dbContext.Set<TenantMember>().Any(member => member.TenantId == tenantId && member.UserId == userId))
        {
            return;
        }

        dbContext.Set<TenantMember>().Add(new TenantMember
        {
            Id = Guid.NewGuid(),
            TenantId = tenantId,
            UserId = userId,
            Role = "Member",
            IsActive = true
        });

        dbContext.SaveChanges();
    }
}
