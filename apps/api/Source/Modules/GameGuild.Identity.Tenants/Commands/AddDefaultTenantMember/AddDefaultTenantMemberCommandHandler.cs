using GameGuild.CQRS;

namespace GameGuild.Identity.Tenants;

/// <summary>
///     Handler for the self-service default-tenant membership seam.
/// </summary>
/// <remarks>
///     Performs the same add/reactivate logic as the manager-facing add command (via
///     the shared <see cref="TenantMemberAdditionCore"/>) but refuses — fail closed,
///     with <see cref="GameGuild.AccessDeniedException"/> — unless the target tenant is
///     the platform default tenant. There is no actor requirement: the flow runs during
///     sign-up/sign-in/OAuth where no privileged actor exists, and the default-tenant
///     restriction is the gate.
/// </remarks>
public sealed class AddDefaultTenantMemberCommandHandler(
    ITenantRepository tenantRepository,
    ITenantMemberRepository memberRepository) : ICommandHandler<AddDefaultTenantMemberCommand, AddTenantMemberResponse>
{
    private readonly TenantMemberAdditionCore _core = new(tenantRepository, memberRepository);

    public async Task<AddTenantMemberResponse> Handle(AddDefaultTenantMemberCommand request, CancellationToken cancellationToken)
    {
        var tenant = await tenantRepository.GetByIdAsync(request.TenantId, cancellationToken).ConfigureAwait(false);

        if (tenant == null) { return new AddTenantMemberResponse { Success = false, Message = $"Tenant with ID {request.TenantId} not found" }; }

        if (!tenant.IsDefault)
        {
            throw new AccessDeniedException(
                $"Tenant {request.TenantId} is not the platform default tenant; self-service provisioning may only join the default tenant");
        }

        return await _core
            .AddAsync(new AddTenantMemberCommand(request.TenantId, request.UserId, request.Role), tenant, cancellationToken)
            .ConfigureAwait(false);
    }
}
