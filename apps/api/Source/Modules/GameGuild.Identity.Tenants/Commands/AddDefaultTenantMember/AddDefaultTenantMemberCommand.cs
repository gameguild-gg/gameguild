using GameGuild.CQRS;

namespace GameGuild.Identity.Tenants;

/// <summary>
///     Platform seam for self-service registration: joins a user to the public default
///     tenant (or reactivates their lapsed default-tenant membership).
/// </summary>
/// <remarks>
///     <para>
///         This command exists so sign-up/sign-in/OAuth provisioning
///         (<c>DefaultTenantMembershipProvisioner</c>) keeps a dedicated, deliberately
///         narrow path into <see cref="AddTenantMemberResponse"/>-shaped membership
///         creation once <see cref="AddTenantMemberCommand"/> becomes manager-gated:
///         the platform flow runs without any privileged actor, so it cannot pass a
///         members:manage gate.
///     </para>
///     <para>
///         The handler refuses (fail closed) unless the target tenant is the platform
///         default tenant, which is the only tenant a self-service registration may ever
///         join. No actor context is required — the default-tenant restriction IS the gate.
///     </para>
///     <para>
///         The command carries no role on purpose. A new membership always gets the base
///         member role, and a reactivated membership keeps the role it already had, so no
///         sender can use this ungated path to grant an administrative role.
///     </para>
/// </remarks>
public sealed record AddDefaultTenantMemberCommand(Guid TenantId, Guid UserId) : ICommand<AddTenantMemberResponse>;
