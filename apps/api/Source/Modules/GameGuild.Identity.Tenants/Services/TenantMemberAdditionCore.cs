using GameGuild.CQRS;
using Microsoft.Extensions.Configuration;

namespace GameGuild.Identity.Tenants;

/// <summary>
///     Shared core of the tenant-member add/reactivate handlers.
/// </summary>
/// <remarks>
///     <para>
///         Both the manager-facing <see cref="AddTenantMemberCommandHandler"/> (gated on
///         member management) and the platform-facing
///         <see cref="AddDefaultTenantMemberCommandHandler"/> (self-service registration
///         into the default tenant) must perform exactly the same add/reactivate logic —
///         same lookup order, same invite metadata and e-mail handling, same messages —
///         so the body lives here once and both handlers delegate to it. Authorization is
///         deliberately NOT part of this core: each caller gates itself before invoking it.
///     </para>
/// </remarks>
internal sealed class TenantMemberAdditionCore(
    ITenantRepository tenantRepository,
    ITenantMemberRepository memberRepository,
    IConfiguration? configuration = null)
{
    /// <summary>
    ///     Adds or reactivates the membership described by <paramref name="request"/>.
    /// </summary>
    /// <param name="request">The membership to create or reactivate.</param>
    /// <param name="tenant">
    ///     An already-loaded tenant, when the caller resolved it first (the default-tenant
    ///     handler loads it to enforce the default-tenant restriction) so the lookup is
    ///     not repeated; loaded on demand when omitted.
    /// </param>
    /// <param name="cancellationToken">Cancellation token.</param>
    public async Task<AddTenantMemberResponse> AddAsync(AddTenantMemberCommand request, Tenant? tenant = null, CancellationToken cancellationToken = default)
    {
        tenant ??= await tenantRepository.GetByIdAsync(request.TenantId, cancellationToken).ConfigureAwait(false);

        if (tenant == null) { return new AddTenantMemberResponse { Success = false, Message = $"Tenant with ID {request.TenantId} not found" }; }

        var existingMember = await memberRepository.GetByUserAndTenantAsync(request.UserId, request.TenantId, cancellationToken).ConfigureAwait(false);
        if (tenant.IsDefault && existingMember == null)
        {
            existingMember = await memberRepository
                .GetByUserAndTenantIncludingDeletedAsync(request.UserId, request.TenantId, cancellationToken)
                .ConfigureAwait(false);
        }

        var now = SystemClock.UtcNow;
        var requiresAcceptance = request.RequiresAcceptance && !tenant.IsDefault;
        if (existingMember != null)
        {
            if (existingMember.IsActive && existingMember.DeletedAt is null && !tenant.IsDefault)
            {
                return new AddTenantMemberResponse { Success = false, Message = "User is already a member of this tenant" };
            }

            if (existingMember.DeletedAt is not null)
            {
                existingMember.Restore();
            }

            if (!existingMember.IsActive)
            {
                if (!tenant.IsDefault || string.IsNullOrWhiteSpace(existingMember.Role))
                {
                    existingMember.UpdateRole(request.Role);
                }
                existingMember.JoinedAt = now;
            }

            if (requiresAcceptance)
            {
                existingMember.IsActive = false;
                existingMember.LeftAt = null;
                existingMember.LeaveReason = null;
                existingMember.Metadata = TenantMemberInviteMetadata.CreatePending(
                    request.InvitedByEmail,
                    now,
                    request.InviteeEmail,
                    request.InviteeName).ToJson();
            }
            else
            {
                existingMember.Activate();
                var invite = string.IsNullOrWhiteSpace(existingMember.Metadata) && request.RequiresAcceptance
                    ? TenantMemberInviteMetadata.CreatePending(request.InvitedByEmail, now, request.InviteeEmail, request.InviteeName)
                    : TenantMemberInviteMetadata.FromJson(existingMember.Metadata);
                if (!string.IsNullOrWhiteSpace(invite.InviteStatus))
                {
                    existingMember.Metadata = invite.MarkAccepted(now).ToJson();
                }
            }

            if (request.RequiresAcceptance)
            {
                QueueInviteEmail(existingMember, request);
            }

            await memberRepository.UpdateAsync(existingMember, cancellationToken).ConfigureAwait(false);

            // Issue #1287 T8: the TenantMemberAddedEvent raise was removed — the
            // persistence pipeline collected and discarded in-memory domain events
            // without dispatching (#1202 precedent); the durable invite event above is
            // the path that actually reaches consumers.

            return new AddTenantMemberResponse
            {
                Success = true,
                Message = requiresAcceptance ? "Membership invite recreated" : "Member reactivated successfully",
                MemberId = existingMember.Id
            };
        }

        var member = new TenantMember { TenantId = request.TenantId, UserId = request.UserId, Role = request.Role, JoinedAt = now, IsActive = true };

        if (requiresAcceptance)
        {
            member.IsActive = false;
            member.Metadata = TenantMemberInviteMetadata.CreatePending(request.InvitedByEmail, now, request.InviteeEmail, request.InviteeName).ToJson();
        }
        else if (request.RequiresAcceptance)
        {
            member.Metadata = TenantMemberInviteMetadata
                .CreatePending(request.InvitedByEmail, now, request.InviteeEmail, request.InviteeName)
                .MarkAccepted(now)
                .ToJson();
        }

        if (request.RequiresAcceptance)
        {
            QueueInviteEmail(member, request);
        }

        var createdMember = await memberRepository.CreateAsync(member, cancellationToken).ConfigureAwait(false);

        // Issue #1287 T8: the TenantMemberAddedEvent raise was removed — the
        // persistence pipeline collected and discarded in-memory domain events
        // without dispatching (#1202 precedent); the durable invite event above is
        // the path that actually reaches consumers.

        return new AddTenantMemberResponse { Success = true, Message = "Member added successfully", MemberId = createdMember.Id };
    }

    private static void QueueInviteEmail(TenantMember member, AddTenantMemberCommand request)
    {
        if (string.IsNullOrWhiteSpace(request.InviteeEmail))
        {
            return;
        }

        member.AddIntegrationEvent(new TenantMemberInviteRequestedV1(member.Id)
        {
            TenantId = member.TenantId,
            AggregateType = "TenantMember",
            AggregateId = member.Id.ToString()
        });
    }

    private string BuildReviewUrl()
    {
        var appBaseUrl = configuration?["App:BaseUrl"] ?? "http://localhost:3000";
        var configuredPath = configuration?["Identity:Invitations:ReviewPath"];
        var callbackPath = string.IsNullOrWhiteSpace(configuredPath)
            ? "/invitations"
            : $"/{configuredPath.Trim().TrimStart('/')}";
        return $"{appBaseUrl.TrimEnd('/')}/sign-in?callbackUrl={Uri.EscapeDataString(callbackPath)}";
    }

    private string BuildActivationUrl(string email)
    {
        var appBaseUrl = configuration?["App:BaseUrl"] ?? "http://localhost:3000";
        return $"{appBaseUrl.TrimEnd('/')}/forgot-password?email={Uri.EscapeDataString(email.Trim())}";
    }
}
