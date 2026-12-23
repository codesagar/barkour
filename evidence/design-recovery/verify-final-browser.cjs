const {chromium}=require('../../spikes/phaser-texas/node_modules/playwright');const fs=require('fs');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'chrome'}),dir='evidence/design-recovery/final/browser';fs.mkdirSync(dir,{recursive:true});const report=[];
 for(const [width,height] of [[1024,768],[1366,1024],[1280,720],[1920,1080],[768,1024]]){
  const ctx=await b.newContext({viewport:{width,height},acceptDownloads:true});const p=await ctx.newPage(),errors=[],failed=[];p.on('pageerror',e=>errors.push(String(e)));p.on('requestfailed',r=>failed.push(r.url()));
  await p.goto('http://127.0.0.1:8013');await p.waitForFunction(()=>window.barkourGame?.state==='START');
  const prefix=`${dir}/${width}x${height}`;await p.screenshot({path:prefix+'-menu.png'});
  const menu=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,controls:[...document.querySelectorAll('#adventureMenu button,.header-actions button')].filter(e=>e.getClientRects().length).map(e=>({text:e.getAttribute('aria-label')||e.textContent,rect:e.getBoundingClientRect().toJSON()}))}));
  await p.locator('#optionsButton').click();await p.screenshot({path:prefix+'-options.png'});await p.keyboard.press('Escape');
  await p.locator('#dogChoices button').nth(1).click();await p.locator('#playButton').click();await p.waitForFunction(()=>barkourGame.state==='PLAYING');
  await p.keyboard.down('Space');await p.waitForTimeout(1400);await p.keyboard.up('Space');const hold=await p.evaluate(()=>({jumps:barkourGame.jumps,held:barkourGame.inputHandler.held.size}));
  await p.locator('#pauseButton').click();await p.screenshot({path:prefix+'-pause.png'});const before=await p.evaluate(()=>barkourGame.distance);await p.waitForTimeout(150);const after=await p.evaluate(()=>barkourGame.distance);await p.locator('#resumeButton').click();
  await p.locator('#optionsButton').click();await p.locator('#closeOptionsButton').click();const modal=await p.evaluate(()=>({state:barkourGame.state,headerInert:document.querySelector('.header-actions').inert,focus:document.activeElement.id}));await p.keyboard.press('Escape');
  await p.addScriptTag({path:'tests/rc-browser.js'});await p.evaluate(()=>barkourRC.advance(14,'smash'));await p.screenshot({path:prefix+'-play.png'});
  await p.evaluate(()=>barkourRC.finish('smash'));await p.screenshot({path:prefix+'-finish.png'});
  const downloadPromise=p.waitForEvent('download');await p.locator('#downloadFinishPhoto').click();const download=await downloadPromise;await download.saveAs(prefix+'-photo.png');
  const result=await p.evaluate(()=>({state:barkourGame.state,layout:barkourGame.course.layoutId,photo:barkourGame.finishPhoto,persistence:barkourGame.persistence,camera:barkourGame.camera,overflow:document.documentElement.scrollWidth>innerWidth,focus:document.activeElement.id}));
  await p.locator('#menuButton').click();await p.locator('#recordsButton').click();await p.locator('#finishAlbum summary').click();await p.screenshot({path:prefix+'-album.png'});await p.keyboard.press('Escape');
  report.push({width,height,menu,hold,pause:{before,after},modal,result,errors,failed});await ctx.close();
 }
 fs.writeFileSync(dir+'/report.json',JSON.stringify({method:'Local Chrome viewport emulation, actual UI/keyboard actions for menu/options/hold/pause/photo/album; finish advanced through real production fixed steps in an isolated context. Not physical iPad.',browser:await b.version(),report},null,2));await b.close();
})();
