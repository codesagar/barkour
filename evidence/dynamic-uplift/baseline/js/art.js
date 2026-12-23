// Smooth, resolution-independent illustration shared by the game and destination postcards.
const Art = {
    // Material colours are shared with gameplay's small break/landing particles.
    material(type, track) {
        const id = typeof track === 'string' ? track : track?.id;
        if (['snowball', 'snowpile', 'snowbank', 'pine'].includes(type)) return '#DCEEF0';
        if (['crystal', 'phaseCrystal', 'basalt', 'emberstone'].includes(type)) return '#BC9BB7';
        if (['log', 'stump', 'spring', 'mushroom'].includes(type)) return '#B69470';
        if (type === 'cactus') return '#86A77D';
        if (type === 'tumbleweed') return '#C6A271';
        if (type === 'crab') return '#D49479';
        return { texas: '#D3A579', alpine: '#E4F0F1', coast: '#DCC79F', forest: '#A9B383', ember: '#A493A4' }[id] || '#BBA285';
    },
    ellipse(ctx, x, y, rx, ry, fill) {
        ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    },
    rounded(ctx, x, y, w, h, r, fill) {
        ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
    },
    grain(ctx, x, y, w, h, color, count = 24) {
        // Fixed brush marks: no random allocations, image decoding, or shimmer.
        ctx.fillStyle = color;
        for (let i = 0; i < count; i++) {
            const px = x + ((i * 47 + 11) % 101) / 101 * w;
            const py = y + ((i * 31 + 7) % 97) / 97 * h;
            ctx.beginPath(); ctx.ellipse(px, py, 1 + i % 3 * .7, .55, -.35, 0, Math.PI * 2); ctx.fill();
        }
    },
    star(ctx, x, y, size, fill) {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
            const angle = -Math.PI / 2 + i * Math.PI / 5;
            const radius = i % 2 ? size * 0.46 : size;
            const px = x + Math.cos(angle) * radius, py = y + Math.sin(angle) * radius;
            if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    },
    bone(ctx, x, y, size, color = '#FFF4C8') {
        ctx.save(); ctx.translate(x, y); ctx.rotate(-0.48);
        this.rounded(ctx, -size * 0.64, -size * 0.23, size * 1.28, size * 0.46, size * 0.2, color);
        for (const direction of [-1, 1]) for (const side of [-1, 1])
            this.ellipse(ctx, direction * size * 0.58, side * size * 0.22, size * 0.31, size * 0.31, color);
        ctx.restore();
    },
    souvenir(ctx, x, y, size = 28, track = 'texas', time = 0) {
        const id = typeof track === 'string' ? track : track.id;
        const tint = { texas: '#B86E42', alpine: '#568DA4', coast: '#378F8E', forest: '#658552', ember: '#977296' }[id] || '#B86E42';
        ctx.save(); ctx.translate(x, y);
        // A permanent scalloped seal and ribbon distinguish mastery from treats.
        ctx.fillStyle = '#F5D27A'; ctx.beginPath();
        for (let i = 0; i < 24; i++) {
            const a = i * Math.PI / 12, r = size * (i % 2 ? .93 : 1.08);
            if (!i) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
        this.ellipse(ctx, 0, 0, size * .81, size * .81, '#FFF6D8');
        this.ellipse(ctx, 0, 0, size * .68, size * .68, tint);
        if (id === 'texas') this.star(ctx, 0, 0, size * .5, '#FFF1C3');
        else if (id === 'alpine') {
            ctx.strokeStyle = '#F1FAF5'; ctx.lineWidth = 2.4;
            for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -size * .48); ctx.moveTo(0, -size * .26); ctx.lineTo(-size * .13, -size * .37); ctx.stroke(); }
        } else if (id === 'coast') {
            ctx.strokeStyle = '#FFF1C3'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, size * .37, Math.PI * .9, Math.PI * 2.4); ctx.stroke();
        } else if (id === 'forest') {
            this.ellipse(ctx, 0, 0, size * .24, size * .48, '#E8EFC0');
            ctx.strokeStyle = tint; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, size * .4); ctx.lineTo(0, -size * .3); ctx.stroke();
        } else this.star(ctx, 0, 0, size * .48, '#F4D8F0');
        ctx.strokeStyle = '#FFF7DC'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-2, -2, size * .91, Math.PI * 1.05, Math.PI * 1.64); ctx.stroke();
        ctx.restore();
    },
    launch(ctx, x, ground, width = 110, kind = 'spring', ready = true) {
        ctx.save(); ctx.translate(x, ground);
        if (kind === 'pipeline' || kind === 'photo') {
            // These surfaces apply an impulse, so they read as spring-loaded
            // launchers rather than painted inclines the dog never climbs.
            const pipe = kind === 'pipeline', deckY = ready ? -27 : -17;
            const accent = pipe ? '#B76543' : '#D39A36', dark = pipe ? '#6D4138' : '#6C5131';
            this.ellipse(ctx, 4, 5, width * .6, 8, '#263C3330');
            this.rounded(ctx,-width*.48,-8,width*.96,10,5,dark);
            ctx.strokeStyle=ready?'#EAC17A':'#987C56';ctx.lineWidth=5;ctx.lineCap='round';
            for(const offset of [-width*.28,0,width*.28]){
                ctx.beginPath();ctx.moveTo(offset-11,-9);ctx.lineTo(offset-4,deckY+11);ctx.lineTo(offset+4,-9);ctx.lineTo(offset+11,deckY+11);ctx.stroke();
            }
            const deck=ctx.createLinearGradient(0,deckY,0,deckY+18);deck.addColorStop(0,pipe?'#E6A36D':'#F0C45D');deck.addColorStop(1,accent);
            this.rounded(ctx,-width/2,deckY,width,18,9,deck);
            ctx.strokeStyle='#FFF1C8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-width*.36,deckY+5);ctx.lineTo(width*.36,deckY+5);ctx.stroke();
            ctx.fillStyle='#FFF6D9';ctx.font='800 12px system-ui';ctx.textAlign='center';ctx.fillText(pipe?'PIPE SPRING':'PHOTO SPRING',0,deckY+15);
            ctx.strokeStyle='#FFF1C8';ctx.lineWidth=3.5;
            for(const offset of [-width*.25,0,width*.25]){ctx.beginPath();ctx.moveTo(offset-7,deckY-7);ctx.lineTo(offset,deckY-14);ctx.lineTo(offset+7,deckY-7);ctx.stroke();}
            if(!ready){ctx.strokeStyle='#F7D78B';ctx.lineWidth=3;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*width*.54,-19);ctx.lineTo(side*width*.66,-31);ctx.stroke();}}
            ctx.restore(); return;
        }
        this.ellipse(ctx, 4, 3, width * .55, 5, '#263C3320');
        const snow = kind === 'snowbank' || kind === 'snow';
        this.rounded(ctx, -width / 2, -13, width, 15, 7, snow ? '#BEDAE0' : '#658469');
        this.rounded(ctx, -width / 2 + 3, -17, width - 6, 9, 5, snow ? '#F5FCF9' : '#B4CEA0');
        ctx.strokeStyle = ready ? (snow ? '#3F8296' : '#385B45') : '#8A9D93'; ctx.lineWidth = 3.5;
        for (const offset of [-width * .25, 0, width * .25]) {
            ctx.beginPath(); ctx.moveTo(offset - 7, -23); ctx.lineTo(offset, -30); ctx.lineTo(offset + 7, -23); ctx.stroke();
        }
        ctx.restore();
    },
    platform(ctx, start, end, top, style = 'pipeline', segmentIndex = 0) {
        if (end <= start) return;
        ctx.save();
        const width = end - start, center = (start + end) / 2;
        this.ellipse(ctx, center + 8, 606, Math.max(50,width * .42), 10, '#2B352F22');
        ctx.strokeStyle='#624B42';ctx.lineWidth=9;ctx.globalAlpha=.62;
        for(const x of [start+width*.22,start+width*.78]){ctx.beginPath();ctx.moveTo(x,top+34);ctx.lineTo(x+(segmentIndex?20:-20),590);ctx.stroke();}
        ctx.globalAlpha=1;
        const body=ctx.createLinearGradient(0,top,0,top+48);body.addColorStop(0,'#E29A67');body.addColorStop(.46,'#A85D45');body.addColorStop(1,'#6F443E');
        this.rounded(ctx,start,top,width,44,20,body);
        ctx.fillStyle='#F6C48B';ctx.fillRect(start+18,top+6,Math.max(0,width-36),6);
        ctx.strokeStyle='#6A4139';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(start+20,top+39);ctx.lineTo(end-20,top+39);ctx.stroke();
        for(const x of [start+26,end-26]){this.ellipse(ctx,x,top+22,19,21,'#71463D');this.ellipse(ctx,x-4,top+17,10,11,'#C77A54');}
        if(segmentIndex===0){ctx.fillStyle='#FFF1C9';ctx.font='800 14px system-ui';ctx.textAlign='left';ctx.fillText('RUN →',start+34,top+33);
            ctx.textAlign='right';ctx.fillText('LEAP ↑',end-28,top-14);}
        else {ctx.fillStyle='#FFF1C9';ctx.font='800 14px system-ui';ctx.textAlign='right';ctx.fillText('LAND!',end-34,top+33);}
        ctx.restore();
    },
    finishGate(ctx, x, ground = 600, accent = '#BD633F', options = {}) {
        ctx.save();
        const bannerTop=ground-414,bannerHeight=82,tapeY=ground-116,poleX=154;
        this.ellipse(ctx,x+5,ground+5,205,10,'#263C3328');
        // A checked stripe grounds the finish plane even when the runner is airborne.
        for(let column=-5;column<6;column++)for(let row=0;row<2;row++){
            ctx.fillStyle=(column+row)%2?'#FFF4D3':'#355A4D';ctx.fillRect(x+column*18,ground-13+row*7,18,7);
        }
        for(const side of [-1,1]){
            this.rounded(ctx,x+side*poleX-7,bannerTop+30,14,ground-bannerTop-30,7,'#F8EDD0');
            this.ellipse(ctx,x+side*poleX,bannerTop+24,12,12,'#E8C47A');
            for(let row=0;row<4;row++){
                ctx.fillStyle=row%2?'#355A4D':accent;ctx.fillRect(x+side*poleX-7,ground-92+row*19,14,19);
            }
        }
        const banner=ctx.createLinearGradient(x-142,bannerTop,x+142,bannerTop+bannerHeight);banner.addColorStop(0,accent);banner.addColorStop(1,'#D99B5C');
        this.rounded(ctx,x-144,bannerTop,288,bannerHeight,13,banner);
        ctx.strokeStyle='#FFF0C7';ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x-137,bannerTop+7,274,bannerHeight-14,9);ctx.stroke();
        ctx.fillStyle='#FFF4D3';ctx.font='800 13px system-ui';ctx.textAlign='center';ctx.fillText('FINISH LINE',x,bannerTop+25);
        ctx.font='800 31px system-ui';ctx.fillText('GOOD DOG!',x,bannerTop+61);
        // Break-through tape sits in the action plane and is painted before the
        // dog, so the captured runner always remains the hero.
        ctx.strokeStyle='#FFF4D3';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(x-poleX+8,tapeY);ctx.quadraticCurveTo(x,tapeY+14,x+poleX-8,tapeY);ctx.stroke();
        ctx.strokeStyle=accent;ctx.lineWidth=2;ctx.setLineDash([12,11]);ctx.beginPath();ctx.moveTo(x-poleX+9,tapeY);ctx.quadraticCurveTo(x,tapeY+14,x+poleX-9,tapeY);ctx.stroke();ctx.setLineDash([]);
        ctx.fillStyle='#6B4A34';ctx.font='800 11px system-ui';
        for(const offset of [-82,0,82])ctx.fillText('FINISH',x+offset,tapeY+5);
        // Small checked flags make the structure unmistakably a race finish.
        for(const side of [-1,1]){
            const flagX=x+side*(poleX+2),flagY=bannerTop+30,dir=side;
            ctx.fillStyle='#FFF4D3';ctx.fillRect(flagX,flagY,dir*66,42);
            for(let row=0;row<3;row++)for(let column=0;column<4;column++)if((row+column)%2===0){ctx.fillStyle='#355A4D';ctx.fillRect(flagX+dir*column*16,flagY+row*14,dir*16,14);}
        }
        if(options.celebrate){
            const colors=['#F4C966','#7BA58D',accent,'#FFF0C7'];
            for(let i=0;i<18;i++){
                const side=i%2?-1:1,px=x+side*(188+(i*29)%126),py=bannerTop+38+(i*47)%214;
                ctx.save();ctx.translate(px,py);ctx.rotate((i%5-2)*.28);ctx.fillStyle=colors[i%colors.length];ctx.fillRect(-5,-2,10,5);ctx.restore();
            }
        }
        ctx.restore();
    },
    phaseCue(ctx, x, ground, width, height, active, warning = false) {
        ctx.save();
        ctx.strokeStyle = active ? '#F6CC87' : warning ? '#F9E3B7' : '#A7D8C8';
        ctx.lineWidth = active ? 3 : 2;
        if (!active) ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.roundRect(x - width * .63, ground - height - 9, width * 1.26, height + 12, 9); ctx.stroke();
        ctx.setLineDash([]);
        // State is encoded in both geometry and colour; no flashing is needed.
        if (active || warning) {
            this.rounded(ctx, x - 2, ground - height - 26, 4, 10, 2, ctx.strokeStyle);
            this.ellipse(ctx, x, ground - height - 12, 2, 2, ctx.strokeStyle);
        } else {
            ctx.beginPath(); ctx.moveTo(x - 6, ground - height - 19); ctx.lineTo(x - 1, ground - height - 14); ctx.lineTo(x + 8, ground - height - 24); ctx.stroke();
        }
        ctx.restore();
    },
    power(ctx, type, x, y, size, time = 0) {
        const color = CONFIG.POWERS[type].color;
        ctx.save(); ctx.translate(x, y);
        const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, size * 1.65);
        glow.addColorStop(0, color + '88'); glow.addColorStop(1, color + '00');
        this.ellipse(ctx, 0, 0, size * 1.65, size * 1.65, glow);
        this.ellipse(ctx, 0, 0, size, size, '#FFF9EA');
        ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, size + 4, time, time + Math.PI * 1.5); ctx.stroke();
        if (type === 'star') this.star(ctx, 0, 0, size * 0.72, '#DEA139');
        if (type === 'shield') {
            ctx.fillStyle = '#4CAEC4'; ctx.beginPath(); ctx.moveTo(-size * .52, -size * .5); ctx.lineTo(0, -size * .68);
            ctx.lineTo(size * .52, -size * .5); ctx.quadraticCurveTo(size * .65, size * .32, 0, size * .68);
            ctx.quadraticCurveTo(-size * .65, size * .32, -size * .52, -size * .5); ctx.fill();
            ctx.strokeStyle = '#E6FCF9'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-size * .25, 0); ctx.lineTo(-size * .05, size * .22); ctx.lineTo(size * .3, -size * .25); ctx.stroke();
        }
        if (type === 'magnet') {
            ctx.strokeStyle = '#B46BBE'; ctx.lineWidth = size * .34; ctx.lineCap = 'round'; ctx.beginPath();
            ctx.moveTo(-size * .4, -size * .4); ctx.lineTo(-size * .4, size * .08); ctx.arc(0, size * .08, size * .4, Math.PI, 0, true); ctx.lineTo(size * .4, -size * .4); ctx.stroke();
        }
        ctx.restore();
    },
    texasLandmark(ctx, style, x, ground = 600) {
        ctx.save();
        if (style === 'bridge') {
            // Distant rails frame the leap but never resemble a traversable deck.
            ctx.strokeStyle='#8B5945';ctx.lineWidth=5;ctx.globalAlpha=.72;
            ctx.beginPath();ctx.moveTo(x-220,ground-155);ctx.lineTo(x+220,ground-155);ctx.stroke();
            for(const post of [-180,-90,0,90,180]) { ctx.beginPath();ctx.moveTo(x+post,ground-155);ctx.lineTo(x+post,ground-66);ctx.stroke(); }
        } else if (style === 'arch') {
            ctx.strokeStyle='#E8B34E';ctx.lineWidth=12;ctx.globalAlpha=.88;
            ctx.beginPath();ctx.arc(x,ground-18,112,Math.PI,0);ctx.stroke();
            ctx.lineWidth=5;ctx.strokeStyle='#FFF0B4';ctx.beginPath();ctx.arc(x,ground-18,104,Math.PI,0);ctx.stroke();
        } else if (style === 'big-sky') {
            ctx.strokeStyle='#F5D895';ctx.lineWidth=3;ctx.globalAlpha=.7;
            for(const offset of [-90,0,90]) { ctx.beginPath();ctx.moveTo(x+offset-22,ground-205);ctx.lineTo(x+offset+22,ground-205);ctx.stroke(); }
        } else if (style === 'stampede') {
            ctx.strokeStyle='#C98552';ctx.lineWidth=3;ctx.globalAlpha=.5;
            for(const offset of [-95,-45,10,65,120]) { ctx.beginPath();ctx.moveTo(x+offset,ground-35);ctx.lineTo(x+offset-24,ground-9);ctx.stroke(); }
        } else if (style === 'alpine-descent' || style === 'avalanche' || style === 'summit') {
            ctx.globalAlpha=.66; ctx.strokeStyle = style === 'avalanche' ? '#F8FCFF' : '#8FB8CC'; ctx.lineWidth=5;
            ctx.beginPath();ctx.moveTo(x-175,ground-145);ctx.lineTo(x-55,ground-210);ctx.lineTo(x+55,ground-148);ctx.lineTo(x+180,ground-224);ctx.stroke();
            if (style === 'summit') { ctx.strokeStyle='#E9C75F'; for (const offset of [-42,0,42]) { ctx.beginPath();ctx.moveTo(x+offset,ground-15);ctx.lineTo(x+offset,ground-110);ctx.stroke(); } }
        } else if (style === 'shore' || style === 'pier' || style === 'sunset-pier') {
            ctx.globalAlpha=.62; ctx.strokeStyle=style === 'pier' ? '#9A7048' : '#EAD59A'; ctx.lineWidth=5;
            ctx.beginPath();ctx.moveTo(x-190,ground-98);ctx.quadraticCurveTo(x-80,ground-145,x+10,ground-94);ctx.quadraticCurveTo(x+110,ground-43,x+205,ground-103);ctx.stroke();
            if (style !== 'shore') for (const offset of [-120,-35,50,135]) { ctx.beginPath();ctx.moveTo(x+offset,ground-18);ctx.lineTo(x+offset,ground-110);ctx.stroke(); }
        } else if (style === 'mossy-floor' || style === 'canopy-bound' || style === 'forest-opening') {
            ctx.globalAlpha=.58;ctx.strokeStyle='#466D4E';ctx.lineWidth=8;
            for (const offset of [-155,-70,30,125]) { ctx.beginPath();ctx.moveTo(x+offset,ground-12);ctx.lineTo(x+offset+18,ground-178);ctx.stroke(); }
            ctx.strokeStyle='#A7C66A';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-205,ground-174);ctx.quadraticCurveTo(x,ground-255,x+205,ground-160);ctx.stroke();
        } else if (style === 'ember-rest' || style === 'prism-break' || style === 'prism-resolve') {
            ctx.globalAlpha=.66;ctx.strokeStyle=style === 'prism-break' ? '#F0A26A' : '#B89BE2';ctx.lineWidth=5;
            for (const offset of [-92,0,92]) { ctx.beginPath();ctx.moveTo(x+offset,ground-12);ctx.lineTo(x+offset+28,ground-125);ctx.lineTo(x+offset+58,ground-12);ctx.stroke(); }
        }
        ctx.restore();
    },
    stampedeSign(ctx, x, ground = 600, label = 'SUPER PAWS') {
        // A painted roadside cue names the temporary rule before the power is reachable.
        ctx.save();
        this.rounded(ctx, x - 72, ground - 170, 144, 48, 8, '#F8EBC4');
        ctx.strokeStyle = '#9A633F'; ctx.lineWidth = 3; ctx.strokeRect(x - 72, ground - 170, 144, 48);
        this.rounded(ctx, x - 4, ground - 122, 8, 122, 3, '#8B5945');
        ctx.fillStyle = '#7A4935'; ctx.font = '700 14px system-ui'; ctx.textAlign = 'center';
        ctx.fillText(label, x, ground - 150);
        this.star(ctx, x + 52, ground - 149, 8, '#D89B36');
        ctx.restore();
    },
    stampedeFenceCue(ctx, x, ground, width, height, powered) {
        ctx.save();
        // The gold mark says "breakable while powered"; it does not change the fence bounds.
        ctx.strokeStyle = powered ? '#FFF2A8' : '#E6B350'; ctx.lineWidth = powered ? 4 : 3;
        ctx.globalAlpha = powered ? .95 : .78;
        ctx.beginPath(); ctx.arc(x, ground - height - 24, 13, 0, Math.PI * 2); ctx.stroke();
        this.star(ctx, x, ground - height - 24, 8, powered ? '#FFE694' : '#C98552');
        ctx.restore();
    },
    obstacle(ctx, type, center, ground, width, height, time = 0) {
        if (type === 'phaseCrystal') type = 'crystal';
        ctx.save();
        this.ellipse(ctx, center + width * .14, ground + 4, width * .64, 7, 'rgba(35,31,34,0.10)');
        this.ellipse(ctx, center + 2, ground + 1, width * .40, 3, 'rgba(35,31,34,0.20)');
        ctx.translate(center - width / 2, ground - height); ctx.scale(width / 100, height / 100);
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        if (type === 'fence') {
            ctx.fillStyle='#9A6341';ctx.fillRect(12,17,13,83);ctx.fillRect(75,17,13,83);
            ctx.fillStyle='#D9A66E';ctx.fillRect(8,36,84,10);ctx.fillRect(8,68,84,10);
            ctx.strokeStyle='#6F4935';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(18,18);ctx.lineTo(18,98);ctx.moveTo(82,18);ctx.lineTo(82,98);ctx.stroke();
        } else if (type === 'cactus') {
            const gradient = ctx.createLinearGradient(15, 0, 82, 0); gradient.addColorStop(0, '#75956C'); gradient.addColorStop(.5, '#507B58'); gradient.addColorStop(1, '#315944');
            ctx.fillStyle = gradient; ctx.beginPath(); ctx.moveTo(37, 100); ctx.lineTo(37, 61); ctx.lineTo(21, 61);
            ctx.quadraticCurveTo(8, 61, 8, 46); ctx.lineTo(8, 28); ctx.quadraticCurveTo(18, 18, 27, 28);
            ctx.lineTo(27, 43); ctx.lineTo(37, 43); ctx.lineTo(37, 12); ctx.bezierCurveTo(37, -5, 66, -5, 66, 12);
            ctx.lineTo(66, 57); ctx.lineTo(77, 57); ctx.lineTo(77, 38); ctx.quadraticCurveTo(87, 28, 95, 38);
            ctx.lineTo(95, 62); ctx.quadraticCurveTo(95, 77, 66, 76); ctx.lineTo(66, 100); ctx.closePath(); ctx.fill();
            ctx.save(); ctx.clip(); this.grain(ctx, 8, 5, 88, 90, '#DFE3B32C', 35); ctx.restore();
            ctx.strokeStyle = '#A5BE86'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(47, 10); ctx.lineTo(47, 94); ctx.moveTo(17, 30); ctx.lineTo(17, 49); ctx.moveTo(85, 43); ctx.lineTo(85, 65); ctx.stroke();
            ctx.strokeStyle = '#DBD5A4'; ctx.lineWidth = 1;
            for (let y = 19; y < 95; y += 15) { ctx.beginPath(); ctx.moveTo(39, y); ctx.lineTo(34, y - 3); ctx.moveTo(64, y + 4); ctx.lineTo(69, y); ctx.stroke(); }
            this.ellipse(ctx, 53, 5, 9, 4, '#D99590');
        } else if (type === 'snowball') {
            const frost = ctx.createRadialGradient(31, 26, 3, 56, 52, 53);
            frost.addColorStop(0, '#FFFFFF'); frost.addColorStop(.58, '#E5F1F1'); frost.addColorStop(1, '#9FBFCD');
            this.ellipse(ctx, 50, 51, 47, 47, frost);
            ctx.save(); ctx.translate(50, 51); ctx.rotate(time * .65);
            ctx.strokeStyle = '#AFCBD555'; ctx.lineWidth = 2;
            for (let i = 0; i < 4; i++) { ctx.rotate(1.5); ctx.beginPath(); ctx.arc(6, 6, 22 + i * 5, -.6, 1.6); ctx.stroke(); }
            ctx.restore();
            for (let i = 0; i < 13; i++) {
                const a = i * 2.4, r = 9 + i % 4 * 9;
                this.ellipse(ctx, 50 + Math.cos(a) * r, 51 + Math.sin(a) * r, 1.6, 1, '#FFFFFFAA');
            }
        } else if (type === 'tumbleweed') {
            ctx.translate(50, 52); ctx.rotate(time * .5);
            const straw = ctx.createRadialGradient(-12, -16, 3, 0, 0, 44);
            straw.addColorStop(0, '#DFBF83AA'); straw.addColorStop(.7, '#B78956AA'); straw.addColorStop(1, '#8C694255');
            this.ellipse(ctx, 0, 0, 43, 43, straw);
            ctx.lineWidth = 2.3;
            for (let i = 0; i < 13; i++) {
                ctx.rotate(Math.PI / 5); ctx.strokeStyle = i % 3 ? '#98703F' : '#E5C68E';
                ctx.beginPath(); ctx.ellipse(0, 0, 43, 17 + i % 3 * 6, .3, 0, Math.PI * 2); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(-35, -25); ctx.lineTo(-8, 12); ctx.lineTo(35, 28); ctx.stroke();
            }
        } else if (type === 'pine') {
            this.rounded(ctx, 44, 73, 13, 27, 4, '#7C766D');
            for (let i = 0; i < 3; i++) {
                const y = 3 + i * 23, inset = 27 - i * 10;
                ctx.fillStyle = ['#668F8F', '#50797C', '#41666A'][i]; ctx.beginPath(); ctx.moveTo(50, y); ctx.lineTo(100 - inset, y + 40); ctx.quadraticCurveTo(50, y + 49, inset, y + 40); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#EDF7F3'; ctx.beginPath(); ctx.moveTo(50, y - 2); ctx.lineTo(82 - inset / 2, y + 27); ctx.quadraticCurveTo(60, y + 33, 51, y + 26); ctx.quadraticCurveTo(37, y + 36, 20 + inset / 2, y + 28); ctx.closePath(); ctx.fill();
            }
        } else if (type === 'snowpile') {
            ctx.fillStyle = '#BFDAE3'; ctx.beginPath(); ctx.moveTo(0, 96); ctx.bezierCurveTo(4, 66, 22, 66, 23, 43); ctx.bezierCurveTo(29, -4, 67, -5, 77, 45); ctx.bezierCurveTo(89, 46, 102, 75, 100, 96); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#F9FCF8'; ctx.beginPath(); ctx.moveTo(4, 82); ctx.bezierCurveTo(16, 70, 21, 24, 41, 17); ctx.bezierCurveTo(68, -6, 72, 39, 83, 56); ctx.quadraticCurveTo(59, 51, 49, 67); ctx.quadraticCurveTo(27, 86, 4, 82); ctx.fill();
            this.ellipse(ctx, 63, 85, 19, 5, '#D5E9ED');
        } else if (type === 'log' || type === 'driftwood') {
            const pale = type === 'driftwood';
            ctx.save(); ctx.translate(50, 56); ctx.rotate(-.1);
            this.rounded(ctx, -49, -31, 97, 70, 19, pale ? '#AA9575' : '#755546');
            ctx.save(); ctx.clip();
            const bark = ctx.createLinearGradient(0, -31, 0, 39); bark.addColorStop(0, '#F1DAB12C'); bark.addColorStop(1, '#251C242E');
            ctx.fillStyle = bark; ctx.fillRect(-49, -31, 97, 70); this.grain(ctx, -46, -29, 92, 64, '#E4C29640', 27); ctx.restore();
            this.ellipse(ctx, 36, 4, 14, 33, pale ? '#DBCAA7' : '#BF9568');
            ctx.strokeStyle = pale ? '#B5A07E' : '#916947'; ctx.lineWidth = 2;
            for (const scale of [.35, .7]) { ctx.beginPath(); ctx.ellipse(36, 4, 12 * scale, 30 * scale, 0, 0, Math.PI * 2); ctx.stroke(); }
            ctx.strokeStyle = pale ? '#D1BFA1' : '#9B7660'; ctx.lineWidth = 3;
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-40, -17 + i * 19); ctx.quadraticCurveTo(-8, -23 + i * 19, 19, -12 + i * 19); ctx.stroke(); }
            ctx.restore();
            ctx.strokeStyle = pale ? '#AE9778' : '#755546'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(35, 44); ctx.lineTo(20, 13); ctx.lineTo(10, 9); ctx.moveTo(58, 36); ctx.lineTo(68, 15); ctx.stroke();
            if (!pale) { this.ellipse(ctx, 35, 39, 24, 7, '#82966A'); this.ellipse(ctx, 16, 45, 12, 7, '#9CA97B'); }
        } else if (type === 'mushroom') {
            ctx.fillStyle = '#D8CBB0'; ctx.beginPath(); ctx.moveTo(39, 43); ctx.lineTo(60, 43); ctx.lineTo(66, 97); ctx.quadraticCurveTo(51, 105, 34, 97); ctx.closePath(); ctx.fill();
            const gradient = ctx.createLinearGradient(0, 0, 0, 61); gradient.addColorStop(0, '#D29678'); gradient.addColorStop(1, '#A5574F');
            ctx.fillStyle = gradient; ctx.beginPath(); ctx.moveTo(2, 53); ctx.bezierCurveTo(10, -16, 87, -15, 99, 52); ctx.quadraticCurveTo(51, 69, 2, 53); ctx.fill();
            this.ellipse(ctx, 50, 55, 45, 7, '#C7AF98');
            [[27, 31, 7], [55, 16, 6], [76, 39, 9]].forEach(([x, y, r]) => this.ellipse(ctx, x, y, r, r * .6, '#F0DBC0'));
        } else if (type === 'stump') {
            ctx.fillStyle = '#886952'; ctx.beginPath(); ctx.moveTo(23, 10); ctx.lineTo(79, 10); ctx.lineTo(83, 76); ctx.lineTo(98, 99); ctx.lineTo(3, 99); ctx.lineTo(18, 76); ctx.closePath(); ctx.fill();
            this.ellipse(ctx, 51, 13, 29, 13, '#C2A177');
            ctx.strokeStyle = '#956F4F'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(51, 13, 19, 8, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = '#B18B65'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(31, 33); ctx.lineTo(29, 81); ctx.moveTo(65, 31); ctx.lineTo(69, 89); ctx.stroke();
            this.ellipse(ctx, 24, 89, 17, 7, '#819567');
        } else if (type === 'crab') {
            ctx.strokeStyle = '#AD6356'; ctx.lineWidth = 6;
            for (let i = 0; i < 3; i++) for (const side of [-1, 1]) {
                ctx.beginPath(); ctx.moveTo(50 + side * 21, 54 + i * 7); ctx.lineTo(50 + side * 43, 66 + i * 8 + Math.sin(time * 6 + i) * 3); ctx.lineTo(50 + side * 48, 89 + i * 3); ctx.stroke();
            }
            const shell = ctx.createRadialGradient(38,42,3,54,62,37); shell.addColorStop(0,'#F0C1A2'); shell.addColorStop(.55,'#C9876F'); shell.addColorStop(1,'#905647');
            this.ellipse(ctx, 50, 60, 32, 27, shell); this.ellipse(ctx, 50, 52, 25, 17, '#E0A389');
            this.ellipse(ctx, 43, 45, 15, 6, '#F0BCA044');
            for (const side of [-1, 1]) {
                ctx.strokeStyle = '#A86858'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(50 + side * 15, 42); ctx.lineTo(50 + side * 18, 19); ctx.stroke();
                this.ellipse(ctx, 50 + side * 18, 18, 6, 7, '#384944'); this.ellipse(ctx, 50 + side * 41, 39, 10, 13, '#D5947B');
            }
        } else if (type === 'crystal') {
            [[7, 42, 30, '#A9A7CC'], [33, 0, 41, '#CDC2E0'], [70, 36, 27, '#BD9CC4']].forEach(([x, y, w, color]) => {
                ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y + 23); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w, y + 23); ctx.lineTo(x + w - 3, 98); ctx.lineTo(x + 3, 98); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#6C658A'; ctx.beginPath(); ctx.moveTo(x + w / 2, y + 26); ctx.lineTo(x + w, y + 23); ctx.lineTo(x + w - 3, 98); ctx.lineTo(x + w / 2, 98); ctx.fill();
                ctx.strokeStyle = '#EEE4F0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w / 2, y + 5); ctx.lineTo(x + 5, y + 24); ctx.lineTo(x + 7, 84); ctx.stroke();
            });
        } else {
            const dark = type === 'basalt' || type === 'emberstone';
            const gradient = ctx.createLinearGradient(0, 0, 80, 90); gradient.addColorStop(0, dark ? '#918398' : '#BFAC92'); gradient.addColorStop(1, dark ? '#514C64' : '#8E806E');
            ctx.fillStyle = gradient; ctx.beginPath(); ctx.moveTo(3, 90); ctx.quadraticCurveTo(0, 75, 14, 46); ctx.lineTo(32, 13); ctx.quadraticCurveTo(50, -1, 67, 12); ctx.lineTo(90, 48); ctx.quadraticCurveTo(102, 65, 96, 95); ctx.quadraticCurveTo(47, 105, 3, 90); ctx.fill();
            ctx.save(); ctx.clip(); this.grain(ctx, 3, 8, 94, 90, dark ? '#D8B8CE32' : '#F7DFB53B', 40); ctx.restore();
            const face=ctx.createLinearGradient(22,12,65,67);face.addColorStop(0,dark?'#B8A8BB':'#E4D4B9');face.addColorStop(1,dark?'#ADA0AF44':'#D8CBB344');ctx.fillStyle=face; ctx.beginPath(); ctx.moveTo(14, 45); ctx.lineTo(33, 16); ctx.lineTo(63, 13); ctx.lineTo(48, 43); ctx.lineTo(20, 64); ctx.fill();
            ctx.strokeStyle = type === 'emberstone' ? '#EAA277' : dark ? '#444558' : '#9D8F7B'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(62, 32); ctx.lineTo(52, 54); ctx.lineTo(64, 67); ctx.lineTo(51, 87); ctx.stroke();
        }
        ctx.restore();
    }
};
