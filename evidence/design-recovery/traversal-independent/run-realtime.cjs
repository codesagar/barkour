const { chromium } = require('../../../spikes/phaser-texas/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const out = __dirname;
fs.mkdirSync(path.join(out, 'video'), { recursive: true });
(async () => {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const report = { browser: await browser.version(), runs: [] };
  for (const [track, dog] of [[0,0],[1,1],[3,0]]) {
    const context=await browser.newContext({viewport:{width:1280,height:720},recordVideo:{dir:path.join(out,'video'),size:{width:1280,height:720}}});
    const page=await context.newPage(),errors=[],failed=[],inputs=[],events=[];
    page.on('pageerror',e=>errors.push(String(e))); page.on('requestfailed',r=>failed.push({url:r.url(),failure:r.failure()}));
    await page.goto(`file://${root}/index.html`); await page.waitForFunction(()=>typeof barkourGame!=='undefined'&&barkourGame.state==='START');
    await page.evaluate(({track,dog})=>{barkourGame.audio.enabled=false;barkourGame.reducedMotion=true;barkourGame.selectTrack(track);barkourGame.selectCharacter(dog);barkourGame.selectedSpeedIndex=0},{track,dog});
    await page.locator('#playButton').click(); await page.waitForFunction(()=>barkourGame.state==='PLAYING');
    const began=Date.now(); let gapJumped=false,prior={damage:0,smashes:0};
    while(Date.now()-began<75000){
      const s=await page.evaluate(()=>{const g=barkourGame,p=g.course.platforms,o=g.course.obstacles.find(x=>!x.hit&&!x.passed&&x.worldX>g.distance-40);return{state:g.state,t:g.playTime,d:g.distance,groundY:g.character.groundY,jumping:g.character.isJumping,damage:g.damage,smashes:g.smashes,power:g.powers.star,first:p[0]&&{start:p[0].worldStart,end:p[0].worldEnd},second:p[1]&&{start:p[1].worldStart,end:p[1].worldEnd},o:o&&{x:o.worldX,active:o.active,smash:o.smash}}});
      if(s.damage!==prior.damage)events.push({kind:'bump',time:s.t,damage:s.damage});if(s.smashes!==prior.smashes)events.push({kind:'power-contact',time:s.t,smashes:s.smashes});prior=s;if(s.state!=='PLAYING')break;
      let reason=null;if(!gapJumped&&!s.jumping&&s.groundY===450&&s.first&&s.first.end-s.d<100){reason='ledge-gap';gapJumped=true}else if(!s.jumping&&s.o&&s.o.active!==false&&!(s.power>0&&s.o.smash)&&s.o.x>s.d&&s.o.x-s.d<260)reason='obstacle';
      if(reason){const kind=inputs.length%2?'pointer':'keyboard';if(kind==='pointer')await page.mouse.click(470,620);else await page.keyboard.press('Space');inputs.push({kind,reason,time:s.t,distance:s.d})}await page.waitForTimeout(40);
    }
    const final=await page.evaluate(()=>{const g=barkourGame;return{state:g.state,layout:g.course.layoutId,time:g.playTime,wallTime:g.wallTime,damage:g.damage,smashes:g.smashes,jumps:g.jumps,held:g.inputHandler.held.size}});
    const video=await page.video().path();await context.close();const target=path.join(out,'video',`track-${track}-dog-${dog}.webm`);fs.renameSync(video,target);report.runs.push({track,dog,gapJumped,inputs,events,...final,video:path.relative(root,target),errors,failed});
  }
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();
})().catch(e=>{console.error(e);process.exitCode=1});
