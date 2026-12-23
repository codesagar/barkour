// Loads the shipping simulation in an isolated VM. The Phaser spike never
// imports production code at runtime; this is test-only parity instrumentation.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../../..');

function loadProduction() {
    const saved = new Map();
    const context = vm.createContext({
        console,
        window: { addEventListener() {} },
        document: {},
        localStorage: {
            getItem: key => saved.get(key) ?? null,
            setItem: (key, value) => saved.set(key, value)
        }
    });
    for (const file of [
        'config', 'pet-manifest', 'storage', 'character-assets', 'character',
        'tracks', 'art', 'background', 'collision', 'finish-photo', 'game',
        'game-ui'
    ]) {
        vm.runInContext(fs.readFileSync(path.join(root, 'js', `${file}.js`), 'utf8'), context);
    }
    return vm.runInContext(
        '({ CONFIG, EQUAL_PET_GAMEPLAY_BODY, CHARACTER_ASSETS, Character, TRACKS, Course, Background, Collision, Game, FinishPhoto })',
        context
    );
}

function createProductionGame(api, { dogIndex = 0, difficulty = 'EASY', startDistance = 0 } = {}) {
    const speedIndex = ['EASY', 'MEDIUM', 'HARD'].indexOf(difficulty);
    const game = Object.create(api.Game.prototype);
    Object.assign(game, {
        canvas: { width: 1600, height: 800 },
        selectedTrackIndex: 0,
        selectedSpeedIndex: speedIndex < 0 ? 0 : speedIndex,
        selectedCharacterIndex: dogIndex,
        speedOptions: ['EASY', 'MEDIUM', 'HARD'],
        dogSprites: api.CHARACTER_ASSETS,
        character: new api.Character(api.CHARACTER_ASSETS[dogIndex], 260),
        background: new api.Background({ width: 1600, height: 800 }),
        audio: { unlock() {}, play() {}, update() {}, stop() {} },
        uiTime: 0,
        reducedMotion: true,
        lowQuality: true
    });
    game.startGame();
    game.state = 'PLAYING';
    game.character.setState('run');
    if (startDistance) {
        game.distance = startDistance;
        game.background.distance = startDistance;
    }
    return game;
}

function productionSnapshot(api, game) {
    const dog = game.character;
    return {
        engine: 'production-custom',
        distance: game.distance,
        pawY: dog.y,
        height: dog.groundY - dog.y,
        velocityY: dog.velocityY,
        grounded: !dog.isJumping,
        support: dog.groundY === 430 ? 'pipeline' : 'ground',
        animationState: dog.animationState,
        frame: api.Character.frameAt(dog.asset, dog.animationState, dog.animationTime),
        animationTime: dog.animationTime,
        time: game.playTime,
        wallTime: game.wallTime,
        state: game.state,
        score: Math.floor(game.score),
        treats: game.treats,
        souvenirs: game.souvenirs,
        smashes: game.smashes,
        damage: game.damage,
        flow: game.flow && { phrase: game.flow.phrase, total: game.flow.total },
        sections: game.sectionScores && [...game.sectionScores],
        finish: game.finishPhoto && {
            assetId: game.finishPhoto.assetId,
            frame: game.finishPhoto.pose.frame,
            state: game.finishPhoto.pose.state,
            height: api.FinishPhoto.height(game.finishPhoto),
            seconds: game.finishPhoto.seconds
        }
    };
}

module.exports = { root, loadProduction, createProductionGame, productionSnapshot };
