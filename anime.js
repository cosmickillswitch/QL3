/* Anime artist, part 1: characters and pets as cel-shaded vector drawings.
   A character is about 100 units tall. The hip is the origin of the pose; up is negative. */
'use strict';
(() => {
  const P = Q.P, A = P.anime = {}, { shade, mix, rng } = P;
  let c = null;
  const INK = '#2b2140', TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  A.use = ctx => { c = ctx; };
  /* ---------- drawing helpers ---------- */
  // pts: [x,y] a corner, [cx,cy,x,y] a quadratic curve, [a,b,c,d,x,y] a bezier
  const path = (pts, close = true) => { c.beginPath(); pts.forEach((p, i) => { if (!i) c.moveTo(p[0], p[1]); else if (p.length === 2) c.lineTo(p[0], p[1]); else if (p.length === 4) c.quadraticCurveTo(...p); else c.bezierCurveTo(...p); }); if (close) c.closePath(); };
  const ink = (w = 1.3, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); };
  const fill = col => { c.fillStyle = col; c.fill(); };
  const S = (pts, col, w = 1.3) => { path(pts); fill(col); if (w) ink(w); };
  const ell = (x, y, rx, ry, col, w = 0, rot = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); if (col) fill(col); if (w) ink(w); };
  const ln = (pts, col, w = 1) => { path(pts, false); ink(w, col); };
  const flip = pts => pts.map(p => p.map((v, i) => i % 2 ? v : -v));
  const clip = (pts, fn) => { c.save(); path(pts); c.clip(); fn(); c.restore(); };
  // An arm or a leg: a thick line with an ink edge and a shadow down one side.
  const limb = (p, w, col, w2 = w) => {
    const run = (a, b, wa, cl) => { c.strokeStyle = cl; c.lineWidth = wa; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
    c.lineCap = 'round'; c.lineJoin = 'round';
    const smooth = (wa, cl, ox = 0) => { c.strokeStyle = cl; c.lineWidth = wa; c.beginPath(); c.moveTo(p[0][0] + ox, p[0][1]); c.quadraticCurveTo(p[1][0] + ox, p[1][1], p[2][0] + ox, p[2][1]); c.stroke(); };
    smooth(w + 2.4, INK); smooth(w, col); c.globalAlpha = .5; smooth(w * .34, shade(col, .72), w * .28); c.globalAlpha = 1;
    return run;
  };
  const glow = A.glow = (x, y, r, col, a) => { const [R, G, B] = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(.45, `rgba(${R},${G},${B},${a * .35})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
  Object.assign(A, { path, ink, fill, S, ell, ln, flip, clip });

  /* ---------- hair. Drawn around the middle of the head at 0,0 ---------- */
  const CAP = [[-16.8, 4], [-21, -13, -12, -25.5, 0, -25.5], [12, -25.5, 21, -13, 16.8, 4]];
  const cap = (col, fringe, w = 1.3) => S([...CAP, ...fringe], col, w);
  const shine = (col, y = -16, wd = 11) => { c.globalAlpha = .55; ln([[-wd, y + 3], [-wd * .5, y - 2, -1, y - 1.5]], shade(col, 1.45), 2); ln([[4, y - 1.4], [wd * .7, y - .5, wd * .8, y + 1.5]], shade(col, 1.45), 1.6); c.globalAlpha = 1; };
  const strand = (x0, y0, x1, y1, w, col, seg) => { ln([[x0, y0], [(x0 + x1) / 2 + (x1 - x0) * .35, (y0 + y1) / 2, x1, y1]], INK, w + 1.8); ln([[x0, y0], [(x0 + x1) / 2 + (x1 - x0) * .35, (y0 + y1) / 2, x1, y1]], col, w); if (seg) { c.setLineDash([.8, 2.2]); ln([[x0, y0], [(x0 + x1) / 2 + (x1 - x0) * .35, (y0 + y1) / 2, x1, y1]], shade(col, .6), w * .8); c.setLineDash([]); } };
  const F = {
    chunky: [[15, -4], [12, -9], [8.5, -2], [4, -9.5], [-1, -2], [-6, -9.5], [-10, -2.5], [-13.5, -8]],
    soft: [[15.5, -3], [13, -9, 9, -10], [6, -4, 2.5, -3], [1, -8, -2, -10], [-5, -4, -9, -2.5], [-11, -7, -12.5, -9], [-14, -5, -15.5, -2]],
    part: [[15.8, -2], [15, -9, 8, -12], [-2, -12, -8, -3], [-11, -2, -14, -4]],
    mid: [[15.8, 4], [14.5, -6, 5, -15], [0, -17], [-5, -15], [-14.5, -6, -15.8, 4]],
    blunt: [[15.5, 0], [15, -3], [-15, -3], [-15.5, 0]],
    line: [[15.2, -3], [14, -12, 0, -13], [-14, -12, -15.2, -3]]
  };
  const long = (y, col, wav = 0) => { const p = [[-17, -8]]; if (wav) for (let i = 0; i < 4; i++) p.push([-23 - (i % 2) * 3, -2 + i * 11, -18 - (i % 2) * 4, 4 + i * 11]); else p.push([-23, y * .5, -18, y]); p.push([-8, y + 5, 0, y + 1], [8, y + 5, 18, y]); if (wav) for (let i = 3; i >= 0; i--) p.push([23 + (i % 2) * 3, -2 + i * 11, 17, -6 + i * 11]); else p.push([23, y * .5, 17, -8]); p.push([0, -24, -17, -8]); S(p, col); };
  const scallop = (x, y, r, n, col, w = 1.3) => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, b = (i - .5) / n * TAU; const px = x + cos(a) * r, py = y + sin(a) * r; if (!i) c.moveTo(px, py); else c.quadraticCurveTo(x + cos(b) * r * 1.16, y + sin(b) * r * 1.16, px, py); } c.closePath(); fill(col); if (w) ink(w); };
  const sway = t => sin(t * 1.3) * 1.4;
  const HB = { // behind the head
    3: (h, d, t) => long(37, d), 4: h => { ell(0, -28, 8, 7.5, h, 1.3); ln([[-4, -30], [0, -33, 4, -29]], shade(h, .7), 1); },
    5: (h, d) => { scallop(0, -5, 20, 13, d); }, 8: (h, d) => { scallop(0, -9, 25, 17, d); },
    9: (h, d, t) => { for (let i = -3; i <= 3; i++) strand(i * 5, 0, i * 5.6 + sway(t), 36 - abs(i) * 2, 3, i % 2 ? h : d, 1); },
    10: (h, d, t) => { for (let i = -3; i <= 3; i++) strand(i * 5, 0, i * 6.4 + sway(t), 25 - abs(i) * 2.4, 4.4, i % 2 ? h : d); },
    11: (h, d, t) => { for (const i of [-2, -1, 1, 2]) strand(i * 4, 8, i * 5 + sway(t), 26, 2.6, d, 1); },
    13: (h, d) => { for (const s of [-1, 1]) { scallop(s * 17, -20, 10.5, 9, h); ell(s * 11, -14, 2.4, 3, '#e8607a', 1); } },
    16: (h, d) => S([[-17, -8], [-23, 8, -17, 16], [0, 21, 17, 16], [23, 8, 17, -8]], d),
    17: (h, d, t) => { const k = sway(t); S([[6, -20], [30, -30, 29 + k, -2], [28 + k, 18, 19 + k, 27], [21 + k, 8, 17, -2], [14, -10, 6, -14]], h); ell(12, -19, 3.4, 3, '#e8607a', 1.1); },
    18: (h, d, t) => { const k = sway(t); for (const s of [-1, 1]) { const q = p => s < 0 ? flip(p) : p; S(q([[14, -16], [34, -20, 32 + k, 8], [31 + k, 24, 24 + k, 35], [24 + k, 14, 19, 4], [16, -4, 13, -9]]), h); ell(s * 15.5, -14, 3.2, 3.6, '#e8607a', 1.1); } },
    19: (h, d) => long(34, d, 1), 21: (h, d) => S([[-18, -6], [-24, 16, -20, 26], [0, 34, 20, 26], [24, 16, 18, -6]], d),
    23: (h, d) => S([[-15, 2], [-30, -4], [-21, -12], [-32, -24], [-17, -23], [-18, -42], [-4, -30], [6, -49], [9, -29], [26, -40], [19, -22], [33, -19], [20, -10], [28, 0], [15, 3]], d),
    26: (h, d) => long(42, d), 27: (h, d, t) => S([[-14, -14], [-29, -20], [-24, -8], [-34, -2], [-24, 5], [-32, 17], [-21, 17], [-22, 31], [-10, 23], [-3, 35], [4, 23], [15, 32], [17, 18], [30, 19], [23, 6], [34, 0], [23, -8], [28, -21], [14, -15]], d),
    28: (h, d) => S([[-16, -8], [-24, 6], [-18, 8], [-23, 20], [-13, 17], [-9, 26], [-2, 19], [6, 26], [10, 17], [22, 21], [18, 8], [24, 7], [16, -8]], d)
  };
  const HF = { // on top of the head
    0: h => { c.globalAlpha = .82; S([[-16.4, -1], [-19, -14, -10, -21.5, 0, -21.5], [10, -21.5, 19, -14, 16.4, -1], ...[[14, -9, 9, -12], [0, -14, -9, -12], [-14, -9, -16.4, -1]]], h, .8); c.globalAlpha = 1; },
    1: h => { cap(h, F.chunky); shine(h); },
    2: h => { S([[-17, 4], [-22, -8], [-17, -10], [-22, -22], [-12, -20], [-11, -34], [-2, -25], [6, -36], [8, -24], [19, -29], [16, -15], [23, -10], [17, 4], ...F.chunky], h); shine(h, -14); },
    3: h => { cap(h, F.mid); for (const s of [-1, 1]) { const p = [[15, -5], [21, 10, 18, 30], [14, 26, 13.5, 14], [13, 2, 15, -5]]; S(s < 0 ? flip(p) : p, h); } shine(h); },
    4: h => { cap(h, F.part); shine(h); strand(15.4, -2, 16.5, 11, 1.4, h); },
    5: h => { for (const [x, y, r] of [[-15, -8, 6], [15, -8, 6], [-11, -18, 7], [11, -18, 7], [0, -22, 8], [-6, -12, 5.5], [5, -12.5, 5.5], [-16, 1, 4], [16, 1, 4]]) ell(x, y, r, r, h, 1.2); c.globalAlpha = .5; for (const [x, y] of [[-11, -20], [1, -25], [11, -20], [-7, -13], [5, -14]]) ln([[x - 3, y], [x, y - 3, x + 3, y]], shade(h, 1.5), 1.3); c.globalAlpha = 1; },
    6: h => { cap(h, F.part); shine(h); ln([[9, -12], [10, -19, 8, -24]], shade(h, .6), 1); },
    7: h => { c.globalAlpha = .6; ln([[-8, -13], [-4, -16, 0, -16]], '#fff', 2); c.globalAlpha = 1; },
    8: h => { S([[-17, 0], [-25, -10, -20, -22], [-10, -34, 0, -33.5], [10, -34, 20, -22], [25, -10, 17, 0], [14, -11, 8, -11.5], [0, -14, -8, -11.5], [-14, -11, -17, 0]], h, 0); c.globalAlpha = .5; for (const [x, y] of [[-13, -20], [-5, -26], [6, -24], [14, -18], [0, -18], [-9, -14]]) ln([[x - 2, y], [x, y - 2.4, x + 2, y]], shade(h, 1.6), 1); c.globalAlpha = 1; },
    9: h => { cap(h, F.mid); for (let i = -2; i <= 2; i++) ln([[i * 2, -25], [i * 5, -20, i * 6, -13]], shade(h, .55), .9); for (const s of [-1, 1]) { strand(s * 15, -5, s * 18, 32, 3, h, 1); strand(s * 13.5, -7, s * 15, 24, 2.6, h, 1); ell(s * 18, 27, 1.9, 1.5, '#f4c95d', .8); ell(s * 15, 20, 1.7, 1.4, '#f4c95d', .8); } },
    10: h => { cap(h, F.mid); for (const [x, x1, y1] of [[-14, -18, 20], [14, 18, 20], [-9, -14.5, 9], [9, 14.5, 9], [-3, -10, -3], [4, 9, -4]]) strand(x, -16, x1, y1, 4.2, h); shine(h, -18); },
    11: h => { cap(h, F.line); for (let i = -4; i <= 4; i++) ln([[i * 1.6, -25], [i * 3.8, -20, i * 3.6, -12.5]], mix(h, '#d39b72', .5), .9); },
    12: h => { S([[-14.5, -14], [-16, -36], [-14, -39, -10, -39], [10, -39], [14, -39, 16, -36], [14.5, -14], [0, -12, -14.5, -14]], h); c.globalAlpha = .5; S([[-16.6, 0], [-18, -8, -15, -15], [-13.5, -9, -15.5, 0]], h, 0); S([[16.6, 0], [18, -8, 15, -15], [13.5, -9, 15.5, 0]], h, 0); for (const [x, y] of [[-8, -33], [0, -30], [8, -33], [-4, -23], [6, -22]]) ln([[x - 2, y], [x, y - 2.4, x + 2, y]], shade(h, 1.6), 1); c.globalAlpha = 1; },
    13: h => { cap(h, F.line); ln([[0, -13], [0, -25]], mix(h, '#d39b72', .6), 1); shine(h, -17, 9); },
    14: h => { cap(h, F.line); for (let i = -4; i <= 4; i++) strand(i * 3.4, -20 + abs(i), i * 4.4, -28 + abs(i) * 2.6, 3.4, h); for (let i = -4; i <= 4; i++) strand(i * 3.4, -17, i * 3.9, -8 - (i & 1) * 2, 3, i % 2 ? h : shade(h, 1.15)); },
    15: h => { S([[-16.4, -1], [-19, -14, -10, -21.8, 0, -21.8], [10, -21.8, 19, -14, 16.4, -1], [15, -9, 10, -11.5], [0, -13.5, -10, -11.5], [-15, -9, -16.4, -1]], h, 1); c.globalAlpha = .55; for (let i = 0; i < 3; i++) ln([[-12 + i * 1.2, -13 - i * 2.6], [-6, -11.5 - i * 3.2, 0, -14 - i * 2.8], [6, -16.5 - i * 2, 12 - i * 1.2, -13 - i * 2.6]], shade(h, 1.7), .9); c.globalAlpha = 1; },
    16: h => { cap(h, F.blunt); for (const s of [-1, 1]) { const p = [[14, -4], [20, 0], [21, 10, 17, 17], [12, 17, 13, 8]]; S(s < 0 ? flip(p) : p, h); } shine(h); },
    17: h => { cap(h, F.soft); shine(h); strand(-15.4, -2, -16, 13, 1.8, h); strand(15.4, -2, 16, 11, 1.8, h); },
    18: h => { cap(h, F.soft); shine(h); strand(-15.2, -2, -15.6, 15, 2.2, h); strand(15.2, -2, 15.6, 15, 2.2, h); },
    19: h => { cap(h, F.part); for (const s of [-1, 1]) { const p = [[14, -6], [24, 0, 18, 10], [25, 18, 19, 30], [13, 24, 15, 14], [11, 6, 14, -6]]; S(s < 0 ? flip(p) : p, h); } shine(h); },
    20: h => { c.globalAlpha = .35; S([[-16.4, -1], [-19, -14, -10, -21, 0, -21], [10, -21, 19, -14, 16.4, -1], [14, -10, 9, -12], [0, -14, -9, -12], [-14, -10, -16.4, -1]], h, 0); c.globalAlpha = 1; S([[-6, -9], [-11, -24], [-5, -24], [-7, -39], [0, -31], [6, -42], [6, -28], [12, -31], [8, -18], [9, -10], [4, -13], [2, -4], [-2, -12]], h); shine(h, -22, 5); },
    21: (h, d) => { c.beginPath(); path([[-18, 4], [-22, -14, -13, -26, 0, -26], [13, -26, 22, -14, 18, 4], [18, 20, 4, 24], [-2, 25, -10, 22], [-18, 18, -18, 4]]); c.moveTo(-13.5, 0); c.bezierCurveTo(-13.5, 9, -7, 15.5, 0, 16.5); c.bezierCurveTo(7, 15.5, 13.5, 9, 13.5, 0); c.bezierCurveTo(13.5, -14, 7, -15.5, 0, -15.5); c.bezierCurveTo(-7, -15.5, -13.5, -14, -13.5, 0); c.fillStyle = h; c.fill('evenodd'); ink(1.3); ln([[-13, 12], [-4, 21, 12, 19]], shade(h, .7), 1.1); ln([[-10, -21], [0, -24, 9, -21]], shade(h, 1.3), 1.6); ln([[15, 8], [10, 20, -2, 24]], shade(h, .7), 1); },
    22: (h, d) => { S([[-17.5, -4], [-25, -16, -18, -30], [-6, -39, 4, -37], [22, -34, 22, -18], [22, -8, 17.5, -4], [10, -13, 0, -15], [-10, -13, -17.5, -4]], h); for (const p of [[[-17, -7], [-4, -14, 12, -33]], [[-19, -14], [-6, -20, 6, -36]], [[-18, -22], [-10, -27, -2, -36]], [[17, -7], [8, -12, 0, -15]], [[20, -14], [12, -17, 4, -21]]]) ln(p, shade(h, .66), 1.1); ln([[-14, -25], [-9, -30, -5, -32]], shade(h, 1.35), 1.6); },
    23: h => { S([[-17, 4], [-24, -6], [-18, -10], [-25, -22], [-13, -20], [-10, -36], [0, -26], [9, -40], [11, -24], [22, -27], [18, -12], [24, -6], [17, 4], [14, -6], [10, 2], [6, -9], [0, 1], [-4, -10], [-9, -1], [-13, -9]], h); shine(h, -16); },
    24: h => { cap(h, [[15.8, 7], [15.5, -4, 3, -17], [0, -19], [-3, -17], [-15.5, -4, -15.8, 7]]); for (const s of [-1, 1]) { const p = [[2, -18], [13, -13, 14.5, 5], [16.5, 0, 17, -8], [12, -20, 2, -20]]; S(s < 0 ? flip(p) : p, h, 1); } shine(h, -18); },
    25: h => { cap(h, [[15.5, -2], [14, -10, 7, -13], [4, -4, -2, 2], [-6, 8, -9, 10], [-9, 5], [-13, 11], [-14, 4], [-16, 8]]); shine(h); ln([[7, -13], [0, -8, -5, 2]], shade(h, .7), .9); },
    26: h => { cap(h, F.blunt); for (const s of [-1, 1]) { const p = [[12.5, -4], [19, -4], [19.5, 14], [12.5, 14]]; S(s < 0 ? flip(p) : p, h); } for (let i = -3; i <= 3; i++) ln([[i * 4, -4], [i * 4, -9]], shade(h, .7), .8); shine(h); },
    27: h => { S([[-17, 5], [-27, -4], [-19, -9], [-28, -19], [-16, -19], [-16, -33], [-6, -25], [2, -37], [6, -25], [18, -32], [16, -18], [28, -17], [19, -8], [27, -2], [17, 5], [14, -6], [9, 1], [5, -9], [0, 0], [-5, -9], [-9, 1], [-13, -7]], h); shine(h, -15); },
    28: h => { S([[-17, 6], [-22, 0], [-18, -4], [-23, -12], [-17, -14], [-19, -24], [-9, -22], [-5, -30], [2, -25], [10, -30], [12, -22], [21, -22], [18, -12], [23, -8], [18, -3], [21, 3], [17, 6], ...F.soft], h); shine(h); }
  };

  /* ---------- head ---------- */
  const FACE = [[-15.4, -3], [-15.6, -22, 15.6, -22, 15.4, -3], [15.6, 7, 7, 14.5, 0, 16.6], [-7, 14.5, -15.6, 7, -15.4, -3]];
  const eye = (s, look, o) => {
    const x = s * 6.7, y = 3.2 + (o.down ? 1.6 : 0), ec = look.eyeC || '#5a3a26', st = look.eye || 0, W = [3.5, 3.7, 3.6, 3.8][st], H = [4.7, 3.4, 4, 5][st];
    const lash = '#241a33';
    if (o.closed) { ln([[x - 3.8, y + .6], [x, y + (o.smile ? -2.4 : 3.6), x + 3.8, y + .6]], lash, 1.5); return; }
    c.save(); c.beginPath(); c.ellipse(x, y, W, H * (o.wide ? 1.12 : 1), 0, 0, TAU); c.fillStyle = '#fdfcff'; c.fill(); c.clip();
    const lx = x + (o.lx || 0), g = c.createLinearGradient(0, y - H, 0, y + H); g.addColorStop(0, shade(ec, .4)); g.addColorStop(.5, ec); g.addColorStop(1, shade(ec, 1.6));
    c.fillStyle = g; c.beginPath(); c.ellipse(lx, y + .5 + (o.down ? 1 : 0), W * .82, H * .92, 0, 0, TAU); c.fill();
    ell(lx, y + .8, W * .36, H * .42, shade(ec, .25)); c.fillStyle = 'rgba(30,15,50,.28)'; c.fillRect(x - 5, y - H, 10, H * .5);
    ell(lx - 1.2, y - H * .38, 1.35, 1.6, '#fff'); ell(lx + 1.3, y + H * .45, .8, .8, 'rgba(255,255,255,.9)');
    if (st === 3) { ell(lx + 1.4, y - H * .3, .8, .8, '#fff'); ell(lx - .8, y + H * .5, .7, .7, '#fff'); }
    c.restore();
    const out = s * 4.4, tilt = [0, -1.6, 1.2, -.6][st];
    ln([[x - out * .86, y - H * .55 - (st === 1 ? -1 : 0)], [x, y - H * 1.32, x + out * .95, y - H * .5 + tilt]], lash, 1.9); ln([[x + out * .95, y - H * .5 + tilt], [x + out * 1.2, y - H * .85 + tilt]], lash, 1.2);
    ln([[x - 1.6, y + H + .1], [x, y + H + .5, x + 1.8, y + H]], 'rgba(70,40,70,.6)', .7);
  };
  const face = (look, o, t) => {
    const skin = P.SKIN[look.skin] || P.SKIN[1], sd = mix(skin, '#8a3f5e', .28), h = look.hair, f = look.fx || {}, sick = f.sick > .5;
    for (const s of [-1, 1]) { ell(s * 15.4, 3, 2.9, 4.2, skin, 1.2); ln([[s * 15, 1.4], [s * 16.6, 3, s * 15, 5]], sd, .8); }
    S(FACE, skin);
    clip(FACE, () => { c.globalAlpha = .34; c.fillStyle = sd; c.fillRect(-17, -22, 34, 13); path([[8, 18], [15, 8, 13, -10], [20, -10], [20, 20]]); c.fill(); c.globalAlpha = 1; });
    const bl = sick ? 'rgba(80,70,120,.42)' : f.glow ? 'rgba(255,100,110,.42)' : 'rgba(240,105,115,.28)';
    ell(-9.4, 8.6, 3.2, 1.7, bl); ell(9.4, 8.6, 3.2, 1.7, bl);
    if (sick) { for (const s of [-1, 1]) ln([[s * 3.6, 8.4], [s * 6.6, 10.2, s * 9.8, 8.2]], 'rgba(70,55,110,.7)', 1.1); ln([[8, -8], [11, -1]], '#47574a', 1); for (let i = 0; i < 3; i++) ln([[7.6 + i * 1.1, -5 + i * 2.2], [10.8 + i * .6, -6.4 + i * 2.2]], '#47574a', .8); }
    if (look.beard) { const bc = look.hairC; c.globalAlpha = .92; S([[-15, 2], [-14.5, 11, -7, 15.5], [0, 20.5, 7, 15.5], [14.5, 11, 15, 2], [12.5, 8, 7, 8.6], [0, 7, -7, 8.6], [-12.5, 8, -15, 2]], bc, 1); c.globalAlpha = 1; }
    eye(-1, look, o); eye(1, look, o);
    const bc = [7, 0, 15].includes(h) || h === 21 || h === 22 ? '#2f221c' : shade(look.hairC, .7), by = -5.4 + (o.wide ? -1.4 : 0) + (o.fierce ? 1 : 0);
    for (const s of [-1, 1]) ln([[s * 3.4, by + (o.fierce ? 1.8 : .4)], [s * 7, by - 1.6, s * 10.6, by + .3]], bc, 1.5);
    ln([[.4, 7.6], [1, 8.8], [-.4, 9]], sd, .8);
    const my = 11.9;
    if (o.open) { path([[-3, my - 1], [0, my - 1.8, 3, my - 1], [2.6, my + 3.6, 0, my + 3.6], [-2.6, my + 3.6, -3, my - 1]]); fill('#8c2f42'); ink(1); ell(0, my + 2.2, 1.6, 1, '#f08a92'); }
    else if (o.smile && !sick) ln([[-3.2, my - .6], [0, my + 1.9, 3.2, my - .6]], '#6b2f45', 1.1); else ln([[-2.2, my + .3], [2.2, my + (sick ? .8 : .3)]], '#6b2f45', 1.1);
    if (sick) { S([[1.2, my + .4], [2.6, my + .5], [1.9, my + 2.4]], '#fff', .5); }
  };
  const accs = (look, o) => {
    const a = look.acc, c2 = look.topC2 || '#d4574a', h = look.hairC;
    if (a === 1 || a === 5) { const col = a === 1 ? '#23222e' : '#b08a3c'; for (const s of [-1, 1]) { c.beginPath(); if (a === 1) c.roundRect(s * 7 - 5.4, -1.8, 10.8, 9.4, 2.6); else c.ellipse(s * 7, 3.2, 5.6, 5.6, 0, 0, TAU); c.fillStyle = 'rgba(200,230,255,.2)'; c.fill(); ink(1.3, col); } ln([[-1.6, 2], [0, 1, 1.6, 2]], col, 1.2); }
    if (a === 6) { for (const s of [-1, 1]) { S([[s * 1.4, -1.4], [s * 12.4, -1.8], [s * 12, 6.4, s * 7, 7], [s * 2, 6.6, s * 1.4, -1.4]], '#1a1a24', 1); ln([[s * 4, .6], [s * 7.5, 0]], '#7f8fb5', 1.2); } ln([[-2, -1], [2, -1]], '#1a1a24', 1.6); }
    if (a === 2) { ln([[-17.4, 0], [-20, -28, 0, -28], [20, -28, 17.4, 0]], INK, 4.6); ln([[-17.4, 0], [-20, -28, 0, -28], [20, -28, 17.4, 0]], '#343747', 2.8); for (const s of [-1, 1]) { ell(s * 17.8, 3, 4, 6.6, '#e0574a', 1.3); ell(s * 18.8, 3, 1.8, 4, '#ff8a76'); } }
    if (a === 3) { const b = shade(look.topC, .92); S([[-17.6, -7], [-20, -30, 0, -31], [20, -30, 17.6, -7], [0, -12, -17.6, -7]], b); S([[-18.4, -4.6], [-18.6, -11], [0, -16.6, 18.6, -11], [18.4, -4.6], [0, -10.4, -18.4, -4.6]], shade(b, 1.22)); for (let i = -4; i <= 4; i++) ln([[i * 4, -13.6 + abs(i) * .7], [i * 4, -8.8 + abs(i) * .7]], shade(b, .86), .8); scallop(0, -32, 4.6, 8, shade(b, 1.4), 1.1); }
    if (a === 4) { const b = look.topC; S([[-17.6, -8], [-19.6, -29, 0, -29.4], [19.6, -29, 17.6, -8], [0, -13, -17.6, -8]], b); S([[-15, -9], [0, -17, 15, -9], [20, -4, 14, -2.4], [0, -8.4, -14, -2.4], [-20, -4, -15, -9]], shade(b, .72)); ell(0, -20, 3.6, 3.4, '#f7f3ea', .9); }
    if (a === 7) { S([[-17, -6], [0, -13.4, 17, -6], [17.2, -10.6], [0, -18, -17.2, -10.6]], c2); S([[16.6, -8], [27, -6], [24, -2]], c2, 1.1); S([[16.6, -8], [25, 2], [20, 3]], shade(c2, .82), 1.1); }
    if (a === 8) for (const s of [-1, 1]) { const p = [[6, -22], [15, -37], [18, -15]], q = [[8.6, -22], [14.4, -32], [16.2, -18]]; S(s < 0 ? flip(p) : p, h); S(s < 0 ? flip(q) : q, '#f4a9bd', 0); }
    if (a === 9) { S([[-15, 5], [0, 9, 15, 5], [13, 14, 0, 17.6], [-13, 14, -15, 5]], '#2b2f3e'); ln([[-10, 9.6], [0, 13, 10, 9.6]], '#5a6078', .9); }
    if (a === 10) { S([[-17, -2.4], [0, -5, 17, -2.4], [17, 6.4], [0, 9, -17, 6.4]], '#141724'); c.globalAlpha = .9; S([[-14.6, -.2], [0, -2.4, 14.6, -.2], [14.4, 4.6], [0, 6.6, -14.4, 4.6]], c2, 0); c.globalAlpha = 1; ln([[-12, 1.4], [-4, .2]], '#fff', 1.2); }
    if (a === 11) { for (const s of [-1, 1]) S([[11, -21], [11 + s * 5, -29], [11 + s * 9, -26], [11 + s * 8, -16], [11, -20]], '#f0647f', 1.1); ell(11, -21, 2.3, 2.4, '#b83c5a', 1); }
    if (a === 12) { for (let i = 0; i < 5; i++) ell(-13 + cos(i * 1.257) * 3.6, -16 + sin(i * 1.257) * 3.6, 2.9, 2.9, '#ffa9c4', .9); ell(-13, -16, 2.1, 2.1, '#ffe08a', .8); }
    if (a === 13) for (const s of [-1, 1]) { ln([[s * 14, -2.5], [s * 19, -2, s * 18, 5]], '#1c7f95', 2.8); ln([[s * 14, -2.5], [s * 19, -2, s * 18, 5]], '#5ad8e8', 1.6); }
    if (a === 14) { S([[-12, -1.6], [-1.8, -1.6], [-2.4, 7, -7, 8], [-11.6, 7, -12, -1.6]], '#1c1a26', 1); ln([[-15, -7], [15, -9]], '#1c1a26', 1.3); }
    if (a === 15) { S([[-11, -20], [-13, -33], [-6, -27], [0, -36], [6, -27], [13, -33], [11, -20], [0, -23.5, -11, -20]], '#f7c948'); ell(0, -25.6, 1.7, 1.9, '#e0455f', .7); ell(-7, -24, 1.2, 1.2, '#5ad8e8', .5); ell(7, -24, 1.2, 1.2, '#5ad8e8', .5); }
    if (!a && !o.noHat) {
      if (look.top === 28) { const b = look.topC; S([[-29, -12], [0, -24, 29, -12], [22, -5, 0, -10], [-22, -5, -29, -12]], b); S([[-15.5, -15], [-9, -34, 2, -46], [14, -56, 23, -48], [12, -46, 13, -36], [15, -24, 15.5, -15], [0, -20, -15.5, -15]], b); S([[-15.8, -14], [0, -19.5, 15.8, -14], [15.4, -19], [0, -25, -15.4, -19]], c2, 1); ell(4, -36, 1.8, 1.8, c2); ell(-3, -29, 1.2, 1.2, c2); }
      if (look.top === 29) { const b = look.topC; S([[-16, 5.4], [0, 9, 16, 5.4], [13.4, 14, 0, 18], [-13.4, 14, -16, 5.4]], b); S([[-17, -4], [-20, -26, 0, -26], [20, -26, 17, -4], [0, -9, -17, -4]], b); S([[-10, -8.6], [0, -11.6, 10, -8.6], [10, -13.4], [0, -16.4, -10, -13.4]], '#cfd6e6', 1); }
      if (look.top === 33) { S([[-25, -13], [-22, -27, -13, -28], [0, -39, 13, -28], [22, -27, 25, -13], [0, -21, -25, -13]], '#2c2029'); ln([[-22, -15.5], [0, -23, 22, -15.5]], '#f4c95d', 1.3); S([[-3, -30], [0, -33], [3, -30], [0, -26]], '#f4efe2', .8); }
      if (look.top === 25 || look.top === 26) { S([[-15.6, -2.6], [0, -5, 15.6, -2.6], [15.4, 6, 8, 8], [2, 8, 0, 5], [-2, 8, -8, 8], [-15.4, 6, -15.6, -2.6]], c2); for (const s of [-1, 1]) { ell(s * 6.8, 2.6, 4, 3.4, '#fff', .9); ell(s * 6.6, 2.8, 1.8, 2.6, look.eyeC || '#5a3a26'); ell(s * 6.2, 1.8, .8, .8, '#fff'); } }
      if (look.top === 31) { for (const s of [-1, 1]) ell(s * 16.6, 3, 3.4, 5, c2, 1.2); ln([[-16, 6], [-13, 12, -6, 12.6]], INK, 1.4); ell(-6, 12.6, 1.4, 1.2, '#23222e'); }
      if (look.top === 34) for (const s of [-1, 1]) S([[s * 13, -20], [s * 18, -25], [s * 20, -16], [s * 16, -12]], c2, 1.1);
      if (look.top === 35) for (const s of [-1, 1]) S([[s * 15, -14], [s * 23, -27], [s * 21, -16], [s * 25, -13], [s * 17, -8]], c2, 1.1);
      if (look.top === 30) { S([[-17, -5], [0, -12.6, 17, -5], [17, -9], [0, -17, -17, -9]], c2, 1); }
    }
  };
  A.head = (look, o, t) => {
    const h = look.hair || 0, hc = look.hairC || '#3a2618', d = shade(hc, .74), hat = look.acc === 3 || look.acc === 4 || (!look.acc && [28, 29, 33].includes(look.top)), f = look.fx || {};
    if (o.back) {
      const skin = P.SKIN[look.skin] || P.SKIN[1]; const bare = h === 7 || h === 0 || h === 15;
      for (const s of [-1, 1]) ell(s * 15.4, 3, 2.6, 4, skin, 1.2);
      S([[-15.4, -3], [-15.6, -23, 15.6, -23, 15.4, -3], [15, 9, 8, 13], [0, 15, -8, 13], [-15, 9, -15.4, -3]], bare ? (h === 7 ? skin : mix(skin, hc, .75)) : hc);
      if (HB[h]) { c.save(); c.scale(1, 1); HB[h](hc, h === 13 || h === 4 ? hc : mix(hc, d, .4), t); c.restore(); }
      if ([2, 23, 27, 28].includes(h)) S([[-17, 4], [-22, -8], [-17, -12], [-20, -24], [-9, -22], [-3, -33], [4, -23], [14, -28], [16, -14], [22, -8], [17, 4], [9, 14], [2, 9], [-6, 14]], hc);
      if (h === 12) S([[-15, -8], [-16, -36], [0, -41, 16, -36], [15, -8], [0, -4, -15, -8]], hc);
      if (h === 22) HF[22](hc, d);
      if (![7, 0, 15, 21, 22].includes(h)) shine(hc, -13);
      if (look.acc === 2 || look.acc === 3 || look.acc === 8) accs(look, o);
      fxHead(f, t); return;
    }
    if (HB[h] && !(hat && [4, 8, 13].includes(h) && h !== 8)) HB[h](hc, d, t);
    face(look, o, t);
    if (h === 21) HF[21](hc, d); else if (hat && ![9, 10, 16, 19, 26, 3].includes(h)) { if (h !== 7) { for (const s of [-1, 1]) { const p = [[14, -10], [18, -8], [17.6, 4], [14.6, 1]]; S(s < 0 ? flip(p) : p, hc, 1); } if (![0, 11, 13, 15, 12].includes(h)) S([[-14, -11], [14, -11], [11, -4], [6, -8], [1, -3], [-4, -8], [-9, -3]], hc, 1); } }
    else HF[h] && HF[h](hc, d);
    accs(look, o); fxHead(f, t);
  };
  const fxHead = (f, t) => {
    if (!f || !f.wing) return;
    if (f.wing >= 1) { const y = -36 + sin(t * 1.8) * .8; glow(0, y, 24, '#ffe28a', .6); ell(0, y, 14, 4.2, null, 0); ink(4.2, '#d99a1e'); ell(0, y, 14, 4.2, null, 0); ink(2.6, '#ffe48a'); ln([[-10, y - 3], [-4, y - 4.6, 2, y - 4.2]], '#fffbe6', 1); }
    if (f.wing <= -1) for (const s of [-1, 1]) { const p = [[8, -20], [10, -30, 19, -36], [20, -26, 15, -15]]; S(s < 0 ? flip(p) : p, '#b3283c'); ln([[s * 11.5, -21], [s * 12.6, -27, s * 16.6, -31.5]], '#ff7a80', 1.3); ln([[s * 14, -18.4], [s * 10.6, -21.4]], '#7a1626', 1); ln([[s * 15.6, -22.6], [s * 11.4, -25]], '#7a1626', 1); }
  };
  const wings = (f, t, y) => {
    const k = sin(t * 2.2) * .09, good = f.wing > 0;
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 5, y); c.scale(s, 1); c.rotate(k - .06);
      if (good) { for (let i = 5; i >= 0; i--) { const a = -.95 + i * .27, L = 42 - i * 4.6; c.save(); c.rotate(a); S([[0, -4], [L * .55, -9, L, -1], [L * .6, 6, 0, 4]], i % 2 ? '#dfe7fb' : '#fbfcff', 1.2); c.restore(); } S([[0, -8], [16, -22, 25, -21], [18, -8, 6, 6]], '#ffffff', 1.2); }
      else { S([[0, -4], [12, -30, 30, -36], [33, -24, 45, -14], [36, -14, 32, -4], [26, -9, 21, 4], [14, -3, 0, 8]], '#6b1d30', 1.4); for (const [x, yy] of [[45, -14], [32, -4], [21, 4]]) ln([[27, -34], [x * .82 + 3, yy - 12, x, yy]], '#a83a52', 1.1); ln([[0, 0], [12, -28, 30, -36]], '#3d0f1c', 2); }
      c.restore();
    }
  };
  const aura = (f, t, y) => {
    if (!f || !f.aura) return; const k = 1 + sin(t * 1.7) * .05;
    glow(0, y, 62 * k, f.aura, .55);
    c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = .3; c.fillStyle = f.aura; c.beginPath();
    for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, w = 1 + .05 * sin(a * 7 + t * 3) + .04 * sin(a * 11 - t * 4), up = Math.max(0, -sin(a)); const rx = 25 * w, ry = (46 + 9 * up) * w * k; const px = cos(a) * rx, py = y + sin(a) * ry; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.closePath(); c.fill(); c.restore();
    for (let i = 0; i < 7; i++) { const q = (t * .35 + i / 7) % 1, x = sin(i * 2.3 + t * .5) * 27; c.globalAlpha = (1 - q) * .9; ell(x, y + 42 - q * 100, 1.7 * (1 - q * .5), 2.6 * (1 - q * .5), shade(f.aura, 1.5)); c.globalAlpha = 1; }
    if (f.glow) for (let i = 0; i < 3; i++) { const q = (t * .6 + i / 3) % 1, z = sin(q * Math.PI) * 4.4, x = [-24, 26, 19][i], yy = y - 20 + i * 22; path([[x, yy - z], [x, yy, x + z, yy], [x, yy, x, yy + z], [x, yy, x - z, yy], [x, yy, x, yy - z]]); fill('#fff'); }
  };

  /* ---------- clothes ---------- */
  const SHORT = [0, 9, 11, 13, 15], NONE = [4, 10, 14, 24];
  const body = (look, sitting, t) => {
    const b = look.build || 0, sw = [10, 12, 10.6][b], ww = [7.2, 8.8, 8.8][b], hw = [8.4, 9, 10][b];
    return { sw, ww, hw, T: [[-4, -23.5], [-sw + 1, -23, -sw, -20], [-ww - .4, -10, -ww, -7], [-hw, -3, -hw, 2], [hw, 2], [hw, -3, ww, -7], [ww + .4, -10, sw, -20], [sw - 1, -23, 4, -23.5]] };
  };
  const torso = (look, B, t) => {
    const { T, sw, ww, hw } = B, top = look.top || 0, col = top === 3 ? '#f2f4fa' : look.topC, d = shade(col, .74), l = shade(col, 1.25), c2 = look.topC2 || '#f2f2f2', skin = P.SKIN[look.skin] || P.SKIN[1], W = '#f7f8fc';
    S(T, col);
    clip(T, () => {
      const box = (x, y, w, h, cl) => { c.fillStyle = cl; c.fillRect(x, y, w, h); }, v = (cl, dp = 8, w = 4) => { path([[-w, -25], [w, -25], [0, -25 + dp]]); fill(cl); };
      const open = (w, cl) => box(-w, -26, w * 2, 30, cl);
      if (top === 0 || top === 15 || top === 5) { v(skin, 5, 4.6); if (top === 5) { box(-13, -14, 26, 3.4, l); box(-13, -9, 26, 1.4, d); } if (top === 15) { path([[-5, -15], [0, -19], [5, -15], [3, -9], [-3, -9]]); fill(c2); ell(-1.6, -13.6, .9, 1.2, col); ell(1.6, -13.6, .9, 1.2, col); } }
      if (top === 1 || top === 16) { v(d, 7, 6); ln([[-2.6, -19], [-3, -11]], W, 1.1); ln([[2.6, -19], [3, -11]], W, 1.1); if (top === 1) S([[-6, 1], [-4.6, -6], [4.6, -6], [6, 1]], shade(col, .88), 1); else { ln([[0, -24], [0, 3]], c2, 1.3); ln([[-6, -4], [-3, -6]], d, 1.2); ln([[6, -4], [3, -6]], d, 1.2); } }
      if (top === 2 || top === 6 || top === 11 || top === 21) { if (top === 21) { for (let i = -2; i <= 2; i++) box(i * 5 - .9, -26, 1.8, 30, c2); for (let i = 0; i < 4; i++) box(-13, -20 + i * 6, 26, 1.8, c2); } v(skin, 5.6, 4); ln([[0, -18], [0, 3]], d, .9); for (let i = 0; i < 3; i++) ell(1.4, -14 + i * 5, .6, .6, d); if (top === 6) S([[-1.6, -20], [1.6, -20], [2.6, -5], [0, -2], [-2.6, -5]], c2, .8); if (top === 11) { for (const s of [-1, 1]) S([[0, -18], [s * 6, -21], [s * 6, -14]], c2, .8); ln([[0, -18], [-1, -11]], c2, 1.2); ln([[0, -18], [2, -10]], c2, 1.2); } }
      if (top === 3) { open(3.4, look.topC); v(skin, 4, 3.4); ell(7, -9, 1.6, 1.2, '#4b6fd1'); box(4, -4, 5.6, 3, '#dfe3ec'); }
      if (top === 4 || top === 14) { path([[-6, -26], [6, -26], [3.6, -17], [0, -15.6], [-3.6, -17]]); fill(skin); if (top === 14) { box(-13, -10, 26, 2.6, c2); ln([[-6, 3], [-8, -8, -6, -16]], c2, 1); } }
      if (top === 7) { open(3.2, W); v(skin, 3.4, 3); path([[-1.3, -21], [1.3, -21], [1.9, -9], [0, -6.6], [-1.9, -9]]); fill(c2 === '#f4f6fb' ? '#8c2f45' : c2); ell(0, -2.6, .8, .8, d); box(5, -15, 3, 1.4, W); }
      if (top === 8) { box(-13, -26, 6, 30, W); box(7, -26, 6, 30, W); v(W, 11, 5); v(skin, 4, 3); path([[-3.4, -20.6], [3.4, -17.6], [3.4, -20.6], [-3.4, -17.6]]); fill('#8c2f45'); for (let i = 0; i < 3; i++) ell(0, -10 + i * 4, .8, .8, '#f4c95d'); }
      if (top === 9) { path([[-5, -26], [5, -26], [4, -18], [-4, -18]]); fill(skin); for (const [x, y] of [[-5, -12], [3, -14], [6, -8], [-1, -8], [-6, -4]]) { ell(x, y, 1.2, 1.2, c2); } box(-13, -8, 26, 2, c2); }
      if (top === 10) { box(-13, -26, 26, 7.5, skin); path([[-9.6, -22], [-4, -21, 0, -16], [4, -21, 9.6, -22], [10, -12], [-10, -12]]); fill(col); box(-13, -8, 26, 2, c2); }
      if (top === 12) { box(-.8, -26, 1.6, 30, c2); box(-13, -26, 26, 4, d); v(skin, 3, 2.4); }
      if (top === 13) { v(skin, 5, 4); ln([[-5, -24], [0, -18], [5, -24]], c2, 1.4); c.fillStyle = c2; c.font = '800 10px system-ui'; c.textAlign = 'center'; c.fillText('10', 0, -5); }
      if (top === 17) { box(-13, -26, 26, 3.6, c2); box(-13, -1, 26, 4, c2); ln([[0, -24], [0, 3]], c2, 1.2); for (let i = 0; i < 3; i++) ell(1.8, -17 + i * 5, .8, .8, W); c.fillStyle = c2; c.font = '800 7.5px system-ui'; c.textAlign = 'center'; c.fillText('Q', 5.6, -11); }
      if (top === 18 || top === 20) { open(3.2, top === 20 ? '#e8e9ef' : c2); v(skin, 4, 3); ln([[-3.4, -22], [-3.8, 3]], top === 20 ? '#cfd3dc' : shade(col, 1.4), 1.1); ln([[3.4, -22], [3.8, 3]], top === 20 ? '#cfd3dc' : shade(col, 1.4), 1.1); for (const s of [-1, 1]) { box(s * 7 - 2, -13, 4, 3.4, d); if (top === 20) { path([[s * 3.4, -23], [s * 9, -21], [s * 5, -14]]); fill(shade(col, 1.6)); } } }
      if (top === 19) { for (let i = 0; i < 4; i++) ln([[-13, -17 + i * 5.4], [0, -15 + i * 5.4, 13, -17 + i * 5.4]], d, 1.2); ln([[0, -24], [0, 3]], c2, 1.2); }
      if (top === 22) { v(W, 9, 5); v(skin, 6, 3.6); ln([[-6, -24], [4, -9]], d, 1.2); for (const [x, y] of [[-6, -13], [7, -16], [6, -11]]) ell(x, y, 1.6, 1.6, c2); }
      if (top === 23) { path([[-13, -26], [2, -26], [6, 4], [-13, 4]]); fill(shade(col, 1.35)); ln([[2, -24], [6, 3]], c2, 1.4); box(-9, -13, 5, 5, shade(col, .8)); ln([[-9, -10.6], [-4, -10.6]], c2, .8); ln([[-10, -21], [9, -5]], '#444b63', 2); }
      if (top === 24) { v(skin, 13, 6); ln([[-6, -24], [2, -8]], d, 2.6); ln([[6, -24], [-1, -11]], d, 2.6); ell(6.6, -13, 2.4, 2.4, W); ln([[5.4, -13], [7.8, -13]], d, .9); ln([[6.6, -14.4], [6.6, -11.6]], d, .9); }
      if (top === 25) { for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ln([[cos(a) * 4, -12 + sin(a) * 4], [cos(a) * 7, -12 + sin(a) * 7]], c2, 1.6); } ell(0, -12, 3.4, 3.4, c2); }
      if (top === 26) { path([[-13, -20], [0, -10], [13, -20], [13, -15.6], [0, -5], [-13, -15.6]]); fill(c2); ell(0, -14, 3, 3, c2); ell(0, -14, 1.7, 1.7, col); }
      if (top === 27) { path([[-10, -26], [10, -26], [6, -8], [0, -5], [-6, -8]]); fill(shade(col, 1.25)); ln([[0, -24], [0, -6]], d, 1); path([[-4, -10], [4, -10], [5, 4], [-5, 4]]); fill(c2); path([[0, -5.6], [2, -2], [0, 1.6], [-2, -2]]); fill('#f4d98a'); }
      if (top === 28) { path([[-3, -26], [3, -26], [4, 4], [-4, 4]]); fill(shade(col, 1.3)); ln([[-3, -24], [-4, 3]], c2, 1); ln([[3, -24], [4, 3]], c2, 1); ell(7, -14, 1.2, 1.2, c2); ell(-7, -10, 1, 1, c2); }
      if (top === 29) { ln([[-6, -24], [3, -7]], d, 2.4); ln([[6, -24], [-3, -7]], d, 2.4); ln([[-10, -20], [8, -4]], '#8a93ad', 1.2); }
      if (top === 30) { for (let i = 0; i < 4; i++) { box(-13, -20 + i * 5, 26, 1.7, c2); for (let k = -3; k <= 3; k++) ln([[k * 3.4, -18 + i * 5], [k * 3.4, -15.4 + i * 5]], shade(col, 1.4), .7); } }
      if (top === 31) { v(c2, 6, 6); ln([[0, -20], [0, 3]], d, 1.1); box(3, -14, 6, 4.6, '#2b3148'); box(4, -13, 1.6, 1.4, '#ff8a5a'); box(6.4, -13, 1.6, 1.4, '#5ad8e8'); box(-9, -13, 4.6, 1.6, c2); ln([[-9, -24], [-6, 3]], c2, 1.2); ln([[9, -24], [6, 3]], c2, 1.2); }
      if (top === 32) { v(c2, 8, 5); for (let i = 0; i < 3; i++) ln([[-2.4, -20 + i * 3], [2.4, -18.6 + i * 3]], '#3a2618', .8); ln([[-9, -22], [8, 1]], '#3a2618', 2.4); }
      if (top === 33) { open(4, c2); v(skin, 9, 3.4); for (const s of [-1, 1]) { ln([[s * 4.2, -23], [s * 4.8, 3]], '#f4c95d', 1.2); for (let i = 0; i < 3; i++) ell(s * 6.6, -15 + i * 5, .8, .8, '#f4c95d'); } }
      if (top === 34) { box(-13, -26, 5.6, 30, c2); box(7.4, -26, 5.6, 30, c2); path([[-5, -26], [5, -26], [3, -14], [-3, -14]]); fill('#2b2f3d'); ell(0, -12, 2.6, 2.6, '#5ad8e8'); ell(-.7, -12.8, .9, .9, '#fff'); ln([[-6, -4], [6, -4]], '#2b2f3d', 1.4); }
      if (top === 35) { path([[-13, -26], [13, -26], [8, -14], [0, -10.6], [-8, -14]]); fill(c2); v(skin, 5, 3.6); path([[0, -15], [1.6, -11.6], [5, -11], [2.4, -8.6], [3, -5], [0, -6.8], [-3, -5], [-2.4, -8.6], [-5, -11], [-1.6, -11.6]]); fill('#ffd76a'); }
      c.globalAlpha = .3; c.fillStyle = shade(col, .5); path([[hw - 3, 4], [ww - 2.6, -10], [sw - 2.4, -26], [20, -26], [20, 4]]); c.fill(); c.fillRect(-14, -26, 28, 4); c.globalAlpha = 1;
    });
    path(T); ink(1.3);
    const belt = (cl, bk) => { S([[-hw - .4, -3], [0, -1.6, hw + .4, -3], [hw + .4, 1], [0, 2.4, -hw - .4, 1]], cl, 1); if (bk) S([[-2, -2.6], [2, -2.6], [2, 2.6], [-2, 2.6]], bk, .9); };
    if (top === 24 || top === 22) { belt(c2); if (top === 24) { S([[0, 0], [-6, 11], [-2.6, 12]], c2, 1); S([[1, 0], [4, 12], [7, 10]], c2, 1); } else S([[-10, -6], [-14, -11], [-14, 2], [-10, 0]], c2, 1); }
    if (top === 25 || top === 28 || top === 30) belt(top === 30 ? '#2a1c15' : c2, top === 25 ? col : null); if (top === 27 || top === 32 || top === 33) belt('#4a3020', '#f4c95d'); if (top === 29) belt(c2); if (top === 23) belt('#2b3044', c2);
    if (top === 1 || top === 16) S([[-8.6, -21], [-9, -26, 0, -25.4], [9, -26, 8.6, -21], [5, -18.6, 0, -19.4], [-5, -18.6, -8.6, -21]], shade(col, .86)); if (top === 19) S([[-7.6, -20.6], [-8, -27, 0, -27], [8, -27, 7.6, -20.6], [0, -17.6, -7.6, -20.6]], shade(col, 1.12)); if (top === 23) S([[-8, -20], [-9, -28, -3, -27], [0, -23], [3, -27], [9, -28, 8, -20], [0, -17, -8, -20]], shade(col, 1.2));
    if (top === 32) S([[-8.6, -20.6], [-9, -26, 0, -25.4], [9, -26, 8.6, -20.6], [0, -16.6, -8.6, -20.6]], c2);
    if (top === 27 || top === 30 || top === 34) for (const s of [-1, 1]) { const p = [[6, -23], [13, -26, 16.4, -18], [15, -13.6, 9, -15.6]]; S(s < 0 ? flip(p) : p, top === 27 ? shade(col, 1.2) : c2); }
  };
  const sleeve = (look, p, bare) => {
    const top = look.top || 0, skin = P.SKIN[look.skin] || P.SKIN[1], b = look.build === 1 ? .8 : 0, c2 = look.topC2 || '#f2f2f2';
    const none = NONE.includes(top) || (top === 9), sh = SHORT.includes(top);
    const col = top === 3 ? '#f2f4fa' : top === 8 ? '#f7f8fc' : top === 17 || top === 32 ? c2 : look.topC, w = [1, 16, 19, 5, 17, 20, 33].includes(top) ? 7.4 : [22, 28, 23].includes(top) ? 8.6 : 6.4;
    if (none || sh) { limb(p, 5.2 + b, skin); if (sh) { const m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2], e = [p[1][0] * .7 + p[0][0] * .3, p[1][1] * .7 + p[0][1] * .3]; limb([p[0], m, e], 7 + b, col); } }
    else { limb(p, w + b, col); if ([12, 14, 26].includes(top)) { c.globalAlpha = .9; ln([[p[0][0], p[0][1]], [p[1][0], p[1][1], p[2][0], p[2][1]]], c2, 1.3); c.globalAlpha = 1; } if (top === 23) ln([[p[1][0] - 3, p[1][1]], [p[1][0] + 3, p[1][1] + 1]], c2, 1.2); }
    const gl = { 25: c2, 26: c2, 27: '#7d88a0', 29: '#23283d', 31: c2, 34: c2, 23: '#30354a', 35: '#ffffff' }[top], hx = p[2][0], hy = p[2][1] + 1.6;
    if (bare !== 'none') ell(hx, hy, 3.3, 3.3, bare || gl || skin, 1.2); if (top === 24) { ln([[hx - 3.4, hy - 3.6], [hx + 3.4, hy - 3.6]], c2, 3); }
  };
  const lower = (look, J, B, t) => {
    const top = look.top || 0, own = P.OWN_BOTTOM.includes(top), bot = own || top === 35 ? -1 : top === 13 ? 2 : look.bot || 0, skin = P.SKIN[look.skin] || P.SKIN[1], L = look.legsC || '#2b3148', shoe = look.shoesC || '#1d1d24';
    const bare = bot === 2 || bot === 4 || bot === 5 || own || top === 35, wide = bot === 3 || bot === 7 || top === 24 || top === 30 ? 9.4 : bot === 6 || top === 25 || top === 26 || top === 34 ? 6.6 : 8;
    const leg = (p, s) => {
      limb(p, bare ? 6.2 : wide, bare ? (top === 28 || top === 22 ? shade(look.topC, .7) : skin) : L);
      if (bot === 2 || (top === 13)) { const m = [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]; limb([p[0], m, [p[1][0], p[1][1] - 2]], 9.4, L); }
      if (bot === 1) ln([[p[2][0] - 3.6, p[2][1] - 4], [p[2][0] + 3.6, p[2][1] - 4]], shade(L, 1.45), 1.6); if (bot === 7) S([[p[1][0] + s * 4, p[1][1] - 6], [p[1][0] + s * 7, p[1][1] - 6], [p[1][0] + s * 7, p[1][1]], [p[1][0] + s * 4, p[1][1]]], shade(L, .82), .9); if (top === 12 || (bot === 3 && look.topC2)) ln([[p[0][0] + s * 3.4, p[0][1]], [p[1][0] + s * 3.8, p[1][1]], [p[2][0] + s * 3.4, p[2][1] - 3]], look.topC2 || '#fff', 1.1);
      const boots = [23, 24, 25, 26, 27, 29, 30, 31, 32, 33, 34, 35].includes(top); if (boots) { const m = [p[2][0], p[2][1] - 9]; limb([m, [p[2][0], p[2][1] - 5], [p[2][0], p[2][1] - 1]], 8, shoe); }
      const [fx, fy] = p[2]; S([[fx - 4.4, fy + 1.4], [fx - 4.8, fy - 4, fx, fy - 4], [fx + 4.8, fy - 4, fx + 4.4, fy + 1.4], [fx + s * 1.4 + 4.4, fy + 3.4, fx + s * 1.6, fy + 3.4], [fx + s * 1.4 - 4.8, fy + 3.4, fx - 4.4, fy + 1.4]], shoe, 1.2); ln([[fx - 4, fy + 2.4], [fx + 4, fy + 2.4]], shade(shoe, 1.5), 1);
    };
    if (J.cross) {
      const y = 1, col = bare ? (own ? (top === 22 || top === 28 ? look.topC : skin) : skin) : L;
      for (const s of [1, -1]) limb([[s * 5, y - 1], [s * 27, y + 1], [-s * 5, y + 7]], 8.6, col);
      for (const s of [-1, 1]) S([[s * 8 - 4, y + 9], [s * 8 - 4, y + 4, s * 8, y + 4], [s * 8 + 5, y + 4, s * 8 + 4, y + 9]], shoe, 1.1);
    } else if (J.legL && !J.noLegs) { leg(J.legR, 1); leg(J.legL, -1); }
    const sit = J.sit, skirt = (y, w, cl, trim) => { const k = J.cross ? 0 : sin(t * 1.6) * .8, h = J.cross ? 6 : sit ? Math.min(y, 13) : y, ww = J.cross ? 17 : sit ? w * .92 : w; const p = [[-B.hw + .4, -4], [-ww + k, h], [-ww * .5, h + 3, k, h + 1], [ww * .5, h + 3, ww + k, h], [B.hw - .4, -4]]; S(p, cl); clip(p, () => { c.globalAlpha = .3; for (const x of [-.5, 0, .5]) ln([[x * B.hw, -3], [x * ww + k, h + 4]], shade(cl, .4), 1.6); c.globalAlpha = 1; if (trim) ln([[-ww - 2, h - 2], [0, h + 1.4, ww + 2, h - 2]], trim, 2); }); };
    const c2 = look.topC2 || '#f2f2f2';
    if (!J.noLegs || J.cross) {
      if (top === 9) skirt(18, 15, look.topC, c2); if (top === 10) skirt(33, 14, look.topC, c2); if (top === 22) skirt(31, 9.6, look.topC); if (top === 28) skirt(32, 14, look.topC, c2); if (top === 35) skirt(12, 14, c2, '#fff');
      if (top === 24 || top === 30 || top === 32) skirt(8, 11.4, top === 32 ? look.topC : top === 30 ? look.topC : look.topC); if (top === 3) { S([[-B.hw, -4], [-13, 20], [-3.4, 21], [-3, -4]], '#f2f4fa'); S([[B.hw, -4], [13, 20], [3.4, 21], [3, -4]], '#e4e8f2'); }
      if (top === 23 || top === 33) { S([[-B.hw, -4], [-14, sit ? 10 : 23], [-6, sit ? 11 : 24], [-3, -4]], look.topC); S([[B.hw, -4], [14, sit ? 10 : 23], [6, sit ? 11 : 24], [3, -4]], shade(look.topC, .85)); if (top === 23) ln([[-13.4, sit ? 8 : 21], [-6.4, sit ? 9 : 22]], c2, 1.3); }
      if (bot === 4) skirt(15, 14, L, shade(L, 1.3)); if (bot === 5) skirt(30, 13, L);
    }
  };
  const cape = (look, t, long) => { const top = look.top; if (top !== 25 && top !== 27 && top !== 28) return; const cl = top === 25 ? look.topC2 || '#ffb938' : top === 27 ? look.topC2 || '#5a63c9' : shade(look.topC, .7), k = sin(t * 1.9) * 3, y = long ? 28 : 8; S([[-8, -23], [-18, 0, -19 + k, y], [-10 + k, y + 4, -4 + k, y], [4 + k, y + 5, 11 + k, y + 1], [17 + k, y + 3, 19 + k, y - 1], [17, 0, 8, -23]], shade(cl, .88), 1.4); ln([[-10, -8], [-10 + k, y - 2]], shade(cl, .62), 1.2); ln([[9, -8], [9 + k, y - 2]], shade(cl, .62), 1.2); };

  /* ---------- poses. Points are relative to the hip ---------- */
  const st = (x = 0) => ({ legL: [[-4.6, 0], [-5.4, 17], [-5.6, 33]], legR: [[4.6, 0], [5.4, 17], [5.6, 33]] });
  const seat = () => ({ sit: 1, legL: [[-4.6, 1], [-7, 8], [-6.6, 23]], legR: [[4.6, 1], [7, 8], [6.6, 23]] });
  const arms = (l, r) => ({ aL: [[-9.4, -18.6], ...l], aR: [[9.4, -18.6], ...r] });
  const hang = (dy = 0, dx = 0) => arms([[-13.4 - dx, -8], [-12.8 - dx, 2 + dy]], [[13.4 + dx, -8], [12.8 + dx, 2 - dy]]);
  const talk = (t, ph) => sin(t * .9 + ph) > 0 && sin(t * 9 + ph) > .1;
  const STAND = -36;
  A.POSES = {
    stand: t => ({ y: STAND, ...st(), ...hang(sin(t * 1.4) * .5), f: { smile: 1 }, br: 1 }),
    walk: (t, e) => { const k = sin(t * 6 + (e.ph || 0)), l = Math.max(0, k), r = Math.max(0, -k); return { y: STAND - abs(k) * 1.4, legL: [[-4.6, 0], [-6 - l, 17 - l * 5], [-5.4, 33 - l * 7]], legR: [[4.6, 0], [6 + r, 17 - r * 5], [5.4, 33 - r * 7]], ...arms([[-13.6, -8 + k * 2], [-12 + k * 3, 1 - r * 4]], [[13.6, -8 - k * 2], [12 + k * 3, 1 - l * 4]]), f: { smile: 1 }, bags: e.bags }; },
    jog: t => { const k = sin(t * 11), l = Math.max(0, k), r = Math.max(0, -k); return { y: STAND - abs(k) * 3, legL: [[-4.6, 0], [-7 - l * 2, 15 - l * 7], [-5, 33 - l * 15]], legR: [[4.6, 0], [7 + r * 2, 15 - r * 7], [5, 33 - r * 15]], ...arms([[-15, -9 + k * 3], [-6 - r * 4, -13 - r * 4]], [[15, -9 - k * 3], [6 + l * 4, -13 - l * 4]]), f: { open: k > .6, smile: 1 }, tilt: k * .03 }; },
    sit: t => ({ y: 0, ...seat(), ...arms([[-13.6, -8], [-7.4, 3]], [[13.6, -8], [7.4, 3]]), f: { smile: 1 }, br: 1 }),
    read: t => ({ y: 0, ...seat(), ...arms([[-14, -8], [-7, -9]], [[14, -8], [7, -9]]), f: { down: 1 }, tilt: sin(t * .7) * .03, prop: 'book' }),
    type: t => { const k = sin(t * 13); return { y: 0, ...seat(), ...arms([[-14, -8], [-5, -3 + k]], [[14, -8], [5, -3 - k]]), f: { down: 1, smile: 1 } }; },
    draw: t => { const x = 5 + sin(t * 3.1) * 4, y = -3 + cos(t * 4.7) * 1.4; return { y: 0, ...seat(), ...arms([[-14, -8], [-7, -1]], [[14, -9], [x, y]]), f: { down: 1 }, tilt: .05, prop: 'pen', at: [x, y] }; },
    eat: (t, e) => { const p = Math.max(0, sin(t * 1.5 + (e.ph || 0))) ** 2; return { y: 0, ...seat(), ...arms([[-14, -8], [-7, -1]], [[15 - p * 2, -10 - p * 4], [7 - p * 4, -2 - p * 26]]), f: { open: p > .75, smile: 1 }, prop: 'fork', at: [7 - p * 4, -2 - p * 26] }; },
    chat: (t, e) => { const ph = e.ph || 0, on = sin(t * .9 + ph) > 0, g = on ? Math.max(0, sin(t * 2.3 + ph)) : 0; return { y: 0, ...seat(), ...arms([[-14, -8], [-6, 0]], [[14 + g * 2, -9 - g * 2], [7 + g * 8, -1 - g * 15]]), f: { open: talk(t, ph), smile: 1, closed: sin(t * .4 + ph) > .9 }, tilt: sin(t * 1.1 + ph) * .06 }; },
    cook: (t, e) => { const x = 9 + cos(t * 4) * 4, y = -4 + sin(t * 4) * 2; return { y: 0, ...seat(), ...arms([[-14, -8], [-8, 0]], [[15, -10], [x, y]]), f: { down: 1, smile: 1 }, prop: 'spoon', at: [x, y] }; },
    clean: (t, e) => { const x = 3 + sin(t * 5 + (e.ph || 0)) * 12; return { y: abs(sin(t * 5)), ...seat(), ...arms([[-14, -8], [-8, 0]], [[14, -9], [x, -1]]), f: { smile: 1, closed: sin(t) > .4 }, prop: 'cloth', at: [x, -1] }; },
    brush: (t, e) => { const w = (t + (e.ph || 0)) % 8 > 6, x = 4 + sin(t * 14) * 1.4; return w ? { y: 0, ...seat(), ...arms([[-13, -16], [-7, -36]], [[13, -16], [7, -36]]), f: { closed: 1, smile: 1 } } : { y: 0, ...seat(), ...arms([[-14, -8], [-10, 1]], [[17, -16], [x + 5, -29]]), f: { smile: 1 }, prop: 'tooth', at: [x + 5, -29] }; },
    lift: t => { const p = (1 - cos(t * 2.2)) / 2, y = -20 - p * 32; return { y: STAND + (1 - p) * 1.5, legL: [[-4.6, 0], [-8.4, 17], [-9, 33]], legR: [[4.6, 0], [8.4, 17], [9, 33]], ...arms([[-18, -17 - p * 14], [-14, y]], [[18, -17 - p * 14], [14, y]]), f: { fierce: 1, closed: p > .9, open: p > .8 }, prop: 'bar', at: [0, y] }; },
    box: (t, e) => { const ph = (t * 1.6 + (e.ph || 0)) % 2, j = ph > 1.5 && ph < 1.8 ? 1 : 0, k = sin(t * 8) * .8; return { y: STAND + k, legL: [[-4.6, 0], [-9, 16], [-8, 33]], legR: [[4.6, 0], [8, 17], [10, 33]], ...arms([[-15, -10], [-7, -27]], j ? [[20, -20], [30, -23]] : [[15, -10], [7, -26]]), f: { fierce: 1, open: j }, glove: '#e0473c' }; },
    dance: (t, e) => { const ph = e.ph || 0, k = sin(t * 7 + ph), a = sin(t * 3.5 + ph) > 0; const up = [[-17, -26], [-15 + k * 2, -45]], dn = [[15, -9], [11 + k * 3, -3]]; return { y: STAND - abs(k) * 3, x: k * 2.4, legL: [[-4.6, 0], [-8 + k * 2, 16], [-7, 33 - Math.max(0, k) * 5]], legR: [[4.6, 0], [8 + k * 2, 16], [7, 33 - Math.max(0, -k) * 5]], ...(a ? arms(up, dn) : arms(dn.map(p => [-p[0], p[1]]), up.map(p => [-p[0], p[1]]))), f: { closed: k > .3, smile: 1, open: k < -.8 }, tilt: k * .09 }; },
    mop: (t, e) => { const k = sin(t * 3 + (e.ph || 0)); return { y: STAND, ...st(), ...arms([[-12, -10], [3, -17]], [[15, -10], [9 + k * 2, -5]]), f: { smile: 1, closed: sin(t * 1.3 + (e.ph || 0)) > .5 }, tilt: k * .05, prop: e.broom ? 'broom' : 'mop', at: [k, 0] }; },
    guitar: (t, e) => { const k = sin(t * 12 + (e.ph || 0)); return { y: STAND, ...st(), ...arms([[-17, -14], [-19, -19]], [[15, -10], [5, -6 + k * 1.8]]), f: { smile: 1, closed: sin(t * .8 + (e.ph || 0)) > .2 }, tilt: sin(t * 3) * .05, prop: 'guitar' }; },
    water: t => ({ y: STAND, ...st(), ...arms([[-13.4, -8], [-12.8, 2]], [[17, -11], [20, -9]]), f: { smile: 1, down: 1 }, prop: 'can', at: [20, -9] }),
    hold: (t, e) => ({ y: STAND, ...st(), ...arms([[-14, -9], [-7, -9]], [[14, -9], [7, -9]]), f: { smile: 1, down: 1 }, prop: 'box', col: e.item }),
    binoc: () => ({ y: STAND, ...st(), ...arms([[-17, -24], [-8, -37]], [[17, -24], [8, -37]]), f: { smile: 1 }, prop: 'binoc' }),
    push: () => ({ y: STAND, ...st(), ...arms([[-14, -9], [-8, -8]], [[14, -9], [8, -8]]), f: { smile: 1 } }),
    back: t => ({ y: STAND, back: 1, ...st(), ...hang(sin(t) * .5), f: {}, br: 1 }),
    arcade: (t, e) => { const k = sin(t * 9 + (e.ph || 0)); return { y: STAND, back: 1, ...st(), ...arms([[-15, -10], [-9, -10 + k]], [[15, -10], [9, -10 - k]]), f: {}, x: k * .5 }; },
    bowl: (t, e) => { const ph = (t + (e.ph || 0)) % 4, held = ph < 1.6, a = held ? sin(ph / 1.6 * Math.PI * 1.5) : 0; return { y: STAND, ...st(), ...arms([[-14, -8], [-13, 2]], [[14 + a * 4, -8], [13 + a * 8, 2 - abs(a) * 7]]), f: { smile: 1, open: !held && ph < 2.2 }, prop: held ? 'ball' : '', at: [13 + a * 8, 2 - abs(a) * 7] }; },
    game: (t, e) => { const hy = sin(t * .8 + (e.ph || 0)) > .85; return { y: 0, ...seat(), ...arms([[-14, -9], [-5, -7 - (hy ? 5 : 0)]], [[14, -9], [5, -7 - (hy ? 5 : 0)]]), f: { open: hy, wide: 1, smile: 1 }, prop: 'pad', at: [0, -7 - (hy ? 5 : 0)], tilt: sin(t * 2) * .04 }; },
    drive: (t, e) => ({ y: 0, noLegs: 1, ...arms([[-14, -9], [-8, -7]], [[14, -9], [8, -7]]), f: { open: e.sing ? sin(t * 6 + (e.ph || 0)) > 0 : talk(t, e.ph || 0), smile: 1, closed: e.sing && sin(t * 1.4) > .5 }, tilt: e.sing ? sin(t * 4) * .08 : 0 }),
    ride: (t, e) => ({ y: 0, noLegs: 1, ...hang(0), f: { open: e.sing ? sin(t * 6 + (e.ph || 0)) > 0 : talk(t, e.ph || 0), smile: 1 }, tilt: e.sing ? sin(t * 4 + (e.ph || 0)) * .08 : 0 }),
    watch: () => ({ y: 0, back: 1, noLegs: 1, ...hang(0), f: {} }),
    meditate: (t, e) => ({ y: -10 + sin(t * 1.2) * 1.2 - (e.lift || 0), cross: 1, ...arms([[-15, -7], [-17.4, 0]], [[15, -7], [17.4, 0]]), f: { closed: 1, smile: 0 } })
  };

  /* ---------- things in hands ---------- */
  const PROP = {
    book: (J, e, t) => { const b = e.bookC || '#8c3b3b'; S([[-13, -17], [0, -14, 13, -17], [13, -4], [0, -1, -13, -4]], b); S([[-11.6, -16.6], [-5, -17.4, 0, -14], [0, -2.6], [-5, -5.6, -11.6, -4.8]], '#fffaf0', .9); S([[11.6, -16.6], [5, -17.4, 0, -14], [0, -2.6], [5, -5.6, 11.6, -4.8]], '#f3ecdc', .9); for (let i = 0; i < 3; i++) { ln([[-9.6, -13.4 + i * 2.6], [-2.4, -12.2 + i * 2.6]], '#b9a98c', .7); ln([[9.6, -13.4 + i * 2.6], [2.4, -12.2 + i * 2.6]], '#b9a98c', .7); } },
    pen: J => { const [x, y] = J.at; ln([[x - 1, y + 3], [x + 4, y - 8]], INK, 2.6); ln([[x - 1, y + 3], [x + 4, y - 8]], '#f4c95d', 1.4); },
    fork: J => { const [x, y] = J.at; ln([[x, y], [x - 2, y - 8]], INK, 2.2); ln([[x, y], [x - 2, y - 8]], '#e4e8f0', 1.1); },
    spoon: J => { const [x, y] = J.at; ln([[x, y - 6], [x + 1, y + 7]], INK, 3); ln([[x, y - 6], [x + 1, y + 7]], '#c98a4e', 1.7); },
    cloth: J => { const [x, y] = J.at; S([[x - 7, y + 3], [x - 6, y - 1, x, y - 1], [x + 6, y - 1, x + 7, y + 3], [x, y + 5, x - 7, y + 3]], '#5ac8e0', 1.1); },
    tooth: J => { const [x, y] = J.at; ln([[x, y], [x - 9, y - 1]], INK, 2.6); ln([[x, y], [x - 9, y - 1]], '#5aa7e8', 1.4); ell(x - 9, y + 1, 2, 1.6, '#fff'); ell(x - 6, y + 2.4, 1.4, 1.2, '#fff'); },
    bar: J => { const y = J.at[1] + 1.6; ln([[-36, y], [36, y]], INK, 3.4); ln([[-36, y], [36, y]], '#cfd5e2', 1.8); for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * 31 - 2.6, y - 13, 5.2, 26, 2); fill('#3b4157'); ink(1.3); c.beginPath(); c.roundRect(s * 26 - 2, y - 10, 4, 20, 1.6); fill('#d4574a'); ink(1.2); ell(s * 14, y, 3.4, 3.4, '#0000', 0); } },
    mop: (J, e) => { const k = J.at[0] * 8; ln([[2, -24], [14 + k, 32]], INK, 3); ln([[2, -24], [14 + k, 32]], '#dfe4ee', 1.6); S([[6 + k, 36], [9 + k, 29], [20 + k, 29], [25 + k, 36]], '#7fc4e6', 1.2); for (let i = 0; i < 4; i++) ln([[11 + k + i * 3, 30], [9 + k + i * 4, 36]], '#4f94b8', .9); },
    broom: J => { const k = J.at[0] * 8; ln([[2, -24], [14 + k, 28]], INK, 3); ln([[2, -24], [14 + k, 28]], '#a8703f', 1.7); S([[8 + k, 36], [11 + k, 27], [18 + k, 27], [24 + k, 36]], '#e2b04a', 1.2); },
    guitar: (J, e) => { c.save(); c.rotate(.42); S([[-34, -2.4], [-6, -2.6], [-6, 2.6], [-34, 1.8]], '#5a3a24', 1.2); S([[-40, -4], [-33, -3.6], [-33, 3], [-40, 3.6]], '#3a2618', 1.2); path([[-6, -7], [-1, -9, 3, -6.6], [8, -11, 15, -8], [21, 0, 15, 9], [8, 12, 3, 7], [-1, 10, -6, 7.4], [-10, 0, -6, -7]]); fill('#e08a3e'); ink(1.4); ell(2, 0, 3.4, 3.4, '#4a2a18', 1); ln([[-34, -.6], [10, -.6]], '#fff3d6', .6); ln([[-34, .8], [10, .8]], '#fff3d6', .6); c.restore(); },
    can: (J, e, t) => { const [x, y] = J.at; S([[x - 3, y - 2], [x + 12, y - 2], [x + 10, y + 11], [x - 2, y + 11]], '#4fb08a'); ln([[x + 11, y + 4], [x + 22, y - 5]], INK, 4); ln([[x + 11, y + 4], [x + 22, y - 5]], '#4fb08a', 2.4); for (let i = 0; i < 4; i++) { const k = (t * 1.5 + i / 4) % 1; c.globalAlpha = 1 - k; ell(x + 24 + k * 5, y - 4 + k * k * 46, 1, 1.8, '#a8e0ff'); c.globalAlpha = 1; } },
    box: (J, e) => { const b = e.item || '#e8776a'; c.beginPath(); c.roundRect(-11, -24, 22, 18, 2.4); fill(b); ink(1.3); c.fillStyle = shade(b, 1.35); c.fillRect(-9.6, -22.4, 19.2, 4.6); ell(0, -11.6, 4, 3.4, '#fff'); path([[0, -14], [1, -12.2], [3, -12], [1.6, -10.6], [2, -8.6], [0, -9.6], [-2, -8.6], [-1.6, -10.6], [-3, -12], [-1, -12.2]]); fill('#f4c95d'); },
    ball: J => { const [x, y] = J.at; ell(x, y + 7, 7, 7, '#4f6fd8', 1.3); ell(x - 2.4, y + 4.4, 2, 1.6, '#a8bcff'); for (const [a, b] of [[1.6, 4], [3.6, 5], [2, 6.6]]) ell(x + a, y + b, .8, .8, '#1d2a5a'); },
    pad: J => { const y = J.at[1]; S([[-9, y - 1], [-8, y - 5, 0, y - 4], [8, y - 5, 9, y - 1], [10, y + 5, 6, y + 4], [3, y + 1, 0, y + 1], [-3, y + 1, -6, y + 4], [-10, y + 5, -9, y - 1]], '#eef1f8', 1.2); ell(5, y - 1.4, 1, 1, '#e0574a'); ell(-5, y - 1.4, 1.2, 1.2, '#4f6fd8'); },
    binoc: () => { for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * 6.4 - 4.6, -43.4, 9.2, 9.6, 2.4); fill('#2b2f3e'); ink(1.2); ell(s * 6.4, -38.4, 3, 3, '#7fc4e6', .8); ell(s * 6.4 - 1, -39.4, .9, .9, '#fff'); } }
  };

  /* ---------- one character ---------- */
  A.figure = (ctx, x, y, k, look, pose, t, e = {}) => {
    c = ctx; look = P.withFx(look);
    const J = (A.POSES[pose] || A.POSES.stand)(t, e), f = look.fx || {}, B = body(look), skin = P.SKIN[look.skin] || P.SKIN[1];
    const ph = e.ph || 0, blink = (t + ph) % 4.3 < .13, F2 = { ...J.f, back: J.back }; if (blink) F2.closed = 1; if (blink) F2.smile = 0;
    c.save(); c.translate(x, y); c.scale(k, k); c.translate(J.x || 0, J.y + (J.br ? sin(t * 1.4 + ph) * .3 : 0));
    aura(f, t, -20); if (abs(f.wing || 0) >= 2) wings(f, t, -17);
    if (!J.back) cape(look, t, !J.sit && !J.cross && !J.noLegs);
    const HX = 0, HY = -39.5 + sin(t * 1.4 + ph) * .3;
    const hb = !J.back && HB[look.hair] && ![4, 13].includes(look.hair);
    if (hb) { c.save(); c.translate(HX, HY); c.rotate((J.tilt || 0) * .6); const hc = look.hairC || '#3a2618'; HB[look.hair](hc, shade(hc, .74), t); c.restore(); }
    lower(look, J, B, t);
    if (J.back) { sleeve(look, J.aL, pose === 'arcade' ? 'none' : 0); sleeve(look, J.aR, pose === 'arcade' ? 'none' : 0); }
    // neck and body
    S([[-3.4, -27], [3.4, -27], [3.8, -21], [-3.8, -21]], mix(skin, '#8a3f5e', .2), 1);
    if (J.back) { const col = look.top === 3 ? '#f2f4fa' : look.topC; S(B.T, col); ln([[0, -20], [0, 0]], shade(col, .82), 1); if (look.top === 1 || look.top === 16) S([[-7, -22], [0, -8, 7, -22]], shade(col, .85)); cape(look, t, !J.noLegs); }
    else torso(look, B, t);
    c.save(); c.translate(HX, HY); c.rotate(J.tilt || 0); const keep = HB[look.hair]; if (hb) HB[look.hair] = null; A.head(look, F2, t); if (hb) HB[look.hair] = keep; c.restore();
    const front = J.prop && J.prop !== 'ball'; if (['bar', 'guitar', 'mop', 'broom'].includes(J.prop)) PROP[J.prop](J, e, t);
    if (!J.back) { sleeve(look, J.aL, J.glove); sleeve(look, J.aR, J.glove); if (J.glove) for (const p of [J.aL[2], J.aR[2]]) { ell(p[0], p[1] + 1, 5.6, 5.2, J.glove, 1.3); ell(p[0] - 1.6, p[1] - 1, 1.6, 1.2, '#ff9a8a'); } }
    if (J.prop && !['bar', 'guitar', 'mop', 'broom'].includes(J.prop)) { PROP[J.prop](J, e, t); if (front && (J.prop === 'book' || J.prop === 'box')) for (const p of [J.aL[2], J.aR[2]]) ell(p[0] * 1.55, p[1] + 1, 2.8, 2.8, skin, 1.1); }
    if (J.bags) for (const [s, p, b] of [[-1, J.aL[2], J.bags[0]], [1, J.aR[2], J.bags[1]]]) { ln([[p[0] - 4, p[1] + 8], [p[0], p[1] - 1, p[0] + 4, p[1] + 8]], shade(b, .6), 1.3); S([[p[0] - 7, p[1] + 7], [p[0] + 7, p[1] + 7], [p[0] + 6, p[1] + 23], [p[0] - 6, p[1] + 23]], b, 1.3); ell(p[0], p[1] + 14, 2.4, 2.4, '#fff'); }
    c.restore();
  };
  // Just a head and shoulders, for swimming and sleeping.
  A.bust = (ctx, x, y, k, look, o, t, rot = 0) => { c = ctx; look = P.withFx(look); c.save(); c.translate(x, y); c.scale(k, k); c.rotate(rot); A.head(look, o, t); c.restore(); };

  /* ---------- pets. y is the floor, facing right. About 46 units tall ---------- */
  A.pet = (ctx, x, y, k, l, pose, t) => {
    c = ctx; const b = P.breed(l), C = l.c, C2 = l.c2, pat = l.pat || b.pat, cat = l.species === 'cat', bun = l.species === 'rabbit', d = shade(C, .74), kk = k * (l.size || 1);
    const base = ['patch', 'spots', 'saddle'].includes(pat) ? C2 : C, bd = shade(base, .8), W = bun ? 15 : b.body === 'long' ? 27 : b.body === 'lean' ? 21 : 20, H = { stocky: 11, std: 9.4, long: 8, lean: 8, fluffy: 11.6, curly: 11.4, cat: 7.8, fluffycat: 10.4, bun: 10 }[b.body];
    const lie = pose === 'lie', sit = pose === 'sit', walk = pose === 'walk', LG = lie ? 1 : b.leg * (sit ? .9 : 1.15), wag = sin(t * (cat || bun ? 1.6 : 11)), br = sin(t * 2) * .4, stp = i => walk ? sin(t * 9 + i * Math.PI) : 0;
    c.save(); c.translate(x, y); c.scale(kk, kk);
    c.globalAlpha = .22; ell(2, 0, W * 1.1, 2.6, '#1a1030'); c.globalAlpha = 1;
    const by = -LG - H * .8 + br, fur = b.body === 'fluffy' || b.body === 'fluffycat', curl = b.body === 'curly';
    c.save(); if (sit) { c.translate(-5, by); c.rotate(-.5); c.translate(5, -by); }
    // tail
    c.save(); c.translate(-W * .82, by - H * .2); c.rotate(wag * (cat ? .16 : .24)); const tl = b.tail;
    if (tl === 'curl') { S([[4, 2], [-10, -2, -7, -12], [0, -17, 4, -10], [0, -11, -1, -7], [2, -5, 6, -3]], base); } else if (tl === 'plume') S([[4, 3], [-14, 2, -19, -10], [-20, -19, -12, -18], [-8, -10, 5, -5]], base); else if (tl === 'cat') { ln([[3, 0], [-12, 0, -10, -13], [-9, -18, -5, -18]], INK, 6); ln([[3, 0], [-12, 0, -10, -13], [-9, -18, -5, -18]], base, 3.8); } else if (tl === 'pom') { ln([[3, 0], [-6, -8]], INK, 4.6); ln([[3, 0], [-6, -8]], base, 2.8); scallop(-8, -12, 5, 8, base); } else if (tl === 'puff') scallop(-1, 2, 4.4, 7, '#fff', 1.1); else if (tl === 'stub') ell(-1, -2, 3.4, 3, base, 1.2); else { ln([[3, 0], [-8, -2, -13, -10]], INK, 5); ln([[3, 0], [-8, -2, -13, -10]], base, 3.2); }
    c.restore();
    const paw = ['chest', 'collie', 'mask2', 'patch', 'spots'].includes(pat) ? C2 : base, leg = (lx, i, far) => { const s = stp(i), w = b.body === 'stocky' ? 6.4 : b.body === 'lean' || cat ? 4.2 : 5.4, cl = far ? bd : base; limb([[lx, by + H * .3], [lx + s * 2, -LG * .5], [lx + s * 4, -1.6 - Math.max(0, s) * 2]], w, cl); ell(lx + s * 4 + 1, -1.4 - Math.max(0, s) * 2, w * .62, 2, far ? shade(paw, .84) : paw, 1.1); };
    if (!lie) { leg(-W * .5, 1, 1); leg(W * .66, 0, 1); }
    // body
    if (curl) { for (let i = 0; i < 9; i++) ell(cos(i / 9 * TAU) * W * .72, by + sin(i / 9 * TAU) * H * .62, H * .5, H * .5, base, 1.3); ell(0, by, W * .8, H * .8, base); }
    else { const tk = b.body === 'lean' ? 3.4 : 0; path([[-W * .95, by + 1], [-W * .95, by - H, -W * .2, by - H], [W * .4, by - H * 1.04, W * .9, by - H * .7], [W * 1.05, by + H * .4, W * .7, by + H * .9], [0, by + H * 1.05 - tk, -W * .5, by + H * .9 - tk], [-W * .98, by + H * .8, -W * .95, by + 1]]); fill(base); ink(1.4); }
    const BD = [[-W * .95, by + 1], [-W * .95, by - H, -W * .2, by - H], [W * .4, by - H * 1.04, W * .9, by - H * .7], [W * 1.05, by + H * .4, W * .7, by + H * .9], [0, by + H * 1.05, -W * .5, by + H * .9], [-W * .98, by + H * .8, -W * .95, by + 1]];
    clip(BD, () => {
      if (pat === 'saddle') ell(-W * .2, by - H * .6, W * .8, H * .8, C); if (pat === 'patch') { ell(-W * .5, by - H * .3, 7, 6, C); ell(W * .3, by - H * .8, 6, 5, C); } if (pat === 'spots') for (let i = 0; i < 12; i++) ell(-W * .8 + (i * 7.3) % (W * 1.7), by - H * .8 + (i * 5.1) % (H * 1.6), 1.8, 1.5, C); if (pat === 'stripes') for (let i = 0; i < 5; i++) ln([[-W * .7 + i * 7, by - H], [-W * .7 + i * 7 - 2, by - 1]], d, 2);
      if (['chest', 'collie', 'mask2'].includes(pat)) ell(W * .95, by + H * .4, W * .42, H * 1.05, C2); if (pat === 'collie') ell(W * .55, by - H * .3, 4.4, H * 1.2, C2);
      c.globalAlpha = .28; ell(-2, by + H * 1.1, W * 1.1, H * .6, shade(base, .4)); c.globalAlpha = 1;
    });
    if (fur) for (let i = 0; i < 6; i++) S([[-W * .7 + i * 5.4, by + H * .78], [-W * .7 + i * 5.4 + 1.6, by + H * 1.24], [-W * .7 + i * 5.4 + 4.6, by + H * .8]], i > 3 && pat !== 'plain' ? C2 : base, .9);
    c.restore();
    if (!lie) { if (!sit) leg(-W * .72, 0); else { ell(-W * .52, -5, 7.4, 5.4, base, 1.3); ell(-W * .2, -1.8, 4.4, 2, paw, 1.1); } leg(W * .5, 1); } else { ell(W * .7, -2.4, 6, 2.6, paw, 1.2); ell(-W * .5, -3, 7, 3.6, base, 1.2); }
    // head
    const hx = W * .92 + (bun ? -3 : 0) - (sit ? 4 : 0), hy = by - H * (lie ? .5 : .95) - (b.body === 'lean' ? 8 : 6) - (sit ? 4 : 0), r = { stocky: 11, std: 9.6, long: 9, lean: 8, fluffy: 10.4, curly: 10.4, cat: 9.4, fluffycat: 10, bun: 8.6 }[b.body];
    if (!lie) S([[hx - 7, hy + 4], [W * .3, by - H * .8], [W * .9, by + H * .2], [hx + 5, hy + 7]], base, 0);
    c.save(); c.translate(hx, hy); c.rotate((lie ? .08 : 0) + sin(t * 1.1) * .035);
    const hc = pat === 'spots' ? C2 : pat === 'saddle' ? C2 : C, e = b.ear, earIn = '#eda6ae';
    const EAR = { bat: s => { S([[s * 3, -6], [s * 2, -20, s * 7, -23], [s * 12, -19, s * 10.5, -4]], hc); S([[s * 5, -8], [s * 4.6, -17, s * 7, -19.6], [s * 9.4, -16, s * 8.8, -7]], earIn, 0); }, point: s => { S([[s * 2.4, -7], [s * 7, -21], [s * 10.4, -4]], hc); S([[s * 4.6, -8.4], [s * 7, -16.6], [s * 8.8, -6]], earIn, 0); }, cat: s => { S([[s * 2, -7], [s * 7.4, -18], [s * 9.6, -3]], hc); S([[s * 4.2, -8], [s * 7, -14.4], [s * 8.2, -5.6]], earIn, 0); }, bunny: s => { S([[s * 1, -6], [s * 0, -28, s * 4.4, -31], [s * 9, -28, s * 7, -5]], hc); S([[s * 2.8, -8], [s * 2.4, -24, s * 4.6, -27], [s * 6.8, -22, s * 5.6, -8]], earIn, 0); } };
    if (EAR[e]) { EAR[e](-1); EAR[e](1); }
    if (curl) scallop(0, -1, r + .6, 11, hc, 1.4); else ell(0, 0, r, r * .92, hc, 1.4);
    c.save(); c.beginPath(); c.ellipse(0, 0, r - .4, r * .9 - .2, 0, 0, TAU); c.clip();
    if (pat === 'mask2') { ell(-4.4, 3.4, 6, 7, C2); ell(5.4, 3.4, 6, 7, C2); } if (pat === 'collie') { c.fillStyle = C2; c.fillRect(-.6, -12, 4, 24); ell(1.6, 7, 7, 5, C2); } if (pat === 'patch') { c.fillStyle = C2; c.fillRect(0, -12, 4.4, 24); ell(2, 7, 8, 5, C2); } if (pat === 'mask') ell(2, 5.4, 8, 6.6, C2); if (pat === 'saddle') ell(2, 6, 7, 5.4, C); if (pat === 'spots') { ell(-6, -4, 1.8, 1.6, C); ell(5, -6, 1.6, 1.4, C); } if (pat === 'stripes') for (const i of [-3, 0, 3]) ln([[i, -10], [i, -5]], d, 1.4);
    c.globalAlpha = .22; ell(-1, r * 1.1, r, r * .5, '#2a1030'); c.globalAlpha = 1; c.restore();
    // muzzle, nose, mouth: turned three-quarters towards you
    const mz = cat || bun ? 1 : b.muz, mx = 2 + mz * .9, mw = mz === 1 ? (b.id === 'frenchie' || b.id === 'pug' ? 6.6 : 4.4) : 4.6 + mz * .3, mc = pat === 'mask' ? C2 : pat === 'saddle' ? C : ['chest', 'collie', 'patch', 'mask2'].includes(pat) ? C2 : shade(hc, 1.18), dark = mc === C2 && pat === 'mask' || pat === 'saddle';
    ell(mx, 4.6, mw, mz === 1 ? 3.9 : 4.1, mc, mz > 1 ? 1.1 : 0); const nx = mx + (mz > 1 ? mw * .5 : 0);
    if (!cat && !bun) { const pant = sin(t * .7) > -.2; if (pant) { S([[mx - 1.8, 7], [mx + 2.6, 7], [mx + 2.6, 12 + sin(t * 9) * .6, mx + .4, 12 + sin(t * 9) * .6], [mx - 1.8, 12, mx - 1.8, 7]], '#f2808e', .9); } ell(nx, 2, mz === 1 ? 2.5 : 2.3, 1.8, '#221c28'); ell(nx - .7, 1.4, .7, .5, 'rgba(255,255,255,.75)'); }
    else S([[nx - 1.3, 2.2], [nx + 1.3, 2.2], [nx, 3.7]], '#e88a9a', .5);
    ln([[nx, 3.6], [nx, 5]], dark ? '#000' : INK, .9); ln([[nx - 3.4, 6], [nx - 1.4, 7.6, nx, 5], [nx + 1.4, 7.6, nx + 3.2, 6]], dark ? '#000' : INK, 1);
    if (b.id === 'pug') { ln([[-1, -6], [1.6, -5, 4, -6]], shade(hc, .6), .9); }
    const bl = t % 4.7 < .14 || (lie && sin(t * .35) > 0), ey = -1.2, ec = cat ? '#6fbf5a' : b.id === 'husky' ? '#5fb4e8' : '#3a2418';
    for (const ex of [mx - 6.2, mx + 4.6]) { if (bl) ln([[ex - 1.9, ey], [ex, ey + 1.5, ex + 1.9, ey]], INK, 1.2); else { ell(ex, ey, 2.4, cat ? 2.9 : 2.7, pat === 'mask' ? '#fff' : ec, 1); ell(ex, ey + .1, cat ? .9 : 1.8, 2.2, cat || b.id === 'husky' ? '#1a1420' : ec); ell(ex - .8, ey - 1, .95, .95, '#fff'); ell(ex + .7, ey + 1, .45, .45, '#fff'); } }
    if (cat) for (const s of [-1, 1]) { ln([[mx + s * 5, 4.6], [mx + s * 11, 3.6]], 'rgba(255,255,255,.8)', .6); ln([[mx + s * 5, 5.8], [mx + s * 11, 6.4]], 'rgba(255,255,255,.8)', .6); }
    const flop = { flop: [10, 5], fold: [2, 4], long: [16, 5.4], lop: [18, 5] }[e], ed = pat === 'patch' || pat === 'spots' || pat === 'saddle' ? C : d;
    if (flop) for (const s of [-1, 1]) { const f = flop[0], w = flop[1]; S(e === 'fold' ? [[s * 3, -8], [s * 8, -14, s * 11, -7], [s * 11.4, -3, s * 9, -2], [s * 7, -6, s * 3, -8]] : [[s * 4.4, -8], [s * 12, -9, s * (9 + w), f * .2], [s * (9 + w * .8), f * .7, s * (7 + w * .5), f * .62], [s * 7, f * .3, s * 6.6, -3]], ed); }
    if (curl) scallop(0, -10, 5.4, 8, hc, 1.3);
    c.restore();
    if (l.collar && !lie) { const cx = hx - 3.4, cy = hy + r * .86; ln([[cx - 5, cy - 1.6], [cx + 1, cy + 2.6, cx + 7.4, cy + .4]], INK, 4); ln([[cx - 5, cy - 1.6], [cx + 1, cy + 2.6, cx + 7.4, cy + .4]], l.collar, 2.4); ell(cx + 2.6, cy + 3.6, 1.7, 1.7, '#ffd76a', .8); }
    c.restore();
  };

  // A character on their own, for the wardrobe, the Home card and faces.
  A.portrait = (ctx, w, h, look, pose, t, o = {}) => {
    c = ctx; const u = h / 212;
    if (look.species) { const b = P.breed(look); if (o.head) { const k = 5.1 * u / (look.size || 1); const W = b.body === 'long' ? 27 : b.body === 'lean' ? 21 : b.body === 'bun' ? 15 : 20; A.pet(ctx, w / 2 - (W * .92 - 1) * k * (look.size || 1), h * .5 + (b.leg * 1.15 + 27) * k * (look.size || 1) * .93, k, look, 'stand', t); } else A.pet(ctx, w * .44, h * .9, 3.1 * u / Math.max(1, look.size || 1), look, pose === 'stand' ? 'sit' : pose, t); return; }
    if (o.head) { A.bust(ctx, w / 2, h * .575, 3.75 * u, look, { smile: 1, noHat: 0 }, t); return; }
    const tall = pose === 'lift' ? .82 : 1, m = pose === 'meditate';
    A.figure(ctx, w / 2, h * (m ? .82 : .955), 1.86 * u * tall * (look.top === 28 ? .84 : [2, 12, 20, 23].includes(look.hair) || (look.fx && look.fx.wing) ? .92 : 1), look, pose, t, {});
  };
})();
