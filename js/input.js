// Every new press is a leap, whatever else is still held down: two thumbs may drum on the glass,
// and a finger may rest on one key while another presses. A key that repeats is still one press.
class InputHandler {
    constructor(game) {
        this.game = game; this.held = new Set(); // what is down now: key codes and pointer ids
        document.addEventListener('keydown', event => this.handleKeyDown(event));
        document.addEventListener('keyup', event => this.release(event.code));
        game.canvas.addEventListener('pointerdown', event => {
            if (event.button > 0 || game.state !== 'PLAYING') return;
            event.preventDefault(); game.canvas.focus({preventScroll:true});
            game.canvas.setPointerCapture(event.pointerId); this.press(event.pointerId);
        });
        for (const name of ['pointerup','pointercancel','lostpointercapture']) game.canvas.addEventListener(name, event => this.release(event.pointerId));
        window.addEventListener('blur', () => game.pause());
    }
    press(source) { this.held.add(source); this.game.jump(); }
    release(source) { if (this.held.delete(source) && !this.held.size) this.game.releaseJump(); }
    clear() { this.held.clear(); this.game.character.jumpBuffer = 0; }
    handleKeyDown(event) {
        const game = this.game, code = event.code;
        // Escape remains available from focused buttons and dialogs.
        if (code === 'Escape' || code === 'KeyP') {
            event.preventDefault(); if (event.repeat) return; // held down, it is still one press
            if (document.getElementById('optionsPanel') && !document.getElementById('optionsPanel').classList.contains('hidden')) game.ui.closeOptions();
            else if (!document.getElementById('recordsPanel').classList.contains('hidden')) game.ui.closeRecords();
            else game.state === 'PAUSED' ? game.resume() : game.pause();
            return;
        }
        if (event.target.closest('input, textarea, button, summary, a, select, [contenteditable], .panel-overlay')) return;
        if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','KeyM'].includes(code)) event.preventDefault();
        if (event.repeat) return;
        if (code === 'KeyM') { game.audio.toggle(); game.ui.updateSound(); return; }
        if (game.state === 'START') {
            if (code === 'ArrowLeft' || code === 'ArrowRight') game.selectTrack((game.selectedTrackIndex + (code === 'ArrowRight' ? 1 : TRACKS.length - 1)) % TRACKS.length);
            if (code === 'ArrowUp' || code === 'ArrowDown') {
                const count = game.dogSprites.length;
                game.selectCharacter((game.selectedCharacterIndex + (code === 'ArrowDown' ? 1 : count - 1)) % count);
            }
            if (code === 'Space' || code === 'Enter') game.startGame();
        } else if (game.state === 'PLAYING' && ['Space','ArrowUp'].includes(code)) this.press(code);
    }
}
