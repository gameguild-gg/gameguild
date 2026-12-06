using GameGuild.CQRS;
using GameGuild.Identity.Tenants;

namespace GameGuild.Identity.Authentication;

/// <summary>
/// Ensures that self-service registrations join the public GameGuild tenant.
/// </summary>
internal static class DefaultTenantMembershipProvisioner
{
    private const string ExistingMembershipMessage = "User is already a member of this tenant";

    public static async Task EnsureAsync(ISender sender, Guid userId, CancellationToken cancellationToken)
    {
        var defaultTenant = await sender
            .Send(new GetDefaultTenantQuery(), cancellationToken)
            .ConfigureAwait(false);

        if (defaultTenant is null)
        {
            return;
        }

        var memberships = await sender
            .Send(new GetUserMembershipsQuery(userId, IncludeInactive: true), cancellationToken)
            .ConfigureAwait(false);

        var existingMembership = memberships.Memberships
            .FirstOrDefault(membership => membership.TenantId == defaultTenant.Id);

        var hasValidInviteState = string.IsNullOrWhiteSpace(existingMembership?.InviteStatus) ||
                                  string.Equals(existingMembership.InviteStatus, TenantMemberInviteStatuses.Accepted, StringComparison.OrdinalIgnoreCase);

        if (existingMembership?.IsActive == true && hasValidInviteState)
        {
            return;
        }

        // The dedicated default-tenant seam (not the manager-gated AddTenantMemberCommand):
        // self-service provisioning runs without a privileged actor and joins only the
        // public default tenant. It carries no role: the seam gives a new membership the
        // base member role and keeps the role a lapsed membership already had, so a
        // cancelled SystemAdmin is never silently downgraded.
        var result = await sender
            .Send(new AddDefaultTenantMemberCommand(defaultTenant.Id, userId), cancellationToken)
            .ConfigureAwait(false);

        if (!result.Success && !string.Equals(result.Message, ExistingMembershipMessage, StringComparison.Ordinal))
        {
            throw new InvalidOperationException(
                $"Unable to provision user {userId} in the default tenant: {result.Message ?? "unknown error"}.");
        }
    }
}
