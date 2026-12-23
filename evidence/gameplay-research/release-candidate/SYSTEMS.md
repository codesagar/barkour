# Results and finish-memory compatibility contract

The geometry course remains version 3 (`elevation-1`). New full runs write a
separate result version 4 record. Its required provenance is:

| Field | Current value |
| --- | --- |
| `rulesId` | `explorer-recovery-v1` for EASY, `heart-challenge-v1` for MEDIUM/HARD |
| `courseVersion` | `3` |
| `courseLayoutId` | `<trail>-v3-elevation-1` for its own trail |
| `capabilityProfile` | `equal-pet-v1` |

`Storage.recordsComparable(record, context)` is the only v4 compatibility
predicate. Both records must have known, complete v4 provenance and every field
above must match. V1–v3 are historical readers and are never candidates for a
v4 comparison. Unknown or malformed v4 provenance is also never compared.
The current reader recognizes only the five `<trail>-v3-elevation-1` layouts and `equal-pet-v1`; an
unmeasured layout or changed gameplay body must be explicitly introduced as a
new contract before it can compare.

`barkour_adventure_records_v4` and
`barkour_adventure_records_v4_archive` are independent from the v1/v2/v3 keys.
Before an incompatible existing v4 result is replaced, the exact old record is
written to the v4 archive. If that archive write fails, replacement is refused.
No v1/v2/v3 records are migrated, trimmed, or written by a v4 save.

Finish memories follow the same separation. V4 photos are in
`barkour_finish_photos_v4`; v1, v2, and v3 keys/readers remain intact.
`getCurrentFinishPhotos()` continues to mean the v3 reader, while
`getV4FinishPhotos()` reads new memories. `getFinishPhotoBuckets()` exposes
`next` (v4), `current` (v3), `previous` (v2), and `classic` (v1). A v4 capture
uses `runContext.resultVersion`, `rulesId`, `courseLayoutId`, and
`capabilityProfile`; it retains the exact selected sprite frame and normalized
height. `FinishPhoto.download()` resolves with `{requested:true}` only after a
PNG is generated and the browser download request is dispatched. It does not
claim the operating system saved a file.

Game integration must set every full-run context to result version 4, set the
rules IDs above, read a prior result using `Storage.getV4Records()`, and use
`Storage.recordsComparable` before presenting comparisons. Practice never
writes a result or photo. Legacy paths may explicitly continue using v3.

Validation: `node --test tests/rc-storage.test.cjs` covers cross-session
isolation, strict provenance, malformed records, archive failure, all legacy
record/photo byte preservation, independent 24-photo caps, missing-pet fallback,
and blocked PNG encoding. The existing game suite also remains green after these
changes.
