/* Karma: reads mood, health, habits and morals from the rest of the app, and shows them on your avatar.
   Aura = mood. Glowing or undead = how well your body is looked after. Halo and wings, or horns = morals and habits. */
'use strict';
(() => {
  const { esc } = Q, P = Q.P, DAY = 864e5, clamp = Q.clamp;
  Q.MORALS = [{ name: 'Devilish', c: '#d8405a' }, { name: 'Cheeky', c: '#e8824a' }, { name: 'Neutral', c: '#a9a4c0' }, { name: 'Kind', c: '#5fb4ee' }, { name: 'Angelic', c: '#f0c040' }];
  // Moral faces, from devil to angel, in the style that is switched on.
  Q.moralSVG = (m, size = 40) => {
    const k = Q.MORALS[m - 1], ink = '#2b2038';
    if (P.art() === 'anime') {
      const eye = m === 5 ? '<path d="M14 25q3-3.5 6 0M28 25q3-3.5 6 0" stroke="#2b2038" stroke-width="2" fill="none" stroke-linecap="round"/>' : `<ellipse cx="17" cy="25" rx="2.7" ry="3.6" fill="${ink}"/><ellipse cx="31" cy="25" rx="2.7" ry="3.6" fill="${ink}"/><circle cx="16" cy="23.5" r="1" fill="#fff"/><circle cx="30" cy="23.5" r="1" fill="#fff"/>${m <= 2 ? `<path d="M12 ${m === 1 ? 19 : 20}l8 ${m === 1 ? 3 : 1}M36 ${m === 1 ? 19 : 20}l-8 ${m === 1 ? 3 : 1}" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>` : ''}`;
      const mouth = ['<path d="M16 32q8 7 16 0z" fill="#fff" stroke="#2b2038" stroke-width="1.7" stroke-linejoin="round"/>', '<path d="M18 33q7 4 12-2" stroke="#2b2038" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M27 33l1.5 3 1.5-4z" fill="#fff" stroke="#2b2038"/>', '<path d="M19 33h10" stroke="#2b2038" stroke-width="2" stroke-linecap="round"/>', '<path d="M18 32q6 5 12 0" stroke="#2b2038" stroke-width="2" fill="none" stroke-linecap="round"/>', '<path d="M17 31q7 8 14 0z" fill="#b0405a" stroke="#2b2038" stroke-width="1.7"/>'][m - 1];
      const top = m <= 2 ? `<path d="M11 15Q7 9 9 ${m === 1 ? 2 : 6}q7 2 9 9zM37 15q4-6 2-${m === 1 ? 13 : 9}-7 2-9 9z" fill="#b3283c" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round"/>` : m === 5 ? '<path d="M6 30Q-1 20 3 14q6 4 9 12zM42 30q7-10 3-16-6 4-9 12z" fill="#fff" stroke="#2b2038" stroke-width="1.5"/><ellipse cx="24" cy="6" rx="10" ry="3" fill="none" stroke="#c98a1a" stroke-width="4"/><ellipse cx="24" cy="6" rx="10" ry="3" fill="none" stroke="#ffe48a" stroke-width="2.2"/>' : m === 4 ? '<ellipse cx="24" cy="6" rx="8" ry="2.4" fill="none" stroke="#ffd76a" stroke-width="2" opacity=".75"/>' : '';
      return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-label="${k.name}">${top}<circle cx="24" cy="27" r="16" fill="${k.c}" stroke="${ink}" stroke-width="2"/><path d="M12 22a13 13 0 0 1 9-8" stroke="#fff" stroke-width="3" opacity=".5" fill="none" stroke-linecap="round"/><ellipse cx="13" cy="31" rx="2.6" ry="1.6" fill="#ff5a7a" opacity=".45"/><ellipse cx="35" cy="31" rx="2.6" ry="1.6" fill="#ff5a7a" opacity=".45"/>${eye}${mouth}</svg>`.replace(/(\.\d)00/g, '$1');
    }
    const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`; let r = [[4, 7], [2, 9], [1, 10], [1, 10], [1, 10], [1, 10], [2, 9], [4, 7]].map(([a, b], y) => R(a + 1, y + 4, b - a + 1, 1, k.c)).join('') + R(3, 5, 2, 1, 'rgba(255,255,255,.45)') + R(5, 7, 1, m === 5 ? 1 : 2, ink) + R(8, 7, 1, m === 5 ? 1 : 2, ink);
    if (m <= 2) r += R(2, 3, 2, 2, '#b3283c') + R(10, 3, 2, 2, '#b3283c') + (m === 1 ? R(1, 1, 2, 2, '#d4404f') + R(11, 1, 2, 2, '#d4404f') + R(4, 6, 1, 1, ink) + R(9, 6, 1, 1, ink) : ''); if (m === 5) r += R(4, 0, 6, 1, '#ffe48a') + R(3, 1, 1, 1, '#ffd24a') + R(10, 1, 1, 1, '#ffd24a') + R(4, 2, 6, 1, '#ffd24a') + R(0, 6, 2, 4, '#fff') + R(12, 6, 2, 4, '#fff'); if (m === 4) r += R(5, 1, 4, 1, '#ffe48a');
    r += [R(4, 9, 6, 1, ink) + R(5, 10, 4, 1, '#fff'), R(5, 10, 3, 1, ink) + R(8, 9, 1, 1, ink), R(5, 10, 4, 1, ink), R(4, 9, 1, 1, ink) + R(5, 10, 4, 1, ink) + R(9, 9, 1, 1, ink), R(4, 9, 6, 1, ink) + R(5, 10, 4, 1, '#b0405a')][m - 1];
    return `<svg viewBox="0 0 14 14" width="${size}" height="${size}" shape-rendering="crispEdges" aria-label="${k.name}">${r}</svg>`;
  };
  Q.moralPicker = (val, toggle, pick) => `<div class="moralbox ${val ? 'on' : ''}"><div class="row between"><span>Weigh this up morally</span>${Q.toggle(toggle, val)}</div>${val ? `<div class="faces">${[1, 2, 3, 4, 5].map(m => `<button class="face ${val === m ? 'on' : ''}" style="--c:${Q.MORALS[m - 1].c}" data-a="${pick}" data-v="${m}">${Q.moralSVG(m, 42)}${Q.MORALS[m - 1].name}</button>`).join('')}</div>` : ''}</div>`;

  /* ---------- the sums ---------- */
  const deeds = () => {
    const out = []; for (const e of Q.S.entries) if (e.moral && e.moral !== 3) out.push({ ts: e.ts, v: (e.moral - 3) * 1.5 }); for (const t of Q.S.thoughts) if (t.moral && t.moral !== 3) out.push({ ts: t.ts, v: (t.moral - 3) * 1.5 });
    for (const h of Q.S.habits) for (const k in h.log) out.push({ ts: Q.parseKey(k).getTime() + 12 * 36e5, v: (h.good ? 1 : -1) * Math.min(3, h.log[k]) }); return out;
  };
  // Everything fades: a deed counts half as much after a week, so nobody is stuck with their worst day.
  Q.conduct = (at = Date.now(), list = deeds()) => { let s = 0, n = 0; for (const d of list) { const a = (at - d.ts) / DAY; if (a < -1 || a > 45) continue; s += d.v * .5 ** (Math.max(0, a) / 7); n++; } return n ? Math.round(Math.tanh(s / 9) * 100) : null; };
  const moodAt = at => { let s = 0, w = 0; for (const e of Q.S.entries) { const a = (at - e.ts) / DAY; if (!e.mood || a < 0 || a > 4) continue; const k = .5 ** a; s += e.mood * k; w += k; } return w ? s / w : null; };
  // Body looks only at days you logged, and at eating enough as much as not too much. Nothing logged means nothing shown.
  Q.bodyScore = () => {
    const S = Q.S, parts = [], today = Q.today(), late = new Date().getHours() >= 20, days = [...Array(5)].map((_, i) => Q.addDays(today, -i)).filter((k, i) => i || late);
    const food = days.map(k => Q.dayFood(k)).filter(d => d.items.length && d.kcal); if (food.length) { const f = v => v < .8 ? clamp((v - .35) / .45, 0, 1) : v <= 1.25 ? 1 : clamp(1 - (v - 1.25) / .8, 0, 1); parts.push({ n: 'Fuel', v: food.reduce((s, d) => s + f(d.kcal / S.targets.kcal), 0) / food.length }, { n: 'Protein', v: food.reduce((s, d) => s + clamp(d.p / S.targets.p, 0, 1), 0) / food.length }); }
    const wat = days.concat(late ? [] : []).map(k => S.water[k]).filter(v => v); if (wat.length) parts.push({ n: 'Water', v: wat.reduce((s, v) => s + clamp(v / S.targets.water, 0, 1), 0) / wat.length });
    if (S.workouts.length) { const d = (Date.now() - S.workouts[S.workouts.length - 1].end) / DAY; if (d < 21) parts.push({ n: 'Movement', v: clamp(1.15 - d / 9, .2, 1) }); }
    const ent = S.entries.filter(e => Date.now() - e.ts < 4 * DAY); if (ent.some(e => e.acts.includes('sleep'))) parts.push({ n: 'Sleep', v: 1 });
    if (S.med.some(m => Date.now() - m.end < 3 * DAY)) parts.push({ n: 'Stillness', v: 1 });
    return parts.length < 2 ? { v: null, parts } : { v: parts.reduce((s, p) => s + p.v, 0) / parts.length, parts };
  };
  const auraOf = m => { const i = clamp(m - 1, 0, 4), a = Math.floor(i), b = Math.min(4, a + 1), C = ['#e05a5a', '#f09a4a', '#d8c86a', '#6fd07a', '#4fd0e0']; return P.mix(C[a], C[b], i - a); };
  let memo = null, at = 0;
  Q.karma = () => { if (memo && Date.now() - at < 4000) return memo; at = Date.now(); const mood = moodAt(at), body = Q.bodyScore(), con = Q.conduct(at); return memo = { mood, body, con, wing: con == null ? 0 : con >= 50 ? 2 : con >= 14 ? 1 : con <= -50 ? -2 : con <= -14 ? -1 : 0, total: con }; };
  // Your look with karma on top. Every scene uses this, so the switches work everywhere at once.
  let look = null, lookKey = '';
  Q.meLook = () => {
    const S = Q.S, o = S.profile.karma, k = o.on ? Q.karma() : null, fx = k ? { aura: o.aura && k.mood != null ? auraOf(k.mood) : null, sick: o.body && k.body.v != null && k.body.v < .36 ? 1 : 0, glow: o.body && k.body.v != null && k.body.v > .75 ? 1 : 0, wing: o.wings ? k.wing : 0 } : null, key = JSON.stringify([S.avatar, fx]);
    if (key !== lookKey) { lookKey = key; look = { ...S.avatar, fx }; } return look;
  };
  const save = Q.save; Q.save = () => { memo = null; save(); };

  /* ---------- the tab ---------- */
  const word = k => k.total == null ? 'Unwritten' : k.total >= 60 ? 'Radiant' : k.total >= 25 ? 'In the light' : k.total > -25 ? 'In balance' : k.total > -60 ? 'In the shade' : 'Deep in the dark';
  const dots = h => { let s = ''; for (let i = 6; i >= 0; i--) { const k = Q.addDays(Q.today(), -i), v = h.log[k] || 0; s += `<i class="${v ? 'on' : ''}" title="${Q.dayLabel(k)}: ${v}"></i>`; } return `<span class="hdots ${h.good ? '' : 'bad'}">${s}</span>`; };
  const habit = h => { const n = h.log[Q.today()] || 0; return `<div class="habit"><span class="hicon tap" data-a="habitEdit" data-id="${h.id}">${h.icon}</span><div class="grow tap" data-a="habitEdit" data-id="${h.id}"><b>${esc(h.name)}</b>${dots(h)}</div>${n ? `<button class="iconbtn ghosty" data-a="habitLess" data-id="${h.id}" aria-label="Take one back">−</button>` : ''}<button class="btn small ${n ? 'primary' : ''}" data-a="habitLog" data-id="${h.id}">${n ? (n > 1 ? n + '×' : '✓') : h.good ? 'Did it' : 'Slipped'}</button></div>`; };
  Q.views.karma = {
    render(root) {
      const S = Q.S, k = Q.karma(), o = S.profile.karma, pos = k.total == null ? 50 : (k.total + 100) / 2, wk = Date.now() - 7 * DAY, feed = [...S.entries.filter(e => e.moral).map(e => ({ ts: e.ts, m: e.moral, t: e.title || e.text || 'Diary entry' })), ...S.thoughts.filter(t => t.moral).map(t => ({ ts: t.ts, m: t.moral, t: t.text || 'A thought' }))].sort((a, b) => b.ts - a.ts).slice(0, 6);
      const layer = (key, icon, name, say, body) => `<div class="layer ${o.on && o[key] ? '' : 'off'}"><span class="licon">${icon}</span><div class="grow"><b>${name}</b><div class="small mute">${say}</div>${body || ''}</div>${Q.toggle('karmaPart', o[key], `data-k="${key}" aria-label="Show ${name}"`)}</div>`;
      const pct = v => Math.round(v * 100) + '%';
      root.innerHTML = `<div class="wrap"><div class="viewhead"><h1>Karma</h1><div class="row nowrap"><span class="small mute">Show on avatar</span>${Q.toggle('karmaOn', o.on)}</div></div>
        <div class="cols"><div class="stack"><div class="card karmahero"><canvas id="karmaFig"></canvas><div class="kword">${word(k)}</div><div class="kscale" role="img" aria-label="Karma ${k.total == null ? 'not known yet' : k.total + ' of 100'}">${Q.moralSVG(1, 30)}<div class="kbar"><i style="left:${pos}%"></i></div>${Q.moralSVG(5, 30)}</div>
          <p class="small mute">${k.total == null ? 'Log a habit or weigh up a diary entry or thought, and this starts to move.' : 'Made from your habits and what you weigh up. It fades by half each week, so any day can turn it. A low mood never counts against you.'}</p></div>
          <div class="card">${layer('aura', '🔆', 'Aura', k.mood == null ? 'Colour comes from your mood check-ins.' : `Mood has been ${Q.MOODS[Math.round(k.mood) - 1].name.toLowerCase()} lately.`, k.mood == null ? '' : `<span class="aswatch" style="background:${auraOf(k.mood)}"></span>`)}
          ${layer('body', k.body.v != null && k.body.v < .36 ? '🧟' : '💚', 'Body', k.body.v == null ? 'Log food, water or a workout to show it.' : k.body.v > .75 ? 'Glowing.' : k.body.v < .36 ? 'Running on empty. A proper meal and some water bring you back.' : 'Ticking along.', k.body.parts.length ? `<div class="bparts">${k.body.parts.map(p => `<span>${p.n}</span>${Q.bar(p.v, p.v > .7 ? 'var(--good)' : p.v > .36 ? 'var(--warn)' : 'var(--bad)')}<span class="num">${pct(p.v)}</span>`).join('')}</div>` : '')}
          ${layer('wings', k.wing < 0 ? '😈' : '😇', 'Halo or horns', k.con == null ? 'Grows from habits and anything you weigh up morally.' : k.wing === 2 ? 'Halo and wings.' : k.wing === 1 ? 'A halo.' : k.wing === -1 ? 'Little horns.' : k.wing === -2 ? 'Horns and wings.' : 'Neither, for now.')}</div></div>
        <div class="stack"><div class="card"><div class="cardhead"><h2>Good habits</h2><button class="btn small" data-a="habitNew" data-v="1">＋ Add</button></div>${S.habits.filter(h => h.good).map(habit).join('') || '<div class="empty">Things you like having done.</div>'}</div>
          <div class="card"><div class="cardhead"><h2>Habits to loosen</h2><button class="btn small" data-a="habitNew" data-v="0">＋ Add</button></div>${S.habits.filter(h => !h.good).map(habit).join('') || '<div class="empty">Things you would rather do less. Noticing one is already half the work.</div>'}</div>
          <div class="card"><h2>Last seven days</h2><div class="grid4"><div class="hstat"><b class="num">${S.workouts.filter(w => w.end > wk).length}</b><span>workouts</span></div><div class="hstat"><b class="num">${S.med.filter(m => m.end > wk).reduce((s, m) => s + m.min, 0)}</b><span>calm minutes</span></div><div class="hstat"><b class="num">${[...Array(7)].filter((_, i) => Q.dayFood(Q.addDays(Q.today(), -i)).items.length).length}</b><span>days of food logged</span></div><div class="hstat"><b class="num">${S.entries.filter(e => e.mood && e.ts > wk).length}</b><span>mood check-ins</span></div></div></div>
          <div class="card"><div class="cardhead"><h2>Weighed up</h2><button class="btn small" data-a="newDeed">＋ Note a deed</button></div>${feed.length ? `<div class="list">${feed.map(f => `<div class="li">${Q.moralSVG(f.m, 30)}<div class="grow"><div>${esc(f.t.slice(0, 90))}</div><div class="tiny mute">${Q.ago(f.ts)}</div></div></div>`).join('')}</div>` : '<div class="empty">Switch on “Weigh this up morally” in a diary entry or thought and it shows here.</div>'}</div></div></div></div>`;
      P.mount(Q.$('#karmaFig'), () => ({ portrait: true, look: Q.meLook(), wide: 1.35 }));
    }
  };
  Q.A.karmaOn = () => { const o = Q.S.profile.karma; o.on = !o.on; Q.save(); Q.render(); };
  Q.A.karmaPart = el => { const o = Q.S.profile.karma, k = el.dataset.k; o[k] = !o[k]; if (o[k]) o.on = true; Q.save(); Q.render(); };
  Q.A.newDeed = () => Q.composeThought({ moral: 3 });
  const hab = id => Q.S.habits.find(h => h.id === id);
  Q.A.habitLog = el => { const h = hab(el.dataset.id), k = Q.today(), n = h.log[k] = (h.log[k] || 0) + 1, ref = `h:${h.id}:${k}`; Q.event({ kind: h.good ? 'good' : 'bad', icon: h.icon, title: h.name, detail: (h.good ? 'Good habit' : 'Habit to loosen') + (n > 1 ? `, ${n}×` : ''), ref }); if (h.good && n === 1) Q.gain('mind', 4, h.name, ref); Q.save(); Q.render(); };
  Q.A.habitLess = el => { const h = hab(el.dataset.id), k = Q.today(), ref = `h:${h.id}:${k}`; if (--h.log[k] <= 0) { delete h.log[k]; Q.revoke(ref); } else { const e = Q.S.events.find(x => x.ref === ref); if (e) e.detail = (h.good ? 'Good habit' : 'Habit to loosen') + (h.log[k] > 1 ? `, ${h.log[k]}×` : ''); } Q.save(); Q.render(); };
  const IDEAS = { 1: [['🤸', 'Stretched'], ['📖', 'Read a few pages'], ['💊', 'Took my meds'], ['🚿', 'Showered'], ['🌳', 'Got outside'], ['🤝', 'Helped someone'], ['🛏️', 'Early night'], ['🐕', 'Proper dog walk']], 0: [['📱', 'Doomscrolling'], ['🌙', 'Stayed up too late'], ['😤', 'Snapped at someone'], ['🚬', 'Smoked'], ['🙈', 'Dodged a message'], ['💸', 'Impulse buy']] };
  const sheet = h => { Q._h = h; Q.sheet(`<div class="sheethead"><h2>${h.id ? 'Edit habit' : h.good ? 'New good habit' : 'New habit to loosen'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div><div class="row nowrap"><input type="text" id="hIcon" value="${esc(h.icon)}" maxlength="4" style="width:64px;text-align:center;font-size:22px" aria-label="Icon"><input type="text" id="hName" class="grow" value="${esc(h.name)}" placeholder="Name it" autofocus></div>${h.id ? '' : `<div class="chips">${IDEAS[h.good ? 1 : 0].map(([i, n]) => `<button class="chip" data-a="hIdea" data-i="${i}" data-n="${n}">${i} ${n}</button>`).join('')}</div>`}<div class="row between">${h.id ? '<button class="btn danger" data-a="hDel">Delete</button>' : '<span></span>'}<button class="btn primary" data-a="hSave">Save</button></div>`); };
  Q.A.habitNew = el => sheet({ id: '', icon: '⭐', name: '', good: el.dataset.v === '1', log: {} });
  Q.A.habitEdit = el => sheet(hab(el.dataset.id));
  Q.A.hIdea = el => { Q.$('#hIcon').value = el.dataset.i; Q.$('#hName').value = el.dataset.n; };
  Q.A.hSave = () => { const h = Q._h, n = Q.$('#hName').value.trim(); if (!n) return Q.toast('Give it a name first.'); h.name = n; h.icon = Q.$('#hIcon').value.trim() || '⭐'; if (!h.id) { h.id = Q.uid(); Q.S.habits.push(h); } Q.save(); Q.closeSheet(); Q.render(); };
  Q.A.hDel = () => { const h = Q._h; Q.confirm(`Delete “${esc(h.name)}” and its history?`, () => { Q.S.habits = Q.S.habits.filter(x => x !== h); Q.save(); Q.closeSheet(true); Q.render(); }); };
})();
