/* Quests: a to-do list kept like the quest log of a game. Objectives, difficulty, XP, a clock you can bet against, and a board of dares. */
'use strict';
(() => {
  const { esc } = Q;
  Q.DIFF = [{ n: 'Easy', x: 10, c: '#6fbf7a' }, { n: 'Fair', x: 25, c: '#4fa8e0' }, { n: 'Tough', x: 60, c: '#e08a3a' }, { n: 'Legendary', x: 140, c: '#a56be8' }];
  Q.QTYPE = [['main', 'Main quest', '⚔️'], ['side', 'Side quest', '🧭'], ['errand', 'Errand', '🪙']];
  Q.sampleQuests = () => [{ id: 'q-start', title: 'Set up camp', icon: '⛺', type: 'main', diff: 0, skill: '', notes: '', status: 'active', tracked: true, ts: Date.now(), subs: [{ id: 'a', t: 'Make your avatar look like you', done: 0 }, { id: 'b', t: 'Flip between 8-bit and anime', done: 0 }, { id: 'c', t: 'Add a person or a pet', done: 0 }] }];
  // title, icon, difficulty, skill, minutes on the clock
  const DARES = [['Clear one surface you can see from here', '🧹', 0, '', 10], ['Outrun a playlist: move for three songs straight', '🏃', 1, 'end', 12], ['Beat the kettle: tidy until it boils', '☕', 0, '', 4], ['Write 100 words before the clock does', '✍️', 1, 'sch', 10], ['Explain something hard in five sentences', '🧠', 1, 'sch', 10], ['Do the thing you have dodged longest. Only its first two minutes', '🐉', 2, '', 5], ['Hold a plank longer than last time', '🧱', 1, 'str', 5], ['Cook something you have never made', '🍳', 2, 'nut', 60], ['Send the message you keep rewriting', '📨', 1, 'soc', 5], ['Walk somewhere new and come back with one photo', '📸', 1, 'end', 40], ['Read ten pages without looking at your phone', '📖', 1, 'sch', 25], ['Fix one tiny broken thing', '🔧', 1, '', 20], ['Sketch whatever is on your left', '✏️', 0, 'ani', 8], ['Delete 50 photos you do not need', '🗑️', 0, '', 10], ['Make someone laugh today', '😄', 1, 'soc', 0], ['Empty the bag, drawer or pocket of doom', '🎒', 1, '', 15], ['Sit in silence for five minutes. Really', '🧘', 1, 'mind', 6], ['Learn one card trick, chord or word in a new language', '🃏', 1, '', 20], ['Drink a glass of water like it is a speedrun you should not rush', '💧', 0, 'nut', 0], ['Ship something small and unfinished', '🚀', 2, 'code', 45], ['Stretch every muscle you can name', '🤸', 0, 'end', 10], ['Beat your own best on one exercise', '🏆', 2, 'str', 0], ['Turn one no into a maybe', '🎲', 2, 'mind', 0], ['Clean the thing nobody else would notice', '✨', 1, '', 15], ['Finish one thing that is 90% done', '🏁', 2, '', 30], ['Go outside before the song ends', '🚪', 0, 'end', 4], ['Do tomorrow-you one favour', '🎁', 0, '', 10], ['Name three things you did well this week, out loud', '🗣️', 0, 'mind', 3], ['Tackle your ugliest inbox or tab pile', '📬', 2, '', 25], ['Do the washing-up in under eight minutes', '🫧', 1, '', 8]];
  const byId = id => Q.S.quests.find(q => q.id === id);
  const left = q => q.subs.filter(s => !s.done).length;
  const share = q => q.subs.length ? Math.max(1, Math.round(Q.DIFF[q.diff].x * .5 / q.subs.length)) : 0;
  const prize = q => Q.DIFF[q.diff].x - share(q) * q.subs.length;
  Q.tracked = () => Q.S.quests.find(q => q.status === 'active' && q.tracked) || null;
  const shelfOk = q => q.status === 'active' && !(q.rest && q.rest === Q.today());
  const clockLeft = q => q.clock && q.clock.start ? q.clock.mins * 60 - (Date.now() - q.clock.start) / 1000 : null;

  const stars = d => `<span class="qdiff" style="--c:${Q.DIFF[d].c}">${Q.DIFF[d].n}</span>`;
  Q.questCard = (q, big) => {
    const done = q.status === 'done', n = q.subs.length, k = q.subs.filter(s => s.done).length, cl = clockLeft(q), ty = Q.QTYPE.find(t => t[0] === q.type) || Q.QTYPE[1];
    return `<article class="card quest ${big ? 'big' : ''} ${done ? 'isdone' : ''}" style="--c:${Q.DIFF[q.diff].c}"><div class="row nowrap qhead"><button class="check" data-a="qDone" data-id="${q.id}" aria-label="${done ? 'Reopen' : 'Complete'} ${esc(q.title)}">${done ? '✓' : ''}</button><div class="grow tap" data-a="qEdit" data-id="${q.id}"><div class="qtitle">${q.icon} ${esc(q.title)}</div><div class="qmeta">${ty[1]} ${stars(q.diff)} <span class="num">${Q.DIFF[q.diff].x} XP</span></div></div>
      ${done ? '' : `<button class="iconbtn ghosty" data-a="qMenu" data-id="${q.id}" aria-label="More">⋯</button>`}</div>
      ${n && !done ? `<div class="qpips" aria-label="${k} of ${n} objectives">${q.subs.map(s => `<i class="${s.done ? 'on' : ''}"></i>`).join('')}</div><div class="qsubs">${(big ? q.subs : q.subs.slice(0, 4)).map(s => `<button class="qsub ${s.done ? 'on' : ''}" data-a="qSub" data-id="${q.id}" data-s="${s.id}"><i>${s.done ? '✓' : ''}</i><span>${esc(s.t)}</span></button>`).join('')}${!big && n > 4 ? `<button class="linkish" data-a="qEdit" data-id="${q.id}">${n - 4} more</button>` : ''}</div>` : ''}
      ${done ? '' : cl != null ? `<div class="qclock ${cl <= 0 ? 'out' : ''}" data-clock="${q.id}"><span class="num">${cl > 0 ? Q.clock(cl) : 'Clock ran out. The quest still pays in full.'}</span>${cl > 0 ? `<span class="small">Beat it for +${Math.round(Q.DIFF[q.diff].x * .5)} XP</span>` : ''}<button class="linkish" data-a="qClockOff" data-id="${q.id}">${cl > 0 ? 'Drop the bet' : 'Clear'}</button></div>` : big ? `<div class="row qacts"><button class="btn small" data-a="qClock" data-id="${q.id}">⏱ Bet against the clock</button></div>` : ''}</article>`;
  };
  const dares = () => {
    const S = Q.S, day = Q.today(); if (!S.dares || S.dares.day !== day) { S.dares = { day, ids: [], taken: [] }; deal(); }
    return S.dares.ids.map(i => ({ i, d: DARES[i] })).filter(x => x.d);
  };
  const deal = () => { const D = Q.S.dares, pool = DARES.map((_, i) => i).filter(i => !D.taken.includes(i) && !D.ids.includes(i)); D.ids = []; while (D.ids.length < 3 && pool.length) D.ids.push(...pool.splice(Math.floor(Math.random() * pool.length), 1)); Q.save(); };

  Q.qTab = 'active';
  Q.views.quests = {
    render(root) {
      const all = Q.S.quests, act = all.filter(shelfOk), tr = Q.tracked() && shelfOk(Q.tracked()) ? Q.tracked() : null, rest = act.filter(q => q !== tr), shelf = all.filter(q => q.status === 'shelved' || (q.status === 'active' && !shelfOk(q))), done = all.filter(q => q.status === 'done').sort((a, b) => b.doneAt - a.doneAt), T = Q.qTab;
      const week = done.filter(q => q.doneAt > Date.now() - 7 * 864e5).length, group = (t, list) => list.length ? `<h2 class="sect">${t}</h2>${list.map(q => Q.questCard(q)).join('')}` : '';
      root.innerHTML = `<div class="wrap"><div class="viewhead"><h1>Quests</h1><button class="btn small" data-a="qDice" ${act.length < 2 ? 'hidden' : ''}>🎲 Let fate pick</button></div>
        <form class="quickadd" id="qForm"><input type="text" id="qNew" placeholder="${Q.say('Something on your mind?', 'Add a quest')}" autocomplete="off" enterkeyhint="done" aria-label="New quest"><button class="btn primary" type="submit">Add</button><button class="iconbtn" type="button" data-a="qFull" aria-label="Add with details">＋</button></form>
        <div class="cols"><div class="stack">
          <div class="seg wide">${[['active', 'Log'], ['shelf', `Shelf${shelf.length ? ' ' + shelf.length : ''}`], ['done', 'Finished']].map(([k, n]) => `<button class="${T === k ? 'on' : ''}" data-a="qTab" data-v="${k}">${n}</button>`).join('')}</div>
          ${T === 'active' ? (tr ? `<h2 class="sect">Tracking</h2>${Q.questCard(tr, true)}` : '') + group('Main quests', rest.filter(q => q.type === 'main')) + group('Side quests', rest.filter(q => q.type === 'side')) + group('Errands', rest.filter(q => q.type === 'errand')) + (act.length ? '' : `<div class="card empty">The log is clear. Add something above, or take a dare.</div>`)
          : T === 'shelf' ? (shelf.length ? `<p class="small mute">Nothing here expires. Pick one up whenever it looks fun.</p>` + shelf.map(q => `<div class="card quest"><div class="row nowrap"><div class="grow tap" data-a="qEdit" data-id="${q.id}"><div class="qtitle">${q.icon} ${esc(q.title)}</div><div class="qmeta">${stars(q.diff)} <span class="num">${Q.DIFF[q.diff].x} XP</span></div></div><button class="btn small" data-a="qWake" data-id="${q.id}">Pick up</button></div></div>`).join('') : '<div class="card empty">Quests you set aside wait here, for as long as you like.</div>')
          : done.length ? done.slice(0, 40).map(q => Q.questCard(q)).join('') : '<div class="card empty">Finished quests are kept here, like trophies.</div>'}</div>
        <div class="stack"><div class="card dares"><div class="cardhead"><h2>Dare board</h2><button class="btn small ghost" data-a="dareDeal">↻ New dares</button></div><p class="small mute" style="margin:-4px 0 10px">Take one, or none. They leave no trace.</p>
          ${dares().map(({ i, d }) => `<div class="dare" style="--c:${Q.DIFF[d[2]].c}"><span class="dicon">${d[1]}</span><div class="grow"><b>${esc(d[0])}</b><div class="qmeta">${stars(d[2])} <span class="num">${Q.DIFF[d[2]].x} XP</span>${d[4] ? ` <span>${d[4]} min clock</span>` : ''}</div></div><button class="btn small primary" data-a="dareTake" data-i="${i}">I'm in</button></div>`).join('')}</div>
          <div class="grid2"><div class="tile"><span class="lbl">Finished this week</span><span class="big num">${week}</span></div><div class="tile"><span class="lbl">Clocks beaten</span><span class="big num">${done.filter(q => q.beat).length}</span></div></div></div></div></div>`;
      Q.$('#qForm').onsubmit = e => { e.preventDefault(); const v = Q.$('#qNew').value.trim(); if (!v) return; add({ title: v }); Q.render(); Q.$('#qNew').focus(); };
      runClock();
    }, leave() { clearInterval(ct); }
  };
  let ct = 0; const runClock = () => { clearInterval(ct); if (!Q.S.quests.some(q => q.status === 'active' && q.clock && q.clock.start)) return; ct = setInterval(() => { const els = Q.$$('[data-clock]'); if (!els.length) return clearInterval(ct); for (const el of els) { const q = byId(el.dataset.clock), l = q && clockLeft(q); if (l == null) continue; if (l > 0) el.firstElementChild.textContent = Q.clock(l); else if (!el.classList.contains('out')) { Q.toast('The clock won that one. Your quest still pays in full.'); Q.render(); } } }, 500); };
  Q.runQuestClock = runClock;
  const blank = () => ({ id: '', title: '', icon: '📜', type: 'side', diff: 1, skill: '', notes: '', subs: [], status: 'active', tracked: false });
  const add = o => { const q = { ...blank(), ...o, id: Q.uid(), ts: Date.now() }; if (!Q.tracked()) q.tracked = true; Q.S.quests.unshift(q); Q.save(); return q; };
  Q.A.qTab = el => { Q.qTab = el.dataset.v; Q.render(); };
  Q.A.dareDeal = () => { Q.S.dares.ids = []; deal(); Q.render(); };
  Q.A.dareTake = el => { const i = +el.dataset.i, d = DARES[i]; Q.S.dares.taken.push(i); Q.S.dares.ids = Q.S.dares.ids.filter(x => x !== i); Q.S.quests.forEach(q => q.tracked = false); add({ title: d[0], icon: d[1], diff: d[2], skill: d[3], dare: true, tracked: true, clock: d[4] ? { mins: d[4], start: Date.now() } : null }); Q.toast(d[4] ? `The clock is running: ${d[4]} minutes.` : 'Dare accepted.'); Q.qTab = 'active'; Q.save(); Q.render(); Q.$('#view').scrollTop = 0; };
  Q.A.qDice = () => { const l = Q.S.quests.filter(shelfOk), cur = Q.tracked(), pool = l.filter(q => q !== cur); if (!pool.length) return; const q = pool[Math.floor(Math.random() * pool.length)]; l.forEach(x => x.tracked = x === q); Q.save(); Q.toast(`🎲 ${q.icon} ${esc(q.title)}`); Q.render(); };
  /* ---------- doing ---------- */
  Q.A.qSub = el => {
    const q = byId(el.dataset.id), s = q.subs.find(x => x.id === el.dataset.s), ref = `q:${q.id}:${s.id}`; if (q.status === 'done') return;
    if (s.done) { s.done = 0; Q.revoke(ref); } else { s.done = Date.now(); Q.gain(q.skill, share(q), s.t, ref); }
    Q.save(); Q.render(); if (q.subs.length && !left(q)) Q.sheet(`<div class="levelup"><h2>Every objective met</h2><p>${q.icon} ${esc(q.title)}</p><div class="row end"><button class="btn" data-a="closeSheet">Not yet</button><button class="btn primary" data-a="qDone" data-id="${q.id}">Claim ${prize(q)} XP</button></div></div>`, { cls: 'center' });
  };
  Q.A.qDone = el => {
    const q = byId(el.dataset.id), ref = 'q:' + q.id; if (!q) return; if (Q.stack.length) Q.closeSheet(true);
    if (q.status === 'done') { q.status = 'active'; q.doneAt = 0; q.beat = false; Q.revoke(ref); Q.save(); Q.render(); return; }
    const cl = clockLeft(q), beat = cl != null && cl > 0, bonus = beat ? Math.round(Q.DIFF[q.diff].x * .5) : 0; let extra = 0;
    for (const s of q.subs) if (!s.done) { s.done = Date.now(); extra += share(q); }
    q.status = 'done'; q.doneAt = Date.now(); q.beat = beat; q.tracked = false; q.clock = null;
    Q.event({ kind: 'quest', icon: q.icon, title: q.title, detail: `${Q.DIFF[q.diff].n} quest${beat ? ', clock beaten' : ''}`, ref }); Q.gain(q.skill, prize(q) + bonus + extra, q.title, ref);
    if (!Q.tracked()) { const n = Q.S.quests.find(shelfOk); if (n) n.tracked = true; }
    Q.save(); Q.render(); Q.questDone(q, bonus);
  };
  Q.questDone = (q, bonus) => { const d = document.createElement('div'); d.className = 'questdone'; d.innerHTML = `<div><span>Quest complete</span><b>${q.icon} ${esc(q.title)}</b><em>+${Q.DIFF[q.diff].x + bonus} XP${bonus ? ', clock beaten' : ''}</em></div>`; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); };
  Q.A.qClock = el => { Q._qc = el.dataset.id; Q.sheet(`<div class="sheethead"><h2>Bet against the clock</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div><p style="margin:0">Finish before it runs out and the quest pays half as much again. If the clock wins, you lose nothing.</p><div class="chips">${[5, 10, 15, 25, 45, 60, 120].map(m => `<button class="chip" data-a="qClockSet" data-v="${m}">${Q.dur(m)}</button>`).join('')}</div>`); };
  Q.A.qClockSet = el => { byId(Q._qc).clock = { mins: +el.dataset.v, start: Date.now() }; Q.save(); Q.closeSheet(); Q.render(); };
  Q.A.qClockOff = el => { byId(el.dataset.id).clock = null; Q.save(); Q.render(); };
  Q.A.qWake = el => { const q = byId(el.dataset.id); q.status = 'active'; q.rest = ''; Q.qTab = 'active'; Q.save(); Q.render(); };
  Q.A.qMenu = el => { const q = byId(el.dataset.id); Q._qm = q; Q.sheet(`<div class="stack"><h2>${q.icon} ${esc(q.title)}</h2>${q.tracked ? '' : '<button class="btn" data-a="qTrack">Track this one</button>'}<button class="btn" data-a="qRest">Not today</button><button class="btn" data-a="qShelve">Put on the shelf</button><button class="btn" data-a="qPlan">Give it a time in today's plan</button><button class="btn" data-a="qEdit" data-id="${q.id}">Edit</button><button class="btn danger" data-a="qDel">Delete</button><button class="btn ghost" data-a="closeSheet">Cancel</button></div>`, { cls: 'center' }); };
  const close = () => { Q.save(); Q.closeSheet(true); Q.render(); };
  Q.A.qTrack = () => { Q.S.quests.forEach(q => q.tracked = q === Q._qm); close(); };
  Q.A.qRest = () => { Q._qm.rest = Q.today(); Q._qm.tracked = false; close(); Q.toast('It will be back tomorrow. No hurry.'); };
  Q.A.qShelve = () => { Q._qm.status = 'shelved'; Q._qm.tracked = false; close(); };
  Q.A.qDel = () => { const q = Q._qm; Q.confirm(`Delete “${esc(q.title)}”? XP you already earned stays.`, () => { Q.S.quests = Q.S.quests.filter(x => x !== q); close(); }); };
  Q.A.qPlan = () => { const q = Q._qm, m = new Date().getHours() * 60 + new Date().getMinutes(); Q.closeSheet(true); Q.planDate = Q.today(); Q.newTaskWith({ title: q.title, icon: q.icon, color: Q.DIFF[q.diff].c, start: Q.fromMins(Math.min(1425, Math.ceil((m + 5) / 15) * 15)), notes: q.subs.filter(s => !s.done).map(s => '• ' + s.t).join('\n') }); };
  /* ---------- writing one ---------- */
  Q.A.qFull = () => { const v = Q.$('#qNew'); edit({ ...blank(), title: v ? v.value : '' }); };
  Q.A.newQuest = () => edit(blank());
  Q.A.qEdit = el => { const q = byId(el.dataset.id); if (Q.stack.length) Q.closeSheet(true); edit(JSON.parse(JSON.stringify(q))); };
  const edit = q => { Q._q = q; Q.sheet(`<div class="sheethead"><h2>${q.id ? 'Edit quest' : 'New quest'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div><div id="qBody" class="stack" style="gap:16px"></div>`); body(); };
  const keep = () => { const q = Q._q, t = Q.$('#qTitle'); if (!t) return; q.title = t.value; q.notes = Q.$('#qNotes').value; q.skill = Q.$('#qSkill').value; Q.$$('[data-qs]').forEach(i => { const s = q.subs.find(x => x.id === i.dataset.qs); if (s) s.t = i.value; }); };
  const body = () => {
    const q = Q._q; Q.$('#qBody').innerHTML = `<div class="row nowrap"><button class="iconbtn" style="width:52px;height:52px;font-size:24px" data-a="qPickIcon" aria-label="Choose icon">${q.icon}</button><input type="text" id="qTitle" class="grow" value="${esc(q.title)}" placeholder="Name the quest" autofocus style="font-size:17px;font-weight:700"></div>
      <div class="emojis" id="qEmojis" hidden>${['📜', '⚔️', '🛡️', '🗝️', '🐉', '🏰', '🗺️', '💎', ...Q.EMOJI].map(e => `<button data-a="qIcon" data-v="${e}">${e}</button>`).join('')}</div>
      <div class="seg wide">${Q.QTYPE.map(([k, n, i]) => `<button class="${q.type === k ? 'on' : ''}" data-a="qType" data-v="${k}">${i} ${n}</button>`).join('')}</div>
      <div class="field"><span>How hard is it for you?</span><div class="diffs">${Q.DIFF.map((d, i) => `<button class="diff ${q.diff === i ? 'on' : ''}" style="--c:${d.c}" data-a="qDiff" data-v="${i}"><b>${d.n}</b><span class="num">${d.x} XP</span></button>`).join('')}</div></div>
      <div class="field"><span>Objectives</span>${q.subs.map(s => `<div class="row nowrap"><input type="text" data-qs="${s.id}" value="${esc(s.t)}" class="grow" aria-label="Objective"><button class="iconbtn ghosty" data-a="qSubDel" data-s="${s.id}" aria-label="Remove">✕</button></div>`).join('')}<form class="row nowrap" id="qSubForm"><input type="text" id="qSubNew" class="grow" placeholder="Add a step" enterkeyhint="done" autocomplete="off"><button class="btn" type="submit">Add</button></form></div>
      <label class="field"><span>XP goes to</span><select id="qSkill">${Q.skillOptions(q.skill).replace('>None<', '>Your character<')}</select></label>
      <label class="field"><span>Notes</span><textarea id="qNotes" style="min-height:70px">${esc(q.notes)}</textarea></label>
      <div class="row end"><button class="btn" data-a="closeSheet">Cancel</button><button class="btn primary" data-a="qSave">${q.id ? 'Save' : 'Add to log'}</button></div>`;
    Q.$('#qSubForm').onsubmit = e => { e.preventDefault(); const v = Q.$('#qSubNew').value.trim(); if (!v) return; keep(); q.subs.push({ id: Q.uid(), t: v, done: 0 }); body(); Q.$('#qSubNew').focus(); };
  };
  Q.A.qPickIcon = () => { const e = Q.$('#qEmojis'); e.hidden = !e.hidden; };
  Q.A.qIcon = el => { keep(); Q._q.icon = el.dataset.v; body(); };
  Q.A.qType = el => { keep(); Q._q.type = el.dataset.v; body(); };
  Q.A.qDiff = el => { keep(); Q._q.diff = +el.dataset.v; body(); };
  Q.A.qSubDel = el => { keep(); Q._q.subs = Q._q.subs.filter(s => s.id !== el.dataset.s); body(); };
  Q.A.qSave = () => { keep(); const q = Q._q, extra = Q.$('#qSubNew').value.trim(); if (extra) q.subs.push({ id: Q.uid(), t: extra, done: 0 }); q.title = q.title.trim(); q.subs = q.subs.filter(s => s.t.trim()); if (!q.title) { Q.toast('Name the quest first.'); return Q.$('#qTitle').focus(); } if (q.id) Q.S.quests[Q.S.quests.findIndex(x => x.id === q.id)] = q; else { delete q.id; add(q); } Q.save(); Q.closeSheet(); if (Q.tab !== 'quests') Q.go('quests'); else Q.render(); };
})();
