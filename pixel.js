/* Pixel art: the avatar, the pet and the places the avatar can go. Everything is drawn on a 192×108 canvas and scaled up. */
'use strict';
(() => {
  const P = Q.P = {};
  P.W = 192; P.H = 108;
  P.SKIN = ['#f7dcc8', '#eebf9c', '#d39b72', '#b07a4f', '#82532f', '#5a3820'];
  // Look data shared by the 8-bit and anime artists. Only ever add to the end of these lists: saved avatars store the index.
  P.SKIN.push('#ffe9de', '#c98c5c', '#6b4427', '#3f2617');
  P.SKIN_ORDER = [6, 0, 1, 2, 7, 3, 4, 8, 5, 9];
  P.HAIRS = ['Buzz', 'Short', 'Spiky', 'Long', 'Bun', 'Curly', 'Side part', 'Bald', 'Afro', 'Box braids', 'Locs', 'Cornrows', 'High-top fade', 'Afro puffs', 'Twists', 'Waves', 'Bob', 'Ponytail', 'Twin tails', 'Long waves', 'Mohawk', 'Headscarf', 'Turban', 'Hero spikes', 'Curtains', 'Swept fringe', 'Straight fringe', 'Wild mane', 'Wolf cut'];
  P.HAIR_GROUPS = [['Short', [1, 6, 24, 0, 15, 20, 7]], ['Curls, coils & braids', [5, 8, 13, 14, 12, 9, 10, 11]], ['Long', [3, 19, 16, 17, 4, 28]], ['Anime', [23, 2, 27, 25, 26, 18]], ['Covered', [21, 22]]];
  P.TOPS = ['T-shirt', 'Hoodie', 'Shirt', 'Lab coat', 'Vest', 'Jumper', 'Shirt & tie', 'Suit', 'Waistcoat', 'Summer dress', 'Evening dress', 'Blouse', 'Tracksuit', 'Football top', 'Sports top', 'Graphic tee', 'Zip hoodie', 'Varsity jacket', 'Denim jacket', 'Puffer', 'Leather jacket', 'Flannel', 'Yukata', 'Neon techwear', 'Arena gi', 'Caped hero', 'Speed hero', 'Knight', 'Wizard', 'Ninja', 'Samurai', 'Star pilot', 'Dungeon ranger', 'Pirate', 'Mech pilot', 'Star mage'];
  P.TOP_GROUPS = [['Casual', [0, 1, 5, 4, 2, 11, 9]], ['Smart', [6, 7, 8, 10, 22, 3]], ['Sport', [12, 13, 14]], ['Street', [15, 16, 17, 18, 19, 20, 21]], ['Costumes', [24, 23, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35]]];
  // Starting colours for an outfit: [main, accent, trousers, shoes]
  P.FIT = { 6: ['#f4f6fb', '#8c2f45', '#2b3148', '#2a1c15'], 7: ['#2b3148', '#f4f6fb', '#2b3148', '#1d1d24'], 8: ['#4a4f63', '#f4f6fb', '#2b2f3d', '#2a1c15'], 9: ['#e98aa6', '#fff4f0', '#e98aa6', '#f2f2f2'], 10: ['#6b2a5e', '#f4c95d', '#6b2a5e', '#1d1d24'], 11: ['#f3e3ea', '#c96a92', '#2b3148', '#8a5a3b'], 12: ['#27365f', '#f2f2f2', '#27365f', '#f2f2f2'], 13: ['#c4384b', '#f2f2f2', '#f2f2f2', '#1d1d24'], 14: ['#1d1d24', '#4fc1b0', '#2b3148', '#4fc1b0'], 15: ['#1d1d24', '#ff6f91', '#5a7f8f', '#f2f2f2'], 16: ['#a9b84a', '#1d1d24', '#1d1d24', '#f2f2f2'], 17: ['#8c2f45', '#f3ead7', '#2b3148', '#f2f2f2'], 18: ['#5f86b8', '#f2f2f2', '#1d1d24', '#8a5a3b'], 19: ['#e2a33b', '#1d1d24', '#1d1d24', '#f2f2f2'], 20: ['#1d1d24', '#cfd3dc', '#2b3148', '#1d1d24'], 21: ['#b5443c', '#1d1d24', '#3b5478', '#8a5a3b'], 22: ['#33507f', '#e98aa6', '#33507f', '#8a5a3b'], 23: ['#171a26', '#3ff0d8', '#171a26', '#171a26'], 24: ['#7a2f8f', '#f4d35e', '#7a2f8f', '#2b3148'], 25: ['#1f8a83', '#ffb938', '#1b3f5c', '#ffb938'], 26: ['#ff7a2f', '#fff1d6', '#ff7a2f', '#fff1d6'], 27: ['#a9b4c8', '#5a63c9', '#7d88a0', '#5d667c'], 28: ['#4a3a9a', '#ffd773', '#4a3a9a', '#5a3a26'], 29: ['#23283d', '#d4574a', '#23283d', '#171a26'], 30: ['#8f2a35', '#d9b25a', '#2b2f3d', '#2a1c15'], 31: ['#e9edf5', '#f0803c', '#e9edf5', '#4a4f63'], 32: ['#8a5a3b', '#d9c79a', '#5d5a45', '#4a3020'], 33: ['#7a2432', '#f4efe2', '#2a2b33', '#2a1c15'], 34: ['#e94f6b', '#f4f6fb', '#2b2f3d', '#f4f6fb'], 35: ['#dfe4ff', '#7a6cff', '#7a6cff', '#dfe4ff'] };
  P.BOTS = ['Trousers', 'Jeans', 'Shorts', 'Joggers', 'Skirt', 'Long skirt', 'Leggings', 'Cargos'];
  P.OWN_BOTTOM = [9, 10, 22, 28]; // outfits that reach past the knee and hide whatever is worn below
  P.ACCS = ['None', 'Glasses', 'Headphones', 'Beanie', 'Cap', 'Round specs', 'Sunglasses', 'Headband', 'Cat ears', 'Face mask', 'Cyber visor', 'Bow', 'Flower', 'Hearing aids', 'Eyepatch', 'Crown'];
  P.EYES = ['Round', 'Sharp', 'Soft', 'Starry'];
  P.EYEC = ['#5a3a26', '#2f2a33', '#3f7fc4', '#3f9a6b', '#8a8f9e', '#c98a2e', '#8a5bd6', '#d4574a', '#e07bb3', '#3fc4c0'];
  P.BUILDS = ['Slim', 'Broad', 'Soft'];
  // Pets. ear, body, muzzle, tail and pattern tell both artists how to draw a breed.
  P.BREEDS = {
    dog: [
      { id: 'frenchie', name: 'French Bulldog', ear: 'bat', body: 'stocky', muz: 1, tail: 'stub', leg: 5, pat: 'chest', c: '#5b5148', c2: '#efe6d8' },
      { id: 'lab', name: 'Labrador', ear: 'flop', body: 'std', muz: 4, tail: 'otter', leg: 8, pat: 'plain', c: '#d9b377', c2: '#f0dcb4' },
      { id: 'staffy', name: 'Staffy', ear: 'fold', body: 'stocky', muz: 3, tail: 'whip', leg: 7, pat: 'chest', c: '#7d8796', c2: '#f3efe8' },
      { id: 'pug', name: 'Pug', ear: 'fold', body: 'stocky', muz: 1, tail: 'curl', leg: 5, pat: 'mask', c: '#d8b88c', c2: '#2f2824' },
      { id: 'corgi', name: 'Corgi', ear: 'point', body: 'long', muz: 3, tail: 'stub', leg: 4, pat: 'chest', c: '#d98a3a', c2: '#fff6ea' },
      { id: 'dach', name: 'Dachshund', ear: 'long', body: 'long', muz: 5, tail: 'whip', leg: 3, pat: 'plain', c: '#8a4b28', c2: '#c98a4e' },
      { id: 'shiba', name: 'Shiba', ear: 'point', body: 'std', muz: 3, tail: 'curl', leg: 7, pat: 'chest', c: '#dd8f45', c2: '#fff3e0' },
      { id: 'husky', name: 'Husky', ear: 'point', body: 'fluffy', muz: 4, tail: 'plume', leg: 8, pat: 'mask2', c: '#5d6678', c2: '#f5f7fb' },
      { id: 'spaniel', name: 'Spaniel', ear: 'long', body: 'fluffy', muz: 3, tail: 'stub', leg: 6, pat: 'patch', c: '#a4552d', c2: '#fbf4ea' },
      { id: 'collie', name: 'Border Collie', ear: 'fold', body: 'fluffy', muz: 4, tail: 'plume', leg: 8, pat: 'collie', c: '#23242e', c2: '#f7f5f0' },
      { id: 'poodle', name: 'Poodle or doodle', ear: 'long', body: 'curly', muz: 3, tail: 'pom', leg: 8, pat: 'plain', c: '#c98f5a', c2: '#e6bd8d' },
      { id: 'grey', name: 'Greyhound', ear: 'fold', body: 'lean', muz: 5, tail: 'whip', leg: 11, pat: 'chest', c: '#8f8a92', c2: '#f3efe8' },
      { id: 'jack', name: 'Jack Russell', ear: 'fold', body: 'std', muz: 3, tail: 'otter', leg: 6, pat: 'patch', c: '#b06a34', c2: '#fffaf2' },
      { id: 'dalm', name: 'Dalmatian', ear: 'flop', body: 'std', muz: 4, tail: 'whip', leg: 9, pat: 'spots', c: '#23242e', c2: '#fbfaf6' },
      { id: 'gsd', name: 'German Shepherd', ear: 'point', body: 'fluffy', muz: 5, tail: 'plume', leg: 9, pat: 'saddle', c: '#2f2824', c2: '#c98a4e' },
      { id: 'mix', name: 'One of a kind', ear: 'flop', body: 'std', muz: 3, tail: 'otter', leg: 7, pat: 'chest', c: '#b7834f', c2: '#f3e3c8' }],
    cat: [
      { id: 'short', name: 'Short-haired', ear: 'cat', body: 'cat', muz: 1, tail: 'cat', leg: 7, pat: 'plain', c: '#8d8f99', c2: '#e9e6e0' },
      { id: 'tabby', name: 'Tabby', ear: 'cat', body: 'cat', muz: 1, tail: 'cat', leg: 7, pat: 'stripes', c: '#d98a3a', c2: '#fbe6c8' },
      { id: 'tux', name: 'Tuxedo', ear: 'cat', body: 'cat', muz: 1, tail: 'cat', leg: 7, pat: 'chest', c: '#23242e', c2: '#fbfaf6' },
      { id: 'longcat', name: 'Long-haired', ear: 'cat', body: 'fluffycat', muz: 1, tail: 'plume', leg: 6, pat: 'chest', c: '#b9a58c', c2: '#fbf4ea' }],
    rabbit: [
      { id: 'bun', name: 'Rabbit', ear: 'bunny', body: 'bun', muz: 1, tail: 'puff', leg: 3, pat: 'chest', c: '#b99b7a', c2: '#fbf4ea' },
      { id: 'lop', name: 'Lop rabbit', ear: 'lop', body: 'bun', muz: 1, tail: 'puff', leg: 3, pat: 'plain', c: '#d9d4cc', c2: '#ffffff' }]
  };
  P.PATS = [['plain', 'Plain'], ['chest', 'White chest'], ['patch', 'Patches'], ['spots', 'Spots'], ['stripes', 'Stripes'], ['saddle', 'Saddle'], ['mask', 'Dark mask'], ['mask2', 'Pale mask'], ['collie', 'Collie']];
  P.PETC = ['#5b5148', '#2a2622', '#8a4b28', '#b06a34', '#d98a3a', '#d9b377', '#efe6d8', '#fbfaf6', '#7d8796', '#8d8f99', '#c9b0a0', '#a89a8c'];
  P.breed = l => { const list = P.BREEDS[l.species] || P.BREEDS.dog; return list.find(b => b.id === l.breed) || list[0]; };
  P.newPet = (species = 'dog', id) => { const b = (P.BREEDS[species].find(x => x.id === id)) || P.BREEDS[species][0]; return { species, breed: b.id, c: b.c, c2: b.c2, pat: b.pat, size: 1, collar: '#d4574a' }; };
  P.HAIRC = ['#1c1611', '#3a2618', '#6b4226', '#a8642e', '#d9a95b', '#e8dcc0', '#8d8f99', '#c24b3a', '#4b6fd1', '#c869b5', '#5b2a86', '#2f8f83', '#ff8fb3', '#f2f4fb', '#7ad0f0', '#7ed957', '#ff7a2f', '#e8c04a'];
  P.CLOTH = ['#4f6fd8', '#d4574a', '#3f9a6b', '#e2a33b', '#7b5bd6', '#2b3148', '#eef0f4', '#1d1d24', '#c96a92', '#5a7f8f', '#8a5a3b', '#a9b84a', '#8c2f45', '#e98aa6', '#ff7a2f', '#1f8a83', '#4a3a9a', '#d9c79a'];

  const hex = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const rgb = (r, g, b) => '#' + [r, g, b].map(v => Math.round(Q.clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const shade = P.shade = (h, f) => { const [r, g, b] = hex(h); return f < 1 ? rgb(r * f, g * f, b * f) : rgb(r + (255 - r) * (f - 1), g + (255 - g) * (f - 1), b + (255 - b) * (f - 1)); };
  const mix = (a, b, f) => { const A = hex(a), B = hex(b); return rgb(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f); };
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let g = null;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; g.fillStyle = c; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); };

  /* ---------- time of day ---------- */
  const SKY = [[0, '#0a0f2c', '#1a2150'], [5, '#151c48', '#3c3a6e'], [6.5, '#45558f', '#f2a07b'], [8.5, '#5fa6e6', '#bfe2f6'], [16.5, '#5aa0e0', '#cbe6f5'], [18.5, '#4b3b78', '#f2895b'], [20.5, '#1b1e4a', '#4a3a6a'], [24, '#0a0f2c', '#1a2150']];
  P.skyAt = h => { let i = 0; while (h > SKY[i + 1][0]) i++; const a = SKY[i], b = SKY[i + 1], f = (h - a[0]) / (b[0] - a[0]); return [mix(a[1], b[1], f), mix(a[2], b[2], f)]; };
  P.night = h => h < 5 || h > 21 ? 1 : h < 8 ? 1 - (h - 5) / 3 : h > 18 ? (h - 18) / 3 : 0;
  const sky = (x, y, w, h, hour, t) => {
    const [top, bot] = P.skyAt(hour), rows = 6;
    for (let i = 0; i < rows; i++) R(x, y + Math.floor(h * i / rows), w, Math.ceil(h / rows) + 1, mix(top, bot, i / (rows - 1)));
    const nf = P.night(hour);
    if (nf > .3) { const r = rng(7); for (let i = 0; i < w * h / 60; i++) { const sx = x + r() * w, sy = y + r() * h * .7; if ((Math.sin(t * 2 + i) + 1) / 2 > .3) R(sx, sy, 1, 1, `rgba(255,255,240,${nf * .9})`); } }
    const day = hour >= 6 && hour <= 20;
    const f = day ? (hour - 6) / 14 : ((hour + 4) % 24) / 10;
    const cx = x + w * (0.1 + 0.8 * f), cy = y + h * 0.75 - Math.sin(f * Math.PI) * h * 0.55;
    if (day) { R(cx - 2, cy - 3, 5, 7, '#ffe9a8'); R(cx - 3, cy - 2, 7, 5, '#ffe9a8'); R(cx - 1, cy - 1, 3, 3, '#fff6d6'); }
    else { R(cx - 2, cy - 3, 5, 7, '#eef0ff'); R(cx - 3, cy - 2, 7, 5, '#eef0ff'); R(cx, cy - 2, 3, 4, top); }
  };
  const window_ = (x, y, w, h, hour, t, frame = '#e7dccb', bars = true) => {
    R(x - 2, y - 2, w + 4, h + 4, frame); sky(x, y, w, h, hour, t);
    if (bars) { R(x + Math.floor(w / 2) - 1, y, 2, h, frame); R(x, y + Math.floor(h / 2) - 1, w, 2, frame); }
    R(x - 3, y + h + 2, w + 6, 2, shade(frame, .8));
  };
  const glow = (x, y, r, color, a) => {
    g.save(); g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, color.replace('A', a)); gr.addColorStop(1, color.replace('A', 0));
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
  };
  const dim = (nf, a = .42) => { if (nf > 0) R(0, 0, P.W, P.H, `rgba(12,14,46,${nf * a})`); };

  /* ---------- avatar ---------- */
  // Karma effects travel on the look as a.fx = { aura, sick (0 to 1), glow, wing (-2 to 2) }.
  P.sickSkin = i => { const k = 'u' + i; return P.SKIN[k] || (P.SKIN[k] = mix(P.SKIN[i] || P.SKIN[1], '#8fb08a', .62)); };
  P.withFx = a => a.fx && a.fx.sick > .5 && typeof a.skin === 'number' ? { ...a, skin: P.skinKey(a.skin), hairC: shade(a.hairC, .8) } : a;
  P.skinKey = i => { P.sickSkin(i); return 'u' + i; };
  const FABRIC = { 21: 1, 22: 1 };
  const fxHead = (x, top, a, back) => {
    const f = a.fx; if (!f) return;
    if (f.sick > .5 && !back) { R(x - 4, top + 7, 2, 1, 'rgba(60,50,90,.55)'); R(x + 2, top + 7, 2, 1, 'rgba(60,50,90,.55)'); R(x + 2, top + 2, 3, 1, '#4a5a48'); R(x + 3, top + 1, 1, 3, '#4a5a48'); }
    if (f.wing >= 1) { const y = top - 6; R(x - 4, y, 8, 1, '#ffe48a'); R(x - 5, y + 1, 1, 1, '#ffd24a'); R(x + 4, y + 1, 1, 1, '#ffd24a'); R(x - 4, y + 2, 8, 1, '#ffd24a'); glow(x, y + 1, 10, 'rgba(255,225,130,A)', .5); }
    if (f.wing <= -1) { for (const s of [-1, 1]) { const hx = x + (s < 0 ? -5 : 3); R(hx, top - 2, 2, 2, '#b3283c'); R(hx + (s < 0 ? -1 : 1), top - 4, 2, 2, '#d4404f'); R(hx + (s < 0 ? -1 : 2), top - 5, 1, 1, '#ff7a80'); } }
  };
  const fxWings = (x, waist, a) => {
    const f = a.fx; if (!f || !(Math.abs(f.wing || 0) >= 2)) return;
    const good = f.wing > 0, c1 = good ? '#f7f9ff' : '#5a1a2c', c2 = good ? '#cfd9f5' : '#8c2f45', k = Math.round(Math.sin(performance.now() / 420));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const w = 3, bx = x + s * (6 + i * 3) - (s < 0 ? w : 0), up = (good ? [9, 12, 13, 11] : [9, 12, 14, 15])[i], hh = (good ? [8, 11, 10, 6] : [8, 9, 6, 3])[i]; R(bx, waist - up - k, w, hh, i % 2 ? c2 : c1); if (!good) R(bx, waist - up - k + hh, 1, 2, c1); }
  };
  const fxAura = (x, y, a, t) => {
    const f = a.fx; if (!f || !f.aura) return;
    const [r0, g0, b0] = hex(f.aura), col = `rgba(${r0},${g0},${b0},A)`;
    glow(x, y - 13, 22 + Math.sin(t * 1.6) * 2, col, .5);
    for (let i = 0; i < 6; i++) { const k = (t * .5 + i / 6) % 1; g.globalAlpha = .8 * (1 - k); R(x + Math.sin(i * 2.4 + t * .4) * 11, y - 2 - k * 26, 1, 2, f.aura); g.globalAlpha = 1; }
    if (f.glow) for (let i = 0; i < 2; i++) { const k = (t * .7 + i / 2) % 1; if (k < .5) { const sx = x + (i ? 9 : -9), sy = y - 10 - i * 8; R(sx, sy - 1, 1, 3, '#ffffff'); R(sx - 1, sy, 3, 1, '#ffffff'); } }
  };
  const head = (x, top, a, o = {}) => { headBase(x, top, a, o); fxHead(x, top, a, o.back); };
  const headBase = (x, top, a, o = {}) => {
    const skin = P.SKIN[a.skin] || P.SKIN[1], hair = a.hairC, hairD = shade(hair, .72), style = a.hair;
    const back = o.back;
    // hair behind the head
    if (style === 3) R(x - 6, top, 12, back ? 14 : 13, hairD);
    if (style === 5) { R(x - 7, top - 3, 14, 10, hair); R(x - 6, top - 4, 12, 1, hair); R(x - 8, top - 1, 1, 6, hair); R(x + 7, top - 1, 1, 6, hair); R(x - 6, top + 7, 12, 1, hairD); }
    if (style === 4) { R(x - 2, top - 4, 5, 3, hair); R(x - 1, top - 5, 3, 1, hair); }
    if (style === 8) { R(x - 8, top - 5, 16, 13, hair); R(x - 9, top - 3, 18, 9, hair); R(x - 6, top - 6, 12, 1, hair); R(x - 5, top - 4, 4, 1, shade(hair, 1.3)); }
    if (style === 9 || style === 10) { const w = style === 9 ? 1 : 2; for (let i = -7; i <= 6; i += w + 1) R(x + i, top + 2, w, (style === 9 ? 14 : 12) - Math.abs(i % 3), i % 2 ? hairD : hair); }
    if (style === 13) for (const s of [-1, 1]) { R(x + s * 7 - 3, top - 5, 6, 6, hair); R(x + s * 7 - 2, top - 6, 4, 8, hair); }
    if (style === 16) R(x - 6, top, 12, 11, hairD);
    if (style === 17) { R(x + 4, top - 3, 4, 3, hair); R(x + 6, top - 1, 3, 11, hair); R(x + 7, top + 10, 2, 2, hairD); }
    if (style === 18) for (const s of [-1, 1]) { const b = s < 0 ? x - 9 : x + 6; R(b, top, 3, 14, hair); R(b + (s < 0 ? 0 : 1), top + 14, 2, 2, hairD); R(s < 0 ? x - 7 : x + 5, top - 1, 2, 2, '#e8607a'); }
    if (style === 19) { R(x - 7, top + 1, 14, 13, hairD); for (let i = 0; i < 6; i++) { R(x - 8, top + 3 + i * 2, 1, 1, hairD); R(x + 7, top + 4 + i * 2, 1, 1, hairD); } }
    if (style === 21) { R(x - 7, top - 1, 14, 14, hairD); R(x - 6, top + 12, 12, 4, hair); }
    if (style === 26) R(x - 6, top, 12, 17, hairD);
    if (style === 27) { R(x - 7, top - 1, 14, 13, hairD); for (const [dx, dy] of [[-9, 2], [-9, 6], [-8, 11], [8, 2], [8, 6], [7, 11], [-4, 13], [2, 13]]) R(x + dx, top + dy, 2, 2, hairD); }
    if (style === 28) { R(x - 6, top + 1, 12, 11, hairD); R(x - 7, top + 8, 1, 2, hairD); R(x + 6, top + 8, 1, 2, hairD); R(x - 4, top + 12, 2, 1, hairD); R(x + 2, top + 12, 2, 1, hairD); }
    // face shape
    const face = back && style !== 7 && style !== 0 && style !== 15 ? hair : skin;
    R(x - 4, top, 8, 1, face); R(x - 5, top + 1, 10, 8, face); R(x - 4, top + 9, 8, 1, face);
    if (!back) { R(x - 6, top + 4, 1, 2, skin); R(x + 5, top + 4, 1, 2, skin); }
    if (back) {
      if (style === 0) { R(x - 4, top, 8, 1, hairD); R(x - 5, top + 1, 10, 5, shade(hair, .85)); }
      if (style === 3) R(x - 6, top + 2, 12, 12, hair);
      if (style === 5) R(x - 7, top - 1, 14, 9, hair);
      if (style === 8) { R(x - 8, top - 5, 16, 14, hair); R(x - 9, top - 3, 18, 10, hair); }
      if (style === 9 || style === 10) for (let i = -6; i <= 5; i += 2) R(x + i, top + 2, 1, 14, hairD);
      if (style === 12) { R(x - 5, top - 5, 10, 7, hair); R(x - 5, top + 2, 10, 5, hairD); }
      if (style === 15) { R(x - 4, top, 8, 1, hairD); R(x - 5, top + 1, 10, 5, hair); R(x - 5, top + 3, 10, 1, hairD); }
      if (style === 17) { R(x - 1, top + 3, 3, 13, hairD); }
      if (style === 18) { R(x, top, 1, 8, hairD); }
      if (style === 19 || style === 26) R(x - 6, top + 2, 12, 14, hair);
      if (style === 27) { R(x - 7, top - 3, 14, 15, hair); R(x - 9, top + 2, 2, 2, hair); R(x + 7, top + 6, 2, 2, hair); }
      if (style === 28 || style === 16) R(x - 6, top + 1, 12, 10, hair);
      if (style === 20) R(x - 1, top - 4, 2, 13, hairD);
      if (style === 21) { R(x - 6, top - 1, 12, 14, hair); R(x - 6, top + 12, 12, 3, hairD); }
      if (style === 22) { R(x - 6, top - 5, 12, 9, hair); R(x - 6, top - 1, 12, 1, hairD); }
      if (style === 23) { R(x - 6, top - 3, 12, 8, hair); for (let i = 0; i < 4; i++) R(x - 5 + i * 3, top - 7 + (i % 2) * 2, 2, 5, hair); }
      return;
    }
    // eyes, mouth, cheeks
    const ey = top + (o.down ? 6 : 5), ink = '#1b1a24';
    if (o.closed || o.blink) { R(x - 3, ey + 1, 2, 1, ink); R(x + 1, ey + 1, 2, 1, ink); }
    else { R(x - 3, ey, 1, 2, ink); R(x + 2, ey, 1, 2, ink); R(x - 3, ey, 1, 1, '#3a3850'); }
    g.fillStyle = 'rgba(232,110,110,.35)'; g.fillRect(x - 4, top + 7, 1, 1); g.fillRect(x + 3, top + 7, 1, 1);
    const mouth = shade(skin, .62);
    if (o.open) { R(x - 1, top + 8, 2, 1, '#6b2a2a'); } else if (o.smile) { R(x - 2, top + 7, 1, 1, mouth); R(x - 1, top + 8, 2, 1, mouth); R(x + 1, top + 7, 1, 1, mouth); } else R(x - 1, top + 8, 2, 1, mouth);
    if (a.beard) { R(x - 5, top + 6, 1, 3, hair); R(x + 4, top + 6, 1, 3, hair); R(x - 4, top + 8, 8, 2, hair); R(x - 1, top + 8, 2, 1, o.open ? '#6b2a2a' : shade(hair, 1.25)); R(x - 2, top + 7, 4, 1, hair); }
    // hair on top
    if (style === 0) { R(x - 4, top, 8, 1, hairD); R(x - 5, top + 1, 10, 1, shade(hair, .9)); }
    if (style === 1 || style === 2 || style === 3 || style === 4 || style === 6) {
      R(x - 4, top - 1, 8, 1, hair); R(x - 5, top, 10, 2, hair); R(x - 5, top + 2, 1, 3, hair); R(x + 4, top + 2, 1, 3, hair);
      R(x - 3, top - 1, 4, 1, shade(hair, 1.2));
    }
    if (style === 1) R(x - 4, top + 2, 3, 1, hair);
    if (style === 2) { R(x - 4, top - 2, 1, 1, hair); R(x - 1, top - 3, 1, 2, hair); R(x + 2, top - 2, 1, 1, hair); R(x - 3, top + 2, 1, 1, hair); R(x + 1, top + 2, 1, 1, hair); }
    if (style === 3) { R(x - 4, top + 2, 4, 1, hair); R(x + 1, top + 2, 2, 1, hair); R(x - 6, top + 2, 1, 10, hair); R(x + 5, top + 2, 1, 10, hair); }
    if (style === 4) { R(x - 4, top + 2, 2, 1, hair); R(x + 2, top + 2, 2, 1, hair); }
    if (style === 5) { R(x - 5, top, 10, 2, hair); R(x - 4, top + 2, 1, 1, hair); R(x - 1, top + 2, 1, 1, hair); R(x + 2, top + 2, 1, 1, hair); }
    if (style === 6) { R(x - 5, top + 2, 7, 1, hair); R(x - 5, top + 3, 3, 1, hair); }
    const cap = (hh = 2) => { R(x - 4, top - 1, 8, 1, hair); R(x - 5, top, 10, hh, hair); R(x - 3, top - 1, 4, 1, shade(hair, 1.2)); };
    const sides = (n, c = hair) => { R(x - 5, top + 2, 1, n, c); R(x + 4, top + 2, 1, n, c); };
    if (style === 8) { R(x - 5, top - 1, 10, 3, hair); sides(2); }
    if (style === 9 || style === 10) { cap(); sides(4); for (let i = -4; i <= 3; i += 2) R(x + i, top, 1, 2, hairD); R(x - 6, top + 1, 1, 9, hair); R(x + 5, top + 1, 1, 9, hair); if (style === 9) { R(x - 6, top + 9, 1, 1, '#f4c95d'); R(x + 5, top + 7, 1, 1, '#f4c95d'); } }
    if (style === 11) { R(x - 4, top, 8, 1, hair); R(x - 5, top + 1, 10, 1, hair); for (let i = -4; i <= 3; i += 2) R(x + i, top, 1, 2, skin); R(x - 6, top + 8, 1, 4, hair); R(x + 5, top + 8, 1, 4, hair); }
    if (style === 12) { R(x - 5, top - 6, 10, 7, hair); R(x - 4, top - 7, 8, 1, hair); R(x - 4, top - 5, 3, 1, shade(hair, 1.3)); sides(3, hairD); R(x - 5, top + 1, 10, 1, hair); }
    if (style === 13) { cap(1); R(x, top - 1, 1, 2, skin); R(x - 5, top + 1, 2, 1, hair); R(x + 3, top + 1, 2, 1, hair); }
    if (style === 14) { cap(); for (let i = 0; i < 5; i++) { R(x - 5 + i * 2, top - 3 + (i % 2), 1, 3, hair); R(x - 4 + i * 2, top + 2, 1, 1 + (i % 2), hairD); } sides(2, hairD); }
    if (style === 15) { R(x - 4, top, 8, 1, hair); R(x - 5, top + 1, 10, 1, hair); R(x - 3, top, 2, 1, hairD); R(x + 1, top, 2, 1, hairD); R(x - 5, top + 2, 1, 2, shade(hair, 1.2)); R(x + 4, top + 2, 1, 2, shade(hair, 1.2)); }
    if (style === 16) { cap(3); R(x - 6, top + 1, 2, 9, hair); R(x + 4, top + 1, 2, 9, hair); }
    if (style === 17) { cap(); sides(3); R(x - 4, top + 2, 5, 1, hair); }
    if (style === 18) { cap(); sides(4); R(x - 4, top + 2, 3, 1, hair); R(x + 1, top + 2, 3, 1, hair); }
    if (style === 19) { cap(); R(x - 6, top + 1, 2, 11, hair); R(x + 4, top + 1, 2, 11, hair); R(x - 7, top + 5, 1, 3, hair); R(x + 6, top + 7, 1, 3, hair); }
    if (style === 20) { R(x - 1, top - 5, 3, 7, hair); R(x - 2, top - 3, 4, 4, hair); R(x, top - 4, 1, 3, shade(hair, 1.3)); R(x - 5, top + 1, 3, 2, shade(skin, .78)); R(x + 3, top + 1, 2, 2, shade(skin, .78)); }
    if (style === 21) { R(x - 5, top - 2, 10, 1, hair); R(x - 6, top - 1, 12, 3, hair); R(x - 6, top + 2, 2, 9, hair); R(x + 4, top + 2, 2, 9, hair); R(x - 4, top + 9, 8, 3, hair); R(x - 5, top + 11, 10, 1, hairD); R(x - 4, top - 1, 4, 1, shade(hair, 1.2)); }
    if (style === 22) { R(x - 5, top - 5, 10, 1, hair); R(x - 6, top - 4, 12, 6, hair); R(x - 6, top - 1, 7, 1, hairD); R(x, top - 3, 6, 1, hairD); R(x - 1, top - 4, 2, 5, shade(hair, 1.15)); }
    if (style === 23) { cap(); sides(3); for (const [dx, dy, hh] of [[-6, -4, 5], [-4, -7, 7], [-1, -9, 9], [2, -7, 7], [5, -4, 4]]) R(x + dx, top + dy, 2, hh, hair); R(x - 5, top - 3, 10, 3, hair); R(x - 1, top - 6, 1, 4, shade(hair, 1.3)); R(x - 1, top + 2, 1, 2, hair); R(x + 2, top + 2, 1, 1, hair); }
    if (style === 24) { cap(); sides(5); R(x - 4, top + 2, 3, 1, hair); R(x + 1, top + 2, 3, 1, hair); R(x - 4, top + 3, 1, 1, hair); R(x + 3, top + 3, 1, 1, hair); }
    if (style === 25) { cap(); sides(4); R(x - 5, top + 2, 8, 1, hair); R(x - 5, top + 3, 6, 1, hair); R(x - 5, top + 4, 4, 2, hair); R(x - 5, top + 6, 2, 2, hairD); }
    if (style === 26) { cap(3); R(x - 6, top + 1, 2, 9, hair); R(x + 4, top + 1, 2, 9, hair); R(x - 4, top + 3, 8, 1, hairD); }
    if (style === 27) { cap(); R(x - 7, top - 1, 3, 9, hair); R(x + 4, top - 1, 3, 9, hair); for (const [dx, dy] of [[-6, -4], [-3, -5], [0, -5], [3, -4]]) R(x + dx, top + dy, 2, 4, hair); R(x - 3, top + 2, 1, 2, hair); R(x, top + 2, 1, 2, hair); R(x + 2, top + 2, 1, 1, hair); }
    if (style === 28) { cap(); R(x - 6, top + 1, 2, 7, hair); R(x + 4, top + 1, 2, 7, hair); R(x - 4, top + 2, 2, 2, hair); R(x - 1, top + 2, 1, 1, hair); R(x + 1, top + 2, 2, 2, hair); R(x - 5, top - 2, 2, 2, hair); R(x + 2, top - 2, 2, 2, hair); }
    // accessories
    const acc = a.acc;
    if (acc === 1 || acc === 5) {
      const fr = acc === 1 ? '#22212b' : '#b08a3c';
      for (const ox of [-4, 1]) { R(x + ox, ey - 1, 3, 3, fr); R(x + ox + 1, ey, 1, 1, 'rgba(200,230,255,.85)'); }
      R(x - 1, ey, 2, 1, fr);
    }
    if (acc === 2) { R(x - 5, top - 2, 10, 1, '#26252e'); R(x - 6, top - 1, 1, 3, '#26252e'); R(x + 5, top - 1, 1, 3, '#26252e'); R(x - 7, top + 3, 2, 4, '#e0574a'); R(x + 5, top + 3, 2, 4, '#e0574a'); }
    if (acc === 3) { const c = shade(a.topC, .85); R(x - 5, top - 2, 10, 4, c); R(x - 4, top - 3, 8, 1, c); R(x - 5, top + 1, 10, 1, shade(c, 1.25)); R(x - 1, top - 5, 2, 2, shade(c, 1.4)); }
    if (acc === 4) { const c = a.topC; R(x - 5, top - 2, 10, 3, c); R(x - 4, top - 3, 8, 1, c); R(x - 6, top + 1, 12, 1, shade(c, .7)); R(x - 1, top - 3, 2, 1, shade(c, 1.4)); }
    if (acc === 6) { R(x - 4, ey - 1, 3, 2, '#15151c'); R(x + 1, ey - 1, 3, 2, '#15151c'); R(x - 5, ey - 1, 10, 1, '#15151c'); R(x - 3, ey - 1, 1, 1, '#6b7a99'); }
    if (acc === 7) { R(x - 5, top + 2, 10, 1, a.topC2 || '#d4574a'); R(x + 5, top + 2, 2, 1, a.topC2 || '#d4574a'); R(x + 6, top + 3, 1, 3, a.topC2 || '#d4574a'); }
    if (acc === 8) for (const s of [-5, 3]) { R(x + s, top - 4, 2, 3, hair); R(x + s + (s < 0 ? 0 : 1), top - 5, 1, 1, hair); R(x + s + (s < 0 ? 1 : 0), top - 3, 1, 2, '#f0a0b4'); }
    if (acc === 9) { R(x - 5, top + 6, 10, 3, '#2a2d3a'); R(x - 4, top + 9, 8, 1, '#2a2d3a'); R(x - 3, top + 7, 6, 1, '#454a5c'); }
    if (acc === 10) { R(x - 6, ey - 1, 12, 3, '#12141f'); R(x - 5, ey, 10, 1, a.topC2 || '#3ff0d8'); glow(x, ey, 7, 'rgba(90,240,225,A)', .4); }
    if (acc === 11) { R(x + 2, top - 4, 2, 3, '#e8607a'); R(x + 5, top - 4, 2, 3, '#e8607a'); R(x + 4, top - 3, 1, 1, '#a83c56'); }
    if (acc === 12) { R(x - 6, top, 3, 3, '#ff9fbf'); R(x - 5, top + 1, 1, 1, '#ffe48a'); }
    if (acc === 13) { R(x - 7, top + 3, 1, 3, '#5ad8e8'); R(x + 6, top + 3, 1, 3, '#5ad8e8'); }
    if (acc === 14) { R(x - 4, ey - 1, 3, 3, '#15151c'); R(x - 5, ey - 2, 10, 1, '#15151c'); }
    if (acc === 15) { R(x - 4, top - 3, 8, 2, '#f4c95d'); R(x - 4, top - 5, 1, 2, '#f4c95d'); R(x - 1, top - 5, 2, 2, '#f4c95d'); R(x + 3, top - 5, 1, 2, '#f4c95d'); R(x, top - 2, 1, 1, '#d4574a'); }
    if (!acc && a.top === 28) { const c = a.topC; R(x - 8, top - 1, 16, 2, shade(c, .8)); R(x - 5, top - 4, 10, 3, c); R(x - 3, top - 7, 6, 3, c); R(x - 1, top - 10, 4, 3, c); R(x - 5, top - 2, 10, 1, a.topC2 || '#ffd773'); }
    if (!acc && a.top === 29) { R(x - 5, top + 6, 10, 3, a.topC); R(x - 4, top + 9, 8, 1, a.topC); R(x - 5, top + 1, 10, 2, a.topC); }
    if (!acc && a.top === 33) { R(x - 7, top - 1, 14, 2, '#2a1c15'); R(x - 5, top - 4, 10, 3, '#2a1c15'); R(x - 1, top - 3, 2, 2, '#f4efe2'); }
    if (!acc && (a.top === 25 || a.top === 26)) { R(x - 5, ey - 1, 10, 3, a.topC2 || '#ffb938'); R(x - 3, ey, 2, 1, '#fff'); R(x + 1, ey, 2, 1, '#fff'); R(x - 2, ey, 1, 1, '#1b1a24'); R(x + 2, ey, 1, 1, '#1b1a24'); }
  };

  // torso + arms. waist = bottom of torso. arms is an array of [x,y,w,h,'s'|'k'] segments (sleeve or skin)
  const torso = (x, waist, a, arms) => {
    if (a.top === 25 || a.top === 28 || a.top === 27) { const cc = a.top === 25 ? a.topC2 || '#ffb938' : a.top === 27 ? a.topC2 || '#5a63c9' : shade(a.topC, .7); R(x - 7, waist - 7, 14, 9, cc); R(x - 8, waist + 1, 16, 3, shade(cc, .85)); }
    fxWings(x, waist, a);
    const top = a.top, c = a.topC, cd = shade(c, .78), skin = P.SKIN[a.skin] || P.SKIN[1];
    const coat = '#eef0f4', body = top === 3 ? coat : c;
    R(x - 4, waist - 7, 8, 7, body); R(x - 4, waist - 1, 8, 1, shade(body, .82));
    if (top === 0) { R(x - 2, waist - 7, 4, 1, shade(c, .7)); }
    if (top === 1) { R(x - 3, waist - 3, 6, 2, cd); R(x - 1, waist - 6, 1, 2, '#f2f2f2'); R(x + 1, waist - 6, 1, 2, '#f2f2f2'); R(x - 4, waist - 8, 8, 1, cd); }
    if (top === 2) { R(x - 2, waist - 7, 1, 2, '#f5f5f5'); R(x + 1, waist - 7, 1, 2, '#f5f5f5'); R(x, waist - 6, 1, 1, cd); R(x, waist - 4, 1, 1, cd); R(x, waist - 2, 1, 1, cd); }
    if (top === 3) { R(x - 1, waist - 7, 2, 7, c); R(x - 2, waist - 7, 1, 3, '#d6d9e0'); R(x + 1, waist - 7, 1, 3, '#d6d9e0'); R(x + 2, waist - 4, 2, 1, '#c8ccd6'); R(x + 2, waist - 5, 1, 1, '#4b6fd1'); }
    if (top === 4) { R(x - 4, waist - 7, 2, 2, skin); R(x + 2, waist - 7, 2, 2, skin); R(x - 2, waist - 7, 4, 1, skin); }
    if (top === 5) { R(x - 4, waist - 4, 8, 1, shade(c, 1.35)); R(x - 4, waist - 7, 8, 1, cd); }
    const c2 = a.topC2 || '#f2f2f2', T = waist - 7;
    if (top === 6) { R(x - 2, T, 4, 2, shade(c, .85)); R(x, T, 1, 6, c2); R(x - 1, T + 1, 1, 1, c2); }
    if (top === 7) { R(x - 1, T, 2, 6, '#f7f8fc'); R(x, T + 1, 1, 4, c2 === '#f4f6fb' ? '#8c2f45' : c2); R(x - 2, T, 1, 5, cd); R(x + 1, T, 1, 5, cd); R(x + 2, T + 2, 1, 1, '#f2f2f2'); }
    if (top === 8) { R(x - 4, T, 1, 7, '#f7f8fc'); R(x + 3, T, 1, 7, '#f7f8fc'); R(x - 1, T, 2, 3, '#f7f8fc'); R(x, T + 3, 1, 1, '#f4c95d'); R(x, T + 5, 1, 1, '#f4c95d'); }
    if (top === 9) { R(x - 2, T, 4, 1, skin); R(x - 4, waist - 2, 8, 1, c2); R(x - 3, T + 3, 1, 1, c2); R(x + 1, T + 4, 1, 1, c2); }
    if (top === 10) { R(x - 4, T, 8, 2, skin); R(x - 4, T + 1, 2, 1, c); R(x + 2, T + 1, 2, 1, c); R(x - 4, waist - 2, 8, 1, c2); }
    if (top === 11) { R(x - 2, T, 4, 1, c2); R(x - 1, T + 1, 2, 2, c2); }
    if (top === 12) { R(x, T, 1, 7, c2); R(x - 4, T, 8, 1, cd); }
    if (top === 13) { R(x - 2, T, 4, 1, c2); R(x - 1, T + 2, 2, 3, c2); R(x - 4, waist - 2, 8, 1, c2); }
    if (top === 14) { R(x - 4, T, 1, 2, skin); R(x + 3, T, 1, 2, skin); R(x - 2, T, 4, 1, skin); R(x - 4, T + 4, 8, 1, c2); }
    if (top === 15) { R(x - 2, T + 2, 4, 3, c2); R(x - 1, T + 3, 1, 1, c); R(x + 1, T + 3, 1, 1, c); }
    if (top === 16) { R(x - 4, waist - 8, 8, 1, cd); R(x, T, 1, 7, c2); R(x - 3, waist - 3, 2, 1, cd); R(x + 1, waist - 3, 2, 1, cd); }
    if (top === 17) { R(x, T, 1, 7, c2); R(x - 4, waist - 1, 8, 1, c2); R(x + 1, T + 2, 2, 2, c2); R(x - 4, T, 8, 1, c2); }
    if (top === 18) { R(x - 1, T, 2, 7, c2); R(x - 3, T + 2, 1, 1, cd); R(x + 2, T + 2, 1, 1, cd); }
    if (top === 19) { for (let i = 0; i < 3; i++) R(x - 4, T + 2 + i * 2, 8, 1, cd); R(x, T, 1, 7, c2); R(x - 4, waist - 8, 8, 1, cd); }
    if (top === 20) { R(x - 1, T, 2, 7, '#e8e9ef'); R(x - 3, T, 1, 3, shade(c, 1.35)); R(x + 2, T, 1, 3, shade(c, 1.35)); R(x + 1, T + 3, 1, 4, c2); }
    if (top === 21) { for (let i = 0; i < 4; i++) R(x - 4 + i * 2, T, 1, 7, i % 2 ? c2 : cd); R(x - 4, T + 2, 8, 1, c2); R(x - 4, T + 5, 8, 1, c2); }
    if (top === 22) { R(x - 1, T, 1, 3, '#fff'); R(x, T + 1, 1, 2, '#fff'); R(x - 4, waist - 3, 8, 2, c2); R(x - 3, T + 2, 1, 1, c2); }
    if (top === 23) { R(x - 4, waist - 8, 8, 2, cd); R(x - 1, T, 1, 7, c2); R(x + 1, T + 3, 3, 1, c2); R(x - 4, T + 2, 1, 1, '#4a4f63'); R(x + 2, T + 4, 2, 2, '#30354a'); }
    if (top === 24) { R(x - 1, T, 2, 2, skin); R(x - 2, T, 1, 3, cd); R(x + 1, T, 1, 3, cd); R(x - 4, waist - 2, 8, 1, c2); R(x, waist - 1, 1, 2, c2); }
    if (top === 25) { R(x - 1, T + 1, 2, 1, c2); R(x - 2, T + 2, 4, 1, c2); R(x - 1, T + 3, 2, 1, c2); R(x - 4, waist - 1, 8, 1, c2); }
    if (top === 26) { R(x - 4, T + 2, 3, 1, c2); R(x - 1, T + 3, 3, 1, c2); R(x + 1, T + 2, 3, 1, c2); }
    if (top === 27) { R(x - 4, T, 8, 2, shade(c, 1.3)); R(x - 1, T + 2, 2, 4, c2); R(x - 4, waist - 1, 8, 1, '#5a3a26'); }
    if (top === 28) { R(x - 1, T, 2, 7, shade(c, 1.2)); R(x - 4, waist - 2, 8, 1, c2); R(x + 2, T + 2, 1, 1, c2); }
    if (top === 29) { R(x - 3, T, 1, 7, cd); R(x + 1, T, 1, 5, cd); R(x - 4, waist - 2, 8, 1, c2); R(x - 4, T, 8, 1, c2); }
    if (top === 30) { for (let i = 0; i < 3; i++) R(x - 4, T + 1 + i * 2, 8, 1, c2); R(x - 4, waist - 1, 8, 1, '#2a1c15'); }
    if (top === 31) { R(x - 4, T, 8, 1, c2); R(x - 1, T + 1, 2, 6, cd); R(x + 1, T + 2, 2, 2, '#5aa7e8'); R(x - 3, T + 3, 2, 1, c2); }
    if (top === 32) { R(x - 4, waist - 8, 8, 2, c2); line(x - 4, T, x + 3, waist - 2, '#3a2618'); R(x - 4, waist - 2, 8, 1, '#3a2618'); R(x, waist - 2, 1, 1, '#f4c95d'); }
    if (top === 33) { R(x - 1, T, 3, 7, c2); R(x - 2, T, 1, 7, '#f4c95d'); R(x + 2, T, 1, 7, '#f4c95d'); R(x - 4, waist - 2, 8, 1, '#2a1c15'); }
    if (top === 34) { R(x - 4, T, 1, 7, c2); R(x + 3, T, 1, 7, c2); R(x - 1, T + 1, 2, 2, '#5ad8e8'); R(x - 2, waist - 2, 4, 1, c2); }
    if (top === 35) { R(x - 4, T, 8, 1, c2); R(x - 1, T + 2, 2, 1, '#ffe48a'); R(x - 2, T + 1, 1, 2, '#ffe48a'); R(x - 4, waist - 1, 8, 1, c2); }
    // skirts and long hems hang over the legs
    const hem = (w, hh, col) => { R(x - w, waist, w * 2, hh, col); R(x - w, waist + hh - 1, w * 2, 1, shade(col, .82)); };
    if (!a._cross) {
      if (top === 9) hem(5, 3, c); else if (top === 10 || top === 22 || top === 28) hem(5, 5, c); else if (top === 35) hem(6, 2, c2);
      else if (top === 24 || top === 30 || top === 32) hem(4, 1, c); else if (top === 23 || top === 33 || top === 3) { R(x - 5, waist, 2, 4, body); R(x + 3, waist, 2, 4, body); }
      else if (a.bot === 4) hem(5, 2, a.legsC); else if (a.bot === 5) hem(5, 5, a.legsC);
    }
    drawArms(a, arms);
  };
  const drawArms = (a, arms) => {
    const top = a.top, skin = P.SKIN[a.skin] || P.SKIN[1], sleeve = top === 3 ? '#eef0f4' : top === 4 || top === 10 || top === 14 || top === 24 ? skin : top === 8 ? '#f7f8fc' : top === 17 ? a.topC2 || '#f3ead7' : top === 32 ? a.topC2 || '#d9c79a' : a.topC, sleeveD = shade(sleeve, .85);
    for (const [ax, ay, w, h, k] of arms) {
      if (k === 'k') R(ax, ay, w, h, skin);
      else { R(ax, ay, w, h, sleeve); if (h > 2) R(ax, ay + h - 1, w, 1, sleeveD); }
    }
    if (top === 0 || top === 9 || top === 13 || top === 15 || top === 11) for (const [ax, ay, w, h, k] of arms) if (k === 's' && h > 2) R(ax, ay + 2, w, h - 2, skin);
  };
  const legs = (x, waist, a, kind, t) => {
    const skinL = P.SKIN[a.skin] || P.SKIN[1], own = P.OWN_BOTTOM.includes(a.top) || a.top === 35, bare = own ? a.top === 9 || a.top === 10 || a.top === 35 : a.bot === 2 || a.bot === 4 || a.bot === 5 || a.top === 13;
    const L = own ? (bare ? skinL : a.topC) : a.legsC, S = a.shoesC;
    if (kind === 'cross') { R(x - 7, waist, 14, 3, L); R(x - 7, waist + 2, 14, 1, shade(L, .8)); R(x - 8, waist + 1, 2, 2, S); R(x + 6, waist + 1, 2, 2, S); return; }
    if (kind === 'sit') { R(x - 4, waist, 3, 4, L); R(x + 1, waist, 3, 4, L); R(x - 5, waist + 4, 4, 2, S); R(x + 1, waist + 4, 4, 2, S); return; }
    let l = 0, r = 0;
    if (kind === 'walk') { const f = Math.floor(t * 4) % 2; l = f ? -1 : 0; r = f ? 0 : -1; }
    if (kind === 'jog') { const f = Math.floor(t * 8) % 2; l = f ? -2 : 0; r = f ? 0 : -2; }
    R(x - 4, waist, 3, 5 + l, L); R(x + 1, waist, 3, 5 + r, L);
    R(x - 4, waist + 5 + l, 3, 1, S); R(x - 5, waist + 5 + l, 1, 1, S); R(x + 1, waist + 5 + r, 3, 1, S); R(x + 4, waist + 5 + r, 1, 1, S);
    R(x - 1, waist, 2, 2, L);
    if (bare && !own) { R(x - 4, waist + 2, 3, 3 + l, skinL); R(x + 1, waist + 2, 3, 3 + r, skinL); }
    if (!own && a.bot === 7) { R(x - 5, waist + 2, 1, 2, shade(L, .75)); R(x + 4, waist + 2, 1, 2, shade(L, .75)); }
    if (!own && a.bot === 1) { R(x - 4, waist + 4 + l, 3, 1, shade(L, 1.35)); R(x + 1, waist + 4 + r, 3, 1, shade(L, 1.35)); }
  };
  const hang = (x, waist, dy = [0, 0]) => [[x - 6, waist - 7 + dy[0], 2, 5, 's'], [x - 6, waist - 2 + dy[0], 2, 2, 'k'], [x + 4, waist - 7 + dy[1], 2, 5, 's'], [x + 4, waist - 2 + dy[1], 2, 2, 'k']];

  // y is the floor for standing poses, the seat for sitting poses and the desk top for desk poses.
  P.avatar = (gc, x, y, a, pose, t, extra = {}) => {
    g = gc; a = P.withFx(a); if (a.fx) fxAura(x, y, a, t); if (pose === 'meditate') a = { ...a, _cross: 1 };
    const blink = (t % 4.3) < 0.14;
    let waist, arms, legKind = 'stand', o = { blink };
    switch (pose) {
      case 'walk': case 'jog': {
        const bob = Math.floor(t * (pose === 'jog' ? 8 : 4)) % 2 ? -1 : 0;
        waist = y - 6 + bob; legKind = pose; const f = Math.floor(t * (pose === 'jog' ? 8 : 4)) % 2;
        arms = hang(x, waist, f ? [-1, 1] : [1, -1]); o.smile = true;
        if (extra.bags) { legs(x, waist, a, legKind, t); torso(x, waist, a, arms); head(x, waist - 17, a, o); const [c1, c2] = extra.bags; R(x - 9, waist + (f ? -1 : 1), 5, 6, c1); R(x - 8, waist - 1 + (f ? -1 : 1), 3, 1, shade(c1, .7)); R(x + 4, waist + (f ? 1 : -1), 5, 6, c2); R(x + 5, waist - 1 + (f ? 1 : -1), 3, 1, shade(c2, .7)); return; }
        break;
      }
      case 'lift': {
        waist = y - 6;
        const p = (1 - Math.cos(t * 2.4)) / 2, by = Math.round(waist - 9 - p * 11);
        o.open = p > .85; o.closed = p > .85;
        legs(x, waist, a, 'stand', t); torso(x, waist, a, []); head(x, waist - 17, a, o);
        drawArms(a, [[x - 7, by, 2, waist - 5 - by, 's'], [x + 5, by, 2, waist - 5 - by, 's'], [x - 7, by - 1, 2, 2, 'k'], [x + 5, by - 1, 2, 2, 'k']]);
        R(x - 14, by, 28, 1, '#c9ccd6'); R(x - 14, by - 3, 2, 7, '#2a2b33'); R(x + 12, by - 3, 2, 7, '#2a2b33'); R(x - 16, by - 2, 2, 5, '#3c3e49'); R(x + 14, by - 2, 2, 5, '#3c3e49');
        return;
      }
      case 'mop': {
        const ph = extra.ph || 0, bob = Math.floor(t * 4 + ph) % 2, sw = Math.round(Math.sin(t * 3 + ph) * 4);
        waist = y - 6 - bob; legs(x, waist, a, 'stand', t);
        torso(x, waist, a, [[x - 6, waist - 7, 2, 4, 's'], [x - 5, waist - 4, 3, 2, 's'], [x + 4, waist - 7, 2, 6, 's'], [x - 3, waist - 5, 2, 2, 'k'], [x + 4, waist - 1, 2, 2, 'k']]);
        head(x, waist - 17, a, { smile: true, closed: bob && Math.floor(t + ph) % 3 === 0 });
        line(x - 2, waist - 6, x + 9 + sw, y - 1, extra.broom ? '#8a5a3b' : '#c9ccd6');
        R(x + 6 + sw, y - 1, 7, 2, extra.broom ? '#c9a24a' : '#7fb7d8');
        return;
      }
      case 'guitar': {
        const ph = extra.ph || 0, st = Math.floor(t * 6 + ph) % 2;
        waist = y - 6; legs(x, waist, a, 'stand', t);
        torso(x, waist, a, [[x - 6, waist - 7, 2, 3, 's'], [x - 8, waist - 7, 2, 2, 's'], [x + 4, waist - 7, 2, 5, 's']]);
        head(x, waist - 17, a, { smile: true, closed: Math.floor(t * .7 + ph) % 3 === 0 });
        line(x - 10, waist - 10, x, waist - 4, '#5a3a24'); R(x - 12, waist - 11, 3, 2, '#3a2618');
        R(x - 1, waist - 6, 7, 5, '#c97a3a'); R(x, waist - 7, 5, 7, '#c97a3a'); R(x + 1, waist - 5, 2, 2, '#3a2618');
        R(x - 9, waist - 10, 2, 2, P.SKIN[a.skin]); R(x + 3 + st, waist - 4 - st, 2, 2, P.SKIN[a.skin]);
        return;
      }
      case 'water': {
        waist = y - 6; legs(x, waist, a, 'stand', t);
        torso(x, waist, a, [[x - 6, waist - 7, 2, 5, 's'], [x - 6, waist - 2, 2, 2, 'k'], [x + 4, waist - 7, 6, 2, 's'], [x + 9, waist - 7, 2, 2, 'k']]);
        head(x, waist - 17, a, { smile: true, down: true, blink });
        R(x + 10, waist - 8, 6, 5, '#4fa07a'); R(x + 16, waist - 9, 3, 1, '#4fa07a'); R(x + 18, waist - 10, 1, 1, '#4fa07a');
        for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; R(x + 19 + Math.round(k * 2), waist - 9 + Math.round(k * 14), 1, 1, '#9fd6f5'); }
        return;
      }
      case 'hold': case 'binoc': case 'push': {
        waist = y - 6; legs(x, waist, a, 'stand', t);
        if (pose === 'binoc') { torso(x, waist, a, [[x - 6, waist - 7, 2, 3, 's'], [x + 4, waist - 7, 2, 3, 's'], [x - 5, waist - 12, 2, 6, 's'], [x + 3, waist - 12, 2, 6, 's']]); head(x, waist - 17, a, {}); R(x - 4, waist - 13, 3, 3, '#26252e'); R(x + 1, waist - 13, 3, 3, '#26252e'); R(x - 1, waist - 12, 2, 1, '#26252e'); return; }
        if (pose === 'push') { torso(x, waist, a, [[x - 6, waist - 7, 2, 5, 's'], [x + 4, waist - 7, 2, 5, 's'], [x - 6, waist - 2, 2, 2, 'k'], [x + 4, waist - 2, 2, 2, 'k']]); head(x, waist - 17, a, { smile: true, blink }); return; }
        torso(x, waist, a, [[x - 6, waist - 7, 2, 3, 's'], [x + 4, waist - 7, 2, 3, 's'], [x - 6, waist - 4, 3, 2, 's'], [x + 3, waist - 4, 3, 2, 's']]); head(x, waist - 17, a, { smile: true, down: true, blink });
        const ic = extra.item || '#e8776a'; R(x - 5, waist - 9, 10, 7, ic); R(x - 4, waist - 8, 8, 2, '#f6f1e2'); R(x - 2, waist - 5, 4, 2, shade(ic, .7));
        R(x - 6, waist - 4, 2, 2, P.SKIN[a.skin]); R(x + 4, waist - 4, 2, 2, P.SKIN[a.skin]);
        return;
      }
      case 'back': case 'arcade': {
        waist = y - 6; legs(x, waist, a, 'stand', t);
        if (pose === 'arcade') { const f = Math.floor(t * 6 + (extra.ph || 0)) % 2; torso(x, waist, a, [[x - 6, waist - 7, 2, 4 + f, 's'], [x + 4, waist - 7, 2, 5 - f, 's']]); }
        else torso(x, waist, a, [[x - 6, waist - 7, 2, 6, 's'], [x + 4, waist - 7, 2, 6, 's']]);
        R(x - 4, waist - 7, 8, 7, shade(a.top === 3 ? '#eef0f4' : a.topC, .9));
        head(x, waist - 17, a, { back: true });
        return;
      }
      case 'bowl': {
        waist = y - 6; legs(x, waist, a, 'stand', t);
        const ph = (t + (extra.ph || 0)) % 4, held = ph < 1.6, ang = held ? Math.sin(ph / 1.6 * Math.PI * 1.5) : 0;
        const hx = Math.round(x + 5 + ang * 3), hy = Math.round(waist - 2 - Math.abs(ang) * 3);
        torso(x, waist, a, [[x - 6, waist - 7, 2, 5, 's'], [x - 6, waist - 2, 2, 2, 'k'], [x + 4, waist - 7, 2, 4, 's'], [hx, hy, 2, 2, 'k']]);
        head(x, waist - 17, a, { open: !held && ph < 2.2, smile: held, blink });
        if (held) { R(hx - 1, hy + 1, 4, 4, extra.ballC || '#4f6fd8'); R(hx, hy + 1, 1, 1, '#9fb4ff'); }
        return;
      }
      case 'game': {
        waist = y; legs(x, waist, a, 'sit', t);
        const f = Math.floor(t * 5 + (extra.ph || 0)) % 3, hype = Math.sin(t * .8 + (extra.ph || 0)) > .85;
        torso(x, waist, a, [[x - 6, waist - 7, 2, 4, 's'], [x + 4, waist - 7, 2, 4, 's'], [x - 5, waist - 4 - (hype ? 2 : 0), 3, 2, 's'], [x + 2, waist - 4 - (hype ? 2 : 0), 3, 2, 's']]);
        head(x, waist - 17, a, { open: hype, smile: !hype, blink });
        const cy = waist - 4 - (hype ? 2 : 0);
        R(x - 4, cy, 8, 2, '#2a2b33'); R(x - 3 + (f === 1 ? 1 : 0), cy - 1, 1, 1, P.SKIN[a.skin]); R(x + 2 - (f === 2 ? 1 : 0), cy - 1, 1, 1, P.SKIN[a.skin]); R(x - 1, cy, 2, 1, '#e8776a');
        return;
      }
      case 'dance': {
        const ph = extra.ph || 0, f = Math.floor(t * 4 + ph) % 4;
        waist = y - 6 - (f % 2);
        legs(x, waist, a, f % 2 ? 'walk' : 'stand', t + ph);
        const up = f < 2;
        arms = up ? [[x - 7, waist - 14, 2, 7, 's'], [x - 7, waist - 16, 2, 2, 'k'], [x + 4, waist - 7, 2, 5, 's'], [x + 4, waist - 2, 2, 2, 'k']]
          : [[x - 6, waist - 7, 2, 5, 's'], [x - 6, waist - 2, 2, 2, 'k'], [x + 5, waist - 14, 2, 7, 's'], [x + 5, waist - 16, 2, 2, 'k']];
        torso(x, waist, a, arms); head(x, waist - 17, a, { smile: true, closed: f === 3 });
        return;
      }
      case 'box': {
        waist = y - 6; legs(x, waist, a, 'stand', t);
        const ph = (t * 1.6 + (extra.ph || 0)) % 2, punch = ph > 1.55 && ph < 1.85, glove = '#d4574a';
        torso(x, waist, a, punch ? [[x - 6, waist - 7, 2, 3, 's'], [x + 4, waist - 8, 9, 2, 's']] : [[x - 6, waist - 7, 2, 3, 's'], [x + 4, waist - 7, 2, 3, 's']]);
        head(x, waist - 17, a, { open: punch, blink });
        R(x - 6, waist - 10, 3, 3, glove); if (punch) R(x + 12, waist - 9, 3, 3, glove); else R(x + 3, waist - 10, 3, 3, glove);
        return;
      }
      case 'drive': case 'ride': {
        waist = y;
        const talk = extra.talk && Math.sin(t * 9 + (extra.ph || 0)) > .2 && Math.sin(t * .9 + (extra.ph || 0)) > -.2;
        torso(x, waist, a, pose === 'drive' ? [[x - 6, waist - 7, 2, 4, 's'], [x + 4, waist - 7, 2, 4, 's'], [x - 6, waist - 3, 2, 2, 'k'], [x + 4, waist - 3, 2, 2, 'k']] : [[x - 6, waist - 7, 2, 7, 's'], [x + 4, waist - 7, 2, 7, 's']]);
        head(x, waist - 17, a, { open: talk || extra.sing && Math.floor(t * 3 + (extra.ph || 0)) % 2 === 0, smile: !talk, blink });
        return;
      }
      case 'read': case 'type': case 'draw': case 'eat': case 'chat': case 'cook': case 'clean': case 'brush': {
        waist = y + 2;
        if (pose === 'brush') {
          const ph = (t + (extra.ph || 0)) % 8, wash = ph > 6;
          const bx = Math.round(x + (wash ? 0 : 1 + Math.sin(t * 14) * 1.2));
          arms = wash ? [[x - 6, waist - 7, 2, 3, 's'], [x + 4, waist - 7, 2, 3, 's'], [x - 5, waist - 10, 2, 5, 's'], [x + 3, waist - 10, 2, 5, 's'], [x - 4, waist - 11, 2, 2, 'k'], [x + 2, waist - 11, 2, 2, 'k']]
            : [[x - 6, waist - 7, 2, 6, 's'], [x - 5, waist - 1, 2, 1, 'k'], [x + 4, waist - 7, 2, 2, 's'], [x + 4, waist - 6, 2, 3, 's'], [bx + 2, waist - 9, 2, 2, 'k']];
          torso(x, waist, a, arms); head(x, waist - 17, a, { closed: wash, smile: !wash, blink });
          if (!wash) { R(bx - 1, waist - 9, 4, 1, '#5aa7e8'); R(x - 2, waist - 9, 1, 1, '#ffffff'); R(x + 1, waist - 10, 1, 1, '#ffffff'); }
          else { R(x - 3, waist - 12, 1, 1, '#9fd6f5'); R(x + 3, waist - 13, 1, 1, '#9fd6f5'); }
          return;
        }
        if (pose === 'chat') {
          const ph = extra.ph || 0, turn = Math.sin(t * .9 + ph) > 0, talk = turn && Math.sin(t * 9 + ph) > .1, gest = turn && Math.sin(t * 2.3 + ph) > .5;
          arms = [[x - 6, waist - 7, 2, 6, 's'], [x - 5, waist - 1, 2, 1, 'k'], [x + 4, waist - 7, 2, gest ? 3 : 6, 's'], gest ? [x + 5, waist - 6, 2, 2, 'k'] : [x + 3, waist - 1, 2, 1, 'k']];
          o.open = talk; o.smile = !talk;
        } else if (pose === 'cook') {
          const hx = Math.round(x + 4 + Math.cos(t * 4 + (extra.ph || 0)) * 2), hy = Math.round(waist - 3 + Math.sin(t * 4 + (extra.ph || 0)));
          arms = [[x - 6, waist - 7, 2, 6, 's'], [x - 6, waist - 1, 2, 1, 'k'], [x + 4, waist - 7, 2, 3, 's'], [hx, hy, 2, 2, 'k']];
          o.down = true; o.smile = true; extra.spoon = [hx, hy];
        } else if (pose === 'clean') {
          const ph = extra.ph || 0, bob = Math.floor(t * 4 + ph) % 2;
          waist += bob;
          const hx = Math.round(x + 1 + Math.sin(t * 5 + ph) * 6);
          arms = [[x - 6, waist - 7, 2, 6, 's'], [x - 5, waist - 1, 2, 1, 'k'], [x + 4, waist - 7, 2, 4, 's'], [hx, waist - 1, 2, 1, 'k']];
          o.smile = true; o.closed = bob && Math.floor(t * 2 + ph) % 3 === 0; extra.cloth = [hx, waist];
        } else if (pose === 'read') {
          arms = [[x - 6, waist - 7, 2, 3, 's'], [x + 4, waist - 7, 2, 3, 's'], [x - 6, waist - 4, 3, 2, 's'], [x + 3, waist - 4, 3, 2, 's']];
          o.down = true;
        } else if (pose === 'type') {
          const f = Math.floor(t * 7) % 2;
          arms = [[x - 6, waist - 7, 2, 6, 's'], [x + 4, waist - 7, 2, 6, 's'], [x - 5, waist - 1 - f, 2, 1, 'k'], [x + 3, waist - 2 + f, 2, 1, 'k']];
          o.down = true;
        } else if (pose === 'draw') {
          const hx = Math.round(x + 2 + Math.sin(t * 3.1) * 2), hy = Math.round(waist - 2 + Math.cos(t * 4.7));
          arms = [[x - 6, waist - 7, 2, 6, 's'], [x - 5, waist - 1, 2, 1, 'k'], [x + 4, waist - 7, 2, 4, 's'], [hx, hy, 2, 2, 'k']];
          o.down = true; extra.stylus = [hx, hy];
        } else {
          const p = Math.max(0, Math.sin(t * 1.5)) ** 2, hy = Math.round(waist - 2 - p * 9), hx = Math.round(x + 3 - p * 2);
          arms = [[x - 6, waist - 7, 2, 6, 's'], [x - 5, waist - 1, 2, 1, 'k'], [x + 4, waist - 7, 2, Math.max(2, hy - waist + 8), 's'], [hx, hy, 2, 2, 'k']];
          o.open = p > .7; o.smile = p < .2; extra.fork = [hx, hy];
        }
        torso(x, waist, a, arms); head(x, waist - 17, a, o);
        if (pose === 'read') {
          const bx = x - 6, by = waist - 7;
          R(bx - 1, by, 14, 6, extra.bookC || '#8c3b3b'); R(bx, by, 6, 5, '#f3eddc'); R(bx + 6, by, 6, 5, '#e9e1cb'); R(bx + 5, by, 2, 5, '#cdbf9e');
          for (let i = 0; i < 3; i++) { R(bx + 1, by + 1 + i * 1.4, 4, 1, '#b7ab90'); R(bx + 7, by + 1 + i * 1.4, 4, 1, '#b7ab90'); }
          const ph = t % 7; if (ph < .5) { const px = Math.round(bx + 11 - ph * 20); R(Math.min(px, bx + 11), by - 1, Math.max(1, Math.abs(bx + 6 - px)), 5, '#fbf7ea'); }
          R(bx + 2, by + 4, 2, 2, P.SKIN[a.skin]); R(bx + 8, by + 4, 2, 2, P.SKIN[a.skin]);
        }
        if (extra.spoon) { R(extra.spoon[0] + 1, extra.spoon[1] - 3, 1, 4, '#8a5a3b'); }
        if (extra.cloth) R(extra.cloth[0] - 1, extra.cloth[1] - 1, 4, 2, '#5ac8e0');
        if (extra.stylus) R(extra.stylus[0] + 1, extra.stylus[1] - 3, 1, 3, '#2a2a33');
        if (extra.fork) { R(extra.fork[0] + 1, extra.fork[1] - 3, 1, 3, '#cfd3dc'); R(extra.fork[0], extra.fork[1] - 4, 3, 1, '#cfd3dc'); }
        return;
      }
      case 'watch': {
        waist = y; torso(x, waist, a, [[x - 6, waist - 7, 2, 7, 's'], [x + 4, waist - 7, 2, 7, 's']]); head(x, waist - 17, a, { back: true });
        const p = Math.max(0, Math.sin(t * .9 - 1)) ** 4;
        if (p > .05) { const hy = Math.round(waist - 3 - p * 10); R(x + 6, hy, 2, waist - hy - 2, a.top === 4 ? P.SKIN[a.skin] : a.top === 3 ? '#eef0f4' : a.topC); R(x + 6, hy - 1, 2, 2, P.SKIN[a.skin]); }
        return;
      }
      case 'meditate': {
        waist = y - 2 + Math.round(Math.sin(t * 1.4) * 1.2) - 2;
        legs(x, waist, a, 'cross', t);
        arms = [[x - 6, waist - 7, 2, 5, 's'], [x + 4, waist - 7, 2, 5, 's'], [x - 7, waist - 2, 2, 2, 'k'], [x + 5, waist - 2, 2, 2, 'k']];
        torso(x, waist, a, arms); head(x, waist - 17, a, { closed: true, smile: true });
        if (Math.floor(t * 1.5) % 4 === 0) R(x - 1, waist - 22, 2, 1, 'rgba(255,255,255,.5)');
        return;
      }
      case 'sit': { waist = y; legKind = 'sit'; arms = hang(x, waist).map(r => r); arms[0][0] -= 1; arms[1][0] -= 1; arms[2][0] += 1; arms[3][0] += 1; o.smile = true; break; }
      default: { waist = y - 6; arms = hang(x, waist, [0, Math.round(Math.sin(t * 1.2) * .6)]); o.smile = true; }
    }
    legs(x, waist, a, legKind, t);
    torso(x, waist, a, arms);
    head(x, waist - 17, a, o);
  };
  P.avatarSleep = (gc, x, y, a, t) => {
    g = gc; a = P.withFx(a);
    head(x, y - 10, a, { closed: true });
    const z = (t * .6) % 3;
    for (let i = 0; i < 3; i++) { const k = (z + i) % 3; const zx = x + 8 + k * 5, zy = y - 14 - k * 6, s = 2 + Math.floor(k); g.globalAlpha = 1 - k / 3; R(zx, zy, s + 1, 1, '#e8ecff'); R(zx + s - (s > 2 ? 1 : 0), zy + 1, 1, 1, '#e8ecff'); R(zx, zy + s, s + 1, 1, '#e8ecff'); g.globalAlpha = 1; }
  };
  // One pet, facing right. y is the floor.
  P.petOne = (gc, x, y, l, pose, t) => {
    g = gc; const b = P.breed(l), c = l.c, c2 = l.c2, d = shade(c, .74), ink = '#1b1a24', pat = l.pat || b.pat;
    const big = l.size > 1 ? 1 : 0, small = l.size < 1 ? 1 : 0, cat = l.species === 'cat', bun = l.species === 'rabbit';
    const lie = pose === 'lie', sit = pose === 'sit', step = pose === 'walk' ? Math.floor(t * 6) % 2 : 0, wag = Math.floor(t * (cat ? 1.5 : 6)) % 2;
    const lean = b.body === 'lean' || cat, long = b.body === 'long';
    const W = (long ? 14 : bun ? 8 : 11) + big - small, H = (lean ? 4 : b.body === 'stocky' || b.body === 'fluffy' || b.body === 'curly' ? 6 : 5) + big, LG = lie ? 0 : bun ? 1 : Math.max(2, Math.round(b.leg / 2.4));
    const top = y - LG - H, x0 = x - Math.round(W / 2), xr = x0 + W;
    const base = pat === 'patch' || pat === 'spots' ? c2 : pat === 'saddle' ? c2 : c;
    // tail
    const tx = x0, ty = top + 1;
    if (b.tail === 'curl') { R(tx - 1, ty - 3, 3, 3, base); R(tx, ty - 2, 1, 1, d); } else if (b.tail === 'plume') { R(tx - 3, ty - 2 + wag, 4, 3, base); R(tx - 4, ty - 3 + wag, 2, 2, c2); } else if (b.tail === 'cat') { R(tx - 1, ty - 4 + wag, 1, 6, c); R(tx - 2, ty - 5 + wag, 1, 2, c); } else if (b.tail === 'pom') { R(tx - 1, ty - 1, 1, 2, base); R(tx - 3, ty - 4 + wag, 3, 3, base); } else if (b.tail === 'puff') R(tx - 1, ty + 1, 2, 2, '#fff'); else if (b.tail === 'stub') R(tx - 1, ty, 1, 1, base); else { R(tx - 2, ty - 1 + wag, 3, 1, base); R(tx - 3, ty - 2 + wag, 1, 1, base); }
    // legs, body
    if (LG) for (const [lx, back, st] of [[x0 + 1, 0, step], [x0 + 3, 1, 1 - step], [xr - 5, 1, step], [xr - 3, 0, 1 - step]]) R(lx, y - LG, 2, Math.max(1, LG - (pose === 'walk' ? st : 0)), back ? shade(base, .74) : pat === 'chest' || pat === 'collie' || pat === 'mask2' ? c2 : base);
    R(x0, top, W, H, base); R(x0 + 1, top - 1, W - 2, 1, base); R(x0, top + H - 1, W, 1, shade(base, .8));
    if (b.body === 'fluffy' || b.body === 'curly' || b.body === 'fluffycat') for (let i = 0; i < W; i += 2) { R(x0 + i, top + H - (LG ? 0 : 1), 1, 1, base); R(x0 + i, top - 1, 1, 1, shade(base, 1.15)); }
    if (pat === 'saddle') { R(x0 + 1, top - 1, W - 4, 3, c); } if (pat === 'patch') { R(x0 + 1, top, 3, 3, c); R(x0 + 7, top - 1, 3, 2, c); } if (pat === 'spots') for (let i = 0; i < 5; i++) R(x0 + 1 + (i * 5) % W, top + (i * 2) % H, 1, 1, c); if (pat === 'stripes') for (let i = 0; i < 3; i++) R(x0 + 2 + i * 3, top, 1, 3, d);
    if (pat === 'chest' || pat === 'collie' || pat === 'mask2') { R(xr - 3, top + 2, 3, H - 2, c2); }
    // head
    const hx = xr - 3, hs = 6 + big, hy = top - (lie ? 2 : 5) - (cat ? 0 : 0) - big, hc = pat === 'spots' ? c2 : pat === 'patch' ? c : pat === 'saddle' ? c2 : c;
    if (l.collar) R(hx, hy + hs - 1, 5, 1, l.collar);
    R(hx, hy, hs, hs - 1, hc); R(hx + 1, hy - 1, hs - 2, 1, hc);
    if (pat === 'mask2') { R(hx + 2, hy + 2, hs - 2, hs - 3, c2); } if (pat === 'collie' || pat === 'patch') R(hx + 3, hy - 1, 1, 4, c2); if (pat === 'mask') { R(hx + 2, hy + 3, hs - 2, 2, c2); }
    if (pat === 'saddle') R(hx + 2, hy + 3, hs - 2, 2, c);
    const m = bun || cat ? 0 : Math.max(0, b.muz - 1), mc = pat === 'mask' || pat === 'saddle' ? (pat === 'mask' ? c2 : c) : pat === 'chest' || pat === 'collie' || pat === 'patch' || pat === 'mask2' ? c2 : hc;
    if (m) { R(hx + hs, hy + 2, Math.min(4, m), 3, mc); R(hx + hs + Math.min(4, m) - 1, hy + 2, 1, 1, ink); } else { R(hx + hs - 2, hy + 3, 2, 2, mc); R(hx + hs - 1, hy + 2, 1, 1, cat || bun ? '#e08a9a' : ink); }
    const blink = t % 4.1 < .15; R(hx + 3, hy + 2 + (blink ? 1 : 0), 1, blink ? 1 : 1, cat ? '#7fd06a' : ink); if (b.muz === 1 && !cat && !bun) R(hx + hs - 1, hy + 2, 1, 1, ink);
    if (!cat && !bun && !lie && Math.sin(t) > .2) R(hx + hs, hy + 5, 1, 1, '#e8788a');
    const e = b.ear;
    if (e === 'bat') { R(hx, hy - 4, 2, 4, hc); R(hx + 4, hy - 4, 2, 4, hc); R(hx + 1, hy - 3, 1, 2, '#e8a8a8'); R(hx + 4, hy - 3, 1, 2, '#e8a8a8'); }
    else if (e === 'point' || e === 'cat') { R(hx, hy - 2, 2, 2, hc); R(hx, hy - 3, 1, 1, hc); R(hx + 4, hy - 2, 2, 2, hc); R(hx + 5, hy - 3, 1, 1, hc); }
    else if (e === 'bunny') { R(hx, hy - 7, 2, 7, hc); R(hx + 3, hy - 7, 2, 7, hc); R(hx + 1, hy - 6, 1, 5, '#e8a8b4'); }
    else if (e === 'fold') { R(hx - 1, hy - 1, 2, 2, d); R(hx + 4, hy - 1, 2, 1, d); }
    else R(hx - 1, hy, 2, e === 'long' || e === 'lop' ? 6 : 4, shade(hc, .74));
    if (b.body === 'curly') { R(hx + 1, hy - 3, 4, 2, hc); R(hx + 2, hy - 4, 2, 1, hc); }
  };
  let PETS = [], petsDrawn = false;
  P.pet = (gc, x, y, a, pose, t) => { petsDrawn = true; PETS.forEach((l, i) => P.petOne(gc, x + (x > 130 ? -i * 19 : i * 19), y - (i % 2) * 2, l, pose, t + i * 1.3)); };

  /* ---------- places ---------- */
  const books = (x, y, w, h, seed) => {
    const r = rng(seed), C = ['#8c3b3b', '#3b5f8c', '#3f7a4f', '#b58a2e', '#6b4a8c', '#2f6f73', '#9a5a2e', '#c9b48a', '#5a2e2e', '#334b6b'];
    let bx = x;
    while (bx < x + w - 2) { const bw = 2 + Math.floor(r() * 2.6), bh = h - Math.floor(r() * 4); const c = C[Math.floor(r() * C.length)]; if (bx + bw > x + w) break; if (r() < .08) { bx += 3; continue; } R(bx, y + h - bh, bw, bh, c); R(bx, y + h - bh + 2, bw, 1, shade(c, 1.35)); bx += bw; }
  };
  const plant = (x, y, s = 1, t = 0) => {
    R(x - 4, y - 7, 8, 7, '#b4643b'); R(x - 5, y - 8, 10, 2, '#c9774a');
    const sway = Math.round(Math.sin(t * .8) * .6);
    const L = [[-6, -16, 5, 3], [1, -18, 5, 3], [-3, -22, 4, 3], [2, -13, 5, 2], [-7, -12, 4, 2], [-1, -27, 3, 4]];
    for (const [dx, dy, w, h] of L) R(x + dx + sway, y + dy * s, w, h, '#3f8a4f');
    R(x - 1 + sway, y - 26, 1, 18, '#2e6a3a'); R(x - 5, y - 15, 2, 1, '#6cbf6a'); R(x + 2, y - 17, 2, 1, '#6cbf6a');
  };
  const mug = (x, y, t, c = '#e2e6ee') => { R(x, y - 5, 5, 5, c); R(x + 5, y - 4, 1, 3, c); R(x, y - 5, 5, 1, '#5a3a24'); const s = Math.floor(t * 2) % 3; g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x + 1 + (s === 1 ? 1 : 0), y - 8 - s, 1, 2); g.fillRect(x + 3 - (s === 2 ? 1 : 0), y - 10 + s, 1, 2); };
  const lamp = (x, y, shadeC, on) => { R(x - 3, y - 2, 7, 2, '#b08a3c'); R(x, y - 12, 1, 10, '#b08a3c'); R(x - 5, y - 15, 11, 4, shadeC); R(x - 4, y - 16, 9, 1, shade(shadeC, 1.3)); if (on) glow(x, y - 9, 26, 'rgba(255,214,140,A)', .45); };
  const floorBoards = (y, c) => { R(0, y, P.W, P.H - y, c); for (let i = 0; i < 6; i++) R(0, y + 4 + i * 6, P.W, 1, shade(c, .85)); for (let i = 0; i < 12; i++) R((i * 37 + (i % 2) * 15) % P.W, y + 4 + (i % 6) * 6, 1, 6, shade(c, .85)); };
  const desk = (x0, x1, y, c) => { R(x0, y, x1 - x0, 3, shade(c, 1.2)); R(x0, y + 3, x1 - x0, P.H - y, c); R(x0, y + 3, x1 - x0, 1, shade(c, .7)); R(x0 + 4, y + 8, x1 - x0 - 8, 1, shade(c, .85)); };

  P.PLACES = {
    living: { name: 'Living room', icon: '🛋️', group: 'home', acts: { relax: 'Relax', tv: 'Watch a film', game: 'Gaming', guitar: 'Music practice', music: 'Party & dancing', read: 'Read', meditate: 'Meditate', clean: 'Clean' } },
    kitchen: { name: 'Kitchen', icon: '🍳', group: 'home', acts: { cook: 'Cook', eat: 'Breakfast', clean: 'Clean with music' } },
    bedroom: { name: 'Bedroom', icon: '🛏️', group: 'home', acts: { sleep: 'Sleep', read: 'Read in bed', meditate: 'Meditate', clean: 'Tidy up' } },
    bathroom: { name: 'Bathroom', icon: '🛁', group: 'home', acts: { routine: 'Morning routine', clean: 'Clean' } },
    office: { name: 'Office', icon: '🖥️', group: 'home', acts: { work: 'Work', code: 'Code', art: 'Art', animate: 'Animate', clean: 'Tidy up' } },
    garden: { name: 'Garden', icon: '🌷', group: 'home', acts: { relax: 'Relax', garden: 'Gardening', bbq: 'Barbecue', clean: 'Sweep up' } },
    fliving: { name: 'Living room', icon: '🛋️', group: 'friends', visit: 1, acts: { relax: 'Hang out', tv: 'Watch a film', game: 'Gaming', music: 'Party', guitar: 'Jam session', clean: 'Help tidy' } },
    fgarden: { name: 'Garden', icon: '🌷', group: 'friends', visit: 1, acts: { relax: 'Hang out', bbq: 'Barbecue', garden: 'Help in the garden', clean: 'Help tidy' } },
    park: { name: 'Park', icon: '🌳', group: 'out', acts: { walk: 'Walk', dog: 'Walk the dog', jog: 'Run', picnic: 'Picnic', meditate: 'Meditate' } },
    hills: { name: 'Hills', icon: '⛰️', group: 'out', acts: { hike: 'Hike', dog: 'Walk the dog', picnic: 'Picnic', meditate: 'Meditate' } },
    forest: { name: 'Forest', icon: '🌲', group: 'out', acts: { walk: 'Woodland walk', dog: 'Walk the dog', picnic: 'Picnic', meditate: 'Forest bathing' } },
    beach: { name: 'Beach', icon: '🏖️', group: 'out', acts: { relax: 'Sunbathe', walk: 'Stroll', swim: 'Swim', meditate: 'Meditate' } },
    library: { name: 'Library', icon: '📚', group: 'leisure', acts: { read: 'Study', write: 'Write' } },
    museum: { name: 'Museum', icon: '🏛️', group: 'leisure', acts: { look: 'Explore', write: 'Sketch & take notes' } },
    reserve: { name: 'Nature reserve', icon: '🦌', group: 'leisure', acts: { binoc: 'Wildlife watching', walk: 'Walk the trails' } },
    mall: { name: 'Shopping centre', icon: '🛍️', group: 'shops', acts: { shop: 'Shopping' } },
    supermarket: { name: 'Supermarket', icon: '🛒', group: 'shops', acts: { push: 'Food shop' } },
    clothes: { name: 'Clothes shop', icon: '👕', group: 'shops', acts: { tryon: 'Try things on', shop: 'Browse' } },
    toyshop: { name: 'Toys & games', icon: '🧸', group: 'shops', acts: { hold: 'Browse', game: 'Try a demo' } },
    city: { name: 'City', icon: '🏙️', group: 'urban', acts: { walk: 'Explore', shop: 'Shopping' } },
    town: { name: 'Town', icon: '🏘️', group: 'urban', acts: { walk: 'Stroll', shop: 'Errands' } },
    suburb: { name: 'Suburb', icon: '🏡', group: 'urban', acts: { walk: 'Walk', dog: 'Walk the dog', jog: 'Run' } },
    workplace: { name: 'Workplace', icon: '💼', group: 'urban', acts: { type: 'Work', code: 'Code', chat: 'Meeting' } },
    car: { name: 'Car', icon: '🚗', group: 'urban', acts: { drive: 'Drive', sing: 'Car karaoke' } },
    cinema: { name: 'Cinema', icon: '🎬', group: 'fun', acts: { watch: 'Watch a film' } },
    restaurant: { name: 'Restaurant', icon: '🍽️', group: 'fun', acts: { eat: 'Eat', date: 'Date night', chat: 'Dinner with friends' } },
    cafe: { name: 'Café', icon: '☕', group: 'fun', acts: { chat: 'Catch up', read: 'Read', type: 'Work' } },
    bowling: { name: 'Bowling', icon: '🎳', group: 'fun', acts: { bowl: 'Bowl' } },
    arcade: { name: 'Arcade', icon: '🕹️', group: 'fun', acts: { arcade: 'Play' } },
    gym: { name: 'Gym', icon: '🏋️', group: 'fun', acts: { lift: 'Lift', jog: 'Treadmill', box: 'Boxing', meditate: 'Stretch' } }
  };
  P.GROUPS = [['home', 'My home'], ['friends', "Friends' homes"], ['out', 'Outdoors'], ['leisure', 'Days out'], ['shops', 'Shopping'], ['urban', 'Out and about'], ['fun', 'Going out']];
  // Places from older versions of the app
  P.ALIAS = { home: 'living', studio: 'office' };
  P.ACT_ALIAS = { office: { type: 'work', chat: 'work', draw: 'art' }, living: { sleep: 'relax' } };
  const POSE = { relax: 'sit', read: 'read', meditate: 'meditate', sleep: 'sleep', write: 'draw', type: 'type', code: 'type', work: 'type', art: 'draw', animate: 'draw', draw: 'draw', lift: 'lift', jog: 'jog', walk: 'walk', dog: 'walk', hike: 'walk', watch: 'watch', eat: 'eat', date: 'eat', chat: 'chat', game: 'game', tv: 'sit', music: 'dance', cook: 'cook', clean: 'mop', box: 'box', swim: 'swim', drive: 'drive', sing: 'drive', guitar: 'guitar', routine: 'brush', garden: 'water', bbq: 'cook', picnic: 'sit', look: 'back', binoc: 'binoc', shop: 'walk', push: 'push', tryon: 'stand', hold: 'hold', bowl: 'bowl', arcade: 'arcade' };
  // Draw the avatar and up to three companions at the scene's slots. slot = [x, y, pose?]
  const party = (people, slots, pose, t, extra = {}) => {
    people.forEach((look, i) => { const sl = slots[i]; if (!sl) return; P.avatar(g, sl[0], sl[1], look, sl[2] || (i ? extra.crewPose || pose : pose), t, { ...extra, ph: i * 1.9 }); });
  };
  const notes = (x, y, t, c = '#f4c95d') => { for (let i = 0; i < 3; i++) { const k = ((t * .7 + i / 3) % 1), nx = x + Math.round(Math.sin(k * 6 + i) * 4) + i * 3, ny = Math.round(y - k * 22); g.globalAlpha = 1 - k; R(nx, ny, 2, 2, c); R(nx + 1, ny - 4, 1, 4, c); R(nx + 2, ny - 4, 2, 1, c); g.globalAlpha = 1; } };
  const hearts = (x, y, t) => { for (let i = 0; i < 2; i++) { const k = ((t * .45 + i / 2) % 1), hx = x + Math.round(Math.sin(k * 5 + i * 2) * 3), hy = Math.round(y - k * 18); g.globalAlpha = 1 - k; R(hx, hy, 2, 2, '#e8607a'); R(hx + 3, hy, 2, 2, '#e8607a'); R(hx, hy + 1, 5, 2, '#e8607a'); R(hx + 1, hy + 3, 3, 1, '#e8607a'); R(hx + 2, hy + 4, 1, 1, '#e8607a'); g.globalAlpha = 1; } };
  // Everyone mops along to music. Used for "clean" in any room.
  const cleanUp = (all, t, ys = 100, broom) => { party(all, [[96, ys], [70, ys], [122, ys], [146, ys]], 'mop', t, { broom }); R(150, ys - 6, 6, 5, '#2a2b33'); R(151, ys - 5, 4, 3, '#5aa7e8'); notes(153, ys - 10, t); };
  const tree = (x, y, s, nf, c1 = '#3f8a4f', c2 = '#5aa65a') => { R(x - 2, y - 14 * s, 4, 14 * s, '#6b4a33'); const c = mix(c1, '#16301f', nf * .7), cc = mix(c2, '#1d3a26', nf * .7); R(x - 12 * s, y - 30 * s, 24 * s, 16 * s, c); R(x - 9 * s, y - 36 * s, 18 * s, 6 * s, c); R(x - 8 * s, y - 32 * s, 8 * s, 5 * s, cc); };
  const pine = (x, y, s, c) => { R(x - 1, y - 6 * s, 3, 6 * s, '#4a3424'); for (let i = 0; i < 4; i++) { const w = Math.round((14 - i * 3) * s), hh = Math.round(7 * s); R(x - w / 2, y - 6 * s - (i + 1) * hh * .8, w, hh, c); } };
  const clouds = (t, h, nf, n = 4, top = 8) => { for (let i = 0; i < n; i++) { const cx = ((i * 61 + t * (2 + i)) % (P.W + 40)) - 20, cy = top + i * 7; const c = mix('#ffffff', P.skyAt(h)[0], .25 + nf * .5); R(cx, cy, 18, 3, c); R(cx + 4, cy - 2, 9, 2, c); } };
  const pals = [
    { wall: '#c9d6c3', wall2: '#bfcdb8', sofa: '#8a4f6b', sofa2: '#9d6280', rug: '#4f6fa8', rug2: '#6a88bf', floor: '#9a7350', fence: '#a0704a', shed: '#5a7f8f', fl: ['#e8607a', '#f4c95d', '#b07ee6'] },
    { wall: '#e3c9b5', wall2: '#d8bca6', sofa: '#3f7a6b', sofa2: '#4f8e7e', rug: '#c9a24a', rug2: '#ddb85e', floor: '#6b4a33', fence: '#d8d4cc', shed: '#a8484a', fl: ['#f0a656', '#eef0f4', '#e8776a'] },
    { wall: '#b9c3dd', wall2: '#adb7d2', sofa: '#c97a3a', sofa2: '#d98e4e', rug: '#7a4f8c', rug2: '#90649f', floor: '#b98a5c', fence: '#6b4a33', shed: '#3f8a4f', fl: ['#5aa7e8', '#f4c95d', '#e07bb3'] },
    { wall: '#e8dcc0', wall2: '#ddd0b2', sofa: '#4f5f8f', sofa2: '#6272a3', rug: '#a8484a', rug2: '#bf5f5f', floor: '#8a6446', fence: '#8a8f9e', shed: '#c9a24a', fl: ['#e8607a', '#7cc879', '#f4c95d'] }
  ];
  const myPal = { wall: '#d9c7a8', wall2: '#d2bf9e', sofa: '#4f6f8f', sofa2: '#5f81a3', rug: '#c3593f', rug2: '#d97a55', floor: '#8a6446', fence: '#8a5a3b', shed: '#4f6f8f', fl: ['#e8607a', '#f4c95d', '#eef0f4'] };
  const palFor = id => { if (!id) return myPal; let hsh = 0; for (const c of id) hsh = (hsh * 31 + c.charCodeAt(0)) | 0; return pals[Math.abs(hsh) % pals.length]; };

  const S = {};
  S.living = (t, h, a, act, crew, opt = {}) => {
    const nf = P.night(h), all = [a, ...crew], pl = opt.pal || myPal;
    R(0, 0, P.W, 74, pl.wall); for (let i = 0; i < P.W; i += 8) R(i, 0, 3, 74, pl.wall2);
    R(0, 66, P.W, 8, shade(pl.wall, .8)); R(0, 66, P.W, 1, shade(pl.wall, .9));
    window_(18, 12, 44, 34, h, t);
    R(14, 10, 52, 3, '#8c3b3b'); R(12, 10, 4, 42, '#a8484a'); R(64, 10, 4, 42, '#a8484a');
    R(150, 10, 34, 56, '#6b4a33'); for (let i = 0; i < 3; i++) { R(152, 12 + i * 18, 30, 15, '#4b3423'); books(153, 13 + i * 18, 28, 14, 31 + i + (opt.pal ? 7 : 0)); }
    if (opt.pal) { R(84, 18, 26, 18, '#c9a24a'); R(86, 20, 22, 14, pl.rug2); R(90, 26, 14, 6, pl.sofa2); }
    floorBoards(74, pl.floor);
    R(56, 86, 90, 14, pl.rug); R(60, 88, 82, 10, pl.rug2); R(64, 91, 74, 4, pl.rug);
    const sx = 74, sw = 70;
    R(sx, 50, sw, 22, pl.sofa); R(sx + 2, 52, sw - 4, 4, pl.sofa2);
    R(sx - 6, 58, 8, 20, shade(pl.sofa, .9)); R(sx + sw - 2, 58, 8, 20, shade(pl.sofa, .9));
    R(sx, 66, sw, 12, pl.sofa2);
    const seats = [[108, 68], [88, 68], [128, 68], [58, 99, 'meditate']];
    if (act === 'music' || act === 'guitar' || act === 'clean') {
      R(sx, 77, sw, 3, shade(pl.sofa, .8));
      if (act === 'clean') cleanUp(all, t);
      else if (act === 'guitar') { party(all, [[100, 100], [76, 100], [124, 100], [146, 100]], 'guitar', t); notes(118, 78, t, '#b07ee6'); R(30, 84, 6, 16, '#2a2b33'); R(26, 80, 14, 4, '#2a2b33'); R(28, 78, 10, 2, '#eef0f4'); }
      else {
        R(26, 70, 12, 22, '#2a2b33'); R(28, 73, 8, 8, '#454756'); R(30, 75, 4, 4, '#1b1b22'); R(28, 83, 8, 8, '#454756'); R(30, 85, 4, 4, '#1b1b22'); notes(32, 66, t, '#e07bb3');
        party(all, [[100, 100], [78, 100], [122, 100], [144, 100]], 'dance', t);
        const disco = Math.floor(t * 3) % 3; glow(60 + disco * 40, 30, 50, ['rgba(255,120,200,A)', 'rgba(120,200,255,A)', 'rgba(255,220,120,A)'][disco], .18);
      }
    } else {
      const pose = act === 'meditate' ? 'meditate' : act === 'game' ? 'game' : 'sit';
      if (pose === 'meditate') party(all, [[108, 66], [84, 66], [132, 66]], 'meditate', t);
      else party(all, seats, pose, t);
      if (act === 'read') { const bx = 102, by = 59; R(bx - 1, by, 14, 6, '#3b5f8c'); R(bx, by, 6, 5, '#f3eddc'); R(bx + 6, by, 6, 5, '#e9e1cb'); R(bx + 2, by + 4, 2, 2, P.SKIN[a.skin]); R(bx + 8, by + 4, 2, 2, P.SKIN[a.skin]); }
      R(sx, 77, sw, 3, shade(pl.sofa, .8)); R(sx + 2, 80, 3, 3, '#2a2a2a'); R(sx + sw - 5, 80, 3, 3, '#2a2a2a');
    }
    plant(30, 84, 1, t);
    if (!opt.pal) P.pet(g, 42, 104, a, 'lie', t);
    lamp(162, 74, '#e8c06a', nf > .2);
    if (act === 'game' || act === 'tv') {
      const fl = ['rgba(120,170,255,A)', 'rgba(255,140,120,A)', 'rgba(140,255,170,A)'][Math.floor(t * (act === 'game' ? 3 : .5)) % 3];
      dim(Math.max(nf, .35), .45); glow(108, 60, 70, fl, .3);
      R(74, 96, 64, 12, '#16171c'); R(78, 94, 56, 2, '#22232a'); R(104, 92, 4, 4, '#16171c');
      if (act === 'game') { R(140, 101, 14, 5, '#e8e8ee'); R(142, 102, 2, 1, '#5aa7e8'); }
      else { R(40, 98, 10, 8, '#f6f1e2'); R(41, 98, 2, 8, '#d4574a'); R(45, 98, 2, 8, '#d4574a'); R(40, 96, 10, 2, '#f8e6a8'); }
    } else { dim(nf); if (nf > .2) glow(162, 62, 40, 'rgba(255,205,130,A)', .35 * nf); }
  };
  S.fliving = (t, h, a, act, crew, opt) => S.living(t, h, a, act, crew, { pal: palFor(opt.hostId) });
  S.bedroom = (t, h, a, act, crew) => {
    const nf = act === 'sleep' ? Math.max(P.night(h), .6) : P.night(h), all = [a, ...crew];
    R(0, 0, P.W, P.H, '#5b5480'); for (let i = 0; i < P.W; i += 12) R(i, 0, 1, 74, '#655d8c');
    window_(124, 14, 40, 30, h, t, '#cfc3e0');
    R(170, 22, 18, 52, '#8a6446'); R(172, 24, 6, 48, '#9a7350'); R(180, 24, 6, 48, '#9a7350'); R(177, 44, 1, 4, '#c9a24a'); R(179, 44, 1, 4, '#c9a24a');
    floorBoards(74, '#7a5a40');
    R(84, 88, 60, 14, '#7f83ea'); R(88, 90, 52, 10, '#9a9df0');
    R(14, 54, 104, 4, '#6b4a33'); R(14, 40, 6, 36, '#6b4a33'); R(112, 54, 6, 22, '#6b4a33');
    R(20, 58, 96, 12, '#f0ece4'); R(24, 52, 22, 8, '#ffffff'); R(24, 59, 22, 1, '#d8d4cc');
    if (crew.length) { R(50, 52, 22, 8, '#ffffff'); R(50, 59, 22, 1, '#d8d4cc'); }
    if (act === 'read') { P.avatar(g, 35, 56, a, 'read', t, { bookC: '#3b5f8c' }); if (crew[0]) P.avatar(g, 61, 56, crew[0], 'read', t + 2, { bookC: '#8c3b3b' }); }
    R(20, 62, 96, 8, '#5b6fc0'); R(20, 62, 96, 2, '#7488d6'); R(38, 56, 78, 14, act === 'read' ? 'rgba(0,0,0,0)' : '#5b6fc0');
    if (act !== 'read') { R(38, 56, 78, 2, '#7488d6'); for (let i = 0; i < 7; i++) R(42 + i * 11, 60, 6, 1, '#4b5ea8'); }
    if (act === 'sleep') { if (crew.length) { head(61, 52, crew[0], { closed: true }); R(52, 60, 22, 2, '#7488d6'); } P.avatarSleep(g, 35, 62, a, t); }
    R(128, 62, 14, 12, '#7a5a40'); lamp(135, 62, '#e0b46a', nf > .2 || act === 'read');
    if (act === 'clean') cleanUp(all, t, 104);
    else if (act === 'meditate') party(all, [[114, 94], [92, 94], [136, 94]], 'meditate', t);
    else P.pet(g, 160, 96, a, 'lie', t);
    dim(nf, .5); if (nf > .2 || act === 'read') glow(135, 54, 30, 'rgba(255,200,120,A)', .4);
  };
  S.bathroom = (t, h, a, act, crew) => {
    const nf = P.night(h), all = [a, ...crew];
    R(0, 0, P.W, 80, '#eef3f2'); for (let y = 0; y < 80; y += 8) for (let x = (y / 8 % 2) * 4; x < P.W; x += 8) R(x, y, 7, 7, '#e2ecea');
    R(0, 40, P.W, 2, '#4fc1b0');
    window_(12, 10, 24, 22, h, t, '#eef3f2'); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(12, 10, 24, 22);
    // shower and bath
    R(148, 4, 2, 76, '#9aa3b5'); R(150, 8, 40, 2, '#9aa3b5'); R(152, 10, 30, 66, '#7fc4d8'); for (let i = 0; i < 6; i++) R(154 + i * 5, 10, 1, 66, '#6ab0c4');
    R(146, 70, 46, 12, '#ffffff'); R(146, 70, 46, 2, '#e2e6ee');
    // towels
    R(40, 30, 22, 2, '#9aa3b5'); R(42, 32, 8, 18, '#e8776a'); R(52, 32, 8, 14, '#5aa7e8');
    // mirror over the sink
    R(78, 8, 40, 30, '#9aa3b5'); R(80, 10, 36, 26, '#c9e6ef'); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(84, 10); g.lineTo(92, 10); g.lineTo(82, 30); g.lineTo(80, 30); g.fill();
    floorBoards(80, '#b9c3cc');
    if (act === 'clean') { cleanUp(all, t, 102); R(70, 80, 56, 3, '#ffffff'); }
    else {
      party(all, [[98, 80], [72, 80], [124, 80]], 'brush', t);
      desk(60, 140, 82, '#ffffff'); R(92, 82, 14, 3, '#dfe8ea'); R(97, 79, 4, 3, '#cfd3dc');
      R(64, 76, 4, 6, '#7cc879'); R(130, 77, 5, 5, '#f4c95d'); R(131, 75, 3, 2, '#e8776a');
      for (let i = 0; i < 4; i++) { const k = (t * .3 + i / 4) % 1; g.fillStyle = `rgba(255,255,255,${.35 * (1 - k)})`; g.fillRect(160 + i * 6, 60 - k * 40, 4, 4); }
    }
    plant(20, 80, .9, t);
    dim(nf, .25); if (nf > .2) glow(98, 6, 50, 'rgba(255,245,220,A)', .3);
  };
  S.garden = (t, h, a, act, crew, opt = {}) => {
    const nf = P.night(h), all = [a, ...crew], pl = opt.pal || myPal;
    sky(0, 0, P.W, 56, h, t); clouds(t, h, nf, 3);
    tree(26, 50, 1.1, nf); tree(170, 52, .9, nf);
    R(0, 40, P.W, 26, shade(pl.fence, nf > .4 ? .55 : 1)); for (let x = 0; x < P.W; x += 8) { R(x, 38, 6, 28, shade(pl.fence, nf > .4 ? .5 : .9)); R(x + 1, 37, 4, 1, shade(pl.fence, nf > .4 ? .5 : .9)); }
    // shed
    R(140, 30, 40, 36, shade(pl.shed, nf > .4 ? .6 : 1)); R(136, 26, 48, 6, '#5a3a26'); R(152, 42, 14, 24, shade(pl.shed, .75)); R(144, 36, 6, 6, '#c9e6ef');
    R(0, 64, P.W, 44, mix('#6cb85a', '#1f3a2c', nf * .7)); for (let i = 0; i < 40; i++) R((i * 47) % P.W, 68 + (i * 13) % 38, 1, 2, mix('#4f9a45', '#1a3024', nf * .7));
    // flower bed
    R(0, 64, 60, 8, '#6b4a33'); for (let i = 0; i < 10; i++) { const fx = 4 + i * 6, fy = 62 - (i % 3) * 2; R(fx, fy, 1, 6, '#3f8a4f'); R(fx - 1, fy - 2, 3, 3, pl.fl[i % 3]); }
    // patio
    R(70, 84, 112, 24, mix('#c9bfae', '#4a4a50', nf * .6)); for (let i = 0; i < 5; i++) R(70 + i * 24, 84, 1, 24, mix('#b0a694', '#3a3a40', nf * .6)); R(70, 96, 112, 1, mix('#b0a694', '#3a3a40', nf * .6));
    if (act === 'bbq') {
      party(all, [[96, 80], [126, 98, 'chat'], [146, 98, 'chat']], 'cook', t);
      R(80, 82, 34, 4, '#2a2b33'); R(82, 86, 30, 8, '#3c3e49'); R(84, 94, 2, 12, '#2a2b33'); R(108, 94, 2, 12, '#2a2b33');
      for (let i = 0; i < 4; i++) R(86 + i * 7, 80, 5, 2, ['#8a3b2b', '#c97a3a', '#7cc879', '#8a3b2b'][i]);
      for (let i = 0; i < 3; i++) { const k = (t * .6 + i / 3) % 1; g.fillStyle = `rgba(220,220,230,${.5 * (1 - k)})`; g.fillRect(90 + i * 8 + Math.sin(k * 6) * 2, 74 - k * 24, 3, 3); }
      if (nf > .3) glow(97, 80, 24, 'rgba(255,150,80,A)', .4);
    } else if (act === 'garden') {
      party(all, [[40, 98], [100, 100], [124, 100]], 'water', t);
    } else if (act === 'clean') cleanUp(all, t, 102, true);
    else {
      // parasol, table and chairs
      R(118, 54, 1, 34, '#eef0f4'); R(100, 52, 38, 3, '#e8776a'); R(104, 49, 30, 3, '#f4e8d0');
      party(all, [[100, 92, 'sit'], [138, 92, 'sit'], [86, 92, 'sit'], [152, 92, 'sit']], 'sit', t);
      R(108, 86, 22, 3, '#eef0f4'); R(117, 89, 3, 12, '#cfd3dc'); mug(112, 86, t, '#e8776a'); R(122, 82, 3, 4, 'rgba(220,235,255,.7)');
    }
    if (!opt.pal) P.pet(g, 64, 100, a, act === 'garden' ? 'walk' : 'lie', t);
    // fairy lights at night
    if (nf > .3) for (let i = 0; i < 14; i++) { const lx = 8 + i * 13, ly = 34 + Math.round(Math.sin(i * .7) * 2); R(lx, ly, 2, 2, '#ffe2a0'); glow(lx + 1, ly + 1, 6, 'rgba(255,220,150,A)', .35); }
    dim(nf, .25);
  };
  S.fgarden = (t, h, a, act, crew, opt) => S.garden(t, h, a, act, crew, { pal: palFor(opt.hostId) });
  S.hills = (t, h, a, act, crew) => {
    const nf = P.night(h), all = [a, ...crew];
    sky(0, 0, P.W, 64, h, t); clouds(t, h, nf, 3, 6);
    for (let x = 0; x < P.W; x += 2) { const y1 = 30 + Math.round(Math.abs(Math.sin(x * .02 + 1)) * 14 + Math.sin(x * .09) * 3); R(x, y1, 2, 40, mix('#8e9cc4', '#1a2140', nf * .8)); if (y1 < 36) R(x, y1, 2, 2, mix('#eef0f8', '#5a6080', nf * .6)); }
    for (let x = 0; x < P.W; x += 2) { const y1 = 50 + Math.round(Math.sin(x * .025) * 8 + Math.sin(x * .07) * 2); R(x, y1, 2, 60, mix('#78b06a', '#1f3a2c', nf * .75)); }
    for (let x = 0; x < P.W; x += 2) { const y1 = 68 + Math.round(Math.sin(x * .03 + 2) * 6); R(x, y1, 2, 60, mix('#8cc46a', '#24402e', nf * .75)); }
    // dry-stone wall and sheep
    for (let x = 0; x < P.W; x += 4) R(x, 78 + Math.round(Math.sin(x * .05) * 2), 3, 3, mix('#a8a39a', '#3a3a40', nf * .6));
    for (let i = 0; i < 4; i++) { const sx = 20 + i * 44 + Math.round(Math.sin(t * .2 + i) * 3), sy = 62 + (i % 2) * 6; R(sx, sy, 6, 3, '#f2f0ea'); R(sx + 5, sy - 1, 2, 2, '#2a2622'); R(sx + 1, sy + 3, 1, 1, '#2a2622'); R(sx + 4, sy + 3, 1, 1, '#2a2622'); }
    g.fillStyle = mix('#c9b48a', '#3c3a40', nf * .6); g.beginPath(); g.moveTo(84, 108); g.lineTo(112, 108); g.lineTo(104, 82); g.lineTo(98, 82); g.fill();
    if (act === 'picnic') { R(70, 92, 54, 12, '#d4574a'); for (let i = 0; i < 6; i++) R(70 + i * 9, 92, 4, 12, '#eef0f4'); party(all, [[84, 96], [110, 96], [72, 104], [122, 104]], 'sit', t); R(94, 94, 8, 6, '#a9744a'); }
    else if (act === 'meditate') party(all, [[96, 98], [72, 98], [120, 98]], 'meditate', t);
    else { party(all, [[96, 100], [78, 100], [114, 100], [60, 100]], 'walk', t); if (act === 'hike') all.forEach((p, i) => { const x = [96, 78, 114, 60][i]; R(x + 4, 82, 4, 8, ['#d4574a', '#3f9a6b', '#e2a33b', '#4f6fd8'][i]); }); if (act === 'dog' || a.pet) P.pet(g, 132, 101, a, 'walk', t); }
    if (nf < .5) for (let i = 0; i < 2; i++) { const bx = ((t * 6 + i * 70) % 230) - 20, by = 14 + i * 5; R(bx, by, 1, 1, '#2b3148'); R(bx + 1, by + (Math.floor(t * 5) % 2), 1, 1, '#2b3148'); R(bx + 2, by, 1, 1, '#2b3148'); }
    dim(nf, .2);
  };
  S.forest = (t, h, a, act, crew) => {
    const nf = P.night(h), all = [a, ...crew];
    R(0, 0, P.W, P.H, mix('#2f5a3a', '#0a1410', nf * .7));
    const layers = [['#3c6b46', '#1a2e22', 14, 1.2], ['#2f5a3a', '#122218', 22, 1.6], ['#244a2e', '#0c1a12', 34, 2.2]];
    layers.forEach(([c, cn, gap, s], li) => { for (let x = -10 + li * 7; x < P.W + 10; x += gap) { const col = mix(c, cn, nf * .8); R(x, 0, Math.round(3 * s), 86, mix(col, '#2a1c15', .45)); R(x - 8 * s, 0, 20 * s, 18 + li * 6, col); } });
    if (nf < .5) { g.fillStyle = `rgba(255,240,180,${.1 * (1 - nf * 2)})`; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(40 + i * 50, 0); g.lineTo(54 + i * 50, 0); g.lineTo(80 + i * 50, 108); g.lineTo(60 + i * 50, 108); g.fill(); } }
    R(0, 84, P.W, 24, mix('#4a6b34', '#14200e', nf * .7));
    for (let i = 0; i < 14; i++) { const fx = (i * 29) % P.W; R(fx, 80, 2, 6, mix('#5aa65a', '#1d3a26', nf * .7)); R(fx - 2, 82, 6, 2, mix('#5aa65a', '#1d3a26', nf * .7)); }
    R(30, 98, 4, 3, '#d4574a'); R(31, 101, 2, 2, '#eef0f4'); R(36, 99, 3, 2, '#d4574a'); R(37, 101, 1, 2, '#eef0f4');
    g.fillStyle = mix('#8a6a46', '#2a2018', nf * .6); g.beginPath(); g.moveTo(80, 84); g.lineTo(112, 84); g.lineTo(130, 108); g.lineTo(62, 108); g.fill();
    // a deer passing in the back
    const dx = ((t * 5) % 260) - 30; if (dx > -20 && dx < 210) { R(dx, 70, 10, 5, '#a8744a'); R(dx + 9, 66, 3, 5, '#a8744a'); R(dx + 10, 63, 1, 3, '#6b4a33'); R(dx + 12, 63, 1, 2, '#6b4a33'); R(dx + 1, 75, 1, 5, '#8a5a3b'); R(dx + 8, 75, 1, 5, '#8a5a3b'); }
    if (act === 'picnic') { R(70, 94, 54, 12, '#4f6fd8'); for (let i = 0; i < 6; i++) R(70 + i * 9, 94, 4, 12, '#eef0f4'); party(all, [[84, 98], [110, 98], [72, 106], [122, 106]], 'sit', t); }
    else if (act === 'meditate') party(all, [[96, 100], [72, 100], [120, 100]], 'meditate', t);
    else { party(all, [[96, 102], [78, 102], [114, 102], [60, 102]], 'walk', t); if (act === 'dog' || a.pet) P.pet(g, 132, 103, a, 'walk', t); }
    if (nf > .4) for (let i = 0; i < 10; i++) { const fx = (i * 37 + Math.sin(t + i) * 6) % P.W, fy = 40 + (i * 17) % 40 + Math.sin(t * 1.3 + i) * 4; if ((Math.floor(t * 2) + i) % 3) glow(fx, fy, 5, 'rgba(220,255,140,A)', .7); }
    dim(nf, .25);
  };
  S.museum = (t, h, a, act, crew) => {
    const all = [a, ...crew];
    R(0, 0, P.W, 84, '#e9e2d4'); R(0, 0, P.W, 8, '#d8cfbd'); R(0, 74, P.W, 10, '#cfc5b0');
    for (const cx of [8, 176]) { R(cx, 8, 10, 66, '#f4efe4'); R(cx - 2, 8, 14, 4, '#d8cfbd'); R(cx - 2, 70, 14, 4, '#d8cfbd'); for (let i = 0; i < 3; i++) R(cx + 2 + i * 3, 12, 1, 58, '#e2dacb'); }
    const art = [[26, 16, 30, 22, ['#3b5f8c', '#e9cd5b', '#5aa65a']], [136, 14, 32, 26, ['#b07ee6', '#e8776a', '#f6f1e2']]];
    for (const [x, y, w, hh, c] of art) { R(x - 2, y - 2, w + 4, hh + 4, '#c9a24a'); R(x, y, w, hh, c[0]); R(x, y + hh * .6, w, hh * .4, c[2]); R(x + w * .55, y + 4, 6, 6, c[1]); glow(x + w / 2, y - 4, 22, 'rgba(255,240,200,A)', .3); }
    // dinosaur skeleton on a plinth
    const bone = '#f6f1e2', bx = 96;
    R(bx - 34, 64, 68, 10, '#bfb4a0'); R(bx - 34, 64, 68, 2, '#d8cfbd');
    for (let i = 0; i < 9; i++) R(bx - 22 + i * 5, 40 - Math.round(Math.sin(i * .35) * 4), 3, 3, bone);
    for (let i = 0; i < 7; i++) R(bx - 16 + i * 5, 43, 1, 8 - Math.abs(i - 3), bone);
    R(bx + 22, 30, 12, 7, bone); R(bx + 30, 34, 6, 3, bone); R(bx + 25, 32, 2, 2, '#bfb4a0'); R(bx + 20, 34, 3, 6, bone);
    R(bx - 30, 44, 8, 2, bone); R(bx - 36, 47, 6, 2, bone);
    for (const lx of [-12, 12]) { R(bx + lx, 46, 3, 10, bone); R(bx + lx + 1, 56, 3, 8, bone); }
    floorBoards(84, '#a89a80');
    R(40, 84, 2, 10, '#c9a24a'); R(152, 84, 2, 10, '#c9a24a'); g.strokeStyle = '#a83c3c'; g.lineWidth = 1; g.beginPath(); g.moveTo(41, 85); g.quadraticCurveTo(96, 92, 153, 85); g.stroke();
    if (act === 'write') party(all, [[96, 104, 'hold'], [72, 104, 'back'], [120, 104, 'back']], 'hold', t, { item: '#f6f1e2' });
    else party(all, [[96, 104], [72, 104], [120, 104], [148, 104]], 'back', t);
    glow(96, 0, 80, 'rgba(255,250,235,A)', .2);
  };
  S.reserve = (t, h, a, act, crew) => {
    const nf = P.night(h), all = [a, ...crew];
    sky(0, 0, P.W, 52, h, t); clouds(t, h, nf, 3);
    for (let x = 0; x < P.W; x += 2) R(x, 44 + Math.round(Math.sin(x * .04) * 3), 2, 20, mix('#5c9a6a', '#1d2f3a', nf * .7));
    pine(14, 54, 1.2, mix('#2f6a3f', '#0f2418', nf * .7)); pine(30, 52, .9, mix('#3f7a4f', '#0f2418', nf * .7)); pine(178, 54, 1.1, mix('#2f6a3f', '#0f2418', nf * .7));
    R(0, 54, P.W, 54, mix('#9cc46a', '#24402e', nf * .7));
    for (let i = 0; i < 30; i++) R((i * 43) % P.W, 58 + (i * 11) % 20, 1, 3, mix('#c9d98a', '#2a4030', nf * .7));
    // pond with ducks and reeds
    R(112, 64, 60, 12, mix('#5aa7d8', '#1d3a66', nf * .7)); R(116, 63, 52, 1, mix('#8fcaee', '#2a4a7a', nf * .7));
    for (let i = 0; i < 2; i++) { const dxx = 124 + i * 20 + Math.round(Math.sin(t * .5 + i * 2) * 6); R(dxx, 66, 5, 3, '#8a6446'); R(dxx + 4, 64, 2, 2, '#3f7a4f'); R(dxx + 6, 65, 1, 1, '#f0a656'); }
    for (let i = 0; i < 6; i++) R(108 + i * 2, 58 + (i % 2) * 2, 1, 8, '#6b7a3a');
    // deer grazing
    for (let i = 0; i < 2; i++) { const dx = 44 + i * 26, head = Math.sin(t * .6 + i * 2) > 0; R(dx, 62, 11, 5, '#a8744a'); R(dx + 1, 67, 1, 5, '#8a5a3b'); R(dx + 9, 67, 1, 5, '#8a5a3b'); if (head) { R(dx + 10, 64, 3, 6, '#a8744a'); } else { R(dx + 10, 58, 3, 5, '#a8744a'); R(dx + 11, 55, 1, 3, '#6b4a33'); R(dx + 13, 55, 1, 2, '#6b4a33'); } R(dx - 1, 62, 2, 2, '#f2f0ea'); }
    // birds of prey circling
    const bx = 96 + Math.cos(t * .4) * 40, by = 16 + Math.sin(t * .4) * 6; R(bx, by, 7, 1, '#3a2a20'); R(bx + 3, by - 1, 1, 2, '#3a2a20');
    // wooden hide in front
    R(0, 92, P.W, 16, '#7a5a3b'); for (let x = 0; x < P.W; x += 10) R(x, 92, 1, 16, '#5a3e2c'); R(0, 92, P.W, 2, '#8a6a46');
    R(150, 96, 30, 8, '#f6f1e2'); R(152, 98, 10, 1, '#6b4a33'); R(152, 100, 22, 1, '#6b4a33');
    if (act === 'walk') party(all, [[96, 92], [76, 92], [116, 92]], 'walk', t);
    else party(all, [[96, 92], [72, 92], [120, 92]], 'binoc', t);
    dim(nf, .25);
  };
  S.mall = (t, h, a, act, crew) => {
    const all = [a, ...crew];
    R(0, 0, P.W, P.H, '#e6e8ef'); R(0, 0, P.W, 6, '#c9e6ef'); for (let x = 0; x < P.W; x += 16) R(x, 0, 1, 6, '#9aa3b5');
    const shop = (x, y, w, c, sign) => { R(x, y, w, 26, '#f6f6fa'); R(x, y, w, 6, c); R(x + 2, y + 1, w - 4, 1, shade(c, 1.4)); R(x + 3, y + 8, w - 6, 16, '#c9e6ef'); for (let i = 0; i < (w - 10) / 6; i++) R(x + 5 + i * 6, y + 14 + (i % 2) * 2, 4, 8, sign[i % sign.length]); R(x + w / 2 - 1, y + 8, 2, 16, '#9aa3b5'); };
    shop(6, 8, 48, '#e8776a', ['#4f6fd8', '#f4c95d']); shop(60, 8, 48, '#4fc1b0', ['#e07bb3', '#eef0f4']); shop(114, 8, 48, '#b07ee6', ['#7cc879', '#f0a656']); shop(168, 8, 30, '#f4c95d', ['#d4574a']);
    R(0, 34, P.W, 4, '#b9bfcc'); R(0, 38, P.W, 2, '#9aa3b5'); for (let x = 0; x < P.W; x += 6) R(x, 30, 1, 4, '#9aa3b5');
    shop(6, 44, 60, '#3f9a6b', ['#eef0f4', '#e8776a']); shop(130, 44, 62, '#d4574a', ['#f4c95d', '#4f6fd8']);
    // escalator
    g.fillStyle = '#9aa3b5'; g.beginPath(); g.moveTo(72, 74); g.lineTo(84, 74); g.lineTo(122, 38); g.lineTo(110, 38); g.fill(); for (let i = 0; i < 8; i++) { const k = ((t * .5 + i / 8) % 1); R(Math.round(76 + k * 38), Math.round(72 - k * 34), 6, 1, '#cfd3dc'); }
    R(0, 74, P.W, 34, '#d8d4cc'); for (let x = 0; x < P.W; x += 16) for (let y = 74; y < 108; y += 8) R(x + (y / 8 % 2) * 8, y, 8, 8, '#e2ded6');
    plant(18, 98, .9, t); plant(176, 98, .9, t);
    party(all, [[96, 100], [78, 100], [114, 100], [132, 100]], 'walk', t, { bags: ['#e8776a', '#4fc1b0'] });
    glow(96, 0, 80, 'rgba(255,255,255,A)', .25);
  };
  S.supermarket = (t, h, a, act, crew) => {
    const all = [a, ...crew];
    R(0, 0, P.W, P.H, '#eef0f4'); R(0, 0, P.W, 10, '#d6dbe4'); for (let x = 8; x < P.W; x += 40) R(x, 4, 24, 2, '#fffbe8');
    const off = Math.floor(t * 10) % 40;
    for (let x = -off - 40; x < P.W + 40; x += 40) {
      R(x, 16, 38, 60, '#c9ccd6'); for (let r = 0; r < 4; r++) { R(x + 1, 30 + r * 14, 36, 2, '#9aa3b5'); for (let i = 0; i < 6; i++) { const cc = ['#e8776a', '#f4c95d', '#7cc879', '#5aa7e8', '#f0a656', '#e07bb3', '#eef0f4'][(i + r * 2 + Math.abs(Math.floor((x + off) / 40))) % 7]; R(x + 2 + i * 6, 20 + r * 14, 5, 10, cc); R(x + 3 + i * 6, 22 + r * 14, 3, 2, '#ffffff'); } }
      R(x + 10, 10, 18, 6, '#3f9a6b'); R(x + 12, 12, 14, 2, '#eef0f4');
    }
    R(0, 76, P.W, 32, '#e2e6ee'); for (let x = 0; x < P.W; x += 12) R((x - off * .5 + 240) % P.W, 76, 1, 32, '#d6dbe4');
    all.forEach((p, i) => {
      const x = [92, 140, 50, 170][i]; if (x == null) return;
      P.avatar(g, x, 100, p, i ? 'walk' : 'push', t + i);
      if (!i) { R(x + 6, 86, 26, 2, '#9aa3b5'); R(x + 8, 88, 22, 10, 'rgba(154,163,181,.55)'); for (let k = 0; k < 4; k++) R(x + 9 + k * 5, 89, 1, 9, '#9aa3b5'); R(x + 10, 84, 6, 4, '#f4c95d'); R(x + 17, 83, 5, 5, '#7cc879'); R(x + 23, 85, 4, 3, '#e8776a'); R(x + 10, 100, 3, 3, '#2a2b33'); R(x + 26, 100, 3, 3, '#2a2b33'); R(x + 4, 86, 3, 1, '#9aa3b5'); }
    });
  };
  S.clothes = (t, h, a, act, crew) => {
    const all = [a, ...crew];
    R(0, 0, P.W, 80, '#f2e8e4'); R(0, 74, P.W, 6, '#d8cfc8');
    for (const [x, w] of [[6, 56], [130, 56]]) { R(x, 22, w, 2, '#9aa3b5'); for (let i = 0; i < w / 6; i++) { const c = P.CLOTH[(i + x) % P.CLOTH.length]; R(x + 2 + i * 6, 24, 1, 2, '#9aa3b5'); R(x + i * 6, 26, 6, 18, c); R(x + i * 6, 26, 6, 1, shade(c, 1.3)); } R(x + 4, 24, 1, 50, '#9aa3b5'); R(x + w - 5, 24, 1, 50, '#9aa3b5'); }
    for (let i = 0; i < 3; i++) { R(8 + i * 18, 54, 14, 16, ['#2b3148', '#8a5a3b', '#5a7f8f'][i]); R(8 + i * 18, 54, 14, 1, '#eef0f4'); }
    // mirror
    R(78, 8, 36, 66, '#c9a24a'); R(80, 10, 32, 62, '#d8eef4'); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(84, 10); g.lineTo(94, 10); g.lineTo(82, 40); g.lineTo(80, 40); g.fill();
    // mannequin
    R(170, 40, 10, 14, '#e8776a'); R(172, 32, 6, 7, '#eadbc4'); R(174, 54, 2, 20, '#9aa3b5'); R(170, 74, 10, 2, '#9aa3b5');
    floorBoards(80, '#c9b8a8');
    const k = Math.floor(t / 1.8) % 4, outfits = [{ top: a.top, topC: a.topC }, { top: 1, topC: '#e07bb3' }, { top: 2, topC: '#5aa7e8' }, { top: 5, topC: '#e2a33b' }];
    if (act === 'tryon') { const look = { ...a, ...outfits[k] }; P.avatar(g, 96, 102, look, 'stand', t); P.avatar(g, 96, 66, { ...look }, 'stand', t); g.fillStyle = 'rgba(216,238,244,.5)'; g.fillRect(80, 40, 32, 30); crew.forEach((p, i) => P.avatar(g, [66, 128, 150][i], 102, p, 'chat' === 'x' ? 'stand' : 'stand', t + i)); if (crew[0]) R(70, 78, 2, 1, '#f4c95d'); }
    else party(all, [[96, 102], [70, 102], [122, 102], [146, 102]], 'walk', t, { bags: ['#e07bb3', '#2b3148'] });
  };
  S.toyshop = (t, h, a, act, crew) => {
    const all = [a, ...crew];
    R(0, 0, P.W, 80, '#fbe8a8'); for (let x = 0; x < P.W; x += 12) R(x, 0, 6, 80, '#f8df90');
    for (let r = 0; r < 3; r++) { R(0, 24 + r * 18, P.W, 3, '#c97a3a'); for (let i = 0; i < 16; i++) { const c = ['#e8776a', '#5aa7e8', '#7cc879', '#b07ee6', '#f0a656', '#e07bb3'][(i + r) % 6], hh = 8 + ((i * 7 + r) % 3) * 3; R(4 + i * 12, 24 + r * 18 - hh, 10, hh, c); R(5 + i * 12, 24 + r * 18 - hh + 2, 8, 2, '#ffffff'); } }
    // teddy and a game console display
    R(10, 66, 12, 10, '#b7834f'); R(12, 60, 8, 7, '#b7834f'); R(11, 59, 2, 2, '#b7834f'); R(19, 59, 2, 2, '#b7834f'); R(14, 62, 1, 1, '#2a2b33'); R(17, 62, 1, 1, '#2a2b33');
    R(150, 52, 36, 24, '#2a2b33'); R(152, 54, 32, 18, ['#5aa7e8', '#e8776a', '#7cc879'][Math.floor(t) % 3]); R(156 + (Math.floor(t * 4) % 20), 62, 4, 4, '#f4c95d');
    R(0, 76, P.W, 32, '#b9d4ef'); for (let x = 0; x < P.W; x += 16) for (let y = 76; y < 108; y += 8) R(x + (y / 8 % 2) * 8, y, 8, 8, '#a8c6e6');
    if (act === 'game') party(all, [[166, 102], [146, 102], [130, 102]], 'arcade', t);
    else party(all, [[96, 102], [72, 102], [120, 102], [144, 102]], 'hold', t, { item: ['#e8776a', '#5aa7e8', '#7cc879', '#b07ee6'][Math.floor(t / 3) % 4] });
  };
  const street = (t, h, nf, kind, scroll) => {
    sky(0, 0, P.W, 70, h, t); clouds(t, h, nf, 2, 6);
    const off = scroll ? (t * 12) % 240 : 0;
    if (kind === 'city') {
      for (let i = 0; i < 12; i++) { const bx = ((i * 26 - off * .4) % 312 + 312) % 312 - 40, bh = 34 + ((i * 37) % 30); R(bx, 70 - bh, 22, bh, mix('#8a93ad', '#1c2036', nf * .8)); }
      for (let i = 0; i < 9; i++) {
        const bx = ((i * 34 - off) % 306 + 306) % 306 - 40, bh = 48 + ((i * 53) % 22), c = ['#5a6680', '#6b5a7a', '#4f6f8f', '#7a6a5a'][i % 4];
        R(bx, 74 - bh, 30, bh, mix(c, '#141826', nf * .6)); for (let y = 74 - bh + 4; y < 66; y += 6) for (let x = 3; x < 27; x += 6) R(bx + x, y, 3, 3, nf > .4 ? (((x + y + i) % 3) ? '#ffd98a' : '#2a2d3a') : '#b9d4ef');
      }
    } else if (kind === 'town') {
      for (let i = 0; i < 8; i++) {
        const bx = ((i * 40 - off) % 320 + 320) % 320 - 40, c = ['#c97a5a', '#e8d8b0', '#8a9ec4', '#d8a8b8', '#a8c4a0'][i % 5], aw = ['#d4574a', '#3f9a6b', '#4f6fd8', '#e2a33b'][i % 4];
        R(bx, 30, 38, 44, mix(c, '#22263a', nf * .6)); R(bx - 1, 26, 40, 4, mix(shade(c, .7), '#1a1d2a', nf * .6));
        for (let x = 0; x < 3; x++) R(bx + 4 + x * 11, 34, 7, 8, nf > .4 ? '#ffd98a' : '#c9e6ef');
        R(bx + 2, 54, 34, 20, mix('#c9e6ef', '#3a4a6a', nf * .5)); for (let x = 0; x < 6; x++) R(bx + 2 + x * 6, 50, 6, 4, x % 2 ? aw : '#f6f1e2'); R(bx + 4, 46, 28, 3, aw);
      }
      for (let i = 0; i < 20; i++) { const bx = (i * 11 - off * 1) % 220; R(((bx % 220) + 220) % 220 - 10, 22 + Math.round(Math.sin(i) * 2), 3, 3, ['#d4574a', '#f4c95d', '#4f6fd8'][i % 3]); }
    } else {
      for (let i = 0; i < 6; i++) {
        const bx = ((i * 60 - off) % 360 + 360) % 360 - 60, c = ['#c98d6a', '#e8dcc0', '#b9a58c'][i % 3];
        R(bx, 36, 48, 34, mix(c, '#22263a', nf * .6)); g.fillStyle = mix('#7a3f35', '#1a1418', nf * .6); g.beginPath(); g.moveTo(bx - 4, 37); g.lineTo(bx + 24, 20); g.lineTo(bx + 52, 37); g.fill();
        R(bx + 6, 42, 10, 9, nf > .4 ? '#ffd98a' : '#c9e6ef'); R(bx + 32, 42, 10, 9, nf > .4 ? '#ffd98a' : '#c9e6ef'); R(bx + 20, 54, 8, 16, ['#4f6fd8', '#d4574a', '#3f9a6b'][i % 3]);
        R(bx - 6, 62, 60, 8, mix('#3f8a4f', '#16301f', nf * .7)); tree(bx + 54, 70, .55, nf);
        if (i % 2) { R(bx + 2, 74, 22, 7, ['#d4574a', '#5aa7e8'][i % 2 ? 0 : 1]); R(bx + 6, 70, 14, 5, '#9aa3b5'); }
      }
    }
    R(0, 74, P.W, 14, mix('#c9c4ba', '#3a3a44', nf * .6)); for (let x = 0; x < P.W; x += 16) R(((x - off * 1.5) % P.W + P.W) % P.W, 74, 1, 14, mix('#b0aaa0', '#2a2a34', nf * .6));
    R(0, 88, P.W, 20, mix('#55596a', '#22242e', nf * .6)); for (let i = 0; i < 8; i++) R(Math.round(((i * 30 - t * (scroll ? 40 : 0)) % 240 + 240) % 240 - 20), 97, 12, 1, '#e9e4c8');
    // traffic
    const cx = ((t * 50) % 300) - 60; R(cx, 90, 24, 6, kind === 'city' ? '#e2a33b' : '#d4574a'); R(cx + 4, 87, 14, 4, '#c9e6ef'); R(cx + 3, 96, 4, 2, '#1b1b22'); R(cx + 17, 96, 4, 2, '#1b1b22');
    if (kind === 'city') { const bx2 = 240 - ((t * 30) % 320); R(bx2, 98, 40, 9, '#d4574a'); for (let i = 0; i < 5; i++) R(bx2 + 3 + i * 7, 99, 5, 3, '#c9e6ef'); }
    R(30, 50, 2, 24, '#3c3e49'); R(27, 48, 8, 3, '#3c3e49'); if (nf > .3) glow(31, 50, 26, 'rgba(255,220,150,A)', .4 * nf);
  };
  for (const kind of ['city', 'town', 'suburb']) S[kind] = (t, h, a, act, crew) => {
    const nf = P.night(h), all = [a, ...crew], moving = act !== 'stand';
    street(t, h, nf, kind, moving);
    const pose = act === 'jog' ? 'jog' : 'walk';
    party(all, [[96, 86], [78, 86], [114, 86], [60, 86]], pose, t, act === 'shop' ? { bags: ['#e8776a', '#f4c95d'] } : {});
    if (act === 'dog' || a.pet) P.pet(g, all.length > 2 ? 134 : 114 + (all.length > 1 ? 18 : 0), 87, a, 'walk', t);
    dim(nf, .2);
  };
  S.bowling = (t, h, a, act, crew) => {
    const all = [a, ...crew];
    R(0, 0, P.W, P.H, '#1c1830'); for (let i = 0; i < 30; i++) R((i * 37) % P.W, (i * 13) % 30, 1, 1, '#b07ee6');
    R(0, 4, P.W, 10, '#2a2448'); for (let i = 0; i < 4; i++) { R(14 + i * 46, 6, 30, 6, '#14121f'); R(16 + i * 46, 8, 26, 2, ['#e07bb3', '#5aa7e8', '#f4c95d', '#7cc879'][i]); }
    // three lanes in perspective
    for (let l = -1; l <= 1; l++) {
      const topC = 96 + l * 20, botC = 96 + l * 74;
      g.fillStyle = l ? '#b98a5c' : '#d9a86e'; g.beginPath(); g.moveTo(topC - 9, 20); g.lineTo(topC + 9, 20); g.lineTo(botC + 32, 90); g.lineTo(botC - 32, 90); g.fill();
      g.fillStyle = '#2a2b33'; g.beginPath(); g.moveTo(topC + 9, 20); g.lineTo(topC + 11, 20); g.lineTo(botC + 37, 90); g.lineTo(botC + 32, 90); g.fill();
    }
    // pins and the rolling ball in the middle lane
    const ph = t % 4, strike = ph > 2.7;
    for (const [px, py] of [[96, 20], [93, 18], [99, 18], [90, 16], [96, 16], [102, 16]]) { if (strike && ph < 3.6) { R(px + Math.round((px - 96) * (ph - 2.7) * 4), py - Math.round((ph - 2.7) * 8), 2, 3, '#ffffff'); } else { R(px, py, 2, 4, '#ffffff'); R(px, py + 1, 2, 1, '#d4574a'); } }
    if (ph > 1.6 && ph < 2.8) { const k = (ph - 1.6) / 1.2, by = Math.round(86 - k * 64), bs = Math.round(5 - k * 3); R(96 - bs / 2 + 4 - k * 4, by, bs, bs, '#4f6fd8'); }
    if (strike && ph < 3.6) { g.fillStyle = '#f4c95d'; g.font = 'bold 8px monospace'; g.fillText('STRIKE!', 78, 34); }
    R(0, 90, P.W, 18, '#3a2a4a'); for (let x = 0; x < P.W; x += 12) R(x, 90, 6, 18, '#433158');
    R(150, 80, 30, 12, '#2a2448'); for (let i = 0; i < 3; i++) R(154 + i * 9, 76, 6, 6, ['#d4574a', '#7cc879', '#e2a33b'][i]);
    party(all, [[96, 104], [60, 104, 'chat' === '' ? 'stand' : 'stand'], [132, 104, 'stand'], [36, 104, 'stand']], 'bowl', t);
    glow(96, 24, 50, 'rgba(255,240,200,A)', .2);
  };
  S.arcade = (t, h, a, act, crew) => {
    const all = [a, ...crew];
    R(0, 0, P.W, P.H, '#120e22'); for (let i = 0; i < P.W; i += 24) R(i, 0, 12, 108, '#161230');
    R(10, 6, 172, 6, '#1d1838'); const neon = ['#e07bb3', '#5ad8e8', '#f4c95d'][Math.floor(t * 1.5) % 3]; for (let i = 0; i < 18; i++) R(14 + i * 9, 8, 6, 2, i % 2 ? neon : '#b07ee6');
    const cabs = [[36, '#d4574a'], [72, '#4f6fd8'], [108, '#3f9a6b'], [144, '#b07ee6']];
    for (const [x, c] of cabs) {
      R(x - 14, 26, 28, 66, c); R(x - 12, 22, 24, 6, shade(c, 1.3)); R(x - 10, 24, 20, 2, '#ffffff');
      R(x - 11, 32, 22, 18, '#0a0a14'); const tt = Math.floor(t * 4 + x); for (let i = 0; i < 4; i++) R(x - 9 + ((tt + i * 5) % 18), 34 + i * 4, 3, 2, ['#f4c95d', '#7cc879', '#e8776a', '#5ad8e8'][i]); R(x - 9, 46, 18, 2, '#5ad8e8');
      R(x - 13, 52, 26, 6, shade(c, .7)); R(x - 6, 52, 2, 2, '#eef0f4'); R(x + 3, 53, 3, 2, '#f4c95d');
      glow(x, 40, 22, 'rgba(120,220,255,A)', .2);
    }
    // claw machine
    R(168, 30, 24, 60, '#e07bb3'); R(170, 34, 20, 30, 'rgba(200,240,255,.35)'); R(180 + Math.round(Math.sin(t) * 6), 36, 2, 8 + Math.round((Math.sin(t * .7) + 1) * 6), '#cfd3dc'); for (let i = 0; i < 4; i++) R(171 + i * 5, 58, 4, 4, ['#f4c95d', '#7cc879', '#5aa7e8', '#e8776a'][i]);
    R(0, 92, P.W, 16, '#1d1838'); for (let x = 0; x < P.W; x += 8) R(x + ((x / 8) % 2) * 4, 96, 2, 2, '#2a2448');
    all.forEach((p, i) => { const x = [72, 108, 36, 144][i]; if (x) P.avatar(g, x, 104, p, 'arcade', t, { ph: i * 1.3 }); });
  };

  S.kitchen = (t, h, a, act, crew) => {
    const nf = P.night(h), all = [a, ...crew];
    R(0, 0, P.W, 80, '#e9e4da'); for (let y = 30; y < 58; y += 5) for (let x = (y / 5 % 2) * 4; x < P.W; x += 8) R(x, y, 7, 4, '#dfe8ea');
    R(0, 0, P.W, 26, '#7a9e9b'); for (let i = 0; i < 6; i++) { R(4 + i * 31, 2, 28, 22, '#86aca8'); R(16 + i * 31, 12, 4, 2, '#d8c27a'); }
    window_(70, 30, 52, 22, h, t, '#f2f2ee');
    R(160, 16, 30, 64, '#dfe3ea'); R(160, 44, 30, 1, '#b9bfcc'); R(184, 24, 2, 14, '#9aa3b5'); R(184, 48, 2, 14, '#9aa3b5');
    R(0, 56, 160, 4, '#c9b48a'); R(0, 60, 160, 20, '#6f8f8b');
    R(10, 50, 22, 6, '#2b2b34'); R(14, 47, 5, 3, '#3c3e49'); R(24, 47, 5, 3, '#3c3e49'); // hob
    // radio with music
    R(132, 47, 18, 9, '#d4574a'); R(134, 49, 8, 5, '#2a2b33'); R(144, 49, 4, 1, '#f4c95d'); R(144, 51, 4, 1, '#f4c95d'); R(136, 45, 1, 2, '#2a2b33');
    if (act === 'clean' || act === 'cook') notes(140, 44, t);
    floorBoards(80, '#b98a5c');
    const pose = act === 'cook' ? 'cook' : act === 'clean' ? 'clean' : 'eat';
    const slots = [[96, 80], [70, 80], [122, 80], [146, 80]];
    party(all, slots, pose, t);
    desk(30, 166, 82, '#e7e2d8');
    all.forEach((p, i) => {
      const x = slots[i][0];
      if (pose === 'cook') { R(x + 1, 79, 9, 3, '#2a2b33'); R(x + 10, 80, 5, 1, '#2a2b33'); R(x + 2, 78, 7, 1, ['#e8776a', '#f0a656', '#7cc879'][i % 3]); const s = Math.floor(t * 3 + i) % 3; g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 3 + s, 72 - s, 1, 3); g.fillRect(x + 6 - s, 70 + s, 1, 3); }
      if (pose === 'eat') { R(x - 6, 79, 12, 3, '#ffffff'); R(x - 4, 78, 8, 1, '#f0a656'); }
      if (pose === 'clean') { const k = (t * 1.3 + i) % 1; R(x - 8 + i * 3, 74 - k * 8, 1, 1, 'rgba(255,255,255,.9)'); R(x + 9, 76 - k * 5, 1, 1, 'rgba(200,240,255,.9)'); }
    });
    if (pose === 'clean') { R(40, 74, 5, 8, '#5aa7e8'); R(41, 72, 3, 2, '#eef0f4'); R(36, 73, 5, 2, '#eef0f4'); }
    else { R(40, 77, 14, 5, '#a9744a'); R(42, 75, 4, 2, '#7cc879'); R(48, 76, 3, 1, '#e8776a'); }
    P.pet(g, 176, 104, a, 'lie', t);
    dim(nf, .3); if (nf > .2) glow(96, 30, 60, 'rgba(255,240,210,A)', .25 * nf);
  };
  S.library = (t, h, a, act, crew) => {
    const nf = P.night(h);
    R(0, 0, P.W, 76, '#3d2a20');
    for (const [x0, w] of [[0, 72], [120, 72]]) { R(x0, 4, w, 70, '#5a3a26'); for (let i = 0; i < 4; i++) { R(x0 + 3, 7 + i * 16, w - 6, 14, '#2a1c15'); books(x0 + 4, 8 + i * 16, w - 8, 13, 11 + i * 3 + x0); R(x0 + 2, 21 + i * 16, w - 4, 2, '#6e4a31'); } }
    R(78, 8, 36, 52, '#2a1c15'); sky(80, 14, 32, 44, h, t); R(80, 10, 32, 4, '#2a1c15'); R(82, 12, 28, 2, P.skyAt(h)[0]); R(84, 10, 24, 2, P.skyAt(h)[0]);
    R(95, 10, 2, 48, '#2a1c15'); R(80, 34, 32, 2, '#2a1c15'); R(76, 58, 40, 3, '#6e4a31');
    floorBoards(76, '#4a3024');
    R(0, 74, P.W, 2, '#2a1c15');
    if (nf < .7) { g.fillStyle = `rgba(255,236,190,${.08 * (1 - nf)})`; g.beginPath(); g.moveTo(80, 58); g.lineTo(112, 58); g.lineTo(140, 108); g.lineTo(60, 108); g.fill(); for (let i = 0; i < 9; i++) { const mx = 80 + ((i * 23 + t * 3) % 40), my = 62 + ((i * 13 + t * 5) % 40); R(mx, my, 1, 1, 'rgba(255,240,200,.5)'); } }
    const pose = act === 'write' ? 'draw' : 'read';
    party([a, ...crew], [[96, 78], [72, 78], [120, 78]], pose, t, { bookC: a.topC });
    desk(40, 152, 80, '#6b4329');
    if (pose === 'draw') { R(86, 77, 20, 4, '#f3eddc'); R(88, 78, 14, 1, '#b7ab90'); }
    if (!crew.length) { R(56, 72, 16, 3, '#3b5f8c'); R(57, 69, 14, 3, '#8c3b3b'); R(55, 66, 17, 3, '#3f7a4f'); R(58, 63, 12, 3, '#b58a2e'); }
    lamp(crew.length > 1 ? 144 : 128, 80, '#2e7d4f', true); if (crew.length < 2) mug(crew.length ? 136 : 112, 80, t);
    dim(nf, .35); glow(128, 72, 34, 'rgba(255,220,150,A)', .5);
  };
  S.workplace = (t, h, a, act, crew) => {
    const nf = P.night(h);
    R(0, 0, P.W, 78, '#c8d0db'); R(0, 70, P.W, 8, '#aab4c2');
    R(8, 8, 74, 50, '#7a8698'); sky(10, 10, 70, 46, h, t);
    const r = rng(5); for (let i = 0; i < 9; i++) { const bx = 10 + i * 8, bh = 10 + Math.floor(r() * 24); R(bx, 56 - bh, 7, bh, mix('#2b3247', P.skyAt(h)[1], .25 * (1 - nf))); for (let j = 0; j < bh / 4 - 1; j++) for (let k = 0; k < 2; k++) if (r() < .25 + nf * .5) R(bx + 1 + k * 3, 58 - bh + j * 4, 2, 2, nf > .4 ? '#ffd98a' : '#9fb4cc'); }
    R(44, 10, 2, 46, '#7a8698'); R(8, 56, 74, 3, '#99a4b4');
    R(150, 14, 26, 18, '#2b3148'); R(152, 16, 22, 14, '#4f6fd8'); R(155, 20, 16, 2, '#eef0f4'); R(155, 24, 10, 2, '#eef0f4');
    R(116, 12, 12, 12, '#eef0f4'); R(117, 13, 10, 10, '#ffffff'); const now = new Date(); const hr = (now.getHours() % 12 + now.getMinutes() / 60) / 12 * 6.283, mn = now.getMinutes() / 60 * 6.283;
    R(122 + Math.round(Math.sin(hr) * 2), 18 - Math.round(Math.cos(hr) * 2), 1, 1, '#222'); R(122 + Math.round(Math.sin(mn) * 4), 18 - Math.round(Math.cos(mn) * 4), 1, 1, '#d4574a'); R(122, 18, 1, 1, '#222');
    floorBoards(78, '#6d7685');
    const pose = act === 'chat' ? 'chat' : 'type';
    party([a, ...crew], [[112, 80], [142, 80], [166, 80], [92, 80]], pose, t);
    desk(36, 182, 82, '#e7e2d8');
    R(48, 50, 40, 28, '#22252e'); R(50, 52, 36, 23, '#141824'); R(66, 78, 4, 4, '#22252e'); R(60, 81, 16, 2, '#22252e');
    const sc = Math.floor(t * 2);
    for (let i = 0; i < 7; i++) { const rr = rng(sc + i), w = 4 + Math.floor(rr() * 26), ind = Math.floor(rr() * 3) * 3; R(52 + ind, 54 + i * 3, Math.min(w, 32 - ind), 1, ['#7cc879', '#5aa7e8', '#e9cd5b', '#e07bb3', '#9aa3b5'][Math.floor(rr() * 5)]); }
    if (Math.floor(t * 2) % 2) R(52, 54 + 6 * 3, 2, 1, '#ffffff');
    glow(68, 63, 30, 'rgba(120,170,255,A)', .18);
    if (pose === 'type') { R(103, 70, 18, 11, '#b8bfcc'); R(103, 70, 18, 1, '#d5dae3'); R(111, 74, 2, 2, '#eef0f4'); R(101, 81, 22, 2, '#9aa3b5'); crew.forEach((c, i) => { const x = [142, 166, 92][i]; R(x - 8, 72, 15, 9, '#b8bfcc'); R(x - 1, 75, 2, 2, '#eef0f4'); }); }
    else { R(100, 80, 10, 2, '#f6f1e2'); R(126, 80, 10, 2, '#f6f1e2'); mug(150, 82, t, '#5aa7e8'); }
    if (!crew.length) { mug(132, 82, t, '#d4574a'); plant(160, 82, .9, t); }
    dim(nf, .4); if (nf > .2) glow(112, 70, 40, 'rgba(255,240,210,A)', .25 * nf);
  };
  S.office = (t, h, a, act, crew) => {
    const nf = P.night(h), all = [a, ...crew];
    R(0, 0, P.W, 78, '#5c5470'); for (let y = 6; y < 70; y += 10) for (let x = (y / 10 % 2) * 6; x < P.W; x += 12) R(x, y, 1, 1, '#675f7c');
    for (let i = 0; i < 16; i++) { const lx = 6 + i * 12, ly = 6 + Math.round(Math.sin(i * .9) * 2 + 3); R(lx, ly, 2, 2, ['#f4c95d', '#e8776a', '#7cc879', '#5aa7e8'][i % 4]); if ((Math.floor(t * 2) + i) % 5) glow(lx + 1, ly + 1, 5, 'rgba(255,220,150,A)', .25); }
    R(0, 8, P.W, 1, '#2a2438');
    window_(126, 16, 34, 26, h, t, '#d8cfe6');
    const sk = [[20, 18, '#f3eddc'], [36, 22, '#e9e1cb'], [52, 16, '#f6f1e2']]; sk.forEach(([x, y, c], i) => { R(x, y, 13, 16, c); R(x + 6, y - 1, 1, 1, '#d4574a'); R(x + 3, y + 5 + i, 7, 1, '#9a8f7a'); R(x + 4, y + 3, 4, 4 - i, '#b9aa8c'); R(x + 5, y + 9, 1, 4, '#9a8f7a'); });
    R(160, 44, 2, 40, '#8a5a3b'); R(176, 44, 2, 40, '#8a5a3b'); R(168, 40, 2, 44, '#7a4a2b'); R(156, 30, 26, 22, '#f6f1e2'); R(158, 32, 22, 18, '#a9d1e8'); R(158, 42, 22, 8, '#7cc879'); R(170, 34, 6, 6, '#f4c95d'); R(160, 38, 8, 6, '#b07ee6'); R(154, 52, 30, 2, '#7a4a2b');
    floorBoards(78, '#6b5a4c');
    if (act === 'clean') { desk(40, 150, 64, '#3a3448'); R(60, 56, 26, 8, '#22252e'); cleanUp(all, t, 102); dim(nf, .4); return; }
    const pose = act === 'work' || act === 'code' || act === 'type' ? 'type' : 'draw', slots = [[96, 80], [70, 80], [122, 80], [142, 80]];
    // a monitor on the wall arm: code, or an animation playing back
    R(10, 40, 40, 28, '#22252e'); R(12, 42, 36, 23, '#141824'); R(28, 68, 4, 10, '#22252e');
    if (act === 'animate') { const f = Math.floor(t * 8) % 8, by = 46 + Math.round(Math.abs(Math.sin(f / 8 * Math.PI)) * -10) + 14; R(14, 62, 32, 1, '#5aa7e8'); R(28, by - (f === 0 ? -1 : 0), 4, f === 0 ? 3 : 4, '#e8776a'); R(40, 44, 6, 3, '#f4c95d'); }
    else if (act === 'art') { R(14, 44, 32, 19, '#f6f1e2'); R(18, 50, 10, 8, '#5aa7e8'); R(26, 46, 12, 10, '#e8776a'); R(34, 54, 8, 6, '#7cc879'); }
    else { const sc = Math.floor(t * 2); for (let i = 0; i < 6; i++) { const rr = rng(sc + i), w = 4 + Math.floor(rr() * 24), ind = Math.floor(rr() * 3) * 3; R(14 + ind, 44 + i * 3, Math.min(w, 30 - ind), 1, ['#7cc879', '#5aa7e8', '#e9cd5b', '#e07bb3'][Math.floor(rr() * 4)]); } }
    glow(30, 54, 24, 'rgba(120,170,255,A)', .2);
    party([a, ...crew], slots, pose, t);
    desk(40, 150, 82, '#3a3448');
    [a, ...crew].forEach((p, i) => { const x = slots[i][0]; if (pose === 'type') { R(x - 9, 71, 18, 11, '#2b2b34'); R(x - 8, 72, 16, 8, ['#b07ee6', '#5aa7e8', '#7cc879', '#f4c95d'][i]); } else { R(x - 12, 79, 26, 4, '#1d1d24'); R(x - 10, 80, 22, 2, '#2f3a54'); const pp = (t * 9 + i * 7) % 22; R(x - 10 + pp, 80, 1, 1, '#9be3ff'); } });
    if (!crew.length) { R(54, 76, 5, 6, '#e8776a'); R(60, 77, 5, 5, '#5aa7e8'); R(66, 75, 5, 7, '#e9cd5b'); R(55, 70, 1, 6, '#8a5a3b'); R(62, 71, 1, 6, '#8a5a3b'); mug(128, 82, t, '#f4c95d'); }
    dim(nf, .4); glow(100, 70, 38, 'rgba(200,170,255,A)', .15 + .2 * nf);
  };
  S.gym = (t, h, a, act, crew) => {
    R(0, 0, P.W, 80, '#2d2f3a');
    for (let i = 0; i < 4; i++) { const mx = 20 + i * 40; R(mx, 10, 36, 52, '#5d6a80'); R(mx + 1, 11, 34, 50, '#7484a0'); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(mx + 6, 11); g.lineTo(mx + 14, 11); g.lineTo(mx + 4, 61); g.lineTo(mx + 1, 61); g.fill(); }
    R(0, 62, P.W, 4, '#e8776a'); R(0, 66, P.W, 14, '#24262f');
    R(6, 14, 10, 14, '#f4c95d'); R(8, 17, 6, 2, '#2d2f3a'); R(8, 21, 6, 2, '#2d2f3a');
    R(0, 80, P.W, 28, '#1a1b21'); for (let i = 0; i < P.W; i += 24) R(i, 80, 1, 28, '#24252d'); R(0, 94, P.W, 1, '#24252d');
    R(150, 70, 38, 3, '#3c3e49'); R(152, 73, 2, 16, '#3c3e49'); R(184, 73, 2, 16, '#3c3e49'); R(150, 84, 38, 3, '#3c3e49');
    for (let i = 0; i < 4; i++) { R(154 + i * 8, 66, 2, 4, '#5a5d6b'); R(156 + i * 8, 67, 3, 2, '#9aa3b5'); R(159 + i * 8, 66, 2, 4, '#5a5d6b'); }
    for (let i = 0; i < 3; i++) R(8 + i * 3, 66 - i * 2, 4, 14 + i * 2, ['#d4574a', '#4f6fd8', '#e9cd5b'][i]);
    const all = [a, ...crew], xs = [96, 58, 134];
    all.forEach((p, i) => {
      const x = xs[i]; if (x == null) return;
      if (act === 'jog') {
        R(x - 26, 92, 54, 6, '#3c3e49'); R(x - 24, 90, 50, 3, '#22232a'); const b = (t * 30) % 6; for (let j = 0; j < 9; j++) R(x - 24 + ((j * 6 + b) % 50), 90, 1, 1, '#4a4c58');
        R(x + 18, 66, 3, 26, '#3c3e49'); R(x + 14, 62, 12, 6, '#3c3e49'); R(x + 16, 63, 8, 3, '#5aa7e8');
        P.avatar(g, x - 2, 90, p, 'jog', t + i * .3);
      } else if (act === 'meditate') { R(x - 18, 94, 36, 4, ['#7f83ea', '#4fc1b0', '#e07bb3'][i]); P.avatar(g, x, 94, p, 'meditate', t + i); }
      else if (act === 'box') {
        const bx = x + 18; R(bx, 0, 1, 66, '#5a5d6b'); const sw = Math.round(Math.sin(t * 3 + i) * 1.2); R(bx - 4 + sw, 66, 10, 22, '#8c2f2f'); R(bx - 4 + sw, 68, 10, 2, '#a83c3c'); R(bx - 4 + sw, 84, 10, 2, '#a83c3c');
        P.avatar(g, x + 2, 98, p, 'box', t, { ph: i * 1.3 });
      } else { R(x - 26, 98, 52, 3, '#3a2a20'); P.avatar(g, x, 98, p, 'lift', t + i * .8); }
    });
    glow(96, 0, 70, 'rgba(255,255,240,A)', .12);
  };
  S.park = (t, h, a, act, crew) => {
    const nf = P.night(h);
    sky(0, 0, P.W, 70, h, t);
    for (let i = 0; i < 4; i++) { const cx = ((i * 61 + t * (2 + i)) % (P.W + 40)) - 20, cy = 8 + i * 7; const c = mix('#ffffff', P.skyAt(h)[0], .25 + nf * .5); R(cx, cy, 18, 3, c); R(cx + 4, cy - 2, 9, 2, c); }
    for (let x = 0; x < P.W; x += 2) { const y1 = 52 + Math.round(Math.sin(x * .03) * 5 + Math.sin(x * .07) * 2); R(x, y1, 2, 30, mix('#5c9a6a', '#1d2f3a', nf * .7)); }
    R(0, 66, P.W, 42, mix('#6cb85a', '#1f3a2c', nf * .7));
    for (let i = 0; i < 40; i++) { const gx = (i * 47) % P.W, gy = 70 + (i * 13) % 36; R(gx, gy, 1, 2, mix('#4f9a45', '#1a3024', nf * .7)); }
    g.fillStyle = mix('#d9c9a0', '#3c3a40', nf * .6); g.beginPath(); g.moveTo(70, 66); g.lineTo(122, 66); g.lineTo(170, 108); g.lineTo(22, 108); g.fill();
    const tree = (x, y, s) => { R(x - 2, y - 14 * s, 4, 14 * s, '#6b4a33'); const c = mix('#3f8a4f', '#16301f', nf * .7), c2 = mix('#5aa65a', '#1d3a26', nf * .7); R(x - 12 * s, y - 30 * s, 24 * s, 16 * s, c); R(x - 9 * s, y - 36 * s, 18 * s, 6 * s, c); R(x - 8 * s, y - 32 * s, 8 * s, 5 * s, c2); };
    tree(22, 76, 1.1); tree(170, 74, 1); tree(140, 64, .6); tree(52, 64, .55);
    R(132, 82, 34, 3, '#8a5a3b'); R(132, 76, 34, 2, '#8a5a3b'); R(134, 85, 2, 6, '#3c3e49'); R(162, 85, 2, 6, '#3c3e49');
    R(38, 54, 2, 40, '#3c3e49'); R(35, 50, 8, 5, '#3c3e49'); R(36, 53, 6, 2, nf > .3 ? '#ffe2a0' : '#cfd3dc'); if (nf > .3) glow(39, 54, 30, 'rgba(255,220,150,A)', .45 * nf);
    if (nf < .5) for (let i = 0; i < 3; i++) { const bx = ((t * 9 + i * 20) % 230) - 20, by = 18 + i * 4 + Math.round(Math.sin(t * 3 + i)); const f = Math.floor(t * 6 + i) % 2; R(bx, by, 1, 1, '#2b3148'); R(bx + 1, by + f, 1, 1, '#2b3148'); R(bx + 2, by, 1, 1, '#2b3148'); }
    const all = [a, ...crew], pet = a;
    if (act === 'picnic') { R(66, 90, 58, 13, '#d4574a'); for (let i = 0; i < 6; i++) R(66 + i * 10, 90, 5, 13, '#eef0f4'); party(all, [[80, 94], [108, 94], [70, 102], [120, 102]], 'sit', t); R(91, 92, 8, 6, '#a9744a'); R(92, 90, 6, 2, '#c97a3a'); P.pet(g, 140, 98, pet, 'lie', t); }
    else if (act === 'meditate') { party(all, [[92, 96], [70, 96], [114, 96]], 'meditate', t); P.pet(g, 140, 98, pet, 'lie', t); }
    else {
      const pose = POSE[act] || 'walk', xs = [92, 74, 110, 56];
      party(all, xs.map(x => [x, 98]), pose, t);
      if (act === 'dog' || a.pet) { const px = xs[Math.min(all.length, 3)] + (all.length > 3 ? -22 : 0) + (all.length === 4 ? 0 : 0); const dx = all.length >= 3 ? 130 : xs[all.length - 1] + 20; P.pet(g, dx, 99, pet, 'walk', t); if (act === 'dog') { R(xs[0] + 6, 88, 1, 1, '#d4574a'); g.strokeStyle = '#d4574a'; g.lineWidth = 1; g.beginPath(); g.moveTo(xs[0] + 6.5, 88.5); g.quadraticCurveTo((xs[0] + dx) / 2 + 4, 96, dx + 4.5, 89.5); g.stroke(); } }
    }
    dim(nf, .25);
  };
  S.beach = (t, h, a, act, crew) => {
    const nf = P.night(h);
    sky(0, 0, P.W, 52, h, t);
    for (let i = 0; i < 3; i++) { const cx = ((i * 71 + t * 2.5) % (P.W + 40)) - 20; R(cx, 10 + i * 8, 16, 3, mix('#ffffff', P.skyAt(h)[0], .3 + nf * .5)); }
    const sea = mix('#3a8fc4', '#13284a', nf * .8), sea2 = mix('#5fb4e0', '#1d3a66', nf * .8);
    R(0, 50, P.W, 26, sea);
    for (let i = 0; i < 14; i++) { const wx = ((i * 29 + t * 6) % (P.W + 20)) - 10, wy = 54 + (i % 4) * 5; R(wx, wy, 6, 1, sea2); }
    const surf = Math.round(Math.sin(t * 1.2) * 2);
    R(0, 74 + surf, P.W, 3, mix('#eaf6ff', '#4a5a7a', nf * .7));
    R(0, 76 + surf, P.W, 32, mix('#f0d9a0', '#4a4436', nf * .7)); for (let i = 0; i < 30; i++) R((i * 41) % P.W, 82 + (i * 7) % 24, 1, 1, mix('#d9bf80', '#3a3428', nf * .7));
    // parasol
    R(30, 60, 1, 36, '#eef0f4'); R(14, 58, 34, 3, '#e8776a'); R(18, 55, 26, 3, '#f4e8d0'); R(22, 53, 18, 2, '#e8776a');
    const all = [a, ...crew];
    if (act === 'swim') {
      all.forEach((p, i) => { const x = 70 + i * 26, y = 64 + Math.round(Math.sin(t * 2 + i)); head(x, y - 8, p, { smile: true, blink: (t % 4.3) < .14 }); R(x - 8, y + 1, 16, 8, sea); R(x - 7, y + 1, 14, 1, sea2); const k = Math.floor(t * 3 + i) % 2; R(x + (k ? 6 : -9), y - 2, 3, 3, P.SKIN[p.skin]); R(x + (k ? 5 : -10), y + 1, 5, 1, '#eaf6ff'); });
    } else if (act === 'relax') {
      all.forEach((p, i) => { const x = 66 + i * 28; R(x - 10, 96, 22, 6, ['#5aa7e8', '#e07bb3', '#7cc879', '#f4c95d'][i]); R(x - 10, 98, 22, 1, '#ffffff'); P.avatar(g, x, 96, p, 'sit', t); });
      R(150, 88, 10, 8, '#e8eef4'); R(151, 86, 8, 2, '#5aa7e8');
    } else if (act === 'meditate') party(all, [[96, 96], [72, 96], [120, 96]], 'meditate', t);
    else party(all, [[96, 100], [78, 100], [114, 100], [60, 100]], 'walk', t);
    if (act !== 'swim') P.pet(g, 160, 104, a, act === 'walk' ? 'walk' : 'lie', t);
    if (nf < .5) for (let i = 0; i < 2; i++) { const bx = ((t * 7 + i * 60) % 230) - 20, by = 20 + i * 6; const f = Math.floor(t * 5 + i) % 2; R(bx, by, 1, 1, '#eef0f4'); R(bx + 1, by + f, 1, 1, '#eef0f4'); R(bx + 2, by, 1, 1, '#eef0f4'); }
    dim(nf, .2);
  };
  S.cafe = (t, h, a, act, crew) => {
    const nf = P.night(h);
    R(0, 0, P.W, 80, '#c98d5e'); for (let i = 0; i < P.W; i += 6) R(i, 0, 1, 50, '#bf8455');
    R(0, 48, P.W, 32, '#6b4a33'); R(0, 48, P.W, 2, '#8a6446');
    // chalkboard menu
    R(10, 8, 40, 30, '#8a6446'); R(12, 10, 36, 26, '#2b3530'); for (let i = 0; i < 5; i++) R(15, 14 + i * 4, 14 + (i * 7) % 16, 1, '#e8e8e0'); R(38, 14, 6, 1, '#f4c95d'); R(38, 18, 6, 1, '#f4c95d');
    window_(134, 8, 46, 34, h, t, '#3a2a20');
    // shelf with cups and the coffee machine
    R(60, 28, 64, 2, '#5a3a26'); for (let i = 0; i < 7; i++) R(63 + i * 9, 23, 5, 5, ['#eef0f4', '#e8776a', '#5aa7e8'][i % 3]);
    R(70, 36, 22, 12, '#9aa3b5'); R(72, 38, 18, 4, '#3c3e49'); R(80, 42, 2, 4, '#3c3e49'); const s = Math.floor(t * 2) % 3; g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(78 + s, 30 - s, 1, 4);
    R(100, 40, 20, 8, '#e9cd5b'); R(102, 38, 6, 2, '#f0a656'); R(110, 38, 6, 2, '#d39b72');
    floorBoards(80, '#5a3e2c');
    const pose = POSE[act] || 'chat', slots = [[96, 80], [120, 80], [72, 80], [144, 80]];
    party([a, ...crew], slots, pose, t, { crewPose: act === 'type' || act === 'read' ? pose : 'chat' });
    desk(52, 162, 82, '#eadbc4');
    [a, ...crew].forEach((p, i) => { const x = slots[i][0] + (i ? -6 : 6); mug(x, 82, t + i, ['#eef0f4', '#e8776a', '#5aa7e8', '#7cc879'][i]); });
    if (act === 'type') { R(87, 72, 18, 10, '#b8bfcc'); R(95, 76, 2, 2, '#eef0f4'); }
    if (act === 'read' && !crew.length) { R(84, 78, 8, 3, '#3b5f8c'); }
    R(64, 79, 6, 3, '#d39b72'); R(65, 78, 4, 1, '#f0d9a0');
    dim(nf, .3); glow(96, 40, 70, 'rgba(255,200,140,A)', .15 + .25 * nf);
  };
  S.cinema = (t, h, a, act, crew) => {
    R(0, 0, P.W, P.H, '#100c18');
    R(12, 4, 168, 60, '#1c1626'); R(16, 6, 160, 54, '#000');
    const scene = Math.floor(t / 8) % 3, pal = [['#f2895b', '#4b3b78', '#2b1d3a'], ['#9fd6f5', '#5fa6e6', '#2d6a3a'], ['#0a0f2c', '#1d2a5a', '#0c1426']][scene];
    for (let i = 0; i < 5; i++) R(16, 6 + i * 8, 160, 8, mix(pal[0], pal[1], i / 4));
    for (let x = 0; x < 160; x += 2) { const yy = 40 + Math.round(Math.sin((x + t * 12) * .05) * 6 + Math.sin((x + t * 12) * .13) * 2); R(16 + x, 6 + yy, 2, 54 - yy, pal[2]); }
    const sx = 16 + ((t * 14) % 180) - 10; R(sx, 30 + Math.round(Math.sin(t * 2) * 3), 6, 4, '#f6f1e2'); R(sx + 4, 28 + Math.round(Math.sin(t * 2) * 3), 3, 2, '#f6f1e2');
    glow(96, 34, 90, 'rgba(160,170,255,A)', .14);
    const row = (y, c) => { for (let x = -6; x < P.W; x += 22) { R(x, y, 18, 12, c); R(x + 1, y - 1, 16, 1, shade(c, 1.2)); R(x + 17, y + 3, 4, 9, shade(c, .7)); } };
    row(66, '#5a1f2a');
    party([a, ...crew], [[93, 86], [71, 86], [137, 86], [49, 86]], 'watch', t);
    const px = 104; R(px, 74, 8, 9, '#f6f1e2'); R(px + 1, 74, 2, 9, '#d4574a'); R(px + 5, 74, 2, 9, '#d4574a'); R(px, 71, 8, 3, '#f8e6a8'); R(px + 2, 70, 3, 1, '#fff6d6');
    row(84, '#6e2533');
    R(0, 98, P.W, 10, '#0a0810');
    g.fillStyle = `rgba(150,160,255,${.03 + .03 * Math.sin(t * 11)})`; g.fillRect(0, 60, P.W, 48);
  };
  S.restaurant = (t, h, a, act, crew) => {
    const nf = P.night(h), all = [a, ...crew];
    R(0, 0, P.W, 80, '#7a3f35'); for (let i = 0; i < P.W; i += 16) R(i, 0, 1, 80, '#6e382f');
    R(0, 52, P.W, 28, '#4a2a22'); R(0, 52, P.W, 2, '#8a5a3b');
    window_(130, 10, 44, 34, h, t, '#3a2420', false);
    for (let i = 0; i < 4; i++) R(132 + i * 11, 32, 2, 12, nf > .3 ? '#ffd98a' : '#5a6070');
    R(22, 12, 30, 22, '#c9a24a'); R(24, 14, 26, 18, '#3f7a4f'); R(26, 24, 22, 8, '#5aa65a'); R(36, 17, 6, 5, '#f4c95d');
    for (const lx of [70, 122]) { R(lx, 0, 1, 14, '#2a1c15'); R(lx - 5, 14, 11, 4, '#2a1c15'); R(lx - 3, 18, 7, 1, '#ffe2a0'); glow(lx, 20, 34, 'rgba(255,200,120,A)', .4); }
    floorBoards(80, '#3a271d');
    const slots = all.length === 1 ? [[96, 80]] : all.length === 2 ? [[84, 80], [110, 80]] : [[84, 80], [110, 80], [60, 80], [134, 80]];
    const pose = act === 'chat' ? 'chat' : 'eat';
    party(all, slots, pose, t, { crewPose: act === 'eat' ? 'eat' : 'chat' });
    R(40, 80, 112, 4, act === 'date' ? '#f6e6ea' : '#f6f1e2'); R(40, 84, 112, 16, act === 'date' ? '#ecd5dc' : '#ece5d4'); for (let i = 0; i < 10; i++) R(44 + i * 11, 84, 1, 16, '#ddd4bf'); R(92, 100, 8, 8, '#3a271d');
    slots.forEach(([x], i) => { R(x - 10, 77, 20, 4, '#ffffff'); R(x - 7, 75, 5, 2, ['#e8776a', '#7cc879', '#f0a656', '#b07ee6'][i]); R(x, 75, 4, 2, '#f0a656'); R(x + 10, 70, 4, 10, 'rgba(220,235,255,.55)'); R(x + 10, 74, 4, 6, act === 'date' ? '#9a2a3a' : '#e9cd5b'); });
    const cx = all.length === 2 ? 97 : all.length === 1 ? 70 : 72, fl = Math.floor(t * 8) % 3;
    R(cx, 72, 3, 8, '#f6f1e2'); R(cx + 1 - (fl === 1 ? 1 : 0), 68 + (fl === 2 ? 1 : 0), 1 + (fl === 0 ? 1 : 0), 3, '#ffd06a'); glow(cx + 1, 69, 18, 'rgba(255,190,90,A)', .55);
    if (act === 'date') { R(cx + 8, 74, 2, 6, '#3f8a4f'); R(cx + 7, 71, 4, 3, '#e8607a'); if (all.length > 1) hearts(97, 54, t); }
    plant(176, 80, 1, t);
    dim(nf, .3);
  };
  S.car = (t, h, a, act, crew) => {
    const nf = P.night(h);
    sky(0, 0, P.W, 46, h, t);
    // street rushing past behind the car
    const off = (t * 40) % 48;
    for (let i = -1; i < 6; i++) { const bx = Math.round(i * 48 - off), bh = 14 + ((i + Math.floor(t * 40 / 48)) * 7 % 3) * 6; R(bx, 46 - bh, 40, bh, mix('#8a8fa8', '#22263a', nf * .8)); for (let j = 0; j < 3; j++) R(bx + 4 + j * 12, 46 - bh + 4, 6, 4, nf > .4 ? '#ffd98a' : '#b9c6dc'); }
    R(0, 46, P.W, 62, mix('#55596a', '#22242e', nf * .6));
    for (let i = 0; i < 8; i++) R(Math.round(i * 30 - (t * 80) % 30), 52, 14, 2, '#e9e4c8');
    if (nf > .3) { const lx = (t * 70) % 260 - 40; glow(lx, 40, 40, 'rgba(255,220,150,A)', .35 * nf); }
    const bob = Math.round(Math.sin(t * 9) * .6);
    g.save(); g.translate(0, bob);
    const body = '#3f8f9f', bodyD = shade(body, .75), bodyL = shade(body, 1.25);
    // roof and pillars
    R(38, 14, 116, 6, body); R(36, 18, 8, 64, body); R(148, 18, 8, 64, body); R(40, 15, 112, 1, bodyL);
    // inside
    R(44, 20, 104, 62, '#1d2029');
    R(64, 22, 64, 14, mix(P.skyAt(h)[1], '#2a2d3a', .4)); R(64, 22, 64, 1, '#2a2d3a'); for (let i = 0; i < 3; i++) R(64 + ((i * 25 + t * 30) % 64), 30, 6, 1, '#9aa3b5');
    const all = [a, ...crew], talk = act !== 'sing';
    // back seat
    const back = all.slice(2, 4);
    back.forEach((p, i) => P.avatar(g, [96, 52][i], 64, p, 'ride', t, { talk, sing: act === 'sing', ph: 3 + i }));
    if (a.pet && back.length < 2) P.pet(g, back.length ? 140 : 92, 62, a, 'sit', t);
    // front seats: driver on the right, as in the UK
    R(104, 54, 28, 24, '#2c2f3a'); R(60, 54, 28, 24, '#2c2f3a'); R(111, 50, 14, 5, '#2c2f3a'); R(67, 50, 14, 5, '#2c2f3a');
    P.avatar(g, 118, 78, a, 'drive', t, { talk, sing: act === 'sing' });
    if (all[1]) P.avatar(g, 74, 78, all[1], 'ride', t, { talk, sing: act === 'sing', ph: 1.7 });
    if (act === 'sing') notes(96, 44, t, '#f4c95d');
    // steering wheel, dashboard, mirror and air freshener
    g.strokeStyle = '#121318'; g.lineWidth = 2; g.beginPath(); g.ellipse(118.5, 76, 9, 4, 0, 0, 6.283); g.stroke(); R(117, 76, 3, 6, '#121318');
    R(44, 80, 104, 6, '#2a2d38'); R(48, 81, 20, 2, '#5aa7e8'); R(124, 81, 14, 3, '#3c3e49');
    R(92, 20, 10, 3, '#2a2d38'); const sw = Math.round(Math.sin(t * 2.4) * 2); R(96 + sw, 24, 1, 4, '#9aa3b5'); R(94 + sw, 28, 5, 5, '#7cc879');
    // glass tint and a reflection streak
    g.fillStyle = 'rgba(160,200,255,.08)'; g.fillRect(44, 20, 104, 60);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(52, 20); g.lineTo(60, 20); g.lineTo(46, 60); g.lineTo(44, 60); g.fill();
    // bonnet, lights, plate
    R(30, 84, 132, 24, body); R(30, 84, 132, 2, bodyL); R(34, 90, 18, 7, '#f6f1e2'); R(140, 90, 18, 7, '#f6f1e2'); R(36, 91, 14, 5, nf > .3 ? '#fff6c8' : '#e8eef4');
    R(70, 92, 52, 8, bodyD); for (let i = 0; i < 6; i++) R(72 + i * 8, 93, 6, 6, shade(body, .6));
    R(84, 101, 24, 6, '#f4c95d'); R(87, 103, 18, 2, '#2a2b33');
    g.restore();
    if (nf > .3) { glow(43, 94, 30, 'rgba(255,245,200,A)', .45); glow(149, 94, 30, 'rgba(255,245,200,A)', .45); }
  };

  P.drawScene = (gc, place, act, t, look, hour, crew = [], opt = {}) => {
    g = gc; g.imageSmoothingEnabled = false;
    place = P.ALIAS[place] || place;
    if (hour == null) { const d = new Date(); hour = d.getHours() + d.getMinutes() / 60; }
    g.clearRect(0, 0, P.W, P.H);
    const pl = P.PLACES[place] || P.PLACES.living;
    if (!act || !pl.acts[act]) act = (P.ACT_ALIAS[place] || {})[act] || Object.keys(pl.acts)[0];
    PETS = (opt && opt.pets || crew.filter(l => l.species)).slice(0, 3); crew = crew.filter(l => !l.species); petsDrawn = false;
    if (act === 'dog' && !PETS.length) act = 'walk';
    look = { ...look, pet: PETS.length };
    (S[place] || S.living)(t, hour, look, act, crew.slice(0, 3), opt || {});
    if (PETS.length && !petsDrawn) P.pet(g, 160, 105, look, 'sit', t);
  };
  P.poseFor = act => POSE[act] || 'stand';

  // Which artist is drawing: '8-bit' (pixel) or 'anime'.
  P.art = () => (Q.S && Q.S.profile.art) || 'pixel';
  // A still or moving picture of one character. Works for people and pets in either style.
  P.figure = (cv, look, pose, t, o = {}) => {
    const an = P.art() === 'anime', gc = cv.getContext('2d'), wide = o.wide || 1;
    const w = an ? 200 * wide : 34, h = an ? 212 : 36;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cv.classList.toggle('smooth', an); gc.setTransform(1, 0, 0, 1, 0, 0); gc.clearRect(0, 0, w, h);
    if (an) { P.anime.portrait(gc, w, h, look, pose, t, o); return; }
    gc.imageSmoothingEnabled = false; g = gc;
    if (look.species) { if (o.head) { gc.setTransform(2, 0, 0, 2, 0, 0); P.petOne(gc, 7, 21, look, 'sit', t); } else { gc.setTransform(1.5, 0, 0, 1.5, 0, 0); P.petOne(gc, 10, 22, look, pose === 'stand' ? 'sit' : pose, t); } gc.setTransform(1, 0, 0, 1, 0, 0); return; }
    if (o.head) { gc.setTransform(1.7, 0, 0, 1.7, 0, 0); P.avatar(gc, 10, 30, look, 'stand', t); gc.setTransform(1, 0, 0, 1, 0, 0); return; }
    P.avatar(gc, w / 2, h - 2, look, pose, t);
  };
  // A canvas that keeps animating while it is on the page.
  const live = new Set();
  P.mount = (canvas, getState) => { live.add({ canvas, gc: canvas.getContext('2d'), getState }); };
  let last = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const tick = now => {
    requestAnimationFrame(tick);
    const an = P.art() === 'anime';
    if (now - last < (an ? 1000 / 31 : 1000 / 12) - 2) return; // 8-bit keeps a calm 12 frames a second, anime runs smoother
    last = now;
    const t = calm.matches ? 2 : now / 1000;
    for (const m of live) {
      if (!m.canvas.isConnected) { live.delete(m); continue; }
      const s = m.getState(), cv = m.canvas;
      if (s.portrait) { P.figure(cv, s.look, s.pose || 'stand', t, s); continue; }
      if (s.draw) { s.draw(cv, m.gc, t, an); continue; }
      const w = an ? 960 : P.W, h = an ? 540 : P.H;
      if (cv.width !== w) { cv.width = w; cv.height = h; } cv.classList.toggle('smooth', an);
      (an ? P.anime.drawScene : P.drawScene)(m.gc, s.place, s.act, t, s.look, s.hour, s.crew, { hostId: s.host });
    }
  };
  requestAnimationFrame(tick);
  Object.assign(P, { mix, rng, R: (gc, x, y, w, h, c) => { g = gc; R(x, y, w, h, c); }, POSE, palFor });
})();
