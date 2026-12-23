# Barkour Next evidence index

This directory records durable Barkour Next decisions and gate state. It does not replace the manifest or duplicate raw test output.

| Artifact | Purpose | Owner |
|---|---|---|
| `BARKOUR_NEXT_MANIFEST.md` | Authoritative product, scope, milestone, and definition-of-done contract | Product owner |
| `evidence/BARKOUR_NEXT_TRACKER.md` | Requirement-to-implementation and evidence index | Primary implementation agent |
| `evidence/barkour-next/STATUS.md` | Current gate, blockers, owners, and next actions | Primary implementation agent |
| `evidence/barkour-next/DECISIONS.md` | Durable implementation decisions not already fixed by the manifest | Primary implementation agent |
| `evidence/barkour-next/RISKS.md` | Active risks, triggers, owners, and mitigations | Primary implementation agent |
| `evidence/barkour-next/milestones/M#.md` | Frozen closeout for a completed milestone | Primary implementation agent |
| `evidence/VALIDATION.md` | Prior v2 engineering and browser evidence | Existing project evidence |
| `evidence/PLAYTEST_PROTOCOL.md` | Human comparative-playtest protocol and evidence boundary | Existing project evidence |

Reading order for a new task: manifest, this index, `STATUS.md`, the current milestone closeout if one exists, referenced decision/risk IDs, then the relevant source and evidence.
