const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('../../spikes/phaser-texas/node_modules/playwright');
const base='https://codesagar.github.io/barkour/';
(async()=>{
 const local=path.resolve('build/pages');
 const files=fs.readdirSync(local,{recursive:true}).filter(f=>f!=='.nojekyll'&&fs.statSync(path.join(local,f)).isFile());
 const matches=await Promise.all(files.map(async file=>{const r=await fetch(base+file,{headers:{'Cache-Control':'no-cache'}});assert.equal(r.status,200,file);const bytes=Buffer.from(await r.arrayBuffer());assert.ok(bytes.equals(fs.readFileSync(path.join(local,file))),`Live file differs: ${file}`);return file;}));
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 try{
  const runs=await Promise.all([[1,1,1280,720],[2,0,1024,768]].map(async([track,dog,width,height])=>{
   const ctx=await browser.newContext({viewport:{width,height},acceptDownloads:true});const page=await ctx.newPage(),errors=[],failed=[];
   page.on('pageerror',e=>errors.push(String(e)));page.on('requestfailed',r=>failed.push(r.url()));
   page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('favicon.ico'))failed.push(r.status()+' '+r.url())});
   await page.goto(base);await page.waitForFunction(()=>window.barkourGame?.state==='START');
   assert.equal(await page.locator('#trackChoices button').count(),5);
   await page.locator('#dogChoices button').nth(dog).click();await page.locator('#trackChoices button').nth(track).click();await page.locator('#playButton').click();
   await page.waitForFunction(()=>barkourGame.state==='PLAYING');const start=Date.now();
   while(Date.now()-start<75000){
    const state=await page.evaluate(()=>{const g=barkourGame,s=g.course.supportAt(g.distance,g.character.y),o=g.course.obstacles.find(o=>!o.hit&&!o.passed&&o.active!==false&&o.worldX>g.distance-30);return {state:g.state,grounded:!g.character.isJumping,jump:(s&&s.worldEnd-g.distance<g.gameSpeed*60*.25)||(o&&o.worldX>g.distance&&o.worldX-g.distance<g.gameSpeed*60*.57&&!(o.smash&&g.powers.star>0))};});
    if(state.state!=='PLAYING')break;
    if(state.grounded&&state.jump)await page.keyboard.press('Space');
    await page.waitForTimeout(35);
   }
   const result=await page.evaluate(()=>({state:barkourGame.state,layout:barkourGame.course.layoutId,damage:barkourGame.damage,held:barkourGame.inputHandler.held.size,overflow:document.documentElement.scrollWidth>innerWidth}));
   assert.equal(result.state,'COMPLETE');assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
   await page.screenshot({path:`evidence/pages-release/track-${track}-live.png`});
   const pending=page.waitForEvent('download');await page.locator('#downloadFinishPhoto').click();const download=await pending;await download.saveAs(`evidence/pages-release/track-${track}-photo.png`);
   await ctx.close();return{track,dog,width,height,elapsedMs:Date.now()-start,errors,failed,...result};
  }));
  const report={url:base,commit:'641088ce2e25c3926d8839c879a266e30209260e',method:'Fresh Chrome contexts on public HTTPS site; real menu clicks, normal rAF, keyboard obstacle/edge policy; no time stepping. Exact HTTP-byte match for every runtime file; GitHub’s internal .nojekyll marker is not a served asset. Actual finish-photo downloads.',matchingFiles:matches,runs};fs.writeFileSync('evidence/pages-release/live-verification.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
