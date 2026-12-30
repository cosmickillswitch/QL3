/* Questlog core: helpers, saved data, XP and levels, sheets, toasts and the action dispatcher. */
'use strict';
const Q = window.Q = { A: {}, views: {}, tab: 'home' };

/* ---------- small helpers ---------- */
Q.$ = (s, r = document) => r.querySelector(s);
Q.$$ = (s, r = document) => [...r.querySelectorAll(s)];
Q.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
Q.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
Q.pad = n => String(n).padStart(2, '0');
Q.key = (d = new Date()) => d.getFullYear() + '-' + Q.pad(d.getMonth() + 1) + '-' + Q.pad(d.getDate());
Q.today = () => Q.key();
Q.parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
Q.addDays = (k, n) => { const d = Q.parseKey(k); d.setDate(d.getDate() + n); return Q.key(d); };
Q.hm = d => Q.pad(d.getHours()) + ':' + Q.pad(d.getMinutes());
Q.mins = s => { if (!s) return null; const [h, m] = s.split(':').map(Number); return h * 60 + m; };
Q.fromMins = m => Q.pad(Math.floor(m / 60) % 24) + ':' + Q.pad(Math.round(m % 60));
Q.DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
Q.MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
Q.dayLabel = k => {
  const t = Q.today();
  if (k === t) return 'Today';
  if (k === Q.addDays(t, -1)) return 'Yesterday';
  if (k === Q.addDays(t, 1)) return 'Tomorrow';
  const d = Q.parseKey(k);
  return Q.DOW[d.getDay()] + ' ' + d.getDate() + ' ' + Q.MON[d.getMonth()].slice(0, 3);
};
Q.dur = m => { m = Math.round(m); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : ''); };
Q.clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + Q.pad(m) : m) + ':' + Q.pad(s % 60); };
Q.num = (v, d = 1) => { const n = Math.round(v * 10 ** d) / 10 ** d; return isFinite(n) ? n.toLocaleString('en-GB') : '0'; };
Q.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- saved data ---------- */
const STORE = 'questlog.v1';
Q.defaults = () => ({
  v: 1,
  profile: { name: 'Adventurer', units: 'kg', theme: 'auto', created: Date.now(), restSec: 90, art: 'pixel', gentle: true, autoDiary: true, karma: { on: true, aura: true, body: true, wings: true }, fit: { top: false, bottom: false } },
  avatar: { skin: 1, hair: 2, hairC: '#3a2618', top: 1, topC: '#4f6fd8', topC2: '#f2f2f2', bot: 0, eyeC: '#5a3a26', eye: 0, build: 0, legsC: '#2b3148', shoesC: '#1d1d24', acc: 0, eyes: 0, beard: 0 },
  log: [],
  skills: Q.defaultSkills(),
  tasks: Q.sampleTasks(),
  entries: [],
  acts: Q.defaultActs(),
  meals: [],
  foods: {},
  water: {},
  targets: { kcal: 2200, p: 130, water: 8 },
  exercises: Q.defaultExercises(),
  routines: Q.defaultRoutines(),
  workouts: [],
  active: null,
  focus: null,
  sessions: [],
  people: [],
  now: null,
  thoughts: [],
  quests: Q.sampleQuests(),
  dares: null,
  habits: [],
  events: null,
  med: [],
  medPref: null,
  medRun: null,
  dayOff: {},
  seen: {}
});
Q.load = () => {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { d = null; }
  const base = Q.defaults();
  if (!d) { base.events = []; Q.S = base; Q.firstRun = true; return; }
  if (!d.quests) base.quests = []; // people who already use the app start with an empty quest log
  for (const k in base) if (d[k] === undefined) d[k] = base[k];
  d.profile = Object.assign(base.profile, d.profile); d.profile.karma = Object.assign({ on: true, aura: true, body: true, wings: true }, d.profile.karma); d.profile.fit = Object.assign({ top: false, bottom: false }, d.profile.fit);
  d.avatar = Object.assign(base.avatar, d.avatar);
  d.targets = Object.assign(base.targets, d.targets);
  for (const sk of base.skills) if (!d.skills.some(x => x.id === sk.id)) d.skills.push(sk);
  Q.S = d;
  Q.upgrade();
};
let saveT = 0;
Q.save = () => { clearTimeout(saveT); saveT = setTimeout(Q.saveNow, 250); };
Q.saveNow = () => { try { localStorage.setItem(STORE, JSON.stringify(Q.S)); } catch (e) { } };
addEventListener('pagehide', () => Q.saveNow());

/* ---------- XP and levels ---------- */
// Skill level L needs 30(L-1) + 10(L-1)^2 XP in that skill; character level L needs 100(L-1) + 25(L-1)^2 XP in total.
Q.skillNeed = L => 30 * (L - 1) + 10 * (L - 1) ** 2;
Q.charNeed = L => 100 * (L - 1) + 25 * (L - 1) ** 2;
Q.levelOf = (xp, need) => { let L = 1; while (need(L + 1) <= xp) L++; const a = need(L), b = need(L + 1); return { L, into: xp - a, span: b - a, frac: (xp - a) / (b - a) }; };
Q.skillXP = id => Q.S.log.reduce((s, e) => s + (e.k === id ? e.x : 0), 0);
Q.totalXP = () => Q.S.log.reduce((s, e) => s + e.x, 0);
Q.skillLevel = id => Q.levelOf(Q.skillXP(id), Q.skillNeed);
Q.charLevel = () => Q.levelOf(Q.totalXP(), Q.charNeed);
Q.TITLES = [[1, 'Wanderer'], [3, 'Apprentice'], [6, 'Journeyman'], [10, 'Adept'], [15, 'Expert'], [20, 'Master'], [30, 'Legend']];
Q.title = L => Q.TITLES.filter(t => L >= t[0]).pop()[1];
Q.skill = id => Q.S.skills.find(s => s.id === id);
Q.gain = (k, x, why, ref) => {
  x = Math.round(x);
  if (!x) return 0;
  if (!Q.skill(k)) { // XP that belongs to no skill still raises your character level
    const was = Q.charLevel().L; Q.S.log.push({ t: Date.now(), k: '', x, why, ref }); Q.save(); Q.floatXP('+' + x + ' XP', 'var(--gold)');
    const now = Q.charLevel().L; if (now > was) setTimeout(() => Q.levelUp(null, 0, now), 650); return x;
  }
  const before = Q.skillLevel(k).L, cBefore = Q.charLevel().L;
  Q.S.log.push({ t: Date.now(), k, x, why, ref });
  Q.save();
  const sk = Q.skill(k), after = Q.skillLevel(k).L, cAfter = Q.charLevel().L;
  Q.floatXP('+' + x + ' XP · ' + sk.name, sk.color);
  if (after > before) setTimeout(() => Q.levelUp(sk, after, cAfter > cBefore ? cAfter : 0), 650);
  else if (cAfter > cBefore) setTimeout(() => Q.levelUp(null, 0, cAfter), 650);
  return x;
};
Q.revoke = ref => { if (!ref) return; Q.S.log = Q.S.log.filter(e => e.ref !== ref); Q.S.events = Q.S.events.filter(e => e.ref !== ref); Q.save(); };
// Things you did, written into the diary by the app itself: quests, plans, workouts, sessions, habits.
Q.event = e => { e.id = e.id || Q.uid(); e.ts = e.ts || Date.now(); if (e.ref) Q.S.events = Q.S.events.filter(x => x.ref !== e.ref); Q.S.events.push(e); Q.save(); return e; };
Q.xpFor = ref => ref ? Q.S.log.reduce((s, e) => s + (e.ref === ref ? e.x : 0), 0) : 0;
Q.pointsFree = id => { const sk = Q.skill(id); return Q.skillLevel(id).L - 1 - (sk.nodes || []).filter(n => n.on && n.req > 0 && n.parent).length; };

/* ---------- toasts, XP floaters, celebrations ---------- */
Q.toast = (msg, ms = 2400) => {
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = msg;
  Q.$('#toasts').appendChild(t);
  setTimeout(() => t.classList.add('out'), ms);
  setTimeout(() => t.remove(), ms + 400);
};
Q.floatXP = (msg, color) => {
  const t = document.createElement('div');
  t.className = 'xpfloat'; t.textContent = msg; t.style.setProperty('--c', color || 'var(--gold)');
  Q.$('#toasts').appendChild(t);
  setTimeout(() => t.remove(), 2200);
};
Q._luq = [];
Q.levelUp = (sk, L, cL) => {
  if (Q.$('.levelup .lu-burst')) { Q._luq.push([sk, L, cL]); return; }
  const lines = [];
  if (sk) lines.push(`<div class="lu-skill" style="--c:${sk.color}"><span>${sk.icon}</span> ${Q.esc(sk.name)} reached level ${L}</div><p>You have a new star to place in the ${Q.esc(sk.name)} constellation.</p>`);
  if (cL) lines.push(`<div class="lu-char">Character level ${cL}</div><p>Title: <b>${Q.title(cL)}</b></p>`);
  const el = Q.sheet(`<div class="levelup"><canvas class="lu-burst" width="320" height="160"></canvas><h2>Level up!</h2>${lines.join('')}
    <div class="row end">${sk ? `<button class="btn" data-a="closeSheet">Later</button><button class="btn primary" data-a="openSky" data-id="${sk.id}">See the stars</button>` : '<button class="btn primary" data-a="closeSheet">Onwards</button>'}</div></div>`, { cls: 'center', onClose: () => { const n = Q._luq.shift(); if (n) setTimeout(() => Q.levelUp(...n), 300); } });
  Q.burst(Q.$('.lu-burst', el), sk ? sk.color : '#f4c95d');
};
Q.burst = (cv, color) => {
  const g = cv.getContext('2d'), P = [];
  for (let i = 0; i < 60; i++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 3.2; P.push({ x: 160, y: 90, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, s: 1 + Math.random() * 2.5 }); }
  let f = 0;
  const step = () => {
    g.clearRect(0, 0, 320, 160);
    for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += 0.04; g.globalAlpha = Math.max(0, 1 - f / 70); g.fillStyle = Math.random() < .3 ? '#fff' : color; g.fillRect(p.x, p.y, p.s, p.s); }
    if (++f < 75) requestAnimationFrame(step);
  };
  step();
};

/* ---------- sheets (bottom panels) ---------- */
Q.stack = [];
Q.sheet = (html, opt = {}) => {
  const wrap = document.createElement('div');
  wrap.className = 'sheetwrap ' + (opt.cls || '');
  wrap.innerHTML = `<div class="scrim" data-a="closeSheet"></div><div class="sheet" role="dialog" aria-modal="true">${opt.noGrip ? '' : '<div class="grip"></div>'}${html}</div>`;
  Q.$('#sheets').appendChild(wrap);
  Q.stack.push({ el: wrap, onClose: opt.onClose });
  requestAnimationFrame(() => wrap.classList.add('open'));
  const first = Q.$('[autofocus]', wrap);
  if (first && matchMedia('(pointer:fine)').matches) setTimeout(() => first.focus(), 60);
  return wrap;
};
Q.closeSheet = (all) => {
  do {
    const s = Q.stack.pop(); if (!s) return;
    s.el.classList.remove('open');
    setTimeout(() => s.el.remove(), 260);
    if (s.onClose) s.onClose();
  } while (all && Q.stack.length);
};
Q.A.closeSheet = () => Q.closeSheet();
Q.confirm = (msg, yes, label = 'Delete', no = 'Cancel') => {
  Q.sheet(`<div class="confirm"><p>${msg}</p><div class="row end"><button class="btn" data-a="closeSheet">${no}</button><button class="btn danger" data-a="confirmYes">${label}</button></div></div>`, { cls: 'center' });
  Q._yes = yes;
};
Q.A.confirmYes = () => { Q.closeSheet(); const f = Q._yes; Q._yes = null; f && f(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && Q.stack.length) Q.closeSheet(); });

/* ---------- action dispatch ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = Q.A[el.dataset.a];
  if (f) { e.preventDefault(); f(el, e); }
});
document.addEventListener('change', e => {
  const el = e.target.closest('[data-ch]');
  if (el && Q.A[el.dataset.ch]) Q.A[el.dataset.ch](el, e);
});
document.addEventListener('input', e => {
  const el = e.target.closest('[data-in]');
  if (el && Q.A[el.dataset.in]) Q.A[el.dataset.in](el, e);
});

/* ---------- tabs: a floating dock on phones, a side panel on tablets and computers ---------- */
Q.TABS = [
  ['home', 'Home', 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'],
  ['quests', 'Quests', 'M5 4h11a2 2 0 0 1 2 2v11a3 3 0 0 0 3 3H8a3 3 0 0 1-3-3zM5 8H3V6a2 2 0 0 1 2-2M9 9h5M9 13h5'],
  ['plan', 'Plan', 'M4 6h16v14H4zM4 10h16M9 3v5M15 3v5'],
  ['diary', 'Diary', 'M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M10 8h5M10 12h5'],
  ['thoughts', 'Thoughts', 'M4 5h16v11H9l-5 4zM8 9h8M8 12h5'],
  ['meditate', 'Meditate', 'M12 5.5a1.7 1.7 0 1 0 0-.1M12 9c-3 0-4 2-4.5 5L4 17c3 2 5 1 8 1s5 1 8-1l-3.5-3C16 11 15 9 12 9zM8 21h8'],
  ['train', 'Train', 'M2 12h3M19 12h3M5 8v8M19 8v8M8 6v12M16 6v12M8 12h8'],
  ['food', 'Food', 'M7 3v8a2 2 0 0 0 2 2v8M11 3v8M7 7h4M17 3c-2 2-2 6 0 8v10'],
  ['karma', 'Karma', 'M12 21a9 9 0 1 1 0-18 4.5 4.5 0 0 1 0 9 4.5 4.5 0 0 0 0 9zM12 21a9 9 0 0 0 0-18M12 7.5v.01M12 16.5v.01'],
  ['skills', 'Skills', 'M12 2l2.4 6.6L21 9l-5 4.3L17.5 20 12 16.5 6.5 20 8 13.3 3 9l6.6-.4z'],
  ['stats', 'Stats', 'M4 20V11M10 20V5M16 20v-6M21 20H3']];
Q.icon = (d, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
// Every tab sits on one strip that slides under your thumb. It is built once, so it keeps its place while you move between tabs.
Q.drawNav = () => {
  let strip = Q.$('#tabs');
  if (!strip) {
    Q.$('#nav').insertAdjacentHTML('beforeend', `<div id="tabs">${Q.TABS.map(([id, name, d]) => `<button data-a="tab" data-tab="${id}">${Q.icon(d)}<span>${name}</span></button>`).join('')}</div>`);
    strip = Q.$('#tabs'); strip.addEventListener('scroll', Q.navEdges, { passive: true });
    strip.addEventListener('wheel', e => { if (strip.scrollWidth > strip.clientWidth && !e.deltaX) { strip.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  }
  const first = !Q.$('#tabs .on');
  Q.$$('#tabs button').forEach(b => { const on = b.dataset.tab === Q.tab; b.classList.toggle('on', on); if (on) { b.setAttribute('aria-current', 'page'); const calm = first || matchMedia('(prefers-reduced-motion: reduce)').matches; strip.scrollTo({ left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'instant' : 'smooth' }); } else b.removeAttribute('aria-current'); });
  Q.navEdges();
};
// Fade whichever end has more tabs beyond it.
Q.navEdges = () => { const s = Q.$('#tabs'); if (!s) return; s.classList.toggle('left', s.scrollLeft > 4); s.classList.toggle('right', s.scrollLeft + s.clientWidth < s.scrollWidth - 4); };
Q.go = (tab, opt) => {
  if (!Q.views[tab]) tab = 'home';
  const was = Q.views[Q.tab]; if (was && was.leave && tab !== Q.tab) was.leave();
  Q.tab = tab; Q.drawNav();
  const root = Q.$('#view');
  root.scrollTop = 0;
  Q.render(opt);
  root.scrollTop = 0;
  try { localStorage.setItem('questlog.tab', tab); } catch (e) { }
};
Q.render = (opt) => {
  const root = Q.$('#view'), y = root.scrollTop;
  Q.views[Q.tab].render(root, opt || {});
  root.scrollTop = y;
  Q.updateBadges();
};
Q.A.tab = el => { if (Q.stack.length) Q.closeSheet(true); Q.go(el.dataset.tab); };
Q.updateBadges = () => {
  const c = Q.charLevel();
  const b = Q.$('#navLevel');
  if (b) b.innerHTML = `<b>${c.L}</b><i style="width:${(c.frac * 100).toFixed(1)}%"></i>`;
  const w = Q.$('#nav [data-tab="train"]');
  if (w) w.classList.toggle('live', !!Q.S.active);
};

/* ---------- fitting the screen ----------
   iOS lays Home Screen apps out short by the height of the status bar when their icon was added with a see-through status bar
   (WebKit bug 313800). Nothing can be drawn in the strip that is left at the bottom, so when it is there the dock gives back the
   space it keeps for the home indicator. Icons added from this version on do not have the strip. */
Q.fit = () => {
  const root = document.documentElement, alone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const tall = innerHeight > innerWidth, full = tall ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height), gap = full - innerHeight;
  const f = (Q.S && Q.S.profile.fit) || {}, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  root.classList.toggle('app', alone); root.classList.toggle('strip', !!(alone && ios && tall && gap > 30 && gap < 120) || !!f.bottom); root.classList.toggle('flushtop', !!f.top);
};
// After the keyboard closes, iOS can forget to give the height back. Hiding the page for an instant makes it measure again.
let tallest = 0;
addEventListener('resize', () => { tallest = Math.max(tallest, innerHeight); Q.fit(); Q.navEdges(); });
addEventListener('orientationchange', () => { tallest = 0; setTimeout(Q.fit, 300); });
addEventListener('focusout', () => setTimeout(() => {
  if (!document.documentElement.classList.contains('app') || innerHeight >= tallest - 4 || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) return;
  const app = Q.$('#app'), v = Q.$('#view'), y = v.scrollTop; app.style.display = 'none'; void app.offsetHeight; app.style.display = ''; v.scrollTop = y;
}, 160));

/* ---------- shared small UI ---------- */
Q.bar = (frac, color) => `<div class="bar"><i style="width:${Q.clamp(frac * 100, 0, 100).toFixed(1)}%;${color ? 'background:' + color : ''}"></i></div>`;
Q.ring = (frac, color, size = 64, label = '', sub = '') => {
  const r = size / 2 - 5, c = 2 * Math.PI * r, f = Q.clamp(frac, 0, 1);
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="6"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg><div class="ringlbl"><b>${label}</b><small>${sub}</small></div></div>`;
};
Q.toggle = (action, on, extra = '') => `<button class="switch ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" data-a="${action}" ${extra}><i></i></button>`;
Q.artSwitch = small => `<div class="seg artseg ${small ? 'small' : ''}" role="group" aria-label="Art style">${[['pixel', '8-bit'], ['anime', 'Anime']].map(([k, n]) => `<button class="${Q.S.profile.art === k ? 'on' : ''}" data-a="setArt" data-v="${k}">${n}</button>`).join('')}</div>`;
Q.A.setArt = el => { Q.S.profile.art = el.dataset.v; Q.save(); Q.applyTheme(); Q.$$('.artseg button').forEach(b => b.classList.toggle('on', b.dataset.v === el.dataset.v)); Q.$$('canvas[data-face]').forEach(c => { c._drawn = 0; }); Q.mountFaces(); if (!Q.stack.length && !Q.$('#overlay').classList.contains('on')) Q.render(); if (Q._wd && Q.$('#wdBody')) Q.wdBody(); };
// Wording: an invitation when low-demand mode is on, a plain count or instruction when it is off.
Q.say = (gentle, plain) => Q.S.profile.gentle ? gentle : plain;
Q.skillOptions = sel => '<option value="">None</option>' + Q.S.skills.map(s => `<option value="${s.id}" ${s.id === sel ? 'selected' : ''}>${s.icon} ${Q.esc(s.name)}</option>`).join('');
Q.EMOJI = '📚 ✍️ 💻 🎨 🎞️ 🧠 🏋️ 🏃 🚴 🧘 🍳 🥗 🛒 🧹 🧺 🛏️ ☕ 🍽️ 🎬 🎮 🎸 🎧 📞 💬 👥 🐕 🌳 🚿 💊 🦷 📧 📝 📊 🔬 🧪 💡 🗓️ ⏰ 🚗 🚆 ✈️ 🏠 💼 💰 🎯 ⭐ ❤️ 🌙 ☀️ 🔥 🧩 📖 🎓 🗣️ 🇩🇪 🥊 🏹 🧗 🤸'.split(' ');
Q.COLORS = ['#e8776a', '#f0a656', '#e9cd5b', '#7cc879', '#4fc1b0', '#5aa7e8', '#7f83ea', '#b07ee6', '#e07bb3', '#9aa3b5'];
