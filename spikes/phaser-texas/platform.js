/* Browser-only boundaries. No production keys or native platform APIs. */
class SpikePlatform {
    constructor({press, release, togglePause, pause, toggleSound}) {
        this.pressed = new Set(); this.latencies = []; this.pendingInputs = [];
        this.handlers = {press, release, togglePause, pause, toggleSound};
        const field = document.getElementById('game');
        field.addEventListener('pointerdown', event => {
            if (event.button !== 0) return;
            event.preventDefault(); field.setPointerCapture(event.pointerId);
            document.getElementById('playfield').focus({preventScroll:true});
            this.down(`pointer:${event.pointerId}`, event.pointerType, event.timeStamp);
        });
        for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) field.addEventListener(type, event => this.up(`pointer:${event.pointerId}`));
        document.addEventListener('keydown', event => {
            if (/^(INPUT|SELECT|BUTTON|A)$/.test(event.target.tagName)) return;
            if (['Space', 'ArrowUp'].includes(event.code)) {
                event.preventDefault(); if (!event.repeat) this.down(`key:${event.code}`, 'keyboard', event.timeStamp);
            } else if (!event.repeat && ['Escape', 'KeyP'].includes(event.code)) togglePause();
            else if (!event.repeat && event.code === 'KeyM') toggleSound();
        });
        document.addEventListener('keyup', event => this.up(`key:${event.code}`));
        window.addEventListener('blur', () => { this.clear(); pause(); });
        document.addEventListener('visibilitychange', () => { if (document.hidden) { this.clear(); pause(); } });
        this.storage = { get: () => null, set: () => false }; // Runtime-only; no record/photo persistence.
    }
    down(source, kind, timeStamp) {
        if (this.pressed.has(source)) return;
        this.pressed.add(source);
        if (this.handlers.press(source)) {
            const now=performance.now(), relative=timeStamp>1e12?timeStamp-performance.timeOrigin:timeStamp;
            this.pendingInputs.push({kind,eventTime:relative,handledTime:now,timestampValid:Number.isFinite(relative)&&relative>=0&&Math.abs(now-relative)<60000});
        }
    }
    up(source) { if (this.pressed.delete(source)) this.handlers.release(source); }
    clear() { for (const source of this.pressed) this.handlers.release(source); this.pressed.clear(); this.pendingInputs.length = 0; }
    rendered() {
        const now = performance.now();
        for (const event of this.pendingInputs) this.latencies.push({...event, renderedTime:now, eventToRenderSubmissionMs:event.timestampValid?now-event.eventTime:null, handlerToRenderSubmissionMs:now-event.handledTime});
        this.pendingInputs.length = 0;
    }
}
