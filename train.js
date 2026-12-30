/* Train: workouts in the style of Strong — routines, a live workout with sets and a rest timer, history, records and personal bests. */
'use strict';
(() => {
  const { esc } = Q, P = Q.P;
  const LB = 2.20462;
  Q.ex = id => Q.S.exercises.find(e => e.id === id) || { id, name: 'Unknown exercise', cat: 'Other', type: 'w' };
  const U = () => Q.S.profile.units;
  const disp = kg => kg === '' || kg == null ? '' : U() === 'lb' ? Math.round(kg * LB * 2) / 2 : Math.round(kg * 100) / 100;
  const fromDisp = v => v === '' || v == null || isNaN(+v) ? '' : U() === 'lb' ? +v / LB : +v;
  Q.wfmt = kg => Q.num(disp(kg), 1) + ' ' + U();
  const e1rm = (w, r) => r > 0 ? w * (1 + r / 30) : 0;
  const CATS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Other'];
  const TYPES = { w: 'Weight × reps', bw: 'Bodyweight reps', time: 'Timed hold', cardio: 'Distance & time' };

  // Best numbers for an exercise across finished workouts (optionally before a given time).
  Q.bests = (exId, before = Infinity) => {
    const b = { w: 0, e1: 0, reps: 0, km: 0, sec: 0, min: 0, n: 0, last: 0 };
    for (const wk of Q.S.workouts) { if (wk.end >= before) continue; for (const ex of wk.ex) { if (ex.exId !== exId) continue; b.n++; b.last = Math.max(b.last, wk.end); for (const s of ex.sets) { if (!s.done) continue; const w = +s.w || 0, r = +s.r || 0; if (r > 0) b.w = Math.max(b.w, w); b.e1 = Math.max(b.e1, e1rm(w, r)); b.reps = Math.max(b.reps, r); b.km = Math.max(b.km, +s.km || 0); b.sec = Math.max(b.sec, +s.sec || 0); b.min = Math.max(b.min, +s.min || 0); } } }
    return b;
  };
  const prevSets = exId => { for (let i = Q.S.workouts.length - 1; i >= 0; i--) { const ex = Q.S.workouts[i].ex.find(e => e.exId === exId); if (ex) return ex.sets.filter(s => s.done); } return []; };
  const setLabel = (type, s) => !s ? '—' : type === 'cardio' ? `${Q.num(+s.km || 0, 2)} km · ${s.min || 0} min` : type === 'time' ? `${s.sec || 0} s` : type === 'bw' ? `${s.w ? '+' + Q.num(disp(+s.w)) + ' × ' : ''}${s.r || 0}` : `${Q.num(disp(+s.w || 0))} × ${s.r || 0}`;

  /* ---------- the Train tab ---------- */
  Q.views.train = {
    render(root) {
      const S = Q.S, a = S.active, hist = S.workouts.slice().reverse();
      const weekAgo = Date.now() - 7 * 864e5, thisWeek = S.workouts.filter(w => w.end > weekAgo);
      root.innerHTML = `<div class="wrap">
        <div class="viewhead"><h1>Train</h1><button class="btn small" data-a="exLibrary">Exercises</button></div>
        ${a ? `<div class="card" style="border-color:var(--bad)"><div class="row between"><div><div class="eyebrow" style="color:var(--bad)">● In progress</div><h2>${esc(a.name)}</h2><div class="small mute">${a.ex.length} exercises · started ${Q.hm(new Date(a.start))}</div></div><button class="btn primary" data-a="resumeWorkout">Resume</button></div></div>`
          : `<button class="btn primary block" data-a="startWorkout" style="min-height:52px;font-size:16px">＋ Start an empty workout</button>`}
        <div class="grid3"><div class="tile"><span class="lbl">This week</span><span class="big num">${thisWeek.length}</span><span class="small mute">workouts</span></div>
          <div class="tile"><span class="lbl">Volume</span><span class="big num">${Q.num(disp(thisWeek.reduce((s, w) => s + (w.vol || 0), 0)) / 1000, 1)}k</span><span class="small mute">${U()} lifted this week</span></div>
          <div class="tile"><span class="lbl">Records</span><span class="big num">${S.workouts.reduce((s, w) => s + (w.prs || []).length, 0)}</span><span class="small mute">personal bests</span></div></div>
        <div class="cols"><div class="card"><div class="cardhead"><h2>Routines</h2><button class="btn small" data-a="editRoutine">＋ New</button></div>
          <div class="grid2">${S.routines.map(r => `<div class="card routine" style="background:var(--card2)"><div class="row between nowrap"><b>${esc(r.name)}</b><button class="btn small ghost" data-a="editRoutine" data-id="${r.id}" aria-label="Edit routine">✎</button></div>
            <div class="exs">${r.ex.map(e => esc(Q.ex(e.exId).name) + (e.sets > 1 ? ' ×' + e.sets : '')).join(', ')}</div><button class="btn small" data-a="startWorkout" data-id="${r.id}" ${a ? 'disabled' : ''}>Start</button></div>`).join('')}</div></div>
        <div class="card"><h2>History</h2>${hist.length ? `<div class="list">${hist.slice(0, 30).map(w => `<div class="wk" data-a="showWorkout" data-id="${w.id}"><div class="row between"><b>${esc(w.name)}</b><span class="small mute">${Q.dayLabel(Q.key(new Date(w.end)))}</span></div>
          <div class="small mute">${Q.dur((w.end - w.start) / 60000)} · ${w.sets} sets${w.vol ? ' · ' + Q.num(disp(w.vol), 0) + ' ' + U() : ''}${w.km ? ' · ' + Q.num(w.km, 2) + ' km' : ''}${(w.prs || []).length ? ` · <span style="color:var(--gold)">🏆 ${w.prs.length} PR</span>` : ''}</div>
          <div class="tiny dim" style="margin-top:3px">${w.ex.map(e => esc(Q.ex(e.exId).name)).join(' · ')}</div></div>`).join('')}</div>` : '<div class="empty">Your finished workouts will be listed here, with your personal records.</div>'}</div></div>
      </div>`;
    }
  };

  /* ---------- live workout ---------- */
  const newSet = type => type === 'cardio' ? { km: '', min: '', done: false } : type === 'time' ? { sec: '', done: false } : { w: '', r: '', done: false };
  Q.A.startWorkout = el => {
    if (Q.S.active) return Q.A.resumeWorkout();
    const r = el && el.dataset.id ? Q.S.routines.find(r => r.id === el.dataset.id) : null;
    const h = new Date().getHours();
    Q.S.active = { id: Q.uid(), name: r ? r.name : (h < 12 ? 'Morning workout' : h < 17 ? 'Afternoon workout' : 'Evening workout'), start: Date.now(), routineId: r ? r.id : '', ex: r ? r.ex.map(e => { const ty = Q.ex(e.exId).type, prev = prevSets(e.exId); return { exId: e.exId, sets: [...Array(e.sets)].map((_, i) => ({ ...newSet(ty), ph: prev[i] || prev[prev.length - 1] || null })) }; }) : [] };
    Q.save(); Q.openWorkout();
    if (!r) setTimeout(() => Q.A.pickExercise(), 150);
  };
  Q.A.resumeWorkout = () => Q.openWorkout();
  let wTimer = 0;
  Q.openWorkout = () => {
    const ov = Q.$('#overlay'); ov.classList.add('on'); drawWorkout();
    clearInterval(wTimer); wTimer = setInterval(() => { const a = Q.S.active, t = Q.$('#wkClock'); if (!a || !t) return clearInterval(wTimer); t.textContent = Q.clock((Date.now() - a.start) / 1000); restTick(); }, 500);
  };
  const drawWorkout = () => {
    const a = Q.S.active, ov = Q.$('#overlay'); if (!a) return;
    const y = ov.scrollTop;
    ov.innerHTML = `<div class="wkhead"><button class="iconbtn" data-a="hideWorkout" aria-label="Minimise">⌄</button><input type="text" id="wkName" class="grow" value="${esc(a.name)}" data-in="wkName" aria-label="Workout name"><span class="pix num" id="wkClock">${Q.clock((Date.now() - a.start) / 1000)}</span><button class="btn primary" data-a="finishWorkout">Finish</button></div>
      <div class="wkbody"><div class="wkscene"><canvas class="px" id="wkScene"></canvas></div>
      ${a.ex.map((e, ei) => exCard(e, ei)).join('')}
      <button class="btn block" data-a="pickExercise">＋ Add exercise</button>
      <button class="btn danger block" data-a="cancelWorkout">Cancel workout</button></div><div id="restSlot"></div>`;
    ov.scrollTop = y;
    P.mount(Q.$('#wkScene'), () => ({ place: 'gym', act: Q._rest ? 'meditate' : (Q.S.active && Q.S.active.ex.some(e => Q.ex(e.exId).type === 'cardio') && !Q.S.active.ex.some(e => Q.ex(e.exId).type !== 'cardio') ? 'jog' : 'lift'), look: Q.meLook() }));
    restTick();
  };
  const exCard = (e, ei) => {
    const ex = Q.ex(e.exId), ty = ex.type, prev = prevSets(e.exId), best = Q.bests(e.exId);
    const cols = ty === 'cardio' ? ['km', 'min'] : ty === 'time' ? ['sec'] : ['w', 'r'];
    const heads = ty === 'cardio' ? ['km', 'min'] : ty === 'time' ? ['seconds', ''] : ty === 'bw' ? ['+' + U(), 'reps'] : [U(), 'reps'];
    return `<div class="card"><div class="row between nowrap" style="margin-bottom:8px"><span class="exname" data-a="exMenu" data-ei="${ei}">${esc(ex.name)}</span><span class="tiny mute">${best.n ? (ty === 'w' ? 'Best ' + Q.wfmt(best.w) : ty === 'cardio' ? 'Best ' + Q.num(best.km, 2) + ' km' : ty === 'time' ? 'Best ' + best.sec + ' s' : 'Best ' + best.reps + ' reps') : 'First time'}</span></div>
      <div class="sets"><div class="h">Set</div><div class="h">Previous</div><div class="h">${heads[0]}</div><div class="h">${heads[1]}</div><div class="h">✓</div>
      ${e.sets.map((s, si) => { const ph = prev[si] || null; const val = f => f === 'w' ? disp(s.w) : s[f];
        const plc = f => !ph ? '' : f === 'w' ? disp(ph.w) : ph[f] ?? '';
        return `<div class="n" data-a="setMenu" data-ei="${ei}" data-si="${si}" title="Set options">${s.warm ? 'W' : si + 1}</div><div class="prev">${setLabel(ty, ph)}</div>
          ${cols.map(f => `<input type="number" inputmode="decimal" id="s${ei}_${si}_${f}" value="${val(f)}" placeholder="${plc(f)}" data-in="setVal" data-ei="${ei}" data-si="${si}" data-f="${f}" aria-label="${f}" style="${s.done ? 'background:color-mix(in srgb, var(--good) 16%, var(--bg2))' : ''}">`).join('')}${cols.length === 1 ? '<div></div>' : ''}
          <button class="ok ${s.done ? 'on' : ''}" data-a="setDone" data-ei="${ei}" data-si="${si}" aria-label="Done">✓</button>`; }).join('')}</div>
      <button class="btn small ghost" style="margin-top:8px" data-a="addSet" data-ei="${ei}">＋ Add set</button></div>`;
  };
  Q.A.wkName = el => { Q.S.active.name = el.value; Q.save(); };
  Q.A.hideWorkout = () => { Q.$('#overlay').classList.remove('on'); Q.$('#overlay').innerHTML = ''; clearInterval(wTimer); Q.render(); };
  Q.A.setVal = el => { const s = Q.S.active.ex[+el.dataset.ei].sets[+el.dataset.si], f = el.dataset.f; s[f] = f === 'w' ? fromDisp(el.value) : el.value === '' ? '' : +el.value; Q.save(); };
  Q.A.setDone = el => {
    const ei = +el.dataset.ei, si = +el.dataset.si, e = Q.S.active.ex[ei], s = e.sets[si], ty = Q.ex(e.exId).type, prev = prevSets(e.exId)[si];
    if (!s.done) {
      const cols = ty === 'cardio' ? ['km', 'min'] : ty === 'time' ? ['sec'] : ['w', 'r'];
      for (const f of cols) if (s[f] === '' || s[f] == null) { if (prev && prev[f] !== '' && prev[f] != null) s[f] = prev[f]; else if (f === 'w' && ty === 'bw') s[f] = 0; }
      const filled = ty === 'cardio' ? s.km !== '' || s.min !== '' : ty === 'time' ? s.sec !== '' : s.r !== '' && s.r > 0;
      if (!filled) { Q.toast(ty === 'cardio' ? 'Enter a distance or time first.' : ty === 'time' ? 'Enter the seconds first.' : 'Enter your reps first.'); return; }
      s.done = true; if (ty !== 'cardio') startRest(Q.S.profile.restSec);
    } else s.done = false;
    Q.save(); drawWorkout();
  };
  Q.A.addSet = el => { const e = Q.S.active.ex[+el.dataset.ei], last = e.sets[e.sets.length - 1]; const s = newSet(Q.ex(e.exId).type); if (last) for (const k in s) if (k !== 'done' && last[k] !== undefined) s[k] = last[k]; e.sets.push(s); Q.save(); drawWorkout(); };
  Q.A.setMenu = el => {
    const ei = +el.dataset.ei, si = +el.dataset.si, s = Q.S.active.ex[ei].sets[si];
    Q._sm = [ei, si];
    Q.sheet(`<div class="stack"><h2>Set ${si + 1}</h2><button class="btn" data-a="setWarm">${s.warm ? 'Make it a working set' : 'Mark as warm-up'}</button><button class="btn danger" data-a="setDel">Remove set</button><button class="btn ghost" data-a="closeSheet">Cancel</button></div>`, { cls: 'center' });
  };
  Q.A.setWarm = () => { const [ei, si] = Q._sm, s = Q.S.active.ex[ei].sets[si]; s.warm = !s.warm; Q.save(); Q.closeSheet(); drawWorkout(); };
  Q.A.setDel = () => { const [ei, si] = Q._sm; Q.S.active.ex[ei].sets.splice(si, 1); Q.save(); Q.closeSheet(); drawWorkout(); };
  Q.A.exMenu = el => {
    const ei = +el.dataset.ei, e = Q.S.active.ex[ei]; Q._em = ei;
    Q.sheet(`<div class="stack"><h2>${esc(Q.ex(e.exId).name)}</h2><button class="btn" data-a="exInfo" data-id="${e.exId}">History & records</button>${ei > 0 ? '<button class="btn" data-a="exUp">Move up</button>' : ''}<button class="btn danger" data-a="exRemove">Remove from workout</button><button class="btn ghost" data-a="closeSheet">Cancel</button></div>`, { cls: 'center' });
  };
  Q.A.exUp = () => { const i = Q._em, a = Q.S.active.ex; [a[i - 1], a[i]] = [a[i], a[i - 1]]; Q.save(); Q.closeSheet(); drawWorkout(); };
  Q.A.exRemove = () => { Q.S.active.ex.splice(Q._em, 1); Q.save(); Q.closeSheet(); drawWorkout(); };
  Q.A.cancelWorkout = () => Q.confirm('Cancel this workout? Nothing from it will be saved.', () => { Q.S.active = null; Q._rest = null; Q.save(); Q.A.hideWorkout(); }, 'Cancel workout', 'Keep going');

  /* rest timer */
  const startRest = sec => { Q._rest = { end: Date.now() + sec * 1000, total: sec }; restTick(); };
  const beep = () => { try { const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.value = 880; g.gain.setValueAtTime(.06, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .4); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + .4); } catch (e) { } if (navigator.vibrate) navigator.vibrate(200); };
  const restTick = () => {
    const slot = Q.$('#restSlot'); if (!slot) return;
    const r = Q._rest; if (!r) { slot.innerHTML = ''; return; }
    const left = (r.end - Date.now()) / 1000;
    if (left <= 0) { Q._rest = null; slot.innerHTML = ''; beep(); Q.toast('Rest over. Next set!'); return; }
    if (!Q.$('.rest', slot)) slot.innerHTML = `<div class="rest"><div class="grow stack" style="gap:4px"><div class="row between"><span class="eyebrow">Rest</span><span class="timer" id="restT"></span></div><div class="bar"><i id="restB"></i></div></div><button class="btn small" data-a="restAdd" data-n="-15">−15</button><button class="btn small" data-a="restAdd" data-n="15">+15</button><button class="btn small" data-a="restSkip">Skip</button></div>`;
    Q.$('#restT').textContent = Q.clock(left); Q.$('#restB').style.width = (left / r.total * 100) + '%';
  };
  Q.A.restAdd = el => { const r = Q._rest; if (!r) return; r.end += +el.dataset.n * 1000; r.total = Math.max(r.total, (r.end - Date.now()) / 1000); restTick(); };
  Q.A.restSkip = () => { Q._rest = null; restTick(); };

  /* finishing */
  Q.A.finishWorkout = () => {
    const a = Q.S.active, done = a.ex.reduce((s, e) => s + e.sets.filter(s => s.done).length, 0);
    if (!done) { Q.confirm('No sets are ticked yet. Finish anyway and discard this workout?', () => { Q.S.active = null; Q.save(); Q.A.hideWorkout(); }, 'Discard'); return; }
    const undone = a.ex.reduce((s, e) => s + e.sets.filter(s => !s.done).length, 0);
    if (undone) Q.confirm(`${undone} set${undone > 1 ? 's are' : ' is'} not ticked. They will be left out.`, finish, 'Finish');
    else finish();
  };
  Q.workoutLine = w => [`${w.sets} set${w.sets === 1 ? '' : 's'}`, w.vol ? Q.num(disp(w.vol), 0) + ' ' + U() : '', w.km ? Q.num(w.km, 1) + ' km' : '', (w.prs || []).length ? `${w.prs.length} record${w.prs.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(', ');
  const milestoneCount = () => Q.S.skills.reduce((s, sk) => s + (sk.auto ? Q.autoNodes(sk).filter(n => n.on && n.parent).length : 0), 0);
  const finish = () => {
    const a = Q.S.active, end = Date.now();
    const starsBefore = milestoneCount();
    const wk = { id: a.id, name: a.name.trim() || 'Workout', start: a.start, end, routineId: a.routineId, ex: a.ex.map(e => ({ exId: e.exId, sets: e.sets.filter(s => s.done).map(({ ph, ...s }) => s) })).filter(e => e.sets.length) };
    let vol = 0, sets = 0, km = 0, cardioMin = 0; const prs = [];
    for (const e of wk.ex) {
      const ex = Q.ex(e.exId), b = Q.bests(e.exId);
      let w = 0, e1 = 0, reps = 0, dist = 0, sec = 0;
      for (const s of e.sets) { sets++; if (ex.type === 'cardio') { dist += +s.km || 0; cardioMin += +s.min || 0; continue; } const ww = +s.w || 0, rr = +s.r || 0; if (!s.warm) vol += ww * rr; w = Math.max(w, rr > 0 ? ww : 0); e1 = Math.max(e1, e1rm(ww, rr)); reps = Math.max(reps, rr); sec = Math.max(sec, +s.sec || 0); }
      km += dist;
      if (b.n) {
        if (ex.type === 'w' && w > b.w) prs.push({ exId: e.exId, what: 'Heaviest', val: Q.wfmt(w) });
        else if (ex.type === 'w' && e1 > b.e1 + .01) prs.push({ exId: e.exId, what: 'Best est. 1RM', val: Q.wfmt(e1) });
        if (ex.type === 'bw' && reps > b.reps) prs.push({ exId: e.exId, what: 'Most reps', val: reps + ' reps' });
        if (ex.type === 'time' && sec > b.sec) prs.push({ exId: e.exId, what: 'Longest hold', val: sec + ' s' });
        if (ex.type === 'cardio' && dist > b.km) prs.push({ exId: e.exId, what: 'Furthest', val: Q.num(dist, 2) + ' km' });
      }
    }
    Object.assign(wk, { vol, sets, km, prs });
    Q.S.workouts.push(wk); Q.event({ kind: 'workout', icon: '🏋️', title: wk.name, detail: Q.workoutLine(wk), ref: wk.id, ts: end }); Q.S.active = null; Q._rest = null; Q.save();
    Q.A.hideWorkout();
    const liftSets = wk.ex.filter(e => Q.ex(e.exId).type !== 'cardio').reduce((s, e) => s + e.sets.length, 0);
    const strXP = liftSets ? 20 + liftSets * 5 + prs.filter(p => Q.ex(p.exId).type !== 'cardio').length * 15 : 0;
    const endXP = km || cardioMin ? Math.round(km * 10 + cardioMin) + prs.filter(p => Q.ex(p.exId).type === 'cardio').length * 15 : 0;
    if (strXP) Q.gain('str', strXP, wk.name, wk.id);
    if (endXP) setTimeout(() => Q.gain('end', endXP, wk.name + (km ? ' · ' + Q.num(km, 1) + ' km' : ''), wk.id), 400);
    const newStars = milestoneCount() - starsBefore;
    Q.sheet(`<div class="levelup"><h2>Workout complete</h2><p>${esc(wk.name)} · ${Q.dur((end - wk.start) / 60000)}</p>
      <div class="grid3"><div class="tile"><span class="lbl">Sets</span><span class="big num">${sets}</span></div><div class="tile"><span class="lbl">${km ? 'Distance' : 'Volume'}</span><span class="big num">${km ? Q.num(km, 1) : Q.num(disp(vol), 0)}</span><span class="small mute">${km ? 'km' : U()}</span></div><div class="tile"><span class="lbl">XP</span><span class="big num" style="color:var(--gold)">+${strXP + endXP}</span></div></div>
      ${prs.length ? `<div class="card" style="text-align:left"><h3>🏆 Personal records</h3>${prs.map(p => `<div class="li"><div class="grow"><b>${esc(Q.ex(p.exId).name)}</b><div class="small mute">${p.what}</div></div><b class="num" style="color:var(--gold)">${p.val}</b></div>`).join('')}</div>` : ''}
      ${newStars > 0 ? `<p style="color:var(--gold)">✦ ${newStars} new star${newStars > 1 ? 's' : ''} lit in your ${km && !liftSets ? 'Endurance' : 'Strength'} constellation.</p>` : ''}
      <div class="row end">${wk.routineId ? '' : '<button class="btn" data-a="saveAsRoutine" data-id="' + wk.id + '">Save as routine</button>'}<button class="btn primary" data-a="closeSheet">Done</button></div></div>`, { cls: 'center' });
    Q.render();
  };
  Q.A.saveAsRoutine = el => { const w = Q.S.workouts.find(w => w.id === el.dataset.id); Q.S.routines.push({ id: Q.uid(), name: w.name, ex: w.ex.map(e => ({ exId: e.exId, sets: e.sets.length })) }); Q.save(); Q.closeSheet(); Q.toast('Saved as a routine.'); Q.render(); };
  Q.A.showWorkout = el => {
    const w = Q.S.workouts.find(w => w.id === el.dataset.id); if (!w) return;
    Q.sheet(`<div class="sheethead"><div><h2>${esc(w.name)}</h2><div class="small mute">${Q.dayLabel(Q.key(new Date(w.end)))} · ${Q.hm(new Date(w.start))} · ${Q.dur((w.end - w.start) / 60000)}</div></div><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      ${w.ex.map(e => { const ex = Q.ex(e.exId); return `<div><b class="exname" data-a="exInfo" data-id="${e.exId}">${esc(ex.name)}</b>${e.sets.map((s, i) => `<div class="row between small" style="padding:3px 0"><span class="mute">${s.warm ? 'Warm-up' : 'Set ' + (i + 1)}</span><span class="num">${setLabel(ex.type, s)}${ex.type === 'w' && s.r ? ` <span class="dim">· 1RM ≈ ${Q.num(disp(e1rm(+s.w, +s.r)), 0)}</span>` : ''}</span></div>`).join('')}</div>`; }).join('')}
      ${(w.prs || []).length ? `<div class="small" style="color:var(--gold)">🏆 ${w.prs.map(p => esc(Q.ex(p.exId).name) + ': ' + p.what.toLowerCase() + ' ' + p.val).join(' · ')}</div>` : ''}
      <div class="row between"><button class="btn danger" data-a="delWorkout" data-id="${w.id}">Delete</button><button class="btn" data-a="saveAsRoutine" data-id="${w.id}">Save as routine</button></div>`);
  };
  Q.A.delWorkout = el => Q.confirm('Delete this workout and the XP it earned?', () => { const id = el.dataset.id; Q.S.workouts = Q.S.workouts.filter(w => w.id !== id); Q.revoke(id); Q.save(); Q.closeSheet(true); Q.render(); });

  /* ---------- exercise picker and library ---------- */
  Q.A.pickExercise = el => { Q._pickFor = el && el.dataset.for || 'workout'; exSheet(true); };
  Q.A.exLibrary = () => { exSheet(false); };
  const exSheet = pick => {
    Q._pick = pick;
    Q.sheet(`<div class="sheethead"><h2>${pick ? 'Add exercise' : 'Exercises'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="row nowrap"><input type="search" id="exQ" class="grow" placeholder="Search" data-in="exFilter" autocomplete="off"><button class="btn" data-a="newExercise">＋ New</button></div>
      <div class="exlib" id="exList"></div>`);
    Q.A.exFilter(Q.$('#exQ'));
  };
  Q.A.exFilter = el => {
    const q = (el.value || '').toLowerCase(), list = Q.S.exercises.filter(e => e.name.toLowerCase().includes(q));
    Q.$('#exList').innerHTML = CATS.map(c => { const l = list.filter(e => (e.cat || 'Other') === c); return l.length ? `<div class="cat">${c}</div><div class="list">${l.map(e => { const b = Q.bests(e.id); return `<div class="li tap" data-a="${Q._pick ? 'exAdd' : 'exInfo'}" data-id="${e.id}"><div class="grow"><div><b>${esc(e.name)}</b></div><div class="tiny mute">${TYPES[e.type]}${b.n ? ' · ' + (e.type === 'w' ? 'best ' + Q.wfmt(b.w) : e.type === 'cardio' ? 'best ' + Q.num(b.km, 2) + ' km' : e.type === 'time' ? 'best ' + b.sec + ' s' : 'best ' + b.reps + ' reps') : ''}</div></div><span class="mute">${Q._pick ? '＋' : '›'}</span></div>`; }).join('')}</div>` : ''; }).join('') || '<div class="empty">No exercise by that name. Tap ＋ New to add it.</div>';
  };
  Q.A.exAdd = el => {
    const id = el.dataset.id, ty = Q.ex(id).type, prev = prevSets(id);
    if (Q._pickFor === 'routine') { Q._r.ex.push({ exId: id, sets: 3 }); Q.closeSheet(); rBody(); return; }
    const n = Math.max(1, Math.min(prev.length || (ty === 'cardio' ? 1 : 3), 6));
    Q.S.active.ex.push({ exId: id, sets: [...Array(n)].map(() => newSet(ty)) });
    Q.save(); Q.closeSheet(); drawWorkout();
    setTimeout(() => { const ov = Q.$('#overlay'); ov.scrollTop = ov.scrollHeight; }, 50);
  };
  Q.A.newExercise = () => {
    Q.sheet(`<div class="sheethead"><h2>New exercise</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <label class="field"><span>Name</span><input type="text" id="nxName" placeholder="e.g. Bulgarian Split Squat" autofocus></label>
      <div class="grid2"><label class="field"><span>Body part</span><select id="nxCat">${CATS.map(c => `<option>${c}</option>`).join('')}</select></label>
      <label class="field"><span>Logged as</span><select id="nxType">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label></div>
      <div class="row end"><button class="btn" data-a="closeSheet">Cancel</button><button class="btn primary" data-a="nxSave">Add exercise</button></div>`);
  };
  Q.A.nxSave = () => {
    const name = Q.$('#nxName').value.trim(); if (!name) return Q.toast('Name the exercise first.');
    const ex = { id: Q.uid(), name, cat: Q.$('#nxCat').value, type: Q.$('#nxType').value, custom: 1 };
    Q.S.exercises.push(ex); Q.save(); Q.closeSheet();
    const q = Q.$('#exQ'); if (q) { q.value = name; Q.A.exFilter(q); }
  };
  Q.A.exInfo = el => {
    const ex = Q.ex(el.dataset.id), b = Q.bests(ex.id), hist = [];
    for (const w of Q.S.workouts) { const e = w.ex.find(e => e.exId === ex.id); if (!e) continue; let v = 0; for (const s of e.sets) v = Math.max(v, ex.type === 'w' ? e1rm(+s.w || 0, +s.r || 0) : ex.type === 'bw' ? +s.r || 0 : ex.type === 'time' ? +s.sec || 0 : +s.km || 0); hist.push({ t: w.end, v, e }); }
    const metric = ex.type === 'w' ? 'Estimated 1-rep max' : ex.type === 'bw' ? 'Most reps in a set' : ex.type === 'time' ? 'Longest hold (s)' : 'Distance (km)';
    let chart = '<div class="empty">Log this exercise to see your progress chart.</div>';
    if (hist.length) {
      const W = 320, H = 130, L = 30, vs = hist.map(h => ex.type === 'w' ? disp(h.v) : h.v), mx = Math.max(...vs) * 1.1 || 1, mn = Math.min(...vs) * .85;
      const x = i => hist.length === 1 ? W / 2 : L + i * (W - L - 8) / (hist.length - 1), y = v => 10 + (1 - (v - mn) / (mx - mn || 1)) * (H - 30);
      chart = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${metric} over time"><line x1="${L}" x2="${W}" y1="${H - 20}" y2="${H - 20}" stroke="var(--line)"/>
        <text x="2" y="${y(Math.max(...vs)) + 4}">${Q.num(Math.max(...vs), 0)}</text>
        <path d="${vs.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('')}" fill="none" stroke="var(--violet)" stroke-width="2"/>
        ${vs.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="var(--gold)"/>`).join('')}
        <text x="${L}" y="${H - 4}">${Q.dayLabel(Q.key(new Date(hist[0].t)))}</text><text x="${W - 4}" y="${H - 4}" text-anchor="end">${Q.dayLabel(Q.key(new Date(hist[hist.length - 1].t)))}</text></svg>`;
    }
    Q.sheet(`<div class="sheethead"><div><h2>${esc(ex.name)}</h2><div class="small mute">${ex.cat} · ${TYPES[ex.type]}</div></div><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="grid3">${ex.type === 'w' ? `<div class="tile"><span class="lbl">Heaviest</span><span class="big num">${Q.num(disp(b.w))}</span><span class="small mute">${U()}</span></div><div class="tile"><span class="lbl">Est. 1RM</span><span class="big num">${Q.num(disp(b.e1), 0)}</span><span class="small mute">${U()}</span></div>` : ex.type === 'cardio' ? `<div class="tile"><span class="lbl">Furthest</span><span class="big num">${Q.num(b.km, 2)}</span><span class="small mute">km</span></div><div class="tile"><span class="lbl">Longest</span><span class="big num">${b.min}</span><span class="small mute">min</span></div>` : ex.type === 'time' ? `<div class="tile"><span class="lbl">Longest</span><span class="big num">${b.sec}</span><span class="small mute">seconds</span></div><div class="tile"><span class="lbl"></span></div>` : `<div class="tile"><span class="lbl">Most reps</span><span class="big num">${b.reps}</span><span class="small mute">in one set</span></div><div class="tile"><span class="lbl">Added weight</span><span class="big num">${Q.num(disp(b.w))}</span><span class="small mute">${U()}</span></div>`}
        <div class="tile"><span class="lbl">Sessions</span><span class="big num">${b.n}</span></div></div>
      <div class="card"><h3 style="margin-bottom:6px">${metric}</h3>${chart}</div>
      ${hist.length ? `<div><h3>Recent</h3>${hist.slice(-6).reverse().map(h => `<div class="row between small" style="padding:4px 0;border-bottom:1px solid var(--line)"><span class="mute">${Q.dayLabel(Q.key(new Date(h.t)))}</span><span class="num">${h.e.sets.map(s => setLabel(ex.type, s)).join(', ')}</span></div>`).join('')}</div>` : ''}
      ${ex.custom ? `<button class="btn danger" data-a="delExercise" data-id="${ex.id}">Delete exercise</button>` : ''}`);
  };
  Q.A.delExercise = el => Q.confirm('Delete this exercise? Past workouts keep their sets.', () => { Q.S.exercises = Q.S.exercises.filter(e => e.id !== el.dataset.id); Q.save(); Q.closeSheet(true); Q.render(); });

  /* ---------- routine editor ---------- */
  Q.A.editRoutine = el => {
    const r = el && el.dataset.id ? JSON.parse(JSON.stringify(Q.S.routines.find(r => r.id === el.dataset.id))) : { id: '', name: '', ex: [] };
    Q._r = r;
    Q.sheet(`<div class="sheethead"><h2>${r.id ? 'Edit routine' : 'New routine'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div><div id="rBody" class="stack"></div>`);
    rBody();
  };
  const rBody = () => {
    const r = Q._r;
    Q.$('#rBody').innerHTML = `<label class="field"><span>Name</span><input type="text" id="rName" value="${esc(r.name)}" placeholder="e.g. Upper body" data-in="rName"></label>
      <div class="list">${r.ex.map((e, i) => `<div class="li"><div class="grow"><b>${esc(Q.ex(e.exId).name)}</b></div><button class="btn small" data-a="rSets" data-i="${i}" data-n="-1" aria-label="Fewer sets">−</button><span class="num" style="min-width:52px;text-align:center">${e.sets} set${e.sets > 1 ? 's' : ''}</span><button class="btn small" data-a="rSets" data-i="${i}" data-n="1" aria-label="More sets">＋</button><button class="btn small ghost" data-a="rDel" data-i="${i}" aria-label="Remove">✕</button></div>`).join('') || '<div class="empty">No exercises yet.</div>'}</div>
      <button class="btn" data-a="pickExercise" data-for="routine">＋ Add exercise</button>
      <div class="row between">${r.id ? '<button class="btn danger" data-a="rDelete">Delete</button>' : '<span></span>'}<div class="row"><button class="btn" data-a="closeSheet">Cancel</button><button class="btn primary" data-a="rSave">Save</button></div></div>`;
  };
  Q.A.rName = el => { Q._r.name = el.value; };
  Q.A.rSets = el => { const e = Q._r.ex[+el.dataset.i]; e.sets = Q.clamp(e.sets + +el.dataset.n, 1, 10); rBody(); };
  Q.A.rDel = el => { Q._r.ex.splice(+el.dataset.i, 1); rBody(); };
  Q.A.rSave = () => {
    const r = Q._r; r.name = r.name.trim(); if (!r.name) return Q.toast('Name the routine first.'); if (!r.ex.length) return Q.toast('Add at least one exercise.');
    if (r.id) Q.S.routines[Q.S.routines.findIndex(x => x.id === r.id)] = r; else { r.id = Q.uid(); Q.S.routines.push(r); }
    Q.save(); Q.closeSheet(); Q.render();
  };
  Q.A.rDelete = () => Q.confirm('Delete this routine?', () => { Q.S.routines = Q.S.routines.filter(x => x.id !== Q._r.id); Q.save(); Q.closeSheet(true); Q.render(); });
})();
