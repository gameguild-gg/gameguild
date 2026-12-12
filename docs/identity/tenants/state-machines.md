# Identity.Tenants State Machines

> `develop` 7ae5a28a65 · Mermaid `stateDiagram-v2`, no parentheses or colons in labels. Paths relative to `apps/api/Source/Modules/GameGuild.Identity.Tenants/`.

## 1. Tenant activity × archive — derived, flag-written

Like Users, the tenant has no status column: `IsActive` and `IsArchived` flags, mutated by unguarded methods that also stamp timestamps.

```mermaid
stateDiagram-v2
    [*] --> Active : create - IsActive true IsArchived false
    Active --> Inactive : Deactivate sets IsActive false
    Inactive --> Active : Activate
    Active --> Archived : Archive sets IsArchived true AND IsActive false - Tenant.cs 173-183
    Archived --> Active : Unarchive clears archive AND reactivates - Tenant.cs 187-199
    Inactive --> Archived : Archive from inactive
    Archived --> Deleted : Purge - guard then ValidateForDeletion - archived and no active members
    Deleted --> Active : Recover or Restore command via repository
    Deleted --> Purged : no such transition - no tenant command removes the row
```

Transitions audit:

| Transition | Guard | Evidence |
|---|---|---|
| → Archived | `ValidateForArchive` (`Entities/Tenant.cs:269-279`) is consulted by the archive command since issue #1287 T1a; it refuses a tenant that is already archived, and active members do not block | `Commands/ArchiveTenant/ArchiveTenantCommandHandler.cs:28-36` |
| → Deleted (the purge verbs) | `ValidateForDeletion` (`Entities/Tenant.cs:284-297`): archived first and no active members. Since the fix for issue #1468 the purge handler consults it on the loaded memberships and `TenantRepository.DeleteAsync` enforces it again against persisted rows (422; a failed item on the bulk paths). Every purge verb soft-deletes; nothing removes the row | `Commands/DeleteTenant/DeleteTenantCommandHandler.cs:19-41`; `Repositories/TenantRepository.cs:121-151` |
| Archive→Active via Unarchive | unconditional | `Entities/Tenant.cs:187-199` |

Validation result types that exist on the entity: `ValidateForMemberAddition` (`:207`), `ValidateConfiguration` (`:237`), `ValidateForArchive` (`:278`), `ValidateForDeletion` (`:293`). The deletion validator is consulted by the purge handler and enforced against persisted memberships since the fix for issue #1468 — the handler loads the graph and the repository refuses a tenant that is not archived or that has an active membership (`Repositories/TenantRepository.cs:121-151`; see `gaps.md` T1a); `ValidateConfiguration` remains unconsulted.

## 2. Membership state

```mermaid
stateDiagram-v2
    [*] --> InvitedPending : AddTenantMember RequiresAcceptance true - IsActive false + Pending metadata
    [*] --> ActiveMember : RequiresAcceptance false - IsActive true
    InvitedPending --> ActiveMember : invite accept - MarkAccepted + activate
    InvitedPending --> CancelledInvite : invite cancel
    ActiveMember --> InactiveMember : SetTenantMembershipStatus deactivate - reason optional
    InactiveMember --> ActiveMember : activate
    ActiveMember --> RoleChanged : UpdateRole - no guard
    RoleChanged --> ActiveMember
```

Roles: `TenantRole` (`TenantRole.cs`, Owner/Admin/Member family). No state guards on role change or status flips (`Entities/TenantMember.cs:172-194`).

## 3. Invite metadata state

`Pending → Accepted | Cancelled` with `MarkAccepted(now)` stamping `AcceptedAt` (`Entities/TenantMemberInviteMetadata.cs:5-45`); full anatomy in `flows/membership-and-invites-flow.md` §3.

## 4. Usage tracking

`Entities/UsageTracking.cs` accumulates counters — not a state machine; `TrackUsageCommand` appends usage records (validated), consumed by quota/limit checks elsewhere.
