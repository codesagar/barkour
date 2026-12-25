// What each dog is built like, and what that does to the skeleton and to a leap.
//
// A dog is described by three numbers around 1 (an average dog):
//   trunk  length of the torso, hip to shoulder
//   leg    length of the legs, so how high the torso is carried
//   mass   how heavy the dog is for its size
// Everything else is worked out from those, so a new dog needs three numbers and no new
// rules. js/dog-rig.js shapes the skeleton with them; js/character.js uses `leap`,
// `bounds` and `plantTime`. Differences are kept small on purpose: a trail has to be
// fair for every dog.
//
// `equal` is the body every dog had before this (records marked equal-pet-v1). Trails
// replayed under the old rules still use it: no plant, no momentum, one fixed leap.

const DOG_BODY_PROFILE_ID = 'dog-bodies-v1';

const DOG_BODIES = Object.freeze({
    equal: Object.freeze({ id: 'equal', trunk: 1, leg: 1, mass: 1, fixed: true }),
    neet: Object.freeze({ id: 'neet', trunk: 1, leg: 1, mass: .9 }),        // lean and light
    buddy: Object.freeze({ id: 'buddy', trunk: 1.43, leg: 1, mass: 1.12 }) // same height, longer, sturdier
});

const DogBody = {
    // How far a body may be from average, whatever numbers it is given.
    LIMITS: Object.freeze({ trunk: [.85, 1.5], leg: [.88, 1.12], mass: [.82, 1.2] }),
    LEAP: Object.freeze({
        massPower: .55,             // heavier dogs leap lower
        range: [.88, 1.14],         // leap height against the average dog, from build alone
        tired: .23,                 // height lost with no momentum; an immediate second leap loses 13%
        recover: .62,               // seconds of running that bring it all back (about a stride)
        plant: .26, plantTired: .29 // seconds from the press to leaving the ground
    }),

    of(id) { return DOG_BODIES[id] || DogBody.average; },
    average: Object.freeze({ id: 'average', trunk: 1, leg: 1, mass: 1 }),
    make(id, { trunk = 1, leg = 1, mass = 1 } = {}) {
        const fit = (value, [lo, hi]) => Number.isFinite(value) ? Math.max(lo, Math.min(hi, value)) : 1, L = DogBody.LIMITS;
        return Object.freeze({ id, trunk: fit(trunk, L.trunk), leg: fit(leg, L.leg), mass: fit(mass, L.mass) });
    },

    // Leap height against the average dog. Longer legs push for longer, weight holds back.
    build(body) {
        if (body.fixed) return 1;
        const { massPower, range } = DogBody.LEAP;
        return Math.max(range[0], Math.min(range[1], body.leg * Math.pow(body.mass, -massPower)));
    },
    // Momentum runs from 0 on landing to 1 at full stride.
    momentum(body, sinceLanding) {
        if (body.fixed) return 1;
        const t = Math.max(0, Math.min(1, sinceLanding / DogBody.LEAP.recover));
        return t * t * (3 - 2 * t);
    },
    // Take-off speed against the standard leap. Height goes with the square of speed.
    leap(body, momentum = 1) {
        return body.fixed ? 1 : Math.sqrt(DogBody.build(body) * (1 - DogBody.LEAP.tired * (1 - momentum)));
    },
    plantTime(body, momentum = 1) {
        const { plant, plantTired } = DogBody.LEAP;
        return body.fixed ? 0 : plantTired + (plant - plantTired) * momentum;
    },
    // The collision box, from the average one (source px, y down). A long dog is longer to
    // clear with, though by a little less than it looks (148 a unit, as drawn), so it is not
    // punished for its shape; a tall dog carries its belly and its back higher.
    bounds(body, box) {
        const longer = 104 * (body.trunk - 1), belly = 60 * (body.leg - 1), back = 246 * (body.leg - 1);
        return { x: box.x - longer / 2, y: box.y - back, w: box.w + longer, h: box.h + back - belly };
    }
};

if (typeof module !== 'undefined') module.exports = { DOG_BODY_PROFILE_ID, DOG_BODIES, DogBody };
