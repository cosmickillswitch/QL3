/* Soundscapes for meditation. Every sound is made on the device with Web Audio, so they work offline and never loop audibly. */
'use strict';
(() => {
  const SR = Q.Sound = { on: null, vol: .7, flash: 0 };
  const rand = (a, b) => a + Math.random() * (b - a);
  Q.SOUNDS = [
    { id: 'forest', name: 'Forest', icon: '🌲', blurb: 'Leaves, a stream and birdsong' },
    { id: 'rain', name: 'Rainy night', icon: '🌧️', blurb: 'Steady rain on a wooden roof' },
    { id: 'storm', name: 'Thunderstorm', icon: '⛈️', blurb: 'Heavy rain and rolling thunder' },
    { id: 'city', name: 'City at night', icon: '🌃', blurb: 'A soft hum, passing cars far below' },
    { id: 'ocean', name: 'Ocean', icon: '🌊', blurb: 'Slow waves on the shore' },
    { id: 'hum', name: 'Humming', icon: '🕯️', blurb: 'Low human voices, breathing together' },
    { id: 'white', name: 'White noise', icon: '❄️', blurb: 'An even hush' },
    { id: 'silent', name: 'Silence', icon: '🌌', blurb: 'Nothing at all' }];
  let ac = null, master = null, live = null;
  const buf = {};
  const noise = (ctx, kind) => {
    if (buf[kind] && buf[kind].sampleRate === ctx.sampleRate) return buf[kind];
    const n = Math.floor(ctx.sampleRate * 11), fade = Math.floor(ctx.sampleRate * .5), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const raw = new Float32Array(n + fade); let b0 = 0, b1 = 0, b2 = 0, br = 0;
      for (let i = 0; i < n + fade; i++) { const w = Math.random() * 2 - 1; if (kind === 'white') raw[i] = w * .5; else if (kind === 'pink') { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; raw[i] = (b0 + b1 + b2 + w * .1848) * .16; } else { br = (br + .02 * w) / 1.02; raw[i] = br * 3.2; } }
      const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = raw[i];
      for (let i = 0; i < fade; i++) { const k = i / fade; d[i] = raw[i] * Math.sqrt(k) + raw[n + i] * Math.sqrt(1 - k); } // the end runs into the start, so the loop has no seam
    }
    return buf[kind] = b;
  };
  // Builds one soundscape into `out`. Returns a function that adds the next stretch of one-off sounds (birds, thunder, cars, breaths).
  SR.build = (ctx, id, out) => {
    const src = (kind, rate = 1) => { const s = ctx.createBufferSource(); s.buffer = noise(ctx, kind); s.loop = true; s.playbackRate.value = rate; s.start(ctx.currentTime, Math.random() * 9); return s; };
    const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const filt = (type, f, q = .7) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
    const pan = v => { if (!ctx.createStereoPanner) return gain(1); const p = ctx.createStereoPanner(); p.pan.value = v; return p; };
    const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[0]; };
    const lfo = (f, depth, param) => { const o = ctx.createOscillator(), g = gain(depth); o.frequency.value = f; o.connect(g).connect(param); o.start(); };
    const next = {}; const every = (key, t0, t1, a, b, fn) => { if (next[key] == null) next[key] = t0 + rand(a * .2, b * .6); while (next[key] < t1) { fn(next[key]); next[key] += rand(a, b); } };
    const drop = (t, f, v) => { const o = ctx.createOscillator(), g = gain(0); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .5, t + .05); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + .07); chain(o, g, pan(rand(-.8, .8)), out); o.start(t); o.stop(t + .09); };
    const rain = v => { chain(src('pink'), filt('highpass', 700), filt('lowpass', 7200), gain(v), out); chain(src('white'), filt('bandpass', 3800, .5), gain(v * .22), out); chain(src('brown'), filt('lowpass', 320), gain(v * .5), out); };
    if (id === 'white') { chain(src('white'), filt('lowpass', 9000), gain(.3), out); return () => { }; }
    if (id === 'forest') {
      const wind = gain(.32), f = filt('lowpass', 1300); chain(src('pink'), filt('highpass', 220), f, wind, out); lfo(.07, .16, wind.gain); lfo(.11, 420, f.frequency);
      const st = gain(.13); chain(src('white'), filt('bandpass', 1500, 1.1), st, pan(.45), out); lfo(.6, .03, st.gain); lfo(.23, .025, st.gain);
      const bird = (t, kind) => { const p = pan(rand(-.9, .9)), far = gain(rand(.018, .055)); p.connect(far).connect(out); const base = [3100, 2300, 4200, 1700][kind]; let at = t; const n = [4, 2, 7, 3][kind]; for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), g = gain(0), d = [.11, .26, .055, .2][kind]; o.type = 'sine'; const f0 = base * rand(.92, 1.08); o.frequency.setValueAtTime(f0, at); o.frequency.linearRampToValueAtTime(f0 * [1.35, .8, 1.15, 1.1][kind], at + d * .5); o.frequency.linearRampToValueAtTime(f0 * [.95, .72, 1.4, .9][kind], at + d); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + d * .2); g.gain.linearRampToValueAtTime(0, at + d); chain(o, g, p); o.start(at); o.stop(at + d + .02); at += d + rand(.03, .12); } };
      return (a, b) => { every('b1', a, b, 3, 9, t => bird(t, Math.floor(Math.random() * 3))); every('b2', a, b, 9, 22, t => bird(t, 3)); };
    }
    if (id === 'rain') { rain(.5); const g = gain(.06); chain(src('brown'), filt('bandpass', 180, .8), g, out); lfo(.05, .04, g.gain); return (a, b) => every('d', a, b, .05, .32, t => drop(t, rand(900, 2600), rand(.008, .035))); }
    if (id === 'storm') {
      rain(.62); const w = gain(.2); chain(src('pink'), filt('bandpass', 420, .8), w, out); lfo(.09, .13, w.gain);
      const thunder = t => {
        const near = Math.random(), len = rand(4, 8), peak = .5 + near * .55, s = ctx.createBufferSource(), f = filt('lowpass', 90 + near * 260), g = gain(0); s.buffer = noise(ctx, 'brown'); s.loop = true;
        g.gain.setValueAtTime(0, t); let at = t; g.gain.linearRampToValueAtTime(peak, at += rand(.05, .25)); for (let i = 0; i < 4; i++) { g.gain.linearRampToValueAtTime(peak * rand(.25, .5), at += rand(.15, .5)); g.gain.linearRampToValueAtTime(peak * rand(.4, .85) * (1 - i * .16), at += rand(.12, .4)); } g.gain.exponentialRampToValueAtTime(.0008, t + len);
        f.frequency.setValueAtTime(200 + near * 500, t); f.frequency.exponentialRampToValueAtTime(70, t + len); chain(s, f, g, pan(rand(-.6, .6)), out); s.start(t, Math.random() * 8); s.stop(t + len + .1);
        if (near > .55) { const cs = ctx.createBufferSource(), cg = gain(0); cs.buffer = noise(ctx, 'white'); cg.gain.setValueAtTime(0, t); cg.gain.linearRampToValueAtTime(.16 * near, t + .01); cg.gain.exponentialRampToValueAtTime(.0005, t + .5); chain(cs, filt('bandpass', 1100, .6), cg, out); cs.start(t); cs.stop(t + .55); }
        if (ctx === ac) setTimeout(() => { SR.flash = performance.now(); SR.near = near; }, Math.max(0, (t - ctx.currentTime) * 1000 - 500 + near * 350));
      };
      return (a, b) => { every('t', a, b, 11, 30, thunder); every('d', a, b, .04, .22, t => drop(t, rand(700, 2200), rand(.01, .035))); };
    }
    if (id === 'city') {
      chain(src('brown'), filt('lowpass', 190), gain(.62), out); const h = gain(.1); chain(src('pink'), filt('bandpass', 520, .6), h, out); lfo(.05, .04, h.gain);
      const car = t => { const s = ctx.createBufferSource(), f = filt('bandpass', 420, .7), g = gain(0), p = ctx.createStereoPanner ? ctx.createStereoPanner() : gain(1), d = rand(5, 9), dir = Math.random() < .5 ? -1 : 1; s.buffer = noise(ctx, 'pink'); s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(rand(.12, .3), t + d * .5); g.gain.linearRampToValueAtTime(0, t + d); f.frequency.setValueAtTime(320, t); f.frequency.linearRampToValueAtTime(720, t + d * .5); f.frequency.linearRampToValueAtTime(260, t + d); if (p.pan) { p.pan.setValueAtTime(-.8 * dir, t); p.pan.linearRampToValueAtTime(.8 * dir, t + d); } chain(s, f, g, p, out); s.start(t, Math.random() * 6); s.stop(t + d + .1); };
      const horn = t => { const g = gain(0), f = filt('lowpass', 620); for (const q of [311, 392]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = q; o.connect(g); o.start(t); o.stop(t + .7); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.016, t + .06); g.gain.setValueAtTime(.016, t + .35); g.gain.linearRampToValueAtTime(0, t + .6); chain(g, f, pan(rand(-.7, .7)), out); };
      return (a, b) => { every('c', a, b, 3, 9, car); every('h', a, b, 28, 80, horn); };
    }
    if (id === 'ocean') {
      chain(src('brown'), filt('lowpass', 260), gain(.34), out);
      const wave = t => { const d = rand(8, 12), s = ctx.createBufferSource(), f = filt('lowpass', 500), g = gain(0); s.buffer = noise(ctx, 'pink'); s.loop = true; const v = rand(.45, .75); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .5, t + d * .35); g.gain.linearRampToValueAtTime(v, t + d * .45); g.gain.linearRampToValueAtTime(v * .35, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); f.frequency.setValueAtTime(380, t); f.frequency.linearRampToValueAtTime(2600, t + d * .46); f.frequency.linearRampToValueAtTime(5200, t + d * .7); f.frequency.linearRampToValueAtTime(1400, t + d); chain(s, f, g, pan(rand(-.4, .4)), out); s.start(t, Math.random() * 6); s.stop(t + d + .1); };
      return (a, b) => every('w', a, b, 5.5, 8, wave);
    }
    if (id === 'hum') {
      // Each voice is a soft buzz through the resonances of a closed mouth ("mmm"), with a little drift and vibrato.
      const voice = (t, d, hz, v, p) => {
        const g = gain(0), sum = gain(1), pn = pan(p); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .22); g.gain.setValueAtTime(v, t + d * .62); g.gain.linearRampToValueAtTime(0, t + d);
        const vib = ctx.createOscillator(), vg = gain(hz * .008); vib.frequency.value = rand(4.4, 5.4); vib.connect(vg); vib.start(t); vib.stop(t + d + .1);
        for (const det of [-5, 4]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz * .985, t); o.frequency.linearRampToValueAtTime(hz, t + .5); o.detune.value = det + rand(-3, 3); vg.connect(o.frequency); o.connect(sum); o.start(t); o.stop(t + d + .1); }
        const a = filt('lowpass', 300, .8), b = filt('peaking', 260, 1.4); b.gain.value = 7; chain(sum, a, b, g, pn, out); const n1 = gain(.09); chain(sum, filt('bandpass', 1050, 6), n1, g); const n2 = gain(.04); chain(sum, filt('bandpass', 2300, 7), n2, g);
        const br = ctx.createBufferSource(), bg = gain(0); br.buffer = noise(ctx, 'pink'); bg.gain.setValueAtTime(0, t - .9 > 0 ? t - .9 : t); bg.gain.linearRampToValueAtTime(.012, t); bg.gain.linearRampToValueAtTime(0, t + .3); chain(br, filt('bandpass', 1900, .8), bg, pn); br.start(Math.max(0, t - .9), Math.random() * 6); br.stop(t + .4);
      };
      const R = 110, notes = [[1, 1.5], [1, 1.5, 2], [.75, 1.5], [1, 1.2, 1.5], [.89, 1.333]]; let k = 0;
      return (a, b) => { every('m', a, b, 7.2, 8.4, t => { const ch = notes[Math.floor(k++ / 2) % notes.length]; ch.forEach((r, i) => voice(t + i * rand(.05, .5), rand(7.5, 9.5), R * r, .17 - i * .03, (i - 1) * .4)); }); };
    }
    return () => { };
  };
  const ctx = () => {
    if (!ac) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -8; lim.ratio.value = 8; master.connect(lim).connect(ac.destination); }
    if (ac.state !== 'running') ac.resume().catch(() => { }); return ac;
  };
  SR.play = (id, fade = 2.5) => {
    SR.stop(.8); if (id === 'silent') { SR.on = id; return; }
    try {
      const a = ctx(), g = a.createGain(); master.gain.value = SR.vol; g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(1, a.currentTime + fade); g.connect(master);
      const more = SR.build(a, id, g); let upTo = a.currentTime + .1; const pump = () => { const to = a.currentTime + 4; if (to > upTo) { more(Math.max(upTo, a.currentTime + .05), to); upTo = to; } }; pump(); live = { g, timer: setInterval(pump, 1000) }; SR.on = id;
    } catch (e) { SR.on = null; }
  };
  SR.stop = (fade = 1.6) => { SR.on = null; if (!live) return; const l = live; live = null; clearInterval(l.timer); try { const t = ac.currentTime; l.g.gain.cancelScheduledValues(t); l.g.gain.setValueAtTime(l.g.gain.value, t); l.g.gain.linearRampToValueAtTime(0, t + fade); setTimeout(() => l.g.disconnect(), fade * 1000 + 200); } catch (e) { } };
  SR.setVol = v => { SR.vol = v; if (master) master.gain.setTargetAtTime(v, ac.currentTime, .08); };
  SR.resume = () => { if (ac && ac.state !== 'running') ac.resume().catch(() => { }); };
  // A singing bowl: a few slightly out-of-tune partials that ring for a long time.
  SR.bell = (when = 0, v = .22) => { try { const a = ctx(), t = a.currentTime + when; master.gain.value = SR.vol; [[1, 1], [2.71, .5], [5.15, .22], [1.004, .6]].forEach(([r, k]) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 262 * r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * k, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 7 / Math.sqrt(r)); o.connect(g).connect(master); o.start(t); o.stop(t + 7.2); }); } catch (e) { } };
})();
