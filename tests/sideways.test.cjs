// A phone plays on its side (js/sideways.js): which windows are turned, what the stylesheet is told, and where things are then.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');

// A window with a stylesheet in it. Without `questions`, the ones the real stylesheet asks.
function windowOf({ inner, screen, coarse = true }) {
    const rules = [...css.matchAll(/@media([^{]+)\{/g)].map(([, words]) => ({ media: { mediaText: words.trim() } })), classes = new Set(), listeners = {}, sign = new Set(['hidden']);
    const document = { styleSheets: [{ cssRules: [{ selectorText: 'a' }, ...rules] }, { get cssRules() { throw new Error('not yours'); } }], querySelector: () => ({}), getElementById: () => ({ classList: { toggle: (name, on) => on ? sign.add(name) : sign.delete(name) } }),
        documentElement: { classList: { toggle: (name, on) => on ? classes.add(name) : classes.delete(name) } } };
    const view = { innerWidth: inner[0], innerHeight: inner[1], screen: { width: screen[0], height: screen[1] }, matchMedia: () => ({ matches: coarse }), addEventListener: (name, call) => { listeners[name] = call; } };
    const context = vm.createContext({ window: view, document, setTimeout: () => 1, clearTimeout: () => {} }); vm.runInContext(fs.readFileSync(path.join(root, 'js/sideways.js'), 'utf8'), context);
    return { view, rules, classes, sign, Sideways: vm.runInContext('Sideways', context), resize(width, height) { view.innerWidth = width; view.innerHeight = height; listeners.resize(); } };
}

test('only an upright page on a phone is laid on its side', () => {
    const turned = (inner, screen, coarse) => windowOf({ inner, screen, coarse }).Sideways.on;
    assert.equal(turned([393, 659], [393, 852]), true, 'an iPhone held upright'); assert.equal(turned([412, 785], [412, 915]), true, 'an Android phone'); assert.equal(turned([375, 553], [375, 667]), true, 'a small one');
    assert.equal(turned([852, 340], [393, 852]), false, 'a phone whose page has turned: its screen still counts upright on an iPhone'); assert.equal(turned([852, 340], [852, 393]), false, 'and not on an Android');
    assert.equal(turned([768, 1024], [768, 1024]), false, 'a tablet held upright'); assert.equal(turned([375, 1024], [768, 1024]), false, 'half of a tablet');
    assert.equal(turned([420, 900], [1440, 900], false), false, 'a narrow window on a computer'); assert.equal(turned([1280, 720], [1280, 720], false), false);
});

test('turning the page takes the turn off again, and putting it back upright brings it back', () => {
    const phone = windowOf({ inner: [393, 659], screen: [393, 852] }), { Sideways } = phone, asked = [...css.matchAll(/@media([^{]+)\{/g)].map(m => m[1].trim()), seen = []; Sideways.turned = on => seen.push(on);
    assert.ok(phone.classes.has('sideways')); Sideways.sign(true); assert.equal(phone.sign.has('hidden'), false);
    phone.resize(852, 340); assert.equal(Sideways.on, false); assert.equal(phone.classes.has('sideways'), false); assert.deepEqual(phone.rules.map(r => r.media.mediaText), asked); assert.ok(phone.sign.has('hidden'), 'and the sign that asked for it goes');
    phone.resize(393, 659); assert.equal(Sideways.on, true); phone.resize(393, 700); assert.deepEqual(seen, [false, true], 'a browser hiding its bars is not a turn');
});

test('the stylesheet hears about the window as it lies: every question about its shape is asked the other way round', () => {
    const { rules, Sideways } = windowOf({ inner: [393, 659], screen: [393, 852] }), texts = rules.map(r => r.media.mediaText);
    assert.ok(texts.includes('(max-width:550px) and (orientation:portrait)'), 'what a phone on its side gets'); assert.ok(texts.includes('(prefers-reduced-motion:reduce)'), 'anything else is left alone');
    for (const words of texts) assert.equal(Sideways.swap(Sideways.swap(words)), words);
    // The window's own units would not turn, so nothing below the first lines uses them.
    const below = css.slice(css.indexOf('* {box-sizing')); assert.doesNotMatch(below, /[\d.](?:vw|vh|dvh|svh|lvh|vmin|vmax)\b/); assert.doesNotMatch(below, /env\(/);
    for (const name of ['--vw', '--vh', '--svh', '--dvh', '--safe-top', '--safe-right', '--safe-bottom', '--safe-left']) for (const block of [/:root \{(--vw[^}]+)\}/, /html\.sideways \{([^}]+)\}/]) assert.ok(css.match(block)[1].includes(`${name}:`), name);
});

test('something measured on the turned screen is given in the game’s own window', () => {
    const { Sideways } = windowOf({ inner: [400, 800], screen: [400, 800] }), at = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
    // The game's window is 800 by 400, and its top left corner lies at the top right of the glass.
    assert.deepEqual({ ...Sideways.lay(at(0, 0, 400, 800)) }, { left: 0, right: 800, top: 0, bottom: 400, width: 800, height: 400 });
    assert.deepEqual({ ...Sideways.box({ getBoundingClientRect: () => at(350, 10, 40, 100) }) }, { left: 10, right: 110, top: 10, bottom: 50, width: 100, height: 40 });
    const wide = windowOf({ inner: [800, 400], screen: [400, 800] }).Sideways, rect = at(1, 2, 3, 4); assert.equal(wide.lay(rect), rect);
    assert.equal(Sideways.upright, false); assert.equal(windowOf({ inner: [768, 1024], screen: [768, 1024] }).Sideways.upright, true);
});
