# Tenant Lifecycle Flow — create, update, activate, archive, delete, purge

> Family F1 of `GameGuild.Identity.Tenants` · `develop` 7ae5a28a65. Paths relative to `apps/api/Source/Modules/GameGuild.Identity.Tenants/` unless stated.

## 1. The flow

```mermaid
flowchart TD
    CREATE["POST v1 tenants - class Authorize only"] --> OWN["creator added as TenantMember Owner - CreateTenantCommandHandler.cs 38-49"]
    OWN --> UPD["PATCH or PUT tenants id - class Authorize only"]
    OWN --> ACT["tenants id activate - Authorize only"]
    ACT --> DEACT["tenants id deactivate - Authorize only"]
    UPD --> ARCH["tenants id archive - sets IsArchived and IsActive false - Tenant.cs 173-183"]
    ARCH --> UNARCH["tenants id undelete - Unarchive sets IsActive true - Tenant.cs 187-199"]
    UPD --> SDEL["DELETE tenants id - repository delete - soft or hard by implementation"]
    SDEL --> RECOVER["tenants id recover or bulk undelete - Commands RecoverTenant RestoreTenant"]
    SDEL --> PURGE["tenants id purge or bulk purge - Owner or system administrator - deletion contract enforced"]
    ARCH -->|"raises TenantArchivedEvent - discarded see event-flows"| VOID["in-memory void"]
```

## 2. Endpoint inventory (F1)

| Route | Request | Auth | Handler |
|---|---|---|---|
| POST `v{v}/tenants` | `CreateTenantCommand` | `[Authorize]` (class) — self-service, creator becomes Owner | `Commands/CreateTenant/` |
| GET `v{v}/tenants` / `tenants/{id}` | `GetTenantsPageQuery` / `GetTenantByIdQuery` (+slug/active/search variants) | `[Authorize]` (class) | `Queries/` |
| PATCH/PUT `v{v}/tenants/{id}` | `UpdateTenantCommand` | `[Authorize]` (class) | `Commands/UpdateTenant/` |
| DELETE `v{v}/tenants/{id}` | `DeleteTenantCommand` | `[Authorize]` (class) | `Commands/DeleteTenant/` |
| POST `tenants:validate` | `ValidateTenantCommand` | `[Authorize]` (class) | `Commands/ValidateTenant/` |
| `tenants/{id}:activate/:deactivate/:archive/:undelete/:purge` | lifecycle commands | `[Authorize]` (class) | `Commands/Activate|Deactivate|Archive|Restore|*Tenant/` |
| `tenants/{id}/audit-log` | `GetTenantAuditLogQuery` | `[Authorize]` (class) | `Queries/GetTenantAuditLog/` |
| bulk `tenants:create/update/replace/delete/activate/deactivate/archive/undelete/purge` | `Bulk*TenantsCommand` ×9 | `[Authorize]` (class) | `Commands/Bulk*/` |
| settings `tenants/{id}/settings[…feature-flags/system-limits/integration-settings]` | settings ops | **`SettingsRead`/`SettingsManage`** | `Commands/TenantSettingsOperations.cs` |
| metadata `tenants/{id}/metadata[/custom-fields|/tags]` | metadata ops | `[Authorize]` (class) | `Commands/TenantMetadataOperations.cs` |

## 3. Edge matrix

| Edge | Guard | Result | Evidence |
|---|---|---|---|
| create with duplicate slug | `IsSlugUniqueAsync` check → `InvalidOperationException` | **500** (not 409) | `Commands/CreateTenant/CreateTenantCommandHandler.cs:24-28` |
| update missing tenant | `tenant == null → InvalidOperationException` | **500** (E9 class) | `Commands/UpdateTenant/UpdateTenantCommandHandler.cs:23` |
| deactivate missing tenant | same | **500** | `Commands/DeactivateTenant/DeactivateTenantCommandHandler.cs:22` |
| audit-log for missing tenant | `EntityNotFoundException` | **404** (500 at `7ae5a28a65`) | `Queries/GetTenantAuditLog/GetTenantAuditLogQueryHandler.cs:20` |
| archive an archived tenant | idempotent since issue #1287 — answers "Tenant is already archived" without touching the row (re-stamped `ArchivedAt` at `7ae5a28a65`) | 204, no body | `Commands/ArchiveTenant/ArchiveTenantCommandHandler.cs:23` |
| archive without reason | default `reason = ""` | 204, no body | `:173` |
| undelete a tenant that is not archived (`POST /tenants/{id}:undelete`) | idempotent since issue #1287 — answers "Tenant is not archived" without reactivating (reactivated anyway at `7ae5a28a65`) | 204, no body | `Commands/RecoverTenant/RecoverTenantCommandHandler.cs:22` |
| DELETE on a tenant (it is the soft delete: the controller sends `ArchiveTenantCommand`) | the management guard and the idempotent archive check since issue #1287 | 204, no body | `Controllers/TenantsController.cs` |
| purge a tenant that is not archived (`POST /tenants/{id}:purge`) | `ValidateForDeletion()` is consulted since issue #1287 T1a, and since the fix for issue #1468 the repository refuses a not-archived tenant too | **422** "Tenant must be archived before deletion." | `Commands/DeleteTenant/DeleteTenantCommandHandler.cs:32-38`; `Repositories/TenantRepository.cs:121-151` |
| purge a tenant with active members | reliable since the fix for issue #1468 — the purge handler loads the memberships (`GetByIdWithMembersAsync`) so the entity contract counts the persisted census, and `TenantRepository.DeleteAsync` additionally counts active `TenantMember` rows in the database (inactive or soft-deleted rows do not block) | **422** "Tenant has N active members. Remove members before deletion." (was: not reliable since issue #1287 T1a — 422 only for a membership the request already loaded; a system administrator, who skips that lookup, never triggered it — 200, members orphaned at `7ae5a28a65`) | `Commands/DeleteTenant/DeleteTenantCommandHandler.cs:21-38`; `Repositories/TenantRepository.cs:15-21,121-151`; `Entities/Tenant.cs:258-263,284-297` |
| bulk delete with HardDelete flag (and bulk purge) | per-item try/catch; since the fix for issue #1468 the repository's deletion-contract check runs per item, so a tenant refused by the contract counts as a failed item without affecting the rest of the batch (the authorization pre-flight is unchanged) | 200 + accounting | `Commands/BulkDeleteTenants/BulkDeleteTenantsCommandHandler.cs:50-67`; `Commands/BulkPurgeTenants/BulkPurgeTenantsCommandHandler.cs:42-53`; `Repositories/TenantRepository.cs:121-151` |
| lifecycle on another user's tenant | `ITenantAdministrationGuard` in every mutation handler since issue #1287 | **403** (200 at `7ae5a28a65`) | `Abstractions/ITenantAdministrationGuard.cs`; `README.md`, headline finding 1 |

## 4. The E9 class — not-found→500 (full list)

| Site | Exception | Should be |
|---|---|---|
| `Queries/GetTenantAuditLog/GetTenantAuditLogQueryHandler.cs:20` | `KeyNotFoundException` → `EntityNotFoundException` | 404 — done |
| `Commands/UpdateTenant/UpdateTenantCommandHandler.cs:23` | `InvalidOperationException` | 404 |
| `Commands/DeactivateTenant/DeactivateTenantCommandHandler.cs:22` | `InvalidOperationException` | 404 |
| `Services/TenantService.cs:77,91,100,112,127,143` (dead code, same pattern) | `InvalidOperationException` | 404 |

Mapping: only `DomainException`/`EntityNotFoundException` get 404/422 (`GameGuild.SharedKernel/Middlewares/ExceptionHandlingMiddleware.cs:124-133`); everything else falls to the 500 handler (`:143`).
