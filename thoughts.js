/* Thoughts: a private feed of posts, like a social timeline only you can see. Text, photos, feelings, people, places, reactions and follow-ups. */
'use strict';
(() => {
  const { esc } = Q;
  const FEEL = [['😊', 'happy'], ['🥰', 'loved'], ['🤩', 'excited'], ['💪', 'motivated'], ['🙏', 'grateful'], ['😌', 'calm'], ['🤔', 'thoughtful'], ['😴', 'tired'], ['😤', 'frustrated'], ['😢', 'sad'], ['😰', 'anxious'], ['🥳', 'proud']];
  const REACT = ['❤️', '👍', '😂', '😮', '😢', '💡'];
  Q.thoughtFilter = { q: '', tag: '', person: '', only: '' };
  const tagsIn = txt => [...new Set((txt.match(/#[\p{L}\p{N}_]+/gu) || []).map(t => t.toLowerCase()))];
  const rich = txt => esc(txt).replace(/(^|\s)(#[\p{L}\p{N}_]+)/gu, (m, sp, t) => `${sp}<button class="hash" data-a="thTag" data-v="${t.toLowerCase()}">${t}</button>`).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  const when = ts => { const d = new Date(ts), k = Q.key(d); return (Date.now() - ts < 864e5 * 2 ? Q.ago(ts) : Q.dayLabel(k) + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '')) + ' · ' + Q.hm(d); };

  Q.views.thoughts = {
    render(root) {
      const S = Q.S, F = Q.thoughtFilter, all = S.thoughts.slice().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.ts - a.ts);
      const q = F.q.toLowerCase();
      const list = all.filter(t => (!q || t.text.toLowerCase().includes(q)) && (!F.tag || tagsIn(t.text).includes(F.tag)) && (!F.person || (t.people || []).includes(F.person)) && (F.only !== 'photos' || (t.files || []).length) && (F.only !== 'pinned' || t.pinned) && (F.only !== 'moral' || t.moral));
      const tags = {}; all.forEach(t => tagsIn(t.text).forEach(x => tags[x] = (tags[x] || 0) + 1));
      const topTags = Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 8);
      // On this day: same day and month in an earlier year, or a month ago today
      const now = new Date(), md = (now.getMonth() + 1) + '-' + now.getDate();
      const memories = all.filter(t => { const d = new Date(t.ts); return ((d.getMonth() + 1) + '-' + d.getDate() === md && d.getFullYear() < now.getFullYear()) || Q.key(d) === Q.addDays(Q.today(), -30) || Q.key(d) === Q.addDays(Q.today(), -7); }).slice(0, 2);
      root.innerHTML = `<div class="wrap">
        <div class="viewhead"><h1>Thoughts</h1><span class="small mute">Only you can see these</span></div>
        <button class="card composer" data-a="newThought">${Q.face(Q.S.avatar, 38, 'me')}<span class="grow">What's on your mind, ${esc(S.profile.name.split(' ')[0])}?</span><span class="iconish">📷</span></button>
        ${memories.length ? `<div class="card memory"><div class="eyebrow" style="color:var(--gold)">✦ Looking back</div>${memories.map(t => `<div class="tap" data-a="thOpen" data-id="${t.id}"><div class="small mute">${Q.ago(t.ts)}</div><div class="clamp">${esc(t.text || 'A photo')}</div></div>`).join('')}</div>` : ''}
        ${all.length ? `<div class="row nowrap"><input type="search" id="thQ" class="grow" placeholder="Search your thoughts" value="${esc(F.q)}" data-in="thSearch" autocomplete="off"></div>
        <div class="chips filterchips"><button class="chip ${!F.tag && !F.person && !F.only ? 'on' : ''}" data-a="thClear">All</button><button class="chip ${F.only === 'pinned' ? 'on' : ''}" data-a="thOnly" data-v="pinned">📌 Pinned</button><button class="chip ${F.only === 'photos' ? 'on' : ''}" data-a="thOnly" data-v="photos">🖼️ Photos</button><button class="chip ${F.only === 'moral' ? 'on' : ''}" data-a="thOnly" data-v="moral">⚖️ Morals</button>
          ${S.people.filter(p => all.some(t => (t.people || []).includes(p.id))).map(p => `<button class="chip pchip ${F.person === p.id ? 'on' : ''}" data-a="thPerson" data-id="${p.id}">${Q.face(p.look, 18, p.id)}${esc(p.name)}</button>`).join('')}
          ${topTags.map(([t, n]) => `<button class="chip ${F.tag === t ? 'on' : ''}" data-a="thTag" data-v="${t}">${esc(t)} <span class="dim">${n}</span></button>`).join('')}</div>` : ''}
        <div class="feed">${list.length ? list.map(post).join('') : all.length ? '<div class="empty">No thoughts match that.</div>' : `<div class="card empty">Your private feed. Jot down ideas, moments, photos and who you were with. Add #tags to find them later.</div>`}</div>
      </div><button class="fab" data-a="newThought" aria-label="New thought">✎</button>`;
      const qi = Q.$('#thQ'); if (qi && F.q) { qi.focus(); qi.setSelectionRange(F.q.length, F.q.length); }
    }
  };
  const post = t => {
    const ppl = (t.people || []).map(Q.person).filter(Boolean), f = FEEL.find(x => x[0] === t.feel), pl = t.place && Q.P.PLACES[t.place];
    const bits = [f ? `feeling ${f[0]} <b>${f[1]}</b>` : '', ppl.length ? `with <b>${esc(Q.namesOf(t.people))}</b>` : '', pl ? `at ${pl.icon} <b>${pl.name}</b>` : t.where ? `at <b>${esc(t.where)}</b>` : ''].filter(Boolean).join(' ');
    const r = t.react;
    return `<article class="card post" id="th-${t.id}">
      <header class="row nowrap">${Q.face(Q.S.avatar, 38, 'me')}<div class="grow"><div><b>${esc(Q.S.profile.name)}</b> <span class="mute">${bits}</span></div><div class="tiny mute">${t.pinned ? '📌 Pinned · ' : ''}${when(t.ts)}${t.edited ? ', edited' : ''}</div></div>${t.moral ? `<span class="moraltag" style="--c:${Q.MORALS[t.moral - 1].c}">${Q.moralSVG(t.moral, 26)}${Q.MORALS[t.moral - 1].name}</span>` : ''}<button class="iconbtn ghosty" data-a="thMenu" data-id="${t.id}" aria-label="More">⋯</button></header>
      ${t.text ? `<div class="ptext">${rich(t.text)}</div>` : ''}
      ${Q.mediaGrid(t.files, { max: 4 })}
      ${ppl.length ? `<div class="pface-row">${ppl.map(p => Q.face(p.look, 30, p.id)).join('')}</div>` : ''}
      <div class="reactbar">${REACT.map(e => `<button class="react ${r === e ? 'on' : ''}" data-a="thReact" data-id="${t.id}" data-v="${e}" aria-label="React ${e}">${e}</button>`).join('')}<span class="grow"></span><button class="btn small ghost" data-a="thFollow" data-id="${t.id}">💬 ${t.follow && t.follow.length ? t.follow.length : 'Add to this'}</button></div>
      ${t.follow && t.follow.length ? `<div class="follows">${t.follow.map(c => `<div class="follow"><div>${rich(c.text)}</div><div class="tiny mute">${when(c.ts)} <button class="linkish" data-a="thUnfollow" data-id="${t.id}" data-c="${c.id}">Delete</button></div></div>`).join('')}</div>` : ''}
    </article>`;
  };
  Q.A.thSearch = el => { Q.thoughtFilter.q = el.value; Q.render(); };
  Q.A.thTag = el => { const F = Q.thoughtFilter; F.tag = F.tag === el.dataset.v ? '' : el.dataset.v; if (Q.tab !== 'thoughts') Q.go('thoughts'); else Q.render(); };
  Q.A.thPerson = el => { const F = Q.thoughtFilter; F.person = F.person === el.dataset.id ? '' : el.dataset.id; Q.render(); };
  Q.A.thOnly = el => { const F = Q.thoughtFilter; F.only = F.only === el.dataset.v ? '' : el.dataset.v; Q.render(); };
  Q.A.thClear = () => { Object.assign(Q.thoughtFilter, { q: '', tag: '', person: '', only: '' }); Q.render(); };
  Q.A.thOpen = el => { Q.A.thClear(); setTimeout(() => { const a = Q.$('#th-' + el.dataset.id); if (a) { a.scrollIntoView({ block: 'center', behavior: 'smooth' }); a.classList.add('flash'); } }, 60); };
  Q.A.thReact = el => { const t = Q.S.thoughts.find(x => x.id === el.dataset.id); t.react = t.react === el.dataset.v ? '' : el.dataset.v; Q.save(); Q.render(); };

  /* ---------- composer ---------- */
  Q.A.newThought = () => compose({ id: '', text: '', files: [], people: [], feel: '', place: '', where: '' });
  Q.A.postAbout = el => { Q.closeSheet(true); Q.go('thoughts'); compose({ id: '', text: '', files: [], people: [el.dataset.id], feel: '', place: '', where: '' }); };
  Q.composeThought = o => { if (Q.tab !== 'thoughts') Q.go('thoughts'); compose({ id: '', text: '', files: [], people: [], feel: '', place: '', where: '', ...o }); };
  Q.A.thMoralOn = () => { keep(); Q._th.moral = Q._th.moral ? 0 : 3; thBody(); };
  Q.A.thMoral = el => { keep(); Q._th.moral = +el.dataset.v; thBody(); };
  const compose = t => {
    Q._th = t; Q._thAdded = []; Q._thRemoved = []; Q._thSaved = false; Q._thPanel = '';
    Q.sheet(`<div class="sheethead"><h2>${t.id ? 'Edit post' : 'New thought'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div><div id="thBody" class="stack" style="gap:14px"></div>`, {
      onClose: () => { if (!Q._thSaved) Q._thAdded.forEach(id => Q.media.del(id)); else Q._thRemoved.forEach(id => Q.media.del(id)); }
    });
    thBody();
  };
  const keep = () => { const e = Q.$('#thText'); if (e) Q._th.text = e.value; const w = Q.$('#thWhere'); if (w) Q._th.where = w.value; };
  const thBody = () => {
    const t = Q._th, f = FEEL.find(x => x[0] === t.feel), pn = Q._thPanel;
    Q.$('#thBody').innerHTML = `
      <div class="row nowrap">${Q.face(Q.S.avatar, 38, 'me')}<div><b>${esc(Q.S.profile.name)}</b><div class="small mute">${[f ? `feeling ${f[0]} ${f[1]}` : '', t.people.length ? 'with ' + esc(Q.namesOf(t.people)) : '', t.place ? 'at ' + Q.P.PLACES[t.place].name : t.where ? 'at ' + esc(t.where) : ''].filter(Boolean).join(' · ') || 'Private'}</div></div></div>
      <textarea id="thText" placeholder="What's on your mind? Use #tags to group thoughts." style="min-height:130px;font-size:16px" autofocus>${esc(t.text)}</textarea>
      ${Q.mediaGrid(t.files, { remove: 'thRmFile' })}
      <div class="row composetools">
        <label class="btn small">📷 Photo/video<input type="file" accept="image/*,video/*" multiple hidden data-ch="thFiles"></label>
        <label class="btn small">📎 File<input type="file" multiple hidden data-ch="thFiles"></label>
        <button class="btn small ${pn === 'people' ? 'on' : ''}" data-a="thPanel" data-v="people">👥 Tag people</button>
        <button class="btn small ${pn === 'feel' ? 'on' : ''}" data-a="thPanel" data-v="feel">😊 Feeling</button>
        <button class="btn small ${pn === 'place' ? 'on' : ''}" data-a="thPanel" data-v="place">📍 Place</button></div>
      ${pn === 'people' ? `<div class="field"><span>With</span>${Q.peoplePicker(t.people, 'thWith')}</div>` : ''}
      ${pn === 'feel' ? `<div class="chips">${FEEL.map(([e, n]) => `<button class="chip ${t.feel === e ? 'on' : ''}" data-a="thFeel" data-v="${e}">${e} ${n}</button>`).join('')}</div>` : ''}
      ${pn === 'place' ? `<div class="chips">${Object.entries(Q.P.PLACES).filter(([, p]) => !p.visit).map(([k, p]) => `<button class="chip ${t.place === k ? 'on' : ''}" data-a="thPlace" data-v="${k}">${p.icon} ${p.name}</button>`).join('')}</div><input type="text" id="thWhere" placeholder="Or type a place, e.g. Brighton pier" value="${esc(t.where)}">` : ''}
      ${Q.moralPicker(t.moral, 'thMoralOn', 'thMoral')}
      <div class="row between">${t.id ? '<button class="btn danger" data-a="thDelete">Delete</button>' : '<span class="small mute">+3 Mind XP</span>'}<button class="btn primary" data-a="thSave">${t.id ? 'Save' : 'Post'}</button></div>`;
  };
  Q.A.thPanel = el => { keep(); Q._thPanel = Q._thPanel === el.dataset.v ? '' : el.dataset.v; thBody(); };
  Q.A.thWith = el => { keep(); Q.togglePick(Q._th.people, el.dataset.id); thBody(); };
  Q.A.thFeel = el => { keep(); Q._th.feel = Q._th.feel === el.dataset.v ? '' : el.dataset.v; thBody(); };
  Q.A.thPlace = el => { keep(); Q._th.place = Q._th.place === el.dataset.v ? '' : el.dataset.v; if (Q._th.place) Q._th.where = ''; thBody(); };
  Q.A.thFiles = async el => { keep(); const add = await Q.addFiles(el.files); Q._th.files.push(...add); Q._thAdded.push(...add.map(f => f.id)); thBody(); };
  Q.A.thRmFile = el => { keep(); const id = el.dataset.id; Q._th.files = Q._th.files.filter(f => f.id !== id); Q._thRemoved.push(id); thBody(); };
  Q.A.thSave = () => {
    keep(); const t = Q._th; t.text = t.text.trim();
    if (!t.text && !t.files.length) { Q.toast('Write something or add a photo first.'); return; }
    if (t.where && t.where.trim()) t.place = ''; t.where = (t.where || '').trim();
    Q._thSaved = true;
    const isNew = !t.id;
    if (isNew) { t.id = Q.uid(); t.ts = Date.now(); t.follow = []; Q.S.thoughts.push(t); } else { t.edited = Date.now(); Q.S.thoughts[Q.S.thoughts.findIndex(x => x.id === t.id)] = t; }
    Q.save(); Q.closeSheet();
    if (isNew) { const today = Q.S.log.filter(e => (e.why || '').startsWith('Posted') && Q.key(new Date(e.t)) === Q.today()).length; if (today < 5) Q.gain('mind', 3, 'Posted a thought', t.id); }
    if (Q.tab !== 'thoughts') Q.go('thoughts'); else Q.render();
  };
  Q.A.thMenu = el => {
    const t = Q.S.thoughts.find(x => x.id === el.dataset.id); Q._thm = t;
    Q.sheet(`<div class="stack"><button class="btn" data-a="thPin">${t.pinned ? 'Unpin' : '📌 Pin to top'}</button><button class="btn" data-a="thEdit">✎ Edit</button><button class="btn" data-a="thCopy">Copy text</button><button class="btn danger" data-a="thDel2">Delete</button><button class="btn ghost" data-a="closeSheet">Cancel</button></div>`, { cls: 'center' });
  };
  Q.A.thPin = () => { Q._thm.pinned = !Q._thm.pinned; Q.save(); Q.closeSheet(); Q.render(); };
  Q.A.thEdit = () => { Q.closeSheet(); const t = JSON.parse(JSON.stringify(Q._thm)); t.files = t.files || []; t.people = t.people || []; compose(t); };
  Q.A.thCopy = () => { navigator.clipboard.writeText(Q._thm.text).then(() => Q.toast('Copied.'), () => Q.toast('Copying is blocked here.')); Q.closeSheet(); };
  const del = t => Q.confirm('Delete this post and its photos?', () => { (t.files || []).forEach(f => Q.media.del(f.id)); Q.S.thoughts = Q.S.thoughts.filter(x => x.id !== t.id); Q.revoke(t.id); Q.save(); Q.closeSheet(true); Q.render(); });
  Q.A.thDel2 = () => { Q.closeSheet(); del(Q._thm); };
  Q.A.thDelete = () => del(Q.S.thoughts.find(x => x.id === Q._th.id));
  Q.A.thFollow = el => {
    const t = Q.S.thoughts.find(x => x.id === el.dataset.id); Q._thf = t;
    Q.sheet(`<div class="sheethead"><h2>Add to this thought</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="small mute clamp">${esc(t.text || 'A photo')}</div>
      <textarea id="thfText" placeholder="An update, a second thought, how it turned out…" autofocus style="min-height:90px"></textarea>
      <div class="row end"><button class="btn primary" data-a="thFollowSave">Add</button></div>`);
  };
  Q.A.thFollowSave = () => { const v = Q.$('#thfText').value.trim(); if (!v) return; (Q._thf.follow = Q._thf.follow || []).push({ id: Q.uid(), ts: Date.now(), text: v }); Q.save(); Q.closeSheet(); Q.render(); };
  Q.A.thUnfollow = el => { const t = Q.S.thoughts.find(x => x.id === el.dataset.id); t.follow = t.follow.filter(c => c.id !== el.dataset.c); Q.save(); Q.render(); };
})();
