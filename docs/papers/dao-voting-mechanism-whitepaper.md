# GameGuild DAO Whitepaper — Voting Mechanism

**Internal white paper — Engineering & Product**

**Status:** Draft for review

**Author:** [@mathrmartins](https://github.com/mathrmartins)

**Date:** December 2026

**Issue:** [#47 — DAO Whitepaper — Voting Mechanism](https://github.com/gameguild-gg/gameguild/issues/47)

---

## 1. Purpose

This paper defines how members of a GameGuild community vote on proposals: who may vote, how voting power is determined, how a proposal travels from submission to outcome, which rules protect the result, and how the mechanism relates to the platform's existing sign-in and tenancy. It covers the voting mechanism only, the scope agreed when #47 was reopened on 2026-11-02. It is a concept and policy document, not an implementation spec: schema, API design and the first consumer feature are follow-on work once the model here is agreed.

### How to read this paper

Every statement about the platform is labelled, so that reviewers can tell fact from recommendation.

| Label | Meaning |
|---|---|
| **Decided** | Recorded in this repository, in `governance/appendix-decisions-log.md`. This paper relies on it and does not change it. |
| **Existing** | Present in the code or the documentation today. Appendix A gives the source of each. |
| **Proposed** | This paper's recommendation, pending maintainer review. Numbers are starting values, collected in Appendix B. |

---

## 2. Scope and the decisions this paper builds on

### 2.1 Scope

In scope, from the issue, each with the section that covers it:

1. Purpose and rationale for a voting layer on GameGuild (Section 3)
2. Membership and voting power model (Section 5)
3. Proposal lifecycle: submission, discussion window, voting window, execution and outcome (Section 6)
4. Voting mechanics: quorum, thresholds, tie-breaking, vote types (Section 7)
5. Snapshot and timelock rules (Section 8)
6. Delegation (Section 9, deferred)
7. Relationship to existing platform authentication and tenant boundaries (Section 10)
8. Security considerations: sybil resistance, vote buying, flash-loan-style power manipulation (Section 11)
9. Phased roadmap (Section 12)

Out of scope, from the issue, and not covered here as capabilities of the voting layer:

- Earnings, revenue or profit sharing, or any token value distribution
- Treasury management and fund allocation
- Legal entity and regulatory structure
- Full tokenomics

The company-level counterparts of these topics live in the `governance/` directory and are not restated here.

### 2.2 Recorded decisions that constrain the design

All rows are **Decided**.

| Date | Recorded decision | Consequence for this paper |
|---|---|---|
| 2026-11-02 | No tokens, no on-chain governance mechanics. Equity-weighted votes on product and treasury. | Platform voting cannot draw power from a token or an on-chain balance. The mechanism is off-chain. |
| 2026-11-02 | Voting platform is Loomio; voting scope is product and treasury; the decisions log is the canonical record. | Company decisions stay in the governors' process. The platform layer neither replaces nor replicates it. |
| 2026-11-02 | Governor votes use qualified majorities, never a simple majority. Unplanned treasury spend needs a dual condition (2026-11-12). | Those thresholds protect an equity-weighted electorate of three governors. They are not transposed to a member electorate (Section 7.6). |
| 2026-11-02 | HardCoin is fiat-backed credits; SoftCoin is earned or bought with HardCoin and never converts back. | Neither coin may confer voting power. Both can be bought, so coin-weighted voting would be pay-per-vote. |
| 2026-11-12 | Compensation is contracts only. There is no voted-payment mechanism. | A platform vote can never create a payment obligation. |

`governance/README.md` labels the pack "DRAFT / BRAINSTORM", while its appendix calls itself the canonical record. This paper takes the decisions log as the reference and changes none of its rows.

### 2.3 Where the issue and the decisions log differ

The issue's scope list names "wallet-based identity via Web3AuthService" and "flash-loan-style power manipulation". Both read naturally in a token-weighted model, and the decisions log rules that model out. This paper follows the decisions log:

- A wallet is a way to sign in. It proves control of a key and identifies an account. It carries no voting power (Section 10.2).
- Flash-loan manipulation cannot occur while nothing borrowable confers power. Section 11.4 states the rule that keeps it that way, and what a token-weighted model would have to add if one were ever adopted.

Maintainers confirm this reading in Open question 1. If the intent is the opposite, a token-weighted DAO, that reverses a recorded decision. Section 5 is then the part to rewrite, and the lifecycle and integrity rules in Sections 6 to 11 still apply.

### 2.4 What this paper replaces

The original request of 2024 predates the rescope, and the repository used to describe a different model: a Game Guild governance token (GGG) whose holders vote with token weight through the Tally framework, with approved proposals executed by smart contracts, and leadership elected and removable by community vote. The notes that described it, `docs/papers/whitepaper.md` and `docs/papers/tokenomics.md`, were later removed from the repository. The 2026-11-02 decision replaced the model they described.

This paper keeps two ideas from that concept and drops the rest:

- **Any member may propose.** Kept (Section 6.1).
- **A result is executed where it takes effect.** Kept, narrowed to pre-authorized action templates (Section 8.4).
- **Token weight, transferable tokens, on-chain execution.** Dropped. Each contradicts the recorded decision, and each opens one of the attacks in Section 11.
- **Community election and removal of leadership.** Dropped. Roles and company governance are outside the voting layer (Sections 3.3 and 8.4).

---

## 3. Why a voting layer on GameGuild

### 3.1 The need

GameGuild communities already make collective choices. The platform does not record them.

- **Which recurring event to run next.** #5 asks for weekly workshops proposed by members, with the community picking.
- **Which course proposal to produce next.** Course proposals exist today as records with a status (`CourseProposal`, `CourseProposalStatuses`), submitted through the public creator pipeline. Nothing lets a community say which one it wants.
- **How a community wants its own spaces run.**

Today those choices are made by whoever administers the community, or by polls run outside the platform. An external poll has no notion of who was eligible, when the electorate was fixed, what rules applied, or whether the result was acted on. What is missing is not the poll. It is a trustworthy record, and an outcome that takes effect where the decision belongs.

### 3.2 Why build it into the platform

Three properties argue for it:

1. **The platform already holds the membership a community vote needs**: accounts, their status, and tenant membership (Section 5).
2. **A result can take effect where it belongs.** A vote on the next recurring event can schedule that event, instead of being copied by hand into another tool (Section 8.4).
3. **The platform can keep a tamper-evident record** of who was eligible, what was cast and when. An external poll cannot (Section 11.6).

### 3.3 Non-goals

A platform vote is none of the following:

1. **Not a legal DAO.** It creates no entity, no ownership and no monetary rights.
2. **Not binding on the company.** Product direction, treasury and compensation stay with the governors under `governance/05-governance.md`.
3. **It moves no money.** No vote allocates or transfers HardCoin, SoftCoin, payouts or bounty rewards.
4. **No token.** Nothing that can be bought, borrowed or transferred confers voting power.

---

## 4. Two decision layers, kept apart

Company governance exists today. The platform voting layer is what this paper proposes. They answer different questions and must not be merged.

| | Company governance | Platform voting layer (this paper) |
|---|---|---|
| Question answered | What does the company do? | What does a community want? |
| Who votes | Governors, the holders of governance shares | Members of a tenant |
| Weight | Equity-weighted | One member, one vote (proposed) |
| Thresholds | Qualified majorities; a dual condition for unplanned treasury spend | Simple majority of decided ballots, plus quorum (proposed) |
| Decides | Product direction, treasury, the quarterly cycle, structure | Choices inside one tenant, through pre-authorized actions; otherwise advisory |
| Where | Loomio and the governors' meeting | In the product |
| Record | `governance/appendix-decisions-log.md` | Append-only vote ledger (proposed) |
| Money | Yes, within the treasury rules | Never |

Three rules keep them apart:

1. **A platform vote is an input to the governors, never an obligation.** When governors adopt the outcome of a platform vote, the decision is theirs and is recorded in the decisions log as such.
2. **A tenant can widen a vote's effect only through action templates** authorized by that tenant's Owner or Admin (Section 8.4). No tenant setting lets a vote reach money, roles or another tenant.
3. **On conflict the decisions log wins.** A platform outcome that contradicts a recorded company decision is recorded as a dissenting signal, not executed.

---

## 5. Membership and voting power model

### 5.1 Constituency: the tenant

**Proposed.** Every proposal belongs to exactly one tenant, and its electorate is the active membership of that tenant.

- A person who belongs to several tenants votes once in each tenant's proposals, on that tenant's business. Voting power does not cross tenants.
- There is no platform-wide constituency in Phase 1. **Existing:** self-service registrations join the public GameGuild tenant automatically (`DefaultTenantMembershipProvisioner`). "Member of the platform" is therefore not a community with a shared stake, and a platform-wide vote would need eligibility rules and an owner of its own. It is deferred (Open question 4).

### 5.2 Who is eligible

Eligibility is evaluated once, when the proposal is submitted (Section 8.1). A member is in the electorate when all of the following hold at that moment.

| # | Criterion | Basis | Status |
|---|---|---|---|
| 1 | The account is active, not suspended and not deleted | `User.IsActive`, `User.IsSuspended` | Existing fields; their use here is proposed |
| 2 | The membership in the tenant is active | `TenantMember.IsActive` | Existing field; its use here is proposed |
| 3 | The tenant itself is active and not archived | `Tenant.IsActive`, `Tenant.IsArchived` | Existing fields; their use here is proposed |
| 4 | The membership carries a voting role | `TenantMember.Role` | Proposed |
| 5 | The person behind the account has been verified | `User.IsEmailVerified` | Proposed; Open question 3 |
| 6 | The account and the membership are older than the tenant's minimum age | Account creation date; membership join date | Proposed |
| 7 | The account is not excluded by an integrity decision | Compliance hold; TrustSafety | Proposed |

**Voting roles (criterion 4).** **Existing:** tenant roles are Owner, Admin, Moderator, Member, Guest, Contributor and Viewer. **Proposed:** Owner, Admin, Moderator, Member and Contributor vote. Guest and Viewer do not. Guest is documented as limited read-only access and Viewer as read-only access to public content, so neither holds a stake in the community, and a tenant may not extend the right to them (Open question 5).

**Minimum age (criterion 6).** Proposed default: seven days for the account and seven days for the membership in that tenant, each adjustable by the tenant up to ninety days. Its purpose is to make it costly to create accounts for the sake of one vote (Section 11.2). Its cost is that a new member cannot vote on proposals submitted in their first week. They vote on the next one.

**Hierarchy does not matter.** **Existing:** `TenantMember` records an organizational parent (`ParentMemberId`), and its documentation states that the hierarchy is for organizational purposes only and does not affect permission inheritance. It does not affect voting either. A team lead has the same one vote as a team member.

### 5.3 Weight: one member, one vote

**Proposed.** Every eligible member has weight 1 (Open question 2). Weight is not transferable, is not delegable in Phase 1 (Section 9), and cannot be bought.

| Model | Verdict | Reason |
|---|---|---|
| One member, one vote | **Adopted** | It is what a community vote is: a count of people. Nothing in it can be purchased or borrowed. |
| Coin-weighted (HardCoin or SoftCoin) | Rejected | HardCoin is bought with money, and SoftCoin can be bought with HardCoin. Weight would follow spending, which makes the vote a sale. |
| Token- or wallet-weighted | Not available | Ruled out by the 2026-11-02 decision. Section 11.4 lists what a future model would need. |
| Role-weighted (tenant roles) | Rejected | Roles are granted by administrators to delegate work. Weighting them would let administrators decide votes by granting roles. |
| Reputation- or achievement-weighted | Deferred | No reputation measure has been designed for this purpose, and any activity score can be farmed. Revisit only with evidence. |
| Equity-weighted | Not applicable | That is the governors' layer (Section 4). |

### 5.4 Roles in the voting layer

Roles carry no weight. **Proposed:** they decide who may do what around a proposal.

| Role | Responsibilities |
|---|---|
| Owner, Admin | Turn voting on for the tenant. Authorize action templates. Cancel a scheduled execution during the timelock, with a recorded reason (Section 8.3). |
| Moderator | Work the review queue (Section 6.2). |
| Member, Contributor | Submit proposals and vote, within rate limits. |
| Guest, Viewer | Read proposals, discussions and results. |

### 5.5 One person, several accounts

**Existing.** The platform does not consolidate one person's accounts across sign-in methods. Signing in with a wallet creates an account of its own, and no endpoint attaches a wallet to an account that already exists (Section 10.2).

**Consequence.** "One member, one vote" is enforced per account. A person holding two accounts holds two ballots.

**Proposed, Phase 1.** Reduce the opening without claiming to close it:

- Require a verified identity (criterion 5).
- Keep wallet-native accounts out of the electorate until linking exists (Section 10.2).
- Apply the minimum age (criterion 6).
- Rate-limit submissions and ballots.
- Review anomalies during the timelock (Section 8.3).

Section 11.8 states the limit plainly. Account linking (Section 12, Phase 2) would close one duplicate: the wallet-native account of a person who also holds a verified account. It would not tell two accounts with two verified email addresses apart, and nothing in this paper proves that one person holds one account.

---

## 6. Proposal lifecycle

**Proposed.** A proposal moves through fixed states. Each transition has one allowed actor and is written to the ledger (Section 11.6).

| State | Entered when | Left when |
|---|---|---|
| Draft | The author saves it. Only the author sees it. | The author submits it, or discards it. |
| In review | Submitted | A moderator or an automated check admits it to discussion, or rejects it, within the review limit. |
| Discussion | Admitted | The discussion window ends. |
| Voting | The discussion window ends | The voting window ends. |
| Succeeded, Defeated, Quorum not met | The voting window closes and the tally is computed | Final, except for a succeeded executable proposal. |
| Scheduled | A succeeded executable proposal enters the timelock | The timelock ends, or the execution is cancelled. |
| Executed | The action ran | Final. |
| Execution failed | The action could not run | Final after retries, and recorded. |
| Cancelled | An authorized cancellation with a reason | Final. |
| Withdrawn | The author withdraws it before voting starts | Final. |

### 6.1 Submission

- Any member with a voting role may submit, within a limit on open proposals per member and per tenant.
- Submission fixes the electorate (Section 8.1). It is therefore the moment that matters, not the start of voting.
- The proposal states its kind. It is executable, naming one action template that the tenant has authorized, or it is advisory.

### 6.2 Review

Review protects the queue, not the opinion. It rejects a proposal only for a stated reason: it is not a question a vote can decide, it duplicates an open proposal, it breaks platform policy, or it is spam. Review may not reject a proposal for its content or its likely outcome. Proposed limit: two business days, after which the proposal proceeds automatically.

### 6.3 Discussion window

- Fixed length. No ballots are accepted.
- The proposal text is frozen when discussion starts. A material change withdraws the proposal and requires a new submission, with a new electorate.
- Proposed default: five days.

### 6.4 Voting window

Fixed length. No early end and no early execution (Section 7.5). Proposed default: five days.

### 6.5 Outcome

The outcome is computed once, when the window closes, under Section 7. An executable proposal that succeeds then waits out the timelock (Section 8.3). An advisory proposal ends at its outcome: the result is published and the record is complete.

### 6.6 Re-submission

A proposal that was defeated, or that failed quorum, may be resubmitted after a cooldown unless its content has materially changed. Proposed default: fourteen days. The cooldown keeps a defeated question from being re-asked immediately, and leaves room to bring it back with a different case.

---

## 7. Voting mechanics

### 7.1 The ballot

Three options: **For**, **Against**, **Abstain**. Every ballot in an electorate carries the same weight, 1.

### 7.2 Approval

**Proposed.** A proposal is approved when For is strictly greater than Against.

- Abstentions count neither for nor against.
- The question is decided by the members who took a position. A member who abstains has registered participation, not a preference.

### 7.3 Quorum

**Proposed.** A proposal is decided only if enough of the electorate took part. Participation counts every ballot cast, abstentions included.

> Quorum is met when ballots cast are at least **20 % of the electorate at the snapshot** and at least **5 ballots**.

- The percentage keeps a large tenant from being decided by a handful.
- The floor keeps a small tenant from being decided by two people. A tenant with fewer than five eligible members cannot reach quorum, and for it the mechanism is not available.
- The denominator is the electorate recorded at submission, minus exclusions recorded before the window opens (Section 8.2). It never changes with turnout, and it does not change during the vote.
- A tenant may raise its quorum within platform bounds. It may not lower it below the floor.

Quorum not met is an outcome in its own right, distinct from defeat. Nothing was decided, and the question may come back (Section 6.6).

### 7.4 Ties and non-results

- **For equals Against: the proposal fails.** The status quo stands. There is no tie-breaking vote in the platform layer.
- **No ballots cast: quorum is not met.**

### 7.5 Changing a ballot; no early end

- A voter may change a ballot, or switch to abstain, until the window closes. The last ballot counts. Earlier ballots are superseded, not deleted (Section 11.6).
- The window ends at a fixed instant for everyone. There is no early termination when a result is mathematically certain. Ending early rewards whoever casts last and punishes whoever had planned to vote later.

### 7.6 Why these rules differ from two existing precedents

| Precedent | Rule | Why the platform layer differs |
|---|---|---|
| Governors' votes (`governance/05-governance.md`) | Qualified majorities at or above 66⅔ %, 100 % for structural items, a dual condition for unplanned treasury spend | Those thresholds exist so that a 60 % coalition cannot override a 40 % holder in an electorate of three, where money and structure are at stake. A member electorate has no such holder, and no money is at stake (Section 3.3). A simple majority of decided ballots is the defensible rule. |
| Testing Lab committee review (`GameGuild.TestingLab`) | A decision passes when matching votes exceed half of all active committee members. If every reviewer voted and the votes tie, an authorized actor may decide either way. | A committee is small and appointed, and every reviewer is expected to vote, so a majority of all reviewers is the right test. A community electorate is open and turnout varies, so the test is a majority of decided ballots gated by quorum. The full-turnout tie is left to an actor because a committee must reach a decision. A community proposal can fail and be resubmitted. |

### 7.7 Multi-option ballots

#5 describes a choice among several proposed events, which a for/against ballot does not express. A multi-option ballot, one choice among several options, is a natural extension and is not defined here. It needs a tally rule and a product decision that belong to #5. Any such ballot would inherit this paper's electorate, snapshot, window and ledger rules unchanged.

Phase 1 therefore offers only the binary form of #5: whether one proposed event takes place. Choosing one event among several waits for the multi-option rule.

---

## 8. Snapshot and timelock rules

### 8.1 The snapshot is taken at submission

**Proposed.** When a proposal is submitted, the platform records the electorate once:

- the eligible members, each under a pseudonym (Section 11.7), each with weight 1;
- the size of the electorate, which is the quorum denominator;
- the parameters in force: windows, quorum and approval threshold.

Why at submission, and not when voting starts:

1. **The electorate is fixed before anyone can campaign for the proposal.** Accounts created after a proposal is visible cannot vote on it.
2. **The quorum denominator is known from the first day of discussion.** Members can see what participation is needed.
3. **It is deterministic.** Nothing that happens during discussion changes who votes.

The cost: a member who joins the tenant during discussion cannot vote on that proposal. They vote on the next one.

### 8.2 The snapshot does not change, except by recorded exclusion

- The snapshot is immutable once taken. Its content hash is written to the ledger.
- Eligibility is checked when a ballot is cast. A ballot is accepted only from an account that is in the snapshot and eligible at that moment.
- **Before the window opens,** an account that becomes ineligible, by suspension, a compliance hold or leaving the tenant, leaves the electorate. The denominator is reduced accordingly, and the exclusion is written to the ledger with its reason. No ballot exists yet, so none is voided.
- **During the window,** an account that becomes ineligible can cast no ballot and cannot change the one it cast. The ballot it already cast is counted, and the denominator does not change.
- **After the window closes,** the outcome is computed from the ballots as cast. Evidence that a result was invalid is a reason to cancel an executable proposal inside the timelock (Section 8.3), with a recorded reason. It is not a reason to edit the tally.
- No ballot is ever removed for how it was cast, and none is removed by an account-state change that came after it was cast.

Why a ballot survives a later change: a tenant's member managers can suspend a member's access to the tenant while a vote is running (existing: the membership endpoints, Section 10.4). If that voided the member's ballot and shrank the denominator, a manager could change a live result by removing voters. Removing an Against voter takes an Against ballot away and lowers the participation needed. A ballot that was valid when cast is a fact about the vote. An account that changed state afterwards is a fact about the account.

### 8.3 Timelock

**Proposed.** A succeeded executable proposal waits **48 hours** before its action runs.

The timelock exists so that an invalid result can be stopped before anything happens: a result produced by fabricated accounts, by a compromised review, or in breach of platform policy.

- Only the tenant's Owner or Admin, or platform trust and safety, may cancel, and only inside the timelock.
- A cancellation requires a reason. It is written to the ledger and shown on the proposal.
- Cancelling is not overruling. A cancellation asserts that the vote was invalid, not that the outcome was unwelcome. It follows the same distinction the governance pack draws between freezing an action and passing one: stopping is easier than deciding, and it is not a decision.
- A pattern of cancellations is visible to the governors and is a matter for them.

### 8.4 Execution

**Proposed.** Execution is deterministic and narrowly scoped.

- A proposal can execute only an **action template**: a typed action that the tenant's Owner or Admin has authorized in advance, with its approval threshold. The template defines what the vote may change. The vote chooses whether it happens.
- Phase 1 has one template, **event approval**: a proposal names one recurring event, and the vote decides whether it takes place. It serves #5 in its binary form. A choice among several events needs a multi-option ballot (Section 7.7). Other templates are added one at a time by platform decision.
- No template may move money, grant or revoke a role, reach another tenant, or change a company decision.
- The executor is idempotent: a proposal is executed at most once. A failed execution is recorded and retried. It never partially applies.
- An advisory proposal has no execution. Its result is published, and that is its whole effect.

---

## 9. Delegation: deferred

**Proposed: delegation is deferred.** It is not part of Phase 1, and the issue asks for that to be stated clearly.

Reasons:

1. **It multiplies the account problem.** One member, one vote holds only per account today (Section 5.5). Delegation lets whoever collects delegations turn many accounts into one block of weight, while one person can still hold several accounts.
2. **It needs a definition of what a delegate may decide**, and the platform does not have one. A delegate who could execute an action would hold a power the voter never exercised.
3. **Nothing asks for it yet.** No consumer of the voting layer has requested it.

If it is adopted later, the shape that fits this paper:

- One delegate per member per tenant, revocable at any time.
- A delegation takes effect at the next snapshot, never in a proposal already submitted.
- No transitive delegation. A delegate may not pass the weight on.
- A delegate casts ballots and nothing else. A delegate cannot execute, cancel or review.

---

## 10. Relationship to existing platform authentication and tenant boundaries

### 10.1 Accounts and sign-in methods

**Existing.** A platform account is one `User`. It can sign in by password, by a magic link or a one-time email code, through Google, GitHub or Discord, through a configured enterprise OIDC or SAML provider, or with a Web3 wallet. Organizations can provision accounts from their identity provider through SCIM. A member belongs to a tenant through a `TenantMember` row that carries a role.

For voting, all of these are equal. Each produces an account, and the account is what votes. No sign-in method grants more weight or a separate right.

### 10.2 Wallet sign-in

**Existing.** Wallet sign-in is implemented end to end.

- The sign-in page offers wallet buttons. The wallet signs a Sign-In with Ethereum message (EIP-4361), verified with an EIP-191 signature, through `POST /v1/auth/web3/challenge` and `POST /v1/auth/web3:verify`.
- The challenge has a five-minute lifetime. It is held in the platform's distributed cache (`IDistributedCache`), so a verify request can land on any instance.
- Only externally owned accounts are supported. Smart-contract wallets (EIP-1271) are not.
- Sign-in resolves the account through an external-login row with provider `web3`. If none exists, it creates a wallet-native account with an unverified identifier of the form `<address>@web3.local`, and adds the row. The service states that a matching email must not silently link to, or take over, an existing account.
- OAuth providers have an account-linking endpoint. Wallets do not. No endpoint attaches a wallet to an account that already exists.

**What this means for voting:**

1. **A wallet is identity, not power.** It answers "does this account control this key?". It says nothing about how much the account should count.
2. **A wallet is not a second factor for a member.** Because linking does not exist, a member who adds a wallet gains a second account, not a stronger one. Left alone, wallet sign-in would increase the number of ballots a person can hold.
3. **A wallet does not prove a unique person.** Anyone can create many wallets at no cost.

**Proposed, Phase 1.** Wallet-native accounts are not in the electorate. Eligibility requires a verified identity (Section 5.2, criterion 5), which a wallet-native account does not have. This is not a judgment on wallets. It is that linking, the feature that would make a wallet strengthen a member instead of duplicating one, does not exist yet.

**Proposed, Phase 2.** Once a member can attach a wallet to an existing account, the wallet becomes a verification strengthener for that member: a second, independently controlled credential. It still carries no extra weight.

### 10.3 Session and MFA

**Existing.** Accounts carry a token version, which is how issued tokens are invalidated. MFA can be required by an authorization policy (`RequireMfa`). A subject requirement policy decides when it applies, from the same membership and role rules that session issuance uses, and a caller cannot choose the subject's roles to avoid it. Per-tenant authentication policy is modeled in `TenantAuthConfiguration`, which includes `RequireMfa` and `RequireEmailVerification`.

**Proposed.**

- Casting a ballot and every administrative action on a proposal require a signed-in session.
- Proposal administration, meaning authorizing a template and cancelling an execution, is covered by the `RequireMfa` policy.
- A ballot belongs to the account. If the account is suspended or placed on hold during the window, it can cast no further ballot and cannot change the one it cast. The ballot it already cast stands (Section 8.2).

### 10.4 Tenant boundaries

**Existing.** Tenant-scoped records carry a `TenantId`. The tenancy documentation records that the tenant middleware does not fall back to the default tenant for authenticated traffic that fails tenant resolution, as a deliberate guard against cross-tenant authorization.

**Existing.** Tenant lifecycle changes are gated inside the module. `ITenantAdministrationGuard` (issue #1287 T1) is called by the handler of each lifecycle command: update, activate, deactivate, archive, delete and recover, purge, the bulk operations and metadata. A reversible management change needs an active Owner or Admin membership of the tenant being changed, or a platform administrator. Deletion needs an Owner membership or a platform administrator. A missing, inactive or unresolvable membership is denied. The guard has unit tests for each of these decisions, and since PR #1465 every lifecycle, bulk and metadata handler has a test that it calls the guard.

**Existing.** Membership changes are gated in the handler and at the endpoint. Since PR #1465 each membership command handler calls the same guard before its first lookup: adding a member and changing a role, with the role being assigned; activating, deactivating or removing a membership; and the three invite actions. The rule is the one `UserMembershipsController` already applied, unchanged: a platform administrator, or an actor whose resolved tenant context is the target tenant and who is a tenant administrator or holds the member-management permission. Accepting an invite is also open to the invited user. Only a platform administrator assigns the `SystemAdmin` membership role. The controller keeps its checks. Self-service registration does not go through the gated command. It sends `AddDefaultTenantMemberCommand`, which refuses any tenant that is not the platform default one and takes no role from its sender.

**Proposed.** The voting layer follows the same line, strictly:

1. A proposal, its snapshot, its ballots and its ledger entries all carry the tenant. A ballot is valid only in the tenant of the proposal.
2. Voting endpoints resolve the tenant from the authenticated context, never from a request field. A request that names another tenant is refused, not redirected.
3. Memberships in other tenants confer nothing on a proposal.
4. Each endpoint carries an explicit authorization policy. None relies on a class-level `[Authorize]` alone.

**The three dependencies before any executable vote is enabled are delivered.** Voting integrity rests on tenant integrity, and the electorate is made of memberships. Each item below was open when the first draft of this paper was written. None is any more.

- **Membership changes get the gate in the handler. Delivered in PR #1465.** A caller check that lives in one controller protects the electorate only for as long as that controller is the only way in. The lifecycle commands show the pattern: the gate in the handler, so that every entry point inherits it.
- **Each lifecycle handler gets a test that it calls the guard. Delivered in PR #1465.** Before it, only the deletion handler had one, and the other handler tests ran against a double that allows every change. A handler that stopped calling the guard would have kept its tests green. Each lifecycle, bulk and metadata handler now has a test that the guard is consulted for the tenant being mutated and that a denial stops the mutation.
- **The tenancy README is corrected. Delivered in PR #1461.** It no longer lists unguarded lifecycle endpoints as an open finding.

**The one gap in tenant integrity that stayed open is closed. Delivered in PR #1473.** The purge handler's deletion contract used to count only the memberships already loaded into the request, so its active-member check was not reliable: a purge of a tenant that still had active members was refused only when the request already loaded one of them, and never when a platform administrator purged. Two more paths, the bulk purge and the bulk hard delete, never consulted the contract at all. The purge handler now loads the tenant with its memberships, and `TenantRepository.DeleteAsync` enforces the contract for every caller against the memberships stored in the database: a tenant that is not archived, or that still has an active member, is refused with 422, and in a bulk path it is counted as a failed item and left in place. The tenancy gap register records T1a as closed. The gap never touched ballots or snapshots. It is named here so that the next audit of what a vote depends on sees that it is closed.

### 10.5 Existing precedent: committee review in the Testing Lab

**Existing.** The Testing Lab already has a narrow vote. When an event uses committee approval, a testing application is decided by `TestingApplicationVote` records: one vote per reviewer, with Approve, Reject or Abstain. Only active committee members or a tenant administrator may vote, and a duplicate vote is refused. Section 7.6 gives the decision rule.

It is the right design for what it is: a small appointed body deciding an application. This paper does not change it. The two can share a tally implementation later. They should not share rules.

### 10.6 Anchoring seam

**Existing.** The authentication module defines `IBlockchainCertificateService`, which anchors authentication certificates as hashes and can verify and revoke them. It is disabled by default, and a local provider is available.

**Proposed.** It is the natural place to anchor the hash of a completed vote's result, if maintainers want an external, timestamped proof that a result existed at a time. It would not make the vote on-chain, and the vote does not need it in order to work. Deferred to Phase 2 as an option (Open question 12).

---

## 11. Security considerations

### 11.1 Who attacks what

| Attacker | Goal | Main controls |
|---|---|---|
| Sybil farmer | Sway a vote with many accounts | Verified identity, minimum age, quorum floor, rate limits, anomaly review (11.2) |
| Vote buyer or coercer | Buy or force ballots | No proof of how a ballot was cast (11.3) |
| Wallet or token holder | Borrow weight for an instant | No borrowable asset confers weight (11.4) |
| Compromised account | Cast ballots the member did not | Session and MFA rules, changeable ballot (10.3, 7.5) |
| Rogue tenant admin | Overrule the membership | Can cancel only inside the timelock, with a recorded reason (8.3). Cannot void a ballot or shrink the electorate during a vote (8.2) |
| Cross-tenant actor | Vote or read in a tenant they do not belong to | Tenant resolved from the session, explicit policies (10.4) |
| Replay or race | Cast twice, or land a ballot after the count | One ballot per account and proposal, idempotent cast, cast and close serialized, tally over a sealed ledger prefix (11.5) |
| Insider | Alter a record | Append-only, hash-chained ledger (11.6) |

### 11.2 Sybil resistance

A sybil attack creates many accounts to cast many ballots. Off-chain voting with cheap accounts cannot eliminate it. It can make it expensive and visible, and it should be honest about the difference.

**Proposed, in layers:**

1. **Verified identity.** An account must carry a verified email to be in the electorate. This costs little, and it removes the cheapest accounts.
2. **Minimum age.** Accounts and memberships must be older than the tenant's minimum. Fabricating accounts in advance of an unknown proposal is a different undertaking from creating them in an afternoon.
3. **Snapshot at submission.** Accounts created after a proposal is visible cannot vote on it (Section 8.1).
4. **Quorum floor.** A small electorate cannot be decided by a handful of ballots (Section 7.3).
5. **Rate limits.** The platform already rate-limits by client IP behind its trusted proxy and runs a bot check on sign-in. Submission and ballot casting get their own limits.
6. **Anomaly review.** During the timelock, an electorate that grew sharply before the snapshot, or a cluster of ballots from one network, is a signal to review. The TrustSafety control plane is the existing place to hold such evidence and to run an appeal. Using it for voting-integrity evidence needs validation (Open question 8).
7. **No purchasable weight.** Nothing that can be bought confers weight, so an attacker cannot shortcut the layers by spending (Section 5.3).

### 11.3 Vote buying and coercion

A vote-buying market needs two things: a way to pay, and a way to check that the voter delivered. The platform controls the second.

**Proposed.**

- **No receipt proves a ballot.** A voter sees their own ballot while the window is open. No artifact is issued that lets a third party verify how an account voted, and per-voter choices are not published.
- **Results are published as aggregates**: For, Against and Abstain counts, turnout, and the size of the electorate.
- **The tally is still verifiable** without publishing choices. The platform publishes a commitment over the ordered ballot records, and auditors check the aggregate against the records under the platform's audit process (Section 11.6).
- **Ballots can be changed until the window closes.** A voter who was pressured can change the ballot afterwards.

Transparency versus coercion resistance is a real trade-off. It is put to maintainers in Open question 6.

### 11.4 Flash-loan-style power manipulation

A flash-loan attack borrows an asset, uses the weight the asset carries at one instant, and returns it in the same transaction. It needs two ingredients: voting power derived from a balance, and a single instant at which that balance is measured.

**Neither exists in this paper.** Power is one per member and comes from membership, which cannot be borrowed (Section 5.3). The mechanism is off-chain, as the 2026-11-02 decision requires.

**Standing rule.** *Nothing that can be bought, borrowed or transferred may confer voting power.* The rule already rules out coin-weighted voting (Section 5.3), and it would rule out a governance token.

**If a token-weighted model were ever adopted**, which would reverse a recorded decision and needs a paper of its own, it would need at minimum:

- power captured at submission, not at one block;
- a measure that a borrowed balance cannot inflate, such as power averaged over a period, or vested rather than held;
- a timelock;
- support for smart-contract wallets, which sign-in lacks today (Section 10.2).

`governance/03-legal-structure.md` already notes that a governance token with profit rights would raise a securities question, relevant only if a token layer is ever added.

### 11.5 Double voting, replay and races

**Proposed.**

- One ballot slot per account per proposal, enforced by a uniqueness constraint and not by a check-then-insert.
- A cast is idempotent. Repeating the same request does not add a ballot.
- A changed ballot supersedes the previous one. Both are written, and only the latest counts.
- Eligibility is checked when the ballot is cast (Section 8.2).
- The tally is computed once, at close, from the ledger. No running tally is authoritative.
- Casting and closing are serialized on the proposal. A cast holds the proposal's lock, and is accepted only if the window is still open at that moment. Closing takes the same lock and records the ledger's last sequence number as the sealed prefix. The tally is computed over that prefix. A ballot that commits after the seal is recorded as late, and is not counted.
- Administrative actions carry an expected version, so two administrators cannot both act on the same state.

### 11.6 Audit trail

**Proposed.** A vote is only as trustworthy as its record.

- Every state transition, every ballot including superseded ones, every exclusion and every cancellation is written to an append-only ledger with actor, time and reason.
- The ledger is hash-chained, following the pattern the economy paper defines for currency movements.
- The snapshot's content hash and the published result commitment are ledger entries.
- Administrative actions are shown on the proposal itself, not only in a back-office log.
- The Compliance.Audit module, which already receives audit events from other modules, is the destination for voting audit events.

### 11.7 Privacy and retention

**Proposed.**

- A ballot links an account to a choice, which is personal data. It is stored, not published.
- A ballot never stores the account identifier. Each member of the electorate receives a random pseudonym for the proposal at submission (Section 8.1). The snapshot and the ballots carry that pseudonym, and administrative entries name their actor the same way. A separate mapping links a pseudonym to the account while the account exists.
- When an account is deleted, its mappings are erased. The snapshot, the ballots and the ledger do not change, so the hash chain and the published result commitment stay verifiable (Section 11.6), and nothing in them leads back to the account. A committed record is never rewritten.
- A retention period for ballots after a proposal is final is set by maintainers (Open question 9).

### 11.8 What this model does not guarantee

Stated plainly, so that no one relies on more than it provides:

- It does not guarantee one person, one ballot. It guarantees one account, one ballot, with measures that make extra accounts costly (Section 5.5).
- It does not make a vote private from the platform. The platform holds the ballots. Members rely on the platform's audit trail, not on cryptography.
- It does not protect a small tenant from a determined attacker willing to prepare accounts over weeks. The quorum floor and the timelock review are the defenses, and they are partial.

---

## 12. Phased roadmap

**Proposed.**

### Phase 0: Decision (this paper)

Maintainers review this paper and settle the open questions (Section 14). Exit: the paper is marked reviewed, and the confirmed parameters replace Appendix B.

### Phase 1: Tenant-scoped voting, off-chain, identity-based

- Proposals with review, discussion and voting windows, for/against/abstain ballots, quorum and tally under this paper.
- Snapshot at submission, and an append-only, hash-chained ledger.
- One action template, event approval (#5 in its binary form, Section 7.7), behind a tenant-level feature flag.
- Advisory proposals for everything else.
- Before any executable vote is enabled: the three dependencies in Section 10.4 are delivered (PR #1461 and PR #1465), and the purge check of that section is closed (PR #1473).
- Not included: delegation, wallets in the electorate, a platform-wide constituency, multi-option ballots and so a choice among several events.

### Phase 2: Integrity hardening

- Result commitments, and the audit verification procedure.
- Voting-integrity evidence in the TrustSafety control plane, with appeals.
- Account linking for wallets, after which a wallet can strengthen an existing member's identity (Section 10.2).
- Optional anchoring of result hashes through the existing certificate seam (Section 10.6).

### Phase 3: Only by recorded decision

Each of the following needs a product decision recorded before design starts:

- Delegation (Section 9).
- A platform-wide constituency.
- Multi-option and ranked ballots.
- Any token-weighted power, which reverses the 2026-11-02 decision.

---

## 13. Summary of proposed invariants

1. A platform vote is not a legal DAO, is not binding on the company, moves no money and has no token.
2. Every proposal belongs to exactly one tenant, and only that tenant's members vote on it.
3. One eligible account, one vote. No sign-in method, role, coin or wallet changes the weight.
4. Nothing that can be bought, borrowed or transferred confers voting power.
5. The electorate is fixed at submission. It shrinks only by exclusions recorded before the window opens, and a ballot validly cast is counted.
6. A proposal is approved when For exceeds Against, and decided only if quorum is met.
7. A tie fails. There is no tie-breaking vote.
8. Voting windows are fixed. No early end, and no early execution.
9. An executable proposal waits out the timelock. A cancellation needs a reason and is shown on the proposal.
10. A vote can execute only a pre-authorized action template.
11. Every transition, ballot, exclusion and cancellation is in an append-only, hash-chained ledger, and a committed record is never rewritten.
12. No artifact lets a third party prove how an account voted.

---

## 14. Open questions for maintainers

Each question carries the recommendation this paper is written around.

| # | Question | Recommendation |
|---|---|---|
| 1 | Is "DAO" in #47 an off-chain community voting layer, consistent with the recorded "no tokens, no on-chain governance" decision? | Yes. Treat the word as the issue's historical name, and avoid it in product naming. |
| 2 | Is one member, one vote the power model, with coins and roles carrying no weight? | Yes (Section 5.3). |
| 3 | Which identity proof admits an account to the electorate, and is it reachable on every sign-in path? | A verified email, pending confirmation that verification is reachable on each path. SCIM-provisioned accounts may be accepted by tenant policy. |
| 4 | Should any vote span the whole platform? | Not in Phase 1. Tenant scope only. |
| 5 | Do the Guest and Viewer roles vote? | Neither. Only Owner, Admin, Moderator, Member and Contributor. |
| 6 | Should individual ballots be public, as in many on-chain DAOs? | No. Aggregates, plus a verifiable commitment (Section 11.3). |
| 7 | Are the proposed parameters acceptable: five-day discussion, five-day voting, a 48-hour timelock, quorum of 20 % with a floor of 5, approval by simple majority? | Adopt them as defaults, tenant-adjustable upward (Appendix B). |
| 8 | Who may cancel an execution inside the timelock, and where is a contested vote reviewed? | The tenant's Owner or Admin, and platform trust and safety, with a recorded reason. Contested cases go through the TrustSafety appeal path. |
| 9 | How long are ballots kept after a proposal is final? | To be set with the privacy owner. Erase the pseudonym mapping on account deletion regardless (Section 11.7). |
| 10 | Is #5, recurring events chosen by the community, the first consumer and the first action template? | Yes, in Phase 1 as approval of one proposed event. A choice among several events waits for a multi-option rule (Section 7.7). |
| 11 | Should an adopted platform outcome be copied into `governance/appendix-decisions-log.md`? | Yes, as a governors' decision that cites the proposal, never as an automatic entry. |
| 12 | Is optional on-chain anchoring of result hashes wanted, given the no-on-chain decision? | Not in Phase 1. Decide in Phase 2. |

---

## Appendix A. Platform facts this paper relies on

Each **Existing** statement above, with its source. Paths are relative to the repository root.

| Fact | Source |
|---|---|
| Recorded decisions: no tokens and no on-chain governance; Loomio; qualified majorities; contracts-only compensation | `governance/appendix-decisions-log.md`, `governance/05-governance.md` |
| HardCoin and SoftCoin definitions | `governance/appendix-decisions-log.md` (2026-11-02, currency model); `docs/papers/dual-currency-economy-whitepaper.md` |
| Hash-chained, append-only ledger pattern | `docs/papers/dual-currency-economy-whitepaper.md`, Section 6 |
| Securities note for a governance token | `governance/03-legal-structure.md` |
| Account fields `IsActive`, `IsSuspended`, `IsEmailVerified`, token version | `apps/api/Source/Modules/GameGuild.Identity.Users/Entities/User.cs` |
| Tenant and membership entities, tenant roles, hierarchy not affecting permissions | `apps/api/Source/Modules/GameGuild.Identity.Tenants/Entities/Tenant.cs` and `TenantMember.cs`; `TenantRole.cs` |
| Self-service registrations join the public tenant through a command that accepts no other tenant and no role | `apps/api/Source/Modules/GameGuild.Identity.Authentication/Services/DefaultTenantMembershipProvisioner.cs`; `apps/api/Source/Modules/GameGuild.Identity.Tenants/Commands/AddDefaultTenantMember/` |
| No default-tenant fallback for authenticated traffic | `docs/identity/tenants/README.md` |
| Tenant lifecycle changes gated in each command handler by `ITenantAdministrationGuard`: Owner or Admin of the changed tenant, or platform administrator, for a reversible change; Owner or platform administrator for deletion; denied for a missing, inactive or unresolvable membership. The guard has unit tests, and since PR #1465 every lifecycle, bulk and metadata handler has a test that it calls the guard | `apps/api/Source/Modules/GameGuild.Identity.Tenants/Abstractions/ITenantAdministrationGuard.cs`; `Services/TenantAdministrationGuard.cs`; the handlers under `Commands/`; `apps/api/tests/GameGuild.Identity.Tenants.UnitTests/Services/TenantAdministrationGuardTests.cs` and the handler test classes under `Commands/` |
| Membership changes gated in each command handler by the same guard since PR #1465, with the rule `UserMembershipsController` already applied; only a platform administrator assigns the `SystemAdmin` membership role | `apps/api/Source/Modules/GameGuild.Identity.Tenants/Controllers/UserMembershipsController.cs`; `Services/TenantAdministrationGuard.cs`; `Commands/SetTenantMembershipStatus/SetTenantMembershipStatusCommandHandler.cs` and `Commands/UpdateTenantMemberRole/UpdateTenantMemberRoleCommandHandler.cs`; `apps/api/tests/GameGuild.Identity.Tenants.UnitTests/Commands/MembershipCommandAuthorizationTests.cs` |
| A purge of a tenant that still has active members, or that is not archived, is refused since PR #1473: the purge handler loads the memberships and the repository counts the active ones that are stored | `apps/api/Source/Modules/GameGuild.Identity.Tenants/Entities/Tenant.cs` (`ValidateForDeletion`), `Abstractions/ITenantRepository.cs` (`GetByIdWithMembersAsync`), `Repositories/TenantRepository.cs`; `apps/api/tests/GameGuild.Identity.Tenants.IntegrationTests/TenantMutationAuthorizationIntegrationTests.cs`; `docs/identity/tenants/gaps.md` (T1a) |
| Wallet sign-in: challenge and verify endpoints, a five-minute challenge held in the distributed cache, externally owned accounts only, wallet-native account, external-login row with provider `web3` | `apps/api/Source/Modules/GameGuild.Identity.Authentication/Services/Web3Service.cs` (challenge) and `Web3AuthService.cs` (wallet-native account); `Controllers/AuthController.cs`; `docs/auth/flows/web3-siwe-flow.md` |
| Account-linking endpoint for OAuth providers, none for wallets | `apps/api/Source/Modules/GameGuild.Identity.Authentication/Controllers/AuthController.cs` |
| SCIM provisioning | `docs/identity/provisioning/README.md` |
| Wallet buttons on the sign-in page | `apps/web/src/components/wallet-sign-in-buttons.tsx` |
| MFA policy, subject requirement policy, tenant authentication configuration | `apps/api/Source/Modules/GameGuild.Identity.Authorization/Abstractions/AuthorizationPolicies.cs`; `apps/api/Source/Modules/GameGuild.Identity.Authentication/Services/MfaSubjectRequirementPolicy.cs` and `Models/Configuration/TenantAuthConfiguration.cs` |
| Committee review: one vote per reviewer, approve, reject or abstain, majority of all active reviewers | `apps/api/Source/Modules/GameGuild.TestingLab/Entities/TestingApplicationVote.cs`; `EventsWorkflow/TestingApplicationHandlers.cs` |
| Certificate anchoring service, disabled by default | `apps/api/Source/Modules/GameGuild.Identity.Authentication/Abstractions/IBlockchainCertificateService.cs`; `apps/api/Source/Modules/GameGuild.SharedKernel/Configuration/ApplicationLayer/BlockchainCertificateOptions.cs` |
| TrustSafety control plane with evidence ingestion, appeals and compliance holds | `apps/api/Source/Modules/GameGuild.TrustSafety/PostgreSqlTrustSafetyControlPlane.cs` |
| Audit event destination | `apps/api/Source/Modules/GameGuild.Compliance.Audit` |
| Rate limiting by client IP behind a trusted proxy; bot check on sign-in | `docs/operations/cloudflare-bot-defense.md`; `apps/web/src/components/wallet-sign-in-buttons.tsx` |
| Course proposals | `apps/api/Source/Modules/GameGuild.Content.Pages/Entities/CourseProposal.cs` |

## Appendix B. Proposed parameters

All values are proposals. A tenant-adjustable setting may be raised, never lowered below the platform minimum.

| Parameter | Proposed default | Bounds | Adjusted by |
|---|---|---|---|
| Review limit | 2 business days | Fixed | Platform |
| Discussion window | 5 days | 3 to 14 days | Tenant |
| Voting window | 5 days | 3 to 14 days | Tenant |
| Timelock, for executable proposals | 48 hours | Fixed | Platform |
| Approval threshold | For greater than Against | May be raised, never lowered | Action template |
| Quorum | 20 % of the snapshot electorate, and at least 5 ballots | 20 % to 50 % | Tenant |
| Minimum account age | 7 days | 7 to 90 days | Tenant |
| Minimum membership age | 7 days | 7 to 90 days | Tenant |
| Re-submission cooldown | 14 days | Fixed | Platform |
| Open proposals per member, per tenant | 3 | Fixed | Platform |
| Open proposals per tenant | 20 | 5 to 100 | Tenant |
| Ballot changes | Allowed until the window closes | Fixed | Platform |
