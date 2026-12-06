# Identity.Tenants — Consolidated Gaps

> `develop` 7ae5a28a65 · NEW gaps unless noted. Paths relative to `apps/api/Source/Modules/GameGuild.Identity.Tenants/` unless stated.

> **Status at `develop` `1180bb904a` (2026-12-06).** Closed: T1 and T9 (issue #1287 — every lifecycle, bulk and metadata handler consults `ITenantAdministrationGuard`, and `TenantMutationAuthorizationIntegrationTests` pins the 403), T8 for this module (the in-memory raises were removed) and the dead-events row (issue #1184). Partly closed: T1a — the delete and archive handlers now call the entity validators, and the fix for issue #1468 completes the delete half: the purge handler loads the memberships (`GetByIdWithMembersAsync`) and `TenantRepository.DeleteAsync` enforces the contract against persisted memberships, so a tenant with active members is reliably refused. T2 — `GetTenantAuditLogQueryHandler` now throws `EntityNotFoundException` (404), while the two handler sites and `TenantService` remain. The other rows were not re-verified and keep the `7ae5a28a65` evidence. Also closed: T11 (PR #1465 — every membership command handler consults `ITenantAdministrationGuard`, and the registration seam takes no role from its sender).

## A. Authorization (critical)

| # | Gap | Evidence | Suggested severity |
|---|-----|----------|--------------------|
| T1 | **closed (#1287)** — **Unguarded tenant lifecycle verbs** — TenantsController, TenantBulkOperationsController, TenantLifecycleController, TenantMetadataController carry class-level `[Authorize]` only; update/deactivate/archive/delete/purge on any tenant by any authenticated principal; no ownership checks in handlers | `Controllers/TenantsController.cs:14`, `Controllers/TenantBulkOperationsController.cs:14`, `Controllers/TenantLifecycleController.cs:14`, `Controllers/TenantMetadataController.cs:15`; `Commands/UpdateTenant/UpdateTenantCommandHandler.cs:11-19`, `Commands/DeleteTenant/DeleteTenantCommandHandler.cs:11-19` | **critical** |
| T11 | **closed (PR #1465)** — **Membership commands had no caller check in the handler** — adding a member, changing a role, activating or deactivating a membership, removing one and the invite actions were enforced only in `UserMembershipsController`, so any other in-process sender inherited nothing | then: absence in `Commands/AddTenantMember/`, `Commands/UpdateTenantMemberRole/`, `Commands/SetTenantMembershipStatus/`, `Commands/UpdateTenantMemberInvite/`, `Commands/RemoveTenantMember/`; now `Services/TenantAdministrationGuard.cs:66-97`, called first at `Commands/AddTenantMember/AddTenantMemberCommandHandler.cs:28`, `Commands/UpdateTenantMemberRole/UpdateTenantMemberRoleCommandHandler.cs:25`, `Commands/SetTenantMembershipStatus/SetTenantMembershipStatusCommandHandler.cs:20`, `Commands/UpdateTenantMemberInvite/UpdateTenantMemberInviteCommandHandler.cs:23`, `Commands/RemoveTenantMember/RemoveTenantMemberCommandHandler.cs:17`; pinned by `Commands/MembershipCommandAuthorizationTests.cs` | **high** (the tenant's electorate could be rewritten by any sender) |
| T1a | **closed (#1287 T1a; completed by the fix for issue #1468)** — both handlers call the validators, and the deletion contract now holds for every caller regardless of what it loaded: the purge handler loads the memberships (`GetByIdWithMembersAsync`) so the entity contract counts the persisted census, and `TenantRepository.DeleteAsync` additionally refuses a tenant that is not archived or that has an active, not-soft-deleted `TenantMember` row in the database, throwing `BusinessRuleViolationException("Tenant.ValidateForDeletion", …)` → 422 — bulk hard delete and bulk purge inherit it as per-item failures | `Entities/Tenant.cs:284-297`; `Commands/DeleteTenant/DeleteTenantCommandHandler.cs:21-38`; `Repositories/TenantRepository.cs:15-21,121-151`; pinned by `GameGuild.Identity.Tenants.UnitTests/Repositories/TenantRepositoryTests.cs` and `GameGuild.Identity.Tenants.IntegrationTests/TenantMutationAuthorizationIntegrationTests.cs` | high (was: a purge with persisted active members was not reliably refused) |
| T7 | Owner-membership deactivation has no owner-protection guard (tenant can be left ownerless). Still open after PR #1465: the handler gate checks who acts, not who is acted on, and a manager can still suspend or re-role the Owner | `Commands/SetTenantMembershipStatus/`, `Commands/UpdateTenantMemberRole/` | medium |

## B. Error semantics (the E9 class)

| # | Gap | Evidence | Severity |
|---|-----|----------|----------|
| T2 | **partly closed** — Not-found → 500: `GetTenantAuditLogQueryHandler` (`KeyNotFoundException`), `UpdateTenantCommandHandler` and `DeactivateTenantCommandHandler` (`InvalidOperationException`) — correct pattern `EntityNotFoundException`→404 exists in the shared middleware but is unused here | `Queries/GetTenantAuditLog/GetTenantAuditLogQueryHandler.cs:20`; `Commands/UpdateTenant/UpdateTenantCommandHandler.cs:16`; `Commands/DeactivateTenant/DeactivateTenantCommandHandler.cs:16`; mapping `GameGuild.SharedKernel/Middlewares/ExceptionHandlingMiddleware.cs:124-143` | high |
| T3 | Duplicate-slug create → `InvalidOperationException` → 500 (should be 409) | `Commands/CreateTenant/CreateTenantCommandHandler.cs:24-28` | medium |

## C. Events

| # | Gap | Evidence | Severity |
|---|-----|----------|----------|
| T8 | **closed for this module (#1287 T8)** — 7 events published via `AddDomainEvent` are collected-then-cleared by `ApplicationDbContext` — never dispatched or persisted; member-remove invisibility is the sharpest case | `Entities/Tenant.cs:142,154,167,181,195`; `Commands/AddTenantMember/AddTenantMemberCommandHandler.cs:81,113`; `Commands/RemoveTenantMember/RemoveTenantCommandHandler.cs:33`; discard site `GameGuild.API/Database/ApplicationDbContext.cs:179-183,348-351` | high |
| T8a | (companion to T8, repo-wide) the `AddDomainEvent` mechanism itself is a discard bin — either wire a post-save dispatcher or migrate to `AddIntegrationEvent`; same finding filed from `docs/identity/users/` | `GameGuild.API/Database/ApplicationDbContext.cs:348-351` | high (cross-module) |
| — | **closed (#1184)** — `TenantCreatedEvent` / `TenantDeletedEvent` / `TenantSubscriptionPlanChangedEvent` dead | already baselined `apps/api/tests/GameGuild.API.UnitTests/Architecture/wiring-gap-baseline.txt:39-41` (#1184) | filed |
| T10 | `TenantAuditLog` table has no writer in this module — the per-tenant audit view reads a table nothing populates | read path `Controllers/TenantLifecycleController.cs:149`, `Repositories/TenantRepository.cs:188`; no `new TenantAuditLog` in product sources | high (audit gap; confirm against Compliance.Audit package) |

## D. Dead code / wiring

| # | Gap | Evidence | Severity |
|---|-----|----------|----------|
| T4 | `TenantService` (6 methods, E9-style throws) has zero consumers | `Services/TenantService.cs:77-143` | low |
| T5 | `ChangeTenantPlan` folder holds only the orphan `PlanChangeRequest` DTO — no command/handler/route; plan changes owned by Commerce.Billing | `Commands/ChangeTenantPlan/PlanChangeRequest.cs` | low |
| T6 | 4 routed commands without validators: `RecoverTenant`, `SetTenantMembershipStatus`, `ValidateTenant` (+ the orphan folder) | `Commands/*/` census | medium |

## E. Tests

| # | Gap | Evidence | Severity |
|---|-----|----------|----------|
| T9 | **closed** — No test pins the authorization posture of T1 (integration suite covers CRUD only) | `GameGuild.Identity.Tenants.IntegrationTests/TenantCrudIntegrationTests.cs` | medium |

## Suggested issue split

1. `bug(identity): tenant lifecycle verbs require permission policies — any authenticated principal can delete or purge arbitrary tenants` (T1+T1a+T9) — platform-grade severity. Filed as issue #1287 and closed; it closed T1a only partly, and the fix for issue #1468 completed it, see its row.
2. `bug(identity): tenants not-found signals as 500 — use EntityNotFoundException for 404` (T2+T3).
3. `bug(platform): AddDomainEvent events are discarded by the save pipeline — 7 tenant events published into the void` (T8+T8a; coordinate with the Authorization/Users packages' identical finding).
4. `chore(identity): remove dead TenantService and orphan PlanChangeRequest + add validators` (T4+T5+T6).
5. `bug(identity): TenantAuditLog has no writer` (T10).
