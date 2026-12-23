const { chromium } = require('../../../spikes/phaser-texas/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../../..');
const out = path.join(root, 'evidence/design-recovery/final-engineering');
const range = values => ({ min: Math.min(...values), max: Math.max(...values) });
const stats = values => { values = [...values].sort((a,b)=>a-b); return { n: values.length, p50: values[Math.floor(values.length*.5)], p95: values[Math.floor(values.length*.95)], max: values.at(-1) }; };

(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const report = { browser: await browser.version(), url: 'http://127.0.0.1:8013/', accelerated: {}, realtime: [] };
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, acceptDownloads: true });
  const page = await ctx.newPage(), errors = [], failed = [];
  page.on('pageerror', e => errors.push(String(e))); page.on('requestfailed', r => failed.push({url:r.url(),failure:r.failure()}));
  await page.addInitScript(() => { window.listenerAudit={added:0,removed:0}; const a=EventTarget.prototype.addEventListener,r=EventTarget.prototype.removeEventListener;
    EventTarget.prototype.addEventListener=function(...x){listenerAudit.added++;return a.apply(this,x)}; EventTarget.prototype.removeEventListener=function(...x){listenerAudit.removed++;return r.apply(this,x)}; });
  await page.goto(report.url); await page.waitForFunction(()=>barkourGame?.state==='START'); await page.addScriptTag({path:path.join(root,'tests/rc-browser.js')});
  const lifecycle=[], cdp=await ctx.newCDPSession(page);
  for(let i=0;i<30;i++) { const row=await page.evaluate(i=>{barkourGame.reducedMotion=true;barkourRC.start(i%5,i%2,i%3);barkourRC.finish('smash');const g=barkourGame;
    return {i,state:g.state,layout:g.course.layoutId,dom:document.querySelectorAll('*').length,listeners:{...listenerAudit},effects:g.effects.length,fractures:g.fractures.length,voices:g.audio.voices.size,held:g.inputHandler.held.size};},i);
    if(i%5===4){await cdp.send('HeapProfiler.collectGarbage');row.heapAfterGC=await page.evaluate(()=>performance.memory?.usedJSHeapSize);} lifecycle.push(row); }
  const downloads=[];
  for(let t=0;t<5;t++)for(let d=0;d<2;d++){await page.evaluate(({t,d})=>{Storage.write=()=>false;barkourGame.reducedMotion=true;barkourRC.start(t,d,0);barkourRC.finish('smash');},{t,d});
    const state=await page.evaluate(()=>({state:barkourGame.state,layout:barkourGame.course.layoutId,persistence:barkourGame.persistence,photo:!!barkourGame.finishPhoto}));
    const pending=page.waitForEvent('download');await page.locator('#downloadFinishPhoto').click();const dl=await pending,file=path.join(out,'downloads',`blocked-${t}-${d}.png`);await dl.saveAs(file);
    const bytes=fs.readFileSync(file);downloads.push({t,d,state,size:bytes.length,signature:bytes.subarray(0,8).toString('hex'),sha256:crypto.createHash('sha256').update(bytes).digest('hex')});}
  report.accelerated={method:'Isolated Chrome context, 1024x768, fixed-120Hz production Game harness, fewer effects true; 30 lifecycle runs plus blocked Storage.write and literal browser downloads.',lifecycle,downloads,errors,failed,
    bounds:{dom:range(lifecycle.map(x=>x.dom)),listeners:range(lifecycle.map(x=>x.listeners.added)),effects:range(lifecycle.map(x=>x.effects)),fractures:range(lifecycle.map(x=>x.fractures)),voices:range(lifecycle.map(x=>x.voices)),held:range(lifecycle.map(x=>x.held)),heapAfterGC:range(lifecycle.filter(x=>x.heapAfterGC).map(x=>x.heapAfterGC))}};
  await ctx.close();

  for(let track=0;track<5;track++){
    const rc=await browser.newContext({viewport:{width:1024,height:768},recordVideo:{dir:path.join(out,'realtime'),size:{width:1024,height:768}}});
    const p=await rc.newPage(),runErrors=[],runFailed=[],inputs=[],events=[];p.on('pageerror',e=>runErrors.push(String(e)));p.on('requestfailed',r=>runFailed.push({url:r.url(),failure:r.failure()}));
    await p.goto(report.url);await p.waitForFunction(()=>barkourGame?.state==='START');await p.evaluate(t=>{barkourGame.audio.enabled=false;barkourGame.reducedMotion=true;barkourGame.selectTrack(t);barkourGame.selectCharacter(1);barkourGame.selectedSpeedIndex=0;},track);
    await p.locator('#playButton').click();await p.waitForFunction(()=>barkourGame.state==='PLAYING');const began=Date.now();let prior={damage:0,smashes:0,jumps:0};
    while(Date.now()-began<75000){const s=await p.evaluate(()=>{const g=barkourGame,o=g.course.obstacles.find(x=>!x.hit&&!x.passed&&x.worldX>g.distance-40);return {state:g.state,time:g.playTime,d:g.distance,damage:g.damage,smashes:g.smashes,jumps:g.jumps,jumping:g.character.isJumping,powered:g.powers.star>0,o:o&&{x:o.worldX,active:o.active,smash:o.smash}}});
      if(s.damage!==prior.damage)events.push({kind:'bump',time:s.time,damage:s.damage});if(s.smashes!==prior.smashes)events.push({kind:'power-contact',time:s.time,smashes:s.smashes});if(s.jumps!==prior.jumps)events.push({kind:'jump',time:s.time,jumps:s.jumps});prior=s;
      if(s.state!=='PLAYING')break; const o=s.o; const deliberatelyBump=track<2&&s.damage===0&&s.time<8;
      if(!deliberatelyBump&&!s.jumping&&o&&o.active!==false&&!(s.powered&&o.smash)&&o.x>s.d&&o.x-s.d<360){const kind=inputs.length%2?'pointer':'keyboard';if(kind==='pointer')await p.mouse.click(460,620);else await p.keyboard.press('Space');inputs.push({kind,time:s.time,dx:o.x-s.d});}
      await p.waitForTimeout(40);
    }
    const final=await p.evaluate(()=>{const g=barkourGame;return {state:g.state,layout:g.course.layoutId,time:g.playTime,wallTime:g.wallTime,damage:g.damage,smashes:g.smashes,jumps:g.jumps,persistence:g.persistence,frame: g.frameSamples,render:g.renderSamples,effects:g.effects.length,fractures:g.fractures.length,voices:g.audio.voices.size,held:g.inputHandler.held.size,heap:performance.memory?.usedJSHeapSize}});
    await p.screenshot({path:path.join(out,'realtime',`finish-${track}.png`)});const video=await p.video().path();await rc.close();const target=path.join(out,'realtime',`track-${track}.webm`);fs.renameSync(video,target);
    report.realtime.push({track,dog:'neet',viewport:[1024,768],fewerEffects:true,method:'Real requestAnimationFrame, normal wall time, alternating Playwright keyboard/pointer controller polled at 40ms; sound disabled.',elapsedMs:Date.now()-began,inputs,events,...final,frame:stats(final.frame),render:stats(final.render),video:path.relative(root,target),errors:runErrors,failed:runFailed});
  }
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
