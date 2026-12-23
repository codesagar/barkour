/* Phaser owns the scene and dog sprite. Existing procedural art is a CanvasTexture
 * bridge, intentionally kept intact to isolate physics/render-engine differences. */
class SpikeRenderer {
    constructor(scene, runtime) {
        this.scene = scene; this.api = runtime;
        this.texture = scene.textures.createCanvas('course-art', 1280, 720);
        this.image = scene.add.image(0, 0, 'course-art').setOrigin(0);
        this.dog = scene.add.sprite(0, 0, 'buddy-run', 0);
        this.background = new runtime.Background(this.texture.canvas);
        this.samples = [];
    }
    draw(sim, {width, height, alpha=1, reduced=false}) {
        width = Math.round(width); height = Math.round(height);
        const before = performance.now(), api = this.api;
        const g = sim.game || sim, c = g.character, course = g.course;
        if (!c || !course) return;
        const portrait = height > width * .85, wide = width / height > 2.3;
        const viewWidth = portrait ? api.CONFIG.CAMERA.PORTRAIT_WIDTH : wide ? api.CONFIG.CAMERA.LANDSCAPE_WIDTH : api.CONFIG.CAMERA.DESKTOP_WIDTH;
        const scale = width / viewWidth, viewHeight = height / scale;
        const beat = course.beatAt(g.distance)?.beatId;
        const showcase = !portrait && ['big-sky','bridge-run','golden-arch'].includes(beat);
        const groundFraction = Math.min(.94,(portrait ? .76 : wide ? .86 : .82) + (showcase ? .055 : 0));
        const offsetY = viewHeight * groundFraction - 600;
        if (this.texture.width !== width || this.texture.height !== height) this.texture.setSize(width, height);
        this.image.setDisplaySize(width, height);
        const ctx = this.texture.context, art=api.Art;
        ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,width,height);
        ctx.scale(scale,scale); ctx.translate(0,offsetY);
        ctx.fillStyle=course.track.ground[1];ctx.fillRect(0,-2000,viewWidth,viewHeight+4000);
        this.background.skyTop=Math.min(0,600-viewHeight*groundFraction);
        this.background.reducedMotion=reduced; this.background.track=course.track;
        this.background.draw(ctx,course.track,g.distance,g.playTime);
        const screen = world => course.screenX(world,g.distance);
        const visible = (x,margin=200) => x>-margin && x<viewWidth+margin;
        const finishX=screen(course.length);
        if (visible(finishX,300)) art.finishGate(ctx,finishX,600,course.track.accent);
        for (const landmark of course.landmarks || []) if(visible(screen(landmark.worldX),260)) art.texasLandmark(ctx,landmark.style,screen(landmark.worldX),600);
        for (const p of course.platforms) if(screen(p.worldEnd)>-180 && screen(p.worldStart)<viewWidth+180) art.platform(ctx,screen(p.worldStart),screen(p.worldEnd),p.y,p.style,p.segmentIndex);
        for (const s of course.surfaces) if(visible(screen(s.worldX))) art.launch(ctx,screen(s.worldX),600,s.width,s.kind,!s.used);
        for (const p of course.powerMoments || []) if(!p.collected && visible(screen(p.worldX))) art.stampedeSign(ctx,screen(p.worldX)-112,600,p.powerCue);
        for (const o of course.obstacles) if(!o.hit && visible(screen(o.worldX))) {
            art.obstacle(ctx,o.type,screen(o.worldX),600,o.width,o.height,reduced?0:g.playTime);
            if(o.smash) art.stampedeFenceCue(ctx,screen(o.worldX),600,o.width,o.height,(g.powers?.star || g.starRemaining)>0);
        }
        for (const p of course.pickups) if(!p.collected && visible(screen(p.worldX),60)) {
            const x=screen(p.worldX), y=p.y+(reduced?0:Math.sin(g.playTime*3+p.worldX/100)*3);
            if(p.type==='treat') {art.ellipse(ctx,x,y,22,22,'#D59E4666');art.ellipse(ctx,x,y-1,19,19,'#F1CB75');art.bone(ctx,x,y-1,15);}
            else if(p.type==='souvenir') art.souvenir(ctx,x,y,28,'texas',reduced?0:g.playTime);
            else art.power(ctx,p.type,x,y,29,reduced?0:g.playTime);
        }
        const dogY = c.previousY + (c.y-c.previousY)*alpha;
        const proximity=Math.max(.25,1-Math.max(0,c.groundY-dogY)/280);
        art.ellipse(ctx,api.CONFIG.CHARACTER.X_POSITION+5,c.groundY+3,57*proximity,7*proximity,'#26362933');
        if((g.powers?.star || g.starRemaining)>0) {const focus=c.getFocusPoint();ctx.strokeStyle='#FFF0A0';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(focus.x-c.x+api.CONFIG.CHARACTER.X_POSITION+6,focus.y-5+dogY-c.y,105,76,0,0,Math.PI*2);ctx.stroke();}
        this.texture.refresh();
        const asset=c.asset, state=asset.states[c.animationState], clip=asset.animations[state.animation];
        const presentation=api.PetManifest.presentationFor(asset), root=asset.pawRoot;
        this.dog.setTexture(`${asset.assetId}-${state.animation}`,api.Character.frameAt(asset,c.animationState,c.animationTime));
        this.dog.setOrigin(root.x/asset.frameSize.w,root.y/asset.frameSize.h);
        this.dog.setDisplaySize(c.size*presentation.presentation.scale*scale,c.size*presentation.presentation.scale*scale);
        this.dog.setPosition(api.CONFIG.CHARACTER.X_POSITION*scale,(dogY+offsetY+presentation.presentation.baselineOffset*c.size/asset.frameSize.w)*scale);
        this.samples.push(performance.now()-before); if(this.samples.length>3600)this.samples.shift();
        this.layout={width,height,portrait,viewWidth,scale,offsetY,groundFraction};
    }
    memory() {
        let decoded=0;const sources=[];
        for(const asset of this.api.CHARACTER_ASSETS)for(const name of Object.keys(asset.animations)){
            const image=this.scene.textures.get(`${asset.assetId}-${name}`).getSourceImage();
            const bytes=image.width*image.height*4;decoded+=bytes;sources.push({key:`${asset.assetId}-${name}`,width:image.width,height:image.height,rgbaBytes:bytes});
        }
        return {characterRGBABytes:decoded,courseCanvasRGBABytes:this.texture.width*this.texture.height*4,sources,excludes:'GPU copies, backbuffer, browser compositor, internal Phaser textures'};
    }
}
