/* Skills: constellations of stars. Perk stars are unlocked with points earned by levelling a skill;
   Strength and Endurance grow their own branches from your logged exercises and light up as you hit new numbers. */
'use strict';
(() => {
  const { esc } = Q;
  const LB = 2.20462;
  Q.skillSel = null;
  Q.editSky = false;
  const HEAVY = ['bench', 'squat', 'dead', 'ohp', 'row', 'rdl', 'legpress', 'latpd', 'cablerow', 'incdb', 'lunge'];
  const ALWAYS = { lift: ['bench', 'squat', 'dead', 'ohp'], cardio: ['run'] };
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };

  // Milestone ladders, in the user's units.
  const ladder = (ex, b) => {
    const lb = Q.S.profile.units === 'lb';
    if (ex.type === 'cardio') return { vals: [1, 3, 5, 10, 15, 21.1, 30, 42.2], got: b.km, lbl: v => (v === 21.1 ? 'Half marathon' : v === 42.2 ? 'Marathon' : v + ' km') };
    if (ex.type === 'time') return { vals: [30, 60, 90, 120, 180, 240, 300], got: b.sec, lbl: v => v < 60 ? v + ' s' : v / 60 + ' min' };
    if (ex.type === 'bw') return { vals: [5, 10, 15, 20, 25, 30, 40, 50], got: b.reps, lbl: v => v + ' reps' };
    const heavy = HEAVY.includes(ex.id) || b.w > 40;
    const vals = lb ? (heavy ? [45, 95, 135, 185, 225, 275, 315, 365, 405, 455, 495] : [10, 20, 30, 40, 50, 60, 80, 100]) : (heavy ? [20, 40, 60, 80, 100, 120, 140, 160, 180, 200, 220, 250] : [5, 10, 15, 20, 25, 30, 40, 50]);
    return { vals, got: lb ? b.w * LB : b.w, lbl: v => v + ' ' + (lb ? 'lb' : 'kg') };
  };
  Q.autoNodes = sk => {
    const want = sk.auto === 'cardio' ? e => e.type === 'cardio' : e => e.type !== 'cardio';
    const exs = Q.S.exercises.filter(want).map(e => ({ e, b: Q.bests(e.id) })).filter(({ e, b }) => b.n || ALWAYS[sk.auto].includes(e.id));
    const nodes = [{ id: 'root', name: sk.name, x: 500, y: 500, parent: null, on: true, desc: sk.blurb }];
    const n = exs.length;
    exs.forEach(({ e, b }, j) => {
      const th = -Math.PI / 2 + j * 2 * Math.PI / Math.max(n, 1) + (n === 1 ? 0 : 0), L = ladder(e, b);
      let reached = L.vals.filter(v => L.got >= v - 1e-6).length;
      const show = Math.min(L.vals.length, Math.max(3, reached + 2));
      const pos = (r, k) => { const wob = ((hash(e.id + k) % 100) / 100 - .5) * 70; return [500 + Math.cos(th) * r - Math.sin(th) * wob, 500 + Math.sin(th) * r + Math.cos(th) * wob]; };
      const [hx, hy] = pos(175, 'h');
      nodes.push({ id: e.id, name: e.name, x: hx, y: hy, parent: 'root', on: b.n > 0, auto: 1, desc: b.n ? `Logged in ${b.n} workout${b.n > 1 ? 's' : ''}.` : `Log ${e.name.toLowerCase()} in a workout to light this star.` });
      for (let i = 0; i < show; i++) {
        const [x, y] = pos(275 + i * 100, i);
        nodes.push({ id: e.id + ':' + i, name: L.lbl(L.vals[i]), x, y, parent: i ? e.id + ':' + (i - 1) : e.id, on: L.got >= L.vals[i] - 1e-6, auto: 1, desc: `${e.name}: ${e.type === 'cardio' ? 'cover ' + L.lbl(L.vals[i]) + ' in one session' : e.type === 'time' ? 'hold for ' + L.lbl(L.vals[i]) : e.type === 'bw' ? L.lbl(L.vals[i]) + ' in one set' : 'lift ' + L.lbl(L.vals[i]) + ' for at least one rep'}.` });
      }
    });
    return nodes;
  };
  const nodesOf = sk => sk.auto ? Q.autoNodes(sk) : sk.nodes;
  const status = (sk, n, nodes) => {
    if (n.on) return 'on';
    if (sk.auto) return 'off';
    const p = nodes.find(x => x.id === n.parent);
    if (p && p.on && Q.skillLevel(sk.id).L >= n.req && Q.pointsFree(sk.id) > 0) return 'avail';
    return 'off';
  };

  Q.A.openSky = el => { Q.closeSheet(true); Q.skillSel = el.dataset.id; Q.go('skills'); };
  Q.views.skills = {
    render(root) {
      const S = Q.S, c = Q.charLevel();
      if (!Q.skill(Q.skillSel)) Q.skillSel = S.skills[0].id;
      const sk = Q.skill(Q.skillSel), lv = Q.skillLevel(sk.id), pts = sk.auto ? 0 : Q.pointsFree(sk.id), nodes = nodesOf(sk);
      const lit = nodes.filter(n => n.on && n.parent).length, total = nodes.filter(n => n.parent).length;
      const log = S.log.filter(e => e.k === sk.id).slice(-5).reverse();
      root.innerHTML = `<div class="wrap">
        <div class="viewhead"><h1>Skills</h1><button class="btn small" data-a="newSkill">＋ Constellation</button></div>
        <div class="skilltabs">${S.skills.map(s => { const l = Q.skillLevel(s.id), p = s.auto ? 0 : Q.pointsFree(s.id); return `<button class="skilltab ${s.id === sk.id ? 'on' : ''}" style="--c:${s.color}" data-a="pickSkill" data-id="${s.id}"><span class="e">${s.icon}</span><span><b>${esc(s.name)}</b><small>Level ${l.L}</small></span>${p > 0 ? `<span class="pts">${p}</span>` : ''}</button>`; }).join('')}</div>
        <div class="sky" id="sky" style="--c:${sk.color}"><svg id="skySvg" xmlns="http://www.w3.org/2000/svg"></svg>
          <div class="hud"><div><h2>${sk.icon} ${esc(sk.name)}</h2><div class="small mute">${lit} of ${total} stars lit${sk.auto ? '' : ` · <b style="color:${pts > 0 ? 'var(--gold)' : '#b5b7d8'}">${pts} point${pts === 1 ? '' : 's'} to spend</b>`}</div></div>
            ${sk.auto ? '' : `<button class="btn small" data-a="toggleEditSky" style="${Q.editSky ? 'background:var(--gold);color:#241a00;border-color:var(--gold)' : 'background:rgba(20,22,50,.8);color:#fff;border-color:rgba(255,255,255,.2)'}">${Q.editSky ? 'Done editing' : '✎ Edit'}</button>`}</div>
          <div class="hint">${Q.editSky ? 'Drag stars to move them. Tap a star to rename it or grow a new branch.' : sk.auto ? 'Stars light up by themselves as you set new records.' : pts > 0 ? 'Pulsing stars are ready to unlock.' : 'Level up this skill to earn points.'}</div>
          <div class="tools"><button class="iconbtn" data-a="skyZoom" data-n="0.8" aria-label="Zoom in">＋</button><button class="iconbtn" data-a="skyZoom" data-n="1.25" aria-label="Zoom out">−</button><button class="iconbtn" data-a="skyFit" aria-label="Fit">⤢</button></div></div>
        <div class="card"><div class="cardhead"><h2>Level ${lv.L}</h2><span class="small mute num">${lv.into} / ${lv.span} XP to level ${lv.L + 1}</span></div>${Q.bar(lv.frac, sk.color)}
          <p class="small mute" style="margin:10px 0 0">${esc(sk.blurb || 'Earn XP for this skill by linking it to tasks and focus sessions.')}</p>
          ${log.length ? `<div class="list" style="margin-top:8px">${log.map(e => `<div class="li small"><div class="grow"><div>${esc(e.why || '')}</div><div class="tiny mute">${Q.ago(e.t)}</div></div><b class="num" style="color:${sk.color}">+${e.x}</b></div>`).join('')}</div>` : ''}
          <div class="row end" style="margin-top:8px">${sk.auto ? '' : `<button class="btn small ghost" data-a="editSkill" data-id="${sk.id}">Rename or recolour</button>`}<button class="btn small" data-a="sendAvatar">Practise now ▸</button></div></div>
      </div>`;
      drawSky(sk, nodes);
    }
  };
  Q.A.pickSkill = el => { Q.skillSel = el.dataset.id; Q.editSky = false; Q.render(); };
  Q.A.toggleEditSky = () => { Q.editSky = !Q.editSky; Q.render(); };

  /* ---------- the sky ---------- */
  const VB = {};
  const fit = nodes => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const n of nodes) { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); } const pad = 120; let w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2 + 80; const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - 25; const el = Q.$('#sky'), ar = el ? el.clientWidth / el.clientHeight : 1; if (w / h > ar) h = w / ar; else w = h * ar;
    const cw = el ? el.clientWidth : 360, maxW = cw * 2.2;
    if (w > maxW) { const root = nodes.find(n => !n.parent) || { x: cx, y: cy }, k = maxW / w; w *= k; h *= k; const fx = Q.clamp(root.x, x0 - pad + w / 2, x1 + pad - w / 2), fy = Q.clamp(root.y, y0 - pad + h / 2, y1 + pad + 80 - h / 2); return { x: fx - w / 2, y: fy - h / 2 - 20, w, h }; }
    return { x: cx - w / 2, y: cy - h / 2, w, h }; };
  const drawSky = (sk, nodes) => {
    const svg = Q.$('#skySvg'); if (!svg) return;
    const vb = VB[sk.id] || (VB[sk.id] = fit(nodes));
    const setVB = () => { svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); const k = vb.w / (svg.clientWidth || 360); svg.style.setProperty('--k', k.toFixed(3)); svg.style.setProperty('--ks', Q.clamp(k * .6, 1, 3).toFixed(3)); };
    setVB(); Q._setVB = setVB;
    const r = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(hash(sk.id) & 0xffff || 3);
    let bg = '';
    for (let i = 0; i < 260; i++) { const x = -1500 + r() * 4000, y = -1500 + r() * 4000, s = r() * 2.2 + .4; bg += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" fill="#fff" opacity="${(r() * .6 + .15).toFixed(2)}" ${i % 7 === 0 ? `class="twinkle" style="animation-delay:${(r() * 3).toFixed(1)}s"` : ''}/>`; }
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    let lines = '', stars = '';
    for (const n of nodes) {
      const p = byId[n.parent]; if (!p) continue;
      const both = n.on && p.on;
      lines += `<line x1="${p.x}" y1="${p.y}" x2="${n.x}" y2="${n.y}" stroke="${both ? sk.color : '#8f93c8'}" stroke-width="${both ? 3.5 : 2}" stroke-opacity="${both ? .95 : .35}" ${both ? '' : 'stroke-dasharray="6 8"'} ${both ? 'filter="url(#glow)"' : ''}/>`;
    }
    for (const n of nodes) {
      const st = status(sk, n, nodes), root = !n.parent, R = root ? 22 : 13;
      const core = st === 'on' ? `<circle r="${R + 10}" fill="${sk.color}" opacity=".18"/><circle r="${R}" fill="${sk.color}" filter="url(#glow)"/><circle r="${R * .45}" fill="#fff"/>`
        : st === 'avail' ? `<circle r="${R + 8}" fill="none" stroke="var(--gold)" stroke-width="3" class="avail"/><circle r="${R * .8}" fill="#2a2d55" stroke="var(--gold)" stroke-width="2.5"/>`
        : `<circle r="${R * .7}" fill="#23264a" stroke="#6a6e9c" stroke-width="2"/>`;
      const four = st === 'on' && !root ? `<path d="M0 -${R + 9}L2.5 -2.5L${R + 9} 0L2.5 2.5L0 ${R + 9}L-2.5 2.5L-${R + 9} 0L-2.5 -2.5Z" fill="#fff" opacity=".55"/>` : '';
      stars += `<g class="star ${st === 'on' ? '' : 'off'} ${root ? 'root' : ''}" transform="translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})" data-a="star" data-id="${esc(n.id)}" data-node="${esc(n.id)}"><g class="sc"><circle r="34" fill="transparent"/>${core}${four}<text y="${R + 26}" text-anchor="middle">${esc(n.name)}</text></g></g>`;
    }
    svg.innerHTML = `<defs><filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g>${bg}</g><g>${lines}</g><g>${stars}</g>`;
    // pan, pinch, wheel; drag stars while editing
    const pts = new Map(); let start = null, moved = 0, dragNode = null;
    const toSvg = (px, py) => { const b = svg.getBoundingClientRect(); return [vb.x + (px - b.left) / b.width * vb.w, vb.y + (py - b.top) / b.height * vb.h]; };
    svg.onpointerdown = e => {
      pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0;
      const g = e.target.closest('[data-node]');
      dragNode = Q.editSky && !sk.auto && g ? sk.nodes.find(n => n.id === g.dataset.node) : null;
      start = { vb: { ...vb }, p: [...pts.values()].map(p => [...p]) };
    };
    svg.onpointermove = e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      const b = svg.getBoundingClientRect(), list = [...pts.values()];
      if (list.length === 1 && start.p.length === 1) {
        const dx = list[0][0] - start.p[0][0], dy = list[0][1] - start.p[0][1]; moved = Math.max(moved, Math.hypot(dx, dy));
        if (moved > 4 && !svg.hasPointerCapture(e.pointerId)) try { svg.setPointerCapture(e.pointerId); } catch (er) { }
        if (dragNode && moved > 4) { const [x, y] = toSvg(list[0][0], list[0][1]); dragNode.x = Math.round(x); dragNode.y = Math.round(y); const g = svg.querySelector(`[data-node="${CSS.escape(dragNode.id)}"]`); if (g) g.setAttribute('transform', `translate(${x} ${y})`); redrawLines(); return; }
        vb.x = start.vb.x - dx / b.width * vb.w; vb.y = start.vb.y - dy / b.height * vb.h; setVB();
      } else if (list.length >= 2 && start.p.length >= 2) {
        moved = 99;
        const d0 = Math.hypot(start.p[0][0] - start.p[1][0], start.p[0][1] - start.p[1][1]), d1 = Math.hypot(list[0][0] - list[1][0], list[0][1] - list[1][1]);
        const k = Q.clamp(d0 / (d1 || 1), .2, 5), mx = (list[0][0] + list[1][0]) / 2, my = (list[0][1] + list[1][1]) / 2;
        const fx = (mx - b.left) / b.width, fy = (my - b.top) / b.height, cx = start.vb.x + fx * start.vb.w, cy = start.vb.y + fy * start.vb.h;
        vb.w = Q.clamp(start.vb.w * k, 250, 4000); vb.h = vb.w * start.vb.h / start.vb.w; vb.x = cx - fx * vb.w; vb.y = cy - fy * vb.h; setVB();
      }
    };
    const up = e => { pts.delete(e.pointerId); if (dragNode && moved > 4) { Q.save(); } if (moved > 6) Q._skyDragged = Date.now(); start = { vb: { ...vb }, p: [...pts.values()].map(p => [...p]) }; if (!pts.size) dragNode = null; };
    svg.onpointerup = svg.onpointercancel = up;
    svg.onwheel = e => { e.preventDefault(); const b = svg.getBoundingClientRect(), k = Math.exp(e.deltaY * .0015), fx = (e.clientX - b.left) / b.width, fy = (e.clientY - b.top) / b.height, cx = vb.x + fx * vb.w, cy = vb.y + fy * vb.h; vb.w = Q.clamp(vb.w * k, 250, 4000); vb.h = vb.w * b.height / b.width; vb.x = cx - fx * vb.w; vb.y = cy - fy * vb.h; setVB(); };
    const redrawLines = () => { const ls = svg.querySelectorAll('g:nth-of-type(2) line'); let i = 0; for (const n of nodes) { const p = byId[n.parent]; if (!p) continue; const l = ls[i++]; if (!l) continue; l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', n.x); l.setAttribute('y2', n.y); } };
  };
  Q.A.skyZoom = el => { const sk = Q.skill(Q.skillSel), vb = VB[sk.id]; const k = +el.dataset.n, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2; vb.w = Q.clamp(vb.w * k, 250, 4000); vb.h = vb.w * (Q.$('#sky').clientHeight / Q.$('#sky').clientWidth); vb.x = cx - vb.w / 2; vb.y = cy - vb.h / 2; Q._setVB && Q._setVB(); };
  Q.A.skyFit = () => { const sk = Q.skill(Q.skillSel); delete VB[sk.id]; Q.render(); };

  /* ---------- tapping a star ---------- */
  Q.A.star = el => {
    if (Q._skyDragged && Date.now() - Q._skyDragged < 300) return;
    const sk = Q.skill(Q.skillSel), nodes = nodesOf(sk), n = nodes.find(x => x.id === el.dataset.id); if (!n) return;
    if (Q.editSky && !sk.auto) return editNode(sk, n);
    const st = status(sk, n, nodes), lv = Q.skillLevel(sk.id), p = nodes.find(x => x.id === n.parent), pts = Q.pointsFree(sk.id);
    let state = '', btn = '';
    if (!n.parent) state = `<span style="color:${sk.color}">The heart of ${esc(sk.name)}</span>`;
    else if (n.on) { state = `<span style="color:${sk.color}">✦ Lit${n.when ? ' on ' + Q.dayLabel(Q.key(new Date(n.when))) : ''}</span>`; if (!n.auto && !nodes.some(c => c.parent === n.id && c.on)) btn = `<button class="btn ghost" data-a="refundNode" data-id="${n.id}">Take the point back</button>`; }
    else if (n.auto) state = '<span class="mute">Not lit yet</span>';
    else if (st === 'avail') { state = '<span style="color:var(--gold)">Ready to unlock</span>'; btn = `<button class="btn primary" data-a="unlockNode" data-id="${n.id}">Unlock for 1 point</button>`; }
    else { const why = []; if (p && !p.on) why.push(`unlock “${esc(p.name)}” first`); if (lv.L < n.req) why.push(`reach ${esc(sk.name)} level ${n.req} (you are level ${lv.L})`); if (!pts && lv.L >= n.req) why.push('earn a point by levelling up'); state = `<span class="mute">To unlock: ${why.join(', and ')}.</span>`; }
    Q.sheet(`<div class="nodecard"><div class="sheethead"><div><div class="eyebrow" style="color:${sk.color}">${sk.icon} ${esc(sk.name)}${n.req ? ' · needs level ' + n.req : ''}</div><h2>${esc(n.name)}</h2></div><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      ${n.desc ? `<p style="margin:0">${esc(n.desc)}</p>` : ''}<div class="state">${state}</div>${btn ? `<div class="row end">${btn}</div>` : ''}</div>`);
  };
  Q.A.unlockNode = el => {
    const sk = Q.skill(Q.skillSel), n = sk.nodes.find(x => x.id === el.dataset.id);
    if (status(sk, n, sk.nodes) !== 'avail') return;
    n.on = true; n.when = Date.now(); Q.save(); Q.closeSheet(); Q.render();
    Q.floatXP('✦ ' + n.name, sk.color);
    const svg = Q.$('#skySvg'), g = svg && svg.querySelector(`[data-node="${CSS.escape(n.id)}"]`);
    if (g) g.animate([{ opacity: 0, transform: g.getAttribute('transform') + ' scale(2.4)' }, { opacity: 1, transform: g.getAttribute('transform') + ' scale(1)' }], { duration: 700, easing: 'cubic-bezier(.2,.9,.3,1)' });
  };
  Q.A.refundNode = el => { const sk = Q.skill(Q.skillSel), n = sk.nodes.find(x => x.id === el.dataset.id); n.on = false; delete n.when; Q.save(); Q.closeSheet(); Q.render(); };

  /* ---------- editing constellations ---------- */
  const editNode = (sk, n) => {
    Q._node = n;
    Q.sheet(`<div class="sheethead"><h2>${n.parent ? 'Edit star' : 'The heart star'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <label class="field"><span>Name</span><input type="text" id="nName" value="${esc(n.name)}"></label>
      <label class="field"><span>What it means</span><input type="text" id="nDesc" value="${esc(n.desc || '')}" placeholder="e.g. Rig a character with IK legs"></label>
      ${n.parent ? `<label class="field"><span>Skill level needed</span><input type="number" id="nReq" min="1" max="99" value="${n.req}"></label>` : ''}
      <div class="row between"><div class="row">${n.parent && !sk.nodes.some(c => c.parent === n.id) ? '<button class="btn danger" data-a="delNode">Delete</button>' : ''}<button class="btn" data-a="branchNode">＋ Branch from here</button></div><button class="btn primary" data-a="saveNode">Save</button></div>`);
  };
  Q.A.saveNode = () => { const n = Q._node; n.name = Q.$('#nName').value.trim() || n.name; n.desc = Q.$('#nDesc').value.trim(); const r = Q.$('#nReq'); if (r) n.req = Q.clamp(+r.value || 1, 1, 99); Q.save(); Q.closeSheet(); Q.render(); };
  Q.A.delNode = () => { const sk = Q.skill(Q.skillSel); sk.nodes = sk.nodes.filter(x => x !== Q._node); Q.save(); Q.closeSheet(); Q.render(); };
  Q.A.branchNode = () => {
    const sk = Q.skill(Q.skillSel), p = Q._node, root = sk.nodes.find(n => !n.parent) || p;
    let dx = p.x - root.x, dy = p.y - root.y; const d = Math.hypot(dx, dy);
    if (d < 1) { dx = 0; dy = -1; } else { dx /= d; dy /= d; }
    const kids = sk.nodes.filter(n => n.parent === p.id).length, ang = (kids % 2 ? 1 : -1) * (.35 + kids * .25);
    const c = Math.cos(ang), s = Math.sin(ang), nx = dx * c - dy * s, ny = dx * s + dy * c;
    const n = { id: Q.uid(), name: 'New star', x: Math.round(p.x + nx * 150), y: Math.round(p.y + ny * 150), parent: p.id, req: Math.max(2, (p.req || 1) + 2), desc: '', on: false };
    sk.nodes.push(n); Q.save(); Q.closeSheet(); Q.render(); editNode(sk, n);
    setTimeout(() => { const i = Q.$('#nName'); if (i) { i.select(); i.focus(); } }, 80);
  };
  const skillSheet = sk => {
    Q._sk = sk;
    Q.sheet(`<div class="sheethead"><h2>${sk.id ? 'Edit constellation' : 'New constellation'}</h2><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>
      <div class="row nowrap"><input type="text" id="skIcon" value="${esc(sk.icon)}" style="width:64px;text-align:center;font-size:22px" maxlength="4" aria-label="Icon"><input type="text" id="skName" class="grow" value="${esc(sk.name)}" placeholder="e.g. German, Archery, Guitar" autofocus></div>
      <label class="field"><span>What earns XP here</span><input type="text" id="skBlurb" value="${esc(sk.blurb || '')}" placeholder="e.g. Lessons, practice sessions and conversations"></label>
      <div class="field"><span>Colour</span><div class="swatches">${Q.COLORS.map(c => `<button class="sw ${c === sk.color ? 'on' : ''}" style="background:${c}" data-a="skColor" data-v="${c}" aria-label="Colour"></button>`).join('')}</div></div>
      <div class="row between">${sk.id && !sk.auto && !['sch', 'ani', 'code', 'mind', 'nut', 'soc'].includes(sk.id) ? '<button class="btn danger" data-a="delSkill">Delete</button>' : '<span></span>'}<button class="btn primary" data-a="saveSkill">${sk.id ? 'Save' : 'Create'}</button></div>`);
  };
  Q.A.newSkill = () => skillSheet({ id: '', name: '', icon: '⭐', color: Q.COLORS[7], blurb: '', nodes: [] });
  Q.A.editSkill = el => skillSheet(Q.skill(el.dataset.id));
  Q.A.skColor = el => { Q._sk.color = el.dataset.v; Q.$$('[data-a="skColor"]').forEach(b => b.classList.toggle('on', b === el)); };
  Q.A.saveSkill = () => {
    const sk = Q._sk, name = Q.$('#skName').value.trim(); if (!name) return Q.toast('Name the constellation first.');
    sk.name = name; sk.icon = Q.$('#skIcon').value.trim() || '⭐'; sk.blurb = Q.$('#skBlurb').value.trim();
    if (!sk.id) { sk.id = Q.uid(); sk.nodes = [{ id: 'root', name, x: 500, y: 850, parent: null, req: 0, on: true, desc: '' }, { id: Q.uid(), name: 'First steps', x: 500, y: 680, parent: 'root', req: 2, on: false, desc: 'The basics.' }]; Q.S.skills.push(sk); Q.editSky = true; Q.toast('Tap a star and choose “Branch from here” to grow your constellation.', 4000); }
    else { const root = sk.nodes && sk.nodes.find(n => !n.parent); if (root) root.name = name; }
    Q.skillSel = sk.id; Q.save(); Q.closeSheet(); Q.render();
  };
  Q.A.delSkill = () => Q.confirm(`Delete the ${esc(Q._sk.name)} constellation and its XP?`, () => { const id = Q._sk.id; Q.S.skills = Q.S.skills.filter(s => s.id !== id); Q.S.log = Q.S.log.filter(e => e.k !== id); Q.skillSel = null; Q.save(); Q.closeSheet(true); Q.render(); });
})();
