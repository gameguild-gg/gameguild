# Execution capability decisions

## CAP-ADR-001. Environments and functionality precede UI/UX expansion

- Accepted: 2026-12-04, user direction recorded in CS-ADR-084.
- Existing environments and additional coding capabilities belong to part 05;
  broad UI/UX belongs to 06 and new language runtimes to 07.
- Preserve the independent Emception SDK and accepted WASI grading core.
- Canvas is an output capability; local and official support have separate gates.
- Feature-specific contracts/dispositions follow `CODE-CAP-00`; this decision
  does not claim every listed capability is feasible, implemented or accepted.
