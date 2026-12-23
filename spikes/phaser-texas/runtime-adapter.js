/* Read-only bridge: evaluate the unmodified classic-script runtime in a private
 * scope. Its production load listener and browser storage never execute here.
 * This is spike-only and deliberately requires a local HTTP server. */
async function loadBarkourRuntime() {
    const files = ['config', 'pet-manifest', 'storage', 'character-assets', 'character',
        'tracks', 'art', 'background', 'collision', 'finish-photo', 'audio', 'game'];
    const sources = await Promise.all(files.map(async name => {
        const response = await fetch(`../../js/${name}.js`);
        if (!response.ok) throw new Error(`Cannot load shared ${name}: ${response.status}`);
        return response.text();
    }));
    const memory = new Map();
    return new Function('window', 'document', 'localStorage', sources.join('\n') +
        '\nreturn {CONFIG, PetManifest, EQUAL_PET_GAMEPLAY_BODY, CHARACTER_ASSETS, Character, TRACKS, Course, Art, Background, Collision, FinishPhoto, Game, Storage, GameAudio};')(
        {addEventListener() {}, AudioContext:window.AudioContext, webkitAudioContext:window.webkitAudioContext}, {}, {getItem: key => memory.get(key) ?? null, setItem: (key, value) => memory.set(key, value)});
}
