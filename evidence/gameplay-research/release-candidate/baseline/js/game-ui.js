class GameUI {
    constructor(game) {
        this.game = game;
        this.elements = {};
        for (const id of ['stage','adventureMenu','loadingScreen','gameHUD','powerHUD','courseToast','countdown','runHint',
            'hazardCue','resultPanel','pausePanel','recordsPanel','playButton','pauseButton','soundButton','hudTrack','hudHearts','hudSection',
            'hudPercent','progressFill','progressBar','hudTreats','hudScore','flowCue','passportCount','destinationRegion','destinationName','destinationTag'])
            this.elements[id] = document.getElementById(id);
        this.buildChoices();
        const on = (id, callback) => document.getElementById(id).addEventListener('click', () => callback());
        on('playButton', () => game.startGame());
        on('pauseButton', () => game.pause());
        on('resumeButton', () => game.resume());
        on('soundButton', () => { game.audio.toggle(); this.updateSound(); });
        on('retryButton', () => game.startGame(game.runContext?.kind === 'practice' ? {retry:true,practiceId:game.runContext.practiceId} : {retry:true}));
        on('practiceButton', () => { if (game.lastFailure?.practiceId) game.startGame({practiceId:game.lastFailure.practiceId}); });
        on('fullTrailButton', () => game.startGame());
        on('menuButton', () => game.returnToMenu());
        on('pauseMenuButton', () => game.returnToMenu());
        on('nextButton', () => { if (game.selectedTrackIndex === TRACKS.length - 1) game.returnToMenu(); else { game.selectTrack(game.selectedTrackIndex + 1); game.startGame(); } });
        on('recordsButton', () => this.showRecords());
        on('closeRecordsButton', () => this.closeRecords());
        on('downloadFinishPhoto', () => { if(game.finishPhoto) this.downloadHomecomingPhoto(game.finishPhoto); });
        document.getElementById('finishAlbum').addEventListener('toggle', () => { if(document.getElementById('finishAlbum').open) this.drawFinishAlbum(); });
        const quality = document.getElementById('qualityToggle'); quality.checked = game.lowQuality;
        quality.addEventListener('change', () => { game.lowQuality = quality.checked; Storage.write('barkour_low_quality',game.lowQuality); });
        on('fullscreenButton', async () => {
            try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.querySelector('.app-shell').requestFullscreen(); }
            catch (_) { game.notify('Full screen is unavailable here. Landscape also gives more room.'); }
        });
        document.addEventListener('keydown', event => {
            const modal = document.querySelector('.panel-overlay:not(.hidden)');
            if (!modal || event.key !== 'Tab') return;
            const buttons = [...modal.querySelectorAll('button, summary, a[href], input, select, [tabindex="0"]')].filter(b => b.getClientRects().length && !b.disabled);
            if (!buttons.length) return;
            const first = buttons[0], last = buttons.at(-1);
            if (event.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
        });
        this.updateSound();
    }
    show(id, visible) { this.elements[id].classList.toggle('hidden', !visible); }
    focus(id) { document.getElementById(id)?.focus({preventScroll:true}); }
    closeRecords() {
        this.show('recordsPanel', false); this.elements.adventureMenu.inert = false; this.syncState();
        if (this.game.state === 'START') this.focus('recordsButton');
    }
    text(id, value) { if (this.elements[id].textContent !== String(value)) this.elements[id].textContent = value; }
    buildChoices() {
        const game = this.game;
        game.dogSprites.forEach((pack, index) => {
            const button = document.createElement('button'); button.className = 'dog-choice';
            const label = pack.displayName || pack.assetId;
            button.innerHTML = `<canvas width="128" height="112" aria-hidden="true"></canvas><span>${label}</span><span class="choice-check">✓</span>`;
            button.setAttribute('aria-label', `Run with ${label}`);
            button.addEventListener('click', () => game.selectCharacter(index));
            document.getElementById('dogChoices').appendChild(button);
        });
        game.speedOptions.forEach((key, index) => {
            const button = document.createElement('button'); button.className = 'difficulty-choice';
            button.textContent = CONFIG.DIFFICULTY[key].LABEL; button.setAttribute('aria-label', `${key.toLowerCase()}: ${button.textContent}`);
            button.addEventListener('click', () => { game.selectedSpeedIndex = index; this.updateSelection(); });
            document.getElementById('difficultyChoices').appendChild(button);
        });
        TRACKS.forEach((track, index) => {
            const button = document.createElement('button'); button.className = 'track-choice';
            button.innerHTML = `<canvas width="400" height="140" aria-hidden="true"></canvas><span class="track-number">${track.icon}</span><span class="track-label">${track.name}</span><span class="track-meta"><span>~50–55 seconds</span><span class="track-stars">☆☆☆</span></span>`;
            button.setAttribute('aria-label', `${track.name}: ${track.tag}`);
            button.addEventListener('click', () => game.selectTrack(index));
            document.getElementById('trackChoices').appendChild(button);
            const ctx = button.querySelector('canvas').getContext('2d'); ctx.scale(.25, .25); ctx.translate(0, -155);
            game.background.draw(ctx, track, 0, 0);
            Art.obstacle(ctx, track.types[0], 1240, 600, 160, 220);
        });
    }
    updateSelection() {
        const game = this.game, track = TRACKS[game.selectedTrackIndex];
        document.querySelectorAll('.dog-choice').forEach((button, i) => button.setAttribute('aria-pressed', i === game.selectedCharacterIndex));
        document.querySelectorAll('.difficulty-choice').forEach((button, i) => button.setAttribute('aria-pressed', i === game.selectedSpeedIndex));
        document.querySelectorAll('.track-choice').forEach((button, i) => {
            button.setAttribute('aria-pressed', i === game.selectedTrackIndex);
            button.querySelector('.track-stars').textContent = this.stars(Storage.bestStars(TRACKS[i].id, courseVersionForTrack(TRACKS[i])));
        });
        this.text('destinationRegion', track.region); this.text('destinationName', track.name); this.text('destinationTag', track.tag);
        this.text('passportCount', `☆ ${TRACKS.reduce((sum, item) => sum + Storage.bestStars(item.id, courseVersionForTrack(item)), 0)} / 15`);
        const key = Storage.recordKey(track.id,game.speedOptions[game.selectedSpeedIndex],'fixed');
        const record = Storage.getRecords(courseVersionForTrack(track))[key];
        document.getElementById('preRunGoal').textContent = record?.stars === 3
            ? `Three stars earned! Next: ${record.souvenirs || 0}/3 rosettes · ${JOURNEYS[track.id].souvenir}`
            : 'Finish · Find 60% of treats · Lose no hearts. Bonus: bring home 3 rosettes.';
        document.getElementById('controlHint').textContent = 'Press once for a full leap · no holding';
        this.elements.stage.style.setProperty('--accent', track.accent);
        this.elements.stage.classList.toggle('night-theme', track.id === 'ember');
        document.querySelector('.destination-caption').style.color = track.id === 'ember' ? '#FFF0D5' : '#405B4C';
    }
    updateSound() {
        this.text('soundButton', this.game.audio.enabled ? 'Sound on' : 'Sound off');
        this.elements.soundButton.setAttribute('aria-pressed', this.game.audio.enabled);
    }
    syncState() {
        const state = this.game.state;
        this.show('adventureMenu', state === 'START');
        this.elements.stage.classList.toggle('menu-open', state === 'START');
        this.show('gameHUD', ['PLAYING','COUNTDOWN','PAUSED'].includes(state));
        this.show('powerHUD', state === 'PLAYING');
        this.show('pauseButton', ['PLAYING','COUNTDOWN'].includes(state));
        this.show('pausePanel', state === 'PAUSED');
        this.show('resultPanel', ['COMPLETE','GAME_OVER','PRACTICE_COMPLETE','PRACTICE_GAME_OVER'].includes(state));
        this.show('countdown', state === 'COUNTDOWN');
        this.show('courseToast', false); this.show('runHint', false); this.show('hazardCue',false);
        if (state === 'START') { this.show('recordsPanel', false); this.updateSelection(); }
        if (['COMPLETE','GAME_OVER','PRACTICE_COMPLETE','PRACTICE_GAME_OVER'].includes(state)) this.showResult();
        this.updateHUD();
        document.querySelector('.header-actions').inert = ['PAUSED','COMPLETE','GAME_OVER','PRACTICE_COMPLETE','PRACTICE_GAME_OVER'].includes(state);
        if (state === 'PAUSED') this.focus('resumeButton');
        else if (['COMPLETE','GAME_OVER','PRACTICE_COMPLETE','PRACTICE_GAME_OVER'].includes(state)) this.focus(state === 'PRACTICE_COMPLETE' ? 'fullTrailButton' : state === 'COMPLETE' ? 'nextButton' : 'retryButton');
        else if (['COUNTDOWN','PLAYING'].includes(state)) this.focus('gameCanvas');
        else if (state === 'START') this.focus('playButton');
    }
    stars(count) { return '★'.repeat(count) + '☆'.repeat(3 - count); }
    updateHUD() {
        const g = this.game;
        if (!g.course) return;
        const percent = Math.min(100, Math.floor(g.distance / g.course.length * 100));
        this.text('hudTrack', g.course.track.name);
        this.text('hudHearts', '♥'.repeat(Math.max(0, g.hearts)) + '♡'.repeat(Math.max(0, g.maxHearts - g.hearts)));
        this.elements.hudHearts.setAttribute('aria-label', `${g.hearts} of ${g.maxHearts} hearts`);
        this.text('hudSection', `${g.course.sectionAt(g.distance).name} · ${g.souvenirs}/3 ◈`);
        this.text('hudPercent', `${percent}%`); this.elements.progressFill.style.width = `${percent}%`;
        this.elements.progressBar.setAttribute('aria-valuenow', percent);
        this.text('hudTreats', `${g.treats} treats · ×${g.multiplier}`);
        const flowing = Boolean(g.flow?.phrase);
        this.show('flowCue', flowing);
        if (flowing) this.elements.flowCue.setAttribute('aria-label', `On a roll: ${g.flow.lastEvent || 'Flow active'}`);
        this.text('hudScore', String(Math.floor(g.score)).padStart(5, '0'));
        const powers = Object.entries(g.powers).filter(([, value]) => value > 0).map(([key, value]) => `<span class="power-pill ${key === 'star' && value <= 1.5 ? 'expiring' : ''}"><b style="background:${CONFIG.POWERS[key].color}"></b>${CONFIG.POWERS[key].short} · ${key === 'shield' ? '1 hit' : Math.ceil(value) + 's'}</span>`).join('');
        if (this.elements.powerHUD.innerHTML !== powers) this.elements.powerHUD.innerHTML = powers;
        this.show('runHint', g.state === 'PLAYING');
        const warning = g.course.nextWarning?.(g.distance);
        const next = g.course.obstacles.find(o=>!o.hit&&!o.passed&&o.worldX>g.distance);
        const warningObstacle = warning && g.course.obstacles.find(o => o.beatId === warning.beatId && !o.hit && !o.passed) || next;
        const showCue = g.portrait && g.state === 'PLAYING' && warning && warning.worldX-g.distance <= warning.lead;
        this.show('hazardCue',Boolean(showCue));
        if (showCue) {
            const closing = g.gameSpeed*60 + (warningObstacle?.motion === 'roll' ? warningObstacle.rate : warningObstacle?.motion === 'patrol' ? 83 : 0);
            const arrival = Math.max(0,(warning.worldX-g.distance-90)/(closing*CONFIG.CAMERA.PORTRAIT_PACE));
            const names={snowball:'Snowball',tumbleweed:'Rolling tumbleweed',crab:'Patrolling crab',crystal:warningObstacle?.motion==='phase'?'Pulsing crystal':'Crystal',fence:'Fence'};
            const label = names[warningObstacle?.type] || warning?.cue || 'Trail marker';
            document.getElementById('hazardLabel').textContent = `${label} · ~${arrival.toFixed(1)}s${warningObstacle?.pair?' · pair':''}${warningObstacle?.motion==='phase'?(warningObstacle.warning?' · returning':warningObstacle.active===false?' · safe':' · solid'):''}`;
            const icon=document.getElementById('hazardIcon').getContext('2d');icon.clearRect(0,0,100,80);
            if (warningObstacle) { icon.save(); if(warningObstacle.active===false) icon.globalAlpha=.25; Art.obstacle(icon,warningObstacle.type,50,72,Math.min(62,warningObstacle.width),Math.min(64,warningObstacle.height),g.reducedMotion?0:g.playTime); icon.restore(); }
        }
        const opening = g.course.beats?.[0];
        let hint = !g.firstCleared ? (g.cueSectionIndex === 0 ? opening?.cue || 'Press once for a full leap.' : 'Press Space, Up, or the trail to leap.')
            : g.powers.star ? 'SUPER PAWS · Stay on the trail to smash ★ obstacles' : '';
        const gate = g.course.routeGates?.find(item => !item.selected && item.worldX - g.distance < 1000);
        if (gate) hint = g.course.beatById?.[gate.beatId]?.cue || 'Stay grounded for the safe trail · press for the high rosette';
        else if (next?.choice && next.worldX-g.distance<1000) hint = 'Low rosette: spend a shield · Leap for the safe high trail';
        else if (next?.pair && next.worldX-g.distance<1000) hint = 'Two low obstacles · One press clears the pair';
        else if (next?.tutorial && next.worldX-g.distance<1000) hint = g.course.beatById?.[next.beatId]?.cue || 'Press once for a full leap';
        else if (next?.low && next.worldX-g.distance<1000) hint = 'One press makes a full leap over this obstacle';
        else if (next?.motion && next.worldX-g.distance<1000) hint = g.course.journey.tip;
        const photoAhead = g.course.length-g.distance < g.gameSpeed*60*2.5;
        if(photoAhead) hint='GOOD DOG arch ahead · Your finish photo is automatic';
        const visibleHint = !photoAhead && g.portrait && g.toastTime > 0 ? g.toast : hint;
        this.text('runHint', visibleHint);
        this.show('runHint', g.state === 'PLAYING' && Boolean(visibleHint));
        this.show('courseToast', g.state === 'PLAYING' && g.toastTime > 0 && !g.portrait);
        if (g.toastTime > 0) this.text('courseToast', g.toast);
        if (g.state === 'COUNTDOWN') this.text('countdown', g.countdown > .7 ? Math.ceil(g.countdown) : 'Let’s go!');
    }
    drawCompanions() {
        document.querySelectorAll('.dog-choice canvas').forEach((canvas, i) => {
            const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, canvas.width, canvas.height);
            Character.drawPose(ctx, this.game.dogSprites[i], 'idle', this.game.menuTime, 63, 104, 123);
        });
    }
    downloadHomecomingPhoto(photo) {
        FinishPhoto.download(photo, this.game.dogSprites);
    }
    showResult() {
        const g = this.game, finished = g.state === 'COMPLETE', practicing = g.runContext?.kind === 'practice';
        const hasPhoto = finished && Boolean(g.finishPhoto);
        document.getElementById('resultPanel').classList.toggle('has-finish-photo',hasPhoto);
        document.getElementById('finishMemory').classList.toggle('hidden',!hasPhoto);
        document.getElementById('downloadFinishPhoto').classList.toggle('hidden',!hasPhoto);
        if(hasPhoto) {
            const canvas=document.getElementById('finishPhotoCanvas');
            FinishPhoto.draw(canvas,g.finishPhoto,g.dogSprites);
            canvas.setAttribute('aria-label',FinishPhoto.description(g.finishPhoto));
            document.getElementById('finishPhotoStatus').textContent=g.persistence?.recordSaved === false || !g.finishPhotoSaved ? 'Progress could not be saved here · Download this finish photo to keep it' : 'In your finish photo album · Latest 24 current finishes';
        }
        document.getElementById('resultEyebrow').textContent = practicing ? 'SECTION PRACTICE' : finished ? 'ANOTHER ADVENTURE IN THE BOOKS' : 'EVERY GOOD DOG GETS ANOTHER GO';
        document.getElementById('resultStars').textContent = finished ? this.stars(g.result.stars) : practicing ? '↻' : '↻';
        document.getElementById('resultTitle').textContent = practicing ? (g.state === 'PRACTICE_COMPLETE' ? `${g.practice?.title || 'Section'} practiced.` : 'Try that section again.') : finished ? `${g.course.track.name}, conquered.` : 'Shake it off. Run it back.';
        document.getElementById('resultMessage').textContent = practicing ? 'Practice progress is not saved. Start the full trail when you are ready.' : finished ? (g.result.proudMoment || `${g.character.asset.displayName || g.character.asset.assetId} made it home.`) : g.lastFailure?.message || `You made it ${Math.floor(g.distance / g.course.length * 100)}% of the way. Watch the next obstacle and choose your takeoff.`;
        document.getElementById('resultStats').innerHTML = practicing ? `<div><strong>${(g.wallTime || g.playTime).toFixed(1)}s</strong><span>PRACTICE TIME</span></div>` : `<div><strong>${Math.floor(g.score).toLocaleString()}</strong><span>TRAIL SCORE</span></div><div><strong>${g.treats} / ${g.course.totalTreats}</strong><span>TREATS FOUND</span></div><div><strong>${(g.wallTime || g.playTime).toFixed(1)}s</strong><span>ON THE TRAIL</span></div>`;
        const goals = [[finished, 'Cross the finish line'], [finished && g.treats >= Math.ceil(g.course.totalTreats * .6), `Find at least ${Math.ceil(g.course.totalTreats * .6)} treats (60%)`], [finished && g.damage === 0, 'Finish without losing a heart']];
        document.getElementById('starGoals').innerHTML = practicing ? '<div>Practice stays separate from trail stars, records, rosettes, and finish photos.</div>' : goals.map(([earned, text]) => `<div class="${earned ? 'earned' : ''}">${earned ? '★' : '☆'} &nbsp; ${text}</div>`).join('');
        const mastery = document.createElement('div'); mastery.className = g.souvenirs === 3 && finished ? 'earned' : '';
        mastery.textContent = `${g.souvenirs === 3 && finished ? '◆ Souvenir earned' : '◇ Rosettes'}: ${g.souvenirs}/3 · ${g.course.journey.souvenir}`;
        if (!practicing) document.getElementById('starGoals').appendChild(mastery);
        const goal = finished ? g.result.nextGoal : g.nextGoal();
        if (!practicing && goal?.label) {
            const nextGoal = document.createElement('div'); nextGoal.className = 'next-goal'; nextGoal.textContent = `Next goal · ${goal.label}`;
            document.getElementById('starGoals').appendChild(nextGoal);
        }
        if (finished && g.previousRecord?.courseLayoutId === g.course.layoutId
            && g.previousRecord?.capabilityProfile === g.runContext.capabilityProfile
            && g.previousRecord?.sections?.length === g.sectionScores.length) {
            const comparison = document.createElement('div'); comparison.className='section-comparison';
            comparison.textContent = 'Against your best score run: ' + g.sectionScores.map((n,i)=>`${g.course.sections[i].name} ${n-(g.previousRecord.sections[i]||0)>=0?'+':''}${n-(g.previousRecord.sections[i]||0)}`).join(' · ');
            document.getElementById('starGoals').appendChild(comparison);
        }
        const next = document.getElementById('nextButton'); next.classList.toggle('hidden', !finished);
        next.textContent = g.selectedTrackIndex === TRACKS.length - 1 ? 'Back to the adventure map →' : 'Next adventure →';
        const practice = document.getElementById('practiceButton'), fullTrail = document.getElementById('fullTrailButton');
        practice.classList.toggle('hidden', practicing || g.state !== 'GAME_OVER' || !g.lastFailure?.practiceId);
        fullTrail.classList.toggle('hidden', !practicing);
        document.getElementById('retryButton').textContent = practicing ? 'Practice again →' : finished ? (g.result.stars === 3 ? (g.souvenirs === 3 ? 'Run your favorite trail again' : 'Find the missing rosettes') : 'Chase your next star') : 'Try again →';
        this.updateSelection();
    }
    static recordGroups(track, activeVersion, activeRecords, v2Records = {}) {
        const rowsFor = records => ['EASY','MEDIUM','HARD'].map(level => ({ level, modes: ['variable','fixed'].map(mode => ({ mode, record: records[Storage.recordKey(track.id,level,mode)] || null })) }));
        const archive = activeVersion === 3 && Object.keys(v2Records).some(key => key.startsWith(track.id + ':')) ? rowsFor(v2Records) : null;
        return { current: rowsFor(activeRecords), archive };
    }
    static renderRecordRows(rows, stars, includeTime = false) {
        return rows.map(({ level, modes }) => {
            const lines = modes.map(({ mode, record }) => {
                const label = mode === 'fixed' ? 'Fixed leap' : 'Tap / hold';
                if (!record) return `${label}: No run yet`;
                const time = includeTime && Number.isFinite(record.time) ? ` · ${record.time.toFixed(1)}s` : '';
                return `${label}: ${stars(record.stars)} · ${Math.floor(record.score).toLocaleString()} · ◈ ${record.souvenirs}/3${time}`;
            });
            return `<small><b>${CONFIG.DIFFICULTY[level].LABEL}</b><br>${lines.join('<br>')}</small>`;
        }).join('');
    }
    showRecords() {
        this.game.pause(); this.show('pausePanel', false);
        const buckets=Storage.getFinishPhotoBuckets();
        document.getElementById('finishAlbumSummary').textContent=`Finish photo album (${buckets.current.length + buckets.previous.length + buckets.classic.length})`;
        document.getElementById('finishAlbumGrid').replaceChildren();
        if(document.getElementById('finishAlbum').open) this.drawFinishAlbum();
        document.getElementById('recordsList').innerHTML = TRACKS.map(track => {
            const version = courseVersionForTrack(track), records = Storage.getRecords(version), archivedV2 = version === 3 ? Storage.getRecords(2) : null;
            const groups = GameUI.recordGroups(track, version, records, archivedV2 || {});
            const rows = GameUI.renderRecordRows(groups.current, count => this.stars(count));
            const archive = groups.archive ? `<details><summary>Adventure v2 archive · not comparable with this v3 trail</summary>${GameUI.renderRecordRows(groups.archive, count => this.stars(count), true)}</details>` : '';
            return `<div class="record-row"><span>${track.name}${rows}${archive}</span></div>`;
        }).join('');
        const earlierV3 = Storage.getArchivedV3Records();
        if (earlierV3.length) {
            const archive = document.createElement('details'), summary = document.createElement('summary');
            summary.textContent = 'Earlier Barkour Next records · not comparable'; archive.appendChild(summary);
            for (const entry of earlierV3) {
                const [trackId, difficulty, control] = entry.key.split(':'), track = TRACKS.find(item => item.id === trackId), line = document.createElement('small');
                line.textContent = `${track?.name || trackId} · ${CONFIG.DIFFICULTY[difficulty]?.LABEL || difficulty} · ${control === 'fixed' ? 'Fixed leap' : 'Tap / hold'}: ${this.stars(entry.record.stars)} · ${Math.floor(entry.record.score).toLocaleString()} · archived, not comparable`;
                archive.appendChild(line); archive.appendChild(document.createElement('br'));
            }
            document.getElementById('recordsList').appendChild(archive);
        }
        const legacy = Storage.getLegacyRecords();
        if (legacy && typeof legacy === 'object' && Object.keys(legacy).length) {
            const archive = document.createElement('details'), summary = document.createElement('summary');
            summary.textContent='Previous adventure records (v1)'; archive.appendChild(summary);
            for (const track of TRACKS) for (const level of ['EASY','MEDIUM','HARD']) {
                const r=legacy[`${track.id}:${level}`]; if (!r || typeof r!=='object') continue;
                const line=document.createElement('p'), score=Number.isFinite(r.score)?Math.floor(r.score):0;
                line.textContent=`${track.name} · ${CONFIG.DIFFICULTY[level].LABEL}: ${score.toLocaleString()} · ${Math.max(0,Math.min(3,Number(r.stars)||0))} stars`;
                archive.appendChild(line);
            }
            document.getElementById('recordsList').appendChild(archive);
        }
        this.show('recordsPanel', true); document.querySelector('.header-actions').inert = true; this.elements.adventureMenu.inert = true; this.focus('closeRecordsButton');
    }
    drawFinishAlbum() {
        const grid=document.getElementById('finishAlbumGrid');grid.replaceChildren();
        const buckets=Storage.getFinishPhotoBuckets(), groups=[['Current Barkour Next memories',buckets.current],['Previous finish memories (v2)',buckets.previous],['Classic finish memories (v1)',buckets.classic]];
        if(!groups.some(([,photos])=>photos.length)){const p=document.createElement('p');p.textContent='Finish a trail to capture your first photo beneath GOOD DOG.';grid.appendChild(p);}
        for(const [label, photos] of groups) {
            if (!photos.length) continue;
            const heading=document.createElement('h3');heading.className='album-version-heading';heading.textContent=label;grid.appendChild(heading);
            for(const photo of photos){
            const card=document.createElement('figure'),canvas=document.createElement('canvas'),button=document.createElement('button');
            canvas.width=360;canvas.height=300;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',FinishPhoto.description(photo));
            FinishPhoto.draw(canvas,photo,this.game.dogSprites);
            button.className='secondary-button';button.textContent=`Download ${photo.dog} · ${FinishPhoto.time(photo.seconds)} ↓`;
            button.setAttribute('aria-label',`Download photo: ${FinishPhoto.description(photo)}`);
            button.addEventListener('click',()=>this.downloadHomecomingPhoto(photo));
            if (photo.assetAvailable === false) { const note=document.createElement('figcaption');note.textContent='Archived photo · original companion art unavailable';card.append(note); }
            card.append(canvas,button);grid.appendChild(card);
            }
        }
    }

}
