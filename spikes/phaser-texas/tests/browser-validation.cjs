// Reproducible browser-layout / input / timing observations. Not physical-device evidence.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname,'../../..');
const output = path.resolve(__dirname,'../evidence');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
function stats(values){const a=values.filter(x=>x>0).sort((a,b)=>a-b);return {samples:a.length,mean:a.reduce((a,b)=>a+b,0)/a.length,p50:a[Math.floor(a.length*.5)],p95:a[Math.floor(a.length*.95)],max:a.at(-1),fps:1000/(a.reduce((a,b)=>a+b,0)/a.length)};}
(async()=>{
 const server=spawn(process.execPath,[path.join(root,'spikes/phaser-texas/server.cjs'),'8017'],{stdio:'ignore'});
 await sleep(600);
 const browser=await chromium.launch({headless:true});
 const result={recordedAt:new Date().toISOString(),environment:{browser:await browser.version(),platform:process.platform,arch:process.arch,headless:true,physicalDevice:false,deviceScaleFactor:1},layouts:[]};
 try{
 for(const [name,width,height,dog] of [['desktop',1280,720,'0'],['mobile',390,844,'1']]){
  const context=await browser.newContext({viewport:{width,height},isMobile:name==='mobile',hasTouch:name==='mobile',deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8017/spikes/phaser-texas/');
  await page.waitForFunction(()=>window.texasSpike?.sim);
  await page.selectOption('#dog',dog);await page.locator('#start').click();
  // Genuine browser events exercise the browser input boundary. These are synthetic events, not a finger/device measurement.
  if(name==='desktop'){await page.keyboard.down('Space');await sleep(35);await page.keyboard.up('Space');}
  else{const session=await context.newCDPSession(page);await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:190,y:420}]});await sleep(35);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  await sleep(150);assert.ok(await page.evaluate(()=>texasSpike.sim.snapshot().pawY<600),'input makes dog airborne');
  const latency=await page.evaluate(()=>texasSpike.platform.latencies);
  await page.locator('#restart').click();
  await page.waitForFunction(()=>texasSpike.sim.snapshot().flags.firstPipeLanded);
  await page.screenshot({path:path.join(output,`${name}-pipeline.png`)});
  const firstLanding=await page.evaluate(()=>texasSpike.sim.snapshot());
  if(name==='desktop'){
   await page.waitForFunction(()=>texasSpike.sim.course.platforms[0].worldEnd-texasSpike.sim.distance<100);
   await page.keyboard.down('ArrowUp');await sleep(500);await page.screenshot({path:path.join(output,`${name}-gap-leap.png`)});await page.keyboard.up('ArrowUp');
   await page.waitForFunction(()=>texasSpike.sim.snapshot().flags.secondPipeLanded);
  }else{
   await page.waitForFunction(()=>texasSpike.sim.snapshot().flags.recoveredToGround);
   await page.screenshot({path:path.join(output,`${name}-gap-recovery.png`)});
  }
  await sleep(3500);
  // Pause/focus lifecycle and real-time metrics before accelerated confirmation.
  await page.keyboard.press('KeyP');const before=await page.evaluate(()=>texasSpike.sim.playTime);await sleep(120);
  assert.equal(await page.evaluate(()=>texasSpike.sim.playTime),before,'pause freezes simulation');
  const metrics=await page.evaluate(()=>texasSpike.metrics());
  // Fast-forward fixed ticks, never change authored coordinates or physics state.
  await page.evaluate(()=>{for(let n=0;n<5000&&texasSpike.sim.state==='PLAYING';n++)texasSpike.sim.step(1/120);});
  await page.keyboard.press('KeyP');await sleep(100);
  const finish=await page.evaluate(()=>texasSpike.sim.snapshot());
  assert.equal(finish.state,'COMPLETE');assert.equal(finish.finish.assetId,dog==='0'?'buddy':'neet');
  assert.ok(finish.finish.height>0);const frozen=JSON.stringify(finish.finish);await sleep(100);
  assert.equal(JSON.stringify(await page.evaluate(()=>texasSpike.sim.snapshot().finish)),frozen,'finish pose remains frozen');
  await page.screenshot({path:path.join(output,`${name}-finish.png`)});
  const layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,pause:document.getElementById('pause').getBoundingClientRect().toJSON(),canvas:document.querySelector('canvas').getBoundingClientRect().toJSON(),bodyHeight:document.body.scrollHeight}));
  assert.equal(layout.overflow,false);assert.ok(layout.pause.height>=44);assert.deepEqual(errors,[]);
  // Same host/browser, same viewport, existing Canvas production game.
  await page.goto('http://127.0.0.1:8017/');await page.waitForFunction(()=>window.barkourGame?.character);
  await page.evaluate(()=>{const g=barkourGame;g.audio.enabled=false;g.startGame();g.state='PLAYING';g.frameSamples=[];g.renderSamples=[];});
  await sleep(6500);
  const production=await page.evaluate(()=>({frameTimesMs:barkourGame.frameSamples,renderSubmissionMs:barkourGame.renderSamples}));
  result.layouts.push({name,width,height,layout,firstLanding,finish,spike:{frame:stats(metrics.frameTimesMs),renderSubmission:stats(metrics.renderSubmissionMs),textures:metrics.textures,renderer:metrics.renderer,arcadeWorld:metrics.physics.arcadeWorld,inputLatency:latency},production:{frame:stats(production.frameTimesMs),renderSubmission:stats(production.renderSubmissionMs)},errors});
  await context.close();
 }
 fs.writeFileSync(path.join(output,'browser-validation.json'),JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify(result.layouts.map(x=>({layout:x.name,spikeFps:x.spike.frame.fps,productionFps:x.production.frame.fps,finish:x.finish.finish,errors:x.errors})),null,2));
 }finally{await browser.close();server.kill();}
})().catch(error=>{console.error(error);process.exitCode=1;});
