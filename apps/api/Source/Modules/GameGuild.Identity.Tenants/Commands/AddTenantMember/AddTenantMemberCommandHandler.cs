using GameGuild.CQRS;
using Microsoft.Extensions.Configuration;

namespace GameGuild.Identity.Tenants;

/// <summary>
///     Handler for adding a tenant member
/// </summary>
/// <remarks>
///     Membership mutations are gated inside the handler (parity with the
///     <see cref="UserMembershipsController"/> checks): the caller must be a manager of
///     the target tenant (issue #294 members:manage tier), and only platform
///     administration may assign the SystemAdmin membership role. Self-service
///     registration has no privileged actor and therefore never goes through this
///     command — it uses <see cref="AddDefaultTenantMemberCommand"/>, restricted to the
///     platform default tenant.
/// </remarks>
public sealed class AddTenantMemberCommandHandler(
    ITenantRepository tenantRepository,
    ITenantMemberRepository memberRepository,
    ITenantAdministrationGuard administrationGuard,
    IConfiguration? configuration = null) : ICommandHandler<AddTenantMemberCommand, AddTenantMemberResponse>
{
    private readonly TenantMemberAdditionCore _core = new(tenantRepository, memberRepository, configuration);

    public async Task<AddTenantMemberResponse> Handle(AddTenantMemberCommand request, CancellationToken cancellationToken)
    {
        await administrationGuard.EnsureCanManageMembersAsync(request.TenantId, request.Role, cancellationToken).ConfigureAwait(false);

        return await _core.AddAsync(request, tenant: null, cancellationToken).ConfigureAwait(false);
    }
}
