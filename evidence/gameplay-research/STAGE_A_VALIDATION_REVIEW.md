# Stage A validation review

Reviewed September 18, 2026 against the current working tree.

**Conclusion:** the checked evidence supports accepting Stage A as the foundation for the remaining product work. No blocking discrepancy was found in this bounded review. This is acceptance of the control/teaching implementation, not a claim that the full game is release-ready.

## Independently checked

- Reran `node --test tests/*.test.cjs`: **81 passed, 0 failed**, approximately 15.97 seconds. Output is preserved in `stage-a-review-tests.txt`.
- Recomputed SHA-256 for every entry in `stage-a-source-hashes.json`: **11 matched, 0 mismatches**. The report's recorded sources are still current.
- Inspected the input handlers, fixed-run policy, cue lifecycle, and the ten added regression tests. Their coverage supports the report's descriptions of release invariance, held/overlapping input, cancellation, buffering, spring ownership, opening encounters, historical controls, actual-arrival pipe traversal, and all-course Super Paws bypass.
- The 30 fixed-run snapshots pass exact comparisons. Current character, config, and storage hashes also match the pre-Stage-A hashes embedded in the fixture. This corroborates the recorded baseline; the fixture alone cannot independently establish when its historical snapshots were captured.
- `git diff --check` passes.

## Evidence boundaries

The production-browser section was reviewed, **not independently replayed in this review**. It explicitly distinguishes real browser input from frozen-RAF simulation and visual inspection. It does not claim physical-phone testing, real-time human full runs, sustained performance, audio-mix validation, screen-reader playability, or evidence of enjoyment. Those distinctions are appropriate.

The suite establishes useful correctness and compatibility properties over finite scenarios. Neither passing tests nor agent agreement establishes fun or voluntary replay. The recorded screenshots were inspected during the original tool session; this report does not supply a new screenshot archive.

## Implication for the next task

Proceed from Stage A without reopening fixed-versus-variable jumping or repeating the completed implementation. The next task should cover the remaining arrival, HUD/cue, finish, versioned Explorer recovery, and course-polish work as one integrated product effort, with internal milestones and a final release-candidate review.

The important unresolved engineering risk is record compatibility when Explorer gains unlimited recovery. Current storage supports versions 2 and 3; assigning a new version number alone is insufficient. Preserve the existing buckets and their readers, implement the complete new rules contract, and verify failure-safe persistence before considering that milestone complete.

The broader interface warnings and unverified device/experience claims are remaining work or explicit limitations, not evidence that Stage A's narrow scope failed.
