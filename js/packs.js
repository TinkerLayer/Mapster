'use strict';
// Resource packs: pictures and colours that take the place of Mapster's own drawings. A pack is a folder (or a .zip
// of one) with a pack.json and pictures in fixed places:
//   terrain/<kind>-<n>.png                 the symbols of the land (mountain-1, mountain-2... any number of each)
//   terrain/<kind>.<biome>-<n>.png         the same inside a biome (mountain.tundra-1), for mountain, hill, tree, pine
//   settlements/<class>-<stage>.png        a settlement of a class at a stage (village-3)
//   settlements/<style>/<class>-<stage>.png   the same in a building style (desert/village-3)
//   landmarks/<kind>-<place>.png           a landmark of a kind in a place (cave-glacier)
//   decor/compass.png                      the compass rose
// Whatever a pack leaves out is drawn as before, so a pack may change one symbol or all of them. Every picture of a
// category is painted on the same sheet (LAYOUT: its size in pixels, the point that stands on the map, and how many
// pixels make one unit), at any resolution of the same proportions.
const Packs = (() => {
  const FORMAT = 1;
  // size: the sheet, in pixels. anchor: the point of it that stands on the spot (the foot of a symbol, the middle of a
  // settlement, the centre of the compass). unit: pixels to one unit (terrain: the symbol's own size; settlements and
  // landmarks: one map unit at settlement size 1x and landmark size 1x; compass: its radius).
  const LAYOUT = {
    terrain: { size: [256, 256], anchor: [128, 208], unit: 96 },
    settlements: { size: [512, 512], anchor: [256, 352], unit: 6 },
    landmarks: { size: [256, 256], anchor: [128, 176], unit: 6 },
    compass: { size: [512, 512], anchor: [256, 256], unit: 200 },
  };
  const PICTURE = /\.(png|webp|jpe?g|gif|svg)$/i, MIME = { png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', svg: 'image/svg+xml', json: 'application/json' };
  const LIMIT = { files: 4000, bytes: 300e6 };
  let P = null; // the pack in use: { meta, colors, layout, smooth, terrain, settlements, landmarks, decor, count }
  let off = 0; // (the built-in drawings are wanted: while the example pack is made)
  const palettes = new WeakMap();

  // ---------- reading a pack ----------
  // files: [{ path, blob }]. Makes the pack the one in use and returns what it holds; throws, with a message for the
  // user, if it is no pack.
  async function use(files) {
    const main = files.filter(f => /(^|\/)pack\.json$/i.test(f.path)).sort((a, b) => a.path.length - b.path.length)[0];
    if (!main) throw new Error('it has no pack.json');
    const root = main.path.slice(0, main.path.length - 'pack.json'.length);
    let meta;
    try { meta = JSON.parse(await main.blob.text()); } catch (e) { throw new Error('its pack.json cannot be read'); }
    if (!meta || typeof meta !== 'object') throw new Error('its pack.json cannot be read');
    if (meta.format > FORMAT) throw new Error('it was made for a newer version of Mapster');
    const pack = { meta: { name: String(meta.name || 'Unnamed pack').slice(0, 80), author: String(meta.author || '').slice(0, 80), description: String(meta.description || '').slice(0, 400) },
      colors: {}, layout: {}, smooth: meta.smooth !== false, terrain: {}, settlements: {}, landmarks: {}, decor: {}, count: 0, skipped: [] };
    if (meta.colors && typeof meta.colors === 'object') for (const k in meta.colors) if (typeof meta.colors[k] === 'string' && /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(meta.colors[k].trim())) pack.colors[k] = meta.colors[k].trim();
    for (const k in LAYOUT) {
      const L = meta.layout && meta.layout[k], ok = v => Array.isArray(v) && v.length === 2 && v.every(n => typeof n === 'number' && isFinite(n) && n >= 0);
      pack.layout[k] = { size: L && ok(L.size) && L.size[0] > 0 && L.size[1] > 0 ? L.size : LAYOUT[k].size, anchor: L && ok(L.anchor) ? L.anchor : LAYOUT[k].anchor, unit: L && L.unit > 0 ? +L.unit : LAYOUT[k].unit };
    }
    const pics = files.filter(f => f.path.startsWith(root) && PICTURE.test(f.path)).slice(0, LIMIT.files), numbered = {};
    await Promise.all(pics.map(async f => {
      const rel = f.path.slice(root.length).toLowerCase(), m = /^(terrain|settlements|landmarks|decor)\/(.+)\.[a-z]+$/.exec(rel);
      let key = null, n = 0;
      if (m && m[1] === 'terrain') { const t = /^([a-z]+(?:\.[a-z]+)?)(?:-(\d+))?$/.exec(m[2]); if (t) { key = t[1]; n = +t[2] || 0; } }
      else if (m && m[1] === 'settlements') { const t = /^(?:([a-z]+)\/)?([a-z]+-[1-5])$/.exec(m[2]); if (t) key = (t[1] || '') + '/' + t[2]; }
      else if (m && /^[a-z]+(-[a-z]+)?$/.test(m[2])) key = m[2];
      if (!key) { pack.skipped.push(rel); return; }
      let img;
      try { img = await picture(f.blob, rel); } catch (e) { pack.skipped.push(rel); return; }
      if (m[1] === 'terrain') (numbered[key] = numbered[key] || []).push({ n, img }); else pack[m[1]][key] = img;
      pack.count++;
    }));
    for (const k in numbered) pack.terrain[k] = numbered[k].sort((a, b) => a.n - b.n).map(q => q.img);
    if (!pack.count && !Object.keys(pack.colors).length) throw new Error('it holds no pictures in the places Mapster looks for them, and no colours');
    P = pack;
    return info();
  }
  async function picture(blob, name) {
    const ext = (/\.([a-z]+)$/i.exec(name) || [])[1], typed = blob.type ? blob : new Blob([blob], { type: MIME[(ext || '').toLowerCase()] || 'image/png' });
    // Painted onto a canvas of its own: quick to draw, and the file is no longer needed. (createImageBitmap reads a
    // picture even while the window is in the background; an SVG, which it may refuse, is read as an image element.)
    const onCanvas = (src, w, h) => { if (!w || !h) throw new Error('empty'); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(src, 0, 0); return cv; };
    if (typeof createImageBitmap === 'function' && typed.type !== 'image/svg+xml') {
      try { const bmp = await createImageBitmap(typed), cv = onCanvas(bmp, bmp.width, bmp.height); if (bmp.close) bmp.close(); return cv; } catch (e) { /* try it as an image element */ }
    }
    const url = URL.createObjectURL(typed), img = new Image();
    try {
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('unreadable')); img.src = url; });
      return onCanvas(img, img.naturalWidth || 256, img.naturalHeight || 256);
    } finally { URL.revokeObjectURL(url); }
  }
  function clear() { P = null; }
  const info = () => (P ? { name: P.meta.name, author: P.meta.author, description: P.meta.description, pictures: P.count, colors: Object.keys(P.colors).length,
    terrain: Object.values(P.terrain).reduce((a, l) => a + l.length, 0), settlements: Object.keys(P.settlements).length, landmarks: Object.keys(P.landmarks).length, decor: Object.keys(P.decor).length,
    skipped: P.skipped.slice(0, 12), skippedCount: P.skipped.length } : null);

  // ---------- drawing with a pack ----------
  // Each draws the pack's picture in the frame the built-in drawing uses, and says whether it did.
  function put(ctx, img, L) {
    const u = L.unit;
    ctx.imageSmoothingEnabled = P.smooth; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, -L.anchor[0] / u, -L.anchor[1] / u, L.size[0] / u, L.size[1] / u);
    return true;
  }
  const on = () => P && !off;
  // (the frame: one unit is the symbol's size, its foot at the origin) kind, m: its biome material, v: which variant.
  function terrain(ctx, kind, m, v) {
    if (!on()) return false;
    const list = (m && P.terrain[kind + '.' + m]) || P.terrain[kind];
    return list ? put(ctx, list[(v >>> 0) % list.length], P.layout.terrain) : false;
  }
  // (the frame: map units at settlement size 1x, the settlement's middle at the origin)
  const settlementPic = (cls, stage, style) => (on() ? P.settlements[(style || '') + '/' + cls + '-' + stage] || P.settlements['/' + cls + '-' + stage] || null : null);
  const hasSettlement = (cls, stage, style) => !!settlementPic(cls, stage, style);
  function settlement(ctx, cls, stage, style) {
    const img = settlementPic(cls, stage, style);
    return img ? put(ctx, img, P.layout.settlements) : false;
  }
  // (the frame: the landmark's own units, its foot at the origin)
  function landmark(ctx, kind, place) {
    if (!on()) return false;
    const img = P.landmarks[kind + '-' + place];
    return img ? put(ctx, img, P.layout.landmarks) : false;
  }
  function compass(ctx, cx, cy, R) {
    if (!on() || !P.decor.compass) return false;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(R, R);
    put(ctx, P.decor.compass, P.layout.compass);
    ctx.restore();
    return true;
  }
  // A style's colours with the pack's in place of them.
  function palette(pal) {
    if (!on() || !Object.keys(P.colors).length) return pal;
    let m = palettes.get(pal);
    if (!m || m.pack !== P) palettes.set(pal, (m = { pack: P, pal: Object.assign({}, pal, P.colors) }));
    return m.pal;
  }
  // Runs fn with the built-in drawings, whatever pack is in use.
  function builtIn(fn) { off++; try { return fn(); } finally { off--; } }

  // ---------- zip files ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  // entries: [{ path, blob }] -> a .zip (stored, not compressed: pictures are compressed already).
  async function zip(entries) {
    const enc = new TextEncoder(), parts = [], central = [];
    let at = 0;
    for (const e of entries) {
      const name = enc.encode(e.path), data = new Uint8Array(await e.blob.arrayBuffer()), crc = crc32(data);
      const head = new DataView(new ArrayBuffer(30));
      head.setUint32(0, 0x04034b50, true); head.setUint16(4, 20, true); head.setUint16(6, 0x0800, true); head.setUint16(8, 0, true); head.setUint32(10, 0x00210000, true);
      head.setUint32(14, crc, true); head.setUint32(18, data.length, true); head.setUint32(22, data.length, true); head.setUint16(26, name.length, true);
      const cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true); cen.setUint16(4, 20, true); cen.setUint16(6, 20, true); cen.setUint16(8, 0x0800, true); cen.setUint32(12, 0x00210000, true);
      cen.setUint32(16, crc, true); cen.setUint32(20, data.length, true); cen.setUint32(24, data.length, true); cen.setUint16(28, name.length, true); cen.setUint32(42, at, true);
      parts.push(head, name, data); central.push(cen, name);
      at += 30 + name.length + data.length;
    }
    const size = central.reduce((a, p) => a + p.byteLength, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, entries.length, true); end.setUint16(10, entries.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
    return new Blob([...parts, ...central, end], { type: 'application/zip' });
  }
  // A .zip -> [{ path, blob }] (folders left out). Throws if it is no zip, or one this browser cannot unpack.
  async function unzip(file) {
    if (file.size > LIMIT.bytes) throw new Error('it is too big to be a resource pack');
    const buf = await file.arrayBuffer(), v = new DataView(buf), n = v.byteLength, dec = new TextDecoder();
    let e = -1;
    for (let i = n - 22; i >= Math.max(0, n - 66000); i--) if (v.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('it is not a .zip file');
    const count = v.getUint16(e + 10, true), out = [];
    let p = v.getUint32(e + 16, true);
    for (let i = 0; i < count && p + 46 <= n && out.length < LIMIT.files; i++) {
      if (v.getUint32(p, true) !== 0x02014b50) break;
      const method = v.getUint16(p + 10, true), csize = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), local = v.getUint32(p + 42, true);
      const path = dec.decode(new Uint8Array(buf, p + 46, nl)).replace(/\\/g, '/');
      p += 46 + nl + xl + cl;
      if (path.endsWith('/') || path.startsWith('__MACOSX/') || local + 30 > n) continue;
      const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true), ext = (/\.([a-z]+)$/i.exec(path) || [])[1], type = MIME[(ext || '').toLowerCase()] || '';
      if (start + csize > n) continue;
      const raw = new Uint8Array(buf, start, csize);
      if (method === 0) out.push({ path, blob: new Blob([raw], { type }) });
      else if (method === 8) {
        if (typeof DecompressionStream !== 'function') throw new Error('this browser cannot unpack a compressed .zip — unzip it and import the folder instead');
        const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        out.push({ path, blob: new Blob([await new Response(stream).arrayBuffer()], { type }) });
      }
    }
    if (!out.length) throw new Error('it is empty, or not a .zip file');
    return out;
  }

  // ---------- keeping the pack between visits ----------
  const DB = 'mapster-pack', STORE = 'files';
  const db = () => new Promise((res, rej) => {
    const q = indexedDB.open(DB, 1);
    q.onupgradeneeded = () => q.result.createObjectStore(STORE);
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
  // Keeps the pack's files (null: forgets them). Resolves to whether they are kept.
  async function keep(files) {
    try {
      const d = await db();
      await new Promise((res, rej) => { const t = d.transaction(STORE, 'readwrite'); if (files) t.objectStore(STORE).put(files, 'pack'); else t.objectStore(STORE).delete('pack'); t.oncomplete = res; t.onerror = t.onabort = () => rej(t.error); });
      d.close();
      return true;
    } catch (e) { return false; }
  }
  // Brings back the pack kept from the last visit, if there is one.
  async function restore() {
    try {
      const d = await db(), files = await new Promise((res, rej) => { const q = d.transaction(STORE).objectStore(STORE).get('pack'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
      d.close();
      return Array.isArray(files) && files.length ? await use(files) : null;
    } catch (e) { return null; }
  }

  return { FORMAT, LAYOUT, use, clear, info, terrain, settlement, hasSettlement, landmark, compass, palette, builtIn, zip, unzip, keep, restore };
})();
