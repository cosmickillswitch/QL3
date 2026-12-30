/* Plan: a day timeline in the style of Structured, with repeating tasks, an inbox, and tasks that send the avatar somewhere. */
'use strict';
(() => {
  const { esc } = Q, P = Q.P;
  Q.planDate = null;
  const dow = k => Q.parseKey(k).getDay();
  Q.occurs = (t, k) => {
    if (!t.date) return false;
    if (t.skip && t.skip[k]) return false;
    if (t.rep === 'none' || !t.rep) return t.date === k;
    if (k < t.date) return false;
    if (t.rep === 'daily') return true;
    if (t.rep === 'weekdays') { const d = dow(k); return d > 0 && d < 6; }
    if (t.rep === 'weekly') return dow(k) === dow(t.date);
    return false;
  };
  Q.tasksOn = k => Q.S.tasks.filter(t => Q.occurs(t, k)).sort((a, b) => (Q.mins(a.start) ?? 9999) - (Q.mins(b.start) ?? 9999));
  Q.inbox = () => Q.S.tasks.filter(t => !t.date);
  const dkey = (t, k) => t.date ? k : 'inbox';
  Q.isDone = (t, k) => !!(t.done && t.done[dkey(t, k)]);
  const taskXP = t => t.skill ? Math.max(5, Math.round((t.dur || 15) / 3)) : 0;
  Q.A.toggleTask = el => {
    const t = Q.S.tasks.find(t => t.id === el.dataset.id); if (!t) return;
    const k = el.dataset.date || Q.today(), dk = dkey(t, k), ref = t.id + ':' + dk;
    t.done = t.done || {};
    if (t.done[dk]) { delete t.done[dk]; Q.revoke(ref); }
    else { t.done[dk] = Date.now(); Q.event({ kind: 'task', icon: t.icon, title: t.title, detail: 'From your plan', ref }); const x = taskXP(t); if (x) Q.gain(t.skill, x, t.title, ref); else Q.toast('✓ ' + esc(t.title)); }
    Q.save(); Q.render();
  };

  Q.views.plan = {
    render(root) {
      const k = Q.planDate || (Q.planDate = Q.today()), today = Q.today();
      const d = Q.parseKey(k), mon = Q.addDays(k, -((d.getDay() + 6) % 7));
      const days = [...Array(7)].map((_, i) => Q.addDays(mon, i));
      const tasks = Q.tasksOn(k), timed = tasks.filter(t => t.start), loose = tasks.filter(t => !t.start), inbox = Q.inbox();
      const doneN = tasks.filter(t => Q.isDone(t, k)).length;
      const nowM = new Date().getHours() * 60 + new Date().getMinutes();
      let rows = '', prevEnd = null, nowShown = k !== today;
      const nowLine = () => `<div class="nowline"><span style="text-align:right">${Q.fromMins(nowM)}</span><span class="pill"></span><hr></div>`;
      for (const t of timed) {
        const s = Q.mins(t.start), e = s + (t.dur || 0);
        if (!nowShown && nowM < s) { if (prevEnd != null && s - prevEnd >= 15) rows += gap(s - prevEnd); rows += nowLine(); nowShown = true; prevEnd = null; }
        else if (prevEnd != null && s - prevEnd >= 15) rows += gap(s - prevEnd);
        rows += row(t, k);
        if (!nowShown && nowM >= s && nowM < e) { rows += nowLine(); nowShown = true; }
        prevEnd = Math.max(prevEnd || 0, e);
      }
      if (!nowShown) rows += nowLine();
      root.innerHTML = `<div class="wrap">
        <div class="viewhead"><div><div class="eyebrow">${Q.MON[d.getMonth()]} ${d.getFullYear()}</div><h1>${Q.dayLabel(k)}</h1></div>
          <div class="row nowrap"><button class="iconbtn" data-a="planShift" data-n="-7" aria-label="Previous week">‹</button>${k !== today ? '<button class="btn small" data-a="planToday">Today</button>' : ''}<button class="iconbtn" data-a="planShift" data-n="7" aria-label="Next week">›</button></div></div>
        <div class="weekstrip">${days.map(x => { const n = Q.tasksOn(x).length; return `<button class="day ${x === k ? 'on' : ''} ${x === today ? 'today' : ''}" data-a="planDay" data-k="${x}">${Q.DOW[Q.parseKey(x).getDay()]}<b>${Q.parseKey(x).getDate()}</b><i class="${n ? '' : 'none'}"></i></button>`; }).join('')}</div>
        <div class="cols"><div class="card"><div class="cardhead"><h2>Timeline</h2>${Q.S.profile.gentle ? (timed.length ? '<span class="small mute">Hold and slide to move</span>' : '') : `<span class="small mute">${doneN} of ${tasks.length} done</span>`}</div>
          ${tasks.length && !Q.S.profile.gentle ? Q.bar(tasks.length ? doneN / tasks.length : 0) : ''}
          <div class="timeline" style="margin-top:10px">${timed.length ? rows : `<div class="empty">No timed tasks. Tap ＋ to plan your day.</div>`}</div></div>
        <div class="stack">${loose.length ? `<div class="card"><h2>Any time</h2><div class="list">${loose.map(t => mini(t, k)).join('')}</div></div>` : ''}
        <div class="card"><div class="cardhead"><h2>Inbox</h2><span class="small mute">Ideas without a day</span></div>
          ${inbox.length ? `<div class="list">${inbox.map(t => mini(t, k)).join('')}</div>` : '<div class="empty">Nothing waiting. Save tasks here when you are not sure when they will happen.</div>'}
          <div class="row end"><button class="btn small" data-a="newTask" data-inbox="1">＋ Add to inbox</button></div></div></div></div>
      </div><button class="fab" data-a="newTask" aria-label="New task">＋</button>`;
      const tl = Q.$('.timeline', root); if (tl && timed.length) slide(tl, k);
    }
  };
  /* ---------- sliding items along the timeline ----------
     Hold an item (or just drag it with a mouse) and it lifts off. Its new time is read from where its top edge sits between its neighbours. */
  const slide = (tl, day) => {
    const view = Q.$('#view'); let row = null, id = '', hold = 0, y0 = 0, x0 = 0, pt = null, on = false, scroll0 = 0, marks = [], s0 = 0, dur = 0, now = 0, raf = 0, edges = [];
    const timeAt = y => { const a = marks, n = a.length; if (y <= a[0][0]) return a[0][1] - (a[0][0] - y) * 1.2; if (y >= a[n - 1][0]) return a[n - 1][1] + (y - a[n - 1][0]) * 1.2; let i = 1; while (y > a[i][0]) i++; const [p, q] = [a[i - 1], a[i]]; return p[1] + (q[1] - p[1]) * (y - p[0]) / (q[0] - p[0] || 1); };
    const lift = () => {
      on = Q._drag = true; clearTimeout(hold); scroll0 = view.scrollTop; s0 = now = +row.dataset.s; dur = +row.dataset.e - s0; marks = []; edges = []; let last = -1;
      for (const r of tl.querySelectorAll('.tl')) { const a = r.offsetTop, s = Math.max(last, +r.dataset.s), e = Math.max(s, +r.dataset.e); marks.push([a, s], [a + r.offsetHeight, e]); last = e; if (r !== row) edges.push(+r.dataset.s - dur, +r.dataset.e); }
      row.classList.add('drag'); tl.classList.add('dragging'); if (navigator.vibrate) navigator.vibrate(12); try { row.setPointerCapture(pt.id); } catch (e) { } move(); raf = requestAnimationFrame(auto);
    };
    const move = () => {
      const dy = pt.y - y0 + view.scrollTop - scroll0; row.style.transform = `translateY(${dy}px) scale(1.015)`;
      if (Math.abs(dy) < 3) now = s0; else { const raw = timeAt(row.offsetTop + dy); now = Math.round(raw / 5) * 5; const near = edges.filter(e => Math.abs(e - raw) < 6).sort((a, b) => Math.abs(a - raw) - Math.abs(b - raw))[0]; if (near != null) now = near; } // settles flush against a neighbour
      now = Q.clamp(now, 0, Math.max(0, 1435 - dur)); const t = row.querySelector('.t'); t.innerHTML = Q.fromMins(now) + (dur ? `<small>${Q.fromMins(now + dur)}</small>` : '');
    };
    const auto = () => { if (!on) return; const b = view.getBoundingClientRect(), up = b.top + 90 - pt.y, dn = pt.y - (b.bottom - 130); if (up > 0) view.scrollTop -= Math.min(14, up / 6); else if (dn > 0) view.scrollTop += Math.min(14, dn / 6); if (up > 0 || dn > 0) move(); raf = requestAnimationFrame(auto); };
    const drop = ok => {
      clearTimeout(hold); cancelAnimationFrame(raf); if (!on) { row = null; return; }
      on = Q._drag = false; const from = {}; for (const r of tl.querySelectorAll('.tl')) from[r.dataset.row] = r.getBoundingClientRect().top;
      const eat = e => { e.stopPropagation(); e.preventDefault(); }; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, true), 60);
      const t = Q.S.tasks.find(x => x.id === id), to = Q.fromMins(now), moved = ok && t && now !== s0; row = null; Q._from = from;
      if (moved && t.rep && t.rep !== 'none') { Q.render(); settle(from); Q._mv = { t, to, day }; Q.sheet(`<div class="confirm"><p>Move “${esc(t.title)}” to ${to}</p><div class="stack"><button class="btn primary" data-a="mvOne">Just ${Q.dayLabel(day) === 'Today' ? 'today' : Q.dayLabel(day)}</button><button class="btn" data-a="mvAll">Every time it repeats</button><button class="btn ghost" data-a="closeSheet">Leave it at ${t.start}</button></div></div>`, { cls: 'center' }); return; }
      if (moved) { t.start = to; Q.save(); } Q.render(); settle(from, moved ? id : '');
    };
    tl.addEventListener('pointerdown', e => {
      const r = e.target.closest('.tl'); if (!r || on || e.button || e.target.closest('button')) return; row = r; id = r.dataset.row; pt = { id: e.pointerId, x: e.clientX, y: e.clientY }; y0 = e.clientY; x0 = e.clientX;
      if (e.pointerType !== 'mouse') hold = setTimeout(() => { if (row) lift(); }, e.target.closest('.pill') ? 180 : 300);
    });
    tl.addEventListener('pointermove', e => {
      if (!row || e.pointerId !== pt.id) return; pt.x = e.clientX; pt.y = e.clientY; if (on) return move();
      const far = Math.hypot(e.clientX - x0, e.clientY - y0); if (e.pointerType === 'mouse') { if (far > 4) lift(); } else if (far > 9) { clearTimeout(hold); row = null; } // moving before the hold is a normal scroll
    });
    tl.addEventListener('pointerup', () => drop(true)); tl.addEventListener('pointercancel', () => drop(false));
    tl.addEventListener('touchmove', e => { if (on) e.preventDefault(); }, { passive: false }); tl.addEventListener('contextmenu', e => { if (row) e.preventDefault(); });
  };
  // Everything glides from where it was to where it now belongs.
  const settle = (from, moved) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; for (const r of Q.$$('.timeline .tl')) { const a = from[r.dataset.row]; if (a == null) continue; const d = a - r.getBoundingClientRect().top; if (Math.abs(d) > 1) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.3,1)' }); } void moved; };
  const flow = fn => { const from = {}; for (const r of Q.$$('.timeline .tl')) from[r.dataset.row] = r.getBoundingClientRect().top; fn(from); Q.save(); Q.closeSheet(); Q.render(); settle(from); };
  Q.A.mvAll = () => flow(() => { Q._mv.t.start = Q._mv.to; });
  // One day only: that day leaves the series and becomes an item of its own, keeping its tick and its XP.
  Q.A.mvOne = () => flow(from => {
    const { t, to, day } = Q._mv, c = JSON.parse(JSON.stringify(t)); c.id = Q.uid(); c.date = day; c.rep = 'none'; c.start = to; c.skip = {}; c.done = {}; t.skip = { ...(t.skip || {}), [day]: 1 };
    if (t.done && t.done[day]) { c.done[day] = t.done[day]; delete t.done[day]; const a = t.id + ':' + day, b = c.id + ':' + day; for (const e of [...Q.S.log, ...Q.S.events]) if (e.ref === a) e.ref = b; }
    Q.S.tasks.push(c); from[c.id] = from[t.id];
  });
  const gap = m => `<div class="gap" style="height:${Math.round(Math.min(130, 24 + m * .36))}px"><span></span><span class="pill"></span><span>${m >= 60 ? 'Free for ' + Q.dur(m) : Q.dur(m) + ' free'}</span></div>`;
  const tags = t => { const sk = Q.skill(t.skill); return `${t.rep !== 'none' ? `<span class="tag">↻ ${({ daily: 'Daily', weekdays: 'Weekdays', weekly: 'Weekly' })[t.rep]}</span>` : ''}${sk ? `<span class="tag" style="color:color-mix(in srgb, ${sk.color} 45%, var(--fg))">${sk.icon} ${esc(sk.name)}</span>` : ''}${t.place && P.PLACES[t.place] ? `<span class="tag">${P.PLACES[t.place].icon} ${esc(Q.placeName(t.place, t.host))}${t.act && P.PLACES[t.place].acts[t.act] ? ' · ' + P.PLACES[t.place].acts[t.act] : ''}</span>` : ''}${(t.with || []).length ? `<span class="tag">👥 ${esc(Q.namesOf(t.with))}</span>` : ''}`; };
  const row = (t, k) => {
    const done = Q.isDone(t, k), s = Q.mins(t.start), e = s + (t.dur || 0), h = 42 + Math.min(t.dur || 0, 180) * .45;
    return `<div class="tl ${done ? 'done' : ''}" data-row="${t.id}" data-s="${s}" data-e="${e}" style="--c:${t.color}"><div class="t">${t.start}${t.dur ? `<small>${Q.fromMins(e)}</small>` : ''}</div>
      <div class="pill"><div style="min-height:${h}px">${t.icon}</div></div>
      <div class="body"><div class="grow" data-a="editTask" data-id="${t.id}"><div>${esc(t.title)}</div><div class="small mute">${t.dur ? Q.dur(t.dur) : 'Moment'}</div><div class="row" style="gap:4px;margin-top:4px">${tags(t)}${t.place && !done ? `<button class="btn small" data-a="sendAvatar" data-task="${t.id}">▶ Go</button>` : ''}</div></div>
      <button class="check ${done ? 'on' : ''}" data-a="toggleTask" data-id="${t.id}" data-date="${k}" aria-label="${done ? 'Mark not done' : 'Mark done'}">${done ? '✓' : ''}</button></div></div>`;
  };
  const mini = (t, k) => { const done = Q.isDone(t, k); return `<div class="li"><button class="check ${done ? 'on' : ''}" style="--c:${t.color}" data-a="toggleTask" data-id="${t.id}" data-date="${k}" aria-label="Mark done">${done ? '✓' : ''}</button><span style="font-size:20px">${t.icon}</span><div class="grow tap" data-a="editTask" data-id="${t.id}"><div style="${done ? 'text-decoration:line-through;color:var(--mute)' : ''}"><b>${esc(t.title)}</b></div><div class="row" style="gap:4px">${t.dur ? `<span class="small mute">${Q.dur(t.dur)}</span>` : ''}${tags(t)}</div></div></div>`; };
  Q.A.planShift = el => { Q.planDate = Q.addDays(Q.planDate, +el.dataset.n); Q.render(); };
  Q.A.planToday = () => { Q.planDate = Q.today(); Q.render(); };
  Q.A.planDay = el => { Q.planDate = el.dataset.k; Q.render(); };

  /* ---------- task editor ---------- */
  Q.A.newTask = el => {
    const inbox = el && el.dataset.inbox;
    const nowM = new Date().getHours() * 60 + new Date().getMinutes();
    const start = Q.fromMins(Math.ceil((nowM + 5) / 15) * 15);
    taskSheet({ id: '', title: '', icon: '✍️', color: Q.COLORS[5], date: inbox ? null : Q.planDate || Q.today(), start: inbox ? '' : start, dur: 30, rep: 'none', skill: '', place: '', notes: '', done: {} });
  };
  Q.newTaskWith = o => taskSheet({ id: '', title: '', icon: '✍️', color: Q.COLORS[5], date: Q.today(), start: '', dur: 30, rep: 'none', skill: '', place: '', notes: '', done: {}, ...o });
  Q.A.editTask = el => { const t = Q.S.tasks.find(t => t.id === el.dataset.id); if (t) taskSheet(JSON.parse(JSON.stringify(t))); };
  const taskSheet = t => {
    Q._t = t;
    Q.sheet(`<div class="sheethead"><h2>${t.id ? 'Edit task' : 'New task'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div><div id="tBody" class="stack" style="gap:14px"></div>`);
    tBody();
  };
  const tBody = () => {
    const t = Q._t, durs = [0, 15, 30, 45, 60, 90, 120];
    Q.$('#tBody').innerHTML = `
      <div class="row nowrap"><button class="iconbtn" style="font-size:24px;width:52px;height:52px;background:color-mix(in srgb, ${t.color} 30%, var(--card));border-color:${t.color}" data-a="tPickIcon" aria-label="Choose icon">${t.icon}</button>
        <input type="text" id="tTitle" class="grow" value="${esc(t.title)}" placeholder="${Q.say('What would you like to do?', 'What needs doing?')}" data-in="tSet" data-k="title" autofocus style="font-size:17px;font-weight:700"></div>
      <div class="emojis" id="tEmojis" hidden>${Q.EMOJI.map(e => `<button class="${e === t.icon ? 'on' : ''}" data-a="tIcon" data-v="${e}">${e}</button>`).join('')}</div>
      <div class="swatches">${Q.COLORS.map(c => `<button class="sw ${c === t.color ? 'on' : ''}" style="background:${c}" data-a="tColor" data-v="${c}" aria-label="Colour"></button>`).join('')}</div>
      <div class="grid2"><label class="field"><span>Day</span>${t.date ? `<input type="date" id="tDate" value="${t.date}" data-ch="tSet" data-k="date">` : '<div class="small mute" style="padding:10px 0">In the inbox</div>'}</label>
        <label class="field"><span>Start</span>${t.start ? `<input type="time" id="tStart" value="${t.start}" data-ch="tSet" data-k="start">` : '<div class="small mute" style="padding:10px 0">Any time</div>'}</label></div>
      <div class="row"><button class="chip ${t.date ? '' : 'on'}" data-a="tInbox">📥 No day (inbox)</button><button class="chip ${t.start ? '' : 'on'}" data-a="tAnyTime">Any time</button></div>
      <div class="field"><span>Duration</span><div class="chips">${durs.map(m => `<button class="chip ${m === t.dur ? 'on' : ''}" data-a="tDur" data-v="${m}">${m ? Q.dur(m) : 'Moment'}</button>`).join('')}</div></div>
      ${t.date ? `<div class="field"><span>Repeat</span><div class="seg">${[['none', 'Once'], ['daily', 'Daily'], ['weekdays', 'Weekdays'], ['weekly', 'Weekly']].map(([v, n]) => `<button class="${t.rep === v ? 'on' : ''}" data-a="tRep" data-v="${v}">${n}</button>`).join('')}</div></div>` : ''}
      <div class="grid2"><label class="field"><span>Earns XP for</span><select id="tSkill" data-ch="tSet" data-k="skill">${Q.skillOptions(t.skill)}</select></label>
        <label class="field"><span>Avatar goes to</span><select id="tPlace" data-ch="tPlace"><option value="">Nowhere</option>${P.GROUPS.map(([gk, gn]) => gk === 'friends' ? (Q.humans().length ? `<optgroup label="${gn}">${Q.humans().map(pp => ['fliving', 'fgarden'].map(k => `<option value="${k}|${pp.id}" ${t.place === k && t.host === pp.id ? 'selected' : ''}>${P.PLACES[k].icon} ${esc(pp.name)}'s ${P.PLACES[k].name.toLowerCase()}</option>`).join('')).join('')}</optgroup>` : '') : `<optgroup label="${gn}">${Object.entries(P.PLACES).filter(([, p]) => p.group === gk).map(([k, p]) => `<option value="${k}" ${k === t.place ? 'selected' : ''}>${p.icon} ${p.name}</option>`).join('')}</optgroup>`).join('')}</select></label></div>
      ${t.place ? `<div class="field"><span>Doing</span><div class="chips">${Object.entries(P.PLACES[t.place].acts).map(([k, n], i) => `<button class="chip ${(t.act || Object.keys(P.PLACES[t.place].acts)[0]) === k ? 'on' : ''}" data-a="tAct" data-v="${k}">${n}</button>`).join('')}</div></div>` : ''}
      <div class="field"><span>With</span>${Q.peoplePicker(t.with || (t.with = []), 'tWith')}</div>
      <label class="field"><span>Notes</span><textarea id="tNotes" data-in="tSet" data-k="notes" style="min-height:70px">${esc(t.notes)}</textarea></label>
      <div class="row between">${t.id ? '<button class="btn danger" data-a="tDelete">Delete</button>' : '<span></span>'}<div class="row"><button class="btn" data-a="closeSheet">Cancel</button><button class="btn primary" data-a="tSave">Save</button></div></div>`;
  };
  Q.A.tSet = el => { Q._t[el.dataset.k] = el.value; };
  const keepT = () => { const t = Q._t; const v = id => { const e = Q.$(id); return e ? e.value : null; }; if (v('#tTitle') != null) t.title = v('#tTitle'); if (v('#tNotes') != null) t.notes = v('#tNotes'); if (v('#tSkill') != null) t.skill = v('#tSkill'); };
  Q.A.tPlace = el => { keepT(); const [pv, hv] = el.value.split('|'); Q._t.host = hv || ''; Q._t.place = pv; Q._t.act = pv ? Object.keys(P.PLACES[pv].acts)[0] : ''; if (pv && !Q._t.skill) Q._t.skill = Q.skillFor(pv, Q._t.act); tBody(); };
  Q.A.tAct = el => { keepT(); Q._t.act = el.dataset.v; tBody(); };
  Q.A.tWith = el => { keepT(); Q.togglePick(Q._t.with, el.dataset.id, 3); tBody(); };
  Q.A.tPickIcon = () => { const e = Q.$('#tEmojis'); e.hidden = !e.hidden; };
  Q.A.tIcon = el => { keepT(); Q._t.icon = el.dataset.v; tBody(); };
  Q.A.tColor = el => { keepT(); Q._t.color = el.dataset.v; tBody(); };
  Q.A.tDur = el => { keepT(); Q._t.dur = +el.dataset.v; tBody(); };
  Q.A.tRep = el => { keepT(); Q._t.rep = el.dataset.v; tBody(); };
  Q.A.tInbox = () => { const t = Q._t; if (t.date) { t.date = null; t.start = ''; t.rep = 'none'; } else { t.date = Q.planDate || Q.today(); } tBody(); };
  Q.A.tAnyTime = () => { const t = Q._t; t.start = t.start ? '' : '09:00'; if (t.start && !t.date) t.date = Q.planDate || Q.today(); tBody(); };
  Q.A.tSave = () => {
    const t = Q._t; t.title = (Q.$('#tTitle').value || '').trim();
    const v = id => { const e = Q.$(id); return e ? e.value : null; };
    if (v('#tDate')) t.date = v('#tDate'); if (v('#tStart')) t.start = v('#tStart');
    t.notes = v('#tNotes') || ''; t.skill = v('#tSkill') || ''; { const [pv, hv] = (v('#tPlace') || '').split('|'); t.place = pv || ''; t.host = hv || ''; } if (!t.place) t.act = '';
    if (!t.title) { Q.$('#tTitle').focus(); Q.toast('Give the task a name first.'); return; }
    if (t.id) { const i = Q.S.tasks.findIndex(x => x.id === t.id); Q.S.tasks[i] = t; } else { t.id = Q.uid(); Q.S.tasks.push(t); }
    Q.save(); Q.closeSheet(); if (t.date && Q.tab === 'plan') Q.planDate = t.date; Q.render();
  };
  Q.A.tDelete = () => {
    const t = Q._t;
    if (t.rep !== 'none' && t.date) {
      Q.sheet(`<div class="confirm"><p>Delete “${esc(t.title)}”?</p><div class="stack"><button class="btn" data-a="tDelOne">Only on ${Q.dayLabel(Q.planDate || Q.today())}</button><button class="btn danger" data-a="tDelAll">Every day it repeats</button><button class="btn ghost" data-a="closeSheet">Cancel</button></div></div>`, { cls: 'center' });
    } else Q.confirm(`Delete “${esc(t.title)}”?`, () => { Q.S.tasks = Q.S.tasks.filter(x => x.id !== t.id); Q.save(); Q.closeSheet(true); Q.render(); });
  };
  Q.A.tDelOne = () => { const t = Q.S.tasks.find(x => x.id === Q._t.id); t.skip = t.skip || {}; t.skip[Q.planDate || Q.today()] = 1; Q.save(); Q.closeSheet(true); Q.render(); };
  Q.A.tDelAll = () => { Q.S.tasks = Q.S.tasks.filter(x => x.id !== Q._t.id); Q.save(); Q.closeSheet(true); Q.render(); };
})();
