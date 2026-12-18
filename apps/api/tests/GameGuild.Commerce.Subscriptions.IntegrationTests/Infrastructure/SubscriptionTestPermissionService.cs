using GameGuild.Identity.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace GameGuild.Commerce.Subscriptions.IntegrationTests.Infrastructure;

/// <summary>
///     Wires <see cref="SubscriptionTestPermissionService" /> into a test host, replacing the
///     services that would otherwise read permissions from the database.
/// </summary>
internal static class SubscriptionTestPermissions
{
    /// <summary>
    ///     Makes the client a back-office user who configures monetization: the permission comes
    ///     from the header, and the subject is the given GUID, since the permission filter only
    ///     consults permissions for a well-formed subject. The test must make that user a member
    ///     of the tenant (<see cref="SubscriptionTestTenantSeeder.EnsureTenantMembership" />).
    /// </summary>
    public static HttpClient ActAsBackOffice(this HttpClient client, Guid userId)
    {
        client.DefaultRequestHeaders.Add(SubscriptionTestPermissionService.HeaderName, MonetizationPermission.Keys.Configure);
        return client.ActAsMember(userId);
    }

    /// <summary>
    ///     Makes the client a plain member of the tenant, who holds no permission.
    /// </summary>
    public static HttpClient ActAsMember(this HttpClient client, Guid userId)
    {
        client.DefaultRequestHeaders.Add("X-Test-Subject", userId.ToString());
        return client;
    }

    public static void Register(IServiceCollection services)
    {
        services.RemoveAll<IAuthorizationPermissionService>();
        services.RemoveAll<IPermissionQueryService>();
        services.AddSingleton<SubscriptionTestPermissionService>();
        services.AddSingleton<IAuthorizationPermissionService>(provider => provider.GetRequiredService<SubscriptionTestPermissionService>());
        services.AddSingleton<IPermissionQueryService>(provider => provider.GetRequiredService<SubscriptionTestPermissionService>());
    }
}

/// <summary>
///     Header-driven permission service for subscription endpoint tests (issue #1434): the
///     caller declares granted permissions through the <see cref="HeaderName" /> header and
///     holds none without it. Implements both services the endpoint permission filter reads, so
///     the same host answers a plain tenant member and a back-office user, per request.
/// </summary>
internal sealed class SubscriptionTestPermissionService(IHttpContextAccessor httpContextAccessor)
    : IAuthorizationPermissionService, IPermissionQueryService
{
    public const string HeaderName = "X-Test-Permissions";

    public Task<bool> HasPermissionAsync(Guid userId, Guid tenantId, string permission, CancellationToken cancellationToken = default) =>
        Task.FromResult(Has(permission));

    public Task<IReadOnlyList<string>> GetPermissionsAsync(Guid userId, Guid tenantId, CancellationToken cancellationToken = default) =>
        Task.FromResult(Granted());

    public Task<PermissionCheckResult> HasAllPermissionsAsync(
        Guid userId,
        Guid tenantId,
        IEnumerable<string> permissions,
        CancellationToken cancellationToken = default)
    {
        var requested = permissions.ToList();
        var granted = Granted();
        var present = requested.Where(Has).ToList();
        var missing = requested.Except(present, StringComparer.OrdinalIgnoreCase).ToList();
        return Task.FromResult(missing.Count == 0
            ? PermissionCheckResult.AllPresent(present)
            : PermissionCheckResult.Partial(present, missing));
    }

    public Task<PermissionCheckResult> HasAnyPermissionAsync(
        Guid userId,
        Guid tenantId,
        IEnumerable<string> permissions,
        CancellationToken cancellationToken = default)
    {
        var requested = permissions.ToList();
        var present = requested.Where(Has).ToList();
        return Task.FromResult(present.Count > 0
            ? PermissionCheckResult.Partial(present, requested.Except(present, StringComparer.OrdinalIgnoreCase))
            : PermissionCheckResult.NonePresent(requested));
    }

    public Task<bool> HasTenantPermissionAsync(Guid? userId, Guid? tenantId, string permission, CancellationToken cancellationToken = default) =>
        Task.FromResult(Has(permission));

    public Task<List<string>> GetTenantPermissionsAsync(Guid? userId, Guid? tenantId, CancellationToken cancellationToken = default) =>
        Task.FromResult(Granted().ToList());

    public Task<List<string>> GetEffectivePermissionsAsync(Guid userId, Guid? tenantId, CancellationToken cancellationToken = default) =>
        Task.FromResult(Granted().ToList());

    public Task<List<string>> GetGlobalDefaultPermissionsAsync(CancellationToken cancellationToken = default) =>
        Task.FromResult(new List<string>());

    public Task<List<string>> GetTenantDefaultPermissionsAsync(Guid tenantId, CancellationToken cancellationToken = default) =>
        Task.FromResult(new List<string>());

    public Task<bool> IsUserInTenantAsync(Guid userId, Guid tenantId, CancellationToken cancellationToken = default) =>
        Task.FromResult(true);

    private bool Has(string permission) => Granted().Contains(permission, StringComparer.OrdinalIgnoreCase);

    private IReadOnlyList<string> Granted()
    {
        var headers = httpContextAccessor.HttpContext?.Request.Headers;
        if (headers is null || !headers.TryGetValue(HeaderName, out var values))
        {
            return [];
        }

        return values
            .SelectMany(value => value?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries) ?? [])
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
    }
}
