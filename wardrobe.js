/* Wardrobe: build your avatar, your people and your pets. The same choices are drawn in both 8-bit and anime. */
'use strict';
(() => {
  const { esc } = Q, P = Q.P;
  Q.RELS = ['Partner', 'Friend', 'Family', 'Colleague', 'Other'];
  const POSES = [['stand', 'Idle'], ['walk', 'Walk'], ['dance', 'Dance'], ['box', 'Box'], ['lift', 'Lift'], ['meditate', 'Meditate'], ['game', 'Game'], ['guitar', 'Guitar']], PPOSES = [['sit', 'Sit'], ['walk', 'Walk'], ['lie', 'Lie down']];
  Q.A.wardrobe = el => {
    const pid = el && el.dataset && el.dataset.pid, fresh = pid === 'new' || pid === 'newpet';
    const person = pid === 'new' ? { id: '', name: '', rel: 'Friend', look: Q.randomLook() } : pid === 'newpet' ? { id: '', name: '', rel: 'Pet', home: false, look: P.newPet('dog') } : pid ? JSON.parse(JSON.stringify(Q.S.people.find(p => p.id === pid))) : null;
    const pet = !!(person && person.look.species);
    Q._wd = person ? { person, look: person.look, pet } : { person: null, look: Q.S.avatar }; Q._wdTab = pet ? 'pet' : 'body'; Q._wdPose = pet ? 'sit' : 'stand'; Q._wdHair = -1; Q._wdTop = -1;
    Q.sheet(`<div class="sheethead"><h2>${person ? (fresh ? (pet ? 'Add a pet' : 'Add a person') : esc(person.name)) : 'Your avatar'}</h2>${Q.artSwitch(1)}<button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="wardrobe"><div class="wdside"><div class="preview"><canvas id="wdPrev"></canvas></div><div class="chips wdposes">${(pet ? PPOSES : POSES).map(([k, n]) => `<button class="chip" data-a="wdPose" data-v="${k}">${n}</button>`).join('')}</div></div><div id="wdBody" class="stack" style="gap:16px"></div></div>`, { cls: 'wide', onClose: () => Q.render() });
    P.mount(Q.$('#wdPrev'), () => ({ portrait: true, look: Q._wd.person ? Q._wd.look : Q.meLook(), pose: Q._wdPose, wide: 1.1 }));
    Q.wdBody();
  };
  const sw = (key, list, cur) => `<div class="swatches">${list.map(c => `<button class="sw ${c === cur ? 'on' : ''}" style="background:${c}" data-a="wdSet" data-k="${key}" data-v="${c}" aria-label="Colour ${c}"></button>`).join('')}</div>`;
  const ch = (key, names, cur) => `<div class="chips">${names.map((n, i) => `<button class="chip ${i === (cur || 0) ? 'on' : ''}" data-a="wdSet" data-k="${key}" data-v="${i}" data-num="1">${n}</button>`).join('')}</div>`;
  const seg = (act, list, cur) => `<div class="chips filterchips">${list.map(([k, n]) => `<button class="chip ${k == cur ? 'on' : ''}" data-a="${act}" data-v="${k}">${n}</button>`).join('')}</div>`;
  // A grid of little pictures, each showing the choice on this very character.
  const pics = (key, list, names, cur, head) => `<div class="pics ${head ? '' : 'tall'}">${list.map(i => `<button class="pic ${i === (cur || 0) ? 'on' : ''}" data-a="wdSet" data-k="${key}" data-v="${i}" data-num="1"><canvas data-pic="${key}:${i}:${head ? 1 : 0}"></canvas><span>${names[i]}</span></button>`).join('')}</div>`;
  const drawPics = () => { const a = Q._wd.look; for (const c of Q.$$('#wdBody canvas[data-pic]')) { const [k, v, h] = c.dataset.pic.split(':'), l = { ...a, fx: null, [k]: k === 'breed' ? v : +v }; if (k === 'hair' && [3, 4, 9, 6, 10, 14, 6, 11, 15, 2].includes(a.acc)) l.acc = 0; if (k === 'hair' && a.top >= 24) l.top = 0; if (k === 'top') { const f = P.FIT[+v]; if (f && +v !== a.top) Object.assign(l, { topC: f[0], topC2: f[1], legsC: f[2], shoesC: f[3], bot: 0 }); } if (k === 'breed') { const b = P.breed({ species: a.species, breed: v }); Object.assign(l, { c: b.c, c2: b.c2, pat: b.pat, size: 1 }); } P.figure(c, l, 'stand', 1, { head: +h }); } };
  const body = {
    body: (w, a, pr) => `<label class="field"><span>Name</span><input type="text" id="wdName" value="${esc(pr ? pr.name : Q.S.profile.name)}" data-in="wdName" maxlength="24" placeholder="${pr ? 'Their name' : 'Your name'}" ${pr && !pr.id ? 'autofocus' : ''}></label>
      ${pr ? `<div class="field"><span>Who are they to you?</span><div class="chips">${Q.RELS.map(r => `<button class="chip ${pr.rel === r ? 'on' : ''}" data-a="wdRel" data-v="${r}">${r}</button>`).join('')}</div></div>` : ''}
      <div class="field"><span>Skin</span>${sw('skin', P.SKIN_ORDER.map(i => P.SKIN[i]), P.SKIN[a.skin])}</div><div class="field"><span>Eye colour</span>${sw('eyeC', P.EYEC, a.eyeC || P.EYEC[0])}</div>
      <div class="field"><span>Eyes (anime)</span>${ch('eye', P.EYES, a.eye)}</div><div class="field"><span>Build (anime)</span>${ch('build', P.BUILDS, a.build)}</div><div class="field"><span>Facial hair</span>${ch('beard', ['None', 'Beard'], a.beard ? 1 : 0)}</div>`,
    hair: (w, a) => { const gi = Q._wdHair >= 0 ? Q._wdHair : Math.max(0, P.HAIR_GROUPS.findIndex(g => g[1].includes(a.hair))); return `${seg('wdHairG', P.HAIR_GROUPS.map((g, i) => [i, g[0]]), gi)}${pics('hair', P.HAIR_GROUPS[gi][1], P.HAIRS, a.hair, 1)}<div class="field"><span>${a.hair === 21 || a.hair === 22 ? 'Fabric' : 'Hair colour'}</span>${sw('hairC', a.hair === 21 || a.hair === 22 ? P.CLOTH : P.HAIRC, a.hairC)}</div>`; },
    fit: (w, a) => { const gi = Q._wdTop >= 0 ? Q._wdTop : Math.max(0, P.TOP_GROUPS.findIndex(g => g[1].includes(a.top))), own = P.OWN_BOTTOM.includes(a.top) || a.top === 35 || a.top === 13; return `${seg('wdTopG', P.TOP_GROUPS.map((g, i) => [i, g[0]]), gi)}${pics('top', P.TOP_GROUPS[gi][1], P.TOPS, a.top, 0)}
      <div class="field"><span>Main colour</span>${sw('topC', P.CLOTH, a.topC)}</div><div class="field"><span>Second colour</span>${sw('topC2', ['#f2f2f2', '#f4c95d', '#3ff0d8', '#ff6f91', ...P.CLOTH.slice(0, 8)], a.topC2)}</div>
      ${own ? '' : `<div class="field"><span>Bottoms</span>${ch('bot', P.BOTS, a.bot)}${sw('legsC', P.CLOTH, a.legsC)}</div>`}<div class="field"><span>Shoes</span>${sw('shoesC', ['#1d1d24', '#f2f2f2', '#8a5a3b', '#d4574a', '#4f6fd8', '#3f9a6b', '#f4c95d', '#e98aa6'], a.shoesC)}</div>`; },
    acc: (w, a) => pics('acc', P.ACCS.map((_, i) => i), P.ACCS, a.acc, 1),
    pet: (w, a, pr) => { const list = P.BREEDS[a.species]; return `<label class="field"><span>Name</span><input type="text" id="wdName" value="${esc(pr.name)}" data-in="wdName" maxlength="24" placeholder="Their name" ${pr.id ? '' : 'autofocus'}></label>
      <div class="seg wide">${[['dog', '🐕 Dog'], ['cat', '🐈 Cat'], ['rabbit', '🐇 Rabbit']].map(([k, n]) => `<button class="${a.species === k ? 'on' : ''}" data-a="wdSpecies" data-v="${k}">${n}</button>`).join('')}</div>
      <div class="pics">${list.map(b => `<button class="pic ${a.breed === b.id ? 'on' : ''}" data-a="wdBreed" data-v="${b.id}"><canvas data-pic="breed:${b.id}:0"></canvas><span>${b.name}</span></button>`).join('')}</div>
      <div class="field"><span>Size</span><div class="chips">${[[.84, 'Small'], [1, 'Medium'], [1.18, 'Big']].map(([v, n]) => `<button class="chip ${(a.size || 1) === v ? 'on' : ''}" data-a="wdSet" data-k="size" data-v="${v}" data-num="1">${n}</button>`).join('')}</div></div>
      <div class="field"><span>Coat</span>${sw('c', P.PETC, a.c)}</div><div class="field"><span>Markings</span><div class="chips">${P.PATS.map(([k, n]) => `<button class="chip ${a.pat === k ? 'on' : ''}" data-a="wdSet" data-k="pat" data-v="${k}">${n}</button>`).join('')}</div>${a.pat === 'plain' || a.pat === 'stripes' ? '' : sw('c2', P.PETC.concat('#c98a4e'), a.c2)}</div>
      <div class="field"><span>Collar</span>${sw('collar', ['#d4574a', '#4f6fd8', '#3f9a6b', '#f4c95d', '#7b5bd6', '#e98aa6', '#1d1d24'], a.collar)}</div>
      <div class="row between"><span>Potters about when your avatar is at home</span>${Q.toggle('wdHome', pr.home)}</div>`; }
  };
  Q.wdBody = () => {
    const w = Q._wd, a = w.look, pr = w.person, T = Q._wdTab, sh = Q.$('#wdBody'); if (!sh) return;
    sh.innerHTML = `${w.pet ? '' : `<div class="seg wide">${[['body', pr ? 'Them' : 'You'], ['hair', 'Hair'], ['fit', 'Outfit'], ['acc', 'Extras']].map(([k, n]) => `<button class="${T === k ? 'on' : ''}" data-a="wdTab" data-v="${k}">${n}</button>`).join('')}</div>`}${body[T](w, a, pr)}
      <div class="row between wdfoot">${pr && pr.id ? '<button class="btn danger" data-a="delPerson">Remove</button>' : w.pet ? '<span></span>' : '<button class="btn" data-a="wdRandom">🎲 Surprise me</button>'}${pr ? `<button class="btn primary" data-a="savePerson">${pr.id ? 'Save' : 'Add'}</button>` : '<button class="btn primary" data-a="closeSheet">Done</button>'}</div>`;
    Q.$$('.wdposes .chip').forEach(b => b.classList.toggle('on', b.dataset.v === Q._wdPose)); drawPics();
    for (const f of sh.querySelectorAll('.filterchips .chip.on')) f.parentElement.scrollLeft = f.offsetLeft - 60;
  };
  const re = () => { if (!Q._wd.person) Q.save(); Q.wdBody(); };
  Q.A.wdTab = el => { Q._wdTab = el.dataset.v; Q.wdBody(); };
  Q.A.wdHairG = el => { Q._wdHair = +el.dataset.v; Q.wdBody(); };
  Q.A.wdTopG = el => { Q._wdTop = +el.dataset.v; Q.wdBody(); };
  Q.A.wdSet = el => {
    const k = el.dataset.k, a = Q._wd.look; let v = el.dataset.v; if (k === 'skin') v = P.SKIN.indexOf(v); else if (el.dataset.num) v = +v;
    if (k === 'top' && v !== a.top) { const f = P.FIT[v]; if (f) Object.assign(a, { topC: f[0], topC2: f[1], legsC: f[2], shoesC: f[3] }); if (f && v >= 6) a.bot = 0; }
    if (k === 'hair' && (v === 21 || v === 22) && ![21, 22].includes(a.hair)) a.hairC = '#1f8a83'; else if (k === 'hair' && [21, 22].includes(a.hair) && ![21, 22].includes(v)) a.hairC = '#3a2618';
    a[k] = v; re();
  };
  Q.A.wdPose = el => { Q._wdPose = el.dataset.v; Q.$$('.wdposes .chip').forEach(b => b.classList.toggle('on', b === el)); };
  Q.A.wdSpecies = el => { const p = Q._wd.person; p.look = Q._wd.look = { ...P.newPet(el.dataset.v), collar: p.look.collar }; Q.wdBody(); };
  Q.A.wdBreed = el => { const p = Q._wd.person, o = p.look; p.look = Q._wd.look = { ...P.newPet(o.species, el.dataset.v), collar: o.collar, size: o.size }; Q.wdBody(); };
  Q.A.wdHome = () => { Q._wd.person.home = !Q._wd.person.home; Q.wdBody(); };
  Q.A.wdName = el => { if (Q._wd.person) Q._wd.person.name = el.value.trim(); else { Q.S.profile.name = el.value.trim() || 'Adventurer'; Q.save(); } };
  Q.A.wdRel = el => { Q._wd.person.rel = el.dataset.v; Q.$$('[data-a="wdRel"]').forEach(b => b.classList.toggle('on', b === el)); };
  Q.A.wdRandom = () => { const l = Q.randomLook(); if (Q._wd.person) Q._wd.person.look = Q._wd.look = l; else { Object.assign(Q.S.avatar, l, { skin: Q.S.avatar.skin }); } re(); };
  Q.A.savePerson = () => {
    const p = Q._wd.person; if (!p.name) { if (Q._wdTab !== 'pet') { Q._wdTab = 'body'; Q.wdBody(); } Q.toast('Give them a name first.'); Q.$('#wdName').focus(); return; }
    if (p.id) Q.S.people[Q.S.people.findIndex(x => x.id === p.id)] = p; else { p.id = Q.uid(); p.added = Date.now(); Q.S.people.push(p); }
    Q.save(); Q.closeSheet(true);
  };
  Q.A.delPerson = () => { const p = Q._wd.person; Q.confirm(`Remove ${esc(p.name)}? Past entries keep their text.`, () => { Q.S.people = Q.S.people.filter(x => x.id !== p.id); Q.save(); Q.closeSheet(true); Q.render(); }, 'Remove'); };
})();
