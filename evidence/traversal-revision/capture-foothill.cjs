const {chromium}=require('../../spikes/phaser-texas/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'}), report=[];
 fs.mkdirSync('evidence/traversal-revision/alpine-foothill',{recursive:true});
 for(const track of [1]){
  const context=await browser.newContext({viewport:{width:1280,height:720},recordVideo:{dir:'evidence/traversal-revision/alpine-foothill',size:{width:1280,height:720}}});
  const page=await context.newPage(),errors=[],shots=new Set(),inputs=[];
  page.on('pageerror',e=>{errors.push(String(e));console.log('PAGEERROR',String(e))});
  page.on('requestfailed',r=>console.log('FAILED',r.url(),r.failure()));
  page.on('console',m=>{if(m.type()==='error')console.log('BROWSER',m.text())});
  await page.goto('http://127.0.0.1:8013/');await page.waitForFunction(()=>window.barkourGame?.state==='START');
  await page.evaluate(t=>{const g=barkourGame;g.audio.enabled=false;g.selectTrack(t);g.selectCharacter(t===1?1:0);g.selectedSpeedIndex=0;},track);
  await page.locator('#playButton').click();await page.waitForFunction(()=>barkourGame.state==='PLAYING');const start=Date.now();
  while(Date.now()-start<85000){
   const state=await page.evaluate(()=>{const g=barkourGame,support=g.course.supportAt(g.distance,g.character.y),o=g.course.obstacles.find(o=>!o.hit&&!o.passed&&o.active!==false&&o.worldX>g.distance-30),ball=g.course.obstacles.find(o=>o.mechanism==='mountain-snowball');return {state:g.state,t:g.playTime,height:600-g.character.y,vy:g.character.velocityY,grounded:!g.character.isJumping,support:!!support,gap:support&&(support.worldEnd-g.distance)<g.gameSpeed*60*.25,hazard:o&&o.worldX>g.distance&&o.worldX-g.distance<g.gameSpeed*60*.57&&!(o.smash&&g.powers.star>0),ball:ball&&{state:ball.state,active:ball.active,x:g.course.screenX(ball.worldX,g.distance),baseY:ball.baseY},percent:g.distance/g.course.length};});
   if(state.state!=='PLAYING')break;
   if(state.grounded&&(state.gap||state.hazard)){await page.keyboard.press('Space');inputs.push({time:state.t,reason:state.gap?'platform-gap':'obstacle'});}
   const markers=[];if(state.height>435&&Math.abs(state.vy)<90)markers.push('high-apex');if(state.support&&state.grounded)markers.push('supported-landing');if(state.gap)markers.push('gap');if(state.ball&&state.ball.x>300&&state.ball.x<1220)markers.push('snowball-'+state.ball.state);if(state.percent>.70&&state.percent<.85)markers.push('power');
   for(const marker of markers)if(!shots.has(marker)){shots.add(marker);await page.screenshot({path:`evidence/traversal-revision/alpine-foothill/${track}-${marker}.png`});}
   await page.waitForTimeout(30);
  }
  const result=await page.evaluate(()=>{const g=barkourGame;return {state:g.state,result:g.result,layout:g.course.layoutId,camera:g.camera,held:g.inputHandler.held.size,smashes:g.smashes};});
  await page.screenshot({path:`evidence/traversal-revision/alpine-foothill/${track}-finish.png`});const raw=await page.video().path();await context.close();const video=`evidence/traversal-revision/alpine-foothill/track-${track}.webm`;fs.renameSync(raw,video);report.push({track,elapsedMs:Date.now()-start,inputs,errors,video,...result});fs.writeFileSync('evidence/traversal-revision/alpine-foothill/report.json',JSON.stringify({method:'Real rAF from actual start, Chrome, 1280x720, sound off, keyboard leap at supported edge or obstacle; no time stepping/teleport.',report},null,2));console.log(track,result.state,result.result?.damage);
 }
 await browser.close();
})();
