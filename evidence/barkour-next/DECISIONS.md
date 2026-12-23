# Barkour Next durable decisions

## D-001 — Canonical equal-pet contract identifiers

- **Date / status:** 2026-09-18 / accepted
- **Context:** Existing packs expose names, pivots, and per-pack hitboxes but no stable versioned presentation interface.
- **Decision:** Use pet schema version 1; stable asset IDs `buddy` and `neet`; one gameplay-body reference `equal-pet-v1`; bounded presentation scale 0.82–1.18 and baseline offsets within ±48 source pixels. Physics bounds come only from the canonical body. Invalid manifests fail safely to Buddy and surface diagnostics without blocking play.
- **Rationale:** This preserves current feel while separating visible proportions from capability and provides a future-safe asset contract without implementing pet upload.
- **Consequences:** UI, cameras, effects, and photos use stable metadata; no gameplay branch may depend on display name, breed, bounds, tags, or apparent size.
- **Evidence:** M0 46/46 suite and independent schema/physics reviews; retained through the M4 68/68 regression suite.

## D-002 — Staged authored-course migration

- **Date / status:** 2026-09-18 / accepted
- **Context:** The current v2 `Course` constructor applies one shared seven-section template to all destinations. The manifest requires Texas to prove the authored grammar before the other destinations migrate.
- **Decision:** M1 introduces Texas as the first v3 authored course while retaining v2 behavior as readable archive data. The other four destinations migrate to distinct v3 manifests in M3; no incomplete cross-destination abstraction is required before Texas proves it.
- **Rationale:** This follows milestone order, protects known-good behavior, and prevents a speculative engine rewrite.
- **Consequences:** Tests must distinguish v2 archival assumptions from v3 authored-course contracts; v3 results use the new storage namespace and are never compared with v2.
- **Evidence:** `BARKOUR_NEXT_MANIFEST.md` M1/M3; M1-A01 analysis.

## D-003 — Texas canyon fork uses vertical timing, not steering

- **Date / status:** 2026-09-18 / accepted
- **Context:** Texas needs one meaningful route decision without adding a direction control or unsupported platform collision.
- **Decision:** The canyon fork offers an obvious ground-safe main lane and an optional airborne mastery line selected by jump height at one explicit route gate; both rejoin automatically.
- **Rationale:** The choice changes the action while preserving the one-button language, fixed-leap access, deterministic geometry, and one visible decision at a time.
- **Consequences:** The gate classifies the route but is not terrain. Mastery pickups never block completion, and visuals must not imply a collidable shelf.
- **Evidence:** M1 safe-path, route/rejoin, fixed-leap, portrait and live-browser evidence; retained through the M4 regression suite.

## D-004 — Shared v3 primitives, destination-owned manifests

- **Date / status:** 2026-09-18 / accepted
- **Context:** Four further destinations needed genuine mechanical identities without five simulation forks or a copied Texas beat order.
- **Decision:** Keep one compiler/runtime grammar for obstacles, motion, surfaces, route gates, recovery, warnings, rewards, landmarks, and power moments. Each destination owns its beat order, cues, timing, identity, mastery line, and set piece in a separate manifest.
- **Rationale:** The engine stays testable and pet-equal while the authored data—not palette alone—changes what the player observes and does.
- **Consequences:** New primitives require cross-destination fallback tests; destination copy must come from active manifest data rather than Texas-specific branches.
- **Evidence:** M3 64/64 integrated suite; independent M3-V01 and M3-X01 reviews.

## D-005 — Diagnosed section practice is runtime-only

- **Date / status:** 2026-09-18 / accepted
- **Context:** Fast retry alone does not isolate a difficult authored beat, while a practice result that later filters saved progress would risk corrupting ordinary rewards or records.
- **Decision:** Offer section practice only when recorded failure evidence maps to an authored practice section. Start a distinct runtime context at that section's entry, suppress ordinary scoring/reward accumulation, finish at its exit, never call record or photo persistence, and provide a direct transition into a newly initialized full trail.
- **Rationale:** Practice stays focused and useful without creating a second progression system or allowing rehearsal state to leak into full-run history.
- **Consequences:** Practice UI must state that progress is not saved; retry may repeat practice, while **Start full trail** resets distance, score, collectibles, powers, Flow, failures and input state.
- **Evidence:** M4 practice isolation/clean-exit test; independent live failure → practice → full-trail review; 68/68 full suite.

## D-006 — Archive before replacement; keep photo generations independent

- **Date / status:** 2026-09-18 / accepted
- **Context:** A v3 record can become incomparable when its layout/capability contract changes or when older data lacks provenance. A full current photo album could also hide readable older memories, and a removed pet asset must not silently change stored identity.
- **Decision:** Before replacing an incompatible or unknown-provenance v3 record, copy it to a bounded non-comparable archive; if that archive write fails, do not replace it. Keep v3, v2 and v1 finish photos in independent 24-entry buckets. Preserve stable asset ID and stored pet label; when art is unavailable, render explicit fallback art with an archive label.
- **Rationale:** Compatibility work should preserve provenance and personal memories rather than reinterpret or destructively migrate them.
- **Consequences:** Cross-layout/capability scores are never compared; archives are local and bounded; current photos cannot evict older-version buckets; missing art changes presentation only, not identity metadata.
- **Evidence:** M4 archive-before-replace and independent-photo-bucket tests; independent storage review found and verified the archive-provenance P1 fix; live records/album review; 68/68 full suite.
