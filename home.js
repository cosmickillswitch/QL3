/* Home: the avatar's current scene, character level, today at a glance. Also the focus sessions ("send your avatar somewhere"), the wardrobe and settings. */
'use strict';
(() => {
  const { esc } = Q, P = Q.P;
  const PLACE_SKILL = { library: 'sch', museum: 'sch', reserve: 'mind', office: 'code', gym: 'str', park: 'end', hills: 'end', forest: 'mind', living: 'mind', bedroom: 'mind', bathroom: 'mind', garden: 'mind', restaurant: 'nut', kitchen: 'nut', beach: 'mind', cafe: 'soc', fliving: 'soc', fgarden: 'soc', bowling: 'soc', arcade: 'soc', cinema: '', car: '', workplace: '', mall: '', supermarket: 'nut', clothes: '', toyshop: '', city: 'end', town: 'end', suburb: 'end' };
  const ACT_SKILL = { game: 'soc', chat: 'soc', date: 'soc', music: 'soc', sing: 'soc', cook: 'nut', eat: 'nut', bbq: 'nut', clean: '', box: 'str', swim: 'end', dog: 'end', hike: 'end', jog: 'end', tv: '', sleep: '', art: 'ani', animate: 'ani', code: 'code', work: '', guitar: '', routine: 'mind', shop: '', tryon: '', hold: '' };
  Q.skillFor = (place, act) => act in ACT_SKILL ? ACT_SKILL[act] : PLACE_SKILL[place] || '';
  // A place's display name: "Sam's living room" for a visit.
  Q.placeName = (place, host) => { const pl = P.PLACES[place] || P.PLACES.living; const hp = pl.visit && Q.person(host); return hp ? hp.name + "'s " + pl.name.toLowerCase() : pl.name; };
  // Everyone in the scene besides you: the host first when visiting, then whoever you picked.
  Q.sceneCrew = (place, host, withIds) => { const pl = P.PLACES[place] || {}; let ids = pl.visit && host ? [host, ...(withIds || []).filter(i => i !== host)] : [...(withIds || [])]; if (pl.group === 'home') ids = ids.concat(Q.pets().filter(p => p.home).map(p => p.id)); return Q.crewOf(ids); };

  // Where is the avatar right now? A live workout, then whatever you said you're doing, then the time of day.
  // Plans never take over the scene: the task happening now is offered underneath instead.
  const STATUS_MS = 8 * 3600e3;
  Q.statusNow = () => { const n = Q.S.now; if (!n || !P.PLACES[n.place] || Date.now() - n.ts > STATUS_MS || Q.key(new Date(n.ts)) !== Q.today() && new Date().getHours() >= 5) return null; return n; };
  Q.autoScene = () => {
    const h = new Date().getHours() + new Date().getMinutes() / 60;
    if (h >= 23 || h < 6.5) return { place: 'bedroom', act: 'sleep', why: 'Asleep' };
    if (h < 7.5) return { place: 'bathroom', act: 'routine', why: 'Morning routine' };
    if (h < 8.5) return { place: 'kitchen', act: 'eat', why: 'Breakfast' };
    if (h >= 22) return { place: 'bedroom', act: 'read', why: 'Reading in bed' };
    return { place: 'living', act: h > 19 ? 'tv' : 'relax', why: 'At home' };
  };
  Q.currentScene = () => {
    if (Q.S.active) return { place: 'gym', act: 'lift', why: 'Working out', live: 1 };
    const n = Q.statusNow();
    if (n) return { place: n.place, act: n.act, host: n.host, crew: Q.sceneCrew(n.place, n.host, n.with), why: (P.PLACES[n.place].acts[n.act] || '') + ' · ' + Q.placeName(n.place, n.host) + ((n.with || []).length ? ' with ' + Q.namesOf(n.with) : ''), set: n };
    const au = Q.autoScene(); return { ...au, crew: Q.sceneCrew(au.place, '', []), auto: 1 };
  };
  Q.taskNow = () => { const m = new Date().getHours() * 60 + new Date().getMinutes(); return Q.tasksOn(Q.today()).find(t => t.place && P.PLACES[t.place] && t.start && !Q.isDone(t, Q.today()) && Q.mins(t.start) - 10 <= m && m < Q.mins(t.start) + Math.max(15, t.dur)); };

  const greeting = () => { const h = new Date().getHours(); return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

  Q.views.home = {
    render(root) {
      const S = Q.S, c = Q.charLevel(), today = Q.today(), scene = Q.currentScene();
      const tasks = Q.tasksOn(today), nowM = new Date().getHours() * 60 + new Date().getMinutes();
      const upcoming = tasks.filter(t => !Q.isDone(t, today)).sort((a, b) => (Q.mins(a.start) ?? 9999) - (Q.mins(b.start) ?? 9999)).filter(t => !t.start || Q.mins(t.start) + t.dur >= nowM).slice(0, 4);
      const doneN = tasks.filter(t => Q.isDone(t, today)).length;
      const mood = S.entries.filter(e => Q.key(new Date(e.ts)) === today && e.mood).pop();
      const kcal = Q.dayFood(today).kcal, water = S.water[today] || 0;
      const lastW = S.workouts[S.workouts.length - 1];
      const skills = S.skills.map(s => ({ s, xp: Q.skillXP(s.id), lv: Q.skillLevel(s.id) })).sort((a, b) => b.xp - a.xp);
      const log = S.log.slice(-6).reverse();
      const off = S.dayOff[today], tr = Q.tracked && Q.tracked(), K = S.profile.karma;
      root.innerHTML = `<div class="wrap">
        <div class="hello"><div><div class="hdate">${Q.DOWL[new Date().getDay()]} ${new Date().getDate()} ${Q.MON[new Date().getMonth()]}</div><h1>${greeting()}, ${esc(S.profile.name)}</h1></div>
          <div class="row nowrap"><button class="iconbtn" data-a="wardrobe" aria-label="Customise your avatar">👕</button><button class="iconbtn" data-a="settings" aria-label="Settings">⚙️</button></div></div>
        <div class="cols"><div class="stack">
        <div class="scene hero tap" data-a="setStatus"><canvas class="px" id="homeScene"></canvas><div class="where">${P.PLACES[scene.place].icon} ${esc(scene.why)}</div><div class="artcorner">${Q.artSwitch(1)}</div>
          <div class="go row nowrap"><button class="btn small" data-a="setStatus">What are you up to?</button><button class="btn small primary" data-a="sendAvatar" ${scene.set ? `data-place="${scene.set.place}" data-act="${scene.set.act}" data-host="${scene.set.host || ''}" data-with="${(scene.set.with || [])[0] || ''}"` : ''}>⏱ Timed</button></div></div>
        ${(() => { const tn = !off && Q.taskNow(); return tn && !(scene.set && scene.set.place === tn.place) ? `<div class="nowtask"><span>${tn.icon}</span><div class="grow"><b>${esc(tn.title)}</b><div class="tiny mute">Pencilled in for ${tn.start}</div></div><button class="btn small" data-a="statusFromTask" data-id="${tn.id}">Doing it</button><button class="btn small" data-a="sendAvatar" data-task="${tn.id}" aria-label="Timed session">⏱</button></div>` : ''; })()}
        <div class="card charcard"><div class="portrait" data-a="wardrobe"><canvas id="homePortrait"></canvas></div>
          <div class="grow"><div class="row between"><b class="cname">${esc(S.profile.name)}</b><span class="lvl">Lv ${c.L} ${Q.title(c.L)}</span></div>${Q.bar(c.frac)}<div class="small mute num" style="margin:3px 0 8px">${Q.num(c.into, 0)} of ${Q.num(c.span, 0)} XP to level ${c.L + 1}</div>
          ${skills.slice(0, 3).map(({ s, lv }) => `<div class="skillmini tap" data-a="openSky" data-id="${s.id}"><span>${s.icon}</span>${Q.bar(lv.frac, s.color)}<span class="small mute num">Lv ${lv.L}</span></div>`).join('')}</div></div>
        <div class="grid4">
          <button class="tile" data-a="checkIn"><span class="lbl">Mood</span><span class="big">${mood ? Q.faceSVG(mood.mood, 30) : '＋'}</span><span class="small mute">${mood ? Q.MOODS[mood.mood - 1].name : 'Check in'}</span></button>
          <button class="tile" data-a="addWater"><span class="lbl">Water</span><span class="big num">${water}<span class="small mute"> of ${S.targets.water}</span></span><span class="small mute">Tap to add a glass</span></button>
          <button class="tile" data-a="tab" data-tab="food"><span class="lbl">Food</span><span class="big num">${Q.num(kcal, 0)}</span><span class="small mute">of ${Q.num(S.targets.kcal, 0)} kcal</span></button>
          <button class="tile" data-a="${S.active ? 'resumeWorkout' : 'tab'}" data-tab="train"><span class="lbl">Train</span><span class="big">${S.active ? 'Live' : lastW ? Q.ago(lastW.end) : 'New'}</span><span class="small mute">${S.active ? 'Workout in progress' : lastW ? esc(lastW.name) : 'No workouts yet'}</span></button>
        </div></div><div class="stack">
        ${off ? `<div class="card dayoff"><h2>Day off</h2><p>Quests and plans are resting. They will all be here tomorrow, exactly as they were.</p><button class="btn" data-a="dayOff">Bring them back</button></div>`
        : `${tr ? `<div class="homequest"><div class="cardhead"><h2>Tracking</h2><button class="linkish" data-a="tab" data-tab="quests">All quests</button></div>${Q.questCard(tr, true)}</div>` : `<button class="card tap questempty" data-a="tab" data-tab="quests"><b>No quest on the go</b><span class="small mute">Pick one, or take a dare</span></button>`}
        <div class="card"><div class="cardhead"><h2>Today</h2>${S.profile.gentle ? '' : `<span class="small mute">${doneN} of ${tasks.length} done</span>`}</div>
          ${upcoming.length ? `<div class="list">${upcoming.map(t => `<div class="li"><button class="check" style="--c:${t.color}" data-a="toggleTask" data-id="${t.id}" data-date="${today}" aria-label="Done"></button><span style="font-size:20px">${t.icon}</span><div class="grow tap" data-a="editTask" data-id="${t.id}"><div><b>${esc(t.title)}</b></div><div class="small mute">${t.start ? (S.profile.gentle ? 'around ' : '') + t.start + (t.dur ? ', ' + Q.dur(t.dur) : '') : 'Any time'}</div></div>${t.place && P.PLACES[t.place] ? `<button class="btn small" data-a="sendAvatar" data-task="${t.id}">${P.PLACES[t.place].icon} Go</button>` : ''}</div>`).join('')}</div>` : `<div class="empty">${Q.say('The rest of today is yours.', "Nothing left on today's plan.")}</div>`}
          <div class="row between" style="margin-top:8px"><button class="btn small ghost" data-a="dayOff">Take the day off</button><button class="btn small" data-a="tab" data-tab="plan">Open planner</button></div></div>`}
        ${Q.peopleCard()}
        <div class="card xplog"><div class="cardhead"><h2>Recent XP</h2><span class="small mute num">${Q.num(Q.totalXP(), 0)} in total</span></div>
          ${log.length ? `<div class="list">${log.map(e => { const s = Q.skill(e.k) || { icon: '⭐', color: '#e0a020', name: '' }; return `<div class="li"><span class="xpdot" style="--c:${s.color}">${s.icon}</span><div class="grow"><div>${esc(e.why || s.name)}</div><div class="tiny mute">${Q.ago(e.t)}</div></div><b class="num">+${e.x}</b></div>`; }).join('')}</div>` : `<div class="empty">Finish a quest, log a workout or send your avatar to the library to earn your first XP.</div>`}</div>
      </div></div></div>`;
      P.mount(Q.$('#homeScene'), () => { const sc = Q.currentScene(); return { place: sc.place, act: sc.act, look: Q.meLook(), crew: sc.crew, host: sc.host }; });
      Q.mountFaces(root);
      P.mount(Q.$('#homePortrait'), () => ({ portrait: true, look: Q.meLook() }));
      if (Q.runQuestClock) Q.runQuestClock();
    }
  };
  Q.DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  Q.A.dayOff = () => { const k = Q.today(); if (Q.S.dayOff[k]) delete Q.S.dayOff[k]; else Q.S.dayOff[k] = 1; Q.save(); Q.render(); };
  Q.ago = ts => {
    const s = (Date.now() - ts) / 1000;
    if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    const d = Math.floor(s / 86400); return d === 1 ? 'yesterday' : d + ' days ago';
  };
  Q.A.addWater = () => { const k = Q.today(); Q.S.water[k] = (Q.S.water[k] || 0) + 1; if (Q.S.water[k] <= Q.S.targets.water) Q.gain('nut', 2, 'A glass of water'); Q.save(); Q.render(); };

  /* ---------- "what are you doing?": sets the home scene, no timer ---------- */
  Q.A.setStatus = el => {
    if (el && el.closest && el.closest('button') && el.closest('button') !== el && el.closest('button').dataset.a !== 'setStatus') return;
    const cur = Q.statusNow() || Q.autoScene();
    Q._st = { place: cur.place, act: cur.act, host: cur.host || '', with: [...(cur.with || [])], group: P.PLACES[cur.place].group };
    Q.sheet(`<div class="sheethead"><h2>What are you up to?</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="scene"><canvas class="px" id="stPrev"></canvas><div class="where" id="stWhere"></div></div><div id="stBody" class="stack" style="gap:14px"></div>`);
    P.mount(Q.$('#stPrev'), () => ({ place: Q._st.place, act: Q._st.act, look: Q.meLook(), crew: Q.sceneCrew(Q._st.place, Q._st.host, Q._st.with), host: Q._st.host }));
    stBody();
  };
  const stBody = () => {
    const f = Q._st, pl = P.PLACES[f.place], visit = pl.visit;
    Q.$('#stWhere').textContent = pl.icon + ' ' + Q.placeName(f.place, f.host);
    Q.$('#stBody').innerHTML = `
      <div class="field"><span>Where</span>${Q.placePicker(f, 'st')}</div>
      <div class="field"><span>Doing</span><div class="chips">${Object.entries(pl.acts).map(([k, n]) => `<button class="chip ${k === f.act ? 'on' : ''}" data-a="stAct" data-v="${k}">${n}</button>`).join('')}</div></div>
      <div class="field"><span>${visit ? 'Who else is there?' : 'With'}</span>${Q.peoplePicker(f.with.filter(i => i !== f.host), 'stWith', visit ? [f.host] : [])}</div>
      <p class="small mute" style="margin:0">Your avatar shows this on Home until you change it (or for 8 hours). No timer, nothing locked. For a focus countdown with XP, use ⏱ Timed.</p>
      <div class="row between"><button class="btn ghost" data-a="statusAuto">Follow the time of day</button><div class="row"><button class="btn" data-a="stTimed">⏱ Timed instead</button><button class="btn primary" data-a="stSave">Set</button></div></div>`;
    const on = Q.$('#stBody .filterchips .chip.on'); if (on) on.parentElement.scrollLeft = on.offsetLeft - 40;
  };
  Q.A.stGroup = el => { Q._st.group = el.dataset.v; stBody(); };
  Q.A.stPlace = el => { const f = Q._st; f.place = el.dataset.p; f.host = el.dataset.host || ''; f.with = f.with.filter(i => i !== f.host); f.act = Object.keys(P.PLACES[f.place].acts)[0]; stBody(); };
  Q.A.stAct = el => { Q._st.act = el.dataset.v; stBody(); };
  Q.A.stWith = el => { Q.togglePick(Q._st.with, el.dataset.id, P.PLACES[Q._st.place].visit ? 2 : 3); stBody(); };
  Q.A.stSave = () => { const f = Q._st; Q.S.now = { place: f.place, act: f.act, host: f.host, with: [...f.with], ts: Date.now() }; Q.save(); Q.closeSheet(); Q.render(); };
  Q.A.statusAuto = () => { Q.S.now = null; Q.save(); Q.closeSheet(true); Q.render(); };
  Q.A.stTimed = () => { const f = Q._st; Q.closeSheet(); Q.A.sendAvatar({ dataset: { place: f.place, act: f.act, host: f.host, with: f.with[0] || '' } }); };
  Q.A.statusFromTask = el => { const t = Q.S.tasks.find(x => x.id === el.dataset.id); if (!t) return; const acts = Object.keys(P.PLACES[t.place].acts); Q.S.now = { place: t.place, act: t.act && acts.includes(t.act) ? t.act : acts[0], host: t.host || '', with: [...(t.with || [])], ts: Date.now() }; Q.save(); Q.render(); };

  /* ---------- focus sessions ---------- */
  Q.A.sendAvatar = el => {
    const d = (el && el.dataset) || {}, task = d.task ? Q.S.tasks.find(t => t.id === d.task) : null;
    let place = task && task.place && P.PLACES[task.place] ? task.place : P.ALIAS[d.place] || d.place || 'library';
    if (!P.PLACES[place]) place = 'library';
    const host = task ? task.host || '' : d.host || '';
    if (P.PLACES[place].visit && !Q.person(host)) place = 'living';
    const acts = Object.keys(P.PLACES[place].acts), act = task && task.act && acts.includes(task.act) ? task.act : d.act && acts.includes(d.act) ? d.act : acts[0];
    Q._fs = { place, host, group: P.PLACES[place].group, act, dur: task && task.dur ? task.dur : 25, title: task ? task.title : '', skill: task ? task.skill || Q.skillFor(place, act) : Q.skillFor(place, act), taskId: task ? task.id : '', taskDate: Q.planDate || Q.today(), with: task && task.with ? [...task.with] : d.with ? [d.with] : [] };
    Q.sheet(`<div class="sheethead"><h2>Send your avatar</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="scene"><canvas class="px" id="fsPrev"></canvas><div class="where" id="fsWhere"></div></div><div id="fsBody" class="stack" style="gap:14px"></div>`);
    P.mount(Q.$('#fsPrev'), () => ({ place: Q._fs.place, act: Q._fs.act, look: Q.meLook(), crew: Q.sceneCrew(Q._fs.place, Q._fs.host, Q._fs.with), host: Q._fs.host }));
    fsBody();
  };
  // The place picker: a row of groups, then the places in the chosen group. Friends' homes list each person.
  Q.placePicker = (f, act) => {
    const grp = f.group || 'home';
    const tabs = `<div class="chips filterchips">${P.GROUPS.map(([k, n]) => `<button class="chip ${grp === k ? 'on' : ''}" data-a="${act}Group" data-v="${k}">${n}</button>`).join('')}</div>`;
    let grid;
    if (grp === 'friends') {
      grid = Q.humans().length ? `<div class="visits">${Q.humans().map(p => `<div class="visit"><div class="row nowrap">${Q.face(p.look, 30, p.id)}<b>${esc(p.name)}</b></div><div class="row nowrap">${['fliving', 'fgarden'].map(k => `<button class="place small ${f.place === k && f.host === p.id ? 'on' : ''}" data-a="${act}Place" data-p="${k}" data-host="${p.id}"><span>${P.PLACES[k].icon}</span>${P.PLACES[k].name}</button>`).join('')}</div></div>`).join('')}</div>`
        : `<div class="empty small">Add your people first, then you can visit their homes. <button class="btn small" data-a="wardrobe" data-pid="new">＋ Add someone</button></div>`;
    } else grid = `<div class="places">${Object.entries(P.PLACES).filter(([, p]) => p.group === grp).map(([k, p]) => `<button class="place ${k === f.place ? 'on' : ''}" data-a="${act}Place" data-p="${k}"><span>${p.icon}</span>${p.name}</button>`).join('')}</div>`;
    return tabs + grid;
  };
  const fsBody = () => {
    const f = Q._fs, pl = P.PLACES[f.place], visit = pl.visit;
    Q.$('#fsWhere').textContent = pl.icon + ' ' + Q.placeName(f.place, f.host);
    Q.$('#fsBody').innerHTML = `
      <div class="field"><span>Where</span>${Q.placePicker(f, 'fs')}</div>
      <div class="field"><span>Doing</span><div class="chips">${Object.entries(pl.acts).map(([k, n]) => `<button class="chip ${k === f.act ? 'on' : ''}" data-a="fsAct" data-v="${k}">${n}</button>`).join('')}</div></div>
      <div class="field"><span>${visit ? 'Who else is there?' : "Who's coming?"} <span class="dim" style="text-transform:none;letter-spacing:0;font-weight:600">· up to ${visit ? 2 : 3}</span></span>${Q.peoplePicker(f.with.filter(i => i !== f.host), 'fsWith', visit ? [f.host] : [])}</div>
      <div class="field"><span>How long</span><div class="chips">${[15, 25, 45, 60, 90].map(m => `<button class="chip ${m === f.dur ? 'on' : ''}" data-a="fsDur" data-v="${m}">${m} min</button>`).join('')}<input type="number" id="fsDurIn" min="1" max="600" style="width:90px;min-height:34px;padding:5px 10px" placeholder="Other" value="${[15, 25, 45, 60, 90].includes(f.dur) ? '' : f.dur}" data-in="fsDurIn" aria-label="Minutes"></div></div>
      <div class="grid2"><label class="field"><span>What's the plan?</span><input type="text" id="fsTitle" value="${esc(f.title)}" placeholder="e.g. Chapter 3 notes, or Mario Kart" data-in="fsTitle"></label>
      <label class="field"><span>XP goes to</span><select id="fsSkill" data-ch="fsSkill">${Q.skillOptions(f.skill)}</select></label></div>
      <p class="small mute" style="margin:0">Your avatar stays on screen with a countdown. Leaving the app distracts them and trims the XP a little. 1 XP per focused minute.</p>
      <button class="btn primary block" data-a="fsStart">Go${visit ? ' over' : ''} for ${Q.dur(f.dur)}</button>`;
    const on = Q.$('#fsBody .filterchips .chip.on'); if (on) on.parentElement.scrollLeft = on.offsetLeft - 40;
  };
  Q.A.fsGroup = el => { Q._fs.group = el.dataset.v; fsBody(); };
  Q.A.fsPlace = el => { const f = Q._fs, p = el.dataset.p; f.place = p; f.host = el.dataset.host || ''; f.with = f.with.filter(i => i !== f.host); f.act = Object.keys(P.PLACES[p].acts)[0]; if (!f.taskId) f.skill = Q.skillFor(p, f.act); fsBody(); };
  Q.A.fsAct = el => { Q._fs.act = el.dataset.v; if (!Q._fs.taskId) Q._fs.skill = Q.skillFor(Q._fs.place, Q._fs.act); fsBody(); };
  Q.A.fsWith = el => { Q.togglePick(Q._fs.with, el.dataset.id, P.PLACES[Q._fs.place].visit ? 2 : 3); fsBody(); };
  Q.A.fsDur = el => { Q._fs.dur = +el.dataset.v; fsBody(); };
  Q.A.fsDurIn = el => { const v = +el.value; if (v > 0) { Q._fs.dur = Math.min(600, v); Q.$('[data-a="fsStart"]').textContent = `Go for ${Q.dur(Q._fs.dur)}`; Q.$$('[data-a="fsDur"]').forEach(b => b.classList.remove('on')); } };
  Q.A.fsTitle = el => { Q._fs.title = el.value; };
  Q.A.fsSkill = el => { Q._fs.skill = el.value; };
  Q.A.fsStart = () => {
    const f = Q._fs, pl = P.PLACES[f.place], hp = pl.visit && Q.person(f.host);
    const def = pl.acts[f.act] + (hp ? ' at ' + hp.name + "'s" : '') + (f.with.length ? ' with ' + Q.namesOf(f.with) : '');
    Q.S.focus = { id: Q.uid(), start: Date.now(), dur: f.dur, place: f.place, host: f.host, act: f.act, title: f.title.trim() || def, skill: f.skill, with: [...f.with], leaves: 0, paused: 0, pausedAt: 0, taskId: f.taskId, taskDate: f.taskDate };
    Q.saveNow(); Q.closeSheet(true); Q.openFocus();
  };

  let fTimer = 0, wake = null, bubbleT = 0;
  const elapsed = f => ((f.pausedAt || Date.now()) - f.start - f.paused) / 1000;
  const reqWake = async () => { try { if ('wakeLock' in navigator && document.visibilityState === 'visible') { wake = await navigator.wakeLock.request('screen'); } } catch (e) { wake = null; } };
  Q.openFocus = () => {
    const f = Q.S.focus; if (!f) return;
    const ov = Q.$('#overlay'), pl = P.PLACES[P.ALIAS[f.place] || f.place] || P.PLACES.living, sk = Q.skill(f.skill);
    ov.innerHTML = `<div class="focus"><div class="eyebrow">${pl.icon} ${esc(Q.placeName(f.place, f.host))} · ${esc(pl.acts[f.act] || '')}</div>
      <div class="stage"><canvas class="px" id="focusScene"></canvas><div id="bubbleSlot"></div></div>
      <div class="what">${esc(f.title)}</div><div class="timer" id="fTime">--:--</div>
      <div class="bar"><i id="fBar" style="width:0"></i></div>
      <div class="meta" id="fMeta"></div>
      <div class="row" style="justify-content:center"><button class="btn" id="fPause" data-a="focusPause">${f.pausedAt ? '▶ Resume' : '❚❚ Pause'}</button><button class="btn hold" id="fEnd"><i></i><span>Hold to end early</span></button></div>
      <div class="small mute">${sk ? `${sk.icon} XP goes to ${esc(sk.name)}` : 'No skill picked, so this session earns no XP'}</div></div>`;
    ov.classList.add('on');
    P.mount(Q.$('#focusScene'), () => ({ place: f.place, act: f.pausedAt ? Object.keys(pl.acts)[0] : f.act, look: Q.meLook(), crew: Q.sceneCrew(f.place, f.host, f.with), host: f.host }));
    const end = Q.$('#fEnd'); let ht = 0;
    const cancel = () => { clearTimeout(ht); end.classList.remove('holding'); };
    end.onpointerdown = () => { end.classList.add('holding'); ht = setTimeout(() => { cancel(); Q.finishFocus(false); }, 1100); };
    end.onpointerup = end.onpointerleave = end.onpointercancel = cancel;
    end.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') Q.finishFocus(false); };
    clearInterval(fTimer); fTimer = setInterval(focusTick, 250); focusTick();
    reqWake();
    if (f.hiddenAt) onVisible();
    try { history.pushState({ focus: 1 }, ''); } catch (e) { }
  };
  const focusTick = () => {
    const f = Q.S.focus; if (!f) return clearInterval(fTimer);
    const total = f.dur * 60, el = elapsed(f), left = total - el;
    const t = Q.$('#fTime'); if (!t) return;
    t.textContent = Q.clock(left);
    Q.$('#fBar').style.width = Q.clamp(el / total * 100, 0, 100) + '%';
    const mult = Math.max(.5, 1 - .1 * f.leaves);
    Q.$('#fMeta').textContent = (f.pausedAt ? 'Paused · ' : '') + `${Math.floor(el / 60)} of ${f.dur} min · ` + (f.leaves ? `left the app ${f.leaves}× (XP ×${mult.toFixed(1)})` : 'no distractions so far');
    document.title = Q.clock(left) + ' · Questlog';
    if (left <= 0) Q.finishFocus(true);
  };
  Q.A.focusPause = () => {
    const f = Q.S.focus;
    if (f.pausedAt) { f.paused += Date.now() - f.pausedAt; f.pausedAt = 0; } else f.pausedAt = Date.now();
    Q.save(); Q.$('#fPause').textContent = f.pausedAt ? '▶ Resume' : '❚❚ Pause'; focusTick();
  };
  const onVisible = () => {
    const f = Q.S.focus; if (!f || !f.hiddenAt) return;
    const away = Date.now() - f.hiddenAt; f.hiddenAt = 0;
    if (away > 4000 && !f.pausedAt) {
      f.leaves++;
      const slot = Q.$('#bubbleSlot');
      if (slot) { slot.innerHTML = `<div class="bubble">?! Where did you go?</div>`; clearTimeout(bubbleT); bubbleT = setTimeout(() => slot.innerHTML = '', 3500); }
      Q.toast(`You were away for ${Q.dur(Math.max(1, away / 60000))}. Your avatar got distracted.`);
    }
    Q.save(); reqWake(); focusTick();
  };
  document.addEventListener('visibilitychange', () => {
    const f = Q.S && Q.S.focus; if (!f) return;
    if (document.visibilityState === 'hidden') { f.hiddenAt = Date.now(); Q.saveNow(); }
    else onVisible();
  });
  addEventListener('popstate', () => { if (Q.S.focus && Q.$('#overlay').classList.contains('on')) { try { history.pushState({ focus: 1 }, ''); } catch (e) { } Q.toast('Your session is still running. Hold “End early” to stop.'); } });
  const chime = () => { try { const ac = new (window.AudioContext || window.webkitAudioContext)(); [523, 659, 784, 1047].forEach((fq, i) => { const o = ac.createOscillator(), gn = ac.createGain(); o.type = 'square'; o.frequency.value = fq; gn.gain.setValueAtTime(.05, ac.currentTime + i * .12); gn.gain.exponentialRampToValueAtTime(.001, ac.currentTime + i * .12 + .25); o.connect(gn).connect(ac.destination); o.start(ac.currentTime + i * .12); o.stop(ac.currentTime + i * .12 + .3); }); } catch (e) { } if (navigator.vibrate) navigator.vibrate([80, 60, 80]); };
  Q.finishFocus = full => {
    const f = Q.S.focus; if (!f) return;
    clearInterval(fTimer); try { wake && wake.release(); } catch (e) { } wake = null;
    const mins = Math.min(f.dur, Math.floor(elapsed(f) / 60));
    const mult = Math.max(.5, 1 - .1 * f.leaves) * (full ? 1 : .8);
    const bonus = full && !f.leaves ? Math.round(f.dur / 5) : 0;
    const xp = mins ? Math.round(mins * mult) + bonus : 0;
    Q.S.sessions.push({ id: f.id, start: f.start, end: Date.now(), min: mins, place: f.place, act: f.act, skill: f.skill, title: f.title, leaves: f.leaves, full, with: f.with || [], host: f.host || '' });
    Q.S.focus = null;
    if (mins) Q.event({ kind: 'focus', icon: (P.PLACES[f.place] || {}).icon || '⏱️', title: f.title, detail: mins + ' min focused' + ((f.with || []).length ? ' with ' + Q.namesOf(f.with) : ''), ref: f.id });
    if (f.taskId && full) { const t = Q.S.tasks.find(t => t.id === f.taskId); if (t && !Q.isDone(t, f.taskDate)) { t.done[f.taskDate] = Date.now(); } }
    Q.saveNow();
    Q.$('#overlay').classList.remove('on'); Q.$('#overlay').innerHTML = ''; document.title = 'Questlog';
    if (full) chime();
    if (xp && f.skill) Q.gain(f.skill, xp, f.title + ' · ' + mins + ' min', f.id);
    const sk = Q.skill(f.skill);
    Q.sheet(`<div class="levelup"><h2>${full ? 'Session complete' : 'Session ended'}</h2>
      <p>${esc(f.title)} · ${esc(Q.placeName(f.place, f.host))}</p>
      <div class="grid3" style="margin:6px 0"><div class="tile"><span class="lbl">Focused</span><span class="big num">${mins}</span><span class="small mute">minutes</span></div>
      <div class="tile"><span class="lbl">Left app</span><span class="big num">${f.leaves}</span><span class="small mute">times</span></div>
      <div class="tile"><span class="lbl">XP</span><span class="big num" style="color:${sk ? sk.color : 'inherit'}">${f.skill ? '+' + xp : '—'}</span><span class="small mute">${bonus ? 'incl. +' + bonus + ' unbroken bonus' : sk ? esc(sk.name) : 'no skill'}</span></div></div>
      <div class="row end"><button class="btn" data-a="closeSheet">Done</button><button class="btn primary" data-a="checkIn">How do you feel?</button></div></div>`, { cls: 'center' });
    Q.render();
  };

  /* ---------- settings ---------- */
  Q.A.settings = () => {
    const S = Q.S;
    Q.sheet(`<div class="sheethead"><h2>Settings</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="field"><span>Art style</span>${Q.artSwitch()}</div>
      <div class="setrow"><div><b>Low-demand mode</b><div class="small mute">Invitations instead of instructions. Hides done-counts and streaks. Nothing is ever overdue.</div></div>${Q.toggle('setFlag', S.profile.gentle, 'data-k="gentle"')}</div>
      <div class="setrow"><div><b>Write what I finish into the diary</b><div class="small mute">Quests, plans, workouts, meditation, sessions and habits.</div></div>${Q.toggle('setFlag', S.profile.autoDiary, 'data-k="autoDiary"')}</div>
      <div class="setrow"><div><b>Show karma on my avatar</b><div class="small mute">Aura, glow or undead, halo or horns.</div></div>${Q.toggle('setKarma', S.profile.karma.on)}</div>
      <div class="field"><span>Weight units</span><div class="seg">${['kg', 'lb'].map(u => `<button class="${S.profile.units === u ? 'on' : ''}" data-a="setPref" data-k="units" data-v="${u}">${u}</button>`).join('')}</div></div>
      <div class="field"><span>Theme</span><div class="seg">${[['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([u, n]) => `<button class="${S.profile.theme === u ? 'on' : ''}" data-a="setPref" data-k="theme" data-v="${u}">${n}</button>`).join('')}</div></div>
      <div class="grid2"><label class="field"><span>Daily calories</span><input type="number" id="tKcal" value="${S.targets.kcal}" data-ch="setTarget" data-k="kcal"></label>
      <label class="field"><span>Daily protein (g)</span><input type="number" id="tP" value="${S.targets.p}" data-ch="setTarget" data-k="p"></label>
      <label class="field"><span>Glasses of water</span><input type="number" id="tW" value="${S.targets.water}" data-ch="setTarget" data-k="water"></label>
      <label class="field"><span>Rest timer (seconds)</span><input type="number" id="tRest" value="${S.profile.restSec}" data-ch="setRest"></label></div>
      <div class="field"><span>Mood activities</span><div class="chips">${S.acts.map(a => `<button class="chip" data-a="delAct" data-id="${a.id}" title="Remove">${a.icon} ${esc(a.name)} ✕</button>`).join('')}</div>
        <div class="row nowrap"><input type="text" id="newActIcon" placeholder="🎲" style="width:64px;text-align:center" maxlength="4"><input type="text" id="newActName" placeholder="New activity" class="grow"><button class="btn" data-a="addAct">Add</button></div></div>
      <div class="field"><span>Screen fit</span><p class="small mute" style="margin:0">Only needed if something looks off at the edges. ${document.documentElement.classList.contains('strip') && !S.profile.fit.bottom ? 'This icon was added before the full-screen fix, so iOS leaves a strip at the bottom. Download a backup, add Questlog to your Home Screen again, restore the backup there, then remove the old icon.' : ''}</p>
        <div class="setrow"><span>Less space at the top</span>${Q.toggle('setFit', S.profile.fit.top, 'data-k="top"')}</div><div class="setrow"><span>Less space at the bottom</span>${Q.toggle('setFit', S.profile.fit.bottom, 'data-k="bottom"')}</div></div>
      <div class="field"><span>Your data</span><p class="small mute" style="margin:0">Everything is saved on this device only. Make a backup to move it to another device.</p>
        <div class="row"><button class="btn" data-a="exportData">Download backup</button><button class="btn" data-a="copyData">Copy backup</button><label class="btn">Restore backup<input type="file" accept="application/json,.json" hidden data-ch="importData"></label></div></div>
      <button class="btn danger" data-a="resetAll">Erase everything</button>
      <p class="tiny dim" style="margin:0">Questlog, version 2</p>`, { onClose: () => Q.render() });
  };
  Q.A.setFlag = el => { const p = Q.S.profile, k = el.dataset.k; p[k] = !p[k]; el.classList.toggle('on', p[k]); el.setAttribute('aria-checked', p[k]); Q.save(); Q.applyTheme(); };
  Q.A.setKarma = el => { const k = Q.S.profile.karma; k.on = !k.on; el.classList.toggle('on', k.on); el.setAttribute('aria-checked', k.on); Q.save(); };
  Q.A.setFit = el => { const f = Q.S.profile.fit, k = el.dataset.k; f[k] = !f[k]; el.classList.toggle('on', f[k]); el.setAttribute('aria-checked', f[k]); Q.save(); Q.fit(); };
  Q.A.setPref = el => { Q.S.profile[el.dataset.k] = el.dataset.v; Q.save(); Q.applyTheme(); Q.$$(`[data-a="setPref"][data-k="${el.dataset.k}"]`).forEach(b => b.classList.toggle('on', b === el)); };
  Q.A.setTarget = el => { const v = +el.value; if (v > 0) { Q.S.targets[el.dataset.k] = v; Q.save(); } };
  Q.A.setRest = el => { const v = +el.value; if (v >= 10) { Q.S.profile.restSec = v; Q.save(); } };
  Q.A.addAct = () => { const n = Q.$('#newActName').value.trim(); if (!n) return; Q.S.acts.push({ id: Q.uid(), name: n, icon: Q.$('#newActIcon').value.trim() || '⭐', group: 'Mine' }); Q.save(); Q.closeSheet(); Q.A.settings(); };
  Q.A.delAct = el => { Q.S.acts = Q.S.acts.filter(a => a.id !== el.dataset.id); Q.save(); el.remove(); };
  Q.applyTheme = () => {
    const root = document.documentElement, p = Q.S.profile, h = new Date().getHours(); if (p.theme === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', p.theme);
    root.dataset.art = p.art; root.dataset.tod = h >= 5 && h < 9 ? 'dawn' : h >= 9 && h < 16 ? 'day' : h >= 16 && h < 20 ? 'dusk' : 'night'; root.classList.toggle('gentle', !!p.gentle);
    const col = getComputedStyle(root).getPropertyValue('--bg').trim(); if (col) Q.$$('meta[name="theme-color"]').forEach(m => { m.content = col; });
  };
  Q.A.exportData = async () => {
    Q.toast('Packing your backup…');
    const media = await Q.backupMedia();
    const blob = new Blob([JSON.stringify({ ...Q.S, _media: media })], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'questlog-backup-' + Q.today() + '.json'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); Q.toast(`Backup saved to your downloads${media.length ? ', with ' + media.length + ' photos and files' : ''}.`);
  };
  Q.A.copyData = () => { navigator.clipboard.writeText(JSON.stringify(Q.S)).then(() => Q.toast('Backup copied (without photos). Paste it into a note to keep it safe.'), () => Q.toast('Copying is blocked here. Use Download backup instead.')); };
  Q.A.importData = el => {
    const f = el.files[0]; if (!f) return;
    f.text().then(txt => { const d = JSON.parse(txt); if (!d || !d.profile || !d.log) throw 0; Q.confirm('Replace everything on this device with the backup?', async () => { const media = d._media; delete d._media; if (media) { Q.toast('Restoring photos and files…'); await Q.restoreMedia(media); } localStorage.setItem('questlog.v1', JSON.stringify(d)); location.reload(); }, 'Restore'); }).catch(() => Q.toast('That file is not a Questlog backup.'));
  };
  Q.A.resetAll = () => Q.confirm('Erase all your plans, entries, photos, workouts and XP on this device? This cannot be undone.', async () => { try { localStorage.removeItem('questlog.v1'); for (const r of await Q.media.all()) await Q.media.del(r.id); } catch (e) { } location.reload(); }, 'Erase');
})();
