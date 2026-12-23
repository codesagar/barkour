# Browser shell review

Review date: 2026-09-18. Scope is the isolated shell, runtime adapter, renderer boundary, and input/accessibility behavior. Physics parity and scoring are intentionally out of scope here.

## Findings

### Medium: gameplay canvas has no equivalent accessible state

`index.html` gives the playfield a label and instructions, and `#message` is a polite live region. That is enough to expose the basic control contract, but the canvas scene has no accessible representation of the selected dog's current height, pipe support, gap state, finish pose, or the exact finish frame. A screen-reader user receives generic guidance such as “Run the pipe” and “hold to leap the gap,” but cannot discover whether the dog is airborne, has recovered to ground, or has crossed the finish. This is a migration risk for the eventual game shell: keep a DOM status adapter with concise state announcements, and preserve keyboard focus on pause/finish controls without making decorative canvas content the only feedback channel.

### Low: progress is visual-only

`#progress` displays score and percentage but is a plain `<span>` without `aria-live` or an explicit status role. The message region announces route guidance, so this is not a complete loss of context, but score/course progress changes are invisible to assistive technology. If progress matters in the final product, expose coarse milestone updates through the existing status adapter rather than announcing every frame.

### Low: pointer latency timestamps need normalization before comparison

`platform.js` records `PointerEvent.timeStamp` and subtracts it from `performance.now()`. Modern browsers generally use the same time origin, but older Safari/WebKit variants have returned epoch-based event timestamps. The resulting latency can then be a huge negative or positive value. Normalize event timestamps against `performance.timeOrigin` (or record a `performance.now()` value in the event handler) before publishing touch-latency observations. Until then, treat the metric as provisional.

### Informational: the spike requires an HTTP server

`runtime-adapter.js` fetches the shared production scripts from `../../js/`, and `index.html` loads Phaser from the local `node_modules` directory. This keeps production code unmodified and the experiment isolated, but direct `file://` opening does not work. The README's production game supports direct-file play; the spike should keep its local-server requirement visible in the report and later provide a small documented server command rather than implying parity of launch behavior.

## Checks passed

- Read-only runtime loading leaves production files untouched; the adapter evaluates shared scripts in a private function scope with in-memory storage.
- At 1280×720 and 390×844, the document stayed within the viewport (`scrollWidth`/`scrollHeight` matched the viewport), and the start panel and footer remained visible in a desktop and phone screenshot.
- The playfield has a keyboard focus target, the control text is referenced with `aria-describedby`, buttons/selects meet the 44 CSS-pixel minimum in the inspected stylesheet, and the reduced-motion media query initializes the effects checkbox.
- Pointer and touch enter the same press/release path as keyboard input; visibility loss and window blur clear held input and pause the run.

No production edit is required for these findings. The first two are accessibility follow-ups if the spike moves beyond evidence collection; the timestamp item should be fixed before relying on latency numbers.

## Closeout

- Progress now exposes `role="progressbar"`, a numeric percentage, and a text value including score; finish updates it to 100%.
- Event timestamps are normalized against `performance.timeOrigin` when epoch-based and invalid timestamp deltas are reported as null. Handler-to-render submission remains separately available.
- The HTTP-only spike requirement and the temporary private-script evaluation bridge are documented in README.md. Production direct-file behavior is untouched.
- Live region messages identify spring, pipe/gap, ground recovery and finish. Finish keeps readable selected-dog/time/score text. The canvas still lacks an equivalent nonvisual representation of continuous trajectory and precise spatial relationships; full screen-reader playability is not claimed.
- Final inspected screenshots cover both requested viewports, both selected dogs and the overhead GOOD DOG arch, tape and checked stripe in both Canvas and software WebGL. No physical-device accessibility review was performed.
