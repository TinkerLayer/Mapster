'use strict';
// Colour themes and the full map renderer (used for screen and for export).
const Themes = {
  parchment: {
    name: 'Parchment', water: '#d2c7a3', shallow: '#dcd2b0', land: '#efe4c5', ink: '#3a2a1a', echo: '#6a5639', echoAlpha: 0.6,
    mountFill: '#efe4c5', shade: 'rgba(95,70,40,0.30)', snow: '#f8f3e3', hillFill: '#ece0bf', treeFill: '#cbc69a',
    treeShade: 'rgba(70,70,30,0.30)', pineFill: '#b3b28a',
    // terrain wash per terrain id: [r, g, b, strength] (strength defaults to 1)
    tints: { 1: [118, 138, 72], 2: [88, 110, 72], 3: [140, 118, 88], 4: [160, 146, 92], 5: [222, 186, 120], 6: [104, 118, 78] },
    // biome wash per biome id: [r, g, b, strength, how strongly it covers the terrain's own colour]
    btints: { 1: [64, 112, 52, 1.3, 0.6], 2: [160, 174, 178, 1.2, 0.7], 3: [220, 234, 240, 2.6, 0.9], 4: [150, 104, 140, 1, 0.6],
      5: [236, 204, 112, 1, 0.6], 6: [86, 70, 98, 1.4, 0.7], 7: [80, 58, 48, 1.5, 0.8] },
    tintAlpha: 0.22, river: '#b7c2ad', road: '#6e3d22', label: '#2e2115', seaLabel: '#4f5b55', building: '#f3e9ce',
    roof: '#a0553a', ground: '#e4d6b1', wood: '#b89468', stone: '#ddd3bd', sand: '#e9d4a4', thatch: '#cdb177', slate: '#8a7f70',
    roofAlt: '#7d6a52', fieldA: '#e2d6a2', fieldB: '#d2c78c', canvas: '#f4ecd6', dome: '#c9b48a', frame: '#e3d3ad', halo: '#efe4c5', glow: '#fffaec', stain: 0.55, grain: 0.35, vignette: 'rgba(120,85,40,0.45)',
    // biomes
    jungleFill: '#aab27a', palmFill: '#c2c08c', shrubFill: '#d4cda4', stoneFill: '#e4dccb', ice: '#f7f6ee', iceShade: 'rgba(80,110,130,0.26)',
    shroomCap: '#d49f86', shroomCap2: '#cdb07c', shroomStem: '#f1e6cc', shroomSpot: '#f8f1df', bloomFill: '#d8d6a4', blossom: '#f1d4c8', gold: '#e2c46c',
    deadFill: '#8a7258', graveFill: '#dcd5c3', curseGlow: '#b7b98f', volcFill: '#b9a78f', lava: '#cf6a3a', smoke: '#ece4cf', ash: '#6f604c',
    marble: '#f8f3e6', cursedWall: '#a39482', cursedRoof: '#5e4d45',
    jungleMount: '#d3d4a4', jungleHill: '#c9ca96', shroomMount: '#dfc6b6', shroomHill: '#dfc9b9', goldHill: '#efd99e', silverPine: '#d2d5c0',
    cursedMount: '#aa9c90', cursedShade: 'rgba(55,35,55,0.34)', bogFill: '#8e8474', padFill: '#c3c592', barrowFill: '#cdc1a4',
    ashHill: '#c4b6a0', ashShade: 'rgba(60,40,30,0.36)', ashPine: '#8e8272',
    borderInk: '#6b2a1c', borderBand: 'rgba(170,58,40,0.2)',
    // light and shade on the slopes of the ground (see Build's RELIEF): how strong, and the colour of the shade
    relief: 1, reliefDark: [78, 54, 28],
  },
  colored: {
    name: 'Watercolour', water: '#8fb8c6', shallow: '#a9ccd6', land: '#e6dcb4', ink: '#2f2a22', echo: '#3f6b7a', echoAlpha: 0.55,
    mountFill: '#d8ccae', shade: 'rgba(70,55,35,0.32)', snow: '#fbfbf7', hillFill: '#cfcf98', treeFill: '#86a863',
    treeShade: 'rgba(30,60,20,0.35)', pineFill: '#5f8b5b',
    tints: { 1: [110, 160, 80], 2: [80, 130, 90], 3: [150, 130, 105], 4: [175, 175, 110], 5: [235, 200, 130], 6: [110, 135, 95] },
    btints: { 1: [38, 128, 58, 1.3, 0.6], 2: [178, 198, 204, 1.2, 0.7], 3: [226, 242, 252, 2.6, 0.9], 4: [168, 104, 172, 1, 0.6],
      5: [250, 222, 118, 1, 0.6], 6: [72, 56, 92, 1.4, 0.7], 7: [64, 42, 36, 1.5, 0.8] },
    tintAlpha: 0.35, river: '#86b4c4', road: '#7a3b1c', label: '#231a10', seaLabel: '#23495a', building: '#f4ecd6',
    roof: '#b2482f', ground: '#ddd2ad', wood: '#a9774a', stone: '#d4cfc4', sand: '#ecd29a', thatch: '#d6b35e', slate: '#5f6670',
    roofAlt: '#4f6d8a', fieldA: '#d9d27f', fieldB: '#b8c77a', canvas: '#f7f1e0', dome: '#6fa0b8', frame: '#e9dfc2', halo: '#efe7c8', glow: '#fffcf2', stain: 0.35, grain: 0.25, vignette: 'rgba(90,70,40,0.3)',
    jungleFill: '#4e9a4c', palmFill: '#6fae5c', shrubFill: '#a3b07e', stoneFill: '#cbc8bf', ice: '#f1f9fc', iceShade: 'rgba(50,120,165,0.34)',
    shroomCap: '#bd5a73', shroomCap2: '#8c68b8', shroomStem: '#f3ead2', shroomSpot: '#fbf6ea', bloomFill: '#afd28b', blossom: '#f5b8ca', gold: '#f0c948',
    deadFill: '#5e4a44', graveFill: '#bcb8b0', curseGlow: '#9be07f', volcFill: '#71625a', lava: '#ec5a24', smoke: '#dcdad4', ash: '#4a3f3a',
    marble: '#fcf9f1', cursedWall: '#7d717a', cursedRoof: '#41364a',
    jungleMount: '#a8c488', jungleHill: '#93c273', shroomMount: '#cfa9c9', shroomHill: '#d3a7cf', goldHill: '#f2db8c', silverPine: '#bcd3c4',
    cursedMount: '#80727d', cursedShade: 'rgba(40,20,50,0.4)', bogFill: '#5e5463', padFill: '#8fc06d', barrowFill: '#93907a',
    ashHill: '#968a80', ashShade: 'rgba(45,28,22,0.4)', ashPine: '#5f5550',
    borderInk: '#4b2140', borderBand: 'rgba(150,45,120,0.24)',
    relief: 1, reliefDark: [44, 40, 34],
  },
  ink: {
    name: 'Ink', water: '#f7f6f1', shallow: '#f7f6f1', land: '#ffffff', ink: '#141414', echo: '#141414', echoAlpha: 0.45,
    mountFill: '#ffffff', shade: 'rgba(0,0,0,0.10)', snow: null, hillFill: '#ffffff', treeFill: '#ffffff',
    treeShade: 'rgba(0,0,0,0.12)', pineFill: '#ffffff', tints: {}, tintAlpha: 0, river: '#ffffff', road: '#141414',
    label: '#111111', seaLabel: '#333333', building: '#ffffff', roof: '#555555', ground: '#fafafa', wood: '#ffffff', stone: '#ffffff', sand: '#ffffff', thatch: '#ffffff', slate: '#bbbbbb',
    roofAlt: '#888888', fieldA: '#ffffff', fieldB: '#f0f0f0', canvas: '#ffffff', dome: '#dddddd', frame: '#ffffff',
    halo: '#ffffff', glow: '#ffffff', stain: 0, grain: 0.08, vignette: 'rgba(0,0,0,0)',
    jungleFill: '#ffffff', palmFill: '#ffffff', shrubFill: '#ffffff', stoneFill: '#ffffff', ice: '#ffffff', iceShade: 'rgba(0,0,0,0.10)',
    shroomCap: '#e4e4e4', shroomCap2: '#ffffff', shroomStem: '#ffffff', shroomSpot: '#ffffff', bloomFill: '#ffffff', blossom: '#ffffff', gold: '#ffffff',
    deadFill: '#555555', graveFill: '#ffffff', curseGlow: '#ffffff', volcFill: '#d6d6d6', lava: '#ffffff', smoke: '#ffffff', ash: '#141414',
    marble: '#ffffff', cursedWall: '#bbbbbb', cursedRoof: '#555555',
    jungleMount: '#ffffff', jungleHill: '#ffffff', shroomMount: '#ffffff', shroomHill: '#ffffff', goldHill: '#ffffff', silverPine: '#ffffff',
    cursedMount: '#dddddd', cursedShade: 'rgba(0,0,0,0.18)', bogFill: '#bbbbbb', padFill: '#ffffff', barrowFill: '#ffffff',
    ashHill: '#e8e8e8', ashShade: 'rgba(0,0,0,0.16)', ashPine: '#bdbdbd',
    borderInk: '#141414', borderBand: 'rgba(0,0,0,0.08)',
    relief: 0.45, reliefDark: [0, 0, 0],
  },
};

// Fantasy atlas uses its own sprite silhouettes and engraving, as well as vellum colours.
Themes.atlas = {
  ...Themes.parchment,
  name: 'Fantasy atlas', art: 'atlas', water: '#d0d5c8', shallow: '#dde0d0', land: '#f2ecd9',
  ink: '#39382e', echo: '#697b76', echoAlpha: 0.42, label: '#34362f', seaLabel: '#536b69',
  mountFill: '#eee8d6', hillFill: '#e8e7d0', shade: 'rgba(70,67,49,0.15)', snow: '#fbf8ec',
  treeFill: '#dedfca', pineFill: '#d5dac6', treeShade: 'rgba(56,68,47,0.16)',
  tints: {1:[118,134,102],2:[101,121,103],3:[160,154,134],4:[155,164,126],5:[195,175,133],6:[130,147,128]},
  tintAlpha: 0.14, river: '#aabfba', road: '#77715a', building: '#f3eedf', ground: '#e5dfcb',
  roof: '#aca38a', roofAlt: '#91978d', wood: '#c9bfa3', stone: '#e4dfd2', sand: '#e4d7b7',
  thatch: '#c3b58e', slate: '#a9afa5', fieldA: '#dfd9b9', fieldB: '#d6d6b7', canvas: '#f5efdc', dome: '#bcc5b6',
  jungleFill: '#d4dcc2', palmFill: '#dbe0c7', shrubFill: '#e0e2cc', stoneFill: '#e8e4d8',
  shroomCap: '#c6b6a5', shroomCap2: '#d7cbb7', shroomStem: '#eee8d5', shroomSpot: '#e7dfcc',
  bloomFill: '#e6e3ca', blossom: '#e3d5c8', gold: '#c2b381', deadFill: '#969181', graveFill: '#ddd9cd',
  curseGlow: '#b8c3a8', volcFill: '#c8c4b4', lava: '#a98261', smoke: '#edeadc', ash: '#7f7b6c',
  marble: '#faf6e9', cursedWall: '#bab7aa', cursedRoof: '#858878',
  jungleMount: '#dee2c9', jungleHill: '#dce0c6', shroomMount: '#e0d8ce', shroomHill: '#e0d8ce',
  goldHill: '#e8dfbb', silverPine: '#e1e5d5', cursedMount: '#c2c2b5', cursedShade: 'rgba(59,65,50,0.2)',
  bogFill: '#b7bdab', padFill: '#ced5b8', barrowFill: '#d4d1bb', ashHill: '#d3cfbf',
  ashShade: 'rgba(62,59,47,0.2)', ashPine: '#adae9e',
  frame: '#e6dfc8', halo: '#f2ecd9', glow: '#fbf8ec', stain: 0.17, grain: 0.24,
  vignette: 'rgba(100,89,56,0.16)',
  relief: 0.8, reliefDark: [62, 60, 46],
};

// Road size 1-5 (older saves used style 'trail' / 'road').
const roadSize = r => Math.max(1, Math.min(5, r.size || (r.style === 'trail' ? 2 : 3)));

const Render = (() => {
  let grainCv = null, stainCv = null;
  const patterns = new WeakMap();

  function textures() {
    if (grainCv) return;
    const r = Noise.mulberry32(99);
    grainCv = document.createElement('canvas');
    grainCv.width = grainCv.height = 256;
    const g = grainCv.getContext('2d'), img = g.createImageData(256, 256);
    for (let i = 0; i < 256 * 256; i++) {
      const v = 255 - r() * 30;
      img.data[4 * i] = v; img.data[4 * i + 1] = v * 0.99; img.data[4 * i + 2] = v * 0.96; img.data[4 * i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.strokeStyle = 'rgba(120,100,70,0.18)'; g.lineWidth = 0.6;
    for (let i = 0; i < 70; i++) {
      const x = r() * 256, y = r() * 256, a = r() * 6.28, l = 4 + r() * 12;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    stainCv = document.createElement('canvas');
    stainCv.width = 320; stainCv.height = 320;
    const s = stainCv.getContext('2d'), si = s.createImageData(320, 320), n = Noise.perlin(4242);
    for (let j = 0; j < 320; j++) for (let i = 0; i < 320; i++) {
      const v = Noise.fbm(n, i / 60, j / 60, 5), k = 4 * (j * 320 + i), c = 255 - Math.max(0, (v + 0.3)) * 70;
      si.data[k] = c; si.data[k + 1] = c * 0.97; si.data[k + 2] = c * 0.9; si.data[k + 3] = 255;
    }
    s.putImageData(si, 0, 0);
  }

  function grainPattern(ctx) {
    let p = patterns.get(ctx);
    if (!p) {
      p = ctx.createPattern(grainCv, 'repeat');
      if (p.setTransform) p.setTransform(new DOMMatrix([0.6, 0, 0, 0.6, 0, 0]));
      patterns.set(ctx, p);
    }
    return p;
  }

  // Road sizes: 1 footpath, 2 trail, 3 road, 4 highway, 5 paved merchant route (drawn as a cobbled double line).
  const ROAD = {
    1: { dash: [0.4, 3.2], w: 1.0, color: 'road', alpha: 0.75 },
    2: { dash: [0.5, 3.6], w: 1.5, color: 'road', alpha: 1 },
    3: { dash: [6, 4], w: 1.4, color: 'road', alpha: 1 },
    4: { dash: [11, 2.6], w: 2.0, color: 'road', alpha: 1 },
    sea: { dash: [3, 5], w: 1.1, color: 'echo', alpha: 0.75 },
  };

  // A colour ('#rrggbb') let through by a (0: not at all, 1: wholly solid).
  const sheer = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

  // The paper: its stains, its grain, and the darkening toward its edges, laid over what is drawn so far.
  function paper(ctx, pal, W, H) {
    ctx.globalCompositeOperation = 'multiply';
    if (pal.stain) { ctx.globalAlpha = pal.stain; ctx.drawImage(stainCv, 0, 0, W, H); }
    ctx.globalAlpha = pal.grain; ctx.fillStyle = grainPattern(ctx); ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.56);
    vg.addColorStop(0, 'rgba(255,255,255,0)'); vg.addColorStop(1, pal.vignette);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }

  // The rivers (R: Build's riverCourses; coast: the land, as a path). A river is outlined where it runs over land,
  // and nowhere else: it has no banks in the water it runs out into. At a mouth the shoreline opens: the mouth's
  // water is painted as the sea is where it lies (its shallows, under the same paper), with the river's own colour
  // over it, strong where the mouth begins and gone at the shore; into a lake, which is fresh water like the river,
  // it is the river's colour throughout. The banks of the mouth are drawn over that, as far as the shore.
  function drawRivers(ctx, R, pal, coast, echo, W, H) {
    const lines = pass => {
      for (const part of R.parts) {
        const p = part.pts, w = part.w, n = p.length / 2;
        for (let i = 0; i < n - 1; i += 3) {
          const e = Math.min(n - 1, i + 3);
          ctx.beginPath(); ctx.moveTo(p[2 * i], p[2 * i + 1]);
          for (let q = i + 1; q <= e; q++) ctx.lineTo(p[2 * q], p[2 * q + 1]);
          const ww = w[Math.round((i + e) / 2)];
          ctx.lineWidth = pass ? ww : ww + 1.4 + Math.min(1, ww * 0.08);
          ctx.stroke();
        }
      }
    };
    // The pool at the foot of a waterfall (ink: its outline), in the falls' own frame.
    const pools = ink => {
      for (const f of R.falls) {
        if (f.into === 'sea' || f.into === 'lake') continue;
        const g = fallShape(f);
        ctx.save();
        ctx.translate(f.x, f.y); ctx.rotate(Math.atan2(f.ty, f.tx));
        ctx.beginPath(); ctx.ellipse(g.len + g.pool * 0.55, 0, g.pool + ink, g.foot + 1.2 + ink, 0, 0, 2 * Math.PI); ctx.fill();
        ctx.restore();
      }
    };
    ctx.save(); ctx.clip(coast, 'evenodd');
    ctx.strokeStyle = ctx.fillStyle = pal.ink;
    lines(0); pools(0.8);
    ctx.restore();
    for (const m of R.mouths) {
      ctx.save(); ctx.clip(m.water);
      if (m.kind === 'sea') {
        ctx.fillStyle = pal.shallow; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = pal.echo; ctx.lineWidth = 0.8;
        echo.forEach((p, i) => { ctx.globalAlpha = pal.echoAlpha * (1 - i * 0.27); ctx.stroke(p); });
        ctx.globalAlpha = 1;
        paper(ctx, pal, W, H);
        const g = ctx.createLinearGradient(m.ax[0], m.ax[1], m.ax[2], m.ax[3]);
        g.addColorStop(0, sheer(pal.river, 1)); g.addColorStop(0.35, sheer(pal.river, 0.8)); g.addColorStop(1, sheer(pal.river, 0));
        ctx.fillStyle = g;
      } else ctx.fillStyle = pal.river;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    ctx.save(); ctx.clip(coast, 'evenodd');
    ctx.fillStyle = pal.ink;
    for (const m of R.mouths) ctx.fill(m.banks);
    ctx.restore();
    ctx.strokeStyle = ctx.fillStyle = pal.river;
    lines(1); pools(0);
    // Big rivers get faint current strokes drawn along the flow.
    ctx.strokeStyle = pal.echo; ctx.lineWidth = 0.45; ctx.globalAlpha = 0.45;
    ctx.beginPath();
    for (const part of R.parts) {
      const p = part.pts, w = part.w, n = p.length / 2;
      for (let i = 2; i < n - 3; i += 5) {
        if (w[i] < 6) continue;
        const tx = p[2 * i + 2] - p[2 * i], ty = p[2 * i + 3] - p[2 * i + 1], L = Math.hypot(tx, ty) || 1;
        const off = (Noise.hash2(part.id, Math.round(p[2 * i]) + i, 3) - 0.5) * w[i] * 0.5, nx = -ty / L * off, ny = tx / L * off;
        ctx.moveTo(p[2 * i] + nx, p[2 * i + 1] + ny);
        ctx.lineTo(p[2 * i + 4] + nx, p[2 * i + 5] + ny);
      }
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // k: how much wider than usual the roads are drawn (Settlements.lineScale); their dashes grow with them.
  function drawRoads(ctx, roads, pal, parts, k = 1) {
    const sorted = roads.slice().sort((a, b) => (a.style === 'sea' ? 0 : roadSize(a)) - (b.style === 'sea' ? 0 : roadSize(b)));
    for (const r of sorted) {
      const P = new Path2D(), size = roadSize(r);
      for (const part of (r.style !== 'sea' && parts && parts.get(r.id)) || [r.pts]) P.addPath(Geo.polyPath(part));
      if (r.style !== 'sea' && size >= 5) {
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.5 * k + 1.3; ctx.stroke(P);
        ctx.strokeStyle = pal.stone; ctx.lineWidth = 2.5 * k; ctx.stroke(P);
        ctx.strokeStyle = pal.road; ctx.lineWidth = 0.45 * k; ctx.setLineDash([1.4 * k, 1.6 * k]); ctx.stroke(P);
        continue;
      }
      const st = r.style === 'sea' ? ROAD.sea : ROAD[size];
      ctx.setLineDash(st.dash.map(d => d * k)); ctx.lineWidth = st.w * k; ctx.strokeStyle = pal[st.color]; ctx.globalAlpha = st.alpha;
      ctx.stroke(P);
    }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }

  // A wash laid over the map from a grid of values, one to a cell (lv: see Geo.smoothRows). The grid is read as a
  // smooth surface for every pixel that is drawn, so the wash is as even as it is soft at any size, on the screen
  // and in an export: no cell of the grid shows in it. view: { k, x, y }, as for draw; W, H: the size of the map.
  // paint(row, d, p, w) puts one row of w values into the pixels d from p on (four numbers to a pixel: red, green,
  // blue, and how solid it is). keep: an object that holds the picture's memory from one call to the next.
  // The surface is worked out for every second pixel each way (WASH_STEP) and enlarged smoothly from that: it has
  // nothing so fine in it that this would show. Where a great many pixels are drawn (a large export), the steps are
  // wider, so that no more than WASH_MOST values are worked out.
  const WASH_STEP = 2, WASH_MOST = 6e6;
  function wash(ctx, lv, view, W, H, keep, paint) {
    const { k, x: tx, y: ty } = view, cv = ctx.canvas;
    // the part of the canvas the map covers, in whole pixels
    const X0 = Math.max(0, Math.floor(tx)), Y0 = Math.max(0, Math.floor(ty));
    const X1 = Math.min(cv.width, Math.ceil(tx + W * k)), Y1 = Math.min(cv.height, Math.ceil(ty + H * k));
    if (X1 <= X0 || Y1 <= Y0) return;
    const q = Math.max(WASH_STEP, Math.sqrt((X1 - X0) * (Y1 - Y0) / WASH_MOST));
    // The values are worked out at places that are fixed on the map, whatever part of it is drawn (so a part drawn
    // by itself, as a page of a tiled export is, matches the parts beside it), from one step outside what is drawn.
    const ax = tx + (Math.floor((X0 - tx) / q) - 1) * q, ay = ty + (Math.floor((Y0 - ty) / q) - 1) * q;
    const w = Math.ceil((X1 - ax) / q) + 1, h = Math.ceil((Y1 - ay) / q) + 1;
    if (!keep.cv) keep.cv = document.createElement('canvas');
    if (!keep.img || keep.cv.width !== w || keep.cv.height !== h) { keep.cv.width = w; keep.cv.height = h; keep.img = new ImageData(w, h); }
    const d = keep.img.data;
    Geo.smoothRows(lv, (ax + q / 2 - tx) / k, q / k, w, (ay + q / 2 - ty) / k, q / k, h, (j, row) => paint(row, d, 4 * j * w, w));
    keep.cv.getContext('2d').putImageData(keep.img, 0, 0);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(keep.cv, 0, 0, w, h, ax, ay, w * q, h * q);
    ctx.restore();
  }
  const reliefKeep = {};
  // Cliffs: a line along the top with hachures down the face, as on old maps.
  function drawCliffs(ctx, cliffs, pal, clip) {
    ctx.save();
    if (clip) ctx.clip(clip, 'evenodd');
    ctx.strokeStyle = pal.ink; ctx.setLineDash([]);
    ctx.globalAlpha = 0.85; ctx.lineWidth = 1.05; ctx.stroke(cliffs.line);
    ctx.globalAlpha = 0.72; ctx.lineWidth = 0.55; ctx.stroke(cliffs.ticks);
    ctx.restore();
  }
  // The measures of a waterfall as it is drawn: half its width at the lip and at the foot, its length, and how far
  // the pool at its foot reaches along the river.
  const fallShape = f => { const lip = Math.max(2.5, f.w / 2 + 0.9); return { lip, foot: lip * 1.22 + 0.7, len: f.len, pool: Math.max(3.8, 2.6 + 0.42 * f.w) }; };
  // A waterfall, a landmark of its river: the river ends at the lip, which lies along the cliff's edge; white water
  // falls from there the way the river runs, widening a little, streaked as it falls; and it ends in foam, in the
  // pool the river runs on from (the pool is drawn with the river) or in the sea or lake it falls into.
  function drawFall(ctx, f, pal) {
    const { lip, foot, len: L } = fallShape(f), s = f.sl * lip, rnd = q => Noise.hash2(Math.round(f.x * 3), Math.round(f.y * 3), q);
    ctx.save();
    ctx.translate(f.x, f.y); ctx.rotate(Math.atan2(f.ty, f.tx)); // (x runs the way the water falls, y across it)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // the white water: from the lip (which slants as the cliff's edge does) to the foot, its sides drawn in a little
    const veil = new Path2D();
    veil.moveTo(s - 0.5, lip);
    veil.quadraticCurveTo(L * 0.5, (lip + foot) / 2 - 0.35, L, foot);
    veil.lineTo(L, -foot);
    veil.quadraticCurveTo(L * 0.5, -(lip + foot) / 2 + 0.35, -s - 0.5, -lip);
    veil.closePath();
    ctx.fillStyle = pal.glow; ctx.fill(veil);
    // its streaks, each broken once
    ctx.strokeStyle = pal.echo; ctx.globalAlpha = 0.75; ctx.lineWidth = 0.42;
    ctx.beginPath();
    const count = Math.max(2, Math.min(7, Math.round(lip / 0.95)));
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) / count * 2 - 1, y0 = u * (lip - 0.7), y1 = u * (foot - 0.9), x0 = f.sl * y0 + 0.7 + rnd(i) * 1.2, x1 = L - 1 - rnd(i + 9) * 1.2, gap = 0.35 + rnd(i + 19) * 0.3;
      ctx.moveTo(x0, y0); ctx.lineTo(x0 + (x1 - x0) * (gap - 0.07), y0 + (y1 - y0) * (gap - 0.07));
      ctx.moveTo(x0 + (x1 - x0) * (gap + 0.07), y0 + (y1 - y0) * (gap + 0.07)); ctx.lineTo(x1, y1);
    }
    ctx.stroke();
    // its sides, and the edge it comes over
    ctx.strokeStyle = pal.ink; ctx.globalAlpha = 0.9; ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(s - 0.5, lip); ctx.quadraticCurveTo(L * 0.5, (lip + foot) / 2 - 0.35, L, foot);
    ctx.moveTo(-s - 0.5, -lip); ctx.quadraticCurveTo(L * 0.5, -(lip + foot) / 2 + 0.35, L, -foot);
    ctx.stroke();
    ctx.globalAlpha = 0.6; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(s - 0.2, lip - 0.3); ctx.quadraticCurveTo(-0.9, 0, -s - 0.2, -lip + 0.3); ctx.stroke();
    // the foam at its foot: a row of white billows, outlined where they lie on the water below
    const n = Math.max(3, Math.round(foot * 2 / 2.5)), r = foot / n * 1.3;
    ctx.fillStyle = pal.glow; ctx.globalAlpha = 1;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
      const y = -foot + (i + 0.5) * (2 * foot / n), x = L + (0.25 + 0.55 * ((i + (rnd(40) < 0.5 ? 0 : 1)) % 2)) * r;
      ctx.beginPath();
      if (!pass) { ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill(); }
      else { ctx.strokeStyle = pal.ink; ctx.globalAlpha = 0.8; ctx.lineWidth = 0.5; ctx.arc(x, y, r, -1.25, 1.25); ctx.stroke(); }
    }
    // and the rings it sends out over the water: within its pool, or out over the sea or lake it falls into
    const { pool } = fallShape(f), open = f.into === 'sea' || f.into === 'lake';
    ctx.strokeStyle = pal.echo; ctx.globalAlpha = 0.6; ctx.lineWidth = 0.4;
    if (!open) { ctx.beginPath(); ctx.ellipse(L + pool * 0.55, 0, pool - 0.5, foot + 0.7, 0, 0, 2 * Math.PI); ctx.clip(); }
    for (let i = 0; i < (open ? 3 : 2); i++) { ctx.beginPath(); ctx.arc(L - foot * 0.5 + i * 1.3, 0, foot * 1.2 + 1.5 + i * (open ? 1.7 : 1.2), -0.55 + i * 0.1, 0.55 - i * 0.1); ctx.stroke(); }
    ctx.restore();
  }

  // Realm borders: a dash-dot line over a soft coloured band, like hand-coloured old maps. Province borders: a finer
  // dotted line. Each kind is stroked as one path, so bands don't darken where borders meet.
  const BORDER = {
    realm: { w: 1.8, dash: [8, 3.2, 0.01, 3.2], band: 12, bandA: 1 },
    province: { w: 2, dash: [0.01, 4.2], band: 8, bandA: 1 },
  };
  function drawBorders(ctx, borders, pal, clip) {
    ctx.save();
    if (clip) ctx.clip(clip, 'evenodd');
    for (const kind of ['province', 'realm']) {
      const st = BORDER[kind], P = new Path2D();
      let any = false;
      for (const b of borders) if ((b.kind === 'province') === (kind === 'province') && b.pts.length >= 4) { P.addPath(Geo.polyPath(b.pts)); any = true; }
      if (!any) continue;
      if (pal.borderBand) { ctx.globalAlpha = st.bandA; ctx.strokeStyle = pal.borderBand; ctx.lineWidth = st.band; ctx.stroke(P); }
      ctx.globalAlpha = 0.35; ctx.strokeStyle = pal.halo; ctx.lineWidth = st.w + 1.6; ctx.stroke(P); // keeps it legible over busy terrain
      ctx.globalAlpha = 1; ctx.setLineDash(st.dash); ctx.strokeStyle = pal.borderInk || pal.ink; ctx.lineWidth = st.w; ctx.stroke(P);
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // view: {k, x, y} maps world -> device pixels. opt.rect: visible world rectangle (for culling).
  function draw(ctx, S, G, view, opt = {}) {
    textures();
    const base = Themes[S.settings.theme] || Themes.parchment, pal = typeof Packs !== 'undefined' ? Packs.palette(base) : base;
    Settlements.setScale(Settlements.scaleFor ? Settlements.scaleFor(S) : S.settings.cityScale);
    const { k, x: tx, y: ty } = view, W = S.W, H = S.H;
    const rect = opt.rect || { x0: 0, y0: 0, x1: W, y1: H };
    ctx.save();
    ctx.setTransform(k, 0, 0, k, tx, ty);
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // sea
    ctx.fillStyle = pal.water; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = pal.shallow; ctx.fill(G.shallow, 'evenodd');
    ctx.strokeStyle = pal.echo; ctx.lineWidth = 0.8;
    G.echo.forEach((p, i) => { ctx.globalAlpha = pal.echoAlpha * (1 - i * 0.27); ctx.stroke(p); });
    ctx.globalAlpha = 1;

    // land + terrain wash
    ctx.fillStyle = pal.land; ctx.fill(G.coast, 'evenodd');
    if (pal.tintAlpha) {
      ctx.save(); ctx.clip(G.coast, 'evenodd');
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(G.tint, 0, 0, S.gw * S.cell, S.gh * S.cell);
      ctx.restore();
    }
    // the lie of the land: light and shade on its slopes, as a soft wash
    const shade = S.settings.relief === false ? 0 : pal.relief == null ? 1 : pal.relief;
    if (shade && G.relief) {
      const c = pal.reliefDark || [64, 46, 28], solid = shade * 255;
      ctx.save(); ctx.clip(G.coast, 'evenodd');
      wash(ctx, G.relief, view, W, H, reliefKeep, (row, d, p, w) => {
        for (let i = 0; i < w; i++, p += 4) { d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = row[i] * solid; }
      });
      ctx.restore();
    }

    // paper texture
    paper(ctx, pal, W, H);

    // inland lakes are fresh water: coloured like the rivers that feed them
    if (G.lakes) { ctx.fillStyle = pal.river; ctx.fill(G.lakes, 'evenodd'); }

    // glacier margins
    if (G.iceEdge) {
      ctx.save(); ctx.clip(G.coast, 'evenodd');
      ctx.strokeStyle = pal.ink; ctx.globalAlpha = 0.55; ctx.lineWidth = 0.9; ctx.stroke(G.iceEdge);
      ctx.restore();
    }

    // coast ink
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.9; ctx.stroke(G.coast);

    if (G.cliffs && G.cliffs.list.length) drawCliffs(ctx, G.cliffs, pal, G.coast);
    for (const cy of G.canyons || []) Settlements.drawCanyon(ctx, cy, pal);
    if (G.rivers) {
      drawRivers(ctx, G.rivers, pal, G.coast, G.echo, W, H);
      for (const f of G.rivers.falls) drawFall(ctx, f, pal);
    }
    const roadK = Settlements.lineScale ? Settlements.lineScale(S, 'roads') : 1;
    drawRoads(ctx, S.roads, pal, G.roadParts, roadK);
    for (const sp of G.spans || []) Settlements.drawSpan(ctx, sp, pal, roadK);
    for (const b of G.bridges || []) Settlements.drawBridge(ctx, b, pal);
    for (const j of G.junctions || []) Settlements.drawCrossroads(ctx, j, pal);

    Symbols.drawAll(ctx, G.symbols, k, tx, ty, pal, rect);
    ctx.setTransform(k, 0, 0, k, tx, ty);
    for (const t of G.portals || []) Settlements.drawPortal(ctx, t, pal);
    // Borders run over the land (and across lakes) and stop at the shore.
    if (S.borders && S.borders.length) {
      const clip = new Path2D();
      clip.addPath(G.coast);
      if (G.lakes) clip.addPath(G.lakes);
      if (opt.politicalBorders) NationBorders.draw(ctx, opt.politicalBorders, pal, clip);
      else drawBorders(ctx, S.borders, pal, clip);
    }

    // Settlements and landmarks, the ones further up the map first.
    const marks = S.landmarks || [], placeOf = m => (G.markInfo && G.markInfo.get(m.id)) || 'plains';
    const byY = S.cities.concat(marks).sort((a, b) => a.y - b.y);
    for (const c of byY) { if (c.kind) Landmarks.draw(ctx, c, placeOf(c), pal); else Settlements.draw(ctx, c, G.cityInfo && G.cityInfo.get(c.id), pal); }
    for (const m of marks) Landmarks.drawLabel(ctx, m, pal, placeOf(m));
    for (const c of S.cities) Settlements.drawLabel(ctx, c, pal);
    for (const L of S.labels) Symbols.drawLabel(ctx, L, pal);
    ctx.globalAlpha = 1;

    const set = S.settings;
    if (set.border) Symbols.drawBorder(ctx, S, pal);
    if (set.compass) {
      const R = Math.min(W, H) * 0.07, m = R + (set.border ? 44 : 28);
      const pos = set.compassPos || 'br';
      const cx = pos[1] === 'l' ? m : W - m, cy = pos[0] === 't' ? m + R * 0.25 : H - m;
      Symbols.drawCompass(ctx, cx, cy, R, pal);
    }
    if (set.title && set.title.trim()) Symbols.drawTitle(ctx, set.title.trim(), S, pal);
    if (set.scaleBar) Symbols.drawScaleBar(ctx, S, pal);
    ctx.restore();
  }

  return { draw, wash };
})();
