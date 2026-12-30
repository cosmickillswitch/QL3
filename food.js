/* Food: meals with optional calories and macros, a personal food library, water, and a weekly view. */
'use strict';
(() => {
  const { esc } = Q;
  const MEALS = [['breakfast', 'Breakfast', '🥣'], ['lunch', 'Lunch', '🥪'], ['dinner', 'Dinner', '🍲'], ['snack', 'Snacks', '🍎']];
  const STARTER = [['Porridge (40 g oats)', 150, 5, 27, 3], ['Banana', 105, 1.3, 27, .4], ['Egg', 78, 6.3, .6, 5.3], ['Toast with butter', 130, 3, 15, 6], ['Chicken breast (150 g)', 248, 46, 0, 5.4], ['Rice, cooked (150 g)', 195, 4, 42, .5], ['Greek yoghurt (150 g)', 146, 15, 6, 7], ['Protein shake', 120, 24, 3, 1.5], ['Apple', 95, .5, 25, .3], ['Pasta, cooked (180 g)', 284, 10, 56, 1.6], ['Salmon fillet (120 g)', 250, 25, 0, 16], ['Half an avocado', 120, 1.5, 6, 11], ['Cheddar (30 g)', 124, 7.5, 0, 10], ['Semi-skimmed milk (250 ml)', 115, 9, 12, 4.5], ['Coffee with milk', 30, 1.5, 2.5, 1.5], ['Tea with milk', 20, 1, 1.5, 1]];
  Q.foodLib = () => {
    const lib = Object.values(Q.S.foods);
    for (const [name, kcal, p, c, f] of STARTER) if (!Q.S.foods[name.toLowerCase()]) lib.push({ name, kcal, p, c, f, uses: 0, last: 0, starter: 1 });
    return lib.sort((a, b) => (b.uses || 0) - (a.uses || 0) || (b.last || 0) - (a.last || 0));
  };
  Q.dayFood = k => {
    const items = Q.S.meals.filter(m => m.date === k), t = { kcal: 0, p: 0, c: 0, f: 0, items };
    for (const m of items) { const q = +m.qty || 1; t.kcal += (+m.kcal || 0) * q; t.p += (+m.p || 0) * q; t.c += (+m.c || 0) * q; t.f += (+m.f || 0) * q; }
    return t;
  };
  Q.foodDate = null;
  Q.views.food = {
    render(root) {
      const k = Q.foodDate || (Q.foodDate = Q.today()), T = Q.S.targets, day = Q.dayFood(k), water = Q.S.water[k] || 0;
      const left = T.kcal - day.kcal;
      const week = [...Array(7)].map((_, i) => { const d = Q.addDays(k, i - 6); return { d, kcal: Q.dayFood(d).kcal }; });
      const max = Math.max(T.kcal * 1.25, ...week.map(w => w.kcal)), W = 320, H = 120, bw = 30;
      const bars = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Calories over the last 7 days">
        <line x1="0" x2="${W}" y1="${H - 18 - (T.kcal / max) * (H - 30)}" y2="${H - 18 - (T.kcal / max) * (H - 30)}" stroke="var(--gold)" stroke-dasharray="4 4"/>
        <text x="${W}" y="${H - 22 - (T.kcal / max) * (H - 30)}" text-anchor="end">Target ${T.kcal}</text>
        ${week.map((w, i) => { const h = (w.kcal / max) * (H - 30), x = 14 + i * ((W - 28) / 7) + ((W - 28) / 7 - bw) / 2; return `<rect x="${x}" y="${H - 18 - h}" width="${bw}" height="${Math.max(h, 1)}" rx="5" fill="${w.d === k ? 'var(--violet)' : 'color-mix(in srgb, var(--violet) 45%, var(--card))'}"/><text x="${x + bw / 2}" y="${H - 4}" text-anchor="middle">${Q.DOW[Q.parseKey(w.d).getDay()][0]}</text>`; }).join('')}</svg>`;
      root.innerHTML = `<div class="wrap">
        <div class="viewhead"><div><h1>${Q.dayLabel(k)}</h1></div>
          <div class="row nowrap"><button class="iconbtn" data-a="foodShift" data-n="-1" aria-label="Previous day">‹</button>${k !== Q.today() ? '<button class="btn small" data-a="foodToday">Today</button>' : ''}<button class="iconbtn" data-a="foodShift" data-n="1" aria-label="Next day">›</button></div></div>
        <div class="card"><div class="rings">
          ${Q.ring(day.kcal / T.kcal, left < 0 ? 'var(--bad)' : 'var(--gold)', 104, Math.round(day.kcal), 'of ' + T.kcal + ' kcal')}
          ${Q.ring(day.p / T.p, 'var(--m5)', 78, Math.round(day.p) + 'g', 'protein')}
          <div class="stack" style="gap:4px;min-width:110px"><div class="small"><b class="num">${left >= 0 ? Math.round(left) : Math.round(-left)}</b> kcal ${left >= 0 ? 'left' : 'over'}</div>
            <div class="macros"><span class="c">Carbs ${Math.round(day.c)}g</span></div><div class="macros"><span class="f">Fat ${Math.round(day.f)}g</span></div></div></div></div>
        <div class="card"><div class="cardhead"><h2>Water</h2><span class="small mute num">${water} of ${T.water} glasses</span></div>
          <div class="glasses">${[...Array(Math.max(T.water, water))].map((_, i) => `<button class="glass ${i < water ? 'on' : ''}" data-a="setWater" data-n="${i + 1}" aria-label="${i + 1} glasses"></button>`).join('')}</div></div>
        <div class="mealgrid">${MEALS.map(([id, name, icon]) => { const items = day.items.filter(m => m.meal === id), kc = items.reduce((s, m) => s + (+m.kcal || 0) * (+m.qty || 1), 0); return `<div class="card meal"><h3><span>${icon} ${name}</span><span class="small mute num">${kc ? Math.round(kc) + ' kcal' : ''}</span></h3>
          ${items.map(m => `<div class="fooditem" data-a="editFood" data-id="${m.id}"><div style="min-width:0"><div>${esc(m.name)}${(+m.qty || 1) !== 1 ? ` <span class="mute">× ${m.qty}</span>` : ''}</div><div class="macros"><span class="p">P ${Q.num((+m.p || 0) * (+m.qty || 1), 0)}</span><span class="c">C ${Q.num((+m.c || 0) * (+m.qty || 1), 0)}</span><span class="f">F ${Q.num((+m.f || 0) * (+m.qty || 1), 0)}</span></div></div><b class="num">${Math.round((+m.kcal || 0) * (+m.qty || 1))}</b></div>`).join('')}
          <button class="btn small ghost" style="align-self:flex-start;margin-top:4px" data-a="addFood" data-meal="${id}">＋ Add to ${name.toLowerCase()}</button></div>`; }).join('')}</div>
        <div class="card"><h2>This week</h2>${bars}</div>
      </div>`;
    }
  };
  Q.A.foodShift = el => { Q.foodDate = Q.addDays(Q.foodDate, +el.dataset.n); Q.render(); };
  Q.A.foodToday = () => { Q.foodDate = Q.today(); Q.render(); };
  Q.A.setWater = el => {
    const k = Q.foodDate || Q.today(), n = +el.dataset.n, cur = Q.S.water[k] || 0;
    const next = n === cur ? n - 1 : n;
    if (k === Q.today() && next > cur) { const add = Math.min(next, Q.S.targets.water) - Math.min(cur, Q.S.targets.water); if (add > 0) Q.gain('nut', add * 2, add > 1 ? add + ' glasses of water' : 'A glass of water'); }
    Q.S.water[k] = next; Q.save(); Q.render();
  };
  const mealNow = () => { const h = new Date().getHours(); return h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h < 17 ? 'snack' : h < 21 ? 'dinner' : 'snack'; };
  Q.A.addFood = el => foodSheet({ id: '', date: Q.foodDate || Q.today(), meal: (el && el.dataset.meal) || mealNow(), name: '', qty: 1, kcal: '', p: '', c: '', f: '' });
  Q.A.editFood = el => { const m = Q.S.meals.find(m => m.id === el.dataset.id); if (m) foodSheet({ ...m }); };
  const foodSheet = m => {
    Q._m = m;
    Q.sheet(`<div class="sheethead"><h2>${m.id ? 'Edit food' : 'Add food'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="seg" style="align-self:flex-start">${MEALS.map(([id, n]) => `<button class="${m.meal === id ? 'on' : ''}" data-a="fMeal" data-v="${id}">${n}</button>`).join('')}</div>
      <label class="field"><span>Food</span><input type="search" id="fName" value="${esc(m.name)}" placeholder="Search your foods or type a new one" data-in="fSearch" autocomplete="off" autofocus></label>
      <div class="suggest" id="fSug"></div>
      <div class="grid4"><label class="field"><span>Servings</span><input type="number" id="fQty" value="${m.qty}" min="0" step="0.25" inputmode="decimal"></label>
        <label class="field"><span>kcal</span><input type="number" id="fKcal" value="${m.kcal}" inputmode="decimal"></label>
        <label class="field"><span>Protein g</span><input type="number" id="fP" value="${m.p}" inputmode="decimal"></label>
        <label class="field"><span>Carbs g</span><input type="number" id="fC" value="${m.c}" inputmode="decimal"></label>
        <label class="field"><span>Fat g</span><input type="number" id="fF" value="${m.f}" inputmode="decimal"></label></div>
      <p class="small mute" style="margin:0">Numbers are per serving and optional. Foods you add are remembered for next time.</p>
      <div class="row between">${m.id ? '<button class="btn danger" data-a="fDelete">Delete</button>' : '<span></span>'}<div class="row"><button class="btn" data-a="closeSheet">Cancel</button><button class="btn primary" data-a="fSave">Save</button></div></div>`);
    Q.A.fSearch(Q.$('#fName'));
  };
  Q.A.fMeal = el => { Q._m.meal = el.dataset.v; Q.$$('[data-a="fMeal"]').forEach(b => b.classList.toggle('on', b === el)); };
  Q.A.fSearch = el => {
    const q = el.value.trim().toLowerCase(), lib = Q.foodLib().filter(f => !q || f.name.toLowerCase().includes(q)).slice(0, 8);
    Q.$('#fSug').innerHTML = lib.map((f, i) => `<button data-a="fPick" data-i="${i}"><span>${esc(f.name)}</span><span class="mute num">${Math.round(f.kcal || 0)} kcal</span></button>`).join('');
    Q.$('#fSug').hidden = !lib.length; Q._lib = lib;
  };
  Q.A.fPick = el => {
    const f = Q._lib[+el.dataset.i];
    Q.$('#fName').value = f.name; Q.$('#fKcal').value = f.kcal ?? ''; Q.$('#fP').value = f.p ?? ''; Q.$('#fC').value = f.c ?? ''; Q.$('#fF').value = f.f ?? '';
    Q.$('#fSug').hidden = true;
  };
  Q.A.fSave = () => {
    const m = Q._m, g = id => Q.$(id).value;
    m.name = g('#fName').trim(); if (!m.name) { Q.toast('Name the food first.'); return; }
    m.qty = +g('#fQty') || 1; m.kcal = g('#fKcal') === '' ? '' : +g('#fKcal'); m.p = g('#fP') === '' ? '' : +g('#fP'); m.c = g('#fC') === '' ? '' : +g('#fC'); m.f = g('#fF') === '' ? '' : +g('#fF');
    const isNew = !m.id;
    if (isNew) { m.id = Q.uid(); m.ts = Date.now(); Q.S.meals.push(m); } else { const i = Q.S.meals.findIndex(x => x.id === m.id); Q.S.meals[i] = m; }
    const key = m.name.toLowerCase(), old = Q.S.foods[key] || { uses: 0 };
    Q.S.foods[key] = { name: m.name, kcal: m.kcal, p: m.p, c: m.c, f: m.f, uses: (old.uses || 0) + (isNew ? 1 : 0), last: Date.now() };
    Q.save(); Q.closeSheet();
    if (isNew && m.date === Q.today()) {
      const todayXP = Q.S.log.filter(e => e.k === 'nut' && Q.key(new Date(e.t)) === Q.today() && (e.why || '').startsWith('Logged')).reduce((s, e) => s + e.x, 0);
      if (todayXP < 15) Q.gain('nut', 3, 'Logged ' + m.name, m.id);
    }
    Q.render();
  };
  Q.A.fDelete = () => Q.confirm('Remove this food?', () => { const id = Q._m.id; Q.S.meals = Q.S.meals.filter(x => x.id !== id); Q.revoke(id); Q.save(); Q.closeSheet(true); Q.render(); }, 'Remove');
})();
