(async () => {
    const $ = id => document.getElementById(id);
    try {
        const runtime = await loadBarkourRuntime();
        const {CONFIG, CHARACTER_ASSETS} = runtime;
        let scene, sim, renderer, platform, audio;
        let running=false, paused=false, accumulator=0, frameTimes=[], mode='ready', lastStatus='';
        const native = new URLSearchParams(location.search).get('physics') === 'native';
        const reducedQuery=matchMedia('(prefers-reduced-motion: reduce)');
        $('reduced').checked=reducedQuery.matches;
        const portrait=()=>$('game').clientHeight > $('game').clientWidth*.85;
        const options=()=>({runtime,physics:BarkourPhaserArcade.create(scene,{integration:native?'native':'compensated'}),integration:native?'native':'compensated',dogIndex:Number($('dog').value),difficulty:$('difficulty').value,assisted:$('assisted').checked,portrait:portrait()});
        function makeSimulation() {
            sim?.destroy?.();
            sim=BarkourTexasSimulation.createSlice(options());
            if (audio && sim.game) sim.game.audio=audio;
            accumulator=0; frameTimes=[]; lastStatus='';
            window.texasSpike.sim=sim;
        }
        function start() {
            platform.clear(); audio.stop?.(); audio.unlock(); makeSimulation();
            running=true;paused=false;mode='playing'; $('ready').hidden=true;$('result').hidden=true;
            $('pause').disabled=false;$('pause').textContent='Pause';$('playfield').focus({preventScroll:true});
        }
        function pause() {
            if (!running || paused) return;
            paused=true; platform.clear(); accumulator=0; sim.accumulator=0; audio.pause?.();$('pause').textContent='Resume';$('message').textContent='Paused · press P or Resume to continue.';
        }
        function togglePause() {
            if(!running)return;
            if(paused){paused=false;accumulator=0;audio.unlock();$('pause').textContent='Pause';lastStatus='';}
            else pause();
        }
        function toggleSound() { audio.toggle();$('sound').textContent=audio.enabled?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(audio.enabled)); }
        function updateMessage() {
            if(!sim || mode!=='playing'||paused)return;
            const g=sim.game || sim, c=g.character, course=g.course;
            const first=course.platforms[0],second=course.platforms[1];
            const next=course.obstacles.find(o=>!o.hit && o.worldX>g.distance && o.worldX-g.distance<CONFIG.CAMERA.PREVIEW_DISTANCE);
            let message = g.distance<first.worldStart ? 'Stay grounded: the pipeline spring launches you.'
                : g.distance<first.worldEnd ? 'Run the pipe · hold to leap the gap.'
                : g.distance<second.worldEnd ? (c.y>second.y+12?'Safe landing below · keep going!':'Across the gap · keep going!')
                : g.distance>course.length-course.unit*2 ? 'Photo spring ahead · finish your way!'
                : 'Tap for a low hop · hold for a full leap.';
            if(portrait()&&next&&g.distance>second.worldEnd)message=`${next.type==='fence'?'Fence':next.type} ahead · ${((next.worldX-g.distance)/(g.gameSpeed*60)).toFixed(1)}s${(g.powers?.star || g.starRemaining)>0?' · Super Paws active':' · hold to leap'}`;
            if(message!==lastStatus){$('message').textContent=message;lastStatus=message;}
            const percent=Math.round((g.distance-sim.startDistance)/(course.length-sim.startDistance)*100);
            $('progress').setAttribute('aria-valuenow',String(percent));
            $('progress').setAttribute('aria-valuetext',`${percent}% of excerpt, ${Math.floor(g.score || 0)} points`);
            $('progress').textContent=`${Math.floor(g.score || 0)} pts · ${Math.round((g.distance-(sim.startDistance || course.unit*36))/(course.length-(sim.startDistance || course.unit*36))*100)}%`;
        }
        function complete() {
            running=false;mode='complete';platform.clear();$('pause').disabled=true;$('result').hidden=false;
            const g=sim.game||sim,c=g.character,frame=runtime.Character.frameAt(c.asset,c.animationState,c.animationTime);
            $('finish-description').textContent=`${c.asset.displayName} · ${runtime.FinishPhoto.time(g.wallTime || g.playTime)} · ${Math.floor(g.score)} points. ${c.y<599?'A flying finish!':'Across the line!'} Your finish moment is yours to keep here.`;
            $('progress').textContent=`${Math.floor(g.score)} pts · 100%`;$('progress').setAttribute('aria-valuenow','100');$('progress').setAttribute('aria-valuetext',`Finished, ${Math.floor(g.score)} points`);
            audio.stop?.();audio.play('finish');
            $('message').textContent='Across the line · good dog!';
            // Keep the frozen runner and GOOD DOG visible; result moves below the arch.
            $('result').style.top=portrait()?'26%':'27%';
            $('again').focus({preventScroll:true});
        }
        class TexasScene extends Phaser.Scene {
            constructor(){super('Texas');}
            preload(){for(const asset of CHARACTER_ASSETS)for(const [name,clip] of Object.entries(asset.animations))this.load.spritesheet(`${asset.assetId}-${name}`,`../../${clip.sheet}`,{frameWidth:asset.frameSize.w*(clip.sheetScale||1),frameHeight:asset.frameSize.h*(clip.sheetScale||1),endFrame:clip.frameCount-1});}
            create(){
                scene=this;audio=new runtime.GameAudio();audio.enabled=false;
                window.texasSpike={runtime,scene,game:this.game,get sim(){return sim;},set sim(value){sim=value;},get running(){return running;},get paused(){return paused;},start,pause,togglePause,
                    metrics:()=>({phaser:Phaser.VERSION,renderer:this.game.renderer.type===Phaser.WEBGL?'WebGL':'Canvas',frameTimesMs:[...frameTimes],renderSubmissionMs:[...renderer.samples],inputLatency:[...platform.latencies],textures:renderer.memory(),layout:renderer.layout,physics:sim.snapshot()})};
                platform=new SpikePlatform({press:source=>{if(!running||paused)return false;sim.press(source);audio.play('jump');return true;},release:source=>sim?.release(source),pause,togglePause,toggleSound});
                renderer=new SpikeRenderer(this,runtime);window.texasSpike.renderer=renderer;window.texasSpike.platform=platform;
                makeSimulation();$('start').disabled=false;$('start').textContent='Run Texas';$('progress').textContent='Pipeline → photo finish';
                $('start').onclick=start;$('again').onclick=start;$('restart').onclick=start;$('pause').onclick=togglePause;$('sound').onclick=toggleSound;
                $('choose').onclick=()=>{running=false;mode='ready';platform.clear();audio.stop?.();$('result').hidden=true;$('ready').hidden=false;$('start').focus();};
                $('dog').onchange=()=>{if(mode==='ready')makeSimulation();};
                reducedQuery.addEventListener('change',event=>{$('reduced').checked=event.matches;});
            }
            update(time,delta){
                if(!sim)return;
                if(running&&!paused){
                    frameTimes.push(delta);if(frameTimes.length>3600)frameTimes.shift();
                    const g=sim.game||sim;g.reducedMotion=$('reduced').checked;
                    sim.portrait=portrait();sim.advance(delta);accumulator=sim.accumulator;
                    if((sim.game||sim).state==='COMPLETE')complete();
                    else if(['GAME_OVER','FAILED'].includes((sim.game||sim).state)){running=false;$('message').textContent='Try again · hold to leap the fence.';$('pause').disabled=true;}
                    updateMessage();
                }
                renderer.draw(sim,{width:this.scale.width,height:this.scale.height,alpha:running&&!paused?accumulator/CONFIG.PHYSICS.FIXED_STEP:1,reduced:$('reduced').checked});
                platform.rendered();
            }
        }
        new Phaser.Game({type:Phaser.AUTO,parent:'game',width:$('game').clientWidth,height:$('game').clientHeight,
            backgroundColor:'#F2C9A5',antialias:true,transparent:false,
            scale:{mode:Phaser.Scale.RESIZE},render:{roundPixels:false},
            physics:{default:'arcade',arcade:BarkourPhaserArcade.worldConfig()},
            scene:[TexasScene],banner:false});
    } catch(error){console.error(error);$('message').textContent=`The experiment could not start: ${error.message}`;$('start').textContent='Load failed';}
})();
