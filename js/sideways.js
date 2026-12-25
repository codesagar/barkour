// A phone plays on its side. Where the browser turns the page along with the phone, that takes care
// of itself. Many people keep rotation locked, though, and some apps never turn, so while the page
// stands upright on a phone the whole game is laid on its side in it: turn the phone and it is the
// right way up, whether the browser has noticed or not. The top of the phone goes to the left.
//
// Turned like that, the page is still as narrow as before, so three things have to be told: the
// stylesheet's questions about the window (its width is now the height), its units (--vw and the
// rest, at the top of css/style.css), and whoever measures something on the screen (`box`).
// Computers and tablets never come here.
const Sideways = {
    on: false,
    // Fingers, and a screen no wider than a phone's.
    phone(view = window) { const { width = 0, height = 0 } = view.screen || {}; return Boolean(view.matchMedia?.('(pointer: coarse)').matches) && Math.min(width, height) <= 600; },
    // A page that stands upright on one.
    wanted(view = window) { return Sideways.phone(view) && view.innerHeight > view.innerWidth; },
    start() {
        const look = () => Sideways.turn(Sideways.wanted());
        window.addEventListener('resize', look); look();
    },
    turn(on) {
        if (on === Sideways.on) return; Sideways.on = on;
        document.documentElement.classList.toggle('sideways', on);
        for (const rule of Sideways.questions()) { rule.asked ??= rule.media.mediaText; rule.media.mediaText = on ? Sideways.swap(rule.asked) : rule.asked; }
        if (!on) Sideways.sign(false);
        Sideways.turned?.(on);
    },
    // Every @media rule that asks about the shape of the window.
    questions() {
        const found = [];
        for (const sheet of document.styleSheets) { try { for (const rule of sheet.cssRules) if (rule.media && /width|height|orientation/.test(rule.asked ?? rule.media.mediaText)) found.push(rule); } catch (_) { /* somebody else's stylesheet */ } }
        return found;
    },
    swap: words => words.replace(/portrait|landscape|width|height/g, word => ({ portrait: 'landscape', landscape: 'portrait', width: 'height', height: 'width' })[word]),

    // Where something is in the game's own window, however that lies on the screen.
    box(item) { return Sideways.lay(item.getBoundingClientRect()); },
    lay(rect) {
        if (!Sideways.on) return rect; const { left, right, top, bottom, width, height } = rect, across = window.innerWidth;
        return { left: top, right: bottom, top: across - right, bottom: across - left, width: height, height: width };
    },
    // The game's own window stands upright: on a tablet held that way, or in a narrow one on a computer.
    get upright() { return !Sideways.on && window.innerHeight > window.innerWidth; },

    // A sign that reads the way the phone is held says to turn it. It is gone in a moment, or at the first touch.
    sign(show) {
        clearTimeout(Sideways.signTimer); document.getElementById('turnSign')?.classList.toggle('hidden', !show);
        if (show) Sideways.signTimer = setTimeout(() => Sideways.sign(false), 6500);
    },
    // The whole screen, where a browser gives it. A phone's can be told to lie sideways as well; it is
    // the page itself that has to fill it there, since a part of one is not allowed to lie turned.
    async fill() {
        if (document.fullscreenElement) return document.exitFullscreen();
        if (!Sideways.phone()) return document.querySelector('.app-shell').requestFullscreen();
        await document.documentElement.requestFullscreen(); await window.screen.orientation?.lock?.('landscape').catch(() => {});
    }
};
if (typeof document !== 'undefined' && document.documentElement) Sideways.start();
if (typeof module !== 'undefined') module.exports = { Sideways };
