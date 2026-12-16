# Appendix — Decisions Log

Canonical record. Append-only. Date format YYYY-MM-DD.

## Decided

| Date | Decision | Context |
|---|---|---|
| 2026-11-02 | Founders 40/30/30 (Tolsta/Matheus/Joel) of founder pool | brainstorm session |
| 2026-11-02 | Voting scope: product + treasury only | founder agreement |
| 2026-11-02 | Profit-share mandate re-voted every year | founder agreement |
| 2026-11-02 | Payouts in crypto (stablecoins) | founder agreement |
| 2026-11-02 | Operations: Brazil + US initially | founder agreement |
| 2026-11-02 | Jurisdiction research: Cayman recommended (BVI budget alt) | research session |
| 2026-11-02 | Tolsta = US resident → holds no direct foreign-entity stake; economics via DevCo | founder input |
| 2026-11-02 | **No tokens, no on-chain governance mechanics.** Equity-weighted votes on product + treasury, annual profit mandate, crypto (USDC) payouts. Offshore layer deferred; Delaware DevCo-led | founder decision |
| 2026-11-02 | **Founder vesting: 0% at 1y → 100% at 5y** (1-year cliff, then linear, 25%/yr); unvested reclaimable | founder decision |
| 2026-11-02 | Voting platform: Loomio | founder decision |
| 2026-11-02 | **Two share classes**: revenue/economic shares (receive quarterly payouts, bear pro-rata capital calls) and governance shares (vote, no economic rights). Founders hold both at 40/30/30; vesting covers both classes | founder decision |
| 2026-11-02 | **Payout cycle: quarterly (every 3 months)** — dividends/share/debt payments to revenue shareholders. **Annual vote** sets the mandate rules; execution quarterly | founder decision |
| 2026-11-02 | **Quarterly governors' meeting** (decision session): distribution is now **voted every quarter** (supersedes annual-mandate-rules model); meeting also approves next quarter's plan + compensation votes | decision session |
| 2026-11-02 | **Terminology: governors** (governance shareholders), not "founders" — class extends to future members. Initial governors Tolsta/Matheus/Joel | decision session |
| 2026-11-02 | **GameGuild is merchant of record**; creator payouts on request; 14-day refund window with automatic creator-balance clawback | decision session |
| 2026-11-02 | **Currency model**: HardCoin = fiat-backed credits (purchasable); SoftCoin = earned or bought with HardCoin only, never converts back | decision session |
| 2026-11-02 | **Compensation**: ownership and work fully separated — workers under contract | decision session |
| 2026-11-02 | **Deadlock**: Tolsta tie-breaks product decisions only; treasury/structural have no tie-breaker | decision session |
| 2026-11-02 | **Transfers**: restricted per class (superseded 2026-11-12 by ROFR-both + vested-only) | decision session |
| 2026-11-02 | **Exit for cause** = unvested reclaimed + harsher clause (defined with counsel) | decision session |
| 2026-11-02 | **Treasury vote rule**: anything outside the approved quarterly plan needs qualified majority (superseded 2026-11-12 by the dual condition) |
| 2026-11-02 | **Voting thresholds are qualified majority, never simple majority**: product + quarterly cycle votes ≥66⅔%, structural 100%. Rationale: 30+30=60% must never override the 40% holder (treasury threshold superseded 2026-11-12 by dual condition) | decision session |
| 2026-11-02 | **Runway floor: 6 months**; **sweep cadence: quarterly** | decision session |
| 2026-11-02 | **Founder loans: cash or convert at discount** (election at round) | decision session |
| 2026-11-02 | **Incorporate Delaware ASAP** (before any paid sale); Matheus + Joel both Brazil-resident | decision session |
| 2026-11-12 | **Unplanned treasury spend: dual condition** — ≥⅔ (66⅔%) of voting weight AND a majority of governors in favor (2/3 + governor-majority). Replaces the ≥70% single-threshold rule | decision session |
| 2026-11-12 | **Transfers: ROFR on BOTH classes**; only vested shares transferable (no transfer of unvested) | decision session |
| 2026-11-12 | **Deadlock clause**: 30-day cooling → mandatory mediation (30d) → shotgun buy-sell triggerable by any governor | decision session |
| 2026-11-12 | **Investor voting: no standing cap** — reviewed case-by-case per round (flag if >20% governance) | decision session |
| 2026-11-12 | **Compensation: contracts only** — voted-performance-payment mechanism removed; all work under contract | decision session |
| 2026-11-12 | **Emergency freeze: 2-of-3 governors** may freeze non-routine treasury actions pending formal vote | decision session |
| 2026-11-12 | Consistency sweep: annual/3-year mandate references removed everywhere; quarterly cycle is the only model; residency map corrected (Tolsta US; Matheus/Joel BR) | docs cleanup |
| 2026-11-12 | **Full decision matrix adopted** (05): thresholds matched to reversibility × harm × scope; emergency-action path (CEO acts → dual-condition ratification in 14d); conflict-of-interest abstention (interested weight excluded from numerator AND denominator); size ladder for spend (≤$5k CEO / ≤$50k simple / in-plan CEO / out-of-plan dual) | decision session |
| 2026-11-12 | **New governors — two doors**: (1) transfer of existing governance shares (even partial) = no acceptance vote, ROFR + vested-only apply, recipient becomes governor by ownership; (2) minting NEW governance shares (governor dilution) = **dual condition** (≥⅔ weight + governor majority, same bar as unplanned treasury), incl. investor-round governance grants | decision session, amended same day (was unanimous) |
| 2026-11-12 | **Amendment escape**: deadlock clause explicitly covers operating-agreement amendments; fallback 80% super-qualified for non-threshold amendments after two failed cycles (thresholds + class definitions stay unanimous forever) | decision session |
| 2026-11-12 | **Governor dilution: dual condition** (≥⅔ weight + governor majority), same-day amendment (was unanimous) | decision session |
| 2026-11-12 | **Investor governance default**: investors get revenue shares only + contractual protective provisions (consent on sale/dissolution/debt-over-cap/class-rights) + information/pro-rata rights. Governance shares = negotiated strategic exception via dual-condition mint. Voting thresholds computed on governance class only — revenue dilution never touches voting math | decision session |

## Proposed (awaiting founder sign-off)

| Item | Proposal |
|---|---|
| Crypto treasury custody | 2-of-3 Safe multisig (wallet only) |
| Reserve split | Founders 70 / investor pool 20 / team-advisor pool 10; community carved at seed, not pre-reserved |
| Dilution rules | pro-rata all; no anti-dilution beyond standard SAFE weighted-average; pro-rata rights granted; founders ≥50% post-seed sanity line |
| Founder loans | pre-incorporation platform spend becomes company debt; repaid first (after operating costs) before any distribution; 0% interest; documented before investor round |
| Marketplace split | creator-first: sale proceeds primarily to content creator, remainder = GameGuild platform fee (target 5–10%, per-product configurable) |
| Investor instrument | SAFE |

## Under research

- Founder-level tax modeling (BR Lei 14.754/2023 impact if BR-resident holders; Tolsta US-side) — needs BR/US counsel
