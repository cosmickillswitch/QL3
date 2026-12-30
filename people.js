/* People: avatars for your partner, friends and family, who can join you in scenes and be tagged in entries and thoughts. */
'use strict';
(() => {
  const { esc } = Q, P = Q.P;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  Q.randomLook = () => { const top = Math.floor(Math.random() * P.TOPS.length), f = P.FIT[top]; return { skin: Math.floor(Math.random() * P.SKIN.length), hair: Math.floor(Math.random() * 29), hairC: pick(P.HAIRC), top, topC: f ? f[0] : pick(P.CLOTH), topC2: f ? f[1] : '#f2f2f2', legsC: f ? f[2] : pick(['#2b3148', '#1d1d24', '#5a7f8f', '#8a5a3b']), shoesC: f ? f[3] : pick(['#1d1d24', '#f2f2f2', '#8a5a3b']), bot: f ? 0 : Math.floor(Math.random() * 8), eyeC: pick(P.EYEC), eye: Math.floor(Math.random() * 4), build: 0, acc: Math.random() < .6 ? 0 : Math.floor(Math.random() * P.ACCS.length), beard: Math.random() < .15 ? 1 : 0 }; };
  Q.isPet = p => !!(p && p.look && p.look.species);
  Q.humans = () => Q.S.people.filter(p => !Q.isPet(p));
  Q.pets = () => Q.S.people.filter(Q.isPet);
  Q.person = id => Q.S.people.find(p => p.id === id);
  Q.crewOf = ids => { const all = [...new Set(ids || [])].map(Q.person).filter(Boolean); return [...all.filter(p => !Q.isPet(p)).slice(0, 3), ...all.filter(Q.isPet).slice(0, 3)].map(p => p.look); };
  Q.namesOf = ids => { const n = (ids || []).map(Q.person).filter(Boolean).map(p => p.name); return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; };
  Q.togglePick = (arr, id, max = 99) => { const i = arr.indexOf(id); if (i >= 0) arr.splice(i, 1); else if (max === 99 || Q.isPet(Q.person(id)) ? arr.filter(x => Q.isPet(Q.person(x))).length < (max === 99 ? 99 : 3) || max === 99 : arr.filter(x => !Q.isPet(Q.person(x))).length < max) arr.push(id); else Q.toast(Q.isPet(Q.person(id)) ? 'Three pets is a full pack.' : `Up to ${max} people can join.`); };
  // A still portrait drawn once into a small canvas.
  Q.face = (look, size = 28, id = '') => `<canvas class="pface" style="width:${size}px;height:${size}px" data-face="${id || 'me'}"></canvas>`;
  Q.mountFaces = (root = document) => {
    for (const c of root.querySelectorAll('canvas[data-face]')) {
      if (c._drawn) continue; c._drawn = 1;
      const id = c.dataset.face, look = id === 'me' ? { ...Q.meLook(), fx: null } : (Q.person(id) || {}).look; if (!look) continue;
      P.figure(c, look, 'stand', 1, { head: 1 });
    }
  };
  Q.peoplePicker = (sel, action, skip = []) => {
    const ps = Q.S.people.filter(p => !skip.includes(p.id));
    return `<div class="chips">${ps.map(p => `<button class="chip pchip ${sel.includes(p.id) ? 'on' : ''}" data-a="${action}" data-id="${p.id}">${Q.face(p.look, 20, p.id)}${esc(p.name)}</button>`).join('')}<button class="chip" data-a="wardrobe" data-pid="new">＋ ${ps.some(p => !Q.isPet(p)) ? 'Person' : 'Add your people'}</button><button class="chip" data-a="wardrobe" data-pid="newpet">＋ Pet</button></div>`;
  };
  // Mount faces whenever a sheet opens with pickers in it.
  new MutationObserver(() => Q.mountFaces()).observe(document.documentElement, { childList: true, subtree: true });

  const IDEAS = { Partner: ['restaurant', 'date', 'Date night'], Friend: ['fliving', 'game', 'Gaming at theirs'], Family: ['kitchen', 'cook', 'Cook together'], Colleague: ['cafe', 'chat', 'Coffee'], Other: ['park', 'walk', 'Go for a walk'] };
  Q.peopleCard = () => {
    const ps = Q.S.people;
    return `<div class="card"><div class="cardhead"><h2>People and pets</h2><div class="row nowrap"><button class="btn small" data-a="wardrobe" data-pid="new">＋ Person</button><button class="btn small" data-a="wardrobe" data-pid="newpet">＋ Pet</button></div></div>
      ${ps.length ? `<div class="peoplerow">${ps.map(p => `<button class="pcard" data-a="personSheet" data-id="${p.id}">${Q.face(p.look, 46, p.id)}<b>${esc(p.name)}</b><small>${esc(Q.isPet(p) ? P.breed(p.look).name : p.rel || '')}</small></button>`).join('')}</div>`
        : '<div class="empty">Make avatars for your partner, friends, family and pets, then bring them along to any scene.</div>'}</div>`;
  };
  Q.together = id => {
    const n = { sessions: 0, mins: 0, entries: 0, thoughts: 0, last: 0 };
    for (const s of Q.S.sessions) if ((s.with || []).includes(id) || s.host === id) { n.sessions++; n.mins += s.min; n.last = Math.max(n.last, s.end); }
    for (const e of Q.S.entries) if ((e.people || []).includes(id)) { n.entries++; n.last = Math.max(n.last, e.ts); }
    for (const t of Q.S.thoughts || []) if ((t.people || []).includes(id)) { n.thoughts++; n.last = Math.max(n.last, t.ts); }
    return n;
  };
  Q.A.personSheet = el => {
    const p = Q.person(el.dataset.id); if (!p) return;
    const n = Q.together(p.id), idea = IDEAS[p.rel] || IDEAS.Other;
    const moods = Q.S.entries.filter(e => e.mood && (e.people || []).includes(p.id)).map(e => e.mood);
    Q.sheet(`<div class="sheethead"><div class="row nowrap">${Q.face(p.look, 56, p.id)}<div><h2>${esc(p.name)}</h2><div class="small mute">${esc(Q.isPet(p) ? P.breed(p.look).name : p.rel || '')}${n.last ? ' · last together ' + Q.ago(n.last) : ''}</div></div></div><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="grid3"><div class="tile"><span class="lbl">Together</span><span class="big num">${Q.num(n.mins / 60, 1)}</span><span class="small mute">hours in ${n.sessions} session${n.sessions === 1 ? '' : 's'}</span></div>
        <div class="tile"><span class="lbl">Diary</span><span class="big num">${n.entries}</span><span class="small mute">entries</span></div>
        <div class="tile"><span class="lbl">Mood</span><span class="big">${moods.length ? Q.faceSVG(Math.round(moods.reduce((a, b) => a + b, 0) / moods.length), 26) : '—'}</span><span class="small mute">${moods.length ? 'on days with them' : 'no check-ins yet'}</span></div></div>
      <div class="field"><span>Do something together</span><div class="chips">${Q.isPet(p) ? (p.look.species === 'dog' ? [['park', 'dog', 'Walk in the park'], ['hills', 'dog', 'Walk the hills'], ['forest', 'dog', 'Woodland walk'], ['beach', 'walk', 'Beach stroll'], ['suburb', 'dog', 'Round the block'], ['living', 'relax', 'Sofa time'], ['garden', 'relax', 'Garden']] : [['living', 'relax', 'Sofa time'], ['bedroom', 'read', 'Read in bed'], ['garden', 'relax', 'Garden'], ['office', 'work', 'Help you work']]).map(([pl, ac, nm]) => `<button class="chip" data-a="sendAvatar" data-place="${pl}" data-act="${ac}" data-with="${p.id}">${P.PLACES[pl].icon} ${nm}</button>`).join('') : `
        <button class="chip" data-a="sendAvatar" data-place="${idea[0]}" data-act="${idea[1]}" ${P.PLACES[idea[0]].visit ? `data-host="${p.id}"` : `data-with="${p.id}"`}>${P.PLACES[idea[0]].icon} ${idea[2]}</button>
        <button class="chip" data-a="sendAvatar" data-place="fliving" data-act="relax" data-host="${p.id}">🛋️ Visit ${esc(p.name)}'s</button><button class="chip" data-a="sendAvatar" data-place="fgarden" data-act="bbq" data-host="${p.id}">🌷 BBQ at theirs</button>
        ${[['living', 'game', 'Gaming at mine'], ['restaurant', 'chat', 'Dinner'], ['park', 'dog', 'Dog walk'], ['car', 'sing', 'Road trip'], ['kitchen', 'cook', 'Cook together'], ['cinema', 'watch', 'Cinema'], ['bowling', 'bowl', 'Bowling'], ['arcade', 'arcade', 'Arcade'], ['mall', 'shop', 'Shopping'], ['hills', 'hike', 'Hike'], ['beach', 'swim', 'Beach day']].filter(x => x[1] !== idea[1] || x[0] !== idea[0]).map(([pl, ac, nm]) => `<button class="chip" data-a="sendAvatar" data-place="${pl}" data-act="${ac}" data-with="${p.id}">${P.PLACES[pl].icon} ${nm}</button>`).join('')}`}</div></div>
      <div class="row between"><button class="btn" data-a="postAbout" data-id="${p.id}">💭 Write a thought</button><button class="btn" data-a="wardrobe" data-pid="${p.id}">✎ Edit look</button></div>`);
  };
  // The dog that used to live inside your own avatar becomes a pet of its own, and only comes along when you pick it.
  Q.upgrade = () => {
    const S = Q.S;
    if (S.avatar.pet) { const sp = S.avatar.pet === 2 ? 'cat' : 'dog'; S.people.push({ id: Q.uid(), name: sp === 'cat' ? 'My cat' : 'My dog', rel: 'Pet', home: false, added: Date.now(), look: { ...P.newPet(sp, sp === 'cat' ? 'short' : 'mix'), c: S.avatar.petC || '#b7834f' } }); }
    delete S.avatar.pet; delete S.avatar.petC;
    if (!S.events) { // carry what you had already done into the diary
      S.events = [];
      for (const w of S.workouts) S.events.push({ id: Q.uid(), kind: 'workout', icon: '🏋️', title: w.name, detail: Q.workoutLine(w), ref: w.id, ts: w.end });
      for (const s of S.sessions) if (s.min) S.events.push({ id: Q.uid(), kind: 'focus', icon: (P.PLACES[P.ALIAS[s.place] || s.place] || {}).icon || '⏱️', title: s.title, detail: s.min + ' min focused', ref: s.id, ts: s.end });
      for (const t of S.tasks) for (const k in t.done || {}) S.events.push({ id: Q.uid(), kind: 'task', icon: t.icon, title: t.title, detail: 'From your plan', ref: t.id + ':' + k, ts: t.done[k] });
    }
  };
})();
