/* Stats: graphs of progress (XP, levels, lifts, mood, food) and engagement (active days, streaks, focus time, tasks done). */
'use strict';
(() => {
  const { esc } = Q;
  Q.statRange = 30;
  Q.statEx = null;
  const short = k => { const d = Q.parseKey(k); return d.getDate() + ' ' + Q.MON[d.getMonth()].slice(0, 3); };
  const dayK = ts => Q.key(new Date(ts));
  const W = 320;
  const kfmt = v => v >= 1000 ? Q.num(v / 1000, v >= 10000 ? 0 : 1) + 'k' : Q.num(v, 0);

  // Stacked or single bars. days: [{k, parts:[{v,c}]}]
  const bars = (days, o = {}) => {
    const H = o.h || 140, L = 38, B = 18, T = 8, n = days.length;
    const sums = days.map(d => d.parts.reduce((s, p) => s + p.v, 0));
    const max = Math.max(o.target || 0, ...sums) * 1.08 || 1;
    const slot = (W - L - 4) / n, bw = Math.max(1.5, slot * (n > 40 ? .78 : .66));
    const y = v => T + (1 - v / max) * (H - T - B);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Chart')}">`;
    for (const f of [.5, 1]) { const v = max / 1.08 * f; s += `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="2 4"/><text x="${L - 4}" y="${y(v) + 3}" text-anchor="end">${o.fmt ? o.fmt(v) : kfmt(v)}</text>`; }
    s += `<line x1="${L}" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>`;
    days.forEach((d, i) => {
      let acc = 0; const x = L + i * slot + (slot - bw) / 2;
      for (const p of d.parts) { if (!p.v) continue; const y0 = y(acc), y1 = y(acc + p.v); s += `<rect x="${x.toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(.8, y0 - y1).toFixed(1)}" fill="${p.c}" rx="${Math.min(3, bw / 3).toFixed(1)}"/>`; acc += p.v; }
    });
    if (o.target) s += `<line x1="${L}" x2="${W}" y1="${y(o.target)}" y2="${y(o.target)}" stroke="var(--gold)" stroke-dasharray="5 4"/>`;
    const ticks = n <= 7 ? days.map((_, i) => i) : [0, Math.floor(n / 2), n - 1];
    for (const i of ticks) s += `<text x="${L + i * slot + slot / 2}" y="${H - 4}" text-anchor="${n > 7 && i === n - 1 ? 'end' : n > 7 && i === 0 ? 'start' : 'middle'}">${n <= 7 ? Q.DOW[Q.parseKey(days[i].k).getDay()] : short(days[i].k)}</text>`;
    return s + '</svg>';
  };
  // Line through values (null = gap). xs are labels for the first and last points.
  const line = (vals, o = {}) => {
    const H = o.h || 130, L = 38, B = 18, T = 8, n = vals.length, real = vals.filter(v => v != null);
    if (!real.length) return `<div class="empty">${o.empty || 'Nothing to show yet.'}</div>`;
    let mn = o.min ?? Math.min(...real), mx = o.max ?? Math.max(...real); if (mx === mn) { mx += 1; mn = Math.max(0, mn - 1); }
    const x = i => n === 1 ? (L + W) / 2 : L + i * (W - L - 6) / (n - 1), y = v => T + (1 - (v - mn) / (mx - mn)) * (H - T - B);
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || 'Chart')}">`;
    for (const v of [mn, (mn + mx) / 2, mx]) s += `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="${v === mn ? '' : '2 4'}"/><text x="${L - 4}" y="${y(v) + 3}" text-anchor="end">${o.fmt ? o.fmt(v) : kfmt(v)}</text>`;
    let d = '', pen = false, area = '';
    vals.forEach((v, i) => { if (v == null) { pen = false; return; } d += (pen ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1); pen = true; });
    if (o.fill && !vals.includes(null)) area = `<path d="${d}L${x(n - 1)} ${y(mn)}L${x(0)} ${y(mn)}Z" fill="${o.color}" opacity=".14"/>`;
    s += area + `<path d="${d}" fill="none" stroke="${o.color || 'var(--violet)'}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    if (o.dots !== false) vals.forEach((v, i) => { if (v != null && (n <= 40 || i === n - 1)) s += `<circle cx="${x(i)}" cy="${y(v)}" r="${i === n - 1 ? 3.8 : 2.6}" fill="${o.dotColor ? o.dotColor(v) : o.color || 'var(--violet)'}" stroke="var(--card)" stroke-width="1.2"/>`; });
    if (o.labels) { s += `<text x="${L}" y="${H - 4}">${o.labels[0]}</text><text x="${W - 4}" y="${H - 4}" text-anchor="end">${o.labels[1]}</text>`; }
    return s + '</svg>';
  };
  const hbars = rows => { const mx = Math.max(...rows.map(r => r.v), 1); return rows.map(r => `<div class="skillmini" style="grid-template-columns:${r.wide ? '104px' : '26px'} 1fr 58px"><span class="small" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.l}</span>${Q.bar(r.v / mx, r.c)}<span class="small mute num" style="text-align:right">${r.t}</span></div>`).join(''); };

  Q.views.stats = {
    render(root) {
      const S = Q.S, N = Q.statRange, today = Q.today();
      const days = [...Array(N)].map((_, i) => Q.addDays(today, i - N + 1)), inR = new Set(days), from = Q.parseKey(days[0]).getTime();
      // engagement: things done per day
      const act = {}; const bump = k => { act[k] = (act[k] || 0) + 1; };
      S.log.forEach(e => bump(dayK(e.t))); S.entries.forEach(e => bump(dayK(e.ts))); S.meals.forEach(m => bump(m.date)); S.workouts.forEach(w => bump(dayK(w.end))); S.events.forEach(e => { if (e.kind === 'task' || e.kind === 'good' || e.kind === 'bad') bump(dayK(e.ts)); });
      const activeDays = days.filter(k => act[k]).length;
      let streak = 0, k = act[today] ? today : Q.addDays(today, -1); while (act[k]) { streak++; k = Q.addDays(k, -1); }
      let best = 0, run = 0; const allDays = Object.keys(act).sort(); for (let i = 0; i < allDays.length; i++) { run = i && Q.addDays(allDays[i - 1], 1) === allDays[i] ? run + 1 : 1; best = Math.max(best, run); }
      // heatmap: last 18 weeks, Monday-first columns
      const weeks = 18, end = Q.parseKey(today), lastMon = Q.addDays(today, -((end.getDay() + 6) % 7)), start = Q.addDays(lastMon, -7 * (weeks - 1));
      const mxA = Math.max(1, ...Object.values(act));
      let heat = '';
      for (let w = 0; w < weeks; w++) for (let d = 0; d < 7; d++) { const kk = Q.addDays(start, w * 7 + d), v = act[kk] || 0, fut = kk > today; heat += `<rect x="${w * 17}" y="${d * 17}" width="14" height="14" rx="3.5" fill="${fut ? 'transparent' : v ? 'var(--gold)' : 'var(--line)'}" opacity="${v ? (.3 + .7 * Math.min(1, v / mxA)).toFixed(2) : fut ? 0 : .55}"><title>${kk}: ${v} logged</title></rect>`; }
      const heatSvg = `<svg class="chart" viewBox="-2 -2 ${weeks * 17 + 2} ${7 * 17 + 2}" role="img" aria-label="Active days over the last ${weeks} weeks">${heat}</svg>`;
      // XP per day stacked by skill
      const xpDays = days.map(k => ({ k, parts: [...S.skills.map(s => ({ v: 0, c: s.color, id: s.id })), { v: 0, c: '#e0a020', id: '' }] }));
      const idx = Object.fromEntries(days.map((k, i) => [k, i])), sIdx = Object.fromEntries(S.skills.map((s, i) => [s.id, i])); sIdx[''] = S.skills.length;
      let xpRange = 0; S.log.forEach(e => { const i = idx[dayK(e.t)]; if (i == null || sIdx[e.k] == null) return; xpDays[i].parts[sIdx[e.k]].v += e.x; xpRange += e.x; });
      // cumulative XP and character level
      let cum = S.log.filter(e => e.t < from).reduce((s, e) => s + e.x, 0); const cumVals = days.map((k, i) => { cum += xpDays[i].parts.reduce((s, p) => s + p.v, 0); return cum; });
      // focus minutes per day, by place
      const focusDays = days.map(k => ({ k, parts: [{ v: 0, c: 'var(--violet)' }] })), byPlace = {};
      S.sessions.forEach(s => { const i = idx[dayK(s.end)]; if (i == null) return; focusDays[i].parts[0].v += s.min; { const pk = (Q.P.ALIAS[s.place] || s.place) + '|' + (s.host || ''); byPlace[pk] = (byPlace[pk] || 0) + s.min; } });
      const focusMin = focusDays.reduce((s, d) => s + d.parts[0].v, 0), sessN = S.sessions.filter(s => inR.has(dayK(s.end))).length, cleanN = S.sessions.filter(s => inR.has(dayK(s.end)) && s.full && !s.leaves).length;
      // tasks completed (share of planned)
      const taskRate = days.map(k => { const t = Q.tasksOn(k); return t.length ? t.filter(x => Q.isDone(x, k)).length / t.length * 100 : null; });
      const tasksDone = days.reduce((s, k) => s + Q.tasksOn(k).filter(x => Q.isDone(x, k)).length, 0);
      // mood
      const moodBy = Q.moodByDay(), moodVals = days.map(k => moodBy[k] ? moodBy[k].reduce((a, b) => a + b, 0) / moodBy[k].length : null);
      const moodCount = [0, 0, 0, 0, 0]; S.entries.forEach(e => { if (e.mood && inR.has(dayK(e.ts))) moodCount[e.mood - 1]++; });
      // food
      const kcalDays = days.map(k => ({ k, parts: [{ v: Q.dayFood(k).kcal, c: 'color-mix(in srgb, var(--warn) 75%, var(--card))' }] }));
      const protVals = days.map(k => { const f = Q.dayFood(k); return f.items.length ? f.p : null; });
      const loggedFoodDays = days.filter(k => Q.dayFood(k).items.length).length;
      // training
      const wks = S.workouts.filter(w => inR.has(dayK(w.end)));
      const volDays = days.map(k => ({ k, parts: [{ v: wks.filter(w => dayK(w.end) === k).reduce((s, w) => s + (w.vol || 0), 0) * (S.profile.units === 'lb' ? 2.20462 : 1), c: 'var(--bad)' }] }));
      const used = [...new Set(S.workouts.flatMap(w => w.ex.map(e => e.exId)))].filter(id => ['w', 'bw', 'cardio', 'time'].includes(Q.ex(id).type));
      if (!used.includes(Q.statEx)) Q.statEx = used.find(id => Q.ex(id).type === 'w') || used[0] || null;
      let exChart = '<div class="empty">Finish a workout to chart a lift here.</div>';
      if (Q.statEx) {
        const ex = Q.ex(Q.statEx), pts = [];
        for (const w of S.workouts) { const e = w.ex.find(e => e.exId === ex.id); if (!e) continue; let v = 0; for (const s of e.sets) v = Math.max(v, ex.type === 'w' ? (+s.w || 0) * (1 + (+s.r || 0) / 30) * (S.profile.units === 'lb' ? 2.20462 : 1) : ex.type === 'bw' ? +s.r || 0 : ex.type === 'time' ? +s.sec || 0 : +s.km || 0); pts.push({ t: w.end, v }); }
        exChart = line(pts.map(p => p.v), { color: 'var(--bad)', fill: true, label: ex.name + ' progress', labels: [short(dayK(pts[0].t)), short(dayK(pts[pts.length - 1].t))], fmt: v => Q.num(v, 0) });
      }
      const skillRows = S.skills.map(s => ({ s, xp: Q.skillXP(s.id), lv: Q.skillLevel(s.id) })).sort((a, b) => b.xp - a.xp);
      const c = Q.charLevel();
      // quests, meditation, habits and karma
      const evDays = (kind, col) => days.map(k => ({ k, parts: [{ v: S.events.filter(e => e.kind === kind && dayK(e.ts) === k).length, c: col }] }));
      const qDays = days.map(k => ({ k, parts: Q.DIFF.map((d, i) => ({ v: S.quests.filter(q => q.status === 'done' && q.diff === i && dayK(q.doneAt) === k).length, c: d.c })) })), qN = qDays.reduce((s, d) => s + d.parts.reduce((a, p) => a + p.v, 0), 0);
      const medDays = days.map(k => ({ k, parts: [{ v: S.med.filter(m => dayK(m.end) === k).reduce((s, m) => s + m.min, 0), c: 'var(--good)' }] })), medMin = medDays.reduce((s, d) => s + d.parts[0].v, 0);
      const hc = (k, g) => S.habits.filter(h => !!h.good === g).reduce((s, h) => s + (h.log[k] || 0), 0), hDays = days.map(k => ({ k, parts: [{ v: hc(k, true), c: 'var(--good)' }, { v: hc(k, false), c: 'var(--bad)' }] })), hG = hDays.reduce((s, d) => s + d.parts[0].v, 0), hB = hDays.reduce((s, d) => s + d.parts[1].v, 0);
      const kVals = days.map(k => { const e = Q.parseKey(k).getTime() + 864e5 - 1; return Q.conduct(Math.min(e, Date.now())); }), whole = v => Q.num(v, v < 5 && v % 1 ? 1 : 0), key = l => `<div class="row" style="gap:12px;margin-top:6px">${l.map(([n, col]) => `<span class="tiny lkey"><i style="background:${col}"></i>${n}</span>`).join('')}</div>`; void evDays;
      root.innerHTML = `<div class="wrap">
        <div class="viewhead"><h1>Stats</h1>
          <div class="seg">${[[7, 'Week'], [30, 'Month'], [90, '90 days']].map(([n, l]) => `<button class="${n === N ? 'on' : ''}" data-a="statRange" data-n="${n}">${l}</button>`).join('')}</div></div>
        <div class="grid4">
          <div class="tile"><span class="lbl">Active days</span><span class="big num">${activeDays}<span class="small mute"> / ${N}</span></span><span class="small mute">${Math.round(activeDays / N * 100)}% of days</span></div>
          ${S.profile.gentle ? `<div class="tile"><span class="lbl">Done</span><span class="big num">${S.events.filter(e => inR.has(dayK(e.ts)) && e.kind !== 'bad').length}</span><span class="small mute">things finished</span></div>` : `<div class="tile"><span class="lbl">Streak</span><span class="big num">${streak}</span><span class="small mute">best ever ${best}</span></div>`}
          <div class="tile"><span class="lbl">XP earned</span><span class="big num" style="color:var(--gold)">${Q.num(xpRange, 0)}</span><span class="small mute">Lv ${c.L} · ${Q.title(c.L)}</span></div>
          <div class="tile"><span class="lbl">Focus</span><span class="big num">${Q.num(focusMin / 60, 1)}<span class="small mute"> h</span></span><span class="small mute">${sessN} session${sessN === 1 ? '' : 's'}</span></div></div>
        <div class="cols even"><div class="card"><div class="cardhead"><h2>Activity</h2><span class="small mute">last 18 weeks</span></div>${heatSvg}
          <div class="row between tiny mute" style="margin-top:6px"><span>Each square is a day: brighter means more logged</span><span>${Object.keys(act).length} active days in total</span></div></div>
        <div class="card"><div class="cardhead"><h2>XP per day</h2><span class="small mute">by skill</span></div>${xpRange ? bars(xpDays, { label: 'XP per day by skill' }) : '<div class="empty">No XP in this period yet.</div>'}
          <div class="row" style="gap:10px;margin-top:6px">${S.skills.filter(s => xpDays.some(d => d.parts[sIdx[s.id]].v)).map(s => `<span class="tiny" style="display:inline-flex;align-items:center;gap:4px"><i style="width:9px;height:9px;border-radius:3px;background:${s.color};display:inline-block"></i>${esc(s.name)}</span>`).join('')}</div></div></div>
        <div class="grid2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))">
          <div class="card"><div class="cardhead"><h2>Total XP</h2><span class="small mute num">${Q.num(Q.totalXP(), 0)}</span></div>${line(cumVals, { color: 'var(--gold)', fill: true, dots: false, label: 'Total XP over time', labels: [short(days[0]), 'Today'] })}</div>
          <div class="card"><h2>Skill levels</h2><div class="stack" style="gap:7px">${skillRows.map(({ s, xp, lv }) => `<div class="skillmini tap" style="grid-template-columns:26px 1fr 78px" data-a="openSky" data-id="${s.id}"><span>${s.icon}</span>${Q.bar(lv.frac, s.color)}<span class="small mute num" style="text-align:right">Lv ${lv.L} · ${Q.num(xp, 0)}</span></div>`).join('')}</div></div>
          <div class="card"><div class="cardhead"><h2>Quests finished</h2><span class="small mute">${qN} in this period</span></div>${qN ? bars(qDays, { label: 'Quests finished per day by difficulty', fmt: whole }) + key(Q.DIFF.map(d => [d.n, d.c])) : '<div class="empty">Finished quests show up here, coloured by difficulty.</div>'}</div>
          <div class="card"><div class="cardhead"><h2>Meditation</h2><span class="small mute">${medMin} minutes</span></div>${medMin ? bars(medDays, { label: 'Minutes meditated per day', fmt: v => Q.num(v, 0) + 'm' }) : '<div class="empty">Sit for a minute or more and it is counted here.</div>'}</div>
          <div class="card"><div class="cardhead"><h2>Habits</h2><span class="small mute">${hG} good, ${hB} to loosen</span></div>${hG + hB ? bars(hDays, { label: 'Habits logged per day', fmt: whole }) + key([['Good', 'var(--good)'], ['To loosen', 'var(--bad)']]) : '<div class="empty">Log habits in Karma to see them side by side.</div>'}</div>
          <div class="card"><div class="cardhead"><h2>Halo or horns</h2><span class="small mute">morals and habits</span></div>${line(kVals, { min: -100, max: 100, color: '#8a6af0', label: 'Conduct over time', fmt: v => v > 0 ? 'Angel' : v < 0 ? 'Devil' : 'Even', labels: [short(days[0]), 'Today'], empty: 'Weigh up a thought or log a habit to start this line.' })}</div>
          <div class="card"><div class="cardhead"><h2>Focus time</h2><span class="small mute">${cleanN} without leaving</span></div>${focusMin ? bars(focusDays, { label: 'Focus minutes per day', fmt: v => Q.num(v, 0) + 'm' }) : '<div class="empty">Send your avatar somewhere to start tracking focus time.</div>'}
            ${Object.keys(byPlace).length ? `<div class="stack" style="gap:6px;margin-top:8px">${hbars(Object.entries(byPlace).sort((a, b) => b[1] - a[1]).map(([pk, m]) => { const [p, hst] = pk.split('|'); return [p, m, hst]; }).filter(([p]) => Q.P.PLACES[p]).map(([p, m, hst]) => ({ l: Q.P.PLACES[p].icon + ' ' + esc(Q.placeName(p, hst)), v: m, c: 'var(--violet)', t: m >= 60 ? Q.num(m / 60, 1) + ' h' : m + ' min', wide: 1 })))}</div>` : ''}</div>
          <div class="card"><div class="cardhead"><h2>Plan completed</h2><span class="small mute">${tasksDone} tasks done</span></div>${line(taskRate, { color: 'var(--good)', min: 0, max: 100, label: 'Share of planned tasks done each day', fmt: v => Math.round(v) + '%', labels: [short(days[0]), 'Today'], empty: 'Plan some tasks to see how much of each day you complete.' })}</div>
          <div class="card"><div class="cardhead"><h2>Mood</h2><span class="small mute">${moodCount.reduce((a, b) => a + b, 0)} check-ins</span></div>${line(moodVals, { min: 1, max: 5, color: 'var(--violet)', dotColor: v => Q.MOODS[Math.round(v) - 1].c, label: 'Average mood per day', fmt: v => Q.MOODS[Math.round(v) - 1].name, labels: [short(days[0]), 'Today'], empty: 'Check in from the Diary to chart your mood.' })}
            ${moodCount.some(Boolean) ? `<div class="stack" style="gap:6px;margin-top:8px">${hbars([4, 3, 2, 1, 0].map(i => ({ l: Q.faceSVG(i + 1, 18), v: moodCount[i], c: Q.MOODS[i].c, t: moodCount[i] + '×' })))}</div>` : ''}</div>
          <div class="card"><div class="cardhead"><h2>Calories</h2><span class="small mute">${loggedFoodDays} days logged</span></div>${loggedFoodDays ? bars(kcalDays, { target: S.targets.kcal, label: 'Calories per day against your target' }) : '<div class="empty">Log meals in Food to see calories against your target.</div>'}
            ${protVals.some(v => v != null) ? `<h3 style="margin:10px 0 4px">Protein (g)</h3>${line(protVals, { color: 'var(--m5)', min: 0, label: 'Protein per day', labels: [short(days[0]), 'Today'] })}` : ''}</div>
          <div class="card"><div class="cardhead"><h2>Training volume</h2><span class="small mute">${wks.length} workout${wks.length === 1 ? '' : 's'}</span></div>${wks.length ? bars(volDays, { label: 'Training volume per day', fmt: v => v >= 1000 ? Q.num(v / 1000, 1) + 'k' : Q.num(v, 0) }) : '<div class="empty">No workouts in this period.</div>'}</div>
          <div class="card"><div class="cardhead"><h2>Lift progress</h2>${used.length ? `<select id="statEx" data-ch="statEx" style="width:auto;min-height:34px;padding:5px 10px">${used.map(id => `<option value="${id}" ${id === Q.statEx ? 'selected' : ''}>${esc(Q.ex(id).name)}</option>`).join('')}</select>` : ''}</div>
            ${exChart}${Q.statEx ? `<div class="tiny mute" style="margin-top:4px">${({ w: 'Estimated one-rep max (' + S.profile.units + ')', bw: 'Most reps in a set', time: 'Longest hold (s)', cardio: 'Distance (km)' })[Q.ex(Q.statEx).type]}, all time</div>` : ''}</div>
        </div>
      </div>`;
    }
  };
  Q.A.statRange = el => { Q.statRange = +el.dataset.n; Q.render(); };
  Q.A.statEx = el => { Q.statEx = el.value; Q.render(); };
})();
