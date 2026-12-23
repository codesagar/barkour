// Controlled production sequences advanced from each course origin at 120 Hz.
// These are diagnostic stills, never labelled real-time recordings.
const {chromium}=require('../../spikes/phaser-texas/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const dir='evidence/design-recovery/candidate';fs.mkdirSync(dir,{recursive:true});
 const ctx=await browser.newContext({viewport:{width:1280,height:720}});const page=await ctx.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8013');await page.waitForFunction(()=>window.barkourGame?.state==='START');
 await page.screenshot({path:dir+'/menu.png'});await page.addScriptTag({path:'tests/rc-browser.js'});
 const report=[];
 for(let track=0;track<5;track++){
  await page.evaluate(t=>barkourRC.start(t,t%2,0),track);
  const frames=[];let last=0;
  for(const time of [4,16,25,35,40,44,50,60]){
   const state=await page.evaluate(delta=>barkourRC.advance(delta,'smash'),time-last);last=time;
   const path=`${dir}/track-${track}-${time}.png`;await page.screenshot({path});frames.push({path,...state});
   if(state.state!=='PLAYING')break;
  }
  report.push({track,frames});
 }
 fs.writeFileSync(dir+'/report.json',JSON.stringify({method:'Controlled full courses from origin, 120Hz production simulation; normal rendering size; diagnostic stills.',errors,report},null,2));
 await browser.close();
})();
