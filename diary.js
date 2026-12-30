/* Diary: mood check-ins with activities (in the style of Daylio) and a journal with prompts. */
'use strict';
(() => {
  const { esc } = Q;
  Q.MOODS = [{ name: 'Awful', c: '#e8776a' }, { name: 'Bad', c: '#f0a656' }, { name: 'Meh', c: '#c9c7a5' }, { name: 'Good', c: '#7cc879' }, { name: 'Rad', c: '#4fc1b0' }];
  const ROWS = [[4, 7], [2, 9], [1, 10], [1, 10], [0, 11], [0, 11], [0, 11], [0, 11], [1, 10], [1, 10], [2, 9], [4, 7]];
  const MOUTH = { 5: [[3, 7, 6], [4, 8, 4]], 4: [[3, 7, 1], [8, 7, 1], [4, 8, 4]], 3: [[4, 8, 4]], 2: [[4, 7, 4], [3, 8, 1], [8, 8, 1]], 1: [[4, 7, 4], [3, 8, 1], [8, 8, 1]] };
  // Mood faces come in both art styles too.
  const animeFace = (m, size) => {
    const c = Q.MOODS[m - 1].c, k = '#2b2038', eyes = m === 5 ? '<path d="M13 21q4-5 7 0M28 21q4-5 7 0" stroke="#2b2038" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : `<ellipse cx="17" cy="21" rx="2.9" ry="4" fill="${k}"/><ellipse cx="31" cy="21" rx="2.9" ry="4" fill="${k}"/><circle cx="16" cy="19.4" r="1.2" fill="#fff"/><circle cx="30" cy="19.4" r="1.2" fill="#fff"/>`;
    const mouth = ['<path d="M18 34q6-6 12 0" stroke="#2b2038" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M35 24q3 5 0 7-3-2 0-7z" fill="#8fd4ff" stroke="#3f7fc4"/><path d="M12 14l7 2M36 14l-7 2" stroke="#2b2038" stroke-width="2" stroke-linecap="round"/>', '<path d="M18 33q6-4 12 0" stroke="#2b2038" stroke-width="2.2" fill="none" stroke-linecap="round"/>', '<path d="M18 32h12" stroke="#2b2038" stroke-width="2.2" stroke-linecap="round"/>', '<path d="M17 30q7 6 14 0" stroke="#2b2038" stroke-width="2.2" fill="none" stroke-linecap="round"/>', '<path d="M15 28q9 13 18 0z" fill="#b0405a" stroke="#2b2038" stroke-width="2" stroke-linejoin="round"/>'][m - 1];
    return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-label="${Q.MOODS[m - 1].name}"><circle cx="24" cy="24" r="20" fill="${c}" stroke="${k}" stroke-width="2.2"/><path d="M9 19a16 16 0 0 1 11-10" stroke="#fff" stroke-width="3.4" opacity=".5" fill="none" stroke-linecap="round"/><ellipse cx="11.5" cy="28" rx="3" ry="1.8" fill="#ff5a7a" opacity=".4"/><ellipse cx="36.5" cy="28" rx="3" ry="1.8" fill="#ff5a7a" opacity=".4"/>${eyes}${mouth}</svg>`.replace(/(\.\d)00/g, '$1');
  };
  Q.faceSVG = (m, size = 40) => {
    if (Q.S.profile.art === 'anime') return animeFace(m, size);
    const c = Q.MOODS[m - 1].c, ink = '#25202e';
    let r = ROWS.map(([a, b], y) => `<rect x="${a}" y="${y}" width="${b - a + 1}" height="1" fill="${c}"/>`).join('');
    r += `<rect x="2" y="2" width="2" height="1" fill="#fff" opacity=".35"/>`;
    r += `<rect x="4" y="4" width="1" height="2" fill="${ink}"/><rect x="7" y="4" width="1" height="2" fill="${ink}"/>`;
    if (m === 5) r += `<rect x="3" y="3" width="2" height="1" fill="${ink}"/><rect x="7" y="3" width="2" height="1" fill="${ink}"/>`;
    if (m === 1) r += `<rect x="3" y="3" width="1" height="1" fill="${ink}"/><rect x="8" y="3" width="1" height="1" fill="${ink}"/><rect x="9" y="6" width="1" height="2" fill="#7fc4ff"/>`;
    for (const [x, y, w] of MOUTH[m]) r += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${ink}"/>`;
    return `<svg viewBox="0 0 12 12" width="${size}" height="${size}" shape-rendering="crispEdges" aria-label="${Q.MOODS[m - 1].name}">${r}</svg>`;
  };
  const PROMPTS = ['What went well today?', 'What is taking up space in your head?', 'What did you learn today?', 'Who made today better, and how?', 'What would make tomorrow great?', 'Three small things you are grateful for.', 'What drained your energy? What gave it back?', 'Describe today in five words.', 'What are you putting off, and why?', 'What did your body need today?', 'What surprised you?', 'What would you tell yourself from a year ago?', 'What are you proud of this week?', 'Where did you feel most like yourself today?'];
  const dayOf = e => Q.key(new Date(e.ts));
  // What the app wrote down for you on a day: finished quests, plans, workouts, sessions, meditation and habits.
  Q.autoLog = k => { if (!Q.S.profile.autoDiary) return ''; const l = Q.S.events.filter(e => Q.key(new Date(e.ts)) === k).sort((a, b) => a.ts - b.ts); if (!l.length) return ''; const row = e => { const x = Q.xpFor(e.ref); return `<div class="auto" ${e.kind === 'workout' ? `data-a="showWorkout" data-id="${e.ref}"` : ''}><span class="num atime">${Q.hm(new Date(e.ts))}</span><span class="aicon">${e.icon}</span><div class="grow"><b>${Q.esc(e.title)}</b>${e.detail ? `<span class="mute">${Q.esc(e.detail)}</span>` : ''}</div>${x ? `<span class="small num mute">+${x} XP</span>` : ''}</div>`; }; return `<div class="autolog">${l.slice(0, 5).map(row).join('')}${l.length > 5 ? `<details><summary>${l.length - 5} more</summary>${l.slice(5).map(row).join('')}</details>` : ''}</div>`; };
  const localDT = ts => { const d = new Date(ts); return Q.key(d) + 'T' + Q.hm(d); };

  /* ---------- check-in sheet ---------- */
  Q.A.checkIn = el => {
    Q.closeSheet(true);
    let ts = Date.now();
    if (el && el.dataset.day && el.dataset.day !== Q.today()) { const d = Q.parseKey(el.dataset.day); d.setHours(20, 0); ts = d.getTime(); }
    entrySheet({ id: '', ts, mood: 0, acts: [], people: [], files: [], title: '', text: '', prompt: PROMPTS[Math.floor(Math.random() * PROMPTS.length)] });
  };
  Q.A.editEntry = el => { const e = Q.S.entries.find(e => e.id === el.dataset.id); if (e) { Q.closeSheet(true); entrySheet(JSON.parse(JSON.stringify(e))); } };
  const entrySheet = e => {
    e.people = e.people || []; e.files = e.files || [];
    Q._e = e; Q._eAdded = []; Q._eRemoved = []; Q._eSaved = false;
    Q.sheet(`<div class="sheethead"><h2>${e.id ? 'Edit entry' : 'How are you?'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div><div id="eBody" class="stack" style="gap:16px"></div>`, {
      onClose: () => { if (!Q._eSaved) Q._eAdded.forEach(id => Q.media.del(id)); else Q._eRemoved.forEach(id => Q.media.del(id)); }
    });
    eBody();
  };
  const eBody = () => {
    const e = Q._e, groups = {};
    Q.S.acts.forEach(a => (groups[a.group] = groups[a.group] || []).push(a));
    Q.$('#eBody').innerHTML = `
      <div class="faces">${[5, 4, 3, 2, 1].map(m => `<button class="face ${e.mood === m ? 'on' : ''}" style="--c:${Q.MOODS[m - 1].c}" data-a="eMood" data-v="${m}">${Q.faceSVG(m, 46)}${Q.MOODS[m - 1].name}</button>`).join('')}</div>
      <label class="field"><span>When</span><input type="datetime-local" id="eWhen" value="${localDT(e.ts)}" style="width:100%;background:var(--bg2);border:1px solid var(--line);border-radius:11px;padding:9px 12px"></label>
      <div class="field"><span>What have you been up to?</span>${Object.entries(groups).map(([g, list]) => `<div class="eyebrow" style="font-size:10.5px;margin-top:4px">${esc(g)}</div><div class="chips">${list.map(a => `<button class="chip ${e.acts.includes(a.id) ? 'on' : ''}" data-a="eAct" data-id="${a.id}">${a.icon} ${esc(a.name)}</button>`).join('')}</div>`).join('')}</div>
      <div class="field"><span>Who were you with?</span>${Q.peoplePicker(e.people, 'ePerson')}</div>
      <div class="field"><span>Journal</span><input type="text" id="eTitle" value="${esc(e.title)}" placeholder="Title (optional)">
        <div class="row nowrap"><div class="prompt grow">${esc(e.prompt || '')}</div><button class="btn small ghost" data-a="ePrompt" title="Another prompt">↻ Prompt</button></div>
        <textarea id="eText" placeholder="Write as much or as little as you like…">${esc(e.text)}</textarea></div>
      ${Q.moralPicker(e.moral, 'eMoralOn', 'eMoral')}
      <div class="field"><span>Photos & files</span>${Q.mediaGrid(e.files, { remove: 'eRmFile' })}${Q.addButtons('eFiles')}</div>
      <p class="small mute" style="margin:0">A check-in earns 5 Mind XP. Writing a proper journal entry earns up to 20 more.</p>
      <div class="row between">${e.id ? '<button class="btn danger" data-a="eDelete">Delete</button>' : '<span></span>'}<div class="row"><button class="btn" data-a="closeSheet">Cancel</button><button class="btn primary" data-a="eSave">Save</button></div></div>`;
  };
  const keep = () => { const e = Q._e; e.title = Q.$('#eTitle').value; e.text = Q.$('#eText').value; const w = Q.$('#eWhen').value; if (w) e.ts = new Date(w).getTime(); };
  Q.A.ePerson = el => { keep(); Q.togglePick(Q._e.people, el.dataset.id); eBody(); };
  Q.A.eFiles = async el => { keep(); const add = await Q.addFiles(el.files); Q._e.files.push(...add); Q._eAdded.push(...add.map(f => f.id)); eBody(); };
  Q.A.eRmFile = el => { keep(); const id = el.dataset.id; Q._e.files = Q._e.files.filter(f => f.id !== id); Q._eRemoved.push(id); eBody(); };
  Q.A.eMoralOn = () => { keep(); Q._e.moral = Q._e.moral ? 0 : 3; eBody(); };
  Q.A.eMoral = el => { keep(); Q._e.moral = +el.dataset.v; eBody(); };
  Q.A.eMood = el => { keep(); Q._e.mood = +el.dataset.v; eBody(); };
  Q.A.eAct = el => { const a = Q._e.acts, id = el.dataset.id, i = a.indexOf(id); if (i < 0) a.push(id); else a.splice(i, 1); el.classList.toggle('on'); };
  Q.A.ePrompt = () => { keep(); const e = Q._e; let p; do p = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]; while (p === e.prompt); e.prompt = p; eBody(); };
  Q.A.eSave = () => {
    keep(); const e = Q._e;
    if (!e.mood && !e.moral && !e.text.trim() && !e.title.trim() && !e.files.length) { Q.toast('Pick a mood, write something or add a photo first.'); return; }
    Q._eSaved = true;
    const isNew = !e.id;
    if (isNew) { e.id = Q.uid(); Q.S.entries.push(e); } else { const i = Q.S.entries.findIndex(x => x.id === e.id); Q.S.entries[i] = e; }
    Q.S.entries.sort((a, b) => a.ts - b.ts);
    Q.save(); Q.closeSheet();
    if (isNew) {
      if (e.mood) Q.gain('mind', 5, 'Checked in: ' + Q.MOODS[e.mood - 1].name, e.id);
      const words = e.text.trim().split(/\s+/).filter(Boolean).length;
      if (words >= 15) setTimeout(() => Q.gain('mind', Math.min(20, 8 + Math.floor(words / 25) * 2), 'Journal: ' + (e.title.trim() || words + ' words'), e.id), 500);
      if (e.acts.includes('gym') || e.acts.includes('run')) { /* workouts earn their own XP in Train */ }
    }
    Q.render();
  };
  Q.A.eDelete = () => Q.confirm('Delete this entry and its photos?', () => { const id = Q._e.id; (Q.S.entries.find(x => x.id === id)?.files || []).forEach(f => Q.media.del(f.id)); Q.S.entries = Q.S.entries.filter(x => x.id !== id); Q.revoke(id); Q.save(); Q.closeSheet(true); Q.render(); });

  /* ---------- diary view ---------- */
  Q.diaryMonth = null;
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
  Q.moodByDay = () => { const m = {}; for (const e of Q.S.entries) if (e.mood) (m[dayOf(e)] = m[dayOf(e)] || []).push(e.mood); return m; };
  const streak = () => { const days = new Set(Q.S.entries.map(dayOf)); let k = Q.today(), n = 0; if (!days.has(k)) k = Q.addDays(k, -1); while (days.has(k)) { n++; k = Q.addDays(k, -1); } return n; };
  Q.views.diary = {
    render(root) {
      const now = new Date();
      const ym = Q.diaryMonth || (Q.diaryMonth = [now.getFullYear(), now.getMonth()]);
      const [y, mo] = ym, first = new Date(y, mo, 1), nDays = new Date(y, mo + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
      const byDay = Q.moodByDay(), today = Q.today();
      const inMonth = Q.S.entries.filter(e => { const d = new Date(e.ts); return d.getFullYear() === y && d.getMonth() === mo; }).sort((a, b) => b.ts - a.ts);
      const moodsMonth = inMonth.filter(e => e.mood).map(e => e.mood);
      let cal = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(h => `<div class="h">${h}</div>`).join('') + '<div class="c x"></div>'.repeat(lead);
      for (let d = 1; d <= nDays; d++) { const k = Q.key(new Date(y, mo, d)), ms = byDay[k], a = ms ? Math.round(avg(ms)) : 0; cal += `<button class="c ${a ? 'm' : ''} ${k === today ? 't' : ''}" style="${a ? 'background:' + Q.MOODS[a - 1].c : ''}" data-a="diaryDay" data-k="${k}" aria-label="${k}">${d}</button>`; }
      // 30-day chart
      const pts = []; for (let i = 29; i >= 0; i--) { const k = Q.addDays(today, -i), ms = byDay[k]; pts.push(ms ? avg(ms) : null); }
      const W = 320, H = 120, L = 22, B = 16, x = i => L + i * (W - L - 6) / 29, yv = v => 6 + (5 - v) * (H - B - 12) / 4;
      let path = '', pen = false; pts.forEach((v, i) => { if (v == null) { pen = false; return; } path += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + yv(v).toFixed(1); pen = true; });
      const chart = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mood over the last 30 days">${[1, 2, 3, 4, 5].map(v => `<line x1="${L}" x2="${W - 4}" y1="${yv(v)}" y2="${yv(v)}" stroke="var(--line)" stroke-dasharray="${v === 3 ? '' : '2 4'}"/><rect x="2" y="${yv(v) - 5}" width="10" height="10" rx="3" fill="${Q.MOODS[v - 1].c}"/>`).join('')}
        <path d="${path}" fill="none" stroke="var(--violet)" stroke-width="2" stroke-linejoin="round"/>${pts.map((v, i) => v == null ? '' : `<circle cx="${x(i)}" cy="${yv(v)}" r="3.2" fill="${Q.MOODS[Math.round(v) - 1].c}" stroke="var(--card)" stroke-width="1.5"/>`).join('')}
        <text x="${L}" y="${H - 2}">30 days ago</text><text x="${W - 4}" y="${H - 2}" text-anchor="end">Today</text></svg>`;
      // what lifts your mood
      const all = Q.S.entries.filter(e => e.mood), base = avg(all.map(e => e.mood));
      const ins = [...Q.S.acts.map(a => { const w = all.filter(e => e.acts.includes(a.id)); return { a, n: w.length, d: avg(w.map(e => e.mood)) - base }; }),
        ...Q.S.people.map(p => { const w = all.filter(e => (e.people || []).includes(p.id)); return { a: { icon: Q.face(p.look, 20, p.id), name: 'With ' + p.name }, n: w.length, d: avg(w.map(e => e.mood)) - base }; })].filter(r => r.n >= 2).sort((p, q) => Math.abs(q.d) - Math.abs(p.d)).slice(0, 6);
      const photos = Q.S.entries.slice().sort((a, b) => b.ts - a.ts).flatMap(e => (e.files || []).filter(f => /^(image|video)\//.test(f.type))).slice(0, 8);
      let groups = '', lastDay = '';
      const dset = new Set(inMonth.map(dayOf)); if (Q.S.profile.autoDiary) for (const e of Q.S.events) { const d = new Date(e.ts); if (d.getFullYear() === y && d.getMonth() === mo) dset.add(Q.key(d)); }
      for (const k of [...dset].sort().reverse()) groups += `<section class="dgroup"><div class="daygroup">${Q.dayLabel(k)}</div>${inMonth.filter(e => dayOf(e) === k).map(entryRow).join('')}${Q.autoLog(k)}</section>`; void lastDay;
      root.innerHTML = `<div class="wrap">
        <div class="viewhead"><div><h1>${Q.MON[mo]} ${y}</h1></div>
          <div class="row nowrap"><button class="iconbtn" data-a="diaryShift" data-n="-1" aria-label="Previous month">‹</button><button class="iconbtn" data-a="diaryShift" data-n="1" aria-label="Next month">›</button></div></div>
        <div class="cols"><div class="stack dfirst"><div class="card"><h2>Entries</h2>${groups || `<div class="empty">No entries in ${Q.MON[mo]}. Tap ＋ to check in.</div>`}</div></div><div class="stack">
        <div class="grid3"><div class="tile"><span class="lbl">Average</span><span class="big">${moodsMonth.length ? Q.faceSVG(Math.round(avg(moodsMonth)), 26) : '—'}</span><span class="small mute">${moodsMonth.length ? avg(moodsMonth).toFixed(1) + ' of 5' : 'No moods yet'}</span></div>
          ${Q.S.profile.gentle ? `<div class="tile"><span class="lbl">Days written</span><span class="big num">${new Set(inMonth.map(dayOf)).size}</span><span class="small mute">this month</span></div>` : `<div class="tile"><span class="lbl">Streak</span><span class="big num">${streak()}</span><span class="small mute">days in a row</span></div>`}
          <div class="tile"><span class="lbl">Entries</span><span class="big num">${inMonth.length}</span><span class="small mute">this month</span></div></div>
        ${photos.length ? `<div class="card"><div class="cardhead"><h2>Memories</h2><span class="small mute">latest photos</span></div>${Q.mediaGrid(photos, { cls: 'strip' })}</div>` : ''}
        <div class="card"><h2>Mood by day</h2><div class="cal">${cal}</div></div>
        <div class="card"><h2>Last 30 days</h2>${all.length ? chart : '<div class="empty">Check in a few times and your mood line appears here.</div>'}</div>
        <div class="card"><h2>What moves your mood</h2>${ins.length ? ins.map(r => `<div class="insight"><span style="font-size:18px">${r.a.icon}</span><span>${esc(r.a.name)} <span class="tiny mute">· ${r.n} entries</span></span><b class="num ${r.d >= 0 ? 'up' : 'down'}">${r.d >= 0 ? '▲ +' : '▼ '}${r.d.toFixed(1)}</b></div>`).join('') : '<div class="empty">After a few check-ins with activities, you will see which ones lift or lower your mood.</div>'}</div></div></div>
      </div><button class="fab" data-a="checkIn" aria-label="New check-in">＋</button>`;
    }
  };
  const entryRow = e => {
    const acts = e.acts.map(id => Q.S.acts.find(a => a.id === id)).filter(Boolean);
    return `<div class="entry" data-a="editEntry" data-id="${e.id}"><div class="mface">${e.mood ? Q.faceSVG(e.mood, 40) : '<span style="font-size:28px">📝</span>'}</div><div style="min-width:0">
      <div class="row between"><b style="color:${e.mood ? `color-mix(in srgb, ${Q.MOODS[e.mood - 1].c} 55%, var(--fg))` : 'var(--fg)'}">${e.mood ? Q.MOODS[e.mood - 1].name : 'Journal'}${e.title ? ' · <span style="color:var(--fg)">' + esc(e.title) + '</span>' : ''}</b><span class="row nowrap" style="gap:6px">${e.moral ? `<span title="${Q.MORALS[e.moral - 1].name}">${Q.moralSVG(e.moral, 24)}</span>` : ''}<span class="small mute num">${Q.hm(new Date(e.ts))}</span></span></div>
      ${acts.length || (e.people || []).length ? `<div class="acts">${(e.people || []).map(Q.person).filter(Boolean).map(p => `<span class="tag">${Q.face(p.look, 14, p.id)} ${esc(p.name)}</span>`).join('')}${acts.map(a => `<span class="tag">${a.icon} ${esc(a.name)}</span>`).join('')}</div>` : ''}
      ${e.text ? `<div class="txt">${esc(e.text.length > 280 ? e.text.slice(0, 280) + '…' : e.text)}</div>` : ''}${(e.files || []).length ? Q.mediaGrid(e.files, { max: 4, cls: 'small' }) : ''}</div></div>`;
  };
  Q.A.diaryShift = el => { let [y, m] = Q.diaryMonth; m += +el.dataset.n; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } Q.diaryMonth = [y, m]; Q.render(); };
  Q.A.diaryDay = el => {
    const k = el.dataset.k, list = Q.S.entries.filter(e => dayOf(e) === k);
    Q.sheet(`<div class="sheethead"><h2>${Q.dayLabel(k)}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      ${list.length ? list.map(entryRow).join('') : Q.autoLog(k) ? '' : '<div class="empty">No entries on this day.</div>'}${Q.autoLog(k)}
      <button class="btn primary" data-a="checkIn" data-day="${k}">＋ Add an entry for this day</button>`);
  };
})();
