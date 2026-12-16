# 08 — Investor Strategy

## Instruments (by stage)

| Stage | Instrument | Investor gets |
|---|---|---|
| Angels | SAFE | revenue shares (converts at next round) |
| Pre-seed/Seed | SAFE or priced round | revenue shares + pro-rata rights |

Payouts to investors follow the quarterly profit-share cycle (see 07) — same rules as governors, pro-rata to economic rights from entry.

## Investor governance default

**Investors get revenue shares by default. Governance shares only by explicit negotiation.**

What investors actually want, in order:

1. **Economic upside** — 90% of it for angels and most seed funds. Revenue shares cover this.
2. **Downside protection** — not a vote in the quarterly cycle, but *contractual vetoes* on existential decisions.
3. **Information rights** — quarterly financials, cap-table notices.
4. **Actual voting power** — almost nobody wants this at seed; the ones who ask are strategic investors.

### Default investor package

```
Revenue shares (via SAFE conversion or direct)
+ protective provisions (contractual, per-round negotiated):
    - consent on: sale/merger, dissolution, new senior debt above cap,
      changes to their class rights
+ information rights
+ pro-rata rights
```

**Protective provisions are per-decision consent rights, not share-weight voting.** An investor can block the specific items listed in their investment docs — they do not vote on product, treasury, or anything in the quarterly cycle. The qualified-majority system (05) stays untouched. Standard VC language exists for this; counsel adapts it.

### Non-voting conversion is standard

SAFEs and priced rounds convert to **revenue shares only**, written into the docs from day one. Dual-class companies issue non-voting stock routinely (Google, Meta, Stripe). Investors accept this readily when the protective provisions are solid.

### Governance shares = negotiated exception

- Strategic investors only (partner companies wanting directional influence) — a minority case
- Priced explicitly: they pay for it or trade something (information rights, longer lockup, better terms elsewhere)
- Regardless of negotiation, minting governance shares hits the **dual-condition vote** (05) — the existing governors consent through the normal gate
- Flag for review if a single investor would hold >20% of governance outstanding

### Why governance-class scarcity protects the operating team

Coalition math degrades if governance leaks to investors by default. Example: a seed investor accumulates 12% of governance class → Tolsta ~35%, Matheus/Joel ~26% each of the enlarged pool → Tolsta+investor (47%) becomes a runnable faction, and the ⅔ dual condition starts depending on an outsider whose incentive is exit timing, not product. Keeping the governance class for the people who show up quarterly is the design: **funders own economics + specific vetoes; operators own the votes.**

### Voting-math independence (explicit)

Governance thresholds (05) are computed on the **governance class only**. Revenue-class dilution — investor rounds, team pool issuance — does not touch voting weight at all. This separation is deliberate; never "fix" it by cross-linking the classes.

- Governance: per the default above — revenue-only unless negotiated; dual-condition mint vote applies

## Investor terms
- Economic: same quarterly payout rights as everyone, pro-rata from entry snapshot
- Pro-rata rights to maintain % in subsequent rounds

## Reserve math (from 04)

Investor pool 20% of total, released in tranches per round; unraised reserve returns to the company (treasury or cancelled) by vote — never to individual governors' balances.

## Dilution hygiene

- Anti-dilution / pro-rata: standard legal docs
- Governor vesting protects against dead equity
- Option pool sized at raise time (10% baseline per 04), not inflated early

## Open questions

- [ ] Raise amount + timing for angels?
- [ ] BR or US investor base first (affects entity choice in 03)?
- [ ] Protective-provisions template — counsel to draft standard set (sale/dissolution/debt-over-cap/class-rights) before first SAFE
- [ ] Board seat / observer right — define position (offer observer to lead investors only?) before priced round

