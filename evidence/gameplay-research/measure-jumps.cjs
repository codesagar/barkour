// Read-only measurement of the production Character, not a second physics model.
const fs = require('node:fs');
const path = require('node:path');
const { loadProduction } = require('../../spikes/phaser-texas/tests/production-oracle.cjs');
const api = loadProduction();
const results = [];
for (const releaseMs of [0,25,50,75,100,125,150,175,200,250,null]) {
    const dog = new api.Character(api.CHARACTER_ASSETS[0],260);
    dog.jump();
    const releaseTick = releaseMs === null ? null : Math.round(releaseMs / 1000 * 120);
    let apex = 0, landing = null;
    for (let tick = 0; tick < 240; tick++) {
        if (tick === releaseTick) dog.releaseJump();
        dog.update(1/120,6);
        apex = Math.max(apex,600-dog.y);
        if (!dog.isJumping) { landing=tick+1; break; }
    }
    results.push({requestedReleaseMs:releaseMs,releaseTick,
        actualReleaseMs:releaseTick===null?null:releaseTick/120*1000,
        apexWorldPx:apex,airtimeSeconds:landing/120,apexCssPxAt390:apex*390/850});
}
const result={method:'Production Character at 120 Hz, initial grounded y600, unmodified physics; releases rounded to nearest tick. No participants or touch hardware.',
    releaseStopsMatterAfterMs:1000*(960-640)/1650,results};
fs.writeFileSync(path.join(__dirname,'jump-measurements.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
