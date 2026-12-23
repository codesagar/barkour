const {test,before,after}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const path=require('node:path');
const fs=require('node:fs');
let server,browser;
const port=42000+(process.pid%18000);
const base=`http://127.0.0.1:${port}/spikes/phaser-texas/`;
before(async()=>{
 server=spawn(process.execPath,[path.resolve(__dirname,'../server.cjs'),String(port)],{stdio:'ignore'});
 for(let n=0;n<50;n++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,50));}
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
});
after(async()=>{await browser?.close();server?.kill();});
async function pageFor(viewport={width:1280,height:720}){const p=await browser.newPage({viewport});await p.goto(base);await p.waitForFunction(()=>window.texasSpike?.sim);return p;}
test('actual keyboard + pointer ownership, fixed leap, cancellation and blur lifecycle',async()=>{
 const p=await pageFor();await p.locator('#start').click();
 await p.keyboard.down('Space');await p.mouse.move(450,400);await p.mouse.down();await p.keyboard.up('Space');
 assert.ok(await p.evaluate(()=>texasSpike.sim.velocityY < -640),'pointer still owns full upward jump after key releases');
 await p.mouse.up();assert.ok(await p.evaluate(()=>texasSpike.sim.velocityY>=-640),'last release cuts the jump');
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
 const time=await p.evaluate(()=>texasSpike.sim.playTime);await p.waitForTimeout(70);
 assert.equal(await p.evaluate(()=>texasSpike.sim.playTime),time);assert.equal(await p.evaluate(()=>texasSpike.platform.pressed.size),0);
 await p.reload();await p.waitForFunction(()=>window.texasSpike?.sim);await p.check('#assisted');await p.locator('#start').click();
 await p.keyboard.down('ArrowUp');await p.keyboard.up('ArrowUp');
 assert.ok(await p.evaluate(()=>texasSpike.sim.velocityY < -640),'fixed leap ignores release');
 await p.close();
});
test('software WebGL renders both layouts and freezes selected atlas pose at finish',async()=>{
 const evidence=[];
 for(const [name,width,height,dog] of [['desktop',1280,720,'0'],['mobile',390,844,'1']]){
  const p=await pageFor({width,height}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.selectOption('#dog',dog);await p.locator('#start').click();
  await p.evaluate(()=>{texasSpike.pause();for(let n=0;n<5000&&texasSpike.sim.state==='PLAYING';n++)texasSpike.sim.step(1/120);texasSpike.togglePause();});
  await p.waitForTimeout(100);
  const actual=await p.evaluate(()=>({renderer:texasSpike.scene.game.renderer.type,gl:!!texasSpike.scene.game.renderer.gl,snapshot:texasSpike.sim.snapshot(),frame:texasSpike.renderer.dog.frame.name,texture:texasSpike.renderer.dog.texture.key,origin:{x:texasSpike.renderer.dog.originX,y:texasSpike.renderer.dog.originY},overflow:document.documentElement.scrollWidth>innerWidth}));
  assert.equal(actual.renderer,2);assert.equal(actual.gl,true);assert.equal(actual.snapshot.state,'COMPLETE');assert.equal(actual.snapshot.finish.assetId,dog==='0'?'buddy':'neet');
  assert.equal(actual.frame,actual.snapshot.finish.frame);assert.equal(actual.texture,`${actual.snapshot.finish.assetId}-${actual.snapshot.finish.clip}`);
  assert.deepEqual(actual.origin,{x:.5,y:456/512});assert.equal(actual.overflow,false);assert.deepEqual(errors,[]);
  await p.screenshot({path:path.resolve(__dirname,`../evidence/${name}-webgl-finish.png`)});
  evidence.push({name,softwareRenderer:'SwiftShader (not hardware/device performance)',...actual,errors});await p.close();
 }
 fs.writeFileSync(path.resolve(__dirname,'../evidence/webgl-confirmation.json'),JSON.stringify(evidence,null,2)+'\n');
});
