'use strict';
// Landmarks: ten kinds of notable place that are not settlements (a cave, a lair, a battlefield, a wreck, a great
// tree, a monument, a portal, a spring, a rock, a tomb). A landmark stands anywhere on the map, on land or on water,
// and takes the form of where it stands: each kind has a variant for every terrain and biome, for the sea and for a
// lake (a cave is a sea arch on the sea, an ice cave on a glacier, a lava tube in the ashlands...).
const Landmarks = (() => {
  const FONT = Symbols.FONT, TAU = Math.PI * 2;
  const PACK = typeof Packs !== 'undefined' ? Packs : null; // (resource packs, where js/packs.js is loaded)

  const KINDS = [['cave', 'Cave'], ['lair', 'Lair'], ['battle', 'Battlefield'], ['wreck', 'Wreck'], ['tree', 'Great tree'],
    ['monument', 'Monument'], ['portal', 'Portal'], ['spring', 'Spring'], ['rock', 'Rock'], ['tomb', 'Tomb']];
  // Where a landmark can stand: the terrains, the biomes, the sea and a lake: [key, its name, "in/on it"].
  const PLACES = [['plains', 'open land', 'on open land'], ['forest', 'forest', 'in a forest'], ['pines', 'pine forest', 'in a pine forest'], ['hills', 'hills', 'in the hills'],
    ['mountains', 'mountains', 'in the mountains'], ['desert', 'desert', 'in the desert'], ['swamp', 'marshland', 'in marshland'], ['jungle', 'jungle', 'in the jungle'],
    ['tundra', 'tundra', 'in the tundra'], ['glacier', 'glacier', 'on a glacier'], ['mushroom', 'mushroom groves', 'in mushroom groves'], ['blessed', 'blessed lands', 'in blessed lands'],
    ['cursed', 'cursed lands', 'in cursed lands'], ['ashlands', 'ashlands', 'in the ashlands'], ['sea', 'the sea', 'on the sea'], ['lake', 'a lake', 'on a lake']];
  const TER_PLACE = ['plains', 'forest', 'pines', 'mountains', 'hills', 'desert', 'swamp'];
  const BIO_PLACE = [null, 'jungle', 'tundra', 'glacier', 'mushroom', 'blessed', 'cursed', 'ashlands'];

  // What each kind is in each place: [what it is called, the form it is drawn in].
  const VARIANTS = {
    cave: {
      plains: ['Hollow', 'knoll'], forest: ['Root cave', 'knoll'], pines: ['Bear cave', 'knoll'], hills: ['Hillside cave', 'knoll'],
      mountains: ['Cavern', 'crag'], desert: ['Rock shelter', 'crag'], swamp: ['Sunken grotto', 'knoll'], jungle: ['Vine cave', 'knoll'],
      tundra: ['Frost cave', 'knoll'], glacier: ['Ice cave', 'crag'], mushroom: ['Spore hollow', 'knoll'], blessed: ['Crystal grotto', 'crag'],
      cursed: ['The maw', 'crag'], ashlands: ['Lava tube', 'crag'], sea: ['Sea arch', 'arch'], lake: ['Lake grotto', 'arch'],
    },
    lair: {
      plains: ['Beast’s den', 'den'], forest: ['Spider’s nest', 'web'], pines: ['Troll den', 'den'], hills: ['Wyvern’s roost', 'dragon'],
      mountains: ['Dragon’s lair', 'dragon'], desert: ['Sandworm pit', 'serpent'], swamp: ['Hydra’s pool', 'serpent'], jungle: ['Great serpent', 'serpent'],
      tundra: ['Yeti den', 'den'], glacier: ['Frost wyrm’s lair', 'dragon'], mushroom: ['Spore beast’s burrow', 'den'], blessed: ['Griffin’s eyrie', 'nest'],
      cursed: ['Ghoul warren', 'den'], ashlands: ['Fire drake’s lair', 'dragon'], sea: ['Sea serpent', 'serpent'], lake: ['Lake monster', 'serpent'],
    },
    battle: {
      plains: ['Battlefield', 'field'], forest: ['Woodland ambush', 'field'], pines: ['Pinewood ambush', 'field'], hills: ['Last stand', 'field'],
      mountains: ['Pass of the fallen', 'field'], desert: ['Buried host', 'field'], swamp: ['Drowned host', 'field'], jungle: ['Overgrown field', 'field'],
      tundra: ['Frozen field', 'field'], glacier: ['Host in the ice', 'field'], mushroom: ['Mouldering field', 'field'], blessed: ['Field of honour', 'field'],
      cursed: ['Field of bones', 'field'], ashlands: ['Scorched field', 'field'], sea: ['Sea fight', 'seafight'], lake: ['Lake battle', 'seafight'],
    },
    wreck: {
      plains: ['Stranded ship', 'hull'], forest: ['Overgrown hull', 'hull'], pines: ['Hull in the pines', 'hull'], hills: ['Ship on the hill', 'hull'],
      mountains: ['Ark on the mountain', 'hull'], desert: ['Ship of the sands', 'ribs'], swamp: ['Rotting barge', 'hull'], jungle: ['Vine-bound hull', 'hull'],
      tundra: ['Snowbound ship', 'hull'], glacier: ['Icebound ship', 'hull'], mushroom: ['Mouldering hull', 'hull'], blessed: ['Hallowed ark', 'hull'],
      cursed: ['Ghost ship', 'hull'], ashlands: ['Burnt hulk', 'ribs'], sea: ['Shipwreck', 'sunk'], lake: ['Sunken barge', 'sunk'],
    },
    tree: {
      plains: ['Elder oak', 'oak'], forest: ['Ancient beech', 'beech'], pines: ['Great fir', 'fir'], hills: ['Windswept hawthorn', 'hawthorn'],
      mountains: ['Bristlecone pine', 'bristlecone'], desert: ['Baobab', 'baobab'], swamp: ['Drowned cypress', 'cypress'], jungle: ['Banyan', 'banyan'],
      tundra: ['Frost larch', 'larch'], glacier: ['Ice-bound birch', 'birch'], mushroom: ['Great toadstool', 'toadstool'], blessed: ['Golden ginkgo', 'ginkgo'],
      cursed: ['Hanging elm', 'hanging'], ashlands: ['Charred snag', 'charred'], sea: ['Isle palm', 'palm'], lake: ['Isle willow', 'willow'],
    },
    monument: {
      plains: ['Colossus', 'statue'], forest: ['Carved trunk', 'totem'], pines: ['Totem pole', 'totem'], hills: ['Standing king', 'statue'],
      mountains: ['Carved king', 'niche'], desert: ['Obelisk', 'obelisk'], swamp: ['Sunken idol', 'head'], jungle: ['Stone head', 'head'],
      tundra: ['Rune stone', 'runestone'], glacier: ['Ice statue', 'statue'], mushroom: ['Spore idol', 'idol'], blessed: ['Winged statue', 'statue'],
      cursed: ['Dread idol', 'idol'], ashlands: ['Obsidian needle', 'obelisk'], sea: ['Colossus of the sea', 'statue'], lake: ['Lake guardian', 'statue'],
    },
    portal: {
      plains: ['Stone gate', 'arch'], forest: ['Elder gate', 'living'], pines: ['Timber gate', 'torii'], hills: ['Stone ring', 'ring'],
      mountains: ['Mountain door', 'door'], desert: ['Sun gate', 'arch'], swamp: ['Mist gate', 'arch'], jungle: ['Serpent gate', 'arch'],
      tundra: ['Rune gate', 'arch'], glacier: ['Ice gate', 'arch'], mushroom: ['Fairy ring', 'ring'], blessed: ['Heaven’s gate', 'arch'],
      cursed: ['Dread gate', 'arch'], ashlands: ['Hellgate', 'arch'], sea: ['Sea gate', 'arch'], lake: ['Lake gate', 'arch'],
    },
    spring: {
      plains: ['Spring', 'pool'], forest: ['Forest pool', 'pool'], pines: ['Tarn', 'pool'], hills: ['Wishing well', 'well'],
      mountains: ['Mountain spring', 'cascade'], desert: ['Oasis', 'pool'], swamp: ['Will-o’-wisp mere', 'pool'], jungle: ['Lagoon', 'cascade'],
      tundra: ['Hot spring', 'pool'], glacier: ['Geyser', 'geyser'], mushroom: ['Glowing pool', 'pool'], blessed: ['Sacred fount', 'fountain'],
      cursed: ['Black pool', 'pool'], ashlands: ['Fire pit', 'pool'], sea: ['Maelstrom', 'whirl'], lake: ['Whirlpool', 'whirl'],
    },
    rock: {
      plains: ['Lone rock', 'tor'], forest: ['Mossy boulder', 'tor'], pines: ['Crag', 'needle'], hills: ['Tor', 'tor'],
      mountains: ['The needle', 'needle'], desert: ['Mesa', 'mesa'], swamp: ['Sinking stones', 'tor'], jungle: ['Karst towers', 'karst'],
      tundra: ['Giant’s stone', 'erratic'], glacier: ['Ice spire', 'needle'], mushroom: ['Stone caps', 'hoodoo'], blessed: ['Crystal spires', 'crystals'],
      cursed: ['Skull rock', 'skull'], ashlands: ['Basalt columns', 'columns'], sea: ['Sea stacks', 'stacks'], lake: ['Lake rocks', 'stacks'],
    },
    tomb: {
      plains: ['Barrow', 'barrow'], forest: ['Dolmen', 'dolmen'], pines: ['Stone ship', 'stoneship'], hills: ['Cairn', 'cairn'],
      mountains: ['Rock tomb', 'rockcut'], desert: ['Pyramid', 'pyramid'], swamp: ['Sunken crypt', 'mausoleum'], jungle: ['Step tomb', 'steps'],
      tundra: ['Snow barrow', 'barrow'], glacier: ['Ice tomb', 'icetomb'], mushroom: ['Cap crypt', 'mausoleum'], blessed: ['Saint’s tomb', 'mausoleum'],
      cursed: ['Mausoleum', 'mausoleum'], ashlands: ['Ash vault', 'mausoleum'], sea: ['Isle of the dead', 'islet'], lake: ['Isle of the dead', 'islet'],
    },
  };
  // What suits a spot, for a landmark placed on "Auto" and for the ones a generated map gets: kind -> weight.
  const AUTO = {
    sea: { wreck: 4, lair: 3, rock: 3, spring: 2, monument: 1, battle: 1, cave: 1.5, tomb: 1 },
    lake: { lair: 3, tree: 2, tomb: 2, rock: 2, wreck: 1, spring: 1 },
    plains: { battle: 4, tomb: 3, tree: 3, monument: 3, rock: 2, spring: 2, portal: 1, lair: 1, cave: 1 },
    forest: { tree: 4, lair: 3, portal: 3, tomb: 2, spring: 2, monument: 2, cave: 2, battle: 1 },
    pines: { tree: 3, lair: 3, tomb: 3, monument: 3, portal: 2, spring: 1, cave: 2, rock: 1 },
    hills: { tomb: 4, portal: 3, cave: 3, lair: 2, spring: 2, rock: 3, battle: 2, monument: 2 },
    mountains: { cave: 4, lair: 4, portal: 3, monument: 2, tomb: 3, rock: 3, spring: 2, battle: 1 },
    desert: { tomb: 4, monument: 4, spring: 3, rock: 3, lair: 2, wreck: 2, portal: 2, cave: 1, battle: 1 },
    swamp: { lair: 3, spring: 3, monument: 2, tomb: 2, tree: 3, wreck: 2, rock: 1, portal: 1 },
    jungle: { tomb: 4, monument: 4, tree: 3, lair: 3, spring: 3, rock: 2, cave: 2, portal: 2 },
    tundra: { monument: 3, tomb: 3, lair: 3, spring: 2, rock: 3, cave: 2, wreck: 1, battle: 2, tree: 1 },
    glacier: { cave: 4, wreck: 3, lair: 3, rock: 3, spring: 3, tomb: 2, portal: 2, monument: 1 },
    mushroom: { tree: 4, portal: 4, rock: 2, lair: 2, spring: 3, monument: 2, tomb: 2, cave: 2 },
    blessed: { tree: 4, spring: 4, portal: 3, monument: 3, tomb: 3, rock: 2, lair: 1, battle: 1 },
    cursed: { tomb: 4, tree: 3, battle: 3, rock: 3, monument: 3, portal: 3, lair: 2, cave: 2, spring: 2, wreck: 1 },
    ashlands: { cave: 3, lair: 4, portal: 3, spring: 3, rock: 3, monument: 2, tomb: 2, wreck: 1, battle: 1, tree: 1 },
  };
  // r: a random number in [0, 1); skip: kinds to leave out if any other is left.
  function autoKind(place, r, skip = []) {
    const w = AUTO[place] || AUTO.plains;
    let list = Object.keys(w).filter(k => !skip.includes(k));
    if (!list.length) list = Object.keys(w);
    let t = r * list.reduce((a, k) => a + w[k], 0);
    for (const k of list) { t -= w[k]; if (t < 0) return k; }
    return list[list.length - 1];
  }

  const isKind = k => VARIANTS.hasOwnProperty(k), isPlace = p => PLACES.some(q => q[0] === p);
  const kindName = k => (KINDS.find(q => q[0] === k) || [k, k])[1];
  const placeName = p => (PLACES.find(q => q[0] === p) || [p, p])[1], placePhrase = p => (PLACES.find(q => q[0] === p) || [p, p, 'in ' + p])[2];
  const variant = (kind, place) => { const V = VARIANTS[kind] || VARIANTS.cave; return V[place] || V.plains; };
  const variantName = (kind, place) => variant(kind, place)[0];

  // The place a point lies in: the sea or a lake (bodies: Geo.waterBodies), else the biome there, else the terrain.
  function placeAt(S, bodies, x, y) {
    const i = Math.floor(x / S.cell), j = Math.floor(y / S.cell);
    if (i < 0 || j < 0 || i >= S.gw || j >= S.gh) return 'sea';
    const k = j * S.gw + i;
    if (S.land[k] < 128) return bodies && bodies.id[k] > 1 ? 'lake' : 'sea';
    return BIO_PLACE[S.bio ? S.bio[k] : 0] || TER_PLACE[S.ter[k]] || 'plains';
  }
  // The place a landmark is drawn for: the one chosen for it, or the one it stands in.
  const resolve = (m, S, bodies) => (m.variant && m.variant !== 'auto' && isPlace(m.variant) ? m.variant : placeAt(S, bodies, m.x, m.y));

  const clampSize = s => Math.max(0.6, Math.min(2, +s || 1));
  const BASE = 9; // half the width of a landmark's ground, before scaling
  const scale = m => Settlements.scale() * (Settlements.markScale ? Settlements.markScale() : 1) * 1.25 * clampSize(m.size);
  const radius = m => BASE * scale(m);
  // Visual bounds include crowns, raised weapons and shoreline marks, not just the ground radius.
  const ENVELOPES = {
    cave: [-20,-24,19,8], lair: [-19,-25,19,8], battle: [-19,-22,20,8], wreck: [-19,-25,19,8],
    tree: [-18,-28,18,8], monument: [-18,-26,18,8], portal: [-18,-25,18,8],
    spring: [-18,-25,19,9], rock: [-18,-25,18,8], tomb: [-20,-23,21,8],
  };
  function bounds(m) {
    const b=ENVELOPES[m.kind]||ENVELOPES.rock,k=scale(m),x=m.x||0,y=m.y||0;
    return {x0:x+b[0]*k,y0:y+b[1]*k,x1:x+b[2]*k,y1:y+b[3]*k};
  }
  function migrate(m) {
    if (!isKind(m.kind)) m.kind = 'rock';
    if (!m.variant || (m.variant !== 'auto' && !isPlace(m.variant))) m.variant = 'auto';
    m.size = clampSize(m.size);
    if (!m.seed) m.seed = (Noise.hash2(m.id | 0, Math.round(m.x), 91) * 4294967295) >>> 0 || 1;
    if (!['below', 'above', 'left', 'right', 'none'].includes(m.labelPos)) m.labelPos = 'below';
    if (typeof m.name !== 'string') m.name = '';
    return m;
  }

  // The colours of a place: every form picks its rock, its earth and its leaves from them.
  function skin(place, P) {
    const snow = P.snow || '#ffffff', base = { place, pal: P, rock: P.stone, earth: P.hillFill, leaf: P.treeFill, wood: P.wood, glow: null, snow: null, water: false, white: snow };
    return Object.assign(base, {
      pines: { leaf: P.pineFill }, mountains: { earth: P.stone }, desert: { rock: P.sand, earth: P.sand, leaf: P.palmFill },
      swamp: { leaf: P.padFill }, jungle: { earth: P.jungleHill, leaf: P.jungleFill },
      tundra: { earth: snow, leaf: P.pineFill, snow }, glacier: { rock: P.ice, earth: P.ice, leaf: P.ice, snow },
      mushroom: { earth: P.shroomHill, leaf: P.shroomCap }, blessed: { rock: P.marble, earth: P.goldHill, leaf: P.bloomFill, glow: P.gold },
      cursed: { rock: P.cursedWall, earth: P.barrowFill, leaf: P.deadFill, wood: P.cursedWall, glow: P.curseGlow },
      ashlands: { rock: P.volcFill, earth: P.ashHill, leaf: P.ashPine, wood: P.ash, glow: P.lava },
      sea: { water: true, earth: P.land }, lake: { water: true, earth: P.land },
    }[place]);
  }

  // ---------- pen strokes ----------
  function line(ctx, ...p) {
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.stroke();
  }
  // A smooth open line through the points.
  function sweep(ctx, p) {
    const n = p.length / 2;
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (let i = 1; i < n - 1; i++) {
      const last = i === n - 2;
      ctx.quadraticCurveTo(p[2 * i], p[2 * i + 1], last ? p[2 * i + 2] : (p[2 * i] + p[2 * i + 2]) / 2, last ? p[2 * i + 3] : (p[2 * i + 1] + p[2 * i + 3]) / 2);
    }
    if (n === 2) ctx.lineTo(p[2], p[3]);
    ctx.stroke();
  }
  function dot(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
  function lw(ctx, w, fn) { const o = ctx.lineWidth; ctx.lineWidth = w; fn(); ctx.lineWidth = o; }
  function inked(ctx, col, fn) { const o = ctx.strokeStyle; ctx.strokeStyle = col; fn(); ctx.strokeStyle = o; }
  function faint(ctx, a, fn) { ctx.save(); ctx.globalAlpha *= a; fn(); ctx.restore(); }
  // A closed shape, filled and inked. from: it is darker right of this x, the side away from the light.
  function solid(ctx, trace, fill, from = null, a = 0.15) {
    ctx.beginPath(); trace(ctx); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (from != null) {
      ctx.save(); ctx.clip();
      faint(ctx, a * .6, () => { ctx.fillStyle = ctx.strokeStyle; ctx.fillRect(from, -80, 80, 160); });
      // Fine diagonal cuts follow the shaded plane; the original outline is restored below.
      ctx.beginPath(); ctx.rect(from, -80, 80, 160); ctx.clip();
      ctx.globalAlpha *= .26; ctx.lineWidth = .16; ctx.beginPath();
      for (let y = -38; y < 12; y += 1.15) { ctx.moveTo(from, y); ctx.lineTo(from + 35, y + 19); }
      ctx.stroke(); ctx.restore();
      ctx.beginPath(); trace(ctx); ctx.closePath();
    }
    ctx.stroke();
  }
  // A rounded shape, filled and inked, with a crescent of shade on the side away from the light: all of it that lies
  // outside the circle of light (lx, ly, lr).
  function rounded(ctx, trace, fill, lx, ly, lr, a = 0.15) {
    ctx.beginPath(); trace(ctx); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.save(); ctx.clip(); ctx.globalAlpha *= a; ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath(); ctx.rect(lx - 200, ly - 200, 400, 400); ctx.arc(lx, ly, lr, 0, TAU, true); ctx.fill('evenodd'); ctx.restore();
    ctx.beginPath(); trace(ctx); ctx.closePath(); ctx.stroke();
  }
  const through = p => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); };
  function poly(ctx, p, fill, from, a) { solid(ctx, through(p), fill, from, a); }
  // shade: with a crescent of shade (any value but null).
  function oval(ctx, x, y, rx, ry, fill, shade, a) {
    const trace = c => c.ellipse(x, y, rx, ry, 0, 0, TAU);
    if (shade != null) rounded(ctx, trace, fill, x - rx * 0.4, y - ry * 0.4, Math.max(rx, ry) * 1.08, a); else solid(ctx, trace, fill);
  }
  function tone(ctx, p, a = 0.15) {
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = ctx.strokeStyle;
    ctx.beginPath(); through(p)(ctx); ctx.closePath(); ctx.fill(); ctx.restore();
  }

  // Short, directional engraving stays lighter than the outer silhouette.
  function hatch(ctx, x, y, w, h, n = 4) {
    faint(ctx, 0.48, () => lw(ctx, 0.22, () => {
      for (let i = 0; i < n; i++) {
        const dx = w * i / n, dy = h * i / n;
        line(ctx, x + dx, y + dy, x + dx - 0.8, y + dy + h * 0.45);
      }
    }));
  }

  // An irregular leafy edge, with open interior marks instead of stacked circles.
  function foliage(ctx, x, y, rx, ry, fill, phase = 0) {
    const trace = c => {
      const n = 48, p = [];
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n, r = 1 + Math.sin(i * 2.7 + phase) * .075 + Math.sin(a * 5 + phase) * .065;
        p.push([x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]);
      }
      c.moveTo(...p[0]);
      for (const q of p.slice(1)) c.lineTo(...q);
    };
    lw(ctx, .3, () => rounded(ctx, trace, fill, x - rx * .3, y - ry * .4, Math.max(rx, ry) * 1.04, .1));
    ctx.save(); ctx.beginPath(); trace(ctx); ctx.closePath(); ctx.clip();
    faint(ctx, .5, () => lw(ctx, .18, () => {
      for (let i = 0; i < 19; i++) {
        const dx = Math.sin(i * 2.4 + phase) * rx * .87, dy = Math.cos(i * 4.7 + phase) * ry * .83;
        line(ctx, x + dx - .45, y + dy, x + dx, y + dy - .35, x + dx + .55, y + dy + .15);
      }
    })); ctx.restore();
    faint(ctx, 0.58, () => lw(ctx, 0.24, () => {
      for (const [dx, dy, r] of [[-0.48, 0.12, 0.24], [0.16, -0.32, 0.22], [0.5, 0.28, 0.2]]) {
        sweep(ctx, [x + rx * (dx - r), y + ry * dy, x + rx * dx, y + ry * (dy - r), x + rx * (dx + r), y + ry * dy]);
      }
    }));
  }

  // ---------- ground, rock and water ----------
  function hump(ctx, x, y, w, h, fill) {
    rounded(ctx, c => { c.moveTo(x - w, y); c.bezierCurveTo(x - w * 0.6, y - h * 1.3, x + w * 0.6, y - h * 1.3, x + w, y); }, fill, x - w * 0.3, y - h * 0.3, w * 0.95, 0.14);
  }
  function boulder(ctx, x, y, w, h, fill) {
    poly(ctx, [x-w*.5,y, x-w*.56,y-h*.38, x-w*.32,y-h*.87, x+w*.04,y-h, x+w*.34,y-h*.75, x+w*.51,y-h*.26, x+w*.46,y, x-w*.1,y+h*.06], fill);
    tone(ctx, [x+w*.04,y-h, x+w*.34,y-h*.75, x+w*.51,y-h*.26, x+w*.46,y, x+w*.12,y-h*.05, x+w*.2,y-h*.53], 0.15);
    if (w > 4) lw(ctx, 0.25, () => { line(ctx,x-w*.32,y-h*.87,x-w*.12,y-h*.6,x-w*.18,y-h*.26); hatch(ctx,x+w*.28,y-h*.48,w*.13,h*.22,3); });
  }
  // A dark opening.
  function mouth(ctx, x, y, w, h, fill) {
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.bezierCurveTo(x - w * 0.56, y - h * 1.28, x + w * 0.52, y - h * 1.32, x + w / 2, y); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  // A crag: a jagged rock with a few peaks. Returns its peaks and the notches between them.
  function crag(ctx, rng, x, y, w, h, sk, o = {}) {
    const n = o.peaks || 3, mid = o.mid != null ? o.mid : 0.42, tops = [], dips = [[x - w / 2, y]];
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, bell = Math.max(0.42, 1 - Math.pow(Math.abs(u - mid) * 1.8, 1.5));
      tops.push([x - w / 2 + w * (u + (rng() - 0.5) * 0.25 / n), y - h * bell * (0.88 + rng() * 0.24)]);
    }
    for (let i = 1; i < n; i++) dips.push([x - w / 2 + w * (i / n) + (rng() - 0.5) * w * 0.04, Math.max(tops[i - 1][1], tops[i][1]) + h * (0.14 + rng() * 0.1)]);
    dips.push([x + w / 2, y]);
    const p = [];
    for (let i = 0; i < n; i++) {
      const [ax,ay]=dips[i],[tx,ty]=tops[i],[bx,by]=dips[i+1];
      p.push(ax,ay);
      for(const t of [.3,.62])p.push(ax+(tx-ax)*t+w*.014*(rng()-.5),ay+(ty-ay)*t+h*.025*(rng()-.5));
      p.push(tx,ty,tx+(bx-tx)*.38-w*.025,ty+(by-ty)*.38,tx+(bx-tx)*.7+w*.015,ty+(by-ty)*.7);
    }
    p.push(dips[n][0], dips[n][1]);
    poly(ctx, p, sk.rock);
    for (let i = 0; i < n; i++) {
      const [tx, ty] = tops[i], [dx, dy] = dips[i + 1];
      tone(ctx, [tx, ty, dx, dy, dx, y, tx + w * 0.03, y], 0.17);
      hatch(ctx, tx + w * 0.045, ty + (y - ty) * 0.48, (dx - tx) * 0.6, (y - ty) * 0.26, 5);
      lw(ctx, 0.3, () => line(ctx, tx, ty, tx - w * 0.015, ty + (y - ty) * 0.3, tx + w * 0.03, ty + (y - ty) * 0.55));
      if (sk.snow && !o.bare) {
        // Snow follows the actual crag, including its unequal slopes and notches.
        const d=h*.13, ax=dips[i][0], bx=dips[i+1][0];
        const edge=[ax,ty+d*1.5,tx-d*.55,ty+d*1.15,tx-d*.1,ty+d*1.7,tx+d*.35,ty+d*1.1,bx,ty+d*1.6];
        ctx.save();ctx.beginPath();through(p)(ctx);ctx.closePath();ctx.clip();
        ctx.beginPath();through(edge)(ctx);ctx.lineTo(bx,ty-d);ctx.lineTo(ax,ty-d);ctx.closePath();ctx.fillStyle=sk.snow;ctx.fill();
        lw(ctx,.28,()=>line(ctx,...edge));ctx.restore();
      }
    }
    if(sk.snow&&!o.bare){ctx.beginPath();through(p)(ctx);ctx.closePath();ctx.stroke();}
    return { tops, dips };
  }
  // Ripples about something that stands in the water.
  function ripples(ctx, x, y, w, P, n = 3) {
    ctx.save(); ctx.strokeStyle = P.echo || P.ink; ctx.globalAlpha *= 0.75; ctx.lineWidth = 0.35;
    for (let i = 0; i < n; i++) {
      const rx = w * (0.55 + i * 0.22), ry = rx * 0.26;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0.2 + i * 0.45, Math.PI - 0.35 - i * 0.2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, Math.PI + 0.5 + i * 0.3, Math.PI + 1.2 + i * 0.35); ctx.stroke();
    }
    ctx.restore();
  }
  // A low islet.
  function islet(ctx, x, y, w, h, sk) {
    ripples(ctx, x, y + 0.4, w * 1.25, sk.pal);
    solid(ctx, c => { c.moveTo(x - w, y); c.bezierCurveTo(x - w * 0.7, y - h * 1.2, x + w * 0.5, y - h * 1.4, x + w, y); c.quadraticCurveTo(x, y + h * 0.5, x - w, y); }, sk.earth, x + w * 0.3, 0.12);
  }
  // A low drift (of snow, sand or ash) over the foot of something.
  function drift(ctx, x, y, w, h, fill) {
    lw(ctx, 0.35, () => solid(ctx, c => { c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.3, y - h * 1.7, x + w * 0.2, y - h * 0.8); c.quadraticCurveTo(x + w * 0.7, y - h * 0.2, x + w, y); }, fill));
  }

  // ---------- plants and small things ----------
  function tuft(ctx, x, y, s = 1.6) { lw(ctx, 0.3, () => { line(ctx, x - s * 0.45, y, x - s * 0.8, y - s * 0.9); line(ctx, x, y, x, y - s * 1.2); line(ctx, x + s * 0.45, y, x + s * 0.8, y - s * 0.85); }); }
  function reeds(ctx, x, y, s = 3) {
    lw(ctx, 0.4, () => { line(ctx, x - s * 0.25, y, x - s * 0.4, y - s * 0.8); line(ctx, x, y, x, y - s); line(ctx, x + s * 0.25, y, x + s * 0.42, y - s * 0.7); });
    lw(ctx, 0.9, () => { line(ctx, x, y - s, x, y - s * 0.78); line(ctx, x - s * 0.4, y - s * 0.8, x - s * 0.36, y - s * 0.62); });
  }
  function fern(ctx, x, y, s = 3) {
    lw(ctx, 0.35, () => { for (const a of [-1.1, -0.5, 0.15, 0.8]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.sin(a) * s * 0.45, y - s * 0.95, x + Math.sin(a) * s, y - s * 0.5); ctx.stroke(); } });
  }
  function leafTree(ctx, x, y, s, fill) {
    lw(ctx, 0.55, () => { sweep(ctx, [x-s*.07,y,x+s*.03,y-s*.27,x-s*.03,y-s*.55]); line(ctx,x,y-s*.3,x-s*.2,y-s*.5); });
    foliage(ctx, x-s*.02, y-s*.7, s*.35, s*.29, fill, x);
  }
  function pineTree(ctx, x, y, s, fill, snow) {
    lw(ctx, 0.6, () => line(ctx, x, y, x, y - s * 0.2));
    const p = [x,y-s];
    for (const k of [1,-1]) {
      const edge = [];
      for (let i=0;i<5;i++) { const t=(i+1)/5; edge.push([x+k*s*(.055+t*.22),y-s*(.92-t*.73)],[x+k*s*t*.13,y-s*(.96-t*.73)]); }
      if(k<0) edge.reverse();
      p.push(...edge.flat());
    }
    poly(ctx, p, fill, x + s * 0.03, 0.15);
    if (snow) lw(ctx, 0.3, () => poly(ctx, [x - s * 0.11, y - s * 0.64, x, y - s, x + s * 0.11, y - s * 0.64], snow));
  }
  function palmTree(ctx, x, y, s, fill) {
    const tx = x + s * 0.15, ty = y - s;
    solid(ctx,c=>{c.moveTo(x-s*.045,y);c.quadraticCurveTo(x-s*.08,y-s*.55,tx-s*.02,ty);c.lineTo(tx+s*.025,ty);c.quadraticCurveTo(x+s*.04,y-s*.5,x+s*.055,y);},fill,x,.16);
    lw(ctx,.24,()=>{for(let i=1;i<6;i++){const t=i/7;line(ctx,x+s*.11*t*t-s*.035,y-s*t,x+s*.11*t*t+s*.035,y-s*t-s*.018);}});
    ctx.fillStyle = fill;
    for (const [dx, dy] of [[-0.55, 0.15], [-0.35, -0.2], [0.05, -0.3], [0.45, -0.18], [0.6, 0.18]]) {
      const ex = tx + dx * s, ey = ty + dy * s;
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo((tx + ex) / 2 + 0.6, (ty + ey) / 2 - s * 0.18, ex, ey);
      ctx.quadraticCurveTo((tx + ex) / 2 - 0.6, (ty + ey) / 2 - s * 0.05, tx, ty);
      ctx.fill(); lw(ctx, 0.4, () => ctx.stroke());
      lw(ctx,.23,()=>{for(const t of [.35,.55,.75]){const px=tx+(ex-tx)*t,py=ty+(ey-ty)*t-s*.15*Math.sin(t*Math.PI);line(ctx,px,py,px+(ex-tx)*.12,py+s*.07);}});
    }
  }
  function sapling(ctx, x, y, s) {
    lw(ctx, 0.7, () => line(ctx, x, y, x + s * 0.04, y - s * 0.8));
    lw(ctx, 0.45, () => { line(ctx, x + s * 0.02, y - s * 0.45, x - s * 0.25, y - s * 0.72); line(ctx, x + s * 0.03, y - s * 0.6, x + s * 0.28, y - s * 0.85); line(ctx, x - s * 0.15, y - s * 0.6, x - s * 0.2, y - s * 0.9); });
  }
  function shroomCap(ctx, x, y, cw, ch, P, fill) {
    // A slightly tilted, fibrous cap, with an exposed gill edge instead of polka dots.
    solid(ctx, c => { c.moveTo(x-cw,y);c.bezierCurveTo(x-cw*.7,y-ch*.75,x-cw*.4,y-ch*1.14,x+cw*.08,y-ch);
      c.bezierCurveTo(x+cw*.65,y-ch*.94,x+cw*.8,y-ch*.3,x+cw,y-ch*.08);
      c.quadraticCurveTo(x+cw*.2,y+ch*.2,x-cw,y); }, fill || P.shroomCap, x+cw*.4, .1);
    faint(ctx,.55,()=>lw(ctx,.18,()=>{
      for(let i=0;i<9;i++){const u=-.85+i*.2;line(ctx,x+u*cw,y-ch*.03,x+u*cw*.65,y-ch*.2);}
      for(const[u,t]of[[-.5,.35],[-.25,.65],[.25,.7],[.6,.3]])line(ctx,x+u*cw,y-t*ch,x+u*cw+.5,y-t*ch-.4);
    }));
  }
  function shroom(ctx, x, y, s, P, fill) {
    solid(ctx, c => { c.moveTo(x - s * 0.13, y); c.quadraticCurveTo(x - s * 0.06, y - s * 0.3, x - s * 0.09, y - s * 0.55); c.lineTo(x + s * 0.09, y - s * 0.55); c.quadraticCurveTo(x + s * 0.06, y - s * 0.3, x + s * 0.15, y); }, P.shroomStem);
    shroomCap(ctx, x, y - s * 0.5, s * 0.42, s * 0.42, P, fill);
  }
  function bone(ctx, x, y, s, a = 0.3) {
    const dx = Math.cos(a) * s, dy = Math.sin(a) * s;
    lw(ctx, 0.5, () => line(ctx, x - dx, y - dy, x + dx, y + dy));
    for (const k of [-1, 1]) { dot(ctx, x + k * dx - dy * 0.22, y + k * dy + dx * 0.22, s * 0.2, ctx.strokeStyle); dot(ctx, x + k * dx + dy * 0.22, y + k * dy - dx * 0.22, s * 0.2, ctx.strokeStyle); }
  }
  function skull(ctx, x, y, s, P) {
    lw(ctx,.24,()=>poly(ctx,[x-s*.4,y,x-s*.46,y-s*.27,x-s*.7,y-s*.48,x-s*.65,y-s*.99,x-s*.28,y-s*1.25,x+s*.31,y-s*1.18,x+s*.65,y-s*.83,x+s*.52,y-s*.38,x+s*.3,y],P.graveFill||P.building));
    lw(ctx,.12,()=>{
      poly(ctx,[x-s*.48,y-s*.78,x-s*.12,y-s*.66,x-s*.2,y-s*.42,x-s*.47,y-s*.48],P.ink);
      poly(ctx,[x+s*.1,y-s*.67,x+s*.46,y-s*.8,x+s*.4,y-s*.45,x+s*.17,y-s*.42],P.ink);
      line(ctx,x,y-s*.43,x-s*.06,y-s*.2);line(ctx,x-s*.25,y-s*.08,x+s*.23,y-s*.08);
    });
  }
  function glint(ctx, x, y, s, fill) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? s * 0.28 : s; if (i) ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); lw(ctx, 0.22, () => ctx.stroke());
  }
  function flame(ctx, x, y, s, fill) {
    lw(ctx, 0.3, () => solid(ctx, c => {
      c.moveTo(x - s * 0.4, y); c.bezierCurveTo(x - s * 0.75, y - s * 0.6, x - s * 0.1, y - s * 0.8, x - s * 0.12, y - s * 1.5);
      c.bezierCurveTo(x + s * 0.4, y - s * 1.05, x + s * 0.2, y - s * 0.75, x + s * 0.55, y - s * 0.9); c.bezierCurveTo(x + s * 0.6, y - s * 0.4, x + s * 0.5, y - s * 0.15, x + s * 0.35, y);
    }, fill));
  }
  function steam(ctx, x, y, s) {
    faint(ctx, 0.6, () => lw(ctx, 0.4, () => { ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + s * 0.3, y - s * 0.3, x - s * 0.3, y - s * 0.6, x + s * 0.12, y - s); ctx.stroke(); }));
  }
  function icicles(ctx, x0, x1, y, len, fill) {
    const n = Math.max(2, Math.round((x1 - x0) / 1.1));
    lw(ctx, 0.25, () => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n, l = len * (0.55 + 0.45 * ((i * 7) % 3) / 2); poly(ctx, [x - 0.42, y, x, y + l, x + 0.42, y], fill); } });
  }
  function vines(ctx, x0, x1, y, len) {
    const n = Math.max(2, Math.round((x1 - x0) / 1.3));
    lw(ctx, 0.35, () => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n, l = len * (0.5 + 0.5 * ((i * 5) % 3) / 2); sweep(ctx, [x, y, x + 0.5, y + l * 0.5, x - 0.2, y + l]); dot(ctx, x - 0.2, y + l, 0.3, ctx.strokeStyle); } });
  }
  // A crack that glows (lava, or the light of cursed ground).
  function crack(ctx, x, y, s, col) {
    lw(ctx, 0.75, () => line(ctx, x - s, y, x - s * 0.35, y - s * 0.3, x + s * 0.1, y + s * 0.12, x + s, y - s * 0.2));
    inked(ctx, col, () => lw(ctx, 0.4, () => line(ctx, x - s, y, x - s * 0.35, y - s * 0.3, x + s * 0.1, y + s * 0.12, x + s, y - s * 0.2)));
  }
  function bird(ctx, x, y, s) { lw(ctx, 0.4, () => sweep(ctx, [x - s, y - s * 0.3, x - s * 0.4, y - s * 0.55, x, y, x + s * 0.4, y - s * 0.55, x + s, y - s * 0.3])); }
  // What lies about a landmark's foot, by where it stands.
  function scatter(ctx, sk, rng, half, y = 1) {
    const P = sk.pal, spots = [[-half - 1.2 - rng() * 2, y + rng() * 1.5], [half + 0.8 + rng() * 2.5, y + 0.4 + rng() * 1.5], [(rng() - 0.5) * half, y + 2 + rng()]];
    spots.forEach(([x, yy], i) => {
      switch (sk.place) {
        case 'forest': if (i === 2) fern(ctx, x, yy, 2.6); else tuft(ctx, x, yy); break;
        case 'mountains': lw(ctx, 0.35, () => boulder(ctx, x, yy, 2 + i * 0.5, 1.4, sk.rock)); break;
        case 'desert': faint(ctx, 0.8, () => lw(ctx, 0.3, () => sweep(ctx, [x - 2.6, yy, x - 0.8, yy - 0.9, x + 0.8, yy - 0.1, x + 2.6, yy - 0.6]))); break;
        case 'swamp': if (i === 2) ripples(ctx, x, yy, 3, P, 1); else reeds(ctx, x, yy, 3); break;
        case 'jungle': fern(ctx, x, yy, 3); break;
        case 'tundra': lw(ctx, 0.25, () => oval(ctx, x, yy, 2 + i * 0.4, 0.7, sk.snow)); break;
        case 'glacier': faint(ctx, 0.8, () => lw(ctx, 0.3, () => line(ctx, x - 1.8, yy, x - 0.4, yy - 0.7, x + 0.3, yy + 0.2, x + 1.8, yy - 0.5))); break;
        case 'mushroom': shroom(ctx, x, yy, 2.6 + i * 0.5, P, i === 1 ? P.shroomCap2 : null); break;
        case 'blessed': if (i === 1) glint(ctx, x, yy - 2, 1.3, P.gold); else { for (const [a, b] of [[-0.8, 0], [0.2, -0.5], [0.9, 0.2]]) dot(ctx, x + a, yy + b, 0.42, P.blossom || P.gold); tuft(ctx, x, yy, 1.2); } break;
        case 'cursed': if (i === 0) lw(ctx, 0.45, () => { line(ctx, x, yy, x, yy - 2.8); line(ctx, x - 0.9, yy - 1.9, x + 0.9, yy - 1.9); }); else if (i === 1) bone(ctx, x, yy, 1.2, 0.4); else crack(ctx, x, yy, 1.6, P.curseGlow); break;
        case 'ashlands': if (i === 1) lw(ctx, 0.35, () => boulder(ctx, x, yy, 2.2, 1.4, sk.rock)); else crack(ctx, x, yy, 1.8, P.lava); break;
        case 'sea': case 'lake': break;
        default: tuft(ctx, x, yy);
      }
    });
  }

  // Reusable path geometry: a single outer contour carries each animal's anatomy.
  const engravedPaths = new Map();
  function engravedPath(d) {
    // (with the outline it was made of beside it, so that the report's recorder can draw it too: js/glyphs.js, V009)
    if (!engravedPaths.has(d)) engravedPaths.set(d, Object.assign(new Path2D(d), { d }));
    return engravedPaths.get(d);
  }
  function etched(ctx, outline, fill, shade) {
    const path = engravedPath(outline);
    ctx.fillStyle = fill; ctx.fill(path);
    if (shade) {
      ctx.save(); ctx.clip(path); ctx.clip(engravedPath(shade));
      faint(ctx,.09,()=>{ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(-30,-35,60,45);});
      faint(ctx,.5,()=>lw(ctx,.18,()=>{
        ctx.beginPath();for(let y=-38;y<10;y+=.92){ctx.moveTo(-25,y);ctx.lineTo(25,y+23);}ctx.stroke();
      }));ctx.restore();
    }
    ctx.stroke(path);
  }
  function incise(ctx, d, w=.23, a=.8) {
    faint(ctx,a,()=>lw(ctx,w,()=>ctx.stroke(engravedPath(d))));
  }
  // Wing roots are hidden inside the shoulder; the leg and tail belong to the body outline.
  function dragon(ctx, x, y, s, fill, P) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    etched(ctx,'M-1-5 Q-2-10 2-16 L4-14 9-9 Q5-11 4-7 L6-5 Z',fill,'M2-16 L9-9 4-7 6-5 -1-5 Z');
    incise(ctx,'M-1-5 L2-16 M2-16 Q2-11 4-7 M2-16 L8-9.5');
    etched(ctx,'M-10-6 L-12-7.2 -9.1-8.2 -7.7-8 -6.7-10 -6.3-7.6 Q-4.5-6.5-2-7 Q2-8 5-4 Q7-1 13-3 Q11-.1 6-.3 L3.4-1 2.6 1 0 1 1-1.4 Q-1.4-1.5-3.8-2.9 L-5.4 1 -8 1 -7 .1 -6.5-4.3 Q-8.5-4.5-9-6 Z',fill,'M-10-6 L-6.5-4.3 Q-3-4 0-5 L5-4 6-.3 3.4-1 2.6 1 0 1 1-1.4 -3.8-2.9 -5.4 1 -8 1 -6.5-4.3 Z');
    incise(ctx,'M-10.8-7 L-8.3-6.8 M-8.8-7.8 L-8.1-7.9 M-5.9-5.3 Q-4.5-3.7-3.8-2.9 M1.5-5 Q4-3.7 2.5-1.7 M-7 .5 L-5.7 .4 M.7 .5 L2 .4 M6-1.4 Q9-.5 11-1.8');
    ctx.restore();
  }

  // ---------- the ten kinds ----------
  function cave(ctx, sk, rng, form) {
    const P = sk.pal, pl = sk.place;
    if(pl==='cursed'){
      // A face suggested by eroded strata and deep clefts, not a face laid on a rock.
      etched(ctx,'M-13 0 L-10-4 -10-8 -7-11 -6-15 -2-18 3-17 6-14 7-10 10-6 12 1 6 .5 2 1 -4 .6 Z',sk.rock,'M-2-18 L3-17 6-14 7-10 10-6 12 1 6 .5 4-6 2-9 3-13 Z');
      etched(ctx,'M-7-10 L-3.4-11.2 -1.3-9.5 -4.7-8.7 Z',P.ink);
      etched(ctx,'M1.5-9.5 L4.2-11 6.2-10.6 4.6-8.5 Z',P.ink);
      etched(ctx,'M-5.5 .5 L-5.2-3 -3.7-5.8 -1-6.5 0-5.8 2.7-6.4 4.8-3.7 5.5 .6 Z',P.ink);
      incise(ctx,'M-6-13 L-3-14 -1-12 M2-14 L4.5-12.8 M-.3-11 L-1.6-7.8 .8-7 M-9-7 L-6-6.4 -6.8-3 M7-7 L5.8-5.8 M-3-17 L-2.3-15.3 -3.5-13.8');
      boulder(ctx,-8,.9,4,2.8,sk.rock);boulder(ctx,7.8,1,3,2.1,sk.rock);scatter(ctx,sk,rng,12,1.6);return;
    }
    if (form === 'arch') { // a rock arch standing in the water
      ripples(ctx, 0, 0.6, 14, P);
      if (pl === 'sea') poly(ctx, [11.6, 0.4, 12, -5.4, 13.2, -7, 14.5, -5, 15, 0.4], sk.rock, 13.3, 0.17);
      poly(ctx, [-10, 0.4, -9.6, -6, -7, -10.6, -2.4, -12.6, 3, -11.6, 7.4, -9, 9.4, -4.6, 9.8, 0.4, 5.4, 0.4, 5, -3.6, 2.6, -6.2, -1.4, -6.2, -4, -3.8, -4.6, 0.4], sk.rock, 2.4, 0.17);
      lw(ctx, 0.3, () => { sweep(ctx, [-8.6, -6.5, -5, -8.2, -0.5, -9, 4, -8.4]); sweep(ctx, [-8.8, -3.2, -6.4, -4, -5, -3.4]); line(ctx, 6.2, -5.6, 8.4, -6.2); line(ctx, -2.2, -12.5, -1.2, -10.4); });
      tuft(ctx, -2, -12.5, 1.2); tuft(ctx, 3.2, -11.6, 1.1);
      if (pl === 'lake') reeds(ctx, -12.5, 1.4, 3.2); else { bird(ctx, -6, -15.5, 1.6); bird(ctx, -2.5, -17.2, 1.2); }
      return;
    }
    if (form === 'knoll') { // a dark mouth in a grassy rise
      const w = 11 + rng() * 1.5, h = 8 + rng() * 1.5, mx = -1 + rng() * 2, top = -h * 0.93;
      if (pl === 'forest') leafTree(ctx, 3.4, top + 1.2, 10, sk.leaf);
      if (pl === 'pines') pineTree(ctx, 3.6, top + 1.4, 11, sk.leaf);
      if (pl === 'jungle') palmTree(ctx, 4, top + 1.5, 9, sk.leaf);
      if (pl === 'mushroom') { shroom(ctx, 3.6, top + 1.6, 7, P); shroom(ctx, -4.2, top + 2.6, 4.5, P, P.shroomCap2); }
      // Low, asymmetric overhang: caves read as a dark cleft, never a tidy doorway.
      poly(ctx, [-w,0,-w*.84,-h*.38,-w*.7,-h*.7,-w*.28,-h*.96,w*.14,-h,w*.6,-h*.68,w*.83,-h*.28,w,0], sk.earth);
      tone(ctx,[w*.14,-h,w*.6,-h*.68,w*.83,-h*.28,w,0,w*.28,0,w*.32,-h*.55],.16);
      poly(ctx,[mx-5,0,mx-4.5,-2.9,mx-2.7,-5.4,mx+.8,-6.1,mx+3,-4.5,mx+4,0],P.ink);
      poly(ctx,[mx-5.8,.2,mx-5.2,-3.4,mx-3.6,-6.2,mx-.4,-7,mx+3.6,-5.6,mx+4.7,-3.1,mx+2.6,-4.2,mx+.5,-5,mx-2.6,-4.5,mx-4,0],sk.rock);
      hatch(ctx,w*.51,-h*.52,w*.22,h*.28,5);
      lw(ctx,.28,()=>{line(ctx,-w*.73,-h*.34,-w*.48,-h*.43,-w*.4,-h*.65);sweep(ctx,[mx-3,.6,mx-1,1.4,mx+3,1.3,mx+6,2]);});
      boulder(ctx, mx - 6, 0.5, 3, 2.2, sk.rock); boulder(ctx, mx + 5, 0.6, 2.8, 1.7, sk.rock);
      if (pl === 'forest') lw(ctx, 0.4, () => { sweep(ctx, [mx - 1.6, -5.4, mx - 1.2, -3.8, mx - 1.9, -2.6]); sweep(ctx, [mx + 1, -5.5, mx + 1.5, -4.2, mx + 0.9, -3.2]); });
      if (pl === 'jungle') vines(ctx, mx - 2.6, mx + 2.6, -5.3, 3.2);
      if (pl === 'tundra') icicles(ctx, mx - 2.2, mx + 2.2, -4.8, 2, sk.snow);
      if (pl === 'swamp') ripples(ctx, mx, 1.8, 5, P, 2);
      if (pl === 'mushroom') for (let i = 0; i < 5; i++) dot(ctx, mx - 3 + i * 1.6 + rng(), -7 - rng() * 5, 0.28, P.shroomCap2 || P.ink);
      scatter(ctx, sk, rng, w);
      return;
    }
    // a cavern in a crag
    crag(ctx, rng, 0, 0, 22, 15.5, sk, { peaks: 3 });
    mouth(ctx, 0, 0, 6.4, 6.8, P.ink);
    switch (pl) {
      case 'ashlands':
        // The lava emerges from inside the recess in one continuous channel.
        lw(ctx,.3,()=>etched(ctx,'M-1.6-1.3 Q-1.4-3.2 .1-3 Q1.5-2.8 1.6-1 Q1.8 .8 4.4 2 Q7.3 3.2 8.6 5.2 L6 5.3 Q4 3.8 .5 2.6 Q-2.5 1.5-1.6-1.3 Z',P.lava));
        inked(ctx,treeMix(P.lava,P.gold,.6),()=>incise(ctx,'M-.5-1.6 Q-.5 .5 2 1.5 Q5 2.8 6.5 4',.3,.8));
        steam(ctx, -6, -13.5, 4); steam(ctx, 4.5, -12, 3); break;
      case 'glacier': icicles(ctx, -2.6, 2.6, -5.6, 2.6, sk.rock); faint(ctx, 0.5, () => mouth(ctx, 0, 0, 3.4, 3.2, P.iceShade || sk.rock)); break;
      case 'blessed':
        for (const [x, h, a] of [[-4.6, 4.6, -0.35], [-3.4, 3, -0.1], [4.4, 4.2, 0.3], [5.8, 2.6, 0.5]]) crystal(ctx, x, 0.4, 0.9, h, a, sk.rock);
        faint(ctx, 0.55, () => mouth(ctx, 0, 0, 3.6, 3.6, P.gold)); glint(ctx, -4.8, -6.4, 1.3, P.gold); glint(ctx, 5.4, -5.6, 1, P.gold); break;
      case 'desert': lw(ctx, 0.3, () => faint(ctx, 0.7, () => { line(ctx, -9, -3.4, -4.4, -3.9); line(ctx, 4.4, -4.2, 9.2, -3.6); line(ctx, -7.5, -6.6, -3.6, -7); })); break;
      default: boulder(ctx, -5, 0.6, 3.4, 2.6, sk.rock); boulder(ctx, 5.2, 0.7, 3, 2.2, sk.rock);
    }
    scatter(ctx, sk, rng, 11);
  }
  function crystal(ctx, x, y, w, h, a, fill) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    lw(ctx, 0.35, () => { poly(ctx, [-w, 0, -w, -h + w, 0, -h, w, -h + w, w, 0], fill, 0, 0.16); line(ctx, 0, -h, 0, 0); });
    ctx.restore();
  }

  function lair(ctx, sk, rng, form) {
    const P=sk.pal, pl=sk.place;
    const hide=treeMix(P.wood,P.slate,.55), scaleHide=treeMix(P.pineFill,P.slate,.55);
    if(form==='den') {
      if(pl==='mushroom') {
        // A hollow fruiting body: one unmistakable fungal roof over a dark burrow.
        etched(ctx,'M-8 1 Q-5.7-.7-5.2-3 Q-4.8-5-5.1-9 L1.8-9 Q1.3-5 2.6-2.8 Q4-.5 6 1 L1 1.8 -4 1.5 Z',P.shroomStem,'M.2-9 L1.8-9 Q1.3-5 2.6-2.8 Q4-.5 6 1 L1 1.8 -.2-1.4 Z');
        etched(ctx,'M-5.2 1 L-5-1.1 -3.9-3.5 -2-4.6 -.1-4 .7-2.6 1.4 1 Z',P.ink);
        shroomCap(ctx,-1.6,-8.2,8.7,5.9,P);
        incise(ctx,'M-6.1-6.7 L-5.9-4.5 M.9-6.6 L1-4.8 M-7 1.8 L-4.8 2 M1.5 1.9 L4.8 2.2',.22,.6);
        shroom(ctx,8,1.2,5,P,P.shroomCap2);shroom(ctx,-10,1.5,3.2,P);
        // A subdued glimmer suggests an inhabitant without introducing another silhouette.
        ctx.fillStyle=treeMix(P.shroomSpot,P.shroomCap2,.25);
        ctx.fill(engravedPath('M-3.3-2 Q-2.8-2.25-2.4-1.9 Q-2.9-1.65-3.3-2 Z M-1.6-1.9 Q-1.1-2.2-.7-2 Q-1.1-1.65-1.6-1.9 Z'));
        return;
      }
      if(pl==='cursed') {
        // Restore the original grave mound, emerging skull and reaching hand.
        hump(ctx,0,1.2,11,4.5,sk.earth);
        ctx.save();ctx.translate(-6,-1.2);ctx.rotate(-.2);gravestone(ctx,0,0,5.2,sk.rock);ctx.restore();
        ctx.save();ctx.translate(7,-.8);ctx.rotate(.25);gravestone(ctx,0,0,4.6,sk.rock);ctx.restore();
        mouth(ctx,-2,.6,9,4.2,P.ink);mouth(ctx,6,1,3,2,P.ink);
        const x=-2.4,y=-.6,s=2.7;
        lw(ctx,.35,()=>solid(ctx,c=>{c.moveTo(x-s*.55,y-s*.25);c.bezierCurveTo(x-s*1.25,y-s*1.5,x+s*1.25,y-s*1.5,x+s*.55,y-s*.25);c.lineTo(x+s*.4,y);c.lineTo(x-s*.4,y);},P.graveFill||P.building));
        dot(ctx,x-s*.33,y-s*.62,s*.2,P.ink);dot(ctx,x+s*.33,y-s*.62,s*.2,P.ink);
        lw(ctx,.55,()=>{sweep(ctx,[1,1,3,-1,3.4,-4.1]);for(const[x,y]of[[2.2,-6],[3.4,-6.8],[4.6,-6.4]])sweep(ctx,[3.4,-4.1,x,-4.9,x,y]);});
        bone(ctx,-8,2.5,1.5,.2);bone(ctx,5,3,1.4,-.3);return;
      }
      if(pl==='pines'||pl==='tundra') {
        const snow=pl==='tundra', fur=snow?(P.snow||P.canvas):hide;
        if(!snow)pineTree(ctx,-9,-.5,13,sk.leaf);
        etched(ctx,'M-12 1 L-10-5 -7-10 -2-12 4-9 8-3 10 1 Z',snow?(P.snow||P.canvas):sk.rock,'M-2-12 L4-9 8-3 10 1 1 1 0-7 Z');
        etched(ctx,'M-7 .4 L-6-4 -3-7 .5-7.8 3-4 5 .4 Z',P.ink);
        // Weight rests on long forelimbs. The small head sits inside the shoulder mass.
        etched(ctx,'M-4.8 .6 L-5.5-.3 -5-3.2 -3.8-6 -2-8 -1.3-9.2 .1-9.5 1.2-8.4 3-8 5.5-5.6 6.2-2 7.5 .4 5.7 .6 4.7-.2 3.2-3.8 2.8-.4 3.8 .9 1 .9 .1-1.5 -1.6-.8 -1.9 .8 Z',fur,'M.1-9.5 L1.2-8.4 3-8 5.5-5.6 6.2-2 7.5 .4 5.7 .6 4.7-.2 3.2-3.8 2.8-.4 3.8 .9 1 .9 .1-1.5 -1.6-.8 -1.9 .8 -3 .6 -2.5-4 Z');
        // Brow and muzzle are carved planes, with no circular eye whites.
        etched(ctx,'M-2.1-7.8 L-.8-8.3 .4-7.7 -.1-6.2 -1.5-6.4 -2.7-7 Z',snow?P.slate:treeMix(hide,P.ink,.24));
        incise(ctx,'M-2-7.6 L-.9-7.8 M-1.7-6.8 L-.5-6.7 M-2.8-5.8 L-3.8-2.3 -3.7-.2 M2.7-6.1 Q4.3-4.4 4.7-1 M-.3-4.6 L.4-2 M-4.9 .2 L-3.8 .1 M5.8 .2 L6.8 .2');
        if(snow){incise(ctx,'M-2.8-6 L-3.5-5.7 M3-6.8 L3.4-5.7 M-3.8-3.2 L-4.3-2.2 M1.3-4 L1-3 M4.3-3.5 L4.8-2.6');drift(ctx,-7,1.2,4,1.1,fur);}
        else {etched(ctx,'M8 .7 L7.5-5.2 7.8-8.7 9-10 10.2-9.4 10-6.2 9.1-4.8 9.3 .7 Z',P.wood,'M9-10 L10.2-9.4 10-6.2 9.3 .7 8.6 .7 Z');incise(ctx,'M8.4-8.6 L8.5-6');}
        scatter(ctx,sk,rng,10,1.5);return;
      }
      // The beast remains unseen: two small eyes inside an uninterrupted dark recess.
      boulder(ctx,0,0,22,10,sk.rock);
      etched(ctx,'M-7 .3 Q-7.4-3-5.4-5.1 L-2.4-6.4 1-6.1 Q4-5.2 5.4-2.5 L6 .4 Z',P.ink);
      ctx.fillStyle=treeMix(P.gold,P.canvas,.62);
      ctx.fill(engravedPath('M-3.4-3.3 Q-2.5-3.55-1.7-3.05 Q-2.5-2.65-3.4-3.3 Z M-.4-3.05 Q.4-3.55 1.3-3.3 Q.4-2.65-.4-3.05 Z'));
      boulder(ctx,8,.8,4,2,sk.rock);scatter(ctx,sk,rng,11,1.5);return;
    }
    if(form==='dragon') {
      if(pl==='hills') {
        boulder(ctx,0,1,17,8,sk.rock);
        // One raised wing, one folded wing, two planted hind feet; no bat-shaped sticker.
        const wing=treeMix(P.roofAlt,P.stone,.36);
        etched(ctx,'M-1-7 L-2-12 2-22 4-19 10-10 Q7-13 6-9 Q3-11 2-7 Z',wing,'M2-22 L10-10 6-9 2-7 -1-7 Z');
        incise(ctx,'M-1-7 L2-22 M2-22 Q3-15 6-9 M2-22 L8.6-11.4');
        etched(ctx,'M-8-11 L-10-12.2 -7.6-13.2 -5.7-13 -4.5-15 -4.1-12.3 Q-3-10.7-.3-10.4 Q3-10.5 4-7.6 Q5-4 9-3.5 Q11-3 12-5 Q12-1 8-1.8 L3-4.4 2-2.5 -.2-2.4 .6-5.2 -2-5.6 -3.5-3.5 -5.6-3.5 -4.4-4.5 -4-7.7 Q-5.5-8.3-5.7-10 L-8-11 Z',wing,'M-8-11 L-5.7-10 -4-7.7 -2-5.6 .6-5.2 4-7.6 5-4 9-3.5 12-5 12-1 8-1.8 3-4.4 2-2.5 -.2-2.4 .6-5.2 -2-5.6 -3.5-3.5 -5.6-3.5 Z');
        incise(ctx,'M-8.7-12 L-7.1-11.8 M-6.9-12.7 L-6.2-12.8 M-2-8.8 L2-7 1-5.5 M-4.7-3.9 L-3.4-4 M.3-3 L1.8-3');
        scatter(ctx,sk,rng,9,1.5);return;
      }
      if(pl==='glacier') {
        crystal(ctx,-8,-.4,1.6,10,-.22,P.ice);crystal(ctx,7,-.4,2.2,13,.14,P.ice);
        const pale=treeMix(P.ice,P.slate,.15);
        // Head, thick neck, resting coil and tail share one unbroken outline.
        etched(ctx,'M-13.8-3.5 L-14-4.7 -11.8-5.4 -9.4-5.4 -8-6.8 -6.8-6.8 -4.6-8.6 -5.4-6.5 Q.5-10 5-7 Q10-4.6 8.3-.7 Q6 2-1 1 L-8 1 Q-5.3-1.1-1-1.3 Q5-.8 5-3.2 Q3.6-5.2 .6-4.8 Q-3.2-4.5-5-2.5 L-8.8-2.5 -11-3.2 Z',pale,'M-13.8-3.5 L-11-3.2 -8.8-2.5 -5-2.5 Q-3.2-4.5 .6-4.8 3.6-5.2 5-3.2 5-.8-1-1.3 L-8 1 -1 1 Q6 2 8.3-.7 L7-4 5-3 1-2 Z');
        incise(ctx,'M-13.3-4 L-10.6-4 -8.8-3.5 M-9.1-5.5 L-7.7-5.4 M-12.5-4.9 L-12.1-4.9 M-6.4-5.1 L-5.3-4.4 M-3-6.2 Q1-7.8 4.4-5.8 M-3 .2 Q2 1 6-.7');
        for(const[x,y]of[[-2,-7],[.2,-7.9],[2.5,-7.6]])lw(ctx,.24,()=>poly(ctx,[x-.5,y+.6,x+.1,y-1.4,x+1,y+.8],pale));
        drift(ctx,0,2,8,1,sk.snow);return;
      }
      if(pl==='ashlands') {
        boulder(ctx,4,-2,15,12,sk.rock);mouth(ctx,4,-2,5,6,P.ink);steam(ctx,5,-14,4);
        const dark=treeMix(P.lava,P.volcFill,.22);
        etched(ctx,'M-10-3.8 L-12-5 -9.5-6.3 -7.5-6.2 -6.6-8 -6-5.8 Q-2.6-8 1-6 Q4-4.5 6-2.2 Q10-.8 13-3 Q12 0 8 .3 L4-1 3 1 1 1 .7-1.3 Q-2-1-4-2 L-5 1 -7.5 1 -6.3-2.9 Z',dark,'M-10-3.8 L-6.3-2.9 -4-2 .7-1.3 3-3 6-2.2 8 .3 4-1 3 1 1 1 .7-1.3 -4-2 -5 1 -7.5 1 Z');
        for(const[x,y]of[[-4,-6],[-1.8,-6.6],[.5,-5.8],[2.7,-4.5]])lw(ctx,.24,()=>poly(ctx,[x-.7,y+.4,x,y-1.4,x+1.3,y+.8],P.volcFill));
        incise(ctx,'M-10.7-4.9 L-8.7-4.8 M-8.9-5.7 L-8.2-5.9 M-5.7-4.5 L-4-2 M1-4.5 Q3-3.5 2.7-1 M-6.8 .4 L-5.7 .4 M1.5 .4 L2.6 .4');
        steam(ctx,-12,-5,3);crack(ctx,6,2.5,3,P.lava);scatter(ctx,sk,rng,10,1.5);return;
      }
      crag(ctx,rng,5,-1,17,15,sk,{peaks:2,mid:.55});mouth(ctx,6,-1,5,6,P.ink);
      dragon(ctx,-3,1,.87,treeMix(P.roof,P.stone,.58),P);
      scatter(ctx,sk,rng,11,1.5);return;
    }
    if(form==='serpent') {
      if(pl==='desert') {
        const sand=treeMix(P.sand,P.wood,.25);
        etched(ctx,'M-10 1 Q-6-3-1-2 Q7-2 10 1 Q7 3 0 3 Q-7 3-10 1 Z',sk.earth);
        etched(ctx,'M-5 1 Q-7-3-8-7 Q-9-12-4-13 Q.5-12 0-8 Q-.5-4 4 .6 Z',sand,'M-6-11 Q-3-13 0-8 Q-.5-4 4 .6 L0 1 Q-4-4-6-11 Z');
        etched(ctx,'M-8-9.6 Q-9-12-5.8-13.2 Q-2.9-13.8-2.2-11.5 Q-3.6-9.5-8-9.6 Z',P.ink);
        inked(ctx,P.graveFill,()=>incise(ctx,'M-7.9-11.6 L-6.6-11 M-5.4-12.8 L-5.3-11.5 M-3.3-12 L-4.3-11',.3,1));
        incise(ctx,'M-7.9-11.6 L-6.6-11 M-5.4-12.8 L-5.3-11.5 M-3.3-12 L-4.3-11 M-6.8-7.5 Q-3.3-7-1-8 M-6-5 Q-2.8-4.5-.5-5.2 M-4.8-2.4 Q-1.6-1.7 1-2.5',.24);
        drift(ctx,-5,1.4,5,1.2,sk.earth);incise(ctx,'M1 2 Q5 1 8 1.8 M-12 2 Q-9 1.5-7 2.4');scatter(ctx,sk,rng,10,2);return;
      }
      if(pl==='swamp') {
        const h=scaleHide;
        // Rear necks taper into the chest. The foreground body covers their root contours.
        etched(ctx,'M-2-1 Q-5-4-6-7 L-9-7.3 -11-9 -8.3-9.6 -6.5-9 Q-3.2-8.2-2.7-6 Q-1-3 1-2 Z',h,'M-9-7.3 L-6-7 Q-5-4-2-1 L1-2 -2.7-6 -6.5-9 Z');
        etched(ctx,'M2-2 Q3-6 6-8.3 L5-10.4 7-11.3 9-9.7 11-9.2 10-7.9 7.7-7.5 Q6-3 5 0 Z',h,'M7.7-7.5 L10-7.9 7-11.3 5-10.4 6-8.3 Q3-6 2-2 L5 0 Z');
        etched(ctx,'M-7 1 Q-5-3-2-3 Q-1.8-6-3.1-10.3 L-5.6-10.5 -7-11.8 -4.4-13 -2.4-12.3 Q.2-10.6 .6-7 Q.7-4 2-3 Q7-3 10 .7 Q8 2 5 .4 Q0 1-7 1 Z',h,'M-5.6-10.5 L-3.1-10.3 Q-1.8-6-2-3 Q-5-3-7 1 L2 1 5 .4 10 .7 8-1 2-3 .6-7 -2.4-12.3 Z');
        incise(ctx,'M-4.3-12.1 L-3.6-12.2 M-8.5-8.8 L-7.8-8.7 M7.2-10.1 L7.9-9.7 M-5-11.2 L-3.4-11.2 M-9.4-8 L-7.8-7.7 M8.4-8.6 L9.7-8.5 M-1.3-9.3 Q.5-5.6-.3-2.3 M2-1.8 Q4.6-2.2 6.8-.4');
        ripples(ctx,0,1.8,12,P,2);reeds(ctx,-11,1.4,3.2);reeds(ctx,11,2,2.8);return;
      }
      if(pl==='jungle') {
        // One raised cobra hood grows from a broad resting coil. No crossing outlines.
        etched(ctx,'M-9 1 C-12-1-10-4-5-4 Q-3.5-4-2-3.7 Q-1.8-5.5-3.2-8 Q-6.2-11.5-5.5-15 Q-5.3-17-3.3-18 L-5.8-18.1 Q-8-18.2-8-19.5 L-4.5-20.3 Q-.8-20.6 1-17.9 Q3.4-14.1 1-10.4 Q-.2-7 1-4 Q4-3.5 7-1.5 Q10 .2 13-1.2 Q11.8 1.2 8 1.4 L4.8 .6 Q.7 3-5 2 Q-8 1.8-9 1 Z',scaleHide,'M1-17.9 Q3.4-14.1 1-10.4 Q-.2-7 1-4 Q4-3.5 7-1.5 Q10 .2 13-1.2 L8 1.4 4.8 .6 Q1-1.2-1-1.8 Q-2-7-.5-11 Q1-14.5 1-17.9 Z');
        ctx.fillStyle=treeMix(P.palmFill,P.canvas,.4);ctx.fill(engravedPath('M-3.4-16.7 Q-2-14.5-2.1-11 Q-2.4-7-.8-3.4 L.2-3.3 Q-1.1-7-.1-11 Q1-14.4-1.9-17.1 Z'));
        incise(ctx,'M-6.9-19 L-5.8-19.1 M-7.1-18.6 L-4.8-18.6 M-4.5-14.3 Q-4.1-11.7-3.1-10.5 M-2-12.3 L-.4-12.2 M-2-9.7 L-.6-9.7 M-1.5-6.8 L-.4-6.8 M-8 .2 Q-9-2-5.5-2.1 L-3.6-1.8 M-5 .7 Q.6 1.4 4.2-.3',.23,.75);
        fern(ctx,-13,1,2.4);fern(ctx,15,1.5,2.4);return;
      }
      if(pl==='lake') {
        // A plesiosaur: broad shoulders and a tapering S-neck in a continuous contour.
        etched(ctx,'M-12-8.6 L-13-9.7 -10.5-10.7 -8.8-10.4 Q-5.8-9.5-6-6.5 Q-6-3.5-3-3.4 Q3-6 8-2 Q9-.5 12-1.8 Q11 .8 8 1 Q2 1.3-4 1 Q-7 .7-8-3.3 Q-8-6.3-9.5-8.5 Z',scaleHide,'M-12-8.6 L-9.5-8.5 Q-8-6.3-8-3.3 Q-7 .7-4 1 L8 1 12-1.8 8-2 Q3-1.2-2-1.4 Q-6-1.2-6.6-5.5 L-7-8 Z');
        incise(ctx,'M-11.6-10 L-10.9-10.1 M-12.1-9.3 L-10.2-9.2 M-7.7-8 Q-5.9-6.4-6-4.3 M0-2.3 Q3-3.2 5-1.9 M1 .2 L3-.7 4.5 .3');
        ripples(ctx,0,1.7,13,P,2);return;
      }
      // A continuous swimming silhouette keeps the head, dorsal arch and tail connected.
      etched(ctx,'M-11-8.2 L-13-9.4 -10.8-10.8 -8.5-10.4 -7.4-11.9 -7-10 Q-4-8.6-5-5.4 Q-5.8-2.2-2 .2 Q.3 .8 1.4-1.6 Q3-5.9 6-5.7 Q9-5.7 10.6-.2 Q13 .1 15-3.4 Q14 .4 12 1 Q9 2 6 1 Q2 2-1 1 Q-4 2-6 1 Q-9-1.8-8-5.6 Q-7.5-7.7-9.2-8 Z',scaleHide,'M-11-8.2 L-9.2-8 Q-7.5-7.7-8-5.6 Q-9-1.8-6 1 L-1 1 Q2 2 6 1 Q9 2 12 1 L15-3.4 10.6-.2 Q7-1 6-3.5 Q4-4 2-1 L-1 .4 -5-1 -6.7-8.5 Z');
      for(const[x,y]of[[2.6,-3.5],[4.3,-5.2],[6.1,-5.6],[8,-4.6]])lw(ctx,.23,()=>poly(ctx,[x-.5,y+.4,x+.2,y-1.2,x+1,y+.7],scaleHide));
      incise(ctx,'M-10.3-10 L-9.5-10.1 M-11.8-9.2 L-9.6-9 M-6.6-7.8 Q-5.5-6-6.3-4 M3-1 Q4-4.1 6-4.2 M7.3-4.6 L8-3.6 M8.5-3.3 L9-2.3');
      ripples(ctx,0,1.8,15,P,2);return;
    }
    if(form==='web') {
      leafTree(ctx,-8,.2,14,sk.leaf);leafTree(ctx,8,0,13,sk.leaf);
      faint(ctx,.72,()=>lw(ctx,.19,()=>{
        const points=[[-6,-11],[0,-13],[6,-10], [7,-5],[5,0],[0,1],[-5,0],[-7,-5]];
        for(const[x,y]of points)line(ctx,0,-6,x,y);
        for(const t of [.3,.55,.8]){ctx.beginPath();points.forEach(([x,y],i)=>{if(i)ctx.lineTo(x*t,-6+(y+6)*t);else ctx.moveTo(x*t,-6+(y+6)*t);});ctx.closePath();ctx.stroke();}
      }));
      oval(ctx,0,-6.7,.8,1.15,P.ink);dot(ctx,0,-5.6,.48,P.ink);
      incise(ctx,'M-.3-6 L-1.7-7.8 -3-7 M-.3-5.9 L-2.2-6.6 -3.2-5.5 M-.3-5.6 L-2-5.3 -2.8-3.8 M-.2-5.4 L-1.4-4.5 -1.4-3 M.3-6 L1.7-7.8 3-7 M.3-5.9 L2.2-6.6 3.2-5.5 M.3-5.6 L2-5.3 2.8-3.8 M.2-5.4 L1.4-4.5 1.4-3');
      bone(ctx,-3,2,1.2,.3);return;
    }
    if(form==='nest') {
      etched(ctx,'M-10 1 L-8-4 -7-7.5 -3-8.3 5-8.1 7-5.5 9 1 Z',sk.rock,'M3-8.2 L5-8.1 7-5.5 9 1 4 1 3-3 Z');
      incise(ctx,'M-7-7.8 Q-2-9.6 6-8 M-7-8.2 L-3-7.7 2-8.6 M-6-7.7 L-1-8.7 4-7.7 M-7-4 L-5-2',.27);
      const lion=treeMix(P.gold,P.wood,.5),feather=treeMix(P.marble,P.canvas,.25);
      // The lion's haunch, paws and tufted tail remain distinct from the eagle's head.
      etched(ctx,'M-4-13.6 Q.4-15.2 4.6-13.4 Q6.9-12.7 6.4-10.2 Q9.4-9.7 11-12.8 Q12-14.6 11.3-16 Q13.2-14.4 11.7-11.9 Q10-8.8 6.2-9.2 L6.5-8 3.3-8 2.5-8.8 Q3.1-10.7 1.2-10.5 L-1.4-10.7 -1.1-8 -3.1-8 -3.7-9.1 Z',lion,'M4.6-13.4 Q6.9-12.7 6.4-10.2 L6.5-8 3.3-8 2.5-8.8 Q3.1-10.7 1.2-10.5 L-1.4-10.7 -3.7-9.1 -4-13.6 Z');
      etched(ctx,'M11.4-13.5 Q10.2-14.6 10.9-16.7 Q12.8-16 12-14.4 Z',P.wood);
      // A broad feather fan, with rounded overlapping flight tips instead of bat points.
      etched(ctx,'M-2.4-13 Q-3.8-17.2 .5-21.5 Q2-23 3.6-23.2 Q2.5-21.2 3.2-19.5 Q5-16.5 9-13.4 Q8.4-12.8 6.4-13.6 Q7.6-12.3 7.4-11.8 Q6.1-11.6 4.6-12.8 Q5.8-11.3 5.2-10.9 Q3.3-11 2-12.5 Q2.8-10.8 2.1-10.5 Q-.6-10.9-2.4-13 Z',feather,'M3.2-19.5 Q5-16.5 9-13.4 L7.4-11.8 5.2-10.9 2.1-10.5 Q-.6-10.9-2.4-13 L0-15 Z');
      incise(ctx,'M-1.8-14 Q-2-17.8 1.7-21 M-.7-15.8 Q2-14.5 4.8-12.1 M.3-17.5 Q3.2-15.1 6.5-13.3 M-1.2-14.3 Q.2-12.5 2.2-11.7',.22,.75);
      etched(ctx,'M-9.1-17.2 L-9.3-18.7 Q-8.1-20.2-6.2-19.4 L-5.3-20 -5.3-18.8 Q-4-17.7-4-15.7 L-2.3-13.3 -2.8-12.9 -1.8-11.5 -3.4-11.6 -4.1-12.2 -4.7-8.4 -4.1-8 -6.6-8 -6.6-8.6 -5.6-9.1 -5.5-13.1 Q-7.7-13.8-7.6-16.3 Z',feather);
      etched(ctx,'M-9.3-18.7 L-11.3-18 Q-11.6-16.7-10.3-16.1 L-10.5-17.1 -8.8-17.2 Z',treeMix(P.gold,P.wood,.2));
      incise(ctx,'M-8.6-18.6 L-7.4-18.4 M-6.7-16.3 L-5.7-15.3 M-6.8-15.3 L-5.8-14.4 M-6.2-8.3 L-5.1-8.3 M4.1-8.3 L5.6-8.3',.25,.9);
      scatter(ctx,sk,rng,8,1.5);return;
    }
  }

  function sword(ctx, x, y, s, a) {
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    lw(ctx,.3,()=>poly(ctx,[0,0,-s*.065,-s*.16,-s*.055,-s*.73,s*.055,-s*.73,s*.065,-s*.16],ctx.fillStyle));
    lw(ctx,.55,()=>{line(ctx,-s*.21,-s*.73,s*.21,-s*.73);line(ctx,0,-s*.73,0,-s*.97);});
    dot(ctx,0,-s, .4,ctx.strokeStyle);ctx.restore();
  }
  function arrow(ctx, x, y, s, a) {
    const dx = Math.sin(a), dy = -Math.cos(a);
    lw(ctx, 0.3, () => { line(ctx, x, y, x + dx * s, y + dy * s); for (const t of [0.78, 0.92]) { line(ctx, x + dx * s * t, y + dy * s * t, x + dx * s * (t + 0.14) - dy * 0.55, y + dy * s * (t + 0.14) + dx * 0.55); line(ctx, x + dx * s * t, y + dy * s * t, x + dx * s * (t + 0.14) + dy * 0.55, y + dy * s * (t + 0.14) - dx * 0.55); } });
  }
  // A standard on a leaning pole; torn: its cloth is in tatters.
  function banner(ctx, x, y, h, lean, fill, torn) {
    const tx = x + lean * h, ty = y - h, w = h * 0.5, d = h * 0.34;
    lw(ctx, 0.5, () => line(ctx, x, y, tx, ty));
    lw(ctx, 0.38, () => solid(ctx,c=>{
      c.moveTo(tx,ty);c.bezierCurveTo(tx+w*.35,ty-d*.2,tx+w*.65,ty+d*.22,tx+w,ty+d*.04);
      c.lineTo(tx+w*.84,ty+d*.5);
      if(torn){c.lineTo(tx+w*.97,ty+d*.74);c.lineTo(tx+w*.59,ty+d*.62);c.lineTo(tx+w*.72,ty+d*1.05);}
      else c.lineTo(tx+w,ty+d);
      c.bezierCurveTo(tx+w*.4,ty+d*1.13,tx+w*.3,ty+d*.72,tx-lean*d,ty+d);
    },fill));
    lw(ctx,.24,()=>sweep(ctx,[tx+w*.16,ty+d*.2,tx+w*.45,ty+d*.15,tx+w*.6,ty+d*.34]));
    dot(ctx, tx, ty - 0.4, 0.4, ctx.strokeStyle);
  }
  function shield(ctx, x, y, r, fill) { lw(ctx, 0.4, () => { oval(ctx, x, y, r, r * 0.62, fill); line(ctx, x - r * 0.7, y - r * 0.2, x + r * 0.7, y + r * 0.2); }); dot(ctx, x, y, r * 0.22, ctx.strokeStyle); }

  function fieldWeapon(ctx, x, y, kind, angle, P) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    lw(ctx,.38,()=>{
      if(kind==='bow'){sweep(ctx,[-1.5,-5.5,1.7,-3,-1.5,0]);line(ctx,-1.5,-5.5,-1.5,0);}
      else {
        line(ctx,0,0,0,-5.7);
        if(kind==='axe') solid(ctx,c=>{c.moveTo(0,-5.1);c.quadraticCurveTo(1.1,-4.5,2,-5.5);c.quadraticCurveTo(2.7,-3.7,1.9,-3.1);c.quadraticCurveTo(.9,-4,0,-3.8);},P.stone);
        else if(kind==='spear') poly(ctx,[-.6,-4.7,0,-7,.6,-4.7],P.stone);
        else {line(ctx,-1,-1.2,1,-1.2);if(kind==='sabre')sweep(ctx,[0,-1.2,.6,-3.7,1.5,-5.6]);}
      }
    });ctx.restore();
  }

  function battle(ctx, sk, rng, form) {
    const P = sk.pal, pl = sk.place;
    if (form === 'seafight') { // masts and wreckage where a fleet went down
      ripples(ctx, 0, 1, 14, P);
      lw(ctx, 0.6, () => { line(ctx, -5.4, 0.6, -6.8, -12); line(ctx, 5.2, 1.2, 9.2, -7); });
      lw(ctx, 0.45, () => { line(ctx, -9.6, -8.6, -3.6, -9.4); line(ctx, 5.6, -4.4, 9.8, -3); });
      lw(ctx, 0.4, () => poly(ctx, [-9.2, -8.5, -4, -9.2, -4.6, -6.4, -6, -5, -6.6, -6.6, -8, -4.6, -8.8, -6.4], P.canvas));
      banner(ctx, -6.8, -12, 3, 0.05, P.roof, true);
      poly(ctx, [-1.8, 1, 0.4, -5.2, 3, -3, 3.6, 1], sk.wood, 1.2, 0.16);
      lw(ctx, 0.3, () => { line(ctx, -0.8, -1, 3.2, -0.6); line(ctx, -0.2, -3, 2.8, -2); });
      for (const [x, y, a] of [[-11, 2.4, 0.2], [9, 3, -0.3], [1.5, 4, 0.1]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); lw(ctx, 0.35, () => poly(ctx, [-1.8, -0.4, 1.8, -0.4, 1.6, 0.4, -2, 0.4], sk.wood)); ctx.restore(); }
      lw(ctx, 0.35, () => oval(ctx, -2.4, 3, 1, 0.75, sk.wood));
      arrow(ctx, -9.4, 2, 3.6, 0.5); arrow(ctx, 11.5, 1.2, 3.2, -0.4);
      if (pl === 'lake') reeds(ctx, 13, 2.6, 3);
      return;
    }
    const good = pl === 'blessed';
    const colours = {
      forest:[P.pineFill,P.gold],pines:[P.roofAlt,P.canvas],hills:[P.roof,P.gold],mountains:[P.slate,P.roof],
      desert:[P.gold,P.roof],swamp:[P.padFill,P.cursedRoof],jungle:[P.jungleFill,P.shroomCap],
      tundra:[P.slate,P.canvas],glacier:[P.ice,P.roofAlt],mushroom:[P.shroomCap,P.shroomCap2],
      blessed:[P.gold,P.marble],cursed:[P.cursedRoof,P.curseGlow],ashlands:[P.ash,P.lava],
    }[pl] || [P.roof,P.roofAlt];
    const [red,blue] = rng()<.5 ? colours : [colours[1],colours[0]];
    if (pl === 'hills') hump(ctx, 0.5, 0.5, 13, 5.5, sk.earth);
    if (pl === 'forest') { leafTree(ctx, -11.5, -0.8, 10, sk.leaf); leafTree(ctx, 11.6, -1.2, 9, sk.leaf); }
    if (pl === 'pines') { pineTree(ctx, -11.5, -0.8, 11, sk.leaf); pineTree(ctx, 11.6, -1.2, 10, sk.leaf); }
    if (pl === 'mountains') { boulder(ctx, 9.6, 0.4, 4.6, 3, sk.rock); boulder(ctx, 9.4, -1.8, 3.2, 2.4, sk.rock); boulder(ctx, 9.6, -3.6, 2, 1.6, sk.rock); }
    const y0 = pl === 'hills' ? -3.2 : 0;
    banner(ctx, -5.4, y0, 14, -0.1, red, !good);
    banner(ctx, 5.6, y0 + 1, 9.5, 0.22, blue, !good);
    const weapons={forest:['bow','spear'],pines:['axe','spear'],mountains:['axe','sword'],desert:['sabre','spear'],jungle:['spear','bow'],tundra:['axe','spear'],glacier:['spear','axe'],cursed:['axe','sabre'],ashlands:['spear','axe']}[pl]||['sword','spear'];
    fieldWeapon(ctx,-.8,y0+2,weapons[0],-.38,P);fieldWeapon(ctx,2,y0+2,weapons[1],.42,P);
    shield(ctx, -2.6, y0 + 3.6, 1.9, blue);
    shield(ctx, 8.4, y0 + 3.4, 1.6, red);
    arrow(ctx, 3.4, y0 - 0.2, 4.2, 0.25); arrow(ctx, -9, y0 + 1.6, 3.8, -0.3); arrow(ctx, 11, y0 + 1.2, 3.4, 0.5);
    lw(ctx, 0.45, () => { line(ctx, -8.4, y0 + 3.6, -3.4, y0 + 2.2); line(ctx, -3.4, y0 + 2.2, -2.6, y0 + 1.7); });
    switch (pl) {
      case 'tundra': case 'glacier': drift(ctx, -4.6, y0 + 0.8, 3.2, 1.6, sk.snow); drift(ctx, 6.4, y0 + 1.8, 3, 1.4, sk.snow); drift(ctx, -1.4, y0 + 4.6, 3.6, 1.2, sk.snow); break;
      case 'desert': drift(ctx, -4, y0 + 1.2, 5, 2, sk.earth); drift(ctx, 6, y0 + 4.6, 5.6, 1.8, sk.earth); break;
      case 'swamp': ripples(ctx, -5, y0 + 0.6, 3, P, 1); ripples(ctx, 5.6, y0 + 1.6, 3, P, 1); ripples(ctx, 1, y0 + 4.2, 5, P, 2); break;
      case 'jungle': vines(ctx, -6.8, -5.6, y0 - 9, 4); lw(ctx, 0.35, () => { for (let i = 0; i < 4; i++) line(ctx, -5.4 - i * 0.28 - 0.6, y0 - 2 - i * 2.4, -5.4 - i * 0.28 + 0.7, y0 - 3 - i * 2.4); }); break;
      case 'mushroom': shroom(ctx, -2.8, y0 + 2.6, 2.6, P); shroom(ctx, 8.6, y0 + 2.6, 2.2, P, P.shroomCap2); shroom(ctx, -6.4, y0 + 0.4, 3, P); break;
      case 'cursed': lw(ctx, 0.3, () => { skull(ctx, 0.6, y0 + 5.4, 1.2, P); skull(ctx, -7.6, y0 + 4.6, 1, P); }); bone(ctx, 5, y0 + 5.2, 1.3, 0.2); bird(ctx, -6.6, y0 - 15.4, 1.5); break;
      case 'blessed': for (const [x, y] of [[-4, 1.2], [-6.6, 0.8], [6.6, 2], [0.6, 3.4], [4.4, 1.6]]) dot(ctx, x, y0 + y, 0.45, P.blossom); glint(ctx, 0.6, y0 - 7.4, 1.5, P.gold); break;
      case 'ashlands': steam(ctx, -1, y0 - 4.4, 5); steam(ctx, 7.6, y0 - 7.6, 4); break;
    }
    scatter(ctx, sk, rng, 11, y0 + 2.6);
  }

  // A ship lying on its keel, bow to the right. o: gone (no mast), whole (a sound mast and sail), fill.
  function hull(ctx, sk, o = {}) {
    const P = sk.pal, wood = o.fill || sk.wood;
    if (!o.gone) {
      lw(ctx, 0.6, () => line(ctx, 0.4, -3.4, 0.8, o.whole ? -15 : -11.5));
      lw(ctx, 0.45, () => line(ctx, -3.4, o.whole ? -12.6 : -8.6, 4.8, o.whole ? -12.9 : -9.6));
      if (o.whole) lw(ctx, 0.4, () => solid(ctx, c => { c.moveTo(-3.2, -12.5); c.lineTo(4.6, -12.8); c.quadraticCurveTo(5.4, -9, 4.4, -5.6); c.lineTo(-3, -5.4); c.quadraticCurveTo(-2.2, -9, -3.2, -12.5); }, o.sail || P.canvas, 1.4, 0.1));
      else lw(ctx, 0.4, () => poly(ctx, [-3, -8.6, 4.4, -9.5, 3.6, -6.6, 2.4, -5, 1.8, -6.8, 0.2, -4.6, -1, -6.6, -2.4, -5.6], o.sail || P.canvas));
      lw(ctx, 0.25, () => { line(ctx, 0.8, o.whole ? -15 : -11.5, 9.6, -4.4); line(ctx, 0.8, o.whole ? -15 : -11.5, -8.4, -6.2); });
    }
    poly(ctx, [-9.4, -6.6, -9, -3.4, -5.6, -3.4, -5.4, -6.4], wood, -7, 0.14);
    poly(ctx, [-9.4, -4.4, -8.2, -0.4, -6, 0.7, 5, 0.7, 8.2, -1.4, 10.4, -4.6, 7, -3.4, -6.5, -3.4], wood);
    tone(ctx, [-8.2, -0.4, -6, 0.7, 5, 0.7, 8.2, -1.4, 6.4, -1.7, -7, -1.7], 0.16);
    lw(ctx, 0.28, () => { line(ctx, -8.6, -2.2, 8.4, -2.4); line(ctx, -7.6, -0.8, 7, -1); dot(ctx, -8.2, -5.2, 0.32, P.ink); dot(ctx, -6.8, -5.2, 0.32, P.ink); });
    if (!o.whole) lw(ctx, 0.3, () => { ctx.beginPath(); through([1.4, -2.9, 2.6, -1.6, 2, -0.5, 3.4, 0.1, 4.6, -1, 3.8, -2.2, 4.4, -3])(ctx); ctx.closePath(); ctx.fillStyle = P.ink; ctx.fill(); });
  }
  function wreck(ctx, sk, rng, form) {
    const P = sk.pal, pl = sk.place;
    if (form === 'sunk') { // the stern of a ship standing out of the water
      ripples(ctx, 0, 1, 13, P);
      const k = pl === 'sea' ? 1 : 0.8;
      ctx.save(); ctx.scale(k, k);
      if (pl === 'sea') { // (a mast still stands on the deck, its sail in tatters)
        lw(ctx, 0.6, () => line(ctx, -0.8, -5.8, -7.8, -13.6)); lw(ctx, 0.45, () => line(ctx, -9.6, -9.6, -4, -13));
        lw(ctx, 0.4, () => poly(ctx, [-9, -9.8, -4.4, -12.6, -3.4, -9.8, -4.8, -8.6, -5.6, -10.2, -6.6, -7.4, -7.6, -9.2], P.canvas));
        lw(ctx, 0.5, () => line(ctx, 7.6, -13.2, 10.8, -16.4));
      }
      poly(ctx, [-6.4, 1, -3.6, -3.4, 1.4, -9, 7.6, -13.2, 6.2, -7.6, 4.2, -2.6, 3.4, 1], sk.wood, 1.6, 0.16);
      // Exposed ribs and a dark keel make the wreck read as a broken vessel.
      poly(ctx,[-4.8,.3,-2.8,-3.1,1.8,-8.5,6,-11.5,4.4,-8,1.8,-5.6,.5,-2.7,-2.3,-1.2],P.roofAlt,1,.2);
      for(const [x,y] of [[-3.6,-1.4],[-1.5,-3.7],[.6,-6],[2.8,-8.3]]){
        lw(ctx,.8,()=>line(ctx,x,y,x+2.7,y+1.4));
        inked(ctx,sk.wood,()=>lw(ctx,.4,()=>line(ctx,x,y,x+2.7,y+1.4)));
      }
      lw(ctx, 0.3, () => { line(ctx, -4.4, -0.8, 6.4, -9.4); line(ctx, -1.6, 0.4, 4.9, -4.6); line(ctx, -3.6, -3.4, -2.4, -1.4); });
      lw(ctx, 0.3, () => { ctx.beginPath(); through([-0.8, -3.6, 0.6, -2.6, 0, -1.2, 1.6, -0.9, 2.4, -2.8, 1.2, -3.6])(ctx); ctx.closePath(); ctx.fillStyle = P.ink; ctx.fill(); });
      ctx.restore();
      faint(ctx, 0.85, () => lw(ctx, 0.3, () => { sweep(ctx, [-8.6, 1.4, -6.6, 0.6, -4.6, 1.4, -2.4, 0.7]); sweep(ctx, [1.6, 1.3, 3.6, 0.6, 5.6, 1.5]); }));
      if (pl === 'lake') reeds(ctx, -11, 2.4, 3.2); else { lw(ctx, 0.35, () => poly(ctx, [-12.6, 2.6, -9.4, 2.2, -9.6, 3, -12.8, 3.4], sk.wood)); bird(ctx, -4, -14.6, 1.5); }
      return;
    }
    if (form === 'ribs') { // the bare ribs of a ship
      const charred = pl === 'ashlands';
      inked(ctx, P.ink, () => {
        lw(ctx, 0.9, () => sweep(ctx, [-10, -1.4, -4, 0.6, 4, 0.4, 10.4, -2.6]));
        lw(ctx, charred ? 0.9 : 0.7, () => { for (let i = 0; i < 8; i++) { const x = -7.4 + i * 2.1, h = (5.4 + 3 * Math.sin((i + 1) / 9 * Math.PI)) * (charred && i % 3 === 1 ? 0.55 : 1); sweep(ctx, [x, 0.2, x - 1.2, -h * 0.55, x + 0.4, -h]); } });
        lw(ctx, 0.6, () => line(ctx, 0.6, 0.2, 1.4, -9.4));
      });
      if (charred) { for (const [x, y] of [[-5.4, -4.4], [1.2, -8.6], [5.2, -5.6]]) dot(ctx, x, y, 0.42, P.lava); steam(ctx, -2.4, -8.4, 5); steam(ctx, 6.4, -7, 4); }
      else { drift(ctx, -5.4, 1.4, 6.5, 2.6, sk.earth); drift(ctx, 6, 2.2, 6, 2.2, sk.earth); }
      scatter(ctx, sk, rng, 11, 2.4);
      return;
    }
    const high = pl === 'mountains' ? 9.5 : pl === 'hills' ? 4 : 0;
    if (pl === 'mountains') crag(ctx, rng, 0, 0, 24, 11, sk, { peaks: 3, bare: true });
    if (pl === 'hills') hump(ctx, 0, 0, 13, 5.5, sk.earth);
    if (pl === 'forest') leafTree(ctx, 4.4, -1.4, 15, sk.leaf);
    if (pl === 'pines') pineTree(ctx, 4.6, -1.4, 17, sk.leaf);
    if (pl === 'jungle') palmTree(ctx, 5, -1.4, 14, sk.leaf);
    ctx.save(); ctx.translate(0, -high); ctx.rotate(pl === 'blessed' ? -0.05 : -0.16 - rng() * 0.08);
    hull(ctx, sk, { whole: pl === 'blessed', gone: pl === 'forest' || pl === 'pines' || pl === 'jungle', fill: pl === 'glacier' ? P.wood : null, sail: pl === 'cursed' ? P.cursedRoof : null });
    if (pl === 'blessed') inked(ctx, P.ink, () => lw(ctx, 0.5, () => { inked(ctx, P.gold, () => line(ctx, -8.6, -2.9, 8.6, -3.1)); glint(ctx, 0.8, -16.6, 1.5, P.gold); }));
    if (pl === 'cursed') { dot(ctx, -7.5, -7.6, 0.6, P.curseGlow); dot(ctx, 9.4, -5.4, 0.5, P.curseGlow); lw(ctx, 0.4, () => poly(ctx, [-3.2, -8.4, -1.4, -6.2, -2.4, -4, -3.6, -6], P.cursedRoof)); }
    if (pl === 'mushroom') { shroom(ctx, -3.6, -3.4, 3.2, P); shroom(ctx, 4.6, -3.4, 2.6, P, P.shroomCap2); shroom(ctx, 7.4, -3.6, 2, P); }
    if (pl === 'jungle' || pl === 'forest') vines(ctx, -6, 6, -3.3, 2.6);
    ctx.restore();
    switch (pl) {
      case 'tundra': drift(ctx, -5, 1.6, 6, 3, sk.snow); drift(ctx, 6, 2, 5.5, 2.4, sk.snow); break;
      case 'glacier': for (const [x, h, a] of [[-8.4, 6, -0.3], [-5.6, 4, 0.1], [6.4, 5.4, 0.35], [9.2, 3.4, 0.5], [1, 3, -0.1]]) crystal(ctx, x, 2, 1.3, h, a, P.ice); break;
      case 'swamp': ripples(ctx, 0, 1.6, 12, P, 2); reeds(ctx, -10.5, 2.6, 3.4); reeds(ctx, 10, 3, 3); break;
      case 'cursed': faint(ctx, 0.6, () => lw(ctx, 0.3, () => { sweep(ctx, [-12, 1.6, -8, 0.6, -4, 1.8, 0, 0.8]); sweep(ctx, [2, 2.6, 6, 1.6, 10, 2.8, 13, 1.8]); })); break;
    }
    scatter(ctx, sk, rng, 11, 2.6);
  }

  // The crown of a broadleaf tree: lobes drawn from the back to the front.
  function crown(ctx, lobes, fill) {
    // Fill the overlapping boughs together. Internal outlines would make a pile of bubbles.
    const shape=new Path2D();
    lobes.forEach(([x,y,rx,ry=rx*.82],j)=>{
      for(let i=0;i<48;i++){
        const a=i*TAU/48,r=1+.07*Math.sin(i*2.7+j)+.06*Math.sin(a*5+j);
        const px=x+Math.cos(a)*rx*r,py=y+Math.sin(a)*ry*r;
        if(i)shape.lineTo(px,py);else shape.moveTo(px,py);
      }shape.closePath();
    });
    ctx.save();ctx.lineWidth=.64;ctx.stroke(shape);ctx.fillStyle=fill;ctx.fill(shape);ctx.clip(shape);
    lobes.forEach(([x,y,rx,ry=rx*.82],j)=>{
      faint(ctx,.55,()=>lw(ctx,.19,()=>{
        for(let i=0;i<18;i++){
          const px=x+Math.sin(i*2.4+j)*rx*.9,py=y+Math.cos(i*4.7+j)*ry*.85;
          line(ctx,px-.5,py,px,py-.35,px+.6,py+.1);
          if(i%3===0)line(ctx,px+.3,py+.5,px+.9,py+1);
        }
      }));
    });ctx.restore();
  }
  function trunk(ctx, x, y, w, h, fill) {
    poly(ctx, [x - w * 1.9, y, x - w, y - h * 0.3, x - w * 0.85, y - h, x + w * 0.85, y - h, x + w, y - h * 0.3, x + w * 2.1, y, x + w * 0.7, y - h * 0.12, x, y + 0.4, x - w * 0.8, y - h * 0.12], fill, x + w * 0.1, 0.18);
    lw(ctx, 0.24, () => { sweep(ctx,[x-w*.5,y-h*.12,x-w*.2,y-h*.4,x-w*.4,y-h*.76]); sweep(ctx,[x+w*.6,y-h*.16,x+w*.3,y-h*.5,x+w*.48,y-h*.88]); });
  }
  // Tapered cubic limbs, filled together in two passes so their junctions have no seams.
  function woodwork(ctx, limbs, fill) {
    const trace = (b, edge) => {
      const [x0,y0,x1,y1,x2,y2,x3,y3,w0,w1]=b, left=[],right=[];
      for(let i=0;i<=24;i++){
        const t=i/24,u=1-t, x=u*u*u*x0+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3;
        const y=u*u*u*y0+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3;
        const dx=3*u*u*(x1-x0)+6*u*t*(x2-x1)+3*t*t*(x3-x2);
        const dy=3*u*u*(y1-y0)+6*u*t*(y2-y1)+3*t*t*(y3-y2), len=Math.hypot(dx,dy)||1;
        const w=(w0*Math.pow(u,1.25)+w1*t+edge)/2;
        left.push([x-dy/len*w,y+dx/len*w]);right.push([x+dy/len*w,y-dx/len*w]);
      }
      ctx.moveTo(...left[0]);for(const p of left.slice(1))ctx.lineTo(...p);for(const p of right.reverse())ctx.lineTo(...p);ctx.closePath();
    };
    for(const [fillStyle,edge] of [[ctx.strokeStyle,.45],[fill,0]]){
      ctx.beginPath();for(const b of limbs)trace(b,edge);ctx.fillStyle=fillStyle;ctx.fill();
    }
  }
  function treeMix(a,b,t) {
    const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
    const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.round(v*(1-t)+B[i]*t).toString(16).padStart(2,'0')).join('');
  }
  function tree(ctx, sk, rng, form) {
    const P=sk.pal,pl=sk.place, ink=P.ink;
    // Trees share a grounded footprint: roots end inside soil, snow, rock or an islet.
    if(!sk.water){
      const earth=pl==='mountains'?P.stone:sk.earth,w=pl==='jungle'?11:pl==='swamp'?10:7;
      if(pl==='swamp')ripples(ctx,0,2,12,P);
      ctx.beginPath();ctx.moveTo(-w,1.8);ctx.bezierCurveTo(-w*.82,1.7,-w*.65,-1.4,-w*.28,-1.6);ctx.bezierCurveTo(w*.24,-2.4,w*.65,.6,w,1.7);
      ctx.quadraticCurveTo(w*.7,2.8,w*.28,2.6);ctx.bezierCurveTo(-w*.1,3,-w*.72,2.6,-w,1.8);ctx.closePath();
      ctx.fillStyle=treeMix(earth,P.land,.5);ctx.fill();
      incise(ctx,'M-6 1.9 L-3.9 1.5 -2.6 1.8 M2.8 1.9 L4.5 1.6 6.5 1.9 M-2 2.8 L-.4 2.9',.22,.5);
    }
    if(form==='oak'){
      // The root flare, trunk and branch forks are one outline, with no limb end caps.
      etched(ctx,'M-5.7 1 Q-3.8 .1-2.8-1 Q-1.8-3.6-2-6.8 Q-4.7-8.2-6.9-11.2 L-5.9-11.8 Q-3.5-9.8-1.7-9.2 L-1.2-14 .5-14 .7-10 Q3-10.7 5.9-12.4 L6.7-11.5 Q4.4-8.6 1.4-7.4 Q.8-4.4 1.8-1.7 Q2.8 .1 5.1 1 Q2.4 .8 .6-.2 L-.1 1.2 Q-1 .8-1.8-.1 Q-3.8 .8-5.7 1 Z',P.wood,'M-.5-14 L.5-14 .7-10 6.7-11.5 Q4.4-8.6 1.4-7.4 Q.8-4.4 1.8-1.7 Q2.8 .1 5.1 1 L.6-.2 -.1 1.2 Q-.7-3.5-.5-6.8 Z');
      crown(ctx,[[-6,-11,4.2],[-2.5,-14,4.9],[3,-14.7,4.3],[7,-11.7,3.6],[-.3,-10,4.4]],P.treeFill);
      incise(ctx,'M-3.5 .2 Q-1.4-1.2-1.2-3.6 M-.7-5.8 L-.9-7.3 M.4-3.2 Q.7-1.5 2.7 .3',.21,.65);
      scatter(ctx,sk,rng,8);return;
    }
    if(form==='beech'){
      woodwork(ctx,[[-2,0,0,-3,-.3,-12,.6,-20,2.7,.2],[0,-9,-4,-11,-5,-14,-5,-17,1.2,.05],[.1,-8,4,-10,5,-13,4,-17,1.1,.05]],P.stone);
      const leaf=treeMix(P.jungleFill,P.pineFill,.3);
      crown(ctx,[[.3,-20,4.5,4.4],[-3.7,-16.5,4,4.8],[4,-16.3,3.6,4.3]],leaf);
      lw(ctx,.26,()=>{sweep(ctx,[-.9,-2,-.5,-6,-1.3,-9]);line(ctx,.5,-5,1.1,-5.3);line(ctx,-.5,-7.3,.3,-7.6);});scatter(ctx,sk,rng,6);return;
    }
    if(form==='fir'){
      woodwork(ctx,[[0,0,.5,-5,-.3,-14,0,-23,1.7,.03]],P.wood);
      const leaf=treeMix(P.pineFill,P.ink,.1);
      for(let i=0;i<8;i++)for(const k of [-1,1]){
        const y=-3-i*2.45+(k>0?.5:0),w=6.7-i*.8;
        const p=[0,y-3.6,k*w*.3,y-2.1,k*w*.65,y-1.1,k*w,y,k*w*.71,y-.25,k*w*.8,y+.7,k*w*.48,y+.1,k*w*.5,y+.8,k*w*.18,y+.2,0,y+.5];
        lw(ctx,.28,()=>poly(ctx,p,leaf,k>0?w*.3:null,.09));
        faint(ctx,.65,()=>lw(ctx,.19,()=>{
          line(ctx,k*.4,y-1.8,k*w*.9,y);
          for(const t of [.3,.5,.7])line(ctx,k*w*t,y-2*(1-t),k*w*(t+.11),y+.35);
        }));
      }scatter(ctx,sk,rng,6);return;
    }
    if(form==='hawthorn'){
      // One outline joins the wind-bent trunk, both boughs and the root flare.
      etched(ctx,'M-6.3 1 Q-4.8 .1-4-1.7 Q-2.8-4.5-2.7-7.4 Q-5.9-8.6-7.9-11.2 L-7.2-11.8 Q-4.9-9.7-2.3-9.1 Q-1.1-10.4 .2-11.4 L.7-13.1 1.8-13.1 1.4-11.2 Q4.1-11.1 8.8-12.1 L9.2-11.2 Q5.3-9.5 1.5-9.4 Q-.3-9-.9-7.3 Q-.9-4.3-2-1.8 Q-.8 0 1.9 1 L-.8 .8 -2.5 .2 -3.5 1.4 -4.3 .6 Z',P.wood,'M.7-13.1 L1.8-13.1 1.4-11.2 Q4.1-11.1 8.8-12.1 L9.2-11.2 Q5.3-9.5 1.5-9.4 Q-.3-9-.9-7.3 Q-.9-4.3-2-1.8 Q-.8 0 1.9 1 L-2.5 .2 -3.5 1.4 Q-2.2-2.5-1.9-7.4 Q-1.7-10 .7-13.1 Z');
      const leaf=treeMix(P.treeFill,P.roof,.36);
      crown(ctx,[[-5,-11.8,4.6,2.5],[1,-13,5.3,2.6],[7,-11.5,4.4,2]],leaf);
      incise(ctx,'M-4.7 .3 Q-3.2-1.3-2.8-3.2 M-2.3-4.6 Q-2-6.4-1.7-7.7 M-.3-9.5 Q1.1-10.3 3-10.4',.21,.6);
      for(const[x,y]of[[-7,-11],[-2,-12],[1,-11],[5,-10],[8,-11]])dot(ctx,x,y,.35,P.roof);
      scatter(ctx,sk,rng,8);return;
    }
    if(form==='bristlecone'){
      // A single twisted trunk contains every fork and ends in spreading roots.
      etched(ctx,'M-5 .8 Q-3.6-.5-2.6-2 Q-1.5-4-2-7 Q-2.4-9-.9-11.5 Q-6-11.1-9-14.4 L-8.2-14.8 Q-4.6-12.5-.1-12.8 Q1-14.6 .6-16 Q-.2-18 1.1-20.1 L2.2-20 Q.7-17.6 2.2-15.1 Q2.8-13.9 1.4-11.6 Q.4-10.2 .1-8.4 Q3.7-9.7 6-9.6 L8-11.6 8.6-11.1 Q6.8-8.9 4.9-8.7 Q2.3-8.6-.1-6.9 Q.8-4.4-.5-1.7 Q.2 .2 3.7 1 L1 1 .2 .2 -1 1.6 -2.5 .4 Z',P.deadFill,'M1.1-20.1 L2.2-20 Q.7-17.6 2.2-15.1 Q2.8-13.9 1.4-11.6 Q.4-10.2 .1-8.4 L-.1-6.9 Q.8-4.4-.5-1.7 Q.2 .2 3.7 1 L.2 .2 -1 1.6 -1.5-2 Q-.5-4.6-1-7 Q-2-10 .6-13 Z');
      const leaf=treeMix(P.pineFill,P.ink,.18);
      foliage(ctx,2,-19,3.6,1.6,leaf,1);foliage(ctx,-7,-14.4,3.8,1.5,leaf,3);foliage(ctx,6.8,-10.7,3.4,1.6,leaf,5);
      incise(ctx,'M-3.4 .1 Q-1.4-1.6-1.2-3.9 M-1.1-5.8 Q-1.8-8.1-.6-10.3 M.7-13.3 Q1.5-14.6 1.2-16.2',.22,.65);scatter(ctx,sk,rng,7);return;
    }
    if(form==='baobab'){
      solid(ctx,c=>{c.moveTo(-5,0);c.bezierCurveTo(-6,-4,-3,-7,-2.6,-12);c.lineTo(2.1,-12);c.bezierCurveTo(2.4,-7,5.5,-3,5,0);c.quadraticCurveTo(0,1,-5,0);},P.wood,.5,.14);
      woodwork(ctx,[[-1.8,-10,-2,-13,-6,-13,-7,-16,1.8,.1],[0,-11,1,-14,-2,-16,-1,-18,1.7,.1],[1.2,-10,3,-13,5,-12,7,-15,1.8,.1]],P.wood);
      for(const[x,y,w]of[[-7,-16,3.5],[-1,-18,4],[7,-15,3.3]])foliage(ctx,x,y,w,1.6,P.palmFill,x);
      lw(ctx,.26,()=>{sweep(ctx,[-2.5,-1,-3,-5,-1.7,-9]);sweep(ctx,[2.4,-1,1.5,-5,1.7,-9]);});scatter(ctx,sk,rng,8);return;
    }
    if(form==='cypress'){
      woodwork(ctx,[[-3.8,.6,-.7,-3,.1,-10,0,-22,3.9,.1],[0,-6,-4,-7,-6,-9,-8,-10,1.4,.08],[0,-10,3,-10,6,-12,7,-14,1.3,.06]],P.wood);
      const leaf=treeMix(P.padFill,P.roof,.28);
      for(const[x,y,w,h]of[[0,-19,2.5,3.1],[-1,-15.6,4.6,2.3],[2,-12.2,5.6,1.9],[-2.5,-8.9,5.7,1.9]])foliage(ctx,x,y,w,h,leaf,y);
      for(const x of [-7,-4.7,4.5,7])solid(ctx,c=>{c.moveTo(x-1,1);c.quadraticCurveTo(x-.2,-4,x+.5,-2.4);c.lineTo(x+1,1);},P.wood,x,.12);
      faint(ctx,.65,()=>lw(ctx,.24,()=>{for(const[x,y]of[[-5,-9],[5,-12],[-2,-13]])sweep(ctx,[x,y,x-.7,y+2,x,y+3.7]);}));return;
    }
    if(form==='banyan'){
      const limbs=[[-3,0,0,-4,-1,-8,0,-13,3.6,.5]];
      for(const x of [-8,-5,4,8])limbs.push([x,0,x-.6,-3,x+.8,-6,x,-10,1.2,.5]);
      woodwork(ctx,limbs,P.wood);
      const leaf=treeMix(P.jungleFill,P.pineFill,.23);
      crown(ctx,[[-6,-12.4,5.7,2.8],[1,-14.6,6.1,3.1],[7,-12.5,5.2,2.7]],leaf);
      lw(ctx,.25,()=>{for(const x of [-9,-6.5,-3,2.5,6,9.5])sweep(ctx,[x,-10,x+.4,-5,x-.3,.4]);});scatter(ctx,sk,rng,10);return;
    }
    if(form==='larch'){
      const limbs=[[0,0,.6,-6,-1,-14,0,-22,1.9,.05]];
      for(let i=0;i<5;i++)for(const k of [-1,1]){const y=-4-i*3.4+(k>0?.65:0),w=(7.4-i*1.25)*(k>0?.88:1);limbs.push([0,y-1.4,k*w*.35,y-1,k*w*.75,y+.5,k*w,y+.1,1-i*.1,.03]);}
      woodwork(ctx,limbs,P.stone);
      const needles=treeMix(P.silverPine,P.river,.4);
      // Soft, drooping boughs grow from the trunk. Snow follows their upper edge;
      // open gaps and irregular tips keep this lighter than the dense great fir.
      for(let i=0;i<5;i++)for(const k of [-1,1]){
        const y=-4-i*3.4+(k>0?.65:0),w=(7.4-i*1.25)*(k>0?.88:1);
        solid(ctx,c=>{c.moveTo(k*.35,y-2);c.bezierCurveTo(k*w*.45,y-1.9,k*w*.7,y-.3,k*w,y+.6);
          c.quadraticCurveTo(k*w*.9,y+1.3,k*w*.73,y+.55);c.lineTo(k*w*.66,y+1.4);c.quadraticCurveTo(k*w*.45,y+1,k*w*.4,y+.15);
          c.lineTo(k*w*.32,y+.9);c.quadraticCurveTo(k*w*.12,y-.1,k*.35,y-2);},needles);
        lw(ctx,.2,()=>solid(ctx,c=>{c.moveTo(k*.6,y-1.8);c.bezierCurveTo(k*w*.42,y-2,k*w*.7,y-.1,k*w*.86,y+.05);
          c.quadraticCurveTo(k*w*.55,y+.15,k*w*.43,y-.65);c.quadraticCurveTo(k*w*.23,y-1.2,k*.6,y-1.8);},P.snow||P.canvas));
      }drift(ctx,0,1,4,1.1,sk.snow);scatter(ctx,sk,rng,7);return;
    }
    if(form==='birch'){
      const ice=treeMix(P.ice,P.river,.2);
      woodwork(ctx,[[-2,0,1,-7,-2,-16,-.5,-22,2.7,.06],[0,-7,4,-10,5,-16,8,-19,1.3,.04],[-.2,-10,-4,-12,-6,-16,-7,-19,1.4,.03],[-.2,-16,3,-17,3,-20,4,-22,1,.03],[-4,-13,-7,-13,-9,-15,-10,-17,.7,.02],[4,-13,7,-12,9,-15,11,-16,.7,.02]],ice);
      lw(ctx,.25,()=>{for(const[x,y]of[[-.6,-3],[0,-6],[-.8,-10],[-.7,-14]])line(ctx,x-.5,y,x+.6,y-.3);});
      for(const[x,y,h]of[[-6,-15,3],[7,-16,4],[-.5,-18,2.4],[4,-12,3.3],[-8.4,-14,2.2]])lw(ctx,.22,()=>solid(ctx,c=>{c.moveTo(x-.35,y);c.quadraticCurveTo(x,y+h,x+.15,y+h);c.lineTo(x+.4,y);},P.ice));
      drift(ctx,-1,1,5,1.2,sk.snow);glint(ctx,7,-21,1,sk.white);return;
    }
    if(form==='ginkgo'){
      etched(ctx,'M-4.8 1 Q-2.6 .1-1.8-1.7 Q-1.1-4.6-1.3-8.3 Q-4.2-10.4-7.1-13.9 L-6.2-14.4 Q-3.2-12.1-.8-11 L-.8-18.2 .5-18.2 .7-11.3 Q3.8-12.2 7.8-14.7 L8.4-13.8 Q5.1-10.1 1.3-8.8 Q1-4.8 1.6-2 Q2.3-.1 4.6 1 Q2.1 .9 .4-.2 L-.2 1.1 -1.1 .1 Q-2.8 .9-4.8 1 Z',P.wood,'M.1-18.2 L.5-18.2 .7-11.3 8.4-13.8 Q5.1-10.1 1.3-8.8 Q1-4.8 1.6-2 Q2.3-.1 4.6 1 L.4-.2 Q-.2-4.3 .1-8.5 Z');
      crown(ctx,[[-6,-13,4.8,3],[0,-16.8,7,3.7],[6,-13.4,4.4,3],[-1,-11.8,5,2.3]],treeMix(P.gold,P.treeFill,.3));
      incise(ctx,'M-6-12 L-4-13.5 M2-12 Q4-13 6-13 M-1-15 L-.5-16.5 M-2.6 .1 Q-.8-1.4-.7-3.6 M.4-6.8 L.2-4.2',.22,.55);
      scatter(ctx,sk,rng,8);return;
    }
    if(form==='hanging'){
      etched(ctx,'M-5.8 1.2 Q-3.4-.5-2.8-2.5 Q-1.4-5.9-2.4-9.1 Q-5.7-9.8-8.1-11 L-12-12.2 -11.9-12.7 Q-8.7-12-6.6-11.7 Q-7.4-13.4-10-15.8 L-9.7-16.2 Q-7-14.8-4.6-11.5 L-2.5-10.7 Q-4-15.6-.9-19.5 L2.7-22.6 3.1-22.2 Q-1.4-17.8-.9-13.2 L-.2-11.8 Q2.6-13.4 4-13.7 Q3.8-17.3 5.8-19.1 L6.3-19 Q4.8-16.5 5-14.1 L10.9-15.1 11-14.5 Q5.7-13 1.1-10.3 L-.2-9.1 Q.8-5.1-.4-2.4 Q1.7-.2 4.8 .8 L2.2 .8 .3-.1 -.2 1.3 -1.4 .4 -3 .9 Z',P.deadFill,'M2.7-22.6 L3.1-22.2 Q-1.4-17.8-.9-13.2 L-.2-11.8 1.1-10.3 -.2-9.1 Q.8-5.1-.4-2.4 Q1.7-.2 4.8 .8 L.3-.1 -.2 1.3 -1.4 .4 Q-.3-3.5-1.2-8 Q-2.8-14.5 .3-19 Z');
      incise(ctx,'M-3.7 .2 Q-2.1-1-1.9-2.6 M-1.2-4.6 Q-.6-6.9-1.4-9.2 M-1.6-11.7 Q-2.3-14.2-1.2-16.6 M.4-10.9 Q3.4-13.1 5.9-13.5',.21,.7);
      lw(ctx,.28,()=>line(ctx,8,-14.3,8,-7.5));
      lw(ctx,.32,()=>{ctx.beginPath();ctx.ellipse(8,-6.1,.85,1.5,-.16,0,TAU);ctx.stroke();});
      mouth(ctx,-.8,-3,1.3,2.5,ink);bird(ctx,5,-21,1.1);scatter(ctx,sk,rng,7);return;
    }
    if(form==='charred'){
      // A broken snag, with a split crown and a few burned-off, smoothly tapered limbs.
      solid(ctx,c=>{c.moveTo(-4,0);c.bezierCurveTo(-1,-3,-3,-8,-1.8,-14);c.lineTo(-2.4,-18.7);c.lineTo(-.6,-16.8);c.lineTo(.3,-20);c.lineTo(1.3,-16.9);c.lineTo(2.6,-18.1);c.bezierCurveTo(1.4,-10,1.8,-5,4,0);c.quadraticCurveTo(0,-.8,-4,0);},P.ash,.6,.13);
      woodwork(ctx,[[-.4,-7,-3,-8,-7,-8,-7.7,-12,1.8,.15],[1,-10,3,-12,5,-10,7,-14,1.6,.12]],P.ash);
      lw(ctx,.32,()=>inked(ctx,P.lava,()=>{sweep(ctx,[-.8,-2,-.4,-5,-1,-8]);sweep(ctx,[.6,-9,.2,-12,.9,-15]);}));
      mouth(ctx,.2,-3,1.3,3,ink);steam(ctx,1,-19,4);scatter(ctx,sk,rng,7);return;
    }
    if(form==='palm'){
      islet(ctx,0,0,9,2.2,sk);
      ctx.save();ctx.translate(-2,-1.2);ctx.rotate(.22);palmTree(ctx,0,0,17,P.palmFill);ctx.restore();
      for(const[x,y]of[[.5,-16],[1.5,-15.5]])dot(ctx,x,y,.6,P.wood);
      boulder(ctx,-5,.3,3,1.5,sk.rock);bird(ctx,-7,-17,1.2);return;
    }
    if(form==='willow'){
      islet(ctx,0,0,10,2.2,sk);
      etched(ctx,'M-4-.1 Q-1.9-2-.8-5.2 L-1.2-8.8 -5.8-11 -5.1-12 -1-10.8 .5-14 1.3-13.8 .8-10 Q4.4-12.3 6.2-11.6 L6.5-10.7 Q2.4-10.2 1.8-7.9 Q2-3.5 1.2-1.7 L4.1 .1 1.1-.4 -.2 .3 -1.5-.3 Z',P.wood,'M.8-10 L1.8-7.9 Q2-3.5 1.2-1.7 L4.1 .1 1.1-.4 -.2 .3 Q.7-4.5 .8-10 Z');
      const leaf=treeMix(P.padFill,P.river,.28);
      // Broad masses of hanging leaves, with a broken fringe and light interior folds.
      // No individually outlined cords: the canopy reads as foliage at map scale.
      const drape='M-10.8-3.2 Q-11.5-8-9.3-12 L-9.5-12.9 -8-13.2 -7.3-14.6 -5.9-14.5 -4.5-16 -3.2-15.6 -1.2-17 .1-16.5 1.8-17 3.4-15.8 4.8-15.9 6.1-14.8 7.2-14.8 8.4-13 8.2-12.2 Q11.2-8.7 10.6-3.5 L9.7-4.3 9.3-3.1 8.5-4 7.7-3.7 Q7.8-6.7 6.4-8.4 Q6.7-5.6 5.6-3 L4.9-3.9 4.2-3.5 3.7-5 2.9-4.6 Q3.9-7.1 2.4-10 Q1.5-7.5-.2-6.7 L-.8-7.6 -1.6-7.1 -2.6-8.1 Q-3.4-5.5-4.5-3.5 L-5-4.4 -5.8-3.7 -6.6-4.8 -7.3-4.2 Q-7.3-6.7-6.8-8.8 Q-8.8-7.2-9-3.5 L-9.9-4.3 Z';
      etched(ctx,drape,leaf);
      ctx.save();ctx.clip(engravedPath(drape));
      faint(ctx,.48,()=>lw(ctx,.18,()=>{
        for(let i=0;i<46;i++){
          const x=Math.sin(i*2.399)*9.7,y=-15+(i*.817)%10.7,lean=x*.025;
          line(ctx,x-.18,y,x+lean-.3,y+.62);
          if(i%3===0)line(ctx,x+.35,y+.4,x+lean+.16,y+1.02);
        }
      }));ctx.restore();
      incise(ctx,'M-6.7-12.4 Q-8.5-10.5-8.6-8.6 M-3.7-13.8 Q-5.7-11.1-5.5-7.1 M-.7-14.3 Q-2.4-12.6-2.3-10.4 M3.4-13.2 Q5.4-11.1 5.2-8.4 M7.5-10.8 L8.5-8.3 M-5.8-6.1 L-6-5.4 M4.6-6.6 L4.4-5.7',.21,.55);
      reeds(ctx,-11,1.6,2.8);return;
    }
    // Mushroom biome: the giant fruiting body keeps its own broad umbrella silhouette.
    shroom(ctx,-7,1,6,P,P.shroomCap2);shroom(ctx,7.5,.8,5,P);
    solid(ctx,c=>{c.moveTo(-2.6,0);c.quadraticCurveTo(-1,-5,-1.6,-10);c.lineTo(1.6,-10);c.quadraticCurveTo(1.2,-5,2.9,0);},P.shroomStem,.3,.15);
    shroomCap(ctx,0,-9.6,9,6.4,P);lw(ctx,.25,()=>{for(const x of [-6,-3,0,3,6])line(ctx,x,-9.5,x*.25,-8.4);});
    scatter(ctx,sk,rng,9);
  }

  // A standing figure in a long robe. o: wings, sword (raised), staff (before it), torch, crown, fill.
  function figure(ctx, x, y, s, fill, P, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineWidth /= s;
    if (o.wings) for (const k of [-1, 1]) poly(ctx, [k * 1.2, -8.6, k * 4.6, -12.4, k * 5.4, -8.4, k * 4.2, -8.8, k * 4.4, -5.8, k * 3.2, -6.4, k * 2.8, -3.6, k * 1.6, -5], fill, k > 0 ? 1.5 : null, 0.13);
    // A broad cloak, shoulder line and angular profile give the colossus weight.
    poly(ctx,[-3.5,0,-2.9,-4.3,-3.3,-8.1,-1.5,-9.6,1.2,-9.6,3.2,-8.2,2.7,-4.4,3.4,0],fill,.4,.18);
    poly(ctx,[-2.6,-8.1,-.7,-6.5,1.7,-7.8,1,-4.7,2.3,0,-1.5,0,-.8,-5.3],fill,.6,.12);
    lw(ctx,.28,()=>{line(ctx,-2.1,-5.7,-2.4,-1);line(ctx,.2,-5.4,.7,-.5);line(ctx,1.8,-4.3,2.4,-1);line(ctx,-1.7,-8.5,1.6,-8.5);});
    poly(ctx,[-1.4,-10,-1.6,-11.6,-1,-12.5,.9,-12.5,1.4,-11.7,1.3,-10,-.2,-9.4],fill,.2,.18);
    lw(ctx,.25,()=>{line(ctx,-.8,-11.3,-.2,-11.4);line(ctx,.5,-11.4,.9,-11.3);line(ctx,.1,-11.1,-.1,-10.5,.4,-10.5);});
    if (o.crown) lw(ctx, ctx.lineWidth * 0.7, () => line(ctx, -1.1, -11.6, -1.2, -12.8, -0.5, -12.1, 0, -13, 0.5, -12.1, 1.2, -12.8, 1.1, -11.6));
    if (o.sword) { poly(ctx,[1.8,-9,3.2,-8.8,4.6,-11.6,3.6,-12,2.6,-10],fill); ctx.fillStyle=fill;sword(ctx, 4, -11, 6.2, 0.06); }
    else if (o.torch) { lw(ctx, ctx.lineWidth * 1.3, () => line(ctx, 1.5, -8.6, 3.2, -12)); lw(ctx, ctx.lineWidth, () => line(ctx, 3.2, -11.4, 3.3, -14)); flame(ctx, 3.3, -14, 1.8, o.torch); }
    else if (o.staff) { lw(ctx, ctx.lineWidth * 1.2, () => line(ctx, 0, -1, 0, -8.4)); lw(ctx, ctx.lineWidth, () => line(ctx, -1.3, -6.6, 1.3, -6.6)); }
    if (!o.staff) lw(ctx,.4,()=>poly(ctx,[-4.2,-7.7,-2.6,-8.2,-1.1,-7.7,-1.5,-4.5,-2.8,-3.2,-4,-4.6],fill,-2.5,.17));
    ctx.restore();
  }
  function plinth(ctx, x, y, w, h, fill) {
    poly(ctx, [x - w - 1, y, x - w - 1, y - h * 0.35, x - w, y - h * 0.35, x - w, y - h, x + w, y - h, x + w, y - h * 0.35, x + w + 1, y - h * 0.35, x + w + 1, y], fill, x + w * 0.2, 0.17);
  }
  function monument(ctx, sk, rng, form) {
    const P = sk.pal, pl = sk.place;
    switch (form) {
      case 'statue':
        if (sk.water) {
          ripples(ctx, 0, 0.8, 11, P);
          boulder(ctx, 0, 0.8, 11, 4.6, sk.rock); boulder(ctx, 6.6, 1, 4, 2.4, sk.rock);
          figure(ctx, 0, -3.4, 1.05, sk.rock, P, pl === 'sea' ? { torch: P.lava, crown: true } : { staff: true, crown: true });
          if (pl === 'lake') reeds(ctx, -9, 1.8, 3); else bird(ctx, -6.4, -15.6, 1.5);
          return;
        }
        plinth(ctx, 0, 0, 3.4, 4, sk.rock);
        figure(ctx, 0, -4, 1.05, sk.rock, P, pl === 'blessed' ? { wings: true, sword: true } : pl === 'hills' ? { staff: true, crown: true } : pl === 'glacier' ? { staff: true, crown: true } : { sword: true, crown: true });
        if (pl === 'glacier') { icicles(ctx, -3.2, 3.2, -4, 1.6, P.ice); glint(ctx, 4.6, -15, 1.2, sk.white); }
        if (pl === 'blessed') { lw(ctx, 0.35, () => inked(ctx, P.ink, () => oval(ctx, 0, -16.6, 1.5, 0.5, P.gold))); glint(ctx, -5.6, -14, 1.3, P.gold); }
        lw(ctx, 0.3, () => line(ctx, -2.6, -2.6, 2.6, -2.6));
        scatter(ctx, sk, rng, 5.5);
        return;
      case 'niche': // a king carved out of the mountainside
        crag(ctx, rng, 0, 0, 22, 17, sk, { peaks: 2, mid: 0.5 });
        ctx.beginPath(); ctx.moveTo(-4.6, 0); ctx.lineTo(-4.6, -9); ctx.quadraticCurveTo(0, -13.6, 4.6, -9); ctx.lineTo(4.6, 0); ctx.closePath();
        ctx.fillStyle = sk.rock; ctx.fill(); faint(ctx, 0.3, () => { ctx.fillStyle = P.ink; ctx.fill(); }); ctx.stroke();
        poly(ctx, [-3.2, 0, -3.2, -3.4, 3.2, -3.4, 3.2, 0], sk.rock, 0.6, 0.15);
        poly(ctx, [-2.4, -3.4, -2, -7.2, -1, -8, 1, -8, 2, -7.2, 2.4, -3.4], sk.rock, 0.3, 0.17);
        oval(ctx, 0, -9, 1.2, 1.3, sk.rock, 0.2, 0.17);
        lw(ctx, 0.4, () => { line(ctx, -1.1, -9.9, -1.2, -11, -0.5, -10.4, 0, -11.2, 0.5, -10.4, 1.2, -11, 1.1, -9.9); line(ctx, -2, -5.6, -3, -3.6); line(ctx, 2, -5.6, 3, -3.6); });
        scatter(ctx, sk, rng, 11);
        return;
      case 'obelisk': {
        const dark = pl === 'ashlands', fill = dark ? P.slate : sk.rock;
        plinth(ctx, 0, 0, 2.6, 2.4, sk.rock);
        poly(ctx, [-1.7, -2.4, -1.05, -15.4, 0, -17.8, 1.05, -15.4, 1.7, -2.4], fill, 0, 0.2);
        if (dark) inked(ctx, P.lava, () => lw(ctx, 0.4, () => { for (let i = 0; i < 5; i++) line(ctx, -0.7, -4.6 - i * 2.2, 0.5, -5.2 - i * 2.2); }));
        else { lw(ctx, 0.3, () => { for (let i = 0; i < 6; i++) line(ctx, -0.8, -4 - i * 1.9, i % 2 ? 0.3 : -0.1, -4.4 - i * 1.9); }); lw(ctx, 0.3, () => poly(ctx, [-1.05, -15.4, 0, -17.8, 1.05, -15.4], P.gold || P.dome, 0, 0.18)); }
        if (dark) { crack(ctx, -5, 1.4, 2, P.lava); steam(ctx, 1.4, -18, 4); }
        scatter(ctx, sk, rng, 5);
        return;
      }
      case 'totem':
        if (pl === 'forest') { // a face carved in a living trunk
          etched(ctx,'M-5.7 .9 Q-3.8 .1-2.8-2 Q-2.3-5.6-2.7-9.4 L-4.8-12.8 -3.5-13.3 -1.5-11.5 -.8-15.7 1-15.7 1.3-11.6 4.7-13.1 5.2-12.2 2.6-9.7 Q2-5.2 3-2.1 Q3.6-.1 5.6 .9 L3.1 .6 1.7-.2 .7 1.2 -.5 .4 -2 1 Z',sk.wood,'M1-15.7 L1.3-11.6 2.6-9.7 Q2-5.2 3-2.1 Q3.6-.1 5.6 .9 L1.7-.2 .7 1.2 Q.2-3.2 1-7 Z');
          crown(ctx, [[-.4,-16.1,4.5,3.6],[-4.6,-13.7,3.6,2.7],[4.4,-13.2,3.8,2.5]],sk.leaf);
          // A worn relief cut into the bark: narrow recesses, a long ridge and broken grain.
          ctx.fillStyle=treeMix(sk.wood,P.ink,.4);
          ctx.fill(engravedPath('M-1.8-8.7 L-.4-8.6 -.7-8.1 -1.9-8.2 Z M.6-8.7 L1.7-8.9 1.5-8.3 .6-8.2 Z'));
          incise(ctx,'M-.3-8.1 L-.6-5.5 .5-5.4 M-.9-3.8 L.7-3.9 M-2-10.2 L-1.9-6.8 -2.3-4.9 M1.9-7 L1.6-4.2 2.2-2.1 M-3.9 .3 Q-2-1.2-1.7-3.2 M-.3-2.7 L-.4-.3 M-.9-11.7 L-.6-9.8',.21,.7);
        } else {
          poly(ctx, [-1.7, 0, -1.5, -15.6, 1.5, -15.6, 1.7, 0], sk.wood, 0.1, 0.18);
          lw(ctx, 0.35, () => poly(ctx, [-6, -13.2, -5.4, -14.6, 5.4, -14.6, 6, -13.2, 1.5, -12.6, -1.5, -12.6], P.roof, 0.2, 0.15));
          lw(ctx, 0.35, () => { for (const y of [-12.4, -8.6, -4.8]) { line(ctx, -1.5, y, 1.5, y); dot(ctx, -0.7, y + 1.3, 0.3, P.ink); dot(ctx, 0.7, y + 1.3, 0.3, P.ink); poly(ctx, [-0.5, y + 1.8, 0, y + 3, 0.5, y + 1.8], P.roofAlt); } });
          lw(ctx, 0.35, () => poly(ctx, [-0.8, -15.6, 0, -17.6, 0.8, -15.6], P.roof));
        }
        scatter(ctx, sk, rng, 5);
        return;
      case 'head': {
        const sunk = pl === 'swamp';
        ctx.save(); if (sunk) { ctx.rotate(0.22); ctx.translate(0, 2.4); }
        solid(ctx, c => { c.moveTo(-5.6, 0); c.bezierCurveTo(-6.6, -7, -5, -12.6, 0, -12.8); c.bezierCurveTo(5, -12.6, 6.6, -7, 5.6, 0); }, sk.rock, 0.8, 0.17);
        lw(ctx, 0.45, () => { sweep(ctx, [-5.6, -8.6, 0, -9.8, 5.6, -8.6]); line(ctx, -3.4, -6.8, -1.2, -6.4); line(ctx, 1.2, -6.4, 3.4, -6.8); poly(ctx, [-1, -6, -1.5, -3.4, 1.5, -3.4, 1, -6], sk.rock); sweep(ctx, [-2.4, -1.8, 0, -2.4, 2.4, -1.8]); });
        lw(ctx, 0.3, () => { line(ctx, -3.6, -11.6, -3, -9.6); line(ctx, 2, -12.4, 2.6, -10); });
        if (pl === 'jungle') vines(ctx, -5, 5.4, -10.4, 5);
        ctx.restore();
        if (sunk) { ripples(ctx, 0.6, 1.4, 9, P); reeds(ctx, -8.6, 2, 3.4); reeds(ctx, 8.8, 2.6, 3); }
        else scatter(ctx, sk, rng, 7);
        return;
      }
      case 'runestone':
        poly(ctx, [-3.8, 0, -4.2, -9, -1.8, -13, 2, -12.4, 3.8, -8, 3.6, 0], sk.rock, 0.5, 0.17);
        lw(ctx, 0.35, () => { sweep(ctx, [-2.4, -1.4, -3, -8.4, -1.2, -11.2, 1.4, -10.8, 2.6, -7.6, 2.4, -1.4]); for (let i = 0; i < 4; i++) { const y = -3 - i * 2; line(ctx, -1, y, -1, y - 1.3); line(ctx, -1, y - 1.3, 0, y - 0.6); line(ctx, 0.9, y, 0.9, y - 1.3); line(ctx, 0.3, y - 0.5, 1.5, y - 1); } });
        boulder(ctx, -6.4, 0.6, 3, 2, sk.rock);
        if (sk.snow) drift(ctx, 0.6, 0.8, 5, 1.8, sk.snow);
        scatter(ctx, sk, rng, 6);
        return;
      default: { // A weathered seated effigy, with its features recessed into stone.
        const fungal = pl === 'mushroom', body = fungal ? P.shroomStem : sk.rock, glow = fungal ? P.shroomCap2 : sk.glow || P.lava;
        plinth(ctx, 0, 0, 4.2, 2.4, sk.rock);
        etched(ctx,'M-4-2.4 L-4.4-5 -3.4-8.8 -1.9-9.7 -1.8-12 .1-13.4 2-12 1.9-9.7 3.5-8.8 4.2-5 3.7-2.4 Z',body,'M.1-13.4 L2-12 1.9-9.7 3.5-8.8 4.2-5 3.7-2.4 1-2.4 .5-8.7 Z');
        incise(ctx,'M-2.9-8 L-2.3-5.3 -.2-4.9 M2.7-8 L2.2-5.3 .2-4.9 M-2-4 L-2.5-2.5 M2-4 L2.5-2.5 M-1-11 L.9-11 M-.4-10.6 L-.6-9.7 .5-9.7');
        if (fungal) { shroomCap(ctx,0,-12,4.4,2.7,P);shroomCap(ctx,2.9,-6.1,1.7,.8,P,P.shroomCap2); }
        else {
          lw(ctx, 0.9, () => { sweep(ctx, [-1.6, -12.6, -3.6, -13.6, -4.2, -16]); sweep(ctx, [1.6, -12.6, 3.6, -13.6, 4.2, -16]); });
          lw(ctx, 0.4, () => skull(ctx, 0, -9.2, 2.3, { graveFill: sk.rock, ink: P.ink, building: sk.rock }));
        }
        lw(ctx, 0.4, () => solid(ctx, c => { c.moveTo(-8.4, -1.8); c.quadraticCurveTo(-6.6, 0.6, -4.8, -1.8); }, sk.rock));
        lw(ctx, 0.5, () => line(ctx, -6.6, -0.6, -6.6, 0.8));
        flame(ctx, -6.6, -1.8, 2.2, glow);
        scatter(ctx, sk, rng, 7);
      }
    }
  }

  // The light in a gate: a swirl of the place's glow.
  function swirl(ctx, x, y, r, col, P) {
    faint(ctx, 0.75, () => lw(ctx, 0.3, () => inked(ctx, P.ink, () => { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x, y, r * (0.3 + i * 0.3), i * 2.1, i * 2.1 + 3.6); ctx.stroke(); } })));
    dot(ctx, x, y, r * 0.14, P.ink);
  }
  // Each free-standing portal has its own outline; the aperture is shared visual language.
  function standingGate(ctx, sk) {
    const P=sk.pal, pl=sk.place, glow=sk.glow||P.river, stone=sk.rock;
    const aperture=(x,y,rx,ry)=>{
      oval(ctx,x,y,rx,ry,glow);
      faint(ctx,.55,()=>lw(ctx,.26,()=>{
        ctx.beginPath();ctx.ellipse(x,y,rx*.7,ry*.77,-.16,-2.5,1.8);ctx.stroke();
        ctx.beginPath();ctx.ellipse(x,y,rx*.42,ry*.49,.2,.4,4.5);ctx.stroke();
      }));
      glint(ctx,x,y-.3,1.2,P.glow);
    };
    if(pl==='sea'){
      // A pearly scallop shell, its fluted valve framing a doorway in the water.
      ripples(ctx,0,1.6,14,P);
      solid(ctx,c=>{c.moveTo(-7,.3);c.bezierCurveTo(-9,-2,-12,-7,-10.8,-9.5);c.quadraticCurveTo(-10.8,-12.5,-8,-12.7);
        c.quadraticCurveTo(-7.9,-16,-4.5,-15.4);c.quadraticCurveTo(-3,-18.5,0,-16.8);c.quadraticCurveTo(3,-18.5,4.5,-15.4);
        c.quadraticCurveTo(7.9,-16,8,-12.7);c.quadraticCurveTo(10.8,-12.5,10.8,-9.5);c.bezierCurveTo(12,-7,9,-2,7,.3);
        c.quadraticCurveTo(0,2.5,-7,.3);},P.marble,4,.1);
      lw(ctx,.3,()=>{for(const[x,y]of[[-9.5,-9],[-7,-12.7],[-4,-15], [0,-16],[4,-15],[7,-12.7],[9.5,-9]])sweep(ctx,[x,y,x*.8,y*.58,x*.26,-1.1]);});
      solid(ctx,c=>{c.moveTo(-3.2,.8);c.lineTo(-3.2,-4.6);c.bezierCurveTo(-3.2,-9.3,3.2,-9.3,3.2,-4.6);c.lineTo(3.2,.8);},P.river);
      lw(ctx,.3,()=>inked(ctx,P.marble,()=>{sweep(ctx,[-2.4,-3,-.5,-4.3,1.6,-3.5]);}));
      for(const k of [-1,1])solid(ctx,c=>{c.moveTo(k*3,.8);c.quadraticCurveTo(k*5,-2.4,k*9,-.5);c.quadraticCurveTo(k*6,2,k*3,.8);},P.marble,k>0?5:null,.1);
      ripples(ctx,0,2,11,P,2);return;
    }
    if(pl==='plains'){
      // A legible masonry arch; the sea version's piers rise directly from the waves.
      const w=6.5,inner=w-2.1,fill=stone;
      plinth(ctx,0,.5,7,1.3,stone);
      faint(ctx,.55,()=>solid(ctx,c=>{c.moveTo(-inner,0);c.lineTo(-inner,-8);c.arc(0,-8,inner,Math.PI,0);c.lineTo(inner,0);},glow));
      solid(ctx,c=>{c.moveTo(-w,0);c.lineTo(-w,-8);c.arc(0,-8,w,Math.PI,0);c.lineTo(w,0);c.lineTo(inner,0);
        c.lineTo(inner,-8);c.arc(0,-8,inner,0,Math.PI,true);c.lineTo(-inner,0);},fill,1,.16);
      lw(ctx,.28,()=>{
        for(const a of [-2.75,-2.3,-1.85,-1.3,-.85,-.4])line(ctx,Math.cos(a)*inner,-8+Math.sin(a)*inner,Math.cos(a)*w,-8+Math.sin(a)*w);
        for(const k of [-1,1])for(const y of [-3,-6])line(ctx,k*inner,y,k*w,y);
      });
      poly(ctx,[-.8,-8-inner+.3,-1,-8-w-.4,1,-8-w-.4,.8,-8-inner+.3],stone);
      swirl(ctx,0,-6,2.5,glow,P);hatch(ctx,5,-5,.7,2,3);
      return;
    }
    if(pl==='lake'){
      ripples(ctx,0,1,13,P);aperture(0,-7,3.7,6);
        solid(ctx,c=>{c.ellipse(0,-7,5.6,7.8,0,0,TAU);c.ellipse(0,-7,3.9,6.2,0,0,TAU,true);},P.marble,1,.17);
        for(const k of [-1,1])poly(ctx,[k*5,1,k*7,-2,k*6,-5,k*4,-1],stone);
        lw(ctx,.3,()=>line(ctx,-2,-4,2,-10));reeds(ctx,9,1,3);
      return;
    }
    if(pl==='tundra'){
      aperture(0,-7,3.5,6);
      for(const k of [-1,1]){
        poly(ctx,[k*3.8,0,k*4.1,-10,k*5.8,-15,k*7.4,-12,k*6.7,0],stone,k>0?5:null,.18);
        lw(ctx,.32,()=>{for(let i=0;i<4;i++){const y=-3-i*2.4;line(ctx,k*5.4,y,k*5.4,y-1.5);line(ctx,k*5.4,y-1.5,k*6.3,y-.7);}});
        drift(ctx,k*5.4,.4,3,1.4,sk.snow);
      }
      poly(ctx,[-3,-12,-2,-14.4,2,-14.4,3,-12],stone);return;
    }
    if(pl==='swamp'){
      aperture(0,-5.6,3.5,5.6);
      for(const k of [-1,1])poly(ctx,[k*3.4,0,k*3.7,-8,k*5.8,-11,k*7,-9,k*6.6,-3,k*5,0],stone,k>0?5:null,.18);
      poly(ctx,[-6,-9,-4,-13,1,-14,5,-11,4,-9,0,-11,-3,-10],stone,1,.18);
      vines(ctx,-5,5,-10,3);ripples(ctx,0,1,10,P);
      faint(ctx,.6,()=>lw(ctx,.35,()=>{sweep(ctx,[-10,-4,-6,-5,-1,-3,4,-4]);sweep(ctx,[-2,-7,3,-8,8,-6,11,-7]);}));return;
    }
    if(pl==='jungle'){
      aperture(0,-6,3.8,6);
      for(const k of [-1,1]){
        solid(ctx,c=>{c.moveTo(k*4,0);c.bezierCurveTo(k*11,-6,k*6,-14,k*1.7,-13);c.lineTo(k*1,-11);c.bezierCurveTo(k*5,-11,k*7,-5,k*2.9,0);},stone,k>0?4:null,.18);
        poly(ctx,[k*1,-11,k*.4,-12,k*1.5,-14,k*4,-14,k*3.2,-11.6],stone);
        dot(ctx,k*1.7,-12.6,.3,P.ink);
        lw(ctx,.27,()=>{for(let i=0;i<5;i++)line(ctx,k*(5+Math.sin(i)*.6),-2-i*1.8,k*6.3,-2.5-i*1.8);});
      }
      vines(ctx,-6,6,-9,4);return;
    }
    if(pl==='blessed'||pl==='cursed'||pl==='ashlands'){
      const holy=pl==='blessed',fire=pl==='ashlands';
      const outer=[-6,0,-6,-8,-3.8,-12,0,-17,3.8,-12,6,-8,6,0,3.6,0,3.6,-7.8,0,-13,-3.6,-7.8,-3.6,0];
      solid(ctx,c=>{c.moveTo(-3.6,0);c.lineTo(-3.6,-7.8);c.lineTo(0,-13);c.lineTo(3.6,-7.8);c.lineTo(3.6,0);},glow);
      poly(ctx,outer,fire?P.slate:stone,1,.2);
      if(holy){for(const k of [-1,1]){
        poly(ctx,[k*6,-3,k*9,-7,k*11,-15,k*8,-12,k*6,-8],P.marble,k>0?7:null,.12);
        lw(ctx,.28,()=>{line(ctx,k*7,-6,k*9.7,-13);line(ctx,k*7.8,-8,k*10,-10.6);});
      }glint(ctx,0,-20,1.7,P.gold);}
      else if(fire){for(const k of [-1,1])poly(ctx,[k*5,-8,k*8,-15,k*7,-6,k*9,-2,k*6,0],P.slate);flame(ctx,-1.5,0,7,P.lava);flame(ctx,1.4,0,5,P.gold);steam(ctx,5,-14,4);}
      else{for(const k of [-1,1])solid(ctx,c=>{c.moveTo(k*4,-11);c.quadraticCurveTo(k*9,-14,k*8,-19);c.quadraticCurveTo(k*6,-15,k*3,-14);},P.cursedRoof);skull(ctx,0,-13,1.5,P);swirl(ctx,0,-6,2.7,glow,P);}
      if(holy){glint(ctx,0,-7,1.5,P.glow);lw(ctx,.26,()=>{line(ctx,0,-10.6,0,-9);line(ctx,0,-5,0,-2.5);});}
      plinth(ctx,0,.3,6,1.4,stone);return;
    }
    // The sun gate is deliberately horizontal, with battered pylons and a winged disc.
    if(pl==='desert'){
      aperture(0,-5,3.7,4.5);
      for(const k of [-1,1])poly(ctx,[k*3.6,0,k*4,-10,k*7,-10,k*8,0],stone,k>0?5:null,.18);
      poly(ctx,[-8,-10,-7,-12.4,7,-12.4,8,-10],stone,2,.16);
      for(const k of [-1,1])poly(ctx,[k*1,-13,k*7,-15,k*5,-12.8,k*1,-12],P.gold);
      oval(ctx,0,-13.6,1.6,1.6,P.gold);hatch(ctx,5,-7,1.4,4,5);return;
    }
    // Glacier: separated, faceted ice spires framing a luminous crevasse.
    aperture(0,-6,3.2,5.9);
    crystal(ctx,-5.2,0,2,13,-.12,stone);crystal(ctx,5.2,0,2,16,.16,stone);
    poly(ctx,[-5,-10,-2,-14,2,-15,5,-12,1,-12,-2,-11],stone,1,.15);
    icicles(ctx,-2.7,2.7,-11.8,3,stone);glint(ctx,5,-18,1.2,sk.white);
  }
  function portal(ctx, sk, rng, form) {
    const P = sk.pal, pl = sk.place, glow = sk.glow || (pl === 'mushroom' ? P.shroomCap2 : pl === 'glacier' || pl === 'tundra' ? P.ice : P.river);
    if (form === 'door') { // a door in the mountainside
      crag(ctx, rng, 0, 0, 22, 16.5, sk, { peaks: 2, mid: 0.5 });
      poly(ctx, [-5.4, 0, -4.6, -1.2, 4.6, -1.2, 5.4, 0], sk.rock, 0.6, 0.15);
      solid(ctx, c => { c.moveTo(-3.2, -1.2); c.lineTo(-3.2, -7.4); c.quadraticCurveTo(0, -11.4, 3.2, -7.4); c.lineTo(3.2, -1.2); }, P.slate, 0, 0.16);
      inked(ctx, glow, () => lw(ctx, 0.45, () => line(ctx, 0, -1.2, 0, -9.3)));
      lw(ctx, 0.3, () => { ctx.beginPath(); ctx.arc(0, -6.6, 4.6, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); for (let i = 0; i < 5; i++) { const a = Math.PI * (1.2 + i * 0.15); dot(ctx, Math.cos(a) * 5.5, -6.6 + Math.sin(a) * 5.5, 0.28, P.ink); } line(ctx, -1.8, -4.6, -0.8, -4.6); line(ctx, 0.8, -4.6, 1.8, -4.6); });
      glint(ctx, 0, -13.2, 1.2, P.gold || glow);
      scatter(ctx, sk, rng, 11);
      return;
    }
    if (form === 'living') { // two trees grown together into an arch
      faint(ctx, 0.55, () => { ctx.beginPath(); ctx.moveTo(-3.6, 0); ctx.quadraticCurveTo(-4, -10, 0, -10.6); ctx.quadraticCurveTo(4, -10, 3.6, 0); ctx.closePath(); ctx.fillStyle = glow; ctx.fill(); });
      swirl(ctx, 0, -5, 3.2, glow, P);
      for (const k of [-1, 1]) solid(ctx, c => { c.moveTo(k * 6.4, 0); c.bezierCurveTo(k * 5, -6, k * 5.4, -10.6, 0, -13); c.lineTo(0, -10.6); c.bezierCurveTo(k * 3.6, -9.6, k * 3.4, -5, k * 3.6, 0); }, sk.wood, k > 0 ? 3.4 : null, 0.2);
      lw(ctx, 0.45, () => { sweep(ctx, [-6.4, 0, -8, 0.6, -9.4, 0.4]); sweep(ctx, [6.4, 0, 8, 0.8, 9.6, 0.5]); });
      crown(ctx, [[0, -16.4, 4.4], [-5, -13.6, 3.6], [5, -13.4, 3.6]], sk.leaf);
      scatter(ctx, sk, rng, 8);
      return;
    }
    if (form === 'torii') { // a gate of timber among the pines
      pineTree(ctx, -10.4, -0.6, 11, sk.leaf); pineTree(ctx, 10.6, -0.4, 10, sk.leaf);
      faint(ctx, 0.5, () => { ctx.fillStyle = glow; ctx.fillRect(-3.6, -9, 7.2, 9); });
      swirl(ctx, 0, -4.8, 3, glow, P);
      for (const k of [-1, 1]) poly(ctx, [k * 4.8, 0, k * 4.4, -11, k * 3.4, -11, k * 3.4, 0], sk.wood, k > 0 ? 3.9 : -4.2, 0.18);
      poly(ctx, [-6.4, -9.4, 6.4, -9.4, 6.4, -8.2, -6.4, -8.2], sk.wood, 1, 0.15);
      solid(ctx, c => { c.moveTo(-8, -12.6); c.quadraticCurveTo(0, -11, 8, -12.6); c.lineTo(7.4, -10.8); c.quadraticCurveTo(0, -9.6, -7.4, -10.8); }, P.roof, 1, 0.15);
      lw(ctx, 0.3, () => { for (const x of [-1.6, 0, 1.6]) line(ctx, x, -8.2, x, -6.6 + Math.abs(x) * 0.5); });
      scatter(ctx, sk, rng, 6);
      return;
    }
    if (form === 'ring') { // a ring of stones, or of toadstools, about a patch of light
      const fairy = pl === 'mushroom', N = fairy ? 11 : 8, post = (i, back) => {
        const a = i / N * TAU + 0.2, x = Math.cos(a) * 9, y = Math.sin(a) * 3.6 - 0.6;
        if ((y < -0.6) !== back) return;
        if (fairy) shroom(ctx, x, y + 0.6, 3.4 + (i % 3) * 0.7, P, i % 2 ? P.shroomCap2 : null);
        else { const h = 4.4 + (i % 3) * 1.1; poly(ctx, [x - 1.1, y + 0.6, x - 0.9, y - h * 0.8, x - 0.2, y - h, x + 0.8, y - h * 0.86, x + 1.1, y + 0.6], sk.rock, x + 0.1, 0.17); }
      };
      for (let i = 0; i < N; i++) post(i, true);
      faint(ctx, 0.5, () => { ctx.beginPath(); ctx.ellipse(0, -0.6, 5.6, 2.1, 0, 0, TAU); ctx.fillStyle = glow; ctx.fill(); });
      faint(ctx, 0.7, () => lw(ctx, 0.3, () => { for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, -0.6, 1.6 + i * 1.5, 0.6 + i * 0.56, 0, i * 2, i * 2 + 3.8); ctx.stroke(); } }));
      if (fairy) { glint(ctx, -1.6, -4.4, 1.1, sk.white); glint(ctx, 2.6, -6.4, 0.9, sk.white); glint(ctx, 0.4, -8.6, 0.7, sk.white); }
      else if (!fairy && P.gold) glint(ctx, 0, -5, 1.1, P.gold);
      for (let i = 0; i < N; i++) post(i, false);
      if (!fairy) scatter(ctx, sk, rng, 10, 2.6);
      return;
    }
    // Distinct silhouettes for every free-standing gate.
    standingGate(ctx, sk);
    if (!sk.water) scatter(ctx, sk, rng, 9, 1.5);
    return;
  }

  // A pool: still water with a shore of its own.
  function pool(ctx, x, y, rx, ry, fill, P) {
    solid(ctx, c => { c.moveTo(x - rx, y); c.bezierCurveTo(x - rx * 0.9, y - ry * 1.5, x + rx * 0.5, y - ry * 1.3, x + rx, y - ry * 0.2); c.bezierCurveTo(x + rx * 1.1, y + ry * 1.1, x - rx * 0.6, y + ry * 1.4, x - rx, y); }, fill);
    faint(ctx,.18,()=>{solid(ctx,c=>{c.moveTo(x-rx*.9,y);c.bezierCurveTo(x-rx*.7,y+ry*.4,x+rx*.35,y+ry*.8,x+rx*.93,y-ry*.1);c.bezierCurveTo(x+rx*.5,y+ry*1.3,x-rx*.7,y+ry*1.2,x-rx*.9,y);},P.ink);});
    inked(ctx,P.snow||P.canvas,()=>lw(ctx,.45,()=>{sweep(ctx,[x-rx*.6,y-ry*.25,x-rx*.25,y-ry*.45,x+rx*.3,y-ry*.34]);}));
    faint(ctx, 0.7, () => lw(ctx, 0.28, () => inked(ctx, P.echo || P.ink, () => { sweep(ctx, [x - rx * 0.5, y - ry * 0.2, x - rx * 0.1, y - ry * 0.45, x + rx * 0.3, y - ry * 0.2]); sweep(ctx, [x - rx * 0.2, y + ry * 0.4, x + rx * 0.2, y + ry * 0.2, x + rx * 0.6, y + ry * 0.45]); })));
  }
  function spring(ctx, sk, rng, form) {
    const P = sk.pal, pl = sk.place;
    switch (form) {
      case 'whirl': { // a whirlpool
        const R = pl === 'sea' ? 11 : 8;
        faint(ctx, 0.3, () => { ctx.beginPath(); ctx.ellipse(0, 0, R * 0.3, R * 0.16, 0, 0, TAU); ctx.fillStyle = P.ink; ctx.fill(); });
        ctx.save(); ctx.strokeStyle = P.echo || P.ink; ctx.lineWidth = 0.42; ctx.globalAlpha *= 0.9;
        ctx.beginPath();
        for (let t = 0; t <= 1.001; t += 0.01) { const a = t * TAU * 3.4, r = R * (0.12 + 0.88 * t), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.55; if (t) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
        ctx.stroke();
        ctx.lineWidth = 0.3;
        for (const a of [0.4, 2.2, 3.7, 5.2]) { ctx.beginPath(); ctx.ellipse(0, 0, R * 1.12, R * 0.62, 0, a, a + 0.6); ctx.stroke(); }
        ctx.restore();
        if (pl === 'sea') { ctx.save(); ctx.translate(-8.4, -3); ctx.rotate(-0.5); lw(ctx, 0.4, () => { poly(ctx, [-2, -0.8, 2.2, -0.8, 1.6, 0.4, -1.6, 0.4], sk.wood); line(ctx, 0, -0.8, 0, -4); poly(ctx, [0.2, -3.8, 0.2, -1.3, 1.9, -1.3], P.canvas); }); ctx.restore(); }
        else lw(ctx, 0.35, () => poly(ctx, [-6.4, -1.4, -3.8, -2, -3.6, -1.3, -6.2, -0.7], sk.wood));
        return;
      }
      case 'well':
        lw(ctx, 0.6, () => { line(ctx, -3, -3.4, -3, -9.6); line(ctx, 3, -3.4, 3, -9.6); });
        lw(ctx, 0.4, () => { line(ctx, -3, -8, 3, -8); line(ctx, 0.6, -8, 0.6, -5.4); poly(ctx, [0, -5.4, 0.1, -4.2, 1.1, -4.2, 1.2, -5.4], sk.wood); });
        poly(ctx, [-4.8, -9.2, 0, -12.6, 4.8, -9.2], P.roof, 0.4, 0.17);
        solid(ctx, c => { c.moveTo(-3.6, -3.2); c.lineTo(-3.6, 0); c.quadraticCurveTo(0, 1.6, 3.6, 0); c.lineTo(3.6, -3.2); c.quadraticCurveTo(0, -1.8, -3.6, -3.2); }, sk.rock, 0.6, 0.17);
        lw(ctx, 0.4, () => oval(ctx, 0, -3.2, 3.6, 1.2, P.ink));
        lw(ctx, 0.28, () => { line(ctx, -3.6, -1.4, -1.6, -0.6); line(ctx, 0.6, -0.2, 3.4, -1.2); line(ctx, -1.2, -2, -1.2, -0.4); line(ctx, 1.8, -1.9, 1.8, -0.5); });
        scatter(ctx, sk, rng, 5);
        return;
      case 'cascade': { // water falling from a rock into a pool
        if (pl === 'jungle') { palmTree(ctx, -9.6, -0.6, 11, sk.leaf); palmTree(ctx, 9.4, -1, 9, sk.leaf); }
        const C = crag(ctx, rng, 0, -1, 17, 13, sk, { peaks: 2, mid: 0.5 }), d = C.dips[1];
        pool(ctx, 0.4, 1.8, 7.6, 2.6, P.river, P);
        lw(ctx, 0.35, () => solid(ctx, c => { c.moveTo(d[0] - 0.9, d[1] + 0.4); c.lineTo(d[0] + 0.9, d[1] + 0.4); c.quadraticCurveTo(d[0] + 2, -3, d[0] + 1.9, 1); c.lineTo(d[0] - 1.6, 1); c.quadraticCurveTo(d[0] - 1.6, -3, d[0] - 0.9, d[1] + 0.4); }, sk.white));
        lw(ctx, 0.25, () => { line(ctx, d[0] - 0.2, d[1] + 1.6, d[0] - 0.5, 0); line(ctx, d[0] + 0.6, d[1] + 2.6, d[0] + 0.8, 0.2); });
        faint(ctx, 0.8, () => lw(ctx, 0.3, () => { for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(d[0] + k * 1.6, 1.4, 1.3, k > 0 ? -1.6 : -3.1, k > 0 ? 0 : -1.5); ctx.stroke(); } }));
        if (pl === 'jungle') vines(ctx, -7, -2.6, -6.2, 3.6);
        scatter(ctx, sk, rng, 9, 3);
        return;
      }
      case 'geyser':
        solid(ctx, c => { c.moveTo(-7.6, 0.6); c.quadraticCurveTo(-3, -0.6, -1.6, -3); c.lineTo(1.6, -3); c.quadraticCurveTo(3, -0.6, 7.6, 0.6); c.quadraticCurveTo(0, 2.4, -7.6, 0.6); }, sk.rock, 0.8, 0.15);
        lw(ctx, 0.4, () => solid(ctx, c => { c.moveTo(-1.1, -3); c.bezierCurveTo(-1.6, -9, -4.4, -13, -3.4, -16.4); c.bezierCurveTo(-1.6, -18.6, 0.4, -16.4, 1.2, -18.4); c.bezierCurveTo(4.2, -16.6, 3.2, -12, 1.2, -9); c.quadraticCurveTo(0.9, -5.6, 1.1, -3); }, sk.white));
        lw(ctx, 0.25, () => { sweep(ctx, [-0.4, -4, -0.8, -9, -2, -13.6]); sweep(ctx, [0.5, -4.4, 0.6, -9.6, 1.8, -14.4]); });
        for (const [x, y] of [[-5.6, -11], [4.6, -9.4], [-4.6, -6.4], [5.6, -14.6], [3.6, -5.4]]) lw(ctx, 0.25, () => oval(ctx, x, y, 0.42, 0.6, sk.white));
        steam(ctx, -6.4, -14, 4); steam(ctx, 5.4, -17, 4);
        scatter(ctx, sk, rng, 8, 2);
        return;
      case 'fountain':
        pool(ctx, 0, 0.6, 8, 2.6, P.river, P);
        solid(ctx, c => { c.moveTo(-5.6, -1.6); c.quadraticCurveTo(0, 2.4, 5.6, -1.6); c.lineTo(5.6, -2.6); c.quadraticCurveTo(0, -1, -5.6, -2.6); }, sk.rock, 1, 0.16);
        lw(ctx, 0.4, () => oval(ctx, 0, -2.6, 5.6, 1.5, P.river));
        poly(ctx, [-0.9, -2.4, -0.7, -7, 0.7, -7, 0.9, -2.4], sk.rock, 0.1, 0.17);
        solid(ctx, c => { c.moveTo(-3, -7.6); c.quadraticCurveTo(0, -5, 3, -7.6); c.quadraticCurveTo(0, -8.6, -3, -7.6); }, sk.rock, 0.5, 0.16);
        faint(ctx, 0.9, () => lw(ctx, 0.3, () => inked(ctx, P.echo || P.ink, () => { for (const k of [-1, 1]) { sweep(ctx, [0, -8, k * 1.4, -11.6, k * 3.6, -7.8, k * 4, -3.4]); sweep(ctx, [0, -8, k * 0.6, -12.6, k * 2, -8.6]); } })));
        lw(ctx, 0.3, () => poly(ctx, [-0.5, -8, 0, -9.6, 0.5, -8], P.gold));
        glint(ctx, 0, -14.4, 1.5, P.gold); glint(ctx, -6.4, -8.6, 1, P.gold);
        scatter(ctx, sk, rng, 9, 2.4);
        return;
      default: { // a pool, and what stands about it
        const fill = pl === 'cursed' ? P.bogFill : pl === 'ashlands' ? P.lava : P.river;
        if (pl === 'desert') { palmTree(ctx, -6.4, -2.6, 13, sk.leaf); palmTree(ctx, 5.6, -3, 11, sk.leaf); palmTree(ctx, -1, -3.4, 9, sk.leaf); }
        if (pl === 'forest') { leafTree(ctx, -7.4, -2.6, 12, sk.leaf); leafTree(ctx, 6.6, -3, 10.5, sk.leaf); }
        if (pl === 'pines') { pineTree(ctx, -7.4, -2.6, 13, sk.leaf); pineTree(ctx, 6.6, -3, 11, sk.leaf); pineTree(ctx, 0.4, -3.6, 9, sk.leaf); }
        if (pl === 'plains') { boulder(ctx, -4.6, -1.4, 7, 5.6, sk.rock); }
        if (pl === 'ashlands') { boulder(ctx, -6.6, -1, 5, 3.6, sk.rock); boulder(ctx, 6.4, -1.2, 4.4, 3, sk.rock); }
        if (pl === 'tundra') { drift(ctx, -6, -1.6, 4.4, 1.8, sk.snow); drift(ctx, 6, -1.4, 4, 1.6, sk.snow); }
        pool(ctx, 0, 0.6, 8, 3, fill, P);
        if (pl === 'plains') lw(ctx, 0.35, () => { solid(ctx, c => { c.moveTo(-4.4, -2.4); c.quadraticCurveTo(-3.4, -1.6, -3.2, -0.4); c.lineTo(-4.6, -0.4); c.quadraticCurveTo(-4.8, -1.6, -5.4, -2.2); }, P.river); solid(ctx, c => { c.moveTo(4.6, 2.6); c.quadraticCurveTo(7.4, 3.4, 9.6, 5.6); c.lineTo(8, 5.8); c.quadraticCurveTo(6, 4.4, 3.6, 3.4); }, P.river); });
        lw(ctx, 0.35, () => { boulder(ctx, -8.2, 1.4, 2.6, 1.8, sk.rock); boulder(ctx, 7.6, 2.4, 2.4, 1.6, sk.rock); });
        switch (pl) {
          case 'swamp': for (const [x, y] of [[-3.6, -5.4], [2.4, -7.6], [5.4, -4.2]]) { faint(ctx, 0.5, () => dot(ctx, x, y, 1.3, P.curseGlow)); dot(ctx, x, y, 0.5, sk.white); lw(ctx, 0.25, () => sweep(ctx, [x, y + 0.6, x + 0.5, y + 1.8, x - 0.2, y + 3])); }
            reeds(ctx, -9.4, 0.6, 3.6); reeds(ctx, 9, 1.2, 3.2); reeds(ctx, -2, -2.2, 2.6); return;
          case 'tundra': steam(ctx, -3, -1, 6); steam(ctx, 0.6, -1.6, 7.5); steam(ctx, 3.8, -1, 5.5); break;
          case 'mushroom': for (const [x, y] of [[-2.6, 0.2], [1, 1.2], [3.6, -0.2]]) dot(ctx, x, y, 0.45, P.shroomCap2); glint(ctx, 0.4, -4.4, 1.2, sk.white); shroom(ctx, -8.6, -0.8, 5, P); shroom(ctx, 8, -1.2, 4.2, P, P.shroomCap2); break;
          case 'cursed': for (const [x, y, r] of [[-2.6, 0.2, 0.7], [1.4, 1, 0.5], [3.6, -0.3, 0.6]]) lw(ctx, 0.25, () => oval(ctx, x, y, r, r * 0.8, null)); lw(ctx, 0.3, () => skull(ctx, -6.4, 3, 1.2, P)); sapling(ctx, 7.6, -1, 7); break;
          case 'ashlands': faint(ctx, 0.7, () => lw(ctx, 0.5, () => { sweep(ctx, [-4.6, 0.2, -2, -0.6, 0.6, 0.6]); sweep(ctx, [1.6, 1.6, 3.6, 0.8, 5.6, 1.4]); })); steam(ctx, -1.6, -1.4, 6); steam(ctx, 2.6, -1.2, 5); break;
        }
        scatter(ctx, sk, rng, 9.5, 2.6);
      }
    }
  }

  function rock(ctx, sk, rng, form) {
    const P = sk.pal, pl = sk.place;
    switch (form) {
      case 'needle': { // a spire of rock, or of ice
        const k = pl === 'pines' ? 0.72 : 1;
        if (pl === 'pines') { pineTree(ctx, -7.6, 0.2, 11, sk.leaf); }
        ctx.save(); ctx.scale(1, k);
        poly(ctx, [1.8, 0, 3.4, -5.6, 4.6, -9.4, 5.6, -4.4, 7, 0], sk.rock, 4.6, 0.18);
        poly(ctx, [-4.2, 0, -3, -6.4, -2, -12.6, -0.2, -18.6, 1.2, -13, 2.4, -6.6, 3.8, 0], sk.rock, 0.1, 0.18);
        lw(ctx, 0.3, () => { line(ctx, -0.2, -18.6, -0.6, -11, 0.2, -5, -0.2, 0); line(ctx, -3, -6.4, -1.4, -7.4); line(ctx, -2.4, -3, -0.6, -3.8); if (pl === 'glacier') { line(ctx, 1, -12, 2, -8); line(ctx, 4.6, -9.4, 4.4, -4); } });
        if (sk.snow || pl === 'mountains') lw(ctx, 0.3, () => poly(ctx, [-1.3, -15.2, -0.2, -18.6, 0.7, -15.4, 0.1, -14.4, -0.6, -15.6], sk.white));
        ctx.restore();
        if (pl === 'glacier') glint(ctx, 4.4, -15, 1.2, sk.white);
        if (pl === 'pines') pineTree(ctx, 8.6, 0.8, 8, sk.leaf);
        scatter(ctx, sk, rng, 7);
        return;
      }
      case 'mesa':
        poly(ctx, [9.6, 0, 10, -6.4, 10.6, -7, 12, -6.8, 12.4, 0], sk.rock, 11.2, 0.18);
        poly(ctx, [-9, 0, -7.2, -3.6, -5.6, -4.4, -5.2, -10, -1, -10.6, 4.6, -10.2, 5.2, -4.6, 7, -3.6, 8.6, 0], sk.rock, 0.8, 0.17);
        lw(ctx, 0.28, () => { line(ctx, -5.3, -8.2, 4.8, -8.4); line(ctx, -5.4, -6.4, 5, -6.6); line(ctx, -5.6, -4.4, 5.2, -4.6); for (const x of [-3.4, -0.6, 2.4]) line(ctx, x, -10.2, x + 0.3, -4.6); line(ctx, -7.2, -3.6, -6.4, -0.4); line(ctx, 7, -3.6, 6.4, -0.6); });
        scatter(ctx, sk, rng, 10);
        return;
      case 'karst':
        for (const [x, w, h] of [[6.4, 2.6, 9], [-6.2, 2.9, 12], [0.2, 3.3, 16.6]]) {
          solid(ctx, c => { c.moveTo(x - w, 0); c.lineTo(x - w * 0.86, -h + w); c.quadraticCurveTo(x - w * 0.7, -h, x, -h - 0.4); c.quadraticCurveTo(x + w * 0.7, -h, x + w * 0.86, -h + w); c.lineTo(x + w, 0); }, sk.rock, x + w * 0.1, 0.17);
          lw(ctx, 0.28, () => { line(ctx, x - w * 0.4, -h * 0.75, x - w * 0.3, -h * 0.2); line(ctx, x + w * 0.3, -h * 0.6, x + w * 0.42, -h * 0.1); });
          lw(ctx, 0.4, () => solid(ctx, c => { c.moveTo(x - w * 1.05, -h + w * 0.9); c.quadraticCurveTo(x - w, -h - w * 0.7, x, -h - w * 0.75); c.quadraticCurveTo(x + w, -h - w * 0.7, x + w * 1.05, -h + w * 0.9); c.quadraticCurveTo(x, -h + w * 0.2, x - w * 1.05, -h + w * 0.9); }, sk.leaf, x + w * 0.2, 0.13));
          vines(ctx, x - w * 0.8, x + w * 0.8, -h + w * 0.7, 3);
        }
        scatter(ctx, sk, rng, 9);
        return;
      case 'erratic': // a great boulder balanced on small ones
        boulder(ctx, -4.4, 0.4, 3.4, 2.6, sk.rock); boulder(ctx, 4, 0.5, 3, 2.4, sk.rock); boulder(ctx, 0, 0.9, 2.6, 2, sk.rock);
        solid(ctx, c => { c.moveTo(-7.4, -4); c.bezierCurveTo(-8.4, -10.6, -2, -13.6, 2.6, -11.6); c.bezierCurveTo(7.4, -10, 8.4, -5, 6, -2.4); c.bezierCurveTo(2, -0.8, -5, -1.2, -7.4, -4); }, sk.rock, 1, 0.17);
        lw(ctx, 0.3, () => { sweep(ctx, [-4.4, -10, -2.6, -7, -3.4, -3.4]); line(ctx, 2.6, -8, 4.6, -5.4); });
        if (sk.snow) lw(ctx, 0.3, () => solid(ctx, c => { c.moveTo(-6, -9.4); c.quadraticCurveTo(-2, -13.4, 3.6, -10.8); c.quadraticCurveTo(1.6, -10, 0, -10.8); c.quadraticCurveTo(-2.6, -9, -4, -10); }, sk.snow));
        scatter(ctx, sk, rng, 8);
        return;
      case 'hoodoo': // pillars of soft rock under caps of hard rock
        for (const [x, h, w] of [[5.8, 8, 1.5], [-5.6, 10.4, 1.7], [0.2, 14.6, 2]]) {
          solid(ctx, c => { c.moveTo(x - w * 1.3, 0); c.quadraticCurveTo(x - w * 0.5, -h * 0.5, x - w * 0.7, -h); c.lineTo(x + w * 0.7, -h); c.quadraticCurveTo(x + w * 0.5, -h * 0.5, x + w * 1.4, 0); }, sk.rock, x + w * 0.1, 0.17);
          lw(ctx, 0.25, () => { line(ctx, x - w * 0.6, -h * 0.7, x + w * 0.6, -h * 0.72); line(ctx, x - w * 0.66, -h * 0.4, x + w * 0.7, -h * 0.42); });
          solid(ctx, c => { c.moveTo(x - w * 2, -h); c.quadraticCurveTo(x - w * 1.8, -h - w * 1.5, x, -h - w * 1.5); c.quadraticCurveTo(x + w * 1.8, -h - w * 1.5, x + w * 2, -h); c.quadraticCurveTo(x, -h + w * 0.5, x - w * 2, -h); }, P.stone, x + w * 0.4, 0.17);
        }
        scatter(ctx, sk, rng, 8);
        return;
      case 'crystals':
        for (const [x, w, h, a] of [[-5.4, 1.5, 8, -0.5], [5.6, 1.4, 7, 0.55], [-2.6, 1.7, 13, -0.2], [3, 1.6, 11, 0.3], [0.2, 2, 17, 0.02], [-7.4, 1, 4, -0.8], [7.6, 1, 4, 0.9]]) crystal(ctx, x, 0.6, w, h, a, sk.rock);
        glint(ctx, 5.6, -14.6, 1.6, P.gold); glint(ctx, -6.4, -11, 1.1, P.gold); glint(ctx, 0.4, -19.6, 1, P.gold);
        scatter(ctx, sk, rng, 8);
        return;
      case 'skull':
        // The same sloping cranium and broken rock base, now seen from the front.
        // Uneven deep orbits and an eroded jaw keep the face geological, without a grin.
        etched(ctx,'M-12 1 L-11-2.5 -8.3-4.3 -8.8-6.2 -7.5-10.2 -5-13.1 -.5-15.2 4.6-14.2 8-11.4 9-7.2 7.2-3.8 9.5-.8 12 1.4 6.2 2.1 1.4 1.1 -3.5 2 -7.7 1.2 Z',sk.rock,'M-.5-15.2 L4.6-14.2 8-11.4 9-7.2 7.2-3.8 9.5-.8 12 1.4 6.2 2.1 1.4 1.1 3.3-3.2 4.7-6.7 3.6-11.5 Z');
        etched(ctx,'M-6.8-8.6 Q-5.6-11.1-2.8-10.5 L-1.4-9.1 -2.2-6.7 -4.5-6.1 -6.3-6.8 Z',P.ink);
        etched(ctx,'M1.5-9.5 L3.7-10.7 6.1-9.5 6.5-7.6 4.8-6.4 2.6-6.7 Z',P.ink);
        etched(ctx,'M-.1-6.8 L-1.6-4.1 -.5-3.7 .4-4.2 1.3-3.8 .9-5.2 Z',P.ink);
        etched(ctx,'M-4.9-2.5 L-2.7-2.9 -.4-2.4 2-2.7 4.4-2.3 3.7-.9 1.1-.6 -.8-.9 -3.5-.7 Z',treeMix(sk.rock,P.ink,.55));
        incise(ctx,'M-5.4-12.7 L-2.8-12.3 -.8-13 M1-12.7 L2-11.5 M6.7-11.2 L7.5-9.7 M-7.5-5.2 L-5.9-4.8 -5-3.4 M5.2-5.5 L6.8-4.6 5.6-3.4 M4.5-.4 L7.4 .3 M-8.6 .3 L-5.3-.2 -3.8 .3 M-.2 .6 L1.5-.4');
        boulder(ctx,8,2.1,4,2.5,sk.rock);tuft(ctx,-13,2.2,1.4);bird(ctx,-6,-17.4,1.4);
        return;
      case 'columns': // columns of basalt, side by side
        [5, 8.4, 11.6, 14, 12.4, 9, 6.4, 4].forEach((h, i) => {
          const x = -7.6 + i * 1.9;
          poly(ctx, [x, 0.4 + (i % 2) * 0.4, x, -h, x + 0.6, -h - 0.7, x + 1.9, -h - 0.5, x + 1.9, 0.4 + ((i + 1) % 2) * 0.4], sk.rock, i % 2 ? x - 1 : null, 0.2);
          lw(ctx, 0.25, () => line(ctx, x + 0.1, -h, x + 1.4, -h + 0.5, x + 1.9, -h - 0.5));
        });
        crack(ctx, -9.6, 1.6, 2, P.lava); crack(ctx, 9.6, 2, 1.8, P.lava); steam(ctx, 0.6, -15, 4.5);
        scatter(ctx, sk, rng, 9, 1.6);
        return;
      case 'stacks': // rocks standing in the water
        ripples(ctx, 0, 0.8, 13, P);
        if (pl === 'lake') { boulder(ctx, -3.6, 0.8, 9, 5.4, sk.rock); boulder(ctx, 5, 1, 5.4, 3.4, sk.rock); boulder(ctx, -9, 1.2, 3, 1.8, sk.rock); reeds(ctx, 10.4, 1.8, 3.2); reeds(ctx, -12, 2, 2.8); return; }
        for (const [x, w, h] of [[7.4, 1.9, 7], [-6.6, 2.3, 10], [0.4, 2.9, 14.6]]) {
          poly(ctx, [x - w * 1.2, 0.6, x - w, -h * 0.5, x - w * 0.8, -h, x + w * 0.4, -h - 0.8, x + w * 0.9, -h * 0.9, x + w, -h * 0.4, x + w * 1.3, 0.6], sk.rock, x + w * 0.1, 0.18);
          lw(ctx, 0.28, () => { line(ctx, x - w * 0.9, -h * 0.66, x + w * 0.9, -h * 0.7); line(ctx, x - w, -h * 0.34, x + w, -h * 0.36); });
          tuft(ctx, x - w * 0.2, -h - 0.4, 1);
        }
        bird(ctx, -3.6, -17.6, 1.6); bird(ctx, 5.6, -13.6, 1.2); bird(ctx, -9.6, -14.4, 1.1);
        return;
      default: { // a lone rock, a tor of piled stones, a boulder in the moss, stones sinking in the mire
        if (pl === 'forest') { leafTree(ctx, -9, -0.6, 11, sk.leaf); }
        if (pl === 'hills') {
          boulder(ctx, 0, 0.4, 13, 5.4, sk.rock); boulder(ctx, 5.6, 0.8, 5, 3, sk.rock);
          poly(ctx,[-5.6,-4,-6.4,-6.3,-3.6,-9.4,2.8,-9.1,5.4,-7,4,-4.2],sk.rock,.7,.17);
          poly(ctx,[-4.1,-9,-5,-11.1,-3.2,-13.5,2.6,-13.9,4.9,-12.4,3.9,-9.4],sk.rock,.4,.18);
          lw(ctx,.28,()=>{line(ctx,-4,-11.2,1.1,-11.7,3.8,-11);line(ctx,-4.4,-6.5,1.8,-6.7);});hatch(ctx,2,-12,1.5,1.7,4);
        } else if (pl === 'swamp') {
          ripples(ctx, 0, 1.2, 12, P, 2);
          for (const [x, y, w, h, a] of [[-5.6, 1, 6, 6.4, -0.2], [2.4, 1.4, 7, 8.4, 0.16], [8.6, 1.6, 3.6, 3, 0.3]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); boulder(ctx, 0, 0, w, h, sk.rock); ctx.restore(); }
          reeds(ctx, -11, 2.2, 3.4); reeds(ctx, 11.6, 2.6, 3);
          return;
        } else {
          const outline='M-8 0 L-8.4-3 -7-7 -4.1-10.2 .8-11.5 5-9.4 7-5.7 8 .4 2.6 1 -3.4 .8 Z';
          etched(ctx,outline,sk.rock,'M.8-11.5 L5-9.4 7-5.7 8 .4 2.6 1 1.6-5.2 -.2-8.6 Z');
          if(pl==='forest'){
            // The moss lies on the rock's upper plane; its edge cannot float above it.
            ctx.save();ctx.clip(engravedPath(outline));
            etched(ctx,'M-10-13 L3-13 1.3-9.2 -.2-9.6 -1.4-8.4 -2.6-8.8 -3.6-7.6 -4.8-7.9 -5.8-6.5 -7.3-6.8 -8.8-4.4 Z',sk.leaf);
            ctx.restore();ctx.stroke(engravedPath(outline));fern(ctx,-8.5,1,3.4);
          }
          incise(ctx,'M.8-11.5 L-.2-8.6 1.6-5.2 M-6.1-3.8 L-3.8-4.5 -2.4-4.2',.25,.65);
          boulder(ctx,7.4,1,4.2,2.8,sk.rock);
        }
        scatter(ctx, sk, rng, 8);
      }
    }
  }

  // A small house of the dead: walls, a dark door between two columns, and a roof by where it stands.
  function mausoleum(ctx, sk, s = 1) {
    const P = sk.pal, pl = sk.place;
    ctx.save(); ctx.scale(s, s); ctx.lineWidth /= s;
    poly(ctx, [-6.4, 0, -5.8, -1, 5.8, -1, 6.4, 0], sk.rock, 1, 0.15);
    poly(ctx, [-4.8, -1, -4.8, -7.4, 4.8, -7.4, 4.8, -1], pl === 'mushroom' ? P.shroomStem : sk.rock, 1.4, 0.16);
    ctx.beginPath(); ctx.moveTo(-1.4, -1); ctx.lineTo(-1.4, -4.6); ctx.arc(0, -4.6, 1.4, Math.PI, 0); ctx.lineTo(1.4, -1); ctx.closePath(); ctx.fillStyle = P.ink; ctx.fill();
    for (const x of [-3.2, 3.2]) lw(ctx, ctx.lineWidth * 0.8, () => poly(ctx, [x - 0.6, -1, x - 0.5, -7.4, x + 0.5, -7.4, x + 0.6, -1], sk.rock, x, 0.18));
    switch (pl) {
      case 'mushroom': shroomCap(ctx, 0, -7, 7.4, 5.6, P); break;
      case 'blessed':
        solid(ctx, c => { c.moveTo(-4, -7.6); c.bezierCurveTo(-4, -13.4, 4, -13.4, 4, -7.6); }, P.gold, 0.8, 0.16);
        poly(ctx, [-5.6, -7.4, -5.6, -8.4, 5.6, -8.4, 5.6, -7.4], sk.rock, 1, 0.15); lw(ctx, ctx.lineWidth * 0.8, () => line(ctx, 0, -12, 0, -14.6)); glint(ctx, 0, -15.6, 1.3, P.gold); break;
      case 'ashlands':
        poly(ctx, [-6, -7.4, -5.6, -9, 5.6, -9, 6, -7.4], P.slate, 1, 0.16);
        for (const x of [-7.6, 7.6]) { lw(ctx, ctx.lineWidth * 0.9, () => { line(ctx, x, 0, x, -3.4); line(ctx, x - 1.1, -3.4, x + 1.1, -3.4); }); flame(ctx, x, -3.4, 2.2, P.lava); }
        break;
      default:
        poly(ctx, [-6, -7.2, 0, -11.4, 6, -7.2], pl === 'cursed' ? P.cursedRoof : P.slate, 0.6, 0.16);
        lw(ctx, ctx.lineWidth * 0.8, () => { line(ctx, 0, -11.4, 0, -13.6); line(ctx, -0.9, -12.8, 0.9, -12.8); });
    }
    ctx.restore();
  }
  function gravestone(ctx, x, y, s, fill) { lw(ctx, 0.35, () => solid(ctx, c => { c.moveTo(x - s * 0.5, y); c.lineTo(x - s * 0.5, y - s); c.arc(x, y - s, s * 0.5, Math.PI, 0); c.lineTo(x + s * 0.5, y); }, fill, x, 0.16)); }
  function tomb(ctx, sk, rng, form) {
    const P = sk.pal, pl = sk.place;
    switch (form) {
      case 'barrow': // a grassy mound over a stone door
        // A long, low burial mound with a crest stone and a processional approach.
        hump(ctx, 1, 0, 12, 6.4, sk.earth);
        poly(ctx,[-2.2,-5.2,-2.6,-10.4,-1.3,-12.3,.5,-12,1.6,-10,1.2,-5.4],sk.rock,-.1,.18);
        lw(ctx,.3,()=>{line(ctx,-.8,-10.7,-.8,-7.2);line(ctx,-1.6,-9.2,0,-9.2);});
        hatch(ctx,6,-4,3,2,5);
        poly(ctx, [-3, 0.2, -2.8, -4.4, -1.6, -4.4, -1.6, 0.2], sk.rock); poly(ctx, [1.6, 0.2, 1.6, -4.4, 2.8, -4.4, 3, 0.2], sk.rock, 2.2, 0.18);
        ctx.fillStyle = P.ink; ctx.fillRect(-1.6, -4.2, 3.2, 4.4);
        poly(ctx, [-3.6, -4.4, -3.2, -5.8, 3.4, -5.6, 3.6, -4.4], sk.rock, 0.6, 0.16);
        for(const [x,y,w]of [[0,1.4,2],[.6,3,2.7],[1.5,4.8,3.2]])lw(ctx,.26,()=>poly(ctx,[x-w/2,y,x-w*.35,y-.65,x+w*.5,y-.5,x+w*.6,y+.2],sk.rock));
        for (const [x, y] of [[-9.6, 0.8], [-6.4, 1.4], [6.6, 1.4], [9.8, 0.8]]) lw(ctx, 0.35, () => boulder(ctx, x, y, 2.2, 1.5, sk.rock));
        if (sk.snow) { lw(ctx, 0.35, () => poly(ctx, [-9.8, -2.4, -9.6, -7, -8.6, -8, -7.6, -7, -7.4, -2.2], sk.rock, -8.4, 0.17)); lw(ctx, 0.25, () => { line(ctx, -9, -3.4, -8.2, -4.4); line(ctx, -9, -5, -8.2, -6); }); }
        else { tuft(ctx, -4.8, -5.1, 1); tuft(ctx, 4, -5.3, 1); }
        scatter(ctx, sk, rng, 12, 2.2);
        return;
      case 'cairn': { // a heap of stones under a marker
        let n = 0;
        for (let row = 0; row < 4; row++) for (let i = 0; i < 4 - row; i++) { const x = (i - (3 - row) / 2) * 3.4 + ((n * 7) % 3 - 1) * 0.3, y = 0.6 - row * 2.3; lw(ctx, 0.4, () => boulder(ctx, x, y, 3.8, 2.8, sk.rock)); n++; }
        lw(ctx, 0.5, () => line(ctx, 0.4, -8.4, 0.2, -14.4));
        lw(ctx, 0.3, () => skull(ctx, 0.2, -14, 1.2, P)); lw(ctx, 0.35, () => line(ctx, -1.6, -11.6, 2, -11.8));
        scatter(ctx, sk, rng, 8);
        return;
      }
      case 'dolmen': // a great capstone on uprights
        ctx.fillStyle = P.ink; faint(ctx, 0.75, () => ctx.fillRect(-4.6, -5.6, 9.4, 5.8));
        poly(ctx, [-6.6, 0.3, -6, -6, -3.6, -6.2, -3.4, 0.3], sk.rock, -4.8, 0.18);
        poly(ctx, [3.6, 0.3, 3.8, -5.8, 6.2, -5.6, 6.6, 0.3], sk.rock, 5, 0.2);
        poly(ctx, [-1.2, 0.3, -1, -5, 0.8, -5, 1, 0.3], sk.rock, 0, 0.2);
        solid(ctx, c => { c.moveTo(-9, -6.6); c.quadraticCurveTo(-8.6, -9.8, -3, -10); c.lineTo(5, -9.2); c.quadraticCurveTo(9.6, -8.4, 9, -5.6); c.quadraticCurveTo(0, -4.6, -9, -6.6); }, sk.rock, 1, 0.16);
        lw(ctx, 0.3, () => { line(ctx, -5, -9.2, -3, -7.4); line(ctx, 2.6, -8.8, 4.6, -6.6); });
        scatter(ctx, sk, rng, 9);
        return;
      case 'stoneship': { // standing stones set in the outline of a ship
        const st = [];
        for (let i = 0; i <= 8; i++) { const t = i / 8, x = -11 + t * 22, y = -Math.sin(t * Math.PI) * 3.6; st.push([x, y - 0.4, t]); if (i && i < 8) st.push([x, -y * 0.95 + 0.8, t]); }
        st.sort((a, b) => a[1] - b[1]);
        hump(ctx, 0, 0.8, 3.4, 1.8, sk.earth);
        for (const [x, y, t] of st) { const h = 1.9 + Math.pow(Math.abs(t - 0.5) * 2, 2.4) * 4.4; lw(ctx, 0.4, () => poly(ctx, [x - 0.8, y + 0.4, x - 0.6, y - h * 0.8, x, y - h, x + 0.6, y - h * 0.84, x + 0.8, y + 0.4], sk.rock, x + 0.05, 0.18)); }
        pineTree(ctx, -13.6, -1.6, 9, sk.leaf);
        scatter(ctx, sk, rng, 12, 3);
        return;
      }
      case 'rockcut': // a front of columns cut into the rock
        crag(ctx, rng, 0, 0, 23, 17, sk, { peaks: 2, mid: 0.5 });
        poly(ctx, [-6, 0, -6, -8.4, 6, -8.4, 6, 0], P.building, 2, 0.15);
        poly(ctx, [-6.6, -8.4, 0, -11.8, 6.6, -8.4], P.building, 0.8, 0.16);
        ctx.fillStyle = P.ink; ctx.fillRect(-1.3, -5, 2.6, 5);
        for (const x of [-4.8, -2.6, 2.6, 4.8]) lw(ctx, 0.4, () => poly(ctx, [x - 0.55, 0, x - 0.45, -7.6, x + 0.45, -7.6, x + 0.55, 0], P.building, x, 0.18));
        lw(ctx, 0.3, () => { line(ctx, -6, -7.6, 6, -7.6); dot(ctx, 0, -9.6, 0.5, P.ink); });
        poly(ctx, [-7.4, 0.8, -6.6, 0, 6.6, 0, 7.4, 0.8], sk.rock, 1, 0.15);
        scatter(ctx, sk, rng, 11.5, 1.8);
        return;
      case 'pyramid':
        poly(ctx, [-13, 0.4, -8.4, -7, -5, 0.4], sk.rock, -8.2, 0.2);
        poly(ctx, [5, 0.4, 0.6, -14.6, 11.6, -3], sk.rock);
        tone(ctx, [5, 0.4, 0.6, -14.6, 11.6, -3], 0.22);
        poly(ctx, [-10, 0.4, 0.6, -14.6, 5, 0.4], sk.rock);
        lw(ctx, 0.25, () => { for (let i = 1; i < 6; i++) { const t = i / 6; line(ctx, -10 + 10.6 * t, 0.4 - 15 * t, 5 - 4.4 * t, 0.4 - 15 * t); } });
        ctx.fillStyle = P.ink; ctx.fillRect(-3.4, -1.8, 1.6, 2.2);
        lw(ctx, 0.3, () => poly(ctx, [-0.6, -12.8, 0.6, -14.6, 1.2, -12.8], P.gold || P.dome));
        drift(ctx, 7.4, 1.4, 6.4, 2.2, sk.earth);
        scatter(ctx, sk, rng, 12, 2.4);
        return;
      case 'steps': { // a stepped pyramid with a stair and a shrine on top
        palmTree(ctx, -11.4, -0.6, 12, sk.leaf); palmTree(ctx, 11, -1, 10, sk.leaf);
        const n = 4, sh = 3, k = 0.19;
        for (let i = 0; i < n; i++) { const w0 = 10.4 * (1 - i * k), w1 = w0 - 0.7, y0 = -i * sh; poly(ctx, [-w0, y0, -w1, y0 - sh, w1, y0 - sh, w0, y0], sk.rock, w0 * 0.3, 0.16); }
        lw(ctx, 0.35, () => { line(ctx, -1.5, 0, -1, -n * sh); line(ctx, 1.5, 0, 1, -n * sh); for (let q = 1; q < n * 3; q++) line(ctx, -1.3, -q, 1.3, -q); });
        poly(ctx, [-2.4, -12, -2.4, -15, 2.4, -15, 2.4, -12], sk.rock, 0.6, 0.16);
        poly(ctx, [-3, -15, -2, -16.6, 2, -16.6, 3, -15], sk.rock, 0.6, 0.16);
        ctx.fillStyle = P.ink; ctx.fillRect(-0.8, -14.2, 1.6, 2.2);
        vines(ctx, -8.4, -3.4, -6, 3); vines(ctx, 4, 7, -3, 2.6);
        scatter(ctx, sk, rng, 11);
        return;
      }
      case 'icetomb': // a sleeper in a block of ice
        for (const [x, h, a] of [[-8.6, 5, -0.4], [8.8, 6, 0.4], [-6.4, 3, -0.1]]) crystal(ctx, x, 0.8, 1.2, h, a, P.ice);
        poly(ctx, [-5.6, 0.6, -6.4, -9, -3, -14, 2.6, -14.6, 6, -9.6, 5.6, 0.6], P.ice, 0.6, 0.14);
        faint(ctx, 0.55, () => { ctx.beginPath(); through([-1.6, -1.4, -2.2, -8.6, -1, -10.6, 1, -10.6, 2.2, -8.6, 1.6, -1.4])(ctx); ctx.closePath(); ctx.fillStyle = P.ink; ctx.fill(); });
        lw(ctx, 0.3, () => { line(ctx, -3, -14, -2.4, -9, -5.4, -3); line(ctx, 2.6, -14.6, 3, -8, 5.2, -2.6); line(ctx, -6.4, -9, -2.4, -9); line(ctx, 3, -8, 6, -9.6); });
        glint(ctx, 4.6, -17, 1.3, sk.white); drift(ctx, 0, 1, 7, 1.6, sk.snow);
        scatter(ctx, sk, rng, 9);
        return;
      case 'islet':
        islet(ctx, 0, 0, 11, 3, sk);
        for (const x of [-7.4, 7.6]) lw(ctx, 0.4, () => oval(ctx, x, -6, 1.2, 4.6, P.pineFill, x + 0.2, 0.17));
        ctx.save(); ctx.translate(0, -1.2); mausoleum(ctx, Object.assign({}, sk, { place: 'plains' }), 0.72); ctx.restore();
        gravestone(ctx, -4.6, -0.2, 1.3, sk.rock); gravestone(ctx, 4.8, 0, 1.2, sk.rock);
        if (sk.place === 'lake') reeds(ctx, 12.4, 1.4, 3);
        return;
      default: { // a mausoleum
        const sunk = pl === 'swamp';
        if (pl === 'cursed') { gravestone(ctx, -9.4, 0.6, 1.8, sk.rock); gravestone(ctx, 9, 1, 1.6, sk.rock); sapling(ctx, -11.6, -0.6, 8); }
        ctx.save();
        if (sunk) { ctx.rotate(0.12); ctx.translate(0, 2); } else if (pl === 'cursed') ctx.rotate(-0.04);
        mausoleum(ctx, sk);
        ctx.restore();
        if (sunk) { ripples(ctx, 0.6, 1.8, 11, P); reeds(ctx, -9.6, 2.4, 3.4); reeds(ctx, 9.8, 3, 3); return; }
        if (pl === 'cursed') { lw(ctx, 0.3, () => skull(ctx, 5.4, 2.6, 1, P)); dot(ctx, 0, -3, 0.42, P.curseGlow); }
        scatter(ctx, sk, rng, 8);
      }
    }
  }

  const DRAW = { cave, lair, battle, wreck, tree, monument, portal, spring, rock, tomb };

  // ---------- public drawing ----------
  // place: the place it is drawn for (see resolve).
  function draw(ctx, m, place, pal) {
    const rng = Noise.mulberry32((m.seed >>> 0) || 1), sk = skin(isPlace(place) ? place : 'plains', pal), k = scale(m);
    ctx.save();
    ctx.translate(m.x, m.y); ctx.scale(k, k);
    if (PACK && PACK.landmark(ctx, m.kind, sk.place)) { ctx.restore(); return; } // (a resource pack's picture in place of the drawing)
    ctx.strokeStyle = pal.ink; ctx.lineWidth = pal.art === 'atlas' ? 0.32 : 0.38; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    (DRAW[m.kind] || rock)(ctx, sk, rng, variant(m.kind, sk.place)[1]);
    ctx.restore();
  }

  // A landmark's name: small and italic, like a feature's.
  function label(m) {
    if (m.labelPos === 'none' || !m.name) return null;
    const K = Settlements.scale(), R = radius(m), B = bounds(m), fs = 10 * (0.55 + 0.45 * K), font = `italic ${fs}px ${FONT}`;
    const mc = label.mctx || (label.mctx = document.createElement('canvas').getContext('2d'));
    mc.font = font;
    const w = Symbols.textWidth(mc, m.name, 0), pos = m.labelPos || 'below';
    let x = m.x, y;
    if (pos === 'above') y = B.y0 - fs * 0.35;
    else if (pos === 'left') { x = B.x0 - 4 - w / 2; y = m.y - R * 0.3; }
    else if (pos === 'right') { x = B.x1 + 4 + w / 2; y = m.y - R * 0.3; }
    else y = B.y1 + fs * 0.95;
    return { text: m.name, font, fs, x, y, w, box: { x0: x - w / 2, y0: y - fs * 0.8, x1: x + w / 2, y1: y + fs * 0.25 } };
  }
  // place: the place it stands in (on the water its name is in the colour of the sea's names).
  function drawLabel(ctx, m, pal, place) {
    const L = label(m);
    if (!L) return;
    ctx.font = L.font; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.strokeStyle = pal.halo; ctx.globalAlpha = 0.7; ctx.lineWidth = L.fs * 0.26; ctx.strokeText(L.text, L.x, L.y);
    ctx.globalAlpha = 0.9; ctx.fillStyle = place === 'sea' || place === 'lake' ? pal.seaLabel : pal.label; ctx.fillText(L.text, L.x, L.y);
    ctx.globalAlpha = 1;
  }

  return { KINDS, PLACES, AUTO, autoKind, isKind, isPlace, kindName, placeName, placePhrase, variant, variantName, placeAt, resolve, radius, scale, bounds, migrate, draw, label, drawLabel };
})();
