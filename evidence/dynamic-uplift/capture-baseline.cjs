const {chromium}=require('../../spikes/phaser-texas/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'});
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8012');await page.waitForFunction(()=>window.barkourGame?.state==='START');
 await page.screenshot({path:'evidence/dynamic-uplift/baseline/arrival.png'});
 await page.addScriptTag({path:'tests/rc-browser.js'});
 const report=[];
 for(let track=0;track<5;track++){
  await page.evaluate(t=>barkourRC.start(t,t%2,0),track);
  const frames=[];
  for(let sec=0;sec<=60;sec+=2){
   const state=await page.evaluate(()=>barkourRC.advance(2,'smash'));
   const path=`evidence/dynamic-uplift/baseline/track-${track}-${String(sec+2).padStart(2,'0')}.png`;
   await page.screenshot({path});frames.push({path,...state});
   if(state.state!=='PLAYING')break;
  }
  report.push({track,frames});
 }
 fs.writeFileSync('evidence/dynamic-uplift/baseline/playthroughs.json',JSON.stringify({errors,viewport:[1280,720],method:'Production simulation, full courses from start, 120Hz deliberate safe/smash policy; screenshots every 2 simulated seconds',report},null,2));
 await browser.close();
})();
