// What stands on the fitted trails (js/trails.js). Each kind is drawn by its own function,
// at whatever size the trail asks for: `x` is its middle, `ground` where it stands.
const TrailArt = {
    kinds: {}, gaps: {}, steps: {}, overs: {},
    old: { fence: 'fence', saguaro: 'cactus', sapling: 'pine', crystal: 'crystal', basalt: 'basalt', tumbleweed: 'tumbleweed', snowball: 'snowball', stump: 'stump', crabs: 'crab', driftwood: 'driftwood', log: 'log', snowpile: 'snowpile' },
    obstacle(ctx, kind, x, ground, w, h, o) {
        if (TrailArt.kinds[kind]) { ctx.save(); TrailArt.kinds[kind](ctx, x, ground, w, h, o); ctx.restore(); return; }
        if (kind === 'crabs') { const n = Math.max(1, Math.round(w / 66)); for (let i = 0; i < n; i++) Art.obstacle(ctx, 'crab', x + (i - (n - 1) / 2) * w / n, ground, 66, h, o.time); return; }
        if (TrailArt.old[kind]) { Art.obstacle(ctx, TrailArt.old[kind], x, ground, w, h, o.time, o.rotation); return; }
        Art.rounded(ctx, x - w / 2, ground - h, w, h, 10, '#8a6a4c');
    },
    gap(ctx, kind, x0, x1, ground, o) {
        if (TrailArt.gaps[kind]) { ctx.save(); TrailArt.gaps[kind](ctx, x0, x1, ground, o); ctx.restore(); return; }
        Art.rounded(ctx, x0, ground - 2, x1 - x0, 60, 8, '#4E93A6');
    },
    step(ctx, kind, x0, x1, top, base, o) {
        if (TrailArt.steps[kind]) { ctx.save(); TrailArt.steps[kind](ctx, x0, x1, top, base, o); ctx.restore(); return; }
        Art.rounded(ctx, x0, top, x1 - x0, base - top + 4, 8, '#9b7a58');
    },
    over(ctx, kind, x, ground, w, clear, o) {
        if (TrailArt.overs[kind]) { ctx.save(); TrailArt.overs[kind](ctx, x, ground, w, clear, o); ctx.restore(); return; }
        if (o.layer === 'back') { Art.rounded(ctx, x + w * .5, ground - 420, 26, 424, 6, '#5b4634'); Art.rounded(ctx, x - w / 2, ground - clear - 60, w * 1.1, 60, 28, '#5d7f4c'); }
    },
    vent(ctx, x, ground, w, o) { Art.ellipse(ctx, x, ground, w / 2, 12, '#e89a62'); },
    bowl(ctx, x, ground, o) { Art.ellipse(ctx, x, ground - 8, 34, 12, '#5a88a8'); Art.ellipse(ctx, x, ground - 12, 26, 7, '#bfe4ee'); },
    knocked(ctx, k) {
        ctx.save(); ctx.globalAlpha = Math.min(1, (1.5 - k.age) / .3); ctx.translate(k.x, k.y - k.height / 2); ctx.rotate(k.angle);
        TrailArt.obstacle(ctx, k.type, 0, k.height / 2, k.width, k.height, { time: 0, rotation: k.rotation, seed: k.seed, grown: 1, settled: true, smash: false, ago: Infinity, floor: k.height / 2, quiet: true, knocked: true });
        ctx.restore();
    }
};
