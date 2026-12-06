# Membership & Invites Flow — members, roles, the 3-action invite lifecycle, tenant resolution

> Family F2 of `GameGuild.Identity.Tenants` · `develop` 7ae5a28a65. Paths relative to `apps/api/Source/Modules/GameGuild.Identity.Tenants/` unless stated.
> 2026-12-06: authorization and the add-member locations were re-verified after PR #1465. The other sections keep the original snapshot.

## 1. Membership flow (`UserMembershipsController`, 440 lines)

```mermaid
flowchart TD
    ADD["POST users id memberships - Policies.MembersManage"] -->|"RequiresAcceptance false"| DIRECT["member created IsActive true role granted"]
    ADD -->|"RequiresAcceptance true"| PEND["member created IsActive false + Pending invite metadata"]
    DIRECT --> ROLE["PATCH memberships tenantId role - MembersManage - UpdateRole"]
    ROLE --> STATUS["memberships tenantId activate or deactivate - MembersManage"]
    PEND -->|"invite verbs"| INV["resend cancel accept - invite lifecycle section 3"]
    LIST["GET users id memberships + count + exists - Policies.UsersReadSelf"] --> ALL["memberships for the calling admin or self"]
```

Membership state lives on `TenantMember` (`IsActive` flag + `Role` + JSON `Metadata` hosting the invite record, `Entities/TenantMember.cs:140`; `UpdateRole`/`Activate`/`Deactivate` at `:172,183,194`). Tenant-add validation (`ValidateForMemberAddition`) guards capacity and duplication at the entity layer (`Entities/Tenant.cs:207+`).

**Authorization lives in two places.** `UserMembershipsController` keeps its route policies (`MembersManage` on the writes at `:35,78,104,130,157,171`; `UsersReadSelf` on the reads at `:235,264,289`) and its private rules (`:306-329`). Since PR #1465 each membership command handler also calls `ITenantAdministrationGuard` before its first lookup, so a sender that bypasses the controller is denied too:

| Handler | Guard call | Rule |
|---|---|---|
| `AddTenantMemberCommandHandler.cs:28` | `EnsureCanManageMembersAsync(tenantId, role)` | manager of the target tenant; only a platform administrator assigns `SystemAdmin` |
| `UpdateTenantMemberRoleCommandHandler.cs:25` | `EnsureCanManageMembersAsync(tenantId, newRole)` | same |
| `SetTenantMembershipStatusCommandHandler.cs:20` | `EnsureCanManageMembersAsync(tenantId)` | manager |
| `RemoveTenantMemberCommandHandler.cs:17` | `EnsureCanManageMembersAsync(tenantId)` | manager |
| `UpdateTenantMemberInviteCommandHandler.cs:23` | `EnsureCanManageInviteAsync(tenantId, userId, action)` | resend and cancel need a manager; accept is also open to the invited user |

"Manager" is the controller's rule, unchanged: a platform administrator, or an actor whose resolved tenant context is the target tenant and who holds a tenant-administrative role or the delegable `members:manage` permission (`Services/TenantAdministrationGuard.cs:107-119`). A denial throws `AccessDeniedException`, which the shared middleware maps to 403. Note the difference from the lifecycle tiers above this file's scope: those load the membership row of the tenant being changed (`:29-64`), while the membership rules read the request's tenant context, as the controller always did.

**Self-service registration does not go through the gated command.** `DefaultTenantMembershipProvisioner` sends `AddDefaultTenantMemberCommand` (`Commands/AddDefaultTenantMember/`), whose handler refuses any tenant that is not the platform default one and takes no role from the caller: a new membership gets `Member`, a reactivated one keeps the role it had (`AddDefaultTenantMemberCommandHandler.cs:29-46`; shared body in `Services/TenantMemberAdditionCore.cs`).

## 2. Tenant resolution middleware — where tenancy comes from

`Middleware/TenantMiddleware.cs` resolves per request: `X-Tenant-Id` header → host domain → query string → route value → JWT claim; **anonymous** traffic falls back to the platform default tenant, and **authenticated** traffic that resolved nothing does NOT get the default — an explicit anti-cross-tenant-authorization guard (`:360-368`, with the comment "silently binding them to the default tenant would create a cross-tenant authorization risk"). Registered in the host pipeline between token revocation and actor capture (`GameGuild.API/Core/Setup/PipelineExtensions.cs:109`).

## 3. Invite lifecycle (`TenantMemberInviteMetadata`)

Statuses: `Pending`, `Accepted`, `Cancelled` (`Entities/TenantMemberInviteMetadata.cs:5-10`). Actions via `UpdateTenantMemberInviteCommand { Resend=1, Cancel=2, Accept=3 }` (`Commands/UpdateTenantMemberInvite/UpdateTenantMemberInviteCommand.cs:5-15`), exposed as `invite:resend`, `invite:cancel` (both `MembersManage`) and `invite:accept` (self, `[Authorize]` route on the invitee).

```mermaid
stateDiagram-v2
    [*] --> Pending : CreatePending on AddTenantMember RequiresAcceptance true
    Pending --> Accepted : accept action - MarkAccepted stamps AcceptedAt and activates member
    Pending --> Cancelled : cancel action
    Pending --> Pending : resend action - re-queues TenantMemberInviteRequestedV1
    Accepted --> Pending : re-invite an existing member recreates then accepts or re-pends per flags
    Cancelled --> Pending : re-add member path
```

The **one live durable event** of this module rides here: an email-bearing invite queues `TenantMemberInviteRequestedV1` via `AddIntegrationEvent` (`Services/TenantMemberAdditionCore.cs:145-158`) — consumed by the Notifications module (`GameGuild.Notifications/NotificationsModule.cs:92`, `TenantInviteRequestedHandler`). The command contract declares it as `ConditionalEventTypes` (`Architecture/UseCaseEventContracts.g.cs:3,20`): only email-bearing creates/resends emit it.

Edge matrix:

| Edge | Guard | Result | Evidence |
|---|---|---|---|
| add an existing active member | dedupe path → reactivate/re-invite branches | 200 with distinct message | `Services/TenantMemberAdditionCore.cs:41-113` |
| invite without invitee email | `QueueInviteEmail` no-ops | member created, no event, no email | `:145-158` |
| accept an already-accepted invite | metadata re-stamped | 200 idempotent | `:85-91` (`Entities/TenantMemberInviteMetadata.cs:84`, `MarkAccepted`) |
| role change to the same role | `UpdateRole` unguarded | 200 | `Entities/TenantMember.cs:194` |
| deactivate the Owner membership | **no owner-protection guard** | 200 — tenant can be left ownerless | absence in `Commands/SetTenantMembershipStatus/`; the handler gate checks who acts, not who is acted on |
| cross-tenant membership write | route policy `MembersManage` + the same rule in the handler | 403 for non-holders | `Controllers/UserMembershipsController.cs:35`, `:306-316`; `Services/TenantAdministrationGuard.cs:107-119` |
| membership command from a sender that is not a manager | handler gate denies before any lookup | `AccessDeniedException` → 403, repositories untouched | `Services/TenantAdministrationGuard.cs:66-97`; tests `Commands/MembershipCommandAuthorizationTests.cs` |
| tenant admin assigns the `SystemAdmin` membership role | denied in the handler and at the controller | 403 | `Services/TenantAdministrationGuard.cs:74-78`; `Controllers/UserMembershipsController.cs:325-329` |
| registration seam pointed at a tenant that is not the default one | refused before any membership write | `AccessDeniedException` | `Commands/AddDefaultTenantMember/AddDefaultTenantMemberCommandHandler.cs:39-43` |

## 4. Usage tracking & plan changes

`TrackUsage` commands + `Entities/UsageTracking.cs` accumulate per-tenant usage; `ChangeTenantPlan` exists as a command folder — plan-change has **no event** (the designed `TenantSubscriptionPlanChangedEvent` is dead, G4 baseline) so downstream billing/limits only notice on next read.
