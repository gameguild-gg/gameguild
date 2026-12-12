# Identity.Tenants Event Flows

> `develop` 7ae5a28a65 · Producer/consumer census with durability. Paths relative to `apps/api/Source/Modules/GameGuild.Identity.Tenants/` unless stated.
> 2026-12-06: the producer locations that pointed into `Commands/AddTenantMember/AddTenantMemberCommandHandler.cs` were updated after PR #1465, which moved that handler's body to `Services/TenantMemberAdditionCore.cs` and added a registration-only command. The rest keeps the original snapshot.

## 1. The one live durable event

| Event | Producer | Consumer | Durability |
|---|---|---|---|
| `TenantMemberInviteRequestedV1` | `Services/TenantMemberAdditionCore.cs:145-158` (raised at `:152`; the shared add/reactivate body of `AddTenantMemberCommand` and `AddDefaultTenantMemberCommand`) + `Commands/UpdateTenantMemberInvite/` (resend) — only when an invitee email exists | `GameGuild.Notifications/NotificationsModule.cs:92` → `TenantInviteRequestedHandler` | **durable** — `AddIntegrationEvent` → `OutboxMessage` in the same transaction (`GameGuild.API/Database/ApplicationDbContext.cs:184-230`), dispatched by `GameGuild.API/Core/Eventing/OutboxDispatcher.cs:153,283` |

Contract: `ConditionalEventTypes = [TenantMemberInviteRequestedV1]` on `AddTenantMemberCommand` and `UpdateTenantMemberInviteCommand` — "an invitation event is emitted only when an email-bearing invite is created or resent" (`Architecture/UseCaseEventContracts.g.cs:3,20`). 30 command contracts total; the rest declare the generic operation event only. `AddDefaultTenantMemberCommand` (`:4`) is one of the latter: it carries no invite fields, so the registration path can never queue this event.

## 2. Seven events published into the void — `AddDomainEvent` is a discard bin

**Status at `develop` `1180bb904a` (2026-12-06): closed.** None of the seven raises exists any more — the member add and remove raises were removed in issue #1287 T8 and nothing under the module calls `AddDomainEvent`. The save pipeline is unchanged (it still only clears collected events), so the table below is kept as the record of why the raises were removed rather than wired.

`ApplicationDbContext` collects `IHasDomainEvents.DomainEvents` and then only `ClearDomainEvents()`s them — **nothing dispatches or persists in-memory domain events** (`GameGuild.API/Database/ApplicationDbContext.cs:179-183` collect, `:348-351` clear; no other consumer of the collection exists). Every `AddDomainEvent` call in the product is therefore a silent no-op:

| Event | Producer (into the void) | Intended consumers (none) |
|---|---|---|
| `TenantActivatedEvent` | `Entities/Tenant.cs:142` | — billing/limits re-enable, audit |
| `TenantDeactivatedEvent` | `:154` | — session policy, notifications pause |
| `TenantUpdatedEvent` | `:167` | — cache invalidation, audit |
| `TenantArchivedEvent` | `:181` | — retention, data-isolation |
| `TenantRestoredEvent` | `:195` | — re-enable |
| `TenantMemberAddedEvent` | former `Commands/AddTenantMember/AddTenantMemberCommandHandler.cs:81,113` — the body now lives in `Services/TenantMemberAdditionCore.cs`, which keeps the removal note at `:102,137` | — welcome, audit |
| `TenantMemberRemovedEvent` | `Commands/RemoveTenantMember/RemoveTenantMemberCommandHandler.cs:33` | — access revocation fan-out, audit |

This is a **distinct failure class from the G4 guard**: G4 catches events never constructed; these seven ARE constructed but no dispatch path exists. The wiring-gap guard cannot see them (its rule is constructor-based, `apps/api/tests/GameGuild.API.UnitTests/Architecture/wiring-gap-baseline.txt:30-31`). Fix direction: either migrate them to `AddIntegrationEvent` (durable V1 events) or add a post-save dispatcher for `IHasDomainEvents`.

## 3. Dead domain events (never constructed — baselined)

**Status at `develop` `1180bb904a` (2026-12-06): closed by issue #1184.** `TenantCreatedEvent` and `TenantDeletedEvent` are published by their producing handlers through `IPublisher`; `TenantSubscriptionPlanChangedEvent` was removed as machinery with no runtime producer. The table below is the `7ae5a28a65` record.

| Event | Baseline entry | Issue |
|---|---|---|
| `TenantCreatedEvent` | `wiring-gap-baseline.txt:39` | #1184 |
| `TenantDeletedEvent` | `:40` | #1184 |
| `TenantSubscriptionPlanChangedEvent` | `:41` | #1184 |

Note the asymmetry worth an issue comment: tenant **creation and deletion** — the highest-impact lifecycle moments — have no event at all, while intermediate transitions have discarded ones.

## 4. Audit streams

`Entities/TenantAuditLog.cs` + `GetTenantAuditLogQuery` serve the per-tenant audit view. Writes to it: none found in the module's command handlers (no `TenantAuditLog` producer) — the table is read-side only from this module's perspective; whether the Compliance.Audit module writes tenant rows is that module's package territory. Flagged as a gap (`gaps.md` T10) pending the compliance package's confirmation.
