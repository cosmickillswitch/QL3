/* Media: photos, videos, voice notes and other files, kept in the browser's IndexedDB so the main save stays small. */
'use strict';
(() => {
  const { esc } = Q;
  const DB = 'questlog-media', ST = 'files';
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
  }));
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction(ST, mode), s = t.objectStore(ST); const out = fn(s); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); }));
  const urls = {};
  Q.media = {
    put: rec => tx('readwrite', s => s.put(rec)),
    get: id => tx('readonly', s => s.get(id)),
    del: id => { if (urls[id]) { URL.revokeObjectURL(urls[id]); delete urls[id]; } return tx('readwrite', s => s.delete(id)).catch(() => { }); },
    all: () => tx('readonly', s => s.getAll()),
    url: async id => { if (urls[id]) return urls[id]; const r = await Q.media.get(id); if (!r) return null; return urls[id] = URL.createObjectURL(r.blob); }
  };
  Q.kindOf = type => /^image\//.test(type) ? 'image' : /^video\//.test(type) ? 'video' : /^audio\//.test(type) ? 'audio' : 'file';
  Q.fsize = b => b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : Q.num(b / 1048576, 1) + ' MB';
  // Photos are shrunk to 1600 px on the long side so a year of pictures still fits.
  const shrink = file => new Promise(res => {
    if (!/^image\/(jpeg|png|webp|heic|heif)/.test(file.type)) return res(file);
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.toBlob(b => res(b && b.size < file.size ? b : file), 'image/jpeg', .85);
    };
    img.onerror = () => { URL.revokeObjectURL(u); res(file); };
    img.src = u;
  });
  Q.addFiles = async fileList => {
    const out = [];
    for (const f of [...fileList]) {
      if (f.size > 60 * 1048576) { Q.toast(`${esc(f.name)} is over 60 MB, so it was skipped.`); continue; }
      const blob = await shrink(f), id = Q.uid();
      const type = blob.type || f.type || 'application/octet-stream';
      try { await Q.media.put({ id, blob, type, name: f.name, size: blob.size, ts: Date.now() }); out.push({ id, type, name: f.name, size: blob.size }); }
      catch (e) { Q.toast('There is no room left to save files on this device.'); break; }
    }
    return out;
  };
  // Grid of thumbnails. Images and videos load their pictures after the HTML is on the page.
  Q.mediaGrid = (files, opt = {}) => {
    if (!files || !files.length) return '';
    const n = files.length;
    return `<div class="mgrid n${Math.min(n, 4)} ${opt.cls || ''}">${files.slice(0, opt.max || 99).map((f, i) => {
      const k = Q.kindOf(f.type), more = opt.max && i === opt.max - 1 && n > opt.max ? `<span class="more">+${n - opt.max}</span>` : '';
      const rm = opt.remove ? `<button class="mrm" data-a="${opt.remove}" data-id="${f.id}" aria-label="Remove">✕</button>` : '';
      if (k === 'image') return `<div class="mthumb"><button data-a="viewMedia" data-id="${f.id}" aria-label="Open photo"><img data-mid="${f.id}" alt=""></button>${more}${rm}</div>`;
      if (k === 'video') return `<div class="mthumb"><button data-a="viewMedia" data-id="${f.id}" aria-label="Play video"><video data-mid="${f.id}" muted playsinline preload="metadata"></video><span class="play">▶</span></button>${more}${rm}</div>`;
      return `<div class="mthumb mfile"><button data-a="viewMedia" data-id="${f.id}"><span class="ficon">${k === 'audio' ? '🎙️' : '📄'}</span><span class="fname">${esc(f.name || 'File')}</span><span class="tiny mute">${Q.fsize(f.size || 0)}</span></button>${rm}</div>`;
    }).join('')}</div>`;
  };
  Q.hydrateMedia = (root = document) => {
    for (const el of root.querySelectorAll('[data-mid]')) {
      if (el._h) continue; el._h = 1;
      Q.media.url(el.dataset.mid).then(u => { if (u) el.src = u; else el.closest('.mthumb')?.classList.add('missing'); }).catch(() => { });
    }
  };
  new MutationObserver(() => Q.hydrateMedia()).observe(document.documentElement, { childList: true, subtree: true });
  Q.A.viewMedia = async el => {
    const r = await Q.media.get(el.dataset.id).catch(() => null);
    if (!r) return Q.toast('That file is not on this device.');
    const u = await Q.media.url(r.id), k = Q.kindOf(r.type);
    const body = k === 'image' ? `<img src="${u}" alt="" class="mview">` : k === 'video' ? `<video src="${u}" controls playsinline autoplay class="mview"></video>` : k === 'audio' ? `<audio src="${u}" controls autoplay style="width:100%"></audio>` : `<div class="empty">📄 ${esc(r.name)} · ${Q.fsize(r.size)}</div>`;
    Q.sheet(`<div class="sheethead"><div class="small mute" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.name || '')} · ${Q.fsize(r.size)}</div><button class="iconbtn" data-a="closeSheet" aria-label="Close">✕</button></div>${body}
      <div class="row end"><a class="btn" href="${u}" download="${esc(r.name || 'file')}" target="_blank" rel="noopener">Save or open</a></div>`, { cls: 'mediasheet' });
  };
  // Adding buttons for a form: photos (with the camera on phones) and any other file.
  Q.addButtons = action => `<div class="row"><label class="btn small">📷 Photos or video<input type="file" accept="image/*,video/*" multiple hidden data-ch="${action}"></label><label class="btn small">📎 Any file<input type="file" multiple hidden data-ch="${action}"></label></div>`;

  // Backups carry the files too, as data URLs.
  const toData = blob => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); });
  Q.backupMedia = async () => { const all = await Q.media.all().catch(() => []); const out = []; for (const r of all) out.push({ id: r.id, type: r.type, name: r.name, size: r.size, ts: r.ts, data: await toData(r.blob) }); return out; };
  Q.restoreMedia = async list => { for (const m of list || []) { const [head, b64] = m.data.split(','), bin = atob(b64), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); const blob = new Blob([arr], { type: m.type || (head.match(/data:([^;]+)/) || [])[1] }); await Q.media.put({ id: m.id, blob, type: m.type, name: m.name, size: m.size, ts: m.ts }); } };
})();
