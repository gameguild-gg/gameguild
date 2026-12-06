using GameGuild.Identity.Authorization;
using GameGuild.Identity.Context.Actors;

namespace GameGuild.Identity.Tenants;

/// <summary>
///     Default <see cref="ITenantAdministrationGuard"/>: membership-role enforcement
///     scoped to the target tenant (issue #1287 T1).
/// </summary>
/// <remarks>
///     <para>
///         The actor's administrative standing is resolved from the tenant membership
///         row for the tenant actually being mutated — not from the request's tenant
///         context, which is resolved from headers before the route and therefore
///         cannot be trusted to name the resource being mutated. This is the same
///         membership source <see cref="TenantMembershipRolePermissionProvider"/>
///         projects into the permission pipeline, evaluated here directly against the
///         mutation target.
///     </para>
///     <para>
///         Fail-closed by construction: no actor context, an unresolvable subject, or
///         a missing/inactive/soft-deleted membership all deny.
///     </para>
/// </remarks>
public sealed class TenantAdministrationGuard(
    IActorContextAccessor actorContextAccessor,
    ITenantMemberRepository memberRepository) : ITenantAdministrationGuard
{
    public async Task EnsureCanMutateAsync(Guid tenantId, CancellationToken cancellationToken = default)
    {
        var actorId = ResolveActor();

        if (IsSystemAdmin())
        {
            return;
        }

        var membership = await LoadActiveMembershipAsync(actorId, tenantId, cancellationToken).ConfigureAwait(false);

        if (membership is null || !IsAdministrativeRole(membership.Role))
        {
            throw AccessDeniedException.ForTenantMembership(actorId, tenantId);
        }
    }

    public async Task EnsureCanPurgeAsync(Guid tenantId, CancellationToken cancellationToken = default)
    {
        var actorId = ResolveActor();

        if (IsSystemAdmin())
        {
            return;
        }

        var membership = await LoadActiveMembershipAsync(actorId, tenantId, cancellationToken).ConfigureAwait(false);

        // Tenancy model: the Admin membership role carries full management EXCEPT
        // tenant deletion — only the Owner (or a platform administrator above) deletes.
        if (membership is null || !IsOwnerRole(membership.Role))
        {
            throw new AccessDeniedException(
                $"User {actorId} is not the owner of tenant {tenantId}; tenant deletion requires the Owner membership role or platform administration");
        }
    }

    public Task EnsureCanManageMembersAsync(Guid tenantId, string? assignedRole = null, CancellationToken cancellationToken = default)
    {
        var actorId = ResolveActor();

        EnsureTargetsOwnTenant(actorId, tenantId);

        // Parity with UserMembershipsController.CanAssignRole: only platform
        // administration may assign the SystemAdmin membership role.
        if (assignedRole is not null && IsSystemAdminRole(assignedRole) && !IsSystemAdmin())
        {
            throw new AccessDeniedException(
                $"User {actorId} is not a platform administrator; the SystemAdmin membership role can only be assigned by platform administration");
        }

        return Task.CompletedTask;
    }

    public Task EnsureCanManageInviteAsync(Guid tenantId, Guid inviteeUserId, TenantMemberInviteAction action, CancellationToken cancellationToken = default)
    {
        var actorId = ResolveActor();

        // Parity with UserMembershipsController.CanUpdateInvite: accepting an invite is
        // also available to the invited user acting on their own pending invite.
        if (action == TenantMemberInviteAction.Accept && actorId == inviteeUserId)
        {
            return Task.CompletedTask;
        }

        EnsureTargetsOwnTenant(actorId, tenantId);

        return Task.CompletedTask;
    }

    /// <summary>
    ///     The members:manage rule <see cref="UserMembershipsController.CanManageTenant"/>
    ///     applies at the HTTP boundary (issue #294), re-evaluated here against the actor's
    ///     resolved context: platform administrators act anywhere; tenant actors must act
    ///     within their own resolved tenant context (the permission set is tenant-scoped)
    ///     and hold the tenant-administrative standing or the delegable members:manage
    ///     permission for it.
    /// </summary>
    private void EnsureTargetsOwnTenant(Guid actorId, Guid tenantId)
    {
        var context = actorContextAccessor.ActorContext;

        if (context.IsSystemAdmin ||
            context.TenantId.HasValue && context.TenantId.Value == tenantId &&
            (context.IsTenantAdmin || context.HasPermission(ManageMembersPermission.Keys.Manage)))
        {
            return;
        }

        throw AccessDeniedException.ForTenantMembership(actorId, tenantId);
    }

    private Guid ResolveActor()
    {
        var context = actorContextAccessor.ActorContext;

        if (!context.IsAuthenticated)
        {
            throw new AccessDeniedException("Tenant mutations require an authenticated actor");
        }

        var actorId = context.SubjectIdAsGuid;
        if (!actorId.HasValue || actorId.Value == Guid.Empty)
        {
            throw new AccessDeniedException("Tenant mutations require a resolvable actor identity");
        }

        return actorId.Value;
    }

    private bool IsSystemAdmin() => actorContextAccessor.ActorContext.IsSystemAdmin;

    private async Task<TenantMember?> LoadActiveMembershipAsync(Guid userId, Guid tenantId, CancellationToken cancellationToken)
    {
        var membership = await memberRepository
            .GetByUserAndTenantAsync(userId, tenantId, cancellationToken)
            .ConfigureAwait(false);

        if (membership is null ||
            !membership.IsActive ||
            membership.DeletedAt is not null ||
            membership.UserId != userId ||
            membership.TenantId != tenantId)
        {
            return null;
        }

        return membership;
    }

    // Same administrative-role set the module's permission provider projects
    // (Owner/Admin membership roles plus the platform TenantAdmin designation).
    private static bool IsAdministrativeRole(string? role) =>
        string.Equals(role, TenantRole.Owner.Value, StringComparison.OrdinalIgnoreCase) ||
        string.Equals(role, TenantRole.Admin.Value, StringComparison.OrdinalIgnoreCase) ||
        string.Equals(role, "TenantAdmin", StringComparison.OrdinalIgnoreCase);

    private static bool IsOwnerRole(string? role) =>
        string.Equals(role, TenantRole.Owner.Value, StringComparison.OrdinalIgnoreCase);

    private static bool IsSystemAdminRole(string? role) =>
        string.Equals(role, "SystemAdmin", StringComparison.OrdinalIgnoreCase);
}
