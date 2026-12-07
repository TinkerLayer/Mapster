'use strict';
(() => {
  const $ = s => document.querySelector(s);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const r1 = v => Math.round(v * 10) / 10;
  const roundPts = p => p.map(r1);

  const TER = { plains: 0, forest: 1, pines: 2, mountains: 3, hills: 4, desert: 5, swamp: 6 };
  // Biomes are a separate layer (S.bio) over the terrain: inside a biome every terrain takes on its look
  // (forests in a mushroom biome are giant toadstools, mountains in the ashlands are volcanoes...).
  const BIO = { jungle: 1, tundra: 2, glacier: 3, mushrooms: 4, blessed: 5, cursed: 6, ashlands: 7 };
  const BIO_KIND = [null, 'jungle', 'tundra', 'glacier', 'mushroom', 'blessed', 'cursed', 'ashlands'];
  const CELL = 4;
  // A map's size is given in kilometres. It is drawn on a sheet measured in map units (every brush, symbol and
  // spacing is in these), of between SHEET.min and SHEET.max square units. Within that range one unit is one
  // kilometre, so a bigger map gets a bigger sheet; a smaller region is drawn larger and a bigger world smaller,
  // and settings.kmPerUnit records the scale.
  const SHEET = { min: 1600 * 1100, max: 3000 * 2100 };
  const KM = { min: 10, max: 100000, aspect: 3 }; // either side, and how many times longer than wide a map may be
  // (?checks in the address: the app is opened for its own checks, see the end of this file. It then keeps its
  // autosave apart, so that the map you were working on is neither read nor overwritten by a check.)
  const CHECKS = /[?&]checks(=|&|$)/.test(location.search);
  const SAVE_KEY = CHECKS ? 'mapster.autosave.checks' : 'mapster.autosave.v1';

  const ICON = {
    select: '<path d="M6 3l12 9-5.5 1.2L15 20l-2.5 1-2.6-6.6L6 18z"/>',
    riches: '<path d="M6 9l3-5h6l3 5-6 11z" fill="currentColor" fill-opacity=".12"/><path d="M6 9h12M10 4l2 5 2-5M12 9v11" stroke-width=".85"/>',
    pan: '<path d="M8 13V6a1.5 1.5 0 013 0v5M11 11V4.5a1.5 1.5 0 013 0V11M14 11V6a1.5 1.5 0 013 0v7c0 4-2.5 7-6 7s-5-2-7-5l-1.5-2.5a1.4 1.4 0 012.3-1.6L8 13"/>',
    land: '<path d="M4 16c1-4 3-8 7-9s4 3 7 2 3 4 1 6-5 2-8 3-8 2-7-2z" fill="currentColor" fill-opacity=".25"/>',
    water: '<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    elev: '<path d="M2 20c3 0 3.5-5 6-5s2.5 2 4.5 2 2.5-7 5-7 2.5 6 4.5 6" fill="currentColor" fill-opacity=".12"/><path d="M7 3v7M4.8 5.2 7 3l2.2 2.2M4.8 7.8 7 10l2.2-2.2"/>',
    mountains: '<path d="m2 20 4.5-8 2-1L12 4l3.2 7.2 1.7 1.1L22 20"/><path d="m12 4-.7 8 3.2 6M10.1 8.1 2 20h8Z" fill="currentColor" fill-opacity=".08" stroke="none"/><path d="m14 14 3 4M4 20h5m9 0h3" stroke-width=".85"/>',
    range: '<path d="m2 19 4-8 3 4 4-11 3 8 1.5-2L22 19M13 4l-.3 8 3 6"/><path d="M3 21c5-2 10-2 18 0" stroke-width=".85" stroke-dasharray="1 2.5"/>',
    hills: '<path d="M2 19c4-9 7-11 13-1M11 14c4-7 7-5 11 4"/><path d="M9 12c2 1 3 3 4 5m4-6 3 5M3 21h5m9-1h4" stroke-width=".8"/>',
    forest: '<path d="M9 16c-4 1-7-2-5-5-2-3 0-5 2-5 0-4 5-5 6-2 3-1 5 2 4 4 3 3 1 7-3 7Z" fill="currentColor" fill-opacity=".12"/><path d="M10 15v6m0-4-2-2m4 0 1 6m4-10c3-2 6 1 4 3 2 3-1 5-4 4m1 0v3"/><path d="M7 9q2-2 4 0" stroke-width=".8"/>',
    pines: '<path d="M8 3c-.5 3-2 5-4 7l2-.5c-.5 2-2 4-3 5l2.5-.5L3 18q5 2 10 0l-2.5-4L13 15l-3-5 2 .5C10 8 9 5 8 3Z" fill="currentColor" fill-opacity=".12"/><path d="M8 19v3m9-15-3 6h1.5L13 18q4 1 8 0l-2.5-5H20Zm0 12v2"/>',
    desert: '<path d="M2 18c5-1 6-8 11-7 3 .5 5 4 9 7M11 9c4-5 7-3 10 0"/><path d="M13 11c0 3 2 5 5 7" stroke-width=".8"/><path d="M4 21h4m3-1h4m4 1h2" stroke-width=".8"/>',
    swamp: '<path d="M7 16Q8 11 6 6m3 10q0-7 3-12m3 12q-1-6 2-8M6 16q-2-6-3-6m13 6q2-4 4-5M2 19q4-1 8 0m4 0q4-1 8 0M7 22h9"/><path d="m6 5 .6 3M12 3l-.8 3M17 7l-.5 2" stroke-width="2.4"/>',
    plains: '<path d="M4 20l6-6M14 4l6 6-8 8-6-6z"/><path d="M3 21h8"/>',
    jungle: '<path d="M10 22q3-6 2-12m-2 8 2 .5m-1-4 1.5 .5"/><path d="M12 10C9 3 3 5 2 9q5-2 10 1C15 3 21 6 22 10q-5-3-10 0C8 7 4 10 4 15q3-4 8-5c3-2 7 1 8 5q-4-4-8-5c-2-5 0-7 3-8" fill="currentColor" fill-opacity=".1"/>',
    tundra: '<path d="M3 20h18M5 20l-1-3.5M6.5 20v-4M8 20l1.2-3M15 20l-1-3M16.5 20v-4M18 20l1.2-3.2"/><path d="M12 4v7M9 5.7l6 3.6M9 9.3l6-3.6"/>',
    glacier: '<path d="m2 20 3-9 4 2 3-9 4 7 3-2 3 11M5 11l2 9m5-16 1 10 3 6m3-11-1 10"/><path d="m12 4 1 10 3 6h6l-3-11-3 2Z" fill="currentColor" fill-opacity=".1" stroke="none"/><path d="M3 22h7m4 0h6" stroke-width=".8"/>',
    mushrooms: '<path d="M3 12C4 2 18 1 21 11q-7 4-18 1Z" fill="currentColor" fill-opacity=".12"/><path d="M10 14q1 4-1 7 3 1 6 0-2-4-1-7"/><path d="m6 12 2 1m9-1-2 1M5 22H3m17 0h-2" stroke-width=".8"/><ellipse cx="8" cy="9" rx="1.1" ry=".7"/><ellipse cx="13" cy="7" rx="1.3" ry=".8"/><circle cx="17" cy="10" r=".6" fill="currentColor" stroke="none"/>',
    blessed: '<path d="M12 3l1.4 4.6L18 9l-4.6 1.4L12 15l-1.4-4.6L6 9l4.6-1.4z"/><path d="M5 21c1-2 2.5-3 4-3M19 21c-1-2-2.5-3-4-3M12 21v-3"/>',
    cursed: '<path d="M11 21l.5-8M11.5 13L8 9.5M8 9.5l-.5-4M8 9.5L4.5 8.5M11.5 13l3.5-4.5M15 8.5l3-2M15 8.5l-.5-4M11.3 16l3 1.5M7 21h9"/>',
    ashlands: '<path d="M2 21q5-5 6-10m8 0q2 7 6 10"/><ellipse cx="12" cy="11" rx="4" ry="1.2" fill="currentColor" fill-opacity=".18"/><path d="M11 8C7 5 15 5 11 2m4 5c3-3-1-3 1-6m-4 12-1 3 2 2-1 3M6 20l3-5m7 1 2 4" stroke-width="1"/>',
    river: '<path d="M5 3c0 4 5 4 4 8s-5 4-3 8 7 2 12 2"/>',
    road: '<path d="M4 20c3-5 5-7 8-9s5-4 8-7" stroke-dasharray="3 2.5"/><circle cx="4" cy="20" r="1.5" fill="currentColor"/><circle cx="20" cy="4" r="1.5" fill="currentColor"/>',
    border: '<path d="M3 21c1.5-2 1-5 3.5-5.5s2.5 2 4.5 1 .5-4.5 2.5-6 3.5.5 4.5-1.5" stroke-dasharray="3.2 1.9 .1 1.9"/><path d="M18 9V3.2l3.2 1.4L18 6"/>',
    city: '<path d="M3 21v-8l4-4 4 4v8m1 0V8l4-5 5 5v13M2 21h20M12 8h9M3 13h8"/><path d="M6 21v-4h2v4m7-8v-2m3 2v-2m-3 7v-2m3 2v-2M16 3V1" stroke-width="1"/><path d="m12 8 4-5 5 5Z" fill="currentColor" fill-opacity=".16"/>',
    label: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    landmark: '<path d="M3 20c2-1 3-5 5-9s3-7 4-7 2 3 4 7 3 8 5 9Z" fill="currentColor" fill-opacity=".1"/><path d="M9.6 20v-3.4a2.4 2.4 0 014.8 0V20" fill="currentColor" fill-opacity=".45"/><path d="m18 3 .7 1.8 1.8.7-1.8.7L18 8l-.7-1.8-1.8-.7 1.8-.7Z" stroke-width="1"/>',
  };
  const TOOLS = [
    { group: 'Navigate' },
    { id: 'select', name: 'Select', key: 'V' }, { id: 'pan', name: 'Pan', key: 'H' },
    { group: 'Land' },
    { id: 'land', name: 'Land', key: 'L' }, { id: 'water', name: 'Water', key: 'W' },
    { id: 'elev', name: 'Elevation', key: 'Z' },
    { group: 'Terrain' },
    { id: 'mountains', name: 'Mountains', key: 'M' }, { id: 'range', name: 'Range', key: 'R' },
    { id: 'hills', name: 'Hills', key: 'K' }, { id: 'forest', name: 'Forest', key: 'F' },
    { id: 'pines', name: 'Pines', key: 'P' }, { id: 'desert', name: 'Desert', key: 'D' },
    { id: 'swamp', name: 'Swamp', key: 'S' }, { id: 'plains', name: 'Clear', key: 'E' },
    { group: 'Biomes' },
    { id: 'jungle', name: 'Jungle', key: 'J' }, { id: 'tundra', name: 'Tundra', key: 'U' },
    { id: 'glacier', name: 'Glacier', key: 'G' }, { id: 'mushrooms', name: 'Mushrooms', key: 'N' },
    { id: 'blessed', name: 'Blessed', key: 'B' }, { id: 'cursed', name: 'Cursed', key: 'X' },
    { id: 'ashlands', name: 'Ashlands', key: 'A' },
    { group: 'Features' },
    { id: 'river', name: 'River', key: 'I' }, { id: 'road', name: 'Road', key: 'O' },
    { id: 'border', name: 'Border', key: 'Q' }, { id: 'city', name: 'Settlement', key: 'C' },
    { id: 'landmark', name: 'Landmark', key: 'Y' }, { id: 'label', name: 'Label', key: 'T' },
    { group: 'Resources' },
    { id: 'riches', name: 'Riches', key: '' },
  ];
  const TOOL_TITLE = {
    plains: 'Clear terrain', city: 'Settlement', landmark: 'Landmark', jungle: 'Jungle biome', tundra: 'Tundra biome', glacier: 'Glacier biome',
    mushrooms: 'Mushroom biome', blessed: 'Blessed lands', cursed: 'Cursed lands', ashlands: 'Volcanic ashlands', border: 'Borders',
    riches: 'Riches of the land',
  };
  const HINTS = {
    select: 'Click a settlement, landmark, label, road, river or border to edit it · click open land for its nation or province · drag to move · Del removes it',
    pan: 'Drag to move around · scroll to zoom · Space+drag pans with any tool',
    riches: 'Paint how rich the soil, the woods, the ore or the stone are where you paint · Shift restores what the map was made with · [ ] brush size',
    land: 'Paint land with a natural, irregular coastline · Shift paints water · [ ] brush size',
    water: 'Carve seas, bays and lakes · Shift paints land · [ ] brush size',
    elev: 'Raise or lower the land with each stroke, or level it to one height · Slope sets how its edge meets the land around it, from a steady slope to a sheer cliff · Shift does the opposite',
    mountains: 'Paint mountains — peaks grow taller toward the middle of an area · Shift erases terrain',
    range: 'Drag a line: a natural mountain range is raised along it, tapering at the ends, with foothills',
    hills: 'Paint rolling hills · Shift erases terrain',
    forest: 'Paint broadleaf forest · Shift erases terrain',
    pines: 'Paint pine forest · Shift erases terrain',
    desert: 'Paint desert dunes · Shift erases terrain',
    swamp: 'Paint marshland · Shift erases terrain',
    plains: 'Erase terrain back to open plains (biomes stay)',
    jungle: 'Paint a jungle biome — the terrain inside turns tropical · Shift erases the biome',
    tundra: 'Paint a tundra biome — the terrain inside freezes over · Shift erases the biome',
    glacier: 'Paint a glacier biome — the terrain inside is buried in ice · Shift erases the biome',
    mushrooms: 'Paint a mushroom biome — the terrain inside grows fungi · Shift erases the biome',
    blessed: 'Paint blessed lands — the terrain inside blooms and shines · Shift erases the biome',
    cursed: 'Paint cursed lands — the terrain inside withers and dies · Shift erases the biome',
    ashlands: 'Paint volcanic ashlands — mountains inside become volcanoes · Shift erases the biome',
    river: 'Drag from the source to the mouth — the river runs downhill from where you begin, and cuts a valley where the land would have it climb · it meanders, widens, opens into the sea or a lake and joins other rivers · drag out of a lake for its outflow · start on a river for a fork of it',
    road: 'Click a settlement, then another: the road finds a path around mountains, cliffs and water, and bridges a ravine. It keeps its height along a slope where it can, and zigzags only where it has to climb sharply. Keep clicking to chain · drag for freehand · Esc to stop',
    border: 'Drag a rough line where the border runs, from coast to coast or from another border — it settles along rivers, ridges and terrain edges',
    city: 'Click on land to found a settlement — it is named to fit its surroundings',
    landmark: 'Click anywhere, on land or on water, to place a landmark — it takes the form of where it stands: a cave is an ice cave on a glacier and a sea arch on the sea',
    label: 'Click what you want to name: a lake, the sea, a bay or a strait, a river, an island, a cape, a forest, mountains — the name fits itself into what it names, clear of other names',
  };
  // What each terrain becomes inside a biome (shown in the side panel).
  const BIOME_DETAIL = {
    jungle: 'Forests grow into jungle, pines into palm groves, swamps into mangroves and open land into fern clearings. Hills and mountains turn green.',
    tundra: 'Open land turns to tundra, forests are frosted and pines become snowy spruce. Hills and mountains are snow-covered and swamps freeze.',
    glacier: 'Open land becomes an ice sheet with crevasses and icefalls. Hills become ice mounds, mountains ice-clad peaks, and trees are buried in snow.',
    mushrooms: 'Forests become giant toadstools, pines tall inkcaps, open land spore meadows and deserts puffball fields. Hills and mountains turn mauve.',
    blessed: 'Forests blossom, open land flowers, pines turn silver, hills golden and mountains shine white. Swamps become lotus ponds.',
    cursed: 'Forests and pines die, open land becomes a wasteland of graves and fissures, hills become barrows, mountains dark peaks and swamps cursed bogs.',
    ashlands: 'Open land becomes ash fields with glowing cracks, forests and pines are burnt, hills turn to ash and mountains become volcanoes — the biggest one smokes.',
  };
  // What a biome does to the people of the province (or undivided nation) it lies in (see detectAlign).
  const BIOME_PULL = {
    blessed: 'Its people turn good: a province with a twelfth of its land blessed is good.',
    cursed: 'Its people turn evil: a province with a twelfth of its land cursed is evil.',
    ashlands: 'It pulls a province toward evil, half as hard as cursed land does.',
  };
  // What settlements do to the people of the nation and the province they stand in (see detectAdv).
  const SETTLE_HINT = 'Advancement follows the settlements: with many and large ones for the size of its land a people is civilized or advanced, with few and small ones primitive. A city counts for six villages of its stage, a farm for half of one.';
  const fmtNum = (v, digits = 0) => v.toLocaleString('en-US', { maximumFractionDigits: digits });
  const fmtKm = v => fmtNum(v, v >= 100 ? 0 : v >= 10 ? 1 : 2); // a distance in km, as precise as is worth showing
  const fmtArea = a => (a >= 1e9 ? `${fmtNum(a / 1e9, a >= 1e10 ? 0 : 1)} billion km²` : a >= 1e6 ? `${fmtNum(a / 1e6, a >= 1e7 ? 0 : 1)} million km²`
    : `${fmtNum(a >= 1000 ? +a.toPrecision(3) : a, a >= 10 ? 0 : 1)} km²`);
  const roadSizeName = v => ['Footpath', 'Trail', 'Road', 'Highway', 'Paved merchant route'][clamp(Math.round(v), 1, 5) - 1];
  const riverSizeName = w => { w = +w; return (w <= 1.5 ? 'Brook' : w <= 3 ? 'Stream' : w <= 5.5 ? 'River' : w <= 9 ? 'Great river' : 'Raging river') + ' · ' + w.toFixed(1); };
  const clsName = k => (Settlements.CLASSES.find(c => c[0] === k) || [k, k])[1];
  const BRUSH_TOOLS = ['land', 'water', 'elev', 'riches', 'mountains', 'hills', 'forest', 'pines', 'desert', 'swamp', 'plains',
    'jungle', 'tundra', 'glacier', 'mushrooms', 'blessed', 'cursed', 'ashlands'];
  // The ground lies between the sea (0) and MAX_ELEV metres above it (the Level brush goes up to LEVEL_MAX). New land
  // lies at LAND_ELEV until it is shaped; from HIGH_ALT on, a place is named as high ground (fell, crag, Highlands...).
  const MAX_ELEV = 9000, LEVEL_MAX = 6000, LAND_ELEV = 20, HIGH_ALT = 800;
  const fmtAlt = v => fmtNum(Math.round(v)) + ' m';

  // ---------- state ----------
  let S = null, G = null, aux = null;
  const view = { k: 0.5, x: 0, y: 0 };
  let dpr = window.devicePixelRatio || 1, cw = 0, ch = 0;
  const stage = $('#stage'), canvas = $('#map'), ctx = canvas.getContext('2d'), ov = $('#overlay'), octx = ov.getContext('2d');
  const opts = {
    brush: 50, rough: 70, rangeWidth: 90, foothills: true, riverWidth: 4, meander: 55,
    roadSize: 3, smartRoad: true, cityCls: 'auto', cityStage: 'auto', autoName: true, labelStyle: 'auto',
    markKind: 'auto', riverName: true, // the kind of landmark placed, and whether a new river is given a name
    tradeView: true, tradeGood: 'all', // the Trade tab: whether the trade is shown on the map, and which good ('all': every one)
    landView: 'off', // ... and which of the land's riches is shown there: 'soil', 'ore', or neither
    // the riches brush (T041): its channel, paint or restore, the figure (times what the map was made with), how
    // strongly a dab goes toward it (%), how soft its rim (%)
    richCh: 'soil', richMode: 'paint', richValue: 1.6, richStrength: 60, richSoft: 50,
    borderKind: 'realm', borderWander: 55,
    // the elevation brush: what it does (raise, lower, level), by how many metres a stroke raises or lowers, the
    // height it levels to, how steep its edge is (0 a steady slope … 100 a sheer cliff), whether heights are shown
    elevMode: 'raise', elevAmount: 300, elevTarget: 500, elevSlope: 40, elevView: true, landElev: LAND_ELEV,
  };
  let tool = 'select', sel = null, drag = null, roadFrom = null, mouse = null, spaceHeld = false;
  let undo = [], redo = [], editToken = null;
  let dirty = { land: true, ter: true, obj: true }, renderDirty = true, ovDirty = true, painting = false, lastGeom = 0;
  let navUntil = 0, lastRenderMs = 0, needFull = false, frame = null, frameView = null, saveTimer = 0;
  let holdNames = false; // while a map is generated, its names are laid out at the end, all together
  let panelTab = 'tool', tradeTimer = 0; // the tab of the side panel that is open (see renderPanel)

  function newState(W, H) {
    const gw = Math.ceil(W / CELL), gh = Math.ceil(H / CELL);
    return {
      W, H, cell: CELL, gw, gh, land: new Uint8Array(gw * gh), ter: new Uint8Array(gw * gh), bio: new Uint8Array(gw * gh),
      elev: new Float32Array(gw * gh), // the height of the ground, in metres above the sea
      cities: [], landmarks: [], roads: [], rivers: [], labels: [], borders: [], regions: [], nextId: 1,
      lodes: null, // the lodes its ore lies in, as [{ x, y, r, rich }] (see riches; null: thrown over the map by its seed)
      settings: { theme: 'parchment', title: '', border: true, compass: true, compassPos: 'br', plains: true, seed: 1234, cityScale: 1.4,
        kmPerUnit: 1, scaleBar: true, scalePos: 'bl', relief: true,
        symScale: 'auto', // (the symbols are as big as the map's scale makes them; a number: a size chosen by hand)
        sizes: { env: 1, marks: 1, rivers: 1, roads: 1 }, // (each sort of thing against that size, see SIZE_SORTS)
        haul: 1, // (how dear carriage is, for the trade: see Economy)
        earth: 1, plenty: 1, // (how rich the earth is in ore and stone, and how abundant the land in soil and woodland: see riches)
        lodes: true }, // (its ore lies in lodes; a map from before they were has it in broad sweeps)
    };
  }
  // The size a map can have, nearest to the one asked for (in km), and the sheet it is drawn on.
  function kmSize(w, h) {
    w = clamp(w, KM.min, KM.max); h = clamp(h, KM.min, KM.max);
    if (w > h * KM.aspect) h = w / KM.aspect; else if (h > w * KM.aspect) w = h / KM.aspect;
    return [w, h];
  }
  function sheetFor(wKm, hKm) {
    const area = wKm * hKm, k = Math.sqrt(area / clamp(area, SHEET.min, SHEET.max)), ratio = hKm / wKm;
    // A sheet is whole cells wide and high. Of the widths close to the one wanted, it takes the one whose height comes
    // out most nearly whole: the sheet then has the map's own proportions, and its height in km is the one asked for.
    const want = wKm / k / CELL;
    let best = null;
    for (let a = Math.ceil(want * 0.97); a <= want * 1.03; a++) {
      const b = Math.round(a * ratio), off = Math.abs(a * ratio - b) / b + Math.abs(a - want) / want * 1e-4;
      if (!best || off < best.off) best = { a, b, off };
    }
    return { W: best.a * CELL, H: best.b * CELL, kmPerUnit: wKm / (best.a * CELL) };
  }
  const nid = () => S.nextId++;
  const pal = () => Packs.palette(Themes[S.settings.theme] || Themes.parchment); // (a resource pack may bring colours of its own)

  function makeAux() {
    const { gw, gh, cell } = S, N = gw * gh;
    const nL = new Float32Array(N), nM = new Float32Array(N), nH = new Float32Array(N);
    const a = Noise.perlin((S.settings.seed ^ 0x51) >>> 0), b = Noise.perlin((S.settings.seed ^ 0x77) >>> 0);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const x = (i + 0.5) * cell, y = (j + 0.5) * cell, k = j * gw + i;
      nL[k] = Noise.fbm(a, x / 110, y / 110, 3);
      nM[k] = Noise.fbm(a, x / 38 + 50, y / 38 + 50, 2);
      nH[k] = Noise.fbm(b, x / 20, y / 20, 2);
    }
    aux = { nL, nM, nH, roadCost: null, landVer: 0 };
  }

  function touched(kind = 'all') {
    if (kind === 'all') dirty = { land: true, ter: true, obj: true }; else dirty[kind] = true;
    aux.roadCost = null; aux.borderField = null; aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
    if (kind === 'all' || kind === 'land') aux.waters = null;
    if (kind !== 'obj') { aux.landVer++; aux.heights = null; } // coast, terrain or heights changed: territories (and what they are like) are redone
    else aux.riverMask = null;
    syncRegions();
    // What the panel says of the selection follows the land: a nation's people, the strange land a settlement is in.
    // (not while a field or a slider of the panel is in use: the panel keeps the focus of a button or a foldout
    // across being drawn again, not of a field being typed into)
    const busy = () => { const a = document.activeElement; return $('#panel').contains(a) && a.matches('input, select, textarea'); };
    if (kind !== 'obj' && sel && !busy()) renderPanel();
    // The Trade tab follows the map, a moment after it has come to rest.
    if (panelTab === 'trade') {
      ovDirty = true;
      clearTimeout(tradeTimer);
      tradeTimer = setTimeout(() => { if (panelTab === 'trade' && !busy()) renderPanel(); }, 300);
    }
    scheduleSave();
  }
  const isDirty = () => dirty.land || dirty.ter || dirty.obj;
  function cellAt(x, y) {
    const i = Math.floor(x / S.cell), j = Math.floor(y / S.cell);
    return i < 0 || j < 0 || i >= S.gw || j >= S.gh ? -1 : j * S.gw + i;
  }
  const landAt = (x, y) => { const k = cellAt(x, y); return k < 0 ? 0 : S.land[k]; };
  const terAt = (x, y) => { const k = cellAt(x, y); return k < 0 ? 0 : S.ter[k]; };
  const bioAt = (x, y) => { const k = cellAt(x, y); return k < 0 ? 0 : S.bio[k]; };
  // Water bodies: the sea is water connected to the map edge; everything else is an independent lake.
  const waters = () => aux.waters || (aux.waters = Geo.waterBodies(S.land, S.gw, S.gh));
  const bodyAt = (x, y) => { const k = cellAt(x, y); return k < 0 ? 1 : waters().id[k]; }; // 0 land, 1 sea, 2+ lake
  // How high the land lies: the ground as it was shaped (S.elev) with the hills and mountains painted on it, and
  // where its cliffs are (see Build.heights).
  const heights = () => aux.heights || (aux.heights = Build.heights(S, waters()));
  const altAt = (x, y) => { const k = cellAt(x, y); return k < 0 ? 0 : heights().H[k]; };

  // ---------- painting ----------
  // Brush radius at cell k, displaced by fixed world-space noise so every edge looks like a natural coastline.
  const edgeR = (k, R, rough) => R + rough * (R * 2.0 * aux.nL[k] + (28 + R * 0.2) * aux.nM[k] + 12 * aux.nH[k]);
  function paintLand(cx, cy, R, raise) {
    const { gw, gh, cell: c, land } = S, { nL, nH } = aux, rough = opts.rough / 100;
    const maxR = R + rough * (R * 1.9 + 45) + 2 * c;
    const i0 = Math.max(0, Math.floor((cx - maxR) / c)), i1 = Math.min(gw - 1, Math.floor((cx + maxR) / c));
    const j0 = Math.max(0, Math.floor((cy - maxR) / c)), j1 = Math.min(gh - 1, Math.floor((cy + maxR) / c));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) * c, y = (j + 0.5) * c, d = Math.hypot(x - cx, y - cy);
      if (d > maxR) continue;
      const k = j * gw + i;
      const reff = edgeR(k, R, rough);
      const v = clamp((reff - d) / (2 * c) + 0.5, 0, 1);
      if (v <= 0) continue;
      const val = Math.round(v * 255);
      if (raise) { if (val > land[k]) land[k] = val; }
      else if (255 - val < land[k]) land[k] = 255 - val;
    }
  }

  // Paints terrain ids into S.ter, or biome ids into S.bio with o.bio.
  function paintTerrain(cx, cy, R, id, o = {}) {
    const { gw, gh, cell: c, land } = S, { nL, nH } = aux, arr = o.bio ? S.bio : S.ter;
    const rough = (o.rough != null ? o.rough : opts.rough) / 100;
    const maxR = R + rough * (R * 1.9 + 45) + c;
    const i0 = Math.max(0, Math.floor((cx - maxR) / c)), i1 = Math.min(gw - 1, Math.floor((cx + maxR) / c));
    const j0 = Math.max(0, Math.floor((cy - maxR) / c)), j1 = Math.min(gh - 1, Math.floor((cy + maxR) / c));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * gw + i;
      if (id !== 0 && land[k] < 110) continue;
      if (o.onlyOver != null && arr[k] !== o.onlyOver) continue;
      if (o.patchy && nL[k] * 0.5 + nH[k] * 0.5 < -0.12) continue;
      const x = (i + 0.5) * c, y = (j + 0.5) * c, d = Math.hypot(x - cx, y - cy);
      if (d < edgeR(k, R, rough)) arr[k] = id;
    }
  }

  function dab(p, inv) {
    const R = opts.brush;
    if (tool === 'land' || tool === 'water') paintLand(p.x, p.y, R, (tool === 'land') !== inv);
    else if (BIO[tool]) paintTerrain(p.x, p.y, R, inv ? 0 : BIO[tool], { bio: true });
    else paintTerrain(p.x, p.y, R, inv ? 0 : TER[tool]);
  }

  // The elevation brush. A stroke raises (or lowers) the ground under it by the Height set, or levels it to one
  // altitude, all along it alike: nothing piles up where the stroke crosses itself. Slope sets how its edge meets the
  // land around: the change falls away over that share of the brush's width (slopeBand), from all of it (a steady
  // slope) to none (a cliff, a cell wide). The outline of the stroke is irregular, as every brush's is; a slope runs
  // in from that outline, evenly all along it, and is smoothed, so that the ground it leaves has no steps of its own.
  const slopeBand = () => clamp(1 - opts.elevSlope / 90, 0, 1);
  function shapeLand(pts, inv) {
    const { gw, gh, cell: c, land, elev } = S, R = opts.brush, rough = opts.rough / 100, band = slopeBand(), wide = Math.max(R * band, c);
    // A slope wider than three cells is smoothed (over so many cells). A narrower one is a cliff: it stays sharp, and
    // no wider than is sure to count as one (see Build.heights).
    const cliff = wide <= 3 * c, ramp = cliff ? Math.min(wide, 2.2 * c) : wide, soft = cliff ? 0 : Math.max(1, Math.round(wide / c / 8));
    const maxR = R + rough * (R * 1.9 + 45) + c, pad = maxR + (2 * soft + 1) * c;
    const rs = pts.length >= 4 ? Geo.resample(pts, Math.max(2, R * 0.12)) : pts;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < rs.length; i += 2) { x0 = Math.min(x0, rs[i]); x1 = Math.max(x1, rs[i]); y0 = Math.min(y0, rs[i + 1]); y1 = Math.max(y1, rs[i + 1]); }
    const i0 = clamp(Math.floor((x0 - pad) / c), 0, gw - 1), i1 = clamp(Math.floor((x1 + pad) / c), 0, gw - 1);
    const j0 = clamp(Math.floor((y0 - pad) / c), 0, gh - 1), j1 = clamp(Math.floor((y1 + pad) / c), 0, gh - 1);
    const w = i1 - i0 + 1, h = j1 - j0 + 1, D = new Float32Array(w * h).fill(Infinity);
    // every cell's distance from the stroke
    for (let q = 0; q < rs.length; q += 2) {
      const cx = rs[q], cy = rs[q + 1];
      const a0 = Math.max(i0, Math.floor((cx - maxR) / c)), a1 = Math.min(i1, Math.floor((cx + maxR) / c));
      const b0 = Math.max(j0, Math.floor((cy - maxR) / c)), b1 = Math.min(j1, Math.floor((cy + maxR) / c));
      for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) {
        const d = Math.hypot((i + 0.5) * c - cx, (j + 0.5) * c - cy), m = (j - j0) * w + i - i0;
        if (d < D[m]) D[m] = d;
      }
    }
    // How much of the stroke every cell gets (0 to 1): by how far inside the stroke's outline it lies.
    let depth = null;
    if (band) {
      const outside = new Uint8Array(w * h);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const m = (j - j0) * w + i - i0; if (D[m] >= edgeR(j * gw + i, R, rough)) outside[m] = 1; }
      depth = Geo.chamfer(outside, w, h);
    }
    const P = D; // (the distances are done with)
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const m = (j - j0) * w + i - i0, t = clamp(depth ? (depth[m] - 0.5) * c / ramp : (edgeR(j * gw + i, R, rough) - D[m]) / c + 0.5, 0, 1);
      P[m] = t * t * (3 - 2 * t);
    }
    if (soft) soften(P, w, h, soft);
    const level = opts.elevMode === 'level', by = ((opts.elevMode === 'lower') !== inv ? -1 : 1) * opts.elevAmount;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * gw + i, p = P[(j - j0) * w + i - i0];
      if (land[k] < 128 || p < 1e-4) continue;
      elev[k] = level ? elev[k] + (opts.elevTarget - elev[k]) * p : clamp(elev[k] + by * p, 0, MAX_ELEV);
    }
    return [i0, j0, i1, j1]; // (the cells the stroke may have changed lie within these)
  }
  // A grid's values, each averaged with those within r cells of it (twice over, which rounds the average off).
  function soften(A, w, h, r) {
    const B = new Float32Array(A.length), n = 2 * r + 1;
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < h; j++) {
        const o = j * w;
        let s = 0;
        for (let i = -r; i <= r; i++) s += A[o + clamp(i, 0, w - 1)];
        for (let i = 0; i < w; i++) { B[o + i] = s / n; s += A[o + Math.min(w - 1, i + r + 1)] - A[o + Math.max(0, i - r)]; }
      }
      for (let i = 0; i < w; i++) {
        let s = 0;
        for (let j = -r; j <= r; j++) s += B[clamp(j, 0, h - 1) * w + i];
        for (let j = 0; j < h; j++) { A[j * w + i] = s / n; s += B[Math.min(h - 1, j + r + 1) * w + i] - B[Math.max(0, j - r) * w + i]; }
      }
    }
  }

  // Brush strokes are only previewed while dragging; the map is painted and regenerated once on release.
  function applyStroke(pts, inv) {
    if (tool === 'elev') {
      const box = shapeLand(pts, inv);
      // The rivers that run through the reshaped land keep running downhill (they cut through what was raised in
      // their way), and the roads that were routed keep off any cliff that now lies across them.
      carveRivers(S.rivers.filter(r => inBox(r.pts, box, S.cell)));
      changed('elev'); touched('ter');
      if (roadsOffCliffs(box)) touched('obj');
      return;
    }
    const coast = tool === 'land' || tool === 'water', was = coast ? S.land.slice() : null;
    const step = Math.max(2, opts.brush * 0.25);
    const rs = pts.length >= 4 ? Geo.resample(pts, step) : pts;
    for (let i = 0; i < rs.length; i += 2) dab({ x: rs[i], y: rs[i + 1] }, inv);
    // New land lies at the height set for it; what the water took has none.
    if (coast) for (let k = 0; k < was.length; k++) {
      const dry = S.land[k] >= 128;
      if (dry !== (was[k] >= 128)) S.elev[k] = dry ? opts.landElev : 0;
    }
    if (coast) changed('land', 'elev'); else changed(BIO[tool] ? 'bio' : 'ter');
    touched(coast ? 'land' : 'ter');
  }
  const STROKE_COLOR = {
    land: '#e8d5a2', water: '#5e9fbf', mountains: '#8f7b62', hills: '#b3b06f', forest: '#4f8a3f', pines: '#2f6446', desert: '#e3c070', swamp: '#6a7a48', plains: '#ffffff',
    jungle: '#2f7a3a', tundra: '#b8c2b8', glacier: '#e4f3fb', mushrooms: '#b0609a', blessed: '#f0d070', cursed: '#5a4868', ashlands: '#8a3a26',
    raise: '#e0a45c', lower: '#4d6f96', level: '#d6cfbf',
  };
  function strokeColor(inv) {
    if (tool === 'land' || tool === 'water') return STROKE_COLOR[(tool === 'land') !== inv ? 'land' : 'water'];
    if (tool === 'elev') return STROKE_COLOR[opts.elevMode === 'level' ? 'level' : (opts.elevMode === 'lower') !== inv ? 'lower' : 'raise'];
    return inv ? STROKE_COLOR.plains : STROKE_COLOR[tool];
  }

  function makeRange(pts) {
    const Wd = opts.rangeWidth;
    if (pts.length < 6) { paintTerrain(pts[0], pts[1], Wd * 0.4, TER.mountains); return; }
    const rs = Geo.resample(pts, 4), n = rs.length / 2;
    const nA = Noise.perlin((Math.random() * 1e9) | 0), nB = Noise.perlin((Math.random() * 1e9) | 0);
    const centers = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), s = i * 4;
      const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2);
      let tx = rs[2 * b] - rs[2 * a], ty = rs[2 * b + 1] - rs[2 * a + 1];
      const L = Math.hypot(tx, ty) || 1; tx /= L; ty /= L;
      const taper = Math.pow(Math.sin(Math.PI * t), 0.55);
      const w = Wd * (0.28 + 0.72 * taper) * (1 + 0.35 * Noise.fbm(nA, s / 80, 0.5, 2));
      const off = Wd * 0.25 * Noise.fbm(nB, s / 140, 0.5, 2);
      centers.push([rs[2 * i] - ty * off, rs[2 * i + 1] + tx * off, w]);
    }
    if (opts.foothills) for (const [x, y, w] of centers) paintTerrain(x, y, w * 0.5 + Wd * 0.38, TER.hills, { onlyOver: 0, patchy: true });
    for (const [x, y, w] of centers) paintTerrain(x, y, w * 0.5, TER.mountains);
  }

  // ---------- rivers ----------
  const reversePts = q => { const o = []; for (let i = q.length - 2; i >= 0; i -= 2) o.push(q[i], q[i + 1]); return o; };

  // Turns a freehand stroke into a river that flows: from where the stroke began, its source, free of loops and
  // knots, ending where it reaches the sea or a lake, or joins (never overlaps or crosses) another river.
  // Lakes are separate bodies of water: a river may drain out of a lake into the sea or into another lake.
  // A river that starts on another river is a fork of it: the water divides between the two (see Build).
  // rnd: the chance its bends are thrown with. A river drawn by hand bends a little differently every time; the
  // rivers of a new map are thrown from the map's seed (see genRivers), so that the same seed gives the same rivers.
  function makeRiver(raw, rnd = Math.random) {
    let p = Geo.resample(raw, 5);
    if (p.length < 6) return { err: 'Drag a longer line to draw a river' };
    // The river close by a point (within 18 units), and where on it.
    const riverBy = (x, y) => {
      let best = null;
      for (const r of S.rivers) { const q = Geo.nearestOnPolyline(r.pts, x, y); if (q.d < 18 && (!best || q.d < best.q.d)) best = { r, q }; }
      return best;
    };
    const sx = p[0], sy = p[1], ex = p[p.length - 2], ey = p[p.length - 1];
    const sb = bodyAt(sx, sy), eb = bodyAt(ex, ey);
    const startSea = sb === 1, endSea = eb === 1;
    const sr = riverBy(sx, sy), er = riverBy(ex, ey), startRiv = !!sr, endRiv = !!er;
    // The river runs from where the stroke began: that is its source, wherever it leads (it cuts its way: see
    // carveRiver). Two strokes are turned round all the same, as they could not flow the way they were drawn.
    // (along: how far down a river a point on it lies)
    const along = ({ r, q }) => q.i + Math.hypot(q.x - r.pts[2 * q.i], q.y - r.pts[2 * q.i + 1]) / 1e3;
    if ((startSea && !endSea) ||                          // begun in the sea: no river springs there, it is the mouth
      (startRiv && endRiv && sr.r === er.r && along(er) < along(sr))) p = reversePts(p); // a fork that joins its river again further up
    p = Geo.removeSpikes(Geo.removeLoops(p, 12), 2.0);
    if (bodyAt(p[0], p[1]) > 1) {
      // Outlet of a lake: start at its shore, keeping one point in the water so it visibly leaves the lake.
      const lake = bodyAt(p[0], p[1]);
      let i = 0;
      while (i < p.length / 2 && bodyAt(p[2 * i], p[2 * i + 1]) === lake) i++;
      if (i >= p.length / 2) return { err: 'Drag from the lake across land to draw its outflow' };
      p = p.slice(2 * (i - 1));
    }
    // A fork: it starts right on the river, where the stroke leaves its banks.
    const src = bodyAt(p[0], p[1]) ? null : riverBy(p[0], p[1]);
    if (src) {
      const banks = src.r.width / 2 + 6;
      let i = 0;
      while (i < p.length / 2 && Geo.nearestOnPolyline(src.r.pts, p[2 * i], p[2 * i + 1]).d < banks) i++;
      if (i >= p.length / 2) return { err: 'Drag away from the river to draw a fork of it' };
      const q = Geo.nearestOnPolyline(src.r.pts, p[2 * Math.max(0, i - 1)], p[2 * Math.max(0, i - 1) + 1]);
      p = [q.x, q.y].concat(p.slice(2 * i));
    }
    let n = p.length / 2, cut = -1, snap = null;
    for (let i = 1; i < n && cut < 0; i++) {
      const x = p[2 * i], y = p[2 * i + 1];
      if (landAt(x, y) < 110) { cut = i; break; }
      for (const r of S.rivers) {
        const q = Geo.nearestOnPolyline(r.pts, x, y);
        if (q.d < 5 + r.width * 0.5) { cut = i; snap = q; break; }
        if (i === 1 && src && r === src.r) continue; // a fork's first stretch leaves its river: it doesn't cross it
        const h = Geo.firstCrossing([p[2 * i - 2], p[2 * i - 1], x, y], r.pts);
        if (h) { cut = i; snap = h; break; }
      }
    }
    if (cut > 0) { p = p.slice(0, (cut + 1) * 2); if (snap) { p[2 * cut] = snap.x; p[2 * cut + 1] = snap.y; } }
    else {
      const lx = p[p.length - 2], ly = p[p.length - 1];
      let best = null;
      for (const r of S.rivers) { const q = Geo.nearestOnPolyline(r.pts, lx, ly); if (q.d < 18 && (!best || q.d < best.d)) best = q; }
      if (best) p.push(best.x, best.y);
    }
    if (Geo.polyLength(p) < 25) return { err: 'That river would end straight away — start further from the sea or other rivers' };
    n = p.length / 2;
    const amp = opts.meander / 100 * (14 + opts.riverWidth * 3), nz = Noise.perlin((rnd() * 1e9) | 0);
    let out = [];
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0, fade = Math.min(1, t * 6, (1 - t) * 6);
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      const tx = p[2 * b] - p[2 * a], ty = p[2 * b + 1] - p[2 * a + 1];
      const L = Math.hypot(tx, ty) || 1;
      const d = Noise.fbm(nz, i * 5 / 45, 0.5, 3) * amp * 2.2 * fade;
      out.push(p[2 * i] - ty / L * d, p[2 * i + 1] + tx / L * d);
    }
    out = Geo.removeLoops(out, 8);
    return { pts: roundPts(Geo.chaikinOpen(out, 2)), fork: !!src };
  }

  // ---------- rivers and the lie of the land ----------
  // A river runs downhill all the way. Its source is the point it was drawn from, and from there its bed never
  // rises again: it falls a little with every stretch (VALLEY.fall metres to the map unit), and follows the ground
  // down wherever that falls faster. Where the land along its course lies higher than the bed, the river has cut
  // down through it, and there it lies in a valley.
  //   The valley is one trough of the same shape all along, so that it leaves no steps, corners or cliffs of its
  //   own in the land. It is level over the river's own width and a little more (floor). Beyond that each side
  //   rises in one smooth curve, gently at the foot and at the brow, up to the ground the river cut through. A side
  //   is VALLEY.side units wide, and VALLEY.per more for every unit of the river's width (the wider the river, the
  //   broader the valley). A deep valley's is wider (steep: so many units more, all of them from so many metres of
  //   depth on; deep: and so many for every metre): however deep the river cuts, its side stays a slope, and no
  //   narrower than that, so that the valley takes no more of the land than it has to (Build.heights takes a drop
  //   over three cells or fewer for a cliff: a side is never that narrow).
  //   Every point of the river shapes the land within its reach, all round it, and a cell is lowered by the most
  //   that any of them takes off it. So the valley keeps its shape where the river comes into high ground or
  //   leaves it (it opens in the face of a plateau as a notch), round the end of a river, and between two bends;
  //   and where the depth changes along the river, the valley's brow runs on evenly. At the source it has no depth
  //   at all: it deepens from there as the river cuts down.
  //   The ground is lowered by no more than the river cut beside it, and less and less up the valley's side. So
  //   land that lay level with the river's course takes the valley's shape, and land that stood a little higher
  //   keeps standing higher above it; ground that lay lower than the valley's shape already is left as it is.
  //   Ground that stands far above the river's own (VALLEY.keep: more than half the depth and 25 m above it,
  //   fading out over the next three quarters of the depth, 50 m at the least) is another level of land, which the
  //   river does not run through: a plateau beside it, the top of a cliff it falls from. It is left alone. And no
  //   ground is brought lower than the bed of the river where that runs nearest to it.
  // Where the river did not have to cut, the land beside it stays as it is: a cliff the river comes over stays a
  // cliff, and the river falls there. Ground is only ever lowered, and to whole metres, rounded up from the bed: the
  // same river leaves the same valley, however often this is done.
  const VALLEY = { fall: 0.04, floor: 1.5, side: 8, per: 1, steep: [14, 60], deep: 0.02, keep: [0.5, 25, 0.75, 50] };
  // Cuts one river's valley. widths: Build.riverWidths. widen: the river has been made wider, so the valley it
  // already lies in is cut to its new breadth (how deep that valley is, is taken from the land on both its sides).
  // Returns { cut: the most the river cut down (metres), box: the cells that were lowered lie within it }, or null
  // where nothing was lowered.
  function carveRiver(r, widths, widen = false) {
    const { gw, gh, cell: c, land, elev } = S, wet = waters().id, st = 2, V = VALLEY;
    const p = Geo.resample(r.pts, st), n = p.length / 2, m = r.pts.length / 2, wide = widths.get(r.id);
    if (n < 2) return null;
    // The cells the river runs through, in order (course), where along it each is entered (at), and which of them
    // every point of the river lies in (of).
    const course = [], at = [], of = new Int32Array(n);
    for (let i = 0, last = -1; i < n; i++) {
      const k = cellAt(p[2 * i], p[2 * i + 1]);
      if (k >= 0 && k !== last) { course.push(k); at.push(i * st); last = k; }
      of[i] = Math.max(0, course.length - 1);
    }
    if (!course.length) return null;
    // The bed, cell by cell. The sea lies at 0. A lake has no height of its own: one the river runs into takes what
    // it brings, and one it leaves gives it the height of the first land it comes to.
    const bed = new Float64Array(course.length), dug = new Float32Array(course.length);
    let b = NaN, most = 0;
    for (let q = 0; q < course.length; q++) {
      const k = course[q], g = wet[k] === 1 ? 0 : wet[k] > 1 ? NaN : elev[k];
      if (isNaN(b)) b = g;
      else { b -= V.fall * (at[q] - at[q - 1]); if (g < b) b = g; if (b < 0) b = 0; }
      // (the ground is kept in whole metres along a river: where the bed lies less than a metre under it, it takes
      // the ground's whole metres, so that no cell further down, rounded up from the bed, comes to lie above it)
      if (g === g && Math.ceil(b) > g) b = Math.floor(g);
      bed[q] = b;
      if (land[k] >= 128 && g > b) { dug[q] = g - b; if (dug[q] > most) most = dug[q]; } // how far the river cuts down here
    }
    if (isNaN(b)) return null; // (all of it lies in a lake)
    for (let q = course.length - 2; q >= 0; q--) if (isNaN(bed[q])) bed[q] = bed[q + 1];
    // The river's own cells lie at its bed (the lowest, where it comes through one twice).
    const own = new Map();
    course.forEach((k, q) => { if (!own.has(k) || bed[q] < own.get(k)) own.set(k, bed[q]); });
    let a0 = gw, b0 = gh, a1 = -1, b1 = -1;
    const lower = (k, to) => {
      if (elev[k] <= to) return;
      elev[k] = to;
      const i = k % gw, j = (k / gw) | 0;
      a0 = Math.min(a0, i); a1 = Math.max(a1, i); b0 = Math.min(b0, j); b1 = Math.max(b1, j);
    };
    // At every point of the river: how wide the valley's floor is (half), how deep the river cuts there (cut), and
    // how wide the valley's side is for that (side). For a river made wider, the depth is how far it lies below the
    // lower of its two banks, looked for at four distances.
    const half = new Float32Array(n), cut = new Float32Array(n), side = new Float32Array(n);
    const ground = (x, y) => { const k = cellAt(x, y); return k < 0 || land[k] < 128 ? 0 : elev[k]; };
    let far = 0;
    for (let i = 0; i < n; i++) {
      const w = wide ? wide[Math.min(m - 1, Math.round(i / (n - 1) * (m - 1)))] : r.width, q = of[i], far0 = V.side + V.per * w;
      half[i] = w / 2 + V.floor;
      cut[i] = dug[q];
      if (widen) {
        const a = Math.max(0, i - 1), z = Math.min(n - 1, i + 1), tx = p[2 * z] - p[2 * a], ty = p[2 * z + 1] - p[2 * a + 1], L = Math.hypot(tx, ty) || 1;
        for (const out of [1, 1.75, 2.5, 3.5]) {
          const X = half[i] + far0 * out, nx = -ty / L * X, ny = tx / L * X;
          const banks = Math.min(ground(p[2 * i] + nx, p[2 * i + 1] + ny), ground(p[2 * i] - nx, p[2 * i + 1] - ny)) - bed[q];
          if (banks > cut[i]) cut[i] = banks;
        }
      }
      const u = Math.min(1, cut[i] / V.steep[1]);
      side[i] = far0 + V.steep[0] * u * u * (3 - 2 * u) + V.deep * cut[i];
      if (cut[i] >= 1) far = Math.max(far, half[i] + side[i]);
    }
    if (far) {
      // The cells within reach of the river.
      const R = Math.ceil(far / c) + 1;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) { x0 = Math.min(x0, p[2 * i]); x1 = Math.max(x1, p[2 * i]); y0 = Math.min(y0, p[2 * i + 1]); y1 = Math.max(y1, p[2 * i + 1]); }
      const i0 = clamp(Math.floor(x0 / c) - R, 0, gw - 1), i1 = clamp(Math.floor(x1 / c) + R, 0, gw - 1);
      const j0 = clamp(Math.floor(y0 / c) - R, 0, gh - 1), j1 = clamp(Math.floor(y1 / c) + R, 0, gh - 1), w = i1 - i0 + 1, h = j1 - j0 + 1;
      // What is taken off every cell (off: the most that any point of the river takes off it), and how high the bed
      // lies at the point of the river nearest to it (beside: under that it is not brought; dist: how far that is).
      const off = new Float32Array(w * h), beside = new Float32Array(w * h), dist = new Float32Array(w * h).fill(Infinity);
      for (let i = 0; i < n; i++) {
        const x = p[2 * i], y = p[2 * i + 1], bd = bed[of[i]], D = cut[i], reach = D >= 1 ? half[i] + side[i] : 0;
        const rim = bd + D, own0 = V.keep[0] * D + V.keep[1], fade = Math.max(V.keep[3], V.keep[2] * D);
        const c0 = Math.max(i0, Math.floor((x - far) / c)), c1 = Math.min(i1, Math.floor((x + far) / c));
        const d0 = Math.max(j0, Math.floor((y - far) / c)), d1 = Math.min(j1, Math.floor((y + far) / c));
        for (let cj = d0; cj <= d1; cj++) for (let ci = c0; ci <= c1; ci++) {
          const q = (cj - j0) * w + ci - i0, d = Math.hypot((ci + 0.5) * c - x, (cj + 0.5) * c - y);
          if (d < dist[q]) { dist[q] = d; beside[q] = bd; }
          if (d >= reach) continue;
          const k = cj * gw + ci;
          if (land[k] < 128) continue;
          const old = elev[k], t = (d - half[i]) / side[i], f = t <= 0 ? 1 : (1 - t * t) * (1 - t * t);
          let take = old - (bd + D * (1 - f)); // (down to the valley's shape, at the most)
          if (take <= off[q]) continue;
          const u = clamp((old - rim - own0) / fade, 0, 1);
          take = Math.min(take, D * f * (1 - u * u * (3 - 2 * u)));
          if (take > off[q]) off[q] = take;
        }
      }
      for (let q = 0; q < w * h; q++) {
        if (!(off[q] > 0)) continue;
        const k = (((q / w) | 0) + j0) * gw + q % w + i0;
        if (!own.has(k)) lower(k, Math.ceil(Math.max(elev[k] - off[q], Math.min(elev[k], beside[q]))));
      }
    }
    for (const [k, v] of own) if (land[k] >= 128) lower(k, Math.ceil(v));
    return a1 < 0 ? null : { cut: most, box: [a0, b0, a1, b1] };
  }
  // Has rivers cut their valleys: these, and after them every river whose course runs through ground one of them has
  // just lowered (where two rivers meet, both run on at the lower bed). widen: see carveRiver. Returns the most that
  // a river cut down, in metres (0 where nothing was lowered). The heights are changed in place: it is for the
  // caller to say so (changed, touched).
  function carveRivers(list, widen = false) {
    if (!list.length) return 0;
    const c = S.cell, widths = Build.riverWidths(S, waters()), todo = list.slice(), times = new Map();
    let most = 0, any = false;
    while (todo.length) {
      const r = todo.shift(), t = times.get(r.id) || 0;
      if (t >= 4 || !S.rivers.includes(r)) continue;
      times.set(r.id, t + 1);
      const res = carveRiver(r, widths, widen && !t && list.includes(r));
      if (!res) continue;
      any = true; most = Math.max(most, res.cut);
      if (res.cut < 1) continue; // (ground brought to whole metres along the river is no valley: nothing else runs lower for it)
      for (const o of S.rivers) if (o !== r && !todo.includes(o) && inBox(o.pts, res.box, c)) todo.push(o);
    }
    if (any) aux.heights = null;
    return any ? Math.max(most, 0.001) : 0;
  }
  // The same, as a change to the map: the land is built anew where anything was cut.
  function riversCut(list, widen = false) {
    const cut = carveRivers(list, widen);
    if (cut) { changed('elev'); touched('ter'); }
    return cut;
  }
  // A river made wider lies in a broader valley: it is cut a moment after its Size was last changed (not at every
  // step of the slider), and only where the river has become wider than its valley was cut for (was: its Size
  // before the change). A river made narrower keeps the valley it has.
  let widenTimer = 0;
  const cutFor = new WeakMap();
  function widenSoon(r, was) {
    if (!cutFor.has(r)) cutFor.set(r, was);
    clearTimeout(widenTimer);
    widenTimer = setTimeout(() => {
      if (!S.rivers.includes(r) || !(r.width > cutFor.get(r))) return;
      cutFor.set(r, r.width);
      riversCut([r], true);
    }, 350);
  }
  // How far a river falls from its source to its end, in metres (the sea lies at 0, a lake at the height of its shore).
  function riverFall(r) {
    const g = heights().ground, a = cellAt(r.pts[0], r.pts[1]), b = cellAt(r.pts[r.pts.length - 2], r.pts[r.pts.length - 1]);
    return a < 0 || b < 0 ? 0 : Math.max(0, g[a] - g[b]);
  }
  // Does a line run through a box of cells ([i0, j0, i1, j1], and a cell more to every side)?
  function inBox(pts, box, c) {
    const x0 = (box[0] - 1) * c, y0 = (box[1] - 1) * c, x1 = (box[2] + 2) * c, y1 = (box[3] + 2) * c;
    for (let i = 0; i < pts.length; i += 2) if (pts[i] >= x0 && pts[i] <= x1 && pts[i + 1] >= y0 && pts[i + 1] <= y1) return true;
    return false;
  }

  // ---------- roads ----------
  // Road-building cost per grid node (8 map units). Terrain sets the base cost; land near water or mountains
  // costs extra (roads keep a clearance); gentle noise makes routes bend organically. Narrow water can be bridged
  // and mountain ridges tunnelled, each with a one-off construction cost, so they only win over long detours.
  // plains, forest, pines, (mountains: see TUNNEL), hills, desert, swamp
  const ROAD_TER = [1, 1.6, 1.8, 0, 2.6, 1.6, 4.5];
  // times the terrain cost inside each biome: none, jungle, tundra, glacier, mushrooms, blessed, cursed, ashlands
  const ROAD_BIO = [1, 2, 1.1, 3.5, 1.3, 0.9, 2.4, 3];
  const BRIDGE = { perNode: 3, once: 6, maxDepth: 3.5 };    // max ~50 units of open water; worth ~20% detour
  const SPAN = { perNode: 3, once: 10, nodes: 10 };         // a bridge over a ravine: up to 10 nodes from rim to rim (how far, by the road: Build.RAVINE.reach)
  const TUNNEL = { perNode: 12, once: 55, maxDepth: 6.5 };  // max ~100 units of mountain; only beats very long detours
  // Height costs a road by what it has to climb. A road has a height of its own, which it keeps from node to node
  // for as long as the ground lets it (see roadCost: at every node it may lie anywhere between the lowest and the
  // highest ground there). Where it must rise or fall, the step costs by how far, in metres to the map unit along
  // the step: CLIMB.per for each, and beyond CLIMB.easy more again by the square of what it is steeper (so a road
  // slants up a slope rather than go straight up it), CLIMB.most at the most. A road that keeps its height pays
  // nothing for that, however steep the ground beside it: it may run along a slope, tracing the lie of the land,
  // and goes round a hill rather than over it.
  const CLIMB = { per: 0.1, easy: 6, more: 0.025, most: 14 };
  // The lines of the cliffs as the land now lies (kept until it changes): no road may cross one.
  const cliffLines = () => (aux.cliffLines && aux.cliffLines.ver === aux.landVer ? aux.cliffLines : (aux.cliffLines = { ver: aux.landVer, list: Build.cliffs(S, heights(), waters()) })).list;
  function roadCost() {
    if (aux.roadCost) return aux.roadCost;
    const st = 2, w = Math.ceil(S.gw / st), h = Math.ceil(S.gh / st), cs = st * CELL, N = w * h;
    const cls = new Uint8Array(N), tr = new Uint8Array(N), bi = new Uint8Array(N);
    // A cliff cannot be climbed at all: its nodes are closed to roads (brink 1).
    const brink = new Uint8Array(N), { ground: el, H: high, zone } = heights();
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const ci = Math.min(S.gw - 1, i * st + 1), cj = Math.min(S.gh - 1, j * st + 1), k = cj * S.gw + ci, n = j * w + i;
      cls[n] = S.land[k] < 128 ? 1 : S.ter[k] === 3 ? 2 : 0;
      tr[n] = S.ter[k]; bi[n] = S.bio[k];
      // A node is mountain if any of its cells is: thin spurs of a range must not slip between samples. And it is
      // closed if a cliff runs through any of them (under the mountains too: no tunnel climbs a cliff).
      if (cls[n] !== 1) for (let dj = 0; dj < st; dj++) for (let di = 0; di < st; di++) {
        const kk = Math.min(S.gh - 1, j * st + dj) * S.gw + Math.min(S.gw - 1, i * st + di);
        if (S.land[kk] < 128) continue;
        if (S.ter[kk] === 3) cls[n] = 2;
        if (zone && zone[kk]) brink[n] = 1;
      }
    }
    // The cliffs as they are drawn close the nodes they run through as well (a drawn line has no gaps), and mark the
    // cells no road may be smoothed across (wall).
    let wall = null;
    if (zone) {
      wall = new Uint8Array(S.gw * S.gh);
      for (let k = 0; k < wall.length; k++) if (zone[k]) wall[k] = 1;
      const mark = (i, j) => { if (i >= 0 && j >= 0 && i < S.gw && j < S.gh) { wall[j * S.gw + i] = 1; brink[(j >> 1) * w + (i >> 1)] = 1; } };
      for (const cl of cliffLines()) {
        const p = Geo.resample(cl.closed ? cl.pts.concat(cl.pts[0], cl.pts[1]) : cl.pts, 1.5);
        let pi = -1, pj = -1;
        for (let q = 0; q < p.length; q += 2) {
          const i = Math.floor(p[q] / CELL), j = Math.floor(p[q + 1] / CELL);
          if (pi >= 0 && i !== pi && j !== pj) mark(i, pj); // (no slipping through slantwise)
          mark(i, j); pi = i; pj = j;
        }
      }
    }
    // Close slits between mountains (up to 2 nodes, ~16 units): drawn peaks overlap there, so they are
    // no way through — the road tunnels or goes around.
    {
      const m = cls.map(v => (v === 2 ? 1 : 0)), dil = Geo.chamfer(m, w, h);
      const out = Geo.chamfer(dil.map(d => (d > 1.5 ? 1 : 0)), w, h);
      for (let n = 0; n < N; n++) if (cls[n] === 0 && out[n] > 1.5) cls[n] = 2;
    }
    // How high a road may lie at every node: anywhere between the lowest and the highest ground of the node's own
    // cells and the ring of cells round them (a road is not held to the middle of its node: on a slope it can keep
    // its height by keeping to one side). Zlo, Zhi: of the ground, for the nodes a road runs on in the open (a
    // tunnel runs level: the mountain above it is no climb). ZloH, ZhiH: with the hills and mountains painted on
    // the ground, for a pass over a range.
    const Zlo = new Float32Array(N).fill(NaN), Zhi = new Float32Array(N).fill(NaN), ZloH = new Float32Array(N).fill(NaN), ZhiH = new Float32Array(N).fill(NaN);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const n = j * w + i;
      if (cls[n] === 1) continue;
      let lo = Infinity, hi = -Infinity, loH = Infinity, hiH = -Infinity;
      for (let cj = j * st - 1; cj <= j * st + st; cj++) for (let ci = i * st - 1; ci <= i * st + st; ci++) {
        if (ci < 0 || cj < 0 || ci >= S.gw || cj >= S.gh) continue;
        const kk = cj * S.gw + ci;
        if (S.land[kk] < 128 || (wall && wall[kk])) continue;
        if (el[kk] < lo) lo = el[kk];
        if (el[kk] > hi) hi = el[kk];
        if (high[kk] < loH) loH = high[kk];
        if (high[kk] > hiH) hiH = high[kk];
      }
      if (hi < lo) continue;
      ZloH[n] = loH; ZhiH[n] = hiH;
      if (cls[n] === 0) { Zlo[n] = lo; Zhi[n] = hi; }
    }
    // Ravines: a road may cross one on a bridge (see Build.ravineSpans). From a node at the rim of a cliff a way
    // leads straight across, east or south, to the first node on the far side that lies about as high, wherever
    // the line between the two is one a bridge can be built on. It costs more than as much road (SPAN).
    const jumps = new Map();
    if (wall) {
      const rim = n => cls[n] === 0 && brink[n] !== 1 && Zlo[n] === Zlo[n];
      const join = (a, b, len, span) => { for (const [n, m] of [[a, b], [b, a]]) { if (!jumps.has(n)) jumps.set(n, []); jumps.get(n).push({ m, len, span, cost: SPAN.once + SPAN.perNode * len }); } };
      for (let j = 2; j < h - 2; j++) for (let i = 2; i < w - 2; i++) {
        const a = j * w + i;
        if (!rim(a)) continue;
        for (const [dx, dy] of [[1, 0], [0, 1]]) {
          if (cls[a + dx + dy * w] !== 0 || brink[a + dx + dy * w] !== 1) continue;
          for (let m = 2; m <= SPAN.nodes; m++) {
            const x = i + dx * m, y = j + dy * m, b = y * w + x;
            if (x >= w - 2 || y >= h - 2 || cls[b] !== 0) break;
            if (!rim(b)) continue;
            const line = [(i + 0.5) * cs, (j + 0.5) * cs, (x + 0.5) * cs, (y + 0.5) * cs];
            // (span: how far the bridge reaches, which says what roads can build it)
            const sp = overCliff({ wall }, line) ? [] : Build.ravineSpans(S, el, wall, Geo.resample(line, 1.5));
            if (sp.length === 1) { join(a, b, m, (sp[0][1] - sp[0][0]) * 1.5); break; }
          }
        }
      }
    }
    const depth = Geo.chamfer(cls.map(v => (v === 0 ? 1 : 0)), w, h);  // how far into water / mountains
    const clear = Geo.chamfer(cls.map(v => (v !== 0 ? 1 : 0)), w, h);  // how far from the nearest obstacle
    // Distance to the drawn mountains: peaks rise above their base, so the node north of a mountain counts too.
    const mDist = Geo.chamfer(cls.map((v, n) => (v === 2 || (n + w < N && cls[n + w] === 2) ? 1 : 0)), w, h);
    const nz = Noise.perlin(((S.settings.seed | 0) ^ 0x2a) >>> 0);
    const C = new Float32Array(N), E = new Float32Array(N);
    for (let n = 0; n < N; n++) {
      const x = (n % w + 0.5) * cs, y = (Math.floor(n / w) + 0.5) * cs;
      if (cls[n] === 1) { C[n] = depth[n] <= BRIDGE.maxDepth ? BRIDGE.perNode : Infinity; E[n] = BRIDGE.once; continue; }
      // No tunnels through volcanoes: roads go around the ashland peaks.
      if (brink[n]) { C[n] = Infinity; if (cls[n] === 2) E[n] = TUNNEL.once; continue; }
      if (cls[n] === 2) { C[n] = depth[n] <= TUNNEL.maxDepth && bi[n] !== BIO.ashlands ? TUNNEL.perNode : Infinity; E[n] = TUNNEL.once; continue; }
      let c = ROAD_TER[tr[n]] * ROAD_BIO[bi[n]];
      if (clear[n] < 4) c += 2.4 * Math.pow(1 - clear[n] / 4, 1.5);
      // Squeezing along the foot of a range (or through a narrow gap) costs nearly as much as the mountains.
      if (mDist[n] < 3) c += 7 * Math.pow(Math.min(1, (3 - mDist[n]) / 2), 1.5);
      c *= clamp(1 + 0.5 * Noise.fbm(nz, x / 240, y / 240, 2), 0.7, 1.6);
      C[n] = c;
    }
    const climbCost = (dz, len) => { const g = dz / (len * cs), x = g - CLIMB.easy; return len * Math.min(CLIMB.most, g * CLIMB.per + (x > 0 ? x * x * CLIMB.more : 0)); };
    // A road keeps a little off the brink and the foot of a cliff, rather than running along it.
    for (let n = 0; n < N; n++) {
      if (brink[n] !== 1) continue;
      const x = n % w, y = (n / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy, m = yy * w + xx;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h || brink[m] || !isFinite(C[m])) continue;
        C[m] += 2.5; brink[m] = 2;
      }
    }
    // Keep routes off the map edge.
    for (let n = 0; n < N; n++) { const x = n % w, y = (n / w) | 0; if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) C[n] = Infinity; }
    const flag = new Uint8Array(w * h);
    const node = (x, y) => clamp(Math.floor(y / cs), 0, h - 1) * w + clamp(Math.floor(x / cs), 0, w - 1);
    for (const r of S.rivers) {
      const p = Geo.resample(r.pts, cs * 0.5);
      for (let i = 0; i < p.length; i += 2) { const n = node(p[i], p[i + 1]); if (!(flag[n] & 1) && isFinite(C[n])) { C[n] += 3; flag[n] |= 1; } }
    }
    // The same field without the road network, for judging whether joining it is a worthwhile detour.
    const C0 = C.slice(), E0 = E.slice();
    const onRoad = [];
    for (const r of S.roads) {
      if (r.style === 'sea') continue;
      const p = Geo.resample(r.pts, cs * 0.5);
      for (let i = 0; i < p.length; i += 2) { const n = node(p[i], p[i + 1]); if (!(flag[n] & 2) && isFinite(C[n])) { C[n] *= 0.25; E[n] = 0; flag[n] |= 2; onRoad.push(n); } }
    }
    // Road shoulders cost extra, so a new route either joins an existing road or keeps well clear of it.
    for (const n of onRoad) {
      const x = n % w, y = (n / w) | 0;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const m = yy * w + xx;
        if (flag[m] & 6 || !isFinite(C[m])) continue;
        C[m] *= 1.8; flag[m] |= 4;
      }
    }
    // Crossing a border costs as much as a long stretch of road (also along existing roads), so a road stays in
    // its own realm unless its destination lies across the border or going around would be a very long way.
    if (S.borders.length) {
      const bp = new Float32Array(N);
      const mark = (x, y, pen) => { if (x >= 0 && y >= 0 && x < w && y < h && bp[y * w + x] < pen) bp[y * w + x] = pen; };
      for (const b of S.borders) {
        const pen = BORDER_TOLL[b.kind] || BORDER_TOLL.realm, p = Geo.resample(b.pts, cs * 0.25);
        let px = -1, py = -1;
        for (let i = 0; i < p.length; i += 2) {
          const x = Math.floor(p[i] / cs), y = Math.floor(p[i + 1] / cs);
          if (px >= 0 && x !== px && y !== py) mark(x, py, pen); // 4-connected: no slipping through diagonally
          mark(x, y, pen); px = x; py = y;
        }
      }
      // A narrow shoulder along each border: roads don't graze or run along it; they cross it or keep clear.
      const sh = new Uint8Array(N);
      for (let n = 0; n < N; n++) {
        if (!bp[n]) continue;
        const x = n % w, y = (n / w) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < w && yy < h && !bp[yy * w + xx]) sh[yy * w + xx] = 1;
        }
      }
      for (let n = 0; n < N; n++) {
        const add = bp[n] || (sh[n] ? 2 : 0);
        if (add) { if (isFinite(C[n])) C[n] += add; if (isFinite(C0[n])) C0[n] += add; }
      }
    }
    return (aux.roadCost = { C, E, C0, E0, K: cls, w, h, cs, node, hasRoads: onRoad.length > 0, cliff: brink, wall, jumps: jumps.size ? jumps : null, climb: { lo: Zlo, hi: Zhi, cost: climbCost }, climbPass: { lo: ZloH, hi: ZhiH, cost: climbCost } });
  }

  const DETOUR_MAX = 1.4; // following existing roads may make a trip at most ~40% longer
  const pathLen = (path, w) => {
    let L = 0;
    for (let i = 1; i < path.length; i++) L += Math.hypot(path[i] % w - path[i - 1] % w, ((path[i] / w) | 0) - ((path[i - 1] / w) | 0));
    return L;
  };

  // Does a line run over a cliff (through a cell one of them lies in)? Its first `spare` units and its last
  // `spareEnd` do not count: see endSpare.
  // size: of the road (it says how far a bridge of its may reach); none given: the greatest there is.
  function overCliff(R, p, spare = 0, spareEnd = spare, size = 5) {
    if (!R.wall) return false;
    // (Over a ravine it runs on a bridge: that is no cliff it climbs.)
    const q = Geo.resample(p, 1.5), n = q.length / 2, sp = Build.ravineSpans(S, heights().ground, R.wall, q, Build.RAVINE.reach[size]);
    for (let i = Math.ceil(spare / 1.5), s = 0; i < n - Math.ceil(spareEnd / 1.5); i++) {
      while (s < sp.length && i > sp[s][1]) s++;
      if (s < sp.length && i >= sp[s][0]) continue;
      const k = cellAt(q[2 * i], q[2 * i + 1]);
      if (k >= 0 && R.wall[k]) return true;
    }
    return false;
  }
  // A place may stand right on a cliff, at its edge: a road that ends there has to cross those last few units of it.
  // (A road that ends beside a cliff does not: it comes to its end from that side.)
  const endSpare = (R, x, y) => { const k = cellAt(x, y); return k >= 0 && R.wall && R.wall[k] ? 8 : 0; };
  // The cost field of a road that climbs over the mountains where it cannot tunnel: a pass. (Not over a cliff.)
  function passCost(R) {
    if (!R.pass) { R.pass = R.C.slice(); for (let n = 0; n < R.pass.length; n++) if (R.K[n] === 2 && R.cliff[n] !== 1) R.pass[n] = 9; }
    return R.pass;
  }
  // The land as roads can get about it: every node a road may be on has the number of the stretch of land it lies
  // in, and no road leads from one stretch to another (-1: no road may be there). Stepped as Geo.astar steps.
  function roadLands(R) {
    if (R.lands) return R.lands;
    const P = passCost(R), { w, h } = R, lands = new Int32Array(w * h).fill(-1);
    for (let s = 0, count = 0; s < lands.length; s++) {
      if (lands[s] >= 0 || !isFinite(P[s])) continue;
      const todo = [s];
      lands[s] = count;
      while (todo.length) {
        const n = todo.pop(), x = n % w, y = (n / w) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy, m = ny * w + nx;
          if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= w || ny >= h || lands[m] >= 0 || !isFinite(P[m])) continue;
          if (dx && dy && !isFinite(P[y * w + nx]) && !isFinite(P[ny * w + x])) continue;
          lands[m] = count; todo.push(m);
        }
        if (R.jumps && R.jumps.has(n)) for (const e of R.jumps.get(n)) if (lands[e.m] < 0 && isFinite(P[e.m])) { lands[e.m] = count; todo.push(e.m); }
      }
      count++;
    }
    return (R.lands = lands);
  }
  // The nodes a route to or from a point may start at ({ n, d: how far it is }, the nearest first). A point beside
  // a cliff lies in a node that is closed to roads: then it is the nearest open node that can be reached from the
  // point without crossing the cliff, which lies on the point's own side of it. A point right on a cliff (a place
  // that stands at its edge) can be come to from above and from below: it has such a node on either side (one for
  // every group of open nodes close by that hang together).
  function openNodes(R, x, y) {
    const n = R.node(x, y);
    if (R.cliff[n] !== 1) return [{ n, d: 0 }];
    const nx = n % R.w - 3, ny = ((n / R.w) | 0) - 3, W = 7, group = new Int8Array(W * W).fill(-1), spare = endSpare(R, x, y), best = [];
    const open = (i, j) => { const mx = nx + i, my = ny + j, m = my * R.w + mx; return i >= 0 && j >= 0 && i < W && j < W && mx >= 0 && my >= 0 && mx < R.w && my < R.h && R.cliff[m] !== 1 && isFinite(R.C[m]); };
    for (let q = 0; q < W * W; q++) {
      if (group[q] >= 0 || !open(q % W, (q / W) | 0)) continue;
      const todo = [q];
      group[q] = best.length;
      while (todo.length) {
        const c = todo.pop(), ci = c % W, cj = (c / W) | 0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          const e = (cj + dj) * W + ci + di;
          if ((!di && !dj) || !open(ci + di, cj + dj) || group[e] >= 0 || (di && dj && !open(ci + di, cj) && !open(ci, cj + dj))) continue;
          group[e] = best.length; todo.push(e);
        }
      }
      best.push(null);
    }
    for (let q = 0; q < W * W; q++) {
      if (group[q] < 0) continue;
      const mx = nx + q % W, my = ny + ((q / W) | 0), cx = (mx + 0.5) * R.cs, cy = (my + 0.5) * R.cs, d = Math.hypot(cx - x, cy - y), b = best[group[q]];
      if ((!b || d < b.d) && !overCliff(R, [x, y, cx, cy], spare, 0)) best[group[q]] = { n: my * R.w + mx, d };
    }
    const out = best.filter(Boolean).sort((a, b) => a.d - b.d);
    return out.length ? out : [{ n, d: 0 }];
  }
  // The way from one node to another: { path, tunnel: it digs through a mountain, pass: it climbs over a range that
  // is too thick to tunnel }, or null where there is none.
  // (z0: how high the ground lies where the road sets out, and zh that with what is painted on it, for a pass)
  // size: of the road, which says what ravines it can bridge.
  function pathBetween(R, s, g, z0, zh, size = 3) {
    const climb = Object.assign({}, R.climb, { z0 }), J = jumpsFor(R, size);
    let path = Geo.astar(R.C, R.w, R.h, s, g, R.K, R.E, 0.3, climb, J);
    if (path && R.hasRoads) {
      // Joining the road network is fine when it lies on the way; a big detour gets a dedicated road instead.
      const direct = Geo.astar(R.C0, R.w, R.h, s, g, R.K, R.E0, 0.3, climb, J);
      if (direct && pathLen(path, R.w) > pathLen(direct, R.w) * DETOUR_MAX + 6) path = direct;
    }
    if (path) return { path, tunnel: path.some(n => R.K[n] === 2), pass: false };
    path = Geo.astar(passCost(R), R.w, R.h, s, g, null, null, 0.3, Object.assign({}, R.climbPass, { z0: zh }), J);
    return path ? { path, tunnel: false, pass: true } : null;
  }

  // Returns smoothed points; pts.tunnel is true when the route digs through a mountain.
  // If no route exists (range too thick to tunnel), the road climbs over it as a mountain pass. No road climbs a
  // cliff: it goes round, however far that is. Where cliffs bar every way there is no route, and route.barred says
  // that this is why.
  // The ways over ravines that a road of a size can take: those its bridge reaches across.
  function jumpsFor(R, size) {
    if (!R.jumps) return null;
    const by = R.jumpsBy || (R.jumpsBy = {});
    if (by[size] === undefined) {
      const reach = Build.RAVINE.reach[size], J = new Map();
      for (const [n, list] of R.jumps) { const fit = list.filter(e => e.span <= reach); if (fit.length) J.set(n, fit); }
      by[size] = J.size ? J : null;
    }
    return by[size];
  }
  function route(ax, ay, bx, by, size = 3) {
    const R = roadCost(), A = openNodes(R, ax, ay), B = openNodes(R, bx, by);
    route.barred = false;
    // (An end that can be come to from either side of a cliff is come to by the shorter way.)
    const k0 = cellAt(ax, ay), Ht = heights();
    let found = null;
    for (const a of A) for (const b of B) {
      if (a.n === b.n) return [ax, ay, bx, by];
      if (A.length * B.length > 1) { const lands = roadLands(R); if (lands[a.n] >= 0 && lands[b.n] >= 0 && lands[a.n] !== lands[b.n]) continue; } // (no road leads there)
      const way = pathBetween(R, a.n, b.n, k0 >= 0 ? Ht.ground[k0] : null, k0 >= 0 ? Ht.H[k0] : null, size);
      if (!way) continue;
      way.len = pathLen(way.path, R.w) + (a.d + b.d) / R.cs;
      if (!found || way.len < found.len) found = way;
    }
    if (!found) {
      // (Is it the cliffs that bar the way? Then there would be one, were they open ground.)
      if (R.wall) route.barred = !!Geo.astar(passCost(R).map((c, n) => (R.cliff[n] === 1 && R.K[n] !== 1 ? 3 : c)), R.w, R.h, A[0].n, B[0].n);
      return null;
    }
    const { path, tunnel, pass } = found;
    const raw = [ax, ay];
    for (let q = path[0] === R.node(ax, ay) ? 1 : 0; q < path.length - (path[path.length - 1] === R.node(bx, by) ? 1 : 0); q++) raw.push((path[q] % R.w + 0.5) * R.cs, (Math.floor(path[q] / R.w) + 0.5) * R.cs);
    raw.push(bx, by);
    // The line is smoothed as far as it can be without cutting across a cliff it was led round.
    let pts = null;
    for (const [slack, rounds] of [[1.1, 4], [0.45, 3], [0, 2]]) {
      pts = Geo.chaikinOpen(slack ? Geo.rdp(raw, R.cs * slack) : raw, rounds);
      if (!overCliff(R, pts, endSpare(R, ax, ay), endSpare(R, bx, by), size)) break;
    }
    const even = graded(pts, R, tunnel, pass);
    if (even !== pts && !overCliff(R, even, endSpare(R, ax, ay), endSpare(R, bx, by), size)) pts = even;
    pts = roundPts(switchbacks(pts, R, tunnel, pass));
    pts.tunnel = tunnel;
    return pts;
  }

  // How high a routed line lies, point by point (p: the line with a point every 2 units). A road is not bound to
  // the very line it was routed on: it has some play to either side (GRADE.play units, no further than a cliff or
  // the water), and on a slope that play lets it keep its height. lo, hi: the lowest and the highest ground within
  // that play at every point (side: the ground at each of the seven places looked at across the line there, NaN
  // where one is shut off; nx, ny: the way across). h: the road's own height, as level as its play lets it be
  // (followed from either end of the line; the mean of the two): what the road cannot help climbing is in it, and
  // nothing else. shut: where the line is not on open land (over water, or in a tunnel).
  // pass: for a pass over a range the hills and mountains painted on the ground count as ground.
  const GRADE = { play: 8, least: 40, ends: 10 };
  function roadProfile(p, R, tunnel, pass) {
    const Ht = heights(), H = pass ? Ht.H : Ht.ground, { gw, gh, cell: c } = S, n = p.length / 2;
    const at = (x, y) => {
      const u = clamp(x / c - 0.5, 0, gw - 1.001), v = clamp(y / c - 0.5, 0, gh - 1.001), i = u | 0, j = v | 0, fx = u - i, fy = v - j, k = j * gw + i;
      return (H[k] * (1 - fx) + H[k + 1] * fx) * (1 - fy) + (H[k + gw] * (1 - fx) + H[k + gw + 1] * fx) * fy;
    };
    const open = (x, y) => { const k = cellAt(x, y); return k >= 0 && S.land[k] >= 128 && !(R.wall && R.wall[k]); };
    const lo = new Float32Array(n), hi = new Float32Array(n), h = new Float32Array(n), shut = new Uint8Array(n);
    const side = new Float32Array(7 * n).fill(NaN), nx = new Float32Array(n), ny = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = p[2 * i], y = p[2 * i + 1], k = cellAt(x, y);
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), tx = p[2 * b] - p[2 * a], ty = p[2 * b + 1] - p[2 * a + 1], T = Math.hypot(tx, ty) || 1;
      nx[i] = -ty / T; ny[i] = tx / T;
      lo[i] = hi[i] = side[7 * i + 3] = at(x, y);
      if (k < 0 || S.land[k] < 128 || (tunnel && S.ter[k] === TER.mountains)) { shut[i] = 1; continue; }
      for (const way of [-1, 1]) for (let q = 1; q <= 3; q++) {
        const d = way * q * GRADE.play / 3, qx = x + nx[i] * d, qy = y + ny[i] * d;
        if (!open(qx, qy)) break;
        const v = side[7 * i + 3 + way * q] = at(qx, qy);
        if (v < lo[i]) lo[i] = v; else if (v > hi[i]) hi[i] = v;
      }
    }
    // On a bridge over a ravine the road is level, whatever the ground does beneath it.
    if (R.wall) for (const [a, b] of Build.ravineSpans(S, Ht.ground, R.wall, p)) for (let i = a + 1; i < b; i++) { shut[i] = 1; lo[i] = -Infinity; hi[i] = Infinity; }
    for (let i = 0, f = side[3]; i < n; i++) h[i] = f = clamp(f, lo[i], hi[i]);
    for (let i = n - 1, f = side[7 * i + 3]; i >= 0; i--) { f = clamp(f, lo[i], hi[i]); h[i] = (h[i] + f) / 2; }
    return { n, lo, hi, h, shut, side, nx, ny, open };
  }

  // A road keeps its height where it can. On a slope it is laid along the lie of the land, tracing the line of
  // equal height it runs on, instead of wandering up and down across it as a line drawn from node to node does.
  // Every point of the routed line is moved to the side, within its play (see roadProfile), to where the ground is
  // as high as the road lies there; only where there is a slope to speak of (the ground within the play differs
  // by GRADE.least metres or more). How far the points are moved is evened out along the road, and falls to nothing
  // over the last GRADE.ends units before either end of it. Returns the line as it was where nothing was moved.
  function graded(pts, R, tunnel, pass) {
    const st = 2, p = Geo.resample(pts, st), n = p.length / 2, keep = GRADE.ends / st;
    if (n < 2 * keep + 2) return pts;
    const { lo, hi, h, shut, side, nx, ny } = roadProfile(p, R, tunnel, pass), step = GRADE.play / 3;
    let d = new Float32Array(n), any = false;
    for (let i = 1; i < n - 1; i++) {
      if (shut[i] || hi[i] - lo[i] < GRADE.least) continue;
      // (the place nearest to the line where the ground is as high as the road: between two of the places looked at)
      const v = q => side[7 * i + 3 + q] - h[i];
      let best = NaN;
      for (let q = -3; q < 3; q++) {
        const a = v(q), b = v(q + 1);
        if (a !== a || b !== b || a * b > 0) continue;
        const at = (q + (a === b ? 0.5 : a / (a - b))) * step;
        if (best !== best || Math.abs(at) < Math.abs(best)) best = at;
      }
      if (best === best && best !== 0) { d[i] = best; any = true; }
    }
    if (!any) return pts;
    for (let pass2 = 0; pass2 < 3; pass2++) {
      const e = d.slice();
      for (let i = 1; i < n - 1; i++) e[i] = shut[i] ? 0 : (d[i - 1] + 2 * d[i] + d[i + 1]) / 4;
      d = e;
    }
    const out = new Array(2 * n);
    for (let i = 0; i < n; i++) {
      const by = d[i] * Math.min(1, i / keep, (n - 1 - i) / keep);
      out[2 * i] = p[2 * i] + nx[i] * by; out[2 * i + 1] = p[2 * i + 1] + ny[i] * by;
    }
    return Geo.rdp(out, 0.25);
  }

  // Where a road has to gain or lose height sharply, it winds up or down in hairpin bends, as a pass road does:
  // where its own height changes by HAIRPIN.steep metres to the map unit or more along its course, taken over
  // HAIRPIN.over units of it. What counts is the height the road cannot help changing (see roadProfile). A road
  // that runs along a slope keeps its height, however steeply the ground rises beside it: it traces the lie of the
  // land, and does not wind.
  // For a pass over a range (pass) the mountains and hills painted on the ground count as well, so it winds up
  // them; for every other road only the ground itself does (a road keeps out of the mountains, or tunnels through
  // them). The road winds all the way up such a climb: as far on either side of its steepest part as it still rises
  // by HAIRPIN.ease. There it zigzags: in straight legs across its old course, each HAIRPIN.apart units further
  // along it than the last, that reach as far to either side as brings the climb down to HAIRPIN.climb metres to
  // the unit of road (HAIRPIN.least to HAIRPIN.most units) and turn back in a tight bend (rounded off within
  // HAIRPIN.turn units of the corner). A short climb is given room for HAIRPIN.legs legs. No leg leaves the land or
  // crosses a cliff: where one would, the road keeps its old course. The road's first and last HAIRPIN.ends units
  // stay as they are, and so does what runs in a tunnel or over water.
  const HAIRPIN = { steep: 12, ease: 5, over: 12, apart: 8, legs: 3, climb: 3, least: 8, most: 12, turn: 3, ends: 14 };
  function switchbacks(pts, R, tunnel, pass) {
    const st = 2, p = Geo.resample(pts, st), n = p.length / 2, win = Math.max(1, Math.round(HAIRPIN.over / st / 2)), keep = Math.ceil(HAIRPIN.ends / st);
    if (n < 2 * keep + 4) return pts;
    // (hot: 2 where the road climbs steeply, 1 where it still climbs, on from such a stretch)
    const { h, shut, open } = roadProfile(p, R, tunnel, pass), hot = new Uint8Array(n);
    let any = false;
    for (let i = keep; i < n - keep; i++) {
      if (shut[i]) continue;
      const a = i - win, b = i + win, rise = Math.abs(h[b] - h[a]) / ((b - a) * st);
      if (rise >= HAIRPIN.steep) { hot[i] = 2; any = true; } else if (rise >= HAIRPIN.ease) hot[i] = 1;
    }
    if (!any) return pts;
    // The steep stretches: those less than 8 units apart are one; each takes in the rest of its climb, a little
    // room at either end, and room for the legs of a zigzag — as far as the road is not shut there.
    const runs = [];
    for (let i = keep; i < n - keep; i++) {
      if (hot[i] < 2) continue;
      let j = i;
      while (j + 1 < n - keep && (hot[j + 1] > 1 || hot[j + 2] > 1 || hot[j + 3] > 1 || hot[j + 4] > 1)) j++;
      while (hot[j] < 2) j--;
      runs.push([i, j]);
      i = j;
    }
    const least = Math.ceil(HAIRPIN.legs * HAIRPIN.apart / st), stretches = [];
    for (const run of runs) {
      let [a, b] = run;
      while (a > keep && hot[a - 1]) a--;
      while (b < n - 1 - keep && hot[b + 1]) b++;
      a -= 2; b += 2;
      if (b - a < least) { const more = least - (b - a); a -= more >> 1; b += more - (more >> 1); }
      a = Math.max(keep, a); b = Math.min(n - 1 - keep, b);
      for (let i = run[0]; i >= a; i--) if (shut[i]) { a = i + 1; break; }
      for (let i = run[0]; i <= b; i++) if (shut[i]) { b = i - 1; break; }
      const last = stretches[stretches.length - 1];
      if (last && a <= last[1] + 2 && (a <= last[1] || !shut[last[1] + 1])) { last[0] = Math.min(last[0], a); last[1] = Math.max(last[1], b); } // (two that meet are one)
      else stretches.push([a, b]);
    }
    const ok = (x, y) => open(x, y) && R.cliff[R.node(x, y)] !== 1 && (pass || R.K[R.node(x, y)] !== 2);
    // (a line with its corners rounded off, within d of each)
    const rounded = (z, d) => {
      const o = [z[0], z[1]];
      for (let i = 2; i < z.length - 2; i += 2) {
        const ax = z[i - 2] - z[i], ay = z[i - 1] - z[i + 1], bx = z[i + 2] - z[i], by = z[i + 3] - z[i + 1];
        const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), e = Math.min(d, la * 0.45, lb * 0.45);
        if (!(e > 0.2)) { o.push(z[i], z[i + 1]); continue; }
        const x0 = z[i] + ax / la * e, y0 = z[i + 1] + ay / la * e, x1 = z[i] + bx / lb * e, y1 = z[i + 1] + by / lb * e;
        for (let q = 0; q <= 4; q++) { const u = q / 4, v = 1 - u; o.push(v * v * x0 + 2 * u * v * z[i] + u * u * x1, v * v * y0 + 2 * u * v * z[i + 1] + u * u * y1); }
      }
      o.push(z[z.length - 2], z[z.length - 1]);
      return o;
    };
    const out = [];
    let from = 0; // (the next point of the road as it was that is still to be put down)
    const lay = to => { for (; from < to; from++) out.push(p[2 * from], p[2 * from + 1]); };
    for (const [a, b] of stretches) {
      const L = (b - a) * st;
      if (L < 2.5 * HAIRPIN.apart || a - 1 < from) continue; // (no room for a zigzag)
      // (what the road climbs on the stretch, up and down taken together: a pass rises and falls again)
      let rise = 0;
      for (let i = a; i < b; i += 3) rise += Math.abs(h[Math.min(b, i + 3)] - h[i]);
      const legs = clamp(Math.round(L / HAIRPIN.apart), 3, 24), reach = clamp(rise / HAIRPIN.climb / (2 * legs), HAIRPIN.least, HAIRPIN.most);
      const side = Noise.hash2(Math.round(p[2 * a]), Math.round(p[2 * a + 1]), 17) < 0.5 ? 1 : -1;
      const bend = [p[2 * a - 2], p[2 * a - 1]];
      for (let e = 0; e <= legs; e++) {
        const f = a + (b - a) * e / legs, i = Math.min(n - 2, Math.floor(f)), t = f - i;
        const x = p[2 * i] + (p[2 * i + 2] - p[2 * i]) * t, y = p[2 * i + 1] + (p[2 * i + 3] - p[2 * i + 1]) * t;
        const i0 = Math.max(0, i - 2), i1 = Math.min(n - 1, i + 3), tx = p[2 * i1] - p[2 * i0], ty = p[2 * i1 + 1] - p[2 * i0 + 1], T = Math.hypot(tx, ty) || 1;
        let off = e === 0 || e === legs ? 0 : reach * side * (e % 2 ? 1 : -1);
        // (a bend keeps to land a road may be on: where it would not, it is drawn in)
        for (let tries = 0; off && tries < 3 && !ok(x - ty / T * off, y + tx / T * off); tries++) off = tries === 2 ? 0 : off / 2;
        bend.push(x - ty / T * off, y + tx / T * off);
      }
      bend.push(p[2 * b + 2], p[2 * b + 3]);
      const zig = rounded(bend, HAIRPIN.turn), q = Geo.resample(zig, 1.5);
      let clear = true;
      for (let i = 0; clear && i < q.length; i += 2) clear = open(q[i], q[i + 1]);
      if (!clear) continue;
      lay(a - 1);
      out.push(...zig);
      from = b + 2;
    }
    if (!from) return pts;
    lay(n);
    return Geo.rdp(out, 0.3);
  }

  function wiggleLine(ax, ay, bx, by) {
    const L = Math.hypot(bx - ax, by - ay), n = Math.max(2, Math.ceil(L / 25)), nz = Noise.perlin((Math.random() * 1e9) | 0);
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, f = Math.sin(Math.PI * t), d = Noise.fbm(nz, t * 3, 0.5, 2) * Math.min(18, L * 0.04) * f;
      out.push(ax + (bx - ax) * t - (by - ay) / L * d, ay + (by - ay) * t + (bx - ax) / L * d);
    }
    return roundPts(Geo.chaikinOpen(out, 2));
  }

  function crossesWater(ax, ay, bx, by) {
    const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / 6);
    for (let i = 1; i < n; i++) if (landAt(ax + (bx - ax) * i / n, ay + (by - ay) * i / n) < 128) return true;
    return false;
  }

  const BARRED = 'No road can get there: cliffs bar every way. Lower a stretch of them to a slope with the Elevation tool, and the road will find it.';
  // Returns how many stretches of road were added (0: it is there already), or null where cliffs bar every way.
  function addRoad(a, b, size, smart) {
    let pts = smart ? route(a.x, a.y, b.x, b.y, size) : null, st = size;
    if (!pts && smart && route.barred) { toast(BARRED); return null; }
    if (!pts) {
      pts = wiggleLine(a.x, a.y, b.x, b.y);
      if (smart && crossesWater(a.x, a.y, b.x, b.y)) { st = 'sea'; toast('No land route — drawn as a sea route'); }
    }
    const n = addRoadPieces(pts, a.id, b.id, st, smart, !!pts.tunnel);
    if (!n) toast('Already connected — that road exists');
    touched('obj');
    return n;
  }

  // Parts of a new road that don't already run along an existing road. They join the network at junctions,
  // so two roads are never drawn on top of each other.
  const FUSE_DIST = 14; // roads closer than this to an existing road are fused into it
  function splitAgainstRoads(pts, skipId) {
    const others = S.roads.filter(r => r.id !== skipId && r.style !== 'sea');
    const fused = new Map();
    if (!others.length) return { pieces: [{ pts, start: true, end: true }], fused };
    const rs = Geo.resample(pts, 3), n = rs.length / 2;
    const near = new Array(n);
    for (let i = 0; i < n; i++) {
      let best = null, bestR = null;
      for (const r of others) { const q = Geo.nearestOnPolyline(r.pts, rs[2 * i], rs[2 * i + 1]); if (q.d < FUSE_DIST && (!best || q.d < best.d)) { best = q; bestR = r; } }
      near[i] = best;
      if (bestR) fused.set(bestR.id, (fused.get(bestR.id) || 0) + 3);
    }
    const pieces = [];
    let cur = null;
    for (let i = 0; i < n; i++) {
      if (!near[i]) {
        if (!cur) { cur = { pts: [], start: i === 0, end: false }; if (i > 0) cur.pts.push(near[i - 1].x, near[i - 1].y); }
        cur.pts.push(rs[2 * i], rs[2 * i + 1]);
      } else if (cur) { cur.pts.push(near[i].x, near[i].y); pieces.push(cur); cur = null; }
    }
    if (cur) { cur.end = true; pieces.push(cur); }
    // Drop slivers, including short links between two fused stretches (they would only add crossroads).
    const keep = pieces.filter(pc => { const L = Geo.polyLength(pc.pts); return L > 14 && (pc.start || pc.end || L > 45); });
    return { pieces: keep.map(pc => ({ ...pc, pts: roundPts(Geo.rdp(pc.pts, 0.6)) })), fused };
  }

  // size: 1 (footpath) … 5 (paved merchant route), or 'sea'. A bigger road fused onto a smaller one upgrades it.
  // (Only where it lays a stretch of its own: one that runs along the roads there are all the way lays nothing and
  // changes nothing. Else Lay the roads raised a road it laid nothing beside, said it laid none, and Size every road
  // took the road back, round after round: T053.R03.)
  function addRoadPieces(pts, a, b, size, smart, tunnel = false) {
    const sea = size === 'sea';
    const sp = sea ? { pieces: [{ pts, start: true, end: true }], fused: new Map() } : splitAgainstRoads(pts);
    if (!sea && sp.pieces.length) for (const r of S.roads) if ((sp.fused.get(r.id) || 0) >= 60 && roadSize(r) < size) r.size = size;
    for (const pc of sp.pieces) S.roads.push({ id: nid(), a: pc.start ? a : null, b: pc.end ? b : null, pts: pc.pts, style: sea ? 'sea' : 'road', size: sea ? 3 : size, smart, tunnel });
    return sp.pieces.length;
  }

  function snapPoint(p) {
    const rc = Math.max(14, 16 / view.k);
    let best = null, bd = rc;
    for (const c of S.cities) { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; best = { x: c.x, y: c.y, id: c.id }; } }
    if (best) return best;
    const rr = Math.max(8, 10 / view.k);
    for (const r of S.roads) { const q = Geo.nearestOnPolyline(r.pts, p.x, p.y); if (q.d < rr) return { x: r1(q.x), y: r1(q.y), id: null }; }
    return { x: r1(p.x), y: r1(p.y), id: null };
  }

  function roadEnd(r, which) {
    const id = which === 'a' ? r.a : r.b, c = id != null && S.cities.find(c => c.id === id);
    if (c) return { x: c.x, y: c.y, id };
    const n = r.pts.length;
    return which === 'a' ? { x: r.pts[0], y: r.pts[1], id: null } : { x: r.pts[n - 2], y: r.pts[n - 1], id: null };
  }

  // Lays a road anew between its ends. Returns false where it could not be (cliffs bar every way: it stays as it is).
  // routed: only where a route is found for it (it stays as it is rather than be drawn as a plain line).
  function rerouteRoad(r, routed = false) {
    const A = roadEnd(r, 'a'), B = roadEnd(r, 'b'), found = r.smart && r.style !== 'sea' ? route(A.x, A.y, B.x, B.y, roadSize(r)) : null;
    if (!found && (routed || (r.smart && r.style !== 'sea' && route.barred))) return false;
    const pts = found || wiggleLine(A.x, A.y, B.x, B.y);
    const i = S.roads.indexOf(r);
    if (i < 0) return false;
    const pieces = r.style === 'sea' ? [{ pts, start: true, end: true }] : splitAgainstRoads(pts, r.id).pieces;
    S.roads.splice(i, 1);
    pieces.forEach((pc, k) => S.roads.push({ id: k === 0 ? r.id : nid(), a: pc.start ? r.a : null, b: pc.end ? r.b : null, pts: pc.pts, style: r.style, size: roadSize(r), smart: r.smart, tunnel: !!pts.tunnel }));
    return true;
  }
  // A road has been given another size: if it is a routed one that crosses a ravine wider than a bridge of its new
  // size reaches, it finds its way anew (and stays as it is where there is none).
  function roadSized(r) {
    if (!r.smart || r.style === 'sea') return;
    const R = roadCost();
    if (overCliff(R, r.pts, endSpare(R, r.pts[0], r.pts[1]), endSpare(R, r.pts[r.pts.length - 2], r.pts[r.pts.length - 1]), roadSize(r))) rerouteRoad(r, true);
  }
  // After the land has been reshaped within a box of cells: a routed road that runs through it, and now over a
  // cliff, finds its way anew, round the cliff (a road drawn by hand stays as it was drawn). One with no way round
  // stays as it is as well, and the map's maker is told so (once: stuckRoads are the roads that has been said of).
  // Returns whether any road was laid anew.
  const stuckRoads = new Set();
  function roadsOffCliffs(box) {
    const near = S.roads.filter(r => r.smart && r.style !== 'sea' && inBox(Geo.resample(r.pts, 8), box, S.cell));
    if (!near.length) return false;
    const R = roadCost();
    let any = false, stuck = false;
    for (const r of near) {
      if (!overCliff(R, r.pts, endSpare(R, r.pts[0], r.pts[1]), endSpare(R, r.pts[r.pts.length - 2], r.pts[r.pts.length - 1]), roadSize(r))) stuckRoads.delete(r.id);
      else if (rerouteRoad(r, true)) { any = true; stuckRoads.delete(r.id); }
      else if (!stuckRoads.has(r.id)) { stuckRoads.add(r.id); stuck = true; }
    }
    if (stuck) toast('A road here runs over a cliff, and there is no way round it: the road stays where it is. Lower a stretch of the cliff to a slope, and the road will find its way.');
    return any;
  }

  // ---------- borders ----------
  // A border is sketched as a rough line and settles into the landscape: along rivers first, then mountain crests,
  // cliffs and the edges of forests, hills and other terrain, then along biome edges. Elsewhere it wanders a little on its
  // own, like the borders of old Europe. It never cuts through a settlement, and its ends snap to the shore, the
  // map edge or another border.
  const BORDER_TOLL = { realm: 24, province: 8 };    // road-building cost of crossing, per road grid node (~8 units)
  const borderKeep = t => Settlements.radius(t) + 7;  // no border comes closer to a settlement's centre than this
  function cityCentre(t) {
    const I = G && G.cityInfo && G.cityInfo.get(t.id), sh = I && I.shift;
    return sh ? { x: t.x + sh[0], y: t.y + sh[1] } : { x: t.x, y: t.y };
  }

  // How much every cell invites a border (1 = neutral, lower = a natural line to follow).
  function borderField() {
    if (aux.borderField) return aux.borderField;
    const { gw, gh, land, ter, bio } = S, N = gw * gh, wb = waters().id, MT = TER.mountains;
    const bT = new Uint8Array(N), bM = new Uint8Array(N), bB = new Uint8Array(N), rv = new Uint8Array(N), flat = new Uint8Array(N), sea = new Uint8Array(N);
    const edge = (k, n) => {
      if (land[n] < 128) return;
      if (ter[n] !== ter[k]) { if (ter[k] === MT || ter[n] === MT) bM[k] = 1; else bT[k] = 1; }
      if (bio[n] !== bio[k]) bB[k] = 1;
    };
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      if (land[k] < 128) { flat[k] = 1; if (wb[k] === 1) sea[k] = 1; continue; }
      if (ter[k] !== MT) flat[k] = 1;
      if (i > 0) edge(k, k - 1);
      if (i < gw - 1) edge(k, k + 1);
      if (j > 0) edge(k, k - gw);
      if (j < gh - 1) edge(k, k + gw);
    }
    for (const r of S.rivers) {
      const p = Geo.resample(r.pts, 2);
      for (let i = 0; i < p.length; i += 2) { const k = cellAt(p[i], p[i + 1]); if (k >= 0) rv[k] = 1; }
    }
    const dR = Geo.chamfer(rv, gw, gh), dT = Geo.chamfer(bT, gw, gh), dM = Geo.chamfer(bM, gw, gh), dB = Geo.chamfer(bB, gw, gh);
    const deep = Geo.chamfer(flat, gw, gh), dSea = Geo.chamfer(sea, gw, gh);
    // Cliffs inland (a cliff along the shore is the coast itself).
    const zone = heights().zone, sd = waters().seaDist;
    let dC = null;
    if (zone) {
      const bC = new Uint8Array(N);
      for (let k = 0; k < N; k++) if (zone[k] && land[k] >= 128 && sd[k] > 3) bC[k] = 1;
      dC = Geo.chamfer(bC, gw, gh);
    }
    const feat = new Float32Array(N), near = d => Math.exp(-d * d / 1.8);
    for (let k = 0; k < N; k++) {
      // Rivers pull hardest, then terrain edges and cliffs, the foot of the mountains and biome edges.
      let f = Math.min(1 - 0.72 * near(dR[k]), 1 - 0.6 * near(dT[k]), 1 - 0.3 * near(dM[k]), 1 - 0.45 * near(dB[k]));
      if (dC) f = Math.min(f, 1 - 0.55 * near(dC[k]));
      // Inside a range, its crest (farthest from the range's edges) is the natural line.
      if (!flat[k]) f = Math.min(f, Math.max(0.32, 1.05 - 0.11 * deep[k]));
      feat[k] = f;
    }
    return (aux.borderField = { feat, sea, dSea });
  }

  // How far a border may stray from each point of its guide (samples g, 6 units apart): up to Rmax, but less where the
  // guide comes back near itself (a tight bend, two arms of a U, the far side of a loop), so the line can neither cut
  // across nor touch itself.
  function corridor(g, Rmax, loop) {
    const n = g.length / 2, s = new Float32Array(n), rad = new Float32Array(n);
    for (let i = 1; i < n; i++) s[i] = s[i - 1] + Math.hypot(g[2 * i] - g[2 * i - 2], g[2 * i + 1] - g[2 * i - 1]);
    const L = s[n - 1];
    for (let i = 0; i < n; i++) {
      let fold = Infinity;
      for (let j = 0; j < n; j++) {
        let ds = Math.abs(s[j] - s[i]);
        if (loop) ds = Math.min(ds, L - ds);
        const d = Math.hypot(g[2 * j] - g[2 * i], g[2 * j + 1] - g[2 * i + 1]);
        if (d < fold && (d * 1.6 < ds || (loop && ds > L / 4))) fold = d;
      }
      rad[i] = Math.max(8, Math.min(Rmax, fold * 0.3));
    }
    return rad;
  }

  // Cheapest natural line along a guide line, within its corridor. o: wander (0-1) or rmax + dev, seed, skip (id of a
  // border being redrawn), free (circles [x, y, r] where other borders don't repel: its junctions), coast (circles
  // around ends at the shore), walls (line segments it may not cross), g + rad (samples and corridor, precomputed).
  function borderRoute(guide, o) {
    const { gw, gh, cell: c, land } = S, F = borderField();
    const g = o.g || Geo.resample(guide, 6), n = g.length / 2;
    if (n < 2) return null;
    const Rmax = o.rmax || 26 + 140 * o.wander, DEV = o.dev != null ? o.dev : 2.2 - 1.7 * o.wander;
    const rad = o.rad || corridor(g, Rmax, false);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const r = rad[i];
      x0 = Math.min(x0, g[2 * i] - r); x1 = Math.max(x1, g[2 * i] + r); y0 = Math.min(y0, g[2 * i + 1] - r); y1 = Math.max(y1, g[2 * i + 1] + r);
    }
    const i0 = clamp(Math.floor(x0 / c), 0, gw - 1), i1 = clamp(Math.floor(x1 / c), 0, gw - 1);
    const j0 = clamp(Math.floor(y0 / c), 0, gh - 1), j1 = clamp(Math.floor(y1 / c), 0, gh - 1);
    const w = i1 - i0 + 1, h = j1 - j0 + 1, C = new Float32Array(w * h).fill(Infinity), dn = new Float32Array(w * h).fill(9);
    // fn(local index, distance, grid index) for every cell of the corridor box within r of (x, y)
    const cells = (x, y, r, fn) => {
      const a0 = Math.max(i0, Math.floor((x - r) / c)), a1 = Math.min(i1, Math.floor((x + r) / c));
      const b0 = Math.max(j0, Math.floor((y - r) / c)), b1 = Math.min(j1, Math.floor((y + r) / c));
      for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) {
        const d = Math.hypot((i + 0.5) * c - x, (j + 0.5) * c - y);
        if (d <= r) fn((j - j0) * w + i - i0, d, j * gw + i);
      }
    };
    // Each cell takes the corridor width of the guide point nearest to it (so the wide end of a U can't reach up
    // between its narrow arms).
    const near = new Float32Array(w * h).fill(Infinity);
    for (let i = 0; i < n; i++) { const r = rad[i]; cells(g[2 * i], g[2 * i + 1], Rmax, (m, d) => { if (d < near[m]) { near[m] = d; dn[m] = d / r; } }); }
    const nz = Noise.perlin(o.seed >>> 0), inside = (list, x, y) => !!list && list.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2]);
    for (let lj = 0; lj < h; lj++) for (let li = 0; li < w; li++) {
      const m = lj * w + li;
      if (dn[m] > 1) continue;
      const k = (j0 + lj) * gw + i0 + li, x = (i0 + li + 0.5) * c, y = (j0 + lj + 0.5) * c;
      // Where nothing else guides it, the border meanders on its own.
      const wob = clamp(1 + 0.6 * Noise.fbm(nz, x / 130, y / 130, 2) + 0.35 * Noise.fbm(nz, x / 40 + 17, y / 40 + 17, 2), 0.4, 2);
      let v = F.feat[k] * wob;
      if (land[k] < 128) v = F.sea[k] ? 5 : v * 1.6 + 0.4;          // lakes may be crossed, the sea only as a strait
      else if (F.dSea[k] < 2.5 && !inside(o.coast, x, y)) v += 0.8;  // no running along the shore
      C[m] = v + DEV * dn[m] * dn[m];
    }
    // Never through a settlement; rather not close to one, or across its name.
    for (const t of S.cities) {
      const p = cityCentre(t), R = borderKeep(t) + 3, R2 = R + 16;
      cells(p.x, p.y, R2, (m, d) => { C[m] = d < R ? Infinity : C[m] + 2.5 * ((R2 - d) / (R2 - R)) ** 2; });
      const L = Settlements.label(t);
      if (!L) continue;
      for (let j = Math.max(j0, Math.floor(L.box.y0 / c)); j <= Math.min(j1, Math.floor(L.box.y1 / c)); j++)
        for (let i = Math.max(i0, Math.floor(L.box.x0 / c)); i <= Math.min(i1, Math.floor(L.box.x1 / c)); i++) C[(j - j0) * w + i - i0] += 1.2;
    }
    // Other borders keep their distance (no running alongside), except where this one joins them.
    const hit = new Uint8Array(w * h);
    for (const b of S.borders) {
      if (b.id === o.skip) continue;
      const p = Geo.resample(b.pts, 3);
      for (let i = 0; i < p.length; i += 2) {
        if (inside(o.free, p[i], p[i + 1])) continue;
        cells(p[i], p[i + 1], 9, m => { if (!hit[m]) { hit[m] = 1; C[m] += 3; } });
      }
    }
    const block = (i, j) => { if (i >= i0 && i <= i1 && j >= j0 && j <= j1) C[(j - j0) * w + i - i0] = Infinity; };
    for (const wl of o.walls || []) {
      const p = Geo.resample(wl, 1.5);
      let pi = -1, pj = -1;
      for (let q = 0; q < p.length; q += 2) {
        const i = Math.floor(p[q] / c), j = Math.floor(p[q + 1] / c);
        if (pi >= 0 && i !== pi && j !== pj) block(i, pj); // 4-connected, so the route can't slip through diagonally
        block(i, j); pi = i; pj = j;
      }
    }
    const at = (x, y) => (clamp(Math.floor(y / c), j0, j1) - j0) * w + clamp(Math.floor(x / c), i0, i1) - i0;
    const open = m0 => { // nearest passable cell
      if (isFinite(C[m0])) return m0;
      let best = -1, bd = Infinity;
      const mx = m0 % w, my = (m0 / w) | 0;
      for (let dy = -8; dy <= 8; dy++) for (let dx = -8; dx <= 8; dx++) {
        const x = mx + dx, y = my + dy;
        if (x < 0 || y < 0 || x >= w || y >= h || !isFinite(C[y * w + x]) || dx * dx + dy * dy >= bd) continue;
        bd = dx * dx + dy * dy; best = y * w + x;
      }
      return best;
    };
    const sN = open(at(g[0], g[1])), gN = open(at(g[2 * n - 2], g[2 * n - 1]));
    if (sN < 0 || gN < 0) return null;
    const path = sN === gN ? [sN] : Geo.astar(C, w, h, sN, gN, null, null, 0);
    if (!path) return null;
    const out = [g[0], g[1]];
    for (let q = 1; q < path.length - 1; q++) out.push((i0 + path[q] % w + 0.5) * c, (j0 + Math.floor(path[q] / w) + 0.5) * c);
    out.push(g[2 * n - 2], g[2 * n - 1]);
    return out;
  }

  // The irregular, fractal character of old borders (which follow fields and brooks): the grid steps are simplified
  // away, then every stretch is split again and again with a small sideways kink. The ends stay put.
  function naturalize(p, seed) {
    const rnd = Noise.mulberry32((seed ^ 0x5bd1e995) >>> 0);
    let q = Geo.rdp(p, 2.5);
    for (let pass = 0; pass < 8; pass++) {
      const out = [q[0], q[1]];
      let split = false;
      for (let i = 0; i < q.length - 2; i += 2) {
        const ax = q[i], ay = q[i + 1], bx = q[i + 2], by = q[i + 3], L = Math.hypot(bx - ax, by - ay);
        if (L > 5) {
          const d = (rnd() * 2 - 1) * L * 0.13;
          out.push((ax + bx) / 2 - (by - ay) / L * d, (ay + by) / 2 + (bx - ax) / L * d);
          split = true;
        }
        out.push(bx, by);
      }
      q = out;
      if (!split) break;
    }
    return q;
  }

  // Where a border runs along a river, it follows the river's own course exactly.
  function followRivers(p) {
    if (!S.rivers.length) return p;
    const n = p.length / 2, near = new Array(n).fill(null), out = [];
    for (let i = 1; i < n - 1; i++) { // the ends stay exactly where they are
      let best = null;
      for (const r of S.rivers) {
        const q = Geo.nearestOnPolyline(r.pts, p[2 * i], p[2 * i + 1]);
        if (q.d < r.width * 0.5 + 6 && (!best || q.d < best.q.d)) best = { r, q };
      }
      near[i] = best;
    }
    for (let i = 0; i < n;) {
      let j = i;
      while (near[i] && j + 1 < n && near[j + 1] && near[j + 1].r === near[i].r) j++;
      if (!near[i] || j - i < 5) { for (let q = i; q <= j; q++) out.push(p[2 * q], p[2 * q + 1]); i = j + 1; continue; }
      const r = near[i].r.pts, qa = near[i].q, qb = near[j].q;
      out.push(qa.x, qa.y);
      if (qa.i <= qb.i) for (let t = qa.i + 1; t <= qb.i; t++) out.push(r[2 * t], r[2 * t + 1]);
      else for (let t = qa.i; t > qb.i; t--) out.push(r[2 * t], r[2 * t + 1]);
      out.push(qb.x, qb.y);
      i = j + 1;
    }
    return out;
  }

  // The last guarantee: no point of a border inside a settlement.
  function clearOfCities(p) {
    const cs = S.cities.map(t => ({ ...cityCentre(t), R: borderKeep(t) }));
    p = Geo.resample(p, 3);
    for (let pass = 0; pass < 2; pass++) for (let i = 2; i < p.length - 2; i += 2) for (const t of cs) {
      const dx = p[i] - t.x, dy = p[i + 1] - t.y, d = Math.hypot(dx, dy);
      if (d >= t.R) continue;
      if (d < 0.01) { p[i] = t.x + t.R + 0.5; p[i + 1] = t.y; continue; }
      p[i] = t.x + dx * (t.R + 0.5) / d; p[i + 1] = t.y + dy * (t.R + 0.5) / d;
    }
    return p;
  }
  const settleBorder = (route, seed) => clearOfCities(followRivers(naturalize(route, seed)));
  // (x, y) moved out of any settlement it lies in, to just past its edge.
  function outsideCities(x, y) {
    for (const t of S.cities) {
      const p = cityCentre(t), R = borderKeep(t) + 1, d = Math.hypot(x - p.x, y - p.y);
      if (d < R) return d < 0.01 ? [p.x + R, p.y] : [p.x + (x - p.x) * R / d, p.y + (y - p.y) * R / d];
    }
    return [x, y];
  }

  // The nearest shore cell within R of (x, y) with no settlement on it; dir points out over the water.
  function coastPoint(x, y, R) {
    const { gw, gh, cell: c, land } = S, cs = S.cities.map(t => ({ ...cityCentre(t), R: borderKeep(t) + 4 }));
    let best = null;
    const i0 = Math.max(1, Math.floor((x - R) / c)), i1 = Math.min(gw - 2, Math.floor((x + R) / c));
    const j0 = Math.max(1, Math.floor((y - R) / c)), j1 = Math.min(gh - 2, Math.floor((y + R) / c));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * gw + i;
      if (land[k] < 128) continue;
      const dx = (land[k + 1] < 128) - (land[k - 1] < 128), dy = (land[k + gw] < 128) - (land[k - gw] < 128);
      if (!dx && !dy) continue;
      const px = (i + 0.5) * c, py = (j + 0.5) * c, d = Math.hypot(px - x, py - y);
      if (d > R || (best && d >= best.d) || cs.some(t => Math.hypot(px - t.x, py - t.y) < t.R)) continue;
      const L = Math.hypot(dx, dy);
      best = { x: px, y: py, d, dir: [dx / L, dy / L] };
    }
    return best;
  }

  // A point on an existing border close enough to snap to (for junctions). A realm border only joins realm borders:
  // ending on a province border would not close off a nation.
  const joinable = (b, kind, skip) => b.id !== skip && (kind === 'province' || b.kind !== 'province');
  function borderSnap(x, y, skip, kind = opts.borderKind) {
    const tol = Math.max(16, 12 / view.k);
    let best = null;
    for (const b of S.borders) {
      if (!joinable(b, kind, skip)) continue;
      const q = Geo.nearestOnPolyline(b.pts, x, y);
      if (q.d < tol && (!best || q.d < best.d)) best = q;
    }
    return best;
  }

  // Where one end of a border goes (p starts at that end): onto another border (a junction), to the shore or the
  // map edge, or it simply stops there. Returns the line trimmed or extended to that end; null if all at sea.
  function borderEnd(p, skip, kind) {
    // Overshooting another border near the start: the border starts where it crosses it.
    const head = [p[0], p[1]];
    for (let i = 2, acc = 0; i < p.length && acc < 50; i += 2) { acc += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); head.push(p[i], p[i + 1]); }
    let hit = null;
    for (const b of S.borders) {
      if (!joinable(b, kind, skip)) continue;
      const h = Geo.firstCrossing(head, b.pts);
      if (h && (!hit || h.seg < hit.seg)) hit = h;
    }
    if (hit) return { p: [hit.x, hit.y].concat(p.slice(2 * (hit.seg + 1))), kind: 'border', x: hit.x, y: hit.y };
    const sb = borderSnap(p[0], p[1], skip, kind);
    if (sb) return { p: [sb.x, sb.y].concat(p), kind: 'border', x: sb.x, y: sb.y };
    // Starting out at sea or on a lake: the border starts at the shore.
    if (landAt(p[0], p[1]) < 128) {
      let i = 0;
      while (i < p.length && landAt(p[i], p[i + 1]) < 128) i += 2;
      if (i >= p.length) return null;
      p = p.slice(i);
      const cp = coastPoint(p[0], p[1], 16);
      return cp ? { p: [cp.x, cp.y].concat(p), kind: 'coast', x: cp.x, y: cp.y, dir: cp.dir } : { p, kind: 'free', x: p[0], y: p[1] };
    }
    // Close to the shore or the map edge: it carries on to it.
    const x = p[0], y = p[1], cp = coastPoint(x, y, 30), ed = Math.min(x, y, S.W - x, S.H - y);
    if (ed < 26 && (!cp || ed <= cp.d)) {
      const dir = ed === x ? [-1, 0] : ed === y ? [0, -1] : ed === S.W - x ? [1, 0] : [0, 1];
      const ex = dir[0] < 0 ? 1 : dir[0] > 0 ? S.W - 1 : x, ey = dir[1] < 0 ? 1 : dir[1] > 0 ? S.H - 1 : y;
      return { p: [ex, ey].concat(p), kind: 'edge', x: ex, y: ey, dir };
    }
    if (cp) return { p: [cp.x, cp.y].concat(p), kind: 'coast', x: cp.x, y: cp.y, dir: cp.dir };
    return { p, kind: 'free', x, y };
  }

  // Turns a rough stroke into a natural border line of the given kind. skip: id of the border being redrawn.
  function makeBorder(raw, wander, skip, kind = opts.borderKind) {
    const p = Geo.resample(raw, 4);
    if (Geo.polyLength(p) < 40) return { err: 'Drag a longer line to draw a border' };
    const A = borderEnd(p, skip, kind), Bz = A && borderEnd(reversePts(A.p), skip, kind);
    if (!Bz) return { err: 'Draw the border across land' };
    const q = reversePts(Bz.p), B = Bz, L = Geo.polyLength(q);
    if (L < 30) return { err: 'That border would be too short — draw it across more land' };
    // An end that simply stops never stops inside a settlement: it moves out to the settlement's edge.
    const cs = S.cities.map(t => ({ ...cityCentre(t), R: borderKeep(t) + 1 }));
    if (A.kind === 'free' || A.kind === 'edge') [q[0], q[1]] = outsideCities(q[0], q[1]);
    if (B.kind === 'free' || B.kind === 'edge') [q[q.length - 2], q[q.length - 1]] = outsideCities(q[q.length - 2], q[q.length - 1]);
    const seed = (Math.random() * 1e9) | 0, o = { wander: wander / 100, seed, skip, free: [], coast: [] };
    for (const e of [A, B]) {
      if (e.kind === 'border') o.free.push([e.x, e.y, 28]);
      if (e.kind === 'coast') o.coast.push([e.x, e.y, 36]);
    }
    let pts;
    if (A.kind === 'free' && B.kind === 'free' && L > 150 && Math.hypot(q[0] - q[q.length - 2], q[1] - q[q.length - 1]) < 40) {
      // A closed border (an enclave), laid in two halves whose corridors come from the whole loop, so neither can
      // cut across its middle.
      let g = Geo.resample(q.concat(q[0], q[1]), 6);
      // The seam (where the loop starts and ends) goes where it is farthest from any settlement.
      const n = g.length / 2 - 1, room = i => Math.min(Infinity, ...cs.map(t => Math.hypot(g[2 * i] - t.x, g[2 * i + 1] - t.y) - t.R));
      let seam = 0;
      for (let i = 1; i < n; i++) if (room(i) > room(seam)) seam = i;
      const ring = g.slice(0, 2 * n);
      g = ring.slice(2 * seam).concat(ring.slice(0, 2 * seam), ring[2 * seam], ring[2 * seam + 1]);
      const rad = corridor(g, 26 + 140 * o.wander, true), m = g.length / 4 | 0;
      const a = borderRoute(null, { ...o, g: g.slice(0, 2 * m + 2), rad: rad.slice(0, m + 1) });
      const b = a && borderRoute(null, { ...o, seed: seed + 1, g: g.slice(2 * m), rad: rad.slice(m) });
      if (!a || !b) return { err: 'No natural line fits there — try drawing it a little differently' };
      pts = settleBorder(a, seed).concat(settleBorder(b, seed + 1).slice(2));
      pts[pts.length - 2] = pts[0]; pts[pts.length - 1] = pts[1];
    } else {
      const r = borderRoute(q, o);
      if (!r) return { err: 'No natural line fits there — try drawing it a little differently' };
      pts = settleBorder(r, seed);
      // Ends at the shore or the map edge reach a little beyond it; the drawing is clipped there.
      if (A.dir) pts.unshift(...toWater(pts[0], pts[1], A.dir));
      if (B.dir) pts.push(...toWater(pts[pts.length - 2], pts[pts.length - 1], B.dir));
    }
    return { pts: roundPts(Geo.rdp(pts, 0.4)) };
  }

  function redrawBorder(b) {
    const res = makeBorder(b.pts, opts.borderWander, b.id, b.kind);
    if (res.pts) b.pts = res.pts; else toast(res.err);
  }

  // Settlements are never cut by a border: one founded on a border, moved onto one or grown over one makes the
  // border swing around it, leaving the settlement on the side where it stands.
  function keepBordersClear(cities) {
    let changed = false;
    for (const t of cities) {
      const c0 = cityCentre(t), R = borderKeep(t);
      for (const b of S.borders) {
        if (Geo.nearestOnPolyline(b.pts, c0.x, c0.y).d >= R) continue;
        detourAround(b, c0.x, c0.y, R);
        changed = true;
      }
    }
    if (changed) aux.roadCost = null;
    return changed;
  }
  function detourAround(b, cx, cy, R) {
    let p = Geo.resample(b.pts, 4);
    const dist = i => Math.hypot(p[2 * i] - cx, p[2 * i + 1] - cy);
    if (p.length > 8 && Math.hypot(p[0] - p[p.length - 2], p[1] - p[p.length - 1]) < 0.5) {
      // A closed border: start the loop on the far side of the settlement, so the detour stays in one piece.
      const n = p.length / 2 - 1;
      let far = 0;
      for (let i = 1; i < n; i++) if (dist(i) > dist(far)) far = i;
      const ring = p.slice(0, 2 * n);
      p = ring.slice(2 * far).concat(ring.slice(0, 2 * far), ring[2 * far], ring[2 * far + 1]);
    }
    // A border ending inside the settlement stops at its edge instead.
    while (p.length > 4 && dist(0) < R + 2) p = p.slice(2);
    while (p.length > 4 && dist(p.length / 2 - 1) < R + 2) p = p.slice(0, -2);
    const n = p.length / 2;
    let m = 0;
    for (let i = 1; i < n; i++) if (dist(i) < dist(m)) m = i;
    if (dist(m) >= R) { b.pts = roundPts(p); return; }
    let a = m, z = m;
    while (a > 0 && dist(a - 1) < R + 16) a--;
    while (z < n - 1 && dist(z + 1) < R + 16) z++;
    const ia = Math.max(0, a - 8), iz = Math.min(n - 1, z + 8);
    // Which side of the line the settlement stands on: a wall on that side makes the border go round the other way.
    const A = Math.max(0, m - 2), Z = Math.min(n - 1, m + 2);
    const tx = p[2 * Z] - p[2 * A], ty = p[2 * Z + 1] - p[2 * A + 1], tl = Math.hypot(tx, ty) || 1;
    const sg = (cx - p[2 * m]) * -ty + (cy - p[2 * m + 1]) * tx >= 0 ? 1 : -1, nx = -ty / tl * sg, ny = tx / tl * sg;
    const guide = p.slice(2 * ia, 2 * iz + 2), seed = (Math.random() * 1e9) | 0;
    const r = borderRoute(guide, { rmax: R + 40, dev: 0.4, seed, skip: b.id, walls: [[cx, cy, cx + nx * (R + 90), cy + ny * (R + 90)]] });
    let mid;
    if (r) mid = settleBorder(r, seed);
    else {
      // No room for a natural detour: bend tightly around the settlement.
      mid = Geo.resample(guide, 3);
      for (let i = 2; i < mid.length - 2; i += 2) {
        const s2 = (mid[i] - cx) * nx + (mid[i + 1] - cy) * ny;
        if (s2 > -1) { mid[i] -= nx * (s2 + 1); mid[i + 1] -= ny * (s2 + 1); }
      }
      mid = clearOfCities(mid);
    }
    b.pts = roundPts(Geo.rdp(p.slice(0, 2 * ia).concat(mid, p.slice(2 * iz + 2)), 0.4));
  }

  // ---------- nations & provinces ----------
  // Realm borders (with the coast) divide the land into nations; province borders divide a nation into provinces.
  // Every nation and province has a record in S.regions { id, level, name, culture, capital, x, y, area } that claims
  // the territory its anchor point (x, y) lies in, so names survive edits: a territory split off by a new border gets
  // a new record and name, and when a border is removed the record of the bigger of the merged territories stays.
  // The record also says what its people are like: their alignment (align) and their advancement (adv), each found
  // for it or kept as chosen (keepAlign, keepAdv; see settlePeoples).
  const RANK = { city: 10, town: 7, harbor: 6, fortress: 6, temple: 4, village: 3, mine: 3, quarry: 2, forester: 2, tower: 2, farm: 1, ruins: 0 };
  const rankOf = t => (RANK[t.cls] || 0) * 10 + t.stage * 4; // a city of any stage outranks every town
  const regionById = id => S.regions.find(r => r.id === id) || null;

  function bordersKey() {
    let h = 17;
    for (const b of S.borders) {
      h = (h * 31 + b.id * 7 + (b.kind === 'province' ? 1 : 2)) | 0;
      for (const v of b.pts) h = (h * 31 + Math.round(v * 10)) | 0;
    }
    return S.borders.length + ':' + h + ':' + aux.landVer;
  }

  // Territories of both levels, recomputed when the borders or the coastline change.
  function regionMap() {
    const key = bordersKey();
    if (aux.regions && aux.regions.key === key) return aux.regions;
    const { gw, gh, cell: c } = S, N = gw * gh, barR = new Uint8Array(N), barA = new Uint8Array(N);
    for (const b of S.borders) {
      const realm = b.kind !== 'province', p = Geo.resample(b.pts, c * 0.5);
      const mark = (i, j) => { if (i < 0 || j < 0 || i >= gw || j >= gh) return; const k = j * gw + i; barA[k] = 1; if (realm) barR[k] = 1; };
      let pi = -1, pj = -1;
      for (let q = 0; q < p.length; q += 2) {
        const i = Math.floor(p[q] / c), j = Math.floor(p[q + 1] / c);
        if (pi >= 0 && i !== pi && j !== pj) mark(i, pj); // 4-connected lines: no territory leaks through diagonally
        mark(i, j); pi = i; pj = j;
      }
    }
    const nat = territories(barR, null), prov = territories(barA, nat.id);
    prov.parent = prov.anchor.map(a => nat.at(a.x, a.y));
    const count = new Array(nat.n).fill(0);
    for (const p of prov.parent) if (p >= 0) count[p]++;
    return (aux.regions = { key, nat, prov, provCount: count });
  }

  // Land cut into territories by barrier cells. Islands that no border touches join the nearest territory across the
  // water (within the same parent territory); with no borders at all, the whole land is one territory.
  function territories(bar, parent) {
    const { gw, gh, land, ter, bio } = S, N = gw * gh, id = new Int32Array(N).fill(-1), stack = new Int32Array(N);
    const touch = [], size = [], first = [];
    let n = 0;
    for (let k0 = 0; k0 < N; k0++) {
      if (id[k0] >= 0 || land[k0] < 128 || bar[k0]) continue;
      let top = 0, cnt = 0, t = false;
      stack[top++] = k0; id[k0] = n;
      while (top) {
        const k = stack[--top], x = k % gw;
        cnt++;
        for (let d = 0; d < 4; d++) {
          const m = d === 0 ? (x > 0 ? k - 1 : -1) : d === 1 ? (x < gw - 1 ? k + 1 : -1) : d === 2 ? k - gw : k + gw;
          if (m < 0 || m >= N) continue;
          if (bar[m]) { t = true; continue; }
          if (id[m] < 0 && land[m] >= 128) { id[m] = n; stack[top++] = m; }
        }
      }
      touch.push(t); size.push(cnt); first.push(k0); n++;
    }
    const alias = Int32Array.from({ length: n }, (_, i) => i);
    // Slivers between two nearly parallel lines (under 60 cells) join the territory beside them.
    const MIN = 60, sliver = [];
    for (let u = 0; u < n; u++) if (touch[u] && size[u] < MIN) sliver[u] = [];
    if (sliver.length) {
      for (let k = 0; k < N; k++) if (id[k] >= 0 && sliver[id[k]]) sliver[id[k]].push(k);
      sliver.forEach((cells, u) => {
        if (!cells) return;
        const cnt = new Map();
        for (const k of cells) {
          const x = k % gw, y = (k / gw) | 0;
          for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= gw || yy >= gh) continue;
            const t = id[yy * gw + xx];
            if (t >= 0 && t !== u && size[t] >= MIN) cnt.set(t, (cnt.get(t) || 0) + 1);
          }
        }
        let best = -1, bn = 0;
        for (const [t, m] of cnt) if (m > bn) { bn = m; best = t; }
        if (best >= 0) alias[u] = best;
      });
    }
    // Islands no border touches: a large one is a nation of its own (its own land across the sea); a smaller one
    // joins the nearest territory (of the same nation, for provinces).
    const total = size.reduce((a, b) => a + b, 0), own = size.map((s, u) => touch[u] || (!parent && s >= Math.max(800, total * 0.05)));
    if (n > 1 && !own.some(Boolean)) {
      const big = size.indexOf(Math.max(...size));
      alias.fill(big);
    } else if (n > 1) {
      const seen = new Int32Array(N), q = new Int32Array(N);
      let stamp = 0;
      for (let u = 0; u < n; u++) {
        if (own[u]) continue;
        const want = parent ? parent[first[u]] : -1;
        stamp++;
        let qh = 0, qt = 0, found = -1;
        for (let k = 0; k < N; k++) if (id[k] === u) { q[qt++] = k; seen[k] = stamp; }
        while (qh < qt && found < 0) {
          const k = q[qh++], x = k % gw;
          for (let d = 0; d < 4 && found < 0; d++) {
            const m = d === 0 ? (x > 0 ? k - 1 : -1) : d === 1 ? (x < gw - 1 ? k + 1 : -1) : d === 2 ? k - gw : k + gw;
            if (m < 0 || m >= N || seen[m] === stamp || bar[m]) continue;
            seen[m] = stamp;
            const v = id[m];
            if (v >= 0 && v !== u && own[v] && (!parent || parent[m] === want)) { found = alias[v]; break; }
            q[qt++] = m;
          }
        }
        if (found >= 0) alias[u] = found;
      }
      // Islands of a nation that has no province borders at all are one province together.
      if (parent) {
        const head = new Map();
        for (let u = 0; u < n; u++) {
          if (own[u] || alias[u] !== u) continue;
          const p = parent[first[u]], h = head.get(p);
          if (h == null || size[u] > size[h]) head.set(p, u);
        }
        for (let u = 0; u < n; u++) if (!own[u] && alias[u] === u) alias[u] = head.get(parent[first[u]]);
      }
    }
    // Compact numbering.
    const num = new Int32Array(n).fill(-1);
    let T = 0;
    for (let u = 0; u < n; u++) { const r = alias[u]; if (num[r] < 0) num[r] = T++; }
    for (let k = 0; k < N; k++) if (id[k] >= 0) id[k] = num[alias[id[k]]];
    // Its pieces of land (several islands make isles).
    const pieces = new Int32Array(T), biggest = new Int32Array(T), bordered = new Uint8Array(T);
    for (let u = 0; u < n; u++) {
      const t = num[alias[u]];
      if (touch[u]) bordered[t] = 1;
      if (size[u] >= 40) { pieces[t]++; if (size[u] > biggest[t]) biggest[t] = size[u]; }
    }
    // Border cells take a neighbour's territory; lakes belong to the territory around them.
    const bodies = waters().id;
    for (let pass = 0; pass < 3; pass++) for (let k = 0; k < N; k++) {
      if (id[k] >= 0 || land[k] < 128) continue;
      const x = k % gw;
      for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) if (m >= 0 && m < N && id[m] >= 0) { id[k] = id[m]; break; }
    }
    { // flood the lakes from their shores
      let qt = 0;
      const q = new Int32Array(N);
      for (let k = 0; k < N; k++) if (id[k] >= 0) q[qt++] = k;
      for (let qh = 0; qh < qt; qh++) {
        const k = q[qh], x = k % gw;
        for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) {
          if (m < 0 || m >= N || id[m] >= 0 || land[m] >= 128 || bodies[m] < 2) continue;
          id[m] = id[k]; q[qt++] = m;
        }
      }
    }
    // What each territory is like (bare: its terrain where no biome lies over it), and a point deep inside it.
    // alt, top: how high its land lies, all its cells' heights together and its highest point.
    const sea = waters().seaDist, riv = aux.riverMask || (aux.riverMask = riverCells()), Hs = heights().H;
    const stats = Array.from({ length: T }, (_, t) => ({ cells: 0, ter: new Array(7).fill(0), bio: new Array(8).fill(0), bare: new Array(7).fill(0), coast: 0, river: 0, lake: 0,
      alt: 0, top: 0, sx: 0, sy: 0, sxx: 0, syy: 0, sxy: 0, pieces: pieces[t], biggest: biggest[t], bordered: !!bordered[t] }));
    const edge = new Uint8Array(N);
    for (let k = 0; k < N; k++) {
      const t = id[k], x = k % gw, y = (k / gw) | 0;
      if (t < 0 || x === 0 || y === 0 || x === gw - 1 || y === gh - 1 || id[k - 1] !== t || id[k + 1] !== t || id[k - gw] !== t || id[k + gw] !== t) edge[k] = 1;
      if (t < 0) continue;
      const s = stats[t];
      if (land[k] < 128) { s.lake++; continue; }
      s.cells++; s.ter[ter[k]]++; s.bio[bio[k]]++;
      s.alt += Hs[k]; if (Hs[k] > s.top) s.top = Hs[k];
      if (!bio[k]) s.bare[ter[k]]++;
      if (sea[k] <= 3) s.coast++;
      if (riv[k]) s.river++;
      s.sx += x; s.sy += y; s.sxx += x * x; s.syy += y * y; s.sxy += x * y;
    }
    const D = Geo.chamfer(edge, gw, gh), best = new Float32Array(T).fill(-1), at = new Int32Array(T);
    for (let k = 0; k < N; k++) { const t = id[k]; if (t >= 0 && land[k] >= 128 && D[k] > best[t]) { best[t] = D[k]; at[t] = k; } }
    const c = S.cell, anchor = Array.from(at, (k, t) => ({ x: (k % gw + 0.5) * c, y: (Math.floor(k / gw) + 0.5) * c, depth: best[t] }));
    return {
      id, n: T, stats, anchor, D,
      at: (x, y) => { const k = cellAt(x, y); return k < 0 ? -1 : id[k]; },
    };
  }
  function riverCells() {
    const m = new Uint8Array(S.gw * S.gh);
    for (const r of S.rivers) { const p = Geo.resample(r.pts, 2); for (let i = 0; i < p.length; i += 2) { const k = cellAt(p[i], p[i + 1]); if (k >= 0) m[k] = 1; } }
    return m;
  }

  // The culture a territory's landscape gives its people: that of its most significant biome or terrain (the strongest
  // influence wins; a biome counts for more than as much ordinary terrain, and the terrain under it for the biome).
  function detectCulture(st) {
    const n = Math.max(1, st.cells), f = i => st.bare[i] / n, b = i => st.bio[i] / n;
    const score = {
      dark: 2.6 * b(6), infernal: 2.6 * b(7), holy: 2.6 * b(5), fungal: 2.6 * b(4), northern: 2 * (b(2) + b(3)) + 0.9 * f(2),
      tropical: 2.2 * b(1), desert: 1.8 * f(5), marsh: 2.2 * f(6), mountain: 1.5 * (f(3) + 0.5 * f(4)), sylvan: 1.2 * f(1),
      maritime: 1.1 * st.coast / n, heartland: 0.3 + 0.5 * f(0),
    };
    return Object.keys(score).reduce((a, k) => (score[k] > score[a] ? k : a), 'heartland');
  }
  // The alignment its lands give them. Every biome pulls by its share of the land: blessed lands toward good, cursed
  // lands toward evil and ashlands half as hard toward evil (PULL, by biome). When a twelfth of the land pulls one way,
  // over what pulls the other, its people are good or evil; with less they are neutral.
  const PULL = [0, 0, 0, 0, 0, 1, -1, -0.5], LEAN = 1 / 12;
  function detectAlign(st) {
    const n = Math.max(1, st.cells), pull = st.bio.reduce((a, cells, i) => a + PULL[i] * cells / n, 0);
    return pull >= LEAN ? 'good' : pull <= -LEAN ? 'evil' : 'neutral';
  }
  // A nation takes the culture and alignment found for it, unless they were chosen for it (keepCulture, keepAlign) or
  // its culture is fixed as it is (fixCulture).
  function followLand(r, cu, al) {
    if (r.keepCulture === 'old') { if (r.culture === cu) delete r.keepCulture; else r.keepCulture = true; } // from a file of before they did (see readWorld)
    if (!r.keepCulture && !r.fixCulture) r.culture = cu;
    if (!r.keepAlign) r.align = al;
  }
  // How much of a settlement a place is, for the advancement of its people: its stage (1-5) times its kind. A city
  // counts for six villages of its stage, a farm for half of one; ruins are no one's home.
  const SIZE = { city: 6, town: 2.5, fortress: 2, harbor: 1.5, temple: 1.5, village: 1, mine: 1, quarry: 0.75, forester: 0.5, tower: 1, farm: 0.5, ruins: 0 };
  // The settlements of a territory: how many there are (n) and what they come to together (size).
  function settlementsOf(r) {
    const key = r.level === 'nation' ? 'nation' : 'province', t = { n: 0, size: 0 };
    for (const c of S.cities) if (c[key] === r.id && c.cls !== 'ruins') { t.n++; t.size += (SIZE[c.cls] || 0) * c.stage; }
    return t;
  }
  // The advancement its settlements give a people: how many there are and how large, for the size of the land. Land
  // of SETTLED.land cells is civilized when its settlements come to SETTLED.civilized, advanced from SETTLED.advanced,
  // and more land needs as much more. Smaller land is taken as that much (a village on a rock is no city state).
  // With no settlement to go by: null.
  const SETTLED = { land: 10000, civilized: 3, advanced: 20 };
  const settledFrom = (cells, k) => SETTLED[k] * Math.max(cells, SETTLED.land) / SETTLED.land;
  function detectAdv(cells, towns) {
    if (!towns.n) return null;
    return towns.size >= settledFrom(cells, 'advanced') ? 'advanced' : towns.size >= settledFrom(cells, 'civilized') ? 'civilized' : 'primitive';
  }
  // The alignment the provinces of a nation give it. Each stands for the alignment it has: the capital province
  // counts CAPITAL times, and every other one once, or as many times as it is bigger than the capital province. The
  // alignment with the most behind it is the nation's: it is as its capital province is, unless provinces of another
  // alignment vastly outnumber or outscale it. (With no capital, each province counts by its size.)
  const CAPITAL = 4;
  function nationAlign(provs, cap) {
    const w = { good: 0, neutral: 0, evil: 0 };
    for (const p of provs) w[p.align] += p === cap ? CAPITAL : cap ? Math.max(1, p.area / Math.max(1, cap.area)) : p.area;
    const first = cap ? cap.align : 'neutral', top = Math.max(w.good, w.neutral, w.evil), won = Object.keys(w).filter(k => w[k] === top);
    return won.includes(first) ? first : won.length > 1 ? 'neutral' : won[0];
  }
  // The province a nation's capital lies in, as a territory of R.prov (-1: it has no capital).
  function capitalProvince(n, R = regionMap()) {
    const seat = n.seat != null && S.cities.find(c => c.id === n.seat);
    return seat ? R.prov.at(seat.x, seat.y) : -1;
  }
  // What the people of every territory are like. A province has the alignment its own land gives it. A nation divided
  // into provinces has the culture of its capital province, which holds in all of it, and the alignment its provinces
  // give it (nationAlign); an undivided nation is as its whole land makes it. Their advancement is the one their
  // settlements give them, the nation's from all of its land and a province's from its own; with no settlement yet
  // to go by a nation counts as civilized, and a province is as its nation. What was chosen by hand stays, and an
  // alignment or advancement chosen for a nation holds in each of its provinces that has none chosen for itself.
  function settlePeoples(R, recs) {
    const provs = recs.nat.map(() => []);
    recs.prov.forEach((p, t) => { if (p) provs[R.prov.parent[t]].push([p, t]); });
    recs.nat.forEach((n, tn) => {
      if (!n) return;
      const st = R.nat.stats[tn];
      if (!n.keepAdv) n.adv = detectAdv(st.cells, settlementsOf(n)) || 'civilized';
      if (!provs[tn].length) { followLand(n, detectCulture(st), detectAlign(st)); return; }
      for (const [p, t] of provs[tn]) {
        if (!p.keepAlign) p.align = n.keepAlign ? n.align : detectAlign(R.prov.stats[t]);
        if (!p.keepAdv) p.adv = (!n.keepAdv && detectAdv(R.prov.stats[t].cells, settlementsOf(p))) || n.adv;
      }
      const tc = capitalProvince(n, R), cap = tc >= 0 ? recs.prov[tc] : null;
      followLand(n, detectCulture(cap ? R.prov.stats[tc] : st), nationAlign(provs[tn].map(q => q[0]), cap));
    });
    // Their policies, once every nation's people are known: of several nations of one people the eldest (the one
    // with the lowest id) has that people's own pair, and the next ones its other leanings in turn (turn).
    const seen = new Map();
    for (const n of recs.nat.filter(Boolean).sort((a, b) => a.id - b.id)) {
      const key = n.culture + '|' + n.align + '|' + n.adv;
      n.turn = seen.get(key) || 0;
      seen.set(key, n.turn + 1);
      followPeople(n);
    }
  }
  // A nation has the policies of its people, at home and abroad (see Polity: every people has its own pair, and
  // other leanings for the nations of that people that come after the first: n.turn), unless they were chosen for
  // it (keepDomestic, keepForeign).
  function followPeople(n) {
    const p = Polity.of(n, n.turn || 0);
    if (!n.keepDomestic || !Polity.DOMESTIC[n.domestic]) { n.domestic = p.domestic; delete n.keepDomestic; }
    if (!n.keepForeign || !Polity.FOREIGN[n.foreign]) { n.foreign = p.foreign; delete n.keepForeign; }
  }
  // What a territory is made of: its biomes, and its terrain where no biome lies over it, as [landscape, share of the
  // land], the largest first.
  function makeUp(st) {
    const n = Math.max(1, st.cells);
    return [...BIO_KIND.slice(1).map((k, i) => [k, st.bio[i + 1] / n]), ...Object.keys(TER).map((k, i) => [k, st.bare[i] / n])].sort((a, b) => b[1] - a[1]);
  }
  // The landscape a territory is best known for.
  function landscapeOf(st) {
    const n = Math.max(1, st.cells), f = i => st.ter[i] / n, b = i => st.bio[i] / n;
    const c = {
      forest: f(1), pines: f(2), mountains: 1.3 * f(3), hills: f(4), desert: 1.2 * f(5), swamp: 1.4 * f(6), plains: 0.75 * f(0),
      coast: 0.9 * st.coast / n, jungle: 1.4 * b(1), tundra: 1.4 * b(2), glacier: 1.4 * b(3), mushroom: 1.6 * b(4), blessed: 1.6 * b(5),
      cursed: 1.6 * b(6), ashlands: 1.6 * b(7), river: 6 * st.river / n, lake: 3 * st.lake / n,
    };
    return Object.keys(c).reduce((a, k) => (c[k] > c[a] ? k : a), 'plains');
  }
  const LANDSCAPE = { forest: 'forest', pines: 'pine forest', mountains: 'mountains', hills: 'hills', desert: 'desert', swamp: 'marshland', plains: 'open plains',
    coast: 'coast', jungle: 'jungle', tundra: 'tundra', glacier: 'glaciers', mushroom: 'mushroom groves', blessed: 'blessed lands', cursed: 'cursed lands',
    ashlands: 'ashlands', river: 'river valleys', lake: 'lakes' };
  // The lands a people can be strangers to (Names.strange), as said of a place that stands in one.
  const STRANGE = { cursed: 'cursed lands', blessed: 'blessed lands', volcano: 'the ashlands', mushroom: 'mushroom groves', ice: 'the ice', cold: 'the tundra',
    jungle: 'the jungle', desert: 'the desert', swamp: 'marshland', peaks: 'the mountains', forest: 'the forest' };
  // What a territory has and holds, as the flags names are chosen by (see Names): a province is only called the
  // Delves if it has a mine, only the Coast if it reaches the sea.
  function featuresOf(M, t) {
    const st = M.stats[t], n = Math.max(1, st.cells), f = i => st.ter[i] / n, b = i => st.bio[i] / n, has = {};
    for (const c of S.cities) if (M.at(c.x, c.y) === t) has[c.cls] = (has[c.cls] || 0) + 1;
    const share = st.cells / Math.max(1, landCells());
    return {
      sea: st.coast / n > 0.04, lake: st.lake > Math.max(30, n * 0.015), river: st.river / n > 0.012,
      peaks: f(3) > 0.08, hills: f(4) > 0.12, high: f(3) + f(4) > 0.18 || st.alt / n >= HIGH_ALT, forest: f(1) + f(2) > 0.25, swamp: f(6) > 0.1, desert: f(5) > 0.2, open: f(0) > 0.4,
      jungle: b(1) > 0.2, cold: b(2) + b(3) > 0.2, ice: b(3) > 0.15, mushroom: b(4) > 0.2, blessed: b(5) > 0.2, cursed: b(6) > 0.2, volcano: b(7) > 0.15,
      mine: !!has.mine, port: !!has.harbor, farm: !!has.farm || f(0) > 0.5, temple: !!has.temple, fort: !!has.fortress,
      holds: (has.mine || 0) + (has.fortress || 0) >= 2, towns: (has.city || 0) + (has.town || 0) + (has.harbor || 0) >= 2,
      isles: st.pieces >= 2 && st.biggest < 0.75 * st.cells, isle: !st.bordered && st.pieces === 1 && share < 0.3,
      big: share > 0.35, small: share < 0.1,
    };
  }

  // The nation (and province) at a point, as records.
  function regionsAt(x, y) {
    const R = regionMap();
    if ((!aux.regionRecs || aux.regionRecs.key !== R.key) && !aux.syncing) syncRegions();
    const a = aux.regionRecs;
    if (!a) return { nation: null, province: null };
    const tn = R.nat.at(x, y), tp = R.prov.at(x, y);
    return { nation: tn >= 0 ? a.nat[tn] : null, province: tp >= 0 ? a.prov[tp] : null };
  }
  const nationOf = r => (r.level === 'nation' ? r : regionsAt(r.x, r.y).nation);
  // The people who name what lies at a point: of the culture of its nation (or the one its province was fixed with),
  // and of the alignment and the advancement of its province (of the nation, where that is undivided). And the people
  // of a territory.
  function peopleAt(x, y) {
    const { nation: n, province: p } = regionsAt(x, y);
    return n && { culture: p && p.fixCulture ? p.culture : n.culture, align: (p || n).align, adv: (p || n).adv };
  }
  const peopleOf = r => (r.level === 'nation' ? r : peopleAt(r.x, r.y));

  // A name for a territory whose own words no other territory (but itself) has, if a few tries find one: no Kingdom of
  // Kelath beside The Kelath Highlands.
  function freshName(make, self = null) {
    const taken = new Set(), words = name => Names.own(name).map(w => w.toLowerCase());
    for (const r of S.regions) if (r !== self && r.name != null) for (const w of words(r.name)) taken.add(w);
    let name;
    for (let i = 0; i < 6 && (!name || words(name).some(w => taken.has(w))); i++) name = make();
    return name;
  }
  // A name for a territory, in the style of its people.
  function regionName(r) {
    const R = regionMap(), M = r.level === 'nation' ? R.nat : R.prov, t = M.at(r.x, r.y), st = t >= 0 ? M.stats[t] : null, F = st ? featuresOf(M, t) : {};
    if (r.level === 'nation') return freshName(() => Names.nation(r, { share: st ? st.cells / Math.max(1, landCells()) : 0.25, F }), r);
    const who = peopleOf(r) || (st ? detectCulture(st) : null);
    return freshName(() => Names.province(who, st ? landscapeOf(st) : 'plains', F), r);
  }
  function landCells() {
    if (aux.landCells != null && aux.landCellsVer === aux.landVer) return aux.landCells;
    let n = 0;
    for (let k = 0; k < S.land.length; k++) if (S.land[k] >= 128) n++;
    aux.landCellsVer = aux.landVer;
    return (aux.landCells = n);
  }

  // Brings S.regions in line with the territories: claims, new records, merged ones dropped; then capitals and the
  // tags every settlement carries (nation, province, capital), what the people of each territory are like, and a
  // name for every new territory.
  function syncRegions() {
    const R = regionMap(), keep = new Set(), recs = { key: R.key, nat: new Array(R.nat.n).fill(null), prov: new Array(R.prov.n).fill(null) }, fresh = [];
    aux.syncing = true;
    for (const level of ['nation', 'province']) {
      const M = level === 'nation' ? R.nat : R.prov, own = level === 'nation' ? recs.nat : recs.prov;
      // A nation stays with its capital (seat) when its land is split; otherwise a record claims the territory its
      // anchor lies in.
      const mine = S.regions.filter(r => r.level === level).sort((a, b) => (b.area || 0) - (a.area || 0));
      for (const r of mine) {
        const seat = r.seat != null && S.cities.find(c => c.id === r.seat), ts = seat ? M.at(seat.x, seat.y) : -1;
        const t = ts >= 0 && !own[ts] ? ts : M.at(r.x, r.y);
        if (t >= 0 && !own[t]) own[t] = r;
      }
      for (let t = 0; t < M.n; t++) {
        if (level === 'province' && (R.prov.parent[t] < 0 || R.provCount[R.prov.parent[t]] < 2)) continue; // an undivided nation has no provinces
        if (!own[t]) { own[t] = level === 'nation' ? { id: nid(), level, capital: null } : { id: nid(), level }; S.regions.push(own[t]); fresh.push([own[t], M, t]); }
        const r = own[t], a = M.anchor[t];
        r.x = r1(a.x); r.y = r1(a.y); r.area = M.stats[t].cells;
        keep.add(r.id);
      }
    }
    if (S.regions.some(r => !keep.has(r.id))) S.regions = S.regions.filter(r => keep.has(r.id));
    if (S.labels.some(L => L.region && !keep.has(L.region))) S.labels = S.labels.filter(L => !L.region || keep.has(L.region));
    // After the territories changed, a name left outside its territory moves back into it. (A name that runs out over
    // the water around its land, as fitRegionLabel lets the name of a small territory do, is in its place: before, every
    // world opened moved such a name a little, so a map was never opened quite as it was saved: P002)
    if (aux.syncKey !== R.key && !holdNames) {
      aux.syncKey = R.key;
      for (const [M, own] of [[R.nat, recs.nat], [R.prov, recs.prov]]) own.forEach((r, t) => {
        const L = r && S.labels.find(q => q.region === r.id);
        if (L && M.at(L.x, L.y) !== t && !offshore(L, M, t)) { S.labels.splice(S.labels.indexOf(L), 1); addRegionLabel(r, M, t, L); }
      });
    }
    aux.regionRecs = recs;
    NationBorders.assignColors(S.regions);
    for (const c of S.cities) {
      const tn = R.nat.at(c.x, c.y), tp = R.prov.at(c.x, c.y);
      c.nation = tn >= 0 && recs.nat[tn] ? recs.nat[tn].id : null;
      c.province = tp >= 0 && recs.prov[tp] ? recs.prov[tp].id : null;
      c.capital = false;
    }
    // A capital: the one chosen for the nation, or else its most important settlement.
    for (const r of S.regions) {
      if (r.level !== 'nation') continue;
      const inside = S.cities.filter(c => c.nation === r.id);
      let cap = inside.find(c => c.id === r.capital);
      if (!cap) for (const c of inside) if (c.cls !== 'ruins' && (!cap || rankOf(c) > rankOf(cap))) cap = c;
      if (cap) cap.capital = true;
      r.seat = cap ? cap.id : null;
    }
    settlePeoples(R, recs);
    for (const [r, M, t] of fresh) { r.name = regionName(r); if (!holdNames) addRegionLabel(r, M, t); } // nations first: a province is named in its nation's style
    aux.syncing = false;
  }

  // The two territories a border separates (territory indices at its level; equal if it doesn't close off anything).
  function borderSides(b) {
    const R = regionMap(), level = b.kind === 'province' ? 'province' : 'nation', M = level === 'nation' ? R.nat : R.prov;
    const tally = [new Map(), new Map()], p = Geo.resample(b.pts, 12);
    for (let i = 2; i < p.length - 2; i += 2) {
      const tx = p[i + 2] - p[i - 2], ty = p[i + 3] - p[i - 1], L = Math.hypot(tx, ty) || 1;
      for (const s of [0, 1]) {
        const d = s ? -9 : 9, t = M.at(p[i] - ty / L * d, p[i + 1] + tx / L * d);
        if (t >= 0) tally[s].set(t, (tally[s].get(t) || 0) + 1);
      }
    }
    const top = m => { let best = -1, n = 0; for (const [t, c] of m) if (c > n) { n = c; best = t; } return best; };
    return { level, a: top(tally[0]), b: top(tally[1]) };
  }
  const HL = [[235, 150, 30], [30, 150, 205]]; // highlight colours: the first and second territory

  // Cached vector ribbons shared by the screen, PNG, PDF and tiled poster renderers.
  function politicalBorders() {
    const R = regionMap();
    if (!aux.regionRecs || aux.regionRecs.key !== R.key) syncRegions();
    const records = aux.regionRecs.nat;
    const key = R.key + '|' + records.map(r => r ? r.id + ':' + r.borderColor : '').join('|');
    if (!aux.politicalBorders || aux.politicalBorders.key !== key) {
      aux.politicalBorders = { key, geometry: NationBorders.build(S.borders, R.nat.at, records, S.cell) };
    }
    return aux.politicalBorders.geometry;
  }

  // What the overlay tints for the current selection: [level, territory, colour index].
  function highlightParts() {
    const o = getObj(sel);
    if (!o || !S) return [];
    const R = regionMap();
    if (sel.type === 'border') {
      const s = borderSides(o);
      return [s.a, s.b].filter((t, i, a) => t >= 0 && a.indexOf(t) === i).map((t, i) => [s.level, t, i]);
    }
    const r = sel.type === 'region' ? o : sel.type === 'label' && o.region ? regionById(o.region) : null;
    if (!r) return [];
    const t = (r.level === 'nation' ? R.nat : R.prov).at(r.x, r.y);
    return t >= 0 ? [[r.level, t, 0]] : [];
  }
  function recordOf(level, t) {
    const a = aux.regionRecs;
    return a ? (level === 'nation' ? a.nat : a.prov)[t] || null : null;
  }
  // A soft-edged tint of the given territories, as a grid-sized image (cached).
  function territoryTint(parts) {
    const R = regionMap(), key = R.key + '|' + parts.join('|');
    if (aux.tint && aux.tint.key === key) return aux.tint.cv;
    const { gw, gh } = S, cv = document.createElement('canvas');
    cv.width = gw; cv.height = gh;
    const g = cv.getContext('2d'), img = g.createImageData(gw, gh), d = img.data;
    for (const [level, t, ci] of parts) {
      const id = (level === 'nation' ? R.nat : R.prov).id, col = HL[ci];
      for (let k = 0; k < id.length; k++) if (id[k] === t) { d[4 * k] = col[0]; d[4 * k + 1] = col[1]; d[4 * k + 2] = col[2]; d[4 * k + 3] = 100; }
    }
    g.putImageData(img, 0, 0);
    aux.tint = { key, cv };
    return cv;
  }

  // The territory's name on the map: along its main body (not on one of its islands), as big as fits, centred and
  // clear of the other names and the settlements. L0: an existing label to lay out anew.
  function addRegionLabel(r, M, t, L0) {
    if (r.noLabel || M.stats[t].cells < 200) return; // slivers stay unlabelled
    const nat = r.level === 'nation', L = L0 || { id: nid(), x: 0, y: 0, text: r.name, style: nat ? 'region' : 'province', size: 0, angle: 0, curve: 0, region: r.id };
    L.text = r.name; L.size = nat ? 30 : 17;
    fitRegionLabel(L, M, t);
    S.labels.push(L);
  }
  // Fits a territory's name into its main body. at: a point to keep it near (else it is centred). When its land is
  // too small for the name (an island, a narrow strip), the name may run out over the water around it.
  function fitRegionLabel(L, M, t, at) {
    const { gw } = S, a0 = cellAt(M.anchor[t].x, M.anchor[t].y), seen = new Uint8Array(M.id.length), main = [a0];
    seen[a0] = 1;
    for (let qi = 0; qi < main.length; qi++) {
      const k = main[qi], x = k % gw;
      for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) if (m >= 0 && m < seen.length && !seen[m] && M.id[m] === t && S.land[m] >= 128) { seen[m] = 1; main.push(m); }
    }
    const want = L.size, min = L.style === 'region' ? 12 : 9, block = nameMask(L);
    const opt = cells => {
      const a = Math.round(clamp(axisOf(cells).angle, -28, 28));
      return { cells, angles: Math.abs(a) > 3 ? [a, Math.round(a / 2), 0] : [0], curves: [0], at: at || M.anchor[t], near: at ? 0.2 : 0.02, room: 3, block };
    };
    const dry = opt(main), fits = fitName(L, { ...dry, sizes: [want, min] });
    if (fits && L.size >= want * 0.6) return true;
    const wet = waterAround(M, t, main, 16);
    if (wet.length) {
      const W2 = opt(main.concat(wet)), L2 = { ...L, size: want };
      if (fitName(L2, { ...W2, sizes: [want, fits ? L.size + 2 : min] })) { Object.assign(L, { x: L2.x, y: L2.y, size: L2.size, angle: L2.angle, curve: L2.curve }); return true; }
      if (!fits) return fitName(L, { ...W2, sizes: [want, min], force: true, fallback: 'min' });
    }
    return fits || fitName(L, { ...dry, sizes: [want, min], force: true, fallback: 'min' });
  }
  // Whether a territory's name lies over the water around its land as fitRegionLabel may lay it there (see waterAround):
  // its middle over open water within r cells of the territory's land, and not close to another territory's shore.
  function offshore(L, M, t, r = 16) {
    const { gw, gh, land } = S, k0 = cellAt(L.x, L.y);
    if (k0 < 0 || land[k0] >= 128 || M.id[k0] >= 0) return false;
    const x0 = k0 % gw, y0 = (k0 / gw) | 0;
    let mine = false;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const x = x0 + dx, y = y0 + dy;
      if (x < 0 || y < 0 || x >= gw || y >= gh || land[y * gw + x] < 128) continue;
      if (M.id[y * gw + x] !== t) { if (Math.abs(dx) <= 3 && Math.abs(dy) <= 3) return false; }
      else if (Math.abs(dx) + Math.abs(dy) <= r) mine = true;
    }
    return mine;
  }
  // The water within r cells of a territory's main body, and not close to another territory's shore.
  function waterAround(M, t, main, r) {
    const { gw, gh, land } = S, N = gw * gh, seen = new Uint8Array(N), out = [];
    const foreign = k => {
      const x = k % gw, y = (k / gw) | 0;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= gw || yy >= gh) continue;
        const m = yy * gw + xx;
        if (land[m] >= 128 && M.id[m] !== t) return true;
      }
      return false;
    };
    let ring = main;
    for (const k of main) seen[k] = 1;
    for (let d = 0; d < r && ring.length; d++) {
      const next = [];
      for (const k of ring) {
        const x = k % gw;
        for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) {
          if (m < 0 || m >= N || seen[m]) continue;
          seen[m] = 1;
          if (land[m] >= 128 || foreign(m)) continue;
          out.push(m); next.push(m);
        }
      }
      ring = next;
    }
    return out;
  }

  // ---------- name placement ----------
  // A name is fitted into what it names: every letter on the area's cells and clear of the other names and the
  // settlements, as big as allowed (but no smaller than still reads) and as far from the area's edges as it can be,
  // which centres it; among spots with room enough, the one nearest the preferred point.

  // Cells names keep off: the map's frame, title and compass, the settlements (buildings and names) and the other
  // labels (all but skip).
  function nameMask(skip = null) {
    const m = new Uint8Array(S.gw * S.gh);
    markDecor(m);
    for (const t of standing()) { markCity(m, t); const q = spotLabel(t); if (q) markBox(m, q.box.x0, q.box.y0, q.box.x1, q.box.y1); }
    for (const L of S.labels) if (L !== skip) markLabel(m, L);
    return m;
  }
  // The things that stand on the map with a name beside them: the settlements and the landmarks. Each has a
  // footprint (the ground it covers, and how far it rises above it) and a name.
  const standing = () => S.cities.concat(S.landmarks);
  const isMark = t => t.cls == null && t.kind != null;
  const spotLabel = t => (isMark(t) ? Landmarks.label(t) : Settlements.label(t));
  function spotBox(t) {
    if (isMark(t)) return Landmarks.bounds(t);
    const R = Settlements.radius(t);
    return { x0: t.x - R, y0: t.y - R * 1.3, x1: t.x + R, y1: t.y + R };
  }
  function markBox(m, x0, y0, x1, y1) {
    const { gw, gh, cell: c } = S, i0 = Math.max(0, Math.floor(x0 / c)), i1 = Math.min(gw - 1, Math.floor(x1 / c));
    if (i1 < i0) return;
    for (let j = Math.max(0, Math.floor(y0 / c)), j1 = Math.min(gh - 1, Math.floor(y1 / c)); j <= j1; j++) m.fill(1, j * gw + i0, j * gw + i1 + 1);
  }
  const markCity = (m, t) => { const b = spotBox(t); markBox(m, b.x0, b.y0, b.x1, b.y1); };
  // The cells under a label (its box, turned with it).
  function markLabel(m, L) {
    const b = Symbols.labelBounds(L), a = (L.angle || 0) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), { gw, gh, cell: c } = S, g = c / 2;
    const r = Math.hypot(Math.max(-b.x0, b.x1), Math.max(-b.y0, b.y1)) + c;
    const i0 = Math.max(0, Math.floor((L.x - r) / c)), i1 = Math.min(gw - 1, Math.floor((L.x + r) / c));
    const j0 = Math.max(0, Math.floor((L.y - r) / c)), j1 = Math.min(gh - 1, Math.floor((L.y + r) / c));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const dx = (i + 0.5) * c - L.x, dy = (j + 0.5) * c - L.y, lx = dx * ca + dy * sa, ly = dy * ca - dx * sa;
      if (lx >= b.x0 - g && lx <= b.x1 + g && ly >= b.y0 - g && ly <= b.y1 + g) m[j * gw + i] = 1;
    }
  }
  // The map's frame, its title, its compass rose and its scale bar.
  function markDecor(m) {
    const { W, H } = S, st = S.settings, e = st.border ? 26 : 8;
    markBox(m, 0, 0, W, e); markBox(m, 0, H - e, W, H); markBox(m, 0, 0, e, H); markBox(m, W - e, 0, W, H);
    if (st.title && st.title.trim()) {
      const fs = Math.max(26, Math.min(W, H) * 0.034), w = st.title.trim().length * fs * 0.52 + fs * 4.2, y = st.border ? 30 : 16;
      markBox(m, W / 2 - w / 2, y, W / 2 + w / 2, y + fs * 2.1);
    }
    if (st.compass) {
      const R = Math.min(W, H) * 0.07, mm = R + (st.border ? 44 : 28), pos = st.compassPos || 'br';
      const cx = pos[1] === 'l' ? mm : W - mm, cy = pos[0] === 't' ? mm + R * 0.25 : H - mm;
      markBox(m, cx - R, cy - R, cx + R, cy + R);
    }
    if (st.scaleBar) { const b = Symbols.scaleBar(S); markBox(m, b.x - 4, b.y - 4, b.x + b.w + 4, b.y + b.h + 4); }
  }
  // The main axis of an area of cells: its angle (in degrees, as labels turn) and its middle.
  function axisOf(cells) {
    const { gw, cell: c } = S;
    let n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (const k of cells) { const x = k % gw, y = (k / gw) | 0; n++; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; }
    if (!n) return { angle: 0, x: 0, y: 0 };
    const mx = sx / n, my = sy / n, vxx = sxx / n - mx * mx, vyy = syy / n - my * my, vxy = sxy / n - mx * my;
    return { angle: 0.5 * Math.atan2(2 * vxy, vxx - vyy) * 180 / Math.PI, x: (mx + 0.5) * c, y: (my + 0.5) * c };
  }
  // Points covering a label's letters and their outline, in its own frame (before it is turned): at the top, middle
  // and bottom of each letter's middle and of the gaps between letters. The end letters come first (a name that
  // doesn't fit usually sticks out at an end).
  function glyphPoints(L) {
    const Ly = Symbols.labelLayout(L), h = Ly.fs * 0.5, sp = Ly.fs * Ly.st.spacing, G = Ly.glyphs, n = G.length, P = [];
    const order = [];
    for (let a = 0, b = n - 1; a <= b; a++, b--) { order.push(a); if (b !== a) order.push(b); }
    for (const i of order) {
      const q = G[i], cr = Math.cos(q.rot), sr = Math.sin(q.rot), e = (q.w + sp) / 2;
      for (const u of i === n - 1 ? [-e, 0, e] : [-e, 0]) for (const v of [-h, 0, h]) P.push(q.x + u * cr - v * sr, q.y + u * sr + v * cr);
    }
    return P;
  }
  // Fits label L (text and style set) into an area. o: {
  //   cells: the area's cell indices; sizes: [largest, smallest]; angles, curves: the turns and bends to try;
  //   at: the preferred point, near: how much being near it counts, cap: clearance beyond which only nearness counts;
  //   room: the clearance wanted from the area's edge; block: cells to keep off (nameMask);
  //   force: place it anyway when it doesn't fit (fallback 'min': at the smallest size, else at the largest; centre:
  //   straight across the area's middle) }.
  // Sets L.x, L.y, L.size, L.angle and L.curve; returns whether it fits.
  function fitName(L, o) {
    const { gw, cell: c } = S, cells = o.cells;
    if (!cells.length) return false;
    let i0 = Infinity, j0 = Infinity, i1 = -Infinity, j1 = -Infinity;
    for (const k of cells) { const i = k % gw, j = (k / gw) | 0; if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j; }
    i0--; j0--; i1++; j1++;
    // The area on a grid of its own, with every cell's distance from the area's edge.
    const W = i1 - i0 + 1, H = j1 - j0 + 1, off = new Uint8Array(W * H).fill(1);
    for (const k of cells) off[(((k / gw) | 0) - j0) * W + (k % gw) - i0] = 0;
    const D = Geo.chamfer(off, W, H), X0 = i0 * c, Y0 = j0 * c, block = o.block, at = o.at, near = o.near || 0, cap = o.cap || Infinity;
    // Spots to try (fewer on big areas), the deepest first so that poor ones are dropped early.
    const step = Math.max(1, Math.round(Math.sqrt(cells.length / 1500))), cand = [];
    for (let j = 1; j < H - 1; j += step) for (let i = 1; i < W - 1; i += step) if (!off[j * W + i]) cand.push(j * W + i);
    if (at) { const i = Math.floor((at.x - X0) / c), j = Math.floor((at.y - Y0) / c); if (i > 0 && j > 0 && i < W - 1 && j < H - 1 && !off[j * W + i]) cand.push(j * W + i); }
    cand.sort((p, q) => D[q] - D[p]);
    const angles = o.angles || [0], was = { size: L.size, curve: L.curve };
    let curves = o.curves || [0];
    // The best spot at one size: with every letter inside and none on a blocked cell (loose: the fewest outside
    // and blocked), the most clearance, then the nearest; straight, level names are preferred a little.
    const bestAt = (size, loose) => {
      let top = null;
      for (const cv of curves) {
        L.size = size; L.curve = cv;
        const P = glyphPoints(L), n = P.length / 2, ox = new Float32Array(n), oy = new Float32Array(n);
        for (const an of angles) {
          const ca = Math.cos(an * Math.PI / 180), sa = Math.sin(an * Math.PI / 180), pen = size * (0.7 * Math.abs(cv) / 100 + 0.12 * Math.abs(an) / 30);
          for (let q = 0; q < n; q++) { ox[q] = P[2 * q] * ca - P[2 * q + 1] * sa; oy[q] = P[2 * q] * sa + P[2 * q + 1] * ca; }
          for (const s0 of cand) {
            const cx = X0 + (s0 % W + 0.5) * c, cy = Y0 + (Math.floor(s0 / W) + 0.5) * c, far = at ? near * Math.hypot(cx - at.x, cy - at.y) : 0;
            let m = Infinity, out = 0, hit = 0, dead = false;
            for (let q = 0; q < n; q++) {
              const i = Math.floor((cx + ox[q] - X0) / c), j = Math.floor((cy + oy[q] - Y0) / c);
              const d = i < 0 || j < 0 || i >= W || j >= H ? 0 : D[j * W + i];
              if (d === 0) { if (!loose) { dead = true; break; } out++; continue; }
              if (block && block[(j + j0) * gw + i + i0]) { if (!loose) { dead = true; break; } hit++; }
              if (d < m) { m = d; if (!loose && top && Math.min((m - 0.5) * c, cap) - far - pen <= top.s) { dead = true; break; } }
            }
            if (dead) continue;
            const clear = m === Infinity ? 0 : (m - 0.5) * c;
            if (!loose && clear < (o.room || 0)) continue;
            const s = Math.min(clear, cap) - far - pen - out * 25 - hit * 60; // over its edge a little is better than over another name
            if (!top || s > top.s) top = { s, x: cx, y: cy, size, angle: an, curve: cv, loose };
          }
        }
      }
      return top;
    };
    const big = o.sizes[0], small = Math.min(o.sizes[1], big);
    let got = bestAt(big, false);
    if (!got) { // the largest size that fits
      let lo = small, hi = big - 1;
      while (lo <= hi) { const mid = (lo + hi + 1) >> 1, r = bestAt(mid, false); if (r) { got = r; lo = mid + 1; } else hi = mid - 1; }
    }
    if (!got && o.force) {
      if (o.centre && cand.length) { cand.length = 1; curves = [0]; } // straight, at the deepest point
      got = bestAt(o.fallback === 'min' ? small : big, true);
    }
    if (!got) { L.size = was.size; L.curve = was.curve; return false; }
    L.x = r1(got.x); L.y = r1(got.y); L.size = got.size; L.angle = got.angle; L.curve = got.curve;
    return !got.loose;
  }
  // The cells of what a label at (x, y) names: the water body it is on, else the connected land of a kind there (a
  // biome's land with its mountains, a kind of land, or 'any' land), within reach of the point.
  function areaAt(x, y, kind, reach) {
    const { gw, gh, cell: c, land } = S, k0 = cellAt(x, y);
    if (k0 < 0) return [];
    const wb = waters().id, b0 = wb[k0], bi = BIO_KIND.indexOf(kind);
    const same = b0 ? k => wb[k] === b0 : bi > 0 ? k => S.bio[k] === bi && land[k] >= 128 : kind === 'any' ? k => land[k] >= 128 : k => land[k] >= 128 && kindOfCell(k) === kind;
    if (!same(k0)) return [];
    const r2 = (reach / c) ** 2, x0 = k0 % gw, y0 = (k0 / gw) | 0, seen = new Uint8Array(gw * gh), out = [k0];
    seen[k0] = 1;
    for (let q = 0; q < out.length; q++) {
      const k = out[q], x = k % gw;
      for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) {
        if (m < 0 || m >= seen.length || seen[m]) continue;
        seen[m] = 1;
        const dx = m % gw - x0, dy = ((m / gw) | 0) - y0;
        if (dx * dx + dy * dy <= r2 && same(m)) out.push(m);
      }
    }
    return out;
  }
  // Fits a free label into what it names: the whole lake it is on, the sea around it, or the patch of land of its
  // kind (any land, for the name of a region) within reach. at: the point it is for; kind: what it names (else what
  // is at that point); reach: how far from the point, in label lengths.
  // turn: how far the name may be turned to lie along the area (in degrees; else by what it lies on).
  function fitLabel(L, at, force = true, kind = null, reach = 0.8, turn = null) {
    const here = kindAt(at.x, at.y), lake = here === 'lake', sea = here === 'sea', b = Symbols.labelBounds(L);
    const cells = areaAt(at.x, at.y, kind || (L.style === 'region' || L.style === 'province' ? 'any' : here), lake ? Infinity : clamp((b.x1 - b.x0) * reach, 100, 900));
    const lim = turn != null ? turn : lake ? 75 : sea ? 12 : 30, a = Math.round(clamp(axisOf(cells).angle, -lim, lim));
    return fitName(L, {
      cells, sizes: [L.size, lake ? 10 : sea ? 14 : 11], angles: Math.abs(a) > 3 ? [a, Math.round(a / 2), 0] : [0],
      curves: lake ? [0, 25, -25, 45, -45, 65, -65] : L.style === 'feature' ? [0, 20, -20, 35, -35] : [0, 12, -12],
      at, near: lake ? 0 : 0.1, cap: lake ? Infinity : L.size * 1.5, room: lake ? 2 : sea ? 8 : 3,
      block: nameMask(L), force, fallback: lake ? 'min' : 'max', centre: lake, // a lake too small for its name: across its middle
    });
  }
  // Settlement names go where they cover no other name and no settlement: where they are if that is free, else below,
  // above, right or left. The most important places choose first; names of settlements not in the list stay put.
  // The names of landmarks are placed the same way, after those of the settlements.
  function arrangeCityNames(list) {
    const { gw, gh, cell: c, W, H } = S, m = new Uint8Array(gw * gh), mine = new Set(list.map(t => t.id));
    markDecor(m);
    for (const t of standing()) {
      markCity(m, t);
      const q = !mine.has(t.id) && spotLabel(t);
      if (q) markBox(m, q.box.x0, q.box.y0, q.box.x1, q.box.y1);
    }
    for (const L of S.labels) markLabel(m, L);
    const weight = t => (isMark(t) ? -1 : (t.capital ? 1000 : 0) + rankOf(t));
    for (const t of list.slice().sort((a, b) => weight(b) - weight(a))) {
      if (t.labelPos === 'none' || !t.name) continue;
      const own = spotBox(t);
      const hits = b => {
        let n = b.x0 < 20 || b.y0 < 20 || b.x1 > W - 20 || b.y1 > H - 20 ? 50 : 0;
        for (let j = Math.max(0, Math.floor((b.y0 + 1) / c)), j1 = Math.min(gh - 1, Math.floor((b.y1 - 1) / c)); j <= j1; j++) {
          for (let i = Math.max(0, Math.floor((b.x0 + 1) / c)), i1 = Math.min(gw - 1, Math.floor((b.x1 - 1) / c)); i <= i1; i++) {
            if (!m[j * gw + i]) continue;
            const x = (i + 0.5) * c, y = (j + 0.5) * c;
            if (x >= own.x0 - c && x <= own.x1 + c && y >= own.y0 - c && y <= own.y1 + c) continue; // its own buildings
            n++;
          }
        }
        return n;
      };
      let best = null;
      for (const pos of [...new Set([t.labelPos || 'below', 'below', 'above', 'right', 'left'])]) {
        t.labelPos = pos;
        const n = hits(spotLabel(t).box);
        if (!best || n < best.n) best = { pos, n };
        if (!n) break;
      }
      t.labelPos = best.pos;
      const q = spotLabel(t);
      markBox(m, q.box.x0, q.box.y0, q.box.x1, q.box.y1);
    }
  }
  // Lays the names out anew: settlements' first, then every nation's and province's (free labels stay as they are).
  function tidyNames() {
    const R = regionMap();
    if (!aux.regionRecs || aux.regionRecs.key !== R.key) syncRegions();
    const recs = aux.regionRecs, old = S.labels.filter(L => L.region);
    S.labels = S.labels.filter(L => !L.region);
    arrangeCityNames(standing());
    for (const [M, own] of [[R.nat, recs.nat], [R.prov, recs.prov]]) {
      const order = own.map((r, t) => [r, t]).filter(([r]) => r).sort((p, q) => M.stats[q[1]].cells - M.stats[p[1]].cells);
      for (const [r, t] of order) addRegionLabel(r, M, t, old.find(L => L.region === r.id));
    }
  }

  // ---------- settlements & labels ----------
  // What a place has, as the flags names are chosen by (see Names); inBiome and onTerrain: the flag of the biome it
  // stands in and of the terrain it stands on (or in a clearing of: most of what is around it), where that is one a
  // people can be strangers to.
  const BIO_FLAG = [null, 'jungle', 'cold', 'ice', 'mushroom', 'blessed', 'cursed', 'volcano'], TER_FLAG = [null, 'forest', 'forest', 'peaks', null, 'desert', 'swamp'];
  function envAt(x, y) {
    let water = 0, lake = 0, n = 0;
    const wb = waters().id, T = new Array(8).fill(0), B = new Array(8).fill(0);
    for (let dy = -60; dy <= 60; dy += 15) for (let dx = -60; dx <= 60; dx += 15) {
      const k = cellAt(x + dx, y + dy);
      n++;
      if (k < 0 || S.land[k] < 128) { water++; if (k >= 0 && wb[k] > 1) lake++; }
      else { T[S.ter[k]]++; B[S.bio[k]]++; }
    }
    const f = (...ids) => ids.reduce((a, i) => a + T[i], 0) / n, fb = (...ids) => ids.reduce((a, i) => a + B[i], 0) / n;
    const river = S.rivers.some(r => Geo.nearestOnPolyline(r.pts, x, y).d < 30), coast = water / n > 0.08, lakeSide = coast && lake * 2 > water;
    const mountain = f(3, 4) > 0.2, peaks = f(3) > 0.1, hills = f(4) > 0.15;
    return {
      // high: among hills or mountains, or on high ground
      coast, lake: lakeSide, sea: coast && !lakeSide, mountain, peaks, hills, high: mountain || peaks || hills || altAt(x, y) >= HIGH_ALT, forest: f(1, 2) > 0.3,
      desert: f(5) > 0.25, swamp: f(6) > 0.25, open: f(0) > 0.45, jungle: fb(1) > 0.25, cold: fb(2, 3) > 0.25, ice: fb(3) > 0.25, mushroom: fb(4) > 0.2,
      blessed: fb(5) > 0.2, cursed: fb(6) > 0.2, volcano: fb(7) > 0.15, river, centre: terAt(x, y), biome: bioAt(x, y),
      inBiome: BIO_FLAG[bioAt(x, y)], onTerrain: TER_FLAG[terAt(x, y)] || (f(1, 2) > 0.5 ? 'forest' : f(3) > 0.5 ? 'peaks' : f(5) > 0.5 ? 'desert' : f(6) > 0.5 ? 'swamp' : null),
    };
  }

  // Pick a settlement class that suits the spot.
  function autoClass(env, r) {
    if (env.coast) return r < 0.55 ? 'harbor' : r < 0.85 ? 'village' : 'town';
    if (env.volcano) return r < 0.45 ? 'mine' : r < 0.75 ? 'fortress' : 'temple';
    if (env.cursed) return r < 0.4 ? 'ruins' : r < 0.65 ? 'tower' : r < 0.82 ? 'temple' : 'village';
    if (env.blessed) return r < 0.4 ? 'temple' : r < 0.7 ? 'village' : r < 0.88 ? 'town' : 'farm';
    if (env.biome === BIO.glacier) return r < 0.4 ? 'fortress' : r < 0.7 ? 'tower' : 'mine';
    if (env.centre === 3 || env.mountain) return r < 0.38 ? 'mine' : r < 0.54 ? 'quarry' : r < 0.82 ? 'fortress' : 'tower';
    if (env.centre === 4) return r < 0.26 ? 'fortress' : r < 0.42 ? 'mine' : r < 0.56 ? 'quarry' : r < 0.68 ? 'tower' : 'village';
    if (env.cold) return r < 0.7 ? 'village' : r < 0.85 ? 'tower' : 'fortress';
    if (env.mushroom) return r < 0.6 ? 'village' : r < 0.8 ? 'tower' : 'temple';
    if (env.jungle) return r < 0.55 ? 'village' : r < 0.75 ? 'temple' : r < 0.9 ? 'ruins' : 'town';
    if (env.desert) return r < 0.6 ? 'village' : r < 0.85 ? 'town' : 'temple';
    if (env.swamp) return r < 0.8 ? 'village' : 'ruins';
    if (env.forest) return r < 0.16 ? 'temple' : r < 0.26 ? 'tower' : r < 0.56 ? 'forester' : 'village';
    return r < 0.4 ? 'farm' : r < 0.75 ? 'village' : r < 0.9 ? 'town' : 'temple';
  }
  function autoStage(cls, env, r) {
    let s = 1 + Math.floor(r * 3) + (env.river ? 1 : 0) + (env.coast && cls !== 'farm' ? 1 : 0);
    if (cls === 'city') s = Math.max(s, 2);
    return clamp(s, 1, 5);
  }
  // A name for a settlement there, in the style of the people of its nation: one no other settlement (but itself) has,
  // if a few tries find one.
  function settlementName(cls, stage, x, y, env = envAt(x, y), self = null) {
    const who = peopleAt(x, y), taken = new Set();
    // (a place that smelts ore may be named as a mining place is: Kardelve, Stonepit)
    if (self && self.cls !== 'mine') { const p = economy().byId.get(self.id); if (p && p.work.iron) env = Object.assign({}, env, { mine: true }); }
    for (const c of S.cities) if (c !== self) taken.add(c.name);
    let name;
    for (let i = 0; i < 6 && (!name || taken.has(name)); i++) name = Names.forClass(cls, stage, env, who);
    return name;
  }
  function newSettlement(x, y, cls, stage, env, name) {
    return Settlements.migrate({ id: nid(), x: r1(x), y: r1(y), cls, stage, seed: (Math.random() * 4294967295) >>> 0 || 1, style: 'auto', harbor: 'auto', name: name || settlementName(cls, stage, x, y, env), labelPos: 'below' });
  }

  const nearRiver = (x, y, d) => S.rivers.some(r => Geo.nearestOnPolyline(r.pts, x, y).d < d);
  // The river a fork leaves: the one its first point lies right on (as Build's riverWidths takes it), or null.
  const forkSource = o => (bodyAt(o.pts[0], o.pts[1]) > 1 ? null : S.rivers.find(r => r !== o && Geo.nearestOnPolyline(r.pts, o.pts[0], o.pts[1]).d < 3) || null);

  function kindAt(x, y) {
    const b = bodyAt(x, y);
    if (b) return b === 1 ? 'sea' : 'lake';
    return kindOfCell(cellAt(x, y));
  }
  // Inside a biome the biome names the place, except its peaks: mountains (volcanoes in the ashlands).
  const TER_KIND = { 1: 'forest', 2: 'forest', 3: 'mountain', 4: 'hills', 5: 'desert', 6: 'swamp' };
  function kindOfCell(k) {
    const t = S.ter[k], bi = S.bio[k];
    if (bi) return t === TER.mountains ? (bi === BIO.ashlands ? 'volcano' : 'mountain') : BIO_KIND[bi];
    return TER_KIND[t] || 'land';
  }
  const LABEL_SIZE = { region: 30, sea: 22, feature: 16, province: 15 };
  // Which kind of name a label gets: water labels name the sea or the lake they sit on.
  const GEO_KINDS = ['river', 'island', 'cape', 'bay', 'strait'], GEO_SIZE = { river: 11, island: 13, cape: 13, bay: 16, strait: 14 };
  const labelKind = (style, kind) => {
    if (GEO_KINDS.includes(kind)) return kind; // a river, or a part of the coast, is named as what it is
    const wet = kind === 'sea' || kind === 'lake';
    if (style === 'sea') return kind === 'lake' ? 'lake' : 'sea';
    return wet ? 'land' : kind;
  };
  // What a free label names: what it was made for (a river, a cape...), else what it lies on.
  const kindOfLabel = L => labelKind(L.style, L.kind || kindAt(L.x, L.y));

  function placeCity(p) {
    if (landAt(p.x, p.y) < 128) { toast('Settlements need land — click on the coast or inland'); return; }
    pushUndo();
    const env = envAt(p.x, p.y);
    const cls = opts.cityCls === 'auto' ? autoClass(env, Math.random()) : opts.cityCls;
    const stage = opts.cityStage === 'auto' ? autoStage(cls, env, Math.random()) : +opts.cityStage;
    const c = newSettlement(p.x, p.y, cls, stage, env, 'New ' + cls);
    S.cities.push(c);
    keepBordersClear([c]);
    // It is named once it stands: with it, its people may be more advanced than they were.
    if (opts.autoName) { syncRegions(); c.name = settlementName(cls, stage, c.x, c.y, env, c); }
    arrangeCityNames([c]);
    touched('obj');
    select({ type: 'city', id: c.id }); // once it has its nation and province tags
    toast(`${c.name} — ${Settlements.stageName(c)} (${clsName(cls)}, stage ${stage})`);
  }

  function placeLabel(p) {
    pushUndo();
    // On Auto a click names what lies there: a river, an island, a cape, a bay or a strait as well as the sea, a
    // lake and the land of a kind.
    const f = opts.labelStyle === 'auto' ? featureAt(p) : { kind: kindAt(p.x, p.y) }, kind = f.kind;
    if (kind === 'river') {
      const r = f.river, had = riverLabel(r);
      if (!had) nameRiver(r, r.name || riverName(r));
      const L = riverLabel(r);
      touched('obj');
      select(L ? { type: 'label', id: L.id } : { type: 'river', id: r.id });
      toast(had ? `${r.name} bears its name already` : L ? `${r.name} — its name lies along the river` : `${r.name} — the river is too short or too winding for its name to lie along it`);
      return;
    }
    const geo = GEO_KINDS.includes(kind);
    let style = opts.labelStyle;
    if (style === 'auto') style = ['sea', 'lake', 'bay', 'strait'].includes(kind) ? 'sea' : kind === 'land' ? 'region' : 'feature';
    const env = Object.assign(envAt(p.x, p.y), f.small ? { small: true } : null), who = kind === 'sea' ? peopleAt(p.x, p.y) : peopleNear(p.x, p.y);
    const L = { id: nid(), x: r1(p.x), y: r1(p.y), text: Names.region(labelKind(style, kind), who, env), style, size: geo ? GEO_SIZE[kind] : kind === 'lake' && style === 'sea' ? 17 : LABEL_SIZE[style], angle: 0, curve: 0 };
    if (geo) L.kind = kind;
    // centred on what it names, as big as fits there, clear of the other names
    if (kind === 'island') fitIsland(L, f.id); else if (kind === 'cape') fitCape(L, f.k) || fitLabel(L, p); else fitLabel(L, p, true, null, 0.8, kind === 'strait' ? 70 : null);
    S.labels.push(L);
    select({ type: 'label', id: L.id });
    touched('obj');
  }

  // ---------- landmarks ----------
  // The place a landmark is drawn for: the one chosen for it, or the one it stands in.
  const placeOfMark = m => Landmarks.resolve(m, S, waters());
  // The people who name what lies at a point: on the water, those of the nearest land (within some 300 units).
  function peopleNear(x, y) {
    const who = peopleAt(x, y);
    if (who || landAt(x, y) >= 128) return who;
    for (let r = 16; r <= 320; r += 16) for (let a = 0; a < 12; a++) {
      const px = x + Math.cos(a * Math.PI / 6 + r) * r, py = y + Math.sin(a * Math.PI / 6 + r) * r;
      if (landAt(px, py) >= 128) { const w = peopleAt(px, py); if (w) return w; }
    }
    return null;
  }
  // A name for a landmark of a kind, in the form it has in a place and in the style of the people there: one no
  // other landmark (but itself) has, if a few tries find one.
  function landmarkName(kind, place, x, y, self = null) {
    const who = peopleNear(x, y), env = envAt(x, y), taken = new Set(), area = areaNameAt(x, y);
    for (const m of S.landmarks) if (m !== self) taken.add(m.name);
    let name;
    for (let i = 0; i < 6 && (!name || taken.has(name)); i++) name = Names.landmark(kind, place, env, who, area);
    return name;
  }
  // The name of the named land or water a point lies in, if it has one: that of the nearest label that names the
  // forest, hills, mountains, desert, marsh or biome land the point stands in, or the lake, bay, strait or sea it lies
  // on (the names of nations and provinces, of rivers, capes and islands are not names of the ground itself). A
  // landmark there is named for it (see Names.landmark): a boulder in the Grimbarrow Hills is the Grimbarrow Stone.
  function areaNameAt(x, y) {
    const k = cellAt(x, y), here = k < 0 ? 'land' : kindAt(x, y);
    if (here === 'land') return null; // open land has no name but its territory's
    let best = null;
    for (const L of S.labels) {
      if (L.region || L.river != null || !L.text || ['cape', 'island', 'river'].includes(L.kind)) continue;
      const d = Math.hypot(L.x - x, L.y - y), b = Symbols.labelBounds(L), w = b.x1 - b.x0, reach = L.kind === 'bay' || L.kind === 'strait' ? w * 1.2 : Math.max(500, w * 2);
      if (d > reach || (best && d >= best.d) || kindAt(L.x, L.y) !== here) continue;
      if (here === 'lake' ? bodyAt(L.x, L.y) !== bodyAt(x, y) : !areaAt(L.x, L.y, here, d + 8).includes(k)) continue;
      best = { d, name: L.text };
    }
    return best && best.name;
  }
  let lastMark = null; // (on Auto, no kind twice in a row)
  function placeLandmark(p) {
    pushUndo();
    const place = Landmarks.placeAt(S, waters(), p.x, p.y), kind = opts.markKind === 'auto' ? Landmarks.autoKind(place, Math.random(), lastMark ? [lastMark] : []) : opts.markKind;
    lastMark = kind;
    const m = Landmarks.migrate({ id: nid(), x: r1(p.x), y: r1(p.y), kind, variant: 'auto', size: 1, seed: (Math.random() * 4294967295) >>> 0 || 1, name: '', labelPos: 'below' });
    if (opts.autoName) m.name = landmarkName(kind, place, m.x, m.y);
    S.landmarks.push(m);
    arrangeCityNames([m]);
    touched('obj');
    select({ type: 'landmark', id: m.id });
    toast(`${m.name ? m.name + ' — ' : ''}${Landmarks.variantName(kind, place)} (a ${Landmarks.kindName(kind).toLowerCase()} ${Landmarks.placePhrase(place)})`);
  }

  // ---------- the names of rivers and of the coast ----------
  const riverLabel = r => S.labels.find(L => L.river === r.id) || null;
  const riverMid = r => { const q = Geo.resample(r.pts, 12), i = (q.length >> 2) * 2; return { x: q[i], y: q[i + 1] }; };
  // A name for a river, in the style of the people it runs through: one no other river has, if a few tries find one.
  function riverName(r) {
    const p = riverMid(r), env = Object.assign(envAt(p.x, p.y), { small: r.width <= 2.2, big: r.width >= 6.5 }), who = peopleNear(p.x, p.y);
    const taken = new Set(S.rivers.filter(o => o !== r && o.name).map(o => o.name));
    let name;
    for (let i = 0; i < 6 && (!name || taken.has(name)); i++) name = Names.region('river', who, env);
    return name;
  }
  // Gives a river its name, and writes it along the river (see fitRiverLabel). show: put it on the map if it is not
  // there yet. With no name, the name on the map goes too.
  function nameRiver(r, text, show = true) {
    r.name = text;
    const L = riverLabel(r);
    if (!text) { if (L) S.labels.splice(S.labels.indexOf(L), 1); delete r.name; return; }
    if (L) { L.text = text; fitRiverLabel(L, r, { x: L.x, y: L.y }); return; }
    if (!show) return;
    const N = { id: nid(), x: 0, y: 0, text, style: 'sea', size: GEO_SIZE.river, angle: 0, curve: 0, river: r.id, kind: 'river' };
    if (fitRiverLabel(N, r)) S.labels.push(N);
  }
  // Lays a river's name along the river: beside a stretch of it that is as long as the name, turned as that stretch
  // runs and bent as it bends, clear of the other names. near: a point to keep it close to (else it lies a little
  // below the river's middle). Returns whether there is room for it; if not, the label is left as it was.
  function fitRiverLabel(L, r, near = null) {
    const step = 6, q = Geo.resample(r.pts, step), n = q.length / 2, block = nameMask(L), { gw, gh, cell: c } = S;
    const was = { x: L.x, y: L.y, size: L.size, angle: L.angle, curve: L.curve }, base = clamp(Math.round(8.5 + r.width * 0.55), 9, 14);
    let best = null;
    for (let fs = base; fs >= Math.max(8, base - 3) && !best; fs--) {
      L.size = fs; L.curve = 0; L.angle = 0;
      const total = Symbols.labelLayout(L).total, half = Math.ceil((total + fs) / 2 / step), off = r.width * 0.6 + fs * 0.6 + 1.5;
      for (let i = half; i < n - half; i++) {
        const ax = q[2 * (i - half)], ay = q[2 * (i - half) + 1], bx = q[2 * (i + half)], by = q[2 * (i + half) + 1], mx = q[2 * i], my = q[2 * i + 1];
        let dx = bx - ax, dy = by - ay;
        const len = Math.hypot(dx, dy);
        if (len < total * 0.8) continue; // the river doubles back here
        if (dx < 0) { dx = -dx; dy = -dy; } // a name reads from left to right
        const ux = dx / len, uy = dy / len, ang = Math.atan2(uy, ux) * 180 / Math.PI;
        if (Math.abs(ang) > 78) continue;
        // In the name's own frame (along it, and across it down the page): how far the stretch bows from the line
        // through its ends, and how well a bow of that depth follows it.
        const cx = (ax + bx) / 2, cy = (ay + by) / 2, sag = (mx - cx) * -uy + (my - cy) * ux;
        let err = 0;
        for (let j = i - half; j <= i + half; j++) {
          const lx = (q[2 * j] - cx) * ux + (q[2 * j + 1] - cy) * uy, ly = (q[2 * j] - cx) * -uy + (q[2 * j + 1] - cy) * ux;
          err = Math.max(err, Math.abs(ly - sag * (1 - (2 * lx / len) ** 2)));
        }
        if (err > fs * 1.1) continue;
        const rad = Math.abs(sag) > 0.5 ? (len * len / 4 + sag * sag) / (2 * Math.abs(sag)) : Infinity;
        const bend = -Math.sign(sag) * total / rad / 1.5 * 100;
        if (Math.abs(bend) > 48) continue; // (a name bent round a tight meander reads badly)
        L.angle = Math.round(ang); L.curve = Math.round(bend) || 0;
        const P = glyphPoints(L), ca = Math.cos(L.angle * Math.PI / 180), sa = Math.sin(L.angle * Math.PI / 180);
        for (const side of [-1, 1]) { // above the river, else below it
          const x0 = mx - side * off * uy, y0 = my + side * off * ux;
          let hit = false;
          for (let g = 0; g < P.length && !hit; g += 2) {
            const ci = Math.floor((x0 + P[g] * ca - P[g + 1] * sa) / c), cj = Math.floor((y0 + P[g] * sa + P[g + 1] * ca) / c);
            hit = ci < 0 || cj < 0 || ci >= gw || cj >= gh || !!block[cj * gw + ci];
          }
          if (hit) continue;
          const s = -err * 2 - Math.abs(bend) * 0.12 - Math.abs(ang) * 0.06 - (side > 0 ? 3 : 0) - (near ? Math.hypot(x0 - near.x, y0 - near.y) * 0.08 : Math.abs(i / n - 0.55) * 8);
          if (!best || s > best.s) best = { s, x: x0, y: y0, size: fs, angle: L.angle, curve: L.curve };
        }
      }
    }
    Object.assign(L, best ? { x: r1(best.x), y: r1(best.y), size: best.size, angle: best.angle, curve: best.curve } : was);
    return !!best;
  }

  // What the coast is like, for naming its parts (worked out anew when the land changes):
  //   comp, size: the piece of land every cell of land belongs to, and how many cells each piece has;
  //   near, dist: for every cell of water the piece of land nearest to it, and how far that is (in cells);
  //   inland: for every cell of land how far the water is (in cells);
  //   frac(k): how much of what lies within COAST.r cells of a cell is land;
  //   strait: the cells of sea in a narrow water between two pieces of land (each of COAST.piece cells or more).
  const COAST = { r: 12, strait: 9, piece: 60, isle: 0.05, reach: 40, bay: 0.6 }; // (bay: how shut in the water of a bay is)
  function coastInfo() {
    if (aux.coast && aux.coast.ver === aux.landVer) return aux.coast;
    const { gw, gh, land } = S, N = gw * gh, comp = new Int32Array(N).fill(-1), size = [], q = new Int32Array(N), wb = waters().id;
    const around = k => { const x = k % gw; return [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]; };
    for (let k0 = 0; k0 < N; k0++) {
      if (comp[k0] >= 0 || land[k0] < 128) continue;
      const id = size.length;
      let h = 0, t = 0;
      q[t++] = k0; comp[k0] = id;
      while (h < t) for (const m of around(q[h++])) if (m >= 0 && m < N && comp[m] < 0 && land[m] >= 128) { comp[m] = id; q[t++] = m; }
      size.push(t);
    }
    const near = comp.slice(), dist = new Int32Array(N), water = new Uint8Array(N);
    let h = 0, t = 0;
    for (let k = 0; k < N; k++) { if (comp[k] >= 0) q[t++] = k; else water[k] = 1; }
    while (h < t) { const k = q[h++]; for (const m of around(k)) if (m >= 0 && m < N && near[m] < 0) { near[m] = near[k]; dist[m] = dist[k] + 1; q[t++] = m; } }
    const I = new Int32Array((gw + 1) * (gh + 1)), w1 = gw + 1;
    for (let j = 0; j < gh; j++) { let row = 0; for (let i = 0; i < gw; i++) { if (land[j * gw + i] >= 128) row++; I[(j + 1) * w1 + i + 1] = I[j * w1 + i + 1] + row; } }
    const frac = k => {
      const i = k % gw, j = (k / gw) | 0, r = COAST.r, i0 = Math.max(0, i - r), i1 = Math.min(gw, i + r + 1), j0 = Math.max(0, j - r), j1 = Math.min(gh, j + r + 1);
      return (I[j1 * w1 + i1] - I[j0 * w1 + i1] - I[j1 * w1 + i0] + I[j0 * w1 + i0]) / ((i1 - i0) * (j1 - j0));
    };
    const strait = new Uint8Array(N), big = id => id >= 0 && size[id] >= COAST.piece;
    for (let k = 0; k < N; k++) {
      if (wb[k] !== 1 || dist[k] > COAST.strait || !big(near[k])) continue;
      for (const m of [k % gw < gw - 1 ? k + 1 : -1, k + gw]) if (m >= 0 && m < N && wb[m] === 1 && near[m] !== near[k] && big(near[m])) { strait[k] = strait[m] = 1; break; }
    }
    const total = size.reduce((a, b) => a + b, 0);
    // How shut in a cell of water is: the share of sixteen directions in which land lies within COAST.reach cells.
    const memo = new Float32Array(N).fill(-1);
    const shut = k => {
      if (memo[k] >= 0) return memo[k];
      const x0 = k % gw + 0.5, y0 = ((k / gw) | 0) + 0.5;
      let hit = 0;
      for (let a = 0; a < 16; a++) {
        const dx = Math.cos(a * Math.PI / 8), dy = Math.sin(a * Math.PI / 8);
        for (let s = 2; s <= COAST.reach; s += 1.5) {
          const i = Math.floor(x0 + dx * s), j = Math.floor(y0 + dy * s);
          if (i < 0 || j < 0 || i >= gw || j >= gh) break;
          if (land[j * gw + i] >= 128) { hit++; break; }
        }
      }
      return (memo[k] = hit / 16);
    };
    return (aux.coast = { ver: aux.landVer, comp, size, near, dist, inland: Geo.chamfer(water, gw, gh), frac, shut, strait, total, isle: id => size.length > 1 && size[id] < Math.max(800, total * COAST.isle) });
  }
  // What a click names beyond the kind of land there (kindAt): a river, an island, a cape, a bay or a strait.
  function featureAt(p) {
    const k = cellAt(p.x, p.y), b = bodyAt(p.x, p.y);
    if (k < 0) return { kind: 'sea' };
    let river = null;
    if (b !== 1) for (const r of S.rivers) { const d = Geo.nearestOnPolyline(r.pts, p.x, p.y).d - r.width / 2; if (d < 6 && (!river || d < river.d)) river = { r, d }; }
    if (river) return { kind: 'river', river: river.r };
    if (b > 1) return { kind: 'lake' };
    const C = coastInfo(), { gw, gh } = S, i0 = k % gw, j0 = (k / gw) | 0;
    if (b === 1) {
      for (let j = Math.max(0, j0 - 2); j <= Math.min(gh - 1, j0 + 2); j++) for (let i = Math.max(0, i0 - 2); i <= Math.min(gw - 1, i0 + 2); i++) if (C.strait[j * gw + i]) return { kind: 'strait' };
      if (C.dist[k] <= COAST.reach && C.shut(k) >= COAST.bay) return { kind: 'bay', small: bayCells(C, k, 160).length < 160 };
      return { kind: 'sea' };
    }
    const kind = kindOfCell(k), id = C.comp[k];
    if (C.isle(id) && (kind === 'land' || C.size[id] < 150)) return { kind: 'island', id, small: C.size[id] < 60 };
    if (kind === 'land' && C.inland[k] <= 7 && C.frac(k) <= 0.36 && !C.isle(id)) return { kind: 'cape', k };
    return { kind };
  }
  // The cells of a bay around one of them: the sea there with land on most sides (up to max cells).
  function bayCells(C, k0, max = 4000) {
    const { gw } = S, N = C.comp.length, wb = waters().id, seen = new Set([k0]), out = [k0];
    for (let h = 0; h < out.length && out.length < max; h++) {
      const k = out[h], x = k % gw;
      for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) if (m >= 0 && m < N && !seen.has(m) && wb[m] === 1 && C.shut(m) >= COAST.bay) { seen.add(m); out.push(m); }
    }
    return out;
  }
  // An island's name: on the island where that is big enough to hold it, else on the water beside it.
  function fitIsland(L, id, force = true) {
    const C = coastInfo(), cells = [];
    for (let k = 0; k < C.comp.length; k++) if (C.comp[k] === id) cells.push(k);
    if (!cells.length) return false;
    const wet = waterAround({ id: C.comp }, id, cells, 14), a = axisOf(cells);
    return fitName(L, { cells: cells.length < 450 && wet.length ? wet : cells.concat(wet), sizes: [L.size, 10], angles: [0], curves: [0, 15, -15], at: { x: a.x, y: a.y }, near: 0.25, room: 1,
      block: nameMask(L), force, fallback: 'min' });
  }
  // A cape's name: on the sea, just off the point.
  function fitCape(L, k, force = true) {
    const C = coastInfo(), { gw, gh, cell: c, land } = S, i0 = k % gw, j0 = (k / gw) | 0;
    let sx = 0, sy = 0;
    for (let dj = -10; dj <= 10; dj++) for (let di = -10; di <= 10; di++) {
      const i = i0 + di, j = j0 + dj;
      if (i >= 0 && j >= 0 && i < gw && j < gh && land[j * gw + i] >= 128) { sx += di; sy += dj; }
    }
    const d = Math.hypot(sx, sy) || 1, ux = -sx / d, uy = -sy / d; // out to sea: away from the land about the point
    for (let s = 3; s <= 30; s++) {
      const x = (i0 + 0.5 + ux * s) * c, y = (j0 + 0.5 + uy * s) * c, m = cellAt(x, y);
      if (m >= 0 && waters().id[m] === 1 && C.dist[m] >= 3) return fitLabel(L, { x, y }, force, null, 1);
    }
    return false;
  }
  // The parts of the coast worth a name on a new map: its bays, its straits, its capes and its smaller islands, the
  // most notable first, each as { x, y, k, cells } (an island with its id).
  function coastFeatures() {
    const C = coastInfo(), { gw, gh, cell: c, land } = S, N = gw * gh, wb = waters().id, seen = new Uint8Array(N), stack = [];
    const at = (k, more) => Object.assign({ x: (k % gw + 0.5) * c, y: (((k / gw) | 0) + 0.5) * c, k }, more);
    // Groups of touching cells (corners count) for which inside holds; rank picks the cell that stands for a group.
    const groups = (inside, least, rank) => {
      const out = [];
      seen.fill(0);
      for (let k0 = 0; k0 < N; k0++) {
        if (seen[k0] || !inside(k0)) continue;
        const cells = [k0];
        seen[k0] = 1; stack.length = 0; stack.push(k0);
        while (stack.length) {
          const k = stack.pop(), x = k % gw, y = (k / gw) | 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy, m = yy * gw + xx;
            if (xx < 0 || yy < 0 || xx >= gw || yy >= gh || seen[m] || !inside(m)) continue;
            seen[m] = 1; cells.push(m); stack.push(m);
          }
        }
        if (cells.length < least) continue;
        let best = cells[0];
        for (const k of cells) if (rank(k) > rank(best)) best = k;
        out.push(at(best, { cells: cells.length }));
      }
      return out;
    };
    const byStrait = k => { const x = k % gw; for (const m of [k, x > 2 ? k - 3 : k, x < gw - 3 ? k + 3 : k, k - 3 * gw, k + 3 * gw]) if (m >= 0 && m < N && C.strait[m]) return true; return false; };
    const edge = k => { const x = k % gw, y = (k / gw) | 0; return Math.min(x, y, gw - 1 - x, gh - 1 - y); };
    const bays = groups(k => wb[k] === 1 && C.dist[k] >= 3 && C.dist[k] <= 24 && edge(k) > 10 && !byStrait(k) && C.shut(k) >= COAST.bay + 0.05, 50, k => C.dist[k]).sort((a, b) => b.cells - a.cells);
    const straits = groups(k => C.strait[k] === 1 && edge(k) > 8, 8, k => -C.dist[k]).sort((a, b) => b.cells - a.cells);
    const capes = groups(k => land[k] >= 128 && C.inland[k] <= 2 && edge(k) > 12 && !C.isle(C.comp[k]) && C.frac(k) <= 0.27, 4, k => -C.frac(k)).sort((a, b) => C.frac(a.k) - C.frac(b.k));
    const isles = [], sum = C.size.map(() => [0, 0, 0, Infinity]);
    for (let k = 0; k < N; k++) { const id = C.comp[k]; if (id < 0) continue; const s = sum[id]; s[0] += k % gw; s[1] += (k / gw) | 0; s[2]++; s[3] = Math.min(s[3], edge(k)); }
    sum.forEach((s, id) => { if (C.isle(id) && s[2] >= 25 && s[3] > 10) isles.push({ x: (s[0] / s[2] + 0.5) * c, y: (s[1] / s[2] + 0.5) * c, id, cells: s[2] }); });
    isles.sort((a, b) => b.cells - a.cells);
    return { bays, straits, capes, isles };
  }

  // ---------- goods and trade ----------
  // What every settlement makes and needs, who supplies whom, and what goes over which road (see Economy). It is
  // worked out from the map as it is, when it is asked for, and again after the map has changed.
  // What the land around a place gives the people who work it, each as a share (0: nothing, 1: all it could be):
  // fert (its fields), fish (the water it lies on), wood, graze (pasture and game), rock (stone to quarry), lode
  // (ore to mine). Taken over the land within LAND.r units of it; every terrain counts for what it is good for
  // (LAND, by terrain: plains, forest, pines, mountains, hills, desert, swamp), and a biome over it for more or
  // less of that (BIOME_LAND, by biome: none, jungle, tundra, glacier, mushrooms, blessed, cursed, ashlands).
  const LAND = { r: 64, step: 16, fert: [1, 0.35, 0.3, 0.08, 0.45, 0.12, 0.3], wood: [0.15, 1, 1, 0, 0.15, 0, 0.2], graze: [0.5, 0.25, 0.25, 0.35, 1, 0.35, 0.15],
    rock: [0, 0, 0, 1, 0.6, 0.1, 0], lode: [0, 0, 0, 1, 0.55, 0.05, 0] };
  const BIOME_LAND = { fert: [1, 0.85, 0.35, 0.03, 0.9, 1.4, 0.3, 0.2], wood: [1, 1.2, 0.6, 0.05, 0.9, 1, 0.35, 0.15], graze: [1, 0.5, 0.9, 0.1, 0.6, 1.2, 0.3, 0.25],
    rock: [1, 1, 1, 0.5, 1, 1, 1, 1.1], lode: [1, 1, 1, 0.6, 1, 1, 1, 1.4] };
  // What cannot be seen on the land: how rich its soil is, and how much ore its hills hold. Both change in broad
  // sweeps across a map (RICH.far map units and more from rich to poor), the same every time for a map (by its
  // seed): one country has deep soil and bare hills, its neighbour the iron. soil: from RICH.soil[0] to
  // RICH.soil[1] times what middling land gives; ore: from RICH.ore[0] to RICH.ore[1] times, with most land on the
  // poor side of middling and the rich lodes few.
  const RICH = { far: 560, soil: [0.5, 1.6], ore: [0.12, 2.2] };
  // Ore lies in lodes (a map made since they were: settings.lodes): a few small deposits scattered over the map,
  // most of them modest and a rare one great, and next to nothing between them. So a nation has the mines its
  // lodes allow, one or two as a rule and many a nation none, and not a mine on every hill of a rich country.
  // Each is LODE.r map units across (from, to) and LODE.rich times middling at its heart (from, to: most near the
  // poor end, by the power LODE.tail), falling off to its rim. Between lodes the hills hold LODE.trace. A new map
  // has them laid in its hills when it is made (layLodes) and keeps them (S.lodes); one that has none of its own
  // has them thrown over all of it by its seed (thrownLodes: one to a square of LODE.grid map units, by the
  // chance LODE.chance, more of them where the earth is rich).
  // (A map from before has its ore in broad sweeps, as it was made: RICH.ore.)
  // Two things a world is made with scale all of it (settings; 1: as usual): earth, how rich the earth is in ore
  // and stone, and plenty, how abundant the land is in soil and woodland (RICHES: by what power they count).
  const LODE = { grid: 200, chance: 0.4, r: [36, 66], rich: [1.1, 3.4], tail: 2.2, trace: 0.04, per: 0.045, apart: 180, few: 3, mother: 2.4, ground: 10, soil: 0.4 };
  // (Since T039 the two are chosen when a world is made and kept with it: no control changes them after. What a
  // place wins of them is a definition of the seed, the two and the lodes laid, versioned: RICHES.v, kept with the
  // map as settings.riches. A later definition must go on reckoning a map of an earlier version as it was made.)
  const RICHES = { v: 1, soil: 0.7, wood: 0.7, stone: 0.7, lodes: 1, ore: 0.75, steps: [[0.5, 'Scarce'], [0.75, 'Poor'], [1, 'As usual'], [1.35, 'Rich'], [1.8, 'Abundant']] };
  function riches() {
    const st = S.settings, seed = (st.seed >>> 0) || 1, earth = st.earth > 0 ? st.earth : 1, plenty = st.plenty > 0 ? st.plenty : 1;
    const key = [seed, earth, plenty, !!st.lodes, S.W, S.H, Array.isArray(S.lodes) ? S.lodes.length + '/' + S.lodes.reduce((a, L) => a + L.x * 3 + L.y * 7 + L.r + L.rich * 31, 0) : 'thrown', 'p' + paintKey()].join(':');
    if (aux.rich && aux.rich.key === key) return aux.rich;
    const nS = Noise.perlin(seed * 3 + 101), nO = Noise.perlin(seed * 5 + 211);
    const t = (n, x, y) => clamp(0.5 + Noise.fbm(n, x / RICH.far, y / RICH.far, 3) * 0.95, 0, 1);
    const kS = Math.pow(plenty, RICHES.soil), R = { key, earth, plenty, wood: Math.pow(plenty, RICHES.wood), stone: Math.pow(earth, RICHES.stone), lodes: null,
      soil: (x, y) => (RICH.soil[0] + (RICH.soil[1] - RICH.soil[0]) * t(nS, x, y)) * kS };
    if (!st.lodes) R.ore = (x, y) => { const v = t(nO, x + 3000, y + 1700); return (RICH.ore[0] + (RICH.ore[1] - RICH.ore[0]) * v * v) * earth; };
    else {
      // (the lodes the map was given when it was made; a map that has none of its own, one begun as an empty sea,
      // has them thrown over all of it by its seed, one to a square by chance: they show where hills are raised)
      const g = LODE.grid, w = Math.ceil(S.W / g), h = Math.ceil(S.H / g), cells = Array.from({ length: w * h }, () => []), richer = Math.pow(earth, RICHES.ore);
      let list;
      if (Array.isArray(S.lodes)) list = S.lodes.map(L => ({ x: L.x, y: L.y, r: L.r, rich: L.rich * richer }));
      else list = thrownLodes().map(L => ({ x: L.x, y: L.y, r: L.r, rich: L.rich * richer }));
      for (const L of list) { const i = clamp(Math.floor(L.x / g), 0, w - 1), j = clamp(Math.floor(L.y / g), 0, h - 1); cells[j * w + i].push(L); }
      R.lodes = list;
      R.ore = (x, y) => {
        const ci = Math.floor(x / g), cj = Math.floor(y / g);
        let v = LODE.trace;
        for (let j = Math.max(0, cj - 1); j <= Math.min(h - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(w - 1, ci + 1); i++) for (const L of cells[j * w + i]) {
          const d2 = ((x - L.x) * (x - L.x) + (y - L.y) * (y - L.y)) / (L.r * L.r);
          if (d2 < 1) v += L.rich * (1 - d2) * (1 - d2);
        }
        return v;
      };
    }
    return (aux.rich = R);
  }
  // How rich a lode is at its heart and how far across, by two throws of the dice (u, v: 0-1): most are poor and
  // small, and the rich ones tend to be the big ones.
  const lodeRich = u => LODE.rich[0] + (LODE.rich[1] - LODE.rich[0]) * Math.pow(u, LODE.tail);
  const lodeSize = (u, v) => LODE.r[0] + (LODE.r[1] - LODE.r[0]) * Math.pow(0.5 * u + 0.5 * v, 1.3);
  // The lodes thrown over all of a map by its seed, one to a square of LODE.grid map units by chance (LODE.chance,
  // more where the earth is rich), as they lie: riches makes them richer or poorer by settings.earth.
  function thrownLodes() {
    const st = S.settings, seed = (st.seed >>> 0) || 1, earth = st.earth > 0 ? st.earth : 1, g = LODE.grid, w = Math.ceil(S.W / g), h = Math.ceil(S.H / g), out = [];
    const chance = clamp(LODE.chance * Math.pow(earth, RICHES.lodes), 0.05, 0.95);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const r = Noise.mulberry32((seed * 9973 + i * 7919 + j * 104729 + 17) >>> 0);
      r(); // (the first throw of a generator seeded so runs alike for neighbours)
      if (r() >= chance) continue;
      const u = r(), v = r();
      out.push({ x: (i + 0.15 + 0.7 * r()) * g, y: (j + 0.15 + 0.7 * r()) * g, r: lodeSize(u, v), rich: lodeRich(u) });
    }
    return out;
  }
  // The lodes of a new map: laid in its hills and mountains, where a mine can come at them (in the hills, or at the
  // foot of the mountains), LODE.apart map units apart at the least: LODE.per times the root of how many cells of
  // hill and mountain it has (more where the earth is rich: settings.earth), LODE.few at the least where it has
  // any hills at all. Thrown by the map's seed, apart from all else.
  function layLodes() {
    const { gw, gh, cell: c, land, ter } = S, N = gw * gh, rng = Noise.mulberry32((((S.settings.seed >>> 0) ^ 0x6c6f6465) + 1) >>> 0), earth = S.settings.earth > 0 ? S.settings.earth : 1;
    const high = k => land[k] >= 128 && (ter[k] === TER.mountains || ter[k] === TER.hills), spots = [], rough = [], lone = [];
    let all = 0;
    for (let j = 2; j < gh - 2; j++) for (let i = 2; i < gw - 2; i++) {
      const k = j * gw + i;
      if (!high(k)) continue;
      all++;
      // (nor under the ice: no place may stand on a glacier, see spotFree)
      if (S.bio[k] === BIO.glacier) continue;
      // (at the heart of the high mountains no mine can stand: a lode lies where open or hilly ground is near; and
      // not under a lone hillock, which would hold too little of it to mine: LODE.ground of the cells about it)
      if (ter[k] !== TER.hills && ![k - 3, k + 3, k - 3 * gw, k + 3 * gw].some(q => q >= 0 && q < N && land[q] >= 128 && ter[q] !== TER.mountains)) continue;
      let about = 0;
      for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if (high(k + dj * gw + di)) about++;
      if (about < LODE.ground) { lone.push(k); continue; }
      // (and sooner where the land about the spot bears a crop, LODE.soil on the whole — hill country does, the
      // high mountains do not: ore is too heavy to be carried to the fields, so the village that smelts it must
      // eat where the mine is. The sea beside it counts neither way.)
      let soil = 0, cells = 0;
      for (let dj = -7; dj <= 7; dj++) for (let di = -7; di <= 7; di++) {
        if (j + dj < 0 || j + dj >= gh || i + di < 0 || i + di >= gw) continue;
        const q = (j + dj) * gw + i + di;
        if (land[q] >= 128) { cells++; soil += LAND.fert[ter[q]]; }
      }
      (soil / cells >= LODE.soil ? spots : rough).push(k);
    }
    // (by the root of how much hill and mountain there is: a land of great ranges has more lodes than one of a
    // few hills, and not a lode to every valley)
    const want = all ? clamp(Math.round(LODE.per * Math.sqrt(all) * Math.pow(earth, RICHES.lodes)), LODE.few, 60) : 0, out = [];
    // (first in the hill country, then in the rough mountains; a land of hillocks only has its ore under those)
    for (const tier of [spots, rough, lone]) {
      if (tier === lone && out.length) break;
      for (let t = 0; t < want * 40 && out.length < want && tier.length; t++) {
        const k = tier[Math.floor(rng() * tier.length)], x = (k % gw + 0.5) * c, y = (Math.floor(k / gw) + 0.5) * c, u = rng(), v = rng();
        if (x < 60 || y < 60 || x > S.W - 60 || y > S.H - 60 || out.some(L => Math.hypot(L.x - x, L.y - y) < LODE.apart)) continue;
        out.push({ x: r1(x), y: r1(y), r: Math.round(lodeSize(u, v)), rich: Math.round(lodeRich(u) * 100) / 100 });
      }
    }
    // (every map has one lode worth the name, however the dice fell: its best is LODE.mother at the least, and wide)
    const best = out.slice().sort((a, b) => b.rich - a.rich)[0];
    if (best && best.rich < LODE.mother) { best.rich = LODE.mother; best.r = Math.max(best.r, 54); }
    return out;
  }
  // (the shares alone, of the land within LAND.r)
  function landShares(x, y) {
    const u = { fert: 0, wood: 0, graze: 0, rock: 0, lode: 0 };
    let n = 0, water = 0;
    for (let dy = -LAND.r; dy <= LAND.r; dy += LAND.step) for (let dx = -LAND.r; dx <= LAND.r; dx += LAND.step) {
      if (dx * dx + dy * dy > LAND.r * LAND.r) continue;
      const k = cellAt(x + dx, y + dy);
      n++;
      if (k < 0 || S.land[k] < 128) { water++; continue; }
      const t = S.ter[k], b = S.bio[k];
      for (const a in u) u[a] += LAND[a][t] * BIOME_LAND[a][b];
    }
    for (const a in u) u[a] /= n;
    // (a place need not be ringed by forest or rock to live on it, nor by water to fish)
    return { fert: u.fert, fish: Math.min(1, water / n * 2.5), wood: Math.min(1, u.wood * 1.3), graze: u.graze, rock: Math.min(1, u.rock * 1.6), lode: Math.min(1, u.lode * 1.6) };
  }

  // ----- painted riches (ticket T040) -----
  // Where the riches of the land or the earth are painted, a cell has a figure of its own in one of four channels:
  // soil (how rich the soil is, as riches().soil gives it), wood (how thick the woods are, as a factor of what the
  // terrain grows: riches().wood), ore (how rich the ore is: riches().ore, the lodes and the trace between them) and
  // stone (how good the stone is: riches().stone). S.paint[channel]: { cell index: figure }, kept with the map; a cell
  // not painted has what was generated, and restoring takes the painting away (it writes no figure). Every stroke
  // makes its channel anew, so the riches know it changed (paintKey). A node of the land (LANDS.st cells a side) with
  // any cell painted takes the mean of its cells, the painted at their figure and the others at what was generated
  // there; a node with none painted, what was generated, as before. A place whose soil or ore was set by hand (c.rich)
  // keeps its own figure over all the land it works, painted or not: it was set before there was painting (T039).
  // Painting the ore moves no lode and lays none: it makes the ore richer or poorer where it is painted.
  const PAINT = { channels: ['soil', 'wood', 'ore', 'stone'], max: 8 };
  const paintIds = new WeakMap();
  let paintN = 0;
  const paintKey = () => { const p = S.paint; if (!p) return 0; if (!paintIds.has(p)) paintIds.set(p, ++paintN); return paintIds.get(p); };
  // (the figure of the node i, j of LANDS.st cells a side in channel ch; gen: what was generated there)
  function paintedNode(ch, i, j, gen) {
    const P = S.paint && S.paint[ch];
    if (!P) return gen;
    const st = LANDS.st;
    let n = 0, sum = 0, any = false;
    for (let dj = 0; dj < st; dj++) for (let di = 0; di < st; di++) {
      const ci = i * st + di, cj = j * st + dj;
      if (ci >= S.gw || cj >= S.gh) continue;
      const v = P[cj * S.gw + ci];
      n++;
      if (v != null) { sum += v; any = true; } else sum += gen;
    }
    return any ? sum / n : gen;
  }
  // One stroke of painting: ch, one of PAINT.channels; pts, its points [x, y, x, y, ...], each a dab of the brush;
  // o: value (the figure painted toward), strength (0 to 1: how far toward it a dab goes), radius (map units), falloff
  // (0: as strong to the rim; 1: fading from the middle to nothing at the rim), restore (what is painted under the
  // brush is taken away). One step of Undo; nothing where nothing changes. Returns how many cells changed.
  function paintStroke(ch, pts, o = {}) {
    if (!PAINT.channels.includes(ch) || !Array.isArray(pts) || pts.length < 2) return 0;
    // (times: the figure as so many times what was generated in each cell, the brush's way: T041)
    const R = riches(), cs = S.cell, r = Math.max(cs / 2, +o.radius || 0), str = clamp(+o.strength || 0, 0, 1), fall = clamp(+o.falloff || 0, 0, 1), value = clamp(+o.value || 0, 0, PAINT.max), times = o.times != null ? clamp(+o.times || 0, 0, PAINT.max) : null;
    const gen = ch === 'soil' || ch === 'ore' ? (x, y) => R[ch](x, y) : () => R[ch];
    const cur = Object.assign({}, (S.paint && S.paint[ch]) || {});
    let n = 0;
    for (let q = 0; q + 1 < pts.length; q += 2) {
      const x = pts[q], y = pts[q + 1];
      for (let cj = Math.max(0, Math.floor((y - r) / cs)); cj <= Math.min(S.gh - 1, Math.floor((y + r) / cs)); cj++) {
        for (let ci = Math.max(0, Math.floor((x - r) / cs)); ci <= Math.min(S.gw - 1, Math.floor((x + r) / cs)); ci++) {
          const cx = (ci + 0.5) * cs, cy = (cj + 0.5) * cs, d = Math.hypot(cx - x, cy - y) / r, k = cj * S.gw + ci;
          if (d > 1) continue;
          if (o.restore) { if (k in cur) { delete cur[k]; n++; } continue; }
          const w = str * (1 - fall * d * d);
          if (!(w > 0)) continue;
          const was = k in cur ? cur[k] : gen(cx, cy), to = times != null ? clamp(gen(cx, cy) * times, 0, PAINT.max) : value, now = Math.round((was + (to - was) * w) * 1000) / 1000;
          if (now !== cur[k]) { cur[k] = now; n++; }
        }
      }
    }
    if (!n) return 0;
    pushUndo();
    const next = Object.assign({}, S.paint);
    if (Object.keys(cur).length) next[ch] = cur; else delete next[ch];
    S.paint = Object.keys(next).length ? next : null;
    touched('obj');
    return n;
  }

  // The riches brush (T041): what it paints toward, as times what the map was made with in each cell (RICH_STEPS),
  // and a stroke of it: its points every quarter of the brush, painted (or, with Shift or in Restore, restored) as
  // one step. Where the riches count, for what each channel says (RICH_WHERE).
  const RICH_STEPS = [[0, 'None'], [0.25, 'Very poor'], [0.5, 'Poor'], [1, 'As made'], [1.6, 'Rich'], [2.5, 'Very rich']];
  const RICH_WORD = { soil: 'the soil', wood: 'the woods', ore: 'the ore', stone: 'the stone' };
  const RICH_WHERE = {
    soil: 'Soil counts where fields are ploughed or herds kept: on open land, not on mountains, glaciers, ash or water. Painted there it is kept, and gives nothing unless the land there changes.',
    wood: 'Woods count where trees grow: forest, pines and jungle above all, a little on open land. Painted on bare rock or water they give nothing.',
    ore: 'Ore counts in hills and mountains, and is richest in the lodes the map was made with. The brush makes the ore richer or poorer as a share of what is there: it lays no lode and moves none, so where there is next to no ore there stays next to none.',
    stone: 'Stone counts where there is rock to quarry, in hills and mountains above all.',
  };
  function paintRiches(pts, inv) {
    const p = pts.length > 2 ? Geo.resample(pts, Math.max(2, opts.brush * 0.25)) : pts, restore = inv || opts.richMode === 'restore';
    const n = paintStroke(opts.richCh, p.length >= 2 ? p : pts, { times: opts.richValue, strength: opts.richStrength / 100, radius: opts.brush, falloff: opts.richSoft / 100, restore });
    toast(n ? `${fmtNum(n)} cell${n === 1 ? '' : 's'} of ${RICH_WORD[opts.richCh]} ${restore ? 'restored to what the map was made with' : 'painted'}` : restore ? 'Nothing was painted there to restore' : 'Nothing changed');
    renderPanel();
  }
  function richesPanel(sec) {
    const ch = opts.richCh, w = RICH_WORD[ch];
    sec.append(segCtl([['soil', 'Soil'], ['wood', 'Woods'], ['ore', 'Ore'], ['stone', 'Stone']], ch, v => { opts.richCh = v; ovDirty = true; renderPanel(); }, 'What the brush paints'));
    sec.append(segCtl([['paint', 'Paint'], ['restore', 'Restore']], opts.richMode, v => { opts.richMode = v; renderPanel(); }, 'Paint or restore'));
    if (opts.richMode === 'paint') {
      sec.append(selectCtl(`How rich ${w} is to be, as a share of what the map was made with there`, String(opts.richValue), RICH_STEPS.map(([v, n]) => [String(v), v === 1 ? 'As the map was made (1×)' : `${n} (${v}×)`]), v => { opts.richValue = +v; }));
      sec.append(rangeCtl('Strength', opts.richStrength, 5, 100, 5, v => { opts.richStrength = v; }, v => v + '%'));
    }
    sec.append(rangeCtl('Brush size', opts.brush, 5, 250, 1, v => { opts.brush = v; ovDirty = true; }));
    sec.append(rangeCtl('Soft edge', opts.richSoft, 0, 100, 5, v => { opts.richSoft = v; }, v => v + '%'));
    const n = S.paint && S.paint[ch] ? Object.keys(S.paint[ch]).length : 0;
    sec.append(el('p', { class: 'stats', 'data-k': 'painted' }, n ? `${fmtNum(n)} cell${n === 1 ? '' : 's'} of ${w} painted on this map.` : `Nothing of ${w} is painted on this map.`));
    sec.append(el('p', { class: 'hint' }, RICH_WHERE[ch]));
    sec.append(el('p', { class: 'hint' }, `The map shows how rich ${w} is while this tool is on. A stroke is one step that Undo takes back, and the trade is reckoned again when it ends. Painting changes what the land gives, not what is drawn: the terrain, the borders and the places stay as they are.`));
  }
  // ----- the land a place works -----
  // The land as the trade reckons with it: one node to every LANDS.st cells, each with how much it holds of every
  // sort of land (0: none of it; 1: all of it that sort, and middling in its riches): fert (soil to plough), graze,
  // wood, rock, lode (ore), game, and on the water fish. fert0, graze0 and lode0 are what the terrain and its biome
  // give by themselves; how rich the soil is there (soil: a river within LANDS.river map units makes it a quarter
  // richer) and the ore (ore) come on top, so that a place whose soil or ore was set by hand can be reckoned with
  // its own. Water holds all the fish it can within LANDS.fishOff map units of the land, and LANDS.deep of that
  // further out. Game goes by the terrain and its biome (LANDS.game, LANDS.gameBio), and by how far the nearest
  // town or city is: within reach of one it is hunted thin, LANDS.tame map units off and more it is plentiful
  // (LANDS.wild: from how little to how much of what the land could hold).
  const LANDS = { st: 2, river: 30, fishOff: 60, deep: 0.3, game: [0.3, 0.9, 0.85, 0.35, 0.5, 0.08, 0.6], gameBio: [1, 1.3, 0.8, 0.15, 0.8, 1.2, 0.5, 0.2], tame: 420, wild: [0.4, 1.3] };  const riversKey = () => S.rivers.reduce((a, r) => a + r.id * 31 + r.pts.length, 0);
  function landGrid() {
    const R = riches(), key = aux.landVer + ':' + riversKey() + ':' + R.key;
    if (aux.landGrid && aux.landGrid.key === key) return aux.landGrid;
    const st = LANDS.st, w = Math.ceil(S.gw / st), h = Math.ceil(S.gh / st), cs = st * S.cell, N = w * h;
    const G = { key, w, h, cs, unit: cs * cs / (Math.PI * Economy.UNIT * Economy.UNIT) };
    // (P006: and how much of a node's farmland is warm, jungle or desert under no cold sky, and how much cold, tundra or glacier:
    // for dye plants, which want warmth. Fire, mushrooms, blessing, curse and pines are none of either)
    for (const a of ['fert0', 'graze0', 'lode0', 'soil', 'ore', 'fert', 'graze', 'lode', 'wood', 'rock', 'game', 'fish', 'warm', 'cold']) G[a] = new Float32Array(N);
    const byRiver = new Uint8Array(N), dry = new Uint8Array(N), rr = Math.ceil(LANDS.river / cs);
    for (const r of S.rivers) {
      const p = Geo.resample(r.pts, cs);
      for (let q = 0; q + 1 < p.length; q += 2) {
        const ci = Math.floor(p[q] / cs), cj = Math.floor(p[q + 1] / cs);
        for (let j = Math.max(0, cj - rr); j <= Math.min(h - 1, cj + rr); j++) for (let i = Math.max(0, ci - rr); i <= Math.min(w - 1, ci + rr); i++) {
          if (Math.hypot((i + 0.5) * cs - p[q], (j + 0.5) * cs - p[q + 1]) <= LANDS.river) byRiver[j * w + i] = 1;
        }
      }
    }
    const wet = new Float32Array(N);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const m = j * w + i;
      let cells = 0, land = 0, f = 0, g = 0, wd = 0, rk = 0, ld = 0, gm = 0, fw = 0, fc = 0;
      for (let dj = 0; dj < st; dj++) for (let di = 0; di < st; di++) {
        const ci = i * st + di, cj = j * st + dj;
        if (ci >= S.gw || cj >= S.gh) continue;
        const k = cj * S.gw + ci;
        cells++;
        if (S.land[k] < 128) continue;
        const t = S.ter[k], b = S.bio[k];
        land++;
        const fc1 = LAND.fert[t] * BIOME_LAND.fert[b];
        if (b === BIO.tundra || b === BIO.glacier) fc += fc1; else if (b === BIO.jungle || t === TER.desert) fw += fc1;
        f += fc1; g += LAND.graze[t] * BIOME_LAND.graze[b]; wd += LAND.wood[t] * BIOME_LAND.wood[b];
        // (where ore lies in lodes, a lode under the hills holds as much as one under the mountains: it is the
        // lode that says how rich the ground is, and the hills are where a mine and its village can live)
        rk += LAND.rock[t] * BIOME_LAND.rock[b]; ld += LAND.lode[R.lodes && t === TER.hills ? TER.mountains : t] * BIOME_LAND.lode[b]; gm += LANDS.game[t] * LANDS.gameBio[b];
      }
      if (!cells) continue;
      wet[m] = 1 - land / cells;
      if (!land) continue;
      const x = (i + 0.5) * cs, y = (j + 0.5) * cs;
      dry[m] = 1;
      G.soil[m] = paintedNode('soil', i, j, R.soil(x, y)) * (byRiver[m] ? 1.25 : 1); G.ore[m] = paintedNode('ore', i, j, R.ore(x, y));
      G.fert0[m] = f / cells; G.graze0[m] = g / cells; G.lode0[m] = ld / cells;
      if (f > 0) { G.warm[m] = fw / f; G.cold[m] = fc / f; }
      G.fert[m] = G.fert0[m] * G.soil[m]; G.graze[m] = G.graze0[m] * (0.5 + 0.5 * G.soil[m]); G.lode[m] = G.lode0[m] * G.ore[m];
      G.wood[m] = wd / cells * paintedNode('wood', i, j, R.wood); G.rock[m] = rk / cells * paintedNode('stone', i, j, R.stone); G.game[m] = gm / cells;
    }
    const off = Geo.chamfer(dry, w, h); // (how far every node lies from the land, in nodes)
    for (let m = 0; m < N; m++) if (wet[m] > 0) G.fish[m] = wet[m] * (off[m] * cs <= LANDS.fishOff ? 1 : LANDS.deep);
    return (aux.landGrid = G);
  }
  // The nodes within r map units of a spot.
  function landNodes(G, x, y, r) {
    const { w, h, cs } = G, out = [], r2 = r * r;
    for (let j = Math.max(0, Math.floor((y - r) / cs)); j <= Math.min(h - 1, Math.floor((y + r) / cs)); j++) {
      const dy = (j + 0.5) * cs - y;
      for (let i = Math.max(0, Math.floor((x - r) / cs)); i <= Math.min(w - 1, Math.floor((x + r) / cs)); i++) {
        const dx = (i + 0.5) * cs - x;
        if (dx * dx + dy * dy <= r2) out.push(j * w + i);
      }
    }
    return out;
  }
  // How much a node holds of a sort of land (rich: with the soil and the ore taken as that rich, as set for a place).
  const holds = (G, sort, m, rich) => (!(rich > 0) ? G[sort][m] : sort === 'fert' ? G.fert0[m] * rich : sort === 'graze' ? G.graze0[m] * (0.5 + 0.5 * rich) : sort === 'lode' ? G.lode0[m] * rich : G[sort][m]);
  // How plentiful game is round a spot, for how far the nearest town or city is (skip: but that place).
  function wildAt(x, y, skip = null) {
    let d = Infinity;
    for (const c of S.cities) if ((c.cls === 'town' || c.cls === 'city') && c.id !== skip) d = Math.min(d, Math.hypot(c.x - x, c.y - y));
    return clamp(LANDS.wild[0] + (LANDS.wild[1] - LANDS.wild[0]) * d / LANDS.tame, LANDS.wild[0], LANDS.wild[1]);
  }
  // The land a place of a kind and stage has at a spot, with the places of the book B working theirs:
  //   r (its reach) and units (how many units of land a circle that wide holds);
  //   mean: how good each sort of land its kind can work is, taken over all its reach (what there is of it, before
  //   anyone's share);
  //   does: its works from the land ({ work: take }; see Economy.does);
  //   land: how many units of each sort it has to work: its take of it, less what others take of the same ground
  //   (where they ask for more than there is, each has its part by its take);
  //   alone: what it would have of each were it by itself; shared: the share of its land it loses to others (0-1).
  // o: what is set for the place: its living, the soil or ore set for it by hand (rich); id: the place itself, where
  // it is on the map (and so in the book: what it asks of the land itself does not count against it).
  // (landSeen: what there is, and what the place would do with it; landShare: what it has of that, with the others.)
  function landSeen(G, x, y, cls, stage, o = {}) {
    const r = Economy.reach(cls, stage), K = Economy.LAND_WORK[cls];
    const rec = { cls, stage, x, y, r, units: Economy.units(r), mean: {}, sum: {}, does: {}, land: {}, alone: {}, shared: 0, wild: 1, rich: o.rich > 0 ? o.rich : 0, nodes: null, claim: {} };
    if (!K || !r) return rec;
    const nodes = rec.nodes = landNodes(G, x, y, r), rich = rec.rich;
    if (K.works.hunting) rec.wild = wildAt(x, y, o.id);
    for (const a in K.works) {
      const sort = Economy.LIVING[a].land;
      let t = 0;
      if (rich > 0) for (const m of nodes) t += holds(G, sort, m, rich); else { const A = G[sort]; for (const m of nodes) t += A[m]; }
      rec.sum[sort] = t * G.unit * (sort === 'game' ? rec.wild : 1);
      rec.mean[sort] = rec.sum[sort] / rec.units;
    }
    rec.does = Economy.does({ cls, living: o.living || 'auto', mean: rec.mean, buildings: o.buildings });
    for (const a in rec.does) rec.claim[Economy.LIVING[a].ground] = rec.does[a];
    // (P006: of its farmland, the share that is warm and that is cold, for its fields' dye plants: only where they grow)
    if (rec.does.dyeplants) { let ff = 0, w = 0, c = 0; for (const m of nodes) { const v = G.fert0[m]; ff += v; w += v * G.warm[m]; c += v * G.cold[m]; } if (ff > 0) { rec.warm = w / ff; rec.cold = c / ff; } }
    return rec;
  }
  function landShare(B, rec, own = null) {
    const G = B.G, nodes = rec.nodes, rich = rec.rich;
    let all = 0, kept = 0, mark = 0;
    // (the place is in the book: what it asks itself is taken off again, on the nodes it asks it of)
    if (own && own.nodes) { mark = ++B.mark; for (const m of own.nodes) B.on[m] = mark; }
    for (const a in rec.does) {
      const W = Economy.LIVING[a], sort = W.land, take = rec.does[a], C = B.claims[W.ground], was = mark && own.claim[W.ground] ? own.claim[W.ground] : 0, A = G[sort], on = B.on;
      let t = 0;
      // (what others ask of a node, and this place with them: where that is more than there is, it has its part)
      for (const m of nodes) { const v = rich > 0 ? holds(G, sort, m, rich) : A[m]; if (v > 0) t += v * take / Math.max(1, C[m] - (was && on[m] === mark ? was : 0) + take); }
      rec.land[sort] = t * G.unit * (sort === 'game' ? rec.wild : 1);
      rec.alone[sort] = rec.sum[sort] * take;
      all += rec.alone[sort]; kept += rec.land[sort];
    }
    rec.shared = all > 0 ? 1 - kept / all : 0;
    return rec;
  }
  const landIf = (B, x, y, cls, stage, o = {}) => landShare(B, landSeen(B.G, x, y, cls, stage, o), o.id != null ? B.of.get(o.id) : null);
  // The land of every place on the map (skip: but that one), each working its own: what each asks of every node of
  // the land (claims, by the ground a work uses: soil for fields and pasture, fish, wood, rock, lode, game), and for
  // every place what it has (of: by id; see landIf).
  function landBook(skip = null) {
    const G = landGrid(), N = G.w * G.h, B = { G, claims: {}, of: new Map(), on: new Int32Array(N), mark: 0 };
    for (const g of ['soil', 'fish', 'wood', 'rock', 'lode', 'game']) B.claims[g] = new Float32Array(N);
    const list = S.cities.filter(c => c.cls !== 'ruins' && c.id !== skip), recs = list.map(c => landSeen(G, c.x, c.y, c.cls, c.stage, c));
    for (const rec of recs) for (const g in rec.claim) { const C = B.claims[g]; for (const m of rec.nodes) C[m] += rec.claim[g]; }
    list.forEach((c, i) => { B.of.set(c.id, landShare(B, recs[i], recs[i])); });
    return B;
  }
  // The biggest stage (1-5) the land at a spot carries a place of a kind at (0: not even the smallest), with the
  // places of the book B at their work. A place of a kind that lives on the land is carried where the land it would
  // work, taken over all its reach, is good enough for that stage (Economy.LIVING: carry) by one of the works its
  // kind lives on; a village, where what the land gives it is worth enough (Economy.VILLAGE_WORTH); the other kinds
  // do not live on the land, and are carried anywhere. o: as for landIf.
  function carryAt(B, x, y, cls, o = {}) {
    const K = Economy.LAND_WORK[cls];
    if (!K || (!K.lives && cls !== 'village')) return 5;
    for (let s = 5; s >= 1; s--) {
      const L = landIf(B, x, y, cls, s, o);
      if (cls === 'village') { if (s === 1 || landWorth(L) >= Economy.VILLAGE_WORTH[s - 1]) return s; continue; }
      for (const a of K.lives) if (L.does[a] && L.land[Economy.LIVING[a].land] / (L.does[a] * L.units) >= Economy.LIVING[a].carry[s - 1]) return s;
    }
    return 0;
  }
  // What the land a place has gives it in a season, in worth (by a civilized people).
  function landWorth(L) {
    let w = 0;
    for (const a in L.does) { const W = Economy.LIVING[a]; for (const g in W.gives) w += (L.land[W.land] || 0) * W.gives[g] * Economy.GOODS[g].worth; }
    return w;
  }
  // ... and of a place that is on the map: how big its land carries it, with the others as they are (B: their book).
  const carryOf = (c, B = landBook()) => carryAt(B, c.x, c.y, c.cls, c);
  // The water a place has a harbour on (as waters() numbers it: 1 the sea, 2 and up a lake), or 0: a fishing harbour,
  // and a village, town or city by the water, unless it was given none (as settlements are drawn: Build's settlementInfo).
  function portOf(c) {
    if (c.harbor === 'no' || (c.harbor !== 'yes' && c.cls !== 'harbor' && !Settlements.HARBOR_CLASSES.includes(c.cls))) return 0;
    const R = Settlements.radius(c), wb = waters().id, far = R + (c.harbor === 'yes' || c.cls === 'harbor' ? 40 : 34);
    let best = 0, br = Infinity;
    for (let a = 0; a < 24; a++) {
      const ux = Math.cos(a / 24 * Math.PI * 2), uy = Math.sin(a / 24 * Math.PI * 2);
      for (let r = 4; r <= far && r < br; r += 3) { const k = cellAt(c.x + ux * r, c.y + uy * r); if (k >= 0 && S.land[k] < 128) { br = r; best = wb[k]; break; } }
    }
    return best;
  }
  // How much of a straight line lies over water, and how much of it over mountains.
  const lineShare = (ax, ay, bx, by, is) => {
    const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 8));
    let hit = 0;
    for (let i = 1; i < n; i++) { const k = cellAt(ax + (bx - ax) * i / n, ay + (by - ay) * i / n); if (k < 0 || is(k)) hit++; }
    return hit / (n - 1);
  };
  // The ways by sea, from harbour to harbour: over open water, as short as may be and rather a little off the shore
  // (SEA.near, SEA.by: what a stretch within two and within four nodes of the land counts for). They are kept until
  // the land changes. seaFrom(c): the open water by a place (start: its node, -1 where there is none within
  // SEA.reach nodes), and from there how far it is to every node as a ship sails (len), with the node each is come
  // to by (via).
  const SEA = { st: 2, near: 2.5, by: 1.3, reach: 9 };
  function seaWays() {
    if (aux.sea && aux.sea.ver === aux.landVer) return aux.sea;
    const st = SEA.st, w = Math.ceil(S.gw / st), h = Math.ceil(S.gh / st), cs = st * CELL, shore = new Uint8Array(w * h), C = new Float32Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      for (let dj = 0; dj < st; dj++) for (let di = 0; di < st; di++) if (S.land[Math.min(S.gh - 1, j * st + dj) * S.gw + Math.min(S.gw - 1, i * st + di)] >= 128) shore[j * w + i] = 1;
    }
    const off = Geo.chamfer(shore, w, h); // (how far every node lies from the land)
    for (let m = 0; m < C.length; m++) C[m] = shore[m] ? Infinity : off[m] < 2 ? SEA.near : off[m] < 4 ? SEA.by : 1;
    return (aux.sea = { ver: aux.landVer, w, h, cs, shore, C, of: new Map() });
  }
  function seaFrom(c) {
    const W = seaWays(), key = c.x + ':' + c.y;
    if (W.of.has(key)) return W.of.get(key);
    const { w, h, cs, shore, C } = W, N = w * h, ci = Math.floor(c.x / cs), cj = Math.floor(c.y / cs);
    let start = -1, bd = Infinity;
    for (let dj = -SEA.reach; dj <= SEA.reach; dj++) for (let di = -SEA.reach; di <= SEA.reach; di++) {
      const i = ci + di, j = cj + dj, d = di * di + dj * dj;
      if (i >= 0 && j >= 0 && i < w && j < h && !shore[j * w + i] && d < bd) { bd = d; start = j * w + i; }
    }
    const len = new Float32Array(N).fill(Infinity), via = new Int32Array(N).fill(-1);
    if (start >= 0) {
      const cost = new Float64Array(N).fill(Infinity), hn = [], hd = []; // (doubles, as in the heap)
      const push = (m, d) => {
        let i = hn.length; hn.push(m); hd.push(d);
        while (i > 0) { const p = (i - 1) >> 1; if (hd[p] <= d) break; hn[i] = hn[p]; hd[i] = hd[p]; i = p; }
        hn[i] = m; hd[i] = d;
      };
      const pop = () => {
        const top = hn[0], ln = hn.pop(), ld = hd.pop();
        if (hn.length) {
          let i = 0;
          for (;;) { let q = 2 * i + 1; if (q >= hn.length) break; if (q + 1 < hn.length && hd[q + 1] < hd[q]) q++; if (hd[q] >= ld) break; hn[i] = hn[q]; hd[i] = hd[q]; i = q; }
          hn[i] = ln; hd[i] = ld;
        }
        return top;
      };
      cost[start] = len[start] = 0; push(start, 0);
      while (hn.length) {
        const d = hd[0], m = pop();
        if (d > cost[m]) continue;
        const x = m % w, y = (m / w) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx, yy = y + dy, o = yy * w + xx;
          if ((!dx && !dy) || xx < 0 || yy < 0 || xx >= w || yy >= h || shore[o] || (dx && dy && shore[y * w + xx] && shore[yy * w + x])) continue;
          const step = dx && dy ? 1.4142 : 1, nd = d + step * (C[m] + C[o]) / 2;
          if (nd < cost[o]) { cost[o] = nd; len[o] = len[m] + step * cs; via[o] = m; push(o, nd); }
        }
      }
    }
    const from = { start, len, via };
    W.of.set(key, from);
    return from;
  }
  // From one place with a harbour to another by sea: how far that is (Infinity: there is no way), and the way itself.
  // (with a little for the way from either place down to its water)
  const sailFar = (a, b) => { const A = seaFrom(a), B = seaFrom(b); return A.start < 0 || B.start < 0 ? Infinity : A.len[B.start] + 2 * seaWays().cs; };
  function sailWay(a, b) {
    const A = seaFrom(a), B = seaFrom(b), W = seaWays();
    if (A.start < 0 || B.start < 0 || !(A.len[B.start] < Infinity)) return null;
    const raw = [b.x, b.y];
    for (let m = B.start, guard = 0; m >= 0 && guard < W.w * W.h; m = A.via[m], guard++) raw.push((m % W.w + 0.5) * W.cs, (Math.floor(m / W.w) + 0.5) * W.cs);
    raw.push(a.x, a.y);
    return roundPts(Geo.chaikinOpen(Geo.rdp(reversePts(raw), W.cs * 1.2), 3));
  }

  // Whether a place has fresh water within reach (T012): a river or a lake within LANDS.river map units of its edge;
  // and, as a map draws only the greater rivers, the streams and springs it does not draw, everywhere but on dry land
  // (where the most of the land within that reach is desert or ashlands). The sea is no fresh water.
  function freshWater(c) {
    const d = Settlements.radius(c) + LANDS.river, cs = S.cell, id = waters().id;
    if (nearRiver(c.x, c.y, d)) return true;
    let land = 0, dry = 0;
    for (let j = Math.max(0, Math.floor((c.y - d) / cs)); j <= Math.min(S.gh - 1, Math.floor((c.y + d) / cs)); j++) {
      for (let i = Math.max(0, Math.floor((c.x - d) / cs)); i <= Math.min(S.gw - 1, Math.floor((c.x + d) / cs)); i++) {
        const k = j * S.gw + i;
        if (Math.hypot((i + 0.5) * cs - c.x, (j + 0.5) * cs - c.y) > d) continue;
        if (id[k] >= 2) return true;
        if (S.land[k] < 128) continue;
        land++;
        if (S.ter[k] === TER.desert || S.bio[k] === BIO.ashlands) dry++;
      }
    }
    return land > 0 && dry < 0.5 * land;
  }
  // (T021: a map is made and shaped, by a new map and by the steps of Manage map, by the trade as it stood before the
  // switches that change what a place's supply makes of it (MAKING: the forge's timber, Update 49); the Trade tab shows
  // the trade with them. So a seed makes the map it made, until ticket T036 shapes maps by them. making: how deep in
  // shaping we are; shaped(f): f, shaping)
  // (and a people's own way of building, since T030: methods)
  // (and what a place plans for itself, since T036: plan.) Since T037 a map is made, grown and developed with the trade
  // as it is: no switch is kept off any more (the mechanism stays, empty)
  const MAKING = {};
  let making = 0;
  function shaped(f) { making++; try { return f(); } finally { making--; } }
  // The trade of the map as it is. ideal: as it would be if every place had a road to its neighbours (by which a new
  // map's roads are laid).
  function economy(ideal = false) {
    const key = (ideal ? 'tradeIdeal' : 'trade') + (making ? 'Make' : '');
    if (aux[key]) return aux[key];
    // (the water a place has a harbour on stays as it is until the land changes)
    const scale = Settlements.scale();
    if (!aux.sites || aux.sites.ver !== aux.landVer || aux.sites.scale !== scale) aux.sites = { ver: aux.landVer, scale, of: new Map() };
    const port = c => {
      const k = [c.id, c.x, c.y, c.cls, c.stage, c.harbor].join(':');
      if (!aux.sites.of.has(k)) aux.sites.of.set(k, portOf(c));
      return aux.sites.of.get(k);
    };
    // (and whether it has fresh water within reach, as long as the land and the rivers stay as they are: T012)
    const fresh = c => {
      const k = ['w', c.id, c.x, c.y, c.cls, c.stage, riversKey()].join(':');
      if (!aux.sites.of.has(k)) aux.sites.of.set(k, freshWater(c));
      return aux.sites.of.get(k);
    };
    // (the land every place works, each with its neighbours at theirs; a place whose soil or ore was set by hand: c.rich)
    const B = landBook();
    // (and what its people are like: how apt they are at each good, what they want more of than others, whom they
    // supply first, how well they guard what is theirs, and what they are to the nations round them)
    const pol = polities(), guards = S.cities.filter(c => guardRung(c) >= 0);
    const cities = S.cities.filter(c => c.cls !== 'ruins').map(c => {
      const n = regionById(c.nation), L = B.of.get(c.id), P = n ? pol.get(n.id) : null;
      return { id: c.id, name: c.name, cls: c.cls, stage: c.stage, x: c.x, y: c.y, r: Settlements.radius(c), nation: c.nation, level: n ? n.adv : 'civilized', capital: !!c.capital,
        living: c.living || 'auto', buildings: Array.isArray(c.buildings) ? c.buildings : null, took: Array.isArray(c.buildings) && typeof c.took === 'string' ? c.took : null, does: L.does, land: L.land, lands: L, port: port(c), pri: guardPri(c, pol) + firstOf(c, P),
        apt: P ? P.apt : null, want: P ? P.want : null, craft: P && P.D.craft ? P.D.craft : 1, shield: shieldOf(c, P, guards), water: fresh(c),
        // (the culture of its nation's people: its way of building, as its aptitude is theirs (T030). A province given a
        // culture of its own has its places named in that people's names, and builds as its nation does. None while a map
        // is made, when every people builds the ordinary way)
        culture: !n ? null : n.culture || null };
    });
    const was = making ? Object.fromEntries(Object.keys(MAKING).map(k => [k, Economy.SW[k]])) : null;
    if (was) Object.assign(Economy.SW, MAKING);
    try { return (aux[key] = Object.assign(Economy.compute({
      cities, roads: ideal ? null : S.roads.map(r => ({ id: r.id, pts: r.pts, size: roadSize(r), sea: r.style === 'sea' })), haul: S.settings.haul || 1,
      wet: (ax, ay, bx, by) => lineShare(ax, ay, bx, by, k => S.land[k] < 128),
      sail: (i, j) => sailFar(cities[i], cities[j]),
      ties: (a, b) => Polity.tie(pol.get(a), pol.get(b)),
    }), { book: B, pol })); } finally { if (was) Object.assign(Economy.SW, was); }
  }

  // ----- the politics of the nations -----
  // What the people of every nation are like in their dealings (see Polity), by the nation's id: their policies at
  // home and abroad (domestic, foreign: those of their people, unless chosen for the nation; D, F: what those do),
  // how apt they are at every good (apt) and what they want more of than others do (want), how mighty they are
  // (might: what their settlements come to, see SIZE), which nations they border on (near) and, for a people that
  // shelters under a neighbour, which one (patron: the mightiest it borders on that is mightier than itself).
  function polities() {
    const near = neighbours(), out = new Map();
    for (const n of S.regions) {
      if (n.level !== 'nation') continue;
      const auto = Polity.of(n, n.turn || 0), domestic = Polity.DOMESTIC[n.domestic] ? n.domestic : auto.domestic, foreign = Polity.FOREIGN[n.foreign] ? n.foreign : auto.foreign;
      out.set(n.id, { id: n.id, n, align: n.align, domestic, foreign, D: Polity.DOMESTIC[domestic], F: Polity.FOREIGN[foreign], might: settlementsOf(n).size, patron: null,
        apt: Polity.aptitude(n, domestic), want: Polity.DOMESTIC[domestic].want || null, near: near.get(n.id) || [] });
    }
    for (const p of out.values()) {
      if (p.foreign !== 'tributaries') continue;
      // (on an island of its own: the mightiest nation there is)
      const strong = (p.near.length ? p.near.map(id => out.get(id)) : [...out.values()]).filter(q => q && q !== p && q.might > p.might).sort((a, b) => b.might - a.might || a.id - b.id)[0];
      p.patron = strong ? strong.id : null;
    }
    return out;
  }
  const polityOf = id => (id == null ? null : polities().get(id) || null);
  // Which nations border on which (by their ids): those whose lands lie within a few cells of each other.
  function neighbours() {
    const R = regionMap();
    if (aux.nearNat && aux.nearNat.key === R.key && aux.nearNat.recs === aux.regionRecs) return aux.nearNat.of;
    const { gw, gh } = S, id = R.nat.id, pairs = new Set(), step = 3, of = new Map();
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const a = id[j * gw + i];
      if (a < 0) continue;
      if (i + step < gw) { const b = id[j * gw + i + step]; if (b >= 0 && b !== a) pairs.add(a < b ? a * 4096 + b : b * 4096 + a); }
      if (j + step < gh) { const b = id[(j + step) * gw + i]; if (b >= 0 && b !== a) pairs.add(a < b ? a * 4096 + b : b * 4096 + a); }
    }
    const put = (a, b) => { if (!of.has(a)) of.set(a, []); of.get(a).push(b); };
    for (const key of pairs) {
      const a = recordOf('nation', Math.floor(key / 4096)), b = recordOf('nation', key % 4096);
      if (a && b && a !== b) { put(a.id, b.id); put(b.id, a.id); }
    }
    aux.nearNat = { key: R.key, recs: aux.regionRecs, of };
    return of;
  }
  // What the people whose land a road runs through make of it (by the nation at its middle; see Polity: road,
  // roadMost): how many times what goes over it counts when it is given its size (k), and the biggest road they
  // build (most). roadFit: the size that suits a road that carries so much (by its worth), built by such a people.
  function roadPolicy(r, pol = polities()) {
    const p = r.pts, m = (p.length >> 2) << 1, n = regionsAt(p[m], p[m + 1]).nation, P = n ? pol.get(n.id) : null;
    return { k: P && P.D.road ? P.D.road : 1, most: P && P.D.roadMost ? P.D.roadMost : 5 };
  }
  const roadFit = (worth, pc) => Math.min(pc.most, Economy.sizeFor(worth * pc.k));
  // How many rungs further up the ladder than the danger asks a nation wants its garrisons (see GUARD): by its
  // policies at home and abroad.
  const guardLift = P => (P ? (P.D.guard || 0) + (P.F.guard || 0) : 0);
  // Whether a nation supplies a place before its other places because of what its people hold dearest (1) or not (0).
  const firstOf = (c, P) => (P && P.D.first && (P.D.first.includes(c.cls) || (c.capital && P.D.first.includes('capital'))) ? 1 : 0);
  // How well a place is guarded against those who take by force, from 0 (it lies open) to 1 (nothing is taken from
  // it): by what it is (SHIELD.by; a walled place, of stage 4 or more, SHIELD.walled more) and by its nation's
  // garrisons within SHIELD.r map units of it, each by its rung on the ladder (SHIELD.rung) and the nearer the
  // more; a people that builds or guards for it (Polity: shield) makes more of each. guards: the garrisons there are.
  const SHIELD = { r: 150, rung: [0.08, 0.14, 0.2, 0.3, 0.4, 0.5, 0.6], most: 0.9, walled: 0.25,
    by: { fortress: 1, tower: 1, city: 0.9, town: 0.5, temple: 0.5, harbor: 0.3, mine: 0.3, village: 0.15, quarry: 0.1, farm: 0.05, forester: 0.05 } };
  function shieldOf(c, P, guards) {
    const base = Math.min(1, (SHIELD.by[c.cls] || 0) + (c.stage >= 4 && ['town', 'village', 'harbor'].includes(c.cls) ? SHIELD.walled : 0));
    if (base >= 1) return 1;
    const k = P ? (P.D.shield || 1) * (P.F.shield || 1) : 1;
    let cover = 0;
    for (const g of guards) {
      if (g.nation !== c.nation) continue;
      const d = Math.hypot(g.x - c.x, g.y - c.y);
      if (d < SHIELD.r) cover += SHIELD.rung[guardRung(g)] * (1 - d / SHIELD.r) * k;
    }
    return 1 - (1 - base) * (1 - Math.min(SHIELD.most, cover));
  }

  // ----- danger, and the garrisons that answer it -----
  // How dangerous it is where a place stands, from 0 (quiet) to 1. By the nearest border with another nation within
  // DANGER.border map units: the nearer the worse, and by what the two peoples are to each other (DANGER.foe: an
  // evil people on one side only is the worst, two of one mind the least). By cursed land and ashland round it
  // (within DANGER.wild map units; DANGER.cursed where a good part of the land is). And a lair near it (DANGER.den,
  // within DANGER.lair map units) or ruins (DANGER.ruin) add to either.
  // What the neighbour is to those who live at the spot goes by the politics of the two (Polity.threat: how dangerous
  // the one is to the other, from an ally to a people that plunders them); a nation with no people yet counts as a
  // stranger (DANGER.stranger). Of the borders within reach, the one that makes for most danger is told (them,
  // near, foe: 'war' from DANGER.war on, 'peace' under DANGER.peace, else 'wary').
  const DANGER = { border: 180, wild: 130, lair: 170, stranger: 0.7, war: 0.85, peace: 0.5, cursed: 0.8, den: 0.35, ruin: 0.15 };
  function dangerAt(x, y, pol = polities()) {
    const R = regionMap(), own = R.nat.at(x, y), me = own >= 0 ? recordOf('nation', own) : null, c = S.cell, n = Math.ceil(DANGER.border / c);
    const ci = Math.floor(x / c), cj = Math.floor(y / c), by = new Map();
    let wild = 0, seen = 0;
    for (let dj = -n; dj <= n; dj += 3) for (let di = -n; di <= n; di += 3) {
      const i = ci + di, j = cj + dj, d = Math.hypot(di, dj) * c;
      if (i < 0 || j < 0 || i >= S.gw || j >= S.gh || d > DANGER.border) continue;
      const k = j * S.gw + i;
      if (S.land[k] < 128) continue;
      const t = R.nat.id[k];
      if (t >= 0 && t !== own && !(by.get(t) <= d)) by.set(t, d);
      if (d <= DANGER.wild) { seen++; if (S.bio[k] === BIO.cursed || S.bio[k] === BIO.ashlands) wild++; }
    }
    const mine = me ? pol.get(me.id) : null;
    let border = 0, near = Infinity, them = null, threat = 0;
    for (const [t, d] of by) {
      const o = recordOf('nation', t), theirs = o ? pol.get(o.id) : null, th = mine && theirs ? Polity.threat(theirs, mine) : DANGER.stranger, v = (1 - d / DANGER.border) * th;
      if (v > border || (v === border && d < near)) { border = v; near = d; them = o; threat = th; }
    }
    const foe = threat >= DANGER.war ? 'war' : threat < DANGER.peace ? 'peace' : 'wary', curse = seen ? Math.min(1, wild / seen * 2.5) * DANGER.cursed : 0;
    const den = S.landmarks.some(m => m.kind === 'lair' && Math.hypot(m.x - x, m.y - y) <= DANGER.lair), ruin = S.cities.some(o => o.cls === 'ruins' && Math.hypot(o.x - x, o.y - y) <= DANGER.wild);
    return { v: clamp(Math.max(border, curse) + (den ? DANGER.den : 0) + (ruin ? DANGER.ruin : 0), 0, 1), border, near, them, foe, threat, curse, den, ruin,
      what: mine && them && pol.get(them.id) ? Polity.stance(pol.get(them.id), mine) : 'none', lift: guardLift(mine) };
  }
  // The garrisons, from a watch post to a great fortress: what a tower grows into where there is danger enough to
  // want it and supply enough to keep it. guardFor: the rung the danger at a spot asks for. guardWant: the rung a
  // nation wants a garrison on where the danger is D (see dangerAt): what the danger asks, and as many rungs more
  // or fewer as its people build beyond that (D.lift: militarists and guardians more, traders fewer).
  const GUARD = [['tower', 1], ['tower', 2], ['tower', 3], ['fortress', 2], ['fortress', 3], ['fortress', 4], ['fortress', 5]];
  const guardRung = c => GUARD.findIndex(g => g[0] === c.cls && g[1] === c.stage);
  const guardFor = v => Math.round(v * (GUARD.length - 1));
  const guardWant = D => clamp(guardFor(D.v) + (D.lift || 0), 0, GUARD.length - 1);
  // How much sooner than its other places a nation supplies one (0-3): a garrison by the danger where it stands;
  // and before its towns those who dig, cut and fell for it and grow no food of their own (a mine, a quarry,
  // foresters: a few hands, on whose ore, stone and timber the rest live. A city would else eat a mine's bread, and
  // have no iron for it).
  const guardPri = (c, pol) => (c.cls === 'tower' || c.cls === 'fortress' ? Math.round(dangerAt(c.x, c.y, pol).v * 3) : c.cls === 'mine' || c.cls === 'quarry' || c.cls === 'forester' ? 1 : 0);

  // ----- what the panel says of it -----
  const loads = q => fmtNum(q, q >= 9.95 ? 0 : 1);
  // (P009: dye and dyed clothing in plain words; and a good a chain names that the trade does not keep apart, fish and meat, named by
  // its word)
  const goodName = g => (Economy.GOODS[g] ? Economy.GOODS[g].name : cap1(goodWord(g))), goodWord = g => (g === 'wares' ? 'fine wares' : g === 'dyestuff' && Economy.accountsOn() ? 'dye' : g === 'fineclothing' && Economy.accountsOn() ? 'dyed clothing' : g === 'wool' ? (Economy.SW.fibres ? 'wool' : 'wool and hides') : g === 'catch' ? 'fresh fish and meat' : g === 'cheese' ? 'cheese and butter' : g === 'rough' ? 'rough stone' : g === 'blocks' ? 'dressed stone' : g === 'unsorted' ? 'unsorted ore' : g === 'prepared' ? 'prepared ore' : g === 'bolts' ? 'bolts of cloth' : g === 'leather' ? 'leather goods' : g === 'mended' ? 'mended tools' : g === 'refitted' ? 'refitted arms' : g === 'serviced' ? 'serviced engines' : g);
  const listed = w => (w.length < 2 ? w.join('') : w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1]);
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  // The colour a good is shown in on the map.
  const GOOD_COLOR = { food: '#e8b830', timber: '#7fa33c', stone: '#c9c3b6', ore: '#c8602c', wool: '#f3e3b0', iron: '#8aa2cc', cloth: '#c66bd8', tools: '#45bfd0', arms: '#e04a4a', wares: '#f59342', engines: '#5fd695',
    // (the parts of food, and bread, which is food: T013)
    grain: '#c9a04a', flour: '#efe2bd', bread: '#b9772f',
    // (the fresh catch, and provisions, which are food: T014)
    catch: '#5f9fb0', provisions: '#9a6a3a',
    // (milk, and cheese and butter, which are food: T015)
    milk: '#e9e4d0', cheese: '#d9b54a',
    // (logs for a sawmill, and boards, which are timber: T016)
    logs: '#8a6a3c', boards: '#c9a46a',
    // (rough stone for a mason's yard, and dressed stone, which is stone: T017)
    rough: '#a59f92', blocks: '#ddd6c6',
    // (unsorted ore for an ore yard, and prepared ore, which is ore: T018)
    unsorted: '#8f5a3c', prepared: '#e08a52',
    // (fleece for a spinning house, and yarn, which is wool; bolts for a tailor, and clothing, which is cloth: T019)
    fleece: '#e6d6a8', yarn: '#f7ecc8', bolts: '#a956bd', clothing: '#d98be8',
    // (hides for a tannery, and leather goods, which are fine wares: T020)
    hides: '#9b6b4a', leather: '#c08a58',
    // (the tools a repair shop mends: T021)
    mended: '#8fd3dc',
    // (the arms a garrison's repair shop refits: T022)
    refitted: '#ef8a8a',
    // (the specialties of workshops, which are fine wares: T023)
    woodwork: '#b98b5a', manuscripts: '#e8dcb0',
    // (the engines a repair shop services: T024)
    serviced: '#8fe0b0',
    // (P006: gems an ore yard sorts out and dye, raw goods; pottery, jewellery and dyed clothing, fine wares)
    gems: '#7fd0e8', dyestuff: '#b04a8c', pottery: '#c97a52', jewellery: '#e8c65a', fineclothing: '#e070b8' };
  // (the goods a place's trade is told in where its parts are wanted too: the eleven, then grain and flour)
  // (the goods and their parts as the trade has them now: since P002 its switch fibres makes hides a good of their own)
  const goodsAll = () => Economy.ORDER.concat(Economy.PARTS);
  // What a place lives on, in a sentence; and what its crafts make.
  function livesText(p) {
    if (p.set === 'none') return 'It keeps to itself: it makes nothing and sends nothing.';
    // (a mine nobody smelts for)
    const idle = p.cls === 'mine' && p.out.ore >= 0.05 && (p.left.ore || 0) >= 0.8 * p.out.ore ? ' Its ore finds no taker: nobody within reach smelts it.' : '';
    if (!p.lives.length) return (p.does.length ? `It lives on ${listed(p.does.map(a => Economy.LIVING[a].name))}${idle ? '.' : ', and finds no taker for what it wins.'}` : 'It lives on what is brought to it.') + idle;
    return `It lives on ${listed(p.lives.map(a => Economy.LIVING[a].name))}.${idle}`;
  }
  // How good the land a place works is, for each of its works: the land of that sort taken over all its reach (0:
  // there is none; 1: all of it is that sort, and middling in its riches; deep soil and a rich lode go beyond).
  const LAND_NAME = { fert: 'fields', graze: 'pasture', fish: 'fishing water', wood: 'woodland', rock: 'rock', lode: 'ore', game: 'game' };
  // (in a word: by how big a place the land would carry that lived on it: rich land a great one, poor land a hut)
  const landWord = (a, v) => { const c = Economy.LIVING[a].words || Economy.LIVING[a].carry; return v >= c[4] ? 'rich' : v >= c[3] ? 'good' : v >= c[2] ? 'fair' : v >= c[1] ? 'thin' : v >= c[0] ? 'poor' : 'very poor'; };
  function landText(p) {
    const L = p.lands;
    if (!L || !p.does.length || p.set === 'none') return '';
    return ` Its ${listed(p.does.map((a, i) => { const s = Economy.LIVING[a].land; return `${i ? 'its ' : ''}${LAND_NAME[s]} ${s === 'fert' ? 'are' : 'is'} ${landWord(a, L.mean[s])} (${fmtNum(L.mean[s], 2)})`; }))}.`;
  }
  // What the Trade tab says of the land of a place: how far round it it works the land, what it loses to its
  // neighbours, and how big its land carries it.
  function landOfPlace(o, p) {
    const L = p.lands, K = Economy.LAND_WORK[o.cls], said = [];
    if (K && L && L.r && p.set !== 'none') {
      const km = fmtKm(L.r * S.settings.kmPerUnit), none = !p.does.length;
      if (!none) said.push(`It works the land within ${km} km of it.`);
      // (what its kind could win there besides, and why it does not: see notBuilt, with its buildings)
      if (L.shared >= 0.1) said.push(`Places near it work the same land: it loses ${Math.round(L.shared * 100)}% of what it would have by itself.`);
      if (K.lives || o.cls === 'village') {
        const carry = carryOf(o, economy().book), name = s => Settlements.stageName({ cls: o.cls, stage: s }).toLowerCase();
        said.push(carry > o.stage ? `Its land would carry ${/^[aeiou]/.test(name(carry)) ? 'an' : 'a'} ${name(carry)}.` : carry === o.stage ? 'It is as big as its land carries.'
          : carry < 1 ? `Its land is too poor even for ${/^[aeiou]/.test(name(1)) ? 'an' : 'a'} ${name(1)}.` : `Its land is thin for a place of this size: it carries ${/^[aeiou]/.test(name(carry)) ? 'an' : 'a'} ${name(carry)}.`);
      }
    }
    if (o.cls === 'tower' || o.cls === 'fortress') said.push(dangerText(o));
    return said.join(' ');
  }
  // How dangerous it is where a garrison stands, and what that means for it.
  function dangerText(o) {
    const D = dangerAt(o.x, o.y), why = [], want = GUARD[guardWant(D)], rung = guardRung(o), asked = GUARD[guardFor(D.v)];
    // (what the people over the border are to those here: see Polity.stance)
    const THEY = { plunders: ', whose people plunder this nation', levies: ', whose people have tribute of this nation', feud: ', a sworn foe', patron: ', under whose shelter this nation stands',
      plundered: ', which this nation plunders', tribute: ', which owes this nation tribute', ally: ', an ally', client: ', which shelters under this nation', trade: ', whose people come to trade',
      shut: ', a border all but closed' };
    if (D.border > 0.05 && D.them) why.push(`the border with ${D.them.name} is ${fmtKm(D.near * S.settings.kmPerUnit)} km off${THEY[D.what] || (D.foe === 'war' ? ', and its people are no friends' : '')}`);
    if (D.curse > 0.05) why.push('cursed land lies round it');
    if (D.den) why.push('a lair is near');
    if (D.ruin) why.push('ruins stand near');
    let s = `The danger here is ${['small', 'slight', 'real', 'serious', 'grave', 'great', 'very great'][guardFor(D.v)]}${why.length ? ': ' + listed(why) : ''}.`;
    if (D.v >= 0.17) s += ' Its nation supplies it before its other places.';
    const name = g => Settlements.stageName({ cls: g[0], stage: g[1] }).toLowerCase();
    if (rung >= 0 && guardWant(D) > rung) s += D.lift > 0 && want !== asked ? ` Such danger asks for a ${name(asked)}; its people build stronger than that and want a ${name(want)} here: it grows into one if it can be supplied.`
      : ` Where it is this dangerous a ${name(want)} is wanted: it grows into one if it can be supplied.`;
    else if (D.lift < 0 && guardFor(D.v) > rung && rung >= 0) s += ` Such danger would ask for a ${name(asked)}; its people keep fewer arms than that.`;
    return s;
  }
  // The danger where a place stands and why, for the report (ticket V013, the owner's answer to Q11 of V002): dangerAt's own
  // figure (v) and its rung of words (level: guardFor, 0 small to 6 very great), with the reasons dangerText gives, what
  // raises it named by id: the border that makes for most danger (its nation, how far in map units and km, what its people
  // are to this one: Polity.stance, and foe), cursed land and ashland round it (curse), each lair landmark within DANGER.lair
  // (dangerAt's den) and each ruin within DANGER.wild (its ruin). Reading only. pol: the politics, reckoned once a report.
  function dangerFor(x, y, pol) {
    const D = dangerAt(x, y, pol || polities());
    return { v: D.v, level: guardFor(D.v), border: D.border > 0.05 && D.them ? { nation: D.them.id, near: D.near, km: D.near * S.settings.kmPerUnit, what: D.what, foe: D.foe } : null, curse: D.curse > 0.05 ? D.curse : 0,
      lairs: D.den ? S.landmarks.filter(m => m.kind === 'lair' && Math.hypot(m.x - x, m.y - y) <= DANGER.lair).map(m => m.id) : [],
      ruins: D.ruin ? S.cities.filter(o => o.cls === 'ruins' && Math.hypot(o.x - x, o.y - y) <= DANGER.wild).map(o => o.id) : [] };
  }
  // Why a place goes short of a good.
  // (so many loads of it, and of what, as its sheet says it; a little too far, not "1 times": repair T053.R04)
  function lackText(E, p, g) {
    const L = p.lack[g], near = L.near >= 0 ? E.nodes[L.near] : null, q = `It goes short of ${nLoads(L.q)} of ${goodWord(g)}`;
    if (L.why === 'cut') return `${q}: nothing reaches it.`;
    if (L.why === 'short') return `${q}: those within reach who make it have none to spare.`;
    if (!near) return `${q}: nobody it trades with makes it.`;
    const road = L.far <= Economy.HAUL[3] / Economy.HAUL[5] ? ' A better road there would bring it within reach.' : '';
    return `${q}: the nearest that makes it, ${near.name}, lies ${fmtNum(L.far, 1) === '1' ? 'a little' : fmtNum(L.far, 1) + ' times'} too far for it.${road}`;
  }
  // A place it trades with, as a button that selects it.
  // (f: taken by force: 1 as plunder, 2 as tribute)
  const tradeChip = (p, q, to, f = 0) => el('button', { class: 'chip' + (f ? ' force' : ''), onclick: () => goTo({ type: 'city', id: p.id }),
    title: (f === 1 ? (to ? `${p.name} plunders ${loads(q)} of it` : `It plunders ${loads(q)} from ${p.name}`) : f === 2 ? (to ? `It sends ${loads(q)} to ${p.name} as tribute` : `It has ${loads(q)} from ${p.name} as tribute`)
      : `${to ? 'It sends' : 'It has'} ${loads(q)} ${to ? 'to' : 'from'} ${p.name}`) + ' — select that place' },
    `${to ? '→' : '←'} ${p.name} ${loads(q)}${f === 1 ? ' ⚔' : f === 2 ? ' ⚖' : ''}`);
  // ----- the buildings of a place -----
  // What a kind of land is called where a building works it.
  const LAND_WORD = { fert: 'soil', graze: 'grazing', fish: 'fishing water', wood: 'woodland', rock: 'rock', lode: 'ore', game: 'game' };
  const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  // (a building's name with its article: fields, ramparts, workshops and the like are many already and take none.
  // BuildNames knows which of the names it has given are)
  const aBuilding = w => (BuildNames.isMany(w) ? w : an(w));
  const oneOrThem = w => (BuildNames.isMany(w) ? 'them' : 'one');
  const hands = q => fmtNum(q, 2);
  // (a stage by its name; the one that is called as the kind itself: a village proper)
  const stageWord = (cls, s) => { const w = Settlements.stageName({ cls, stage: s }).toLowerCase(); return w === clsName(cls).toLowerCase() ? w + ' proper' : w; };
  const orListed = w => (w.length < 2 ? w.join('') : w.slice(0, -1).join(', ') + ' or ' + w[w.length - 1]);
  // (so many loads of this and that: "12 loads of food", "3.2 loads of wool and hides and 1.8 of food")
  const some = q => (q < 0.95 ? fmtNum(q, 2) : loads(q));
  const loadsOf = (q, g, first = true) => `${some(q)}${first ? (some(q) === '1' ? ' load' : ' loads') : ''} of ${goodWord(g)}`;
  // What a building of a place is called (see BuildNames): by its family and its level, by the culture of the
  // people it stands among and by how advanced they are. p: the place in the trade; k: the building; lv: its level.
  // Where no level is said: that of the biggest one that stands in the place; and of one that does not stand,
  // level 3, or as high as its kind builds it where that is lower (namedAt), and no higher than the stage of the
  // place. The culture is that of the land the place lies in (a province's own where one is fixed for it, else its
  // nation's); the advancement is the one the trade reckons with, its nation's: a people's methods are what its
  // buildings are.
  const namedAt = (k, cls) => Math.max(1, Math.min(3, Economy.capOf(k, cls) || 3));
  const cultureOf = p => { const who = peopleAt(p.x, p.y); return who ? who.culture : null; };
  const buildingOf = (p, k, lv) => {
    if (!lv) { for (const r of p.rows || []) if (r.k === k && r.lv > (lv || 0)) lv = r.lv; }
    // (one that does not stand: as it would be in a place of this stage, and no higher than level 3)
    return BuildNames.name(k, { cls: p.cls, lv: lv || Math.min(namedAt(k, p.cls), Math.max(1, p.stage || 1)), culture: cultureOf(p), adv: p.level });
  };
  // The buildings a place has by hand, as the list is stored: none where it builds for itself.
  const handList = o => (Array.isArray(o.buildings) ? o.buildings : null);
  // What the kind of a place must have, may have and never has, in three sentences, and how high it builds (p: the
  // place in the trade, whose panel says it): made from Economy.lists, so that what is said is what is reckoned.
  // A building's name changes with its level, so each is called as in the rows above the sentences: one that
  // stands there as the biggest of them is, one that does not as buildingOf has it. What comes at a later stage is
  // called as it is when it comes.
  function kindText(p) {
    const cls = p.cls, level = p.level, LS = Economy.lists(cls, level, p.capital), kind = clsName(cls).toLowerCase(), they = cls === 'forester';
    const stands = k => p.rows.some(r => r.k === k), name = (k, lv) => (lv && !stands(k) ? buildingOf(p, k, lv) : buildingOf(p, k));
    const A = they ? 'Foresters' : cap1(an(kind)), It = they ? 'They' : 'It', has = they ? 'have' : 'has';
    const must = LS.must.filter(m => !m.from).map(m => aBuilding(name(m.k))), later = LS.must.filter(m => m.from).map(m => `${aBuilding(name(m.k, Math.max(1, Math.min(m.from, m.top || 5))))} as ${an(stageWord(cls, m.from))}`);
    const farm = cls === 'farm';
    const lands = LS.may.filter(m => m.land && !m.either).map(m => `${aBuilding(name(m.k))} (${LAND_WORD[m.land]} ${fmtNum(m.least, 2)})`), most = (Economy.LAND_WORK[cls] || {}).most || 0;
    const shops = LS.may.filter(m => m.room != null).map(m => `${aBuilding(name(m.k))}${m.k === 'bloomery' ? ' with its ' + name('charcoal') : ''}${m.from > 1 ? ` from ${an(stageWord(cls, m.from))} on` : ''}`);
    const G = LS.may.find(m => m.k === 'guild'), T = LS.may.find(m => m.k === 'tavern'), own = Economy.OWN[cls] || 0, may = [];
    if (lands.length) may.push(`${lands.length > 1 ? orListed(lands) + ', each' : lands[0]} where the land within ${they ? 'their' : 'its'} reach is that good${lands.length > most && most ? ` (of these, the ${most === 1 ? 'one that pays' : ['', '', 'two', 'three'][most] + ' that pay'} it best)` : ''}`);
    if (shops.length) may.push(`${listed(shops)}${Economy.kinds(cls, 5) >= 9 || shops.length <= own ? '' : `: ${own === 1 ? 'one kind' : 'two kinds'} of craft at a time`}`);
    // (the most levels its kind holds at any stage: a level is one kind of craft more, and none beyond that)
    const top = G ? Math.max(...Economy.GUILD.most[cls]) : 0;
    if (G) may.push(`${aBuilding(name('guild'))}${G.from > 1 ? ` from ${an(stageWord(cls, G.from))} on` : ''}, ${top === 1 ? `for a ${own === 1 ? 'second' : 'third'} kind of craft` : `a level for every kind of craft beyond the ${own === 1 ? 'first' : 'second'}${shops.length > own + top ? `, ${top} levels at most` : ''}`}`);
    if (T) may.push(`${aBuilding(name('tavern'))}${T.from > 1 ? ` from ${an(stageWord(cls, T.from))} on` : ''}`);
    // (basic living, the grain chain and a granary, set by hand only: its households cook, fetch water, gather fuel
    // and cook their grain whole without them: T012, T013)
    const live = LS.may.filter(m => Economy.HAND_KEYS.includes(m.k)).map(m => aBuilding(name(m.k)));
    if (live.length) may.push(`${listed(live)}, set by hand (its households do without them)`);
    const plough = farm ? name('fields') : '';
    const said = [`${A} must have ${listed(must.concat(farm ? [`${aBuilding(plough)}, or ${aBuilding(name('pasture'))} in ${BuildNames.isMany(plough) ? 'their' : 'its'} place where the soil is too poor for the plough or herds pay better`] : []))}${later.length ? ', and ' + listed(later) : ''}.`];
    said.push(may.length ? `${It} may have ${may.join('; ')}.` : `${It} may have nothing more.`);
    // (named one by one: the working buildings it never has. Another kind's shelter is its own under another name
    // and goes unsaid; what makes another kind of place is said in one clause; a court goes with being the capital,
    // not with the kind)
    // (a wall, a palisade and ramparts are one family, the perimeter, and are called alike: what its kind has under
    // one of them it is not said never to have under another; and nothing is said twice)
    const grp = k => Economy.BUILDINGS[k].group, fam = k => (Catalogue.family(k, cls) || {}).id, ofKind = new Set(LS.must.concat(LS.may).map(m => fam(m.k))), once = a => [...new Set(a)];
    const never = once(LS.never.filter(k => (k === 'tavern' || !['shelter', 'civic'].includes(grp(k))) && (k !== 'charcoal' || LS.never.includes('bloomery')) && !ofKind.has(fam(k))).map(k => aBuilding(name(k))));
    const others = once(LS.never.filter(k => grp(k) === 'civic' && k !== 'court' && !ofKind.has(fam(k))).map(k => aBuilding(name(k))));
    said.push(never.length > 12 ? `${It} never ${has} anything else.` : never.length ? `${It} never ${has} ${orListed(never)}${others.length ? `, nor what makes another kind of place: ${orListed(others)}` : ''}.` : '');
    // (how high its kind builds what it has, where that is below the fifth level, by level, each called as it is at
    // that level. A guild's levels are kinds of craft and are said above; a charcoal pit goes with its bloomery,
    // and is said only where it stops below it: in a city and a mine)
    const lows = {}, smelter = LS.may.find(m => m.k === 'bloomery');
    // (not what is never in use, a lime kiln: T017)
    for (const m of LS.must.concat(LS.may)) if (m.top > 0 && m.top < 5 && m.k !== 'guild' && !Economy.NEVER_KEYS.includes(m.k) && (m.k !== 'charcoal' || (smelter && m.top < smelter.top))) (lows[m.top] || (lows[m.top] = [])).push(buildingOf(p, m.k, m.top));
    const caps = Object.keys(lows).sort().map(t => `level ${t} (${[...new Set(lows[t])].join(', ')})`);
    if (caps.length) said.push(`${they ? 'Their' : 'Its'} kind builds no higher than ${listed(caps)}.`);
    return said.join(' ').trim();
  }
  // Why a place has not built what its kind may have: one sentence for every such building (p: the place in the
  // trade; hand: its list is set by hand, where a place builds nothing by itself).
  function notBuilt(p, list) {
    const LS = Economy.lists(p.cls, p.level, p.capital), kind = clsName(p.cls).toLowerCase(), L = p.lands || {}, mean = L.mean || {}, K = Economy.LAND_WORK[p.cls] || {}, said = [], hand = !!list;
    const stands = k => p.rows.some(r => r.k === k), soil = stands('fields') ? 'fields' : stands('pasture') ? 'pasture' : null, nKinds = new Set(p.rows.filter(r => r.good).map(r => r.good)).size;
    const they = p.cls === 'forester', aKind = they ? 'foresters' : an(kind);
    // (a place set as on an older map has no list to add to until it is let build for itself)
    const older = Economy.LIVING[p.set] && !(p.cls === 'farm' && (p.set === 'farming' || p.set === 'herding'));
    for (const m of LS.may) {
      // (what is on a list by hand and does not stand is said with the list)
      if (stands(m.k) || m.k === 'charcoal' || (list && list.some(q => q && q.k === m.k))) continue;
      // (a tavern is added to a list at level 1: so it is called, where a list is set by hand)
      const name = buildingOf(p, m.k, hand && m.k === 'tavern' ? 1 : 0), No = `No ${name}: `, one = oneOrThem(name), add = older ? '.' : `; you may add ${one}.`;
      if (m.land) {
        const v = mean[m.land] || 0, word = LAND_WORD[m.land];
        if (m.either) continue;
        if (soil && (m.k === 'fields' || m.k === 'pasture')) said.push(`${No}it ${soil === 'fields' ? 'ploughs' : 'keeps herds'}, and fields and pasture are one ground.`);
        else if (v < 0.05) said.push(`${No}no ${word} near it.`);
        else if (hand) said.push(`${No}it is not on your list (${word} ${fmtNum(v, 2)}).`);
        // (set to one work from the land on an older map: it does that alone)
        else if (Economy.LIVING[p.set] && Economy.LIVING[p.set].land) said.push(`${No}it was set to other work on an older map.`);
        else if (v < m.least) said.push(`${No}too little ${word} within its reach (${fmtNum(v, 2)}, of the ${fmtNum(m.least, 2)} it takes).`);
        else said.push(`${No}there is ${word} enough (${fmtNum(v, 2)}), but ${aKind} keep${they ? '' : 's'} to the ${K.most === 1 ? 'one thing' : ['', '', 'two', 'three'][K.most] + ' things'} of the land that pay${K.most === 1 ? 's' : ''} ${they ? 'them' : 'it'} best.`);
      } else if (m.room != null) {
        const g = Economy.GOOD_OF[m.k], C = p.could && p.could[g];
        if (p.stage < m.from) said.push(`${No}${an(kind)} has ${one} from ${an(stageWord(p.cls, m.from))} on.`);
        else if (hand) said.push(`${No}it is not on your list.`);
        else if (p.set === 'none') continue;
        // (not among the crafts it may size workshops for: an older map's setting closed it)
        else if (!C) said.push(`${No}it was set to other work on an older map.`);
        // (given up for having more kinds of craft asked of it at once than it has at a time: p.most. What it kept
        // may have come to less work than a workshop is built for: then none stands)
        else if (C.gone) said.push(`${No}it keeps ${p.most === 1 ? 'one kind' : (['', 'one', 'two', 'three', 'four', 'five', 'six'][p.most] || p.most) + ' kinds'} of craft at a time, and ${nKinds ? 'what it has pays it better' : `gave this up for ${p.most === 1 ? 'another' : 'others'} that then came to too little for a workshop`}.`);
        // (not within its reach at all; or asked of it, and what there was of that went to others; or asked of it,
        // and its hands were all at crafts nearer the mine and the field)
        else if (!C.can) said.push(`${No}what ${goodWord(g)} ${g === 'wares' || g === 'tools' || g === 'arms' || g === 'engines' ? 'are' : 'is'} made of does not reach it.`);
        else if (C.tight) said.push(`${No}what there is of ${goodWord(C.tight)} within its reach goes to others.`);
        else if (C.spent) said.push(`${No}it was asked for ${goodWord(g)}, but its hands were all wanted for other crafts.`);
        else said.push(`${No}nothing within its reach asks it for ${goodWord(g)}.`);
      } else if (m.k === 'guild') {
        if (p.stage < m.from) said.push(`${No}${aKind} may have ${one} from ${an(stageWord(p.cls, m.from))} on.`);
        else if (hand) said.push(`${No}it is not on your list.`);
        else if (p.stage < m.auto) said.push(`${No}${an(kind)} builds ${one} by itself only from ${an(stageWord(p.cls, m.auto))} on${add}`);
        else said.push(`${No}it has no more kinds of craft than ${an(kind)} has by itself.`);
      } else if (m.k === 'tavern') {
        // (why it built none for itself: see Economy.plan)
        if (p.stage < m.from) said.push(`${No}${aKind} may have ${one} from ${an(stageWord(p.cls, m.from))} on.`);
        else if (hand) said.push(`${No}it is not on your list.`);
        else if (m.hand || !p.inn) said.push(`${No}it builds none by itself${add}`);
        else said.push(No + { crafts: `it builds ${one} by itself only for workshops that want more hands, and it has none` + add, room: 'its hands are enough for what is asked of its workshops.', idle: 'it has hands with no work as it is.', food: 'it is short of food as it is.', spare: 'those within its reach who grow food have too little to spare for lodgers.', processed: 'a tavern serves processed food (bread, provisions, cheese), and when it planned too little of it came here; only a bigger place with water and grain of its own bakes for its tavern itself.', hands: 'a tavern serves processed food (bread, provisions, cheese), and the bakery that would bake it here has too few hands: its land and its crafts take them.' }[p.inn]);
      }
    }
    return said;
  }
  // The buildings of a settlement, for the Trade tab: how many hands it houses and where they work, a row for every
  // building (its level, its hands, what it wins or makes and what it needs for that, and where it falls short),
  // what it has not built and why, the controls to choose its buildings by hand, and what its kind must, may and
  // never have.
  // How a building row stands, in a word and a class (ticket T010), from the row's own figures: idle (nothing to do,
  // or the place keeps to itself), short of hands, short of what it is made of, at its kind's cap (no fault), working.
  // (repair T009.R01: a workshop that makes less for want of charcoal says so, before its cap is said; one that gets
  // all its place needs of what it is made of, and could make more were there more of it within reach, is limited
  // by it, and not short: the place itself goes short of nothing)
  // (since ticket T011 the economy gives the reason, r.why: Economy.whyOf; this only says it in words)
  function rowState(p, r) {
    const [k, g] = (r.why || 'ok').split(':');
    return k === 'idle' ? ['idle', 'idle'] : k === 'hands' ? ['hands', 'short of hands'] : k === 'fuel' ? ['inputs', r.good === 'iron' ? 'short of charcoal' : 'short of fuel']
      : k === 'input' ? ['inputs', 'short of ' + goodWord(g)] : k === 'limit' ? ['limit', 'limited by ' + goodWord(g)] : k === 'keep' ? ['inputs', `short of ${goodWord(g)} for its keep`]
      : k === 'cap' ? ['cap', 'at its kind’s cap'] : k === 'water' ? ['inputs', 'no water within reach'] : k === 'power' ? ['inputs', 'no power'] : ['ok', 'working'];
  }
  // How a place lives, for its Trade tab (T012): its water, where its hands eat, what its hearths burn, its tents,
  // the room its fuel stores have. Said from the trade's own account (Economy.livingOf), which reckons nothing.
  function livingText(p) {
    const L = p.living;
    if (!L) return '';
    const C = L.cooking, F = L.fuel, at = [], n = q => `${loads(q)} ${loads(q) === '1' ? 'load' : 'loads'}`;
    if (C.kitchens >= 0.005) at.push(`${loads(C.kitchens)} from its ${buildingOf(p, 'kitchen')}`);
    if (C.hearths >= 0.005) at.push(`${loads(C.hearths)} at their own hearths`);
    if (C.fire >= 0.005) at.push(`${loads(C.fire)} at the camp fire`);
    const said = [{ near: 'It has fresh water within reach.', well: `It draws its water from its ${buildingOf(p, 'water')}.`, carried: 'It has no fresh water within reach: its households carry it from afar or draw it from small wells of their own.' }[L.water]];
    if (at.length) said.push(`Its hands eat ${listed(at)}.`);
    if (F.hearths === 'fire') { if (L.camp && L.camp.fire >= 0.005) said.push(`The camp fire burns ${loadsOf(L.camp.fire, 'timber')} of the timber it needs.`); }
    else if (F.hearths === 'timber') { if (F.hearthTimber >= 0.005) said.push(`Their hearths burn ${loadsOf(F.hearthTimber, 'timber')} of the timber it needs.`); }
    else if (C.hearths >= 0.005) said.push('Its households gather their own firewood.');
    if (F.kitchenTimber >= 0.005) said.push(`Cooking for those its ${buildingOf(p, 'kitchen')} feeds burns ${loadsOf(F.kitchenTimber, 'timber')}.`);
    if (L.camp) said.push(`It lives in tents: they wear out ${loadsOf(L.camp.tentsLoads, L.camp.tents)} of what its people need${L.camp.poles >= 0.005 ? `, and their poles take ${loadsOf(L.camp.poles, 'timber')}` : ''}.`);
    if (L.reserve > 0) said.push(`Its ${buildingOf(p, 'fuelstore')} has room for ${n(L.reserve)} of firewood in reserve (room only: nothing is stored as the seasons go).`);
    return said.join(' ') + ' All of this is a part of what it needs, not more.';
  }
  // What the work of a workshop r of a place p burnt of a fuel g, and what it would have burnt with all it wanted, by the
  // trade's own rule (Economy.FUEL.least): with all the fuel its work burns it makes all its hands could, with none only
  // that share of it, with part of it in between; so what it made and what it lost for want of fuel (p.work, its part by
  // what it made) say what it had. Where it lost nothing, what it made burns at its recipe. (Repair T053.R04: its card
  // said that what it made burnt at its recipe, fuel or none)
  // (P006, under the switch prepared: a bloomery's fuel a load at the mix it smelt, sorted ore and raw, as the trade has it in
  // p.smelt; any other workshop's, its recipe's)
  function fuelRate(p, r, g) {
    const w = p.works[r.good];
    return r.good === 'iron' && p.smelt && p.smelt.fuel && p.smelt.fuel[g] != null ? p.smelt.fuel[g] : (w && w.fuel && w.fuel[g]) || 0;
  }
  function fuelOf(p, r, g) {
    const K = p.work[r.good], made = r.made || 0, q = fuelRate(p, r, g), least = Economy.FUEL.least;
    const lost = K && K.out > 0 && (K.lost || 0) >= 0.05 ? made * K.lost / K.out : 0;
    // (P007: by the trade's own rule, Economy.burnt, which its accounts of each craft reckon by too)
    return { lost, burnt: Economy.burnt ? Economy.burnt(made, lost, q) : (lost > 0 && least < 1 ? Math.max(0, made - lost * least / (1 - least)) : made) * q, would: (made + lost) * q };
  }
  // A building's raw data, for its card and from the chains view (T049): what it makes (or wins from its land) and what it
  // takes a season, what its work burns and what it keeps up, its hands, its level against its kind's cap and how it
  // stands. Every figure is the trade's own (r.made, the recipe it was made by, r.part of what its land gave, r.keep,
  // r.crew as manned); nothing is reckoned here.
  // What a building took a season, as [good, loads]: by its recipe; of looms that wove yarn (P003, under the switch weave)
  // the yarn and the wool they wove of, as the trade has them (p.weave), by the building's share of what its place's looms
  // made. Nothing is reckoned here.
  function takenOf(p, r) {
    const w = r.good ? p.works[r.good] : null, made = r.made || 0;
    if (!w) return [];
    // (P007, under the switch accounts: what the trade charged its craft (p.crafts), by the building's share of what its place's
    // buildings of that good made: every input as the trade took it, the refined form and the raw good apart, a tailor's lining and
    // an armoury's straps. Before, a tailor that lines clothing said it took its cloth at the recipe and named no lining)
    const Cr = Economy.accountsOn() && p.crafts && p.crafts[r.good];
    // (in the recipe's order, as the card said them before: a refined form just before the raw good it stands for, a lining and
    // straps last)
    const RAW = { yarn: 'wool', boards: 'timber', blocks: 'stone', prepared: 'ore', clothing: 'cloth' }, order = Object.keys(w.in || {}), at = e => { const k = order.indexOf(e.good); return k >= 0 ? k : order.indexOf(RAW[e.good]) >= 0 ? order.indexOf(RAW[e.good]) - 0.5 : order.length; };
    if (Cr && Cr.made > 0) { const k = made / Cr.made; return Cr.ins.slice().sort((a, b) => at(a) - at(b)).concat(Cr.lining ? [Cr.lining] : [], Cr.straps ? [Cr.straps] : []).map(e => [e.good, e.loads * k]).filter(q => q[1] >= 0.005); }
    const W = r.good === 'cloth' && Economy.SW.weave && w.refined && p.weave && p.weave.cloth > 0 ? p.weave : null;
    if (W) { const k = made / W.cloth; return [['yarn', W.yarn * k], ['wool', W.wool * k]].filter(q => q[1] >= 0.005); }
    // (P005, under the switch fittings: of an armoury that strapped arms, the leather of their straps as well, from the trade's
    // account p.arms, by the building's share of what its place's armouries made)
    const A = r.good === 'arms' && Economy.SW.fittings && p.arms && p.arms.made > 0 ? p.arms : null;
    // (P006, under the switch prepared: of a bloomery, the prepared ore and the raw ore it smelt, from the trade's account p.smelt,
    // by the building's share of what its place's bloomeries made; what its people's own furnace takes besides by its recipe)
    // (and of joiners and an engine works, the boards and the timber as it is they took: p.boarded)
    const S = r.good === 'iron' && Economy.SW.prepared && p.smelt && p.smelt.iron > 0 ? p.smelt : null;
    if (S) { const k = made / S.iron; return Object.keys(w.in || {}).flatMap(g => (g === 'ore' ? [['prepared', S.sorted * k], ['ore', S.ore * k]] : [[g, made * w.in[g]]])).filter(q => q[1] >= 0.005); }
    const Bd = Economy.SW.prepared && p.boarded && p.boarded[r.good] && p.boarded[r.good].made > 0 ? p.boarded[r.good] : null;
    if (Bd) { const k = made / Bd.made; return Object.keys(w.in || {}).flatMap(g => (g === 'timber' ? [['boards', Bd.boards * k], ['timber', Bd.timber * k]] : [[g, made * w.in[g]]])).filter(q => q[1] >= 0.005); }
    return Object.keys(w.in || {}).map(g => [g, made * w.in[g]]).concat(A ? [['leather', A.leather * made / A.made]] : []);
  }
  function rawOf(p, r, capK) {
    const w = r.good ? p.works[r.good] : null, made = r.made || 0, dl = el('dl', { class: 'raw', 'data-k': r.k, 'data-lv': String(r.lv), 'data-n': String(r.n) });
    const put = (k, v, data) => { if (v) dl.append(el('dt', {}, k), el('dd', data || {}, v)); };
    if (w) {
      put('Makes', `${loadsOf(made, r.good)} a season${r.full > made + 0.05 ? `, of ${loads(r.full)} it could` : ''}`, { 'data-made': made.toFixed(4) });
      const ins = takenOf(p, r).filter(q => q[1] >= 0.005), fu = Object.keys(w.fuel || {}).filter(g => made * fuelRate(p, r, g) >= 0.005);
      put('Takes', ins.length ? listed(ins.map(([g, q]) => loadsOf(q, g, false))) + ' a season' : 'nothing, as it makes nothing');
      // (what its work burnt, as the trade has it: fuelOf. Short of fuel, of how much it would burn, or that it went without)
      put('Burns', fu.length ? listed(fu.map(g => { const f = fuelOf(p, r, g); return !f.lost ? `${loadsOf(made * fuelRate(p, r, g), g, false)} a season, for what it made` : f.burnt >= 0.005 ? `${loadsOf(f.burnt, g, false)} a season, of the ${some(f.would)} its work would` : `none of the ${loadsOf(f.would, g, false)} its work would burn a season: it went without`; })) : '',
        { 'data-burnt': fu.reduce((a, g) => a + fuelOf(p, r, g).burnt, 0).toFixed(4) });
    } else if (r.work) {
      const by = p.primBy[r.work] || {}, wins = Object.keys(by).filter(g => by[g] * (r.part || 0) >= 0.005);
      put('Wins', wins.length ? listed(wins.map((g, i) => loadsOf(by[g] * (r.part || 0), g, !i))) + ' a season' : 'nothing', { 'data-won': wins.reduce((a, g) => a + by[g] * (r.part || 0), 0).toFixed(4) });
    }
    if (r.houses) put(r.k === 'tavern' ? 'Lodges' : 'Houses', `${hands(r.n * r.houses)} hands`);
    const keep = r.keep ? Object.keys(r.keep).filter(g => r.keep[g] >= 0.005) : [];
    put('Keep', keep.length ? listed(keep.map(g => loadsOf(r.keep[g], g, false))) + ' a season' : '');
    const manned = r.manned != null ? r.manned : r.staffed, want = r.n * (r.crew || 0), at = want * Math.max(0, Math.min(1, manned));
    put('Hands', want > 0 ? `${hands(at)} at work of the ${hands(want)} it wants` : 'none of its own', { 'data-hands': at.toFixed(4) });
    put('Level', `${r.lv}, of its kind's cap ${capK}${r.n > 1 ? `; ${r.n} of them` : ''}`);
    put('Stands', rowState(p, r)[1]);
    return dl;
  }
  // What a building looks like and how it works, beside its raw data (T051): the sentence of its family at its level and the
  // sentence of its people, from js/descriptions.js (T050); the generic set where its people have none of their own, or
  // where no people holds its land (descCulture). A text to read: it says nothing that the trade reckons.
  const descCulture = p => { const c = cultureOf(p); return c && Descriptions.PEOPLE[c] ? c : 'generic'; };
  function descOf(fam, lv, c) {
    if (!fam) return null;
    const at = Math.max(1, Math.min(5, Math.round(lv) || 1));
    return el('p', { class: 'bdesc', 'data-fam': fam.id, 'data-lv': String(at), 'data-culture': c }, Descriptions.of(fam.id, at, c));
  }
  function buildingsOfPlace(o, p) {
    const out = [], list = handList(o), hand = !!list, cls = p.cls, s = p.stage, kind = clsName(cls).toLowerCase(), W = p.works, descC = descCulture(p);
    const edit = fn => { propEdit('bld' + Math.random(), fn); renderPanel(); };
    const lodged = p.rows.filter(r => r.k === 'tavern').reduce((a, r) => a + r.n * r.houses, 0), housed = p.pop - lodged;
    // (older: set to one thing on a map from before buildings. Not a farm's plough or herds: that is said of a farm
    // to this day, and a new map says it of the farms it founds for their wool)
    const older = !!p.set && p.set !== 'none' && p.set !== 'hand' && !(cls === 'farm' && (p.set === 'farming' || p.set === 'herding'));
    out.push(el('h4', { class: 'bhead' }, 'Buildings', el('small', {}, p.set === 'none' ? 'it keeps to itself' : hand ? 'set by hand' : older ? 'set on an older map' : 'built by itself')));
    // (its figures as the sheet above rounds them)
    out.push(el('p', { class: 'stats' }, `It houses ${loads(housed)} ${housed === 1 ? 'pair of hands' : 'hands'}${lodged ? ` and lodges ${loads(lodged)} more at its ${buildingOf(p, 'tavern')}` : ''}: ${loads(p.atWork)} at its buildings, ${loads(Math.max(0, p.pop - p.atWork))} with no work there. They eat ${loadsOf(p.pop * (Economy.LEVEL[p.level].needs.food || 0) * ((p.src && p.src.want && p.src.want.food) || 1), 'food')} a season.`));
    // (how it lives: its water, its cooking, its fuel, its tents: T012)
    if (p.living) out.push(fold('living', 'How it lives', el('p', { class: 'stats' }, livingText(p))));
    // (what its people would like to keep in reserve, as an ideal: T042)
    { const rv = reserveView(p); if (rv) out.push(fold('reserve', 'Reserves: an ideal', ...rv)); }
    if (older) out.push(el('p', { class: 'stats' }, `It was set to live on ${Economy.LIVING[p.set].name.replace(/^its /, '')} on an older map, and builds for that alone. Let it build for itself, and its buildings can be set by hand.`));
    // (it keeps to itself: its list is not read, and says so)
    if (hand && p.set === 'none') out.push(el('p', { class: 'stats' }, 'Your list of buildings is kept, and counts again when the tick is taken off.'));
    // (its buildings as cards, side by side where the panel is wide: repair T009.R01)
    const grid = el('div', { class: 'bgrid' });
    out.push(grid);
    // (in this order: shelter, the tavern, what makes it of its kind, its land buildings, its workshops with each
    // charcoal pit under its bloomery, the guild)
    const order = { shelter: 0, civic: 1, land: 2, craft: 3, support: 4 }, at = g => Economy.ORDER.indexOf(g) / 100;
    const rank = r => (r.k === 'tavern' ? 0.5 : r.k === 'charcoal' ? 3 + at('iron') + 0.005 : r.good ? 3 + at(r.good) : order[Economy.BUILDINGS[r.k].group]);
    const rows = p.rows.map((r, i) => [r, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || b[0].lv - a[0].lv || a[1] - b[1]).map(q => q[0]);
    const mustLand = (Economy.LAND_WORK[cls] || {}).first, fuel = p.fuel && p.fuel.timber;
    // (how high a building may stand here, and what holds it there: the stage of the place, or what its kind builds)
    // (byKind: its kind's cap is what holds it, at this stage or a bigger one: a stage more would not raise it)
    const mostOf = k => Math.max(1, Economy.attain(k, cls, s)), byKind = k => Economy.capOf(k, cls) < 5 && Economy.capOf(k, cls) <= s;
    const kindHolds = k => { const c = Math.max(1, Economy.capOf(k, cls)); return `${cls === 'forester' ? 'Foresters build' : cap1(an(kind)) + ' builds'} no ${buildingOf(p, k, c)} above level ${c}`; };
    const noHigher = k => (byKind(k) ? kindHolds(k) : `No building stands higher than the stage of its place: ${o.name || 'it'} is of stage ${s}`);
    const keepOf = r => { const k = r.keep ? Object.keys(r.keep).filter(g => r.keep[g] >= 0.005) : []; return k.length ? `Its keep: ${listed(k.map(g => `${fmtNum(r.keep[g], r.keep[g] < 0.95 ? 2 : 1)} of ${goodWord(g)}`))} a season.` : ''; };
    // (a people's own way of building, where its place keeps it: what it changes, plainly. Never what it makes: T030)
    // (each culture's words for its way: what its smelter does, what its homes and its perimeter are, and who cares for
    // them; the card says what the way changes, part by part: T031, T032)
    const WAY_SAYS = {
      sylvan: { iron: 'careful firing', homes: 'living dwellings', care: "arborists' care", perimeter: 'a living thorn rampart', pcare: "arborists' pruning and watering" },
      mountain: { iron: 'sustained batches and thick refractory stonework', homes: 'cut in the rock', care: 'their air and water work', perimeter: 'of ashlar' },
      heartland: { homes: 'masonry', care: 'masons' },
      northern: { iron: 'enclosed against wind and cold', homes: 'insulated longhouses' },
      desert: { iron: 'its flues draw the wind in place of the bellows', homes: 'adobe', care: 'resurfacing', perimeter: 'adobe walls', pcare: 'resurfacing' },
      tropical: { iron: 'a lined clay tower, with no free heat from the sun', homes: 'raised floors under leaf roofs', care: 'roof upkeep against the damp' },
      // (T033)
      marsh: { iron: 'its hearth and its dry charcoal raised off the damp', homes: 'on piles, with peat in their hearths', care: 'flood control and peat cutting' },
      maritime: {},
      // (T034)
      holy: { iron: 'a conventional furnace worked by a fraternity, its stone lining kept with care' },
      dark: { iron: 'a protected chamber whose exhaust is kept, its enclosed work ventilated and watched for fire' },
      // (T035: the fire or ashland peoples go by the key infernal)
      infernal: { iron: 'firebrick linings and carefully controlled air, with no geothermal heat', homes: 'kept against heat and ash', care: 'filters, seals and screens' },
      fungal: { iron: 'a non-living refractory furnace with ribbed flues, on ordinary charcoal', homes: 'cultivated', care: 'substrate, pruning and ventilation', perimeter: 'a cultivated root rampart', pcare: 'substrate, pruning and ventilation' },
    };
    const wayText = r => {
      const cu = r.way || (r.good === 'iron' && W.iron && W.iron.way) || (r.good === 'bread' && W.bread && W.bread.way), M = cu && Economy.METHODS[cu], say = WAY_SAYS[cu] || {};
      if (!M) return '';
      const pc = q => Math.round(Math.abs(1 - q) * 100) + '%', more = (q, what) => (q > 1 ? `${pc(q)} more ${what}` : q < 1 ? `${pc(q)} fewer ${what}` : `as many ${what}`);
      if (r.good === 'iron') {
        const m = M.iron, parts = [m.fuel < 1 ? `${pc(m.fuel)} less charcoal timber for its iron` : 'as much charcoal as any'];
        if (m.in && m.in.stone) parts.push(`${fmtNum(m.in.stone, 2)} of stone a load for its refractory`);
        parts.push(`${more(m.hands, 'hands')} a load`);
        return `Its people's way${say.iron ? ', ' + say.iron : ''}: ${listed(parts)}. The same ore makes the same iron.`;
      }
      if (r.good === 'bread') return `Its people's way, a communal bakehouse fed by the farms about it: it bakes with ${pc(M.bread.fuel)} less fuel a load. The same flour makes the same bread.`;
      if (r.rich) return `Its people's way, ceremonial: ${listed(Object.keys(r.rich).map(g => `${pc(r.rich[g])} more ${goodWord(g)}`))} for its rites. No blessing is reckoned.`;
      if (r.wear) return `Its people's way: salt and storms wear it, ${pc(r.wear)} more of what it keeps${r.k === 'wharf' ? ' (not the firewood of the hearths it bears)' : ''}.`;
      if (r.holds) return `Its people's way: sized for long winters, ${r.holds === 1.5 ? 'half as much room again' : fmtNum(r.holds, 2) + ' times the room'}.`;
      const part = r.k === 'homes' ? M.homes : M.perimeter;
      if (!part) return '';
      const parts = [], built = r.k === 'homes' ? 'the timber they are built of' : `its ${r.k === 'walls' ? 'stone' : 'timber'}`;
      if (part.swap) parts.push(`${goodWord(part.swap)} for ${part.share != null && part.share < 1 ? (part.share === 0.5 ? 'half of ' : Math.round(part.share * 100) + '% of ') : ''}${built}`);
      if (part.keep != null) parts.push(`${pc(part.keep)} ${part.keep > 1 ? 'more' : 'less'} of ${built}`);
      if (part.care) parts.push(`${r.k === 'homes' ? say.care || 'their care' : say.pcare || 'its care'} taking ${hands(r.k === 'homes' ? r.n * r.crew : r.n * r.lv * part.care)} hands`);
      if (r.k === 'homes') parts.push(part.fire != null ? `their hearths burning ${pc(part.fire)} less timber` : 'their hearths burning as before');
      return `Its people's way, ${(r.k === 'homes' ? say.homes : say.perimeter) || 'its own'}: ${listed(parts)}.`;
    };
    // (a kind that makes no fine wares by itself but may have small workshops with a specialty, by hand: T023, T053.R02)
    const small = Economy.lists(cls, p.level, p.capital).may.some(m => m.k === 'workshops' && m.special);
    for (const r of rows) {
      // (manned: the share of its crew it has, as the hands are counted; staffed: the share of its work that is done)
      // (its foldout's key: its place, its kind, its level; a control that changes its level carries the foldout
      // open to the level it goes to, and an entry pulled down passes it to no other building)
      const cardKey = lv => `b:${o.id}:${r.k}:l${lv}`, carry = d => { if (foldOpen.has(cardKey(r.lv))) foldOpen.add(cardKey(r.lv + d)); };
      const B = Economy.BUILDINGS[r.k], name = buildingOf(p, r.k, r.lv), manned = r.manned != null ? r.manned : r.staffed, crew = r.n * r.crew * Math.min(1, manned), said = [], short = [];
      const colour = r.good ? GOOD_COLOR[r.good] : r.work ? GOOD_COLOR[Object.keys(Economy.LIVING[r.work].gives)[0]] : r.k === 'charcoal' ? GOOD_COLOR.timber : 'var(--muted)';
      const right = r.houses ? `level ${r.lv} / cap ${Math.max(1, Economy.capOf(r.k, cls))} · ${r.k === 'tavern' ? 'lodges' : 'houses'} ${hands(r.n * r.houses)}${r.crew > 0 ? ` · ${hands(crew)} hands` : ''}` :`level ${r.lv} / cap ${Math.max(1, Economy.capOf(r.k, cls))}${r.crew > 0 ? ` · ${hands(crew)} ${hands(crew) === '1' ? 'pair of hands' : 'hands'}` : ''}`;
      { const way = wayText(r); if (way) said.push(way); }
      // (P006, under the trade's switches prepared and methods: a people's own way of working it, where it holds there)
      { const fw = r.good && p.works[r.good] && p.works[r.good].folkway; if (fw) said.push(`Its people work it their own way: the ${fw}.`); }
      // (a mill or a bakery the place set up itself, for the grain its households cooked whole: T036)
      // (and since T047 a sawmill, a mason's yard or a tailor's shop, for what its people used as it is)
      // (and since T047.R01 a small mill and bakery for its tavern's board, which the tavern's lodgers man)
      if (r.auto && r.board) said.push(`${o.name || 'The place'} set it up itself, for the board of its tavern, as too little processed food comes here; the tavern's lodgers man it.`);
      // (P006: an ore yard the place set beside its bloomery, manned with it)
      else if (r.auto && r.beside) said.push(`${o.name || 'The place'} set it up itself beside its ${buildingOf(p, 'bloomery')}, which smelts the ore it sorts faster and with less ore than ore as it is dug; it is manned with the furnace.`);
      else if (r.auto) said.push(`${o.name || 'The place'} set it up itself, for ${{ sawmill: 'the timber its people used as it is', masonry: 'the stone its people used as it is', tailoring: 'the cloth its people, and the places around it that went short of it, wore as it is', spinning: 'the wool its looms spun themselves', tannery: 'the hides around it that found no taker, and the leather goods the places around it want', smokehouse: 'the catch around it that would otherwise go unsold, for the places around it short of food', dairy: 'the milk around it that would otherwise go unsold, for the places around it short of food' }[r.k] || 'the grain its households cooked whole'}; it is manned from the hands its land and its crafts leave.`);
      if (r.work) {
        // (the land buildings of one work share its land: where they are more than it has room for, each has its part of all of it)
        const A = Economy.LIVING[r.work], full = Economy.units(Economy.reach(cls, s)) || 1, of = q => q.n * Economy.landOf(cls, q) / full, all = p.rows.reduce((a, q) => a + (q.work === r.work ? of(q) : 0), 0);
        const cover = of(r) / (Economy.SW.share ? Math.max(1, all) : 1), wins = Object.keys(p.primBy[r.work] || {}).map((g, i) => loadsOf(p.primBy[r.work][g] * r.part, g, !i));
        said.push(`Works ${cover >= 0.995 ? 'all' : Math.round(cover * 100) + '% of'} the ${LAND_WORD[A.land]} it holds within its reach${wins.length ? ` and wins ${listed(wins)} a season` : ', and wins nothing there'}.`);
        // (what its herds need, said: the pasture is their fodder, and they drink where the place does: T015)
        // (the services of deep workings, kept up by themselves: T018)
        if (r.work === 'mining' && r.lv >= Economy.ORE.deep) said.push('Its deep workings are propped with timber, drained and aired: services of the workings themselves, kept up by their own hands and keep. What is drained from them is not what its people drink.');
        if (r.work === 'herding' && p.living) said.push(`Its herds graze this pasture: it is their fodder. They drink ${p.living.water === 'near' ? 'at the fresh water within reach' : p.living.water === 'well' ? `at its ${buildingOf(p, 'water')}` : 'what its households carry to them'}.`);
        // (won: the share of what that land would give that its buildings win together)
        const won = r.won != null ? r.won : r.staffed;
        if (r.staffed < 0.9) short.push(`Short of hands: it has ${hands(crew)} of the ${hands(r.n * r.crew)} it wants, and ${won >= 0.995 ? 'still wins all its land gives: it has more such buildings than the land has work for' : `wins ${Math.round(won * 100)}% of what its land would give`}. ${p.rows.some(q => q.good) ? `Its people are at its workshops${manned < r.staffed - 0.005 ? ', and work what land they can beside their craft' : ''}.` : 'Its buildings want more hands than it houses.'}`);
      } else if (r.good) {
        // (all: what its craft made in this place: bread has no figures of its own, it is food: T013)
        const w = W[r.good], ins = takenOf(p, r).map(([g, q]) => loadsOf(q, g, false)), lost = p.work[r.good] ? p.work[r.good].lost || 0 : 0, all = p.work[r.good] ? p.work[r.good].out : 0;
        said.push(r.made >= 0.05 ? `Makes ${loadsOf(r.made, r.good)} a season, of ${listed(ins)}. It could make ${loads(r.full)}.` : `It could make ${loadsOf(r.full, r.good)} a season.`);
        // (a harbour's tailors are its sailmakers; no ship and no shipyard come with them: T019)
        // (a repair shop: what it mends is need of new tools no more, within its share: T021)
        if (r.k === 'repairs') { const g = p.repair ? p.repair.good : 'tools'; said.push(`What it ${g === 'arms' ? 'refits' : g === 'engines' ? 'services' : 'mends'}, its place needs no more new: it keeps up no more than ${Math.round(Economy.REPAIR.share * 100)}% of what the place needs of ${g}. ${g === 'arms' ? 'Refitted arms are not new arms: a garrison refits its arms, and stores none: an arsenal set by hand is room for arms, and makes none.' : g === 'engines' ? 'Serviced engines are not new engines: it services them of tools and iron, never of engines.' : 'Mended tools are not new tools.'}`); }
        // (a workshop's specialty: T023)
        // (P006, under the switch prepared: of boards where boards came, as the trade has it: p.boarded)
        if (r.good === 'woodwork') said.push(Economy.SW.prepared && p.boarded && p.boarded.woodwork && p.boarded.woodwork.boards >= 0.005 ? `Its woodworkers carve, turn and join boards${p.boarded.woodwork.timber >= 0.005 ? ' and timber' : ''} into fine wares: boards spare them the hewing.` : 'Its woodworkers carve, turn and join timber into fine wares.');
        if (r.good === 'engines' && Economy.SW.prepared && p.boarded && p.boarded.engines && p.boarded.engines.boards >= 0.005) said.push('Its frames and gearing are of sawn boards: they spare its wrights the hewing.');
        // (P006: the fine wares made three more ways)
        if (r.good === 'pottery') said.push('Its potters shape and fire raw stone and clay into fine wares: vessels, tiles and glazed ware.');
        if (r.good === 'jewellery') said.push('Its jewellers set the gems an ore yard sorts out of ore, with a little iron, into fine wares.');
        if (r.good === 'fineclothing') said.push(`It dyes clothing that tailors within reach cut, its own place's or others', apart from what people wear, with dye${p.works.fineclothing && p.works.fineclothing.gall ? ' of oak galls and iron' : ' from dye fields and from ore'}: fine wares.`);
        if (r.good === 'manuscripts') said.push(`Its scribes write and bind on parchment, of hides, and make what the rites need: fine wares${cls === 'temple' ? ', the one craft a temple keeps beside them' : ''}.`);
        // (P006, under the switch prepared: which way its iron was smelt, from the trade's account p.smelt)
        if (r.good === 'iron' && Economy.SW.prepared && p.smelt && p.smelt.iron > 0 && r.made >= 0.05) { const raw = p.smelt.fromOre / p.smelt.iron; said.push(raw < 0.005 ? 'It smelts ore an ore yard has sorted: faster, and with less ore, than ore as it is dug.' : raw > 0.995 ? 'No ore yard sorts for it: it smelts ore as it is dug, at a loss, with more ore, fuel and hands to a load of iron.' : `It smelts ore an ore yard has sorted, and ore as it is dug for the rest (${Math.round(raw * 100)}% of its iron), at a loss.`); }
        // (and with a shipyard beside them, set by hand, it is the shipyard that builds and mends the ships: T028)
        // (not a tailor's shop the harbour set up itself, under the trade's switch tailor: that one clothes people, P004)
        if (r.k === 'tailoring' && cls === 'harbor' && !r.auto) { const yd = p.rows.find(q => q.k === 'shipyard'); said.push(`Its tailors are the harbour’s sailmakers: they cut canvas and sails of cloth for its own need. ${yd ? `They build no ship: its ${buildingOf(p, 'shipyard', yd.lv)} mends ${yd.lv >= 4 ? 'and builds ' : ''}them.` : 'They build no ship, and no shipyard stands for them.'}`); }
        if (r.staffed < 0.9) short.push(`Short of hands: it has ${hands(crew)} of the ${hands(r.n * r.crew)} it wants.`);
        // (a tannery short of bark: T020)
        if (lost >= 0.05 && all + lost > 0 && r.good === 'leather') short.push(`For want of bark it tanned ${Math.round(100 * lost / (all + lost))}% less than its hands could: ${p.lack.timber ? 'its place goes short of timber' : 'the timber it takes came short'}.`);
        // (a smithy short of timber for its forge and handles: T021)
        // (and an armoury short of it for its forge and hafts: T022)
        else if (lost >= 0.05 && all + lost > 0 && (r.good === 'tools' || r.good === 'arms')) short.push(`For want of timber for its forge and ${r.good === 'arms' ? 'hafts' : 'handles'} it made ${Math.round(100 * lost / (all + lost))}% less than its hands could: ${p.lack.timber ? 'its place goes short of timber' : 'the timber it takes came short'}.`);
        else if (lost >= 0.05 && all + lost > 0 && (r.good === 'bread' || r.good === 'provisions' || r.good === 'cheese')) short.push(`For want of fuel it ${r.good === 'bread' ? 'baked' : r.good === 'cheese' ? 'made' : 'smoked'} ${Math.round(100 * lost / (all + lost))}% less than its hands could: ${p.lack.timber ? 'its place goes short of timber' : `the timber its ${r.good === 'bread' ? 'oven burns' : 'fires burn'} came short`}.`);
        else if (lost >= 0.05 && all + lost > 0) {
          // (what its own pits had of timber, as its raw data and the pits' rows say it: what its work burnt, of what it
          // would burn (fuelOf: a forge and an oven burn from the same account, T021). A pit stands right after its
          // bloomery among the rows)
          // (one pit as a rule; several where its kind builds pits no higher than a level below the bloomery's)
          // (one pit: said by its name. Several, of more than one level and so of more than one name: its charcoal
          // burning)
          let beside = 0, pit = null;
          for (let i = p.rows.indexOf(r) + 1; i < p.rows.length && p.rows[i].k === 'charcoal'; i++) { beside += p.rows[i].n; pit = p.rows[i]; }
          const f = fuelOf(p, r, 'timber'), name = beside === 1 ? buildingOf(p, 'charcoal', pit.lv) : null;
          short.push(`For want of charcoal it made ${Math.round(100 * lost / (all + lost))}% less than its hands could: ${name ? `its ${name} had` : 'its charcoal burning had'} ${fmtNum(f.burnt, 2)} of the ${fmtNum(f.would, 2)} of timber ${!name ? 'it takes' : BuildNames.isMany(name) ? 'they burn' : 'it burns'}.`);
        }
        // (tight: what it is made of that is no longer to be had within its reach, though it has room and hands)
        else if (r.made < 0.05) short.push(r.nopower ? 'It stands idle: a sawmill above a saw shed is driven by water, and no fresh water runs within reach (a well drives nothing).' : r.foul ? 'It stands idle: it tans in running water, and none runs within reach; its waste may not go into a well, which is for drinking.' : r.wash ? 'It stands idle: it washes its ore in running water, and none runs within reach (a well is for drinking).' : r.dry ? 'It stands idle: it has no water, none within reach and no well.' : r.tight ? `It stands idle: it gets no ${goodWord(r.tight)}.` : list && r.e != null && list[r.e] && (list[r.e].lv > 0 || Economy.HAND_KEYS.includes(r.k)) ? 'It stands idle: nothing is asked of it.' : 'It was built for what was first asked of it; the order then went elsewhere.');
        else if (r.made < 0.5 * r.full) { const lack = r.tight || Object.keys(w.in).find(g => p.lack[g]); short.push(`It works at ${Math.round(100 * r.made / r.full)}% of what it could: ${lack ? `it gets too ${['tools', 'arms', 'wares', 'engines'].includes(lack) ? 'few' : 'little'} ${goodWord(lack)}` : `nobody within its reach asks for more ${goodWord(r.good)}`}.`); }
      } else if (r.k === 'charcoal') {
        // (its part, by its crew, of what the work of the bloomery it stands beside burnt, of what it would burn (fuelOf):
        // the pits beside a bloomery stand right after it among the rows. Repair T053.R04)
        let at = p.rows.indexOf(r), crews = 0;
        while (at > 0 && p.rows[at - 1].k === 'charcoal') at--;
        for (let i = at; i < p.rows.length && p.rows[i].k === 'charcoal'; i++) crews += p.rows[i].n * p.rows[i].crew;
        const f = at > 0 && p.rows[at - 1].k === 'bloomery' ? fuelOf(p, p.rows[at - 1], 'timber') : null, part = crews > 0 ? r.n * r.crew / crews : 1;
        said.push(fuel && f && f.would >= 0.005 ? `Burns ${fmtNum(f.burnt * part, 2)} of timber a season for the ${buildingOf(p, 'bloomery')} beside it${f.lost > 0 ? `, of the ${fmtNum(f.would * part, 2)} it would` : ''}.` : `Stands by the ${buildingOf(p, 'bloomery')}, and burns timber when that works.`);
      } else if (r.k === 'guild') said.push(`Lets it keep ${r.lv * r.n === 1 ? 'one kind' : r.lv * r.n + ' kinds'} of craft more than ${an(kind)} has by itself.`);
      else if (r.idle) said.push(p.set === 'none' ? 'It stands idle: the place keeps to itself.' : 'It stands idle: the place was set to other work on an older map.');
      // (and the rolls it keeps of its people's places: T027)
      else if (r.k === 'court') said.push('The household of its nation’s capital.' + (p.services && p.services.governs ? ` Its clerks keep the rolls of ${p.services.governs.places === 1 ? 'its own place alone' : p.services.governs.places + ' places of its people'}, ${hands(p.services.governs.hands)} hands in all; no dues are reckoned.` : ''));
      // (what it serves is processed food where enough of it comes: T046, as repaired in T047.R01)
      else if (r.k === 'tavern') said.push(!Economy.SW.home ? 'Its lodgers eat and work like the rest; the house itself takes a few hands to keep.' : ((p.chain ? p.chain.bread.got : 0) + (p.preserve ? p.preserve.provisions.got : 0) + (p.dairy ? p.dairy.cheese.got : 0)) >= Economy.INN.board[r.lv - 1] - 1e-9 ? 'What it serves is processed food (bread, provisions, cheese); its lodgers eat and work like the rest, and the house itself takes a few hands to keep.' : 'Too little processed food (bread, provisions, cheese) comes here for what it serves: it serves what the place has. Its lodgers eat and work like the rest; the house itself takes a few hands to keep.');
      // (basic living, set by hand: T012)
      else if (r.k === 'kitchen') {
        const g = p.living ? p.living.fuel.hearths : 'gathered';
        said.push(r.serves >= 0.005 ? `Cooks for ${loads(r.serves)} ${loads(r.serves) === '1' ? 'pair of hands' : 'hands'}${g === 'gathered' ? '. It burns timber its households did not need: they gathered their own firewood.' : `, with less fuel a head than ${g === 'fire' ? 'the camp fire' : 'their hearths'}.`}`
          : r.why === 'water' ? 'It cooks for nobody: there is no fresh water within reach, and no well.' : r.why === 'hands' ? 'It cooks for nobody: it has no hands.' : 'It cooks for nobody: the rest are fed already.');
        if (r.staffed < 0.9) short.push(`Short of hands: it has ${hands(crew)} of the ${hands(r.n * r.crew)} it wants.`);
      // (a gate, fighting works, a lookout: how much of what plunderers would take they keep from them, as far as they are
      // manned: T025)
      // (institutions and public services set by hand, and a temple's own sanctuary: what each serves, plainly; no
      // healing, no fire and no blessing beyond that: T029)
      } else if (Economy.CARE.keys.includes(r.k) && (r.e != null || r.k === 'sanctuary')) {
        const C = p.care || { hands: p.pop || 0, rites: 0, records: 0, through: 0, cared: 0, drained: 0, watched: 0 }, H = hands(C.hands);
        said.push(r.k === 'cells' ? `Houses ${hands(r.n * (r.houses || 0))} novices and pilgrims beside its sanctuary: they eat and work like the rest.`
          : r.k === 'sanctuary' ? `Keeps the rites of ${hands(C.rites)} of its ${H} hands. It heals no one and guards nothing: no blessing is reckoned.`
          : r.k === 'archive' ? `Keeps the accounts of ${loads(C.records)} of the ${loads(C.through)} loads that pass through its place a season, and its people's knowledge.`
          : r.k === 'infirmary' ? (r.dry ? 'It stands dry: it cares by water, and there is none within reach and no well.' : `Cares for the sick and hurt of ${hands(C.cared)} of its ${H} hands, on linen (cloth). It works no wonders: no healing is reckoned beyond its care.`)
          : r.k === 'drains' ? `Keeps the waste of ${hands(C.drained)} of its ${H} hands from their water.`
          : r.dry ? 'It stands dry: it fights fire with water, and there is none within reach and no well.' : `Watches over the homes of ${hands(C.watched)} of its ${H} hands, with water and tools. No fire is reckoned, and none is spared by faith.`);
        if (r.e != null && r.staffed < 0.9 && !r.dry) short.push(`Short of hands: it has ${hands(crew)} of the ${hands(r.n * r.crew)} it wants.`);
      // (a shipyard: what it does at its scale; the scale above it, what that would do: T028)
      } else if (Economy.SHIP.keys.includes(r.k)) {
        const S = p.ships || { scale: r.lv, fishers: 0, boats: 0, bySea: 0, ships: 0, hulls: 0, stuff: 1 }, at = lv => buildingOf(p, 'shipyard', lv);
        said.push(`Mends boats: it keeps the working boats of ${hands(S.boats)} of its ${hands(S.fishers)} fishers${S.fishers > S.boats + 0.005 ? ' (the rest mend their own)' : ''}.`);
        said.push(r.lv >= 3 ? `Refits the ships that carry ${loads(S.ships)} of the ${loads(S.bySea)} loads its trade sends and takes by sea a season.` : `It refits no ship: ${aBuilding(at(3))} would.`);
        said.push(r.lv >= 4 ? `Lays down ${fmtNum(S.hulls, 1)} ${fmtNum(S.hulls, 1) === '1' ? 'hull' : 'hulls'} a season, as far as its timber, canvas and fittings came${S.stuff < 0.995 ? ` (${Math.round(100 * S.stuff)}% of them did)` : ''}. A ship is no good of the trade: it is built, not traded.` : `It builds no ship: ${aBuilding(at(4))} would.`);
        if (r.staffed < 0.9) short.push(`Short of hands: it has ${hands(crew)} of the ${hands(r.n * r.crew)} it wants.`);
      // (a warehouse and a freight yard; a market's throughput: T027)
      } else if (Economy.SERVICE.keys.includes(r.k)) {
        const S = Economy.SERVICE, man = Math.max(0, Math.min(1, r.staffed));
        said.push(r.k === 'warehouse' ? `Has room for ${fmtNum(r.n * S.holds[r.lv - 1], 1)} loads of goods. Room only: it makes nothing, and nothing is stored as the seasons go${p.services ? `; ${loads(p.services.through)} loads a season pass through its place` : ''}.`
          : `Its carts and pack animals carry what leaves the place ${Math.round(Math.min(S.most, r.n * S.reach[r.lv - 1] * man) * 100)}% further, as far as they are manned; they eat fodder and wear timber.`);
        if (r.staffed < 0.9) short.push(`Short of hands: it has ${hands(crew)} of the ${hands(r.n * r.crew)} it wants.`);
      } else if (r.k === 'market' && p.services) {
        said.push(p.services.through >= 0.05 ? `${loads(p.services.through)} loads a season pass through its market: what the place sends away and what comes to it.` : 'Nothing passes through its market: nothing reaches the place, and it sends nothing away.');
      // (the buildings of military life: what each does, plainly: T026)
      } else if (Economy.MILITARY.keys.includes(r.k)) {
        const M = Economy.MILITARY, man = Math.max(0, Math.min(1, r.staffed));
        said.push(r.k === 'training' ? `Its instructors train ${fmtNum(r.n * M.trains[r.lv - 1] * man, 1)} of the garrison's hands a season, as far as arms reach it: drill wears arms.`
          : r.k === 'arsenal' ? `Has room for ${fmtNum(r.n * M.holds[r.lv - 1], 1)} loads of arms. Room only: it makes no arms, and nothing is stored as the seasons go.`
          : r.k === 'stables' ? `Keeps mounts for ${fmtNum(r.n * M.mounts[r.lv - 1] * man, 1)} riders, on fodder, which is food.`
          : r.k === 'command' ? 'Its officers order the garrison: its watches, its drill and its supply.' : 'Builds and keeps engines of war, of timber, tools and iron.');
        if (r.staffed < 0.9) short.push(`Short of hands: it has ${hands(crew)} of the ${hands(r.n * r.crew)} it wants.`);
      } else if (Economy.DEFENCE.keys.includes(r.k)) {
        const part = Economy.DEFENCE.shield[r.k] * r.lv * r.n * Math.max(0, Math.min(1, r.staffed));
        said.push(`Guards ${o.name || 'the place'} against plunder: ${Math.round(part * 100)}% of what plunderers would take is kept from them by it${p.guard >= Economy.DEFENCE.most - 1e-9 ? `, and its defences together keep no more than ${Math.round(Economy.DEFENCE.most * 100)}%` : ''}. It fights no battles.`);
        if (r.staffed < 0.9) short.push(`Short of hands: it has ${hands(crew)} of the ${hands(r.n * r.crew)} it wants, and guards that much less.`);
      } else if (r.k === 'water') said.push(p.src && p.src.water === false ? 'It gives water where there is none within reach.' : 'There is fresh water within reach already: it adds nothing.');
      else if (r.k === 'fuelstore') said.push(`Has room for ${fmtNum(r.n * Economy.LIVE.fuelstore.holds[r.lv - 1] * (r.holds || 1), 1)} loads of firewood in reserve: room only, nothing is stored as the seasons go.`);
      // (the granary: room, against what the place eats in a season and the ideal of its people's domestic policy: T013)
      // (the barn: room for fodder, shelter for the herds that eat it: T015)
      // (the timber yard: room to season timber; nothing seasons as no time passes: T016)
      else if (r.k === 'timberyard') said.push(`Has room for ${fmtNum(r.n * Economy.YARD.holds[r.lv - 1], 1)} loads of timber to season. Room only: no season passes in this reckoning, so nothing is stored or seasoned, and the place uses its timber as it comes.`);
      else if (r.k === 'barn') said.push(`Has room for ${fmtNum(r.n * Economy.BARN.holds[r.lv - 1] * (r.holds || 1), 1)} loads of fodder, and shelter for the herds that eat it. Room only: its herds graze as before, and without it they graze all the same.`);
      else if (r.k === 'granary') {
        const room = r.n * Economy.GRANARY.holds[r.lv - 1] * (r.holds || 1), eat = p.wants.food || 0, P = (economy().pol || new Map()).get(p.nation), ideal = P && P.D && P.D.reserve;
        said.push(`Has room for ${fmtNum(room, 1)} loads of grain and dry food${eat >= 0.05 ? `: ${fmtNum(room / eat, 1)} seasons of what its people eat` : ''}${ideal ? `, where its people would like room for ${ideal} season${ideal === 1 ? '' : 's'}` : ''}. Room only: nothing is stored as the seasons go, and its people eat their harvest fresh all the same.`);
      }
      const keep = keepOf(r);
      if (keep) said.push(keep);
      const row = el('div', { class: 'good bld', 'data-k': r.k, 'data-i': String(p.rows.indexOf(r)), style: `--gc:${colour}` }, el('div', { class: 'row' }, el('b', {}, el('i', { class: 'dot', style: `background:${colour}` }), cap1(name) + (r.n > 1 ? ' ×' + r.n : '')), el('span', {}, right)));
      if (said.length) row.append(el('p', { class: 'stats' }, said.join(' ')));
      for (const t of short) row.append(el('p', { class: 'stats short' }, t));
      // By hand. Every row knows the entry of the list it comes from (r.e). A land building or a workshop that was
      // sized has one more or one fewer, a level up or down, or is left to the place again; one left to the place
      // (or what its kind must have, where the list does not name it) is sized as it stands, or pulled down. A
      // guild has a level more or fewer, a tavern a level up or down. (Shelter and what makes the place of its kind
      // follow its stage, and a charcoal pit its bloomery.) What is put in the place of an entry stands where that
      // stood: of the kinds of craft a list names, the first are in use.
      if (hand && !r.idle && (B.group === 'land' || B.group === 'craft' || r.k === 'guild' || r.k === 'tavern' || Economy.HAND_KEYS.includes(r.k))) {
        const tags = el('div', { class: 'tags' }), chip = (text, title, fn, off = false) => tags.append(el('button', { class: 'chip', title, disabled: off, onclick: () => edit(fn) }, text));
        const e = r.e != null ? list[r.e] || null : null, sized = !!(e && e.lv > 0), must = !!r.work && (r.work === mustLand || (cls === 'farm' && p.rows.filter(q => q.work).length < 2));
        const first = () => list.findIndex(q => q.k === r.k), swap = items => { const at = first(); o.buildings = at < 0 ? list.concat(items) : list.slice(0, at).concat(items, list.slice(at + 1).filter(q => q.k !== r.k)); };
        if (r.k === 'guild' && e) {
          const levels = p.rows.filter(q => q.k === 'guild').reduce((a, q) => a + q.lv * q.n, 0), most = (Economy.GUILD.most[cls] || [])[s - 1] || 0;
          chip('+', levels >= most ? `${cap1(an(kind))} of this stage has no more than ${most === 1 ? 'one level' : most + ' levels'}` : 'One level more: one more kind of craft', () => { e.lv = Math.min(most, levels + 1); delete e.n; }, levels >= most);
          chip('−', levels > 1 ? 'One level fewer' : 'Pull it down', () => { if (levels > 1) { e.lv = levels - 1; delete e.n; } else o.buildings = list.filter(q => q !== e); });
          if (sized) chip('as needed', 'As many levels as the kinds of craft on its list need', () => { delete e.lv; delete e.n; });
        } else if ((r.k === 'tavern' || Economy.HAND_KEYS.includes(r.k)) && e) {
          // (one the place had planned for itself becomes one of your own: T047.R01)
          chip('▲', r.lv >= mostOf(r.k) ? noHigher(r.k) : `Pull it down and build one of level ${r.lv + 1} in its place`, () => { carry(1); e.lv = r.lv + 1; e.n = 1; delete e.plan; delete e.d; delete e.board; }, r.lv >= mostOf(r.k));
          chip('▼', r.lv <= 1 ? 'There is no lower level' : `Pull it down and build one of level ${r.lv - 1} in its place`, () => { carry(-1); e.lv = r.lv - 1; e.n = 1; delete e.plan; delete e.d; delete e.board; }, r.lv <= 1);
          chip('pull down', 'Take it off the list', () => { o.buildings = list.filter(q => q !== e); });
          // (a smokehouse smokes or dries; salting needs salt, which no place makes: T014)
          if (r.k === 'smokehouse') {
            const dry = e.m === 'dry';
            chip(dry ? 'smoke instead' : 'dry instead', dry ? 'Smoke the catch: fewer hands and less of it lost, but its fires burn timber' : 'Dry the catch on racks in sun and wind: no fuel, but more hands, and a little more of it lost', () => { if (dry) delete e.m; else e.m = 'dry'; });
            chip('salt', 'Salting needs salt, and no place makes salt', () => {}, true);
          }
          if (e.lv > mostOf(r.k)) row.append(el('p', { class: 'stats short' }, `Set to level ${e.lv}: it counts as level ${mostOf(r.k)} here. ${noHigher(r.k)}.`));
        } else if (sized) {
          // A workshop is sized as so many of a level, which its stage and its kind hold down. A land building's
          // level says how much land it works: that of a place of that stage. Only the stage holds that; where
          // its kind builds none that high, it stands as several lower ones on the same land (at: the level it is
          // sized at here; most: the highest that can be).
          const n = e.n > 0 ? e.n : 1, last = list.filter(q => q.k === r.k && q.lv > 0).length === 1 && n === 1;
          const at = r.work ? Math.min(e.lv, s) : r.lv, most = r.work ? s : mostOf(r.k), stageHolds = `No building stands higher than the stage of its place: ${o.name || 'it'} is of stage ${s}`;
          chip('+', r.work ? `One more, for as much land again as one of level ${at} works` : `Build one more of level ${r.lv}`, () => { e.n = Math.min(40, n + 1); });
          if (!(last && must)) chip('−', last ? 'Pull it down' : 'Pull one down', () => { if (n > 1) e.n = n - 1; else o.buildings = list.filter(q => q !== e); });
          else chip('−', cls === 'forester' ? 'Foresters are nothing without it' : `${cap1(an(kind))} is no ${kind} without it`, () => {}, true);
          // (a workshop keeps its specialty, and joins only those of the same: T053.R02)
          const move = d => () => {
            const lv = at + d, to = list.find(q => q !== e && q.k === r.k && q.lv === lv && q.s === e.s);
            if (to) { to.n = (to.n > 0 ? to.n : 1) + 1; if (n > 1) e.n = n - 1; else o.buildings = list.filter(q => q !== e); }
            else if (n > 1) { e.n = n - 1; o.buildings = list.slice(0, r.e + 1).concat([Object.assign({ k: r.k, lv, n: 1 }, e.s ? { s: e.s } : null)], list.slice(r.e + 1)); }
            // (P011.R01: a building fixed as it stood keeps its work, d, only at the level it stood at)
            else { e.lv = lv; e.n = 1; delete e.d; }
          };
          chip('▲', at >= most ? (r.work ? stageHolds : noHigher(r.k)) : r.work ? `Size it a level up: for the land a place of stage ${at + 1} reaches` : `Pull one down and build one of level ${r.lv + 1} in its place`, () => { carry(1); move(1)(); }, at >= most);
          chip('▼', at <= 1 ? 'There is no lower level' : r.work ? `Size it a level down: for the land a place of stage ${at - 1} reaches` : `Pull one down and build one of level ${r.lv - 1} in its place`, () => { carry(-1); move(-1)(); }, at <= 1);
          // (a small place's workshops keep their specialty, sized by hand: the trade sizes none there: T053.R02)
          if (r.k === 'workshops' && small) chip('as asked', `${cls === 'forester' ? 'Foresters make' : cap1(an(kind)) + ' makes'} no fine wares of cloth and iron: ${cls === 'forester' ? 'their' : 'its'} workshops keep their specialty, sized by hand`, () => {}, true);
          else chip('as asked', r.work ? (mostOf(r.k) < s ? 'Leave its size to the place: as many of the highest level its kind builds as its land has work for' : 'Leave its size to the place: one of the level of its stage') : 'Leave its size to the trade: as big as it is asked for, and no bigger', () => swap([{ k: r.k }]));
          if (r.work && e.lv > s) row.append(el('p', { class: 'stats short' }, `Set to level ${e.lv}: it counts as level ${s} while ${o.name || 'the place'} is of stage ${s}. No building stands higher than the stage of its place.`));
          else if (r.work && r.lv < at) row.append(el('p', { class: 'stats short' }, `Sized at level ${at}, and it works the land of that level. ${kindHolds(r.k)}, so it stands as more than one, of a lower level.`));
          else if (!r.work && e.lv > mostOf(r.k)) row.append(el('p', { class: 'stats short' }, byKind(r.k) ? `Set to level ${e.lv}: it counts as level ${mostOf(r.k)} here. ${noHigher(r.k)}.` : `Set to level ${e.lv}: it counts as level ${s} while ${o.name || 'the place'} is of stage ${s}. No building stands higher than the stage of its place.`));
        } else {
          // (a land building is fixed as the land it works now, that of the place's stage: so it works no more when
          // the place grows. A workshop as the workshops that stand)
          // (B1's review: fixed as it stands, the place is as it was: a list still as the takeover made it stays so, see the takeover)
          // (P011.R01, the playtest's D04: a craft keeps the work each of its buildings did, d, and so its crew. Before, it became a
          // shop of its level's full work, manned in full, and the trade moved)
          chip('size it myself', 'Fix it as it stands now, and change it from there', () => { const as = typeof o.took === 'string' && o.took === Economy.listMark(list); swap(r.work ? [{ k: r.k, lv: s, n: 1 }] : p.rows.filter(q => q.k === r.k).map(q => ({ k: r.k, lv: q.lv, n: q.n, d: q.does }))); if (as) o.took = Economy.listMark(o.buildings); });
          if (!must && e) chip('pull down', 'Take it off the list', () => { o.buildings = list.filter(q => q.k !== r.k); });
        }
        // (a workshop's specialty, set by hand: fine wares, woodwork or a scriptorium; pottery and jewellery want clay and
        // gems; a temple keeps a scriptorium or makes fine wares: T023)
        // (a repair shop set to engines services them: an advanced people's, by hand: T024)
        if (r.k === 'repairs' && e) {
          const garrison = Economy.REPAIR.arms.includes(cls);
          if (e.s === 'engines') chip(garrison ? 'refit arms' : 'mend tools', garrison ? 'Refit the garrison\u2019s arms instead' : 'Mend the place\u2019s tools instead', () => { delete e.s; });
          else chip('service engines', p.level === 'advanced' ? 'Service the place\u2019s engines instead, of tools and iron' : 'Its people build no engines', () => { e.s = 'engines'; if (!(e.lv > 0)) e.lv = r.lv; }, p.level !== 'advanced');
        }
        if (r.k === 'workshops' && e) {
          // (a small place's workshops have no fine wares of cloth and iron to go back to: T053.R02)
          const sp = e.s || 'wares', may = cls === 'temple' ? ['wares', 'script'] : small ? ['wood', 'script'] : ['wares', 'wood', 'script'];
          for (const [s1, word, title] of [['wares', 'fine wares', 'Fine wares of cloth and iron'], ['wood', 'woodwork', 'Carved, turned and joined work of timber'], ['script', 'scriptorium', 'Manuscripts and ritual craft on parchment, of hides']]) if (sp !== s1 && may.includes(s1)) chip(word, title, () => { if (s1 === 'wares') delete e.s; else { e.s = s1; if (!(e.lv > 0)) e.lv = r.lv; } });
          // (P006, under the trade's switch prepared: potters of raw stone and jewellers of the gems an ore yard sorts out, fine wares
          // too; not at a temple, which keeps a scriptorium or makes fine wares)
          if (Economy.SW.prepared) { if (cls !== 'temple') for (const [s1, word, title] of [['clay', 'pottery', 'Pottery of raw stone, fired in a kiln: fine wares'], ['gems', 'jewellery', 'Jewellery of the gems an ore yard sorts out of ore, and a little iron: fine wares']]) if (sp !== s1) chip(word, title, () => { e.s = s1; if (!(e.lv > 0)) e.lv = r.lv; }); }
          else {
            chip('pottery', 'Pottery needs clay, and no place reckons clay', () => {}, true);
            chip('jewellery', 'Jewellery needs gems and precious metals, and no place reckons them', () => {}, true);
          }
        }
        // (P006, under the trade's switch prepared: fields set to grow dye plants, by hand only: dye, a luxury, wants much land and
        // warmth; and set back to grain)
        if (Economy.SW.prepared && r.k === 'fields' && e) chip(e.m === 'dye' ? 'grow grain' : 'grow dye plants', e.m === 'dye' ? 'Grow grain on these fields again' : 'Grow dye plants on these fields instead of grain: dye is worth much and weighs little, twice as much in warm land and half in cold', () => { if (e.m === 'dye') delete e.m; else e.m = 'dye'; });
        if (tags.children.length) row.append(tags);
      }
      // (a farm that builds for itself: whether it ploughs or keeps herds may be said for it, as a new map says it
      // of the farms it founds for their wool)
      if (!hand && cls === 'farm' && r.work && p.set !== 'none') {
        const tags = el('div', { class: 'tags' }), other = r.work === 'farming' ? 'herding' : 'farming';
        tags.append(el('button', { class: 'chip', title: other === 'herding' ? 'It keeps herds, whatever its soil is like: wool and hides, and some food' : 'It ploughs, whatever its soil is like', onclick: () => edit(() => { o.living = other; }) }, other === 'herding' ? 'keep herds instead' : 'plough instead'));
        if (o.living === 'farming' || o.living === 'herding') tags.append(el('button', { class: 'chip', title: 'It ploughs where its soil is good enough for fields and keeps herds where it is not, or where herds pay better', onclick: () => edit(() => { delete o.living; }) }, 'as its land suits'));
        row.append(tags);
      }
      // (ticket T010: under its line, what it is for and how it stands; all that was said of it, what holds its level
      // and the controls, in a foldout of its own, kept open or closed for this place and this row)
      const capK = Math.max(1, Economy.capOf(r.k, cls)), fam = Catalogue.family(r.k, cls), state = rowState(p, r, capK, s);
      // (kept with its place and its entry on a list by hand, or its kind and level: a control that changes its level
      // or its place among the rows leaves it open)
      // (its raw data first: T049; and beside them what it looks like and how it works: T051)
      const box = fold(cardKey(r.lv), 'Details', el('div', { class: 'bpair' }, rawOf(p, r, capK), descOf(fam, r.lv, descC)), el('p', { class: 'stats' }, `${cls === 'forester' ? 'Foresters’' : cap1(kind) + '’s'} limit: level ${capK}; stage of ${o.name || 'the place'}: ${s}.`), ...Array.from(row.childNodes).slice(1));
      box.querySelector('summary').setAttribute('aria-label', 'Details: ' + cap1(name));
      row.append(el('div', { class: 'meta' }, pips(r.lv, capK, `level ${r.lv} of its kind’s cap ${capK}`), el('span', { class: 'fn' }, fam ? fam.name.toLowerCase() : ''), el('span', { class: 'st ' + state[0] }, state[1])), box);
      grid.append(row);
    }
    // (what is on its list and has no building yet: a workshop nothing is asked of, a guild its crafts do not need)
    // (a level of guild is advised only where the place may still have one more at its stage)
    const guildHas = p.rows.filter(q => q.k === 'guild').reduce((a, q) => a + q.lv * q.n, 0), guildNow = (Economy.GUILD.most[cls] || [])[s - 1] || 0, guildEver = Math.max(0, ...(Economy.GUILD.most[cls] || []));
    // (each said of the name of what is not in use: "it" of one, "them" of a name that is many)
    const WHY = { never: nm => `${cls === 'forester' ? 'foresters never have' : an(kind) + ' never has'} ${BuildNames.isMany(nm) ? 'them' : 'it'}`, people: () => 'its people have not that craft', stage: nm => (BuildNames.isMany(nm) ? 'they come' : 'it comes') + ' at a later stage', ground: () => 'fields and pasture are one ground', salt: () => 'set to salt, and salting needs salt, which no place makes', lime: () => 'lime needs a lime-bearing rock, and no place reckons one: it builds in dry stone', nocraft: () => 'a guild gathers the crafts beyond what a place keeps by itself, and it has none', shore: () => 'a shipyard needs a shore a ship can lie at, a harbour; no river is navigable in the trade', nosanctuary: () => 'cells stand beside a sanctuary, and it has none: set a shrine by hand too', own: () => 'a temple has its own already: its cells are its shelter, and its sanctuary is what makes it a temple', ramparts: () => 'a tower’s ramparts are its lookout', temple: () => 'a temple keeps a scriptorium or makes fine wares, and no other craft', clay: () => 'pottery needs clay, and no place reckons clay', gems: () => 'jewellery needs gems and precious metals, and no place reckons them', dyes: () => 'dyeing needs dyestuffs, dye plants or dye earths, and no place reckons them: its cloth is worn and worked undyed',
      // (workshops with no specialty in a small place: T053.R02)
      special: nm => `${cls === 'forester' ? 'foresters make' : an(kind) + ' makes'} no fine wares of cloth and iron: give ${BuildNames.isMany(nm) ? 'them' : 'it'} a specialty, woodwork or a scriptorium`,
      crafts: () => (guildHas < guildNow ? `it keeps no more kinds of craft; a level ${guildHas ? 'more ' : ''}of ${buildingOf(p, 'guild')} would let it` : `${an(kind)}${guildEver > guildNow ? ' of this stage' : ''} keeps no more kinds of craft at a time`) };
    const offAt = new Set((p.off || []).map(q => q[2]));
    // (not of a place that keeps to itself: its list is not read then, and nothing of it is "not built")
    if (hand && p.set !== 'none') list.forEach((e, i) => {
      if (!e || !Economy.BUILDINGS[e.k] || offAt.has(i) || p.rows.some(r => r.e === i) || list.findIndex(q => q && q.k === e.k) !== i) return;
      const g = Economy.GOOD_OF[e.k], tags = el('div', { class: 'tags' });
      const row = el('div', { class: 'good off' }, el('div', { class: 'row' }, el('b', {}, el('i', { class: 'dot', style: `background:${g ? GOOD_COLOR[g] : 'var(--muted)'}` }), cap1(buildingOf(p, e.k))), el('span', {}, 'on your list · not built')));
      // (no hands for it: the sized workshops leave none (see Economy.profile: pool), or it was asked and the
      // workshops built before it took them (see Economy.plan: spare))
      const nm = buildingOf(p, e.k), one = oneOrThem(nm), C = g && p.could ? p.could[g] : null, noHands = !!g && (p.pool < Economy.PLAN.least || (!!C && (C.spent || C.asked / p.works[g].per >= Economy.PLAN.least)));
      row.append(el('p', { class: 'stats' }, noHands ? `Its other workshops leave it no hands to make ${goodWord(g)}: it builds ${one} when there are hands for it.` : g ? `Nothing within its reach asks it for ${goodWord(g)}, or what that is made of does not reach it: it builds ${one} when it is asked.` : e.k === 'guild' ? `Its list names no more kinds of craft than it has by itself: it needs no ${nm} yet.` : 'It stands when its place can have it.'));
      if (g) tags.append(el('button', { class: 'chip', title: 'Build one of level 1 whether it is asked for or not, and change it from there', onclick: () => edit(() => { e.lv = 1; e.n = 1; }) }, 'size it myself'));
      tags.append(el('button', { class: 'chip', title: 'Take it off the list', onclick: () => edit(() => { o.buildings = list.filter(q => q !== e); }) }, 'pull down'));
      row.append(tags);
      grid.append(row);
    });
    // (what of its list is not in use, and why)
    if (hand && p.off && p.off.length) {
      // (said once for every building and reason, however many entries of the list it is)
      const off = p.off.filter((q, i, a) => a.findIndex(z => z[0] === q[0] && z[1] === q[1]) === i);
      out.push(el('p', { class: 'stats short' }, `Not in use: ${off.map(([k, why]) => { const nm = buildingOf(p, k); return `${nm} (${WHY[why] ? WHY[why](nm) : why})`; }).join('; ')}. ${off.length === 1 && !BuildNames.isMany(buildingOf(p, off[0][0])) ? 'It is' : 'They are'} kept on the list.`));
      // (workshops with no specialty in a small place stand once they are given one: T053.R02)
      const plain = list.filter((q, i) => p.off.some(z => z[1] === 'special' && z[2] === i)), them = plain.length > 1 ? 'them' : 'it';
      if (plain.length) out.push(el('div', { class: 'tags' }, ...[['wood', 'woodwork', 'carved, turned and joined work of timber'], ['script', 'scriptorium', 'manuscripts and ritual craft on parchment, of hides']].map(([s1, word, what]) => el('button', { class: 'chip', title: `Give ${them} a specialty: ${what}`, onclick: () => edit(() => { for (const e of plain) { e.s = s1; if (!(e.lv > 0)) e.lv = 1; } }) }, word))));
      out.push(el('div', { class: 'btnrow' }, el('button', { title: 'Takes off the list what its kind, its stage or its people do not let it have', onclick: () => edit(() => { o.buildings = list.filter((q, i) => !offAt.has(i)); }) }, 'Clear what is not in use')));
    }
    const not = p.set === 'none' ? [] : notBuilt(p, hand ? list : null);
    if (not.length) out.push(fold('notbuilt', 'Not built, and why', el('p', { class: 'stats' }, 'Not built. ' + not.join(' '))));
    if (p.set !== 'none') {
      if (!hand) {
        // (not while it is set as on an older map: a list cannot say what that setting did, so it is let build for
        // itself first)
        // (data-focus: the controls of a list by hand take each other's place as they are pressed: see refocus)
        out.push(el('div', { class: 'btnrow' }, older ? null : el('button', { 'data-focus': 'list', title: 'Keeps the buildings it has now as a list of your own. Add to it, take from it, and size each building yourself or leave its size to the trade. One step, which Undo takes back', onclick: () => {
          // (what it planned for itself is kept as planned: its level, its number, its work and a mark, each row as it stands: T047)
          // (B1's review: and the list as made, took: while the list is as it was made, the trade reckons the place's first reckoning as
          // when it built for itself, so that the crafts it could take up and had not built still count there, see js/economy.js)
          edit(() => { const seen = new Set(); o.buildings = []; for (const r of p.rows) { const g = Economy.BUILDINGS[r.k].group; if (r.auto) { o.buildings.push(Object.assign({ k: r.k, lv: r.lv, n: r.n, plan: 1, d: r.does }, r.board ? { board: 1 } : null, r.k === 'smokehouse' && p.method === 'dry' ? { m: 'dry' } : null)); continue; } if ((g === 'land' || g === 'craft' || r.k === 'guild' || r.k === 'tavern') && !seen.has(r.k)) { seen.add(r.k); o.buildings.push(r.k === 'tavern' ? { k: r.k, lv: r.lv, n: 1 } : { k: r.k }); } } o.took = Economy.listMark(o.buildings); delete o.living; delete o.was; });
          toast(`${o.name || 'It'} keeps its buildings as they are: change them as you like`);
        } }, 'Set its buildings by hand'), older ? el('button', { 'data-focus': 'list', title: 'Forgets what it was set to: the place builds again what its land and its trade ask of it', onclick: () => { edit(() => { delete o.living; }); toast(`${o.name || 'It'} builds for itself again`); } }, 'Let it build for itself') : null));
      } else {
        // (what it may have besides, at its stage and of its people; a land building only where some of that land
        // lies within its reach)
        const LS = Economy.lists(cls, p.level, p.capital), mean = (p.lands && p.lands.mean) || {}, add = [['', 'Choose…']];
        for (const m of LS.may) {
          if (m.k === 'charcoal' || (m.from || 1) > s || list.some(q => q && q.k === m.k)) continue;
          if (m.land && !((mean[m.land] || 0) >= 0.02)) continue;
          // (a shipyard only where the place has a harbour: T028)
          if (m.k === 'shipyard' && !p.port) continue;
          // (cells want a shrine on the list, an infirmary and a fire watch water within reach or a well: T029)
          const careNote = m.k === 'cells' && !list.some(q => q && q.k === 'sanctuary') ? ' (beside a shrine: set one too)' : (m.k === 'infirmary' || m.k === 'firewatch') && p.src && p.src.water === false && !list.some(q => q && q.k === 'water') ? ' (no water here: set a well too)' : '';
          // (a small place's workshops are added with a specialty, woodwork, at level 1, and so named; their card sets
          // another: T053.R02)
          const name = cap1(buildingOf(p, m.k, m.k === 'tavern' || m.special ? 1 : 0)), soil = (m.k === 'fields' || m.k === 'pasture') && list.some(q => q && q.k === (m.k === 'fields' ? 'pasture' : 'fields'));
          add.push([m.k, name + careNote + (m.land ? (soil ? ` (in place of its ${buildingOf(p, m.k === 'fields' ? 'pasture' : 'fields')})` : (mean[m.land] || 0) < m.least ? ` (little ${LAND_WORD[m.land]} here: ${fmtNum(mean[m.land] || 0, 2)})` : '') : m.k === 'bloomery' ? ` (with its ${buildingOf(p, 'charcoal')})` : m.special ? ' (woodwork)' : '')]);
        }
        // (added when it is chosen, not as the arrow keys go through the list: chooseCtl. data-focus: see above)
        if (add.length > 1) out.push(chooseCtl('Add a building', { 'data-focus': 'list' }, add, k => { if (!k) return; edit(() => {
          // (fields take the place of pasture, and pasture of fields: they are one ground)
          const twin = k === 'fields' ? 'pasture' : k === 'pasture' ? 'fields' : null, at = twin ? list.findIndex(q => q && q.k === twin) : -1;
          o.buildings = at < 0 ? list.concat([k === 'tavern' ? { k, lv: 1, n: 1 } : k === 'workshops' && small ? { k, s: 'wood', lv: 1 } : { k }]) : list.slice(0, at).concat([{ k }], list.slice(at + 1).filter(q => !q || q.k !== twin));
        }); toast(`${o.name || 'It'} has ${aBuilding(buildingOf(p, k, k === 'tavern' || (k === 'workshops' && small) ? 1 : 0))} on its list now`); }));
        out.push(el('div', { class: 'btnrow' }, el('button', { 'data-focus': 'list', title: 'Forgets your list: the place builds again what its land and its trade ask of it', onclick: () => { edit(() => { delete o.buildings; delete o.living; delete o.was; }); toast(`${o.name || 'It'} builds for itself again`); } }, 'Let it build for itself')));
      }
    }
    // (it keeps to itself: what it was set to before is kept, and comes back with the tick taken off)
    out.push(checkCtl('It keeps to itself: it works no land and makes nothing', p.set === 'none', v => edit(() => {
      if (v) { if (o.living && o.living !== 'none') o.was = o.living; o.living = 'none'; }
      else if (o.was && Economy.LIVING[o.was]) { o.living = o.was; delete o.was; } else { delete o.living; delete o.was; }
    })));
    out.push(fold('kindrules', 'What its kind of place may build', el('p', { class: 'hint' }, kindText(p) + ' A place builds for itself what its land is good enough for and what its trade asks of it, each workshop as big as the work and no bigger, none above its own stage and none above the level its kind builds it to: where one of that level is not enough, it has several. By hand you may give it anything its kind may have.')));
    return out;
  }
  // The goods of a settlement: its buildings, then what it makes and needs of each good, where that goes to and comes
  // from, what it goes short of and what it finds no taker for.
  // ----- the summary first (ticket T009) -----
  // What the Trade tab shows first of a place, read from the trade as it is reckoned and never reckoned again here:
  // goods: each good it makes or needs, with what it makes (made), needs (need), is supplied with in all (got), of
  // its own making (own), has from others (inn), sends away (out), goes short of (short) and finds no taker for
  // (spare); short: up to three shortages, the costliest first, each with its cause in a few words.
  const sumOf = list => (list || []).reduce((a, t) => a + t.q, 0);
  function placeSummary(E, p) {
    const row = g => ({ g, made: p.out[g] || 0, need: p.wants[g] || 0, got: p.got[g] || 0, own: p.own[g] || 0, inn: sumOf(p.from[g]), out: sumOf(p.to[g]), short: p.lack[g] ? p.lack[g].q : 0, spare: p.left[g] || 0 });
    const goods = Economy.ORDER.filter(g => (p.out[g] || 0) >= 0.05 || (p.wants[g] || 0) >= 0.05).map(row);
    const all = goods.filter(q => q.short >= 0.05).sort((a, b) => b.short * Economy.GOODS[b.g].worth - a.short * Economy.GOODS[a.g].worth || Economy.ORDER.indexOf(a.g) - Economy.ORDER.indexOf(b.g)).map(q => ({ g: q.g, q: q.short, why: causeOf(E, p, q.g) }));
    // (more: the shortages after the third, named in a line of their own)
    return { goods, short: all.slice(0, 3), more: all.slice(3) };
  }
  // Why a place goes short of a good, in a few words (the whole sentence: lackText).
  function causeOf(E, p, g) {
    const L = p.lack[g];
    if (!L) return '';
    if (L.why === 'cut') return 'nothing reaches it';
    if (L.why === 'short') return 'its suppliers have none to spare';
    const near = L.near >= 0 ? E.nodes[L.near] : null;
    return near ? `the nearest maker, ${near.name}, is too far` : 'nobody it trades with makes it';
  }
  // A foldout that remembers whether it was open, across the panel being drawn again (key: what it is).
  const foldOpen = new Set();
  function fold(key, title, ...kids) {
    const d = el('details', { class: 'fold', 'data-fold': key }, el('summary', {}, title), ...kids);
    if (foldOpen.has(key)) d.open = true;
    d.addEventListener('toggle', () => { if (d.open) foldOpen.add(key); else foldOpen.delete(key); });
    return d;
  }
  // ----- graphics first (repair T009.R01) -----
  // The Trade tab shows the trade's figures as pictures first, on a sheet in the colours of the map, and gives the
  // exact tables in foldouts. Nothing here reckons the trade again: every bar is drawn from what it has reckoned.
  // (land darker than crafts, so that the two differ in lightness too, as for a reader who does not tell green from brown)
  const SHORT_C = '#a8432f', HAND_C = { land: '#5d7a3e', craft: '#c4955a', keep: '#8c7b63', idle: 'transparent' };
  // A bar of segments, each [value, class, colour, title]: as long as their sum against `of` (the most of its
  // chart), each segment its share of that. (Each grows by its share of the whole, which adds up to one: grow
  // factors that add up to less than one fill only that much of the bar. data-v keeps its figure.)
  function segBar(parts, of, label) {
    // (what a screen reader says of it: the whole, then each part with its figure)
    const said = parts.filter(q => q[0] >= 0.005 && q[3]).map(q => q[3]), all = said.length > 1 ? `${label} (${said.join('; ')})` : label;
    const total = parts.reduce((a, q) => a + Math.max(0, q[0]), 0), track = el('span', { class: 'track', role: 'img', 'aria-label': all, title: all });
    const fill = el('span', { class: 'fill', style: `width:${of > 0 && total > 0 ? Math.max(2, Math.min(100, 100 * total / of)).toFixed(2) : 0}%` });
    for (const [v, cls, color, title] of parts) if (v >= 0.005) fill.append(el('i', { class: cls, title, 'data-v': v.toFixed(4), style: `flex:${(v / total).toFixed(5)} 1 0;--c:${color}` }));
    track.append(fill);
    return track;
  }
  // So many loads: "1 load", "2.4 loads".
  const nLoads = q => loads(q) + (loads(q) === '1' ? ' load' : ' loads');
  // A sheet: a piece of the map's paper, in the colours of its style, for the pictures of a summary (the paper of the
  // map's own plates, its title and its scale, and the stain of its edges).
  function sheet(...kids) {
    const P = pal();
    return el('div', { class: 'sheet', style: `--paper:${P.building || P.land};--ink:${P.ink};--label:${P.label || P.ink};--stain:${P.vignette || 'transparent'}` }, ...kids);
  }
  // A road as the map draws it, for the head of its summary: in the map's colour for roads, as broad as its size; a
  // sea route dashed over water.
  function roadPicture(r) {
    const P = pal(), d = 'M6 46 C 16 32, 26 42, 33 27 S 46 11, 51 8';
    const svg = r.style === 'sea'
      ? `<svg viewBox="0 0 56 56" width="56" height="56"><circle cx="28" cy="28" r="24" fill="${P.water}"/><path d="${d}" fill="none" stroke="${P.ink}" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/></svg>`
      : `<svg viewBox="0 0 56 56" width="56" height="56"><path d="${d}" fill="none" stroke="${P.ink}" stroke-width="${1.5 + roadSize(r) * 1.1}" stroke-linecap="round" opacity=".6"/><path d="${d}" fill="none" stroke="${P.road}" stroke-width="${0.6 + roadSize(r) * 0.8}" stroke-linecap="round"/></svg>`;
    return el('span', { class: 'rpic', 'aria-hidden': 'true', html: svg });
  }
  // Its head: a picture (a place's own symbol, the map's compass), a name in the lettering of the map's labels, and
  // what it is, in a line of a few words.
  function sheetHead(pic, name, bits = [], aside = null) {
    const sub = bits.filter(Boolean);
    return el('div', { class: 'shead' }, pic ? el('span', { class: 'spic' }, pic) : null,
      el('div', { class: 'stitle' }, el('h2', { class: 'sname' }, name), sub.length ? el('div', { class: 'ssub' }, sub.join(' · ')) : null), aside);
  }
  // A part of a sheet, under a heading of its own (unit: what its figures count, said small beside the heading).
  const sheetPart = (title, ...kids) => el('div', { class: 'spart' }, title ? el('h3', { class: 'sh' }, ...[].concat(title)) : null, ...kids);
  const unit = (words = 'loads a season') => el('small', { class: 'unit' }, words);
  // Five marks: as many filled as its level (or its stage), outlined up to its cap, faint beyond.
  const pips = (n, cap, title) => el('span', { class: 'pips', role: 'img', 'aria-label': title, title }, ...[1, 2, 3, 4, 5].map(i => el('i', { class: i <= n ? 'on' : i <= cap ? 'cap' : 'off' })));
  // A place as the map draws it, small, for the head of its summary: its own symbol in the colours of the map's style.
  function placePicture(o) {
    try {
      const cv = el('canvas', { width: 112, height: 112, 'aria-hidden': 'true' }), g = cv.getContext('2d'), k = 34 / Math.max(4, Settlements.radius(o));
      g.translate(56, 60); g.scale(k, k); g.translate(-o.x, -o.y);
      Settlements.draw(g, o, (G && G.cityInfo && G.cityInfo.get(o.id)) || { style: 'temperate', harbor: null, mill: null, shift: null, blocked: () => false }, pal());
      return cv;
    } catch (e) { return null; }
  }
  // The map's compass, for the head of the map's own summary.
  function compassPicture() {
    try {
      const cv = el('canvas', { width: 112, height: 112, 'aria-hidden': 'true' });
      Symbols.drawCompass(cv.getContext('2d'), 56, 62, 42, pal());
      return cv;
    } catch (e) { return null; }
  }
  // How the hands of the places given are at work: at their land, at crafts (a charcoal pit with its bloomery), at
  // what keeps a place (its shelter, its market, its walls, its tavern, its guild), and with no work. The trade says
  // how many are at work (atWork); the crews of its rows say at what, and are taken in that proportion.
  // (want: the hands its buildings want; lack: what of that they do not have, where a building is short of hands)
  function handsOf(places) {
    const H = { land: 0, craft: 0, keep: 0, idle: 0, work: 0, pop: 0, want: 0, lack: 0, short: 0 };
    for (const p of places) {
      const at = { land: 0, craft: 0, keep: 0 };
      let lack = 0;
      for (const r of p.rows) {
        const grp = Economy.BUILDINGS[r.k].group, all = r.n * r.crew, crew = all * Math.min(1, r.manned != null ? r.manned : r.staffed);
        if (crew > 0) at[grp === 'land' ? 'land' : grp === 'craft' || r.k === 'charcoal' ? 'craft' : 'keep'] += crew;
        if (all > 0) { H.want += all; if (r.staffed < 0.9) lack += Math.max(0, all - crew); }
      }
      const all = at.land + at.craft + at.keep, f = all > 0 ? p.atWork / all : 0;
      if (all > 0) { H.land += at.land * f; H.craft += at.craft * f; H.keep += at.keep * f; } else H.keep += p.atWork;
      H.work += p.atWork; H.pop += p.pop; H.idle += Math.max(0, p.pop - p.atWork);
      if (lack >= 0.05) { H.lack += lack; H.short++; }
    }
    return H;
  }
  // Where the hands of the places given work, as one bar, with a line where their buildings want more than they have
  // (the workforce constraint, said where it is seen first). many: the places of a nation or of the map.
  function handsChart(places, many = false) {
    const H = handsOf(places), seen = [];
    const part = (v, cls, word) => { if (v >= 0.005) seen.push([cls, word]); return [v, cls, HAND_C[cls.slice(2)], `${word}: ${hands(v)}`]; };
    const bar = segBar([part(H.land, 'h-land', 'at the land'), part(H.craft, 'h-craft', 'at crafts'), part(H.keep, 'h-keep', many ? 'running their places' : 'running the place'), part(H.idle, 'h-idle', 'with no work')], H.pop, `${loads(H.work)} of ${loads(H.pop)} hands at work`);
    const run = 'its homes, market, walls, tavern and guild';
    return el('div', { class: 'hands' }, el('span', { class: 'gn' }, 'Hands'), bar, el('small', { class: 'hv' }, `${loads(H.work)} of ${loads(H.pop)} at work`),
      el('div', { class: 'gkey' }, ...seen.map(([cls, word]) => el('span', cls === 'h-keep' ? { title: run } : {}, el('i', { class: 'k ' + cls }), word))),
      H.lack >= 0.05 ? el('p', { class: 'stats short hlack' }, el('b', {}, `Short of hands: ${loads(H.lack)}`), many ? ` — the buildings of ${H.short === 1 ? 'one place' : H.short + ' places'} want more than ${H.short === 1 ? 'it has' : 'they have'}.` : ` — its buildings want ${loads(H.want)} and it has ${loads(H.work)} at work.`) : null);
  }
  // The goods of a place, a nation or the map. rows: { g, need, had, own, inn, short, made, kept, out, spare }; words:
  // what its columns and its segments are called there. For each good what is needed of it (had of one's own, had
  // from others, short) and what is made of it (kept, gone to others, no taker): solid what stays at home, hatched
  // what goes between, cross-hatched what is short, dotted what nobody takes. Both columns on one scale, the most of
  // either: so a bar of what is made is as long as one of what is needed where the two are the same.
  function goodsChart(rows, words) {
    const most = Math.max(0.05, ...rows.map(q => Math.max(q.need, q.made))), seen = { need: new Set(), made: new Set() };
    const part = (col, v, cls, c, word) => { if (v >= 0.005) seen[col].add(cls); return [v, cls, c, `${word}: ${loads(v)}`]; };
    // (a column where nothing is needed or made has an empty groove and says so beside it)
    const empty = (word, aria) => [el('span', { class: 'track none', role: 'img', 'aria-label': aria }), el('small', { class: 'nil' }, word)];
    const chart = el('div', { class: 'gchart' }, el('span', { class: 'gh' }, 'loads a season'), el('span', { class: 'gh' }, words.need), el('span', { class: 'gh' }, words.made));
    for (const q of rows) {
      const c = GOOD_COLOR[q.g], short = q.short >= 0.05;
      chart.append(el('span', { class: 'gn' }, el('i', { class: 'dot', style: `--c:${c}` }), goodName(q.g)),
        el('span', { class: 'gb need' + (short ? ' low' : '') }, ...(q.need >= 0.05
          ? [segBar([part('need', q.own, 'own', c, words.own), part('need', q.inn, 'inn', c, words.inn), part('need', q.short, 'short', SHORT_C, 'short')], most, `${goodName(q.g)}: ${loads(q.had)} of ${loads(q.need)} needed${short ? ', short' : ''}`), el('small', {}, `${loads(q.had)} of ${loads(q.need)}${short ? ' · short' : ''}`)]
          : empty('not needed', `${goodName(q.g)}: not needed`))),
        el('span', { class: 'gb made' }, ...(q.made >= 0.05
          ? [segBar([part('made', q.kept, 'own', c, words.kept), part('made', q.out, 'inn', c, words.out), part('made', q.spare, 'spare', c, 'no taker')], most, `${goodName(q.g)}: ${loads(q.made)} made${q.out >= 0.05 ? `, ${loads(q.out)} ${words.out}` : ''}${q.spare >= 0.05 ? `, ${loads(q.spare)} with no taker` : ''}`), el('small', {}, `${loads(q.made)}${q.out >= 0.05 ? ` · ${loads(q.out)} ${words.outShort}` : ''}`)]
          : empty('—', `${goodName(q.g)}: none made`))));
    }
    // (a key for each column, of what is drawn in it)
    const keyOf = (col, name, items) => { const k = items.filter(q => seen[col].has(q[0])); return k.length ? el('div', { class: 'gkey' }, el('span', { class: 'kh' }, name + ':'), ...k.map(([cls, word]) => el('span', {}, el('i', { class: 'k ' + cls }), word))) : null; };
    return el('div', { class: 'gwrap' }, chart, keyOf('need', words.need, [['own', words.own], ['inn', words.inn], ['short', 'short']]), keyOf('made', words.made, [['own', words.kept], ['inn', words.out], ['spare', 'no taker']]));
  }
  // So much of each good, as bars (what a road carries): items [[good, loads]], the most first.
  function amountChart(items, word) {
    const most = Math.max(0.05, ...items.map(q => q[1])), chart = el('div', { class: 'gchart one' });
    for (const [g, q] of items) chart.append(el('span', { class: 'gn' }, el('i', { class: 'dot', style: `--c:${GOOD_COLOR[g]}` }), goodName(g)),
      el('span', { class: 'gb' }, segBar([[q, 'own', GOOD_COLOR[g], `${word}: ${loads(q)}`]], most, `${goodName(g)}: ${loads(q)} ${word}`), el('small', {}, loads(q))));
    return chart;
  }
  // Goods by whom they go to or come from: lists [[good, who, loads, force]] → [{ key, q, goods: { g: loads }, force }],
  // the most first (force: 1 plunder, 2 tribute, or both).
  function byPartner(lists) {
    const M = new Map();
    for (const [g, key, q, force] of lists) {
      if (!(q > 0)) continue;
      const r = M.get(key) || { key, q: 0, goods: {}, force: 0 };
      r.q += q; r.goods[g] = (r.goods[g] || 0) + q; r.force |= force || 0;
      M.set(key, r);
    }
    return [...M.values()].filter(r => r.q >= 0.05).sort((a, b) => b.q - a.q || (a.key < b.key ? -1 : 1));
  }
  // Whom it trades with, in two columns: those it has goods from and those it sends them to, each with a bar of what
  // goes between them, good by good, as long as its share of the most that goes to or from any one of them; six at
  // most in each. sides: [[title, rows, chip of a row]].
  // (each row: who, a bar of the goods, the loads in all; and under it the goods by name, the most first, so that
  // they are not told by colour alone)
  function partnersChart(sides) {
    const most = Math.max(0.05, ...sides.flatMap(s => s[1].map(r => r.q))), box = el('div', { class: 'partners' });
    for (const [title, rows, chip] of sides) {
      const col = el('div', { class: 'pcol' }, el('h4', { class: 'sh' }, title));
      if (!rows.length) col.append(el('small', { class: 'nil' }, 'none'));
      for (const r of rows.slice(0, 6)) {
        const goods = goodsAll().filter(g => (r.goods[g] || 0) >= 0.005).sort((a, b) => r.goods[b] - r.goods[a]), named = goods.filter(g => r.goods[g] >= 0.05);
        col.append(el('div', { class: 'prow' }, chip(r), segBar(goods.map(g => [r.goods[g], 'own', GOOD_COLOR[g], `${goodName(g)} ${loads(r.goods[g])}`]), most, `${loads(r.q)} loads a season`), el('small', {}, loads(r.q)),
          el('small', { class: 'pg' }, listed(named.slice(0, 3).map(g => goodWord(g))) + (named.length > 3 ? ` and ${named.length - 3} more` : ''))));
      }
      if (rows.length > 6) col.append(el('small', { class: 'more' }, `and ${rows.length - 6} more`));
      box.append(col);
    }
    return box;
  }
  // A shortage, said with its good's colour.
  const shortLine = (g, head, why) => el('p', { class: 'stats short' }, el('i', { class: 'dot', style: `--c:${GOOD_COLOR[g]}` }), el('b', {}, head), ` — ${why}`);
  // (taken by force, as a mark before the name, where no ellipsis can hide it: ⚔ plunder, ⚖ tribute)
  const forceMarks = f => (f & 1 ? '⚔ ' : '') + (f & 2 ? '⚖ ' : '');
  const forceWords = f => (!f ? '' : f === 3 ? ', some of it as plunder and some as tribute' : f === 1 ? ', some or all of it as plunder' : ', some or all of it as tribute');
  // The marks the trade puts on the map, as a legend: [[picture, words]].
  const MARK = {
    road: c => `<svg viewBox="0 0 30 12" width="30" height="12"><path d="M2 8 C 9 2, 16 11, 28 4" fill="none" stroke="rgba(24,18,12,.6)" stroke-width="5.4" stroke-linecap="round"/><path d="M2 8 C 9 2, 16 11, 28 4" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`,
    sea: c => `<svg viewBox="0 0 30 12" width="30" height="12"><path d="M2 8 C 9 2, 16 11, 28 4" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="5 4"/></svg>`,
    // (a ring as the map draws it: on its own, or as a partner's, over a ring of ink)
    ring: (c, under) => `<svg viewBox="0 0 16 16" width="16" height="16">${under ? '<circle cx="8" cy="8" r="6" fill="none" stroke="rgba(24,18,12,.7)" stroke-width="2.6"/>' : ''}<circle cx="8" cy="8" r="6" fill="none" stroke="${c}" stroke-width="${under ? 1.6 : 2.2}"/></svg>`,
    dot: (c, r) => `<svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="${r}" fill="${c}" stroke="rgba(24,18,12,.85)" stroke-width="1.2"/></svg>`,
    reach: () => '<svg viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="6" fill="rgba(150,205,95,.25)" stroke="rgba(24,18,12,.8)" stroke-width="2.6" stroke-dasharray="3.5 2.5"/><circle cx="8" cy="8" r="6" fill="none" stroke="#c4f08e" stroke-width="1.3" stroke-dasharray="3.5 2.5"/></svg>',
  };
  const legend = items => el('div', { class: 'legend' }, ...items.map(([pic, words]) => el('span', {}, el('i', { class: 'lg', 'aria-hidden': 'true', html: pic }), words)));

  // The first thing the Trade tab says of a place, on a sheet of the map's paper: who and what it is, what it goes
  // short of and why, how its hands are at work, every good it makes or needs, and whom it trades with; the exact
  // table of its goods in a foldout at its foot.
  function placeHead(o, bits) {
    const stage = Settlements.stageName(o), kind = clsName(o.cls);
    return sheetHead(placePicture(o), o.name || stage, [stage.toLowerCase().includes(kind.toLowerCase()) ? stage : `${stage} (${kind.toLowerCase()})`, ...bits],
      el('span', { class: 'sstage' }, pips(o.stage, 5, `stage ${o.stage} of 5`), el('small', {}, 'stage ' + o.stage)));
  }
  // A great place that goes without the timber and stone to build with: what that keeps it to.
  function unbuiltLine(o, p) {
    if (!(p.unbuilt >= BUILD.short) || p.cut) return null;
    const plain = Settlements.stageName({ cls: o.cls, stage: BUILD.from - 1 }).toLowerCase(), a = /^[aeiou]/.test(plain) ? 'an' : 'a';
    return el('p', { class: 'stats short' }, `It goes without ${Math.round(p.unbuilt * 100)}% of the timber and stone it builds with: ${o.stage >= BUILD.from ? `too little to keep up more than ${a} ${plain}` : `with so little it grows no greater than ${a} ${plain}`}.`);
  }
  // (P007 and P008, under the trade's switch accounts: a place's chain as the report has it, from the trade's accounts of its
  // crafts (Report.ledgerKit): every place named, as the Trade window names them. Null where the switch is off)
  function ledgerChain(E, p, key) {
    if (!Economy.accountsOn() || !p.crafts || typeof Report === 'undefined' || !Report.ledgerKit) return null;
    const kit = Report.ledgerKit(E, id => { const q = E.byId.get(id); return q ? { id, name: q.name, section: false } : null; }, (k, cls) => { const f = Catalogue.family(k, cls); return f ? f.id : null; });
    return kit.chain(p, Report.CHAIN_DEF.find(d => d.key === key), true);
  }
  // (the places a form of a good came from, in a few words: its own making, and what was brought and from where; the place's,
  // whichever of its works took it)
  function sourceWords(L, form) {
    const S = L && L.sources && L.sources[form];
    if (!S) return '';
    const names = (S.from || []).map(e => e.name), said = [];
    if (S.own >= 0.05) said.push('its own');
    if (S.brought >= 0.05) said.push('brought' + (names.length ? `: ${names.slice(0, 2).join(', ')}${names.length > 2 ? ` and ${names.length - 2} more` : ''}` : ''));
    return said.join('; ');
  }
  // (what a work took, as small boxes before it: each good with its loads, the raw way marked, a lining and straps named, and the
  // fuel it burnt of what its work would; where each came from, fuel it burnt too. None of them a step of the chain: .cin, not
  // .cstep. A box's figure under 0.05 to two places, as a building's card says it, so that what a work took never reads as none)
  const boxFig = q => (q > 0 && q < 0.05 ? fmtNum(q, 2) : loads(q));
  function cinsOf(L, st) {
    if (!st || !((st.ins || []).length + (st.fuel || []).length)) return null;
    const box = el('span', { class: 'cins' });
    for (const e of st.ins) { const sub = sourceWords(L, e.form); box.append(el('span', { class: 'cin' + (e.way === 'raw' ? ' loss' : '') }, el('b', {}, boxFig(e.loads)), el('small', {}, goodWord(e.good) + (e.way === 'raw' ? ', as it is' : '') + (e.lining ? ', for linings' : e.straps ? ', for straps' : '')), sub ? el('small', { class: 'cs' }, sub) : null)); }
    for (const f of st.fuel) { const sub = f.loads >= 0.005 ? sourceWords(L, f.form) : ''; box.append(el('span', { class: 'cin fuel' }, el('b', {}, boxFig(f.loads)), el('small', {}, `${goodWord(f.good)} burnt` + (f.of - f.loads >= 0.05 ? ` of ${boxFig(f.of)}` : '')), sub ? el('small', { class: 'cs' }, sub) : null)); }
    return box;
  }
  // (the input boxes of the work of a chain that makes a good, for a sheet that draws that work itself)
  const cinsFor = (L, k, good) => cinsOf(L, L && L.steps.find(s => s.step === 'work' && s.key === k && s.good === good));
  // (what of a work's making was sent away, and to whom, in a few words)
  const awayWords = q => `${loads(q.loads)} sent away${(q.to || []).length ? ': ' + q.to.slice(0, 2).map(e => e.name).join(', ') + (q.to.length > 2 ? ` and ${q.to.length - 2} more` : '') : ''}`;
  // (B2's review: where a work's making went beyond what its sheet shows after it, sent away and to whom, with no taker: a line of
  // the step just drawn, so that no sheet ends what a work made in silence. Only where the switch accounts gives the chain)
  function wentOn(box, L, k, good) {
    const s = L && L.steps.find(q => q.step === 'work' && q.key === k && q.good === good), last = box.lastElementChild;
    const w = s ? (s.parts || []).filter(q => q.key !== 'here').map(q => (q.key === 'away' ? awayWords(q) : `${loads(q.loads)} no taker`)).join(' · ') : '';
    if (w && last && last.classList.contains('cstep')) last.append(el('small', { class: 'cs' }, w));
  }
  // (a work and the boxes of what it took kept together, so that a line of the chain never breaks between them: each .cins and the
  // step after it, in a .cgroup)
  function groupIns(node) {
    if (node && node.querySelectorAll) for (const ci of node.querySelectorAll('.chainview > .cins')) { const s = ci.nextElementSibling; if (s && s.classList.contains('cstep')) { const g = el('span', { class: 'cgroup' }); ci.before(g); g.append(ci, s); } }
    return node;
  }
  // (a work's own words: a workshop by its specialty, any other building by its name at the place)
  const workName = (p, s) => (s.name ? s.name : buildingOf(p, s.key));
  const WAY_WORDS = { refined: a => goodWord(a.good), raw: a => `${goodWord(a.good)} as it is, at a loss`, strapped: a => `${goodWord(a.good)} for straps`, plain: () => 'nothing for straps', folk: a => `its people’s own way (${a.name})`, lined: a => `${goodWord(a.good)} for linings`, common: () => 'no linings, for common clothing' };
  // (P011's review: a work's ways and its raw way as craftSheet says them, for a sheet that draws the work itself: the looms and the
  // tailors of a place with a tailor's account)
  const orWays = w => (w.length < 2 ? w.join('') : w.slice(0, -1).join(', ') + ' or ' + w[w.length - 1]);
  const waysOf = (p, s) => { const alt = ((s && s.alts) || []).filter(a => WAY_WORDS[a.way]).map(a => WAY_WORDS[a.way](a)); if (alt.length < 2) return null; const name = workName(p, s), many = s.name ? /s$/.test(s.name) : BuildNames.isMany(name); return `${cap1(name)} ${many ? 'take' : 'takes'} ${orWays(alt)}`; };
  const rawMark = s => (s && s.way === 'raw' ? 'all of it the raw way, at a loss' : s && s.way === 'both' ? 'part the raw way, at a loss' : null);
  // (a load or loads, by the figure as it is shown)
  const ldw = x => `${x} ${x === '1' ? 'load' : 'loads'}`;
  // The chain sheets of the crafts that had none (P008, under the switch accounts): of each work of a chain the trade keeps an
  // account of, what it took (its input boxes), what it made, how its building stands and the way it worked; the good had at the
  // end, of what the place needs; the step that holds it back in red; and every way each step can take. From the trade's own
  // accounts (Report.ledgerKit); nothing is reckoned here. rows: [chain key, the goods of its works to show]; extra: what the sheet
  // says after
  function craftSheet(E, p, title, rows, extra) {
    const views = [], held = [], ways = [], drawn = new Set();
    for (const [key, goods] of rows) {
      const L = ledgerChain(E, p, key);
      if (!L) continue;
      for (const row of L.rows) {
        // (the works and goods won it names, and the good had at the end where a work is shown and the place had of this sheet's
        // goods in it: else what was made goes on only as the work says, used here, sent away or with no taker)
        const shown = row.filter(s => (s.step === 'work' || s.step === 'won') && goods.includes(s.good)), steps = shown.concat(shown.some(s => s.step === 'work') ? row.filter(s => s.step === 'use' && (goods.includes(s.good) || (s.by || []).some(b => goods.includes(b.good)))) : []);
        if (!shown.length) continue;
        const box = el('div', { class: 'chainview' });
        steps.forEach((s, x) => {
          if (x) box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
          if (s.step === 'work') {
            drawn.add(s.good);
            const ci = cinsOf(L, s), name = workName(p, s), bad = s.held ? p.rows.find(r => r.k === s.key && (r.good == null || r.good === (s.good === 'gems' ? 'prepared' : s.good)) && !['ok', 'cap'].includes((r.why || 'ok').split(':')[0])) : null;
            // (a workshop by its specialty, its building named beside it; jewellers, potters, joiners and carvers are many)
            const many = s.name ? /s$/.test(s.name) : BuildNames.isMany(name), wr = s.name ? (p.rows || []).find(r => r.k === s.key && r.good === s.good) : null, bn = wr ? buildingOf(p, s.key, wr.lv) : null;
            if (ci) box.append(ci);
            if (bad) held.push(`its ${name} ${many ? 'are' : 'is'} ${rowState(p, bad)[1]}`);
            const how = !s.built ? 'none stands here' : bad ? rowState(p, bad)[1] : 'working';
            // (and where what it made went: used here, sent away and to whom, no taker)
            const went = (s.parts || []).map(q => (q.key === 'away' ? awayWords(q) : `${loads(q.loads)} ${q.key === 'here' ? 'used here' : 'no taker'}`)).join(' · ');
            box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, boxFig(s.loads)), el('small', {}, s.good === 'gems' ? 'gems sorted out' : `${goodWord(s.good)} made`), el('small', { class: 'cs' }, `${cap1(name)}${bn ? ` (${bn})` : ''}: ${how}` + (s.way === 'raw' ? ' · all of it the raw way, at a loss' : s.way === 'both' ? ' · part the raw way, at a loss' : '') + (s.folkway ? ` · ${s.folkway}` : '') + (s.lost >= 0.05 ? ` · ${loads(s.lost)} lost for want of fuel` : '')), went ? el('small', { class: 'cs' }, went) : null));
            const alt = (s.alts || []).map(a => WAY_WORDS[a.way](a)), orList = w => (w.length < 2 ? w.join('') : w.slice(0, -1).join(', ') + ' or ' + w[w.length - 1]);
            if (alt.length > 1 && !ways.some(w => w.startsWith(cap1(name) + ' '))) ways.push(`${cap1(name)} ${many ? 'take' : 'takes'} ${orList(alt)}`);
          } else if (s.step === 'won') {
            // (P011's review: what was sent away named with the places it went to, as a work's step says it)
            const W = { here: 'used here', away: 'sent away', unsold: 'no taker' }, sub = (s.parts || []).map(q => (q.key === 'away' ? awayWords(q) : `${loads(q.loads)} ${q.key === 'work' ? `to its ${q.name || 'works'}` : W[q.key] || q.key}`)).join(' · ');
            box.append(el('span', { class: 'cstep' }, el('b', {}, loads(s.loads)), el('small', {}, `${goodWord(s.good)} won` + (s.pigments >= 0.05 ? `, ${loads(s.pigments)} of it earth pigments from its ore yard` : '')), sub ? el('small', { class: 'cs' }, sub) : null));
          } else {
            // (the good had at the end, and of it what came of this sheet's own goods where that is not all of it)
            const mine = goods.includes(s.good) ? [] : (s.by || []).filter(b => goods.includes(b.good));
            box.append(el('span', { class: 'cstep' }, el('b', {}, loads(s.loads)), el('small', {}, `${goodWord(s.good)} had`), el('small', { class: 'cs' }, `of ${loads(s.of)} it needs` + (mine.length ? ` · of it ${mine.map(b => `${loads(b.loads)} ${goodWord(b.good)}`).join(', ')}` : ''))));
          }
        });
        views.push(box);
      }
    }
    if (!views.length) return null;
    const out = views.slice();
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    if (ways.length) out.push(el('p', { class: 'stats' }, `The ways each step can take: ${ways.join('; ')}.`));
    // (P011's review: the goods of the works it drew, so that a workshop of a specialty is named under the sheet of its own work
    // alone, where the four share a building's name: tradeOfPlace)
    const sp = sheetPart([title, unit()], el('div', {}, ...out, ...(extra || [])));
    sp.dataset.works = [...drawn].join(' ');
    return sp;
  }
  // The grain chain of a place, for its sheet (T013): what it won, what went to be cooked whole and to the mills,
  // its mills and bakeries with what they took and made and how they stand, what its hands eat of bread and of grain
  // cooked whole, and its granaries' room; the step that holds the chain back marked, also where that is the mill
  // that grinds its flour elsewhere. Only where there is more to it than grain cooked whole: else its food says it.
  // From the trade's own account (p.chain); nothing is reckoned here.
  function grainChain(E, p) {
    const C = p.chain, at = k => p.rows.filter(r => r.k === k);
    const hg = Economy.homeGrain();
    if (!C || !(C.milled >= 0.05 || C.toMills >= 0.05 || C.flour.made >= 0.05 || C.flour.got >= 0.05 || C.bread.made >= 0.05 || C.bread.got >= 0.05 || C.store > 0 || at('mill').length || at('bakery').length || (hg < 1 && C.cooked >= 0.05))) return null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [];
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, loads(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const arrow = () => box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
    const parts = [[C.whole, 'cooked whole'], [C.milled, 'to mills'], [C.unsold, 'no taker']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`);
    let first = true;
    if (C.won >= 0.05) { step(C.won, 'grain won', parts.join(' · ')); first = false; }
    for (const [k, inWord, outWord, inQ, outQ] of [['mill', 'grain', 'flour', C.toMills, C.flour.made], ['bakery', 'flour', 'bread', C.flour.got, C.bread.made]]) {
      const rows = at(k);
      if (!rows.length && !(inQ >= 0.05)) continue;
      const bad = rows.find(r => !ok(r)), name = buildingOf(p, k);
      if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
      if (!first) arrow();
      { const L = ledgerChain(E, p, 'grain'), ci = cinsFor(L, k, outWord); if (ci) box.append(ci); step(outQ, `${outWord} from ${loads(inQ)} ${inWord}`, rows.length ? `${cap1(name)}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad); wentOn(box, L, k, outWord); }
      first = false;
    }
    // (what it feeds: bread a load a load, grain cooked whole hg of a load: T046)
    const eat = C.bread.got + C.cooked * hg;
    if (eat >= 0.05) { if (!first) arrow(); step(eat, 'food eaten here', [[C.bread.got, 'bread'], [C.cooked, hg < 1 ? `grain cooked whole, feeding ${loads(C.cooked * hg)}` : 'grain cooked whole']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); }
    // (a bakery held back by its flour: the mill that grinds it, where that is short)
    for (const t of (p.from.flour || [])) { const q = E.nodes[t.i], m = q.rows.filter(r => r.k === 'mill').find(r => !ok(r)); if (m) held.push(`its flour comes from ${q.name}, whose ${buildingOf(q, 'mill')} is ${rowState(q, m)[1]}`); }
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    // (home industry, where its households cook grain whole: what they lose, and what milling and baking would give: T046)
    if (hg < 1 && C.cooked >= 0.05) { const per = p.works.bread && p.works.bread.in && p.works.bread.in.flour ? 1 / p.works.bread.in.flour : 1.25; out.push(el('p', { class: 'stats' }, `Its households cook ${ldw(loads(C.cooked))} of grain whole, which feed ${loads(C.cooked * hg)}: grain cooked at home feeds ${Math.round(hg * 100)}% of a load. Milled and baked, a load of grain gives ${fmtNum(per, 2)} loads of bread.`)); }
    if (C.store > 0) out.push(el('p', { class: 'stats' }, `Its ${buildingOf(p, 'granary')} has room for ${ldw(loads(C.store))} of grain and dry food: room only, nothing is stored.`));
    return sheetPart(['Its grain', unit()], el('div', {}, ...out));
  }
  // The catch of a place, for its sheet (T014), as its grain: the fresh fish and game it won (eaten fresh, to the
  // smokehouses, no taker), what its smokehouses made of what came for them, smoked or dried, what its hands eat of
  // provisions and of the catch fresh; the step that holds it back in red. Only where there is more to it than the
  // catch eaten fresh. From the trade's own account (p.preserve).
  function catchChain(E, p) {
    const C = p.preserve, at = k => p.rows.filter(r => r.k === k);
    if (!C || !(C.preserved >= 0.05 || C.toSmoke >= 0.05 || C.provisions.made >= 0.05 || C.provisions.got >= 0.05 || at('smokehouse').length)) return null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [];
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, loads(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const arrow = () => box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
    let first = true;
    if (C.won >= 0.05) { step(C.won, 'fresh fish and meat won', [[C.fresh, 'eaten fresh'], [C.preserved, 'to smokehouses'], [C.unsold, 'no taker']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); first = false; }
    const rows = at('smokehouse');
    if (rows.length || C.toSmoke >= 0.05) {
      const bad = rows.find(r => !ok(r)), name = buildingOf(p, 'smokehouse');
      if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
      if (!first) arrow();
      { const L = ledgerChain(E, p, 'preserve'), ci = cinsFor(L, 'smokehouse', 'provisions'); if (ci) box.append(ci); step(C.provisions.made, `provisions from ${loads(C.toSmoke)} fresh`, rows.length ? `${cap1(name)}, ${C.method === 'dry' ? 'dried' : 'smoked'}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad); wentOn(box, L, 'smokehouse', 'provisions'); }
      first = false;
    }
    const eat = C.provisions.got + C.eaten;
    if (eat >= 0.05) { if (!first) arrow(); step(eat, 'eaten here', [[C.provisions.got, 'provisions'], [C.eaten, 'eaten fresh']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); }
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    if (C.provisions.sent - C.provisions.got >= 0.05) out.push(el('p', { class: 'stats' }, `Provisions are lighter than the catch and worth more a load: they go further.`));
    // (P004, under the switch tailor: fish and meat apart, from the trade's account)
    if (C.fish && C.won + C.toSmoke >= 0.05) {
      // (each kind of 0.05 loads or more, else the two together; and whence, of the livings that won its catch)
      const ld = q => `${loads(q)} ${loads(q) === '1' ? 'load' : 'loads'}`;
      const kinds = (f, m) => { const l = [[f, 'fish'], [m, 'meat']].filter(q => q[0] >= 0.05); return l.length ? l.map(q => `${ld(q[0])} of ${q[1]}`).join(' and ') : `${ld(f + m)} of fish and meat`; };
      const B = p.primBy || {}, by = a => (B[a] && B[a].catch) || 0, small = C.fish.won < 0.05 && C.meat.won < 0.05;
      const meatOf = C.meat.won >= 0.05 || small ? [by('hunting') > 0 ? 'its hunting' : null, by('herding') > 0 ? 'its herds' : null].filter(Boolean) : [];
      const whence = [(C.fish.won >= 0.05 || small) && by('fishing') > 0 ? 'fish from its fishing' : null, meatOf.length ? `meat from ${meatOf.join(' and ')}` : null].filter(Boolean).join(', ');
      out.push(el('p', { class: 'stats' }, [C.won >= 0.05 ? `Its catch is ${kinds(C.fish.won, C.meat.won)}${whence ? `: ${whence}` : ''}.` : null, C.toSmoke >= 0.05 ? `Its ${C.method === 'dry' ? 'drying racks' : 'smokehouse'} took ${kinds(C.fish.smoked, C.meat.smoked)}.` : null].filter(Boolean).join(' ')));
    }
    return sheetPart(['Its catch', unit()], el('div', {}, ...out));
  }
  // The milk of a place, for its sheet (T015), as its grain and its catch: what its herds gave (drunk fresh, to the
  // dairies, no taker), what its dairies made of what came for them, what its hands have of cheese and butter and of
  // milk fresh; the step that holds it back in red; its barns' room. Only where there is more to it than milk drunk
  // fresh. From the trade's own account (p.dairy).
  function dairyChain(E, p) {
    const C = p.dairy, at = k => p.rows.filter(r => r.k === k);
    if (!C || !(C.toDairy >= 0.05 || C.forDairy >= 0.05 || C.cheese.made >= 0.05 || C.cheese.got >= 0.05 || C.barn > 0 || at('dairy').length)) return null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [];
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, loads(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const arrow = () => box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
    let first = true;
    if (C.won >= 0.05) { step(C.won, 'milk from its herds', [[C.fresh, 'drunk fresh'], [C.toDairy, 'to dairies'], [C.unsold, 'no taker']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); first = false; }
    const rows = at('dairy');
    if (rows.length || C.forDairy >= 0.05) {
      const bad = rows.find(r => !ok(r)), name = buildingOf(p, 'dairy');
      if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
      if (!first) arrow();
      { const L = ledgerChain(E, p, 'dairy'), ci = cinsFor(L, 'dairy', 'cheese'); if (ci) box.append(ci); step(C.cheese.made, `cheese and butter from ${loads(C.forDairy)} milk`, rows.length ? `${cap1(name)}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad); wentOn(box, L, 'dairy', 'cheese'); }
      first = false;
    }
    const eat = C.cheese.got + C.drunk;
    if (eat >= 0.05) { if (!first) arrow(); step(eat, 'eaten here', [[C.cheese.got, 'cheese and butter'], [C.drunk, 'milk fresh']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); }
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    if (C.barn > 0) out.push(el('p', { class: 'stats' }, `Its ${buildingOf(p, 'barn')} has room for ${ldw(loads(C.barn))} of fodder, and shelter for the herds that eat it: room only, its herds graze as before.`));
    return sheetPart(['Its milk', unit()], el('div', {}, ...out));
  }
  // The timber of a place, for its sheet (T016), where a sawmill or a timber yard stands in it or its logs go to one:
  // what it won (used as it is, to sawmills, no taker), the boards its sawmills made of the logs that came for them, what
  // it has of boards and of timber for its own need and to burn; the step that holds it back in red; its yards' room.
  // From the trade's own account (p.saw).
  function timberChain(E, p) {
    const C = p.saw, at = k => p.rows.filter(r => r.k === k);
    if (!C) return null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [];
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, loads(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const arrow = () => box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
    let first = true;
    if (C.won >= 0.05) { step(C.won, 'timber won', [[C.used, 'used as it is'], [C.toSaw, 'to sawmills'], [C.unsold, 'no taker']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); first = false; }
    const rows = at('sawmill');
    if (rows.length || C.forSaw >= 0.05) {
      const bad = rows.find(r => !ok(r)), name = buildingOf(p, 'sawmill');
      if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
      if (!first) arrow();
      { const L = ledgerChain(E, p, 'saw'), ci = cinsFor(L, 'sawmill', 'boards'); if (ci) box.append(ci); step(C.boards.made, `boards from ${loads(C.forSaw)} timber`, rows.length ? `${cap1(name)}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad); wentOn(box, L, 'sawmill', 'boards'); }
      first = false;
    }
    const use = C.boards.got + C.had;
    if (use >= 0.05) { if (!first) arrow(); step(use, 'used here', [[C.boards.got, 'boards'], [C.had, 'timber']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); }
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    // (P006, under the switch prepared: and to its joiners and engine works, where they took some: p.saw.boards.crafts)
    if (C.boards.got >= 0.05) out.push(el('p', { class: 'stats' }, C.boards.crafts >= 0.05 ? `Boards build further than timber as it is: they go to what the place itself needs of timber, and ${loads(C.boards.crafts)} of them to its joiners and engine works, where a board spares the hewing; never to what its crafts burn.` : 'Boards build further than timber as it is: they go to what the place itself needs of timber, never to what its crafts burn.'));
    if (C.yard > 0) out.push(el('p', { class: 'stats' }, `Its ${buildingOf(p, 'timberyard')} has room for ${loads(C.yard)} loads to season: room only, as no season passes.`));
    return sheetPart(['Its timber', unit()], el('div', {}, ...out));
  }
  // The stone of a place, for its sheet (T017), as its timber: what it won (used as it is, to mason's yards, no taker),
  // the blocks its yards dressed of the rough stone that came for them, what it has of blocks and of stone for its own
  // need; the step that holds it back in red. From the trade's own account (p.mason).
  function stoneChain(E, p) {
    const C = p.mason, at = k => p.rows.filter(r => r.k === k);
    if (!C) return null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [];
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, loads(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const arrow = () => box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
    let first = true;
    if (C.won >= 0.05) { step(C.won, 'stone won', [[C.used, 'used as it is'], [C.toMason, 'to mason’s yards'], [C.unsold, 'no taker']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); first = false; }
    const rows = at('masonry');
    if (rows.length || C.forMason >= 0.05) {
      const bad = rows.find(r => !ok(r)), name = buildingOf(p, 'masonry');
      if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
      if (!first) arrow();
      { const L = ledgerChain(E, p, 'mason'), ci = cinsFor(L, 'masonry', 'blocks'); if (ci) box.append(ci); step(C.blocks.made, `dressed stone from ${loads(C.forMason)} raw stone`, rows.length ? `${cap1(name)}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad); wentOn(box, L, 'masonry', 'blocks'); }
      first = false;
    }
    const use = C.blocks.got + C.had;
    if (use >= 0.05) { if (!first) arrow(); step(use, 'used here', [[C.blocks.got, 'dressed'], [C.had, 'raw']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); }
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    if (C.blocks.got >= 0.05) out.push(el('p', { class: 'stats' }, 'Dressed stone builds further than raw stone: it goes to what the place itself needs of stone. Its walls are dry stone: no place makes mortar.'));
    return sheetPart(['Its stone', unit()], el('div', {}, ...out));
  }
  // A place's reserve ideals (T042): its nation's domestic policy's seasons, said once; then a line for each good it uses,
  // its ideal, the room (capacity) in seasons and loads and its outlook, in the report's words; then whether it would add
  // room, said once for the goods it holds of (since T052: it was said of every good). Never a stock: nothing is stored and
  // no season passes.
  const OUTLOOK = { short: 'short now', imports: 'constrained by imports', own: 'its own making covers it' };
  const RESERVE_PLAN = { enough: 'its room meets the ideal', needs: 'more room waits until its food and timber are met', room: 'it would add room, as far as its kind and its hands allow' };
  function reserveView(p) {
    const Pn = (economy().pol || new Map()).get(p.nation), D = Pn && Pn.D, R = Economy.reserveOf(p, D && D.reserve, D && D.name), gs = Object.keys(R.goods);
    if (!gs.length) return null;
    const s = v => `${fmtNum(v, 1)} season${Math.abs(v - 1) < 0.05 ? '' : 's'}`, who = D ? `${/^[aeiou]/.test(D.name) ? 'An' : 'A'} ${D.name} people` : 'Its people';
    const dl = el('dl', { class: 'raw', 'data-k': 'reserve' }), by = {};
    for (const g of gs) {
      const o = R.goods[g];
      dl.append(el('dt', {}, cap1(goodWord(g))), el('dd', { 'data-g': g }, `ideal ${s(o.seasons)} (${fmtNum(o.ideal, 1)} loads); capacity ${o.room >= 0.05 ? `${s(o.roomSeasons)} (room for ${fmtNum(o.room, 1)} loads)` : 'none'}; outlook: ${OUTLOOK[o.outlook]}`));
      (by[o.plan] || (by[o.plan] = [])).push(goodWord(g));
    }
    const plan = Object.keys(RESERVE_PLAN).filter(k => by[k]).map((k, i) => `${i ? 'for' : 'For'} ${by[k].length === gs.length ? 'all of them' : listed(by[k])}, ${RESERVE_PLAN[k]}`);
    return [el('p', { class: 'stats' }, `${who} would like room for ${s(R.pref)} of what a place uses, as an ideal: nothing is stored and no season passes, so what it goes short of now it still goes short of.`), dl, el('p', { class: 'stats' }, plan.join('; ') + '.')];
  }
  // The ore of a place, for its sheet (T018), as its stone: what it won (smelted as it is, to ore yards, no taker), the
  // prepared ore its yards sorted of the ore that came for them, what its furnaces had of prepared ore and of ore as it
  // is dug; the step that holds it back in red. From the trade's own account (p.oreyard).
  function oreChain(E, p) {
    const C = p.oreyard, at = k => p.rows.filter(r => r.k === k);
    if (!C) return null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [];
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, loads(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const arrow = () => box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
    let first = true;
    if (C.won >= 0.05) { step(C.won, 'ore won', [[C.used, 'smelted as it is'], [C.toYard, 'to ore yards'], [C.unsold, 'no taker']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); first = false; }
    const rows = at('oreyard');
    if (rows.length || C.forYard >= 0.05) {
      const bad = rows.find(r => !ok(r)), name = buildingOf(p, 'oreyard');
      if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
      if (!first) arrow();
      { const L = ledgerChain(E, p, 'iron'), ci = cinsFor(L, 'oreyard', 'prepared'); if (ci) box.append(ci); step(C.prepared.made, `prepared ore from ${loads(C.forYard)} ore`, rows.length ? `${cap1(name)}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad); wentOn(box, L, 'oreyard', 'prepared'); }
      first = false;
    }
    const use = C.prepared.got + C.had;
    if (use >= 0.05) { if (!first) arrow(); step(use, 'smelted here', [[C.prepared.got, 'prepared'], [C.had, 'as dug']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); }
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    // (P006, under the switch prepared: a furnace smelts prepared ore by its own recipe, and ore as it is dug at a loss)
    if (C.prepared.made + C.prepared.got >= 0.05) out.push(el('p', { class: 'stats' }, Economy.SW.prepared ? 'Prepared ore is ore without its waste rock, sorted at an ore yard: lighter a load, it goes about twice as far as ore as it is dug, and a furnace smelts it faster and with less ore. Ore as it is dug a furnace smelts at a loss, where no yard sorts for it.' : 'Prepared ore is ore without its waste rock: lighter a load, it goes about twice as far as ore as it is dug, and a furnace smelts it as ore.'));
    return sheetPart(['Its ore', unit()], el('div', {}, ...out));
  }
  // The wool of a place, for its sheet (T019), as its ore: what it won (used as it is, to spinning houses, no taker), the
  // yarn its spinning houses spun of the fleece that came for them, what it had of yarn and of wool for its looms and its
  // people; the step that holds it back in red. From the trade's own account (p.spin).
  function woolChain(E, p) {
    const C = p.spin, at = k => p.rows.filter(r => r.k === k);
    if (!C) return null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [];
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, loads(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const arrow = () => box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
    let first = true;
    if (C.won >= 0.05) { step(C.won, 'wool won', [[C.used, 'used as it is'], [C.toSpin, 'to spinning houses'], [C.unsold, 'no taker']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); first = false; }
    const rows = at('spinning');
    if (rows.length || C.forSpin >= 0.05) {
      const bad = rows.find(r => !ok(r)), name = buildingOf(p, 'spinning');
      if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
      if (!first) arrow();
      { const L = ledgerChain(E, p, 'spin'), ci = cinsFor(L, 'spinning', 'yarn'); if (ci) box.append(ci); step(C.yarn.made, `yarn from ${loads(C.forSpin)} wool`, rows.length ? `${cap1(name)}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad); wentOn(box, L, 'spinning', 'yarn'); }
      first = false;
    }
    const use = C.yarn.got + C.had;
    if (use >= 0.05) { if (!first) arrow(); step(use, 'used here', [[C.yarn.got, 'yarn'], [C.had, 'wool']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); }
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    if (C.yarn.made + C.yarn.got >= 0.05) out.push(el('p', { class: 'stats' }, `Yarn is spun wool: lighter a load, it goes more than twice as far as raw wool, and ${Economy.SW.weave ? 'a loom weaves it faster than the wool it spins itself' : 'a loom weaves it as wool'}. It is for weaving only: nobody wears it as it is.`));
    // (P003, under the switch weave: what its looms wove of yarn and of the wool they spun themselves, each at its rate, as
    // the trade has it: p.weave)
    const Wv = Economy.SW.weave ? p.weave : null, rate = x => String(Math.round(x * 10) / 10);
    if (Wv && Wv.cloth >= 0.05) out.push(el('p', { class: 'stats' }, Wv.fromWool < 0.05 ? `Its looms wove all their ${ldw(loads(Wv.cloth))} of cloth of yarn, ${ldw(rate(Wv.per.yarn))} a pair of hands.`
      : Wv.fromYarn < 0.05 ? `Its looms spun their own wool for all their ${ldw(loads(Wv.cloth))} of cloth, ${ldw(rate(Wv.per.wool))} a pair of hands: no yarn came to them.`
      : `Its looms wove ${loads(Wv.fromYarn)} of their ${ldw(loads(Wv.cloth))} of cloth of yarn, ${ldw(rate(Wv.per.yarn))} a pair of hands, and spun their own wool for the other ${loads(Wv.fromWool)}, ${rate(Wv.per.wool)} a pair of hands.`));
    return sheetPart(['Its wool', unit()], el('div', {}, ...out));
  }
  // The cloth of a place, for its sheet (T019): what its looms wove (used as it is, to tailors), the clothing its tailors cut
  // of the bolts that came for them, what it had of clothing and of cloth; the step that holds it back in red. From the
  // trade's own account (p.tailor).
  function clothChain(E, p) {
    const C = p.tailor, at = k => p.rows.filter(r => r.k === k), V = p.canvas;
    // (P004, under the switch tailor: the canvas its sails and tents take of its cloth, from the trade's account p.canvas;
    // shown where it has a cloth account or canvas alone)
    // (the sails of what keeps cloth for them: a harbour's wharves, a shipyard; a load or loads)
    const keeps = k => p.rows.some(r => r.k === k && r.keep && r.keep.cloth > 0), by = [keeps('wharf') ? 'wharves' : null, keeps('shipyard') ? 'shipyard' : null].filter(Boolean);
    const ld = q => `${loads(q)} ${loads(q) === '1' ? 'load' : 'loads'}`;
    const sails = `the sails of its ${by.length ? by.join(' and ') : 'ships'}`, tents = 'the tents of its camp';
    const canvas = V && V.sails + V.tents >= 0.05 ? el('p', { class: 'stats' }, `Of the cloth it wants, ${ld(V.sails + V.tents)} ${loads(V.sails + V.tents) === '1' ? 'is' : 'are'} canvas${V.sails >= 0.05 && V.tents >= 0.05 ? `: ${loads(V.sails)} for ${sails} and ${loads(V.tents)} for ${tents}` : `, for ${V.sails >= 0.05 ? sails : tents}`}${V.met < 0.995 ? `. It had ${Math.round(100 * V.met)}% of that cloth, and of its canvas with it` : ''}.`) : null;
    // (P008, under the switch accounts: looms that wove where no tailor's account is, their cloth with what they took; and looms
    // that stand idle, with how they stand: B2's review)
    if (!C && Economy.accountsOn() && p.crafts && ((p.crafts.cloth && p.crafts.cloth.made >= 0.05) || at('looms').length)) return craftSheet(E, p, 'Its cloth', [['spin', ['cloth']]], canvas ? [canvas] : []);
    if (!C) return canvas ? sheetPart(['Its cloth', unit()], el('div', {}, canvas)) : null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [];
    // (P011's review: a figure under 0.05 to two places, as craftSheet's, where the switch accounts gives the chain)
    const LC = ledgerChain(E, p, 'spin'), fig = LC ? boxFig : loads;
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, fig(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const arrow = () => box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
    let first = true;
    // (B2's review, under the switch accounts: looms that stand but wove nothing are shown, with how they stand)
    const lr = Economy.accountsOn() ? at('looms') : [], lbad = lr.find(r => !ok(r)), lname = lr.length ? buildingOf(p, 'looms') : '';
    if (lbad) held.push(`its ${lname} ${BuildNames.isMany(lname) ? 'are' : 'is'} ${rowState(p, lbad)[1]}`);
    // (P011's review, where the switch accounts gives the chain: what the looms wove split by the place's own use alone, kept as it
    // is and to its own tailors, the rest sent away (and to whom) and with no taker as wentOn says it: p.tailor's used as it is and
    // to tailors hold what went to other places as well. The looms' raw way marked, and every way each step can take said, as
    // craftSheet does. With the switch off, the words as before)
    const ls = LC ? LC.steps.find(s => s.step === 'work' && s.key === 'looms' && s.good === 'cloth') : null, O = p.formOut || {}, ways = [];
    const kept = LC ? [[O['cloth:hh'] ? O['cloth:hh'].own : 0, 'used here as it is'], [O.cloth ? O.cloth.own : 0, 'to its tailors']] : [[C.used, 'used as it is'], [C.toTailor, 'to tailors']];
    if (C.woven >= 0.05 || lr.length) { { const L = LC, ci = cinsFor(L, 'looms', 'cloth'); if (ci) box.append(ci); step(C.woven, 'cloth woven', [lr.length ? `${cap1(lname)}: ${lbad ? rowState(p, lbad)[1] : 'working'}` : null, rawMark(ls)].concat(kept.filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`)).filter(Boolean).join(' · '), !!lbad); wentOn(box, L, 'looms', 'cloth'); const w = waysOf(p, ls); if (w) ways.push(w); } first = false; }
    const rows = at('tailoring');
    if (rows.length || C.forTailor >= 0.05) {
      const bad = rows.find(r => !ok(r)), name = buildingOf(p, 'tailoring');
      if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
      if (!first) arrow();
      { const L = LC, ci = cinsFor(L, 'tailoring', 'clothing'); if (ci) box.append(ci); step(C.clothing.made, `clothing from ${loads(C.forTailor)} cloth`, rows.length ? `${cap1(name)}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad); wentOn(box, L, 'tailoring', 'clothing'); const w = waysOf(p, L ? L.steps.find(s => s.step === 'work' && s.key === 'tailoring' && s.good === 'clothing') : null); if (w) ways.push(w); }
      first = false;
    }
    const use = C.clothing.got + C.had;
    if (use >= 0.05) { if (!first) arrow(); step(use, 'used here', [[C.clothing.got, 'clothing'], [C.had, 'cloth']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); }
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    if (ways.length) out.push(el('p', { class: 'stats' }, `The ways each step can take: ${ways.join('; ')}.`));
    if (C.clothing.made + C.clothing.got >= 0.05) out.push(el('p', { class: 'stats' }, Economy.SW.prepared ? `Clothing is cloth cut and sewn to wear longer: it goes to what the place itself needs of cloth, and to dye works, which dye it into fine wares${(C.clothing.dye || 0) >= 0.05 ? `: ${loads(C.clothing.dye)} of what came here went to its own` : ''}. Clothing goes to no other craft.` : 'Clothing is cloth cut and sewn to wear longer: it goes to what the place itself needs of cloth, never to its crafts. No place dyes its cloth: it is worn and worked undyed.'));
    // (P004, under the switch tailor: the clothing of a people that dresses its own way, from the trade's account p.tailor.dress;
    // and its people's need of cloth, as many times as they wear: Economy.DRESS)
    const D = C.dress, way = { northern: 'heavy woollen cloaks lined with wool', tropical: 'light mantles and wraps', mountain: 'hooded coats of leather and heavy cloth', infernal: 'heatcloaks with layered leather linings' }, lw = g => goodWord(g);
    if (D && C.clothing.made >= 0.05) {
      const L = D.lining, made = C.clothing.made, common = Economy.LEVEL[p.level] && Economy.LEVEL[p.level].works.clothing ? Economy.LEVEL[p.level].works.clothing.in.cloth : null;
      out.push(el('p', { class: 'stats' }, L ? `Its tailors cut its people's own clothing, ${way[D.people]}: ${D.lined >= 0.05 ? `${loads(D.lined)} of their ${ld(made)} lined, with ${ld(L.used)} of ${lw(L.good)}, which spared ${ld(L.spared)} of cloth${made - D.lined >= 0.05 ? `; the rest they cut as common clothing, for want of ${lw(L.good)}` : ''}` : `none of it lined, for want of ${lw(L.good)}: they cut common clothing`}.`
        : `Its tailors cut its people's own clothing, ${way[D.people]}, of ${p.works.clothing.in.cloth} cloth a load${common ? ` where common clothing takes ${common}` : ''}.`));
    }
    const dn = Economy.SW.tailor && Economy.DRESS && p.src && Economy.DRESS[p.src.culture] ? Economy.DRESS[p.src.culture].need : 1;
    if (dn !== 1) out.push(el('p', { class: 'stats' }, `Its people wear ${dn > 1 ? `a quarter more cloth than most: ${way[p.src.culture]} against the cold` : `half the cloth most do: ${way[p.src.culture]}`}.`));
    if (canvas) out.push(canvas);
    return sheetPart(['Its cloth', unit()], el('div', {}, ...out));
  }
  // The hides of a place, for its sheet (T020): what it won of wool and hides (used as it is, fleece to spinning houses,
  // hides to tanneries, no taker), the leather goods its tanneries made of the hides that came for them, and what it had
  // of them; the step that holds it back in red. From the trade's own account (p.tan).
  function hideChain(E, p) {
    const C = p.tan, at = k => p.rows.filter(r => r.k === k);
    if (!C) return null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [];
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, loads(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const arrow = () => box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '→'));
    let first = true;
    // (since P002, with the trade's switch fibres on, hides are a good of their own: no fleece among them)
    const fib = !!Economy.SW.fibres;
    if (C.won >= 0.05) { step(C.won, fib ? 'hides won' : 'wool and hides won', [[C.used, 'used as it is'], [fib ? 0 : p.spin ? p.spin.toSpin : 0, 'fleece to spinning houses'], [C.toTan, fib ? 'to tanneries and scriptoria' : 'hides to tanneries'], [C.unsold, 'no taker']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); first = false; }
    const rows = at('tannery');
    if (rows.length || C.forTan >= 0.05) {
      const bad = rows.find(r => !ok(r)), name = buildingOf(p, 'tannery');
      if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
      if (!first) arrow();
      { const L = ledgerChain(E, p, 'tan'), ci = cinsFor(L, 'tannery', 'leather'); if (ci) box.append(ci); step(C.leather.made, `leather goods from ${loads(C.forTan)} hides`, rows.length ? `${cap1(name)}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad); wentOn(box, L, 'tannery', 'leather'); }
      first = false;
    }
    // (P004, under the switch tailor: the leather its tailors lined its people's clothing with, apart from its fine wares)
    // (P005, under the switch fittings: and the leather its armourers strapped its arms with)
    const lin = C.leather.lining || 0, sts = C.leather.straps || 0;
    if (lin >= 0.05 || sts >= 0.05) { if (!first) arrow(); step(C.leather.got + lin + sts, 'used here', [[C.leather.got, 'as fine wares'], [lin, 'lining its tailors’ clothing'], [sts, 'straps and scabbards for its arms']].filter(q => q[0] >= 0.05).map(q => `${loads(q[0])} ${q[1]}`).join(' · ')); }
    else if (C.leather.got >= 0.05) { if (!first) arrow(); step(C.leather.got, 'used here', 'as fine wares'); }
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    if (C.leather.made + C.leather.got + lin + sts >= 0.05) out.push(el('p', { class: 'stats' }, `Leather goods are fine wares: hides cured with bark in running water, then cut and stitched. They go to what a place itself needs of fine wares, first where it can have them${lin >= 0.05 ? ', and its tailors line its people’s clothing with them' : ''}${sts >= 0.05 ? `${lin >= 0.05 ? ';' : ','} its armourers make straps and scabbards of them, and make a quarter more arms a pair of hands for it` : ''}. A tannery is kept from the drinking water: a well does not serve it.`));
    return sheetPart(['Its hides', unit()], el('div', {}, ...out));
  }
  // The tools of a place, for its sheet (T021), where a repair shop stands: what it mended, of what iron for parts, and
  // the new tools the place had; the repair shop's state, in red where it holds the place back. From the trade's own
  // account (p.repair).
  function toolChain(E, p) {
    const C = p.repair;
    if (!C) return null;
    const ok = r => ['ok', 'cap'].includes((r.why || 'ok').split(':')[0]);
    const box = el('div', { class: 'chainview' }), held = [], rows = p.rows.filter(r => r.k === 'repairs');
    const step = (q, word, sub, bad) => { box.append(el('span', { class: 'cstep' + (bad ? ' held' : '') }, el('b', {}, loads(q)), el('small', {}, word), sub ? el('small', { class: 'cs' }, sub) : null)); };
    const bad = rows.find(r => !ok(r)), name = buildingOf(p, 'repairs');
    if (bad) held.push(`its ${name} is ${rowState(p, bad)[1]}`);
    const g = C.good || 'tools';
    step(C.mended, `${g === 'arms' ? 'arms refitted' : g === 'engines' ? 'engines serviced' : 'tools mended'}, of ${loads(C.parts)} ${g === 'engines' ? 'tools and iron' : 'iron'}`, rows.length ? `${cap1(name)}: ${bad ? rowState(p, bad)[1] : 'working'}` : null, !!bad);
    box.append(el('span', { class: 'arr', 'aria-hidden': 'true' }, '+'));
    step(p.got[g] || 0, `new ${g} had`, `of ${loads(p.wants[g] || 0)} it wants`);
    const out = [box];
    if (held.length) out.push(el('p', { class: 'stats short' }, `Held back: ${listed(held)}.`));
    out.push(el('p', { class: 'stats' }, g === 'engines' ? `Its repair shop services no more than ${Math.round(Economy.REPAIR.share * 100)}% of what the place needs of engines (${ldw(loads(C.most))} a season); what it services, the place needs no more new. Serviced engines are not new engines: no engine works made them.` : g === 'arms' ? `Its repair shop refits no more than ${Math.round(Economy.REPAIR.share * 100)}% of what the garrison needs of arms (${ldw(loads(C.most))} a season); what it refits, the place needs no more new. Refitted arms are not new arms: no armoury made them, and none is stored.` : `Its repair shop mends no more than ${Math.round(Economy.REPAIR.share * 100)}% of what the place needs of tools (${ldw(loads(C.most))} a season); what it mends, the place needs no more new. Mended tools are not new tools: no smithy made them.`));
    return sheetPart([g === 'arms' ? 'Its arms' : g === 'engines' ? 'Its engines' : 'Its tools', unit()], el('div', {}, ...out));
  }
  // A place's machinery, for its sheet (T024), where its people build engines: what drives it (water wheels, sails, or
  // nothing), what it wears of engines a season, and what its own engine works make: running and making are apart.
  function machineChain(E, p) {
    const M = p.engines;
    if (!M || !(M.running >= 0.005 || M.made >= 0.005 || M.power === 'none')) return null;
    const drive = M.power === 'water' ? 'Its machinery runs on water wheels, on a stream within its reach' : M.power === 'wind' ? 'Its machinery runs on the wind, by its harbour' : 'Its machinery stands: no stream runs within its reach and it has no harbour, so nothing drives it';
    const lines = [el('p', { class: 'stats' }, `${drive}. ${M.running >= 0.005 ? `It wears ${ldw(loads(M.running))} of engines a season to keep it running.` : 'It needs no engines to keep it running.'}`)];
    if (M.made >= 0.005) lines.push(el('p', { class: 'stats' }, `Its engine works make ${ldw(loads(M.made))} of engines a season${M.power === 'none' ? ', for others: making needs no motive power, running does' : ''}.`));
    return sheetPart(['Its machinery', unit()], el('div', {}, ...lines));
  }
  // A place's defences, for its sheet (T025), where a gate, fighting works or a lookout stand: how much of what plunderers
  // would take they keep from them, and what its perimeter is built of and keeps.
  function defenceChain(E, p) {
    const works = p.rows.filter(r => Economy.DEFENCE.keys.includes(r.k));
    if (!works.length) return null;
    const per = p.rows.find(r => r.k === 'walls' || r.k === 'palisade' || r.k === 'ramparts'), lines = [];
    lines.push(el('p', { class: 'stats' }, `${cap1(listed(works.map(r => `its ${buildingOf(p, r.k, r.lv)} (level ${r.lv}${r.n > 1 ? ' ×' + r.n : ''})`)))} guard it: ${Math.round((p.guard || 0) * 100)}% of what plunderers would take is kept from them${p.guard >= Economy.DEFENCE.most - 1e-9 ? ', as much as defences keep' : ''}.`));
    if (per && per.keep) { const k = Object.keys(per.keep).filter(g => per.keep[g] >= 0.005); if (k.length) lines.push(el('p', { class: 'stats' }, `Its ${buildingOf(p, per.k, per.lv)} keeps ${listed(k.map(g => `${loads(per.keep[g])} of ${goodWord(g)}`))} a season.`)); }
    if (works.some(r => r.staffed < 0.9)) lines.push(el('p', { class: 'stats short' }, 'Held back: some of its works are short of hands, and guard that much less.'));
    return sheetPart(['Its defences', unit()], el('div', {}, ...lines));
  }
  // A garrison's readiness, for its sheet (T026): plainly, share by share, what it has of what it needs to serve. No
  // score of them all, and no battle reckoned.
  // A place's services, for its sheet (T027), where a warehouse or a freight yard stands: what passes through its market,
  // its warehouses' room against that, how much further its freight yard carries what leaves it.
  function serviceChain(E, p) {
    const S = p.services;
    if (!S || !(S.room > 0 || S.freight > 1 || S.governs)) return null;
    const box = el('div', { class: 'chainview' }), big = S.room > 2 * Math.max(0.5, S.through);
    box.append(el('span', { class: 'cstep' }, el('b', {}, loads(S.through)), el('small', {}, 'pass through it a season')));
    if (S.room > 0) box.append(el('span', { class: 'cstep' + (big ? ' held' : '') }, el('b', {}, loads(S.room)), el('small', {}, 'loads of room in its warehouses')));
    if (S.freight > 1) box.append(el('span', { class: 'cstep' }, el('b', {}, Math.round((S.freight - 1) * 100) + '%'), el('small', {}, 'further, what leaves it')));
    if (S.governs) box.append(el('span', { class: 'cstep' }, el('b', {}, String(S.governs.places)), el('small', {}, S.governs.places === 1 ? 'place on its court’s rolls' : 'places on its court’s rolls')));
    const say = [];
    if (S.room > 0) say.push(`A warehouse is room only: it makes nothing and stores nothing as the seasons go${big ? '; this one is far bigger than its trade' : ''}.`);
    if (S.freight > 1) say.push('A freight yard’s carts carry what leaves the place further.');
    if (S.governs) say.push(`Its court keeps the rolls of ${S.governs.places === 1 ? 'its own place alone' : S.governs.places + ' places of its people'}, ${hands(S.governs.hands)} hands in all; no dues are reckoned.`);
    return sheetPart(['Its services', unit()], el('div', {}, box, el('p', { class: 'stats' }, say.join(' '))));
  }
  // A place's shipyard, for its sheet (T028): the boats of its fishers it keeps, the loads by sea it refits ships for
  // (a boat yard and above), the hulls it lays down (a shipyard and above).
  function shipChain(E, p) {
    const S = p.ships;
    if (!S) return null;
    const box = el('div', { class: 'chainview' });
    box.append(el('span', { class: 'cstep' }, el('b', {}, hands(S.boats)), el('small', {}, `of ${hands(S.fishers)} fishers' boats mended`)));
    if (S.scale >= 3) box.append(el('span', { class: 'cstep' }, el('b', {}, loads(S.ships)), el('small', {}, `of ${ldw(loads(S.bySea))} by sea, their ships refitted`)));
    if (S.scale >= 4) box.append(el('span', { class: 'cstep' + (S.stuff < 0.9 ? ' held' : '') }, el('b', {}, fmtNum(S.hulls, 1)), el('small', {}, 'hulls laid down a season')));
    return sheetPart(['Its shipyard', unit()], el('div', {}, box, el('p', { class: 'stats' }, `${cap1(buildingOf(p, 'shipyard', S.scale))}, level ${S.scale} of 5. Levels 1 and 2 mend boats; level 3 refits ships too; levels 4 and 5 build them besides, of timber, canvas and fittings. A fishing wharf keeps its own boats.`)));
  }
  // A place's institutions and public services, for its sheet (T029), where one is set by hand: the hands its cells
  // house, the rites kept, the accounts kept of what passes through, the hands cared for, drained for and watched over.
  function careChain(E, p) {
    const C = p.care;
    if (!C || !p.rows.some(r => Economy.CARE.keys.includes(r.k) && r.e != null)) return null;
    const box = el('div', { class: 'chainview' }), has = k => p.rows.some(r => r.k === k), step = (v, txt, held) => box.append(el('span', { class: 'cstep' + (held ? ' held' : '') }, el('b', {}, v), el('small', {}, txt)));
    if (C.lodged > 0) step(hands(C.lodged), 'novices and pilgrims housed');
    if (has('sanctuary')) step(hands(C.rites), `of ${hands(C.hands)} hands, rites kept`);
    if (has('archive')) step(loads(C.records), `of ${ldw(loads(C.through))}, accounts kept`);
    if (has('infirmary')) step(hands(C.cared), `of ${hands(C.hands)} hands cared for`, C.dry.includes('infirmary'));
    if (has('drains')) step(hands(C.drained), `of ${hands(C.hands)} hands, waste drained`);
    if (has('firewatch')) step(hands(C.watched), `of ${hands(C.hands)} hands' homes watched`, C.dry.includes('firewatch'));
    return sheetPart(['Its care', unit()], el('div', {}, box, el('p', { class: 'stats' }, `Each serves as far as it is manned and as far as what it keeps came${C.dry.length ? '; without water an infirmary and a fire watch stand dry' : ''}. No disease, no fire and no blessing are reckoned: where none stands, its households do without, as they always have.`)));
  }
  function readyChain(E, p) {
    const Q = p.ready;
    if (!Q) return null;
    const pc = x => Math.round(Math.max(0, Math.min(1, x || 0)) * 100) + '%', items = [['housed', `${hands(Q.hands)} hands`], ['fed', pc(Q.fed)], ['armed', pc(Q.armed)], ['trained', pc(Q.trained)], ['mounted', pc(Q.mounted)]];
    if (Q.command > 0) items.push(['commanded', `level ${fmtNum(Q.command, 1)}`]);
    if (Q.arsenal > 0) items.push(['arsenal', `room for ${loads(Q.arsenal)}`]);
    if (Q.siege > 0) items.push(['siege works', `${fmtNum(Q.siege, 1)} levels at work`]);
    const box = el('div', { class: 'chainview' });
    for (const [word, v] of items) box.append(el('span', { class: 'cstep' + ((word === 'fed' || word === 'armed') && /%$/.test(v) && parseFloat(v) < 90 ? ' held' : '') }, el('b', {}, v), el('small', {}, word)));
    return sheetPart(['Its readiness', unit()], el('div', {}, box, el('p', { class: 'stats' }, 'What it has of what it needs to serve, each for itself: no score of them all, and no battle is reckoned. Trained and mounted go by its training grounds and stables, as far as they are manned and their arms and fodder come.')));
  }
  function summaryOfPlace(o, p, parts = false) {
    const E = economy(), Z = placeSummary(E, p), who = peopleAt(o.x, o.y);
    const culture = who ? (Names.CULTURES.find(c => c[0] === who.culture) || [0, who.culture])[1].replace(/ \(.*/, '') : 'in no nation';
    const head = placeHead(o, [culture, p.level, p.set === 'none' ? 'keeps to itself' : Array.isArray(o.buildings) ? 'buildings by hand' : 'builds for itself']);
    // (three shortages at most, the costliest first; the rest named after them)
    const needs = Z.short.length ? el('div', { class: 'needs' }, ...Z.short.map(s => shortLine(s.g, `Short of ${goodWord(s.g)}: ${nLoads(s.q)}`, s.why + '.')),
      Z.more.length ? el('div', { class: 'more' }, `Also short of ${listed(Z.more.map(s => `${goodWord(s.g)} (${nLoads(s.q)})`))}.`) : null) : el('p', { class: 'stats fine' }, p.cut ? 'Nothing reaches it, and it sends nothing away.' : 'It goes short of nothing.');
    // (what of its need it has of its own making and what from others: all it has, less what came in)
    const goods = Z.goods.length ? sheetPart(['Its goods', unit()], goodsChart(Z.goods.map(q => { const inn = Math.min(q.inn, q.got); return { g: q.g, need: q.need, had: q.got, own: Math.max(0, q.got - inn), inn, short: q.short, made: q.made, kept: Math.max(0, q.made - q.out - q.spare), out: q.out, spare: q.spare }; }),
      { need: 'Needed', made: 'Made', own: 'its own making', inn: 'from others', kept: 'kept', out: 'sent away', outShort: 'out' })) : null;
    // (whom it trades with: place by place, all its goods together; what is taken by force marked before the name)
    const flows = to => byPartner(goodsAll().flatMap(g => ((to ? p.to : p.from)[g] || []).map(t => [g, t.i, t.q, t.f])));
    const chip = to => r => { const q = E.nodes[r.key]; return el('button', { class: 'chip' + (r.force ? ' force' : ''), onclick: () => goTo({ type: 'city', id: q.id }), title: `${to ? 'It sends' : 'It has'} ${nLoads(r.q)} a season ${to ? 'to' : 'from'} ${q.name}${forceWords(r.force)} — select that place` }, `${to ? '→' : '←'} ${forceMarks(r.force)}${q.name}`); };
    const from = flows(false), to = flows(true);
    const trade = sheetPart(['Whom it trades with', unit()], from.length || to.length ? partnersChart([['It has goods from', from, chip(false)], ['Its goods go to', to, chip(true)]]) : el('p', { class: 'stats fine' }, p.cut ? 'Nothing reaches it.' : 'It trades with no other place.'));
    let exact = null;
    if (Z.goods.length) {
      const led = el('div', { class: 'ledger six' }, el('span', { class: 'h n' }, 'a season'), el('span', { class: 'h' }, 'makes'), el('span', { class: 'h' }, 'needs'), el('span', { class: 'h' }, 'in'), el('span', { class: 'h' }, 'out'), el('span', { class: 'h' }, 'short'));
      const n = v => (v >= 0.05 ? loads(v) : '—');
      for (const q of Z.goods) led.append(el('span', { class: 'n' }, el('i', { class: 'dot', style: `--c:${GOOD_COLOR[q.g]}` }), goodName(q.g)), el('span', {}, n(q.made)), el('span', {}, q.need >= 0.05 ? loads(q.need) : 'not needed'), el('span', {}, n(q.inn)), el('span', {}, n(q.out)), el('span', { class: q.short >= 0.05 ? 'short' : '' }, n(q.short)));
      exact = fold('exact:place', 'Exact figures, a season', led);
    }
    // (P008, under the switch accounts: the crafts' own sheets, after the others: the bloomery, the forges, the fine wares and the
    // scriptorium, gems, dyes and pottery)
    const crafts = () => [craftSheet(E, p, 'Its iron', [['iron', ['iron']]]), craftSheet(E, p, 'Its forges', [['forge', ['tools', 'arms', 'engines']]]), craftSheet(E, p, 'Its fine wares', [['wares', ['wares', 'woodwork']], ['tan', ['manuscripts']]]),
      craftSheet(E, p, 'Its gems', [['gems', ['gems', 'jewellery']]]), craftSheet(E, p, 'Its dyes', [['dyes', ['dyestuff', 'fineclothing']]]), craftSheet(E, p, 'Its pottery', [['pottery', ['pottery']]])];
    // (in parts, for the Trade window: T048)
    if (parts) return { head, needs, short: Z.short, unbuilt: unbuiltLine(o, p), hands: sheetPart(['Its working hands'], handsChart([p])), goods, trade, exact,
      chains: [grainChain(E, p), catchChain(E, p), dairyChain(E, p), timberChain(E, p), stoneChain(E, p), oreChain(E, p), woolChain(E, p), clothChain(E, p), hideChain(E, p), toolChain(E, p), machineChain(E, p), defenceChain(E, p), readyChain(E, p), serviceChain(E, p), shipChain(E, p), careChain(E, p)].concat(crafts()).filter(Boolean).map(groupIns) };
    return [sheet(head, needs, unbuiltLine(o, p), sheetPart(null, handsChart([p])), goods, ...[grainChain(E, p), catchChain(E, p), dairyChain(E, p), timberChain(E, p), stoneChain(E, p), oreChain(E, p), woolChain(E, p), clothChain(E, p), hideChain(E, p), toolChain(E, p), machineChain(E, p), defenceChain(E, p), readyChain(E, p), serviceChain(E, p), shipChain(E, p), careChain(E, p), ...crafts()].map(groupIns), trade, exact)];
  }
  // Where no good is short by more than a fiftieth of what is needed of it, and yet places go short, as their own sheets
  // say (p.lack, as placeSummary counts it): how many go short, of what and how little; not "nothing" (repair
  // T053.R04). lead: the sheet's words for it; places: its places; goods: its goods; gap: what is short of a good in
  // all; met: the share of what is needed of it that is met.
  function littleShort(lead, places, goods, gap, met) {
    const lacks = (p, g) => !!p.lack[g] && p.lack[g].q >= 0.05, low = goods.filter(g => places.some(p => lacks(p, g)));
    if (!low.length) return null;
    const n = places.filter(p => low.some(g => lacks(p, g))).length, pc = Math.floor(100 * Math.min(...low.map(met)));
    return el('p', { class: 'stats short', 'data-k': 'little-short' }, `${lead} little: ${n === 1 ? 'one' : n} of its ${places.length} places ${n === 1 ? 'goes' : 'go'} short of ${listed(low.map(g => `${goodWord(g)} (${nLoads(gap(g))})`))}; ${pc}% or more of what is needed of ${low.length === 1 ? 'it' : 'each'} is met.`);
  }
  // The first thing the Trade tab says of a nation, on a sheet: what its places go short of (as its rows below have
  // it: more than a fiftieth of the need; where none is, how little: littleShort), how their hands are at work, every
  // good they make or need, with what comes from abroad and goes there, and whom it trades with; the exact table in
  // a foldout. From the trade's own sums of the nation (E.nations).
  function summaryOfNation(r) {
    const E = economy(), N = E.nations.get(r.id), mine = E.nodes.filter(p => p.nation === r.id);
    const culture = r.culture ? (Names.CULTURES.find(c => c[0] === r.culture) || [0, r.culture])[1].replace(/ \(.*/, '') : null;
    // (headed by its capital as the map draws it)
    const seat = r.capital != null ? S.cities.find(c => c.id === r.capital && c.cls !== 'ruins') : null;
    const head = sheetHead(seat ? placePicture(seat) : null, r.name, [culture, r.adv, `${mine.length} ${mine.length === 1 ? 'place' : 'places'}`, seat && seat.name ? 'capital ' + seat.name : null]);
    if (!N) return [sheet(head, el('p', { class: 'stats fine' }, 'It has no settlements yet to trade.'))];
    const sum = M => [...(M || [])].reduce((a, q) => a + q[1], 0), gap = g => Math.max(0, (N.need[g] || 0) - (N.got[g] || 0)), isShort = g => gap(g) > 0.05 + (N.need[g] || 0) * 0.02;
    const goods = Economy.ORDER.filter(g => N.made[g] >= 0.05 || N.need[g] >= 0.05);
    // (the costliest three, each with how many of its places go short of it)
    const short = goods.filter(isShort).sort((a, b) => gap(b) * Economy.GOODS[b].worth - gap(a) * Economy.GOODS[a].worth || Economy.ORDER.indexOf(a) - Economy.ORDER.indexOf(b));
    const lacking = g => mine.filter(p => p.lack[g] && p.lack[g].q >= 0.05).length;
    const needs = short.length ? el('div', { class: 'needs' }, ...short.slice(0, 3).map(g => shortLine(g, `Short of ${goodWord(g)}: ${nLoads(gap(g))}`, `${lacking(g) === 1 ? 'one' : lacking(g)} of its ${mine.length} places ${lacking(g) === 1 ? 'goes' : 'go'} short; ${Math.round(100 * (N.got[g] || 0) / N.need[g])}% of what they need is met.`)),
      short.length > 3 ? el('div', { class: 'more' }, `Also short of ${listed(short.slice(3).map(g => `${goodWord(g)} (${nLoads(gap(g))})`))}.`) : null) : littleShort('Its places go short of', mine, goods, gap, g => (N.got[g] || 0) / N.need[g]) || el('p', { class: 'stats fine' }, 'Its places go short of nothing.');
    // (from abroad: bought, or taken by force; gone abroad: sold, or taken from it by force; no taker: what its
    // places win and nobody takes)
    const left = g => mine.reduce((a, p) => a + (p.left[g] || 0), 0), inOf = g => sum(N.buys[g]) + sum(N.takes[g]), outOf = g => sum(N.sells[g]) + sum(N.loses[g]);
    const chart = goods.length ? sheetPart(['Its goods', unit()], goodsChart(goods.map(g => { const had = N.got[g] || 0, inn = Math.min(had, inOf(g)), made = N.made[g] || 0, out = outOf(g), spare = left(g); return { g, need: N.need[g] || 0, had, own: Math.max(0, had - inn), inn, short: isShort(g) ? gap(g) : 0, made, kept: Math.max(0, made - out - spare), out, spare }; }),
      { need: 'Needed by its places', made: 'Made', own: 'of its own', inn: 'from abroad', kept: 'kept at home', out: 'gone abroad', outShort: 'abroad' })) : null;
    // (whom it trades with: nation by nation, from the trade's own deliveries across its borders, each marked where
    // any of it was taken by force, and how: plunder or tribute)
    const P0 = E.nodes, from = [], to = [];
    for (const t of E.trades) { const a = P0[t.from].nation, b = P0[t.to].nation; if (a === b) continue; if (b === r.id) from.push([t.g, a, t.q, t.f]); else if (a === r.id) to.push([t.g, b, t.q, t.f]); }
    const F = byPartner(from).filter(q => regionById(q.key)), T = byPartner(to).filter(q => regionById(q.key));
    const chip = q => { const n = regionById(q.key); return el('button', { class: 'chip' + (q.force ? ' force' : ''), title: `${n.name}: ${nLoads(q.q)} a season${forceWords(q.force)} — show it on the map`, onclick: () => goTo({ type: 'region', id: n.id }) }, `${forceMarks(q.force)}⚑ ${n.name}`); };
    const trade = sheetPart(['Whom it trades with', unit()], F.length || T.length ? partnersChart([['It has goods from', F, chip], ['Its goods go to', T, chip]]) : el('p', { class: 'stats fine' }, 'It trades with no other nation.'));
    let exact = null;
    if (goods.length) {
      // (in and out: all that crosses its borders, as on the sheet; each good below says what was bought or sold
      // and what was taken by force)
      const n = v => (v >= 0.05 ? loads(v) : '—'), led = el('div', { class: 'ledger six' }, el('span', { class: 'h n' }, 'a season'), el('span', { class: 'h' }, 'makes'), el('span', { class: 'h' }, 'needs'), el('span', { class: 'h' }, 'in'), el('span', { class: 'h' }, 'out'), el('span', { class: 'h' }, 'short'));
      for (const g of goods) led.append(el('span', { class: 'n' }, el('i', { class: 'dot', style: `--c:${GOOD_COLOR[g]}` }), goodName(g)), el('span', {}, n(N.made[g] || 0)), el('span', {}, N.need[g] >= 0.05 ? loads(N.need[g]) : 'not needed'), el('span', {}, n(inOf(g))), el('span', {}, n(outOf(g))), el('span', { class: isShort(g) ? 'short' : '' }, isShort(g) ? loads(gap(g)) : '—'));
      exact = fold('exact:nation', 'Exact figures, a season', led, el('p', { class: 'stats' }, 'In and out: what crosses its borders, bought and sold or taken by force. Each good below says from whom and how.'));
    }
    return [sheet(head, needs, sheetPart(null, handsChart(mine, true)), chart, trade, exact)];
  }
  // What a road carries, good by good, as bars; the exact table in a foldout (the trade's own sums of the road:
  // E.roads).
  function summaryOfRoad(r) {
    const q = economy().roads.get(r.id), goods = q ? Object.keys(q.goods).filter(g => q.goods[g] >= 0.05).sort((a, b) => q.goods[b] - q.goods[a] || Economy.ORDER.indexOf(a) - Economy.ORDER.indexOf(b)) : [];
    if (!goods.length) return [];
    const led = el('div', { class: 'ledger two' }, el('span', { class: 'h n' }, 'a season'), el('span', { class: 'h' }, 'carried'));
    for (const g of goods) led.append(el('span', { class: 'n' }, el('i', { class: 'dot', style: `--c:${GOOD_COLOR[g]}` }), goodName(g)), el('span', {}, loads(q.goods[g])));
    return [sheetPart(['What it carries', unit()], amountChart(goods.map(g => [g, q.goods[g]]), 'carried a season')), fold('exact:road', 'Exact figures, a season', led)];
  }
  // ----- the Trade window (T048) -----
  // After the reference of 15 October (references/trade-ledger: design-notes.md): a place's trade as one window, its head,
  // a strip of views and a pane for each, graphics first and exact figures in the ledger; Mapster's own bar graph of goods
  // kept in place of the reference's goods cards (the user's wish). tradeView: the view shown, kept as the panel is drawn
  // again and from place to place. Nothing here reckons the trade: every figure is the trade's own.
  let tradeView = 'overview';
  // (the ledger's table and the routes' goods open the first time they are shown; closed by hand, they stay closed)
  const foldOnce = new Set(), openOnce = k => { if (!foldOnce.has(k)) { foldOnce.add(k); foldOpen.add(k); } };
  const TRADE_VIEWS = [['overview', 'Overview'], ['buildings', 'Buildings'], ['chains', 'Chains'], ['routes', 'Routes'], ['ledger', 'Ledger']];
  // A ring of a share: drawn round from the top, as much of it as is met (frac 0 to 1), its words under it.
  function ring(frac, label, sub, color, k) {
    const r = 22, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac || 0));
    return el('div', { class: 'gauge', 'data-k': k, 'data-v': f.toFixed(4) }, el('span', { class: 'ring', role: 'img', 'aria-label': label + ': ' + sub, title: label + ': ' + sub, html: `<svg viewBox="0 0 56 56" width="56" height="56" aria-hidden="true"><circle cx="28" cy="28" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".16" stroke-width="6"/><circle cx="28" cy="28" r="${r}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 28 28)"/></svg>` }), el('b', {}, label), el('small', {}, sub));
  }
  // The season at a glance: its food, its timber (its fuel among it) and its hands at work, as the trade has them. A good
  // it does not need is said so; hands without work are no shortage.
  function seasonGauges(p) {
    const met = g => { const w = p.wants[g] || 0; return w >= 0.05 ? (p.got[g] || 0) / w : null; }, OK = HAND_C.land;
    const one = (g, label, k) => { const f = met(g); return f == null ? ring(0, label, 'not needed', OK, k) : ring(f, label, f >= 0.98 ? 'all it needs' : `${Math.round(f * 100)}% of its need`, f >= 0.98 ? OK : SHORT_C, k); };
    const work = p.pop > 0 ? p.atWork / p.pop : 0;
    return sheetPart(['The season at a glance', unit('as the trade has it')], el('div', { class: 'gauges' }, one('food', 'Food', 'food'), one('timber', 'Timber and fuel', 'timber'),
      ring(work, 'Hands at work', `${loads(p.atWork)} of ${loads(p.pop)}`, HAND_C.craft, 'hands')));
  }
  // Its local works: the buildings with the most hands at work (four at most), each with its level against its cap and
  // how it stands; all of them in the buildings view.
  function localWorks(p) {
    const busy = p.rows.filter(r => (r.crew || 0) > 0 && r.n > 0).sort((a, b) => b.n * b.crew - a.n * a.crew || (b.made || 0) - (a.made || 0) || a.k.localeCompare(b.k)).slice(0, 4);
    if (!busy.length) return null;
    const list = el('div', { class: 'works' }, ...busy.map(r => { const cap = Math.max(1, Economy.capOf(r.k, p.cls)); return el('div', { class: 'work', 'data-k': r.k, 'data-lv': String(r.lv) }, el('b', {}, cap1(buildingOf(p, r.k, r.lv)) + (r.n > 1 ? ` ×${r.n}` : '')), pips(r.lv, cap, `level ${r.lv} of ${cap}`), el('small', {}, rowState(p, r)[1])); }));
    return sheetPart(['Its local works', el('button', { class: 'tlink', 'data-goto-view': 'buildings', title: 'Shows all its buildings' }, 'all buildings')], list);
  }
  // Where it lies, above its name: its nation and province, each a link that shows it on the map (as the side panel's).
  function placeCrumbs(o) {
    const R = regionsAt(o.x, o.y), go = r => el('button', { class: 'crumb', title: `Selects ${r.name} and shows it on the map`, onclick: () => goTo({ type: 'region', id: r.id }) }, r.name);
    const parts = [R.nation, R.province].filter(r => r && r.name).map(go);
    return parts.length ? el('nav', { class: 'crumbs', 'aria-label': 'Where it lies' }, ...parts.flatMap((b, i) => (i ? [el('span', { class: 'sep', 'aria-hidden': 'true' }, '›'), b] : [b]))) : null;
  }
  // A report of this place alone: the Export dialog opened at its report, with this place chosen and nothing else (what
  // it says, its detail and its totals as last chosen there). The map is not changed.
  function reportOfPlace(o) {
    RS.of = S; RS.off = new Set([...S.regions.map(r => r.id), ...S.cities.filter(c => c.id !== o.id).map(c => c.id), ...S.landmarks.map(m => m.id)]);
    RS.types.settlement = true;
    openExport();
    const b = document.querySelector('#dlgExport [data-v="report"]');
    if (b) b.click();
  }
  // The window: its head, the strip of views, a pane each. A view is shown by its tab (a click, or the arrow keys, Home and
  // End on the strip), without drawing the panel again; a link inside a pane may show another view.
  function tradeWindow(head, V) {
    const panes = TRADE_VIEWS.map(([k]) => el('div', { class: 'tpane', role: 'tabpanel', id: 'tview-' + k, 'aria-labelledby': 'ttab-' + k, 'data-view': k, tabindex: '-1', hidden: k !== tradeView }, ...V[k].filter(Boolean)));
    const tabs = TRADE_VIEWS.map(([k, label]) => el('button', { class: 'ttab', role: 'tab', id: 'ttab-' + k, 'aria-controls': 'tview-' + k, 'aria-selected': String(k === tradeView), tabindex: k === tradeView ? '0' : '-1', 'data-view': k }, label));
    const show = k => { tradeView = k; for (const b of tabs) { const on = b.dataset.view === k; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; } for (const q of panes) q.hidden = q.dataset.view !== k; };
    tabs.forEach((b, i) => {
      b.addEventListener('click', () => show(b.dataset.view));
      b.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'Home' ? -i : e.key === 'End' ? tabs.length - 1 - i : 0; if (!d) return; e.preventDefault(); const t = tabs[(i + d + tabs.length) % tabs.length]; show(t.dataset.view); t.focus(); });
    });
    const win = sheet(head, el('div', { class: 'tviews', role: 'tablist', 'aria-label': 'Views of its trade' }, ...tabs), ...panes);
    win.classList.add('twin');
    // (a link to another view shows it; one that names a part of it, a chain, takes the view to that part)
    for (const a of win.querySelectorAll('[data-goto-view]')) a.addEventListener('click', () => {
      show(a.dataset.gotoView);
      const pane = panes.find(q => q.dataset.view === a.dataset.gotoView), part = a.dataset.gotoPart && pane ? pane.querySelector('[data-part="' + a.dataset.gotoPart + '"]') : null;
      // (T049: a building, its card shown with its foldout open, the focus on that)
      const card = a.dataset.gotoBld != null && pane ? pane.querySelector('.good.bld[data-i="' + a.dataset.gotoBld + '"]') : null;
      if (card) { const d = card.querySelector('details.fold'); if (d) d.open = true; card.scrollIntoView({ block: 'start' }); const s = card.querySelector('summary'); if (s) s.focus({ preventScroll: true }); }
      else if (part) { part.scrollIntoView({ block: 'start' }); part.focus({ preventScroll: true }); } else { const t = tabs.find(b => b.dataset.view === a.dataset.gotoView); if (t) t.focus(); }
    });
    return win;
  }
  // The chains a shortage of a good is followed in, by the headings of their parts in the chains view: the first that stands.
  // (P008: and the crafts' own sheets, where the switch accounts gives them: iron's bloomery, the forges, the fine wares, gems and dyes)
  const CHAIN_OF = { food: ['Its grain', 'Its catch', 'Its milk'], timber: ['Its timber'], stone: ['Its stone'], ore: ['Its ore'], iron: ['Its iron', 'Its ore'], wool: ['Its wool'], hides: ['Its hides'], cloth: ['Its cloth', 'Its wool'], tools: ['Its forges', 'Its tools'], arms: ['Its forges', 'Its arms'], engines: ['Its forges', 'Its engines', 'Its machinery'], wares: ['Its fine wares', 'Its hides', 'Its gems', 'Its dyes', 'Its pottery'], gems: ['Its gems', 'Its ore'], dyestuff: ['Its dyes'] };
  // (the report's chains (Report.CHAIN_DEF) by the headings of the Trade window's sheets that show their works: a page check reads it)
  const CHAIN_SHEETS = { grain: ['Its grain'], preserve: ['Its catch'], dairy: ['Its milk'], saw: ['Its timber'], mason: ['Its stone'], iron: ['Its ore', 'Its iron'], forge: ['Its forges'], spin: ['Its wool', 'Its cloth'], tan: ['Its hides', 'Its fine wares'], wares: ['Its fine wares'], gems: ['Its gems'], dyes: ['Its dyes'], pottery: ['Its pottery'] };
  function tradeOfPlace(o) {
    const E = economy(), p = E.byId.get(o.id), out = [];
    if (!p) return [sheet(placeHead(o, []), el('p', { class: 'stats fine' }, 'Ruins take no part in the trade.'))];
    // (the Trade window, T048: the overview in two columns, the left for the season, what holds it back, its goods and
    // its neighbours, the right for its works, its reserves, its hands and its land; out is the overview's foot)
    const Z = summaryOfPlace(o, p, true), V = { overview: [], buildings: [], chains: [], routes: [], ledger: [] };
    // (each chain part named, so that a shortage's link can take the chains view to it)
    for (const c of Z.chains) { const h = c.querySelector('.sh'), t = h && h.childNodes[0]; if (h) c.dataset.part = 'chain:' + (t && t.nodeType === 3 ? t.textContent : h.textContent).trim(); c.tabIndex = -1; }
    // (B2's review: only a sheet that shows the good it goes short of: the forges' where a forge of that good stands, the gems', dyes'
    // and pottery's for fine wares where they make some; else the sheets of that good as before)
    const worksOf = (key, g) => { const L = ledgerChain(E, p, key); return !!L && L.steps.some(s => s.step === 'work' && s.good === g); };
    // (P011's review: the wool's sheet for cloth only where its looms wove some, which it names; else no link)
    const shows = (h, g) => (h === 'Its forges' ? worksOf('forge', g) : g === 'wares' && h === 'Its gems' ? worksOf('gems', 'jewellery') : g === 'wares' && h === 'Its dyes' ? worksOf('dyes', 'fineclothing') : g === 'wares' && h === 'Its pottery' ? worksOf('pottery', 'pottery') : g === 'cloth' && h === 'Its wool' ? !!(Economy.SW.weave && p.weave && p.weave.cloth >= 0.05) : true);
    const short = Z.short[0], target = short ? (CHAIN_OF[short.g] || []).filter(h => shows(h, short.g)).map(h => Z.chains.find(c => c.dataset.part === 'chain:' + h)).find(Boolean) : null;
    const follow = target ? el('p', { class: 'tlinks' }, el('button', { class: 'tlink', 'data-goto-view': 'chains', 'data-goto-part': target.dataset.part, 'data-short': short.g, title: 'Shows the chain of making behind what it goes short of' }, 'follow its chain')) : null;
    const land = landOfPlace(o, p);
    const bs = buildingsOfPlace(o, p), reserve = bs.filter(x => x && x.dataset && x.dataset.fold === 'reserve');
    const left = el('div', { class: 'tcol' }, seasonGauges(p), Z.needs, follow, Z.unbuilt, Z.goods, Z.trade);
    const right = el('div', { class: 'tcol' }, localWorks(p), ...reserve, Z.hands, sheetPart(['Its land'], el('p', { class: 'stats' }, (livesText(p) + landText(p)).trim()), land ? el('p', { class: 'stats' }, land) : null));
    V.overview.push(el('div', { class: 'tcols' }, left, right));
    V.buildings.push(...bs.filter(x => !reserve.includes(x)));
    V.chains.push(...(Z.chains.length ? Z.chains : [el('p', { class: 'stats fine' }, 'No chain of making stands here: what it wins it uses or sends as it is, and what it needs comes made.')]));
    // (T049: under each chain the buildings it names, each a chip that shows its card; at the foot all the others, so that
    // every building of the place is reached from here too)
    // (each building's name asked once: what a building is called is not reckoned cheaply)
    const nm = new Map(p.rows.map(r => [r, buildingOf(p, r.k, r.lv)])), low = new Map([...nm].map(([r, s]) => [r, s.toLowerCase()]));
    const bchip = r => el('button', { class: 'chip', 'data-goto-view': 'buildings', 'data-goto-bld': String(p.rows.indexOf(r)), title: 'Shows it among its buildings: what it makes and takes, and what it looks like' }, cap1(nm.get(r)) + (r.n > 1 ? ' ×' + r.n : '')), named = new Set();
    // (P011's review: a workshop of a specialty under a sheet of the crafts' own (craftSheet: data-works) only where it drew that
    // specialty's work, since the four may share a building's name)
    const mine = (c, r) => !(r.k === 'workshops' && r.good) || c.dataset.works == null || c.dataset.works.split(' ').includes(r.good);
    for (const c of Z.chains) { const text = c.textContent.toLowerCase(), here = p.rows.filter(r => text.includes(low.get(r)) && mine(c, r)); for (const r of here) named.add(r); if (here.length) c.append(el('div', { class: 'tags cbld' }, el('small', {}, 'Its buildings here:'), ...here.map(bchip))); }
    const rest = p.rows.filter(r => !named.has(r));
    if (rest.length) V.chains.push(sheetPart([named.size ? 'Its other buildings' : 'Its buildings'], el('div', { class: 'tags cbld' }, ...rest.map(bchip))));
    if (Z.exact) { openOnce('exact:place'); Z.exact.open = foldOpen.has('exact:place'); V.ledger.push(Z.exact); } else V.ledger.push(el('p', { class: 'stats fine' }, 'It makes and needs nothing.'));
    // (a great place that wants building says so on its sheet: unbuiltLine)
    // (what it could be, and whether its nation would build for that)
    const P = prospectFor(o), prospect = prospectText(P);
    if (prospect) out.push(el('p', { class: 'stats' }, prospect));
    if (P && P.ok) out.push(el('div', { class: 'btnrow' }, el('button', { title: 'Builds what its prospect takes (the roads built out, the places that have to grow) and gives the place the size it can then keep. One step, which Undo takes back', onclick: () => {
      let built = null;
      tradeStep(() => { const Q = prospectOf(o); if (Q && Q.ok) { buildProspect(Q); built = Q; } });
      const now = Settlements.stageName(o).toLowerCase();
      toast(built ? `${o.name} is now ${/^[aeiou]/.test(now) ? 'an' : 'a'} ${now}` : 'There is nothing to build for it');
      renderPanel();
    } }, 'Build for its prospect')));
    else if (P && P.why === 'noway' && CAMP[P.lacks]) {
      const kind = CAMP[P.lacks][0], word = { farm: 'a farm', forester: 'foresters', quarry: 'a quarry' }[kind];
      out.push(el('div', { class: 'btnrow' }, el('button', { title: `Founds ${word} near it, with a trail to it, and gives the place the size it can then keep: if what the place then brings is worth ${PROSPECT.margin} times what the camp costs to keep. Else nothing changes. One step, which Undo takes back`, onclick: () => {
        let made = null;
        tradeStep(() => { const Q = prospectOf(o); made = Q ? campFor(Q, { name: true }) : null; });
        const Word = word.charAt(0).toUpperCase() + word.slice(1), they = kind === 'forester';
        toast(made ? `${made.camp.name} founded for ${o.name}` : campFor.why === 'site' ? `There is no land near it that would carry ${word}`
          : campFor.why === 'road' ? `No trail can be laid to where ${word} would stand` : campFor.why === 'kept' ? `Even with ${word} it would want for more than can be brought`
          : campFor.why === 'ill' ? `${Word} for it would leave another place short` : `${Word} near it would not be worth what ${they ? 'they cost' : 'it costs'}`);
        renderPanel();
      } }, `Found ${word} for it`)));
    }
    if (p.cut) { const cut = 'No road, trail or footpath leads to it, and it has no harbour: nothing comes to it and nothing leaves. Goods do not go across open country.'; out.push(el('p', { class: 'stats short' }, cut)); V.routes.push(el('p', { class: 'stats short' }, cut)); }
    const worth = g => (p.out[g] || 0) * Economy.GOODS[g].worth;
    const ALLG = goodsAll(), goods = ALLG.filter(g => p.out[g] >= 0.05 || p.wants[g] >= 0.05).sort((a, b) => worth(b) - worth(a) || ALLG.indexOf(a) - ALLG.indexOf(b));
    // (each good in detail, with whom it trades: in a foldout, below what the summary says of it; grain and flour,
    // the parts of food, among them where it has any: T013)
    openOnce('goods');
    const detail = fold('goods', 'Each good, and whom it trades with');
    V.routes.push(el('p', { class: 'stats' }, 'Good by good: what it makes and needs, whom it sends it to and has it from, and what is taken by force. Its trading neighbours, all goods together, are in the overview.'), detail);
    for (const g of goods) {
      const made = p.out[g] || 0, wants = p.wants[g] || 0, own = p.own[g] || 0, said = [];
      if (made >= 0.05) said.push(`makes ${loads(made)}`);
      if (wants >= 0.05) said.push(`needs ${loads(wants)}` + (own >= 0.05 && own < wants - 0.05 ? `, ${loads(own)} its own` : ''));
      const row = el('div', { class: 'good' }, el('div', { class: 'row' }, el('b', {}, el('i', { class: 'dot', style: `background:${GOOD_COLOR[g]}` }), goodName(g)), el('span', {}, said.join(' · '))));
      const tags = el('div', { class: 'tags' }), few = (list, to) => {
        const all = (list || []).filter(t => t.q >= 0.05).sort((a, b) => b.q - a.q), show = all.slice(0, 5);
        for (const t of show) tags.append(tradeChip(E.nodes[t.i], t.q, to, t.f));
        if (all.length > show.length) tags.append(el('span', { class: 'row sub' }, `and ${all.length - show.length} more`));
      };
      few(p.to[g], true); few(p.from[g], false);
      if (tags.children.length) row.append(tags);
      // (what is taken from it by force, or what it takes)
      const forced = (list, f) => (list || []).filter(t => t.f === f).reduce((a, t) => a + t.q, 0), lost = forced(p.to[g], 1), paid = forced(p.to[g], 2), took = forced(p.from[g], 1), had = forced(p.from[g], 2);
      if (lost >= 0.05 || paid >= 0.05) row.append(el('p', { class: 'stats short' }, [lost >= 0.05 ? `${loads(lost)} of it ${lost >= 1.95 ? 'are' : 'is'} plundered (⚔)` : '', paid >= 0.05 ? `${loads(paid)} of it go${paid >= 1.95 ? '' : 'es'} as tribute (⚖)` : ''].filter(Boolean).join('; ') + ': taken once its own need is met, before any other place of its nation is served.'));
      if (took >= 0.05 || had >= 0.05) row.append(el('p', { class: 'stats' }, [took >= 0.05 ? `${loads(took)} of what it has ${took >= 1.95 ? 'are' : 'is'} plunder (⚔)` : '', had >= 0.05 ? `${loads(had)} ${had >= 1.95 ? 'are' : 'is'} tribute (⚖)` : ''].filter(Boolean).join('; ') + '.'));
      if (p.lack[g]) row.append(el('p', { class: 'stats short' }, lackText(E, p, g)));
      if (p.left[g] >= 0.3) row.append(el('p', { class: 'stats' }, `No taker for ${loads(p.left[g])} of it.`));
      detail.append(row);
    }
    // (its prospect, and where nothing reaches it, at the overview's foot)
    V.overview.push(...out);
    // (its head: where it lies above its name, and a report of it)
    const title = Z.head.querySelector('.stitle'), crumbs = placeCrumbs(o);
    if (title && crumbs) title.prepend(crumbs);
    Z.head.append(el('div', { class: 'tacts' }, el('button', { class: 'tact', title: 'Opens Export with a report of this settlement alone: its trade, its buildings and its chains, as one page', onclick: () => reportOfPlace(o) }, 'Settlement report')));
    return [tradeWindow(Z.head, V)];
  }
  // The goods of a nation: what it makes and needs of each, and what it buys from and sells to which other.
  // How every nation's land is endowed: soil (what its land gives a plough, on the whole: open land of middling
  // soil counts 1, forest and hill far less), hills (the share of it that is ore-bearing hill and mountain) and ore
  // (how rich those are, on the whole: 1 is middling).
  // (On a map whose ore lies in lodes: lodes, how many of the lodes it has land on are worth a mine proper there,
  // and best, how big a mine the best of them carries.)
  function endowments() {
    const R = regionMap(), Rc = riches(), key = R.key + ':' + aux.landVer + ':' + Rc.key + ':' + riversKey();
    if (aux.endow && aux.endow.key === key) return aux.endow.of;
    const of = new Map(), acc = [], { gw, gh, cell: c } = S;
    for (let j = 1; j < gh; j += 3) for (let i = 1; i < gw; i += 3) {
      const k = j * gw + i, t = R.nat.id[k];
      if (t < 0 || S.land[k] < 128) continue;
      const a = acc[t] || (acc[t] = { n: 0, fert: 0, hills: 0, ore: 0, lodes: 0, best: 0 }), x = (i + 0.5) * c, y = (j + 0.5) * c, ter = S.ter[k], bio = S.bio[k];
      a.n++; a.fert += LAND.fert[ter] * BIOME_LAND.fert[bio] * Rc.soil(x, y);
      if (LAND.lode[ter] * BIOME_LAND.lode[bio] > 0.3) { a.hills++; a.ore += Rc.ore(x, y); }
    }
    if (Rc.lodes) for (const L of Rc.lodes) {
      // (a lode counts for every nation that has land on it, by the best of its own spots there: its heart and
      // the spots round it where a mine is founded, see lodeSpots)
      const got = new Map();
      for (const [px, py] of lodeSpots(L)) {
        const k = cellAt(px, py), t = k >= 0 && S.land[k] >= 128 ? R.nat.id[k] : -1;
        if (t >= 0 && acc[t]) got.set(t, Math.max(got.get(t) || 0, lodeCarries(px, py)));
      }
      for (const [t, stage] of got) if (stage >= 2) { acc[t].lodes++; acc[t].best = Math.max(acc[t].best, stage); }
    }
    acc.forEach((a, t) => { const r = recordOf('nation', t); if (r && a.n) of.set(r.id, { soil: a.fert / a.n, hills: a.hills / a.n, ore: a.hills ? a.ore / a.hills : 0, lodes: Rc.lodes ? a.lodes : null, best: a.best }); });
    aux.endow = { key, of };
    return of;
  }
  // The spots at and round a lode where a mine may be founded on it (the same ones every time): its heart, and
  // eight each at four distances out to a little beyond its rim.
  function lodeSpots(L) {
    const out = [];
    for (let ring = 0; ring < 5; ring++) for (let t = 0; t < (ring ? 8 : 1); t++) {
      const a = (t + ring * 0.37) * Math.PI / 4, d = [0, 0.4 * L.r, 0.75 * L.r, L.r, L.r + 22][ring];
      out.push([L.x + Math.cos(a) * d, L.y + Math.sin(a) * d]);
    }
    return out;
  }
  // How big a mine the ore round a spot carries (0-5), were it alone there: by the lode taken over a mine's reach.
  function lodeCarries(x, y) {
    const G = landGrid(), carry = Economy.LIVING.mining.carry, reach = Economy.LAND_WORK.mine.reach;
    for (let s = 5; s >= 1; s--) {
      let t = 0;
      for (const m of landNodes(G, x, y, reach[s - 1])) t += G.lode[m];
      if (t * G.unit / Economy.units(reach[s - 1]) >= carry[s - 1]) return s;
    }
    return 0;
  }
  const oreWord = e => (e.lodes != null ? (!e.lodes ? 'none' : e.best >= 4 ? 'rich' : e.best >= 3 ? 'good' : 'poor')
    : e.hills < 0.02 ? 'none' : e.ore >= 1.3 ? 'rich' : e.ore >= 0.85 ? 'good' : e.ore >= 0.5 ? 'middling' : e.ore >= 0.3 ? 'poor' : 'very poor');
  // What a nation's land is like, said in a line; and, where it has little ore, who near it has more.
  function endowText(r) {
    const all = endowments(), e = all.get(r.id);
    if (!e) return '';
    const soil = e.soil >= 0.8 ? 'rich' : e.soil >= 0.6 ? 'good' : e.soil >= 0.42 ? 'fair' : e.soil >= 0.25 ? 'poor' : 'barren', ore = oreWord(e);
    const big = e.best >= 2 ? Settlements.stageName({ cls: 'mine', stage: e.best }).toLowerCase() : '';
    let s = e.lodes != null
      ? `Its land: ${soil} soil on the whole; ${!e.lodes ? 'no lode worth a mine' : e.lodes === 1 ? `one lode worth a mine, which would carry ${/^[aeiou]/.test(big) ? 'an' : 'a'} ${big}`
        : `${['', '', 'two', 'three', 'four', 'five', 'six'][e.lodes] || e.lodes} lodes worth a mine, the best of which would carry ${/^[aeiou]/.test(big) ? 'an' : 'a'} ${big}`}.`
      : `Its land: ${soil} soil on the whole; ${ore === 'none' ? 'no hills to mine' : `${ore} ore in its hills`}.`;
    if (ore === 'none' || ore === 'poor' || ore === 'very poor') {
      const richer = S.regions.filter(o => o.level === 'nation' && o !== r && all.has(o.id) && ['rich', 'good'].includes(oreWord(all.get(o.id)))).sort((a, b) => { const A = all.get(a.id), B = all.get(b.id); return B.best - A.best || (B.lodes || 0) - (A.lodes || 0) || B.ore - A.ore; }).slice(0, 2);
      if (richer.length) s += ` Richer in ore: ${listed(richer.map(o => o.name))}.`;
    }
    return s;
  }
  // What the people of a nation are like in their dealings, for the Trade tab: their policies at home and abroad,
  // what they are apt at and what they want more of than others, and what each neighbour is to them.
  const STANCE = { plunders: q => `It plunders ${q}.`, levies: q => `It has tribute of ${q}.`, feud: q => `${q} is its sworn foe: they do not trade.`,
    patron: q => `${q} shelters under it, and sends it tribute.`, client: q => `It shelters under ${q}, and sends it tribute.`, plundered: q => `${q} plunders it.`,
    tribute: q => `It owes ${q} tribute.`, ally: q => `${q} is its ally: what either has to spare goes to the other as to its own.`, shut: q => `Little passes the border with ${q}: it counts as twice as far, or more.`,
    trade: q => `It trades freely with ${q}: what either has to spare goes to the nearest taker, theirs or its own, and further than other goods go.`, none: q => `${q} is a stranger: each supplies its own first.` };
  function politicsOfNation(r) {
    const pol = economy().pol, P = pol.get(r.id), out = [];
    if (!P) return out;
    out.push(el('p', { class: 'stats' }, `Its people, the ${Names.folk(r)}, are ${P.D.name} ${P.F.name}${r.keepDomestic || r.keepForeign ? ' (as chosen for it)' : ''}. ${P.D.says} ${P.F.says}`));
    // (what they are apt at, in words: the goods they are masters of, adept at, poor at and inept at)
    // (hides, a good of their own under the trade's switch fibres since P002, by the people's aptitude for wool and hides,
    // as the trade reckons them)
    const aptOf = g => (P.apt[g] != null ? P.apt[g] : g === 'hides' && P.apt.wool != null ? P.apt.wool : 1);
    const by = { masters: [], adept: [], poor: [], inept: [] };
    for (const g of Economy.ORDER) { const w = Polity.aptWord(aptOf(g)); if (by[w]) by[w].push(goodWord(g)); }
    const said = [by.masters.length ? `masters of ${listed(by.masters)}` : '', by.adept.length ? `adept at ${listed(by.adept)}` : '', by.poor.length ? `poor at ${listed(by.poor)}` : '', by.inept.length ? `inept at ${listed(by.inept)}` : ''].filter(Boolean);
    out.push(el('p', { class: 'stats' }, `Aptitude: ${said.length ? 'they are ' + listed(said) + '.' : 'they are as able as anyone at everything.'}`));
    out.push(el('p', { class: 'hint' }, 'What their buildings win or make with as many hands, against anyone’s: ' + Economy.ORDER.map(g => `${goodWord(g)} ×${fmtNum(aptOf(g), 2)}`).join(' · ') + '.'));
    const want = P.want ? Object.keys(P.want).filter(g => P.want[g] !== 1) : [];
    if (want.length) out.push(el('p', { class: 'stats' }, `They want ${listed(want.map(g => `${P.want[g] > 1 ? 'more' : /^(tools|arms|wares|engines)$/.test(g) ? 'fewer' : 'less'} ${goodWord(g)} (×${fmtNum(P.want[g], 2)})`))} than others do.`));
    // (its neighbours, the mightiest first; and, for a people that goes by sea or takes from afar, those it deals with)
    const dealt = new Set(P.near), N = economy().nations.get(r.id);
    if (N) for (const k of ['buys', 'sells', 'takes', 'loses']) for (const g in N[k]) for (const id of N[k][g].keys()) dealt.add(id);
    const others = [...dealt].map(id => pol.get(id)).filter(q => q && q !== P).sort((a, b) => b.might - a.might || a.id - b.id);
    if (others.length) {
      const box = el('div', { class: 'tags' });
      for (const q of others) box.append(el('div', { class: 'row sub' }, regionChip(q.n, null, ''), ' ' + (STANCE[Polity.stance(P, q)] || STANCE.none)(q.n.name) + (Polity.weaker(q, P) ? ' (weaker)' : Polity.weaker(P, q) ? ' (mightier)' : '')));
      out.push(el('p', { class: 'stats' }, 'Its neighbours, and those it deals with:'), box);
    }
    return out;
  }
  function tradeOfNation(r) {
    const E = economy(), N = E.nations.get(r.id), out = [];
    const land = endowText(r);
    if (land) out.push(el('p', { class: 'stats' }, land));
    if (!N) return out.concat([el('p', { class: 'stats' }, 'It has no settlements yet to trade.')]);
    const goods = Economy.ORDER.filter(g => N.made[g] >= 0.05 || N.need[g] >= 0.05);
    for (const g of goods) {
      const made = N.made[g] || 0, need = N.need[g] || 0, got = N.got[g] || 0, said = [];
      if (made >= 0.05) said.push(`makes ${loads(made)}`);
      if (need >= 0.05) said.push(`needs ${loads(need)}`);
      const row = el('div', { class: 'good' }, el('div', { class: 'row' }, el('b', {}, el('i', { class: 'dot', style: `background:${GOOD_COLOR[g]}` }), goodName(g)), el('span', {}, said.join(' · '))));
      const tags = el('div', { class: 'tags' }), others = (M, word) => {
        const list = [...(M || [])].filter(q => q[1] >= 0.05 && regionById(q[0])).sort((a, b) => b[1] - a[1]);
        if (list.length) tags.append(el('span', { class: 'row sub' }, word));
        for (const [id, q] of list) tags.append(regionChip(regionById(id), null, ' ' + loads(q)));
      };
      others(N.buys[g], 'buys from'); others(N.sells[g], 'sells to'); others(N.takes[g], 'takes by force from'); others(N.loses[g], 'loses by force to');
      if (tags.children.length) row.append(tags);
      if (need - got > 0.05 + need * 0.02) row.append(el('p', { class: 'stats short' }, `It goes short of ${nLoads(need - got)} of ${goodWord(g)}.`));
      out.push(row);
    }
    return out;
  }
  // What a road carries.
  // (brief: beside the bars of what it carries, its load in all and no more)
  function tradeOfRoad(r, brief = false) {
    const q = economy().roads.get(r.id), goods = q ? Object.keys(q.goods).filter(g => q.goods[g] >= 0.05).sort((a, b) => q.goods[b] - q.goods[a]) : [];
    if (r.style === 'sea') return goods.length ? (brief ? `By this sea route go ${loads(goods.reduce((a, g) => a + q.goods[g], 0))} loads a season.` : `By this sea route go ${listed(goods.map(g => `${loads(q.goods[g])} loads of ${goodWord(g)}`).slice(0, 4))} a season.`) : 'Nothing goes by this sea route.';
    if (!goods.length) return 'Nothing is carried over it.';
    const fits = roadFit(q.worth, roadPolicy(r)), all = goods.reduce((a, g) => a + q.goods[g], 0);
    return `It carries ${loads(all)} loads a season${brief ? '.' : `: ${listed(goods.map(g => `${goodWord(g)} ${loads(q.goods[g])}`).slice(0, 5))}.`}`
      + (fits === roadSize(r) ? '' : ` For that, a ${roadSizeName(fits).toLowerCase()} would do${fits < roadSize(r) ? '' : ' better'}.`);
  }

  // ----- the trade, shown on the map -----
  // Over the map, while the Trade tab is open: what goes over every road (all of it, or one good: opts.tradeGood), as
  // a line the heavier the more goes there; who makes the good and who needs it; and for a selected place, the places
  // it trades with.
  function tradePaths(E) {
    if (E.paths) return E.paths;
    const byRoad = new Map(S.roads.map(r => [r.id, r]));
    E.paths = E.edges.map(e => {
      const r = e.road != null ? byRoad.get(e.road) : null, a = E.net.nodes[e.a], b = E.net.nodes[e.b];
      if (r && e.kind === 'road') return Geo.polyPath(Economy.stretch(r.pts, e.s0, e.s1));
      if (r) return Geo.polyPath(r.pts);
      const sailed = e.kind === 'ship' ? sailWay(E.nodes[e.i], E.nodes[e.j]) : null;
      if (sailed) return Geo.polyPath(sailed);
      const P = new Path2D();
      P.moveTo(a.x, a.y); P.lineTo(b.x, b.y);
      return P;
    });
    return E.paths;
  }
  // The riches of the land as a wash over the map (kind: 'soil', what a field gives there; 'ore', how rich the lode
  // is where there are hills or mountains to dig in): a picture of one point to every two cells, drawn smoothed and
  // within the coast. Each point is taken over the land around it as a settlement's is, so it has no hard edges.
  const RICH_COLOR = { soil: [52, 128, 40], ore: [198, 78, 26], wood: [30, 96, 58], stone: [120, 112, 104] };
  function richLayer(kind) {
    const R = riches(), key = kind + ':' + aux.landVer + ':' + R.key;
    if (aux.richLayer && aux.richLayer.key === key) return aux.richLayer;
    const st = 2, w = Math.ceil(S.gw / st), h = Math.ceil(S.gh / st), cv = document.createElement('canvas'), col = RICH_COLOR[kind];
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), img = g.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = (i + 0.5) * st * S.cell, y = (j + 0.5) * st * S.cell, u = landShares(x, y), o = (j * w + i) * 4;
      const v = kind === 'ore' ? u.lode * paintedNode('ore', i, j, R.ore(x, y)) / RICH.ore[1] : kind === 'wood' ? u.wood * paintedNode('wood', i, j, R.wood) / 1.6
        : kind === 'stone' ? u.rock * paintedNode('stone', i, j, R.stone) / 1.6 : u.fert * paintedNode('soil', i, j, R.soil(x, y)) / RICH.soil[1];
      img.data[o] = col[0]; img.data[o + 1] = col[1]; img.data[o + 2] = col[2]; img.data[o + 3] = Math.round((kind === 'ore' ? 225 : 185) * clamp(Math.pow(v, 0.8), 0, 1));
    }
    g.putImageData(img, 0, 0);
    return (aux.richLayer = { key, cv, W: w * st * S.cell, H: h * st * S.cell });
  }
  const TRADE_ILL = 0.25; // a place is marked as badly off when it goes without this share of its food, or of all it needs (by its worth)
  // Great works want building: a place of stage BUILD.from or more (a walled town, a castle, a cathedral, a great
  // city) that goes without the share BUILD.short of the timber and stone it needs is bigger than it can keep up.
  const BUILD = { from: 4, short: 0.5 };
  const overbuilt = p => p.stage >= BUILD.from && p.unbuilt >= BUILD.short;
  // How far a place is from what it cannot do without (0: it has it): its food; a great place, the timber and stone
  // it builds with; a garrison, all it needs (its arms as well as its bread). Such a place is bigger than what
  // reaches it can keep: it is ringed on the map, and "Size every place by its land and supply" shrinks it.
  // (Not for want of what is made: a town that shrank for want of tools would make fewer, and the next would want.)
  // (A tall tower, of stage 4 or 5, is no garrison: a wizard's tower or an archive stands on no rung of the ladder.)
  const unkept = p => Math.max(p.hungry >= TRADE_ILL ? p.hungry : 0, (p.cls === 'fortress' || (p.cls === 'tower' && p.stage <= 3)) && p.short >= TRADE_ILL ? p.short : 0, overbuilt(p) ? TRADE_ILL : 0);
  const badlyOff = p => unkept(p) > 0;
  // Whether so little food reaches the capital of a nation (got: how much) that it would go hungry even as the
  // smallest place of its kind: a shrine, a watch post, a small town. Shrinking does not help such a place, and a
  // capital is never given up: so it gets a farm (see foundForTrade), and the farm it lives on is kept (dropIdle).
  const seatUnfed = (p, got = p.got.food || 0) => p.capital && got < (1 - TRADE_ILL) * Economy.POP[p.cls === 'fortress' ? 'tower' : p.cls][0] * Economy.LEVEL[p.level].needs.food;
  function drawTrade(px) {
    const E = economy(), paths = tradePaths(E), g = opts.tradeGood, one = g !== 'all' && Economy.GOODS[g];
    const amount = e => (one ? (e.goods && e.goods[g]) || 0 : e.worth);
    let top = 0;
    for (const e of E.edges) top = Math.max(top, amount(e));
    octx.save();
    octx.lineCap = 'round'; octx.lineJoin = 'round';
    if (top > 0) for (const pass of [0, 1]) E.edges.forEach((e, i) => {
      const q = amount(e);
      if (q < 0.05) return;
      const w = (1.4 + 5.2 * Math.sqrt(q / top)) * px, water = e.kind === 'sea' || e.kind === 'ship';
      octx.setLineDash(water ? [7 * px, 6 * px] : e.kind === 'off' ? [1.5 * px, 4 * px] : []);
      octx.lineCap = water ? 'butt' : 'round';
      octx.strokeStyle = pass ? (one ? GOOD_COLOR[g] : '#f2c66a') : 'rgba(24,18,12,0.6)';
      octx.lineWidth = pass ? w : w + 2.4 * px;
      octx.stroke(paths[i]);
    });
    octx.setLineDash([]);
    // who makes it, who needs it, who goes short
    const mark = (p, r, fill, stroke) => {
      octx.beginPath(); octx.arc(p.x, p.y, r * px, 0, 6.283);
      if (fill) { octx.fillStyle = fill; octx.fill(); }
      octx.strokeStyle = stroke || 'rgba(24,18,12,0.85)'; octx.lineWidth = (fill ? 1.2 : 2.2) * px; octx.stroke();
    };
    let most = 0;
    if (one) for (const p of E.nodes) most = Math.max(most, p.out[g] || 0);
    for (const p of E.nodes) {
      if (one) {
        if (p.out[g] >= 0.05) mark(p, 4 + 7 * Math.sqrt(p.out[g] / most), GOOD_COLOR[g]);
        if (p.lack[g]) mark(p, 9, null, '#ff5a4a');
        else if (p.wants[g] >= 0.05 && !(p.out[g] >= p.wants[g])) mark(p, 3.2, '#fff');
      } else if (badlyOff(p)) mark(p, 9, null, '#ff5a4a');
    }
    // the places a selected one trades with: who it has things from (ringed blue), who it sends them to (gold)
    const p = sel && sel.type === 'city' ? E.byId.get(sel.id) : null;
    if (p) {
      // (the land it works: its reach)
      if (p.lands && p.lands.r && p.does.length) {
        octx.beginPath(); octx.arc(p.x, p.y, p.lands.r, 0, 6.283);
        octx.fillStyle = 'rgba(150,205,95,0.13)'; octx.fill();
        octx.setLineDash([7 * px, 5 * px]); octx.lineCap = 'butt';
        octx.strokeStyle = 'rgba(24,18,12,0.8)'; octx.lineWidth = 3.4 * px; octx.stroke();
        octx.strokeStyle = '#c4f08e'; octx.lineWidth = 1.8 * px; octx.stroke();
        octx.setLineDash([]); octx.lineCap = 'round';
      }
      const ring = (list, col) => { for (const t of list || []) if (t.q >= 0.05) { const o = E.nodes[t.i]; mark(o, 13, null, 'rgba(24,18,12,0.7)'); octx.beginPath(); octx.arc(o.x, o.y, 13 * px, 0, 6.283); octx.strokeStyle = col; octx.lineWidth = 1.6 * px; octx.stroke(); } };
      for (const k of one ? [g] : Economy.ORDER) { ring(p.from[k], '#7fd0ff'); ring(p.to[k], '#ffd75e'); }
    }
    octx.restore();
  }

  // ---------- selection ----------
  const listFor = t => ({ city: S.cities, landmark: S.landmarks, label: S.labels, road: S.roads, river: S.rivers, border: S.borders, region: S.regions })[t];
  const getObj = s => s && listFor(s.type).find(o => o.id === s.id);

  // withLand: a click on open land selects the province (or nation) it lies in.
  function hitTest(p, withLand = false) {
    const h = hitObject(p);
    if (h || !withLand || landAt(p.x, p.y) < 128) return h;
    const at = regionsAt(p.x, p.y), r = at.province || at.nation;
    return r ? { type: 'region', id: r.id } : null;
  }
  function hitObject(p) {
    const tol = 7 / view.k;
    for (let i = S.labels.length - 1; i >= 0; i--) if (Symbols.hitLabel(S.labels[i], p.x, p.y)) return { type: 'label', id: S.labels[i].id };
    for (let i = S.cities.length - 1; i >= 0; i--) {
      const c = S.cities[i];
      if (Math.hypot(c.x - p.x, c.y - p.y) < Settlements.radius(c) + 3) return { type: 'city', id: c.id };
      const L = Settlements.label(c);
      if (L && p.x >= L.box.x0 && p.x <= L.box.x1 && p.y >= L.box.y0 && p.y <= L.box.y1) return { type: 'city', id: c.id };
    }
    for (let i = S.landmarks.length - 1; i >= 0; i--) {
      const m = S.landmarks[i], b = spotBox(m), L = Landmarks.label(m);
      if ((p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1) || (L && p.x >= L.box.x0 && p.x <= L.box.x1 && p.y >= L.box.y0 && p.y <= L.box.y1)) return { type: 'landmark', id: m.id };
    }
    // Lines: the nearest road, border or river (a border wins a near tie: it is drawn over the others).
    let best = null;
    const near = (type, o, d) => { if (d < tol + 2 && (!best || d < best.d)) best = { type, id: o.id, d }; };
    for (const r of S.roads) near('road', r, Geo.nearestOnPolyline(r.pts, p.x, p.y).d);
    for (const b of S.borders) near('border', b, Geo.nearestOnPolyline(b.pts, p.x, p.y).d - 1.5);
    for (const r of S.rivers) near('river', r, Geo.nearestOnPolyline(r.pts, p.x, p.y).d - r.width / 2 + 2);
    return best && { type: best.type, id: best.id };
  }

  function select(s) { sel = s; editToken = null; renderPanel(); ovDirty = true; }

  function deleteSel() {
    const o = getObj(sel);
    if (!o || sel.type === 'region') return; // territories come and go with their borders
    pushUndo();
    if (sel.type === 'label' && o.region) { const r = regionById(o.region); if (r) r.noLabel = true; } // stays hidden
    const arr = listFor(sel.type);
    arr.splice(arr.indexOf(o), 1);
    if (sel.type === 'city') for (const r of S.roads) { if (r.a === o.id) r.a = null; if (r.b === o.id) r.b = null; }
    if (sel.type === 'river') S.labels = S.labels.filter(L => L.river !== o.id); // its name goes with it (the river keeps its name when only the label is removed)
    select(null);
    touched('obj');
  }

  // ---------- undo ----------
  // An undo step holds the map's objects and its four grids. Most steps change one grid or none, so steps share the
  // copies of the grids that did not change between them: whatever paints a grid says so with changed(), and a grid
  // is copied again only after that.
  const GRIDS = ['land', 'ter', 'bio', 'elev'], gridVer = { land: 0, ter: 0, bio: 0, elev: 0 };
  let gridCopy = {}; // the last copy taken of each grid: { a, ver }
  function changed(...grids) { for (const g of grids) gridVer[g]++; }
  function snapshot() {
    const s = { o: JSON.stringify({ cities: S.cities, landmarks: S.landmarks, roads: S.roads, rivers: S.rivers, labels: S.labels, borders: S.borders, regions: S.regions, settings: S.settings, nextId: S.nextId, paint: S.paint || null }) };
    for (const g of GRIDS) {
      if (!gridCopy[g] || gridCopy[g].ver !== gridVer[g]) gridCopy[g] = { a: S[g].slice(), ver: gridVer[g] };
      s[g] = gridCopy[g].a;
    }
    return s;
  }
  function restore(s) {
    for (const g of GRIDS) { S[g].set(s[g]); gridCopy[g] = { a: s[g], ver: ++gridVer[g] }; }
    // (what was selected stays selected where it is still there: a step back in a list of buildings keeps the list
    // open. The next change is a step of its own, whatever was changed last.)
    Object.assign(S, JSON.parse(s.o)); if (sel && !getObj(sel)) sel = null; editToken = null; renderPanel(); touched(); ovDirty = true;
  }
  function pushUndo() { undo.push(snapshot()); if (undo.length > 60) undo.shift(); redo.length = 0; editToken = null; updateUndoButtons(); }
  function doUndo() { if (!undo.length) return; redo.push(snapshot()); restore(undo.pop()); updateUndoButtons(); }
  function doRedo() { if (!redo.length) return; undo.push(snapshot()); restore(redo.pop()); updateUndoButtons(); }
  function updateUndoButtons() { $('#btnUndo').disabled = !undo.length; $('#btnRedo').disabled = !redo.length; }
  function propEdit(key, fn, geo = true) {
    const tok = (sel ? sel.type + sel.id : 'map') + ':' + key;
    if (editToken !== tok) { pushUndo(); editToken = tok; }
    fn();
    if (geo) touched(geo === true ? 'obj' : geo); else { renderDirty = true; scheduleSave(); }
    ovDirty = true;
  }
  // A step the trade takes on the map (one of Manage map, a place's prospect, a camp for it): one step of Undo where
  // it changed the world, and none where it did not, Undo and Redo then staying as they were (T053.R03: a press that
  // changed nothing took a step, and the Redo history with it). Returns whether it changed the world.
  function tradeStep(fn) {
    const s = snapshot(), ver = GRIDS.map(g => gridVer[g]).join();
    let did = false;
    try { fn(); } finally {
      did = snapshot().o !== s.o || GRIDS.map(g => gridVer[g]).join() !== ver;
      if (did) { undo.push(s); if (undo.length > 60) undo.shift(); redo.length = 0; editToken = null; updateUndoButtons(); touched('obj'); ovDirty = true; }
    }
    return did;
  }

  // ---------- the heights, shown ----------
  // While the elevation tool is on, the map is tinted by height: what is being shaped. The tint runs evenly from
  // one colour into the next as the land rises, with no step in it: it is read from the heights as one smooth
  // surface, for every pixel of the screen (see Render.wash). Fine lines of equal height lie over it.
  // The colours, from the shore to the peaks: [metres, r, g, b].
  const ALT_RAMP = [[0, 104, 160, 112], [150, 158, 194, 124], [400, 222, 214, 150], [800, 216, 180, 118], [1500, 180, 132, 92], [2500, 142, 110, 98], [3500, 196, 188, 184], [5000, 250, 250, 250]];
  function altColor(h) {
    let i = 1;
    while (i < ALT_RAMP.length - 1 && h > ALT_RAMP[i][0]) i++;
    const a = ALT_RAMP[i - 1], b = ALT_RAMP[i], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
  }
  // (the same colours as a table, one to every ALT_FINE metres: looked up for every pixel of the tint)
  const ALT_FINE = 2, ALT_TABLE = (() => {
    const n = Math.ceil(ALT_RAMP[ALT_RAMP.length - 1][0] / ALT_FINE) + 1, T = new Uint8ClampedArray(3 * n);
    for (let i = 0; i < n; i++) T.set(altColor(i * ALT_FINE), 3 * i);
    return T;
  })();
  // (how much of the map the tint lets through, and the ink of the lines)
  const HEIGHT_ALPHA = 0.725, HEIGHT_LINE = 'rgba(50,36,22,0.5)';
  // The heights as they are shown: { field: the grid the tint is read from, lines: the lines of equal height, step:
  // how far apart in height those are } (kept until the land changes).
  function heightView() {
    if (aux.altView && aux.altView.ver === aux.landVer) return aux.altView;
    // (the land's heights carry on a little way over the sea: the tint reaches the coast as high as the land stands)
    const { gw, gh, cell: c, land } = S, N = gw * gh, H = Build.overSea(heights().H, waters().id, gw, gh, 4);
    let top = 0;
    for (let k = 0; k < N; k++) if (land[k] >= 128 && H[k] > top) top = H[k];
    // The lines follow the same smooth surface as the tint: the heights that surface has where the cells are.
    const T = new Float32Array(N), E = new Float32Array(N);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      T[k] = (H[i > 0 ? k - 1 : k] + 4 * H[k] + H[i < gw - 1 ? k + 1 : k]) / 6;
    }
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      E[k] = (T[j > 0 ? k - gw : k] + 4 * T[k] + T[j < gh - 1 ? k + gw : k]) / 6;
    }
    const step = [25, 50, 100, 200, 250, 500, 1000].find(s => top / s <= 16) || 1000, lines = new Path2D();
    for (let lv = step; lv <= top; lv += step) {
      // (land that lies at exactly such a height counts as above it)
      for (const loop of Geo.contour(E, gw, gh, c, lv - 0.5)) {
        const p = Geo.smoothClosed(loop, 1), n = p.length / 2;
        if (n < 7) continue; // (a ring round a cell or two is a speck, not a line)
        // A line is one curve all the way round, bending at every point of the traced loop and passing halfway
        // between each two of them: smooth however far the map is zoomed in.
        lines.moveTo((p[2 * n - 2] + p[0]) / 2, (p[2 * n - 1] + p[1]) / 2);
        for (let a = 0; a < n; a++) {
          const b = (a + 1) % n;
          lines.quadraticCurveTo(p[2 * a], p[2 * a + 1], (p[2 * a] + p[2 * b]) / 2, (p[2 * a + 1] + p[2 * b + 1]) / 2);
        }
      }
    }
    return (aux.altView = { ver: aux.landVer, field: { F: H, gw, gh, c }, lines, step, top });
  }
  // The tint and its lines as they lie in the window: { cv, x, y, k: the view they were drawn for }. They are drawn
  // afresh when the land or the view has changed, and kept while only the pointer moves over them. While the view
  // is on the move, the picture drawn last is shown moved along with it (stale), and drawn afresh when it rests.
  function heightLayer() {
    const v = heightView(), L = aux.altLayer || (aux.altLayer = { cv: document.createElement('canvas'), keep: {} }), cv = L.cv;
    const fits = L.of === v && L.coast === G.coast && cv.width === ov.width && cv.height === ov.height;
    L.stale = false;
    if (fits && L.x === view.x && L.y === view.y && L.k === view.k) return L;
    if (fits && performance.now() < navUntil) { L.stale = true; return L; }
    if (cv.width !== ov.width || cv.height !== ov.height) { cv.width = ov.width; cv.height = ov.height; }
    const g = cv.getContext('2d'), to = { k: view.k * dpr, x: view.x * dpr, y: view.y * dpr }, last = ALT_TABLE.length / 3 - 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(to.k, 0, 0, to.k, to.x, to.y);
    g.save();
    g.beginPath(); g.rect(0, 0, S.W, S.H); g.clip();
    g.clip(G.coast, 'evenodd');
    Render.wash(g, v.field, to, S.W, S.H, L.keep, (row, d, p, w) => {
      for (let i = 0; i < w; i++, p += 4) {
        const q = 3 * Math.max(0, Math.min(last, (row[i] / ALT_FINE) | 0));
        d[p] = ALT_TABLE[q]; d[p + 1] = ALT_TABLE[q + 1]; d[p + 2] = ALT_TABLE[q + 2]; d[p + 3] = 255;
      }
    });
    // (The lines are a pixel of the screen wide, no more: a browser draws lines that fine many times faster.)
    g.lineWidth = 0.95 / to.k; g.strokeStyle = HEIGHT_LINE;
    g.stroke(v.lines);
    g.restore();
    return Object.assign(L, { of: v, coast: G.coast, x: view.x, y: view.y, k: view.k });
  }
  // The colours of the height view, as a bar with heights marked along it: evenly from one marked height to the
  // next (the last stretch is the widest: the numbers at its ends are the longest).
  function heightLegend() {
    const W = 262, H = 34, d = window.devicePixelRatio || 1, cv = el('canvas', { class: 'preview' }), marks = ALT_RAMP.map(s => s[0]), n = marks.length - 1;
    cv.width = W * d; cv.height = H * d;
    const g = cv.getContext('2d'), at = marks.map((m, i) => (i < n ? i / (n + 0.8) * W : W)), fade = g.createLinearGradient(0, 0, W * d, 0);
    ALT_RAMP.forEach((s, i) => fade.addColorStop(at[i] / W, `rgb(${s[1]},${s[2]},${s[3]})`));
    g.fillStyle = fade; g.fillRect(0, 0, W * d, Math.round(19 * d));
    g.scale(d, d);
    g.font = '600 9.5px "Segoe UI", system-ui, sans-serif'; g.fillStyle = '#d7cfc1';
    marks.forEach((m, i) => {
      g.textAlign = i === 0 ? 'left' : i === n ? 'right' : 'center';
      g.fillText(fmtNum(m) + (i === n ? ' m' : ''), i === 0 ? 2 : i === n ? W - 2 : at[i], 30);
    });
    return cv;
  }
  const slopeName = v => (v >= 90 ? 'Sheer cliff' : v >= 70 ? 'Escarpment' : v >= 45 ? 'Steep slope' : v >= 15 ? 'Moderate slope' : 'Steady slope');
  // What the Slope setting comes to with the brush as it is: how wide the slope at the stroke's edge is, and whether
  // that is narrow enough to be drawn as a cliff (about three cells: see Build.heights).
  function slopeInfo() {
    const band = slopeBand(), wide = band * opts.brush;
    if (!band) return 'The stroke ends in a sheer cliff.';
    const where = band > 0.995 ? 'all the way from its middle to its edge' : `over the outer ${Math.round(band * 100)}% of the brush`;
    return `The stroke slopes away ${where}, about ${fmtKm(wide * S.settings.kmPerUnit)} km${wide <= 3 * CELL ? ': narrow enough to show as a cliff' : ''}.`;
  }
  // Gives all the land the heights its coasts suggest, in place of those shaped so far (see Gen.elevate).
  function naturalHeights() {
    pushUndo();
    Gen.elevate(S);
    carveRivers(S.rivers); // (the rivers cut their valleys into the new ground)
    changed('elev'); touched('ter'); ovDirty = true;
    toast('The land now rises from its coasts to uplands inland — Undo brings the heights you shaped back');
  }
  // The height of the ground at a point becomes the height the Level brush levels to.
  function pickHeight(p) {
    const k = cellAt(p.x, p.y);
    if (k < 0 || S.land[k] < 128) { toast('Pick a height on land'); return; }
    opts.elevTarget = clamp(Math.round(S.elev[k] / 10) * 10, 0, LEVEL_MAX);
    renderPanel();
    toast(`Levelling to ${fmtAlt(opts.elevTarget)}`);
  }

  // ---------- rendering loop ----------
  function fullRender() {
    if (!canvas.width || !canvas.height) return; // map area hidden / collapsed
    const t0 = performance.now();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2a2724'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const k = view.k * dpr, x = view.x * dpr, y = view.y * dpr;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 26 * dpr; ctx.shadowOffsetY = 6 * dpr;
    ctx.fillStyle = '#000'; ctx.fillRect(x, y, S.W * k, S.H * k);
    ctx.restore();
    const rect = { x0: -view.x / view.k, y0: -view.y / view.k, x1: (cw - view.x) / view.k, y1: (ch - view.y) / view.k };
    Render.draw(ctx, S, G, { k, x, y }, { rect, politicalBorders: politicalBorders() });
    lastRenderMs = performance.now() - t0;
    if (lastRenderMs > 20) {
      if (!frame || frame.width !== canvas.width || frame.height !== canvas.height) {
        frame = document.createElement('canvas'); frame.width = canvas.width; frame.height = canvas.height;
      }
      const f = frame.getContext('2d');
      f.clearRect(0, 0, frame.width, frame.height); f.drawImage(canvas, 0, 0);
      frameView = { ...view };
    } else frameView = null;
  }

  function quickRender() {
    if (!frame || !frame.width || !frame.height || !canvas.width) return fullRender();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2a2724'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const r = view.k / frameView.k;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(frame, (view.x - frameView.x * r) * dpr, (view.y - frameView.y * r) * dpr, frame.width * r, frame.height * r);
  }

  function loop(t) {
    requestAnimationFrame(loop);
    if (isDirty() && (!painting || t - lastGeom > 80)) {
      const everything = dirty.land && dirty.ter && dirty.obj;
      G = Build.rebuild(S, pal(), everything ? null : G, dirty, painting, heights());
      dirty = { land: false, ter: false, obj: false }; lastGeom = t; renderDirty = true;
      if (tool === 'elev') ovDirty = true; // the height view lies within the coast as it is now
    }
    if (cam) camStep(performance.now());
    const nav = performance.now() < navUntil;
    if (renderDirty) {
      if (nav && frameView) { quickRender(); needFull = true; } else { fullRender(); needFull = false; }
      renderDirty = false;
    } else if (needFull && !nav) { fullRender(); needFull = false; }
    if (!nav && aux.altLayer && aux.altLayer.stale) { aux.altLayer.stale = false; ovDirty = true; } // the view has come to rest: the heights are drawn afresh
    if (ovDirty) { drawOverlay(); ovDirty = false; }
  }

  function drawOverlay() {
    octx.setTransform(1, 0, 0, 1, 0, 0);
    octx.clearRect(0, 0, ov.width, ov.height);
    const k = view.k * dpr, px = 1 / view.k;
    octx.setTransform(k, 0, 0, k, view.x * dpr, view.y * dpr);
    octx.lineJoin = 'round'; octx.lineCap = 'round';
    const ring = (x, y, r, dash) => {
      octx.setLineDash(dash ? [4 * px, 4 * px] : []);
      octx.beginPath(); octx.arc(x, y, r, 0, 6.283);
      octx.strokeStyle = 'rgba(0,0,0,0.6)'; octx.lineWidth = 3 * px; octx.stroke();
      octx.strokeStyle = '#fff'; octx.lineWidth = 1.3 * px; octx.stroke();
      octx.setLineDash([]);
    };
    // the territories a selected border separates, or a selected nation / province
    const parts = highlightParts();
    if (parts.length && G && G.coast) {
      const clip = new Path2D();
      clip.addPath(G.coast);
      if (G.lakes) clip.addPath(G.lakes);
      octx.save(); octx.clip(clip, 'evenodd');
      octx.imageSmoothingEnabled = true;
      octx.drawImage(territoryTint(parts), 0, 0, S.gw * S.cell, S.gh * S.cell);
      octx.restore();
      if (parts.length > 1) { // name tags, so you can tell which side is which
        octx.font = `600 ${12 * px}px "Segoe UI", system-ui, sans-serif`; octx.textAlign = 'center'; octx.textBaseline = 'middle';
        for (const [level, t, ci] of parts) {
          const r = recordOf(level, t), A = (level === 'nation' ? regionMap().nat : regionMap().prov).anchor[t];
          if (!r || !A) continue;
          const tw = octx.measureText(r.name).width + 14 * px, hgt = 20 * px, col = HL[ci];
          octx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.92)`;
          octx.beginPath();
          if (octx.roundRect) octx.roundRect(A.x - tw / 2, A.y - hgt / 2, tw, hgt, 10 * px); else octx.rect(A.x - tw / 2, A.y - hgt / 2, tw, hgt);
          octx.fill();
          octx.fillStyle = '#fff'; octx.fillText(r.name, A.x, A.y + 0.5 * px);
        }
        octx.textBaseline = 'alphabetic';
      }
    }
    // the heights of the land, while they are being shaped
    if (tool === 'elev' && opts.elevView && G && G.coast) {
      const L = heightLayer(), r = view.k / L.k;
      octx.save(); octx.setTransform(1, 0, 0, 1, 0, 0);
      octx.globalAlpha = HEIGHT_ALPHA; octx.imageSmoothingEnabled = true; octx.imageSmoothingQuality = 'high';
      octx.drawImage(L.cv, (view.x - L.x * r) * dpr, (view.y - L.y * r) * dpr, L.cv.width * r, L.cv.height * r);
      octx.restore();
    }
    // the riches of the land and the trade, while the Trade tab is open
    // (and while the riches brush is on, what it paints: T041)
    const richKind = tool === 'riches' && panelTab === 'tool' ? opts.richCh : panelTab === 'trade' && opts.landView !== 'off' ? opts.landView : null;
    if (richKind && G && G.coast) {
      const L = richLayer(richKind), clip = new Path2D();
      clip.addPath(G.coast);
      if (G.lakes) clip.addPath(G.lakes);
      octx.save(); octx.clip(clip, 'evenodd');
      octx.imageSmoothingEnabled = true; octx.imageSmoothingQuality = 'high';
      octx.drawImage(L.cv, 0, 0, L.W, L.H);
      octx.restore();
    }
    if (panelTab === 'trade' && opts.tradeView && S.cities.length) drawTrade(px);
    // selection
    const o = getObj(sel);
    if (o && sel.type !== 'region') {
      octx.strokeStyle = '#f0c060'; octx.lineWidth = 1.5 * px; octx.setLineDash([5 * px, 3 * px]);
      if (sel.type === 'city') { octx.beginPath(); octx.arc(o.x, o.y, Settlements.radius(o) + 5, 0, 6.283); octx.stroke(); }
      else if (sel.type === 'landmark') { const b=Landmarks.bounds(o); octx.beginPath(); octx.ellipse((b.x0+b.x1)/2,(b.y0+b.y1)/2,(b.x1-b.x0)/2+2,(b.y1-b.y0)/2+2,0,0,6.283); octx.stroke(); }
      else if (sel.type === 'label') {
        const b = Symbols.labelBounds(o);
        octx.save(); octx.translate(o.x, o.y); octx.rotate((o.angle || 0) * Math.PI / 180);
        octx.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); octx.restore();
      } else {
        octx.setLineDash([]); octx.globalAlpha = 0.45; octx.lineWidth = 7 * px;
        octx.stroke(Geo.polyPath(o.pts)); octx.globalAlpha = 1;
      }
      octx.setLineDash([]);
    }
    if (drag && drag.type === 'pan') return;
    // tool previews
    if (BRUSH_TOOLS.includes(tool) && drag && drag.type === 'brush') {
      const q = drag.pts;
      octx.save();
      octx.globalAlpha = 0.45; octx.strokeStyle = octx.fillStyle = strokeColor(drag.inv);
      octx.lineWidth = opts.brush * 2;
      if (q.length > 2) octx.stroke(Geo.polyPath(q));
      else { octx.beginPath(); octx.arc(q[0], q[1], opts.brush, 0, 6.283); octx.fill(); }
      octx.restore();
    }
    if (BRUSH_TOOLS.includes(tool) && mouse && !spaceHeld) ring(mouse.x, mouse.y, opts.brush, mouse.shift);
    if (tool === 'elev' && mouse && !spaceHeld) {
      // Inside the inner ring a stroke has its full effect; between the rings it slopes away.
      const band = slopeBand(), k = cellAt(mouse.x, mouse.y);
      if (band > 0.04 && band < 0.97) ring(mouse.x, mouse.y, opts.brush * (1 - band), true);
      if (k >= 0) { // how high the land lies under the pointer
        const txt = S.land[k] >= 128 ? fmtAlt(heights().H[k]) : waters().id[k] > 1 ? 'lake' : 'sea';
        octx.font = `600 ${12 * px}px "Segoe UI", system-ui, sans-serif`; octx.textAlign = 'left'; octx.textBaseline = 'middle';
        const tw = octx.measureText(txt).width + 12 * px, th = 19 * px, tx = mouse.x + 14 * px, ty = mouse.y - 22 * px;
        octx.fillStyle = 'rgba(22,20,18,0.85)';
        octx.beginPath();
        if (octx.roundRect) octx.roundRect(tx, ty - th / 2, tw, th, 9 * px); else octx.rect(tx, ty - th / 2, tw, th);
        octx.fill();
        octx.fillStyle = '#fff'; octx.fillText(txt, tx + 6 * px, ty + 0.5 * px);
        octx.textBaseline = 'alphabetic';
      }
    }
    if (tool === 'range') {
      if (drag && drag.type === 'stroke' && drag.pts.length > 2) {
        const P = Geo.polyPath(drag.pts);
        octx.strokeStyle = 'rgba(120,80,40,0.25)'; octx.lineWidth = opts.rangeWidth; octx.stroke(P);
        octx.strokeStyle = '#fff'; octx.lineWidth = 1.5 * px; octx.stroke(P);
      } else if (mouse) ring(mouse.x, mouse.y, opts.rangeWidth / 2, true);
    }
    if (tool === 'river' && drag && drag.type === 'stroke' && drag.pts.length > 2) {
      const P = Geo.polyPath(drag.pts);
      octx.strokeStyle = 'rgba(0,0,0,0.5)'; octx.lineWidth = 4 * px; octx.stroke(P);
      octx.strokeStyle = '#7fc4e0'; octx.lineWidth = 2 * px; octx.stroke(P);
    }
    if (tool === 'border') {
      if (drag && drag.type === 'stroke' && drag.pts.length > 2) {
        const P = Geo.polyPath(drag.pts);
        octx.strokeStyle = 'rgba(170,50,40,0.3)'; octx.lineWidth = 10; octx.stroke(P);
        octx.setLineDash([8 * px, 4 * px, 0.1 * px, 4 * px]); octx.strokeStyle = '#fff'; octx.lineWidth = 1.8 * px; octx.stroke(P); octx.setLineDash([]);
      }
      const s = mouse && !spaceHeld && borderSnap(mouse.x, mouse.y);
      if (s) ring(s.x, s.y, 7, false);
    }
    if (tool === 'road') {
      if (drag && drag.type === 'road' && drag.free && drag.pts.length > 2) {
        octx.setLineDash([5 * px, 4 * px]); octx.strokeStyle = '#fff'; octx.lineWidth = 2 * px; octx.stroke(Geo.polyPath(drag.pts)); octx.setLineDash([]);
      }
      if (mouse) {
        const s = snapPoint(mouse);
        if (s.id != null || s.x !== r1(mouse.x)) ring(s.x, s.y, s.id != null ? 20 : 6, false);
        if (roadFrom) {
          ring(roadFrom.x, roadFrom.y, 8, false);
          octx.setLineDash([6 * px, 5 * px]); octx.strokeStyle = '#fff'; octx.lineWidth = 1.5 * px;
          octx.beginPath(); octx.moveTo(roadFrom.x, roadFrom.y); octx.lineTo(s.x, s.y); octx.stroke(); octx.setLineDash([]);
        }
      }
    }
    if (tool === 'city' && mouse) ring(mouse.x, mouse.y, opts.cityCls === 'auto' ? 10 : Settlements.radius({ cls: opts.cityCls, stage: opts.cityStage === 'auto' ? 3 : +opts.cityStage }), landAt(mouse.x, mouse.y) < 128);
    if (tool === 'landmark' && mouse) ring(mouse.x, mouse.y, Landmarks.radius({ size: 1 }), false);
  }

  // ---------- view ----------
  function resize() {
    const r = stage.getBoundingClientRect();
    const first = !cw;
    cw = r.width; ch = r.height; dpr = window.devicePixelRatio || 1;
    for (const c of [canvas, ov]) {
      c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr);
      c.style.width = cw + 'px'; c.style.height = ch + 'px';
    }
    frameView = null;
    if (first && S) fitView();
    renderDirty = ovDirty = true;
  }
  function fitK() { return Math.min((cw - 60) / S.W, (ch - 60) / S.H); }
  function fitView() {
    cam = null;
    view.k = fitK(); view.x = (cw - S.W * view.k) / 2; view.y = (ch - S.H * view.k) / 2;
    renderDirty = ovDirty = true; updateZoomLabel();
  }
  function zoomAt(sx, sy, f) {
    cam = null;
    const nk = clamp(view.k * f, fitK() * 0.5, 8);
    const wx = (sx - view.x) / view.k, wy = (sy - view.y) / view.k;
    view.k = nk; view.x = sx - wx * nk; view.y = sy - wy * nk;
    navUntil = performance.now() + 180; renderDirty = ovDirty = true; updateZoomLabel();
  }
  function updateZoomLabel() { $('#zoomLabel').textContent = Math.round(view.k * 100) + '%'; }

  // ---------- linked navigation (ticket T038) ----------
  // A link of the side panel to a place, a nation or province, or a river selects it and moves the view to it in a
  // short eased motion (CAM.ms, the longer the further), from wherever the view is: a place is centred at the zoom
  // there is; a territory or a river is centred, and the view zoomed out only as far as its bounds need to show whole
  // with CAM.pad of the map's view to spare on each side (never in). Dragging, the wheel, a zoom key or a fit stops the
  // motion at once; another link starts a new one from where the view is. Where the reader asks for reduced motion the
  // view is set at once. The view only: nothing of the world is touched, and the trade is not reckoned again while
  // the view moves (the panel is drawn once, on selecting). A selection made on the map moves no view.
  const CAM = { ms: [400, 700], pad: 0.08 };
  let cam = null;
  const reducedMotion = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // (what a link leads to: a point, or the bounds to show; null where it is no longer on the map)
  function camTarget(s) {
    const o = getObj(s);
    if (!o) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    if (s.type === 'region') {
      const R = regionMap(), M = o.level === 'nation' ? R.nat : R.prov, t = M.at(o.x, o.y), id = M.id, gw = S.gw, c = S.cell;
      if (t >= 0) for (let k = 0; k < id.length; k++) if (id[k] === t) { const i = k % gw, j = (k / gw) | 0; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
      return x0 <= x1 ? { box: [x0 * c, y0 * c, (x1 + 1) * c, (y1 + 1) * c] } : { x: o.x, y: o.y };
    }
    if (Array.isArray(o.pts) && o.pts.length >= 2) {
      for (let i = 0; i < o.pts.length; i += 2) { x0 = Math.min(x0, o.pts[i]); x1 = Math.max(x1, o.pts[i]); y0 = Math.min(y0, o.pts[i + 1]); y1 = Math.max(y1, o.pts[i + 1]); }
      return { box: [x0, y0, x1, y1] };
    }
    return typeof o.x === 'number' ? { x: o.x, y: o.y } : null;
  }
  // (the view's centre and zoom as they are, in the map's units; and where the view ends for a target T, the motion
  // begun at zoom k0, in the map's view as it is now: so a window resized on the way still ends with T centred)
  const camNow = () => ({ cx: (cw / 2 - view.x) / view.k, cy: (ch / 2 - view.y) / view.k, k: view.k });
  function camEnd(T, k0) {
    if (!T.box) return { cx: T.x, cy: T.y, k: k0 };
    const [x0, y0, x1, y1] = T.box, fit = Math.min(cw * (1 - 2 * CAM.pad) / Math.max(x1 - x0, 1), ch * (1 - 2 * CAM.pad) / Math.max(y1 - y0, 1));
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, k: clamp(Math.min(k0, fit), fitK() * 0.5, 8) };
  }
  function goTo(s) {
    const T = s && camTarget(s);
    if (!T) { toast('That is no longer on the map'); return false; }
    select(s);
    const from = camNow(), to = camEnd(T, from.k);
    const far = Math.hypot(to.cx - from.cx, to.cy - from.cy) * from.k / Math.max(1, Math.hypot(cw, ch)) + Math.abs(Math.log(to.k / from.k));
    cam = { T, from, k0: from.k, t0: performance.now(), ms: reducedMotion() ? 0 : Math.round(CAM.ms[0] + (CAM.ms[1] - CAM.ms[0]) * Math.min(1, far)) };
    camStep(cam.ms ? cam.t0 : Infinity);
    return true;
  }
  // (the view at time now of the motion: eased in and out, the zoom by its ratio; at its end the motion is over)
  function camStep(now) {
    if (!cam) return;
    const p = cam.ms > 0 ? clamp((now - cam.t0) / cam.ms, 0, 1) : 1, e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    const a = cam.from, b = camEnd(cam.T, cam.k0), k = a.k * Math.pow(b.k / a.k, e);
    view.k = k; view.x = cw / 2 - (a.cx + (b.cx - a.cx) * e) * k; view.y = ch / 2 - (a.cy + (b.cy - a.cy) * e) * k;
    if (p >= 1) { cam = null; navUntil = 0; } else navUntil = performance.now() + 180;
    renderDirty = ovDirty = true; updateZoomLabel();
  }

  function toWorld(e) {
    const r = ov.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
    return { x: (sx - view.x) / view.k, y: (sy - view.y) / view.k, sx, sy, shift: e.shiftKey };
  }
  function setCursor(c) {
    if (!c) {
      if (spaceHeld || tool === 'pan') c = 'grab';
      else if (BRUSH_TOOLS.includes(tool)) c = 'none';
      else if (tool === 'select') c = 'default';
      else c = 'crosshair';
    }
    ov.style.cursor = c;
  }

  // ---------- pointer input ----------
  ov.addEventListener('contextmenu', e => e.preventDefault());
  ov.addEventListener('pointerdown', e => {
    cam = null; // (a hand on the map stops a linked motion: T038)
    if (e.button === 2) { roadFrom = null; drag = null; ovDirty = true; setHint(); return; }
    ov.setPointerCapture(e.pointerId);
    const p = toWorld(e);
    if (e.button === 1 || spaceHeld || tool === 'pan') {
      drag = { type: 'pan', sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
      setCursor('grabbing'); e.preventDefault(); return;
    }
    if (e.button !== 0) return;
    if (BRUSH_TOOLS.includes(tool)) {
      if (tool === 'elev' && opts.elevMode === 'level' && e.shiftKey) pickHeight(p); // (Shift has no opposite to level)
      else drag = { type: 'brush', pts: [p.x, p.y], inv: e.shiftKey };
    } else if (tool === 'range' || tool === 'river' || tool === 'border') drag = { type: 'stroke', pts: [p.x, p.y] };
    else if (tool === 'road') drag = { type: 'road', pts: [p.x, p.y], sx: e.clientX, sy: e.clientY, free: false };
    else if (tool === 'city') placeCity(p);
    else if (tool === 'landmark') placeLandmark(p);
    else if (tool === 'label') placeLabel(p);
    else if (tool === 'select') {
      const h = hitTest(p, true);
      select(h);
      const o = getObj(h);
      if (o && (h.type === 'city' || h.type === 'label' || h.type === 'landmark')) drag = { type: 'move', obj: o, kind: h.type, ox: p.x - o.x, oy: p.y - o.y, moved: false };
    }
    ovDirty = true;
  });

  ov.addEventListener('pointermove', e => {
    const p = toWorld(e);
    mouse = p; ovDirty = true;
    if (!drag) {
      if (tool === 'select' && !spaceHeld) setCursor(hitTest(p) ? 'pointer' : 'default');
      return;
    }
    const minStep = 3 / view.k;
    switch (drag.type) {
      case 'pan':
        view.x = drag.vx + (e.clientX - drag.sx); view.y = drag.vy + (e.clientY - drag.sy);
        navUntil = performance.now() + 180; renderDirty = true;
        break;
      case 'brush': {
        const q = drag.pts;
        if (Math.hypot(p.x - q[q.length - 2], p.y - q[q.length - 1]) >= minStep) q.push(p.x, p.y);
        break;
      }
      case 'stroke': {
        const q = drag.pts;
        if (Math.hypot(p.x - q[q.length - 2], p.y - q[q.length - 1]) >= minStep) q.push(p.x, p.y);
        break;
      }
      case 'road': {
        if (!drag.free && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) drag.free = true;
        const q = drag.pts;
        if (drag.free && Math.hypot(p.x - q[q.length - 2], p.y - q[q.length - 1]) >= minStep) q.push(p.x, p.y);
        break;
      }
      case 'move': {
        if (!drag.moved) { pushUndo(); drag.moved = true; painting = true; }
        const o = drag.obj;
        o.x = r1(p.x - drag.ox); o.y = r1(p.y - drag.oy);
        if (drag.kind === 'city') for (const r of S.roads) {
          if (r.a === o.id) { r.pts[0] = o.x; r.pts[1] = o.y; }
          if (r.b === o.id) { r.pts[r.pts.length - 2] = o.x; r.pts[r.pts.length - 1] = o.y; }
        }
        if (drag.kind !== 'label') touched('obj'); else { renderDirty = true; scheduleSave(); } // (a landmark takes the form of the place it is moved to)
        break;
      }
    }
  });

  function endDrag(e) {
    if (!drag) return;
    const d = drag, p = toWorld(e);
    drag = null;
    switch (d.type) {
      case 'pan': navUntil = 0; renderDirty = true; break;
      case 'brush': if (tool === 'riches') paintRiches(d.pts, d.inv); else { pushUndo(); applyStroke(d.pts, d.inv); } break;
      case 'stroke':
        if (tool === 'range') { pushUndo(); makeRange(d.pts); changed('ter'); touched('ter'); }
        else if (tool === 'border') {
          const res = makeBorder(d.pts, opts.borderWander);
          if (res.pts) {
            pushUndo();
            S.borders.push({ id: nid(), pts: res.pts, kind: opts.borderKind });
            touched('obj');
          } else toast(res.err);
        } else {
          const res = makeRiver(d.pts);
          if (res.pts) {
            pushUndo();
            const river = { id: nid(), pts: res.pts, width: opts.riverWidth };
            S.rivers.push(river); touched('obj');
            const cut = riversCut([river]);
            if (opts.riverName && !res.fork) { nameRiver(river, riverName(river)); touched('obj'); } // (a fork is part of the river it leaves)
            if (res.fork) toast('A fork — the water divides between the two rivers, by their sizes');
            else if (cut >= 30) toast(`The river runs downhill from where you began it — it has cut ${fmtAlt(cut)} into the land to keep doing so`);
          } else toast(res.err);
        }
        break;
      case 'road':
        if (d.free && d.pts.length >= 6) {
          let pts = Geo.chaikinOpen(Geo.resample(d.pts, 6), 2);
          const a = snapPoint({ x: pts[0], y: pts[1] }), b = snapPoint({ x: pts[pts.length - 2], y: pts[pts.length - 1] });
          pts[0] = a.x; pts[1] = a.y; pts[pts.length - 2] = b.x; pts[pts.length - 1] = b.y;
          pushUndo();
          if (!addRoadPieces(roundPts(pts), a.id, b.id, opts.roadSize, false)) toast('That road already exists');
          touched('obj');
        } else roadClick(p);
        break;
      case 'move':
        painting = false;
        if (d.moved && d.kind === 'city') { keepBordersClear([d.obj]); arrangeCityNames([d.obj]); }
        if (d.moved && d.kind === 'landmark') arrangeCityNames([d.obj]);
        if (d.moved && d.kind === 'city' && S.roads.filter(r => r.a === d.obj.id || r.b === d.obj.id).map(r => rerouteRoad(r)).includes(false)) toast(BARRED);
        if (d.moved) touched('obj');
        break;
    }
    setCursor(); ovDirty = true;
  }
  ov.addEventListener('pointerup', endDrag);
  ov.addEventListener('pointercancel', endDrag);
  ov.addEventListener('pointerleave', () => { if (!drag) { mouse = null; ovDirty = true; } });

  function roadClick(p) {
    const s = snapPoint(p);
    if (!roadFrom) { roadFrom = s; setHint('Now click the destination — Esc or right-click to stop'); ovDirty = true; return; }
    if (Math.hypot(s.x - roadFrom.x, s.y - roadFrom.y) < 4) { roadFrom = null; setHint(); return; }
    pushUndo();
    if (addRoad(roadFrom, s, opts.roadSize, opts.smartRoad) === null) { undo.pop(); updateUndoButtons(); return; } // (no way there: nothing was built)
    roadFrom = s;
    setHint('Road added — click another place to continue, Esc to stop');
  }

  ov.addEventListener('wheel', e => {
    e.preventDefault();
    const r = ov.getBoundingClientRect();
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 16;
    zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-dy * 0.0015));
  }, { passive: false });

  // ---------- keyboard ----------
  window.addEventListener('keydown', e => {
    // (a box, a list or a slider of the side panel has no undo of its own: Ctrl+Z and Ctrl+Y undo and redo the map's
    // steps there too. A field typed into keeps the browser's own. Repair T053.R04)
    if (e.target.matches && e.target.matches('input, textarea, select')) {
      if (e.key === 'Escape') e.target.blur();
      else if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key) && e.target.matches('select, input[type=checkbox], input[type=range]') && e.target.closest('#panel')) { e.preventDefault(); if (e.shiftKey || e.key.toLowerCase() === 'y') doRedo(); else doUndo(); }
      return;
    }
    if ($('dialog[open]')) return;
    const key = e.key, mod = e.ctrlKey || e.metaKey;
    if (mod && key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo(); return; }
    if (mod && key.toLowerCase() === 'y') { e.preventDefault(); doRedo(); return; }
    if (mod && key.toLowerCase() === 's') { e.preventDefault(); saveFile(); return; }
    if (mod && key.toLowerCase() === 'o') { e.preventDefault(); $('#fileImport').click(); return; }
    if (mod && key.toLowerCase() === 'e') { e.preventDefault(); openExport(); return; }
    if (mod || e.altKey) return;
    // (Space holds the map to pan it; on a button or a foldout's heading it presses that, as everywhere)
    if (key === ' ' && e.target.closest && e.target.closest('button, summary, a[href]')) return;
    if (key === ' ') { if (!spaceHeld) { spaceHeld = true; setCursor(); ovDirty = true; } e.preventDefault(); return; }
    if (key === 'Shift') { if (mouse) { mouse.shift = true; ovDirty = true; } return; }
    // (not while a button of the panel has the focus: a row of − chips invites the key that deletes the place)
    if (key === 'Delete' || key === 'Backspace') { if (e.target.closest && e.target.closest('#panel')) return; deleteSel(); e.preventDefault(); return; }
    if (key === 'Escape') { roadFrom = null; drag = null; painting = false; select(null); setHint(); return; }
    if (key === '[' || key === ']') {
      if (tool === 'range') opts.rangeWidth = clamp(Math.round(opts.rangeWidth * (key === ']' ? 1.15 : 0.87)), 30, 250);
      else opts.brush = clamp(Math.round(opts.brush * (key === ']' ? 1.15 : 0.87)), 5, 250);
      renderPanel(); ovDirty = true; return;
    }
    if (key === '+' || key === '=') { zoomAt(cw / 2, ch / 2, 1.25); return; }
    if (key === '-' || key === '_') { zoomAt(cw / 2, ch / 2, 0.8); return; }
    if (key === '0') { fitView(); return; }
    const t = TOOLS.find(t => t.key && t.key.toLowerCase() === key.toLowerCase());
    if (t) setTool(t.id);
  });
  window.addEventListener('keyup', e => {
    if (e.key === ' ') { spaceHeld = false; setCursor(); ovDirty = true; }
    if (e.key === 'Shift' && mouse) { mouse.shift = false; ovDirty = true; }
  });

  // ---------- UI ----------
  function el(tag, attrs = {}, ...kids) {
    const e = document.createElement(tag);
    for (const k in attrs) {
      const v = attrs[k];
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids) if (kid != null) e.append(kid);
    return e;
  }
  function rangeCtl(label, value, min, max, step, onInput, fmt = v => v) {
    const out = el('span', { class: 'val' }, String(fmt(value)));
    const inp = el('input', { type: 'range', min, max, step, value });
    inp.addEventListener('input', () => { out.textContent = fmt(+inp.value); onInput(+inp.value); });
    return el('label', { class: 'ctl' }, el('div', { class: 'row' }, el('span', {}, label), out), inp);
  }
  function selectCtl(label, value, options, onChange) {
    const s = el('select', {}, ...options.map(([v, t]) => el('option', { value: v, selected: v === value }, t)));
    s.addEventListener('change', () => onChange(s.value));
    return el('label', { class: 'ctl' }, el('div', { class: 'row' }, el('span', {}, label)), s);
  }
  // A list to do one thing from, such as Add a building: what is chosen is done when it is chosen, with the mouse, from the
  // list opened (Alt+↓, Space or F4, then Enter), or with Enter on the list shut. Going through it shut with the arrow
  // keys or a letter, which changes its value at every key, does nothing; what was gone to and not chosen is put back as
  // it loses the focus. (Repair T053.R04: 'Add a building' added the first thing at the first arrow key.) attrs: as el's.
  function chooseCtl(label, attrs, options, onChoose) {
    const s = el('select', attrs, ...options.map(([v, t]) => el('option', { value: v }, t)));
    let keyed = false;
    const choose = () => { const v = s.value; keyed = false; s.value = options[0][0]; if (v) onChoose(v); };
    // (a key going through the list shut changes it between its keydown and its keyup; one that opens it has no keyup
    // here, and nor have the keys within the list opened, which change it only as it is shut on a choice. Enter on it
    // shut, or shutting it opened on what it showed (no change then), is a choice too)
    s.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); choose(); } else keyed = !(e.key === 'F4' || e.key === ' ' || (e.altKey && /^Arrow(Down|Up)$/.test(e.key)) || /^(Alt|Shift|Control|Meta|Tab|Escape)$/.test(e.key)); });
    s.addEventListener('keyup', e => { keyed = false; if (e.key === 'Enter') choose(); });
    s.addEventListener('change', () => { if (!keyed) choose(); });
    s.addEventListener('blur', () => { keyed = false; s.value = options[0][0]; });
    return el('label', { class: 'ctl' }, el('div', { class: 'row' }, el('span', {}, label)), s);
  }
  function checkCtl(label, checked, onChange) {
    const c = el('input', { type: 'checkbox', checked });
    c.addEventListener('change', () => onChange(c.checked));
    return el('label', { class: 'check' }, c, label);
  }
  function textCtl(label, value, onInput, dice) {
    const inp = el('input', { type: 'text', value });
    inp.addEventListener('input', () => onInput(inp.value));
    const row = el('div', { class: 'textrow' }, inp);
    if (dice) row.append(el('button', { title: 'Suggest a name', onclick: () => { inp.value = dice(); onInput(inp.value); } }, '🎲'));
    return el('label', { class: 'ctl' }, el('div', { class: 'row' }, el('span', {}, label)), row);
  }
  // A number typed in; onInput is called with every value that lies within min and max.
  function numCtl(label, value, min, max, onInput, title) {
    const inp = el('input', { type: 'number', min, max, step: 'any', value, title });
    inp.addEventListener('input', () => { const v = inp.value === '' ? NaN : +inp.value; if (v >= min && v <= max) onInput(v); });
    return el('label', { class: 'ctl' }, el('div', { class: 'row' }, el('span', {}, label)), inp);
  }
  // (each button says whether it is the one chosen, to a screen reader as well; label: what the row chooses)
  function segCtl(options, value, onChange, label) {
    const wrap = el('div', { class: 'seg', role: 'group', 'aria-label': label || null });
    for (const [v, t] of options) {
      wrap.append(el('button', {
        class: v === value ? 'on' : '', 'aria-pressed': v === value ? 'true' : 'false', onclick: () => {
          for (const b of wrap.children) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }
          const b = wrap.children[options.findIndex(o => o[0] === v)];
          b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
          onChange(v);
        },
      }, t));
    }
    return wrap;
  }

  function buildToolbar() {
    const nav = $('#tools');
    for (const t of TOOLS) {
      if (t.group) { nav.append(el('div', { class: 'grp' }, t.group)); continue; }
      nav.append(el('button', {
        class: 'tool', 'data-tool': t.id, title: `${TOOL_TITLE[t.id] || t.name}${t.key ? ` (${t.key})` : ''}`, onclick: () => setTool(t.id),
        html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[t.id]}</svg><span>${t.name}</span>`,
      }));
    }
  }

  function setTool(id) {
    tool = id; roadFrom = null; panelTab = 'tool';
    for (const b of document.querySelectorAll('.tool')) b.classList.toggle('active', b.dataset.tool === id);
    setCursor(); setHint(); renderPanel(); ovDirty = true;
  }
  function setHint(txt) { $('#hint').textContent = txt || HINTS[tool] || ''; }
  let toastTimer = 0;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  // Sample of the symbols a terrain brush draws, in the current map style.
  const PREVIEW = {
    mountains: ['mountain', 'mountain', 'mountain'], hills: ['hill', 'hill', 'hill', 'hill'], forest: ['tree', 'tree', 'tree', 'tree', 'tree'],
    pines: ['pine', 'pine', 'pine', 'pine', 'pine'], desert: ['dune', 'dune', 'dune'], swamp: ['swamp', 'swamp', 'swamp', 'swamp'],
  };
  // For a biome brush: how open land, forest, hills and mountains look inside it ([kind, material] or kind).
  const BIOME_PREVIEW = {
    jungle: [['fern', 'fern'], ['jungle', 'palm'], [['hill', 'jungle']], [['mountain', 'jungle']]],
    tundra: [['tuft', 'snowpatch'], [['tree', 'tundra'], 'spruce'], [['hill', 'tundra']], [['mountain', 'tundra']]],
    glacier: [['crevasse', 'serac'], [['tree', 'glacier'], 'spruce'], [['hill', 'glacier']], [['mountain', 'glacier']]],
    mushrooms: [['minishroom', 'minishroom'], ['shroom', 'inkcap'], [['hill', 'mushroom']], [['mountain', 'mushroom']]],
    blessed: [['flowers', 'sparkle'], ['bloom', 'bloom'], [['hill', 'blessed']], [['mountain', 'blessed']]],
    cursed: [['grave', 'fissure'], ['deadtree', 'deadpine'], ['barrow'], [['mountain', 'cursed']]],
    ashlands: [['lava', 'lava'], ['charred', ['pine', 'ash']], [['hill', 'ash']], ['volcano']],
  };
  const PREVIEW_COLS = ['Open land', 'Forest', 'Hills', 'Mountains'];
  const PREVIEW_SIZE = {
    volcano: 0.55, cinder: 0.62, mountain: 0.9, serac: 0.85, jungle: 0.75, palm: 0.75, tree: 0.62, pine: 0.7, spruce: 0.62, shroom: 0.8,
    inkcap: 0.8, bloom: 0.66, deadtree: 0.72, deadpine: 0.72, charred: 0.62, hill: 0.62, barrow: 0.62, fern: 0.45, minishroom: 0.5,
  };
  function spritePreview(id) {
    const cols = BIOME_PREVIEW[id], kinds = PREVIEW[id];
    if (!cols && !kinds) return null;
    const W = 262, H = cols ? 94 : 78, base = cols ? H - 20 : H - 12, d = window.devicePixelRatio || 1, cv = el('canvas', { class: 'preview' }), p = pal();
    cv.width = W * d; cv.height = H * d;
    const g = cv.getContext('2d'), tint = p.tintAlpha && (cols ? p.btints && p.btints[BIO[id]] : p.tints && p.tints[TER[id]]);
    g.fillStyle = p.land; g.fillRect(0, 0, cv.width, cv.height);
    if (tint) { g.fillStyle = `rgba(${tint[0]},${tint[1]},${tint[2]},${Math.min(1, p.tintAlpha * (tint[3] || 1))})`; g.fillRect(0, 0, cv.width, cv.height); }
    const list = [], sz = kind => (base - 4) * (PREVIEW_SIZE[kind] || 0.42);
    if (cols) {
      cols.forEach((col, ci) => col.forEach((e, i) => {
        const [kind, m] = Array.isArray(e) ? e : [e];
        list.push({ kind, m, x: (ci + (i + 1) / (col.length + 1)) * W / 4, y: base - (i % 2) * 3, s: sz(kind), v: ci * 5 + i * 3 + 1, fl: i % 2 ? -1 : 1 });
      }));
    } else kinds.forEach((kind, i) => list.push({ kind, x: (i + 0.5) * W / kinds.length, y: base - (i % 2) * 4, s: sz(kind) * 1.1, v: i * 7 + 3, fl: i % 2 ? -1 : 1 }));
    list.sort((a, b) => a.y - b.y);
    Symbols.drawAll(g, list, d, 0, 0, p, { x0: -1e9, y0: -1e9, x1: 1e9, y1: 1e9 });
    if (cols) {
      g.setTransform(d, 0, 0, d, 0, 0);
      g.font = '600 9.5px "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = p.label; g.globalAlpha = 0.8;
      PREVIEW_COLS.forEach((t, i) => g.fillText(t, (i + 0.5) * W / 4, H - 5));
      g.globalAlpha = 1;
    }
    return cv;
  }

  // The landmarks, in the current map style: on Auto the ten kinds as they are on open land, else one kind in each
  // of the places it can stand in (each on that place's ground).
  function landmarkPreview(kind) {
    const all = kind === 'auto', list = all ? Landmarks.KINDS.map(k => [k[0], 'plains', k[1]]) : Landmarks.PLACES.map(p => [kind, p[0], Landmarks.variantName(kind, p[0])]);
    const cols = all ? 5 : 4, rows = Math.ceil(list.length / cols), W = 262, cw = W / cols, chh = all ? 66 : 72, d = window.devicePixelRatio || 1, cv = el('canvas', { class: 'preview' }), p = pal();
    cv.width = W * d; cv.height = rows * chh * d;
    const g = cv.getContext('2d');
    Settlements.setScale(Settlements.scaleFor(S));
    list.forEach(([kd, place, text], n) => {
      const x = (n % cols) * cw, y = Math.floor(n / cols) * chh, bi = BIO_KIND.indexOf(place), ti = TER[place];
      const b=Landmarks.bounds({kind:kd,size:1}), artHeight=chh-20;
      const k=Math.min((cw-8)/(b.x1-b.x0),(artHeight-6)/(b.y1-b.y0));
      const tint = p.tintAlpha && (bi > 0 ? p.btints && p.btints[bi] : ti > 0 ? p.tints && p.tints[ti] : null);
      g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = place === 'sea' ? p.water : place === 'lake' ? p.river : p.land; g.fillRect(x, y, cw + 1, chh + 1);
      if (tint) { g.fillStyle = `rgba(${tint[0]},${tint[1]},${tint[2]},${Math.min(1, p.tintAlpha * (tint[3] || 1))})`; g.fillRect(x, y, cw + 1, chh + 1); }
      g.setTransform(d*k,0,0,d*k,(x+cw/2-(b.x0+b.x1)*k/2)*d,(y+artHeight/2-(b.y0+b.y1)*k/2)*d);
      Landmarks.draw(g, { kind: kd, x: 0, y: 0, seed: 77 + n * 13, size: 1 }, place, p);
      g.setTransform(d, 0, 0, d, 0, 0);
      g.font = '600 8.5px "Segoe UI", system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = place === 'sea' || place === 'lake' ? p.seaLabel : p.label; g.globalAlpha = 0.85;
      g.fillText(text, x + cw / 2, y + chh - 4, cw - 3);
      g.globalAlpha = 1;
    });
    return cv;
  }

  // Show every tool without scrolling: when the window is too short, drop the labels, then add a column.
  function fitToolbar() {
    const app = $('#app'), nav = $('#tools');
    app.classList.remove('tools-icons', 'tools-3');
    if (nav.scrollHeight <= nav.clientHeight + 1) return;
    app.classList.add('tools-icons');
    if (nav.scrollHeight <= nav.clientHeight + 1) return;
    app.classList.add('tools-3');
  }

  // The side panel has three tabs: the tool in hand with what is selected and the map's settings, the sizes, and
  // the trade (which is also shown on the map while its tab is open).
  // The panel is drawn anew after every change; the control that had the focus has it again, and the panel stays
  // scrolled where it was while the same thing is shown in the same tab. Where the selection changed from within the
  // panel (a partner pressed), the focus goes to the name of what is shown now. (repair T009.R01: it used to fall to
  // the page, and the next Tab began again at the toolbar)
  let panelWas = '';
  // (a control, as a key that finds it again: a foldout's own key, or its kind, its words and how many of the same
  // come before it. A list, a box or a slider by the words of its label, not by its options or its value; a heading
  // by its own first words, keyText: repair T053.R04)
  const ctlText = q => { const l = q.matches('select, input') && q.labels && q.labels[0]; return (q.getAttribute('aria-label') || (l ? (l.querySelector('.row > span') || l).textContent : '') || q.textContent || '').trim(); };
  // (a heading by its own first words, without what is said small beside it: "Buildings", not "Buildings set by hand")
  const headText = h => (h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild.textContent : ctlText(h)).trim();
  const keyText = q => (/^H[2-6]$/.test(q.tagName) ? headText(q) : ctlText(q));
  // (a control in a foldout, such as a building's card, is found in that foldout; the heading it stood under, the
  // kind of building of its card and the card's place among the cards are kept to fall back on, and the controls it
  // gives way to, data-focus)
  function focusKey(P) {
    const a = document.activeElement;
    if (!a || a === P || !P.contains(a)) return null;
    const hs = [...P.querySelectorAll('h2, h3, h4')].filter(h => h.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING), h = hs[hs.length - 1];
    const under = h ? { tag: h.tagName, text: headText(h) } : null, d = a.closest('details[data-fold]'), card = a.closest('.good[data-k]'), at = card && card.parentElement ? [...card.parentElement.children].indexOf(card) : -1;
    if (d && a.matches('summary')) return { fold: d.dataset.fold, kind: card ? card.dataset.k : null, at, under };
    const scope = d || P, text = keyText(a), same = [...scope.querySelectorAll(a.tagName)].filter(q => keyText(q) === text);
    return { tag: a.tagName, text, i: same.indexOf(a), card: d ? d.dataset.fold : null, kind: card ? card.dataset.k : null, at, slot: (a.dataset && a.dataset.focus) || null, tab: !!a.closest('.tabs'), under };
  }
  // (where the control is gone or off now: the next control of its card that can be pressed, else the card's
  // heading; where the card is gone, a card of the same kind that is open (one whose level its own control changed),
  // else the card that stands in its place now; where a control gave way to another (data-focus: setting the
  // buildings by hand, the list to add to, letting the place build for itself), that other; else the heading the
  // control stood under; and never the page. A heading is given the focus anew each time it is drawn: repair
  // T053.R04, where it lost it as the panel was drawn again a moment later, and the focus fell to the panel)
  function refocus(P, k) {
    const usable = q => !!q && !q.disabled && q.offsetParent !== null;
    const foldOf = key => [...P.querySelectorAll('details[data-fold]')].find(q => q.dataset.fold === key) || null;
    const openOfKind = () => { const c = k.kind ? [...P.querySelectorAll('.good[data-k]')].find(q => q.dataset.k === k.kind && q.querySelector('details[data-fold][open]')) : null; return c ? c.querySelector('details[data-fold]') : null; };
    // (the card that stands where the one that is gone stood: its foldout's heading, or its first control)
    const inPlace = () => { const g = [...P.querySelectorAll('.bgrid')].find(q => q.offsetParent !== null), c = g && k.at >= 0 ? g.children[Math.min(k.at, g.children.length - 1)] : null; return c ? c.querySelector('details[data-fold] > summary') || c.querySelector('button') : null; };
    let t = null;
    if (k.fold) { const d = foldOf(k.fold) || openOfKind(); t = d ? d.querySelector('summary') : inPlace(); }
    else {
      const d = k.card ? foldOf(k.card) || openOfKind() : null, scope = d || (k.card ? null : P);
      if (scope) { const same = [...scope.querySelectorAll(k.tag)].filter(q => keyText(q) === k.text); t = same[k.i] || same[0] || null; }
      if (!usable(t) && d) t = [...d.querySelectorAll('button, select, input')].find(usable) || d.querySelector('summary');
      if (!usable(t) && k.card && !d) t = inPlace();
    }
    if (!usable(t) && k.slot) t = [...P.querySelectorAll('[data-focus]')].find(q => q.dataset.focus === k.slot && usable(q)) || t;
    if (!usable(t) && k.under) t = [...P.querySelectorAll(k.under.tag)].find(q => headText(q) === k.under.text) || t;
    if (!usable(t)) t = P;
    if (t !== P && /^H[2-6]$/.test(t.tagName)) t.tabIndex = -1;
    t.focus({ preventScroll: true });
    if (document.activeElement !== t) P.focus({ preventScroll: true });
  }
  function renderPanel() {
    const P = $('#panel'), now = panelTab + ':' + (sel ? sel.type + ':' + sel.id : ''), same = now === panelWas, key = focusKey(P), top = P.scrollTop;
    panelWas = now;
    drawPanel(P);
    // (the built-in help's marks and tips on what was drawn, before the focus is given back: H002)
    if (typeof Help !== 'undefined') Help.attach(P);
    if (same) { P.scrollTop = top; if (key) refocus(P, key); }
    else if (key && key.tab) refocus(P, key);
    else if (key) { const h = P.querySelector('.sname, .sec h3'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } else P.focus({ preventScroll: true }); }
  }
  function drawPanel(P) {
    // (the Trade tab has a wide panel of its own, and the map makes room for it: repair T009.R01)
    const app = $('#app'), wide = panelTab === 'trade';
    // (the map keeps its middle where it was: across, and on a small screen, where the Trade tab takes more of the
    // height, up and down too)
    if (app && app.classList.contains('trade-wide') !== wide) { const was = cw, wasH = ch; app.classList.toggle('trade-wide', wide); resize(); if (was) view.x += (cw - was) / 2; if (wasH) view.y += (ch - wasH) / 2; }
    P.innerHTML = '';
    P.append(el('div', { class: 'tabs', role: 'group', 'aria-label': 'Side panel' }, ...[['tool', 'Tool & map'], ['sizes', 'Sizes'], ['trade', 'Trade']].map(([id, name]) =>
      el('button', { class: id === panelTab ? 'on' : '', 'aria-pressed': id === panelTab ? 'true' : 'false', onclick: () => { panelTab = id; ovDirty = true; renderPanel(); } }, name))));
    if (panelTab === 'sizes') { P.append(sizesSection()); return; }
    if (panelTab === 'trade') { P.append(tradeSection()); return; }
    const t = TOOLS.find(x => x.id === tool);
    const sec = el('section', { class: 'sec' }, el('h3', {}, TOOL_TITLE[tool] || t.name), el('p', { class: 'hint' }, HINTS[tool]));
    if (tool === 'elev') elevationPanel(sec);
    else if (tool === 'riches') richesPanel(sec);
    else if (BRUSH_TOOLS.includes(tool)) {
      const pv = spritePreview(tool);
      if (pv) sec.append(pv);
      if (BIOME_DETAIL[tool]) sec.append(el('p', { class: 'hint' }, BIOME_DETAIL[tool] + ' Only the look changes: the terrain underneath stays exactly as you painted it.'));
      if (BIOME_PULL[tool]) sec.append(el('p', { class: 'hint' }, BIOME_PULL[tool]));
      sec.append(el('p', { class: 'hint' }, 'Sketch the rough area — the natural edges and details are drawn when you release the mouse.'));
      sec.append(rangeCtl('Brush size', opts.brush, 5, 250, 1, v => { opts.brush = v; ovDirty = true; }));
      sec.append(rangeCtl('Natural edge', opts.rough, 0, 100, 1, v => { opts.rough = v; }, v => v + '%'));
      if (tool === 'land' || tool === 'water') {
        sec.append(rangeCtl('New land lies at', opts.landElev, 0, 2000, 10, v => { opts.landElev = v; }, fmtAlt));
        sec.append(el('p', { class: 'hint' }, 'The height above the sea of the land you paint (from 40 m it meets the sea in cliffs). The Elevation tool shapes it further.'));
      }
    } else if (tool === 'range') {
      sec.append(rangeCtl('Range width', opts.rangeWidth, 30, 250, 1, v => { opts.rangeWidth = v; ovDirty = true; }));
      sec.append(rangeCtl('Natural edge', opts.rough, 0, 100, 1, v => { opts.rough = v; }, v => v + '%'));
      sec.append(checkCtl('Add foothills', opts.foothills, v => { opts.foothills = v; }));
    } else if (tool === 'river') {
      sec.append(rangeCtl('Size', opts.riverWidth, 0.8, 14, 0.2, v => { opts.riverWidth = v; }, riverSizeName));
      sec.append(rangeCtl('Meandering', opts.meander, 0, 100, 1, v => { opts.meander = v; }, v => v + '%'));
      sec.append(checkCtl('Name it', opts.riverName, v => { opts.riverName = v; }));
      sec.append(el('p', { class: 'hint' }, 'A new river is named in the style of the people it runs through, and its name is written along it where there is room. A fork goes by the name of its river.'));
    } else if (tool === 'road') {
      sec.append(rangeCtl('Size', opts.roadSize, 1, 5, 1, v => { opts.roadSize = v; }, roadSizeName));
      sec.append(checkCtl('Smart routing (avoid mountains, cliffs & water)', opts.smartRoad, v => { opts.smartRoad = v; }));
      if (S.borders.length) sec.append(el('p', { class: 'hint' }, 'Smart roads stay inside their realm: they only cross a border to reach the other side, or when going around would be very much longer.'));
    } else if (tool === 'border') {
      sec.append(el('div', { class: 'row sub' }, 'Kind'));
      sec.append(segCtl([['realm', 'Realm border'], ['province', 'Province border']], opts.borderKind, v => { opts.borderKind = v; }));
      sec.append(rangeCtl('Natural wander', opts.borderWander, 0, 100, 1, v => { opts.borderWander = v; }, v => v + '%'));
      sec.append(el('p', { class: 'hint' }, 'How far the border may stray from your line to follow the land: rivers first, then mountain crests and the edges of forests, hills and other terrain, then biome edges. It never cuts through a settlement.'));
      sec.append(el('p', { class: 'hint' }, 'Realm borders (with the coast) divide the land into nations; province borders divide a nation into provinces. A new territory gets a name that fits its landscape; click a border to see the two territories it separates.'));
      sec.append(el('p', { class: 'hint' }, 'Start or end near another border to join it (a realm border joins only realm borders); ends near the coast or the map edge run on to it. Smart roads avoid crossing borders.'));
    } else if (tool === 'city') {
      sec.append(el('div', { class: 'row sub' }, 'Kind'));
      sec.append(segCtl([['auto', 'Auto (fits the terrain)'], ...Settlements.CLASSES], opts.cityCls, v => { opts.cityCls = v; ovDirty = true; }));
      sec.append(el('div', { class: 'row sub' }, 'Stage of development'));
      sec.append(segCtl([['auto', 'Auto'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']], String(opts.cityStage), v => { opts.cityStage = v; ovDirty = true; }));
      sec.append(checkCtl('Name automatically', opts.autoName, v => { opts.autoName = v; }));
      sec.append(el('p', { class: 'hint' }, SETTLE_HINT));
    } else if (tool === 'landmark') {
      sec.append(el('div', { class: 'row sub' }, 'Kind'));
      sec.append(segCtl([['auto', 'Auto (fits the place)'], ...Landmarks.KINDS], opts.markKind, v => { opts.markKind = v; renderPanel(); }));
      sec.append(landmarkPreview(opts.markKind));
      sec.append(el('p', { class: 'hint' }, opts.markKind === 'auto' ? 'The ten kinds, as they look on open land. On Auto a click places one that suits the spot.'
        : `A ${Landmarks.kindName(opts.markKind).toLowerCase()} in each of the sixteen places it can stand in. It is drawn as the place you click is, and follows the land if you paint over it later.`));
      sec.append(checkCtl('Name automatically', opts.autoName, v => { opts.autoName = v; }));
      sec.append(el('p', { class: 'hint' }, 'A landmark stands anywhere: on any land, on the sea or on a lake. It deflects no border, takes no road and counts for nothing in its nation’s advancement. Its name is in the style of the people there (at sea: of the nearest shore).'));
    } else if (tool === 'label') {
      sec.append(segCtl([['auto', 'Auto'], ['region', 'Region'], ['sea', 'Sea'], ['feature', 'Feature']], opts.labelStyle, v => { opts.labelStyle = v; }));
      sec.append(el('p', { class: 'hint' }, 'On Auto a click names what lies there: a river (its name runs along it), an island, a cape, a bay or a strait, the sea, a lake, a forest, mountains, a desert, a marsh or a biome.'));
    }
    P.append(sec);
    const o = getObj(sel);
    if (o) P.append(selectionSection(o));
    P.append(mapSection());
  }

  // The side panel of the elevation tool.
  function elevationPanel(sec) {
    const mode = opts.elevMode, info = el('p', { class: 'stats' }), say = () => { info.textContent = slopeInfo(); };
    sec.append(segCtl([['raise', 'Raise'], ['lower', 'Lower'], ['level', 'Level']], mode, v => { opts.elevMode = v; renderPanel(); ovDirty = true; }));
    if (mode === 'level') {
      sec.append(rangeCtl('Level to', opts.elevTarget, 0, LEVEL_MAX, 10, v => { opts.elevTarget = v; }, fmtAlt));
      sec.append(el('p', { class: 'stats' }, 'Shift+click on the map takes the height of the ground there.'));
    } else sec.append(rangeCtl(mode === 'raise' ? 'Raise by' : 'Lower by', opts.elevAmount, 10, 2000, 10, v => { opts.elevAmount = v; }, fmtAlt));
    sec.append(rangeCtl('Slope', opts.elevSlope, 0, 100, 1, v => { opts.elevSlope = v; say(); ovDirty = true; }, slopeName));
    say();
    sec.append(info);
    sec.append(rangeCtl('Brush size', opts.brush, 5, 250, 1, v => { opts.brush = v; say(); ovDirty = true; }));
    sec.append(rangeCtl('Natural edge', opts.rough, 0, 100, 1, v => { opts.rough = v; }, v => v + '%'));
    sec.append(checkCtl('Show the heights while shaping them', opts.elevView, v => { opts.elevView = v; renderPanel(); ovDirty = true; }));
    if (opts.elevView) sec.append(heightLegend());
    sec.append(el('p', { class: 'hint' }, 'Hills and mountains rise above the ground you shape. Where the land drops 40 m or more at once, a cliff is drawn: rivers fall over it, and no road climbs it. A road crosses a cliff only over a ravine, on a bridge: where the land drops and comes up again to about the same height. How wide a ravine it can cross depends on the road: a footpath has a fallen tree (20 map units), a paved merchant route a great stone bridge (80). Otherwise roads go round, run along a slope at one height where they can, and zigzag only up a sharp climb. A river keeps running downhill: it cuts through land raised in its way.'));
    sec.append(el('p', { class: 'hint' }, 'The land cannot sink below the sea — the Water brush floods it.'));
    sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'Gives the whole map a natural lie: low at the coast, rising in broad swells to uplands far inland. It replaces the heights shaped so far (Undo brings them back).', onclick: naturalHeights }, 'Natural heights for all the land')));
  }

  // A territory's name as a button that selects it (and shows it on the map).
  function regionChip(r, ci, note = '') {
    const b = el('button', { class: 'chip', title: 'Show it on the map', onclick: () => goTo({ type: 'region', id: r.id }) }, (r.level === 'nation' ? '⚑ ' : '◇ ') + r.name + note);
    if (ci != null) b.style.borderLeft = `4px solid rgb(${HL[ci].join(',')})`;
    return b;
  }
  // A new name for a territory; its label is fitted again where it is (it may have to shrink, or move a little).
  function renameRegion(r, v) {
    r.name = v;
    for (const L of S.labels) if (L.region === r.id && L.text !== v) { L.text = v; refitLabel(L); }
  }
  // Fits a label again, near where it is: a territory's name into its territory, a lake's name into its lake.
  function refitLabel(L, centre = false) {
    if (L.river != null) { // a river's name lies along its river
      const rv = S.rivers.find(q => q.id === L.river);
      if (rv && centre) fitRiverLabel(L, rv);
      return;
    }
    const r = L.region && regionById(L.region);
    if (r) {
      const R = regionMap(), M = r.level === 'nation' ? R.nat : R.prov, t = M.at(r.x, r.y);
      if (t < 0) return;
      L.size = Math.max(L.size, r.level === 'nation' ? 30 : 17);
      fitRegionLabel(L, M, t, centre ? null : { x: L.x, y: L.y });
    } else if (centre || kindAt(L.x, L.y) === 'lake') {
      L.size = Math.max(L.size, kindAt(L.x, L.y) === 'lake' && L.style === 'sea' ? 17 : LABEL_SIZE[L.style] || 16);
      fitLabel(L, { x: L.x, y: L.y });
    }
  }
  // Fixes the culture of a territory as it is now, or lets it go again. Fixed, a nation's culture no longer follows its
  // land or the choice above it, and a province keeps the culture it has whatever becomes of its nation's.
  function setCultureFixed(r, on) {
    if (r.level !== 'nation') { if (on) r.culture = (peopleOf(r) || {}).culture; else delete r.culture; }
    if (on && r.culture) r.fixCulture = true; else delete r.fixCulture;
  }
  // "Rename its places": new names for everything in a territory, in the style of the people there: its settlements,
  // its landscapes (the named features in it) and, in a nation, its provinces. Unless its culture is fixed as it is,
  // the territory is worked out anew as a whole: it is named again itself, in the culture it has now.
  function renamePlaces(r) {
    const nat = r.level === 'nation', key = nat ? 'nation' : 'province';
    if (!r.fixCulture) renameRegion(r, regionName(r));
    if (nat) for (const p of S.regions) if (p.level === 'province' && nationOf(p) === r) renameRegion(p, regionName(p));
    for (const c of S.cities) if (c[key] === r.id) c.name = settlementName(c.cls, c.stage, c.x, c.y, undefined, c);
    for (const L of S.labels) {
      if (L.region) continue;
      const at = regionsAt(L.x, L.y);
      if ((at[key] || {}).id !== r.id) continue;
      const rv = L.river != null && S.rivers.find(q => q.id === L.river);
      if (rv) nameRiver(rv, riverName(rv)); else { L.text = labelName(L); refitLabel(L); }
    }
    // (the landmarks last: one that stands in a named forest or range is named for it, by the name that has now)
    for (const m of S.landmarks) if (m.name && (regionsAt(m.x, m.y)[key] || {}).id === r.id) m.name = landmarkName(m.kind, placeOfMark(m), m.x, m.y, m);
  }
  // A new name for what a free label names, in the style of the people there (on the water: of the nearest shore;
  // the open sea has names of no people).
  const labelName = L => Names.region(kindOfLabel(L), L.kind ? peopleNear(L.x, L.y) : peopleAt(L.x, L.y), envAt(L.x, L.y));
  function regionSection(o, sec) {
    const nat = o.level === 'nation', n = nat ? o : nationOf(o), R = regionMap(), M = nat ? R.nat : R.prov, t = M.at(o.x, o.y), st = t >= 0 ? M.stats[t] : null;
    sec.append(textCtl('Name', o.name, v => propEdit('name', () => renameRegion(o, v), false), () => regionName(o)));
    // The provinces of its nation, and the one the capital lies in.
    const provs = n ? S.regions.filter(r => r.level === 'province' && nationOf(r) === n) : [], tc = n && provs.length ? capitalProvince(n, R) : -1, capProv = tc >= 0 ? recordOf('province', tc) : null;
    const label = (list, k) => (list.find(c => c[0] === k) || [k, k])[1];
    if (nat) {
      const auto = capProv ? detectCulture(R.prov.stats[tc]) : st ? detectCulture(st) : o.culture;
      const pick = selectCtl(`Culture — ${o.fixCulture ? 'fixed as it is' : `from its ${capProv ? 'capital province' : 'main landscape'}`}`, o.keepCulture || o.fixCulture ? o.culture : 'auto',
        [['auto', `Auto — ${label(Names.CULTURES, auto)}`], ...Names.CULTURES],
        v => { propEdit('culture', () => { if (v === 'auto') delete o.keepCulture; else { o.keepCulture = true; o.culture = v; } }); renderPanel(); });
      pick.querySelector('select').disabled = !!o.fixCulture;
      sec.append(pick);
    } else if (n) sec.append(el('div', { class: 'tags' }, el('span', { class: 'row sub' }, o === capProv ? 'Capital province of' : 'Province of'), regionChip(n)));
    // Fixed, the culture stays as it is, and "Rename its places" leaves the territory's own name alone (see renamePlaces).
    const people = peopleOf(o);
    sec.append(checkCtl(nat ? 'Fix the culture as it is' : `Fix the culture as it is — ${people ? label(Names.CULTURES, people.culture) : ''}`, !!o.fixCulture,
      v => { propEdit('fix', () => setCultureFixed(o, v)); renderPanel(); }));
    // Its alignment, as tabs: what Auto finds for it (that tab is outlined), or the one chosen here.
    const tabs = segCtl([['auto', 'Auto'], ...Names.ALIGNS], o.keepAlign ? o.align : 'auto',
      v => { propEdit('align', () => { if (v === 'auto') delete o.keepAlign; else { o.keepAlign = true; o.align = v; } }); renderPanel(); });
    if (!o.keepAlign) tabs.children[1 + Names.ALIGNS.findIndex(a => a[0] === o.align)].classList.add('is');
    sec.append(el('div', { class: 'ctl' }, el('div', { class: 'row' }, el('span', {}, 'Alignment')), tabs));
    const why = o.keepAlign ? (nat && provs.length ? 'Chosen for it: it holds in each of its provinces that has none chosen for itself.' : 'Chosen for it.')
      : !nat ? (n && n.keepAlign ? 'Auto: as chosen for its nation.' : 'Auto: as its own land makes it.')
        : !provs.length ? 'Auto: as its land makes it.'
          : !capProv ? 'Auto: as most of its provinces are (it has no capital yet).'
            : o.align === capProv.align ? `Auto: as its capital province, ${capProv.name}.`
              : `Auto: its ${o.align} provinces outweigh its capital province, ${capProv.name} (${capProv.align}).`;
    sec.append(el('p', { class: 'stats' }, why));
    // Its advancement, as tabs too: what its settlements come to, for land of its size.
    const levels = segCtl([['auto', 'Auto'], ...Names.ADVANCES], o.keepAdv ? o.adv : 'auto',
      v => { propEdit('adv', () => { if (v === 'auto') delete o.keepAdv; else { o.keepAdv = true; o.adv = v; } }); renderPanel(); });
    if (!o.keepAdv) levels.children[1 + Names.ADVANCES.findIndex(a => a[0] === o.adv)].classList.add('is');
    sec.append(el('div', { class: 'ctl' }, el('div', { class: 'row' }, el('span', {}, 'Advancement')), levels));
    const towns = settlementsOf(o), from = k => fmtNum(Math.ceil(settledFrom(st ? st.cells : 0, k) * 2) / 2, 1); // settlements count in halves
    sec.append(el('p', { class: 'stats' }, o.keepAdv ? (nat && provs.length ? 'Chosen for it: it holds in each of its provinces that has none chosen for itself.' : 'Chosen for it.')
      : !nat && n && n.keepAdv ? 'Auto: as chosen for its nation.'
        : !towns.n ? (nat ? 'Auto: it has no settlements yet to judge it by, so it counts as civilized.' : 'Auto: it has no settlements of its own, so it is as its nation.')
          : `Auto: its ${towns.n === 1 ? 'settlement counts' : `${towns.n} settlements count`} for ${fmtNum(towns.size, 1)}. Land of its size is civilized from ${from('civilized')} and advanced from ${from('advanced')}.`));
    sec.append(el('p', { class: 'stats' }, `Its people: ${Names.folk(people)} (${o.align}, ${o.adv}).`));
    if (nat) {
      // Its policies, at home and abroad: those of its people, or chosen for it.
      const own = Polity.of(o, o.turn || 0), P = polityOf(o.id), first = Polity.of(o);
      sec.append(selectCtl('At home', o.keepDomestic ? o.domestic : 'auto', [['auto', `Auto — ${own.domestic}`], ...Polity.DOMESTICS],
        v => { propEdit('domestic', () => { if (v === 'auto') delete o.keepDomestic; else { o.keepDomestic = true; o.domestic = v; } }); renderPanel(); }));
      sec.append(selectCtl('Abroad', o.keepForeign ? o.foreign : 'auto', [['auto', `Auto — ${own.foreign}`], ...Polity.FOREIGNS],
        v => { propEdit('foreign', () => { if (v === 'auto') delete o.keepForeign; else { o.keepForeign = true; o.foreign = v; } }); renderPanel(); }));
      if (P) sec.append(el('p', { class: 'stats' }, `${cap1(P.D.name)} ${P.F.name}. ${P.D.says} ${P.F.says}`));
      if (o.turn > 0 && (own.domestic !== first.domestic || own.foreign !== first.foreign) && !(o.keepDomestic && o.keepForeign)) sec.append(el('p', { class: 'stats' }, `It is not the first nation of its people on this map: the first are ${first.domestic} ${first.foreign}, and a later one takes another leaning of theirs.`));
      sec.append(el('p', { class: 'hint' }, 'Every people has its own pair of policies, and its own aptitude for every good. On Auto a nation has those of its people, and they change when its culture, alignment or advancement do. What they mean for its trade is on the Trade tab.'));
    }
    if (nat) sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'What it makes and needs, and what it buys from and sells to other nations', onclick: () => { panelTab = 'trade'; ovDirty = true; renderPanel(); } }, 'Its goods and trade…')));
    if (nat) {
      const inside = S.cities.filter(c => c.nation === o.id && c.cls !== 'ruins').sort((a, b) => rankOf(b) - rankOf(a));
      const autoCap = inside[0];
      sec.append(selectCtl('Capital', inside.some(c => c.id === o.capital) ? String(o.capital) : 'auto',
        [['auto', autoCap ? `Auto — ${autoCap.name}` : 'Auto (no settlements yet)'], ...inside.map(c => [String(c.id), `${c.name} · ${Settlements.stageName(c)}`])],
        v => { propEdit('capital', () => { o.capital = v === 'auto' ? null : +v; }, 'obj'); renderPanel(); }));
    }
    if (st) {
      const towns = S.cities.filter(c => c[nat ? 'nation' : 'province'] === o.id).length, share = Math.round(st.cells / Math.max(1, landCells()) * 100);
      const area = fmtArea(st.cells * (S.cell * S.settings.kmPerUnit) ** 2);
      sec.append(el('p', { class: 'stats' }, `Mostly ${LANDSCAPE[landscapeOf(st)]} · ${area} (${share}% of the land) · ${towns} settlement${towns === 1 ? '' : 's'}${nat && provs.length ? ` · ${provs.length} provinces` : ''}`));
      sec.append(el('p', { class: 'stats' }, 'Its land: ' + makeUp(st).filter(q => q[1] >= 0.04).slice(0, 5).map(([k, part]) => `${LANDSCAPE[k]} ${Math.round(part * 100)}%`).join(' · ')));
      const tens = v => fmtAlt(Math.round(v / 10) * 10);
      if (st.cells) sec.append(el('p', { class: 'stats' }, `It lies ${tens(st.alt / st.cells)} above the sea on average; its highest point is at ${tens(st.top)}.`));
      if (nat && provs.length) sec.append(el('div', { class: 'tags' }, ...provs.map(p => regionChip(p, null,
        ` · ${p.fixCulture ? label(Names.CULTURES, p.culture).replace(/ \(.*/, '').toLowerCase() + ', ' : ''}${p.align}, ${p.adv}${p === capProv ? ' ★' : ''}`))));
    }
    const within = nat && provs.length ? 'its provinces, landscapes and settlements' : 'its landscapes and settlements', what = nat ? 'nation' : 'province';
    sec.append(el('div', { class: 'btnrow' }, el('button', { title: `New names for ${within}, in the style of the people there`, onclick: () => { propEdit('places' + Math.random(), () => renamePlaces(o)); renderPanel(); } }, '🎲 Rename its places')));
    sec.append(el('p', { class: 'stats' }, o.fixCulture ? `With the culture fixed, ${within} get new names and the ${what} keeps its own.`
      : `With the culture not fixed, the ${what} is worked out anew: a new name for it, in the culture it has now, and new names for ${within}.`));
    sec.append(el('p', { class: 'hint' }, !nat
      ? 'Its territory is highlighted on the map. Its people have the culture of their nation, an alignment of their own, from the blessed and cursed land in the province, and an advancement of their own, from its settlements. Together these set the style of the names of its settlements, lakes and features.'
      : provs.length ? 'Its territory is highlighted on the map. The culture of its capital province holds in the whole nation. Every province has an alignment and an advancement of its own. The nation is aligned as its capital province is, unless provinces of another alignment vastly outnumber or outscale it, and as advanced as all its settlements make it. Names are given province by province, in the style of the people there.'
        : 'Its territory is highlighted on the map. Its people have the culture of its main landscape; blessed land makes them good, cursed land and ashlands evil. Together with their advancement these set the style of the names of its settlements, lakes and features.'));
    sec.append(el('p', { class: 'hint' }, SETTLE_HINT));
  }

  function selectionSection(o) {
    const type = sel.type;
    const sec = el('section', { class: 'sec' }, el('h3', {}, { city: 'Settlement', landmark: 'Landmark', label: 'Label', road: 'Road', river: 'River', border: 'Border', region: o.level === 'nation' ? 'Nation' : 'Province' }[type]));
    if (type === 'region') { regionSection(o, sec); return sec; }
    if (type === 'landmark') {
      const here = Landmarks.placeAt(S, waters(), o.x, o.y), shown = placeOfMark(o), at = regionsAt(o.x, o.y), kindOf = Landmarks.kindName(o.kind).toLowerCase();
      if (at.nation || at.province) {
        const tags = el('div', { class: 'tags' });
        if (at.nation) tags.append(regionChip(at.nation));
        if (at.province) tags.append(regionChip(at.province));
        sec.append(tags);
      }
      sec.append(textCtl('Name', o.name, v => propEdit('name', () => { o.name = v; }), () => landmarkName(o.kind, shown, o.x, o.y, o)));
      sec.append(el('p', { class: 'stats' }, `${Landmarks.variantName(o.kind, shown)}: a ${kindOf} as it is ${Landmarks.placePhrase(shown)}.`
        + (shown === here ? ' It stands there, and follows the land if that changes.' : ` It stands ${Landmarks.placePhrase(here)}.`)));
      const area = areaNameAt(o.x, o.y);
      if (area) sec.append(el('p', { class: 'stats' }, `It stands ${here === 'sea' || here === 'lake' ? 'on' : 'in'} ${/^the /i.test(area) ? 'the ' + area.slice(4) : /^(mount|lake|loch|lago|bahr) /i.test(area) ? area : 'the ' + area}: 🎲 mostly suggests names that tell of it.`));
      sec.append(selectCtl('Kind', o.kind, Landmarks.KINDS, v => { propEdit('kind', () => { o.kind = v; }); renderPanel(); }));
      sec.append(selectCtl('Form', o.variant || 'auto', [['auto', `Auto — ${Landmarks.variantName(o.kind, here)}`], ...Landmarks.PLACES.map(([p, where]) => [p, `${Landmarks.variantName(o.kind, p)} (${where})`])],
        v => { propEdit('variant', () => { o.variant = v; }); renderPanel(); }));
      sec.append(rangeCtl('Size', o.size || 1, 0.6, 2, 0.1, v => propEdit('size', () => { o.size = v; }), v => (+v).toFixed(1) + '×'));
      sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'Draw it again, a little differently', onclick: () => propEdit('seed' + Math.random(), () => { o.seed = (Math.random() * 4294967295) >>> 0 || 1; }) }, '🎲 New look')));
      sec.append(selectCtl('Name position', o.labelPos || 'below', [['below', 'Below'], ['above', 'Above'], ['left', 'Left'], ['right', 'Right'], ['none', 'Hidden']], v => propEdit('lp', () => { o.labelPos = v; })));
      sec.append(el('div', { class: 'btnrow' }, el('button', { class: 'danger', onclick: deleteSel }, 'Delete')));
      return sec;
    }
    if (type === 'city') {
      const info = G && G.cityInfo && G.cityInfo.get(o.id);
      const detected = info ? (Settlements.STYLES.find(s => s[0] === info.style) || ['', ''])[1] : '';
      // Where it belongs: its nation and province tags.
      const n = regionById(o.nation), pv = regionById(o.province);
      if (n || pv) {
        const tags = el('div', { class: 'tags' });
        if (o.capital) tags.append(el('span', { class: 'chip cap' }, '★ Capital'));
        if (n) tags.append(regionChip(n));
        if (pv) tags.append(regionChip(pv));
        sec.append(tags);
        if (n && !o.capital && o.cls !== 'ruins') sec.append(el('div', { class: 'btnrow' }, el('button', { onclick: () => { propEdit('capital', () => { n.capital = o.id; }, 'obj'); renderPanel(); } }, `★ Make it the capital of ${n.name}`)));
      }
      sec.append(textCtl('Name', o.name, v => propEdit('name', () => { o.name = v; }), () => settlementName(o.cls, o.stage, o.x, o.y, undefined, o)));
      if (landAt(o.x, o.y) >= 128) sec.append(el('p', { class: 'stats' }, `It stands ${fmtAlt(Math.round(altAt(o.x, o.y) / 10) * 10)} above the sea.`));
      const who = peopleAt(o.x, o.y), odd = Names.strange(who, envAt(o.x, o.y));
      if (odd) sec.append(el('p', { class: 'stats' }, `It stands in ${STRANGE[odd]}: strange land to the ${Names.folk(who)} of its nation, so 🎲 suggests names that tell of it.`));
      sec.append(selectCtl('Kind', o.cls, Settlements.CLASSES, v => { propEdit('cls', () => {
        // (whether it ploughs or keeps herds is said of a farm, and goes with it: left on a village it would read as
        // work set on an older map)
        if (o.cls === 'farm' && v !== 'farm') for (const k of ['living', 'was']) if (o[k] === 'farming' || o[k] === 'herding') delete o[k];
        o.cls = v; keepBordersClear([o]);
      }); renderPanel(); }));
      const stageLbl = el('span', { class: 'val' });
      const stageCtl = rangeCtl('Stage of development', o.stage, 1, 5, 1, v => { propEdit('stage', () => { o.stage = v; keepBordersClear([o]); }); stageLbl.textContent = `${v} · ${Settlements.stageName(o)}`; }, () => '');
      stageCtl.querySelector('.row').append(stageLbl);
      stageLbl.textContent = `${o.stage} · ${Settlements.stageName(o)}`;
      sec.append(stageCtl);
      sec.append(selectCtl('Architecture', o.style || 'auto', [['auto', `Auto${o.style === 'auto' && detected ? ' — ' + detected : ''}`], ...Settlements.STYLES], v => { propEdit('style', () => { o.style = v; }); }));
      sec.append(selectCtl('Harbour', o.harbor || 'auto', [['auto', 'Auto (when on the coast)'], ['yes', 'Always'], ['no', 'Never']], v => propEdit('harbor', () => { o.harbor = v; })));
      sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'Rearrange houses, boats and fields', onclick: () => propEdit('seed' + Math.random(), () => { o.seed = (Math.random() * 4294967295) >>> 0 || 1; }) }, '🎲 New look')));
      sec.append(selectCtl('Name position', o.labelPos || 'below', [['below', 'Below'], ['above', 'Above'], ['left', 'Left'], ['right', 'Right'], ['none', 'Hidden']], v => propEdit('lp', () => { o.labelPos = v; })));
      // What it lives on, and what it goes short of (all of it: the Trade tab).
      const tp = economy().byId.get(o.id);
      if (tp) {
        const short = Object.keys(tp.lack).filter(g => tp.lack[g].q >= Math.max(0.3, 0.2 * tp.wants[g]));
        sec.append(el('p', { class: 'stats' }, livesText(tp) + (short.length ? ` It goes short of ${listed(short.map(goodWord))}.` : '')));
        // (its buildings, each name once: all of them, with their levels and their hands, on the Trade tab)
        const names = [...new Set(tp.rows.map(r => aBuilding(buildingOf(tp, r.k, r.lv))))];
        if (names.length) sec.append(el('p', { class: 'stats' }, `Its buildings: ${listed(names)}${tp.set === 'none' ? ' (it keeps to itself)' : handList(o) ? ' (set by hand)' : ''}.`));
        sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'Its buildings, what it makes and needs, and who it trades with', onclick: () => { panelTab = 'trade'; ovDirty = true; renderPanel(); } }, 'Its buildings, goods and trade…')));
      }
    } else if (type === 'label') {
      const r = o.region && regionById(o.region), rv = o.river != null && S.rivers.find(q => q.id === o.river);
      if (r) sec.append(el('div', { class: 'tags' }, el('span', { class: 'row sub' }, 'The name of'), regionChip(r)));
      if (rv) sec.append(el('div', { class: 'tags' }, el('span', { class: 'row sub' }, 'The name of'), el('button', { class: 'chip', title: 'Show the river on the map', onclick: () => goTo({ type: 'river', id: rv.id }) }, '≈ this river')));
      else if (o.kind) sec.append(el('p', { class: 'stats' }, `The name of ${{ island: 'an island', cape: 'a cape', bay: 'a bay', strait: 'a strait' }[o.kind] || 'a ' + o.kind}.`));
      sec.append(textCtl('Text', o.text, v => propEdit('text', () => { if (r) renameRegion(r, v); else if (rv) { rv.name = v; o.text = v; } else { o.text = v; refitLabel(o); } }, false),
        () => (r ? regionName(r) : rv ? riverName(rv) : labelName(o))));
      sec.append(selectCtl('Style', o.style, [['region', 'Region (spaced capitals)'], ['province', 'Province (small italic capitals)'], ['sea', 'Sea (italic)'], ['feature', 'Feature (italic)']], v => { propEdit('style', () => { o.style = v; }, false); renderPanel(); }));
      sec.append(rangeCtl('Size', o.size, 8, 90, 1, v => propEdit('size', () => { o.size = v; }, false)));
      sec.append(rangeCtl('Rotation', o.angle || 0, -90, 90, 1, v => propEdit('angle', () => { o.angle = v; }, false), v => v + '°'));
      sec.append(rangeCtl('Curve', o.curve || 0, -100, 100, 1, v => propEdit('curve', () => { o.curve = v; }, false)));
      const auto = Symbols.glows(Object.assign({}, o, { glow: null }));
      sec.append(selectCtl('Soft glow', o.glow == null ? 'auto' : o.glow ? 'on' : 'off', [['auto', `Auto — ${auto ? 'on (an important name)' : 'off'}`], ['on', 'On'], ['off', 'Off']],
        v => propEdit('glow', () => { if (v === 'auto') delete o.glow; else o.glow = v === 'on'; }, false)));
      sec.append(el('div', { class: 'btnrow' }, el('button', { title: r ? 'Centre it in its territory again, as big as fits, clear of other names' : 'Centre it on what it names (a lake, the sea, the land around it), as big as fits, clear of other names',
        onclick: () => { propEdit('fit' + Math.random(), () => refitLabel(o, true), false); renderPanel(); } }, '⌖ Fit in place')));
    } else if (type === 'road') {
      if (o.style !== 'sea') sec.append(rangeCtl('Size', roadSize(o), 1, 5, 1, v => propEdit('size', () => { const r = S.roads.find(x => x.id === o.id) || o; r.size = v; roadSized(r); }), roadSizeName));
      sec.append(checkCtl('Sea route (dotted, across water)', o.style === 'sea', v => { propEdit('sea', () => { o.style = v ? 'sea' : 'road'; }); renderPanel(); }));
      sec.append(el('p', { class: 'stats' }, `${fmtKm(Geo.polyLength(o.pts) * S.settings.kmPerUnit)} km long`));
      sec.append(el('p', { class: 'stats' }, tradeOfRoad(o)));
      sec.append(el('div', { class: 'btnrow' }, el('button', { onclick: () => { propEdit('reroute' + Math.random(), () => { o.smart = true; if (!rerouteRoad(o)) toast(BARRED); }); renderPanel(); } }, 'Re-route smartly')));
    } else if (type === 'river') {
      const shown = riverLabel(o);
      let rolled = false; // (a name rolled with 🎲 is written on the map as well; one typed in only where the river bears its name already)
      sec.append(textCtl('Name', o.name || '', v => { propEdit('name', () => nameRiver(o, v, rolled)); if (rolled) { rolled = false; renderPanel(); } }, () => { rolled = true; return riverName(o); }));
      if (o.name && !shown) sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'Write its name along the river, where there is room for it', onclick: () => {
        propEdit('show' + Math.random(), () => nameRiver(o, o.name)); renderPanel();
        if (!riverLabel(o)) toast('The river is too short or too winding for its name to lie along it');
      } }, '⌖ Write its name on the map')));
      else if (!o.name) sec.append(el('p', { class: 'stats' }, 'It has no name yet: 🎲 gives it one in the style of the people it runs through, and writes it along the river.'));
      sec.append(rangeCtl('Size', o.width, 0.8, 14, 0.2, v => { const was = o.width; propEdit('width', () => { o.width = v; }); widenSoon(o, was); }, riverSizeName));
      sec.append(el('p', { class: 'stats' }, `${fmtKm(Geo.polyLength(o.pts) * S.settings.kmPerUnit)} km long · it falls ${fmtAlt(riverFall(o))} from its source to its end`));
      sec.append(el('p', { class: 'hint' }, forkSource(o) ? 'A fork: where it leaves the other river the water divides between the two, in proportion to their sizes — a bigger Size here takes more of it.'
        : 'Rivers joining this one make it wider downstream.' + (S.rivers.some(r => forkSource(r) === o) ? ' Where a fork leaves it the water divides between the two, in proportion to their sizes.' : '')));
    } else if (type === 'border') {
      const s = borderSides(o), ra = recordOf(s.level, s.a), rb = recordOf(s.level, s.b);
      if (ra && rb && s.a !== s.b) sec.append(el('div', { class: 'tags' }, el('span', { class: 'row sub' }, 'Separates'), regionChip(ra, 0), regionChip(rb, 1)));
      else sec.append(el('p', { class: 'hint' }, `This border doesn’t close off a ${s.level} yet — run it on to the coast, the map edge or another border${ra ? ` (it lies in ${ra.name})` : ''}.`));
      sec.append(selectCtl('Kind', o.kind || 'realm', [['realm', 'Realm border — between nations'], ['province', 'Province border — inside a nation']], v => { propEdit('kind', () => { o.kind = v; }); renderPanel(); }));
      sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'Lay the border anew along the land (uses the Natural wander setting of the Border tool)', onclick: () => propEdit('redraw' + Math.random(), () => redrawBorder(o)) }, '🎲 Redraw naturally')));
    }
    sec.append(el('div', { class: 'btnrow' }, el('button', { class: 'danger', onclick: deleteSel }, 'Delete')));
    return sec;
  }

  // The Sizes tab: how big the world is, and how big each sort of thing is drawn on the map.
  const SIZE_SORTS = [['env', 'Mountains, hills and trees'], ['marks', 'Landmarks'], ['rivers', 'Rivers'], ['roads', 'Roads']];
  function sizesSection() {
    const st = S.settings, times = v => (+v).toFixed(1) + '×', box = c => c.querySelector('input');
    if (!st.sizes) st.sizes = {};
    const rescale = () => { Settlements.setScale(Settlements.scaleFor(S)); keepBordersClear(S.cities); };
    const wrap = el('div', {});
    // The world: how far it is across the map and down it. The two go together, as the sheet keeps its shape.
    const world = el('section', { class: 'sec' }, el('h3', {}, 'World size')), wide = () => +(S.W * st.kmPerUnit).toFixed(2), high = () => +(S.H * st.kmPerUnit).toFixed(2);
    const info = el('p', { class: 'stats' }), zoomInfo = el('p', { class: 'stats' });
    const say = () => {
      info.textContent = `${mapKm()} · one map unit is ${fmtNum(st.kmPerUnit, st.kmPerUnit >= 10 ? 0 : 2)} km`;
      const f = Settlements.symbolScale(S), x = fmtNum(f, 1) + '×';
      zoomInfo.textContent = st.symScale !== 'auto' ? `Everything is drawn against a size of ${x} that you set, whatever the world’s size.`
        : f > 1.05 ? `This map shows a small area from close by: mountains, hills and trees are drawn ${x} their usual size and stand further apart, so it holds a few great peaks, not whole ranges.`
          : f < 0.95 ? `This map shows a great area from afar: mountains, hills and trees are drawn ${x} their usual size, and more of them.`
            : 'At about a kilometre to the map unit, everything has its usual size.';
      const v = Math.round(f * 10) / 10;
      box(all).value = v; all.querySelector('.val').textContent = times(v);
    };
    const km = (side, v) => { propEdit('km', () => { st.kmPerUnit = v / side; Settlements.setScale(Settlements.scaleFor(S)); if (st.symScale === 'auto') keepBordersClear(S.cities); }); };
    const tip = 'Changing it sets the scale — the scale bar and every distance — and leaves the map itself as it is.';
    const w = numCtl('Width (km)', wide(), KM.min, KM.max, v => { km(S.W, v); box(h).value = high(); say(); }, 'How far it is across the map. ' + tip);
    const h = numCtl('Height (km)', high(), KM.min * S.H / S.W, KM.max * S.H / S.W, v => { km(S.H, v); box(w).value = wide(); say(); }, 'How far it is from the top of the map to the bottom. ' + tip);
    world.append(w, h, info, el('p', { class: 'hint' }, 'Width and height go together: the sheet keeps its shape. For a world of another shape, start a new map.'));
    // The sizes: one for everything, as the world's size gives it or as set by hand, and one for each sort of thing.
    const sizes = el('section', { class: 'sec' }, el('h3', {}, 'Sizes'));
    const follow = checkCtl('Sizes follow the world’s size', st.symScale === 'auto', v => { propEdit('sym', () => { st.symScale = v ? 'auto' : Math.round(Settlements.symbolScale(S) * 10) / 10; rescale(); }); say(); });
    const all = rangeCtl('Everything', Settlements.symbolScale(S), 0.5, 4, 0.1, v => { propEdit('symv', () => { st.symScale = +v; rescale(); }); box(follow).checked = false; say(); }, times);
    sizes.append(follow, all, zoomInfo);
    const each = el('section', { class: 'sec' }, el('h3', {}, 'Each sort by itself'), el('p', { class: 'hint' }, 'On top of the size above: 1.0× leaves a sort as that size makes it.'));
    const sliders = [];
    const sort = (key, name) => {
      const c = rangeCtl(name, Settlements.sizeOf(S, key), Settlements.SIZES.min, Settlements.SIZES.max, 0.1, v => propEdit('size-' + key, () => { st.sizes[key] = +v; rescale(); }), times);
      sliders.push(() => { box(c).value = 1; c.querySelector('.val').textContent = times(1); });
      return c;
    };
    each.append(sort(...SIZE_SORTS[0]));
    const town = rangeCtl('Settlements', st.cityScale || 1.4, 0.6, 2.5, 0.1, v => propEdit('cscale', () => { st.cityScale = v; rescale(); }), times);
    each.append(town, ...SIZE_SORTS.slice(1).map(s => sort(...s)));
    each.append(el('div', { class: 'btnrow' }, el('button', { title: 'Put every sort back to its usual size (settlements: 1.4×). The size of everything stays as it is.', onclick: () => {
      propEdit('sizes' + Math.random(), () => { for (const [k] of SIZE_SORTS) st.sizes[k] = 1; st.cityScale = 1.4; rescale(); });
      for (const f of sliders) f();
      box(town).value = 1.4; town.querySelector('.val').textContent = times(1.4);
    } }, 'Reset these')));
    wrap.append(world, sizes, each);
    say();
    return wrap;
  }
  // The Trade tab: the goods of what is selected (a settlement, a nation, a road), what of the trade is shown on the
  // map, the goods of the whole map, what the trade can do for the map, and how dear carriage is.
  function tradeSection() {
    const E = economy(), wrap = el('div', { class: 'trade' }), o = getObj(sel), st = S.settings, W = E.world;
    // The goods of the whole map in figures: made, needed, met and carried, and what crosses a border.
    const mapFigures = () => {
      const led = el('div', { class: 'ledger' }, el('span', { class: 'h n' }, 'loads a season'), el('span', { class: 'h' }, 'made'), el('span', { class: 'h' }, 'needed'), el('span', { class: 'h' }, 'met'), el('span', { class: 'h' }, 'carried'));
      for (const g of Economy.ORDER) {
        if (!(W.made[g] >= 0.05 || W.need[g] >= 0.05)) continue;
        // (marked short as the sheet marks it: by more than a fiftieth of the need)
        const met = W.need[g] > 0 ? Math.round(100 * (W.got[g] || 0) / W.need[g]) : null, gap = Math.max(0, (W.need[g] || 0) - (W.got[g] || 0));
        led.append(el('span', { class: 'n' }, el('i', { class: 'dot', style: `--c:${GOOD_COLOR[g]}` }), goodName(g)), el('span', {}, loads(W.made[g] || 0)), el('span', {}, loads(W.need[g] || 0)),
          el('span', { class: met != null && gap > 0.05 + (W.need[g] || 0) * 0.02 ? 'short' : '' }, met == null ? '—' : met + '%'), el('span', {}, loads(W.moved[g] || 0)));
      }
      const abroad = Economy.ORDER.filter(g => W.abroad[g] >= 0.05), forced = Economy.ORDER.filter(g => W.forced[g] >= 0.05);
      return [led, el('p', { class: 'stats' }, abroad.length ? `${forced.length ? 'Sold across borders' : 'Across borders'}: ${listed(abroad.map(g => `${goodWord(g)} ${loads(W.abroad[g])}`))}.` : forced.length ? 'Nothing is sold across a border.' : 'Nothing is carried across a border.'),
        forced.length ? el('p', { class: 'stats short' }, `Taken by force, as plunder or tribute: ${listed(forced.map(g => `${goodWord(g)} ${loads(W.forced[g])}`))}.`) : null,
        el('p', { class: 'stats' }, 'Carried: what leaves the place it was made in. The rest is used where it is made.')];
    };
    let mapSheet = false;
    if (o && sel.type === 'city') {
      // (its name, what it is and its summary on the sheet that heads it: repair T009.R01)
      const sec = el('section', { class: 'sec' }, ...tradeOfPlace(o));
      if (o.cls !== 'ruins') {
        // How rich its land is: as the map has it there, or as you say.
        const p = E.byId.get(o.id);
        const soil = p && (p.does.includes('farming') || p.does.includes('herding')), ore = p && p.does.includes('mining');
        if (soil || ore) {
          const R = riches(), what = ore && !soil ? 'ore' : 'soil', over = what === 'ore' && !!R.lodes;
          // (as the trade reckons the land where it stands: painted riches and a river near it too, T041)
          const Gw = landGrid(), mw = Math.floor(o.y / Gw.cs) * Gw.w + Math.floor(o.x / Gw.cs);
          let was = what === 'ore' ? Gw.ore[mw] : Gw.soil[mw];
          // (where ore lies in lodes it is rich at a lode's heart and next to nothing at its rim, while a richness set
          // by hand holds for all the ground the mine works: so what the land has is said the same way, over its reach)
          if (over) { const G = landGrid(); let a = 0, b = 0; for (const m of landNodes(G, o.x, o.y, Economy.reach(o.cls, o.stage))) { a += G.lode[m]; b += G.lode0[m]; } if (b > 0) was = a / b; }
          // (since T041 the riches of its land are painted, from here: the brush. A figure set for the place by hand on an
          // older map is said as it is, and stands over painting until it is taken away: T039, T040)
          sec.append(el('p', { class: 'stats', 'data-k': 'own-rich' }, o.rich > 0 ? `Its ${what} was set by hand to ${fmtNum(o.rich, 2)}× on an older map, and that stands for all the land it works, painted or not.` : `Its ${what}: ${fmtNum(was, was < 0.95 ? 2 : 1)}× ${over ? 'over the land it works' : 'where it stands'}, as the land has it.`));
          sec.append(el('div', { class: 'btnrow' }, ...[el('button', { title: `The riches brush, set to ${what}, with this place in view: paint its land richer or poorer`, onclick: () => { opts.richCh = what; opts.richMode = 'paint'; setTool('riches'); goTo({ type: 'city', id: o.id }); } }, `Paint its ${what}`),
            o.rich > 0 ? el('button', { title: 'Take away the figure set by hand: its land then counts as the land has it, painted or not. Undo gives it back', onclick: () => { propEdit('rich', () => { delete o.rich; }); renderPanel(); } }, 'Take away its own figure') : null].filter(Boolean)));
        }
      }
      wrap.append(sec);
    } else if (o && sel.type === 'region') {
      const n = o.level === 'nation' ? o : nationOf(o);
      // (a province: the trade keeps no figures of a province of its own, and its nation's are shown under a line that
      // names it and says so: repair T053.R04)
      const prov = o.level === 'nation' ? null : el('p', { class: 'stats', 'data-k': 'province' }, n ? `${o.name || 'This province'} is a province of ${n.name || 'an unnamed nation'}. The trade keeps no figures of a province of its own: these are its nation’s.` : `${o.name || 'This province'} lies in no nation, and the trade keeps no figures of a province of its own.`);
      // (its summary first; its people and policies, and each good with whom it trades, in foldouts: ticket T009)
      if (!n && prov) wrap.append(el('section', { class: 'sec' }, prov));
      if (n) wrap.append(el('section', { class: 'sec' }, prov, ...summaryOfNation(n), fold('people', 'Its people and their ways', el('p', { class: 'stats' }, `Its people are ${n.adv}: ${ADV_TRADE[n.adv]}`), ...politicsOfNation(n)), fold('nation-goods', 'Each good, and whom it trades with', ...tradeOfNation(n))));
    } else if (o && sel.type === 'road') {
      const ends = [o.a, o.b].map(id => S.cities.find(c => c.id === id)).filter(Boolean).map(c => c.name || Settlements.stageName(c));
      const sec = el('section', { class: 'sec' }, sheet(sheetHead(roadPicture(o), o.style === 'sea' ? 'Sea route' : roadSizeName(roadSize(o)), [ends.length === 2 ? `${ends[0]} – ${ends[1]}` : ends.length ? `from ${ends[0]}` : null]), el('p', { class: 'stats fine' }, tradeOfRoad(o, true)), ...summaryOfRoad(o)));
      const q = E.roads.get(o.id), fit = q && o.style !== 'sea' ? roadFit(q.worth, roadPolicy(o)) : 0;
      if (fit && fit !== roadSize(o)) sec.append(el('div', { class: 'btnrow' }, el('button', { onclick: () => { propEdit('size' + Math.random(), () => { o.size = fit; roadSized(o); }); renderPanel(); } }, `Make it a ${roadSizeName(fit).toLowerCase()}`)));
      wrap.append(sec);
    } else {
      // (nothing selected: the map as a whole, on a sheet: the goods it goes shortest of, how its hands are at work,
      // every good it makes or needs and what crosses its borders, as the trade reckons them; the exact table in a
      // foldout: repair T009.R01)
      const sec = el('section', { class: 'sec' });
      mapSheet = true;
      if (!E.nodes.length) sec.append(el('p', { class: 'hint' }, 'There are no settlements yet: found some with the Settlement tool.'));
      else {
        const nations = S.regions.filter(r => r.level === 'nation').length, count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
        const head = sheetHead(compassPicture(), st.title || 'This map', [count(E.nodes.length, 'place', 'places'), nations ? count(nations, 'nation', 'nations') : null, count(S.roads.length, 'road', 'roads')]);
        // (short as a nation is: by more than a fiftieth of the need; the costliest first, as a nation's, each with how
        // many places go short of it; where none is, how little: littleShort)
        const gap = g => Math.max(0, (W.need[g] || 0) - (W.got[g] || 0)), isShort = g => gap(g) > 0.05 + (W.need[g] || 0) * 0.02;
        const worst = Economy.ORDER.filter(g => W.need[g] >= 0.05 && isShort(g)).sort((a, b) => gap(b) * Economy.GOODS[b].worth - gap(a) * Economy.GOODS[a].worth || Economy.ORDER.indexOf(a) - Economy.ORDER.indexOf(b));
        const lacking = g => E.nodes.filter(p => p.lack[g] && p.lack[g].q >= 0.05).length;
        const needs = worst.length ? el('div', { class: 'needs' }, ...worst.slice(0, 3).map(g => shortLine(g, `Short of ${goodWord(g)}: ${nLoads(gap(g))}`, `${lacking(g) === 1 ? 'one' : lacking(g)} of its ${E.nodes.length} places ${lacking(g) === 1 ? 'goes' : 'go'} short; ${Math.round(100 * (W.got[g] || 0) / W.need[g])}% of what is needed is met.`)),
          worst.length > 3 ? el('div', { class: 'more' }, `Also short of ${listed(worst.slice(3).map(g => `${goodWord(g)} (${nLoads(gap(g))})`))}.`) : null) : littleShort('The map goes short of', E.nodes, Economy.ORDER.filter(g => W.need[g] >= 0.05), gap, g => (W.got[g] || 0) / W.need[g]) || el('p', { class: 'stats fine' }, 'The map goes short of nothing it needs.');
        const lone = E.nodes.filter(p => p.cut).length;
        // (of what every place needs, what it has of its own making and what is brought to it; and what its places
        // win and nobody takes)
        const own = {}, inn = {}, left = {};
        for (const p of E.nodes) for (const g of Economy.ORDER) {
          const got = p.got[g] || 0, i = Math.min(got, sumOf(p.from[g]));
          if (got > 0) { inn[g] = (inn[g] || 0) + i; own[g] = (own[g] || 0) + got - i; }
          if (p.left[g] > 0) left[g] = (left[g] || 0) + p.left[g];
        }
        const chart = goodsChart(Economy.ORDER.filter(g => W.made[g] >= 0.05 || W.need[g] >= 0.05).map(g => { const made = W.made[g] || 0, out = W.moved[g] || 0, spare = left[g] || 0; return { g, need: W.need[g] || 0, had: W.got[g] || 0, own: own[g] || 0, inn: inn[g] || 0, short: isShort(g) ? gap(g) : 0, made, kept: Math.max(0, made - out - spare), out, spare }; }),
          { need: 'Needed', made: 'Made', own: 'of its own making', inn: 'brought from another place', kept: 'used where made', out: 'carried', outShort: 'carried' });
        // (what is sold across a border, and what is taken across one by force)
        const by = M => Economy.ORDER.filter(g => M[g] >= 0.05).sort((a, b) => M[b] - M[a]).map(g => [g, M[g]]), abroad = by(W.abroad), forced = by(W.forced);
        const borders = nations > 1 ? sheetPart(abroad.length ? ['Sold across its borders', unit()] : 'Across its borders', abroad.length ? amountChart(abroad, 'sold across borders') : el('p', { class: 'stats fine' }, forced.length ? 'Nothing is sold across a border.' : 'Nothing is carried across a border.'),
          forced.length ? el('h4', { class: 'sh' }, 'Taken by force, as plunder or tribute') : null, forced.length ? amountChart(forced, 'taken by force') : null) : null;
        sec.append(sheet(head, needs, lone ? el('p', { class: 'stats short' }, `${lone === 1 ? 'One place has' : lone + ' places have'} no road, trail or footpath and no harbour: nothing reaches ${lone === 1 ? 'it' : 'them'}. “Lay the roads it asks for” below joins ${lone === 1 ? 'it' : 'them'} up.`) : null,
          sheetPart(null, handsChart(E.nodes, true)), sheetPart(['Its goods', unit()], chart), borders, fold('exact:map', 'Exact figures, a season', ...mapFigures())));
      }
      sec.append(el('p', { class: 'hint' }, 'Click a settlement on the map for what it makes, what it needs and who it trades with; a nation for what it buys and sells; a road for what it carries.'));
      wrap.append(sec);
    }

    const view = el('section', { class: 'sec' }, el('h3', {}, 'On the map'));
    view.append(checkCtl('Show the trade on the map', opts.tradeView, v => { opts.tradeView = v; ovDirty = true; renderPanel(); }));
    if (opts.tradeView) {
      const goods = Economy.ORDER.filter(g => W.made[g] >= 0.05 || W.need[g] >= 0.05);
      if (opts.tradeGood !== 'all' && !goods.includes(opts.tradeGood)) opts.tradeGood = 'all';
      view.append(segCtl([['all', 'All goods'], ...goods.map(g => [g, goodName(g)])], opts.tradeGood, v => { opts.tradeGood = v; ovDirty = true; renderPanel(); }, 'Goods shown on the map'));
      // (what the marks on the map mean, as a legend on the map's paper: repair T009.R01)
      const g = opts.tradeGood, c = GOOD_COLOR[g], many = g === 'wares' || g === 'tools' || g === 'arms' || g === 'engines';
      view.append(sheet(g === 'all'
        ? legend([[MARK.road('#f2c66a'), 'a road, as heavy as the worth of what goes over it'], [MARK.sea('#c9a24e'), 'the same by sea'], [MARK.ring('#ff5a4a'), 'a place bigger than what reaches it can keep']])
        : legend([[MARK.road(c), `where ${goodWord(g)} ${many ? 'go' : 'goes'}`], [MARK.dot(c, 5.5), 'makes it (the bigger, the more)'], [MARK.dot('#fff', 3.2), 'takes it'], [MARK.ring('#ff5a4a'), 'goes short of it']]),
        o && sel.type === 'city' ? legend([[MARK.ring('#7fd0ff', true), 'the selected place has goods from it'], [MARK.ring('#ffd75e', true), 'the selected place sends goods to it'], [MARK.reach(), 'the land it works']]) : null));
      if (g === 'all') view.append(fold('redring', 'When a place is ringed red', el('p', { class: 'stats' }, 'It is bigger than what reaches it can keep: it goes without a quarter of its food; or it is a great place (stage 4 or 5) without half the timber and stone to build with; or a garrison without a quarter of all it needs.')));
    }
    // The riches of the land that the map does not show otherwise.
    view.append(el('div', { class: 'row sub' }, 'The riches of the land'));
    view.append(segCtl([['off', 'Hide'], ['soil', 'Fertility'], ['ore', 'Ore richness']], opts.landView, v => { opts.landView = v; ovDirty = true; renderPanel(); }, 'The riches of the land'));
    if (opts.landView === 'soil') view.append(el('p', { class: 'stats' }, 'The greener, the more a field gives there: open land before forest and hill, and deep soil before thin. A farm on the darkest green grows three times what one on the palest does.'));
    if (opts.landView === 'ore') view.append(el('p', { class: 'stats' }, st.lodes
      ? 'Where ore can be dug: it lies in a few lodes among the hills and mountains, most of them small, and the stronger the colour the richer. Between them there is next to none. A nation with no lode has no iron of its own, and must buy it, take it or go without.'
      : 'Where ore can be dug, in hills and mountains: the stronger the colour, the richer the lode. A nation whose hills are pale has little iron of its own, and must buy it or go without.'));
    // How rich this world is: chosen when the map was made (New map), and kept with it (T039): said here, not changed.
    // (A map from before keeps what it was set to, also between the steps: then the nearest is named, and the figure.)
    const preset = v => { const s = RICHES.steps.reduce((a, q) => (Math.abs(q[0] - v) < Math.abs(a[0] - v) ? q : a)); return Math.abs(s[0] - v) < 1e-9 ? s[1] : `${s[1]} (×${fmtNum(v, 2)})`; };
    view.append(el('p', { class: 'stats', 'data-k': 'riches' }, `Riches of the earth (ore and stone): ${preset(st.earth || 1)}. Abundance of the land (soil and woodland): ${preset(st.plenty || 1)}. Both were chosen when this map was made, and are kept with it.`));
    if (!st.lodes) view.append(checkCtl('Its ore lies in lodes, as on a new map', false, v => { propEdit('lodes', () => { st.lodes = !!v; }); renderPanel(); }));
    view.append(fold('riches', 'What the riches of the land change', el('p', { class: 'hint' }, 'How much the earth holds and the land gives, all over this map: '
      + (Array.isArray(S.lodes) ? 'rich earth has richer lodes and better stone (the lodes of this map stay where they were laid when it was made, as many as there are: only a new map made rich has more of them)' : 'rich earth has more lodes and richer ones, and better stone')
      + '; abundant land has deeper soil and thicker woods. They are chosen when a map is made (New map) and kept with it: reckoning the trade again, saving the map and opening it again give every place what it won before. A new map may be made richer or poorer.'
      + (st.lodes ? '' : ' This map was made before ore lay in lodes: its ore lies in broad sweeps, until you tick the box. Lodes are then thrown over it by its seed, and most of its mines will stand off them: found new ones with “Found what is wanted”, and let “Size every place by its land and supply” deal with the old.'))));
    wrap.append(view);

    // The goods of the whole map, in figures, below what is selected (with nothing selected they are on its sheet).
    if (!mapSheet && E.nodes.length) wrap.append(el('section', { class: 'sec' }, fold('exact:map', 'The goods of this map, in figures', ...mapFigures())));

    // What the trade can do for the map.
    const act = el('section', { class: 'sec' }, el('h3', {}, 'Let the trade shape the map'));
    act.append(el('div', { class: 'btnrow' }, el('button', { title: 'Founds what is short and could be supplied, each where the land is best for it and no other place works that land already: farms and fishing harbours for the hungry, foresters and quarries for those short of timber and stone (where no village or town near them has enough of its own), mines on the ore of a nation that wants iron (as many as it has lodes rich enough), a village to smelt near a mine whose ore finds no taker, herders for weavers short of wool, a landing place on an island that has people and no harbour. Press it again for more', onclick: () => {
      let n = { founded: 0, grown: 0 };
      tradeStep(() => { n = shaped(settleByTrade); });
      const f = n.founded, g = n.grown;
      toast(f ? `${f} place${f === 1 ? '' : 's'} founded` + (g ? `, ${g} grown` : '') : g ? `${g} place${g === 1 ? '' : 's'} grown` : 'The trade asks for no new place');
      renderPanel();
    } }, 'Found what is wanted')));
    act.append(el('div', { class: 'btnrow' }, el('button', { title: 'Lays roads between the places that would trade with each other and have no road, or only a long way round', onclick: () => {
      let n = 0;
      tradeStep(() => { n = shaped(() => tradeRoads(true)); });
      toast(n ? `${n} road${n === 1 ? '' : 's'} laid` : 'Every place that trades has its road');
      renderPanel();
    } }, 'Lay the roads it asks for')));
    act.append(el('div', { class: 'btnrow' }, el('button', { title: 'Gives every road the size of what it carries: a footpath where little goes, a paved merchant route where the most valuable trade runs, and no road worse than its loads can bear', onclick: () => {
      let n = 0;
      tradeStep(() => { n = shaped(sizeRoadsByTrade); });
      toast(n ? `${n} road${n === 1 ? '' : 's'} changed size` : 'Every road has the size of its trade');
      renderPanel();
    } }, 'Size every road by its trade')));
    act.append(el('div', { class: 'btnrow' }, el('button', { title: 'Gives every place the size its land and its supply carry. A farm, a mine, a quarry, foresters and a fishing harbour grow a stage where their land carries more and they sell what they win, and shrink to what it carries; a village is as big as what its land gives it is worth; a town, a city or a temple grows a stage where its workshops have all the hands they may and somebody within reach goes short of what it could make; a tower or a fortress grows to what the danger round it calls for. Then no place stays bigger than what reaches it can keep: one that goes hungry shrinks, the worst off first, until its food is enough; a great place (stage 4 or 5) that lacks half its timber and stone shrinks to stage 3; a garrison shrinks for want of arms as well as bread, so a watchtower that cannot be supplied grows into no fort. Press it again for more', onclick: () => {
      let n = 0;
      tradeStep(() => { n = shaped(() => settleSizes()); });
      toast(n ? `${n} place${n === 1 ? '' : 's'} changed size` : 'Every place has the size its land and its supply carry');
      renderPanel();
    } }, 'Size every place by its land and supply')));
    act.append(el('div', { class: 'btnrow' }, el('button', { title: 'Every nation builds for the places that could be more than they are, where that is worth it. A place whose land would carry a bigger one, or a garrison where the danger asks for a stronger one, is held back by what does not reach it: food, or the timber and stone to build with. Its nation weighs what the place would bring fully built (all that the nation would then make more, the iron and the tools with the ore) against what it costs: the upkeep of roads built out so that the load reaches, or a neighbour growing to supply it. It builds where the prospect brings twice what it costs, and spends no more this way at a time than about a twelfth of what it makes. Press it again for more', onclick: () => {
      let n = { places: 0, roads: 0, camps: 0 };
      tradeStep(() => { n = shaped(() => buildProspects(null, undefined, { name: true })); });
      toast(n.places ? `${n.places} place${n.places === 1 ? '' : 's'} built up` + (n.camps ? `, ${n.camps} camp${n.camps === 1 ? '' : 's'} founded for ${n.camps === 1 && n.places === 1 ? 'it' : 'them'}` : '')
        + (n.roads ? `, ${n.roads} road${n.roads === 1 ? '' : 's'} built` : '') : 'No prospect is worth what it would cost');
      renderPanel();
    } }, 'Build where the prospect is worth it')));
    act.append(el('p', { class: 'hint' }, 'A new map is made this way. On a map of your own, each of these does one step: Undo takes it back.'));
    // (what changes the map is kept in a foldout of its own, out of the way of what the tab tells: ticket T009)
    const title = act.querySelector('h3');
    if (title) title.remove();
    wrap.append(el('section', { class: 'sec' }, fold('manage', 'Manage map: let the trade shape it', ...Array.from(act.childNodes))));

    const cost = el('section', { class: 'sec' }, el('h3', {}, 'Carriage'));
    const haul = rangeCtl('How dear carriage is', st.haul || 1, 0.5, 2, 0.1, v => propEdit('haul', () => { st.haul = v; }), v => (v === 1 ? 'as usual' : (+v).toFixed(1) + '×'));
    haul.querySelector('input').addEventListener('change', () => renderPanel());
    cost.append(haul);
    cost.append(el('p', { class: 'stats' }, `As it is, an ordinary road carries ${listed(['ore', 'timber', 'stone', 'food', 'wool'].map(g => `${goodWord(g)} ${fmtKm(Economy.GOODS[g].reach / (st.haul || 1) * st.kmPerUnit)} km`))}. Iron, cloth and what is made of them go anywhere.`));
    const port = 2 * Economy.HAUL.port / (st.haul || 1) * st.kmPerUnit;
    // (the long explanations in foldouts, below what the tab shows: repair T009.R01)
    cost.append(fold('carriage', 'How far a load goes', el('p', { class: 'hint' }, `A load is carried as far as its carriage costs no more than it is worth. A footpath carries it ${fmtNum(1 / Economy.HAUL[1], 1)} times as far as an ordinary road does, a trail ${fmtNum(1 / Economy.HAUL[2], 1)} times, a highway ${fmtNum(1 / Economy.HAUL[4], 1)} times and a paved merchant route ${fmtNum(1 / Economy.HAUL[5], 1)} times.`),
      el('p', { class: 'hint' }, `Nothing goes across open country: a place trades by its road, trail or footpath, or by its harbour. A ship is dear to load and sails for next to nothing: loading and unloading cost as much as ${fmtKm(port)} km of ordinary road, and after that the sea carries a load ${fmtNum(1 / Economy.HAUL.sea, 0)} times as far as a road does. So a short hop goes by road, and the long way by sea.`)));
    wrap.append(cost);

    wrap.append(el('section', { class: 'sec' }, fold('howitworks', 'How the trade works',
      el('p', { class: 'hint' }, 'Every settlement works the land within its reach, the further round it the bigger it is, and what it wins is what that land holds: much where the soil is deep, the wood thick or the lode rich, little where it is not. Two places that work the same land share it, so farms keep apart; a fort or a temple uses no land and can stand right by one.'),
      el('p', { class: 'hint' }, 'What a place can have goes by its kind: buildings it must have, buildings it may have and buildings it never has. A farm has fields, or pasture on poorer ground. A village has those, a fishing wharf by the water, and a forestry camp or a quarry pit where there is plenty of wood or rock; where there is not, foresters and a quarry are founded apart, where the wood and the rock are best. A mine has its shaft and nothing grows there; a village never has a shaft. Foresters have a hunter’s lodge where game is plentiful. Towns and cities have the workshops and are fed by the country round them.'),
      el('p', { class: 'hint' }, 'Buildings are what win, make and need things, and every building wants hands. Hands come only from the place’s own shelter, and shelter eats: a bigger place houses more hands, can keep more and bigger buildings, and needs more food. No building stands higher than the stage of its place, nor higher than its kind of place builds it: a village’s workshops stop at level 3 and a town’s at level 4. Where one of that level is not enough for the work, a place has several, and a big one does its work with fewer hands than several small ones. A place builds for what is asked of it: a bloomery as big as the ore that reaches it, with a charcoal pit beside it that burns timber, a smithy as big as the tools wanted round it. Hands in a workshop are not on the land, so it builds no more than it can use. Click a settlement for its buildings, or set them by hand there.'),
      el('p', { class: 'hint' }, 'How big a place grows goes by its land and by its supply. A manor needs deep soil all round it, a mining town a rich lode: so a nation has as many mines as it has rich hills, and one with poor hills has little iron of its own. And no place stays bigger than what reaches it can keep: a city on a bare island is a great one only if ships feed it, and a watchtower that is not supplied grows into no fort. Where there is danger, a nation supplies its garrisons first.'),
      el('p', { class: 'hint' }, 'What is heavy for its worth stays near where it is won, so it is worked there: ore is smelted in a village close to the mine, the better where there is timber for its charcoal, and the iron travels. Timber and stone go a little further, and far by sea. Tools, arms, cloth and fine wares go anywhere.'),
      el('p', { class: 'hint' }, 'A nation supplies itself first. What it still lacks it buys from another that has it to spare.'),
      el('p', { class: 'hint' }, 'How that goes between two nations is a matter of their peoples. Every people has an aptitude for each good (dwarves dig ore as no one else does, wood elves are the foresters and herders), a policy at home (what it wants more of, what it founds sooner, how it builds its roads and forts) and one abroad: traders sell abroad as readily as at home, isolationists hardly at all, confederates share with allies, raiders and corsairs plunder what their neighbours win from the land, and imperialists have tribute of the weak. Garrisons near a place keep plunderers off. Click a nation for all of it.'),
      el('p', { class: 'hint' }, 'All of this follows the map: found a village by a mine, give it a road, and it builds a bloomery. Nothing of what a place builds for itself is kept with the map; what you set by hand is.'))));
    return wrap;
  }
  // What the people of each advancement are like in their trade (said of a nation).
  const ADV_TRADE = {
    primitive: 'they need little, wear hides, and smelt in bloom pits beside charcoal clamps; they have hearth-smiths and weapon-smiths, and no weavers.',
    civilized: 'they smelt in bloomeries beside charcoal pits, forge in smithies and armouries, weave, and keep workshops and guilds.',
    advanced: 'their foundries, cloth mills, ironworks and manufactories make far more with as many hands and burn less to the load, and they build engines.',
  };
  // Founds what the trade of the map as it is asks for (see foundForTrade), and names it. Returns how many places
  // were founded, and how many of those that were there grew (T053.R03: a press that grew places and founded none
  // said that the trade asked for no new place).
  function settleByTrade() {
    const before = new Map(S.cities.map(c => [c.id, c.cls + c.stage])), id0 = S.nextId, decor = new Uint8Array(S.gw * S.gh);
    markDecor(decor);
    foundForTrade(Math.random, Geo.chamfer(decor, S.gw, S.gh));
    const fresh = S.cities.filter(c => !before.has(c.id));
    // (a place founded and given up again in the same press leaves nothing behind: see smelters in foundForTrade)
    if (!fresh.length) S.nextId = id0;
    for (const t of fresh) t.name = settlementName(t.cls, t.stage, t.x, t.y, undefined, t);
    if (fresh.length) arrangeCityNames(fresh);
    return { founded: fresh.length, grown: S.cities.filter(c => before.has(c.id) && before.get(c.id) !== c.cls + c.stage).length };
  }

  function mapSection() {
    const st = S.settings;
    const sec = el('section', { class: 'sec' }, el('h3', {}, 'Map'));
    sec.append(selectCtl('Style', st.theme, Object.keys(Themes).map(k => [k, Themes[k].name]), v => { propEdit('theme', () => { st.theme = v; }, 'ter'); if (PREVIEW[tool] || BIOME_PREVIEW[tool]) renderPanel(); }));
    sec.append(textCtl('Title', st.title, v => propEdit('title', () => { st.title = v; }, false), () => Names.region('land')));
    const stats = el('p', { class: 'stats' });
    const showStats = () => { stats.textContent = `${mapKm()} · ${S.cities.length} settlements · ${S.landmarks.length} landmarks · ${S.roads.length} roads · ${S.rivers.length} rivers · ${S.borders.length} borders · ${S.labels.length} labels`; };
    showStats();
    sec.append(checkCtl('Decorative border', st.border, v => propEdit('border', () => { st.border = v; }, false)));
    sec.append(checkCtl('Compass rose', st.compass, v => propEdit('compass', () => { st.compass = v; }, false)));
    if (st.compass) sec.append(selectCtl('Compass position', st.compassPos, [['br', 'Bottom right'], ['bl', 'Bottom left'], ['tr', 'Top right'], ['tl', 'Top left']], v => propEdit('cpos', () => { st.compassPos = v; }, false)));
    sec.append(checkCtl('Scale bar', st.scaleBar, v => { propEdit('scalebar', () => { st.scaleBar = v; }, false); renderPanel(); }));
    if (st.scaleBar) sec.append(selectCtl('Scale bar position', st.scalePos, [['bl', 'Bottom left'], ['br', 'Bottom right'], ['tl', 'Top left'], ['tr', 'Top right']], v => propEdit('spos', () => { st.scalePos = v; }, false)));
    sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'How big the world is, and how big its symbols, settlements, landmarks, rivers and roads are drawn', onclick: () => { panelTab = 'sizes'; renderPanel(); } }, 'World size and symbol sizes…')));
    sec.append(checkCtl('Grass marks on plains', st.plains, v => propEdit('plains', () => { st.plains = v; })));
    sec.append(checkCtl('Light and shade on slopes', st.relief !== false, v => propEdit('relief', () => { st.relief = v; }, 'ter')));
    sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'Move settlement names to a free side, and centre the names of nations and provinces in their land, so that no name covers another',
      onclick: () => { propEdit('tidy' + Math.random(), tidyNames); toast('Names tidied'); } }, '⌖ Tidy names')));
    const pack = Packs.info();
    sec.append(el('div', { class: 'btnrow' }, el('button', { title: 'Import pictures and colours that change how the map is drawn, or get the example pack to make your own', onclick: () => $('#btnPack').click() },
      pack ? `Resource pack: ${pack.name}` : 'Resource pack…')));
    sec.append(stats);
    return sec;
  }
  // The map's size in the world, as "2,200 × 1,500 km".
  const mapKm = (s = S) => [s.W, s.H].map(v => fmtNum(v * s.settings.kmPerUnit, v * s.settings.kmPerUnit >= 1000 ? 0 : 1)).join(' × ') + ' km';

  // ---------- new map / generation ----------
  // km: the map's width and height in kilometres.
  // earth, plenty: how rich its earth is in ore and stone, and how abundant its land in soil and woodland (1: as usual).
  function newMap({ km = [2200, 1500], template = 'continent', seed, populate = true, earth = 1, plenty = 1 }) {
    const sheet = sheetFor(...kmSize(...km));
    const oldSettings = S ? S.settings : null;
    S = newState(sheet.W, sheet.H);
    G = null; // (what was built of the map before is no part of this one: a new map is laid out as the first one is, see cityCentre)
    if (oldSettings) S.settings.theme = oldSettings.theme;
    S.settings.seed = seed >>> 0;
    S.settings.kmPerUnit = sheet.kmPerUnit;
    S.settings.earth = clamp(+earth || 1, 0.4, 2.5); S.settings.plenty = clamp(+plenty || 1, 0.4, 2.5); S.settings.riches = RICHES.v;
    makeAux();
    if (template !== 'sea') {
      Gen.generate(S, template);
      // (with the lodes laid in its hills, those an empty map would have where no ore-bearing ground is near: they
      // hold nothing as the map is made, and show where hills are raised later)
      const far = L => { const d = L.r + LAND.r + S.cell; for (let y = L.y - d; y <= L.y + d; y += S.cell) for (let x = L.x - d; x <= L.x + d; x += S.cell) { const k = cellAt(x, y); if (k >= 0 && S.land[k] >= 128 && LAND.lode[S.ter[k]] > 0) return false; } return true; };
      S.lodes = layLodes().concat(thrownLodes().filter(far).map(L => ({ x: r1(L.x), y: r1(L.y), r: Math.round(L.r), rich: Math.round(L.rich * 100) / 100 })));
    }
    if (populate && template !== 'sea') shaped(populateMap);
    undo = []; redo = []; gridCopy = {}; updateUndoButtons();
    sel = null; roadFrom = null; frameView = null;
    touched(); fitView(); renderPanel();
  }

  const SEED = { r: 60, soil: 0.7, deep: 0.8, ore: 0.6, lode: 0.4, coast: 0.6, river: 0.25, high: 0.3 };
  function populateMap() {
    const rng = Noise.mulberry32((S.settings.seed * 7 + 3) >>> 0);
    Settlements.setScale(Settlements.scaleFor(S)); // (how big its places are drawn tells how near a road must pass one: this map's size, not the last one's)
    const { gw, gh, cell: c, land, ter, W, H } = S, N = gw * gh;
    const water = new Uint8Array(N);
    for (let k = 0; k < N; k++) water[k] = land[k] < 128 ? 1 : 0;
    const toWater = Geo.chamfer(water, gw, gh);
    genRivers(rng, toWater);
    if (carveRivers(S.rivers)) aux.landVer++; // (every river runs downhill, in a valley of its own making)
    // No settlement is founded under the map's frame, compass rose or scale bar, or close enough to touch them.
    const decor = new Uint8Array(N);
    markDecor(decor);
    const toDecor = Geo.chamfer(decor, gw, gh);
    const count = Math.round(W * H / 190000);
    const cands = [];
    // A place is founded where the land is worth settling and easy to reach (SEED): on the coast or by a river, on
    // deep soil (soil: how good the fields within SEED.r map units are, against SEED.deep) or by a rich lode (ore:
    // against SEED.lode), rather low than high. Chance has its say as well.
    const Gl = landGrid(), about = (A, x, y) => { let t = 0; for (const m of landNodes(Gl, x, y, SEED.r)) t += A[m]; return t * Gl.unit / Economy.units(SEED.r); };
    for (let t = 0; t < count * 60; t++) {
      const x = 70 + rng() * (W - 140), y = 70 + rng() * (H - 140), k = cellAt(x, y);
      if (k < 0 || toDecor[k] * c < 36 || land[k] < 200 || ter[k] === 3 || ter[k] === 6 || S.bio[k] === BIO.glacier || nearRiver(x, y, 16)) continue;
      const coastal = toWater[k] * c < 40;
      const rich = Math.max(SEED.soil * Math.min(1, about(Gl.fert, x, y) / SEED.deep), SEED.ore * Math.min(1, about(Gl.lode, x, y) / SEED.lode));
      cands.push({ x, y, score: rng() + (coastal ? SEED.coast : 0) + (nearRiver(x, y, 45) ? SEED.river : 0) + rich - (altAt(x, y) >= HIGH_ALT ? SEED.high : 0) });
    }
    cands.sort((a, b) => b.score - a.score);
    const placed = [];
    for (const p of cands) {
      if (placed.length >= count) break;
      if (placed.every(q => Math.hypot(q.x - p.x, q.y - p.y) > 170)) placed.push(p);
    }
    const grand = S.settings.symScale === 'auto' ? clamp(Math.round(W * H * S.settings.kmPerUnit ** 2 / 1.1e6), 0, 3) : 3; // cities: one to every 1.1 million km², three at most
    const kindFor = (i, env) => {
      const r = rng();
      // (how many cities a land has goes by its true size: a duchy has a town for its capital, a kingdom one city)
      if (i < grand) return i === 0 ? ['city', 5] : ['city', 3 + (r < 0.4 ? 1 : 0)];
      if (i === 0) return ['town', 5];
      if (i <= 2) return ['town', 3 + (r < 0.4 ? 1 : 0)];
      if (i <= 4) return ['town', 2 + Math.floor(r * 3)];
      if (i === 5) return ['fortress', 2 + Math.floor(r * 4)];
      if (i === 6) return ['ruins', 1 + Math.floor(r * 5)];
      const cls = autoClass(env, r);
      return [cls, autoStage(cls, env, rng())];
    };
    // (where ore lies in lodes: a place that stands on a lode worth a mine is that mine, be the spot ever so good
    // for a town, and the towns and cities are the best of the others: a lode is small, and a town on top of it
    // would leave its mine no ground to stand on)
    const byLodes = !!riches().lodes;
    let rank = 0;
    placed.forEach(p => {
      const env = envAt(p.x, p.y), carries = byLodes ? lodeCarries(p.x, p.y) : 0;
      const [cls, stage] = carries >= 2 ? ['mine', Math.min(carries, 3)] : kindFor(rank++, env);
      const cty = newSettlement(p.x, p.y, cls, stage, env, ' '); // (named below, with all the others)
      cty.seed = (rng() * 4294967295) >>> 0 || 1;
      S.cities.push(cty);
    });
    suitSeeds();
    // Nations and provinces, each nation with a capital. Then what their trade asks for: the farms, the villages
    // that work what is too heavy to carry far, and the roads. Then every place is named in its nation's style;
    // the names go on the map at the end, all together.
    generateNations(rng);
    S.regions = []; S.labels = S.labels.filter(L => !L.region);
    holdNames = true;
    try {
      syncRegions();
      appointCapitals(rng);
      syncRegions();
      guardSeeds(rng);
      syncRegions();
      foundForTrade(rng, toDecor);
      tradeRoads();
      // (what the people of each nation build for themselves, by what they hold dear at home: see policySeeds)
      const signed = policySeeds(toDecor);
      // (their roads first: a place no road leads to yet counts as cut off, and would be given a farm whatever
      // its road brings)
      if (signed.size) tradeRoads(true, signed);
      const had = new Set(S.cities.map(t => t.id));
      // (a place the roads, as they came to lie, leave hungry, or without timber or stone, gets a farm, foresters
      // or a quarry of its own, and those their road)
      const more = foundForTrade(rng, toDecor, true, signed);
      if (more > signed.size) tradeRoads(true, new Set(S.cities.filter(t => !had.has(t.id)).map(t => t.id)));
      // (what finds no taker after all is given up, and the roads are sized by what is left to carry; then no
      // place stays bigger than its land and its supply can keep it. Smaller places carry less, the roads are
      // sized once more, and the places by those: so that what the map shows is what its roads bear.)
      const aims = new Map(S.cities.map(t => [t.id, { cls: t.cls, stage: t.stage }]));
      if (dropIdle() + more) sizeRoadsByTrade();
      if (settleSizes(true)) { sizeRoadsByTrade(); settleSizes(true); }
      // (and where a place could be more than its supply now keeps it, its nation builds for that prospect if it
      // is worth it: a road built out so that the timber reaches, a neighbour that grows to feed it)
      // (what one place gains may open a prospect for another: so again, as long as something is built, five
      // times at most, and all out of one purse)
      const purse = { spent: new Map(), budget: new Map() };
      for (let pass = 0; pass < 5; pass++) {
        if (!buildProspects(aims, purse, { rng, toDecor }).places) break;
        settleSizes(true);
      }
      for (const t of S.cities) t.name = settlementName(t.cls, t.stage, t.x, t.y, undefined, t);
      // The territories are named now that their people are settled; a nation now and then after its capital.
      const Rm = regionMap();
      for (const r of S.regions) {
        const cap = r.level === 'nation' && rng() < 0.5 && S.cities.find(t => t.capital && t.nation === r.id);
        renameRegion(r, cap ? Names.nation(r, { share: r.area / Math.max(1, landCells()), core: coreName(cap.name), F: featuresOf(Rm.nat, Rm.nat.at(r.x, r.y)) }) : regionName(r));
      }
    } finally { holdNames = false; }
    // Landmarks, each named by the people of the land it stands in (or of the nearest shore).
    genLandmarks(rng, toDecor);
    for (const m of S.landmarks) m.name = landmarkName(m.kind, placeOfMark(m), m.x, m.y, m);
    placeMapNames(water);
    // A landmark that stands in a land or on a water that has now been named is named for it.
    const inNamed = S.landmarks.filter(m => areaNameAt(m.x, m.y));
    for (const m of inNamed) m.name = landmarkName(m.kind, placeOfMark(m), m.x, m.y, m);
    if (inNamed.length) arrangeCityNames(inNamed);
    for (const L of S.labels) { // nothing past the map's edge
      const b = Symbols.labelBounds(L), m = 24;
      L.x = r1(clamp(L.x, m - b.x0, W - m - b.x1));
      L.y = r1(clamp(L.y, m - b.y0, H - m - b.y1));
    }
  }

  // What the trade of a new map asks for is founded, one place at a time, as long as something is short that a new
  // place could supply (see economy: the trade is taken as it would be with a road between all neighbours). Each
  // stands where the land within its reach is best for it, and where no other place works that land already (it
  // may lose FOUND.shared of its land to its neighbours, no more: so no farm stands right by another, though it may
  // stand right by a fort or a town); and each is as big as what it is to supply, and no bigger than its land
  // carries (see carryAt):
  //   a farm near the place that is hungriest, on the best soil there, or a fishing harbour on its coast where the
  //   water gives more than the soil would; before that the nearest farm grows, if its land carries a bigger one;
  //   a mine for a nation that wants iron, or what is made of it, and has none: on the richest ore it has, be that
  //   rich or poor (a nation tries its own hills before it buys);
  //   where iron is still wanted and no ore is to be had, a mine grows a stage if its lode carries a bigger one:
  //   the one on the richest ore first, and the village that smelts for a mine grows with it;
  //   and before a mine grows from a mining camp into a mining town, its nation digs another (FOUND.dig.each at
  //   most), if it has a second lode rich enough to carry a mining camp: so a land of rich hills has several mines,
  //   and one of poor hills buys;
  //   a village to smelt near a mine whose ore finds no taker, while iron or what is made of it is wanted (ore is
  //   too heavy to carry far: it is worked close to the mine, and the iron travels). One to a mine;
  //   foresters where the wood is best near a place that is short of timber, and a quarry where the rock is best
  //   near one short of stone (a village or a town with plenty of either within its own reach has its own
  //   woodcutters and stone-cutters, and asks for no camp);
  //   a farm of herders on pasture, not too far from weavers who are short of wool (FOUND.herd.each to a nation,
  //   and one more to every FOUND.herd.more places it has; a nation's first is its own, beyond what the map may get).
  // Where ore lies in lodes (see riches) a mine stands at a lode, also on low ground by the shore; a nation digs
  // a lode of its own for its neighbours' want as for its own, and deepens its mine likewise, while the map goes
  // FOUND.dig.short loads short of iron and of what is forged of it. And on every map, one from before as well, the
  // village that smelts for a mine stands where a road can be laid to it from the mine that the ore can go by
  // (FOUND.smelt.way of how far ore goes): a few spots are tried, and a few more where ore lies in lodes.
  // Before all that, an island that has people and no harbour gets a landing place (FOUND.land: how far from its
  // biggest place at most).
  // FOUND: how many of each a map may get at a time, for every settlement it had (per; least: on a map with only a
  // few), how short a place must be for one (short: loads; for a farm also a mine, a village, or a place founded
  // here, that goes without the share `share` of its food, and `some` loads at least: a mine of a few diggers is
  // fed, a lone watchtower is not given a farm, unless it is a capital: see below), and how far from it, or from the mine, the new place stands. What goes short
  // of less than that goes short: a camp for every cartload makes a map nobody can read. (fed, unfed: a camp
  // stands rather where somebody within FOUND.fed map units has food to spare: a spot where nobody has counts as
  // FOUND.unfed poorer land. A farm feeds all the hungry within FOUND.fed of it, where it is big enough.)
  // real: only the farms, the foresters and the quarries, and by the trade as it is on the roads there are (a new
  // map, once its roads are laid: they wind more through the hills than was reckoned, and where a road was reckoned
  // with none could be laid; a place they leave hungry, or without timber or stone, gets its own; one to a place).
  // (A village or a mine that starves then has its farm beyond what the map may get, by the road that leads to it
  // where no field near it would feed it: FOUND.farm.byRoad of how far food goes. And where ore lies in lodes,
  // places the roads leave hanging apart from the rest with no harbour get a landing place, and a mine whose ore
  // they bring to nobody gets a village to smelt it by its own road.)
  // Last of all, either time, every nation's capital is seen to. A capital is never given up, so it is not left to
  // starve either: one that all the above leaves so little food that it would go hungry even as the smallest place
  // of its kind (see seatUnfed) is fed all the same, also beyond what the map may get: one farm to a capital.
  // (A shrine, a watch post or a hamlet lacks too little for a farm by the rule above. A greater capital lacks
  // enough for one, and is left to that rule until the roads are laid: real may yet give it a farm by it. And a
  // capital that the roads, once laid, leave cut off is left as it is, like any place no road leads to.)
  // Returns how many places were founded.
  const FOUND = { farm: { per: 0.5, least: 4, short: 2.5, share: 0.25, some: 0.9, from: 50, to: 150, byRoad: 0.6 }, smelt: { per: 0.25, least: 2, short: 3, from: 46, to: 64, way: 0.8 },
    wood: { per: 0.3, least: 2, short: 2.5, from: 45, to: 215 }, stone: { per: 0.2, least: 2, short: 2, from: 50, to: 250 }, byPort: { from: 30, to: 70 }, round: 150,
    dig: { per: 0.25, perLode: 0.45, least: 2, short: 4, each: 3, from: 60, to: 420, lode: 640 }, herd: { per: 0.25, least: 2, short: 1.5, each: 2, more: 8, from: 55, to: 230 }, land: { from: 30, to: 320 }, shared: 0.25, real: 0.1,
    fed: 200, unfed: 0.25 };
  // A spot for a new place near (x, y) and in the same nation: on firm, open ground (shore: or by the water), clear
  // of every other place, of the borders, the rivers and the map's frame, with no water between (over: or with, on
  // another island of the nation); of the spots tried, the one `score` likes best. toDecor: how far every cell lies
  // from the map's frame, compass rose and scale bar.
  function spotNear(rng, toDecor, x, y, F, score, shore = false, tries = 50, over = false) {
    const R = regionMap(), nat = R.nat.at(x, y);
    let best = null;
    for (let t = 0; t < tries; t++) {
      const a = rng() * Math.PI * 2, d = F.from + rng() * (F.to - F.from), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, k = cellAt(px, py);
      if (!spotFree(R, nat, toDecor, px, py, k, shore) || (!over && crossesWater(x, y, px, py))) continue;
      const s = score(px, py, k);
      if (s > -Infinity && (!best || s > best.s)) best = { x: px, y: py, s };
    }
    return best;
  }
  // Whether a new place may stand at a spot (k: its cell) in the nation `nat` (as R numbers it): see spotNear.
  function spotFree(R, nat, toDecor, px, py, k, shore = false) {
    if (k < 0 || px < 70 || py < 70 || px > S.W - 70 || py > S.H - 70 || toDecor[k] * S.cell < 36 || S.land[k] < (shore ? 150 : 200)) return false;
    if (S.ter[k] === TER.mountains || S.ter[k] === TER.swamp || S.bio[k] === BIO.glacier || R.nat.id[k] !== nat) return false;
    if (S.cities.some(o => Math.hypot(o.x - px, o.y - py) < 45) || nearRiver(px, py, 20)) return false;
    return !S.borders.some(b => Geo.nearestOnPolyline(b.pts, px, py).d < 28);
  }
  // The best spot for a new place in a nation among those round the lodes of the map (see riches) that lie within
  // `far` map units of (x, y): where ore lies in lodes, a mine is not found by looking about at random. A few
  // spots are tried at and round every lode (the same ones every time); of them, the one `score` likes best.
  function spotByLode(toDecor, x, y, far, score) {
    const lodes = riches().lodes;
    if (!lodes) return null;
    const R = regionMap(), nat = R.nat.at(x, y);
    let best = null;
    for (const L of lodes) {
      // (a lode under the plain or the sea holds nothing; one in the high mountains is come at from its rim, or
      // from the valley beside it: no place stands on a mountain)
      if (Math.hypot(L.x - x, L.y - y) > far + L.r) continue;
      for (const [px, py] of lodeSpots(L)) {
        const k = cellAt(px, py);
        // (also on low ground by the shore: a lode is worked where it lies, and an island has little other ground)
        if (Math.hypot(px - x, py - y) > far || !spotFree(R, nat, toDecor, px, py, k, true) || lodeCarries(px, py) < 1) continue;
        const s = score(px, py, k);
        if (s > -Infinity && (!best || s > best.s)) best = { x: px, y: py, s };
      }
    }
    return best;
  }
  // The best spot for a new place by a road that leads from a place c, between `from` and `to` map units along it
  // from c (tried every few units; in c's nation, and free as spotNear asks): of them, the one `score` likes best.
  // A place that stands on a road is joined to it, and what goes between the two has that far to go.
  function spotByRoad(toDecor, c, from, to, score) {
    const R = regionMap(), nat = R.nat.at(c.x, c.y), seen = new Set();
    // (from c along every road that begins by it or passes it by, both ways, and on over the roads that meet one:
    // where it ends, and where another ends on it. A road meets another anywhere along its line, not only at a
    // point it is drawn through, so a road is found by how near its line passes.)
    const ends = [{ x: c.x, y: c.y, far: 0, near: Settlements.radius(c) + 30 }];
    const land = S.roads.filter(r => r.style !== 'sea' && !r.tunnel && r.pts.length >= 4);
    let best = null;
    for (let e = 0; e < ends.length && e < 24; e++) {
      const at = ends[e];
      for (const r of land) {
        if (seen.has(r.id)) continue;
        const p = r.pts, n = p.length, h = Geo.nearestOnPolyline(p, at.x, at.y);
        if (h.d > at.near) continue;
        seen.add(r.id);
        const base = at.far + h.d;
        for (const step of [2, -2]) {
          let far = base, next = Math.max(from, Math.ceil(far / 6) * 6), ax = h.x, ay = h.y;
          for (let q = step > 0 ? 2 * h.i + 2 : 2 * h.i; q >= 0 && q < n && far <= to; q += step) {
            const bx = p[q], by = p[q + 1], len = Math.hypot(bx - ax, by - ay);
            for (; len > 0 && next <= to && far + len >= next; next += 6) {
              const t = Math.max(0, (next - far) / len), px = ax + (bx - ax) * t, py = ay + (by - ay) * t, k = cellAt(px, py);
              if (!spotFree(R, nat, toDecor, px, py, k, true)) continue; // (also by the shore, where the road runs there)
              const s = score(px, py, k);
              if (s > -Infinity && (!best || s > best.s)) best = { x: px, y: py, s };
            }
            far += len; ax = bx; ay = by;
          }
          if (far < to) ends.push({ x: ax, y: ay, far, near: 8 });
        }
        // (the roads that end on this one)
        const run = g => { let s = Math.hypot(g.x - p[2 * g.i], g.y - p[2 * g.i + 1]); for (let q = 2; q <= 2 * g.i; q += 2) s += Math.hypot(p[q] - p[q - 2], p[q + 1] - p[q - 1]); return s; };
        const s0 = run(h);
        for (const b of land) {
          if (b === r || seen.has(b.id)) continue;
          for (const q of [0, b.pts.length - 2]) {
            const x = b.pts[q], y = b.pts[q + 1];
            if (Math.hypot(x - c.x, y - c.y) > to + 8) continue;
            const g = Geo.nearestOnPolyline(p, x, y), far = base + Math.abs(run(g) - s0) + g.d;
            if (g.d < 8 && far < to) ends.push({ x, y, far, near: 8 });
          }
        }
      }
    }
    return best;
  }
  // A place of a kind at a spot (living: set to that one work), with the places of the book B at theirs: the
  // biggest the land there carries, and that leaves it most of its land (stage), with the land it would have at
  // that size (L); null where there is none.
  function siteAt(B, x, y, cls, living) {
    const o = living ? { living } : {};
    for (let s = carryAt(B, x, y, cls, o); s >= 1; s--) { const L = landIf(B, x, y, cls, s, o); if (L.shared <= FOUND.shared) return { stage: s, L }; }
    return null;
  }
  // (signed: the places a new map's nations built for themselves just before: they count as founded here, and are
  // fed like the rest. How short a nation must be of a thing for it to be founded goes by what its people favour
  // as well: see Polity, found.)
  // Whether a place would, a stage bigger, win more of a good than its new hands need, or have more room to make it
  // (c: the place; p: it in the trade; B: the land book). A place that builds for itself always does. One whose
  // buildings are set by hand does not where the building in question was sized: that stays as it is, and the place
  // would only have more mouths. So nothing grows such a place for that good: not *Found what is wanted*, not *Size
  // every place*.
  function stageGains(c, p, g, B) {
    if (!Array.isArray(c.buildings) || !p || c.stage >= 5) return true;
    const L = landIf(B, c.x, c.y, c.cls, c.stage + 1, c), now = Economy.profile(p.src), then = Economy.profile(Object.assign({}, p.src, { stage: c.stage + 1, does: L.does, land: L.land }));
    // (of food: the grain its fields win too, T013)
    const net = q => (q.prim[g] || 0) + (g === 'food' ? q.prim.grain || 0 : 0) - (q.need[g] || 0);
    return net(then) > net(now) + 0.05 || (then.cap[g] || 0) > (now.cap[g] || 0) + 1e-6;
  }
  function foundForTrade(rng, toDecor, real = false, signed = null) {
    const seeds = S.cities.length - (signed ? signed.size : 0), made = { farm: 0, smelt: 0, wood: 0, stone: 0, dig: 0, herd: 0 }, skip = new Set(), grown = new Map(), R = regionMap();
    let pol = polities();
    const keen = (nat, key) => { const P = pol.get(nat); return P && P.D.found && P.D.found[key] > 0 ? P.D.found[key] : 1; };
    // The land of the places there are (made anew when one is founded or grows), and how big its land carries each.
    let B = landBook();
    const carries = new Map(), carry = c => { if (!carries.has(c.id)) carries.set(c.id, carryOf(c, B)); return carries.get(c.id); };
    const renew = () => { B = landBook(); carries.clear(); };
    const site = (x, y, cls, living) => siteAt(B, x, y, cls, living);
    // ... and the smallest size, up to `most`, at which it has `enough`.
    const sized = (at, cls, most, enough, living) => { for (let s = 1; s < most; s++) if (enough(landIf(B, at.x, at.y, cls, s, living ? { living } : {}))) return s; return most; };
    // (real: the map has all its places by now, and gets a few more at most: FOUND.real of what it got at first)
    // (where ore lies in lodes a mine is a small one, and a map may get more of them: FOUND.dig.perLode)
    const per = k => (k === 'dig' && riches().lodes ? FOUND.dig.perLode : FOUND[k].per);
    const room = k => made[k] < (real ? Math.max(1, Math.round(seeds * per(k) * FOUND.real)) : Math.max(FOUND[k].least, Math.round(seeds * per(k))));
    // (what is founded here that does not feed itself — a mine, the village that smelts for it, woodcutters — may
    // have one farm each beyond what the map may get: it is not founded to go hungry)
    const fresh = new Set(signed || []);
    const spot = (x, y, F, score, shore = false, tries = 50, over = false) => spotNear(rng, toDecor, x, y, F, score, shore, tries, over);
    const found = (p, cls, stage) => {
      const t = newSettlement(p.x, p.y, cls, stage, envAt(p.x, p.y), ' '); // (named with all the others, once the roads are laid)
      t.seed = (rng() * 4294967295) >>> 0 || 1;
      S.cities.push(t);
      syncRegions();
      renew();
      return t;
    };
    const grows = c => { c.stage++; grown.set(c.id, (grown.get(c.id) || 0) + 1); syncRegions(); renew(); };
    // (a place whose buildings are set by hand grows for a good only where a stage more gains it something: see
    // stageGains. p: the place in the trade.)
    const gains = (c, p, g) => stageGains(c, p, g, B);
    const stageFor = (cls, hands) => { const pop = Economy.POP[cls]; let s = 1; while (s < 5 && pop[s - 1] < hands) s++; return s; };
    // A village that smelts for a mine is no bigger than the trade keeps it (T053.R03: they were founded at stage 5
    // with a sixth of their food, and grown to stages the next step took back). One founded here (smelters) that
    // goes hungry where no farm can feed it, or that is short of half the timber and stone it builds with, is a stage
    // smaller, down to the smallest that smelts (stage 2), and else is not founded after all; nor is one that smelts
    // nothing (else the next press founded another by the same mine, and the next another). One grows only where, a
    // stage bigger, it would go short of neither, and its land carries it or its craft is at work, as Size every
    // place keeps a village (see settleSizes): in the trade as it is reckoned here, and where a road leads to it, in
    // the trade as it is as well (a place that has its road is laid no other).
    const smelters = new Set();
    const smaller = (t, gone = false) => {
      if (t.stage > 2 && !gone) { t.stage--; skip.delete('f' + t.id); } else { S.cities = S.cities.filter(c => c !== t); smelters.delete(t.id); fresh.delete(t.id); made.smelt--; }
      syncRegions(); renew();
    };
    const keeps = (c, T) => { const p = T.byId.get(c.id); return !!p && !badlyOff(p) && (c.stage <= carry(c) || (p.maxWork > 0 && p.maxWork - p.idle >= SIZING.craft * p.maxWork)); };
    // (raised: of each village grown so, the stage it had before this press: see the end of this press, P003)
    const raised = new Map();
    const grew = c => {
      c.stage++; syncRegions(); renew();
      aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
      const now = !real && S.roads.length ? economy() : null, ok = keeps(c, economy(!real)) && (!now || now.byId.get(c.id).cut || keeps(c, now));
      aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
      if (ok) { if (!raised.has(c.id)) raised.set(c.id, c.stage - 1); return true; }
      c.stage--; syncRegions(); renew();
      return false;
    };
    // An island with people on it and no harbour gets a landing place, as near its biggest place as the coast allows:
    // without one nothing comes to it and nothing leaves it.
    if (!real && waters().hasSea) {
      const comp = coastInfo().comp, lived = new Map(), heads = c => Economy.POP[c.cls][c.stage - 1] || 0;
      for (const c of S.cities) {
        const id = c.cls === 'ruins' ? -1 : comp[cellAt(c.x, c.y)];
        if (id >= 0) { if (!lived.has(id)) lived.set(id, []); lived.get(id).push(c); }
      }
      if (lived.size > 1) for (const [id, list] of lived) {
        if (list.some(c => portOf(c) === 1)) continue;
        const big = list.slice().sort((a, b) => heads(b) - heads(a) || a.id - b.id)[0], all = list.reduce((a, c) => a + heads(c), 0);
        const at = spot(big.x, big.y, FOUND.land, (x, y, k) => (comp[k] === id && portOf({ x, y, cls: 'harbor', stage: 1, harbor: 'auto' }) === 1
          ? landIf(B, x, y, 'harbor', 1).mean.fish - Math.hypot(x - big.x, y - big.y) / 100 : -Infinity), true, 240, true);
        if (at) fresh.add(found(at, 'harbor', all >= 6 ? 2 : 1).id);
      }
    }
    const lackOf = (p, g) => (p.lack[g] ? p.lack[g].q : 0);
    // (whether a village takes the ore of a mine, p, in the trade: not by force; T037)
    let Pn = [];
    const smeltedBy = p => (p.to.ore || []).some(t => !t.f && Pn[t.i] && Pn[t.i].cls === 'village');
    // A hungry place (of P, the places of the trade) gets food: a farm on the best soil near it, or a fishing
    // harbour on its coast where the water gives more than the soil would. Says what was done ('grown', 'founded'),
    // or nothing where no land near it would feed it.
    const feed = (hungry, P) => {
      // (those within its reach who grow food have none to spare: the nearest farm of them grows, three times at most,
      // before another is founded: fewer farms, and bigger)
      const Lf = !real && hungry.lack.food, farmBy = Lf && Lf.why === 'short' && Lf.near >= 0 ? S.cities.find(c => c.id === P[Lf.near].id) : null;
      if (farmBy && farmBy.cls === 'farm' && P[Lf.near].does.includes('farming') && farmBy.stage < carry(farmBy) && (grown.get(farmBy.id) || 0) < 3 && gains(farmBy, P[Lf.near], 'food')) { grows(farmBy); return 'grown'; }
      const grow = Economy.LEVEL[hungry.level].grow, F = hungry.cls === 'city' ? Object.assign({}, FOUND.farm, { to: FOUND.farm.to + 25 }) : FOUND.farm, want = hungry.lack.food.q;
      // (what a farm, or a fishing harbour, has to spare with the land it would have)
      const spare = L => { let q = 0; for (const a in L.does) q += (L.land[Economy.LIVING[a].land] || 0) * (Economy.LIVING[a].gives.food || 0); return q * grow - Economy.POP[L.cls][L.stage - 1] * 1.2; };
      // (what all the hungry near a spot lack together: one farm feeds them all, where it is big enough)
      const wanted = (x, y) => Math.max(want, P.reduce((a, q) => a + (q.lack.food && Math.hypot(q.x - x, q.y - y) <= FOUND.fed ? q.lack.food.q : 0), 0));
      // (the better its land the better, and big enough for what is wanted; real: rather where no mountains lie
      // between: the road to it has to be short)
      const liking = (q, x, y) => Math.min(spare(q.L), wanted(x, y) * 1.2) / want * 4 + q.L.land[q.L.cls === 'farm' ? 'fert' : 'fish'] / q.L.units * 2
        + (real && lineShare(hungry.x, hungry.y, x, y, k => S.ter[k] === TER.mountains) > 0.3 ? -2 : 0);
      // (a farm that would plough there, not keep herds: on the downs it herds)
      const farm = spot(hungry.x, hungry.y, F, (x, y) => { const q = site(x, y, 'farm'); return q && q.L.does.farming ? liking(q, x, y) + rng() * 0.6 : -Infinity; });
      const port = spot(hungry.x, hungry.y, F, (x, y) => { const q = portOf({ x, y, cls: 'harbor', stage: 1, harbor: 'auto' }) ? site(x, y, 'harbor') : null; return q ? liking(q, x, y) + rng() * 0.4 : -Infinity; }, true);
      const fq = farm && site(farm.x, farm.y, 'farm'), pq = port && site(port.x, port.y, 'harbor');
      const byFarm = fq ? spare(fq.L) : 0, bySea = pq ? spare(pq.L) : 0;
      let pick = Math.max(byFarm, bySea) >= 1 ? (byFarm >= bySea ? [farm, 'farm', fq.stage] : [port, 'harbor', Math.min(4, pq.stage)]) : null;
      // (real: no field near it would feed it — a village that smelts for a mine in the high hills. Then its farm
      // stands by the road that leads to it, where the soil is good: no further along it than FOUND.farm.byRoad of
      // how far food is carried, so that what it grows arrives)
      if (!pick && real) {
        const c = S.cities.find(q => q.id === hungry.id);
        const by = c && spotByRoad(toDecor, c, F.from, Economy.GOODS.food.reach / (S.settings.haul || 1) * FOUND.farm.byRoad, (x, y) => { const q = site(x, y, 'farm'); return q && q.L.does.farming && spare(q.L) >= 1 ? liking(q, x, y) : -Infinity; });
        if (by) pick = [by, 'farm', site(by.x, by.y, 'farm').stage];
      }
      if (!pick) { skip.add('f' + hungry.id); return null; }
      const [at, cls, most] = pick;
      const all = wanted(at.x, at.y);
      found(at, cls, sized(at, cls, most, L => spare(L) >= all));
      if (room('farm')) made.farm++; else fresh.delete(hungry.id);
      if (real) skip.add('f' + hungry.id);
      return 'founded';
    };
    for (let round = 0; round < (real ? 20 : 120); round++) {
      aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
      const E = economy(!real), P = E.nodes;
      pol = E.pol;
      Pn = P;
      let done = false, tried = false;
      // (whether somebody near a spot has food to spare: a camp there needs no farm of its own)
      const fed = (x, y) => P.some(q => (q.spare.food || 0) >= 1 && Math.hypot(q.x - x, q.y - y) <= FOUND.fed);
      // the hungriest place
      // (... or a mine, a village, or a place founded here, that goes without a good part of its food: it grows
      // none itself, or too little)
      const starving = p => p.lack.food && !skip.has('f' + p.id) && (p.lack.food.q >= FOUND.farm.short * keen(p.nation, 'farm') || ((p.cls === 'mine' || p.cls === 'village' || fresh.has(p.id)) && !(real && p.cut && signed && signed.has(p.id)) && p.hungry >= FOUND.farm.share && p.lack.food.q >= FOUND.farm.some));
      // (but first, a village founded here to smelt that smelts nothing, though it has its food: see smelters)
      const idler = P.find(p => smelters.has(p.id) && !((p.out.iron || 0) >= 0.05) && p.hungry < FOUND.farm.share);
      if (idler) { tried = done = true; smaller(S.cities.find(c => c.id === idler.id), true); }
      // (real: a village or a mine that the roads, as they came to lie, leave starving has its farm beyond what the
      // map may get, like a place founded here: a village that starves stops smelting, and its mine lies idle)
      const fedBy = done ? [] : P.filter(p => starving(p) && (room('farm') || fresh.has(p.id) || (real && !p.cut && (p.cls === 'mine' || p.cls === 'village') && p.hungry >= FOUND.farm.share)));
      const hungry = fedBy.sort((a, b) => b.lack.food.q - a.lack.food.q)[0];
      if (hungry) { tried = true; if (feed(hungry, P)) done = true; }
      // (and one that is not kept at its size, that no farm is to be founded for)
      const unfit = !done && P.find(p => smelters.has(p.id) && unkept(p) > 0 && !fedBy.includes(p));
      if (unfit) { tried = done = true; smaller(S.cities.find(c => c.id === unfit.id)); }
      // (real: of what follows only the foresters and the quarries, once to a place)
      const plan = !real;
      // iron, or what is made of it, is wanted
      // (most: more than half of what is needed of it goes wanting — on a map of few and small places that is not much)
      const IRON = ['iron', 'tools', 'arms', 'wares', 'engines'], ironLack = p => IRON.reduce((b, g) => b + (p.lack[g] ? p.lack[g].q : 0), 0), wanted = P.reduce((a, p) => a + ironLack(p), 0);
      const most = wanted >= 0.3 && wanted >= 0.5 * P.reduce((a, p) => a + IRON.reduce((b, g) => b + (p.need[g] || 0), 0), 0);
      // (what a nation has of iron and what is made of it from other nations)
      const bought = nat => { const N = E.nations.get(nat); let q = 0; if (N) for (const g of IRON) for (const v of (N.buys[g] || new Map()).values()) q += v; return q; };
      // ... by a nation that has no mine: it digs one, on the richest ore it has not too far from its capital, be
      // that rich or poor. (Its own before a neighbour's: so also where it has its iron from another.)
      // (a mine can grow where its lode carries a bigger one: no further than a mining town, and twice at most)
      const deeper = (c, most = 4) => c.stage < Math.min(most, carry(c)) && (grown.get(c.id) || 0) < 2 && gains(c, E.byId.get(c.id), 'ore');
      // (where ore lies in lodes, a nation digs a lode of its own for its neighbours' want as for its own, while the
      // map goes short of iron and of what is forged of it and its mines have no ore lying about: lodes are few, and
      // those a map's iron hangs on may lie under a people with little use for them)
      // (hard: how much iron, and of what is forged of it, goes wanting on the map)
      const byLode = !!riches().lodes, hard = P.reduce((a, p) => a + ['iron', 'tools', 'arms', 'engines'].reduce((b, g) => b + lackOf(p, g), 0), 0), forSale = byLode && hard >= FOUND.dig.short;
      if (plan && !done && room('dig')) {
        const by = new Map(), mines = id => S.cities.filter(c => c.cls === 'mine' && c.nation === id);
        for (const p of P) by.set(p.nation, (by.get(p.nation) || 0) + ironLack(p));
        // (... and a nation whose mines are mining camps already, or can grow no more, and have no ore to spare, digs
        // another before one of them grows into a mining town: where it has a second lode)
        const nat = [...by].map(([id, q]) => [id, q + bought(id)])
          .filter(q => !skip.has('d' + q[0]) && (grown.get('d' + q[0]) || 0) < FOUND.dig.each && (q[1] >= FOUND.dig.short * keen(q[0], 'dig') || (most && q[1] >= 1) || forSale)
            && !mines(q[0]).some(c => deeper(c, 3)) && !P.some(p => p.nation === q[0] && p.spare.ore >= FOUND.smelt.short))
          .sort((a, b) => b[1] - a[1] || a[0] - b[0])[0], n = nat && regionById(nat[0]), cap = n && S.cities.find(c => c.id === n.seat);
        if (cap) {
          tried = true;
          // (its first mine on any lode; a further one only where the lode is rich enough to carry a mining camp)
          // (where ore lies in lodes, a further one on any lode that carries a mine proper: lodes are few)
          // (one dug for its neighbours' want: only on a lode that carries a mine proper)
          const needy = nat[1] >= FOUND.dig.short * keen(nat[0], 'dig') || (most && nat[1] >= 1), least = mines(nat[0]).length ? (byLode ? 2 : 3) : needy ? 1 : 2;
          const liking = (x, y) => { const q = site(x, y, 'mine'); return q && q.stage >= least ? q.L.land.lode / q.L.units - Math.hypot(x - cap.x, y - cap.y) / 900 + rng() * 0.05 : -Infinity; };
          // (where ore lies in lodes, at one of its lodes, as far from its capital as FOUND.dig.lode; else by looking about)
          const at = spotByLode(toDecor, cap.x, cap.y, FOUND.dig.lode, liking) || (needy ? spot(cap.x, cap.y, FOUND.dig, liking, false, 220, true) : null);
          if (at) { grown.set('d' + nat[0], (grown.get('d' + nat[0]) || 0) + 1); fresh.add(found(at, 'mine', Math.min(2, site(at.x, at.y, 'mine').stage)).id); made.dig++; done = true; }
          else skip.add('d' + nat[0]);
        }
      }
      // ... or, with no ore to be had anywhere, a mine grows: the one on the richest ore, and sooner one of a nation
      // that goes short itself
      // (where ore lies in lodes each nation looks to its own: one that goes short of iron and has no ore to spare
      // deepens its mine, whatever another nation's mine may have lying about; and so does one whose ore is all
      // taken while the map goes short)
      const spareOre = new Map();
      for (const p of P) spareOre.set(p.nation, Math.max(spareOre.get(p.nation) || 0, p.spare.ore || 0));
      if (plan && !done && !tried && wanted >= FOUND.dig.short / 2 && (byLode || !P.some(p => p.spare.ore >= FOUND.smelt.short))) {
        const short = new Map();
        for (const p of P) short.set(p.nation, (short.get(p.nation) || 0) + ironLack(p));
        const value = c => { const p = E.byId.get(c.id); return p ? (p.lands.mean.lode || 0) * ((short.get(p.nation) || 0) >= 1 ? 1.5 : 1) : 0; };
        const wanting = c => !byLode || ((forSale || (short.get(c.nation) || 0) + bought(c.nation) >= FOUND.dig.short / 2 * keen(c.nation, 'dig')) && (spareOre.get(c.nation) || 0) < FOUND.smelt.short);
        const mine = S.cities.filter(c => c.cls === 'mine' && deeper(c) && wanting(c)).sort((a, b) => value(b) - value(a) || a.id - b.id)[0];
        if (mine) { tried = done = true; grows(mine); }
      }
      // ... or a mine has more ore than the village that smelts for it can take: the village grows. (So too where a
      // village took its ore before this press: T037. Founding pressed again and again founded a village by the same
      // mine on every press where the mine had more ore than iron is wanted, each one splitting the same smelting.)
      if (plan && !done && wanted >= 1) {
        const mine = P.filter(p => p.spare.ore >= FOUND.smelt.short && (skip.has('s' + p.id) || smeltedBy(p)) && !skip.has('v' + p.id)).sort((a, b) => b.spare.ore - a.spare.ore)[0];
        // (not those who take its ore by force: plunder and tribute are no smelter of its own)
        const takes = mine && (mine.to.ore || []).filter(t => !t.f).sort((a, b) => b.q - a.q)[0], smelter = takes && S.cities.find(c => c.id === P[takes.i].id);
        if (mine) {
          tried = true;
          // (where the trade keeps it so: see smelters)
          if (smelter && smelter.cls === 'village' && smelter.stage < 5 && gains(smelter, P[takes.i], 'iron') && grew(smelter)) done = true;
          // (a village can grow no further, and there is ore yet: a second one may smelt for that mine)
          else { skip.add('v' + mine.id); if (!skip.has('2' + mine.id)) { skip.add('2' + mine.id); skip.delete('s' + mine.id); } }
        }
      }
      // ... and a mine's ore finds no taker. (A nation smelts its own ore before it buys iron: so also where it goes
      // short of nothing, but has its iron, or what is made of it, from another.)
      // (where no village takes its ore; or, the one that does grown as far as it gains, a second one, while fewer
      // than two villages of its nation stand within reach of its ore: no third, T037)
      if (plan && !done && room('smelt')) {
        const mine = P.filter(p => p.spare.ore >= FOUND.smelt.short * keen(p.nation, 'smelt') && !skip.has('s' + p.id) && (wanted >= 1 || most || bought(p.nation) >= 1.5)
          && (!smeltedBy(p) || (skip.has('2' + p.id) && P.filter(q => q.cls === 'village' && q.nation === p.nation && Math.hypot(q.x - p.x, q.y - p.y) <= FOUND.smelt.to + 12).length < 2)))
          .sort((a, b) => (bought(b.nation) >= 1.5) - (bought(a.nation) >= 1.5) || b.spare.ore - a.spare.ore)[0];
        if (mine) {
          tried = true;
          skip.add('s' + mine.id);
          // (as near the mine as may be; by a river, if there is one; rather toward the capital than away from it)
          const n = regionById(mine.nation), cap = n && S.cities.find(c => c.id === n.seat), w = Economy.smelter(mine.level), far = FOUND.smelt.to;
          const liking = (x, y) => {
            const nearer = cap ? (Math.hypot(cap.x - mine.x, cap.y - mine.y) - Math.hypot(cap.x - x, cap.y - y)) / far : 0;
            // (and not behind the mountains: the road there would be too long for the ore)
            return Math.min(1, landIf(B, x, y, 'village', 2).mean.fert) * 0.5 + (nearRiver(x, y, 45) ? 0.4 : 0) + nearer * 0.6 - Math.hypot(x - mine.x, y - mine.y) / far * 0.8
              - lineShare(mine.x, mine.y, x, y, k => S.ter[k] === TER.mountains) * 2 + rng() * 0.2;
          };
          // (a mine deep in the mountains has no room so near it: then a little further off, as far as its ore can go)
          // (and where a road can be laid from the mine that the ore can go by: the nearest spot may lie behind a
          // crag, with the only way round it too long. A few spots are tried; failing all, the first is taken, and
          // where ore lies in lodes the mine may yet get a village by its own road, once the roads are laid.)
          const wider = Object.assign({}, FOUND.smelt, { to: FOUND.smelt.to + 12 }), barred = [];
          const byRoad = c => { const pts = route(mine.x, mine.y, c.x, c.y, 2); return !!pts && !pts.tunnel && Geo.polyLength(pts) <= Math.min(Math.hypot(c.x - mine.x, c.y - mine.y) * ROADS.detour, Economy.GOODS.ore.reach / E.haul * FOUND.smelt.way); };
          const fresher = (x, y) => (barred.every(c => Math.hypot(c.x - x, c.y - y) > 16) ? liking(x, y) : -Infinity);
          let at = null;
          // (where ore lies in lodes, also on low ground by the shore, and a few tries more: a lode is worth it)
          for (let go = 0; go < (byLode ? 8 : 5) && !at; go++) {
            const c = spot(mine.x, mine.y, FOUND.smelt, fresher, byLode) || spot(mine.x, mine.y, wider, fresher, byLode, 140);
            if (!c) break;
            if (byRoad(c)) at = c; else barred.push(c);
          }
          if (!at) at = barred[0] || null;
          if (at) { const t = found(at, 'village', clamp(stageFor('village', mine.spare.ore / w.in.ore / w.per / Economy.CRAFT.village.iron[1]), 2, 5)); fresh.add(t.id); smelters.add(t.id); made.smelt++; done = true; }
        }
      }
      // real, where ore lies in lodes (a lode is too rare to lie idle for want of a road):
      // ... places that hang together with each other but not with the rest of the map, by the roads as they came
      // to lie, and have no harbour among them, get a landing place on their coast, as an island does: a mining
      // valley shut in by its crags sends its iron out by sea;
      if (real && byLode && !done && waters().hasSea) {
        const n = P.length, D = E.net.D, group = new Int32Array(n).fill(-1), heads = [], comp = coastInfo().comp;
        for (let i = 0; i < n; i++) {
          if (group[i] >= 0) continue;
          const g = heads.length;
          heads.push(0);
          for (let j = 0; j < n; j++) if (j === i || D[i * n + j] < Infinity) { group[j] = g; heads[g] += P[j].pop; }
        }
        const main = heads.indexOf(Math.max(...heads));
        for (let g = 0; g < heads.length && !done; g++) {
          const list = P.filter((p, i) => group[i] === g);
          if (g === main || list.length < 2 || list.some(p => p.port)) continue;
          const big = list.slice().sort((a, b) => b.pop - a.pop || a.id - b.id)[0], id = comp[cellAt(big.x, big.y)];
          if (skip.has('l' + big.id)) continue;
          tried = true;
          skip.add('l' + big.id);
          const at = spot(big.x, big.y, FOUND.land, (x, y, k) => (comp[k] === id && portOf({ x, y, cls: 'harbor', stage: 1, harbor: 'auto' }) === 1
            ? landIf(B, x, y, 'harbor', 1).mean.fish - Math.hypot(x - big.x, y - big.y) / 100 : -Infinity), true, 240, true);
          if (at) { fresh.add(found(at, 'harbor', heads[g] >= 6 ? 2 : 1).id); done = true; }
        }
      }
      // ... and a mine whose ore the roads bring to nobody, while iron is wanted, gets a village to smelt it by the
      // road that leads from the mine (the one founded for it before the roads were laid may lie behind a crag).
      if (real && byLode && !done && hard >= 1) {
        const mine = P.filter(p => p.cls === 'mine' && !p.cut && !skip.has('r' + p.id) && (p.left.ore || 0) >= FOUND.smelt.short).sort((a, b) => b.left.ore - a.left.ore || a.id - b.id)[0];
        if (mine) {
          tried = true;
          skip.add('r' + mine.id);
          const w = Economy.smelter(mine.level);
          const at = spotByRoad(toDecor, mine, FOUND.smelt.from, FOUND.smelt.to + 12, (x, y) => Math.min(1, landIf(B, x, y, 'village', 2).mean.fert) * 0.5 - Math.hypot(x - mine.x, y - mine.y) / 200);
          if (at) { const t = found(at, 'village', clamp(stageFor('village', mine.left.ore / w.in.ore / w.per / Economy.CRAFT.village.iron[1]), 2, 5)); fresh.add(t.id); smelters.add(t.id); made.smelt++; done = true; }
        }
      }
      // a place short of timber, with wood near: foresters; a place short of stone, with hills near: a quarry.
      // (Each a little bigger than that one place needs: others near it will buy as well.)
      for (const [g, key, cls, work] of [['timber', 'wood', 'forester', 'woodcutting'], ['stone', 'stone', 'quarry', 'quarrying']]) {
        // (what the places round one lack of it counts with its own: a few mines and forts, each short of a little)
        // (... or what all of its nation lacks, where that comes to nearly twice as much: a land of small places)
        const about = p => P.reduce((a, q) => a + (Math.hypot(q.x - p.x, q.y - p.y) <= FOUND.round ? lackOf(q, g) : 0), 0);
        const whole = p => P.reduce((a, q) => a + (q.nation === p.nation ? lackOf(q, g) : 0), 0);
        const wants = p => { const a = about(p), short = FOUND[key].short * keen(p.nation, key); return a >= short ? a : whole(p) >= short * 1.7 ? whole(p) : 0; };
        const bare = !done && room(key) && P.filter(p => p.lack[g] && !skip.has(key + p.id)).map(p => [p, wants(p)]).filter(q => q[1] > 0).sort((a, b) => lackOf(b[0], g) - lackOf(a[0], g) || b[1] - a[1]).map(q => q[0])[0];
        if (!bare) continue;
        tried = true;
        const want = wants(bare);
        // (those within its reach who cut it have none to spare: the nearest of them grows, three times at most)
        const L = bare.lack[g], src = L.why === 'short' && L.near >= 0 ? S.cities.find(c => c.id === P[L.near].id) : null;
        if (src && src.cls === cls && src.stage < carry(src) && (grown.get(src.id) || 0) < 3 && gains(src, P[L.near], g)) { grows(src); done = true; continue; }
        // (where the wood, or the rock, is best: the camp stands apart, outside what any village or town works; and
        // rather where somebody near has food to spare than where a farm must be founded for it)
        const sort = Economy.LIVING[work].land, good = (x, y) => { const q = site(x, y, cls, work); return q ? q.L.land[sort] / q.L.units - (fed(x, y) ? 0 : FOUND.unfed) : -1; };
        let at = spot(bare.x, bare.y, FOUND[key], (x, y) => { const s = good(x, y); return s > -1 ? s - Math.hypot(x - bare.x, y - bare.y) / 400 + rng() * 0.1 : -Infinity; }, false, 90);
        // (none of it near, and the place has a harbour: then by another harbour, its own nation's before a
        // neighbour's and the nearest first, from where it comes by sea)
        const home = !at && S.cities.find(c => c.id === bare.id);
        if (home && portOf(home) === 1) {
          const far = c => Math.hypot(c.x - bare.x, c.y - bare.y);
          const ports = S.cities.filter(c => c !== home && c.cls !== 'ruins' && portOf(c) === 1 && (c.nation === home.nation || !(Polity.tie(pol.get(c.nation), pol.get(home.nation)) || {}).no)).sort((a, b) => (a.nation !== home.nation) - (b.nation !== home.nation) || far(a) - far(b)).slice(0, 6);
          for (const c of ports) {
            at = spot(c.x, c.y, FOUND.byPort, (x, y) => { const s = good(x, y); return s > -1 ? s - Math.hypot(x - c.x, y - c.y) / 200 + rng() * 0.1 : -Infinity; }, false, 50);
            if (at) break;
          }
        }
        if (at) {
          // (a camp proper, where its land carries one: a map has few of them, and others near it will buy as well)
          const per = Economy.LIVING[work].gives[g] * Economy.LEVEL[bare.level].grow, most = Math.min(4, site(at.x, at.y, cls, work).stage);
          fresh.add(found(at, cls, Math.min(most, Math.max(2, sized(at, cls, most, L => L.land[sort] * per >= want * 1.3, work)))).id);
          made[key]++; done = true;
          if (real) skip.add(key + bare.id);
        } else skip.add(key + bare.id);
      }
      // A nation is short of cloth (or of wool, among those who wear it): a farm of herders for the wool it would
      // take, on pasture not too far from the place of that nation that weaves most, or has the most hands for it
      // (of a people without looms: from its biggest place).
      // (and of hides, which a primitive people wears, and wool for want of them: P002; nothing with the trade's switch
      // fibres off, when no place needs hides)
      const woolShort = p => lackOf(p, 'wool') + lackOf(p, 'hides') + lackOf(p, 'cloth') * (p.works.cloth ? p.works.cloth.in.wool : 0), bare = new Map();
      for (const p of P) bare.set(p.nation, (bare.get(p.nation) || 0) + woolShort(p));
      // (FOUND.herd.each to a nation at a time, and one more to every FOUND.herd.more places it has: where the wool
      // cannot reach those who want it, more sheep are no help)
      const flocks = nat => FOUND.herd.each + Math.floor(P.reduce((a, p) => a + (p.nation === nat ? 1 : 0), 0) / FOUND.herd.more);
      // (a nation's first flock is its own, beyond what the map may get: else a great nation's flocks would be all
      // there are, and its small neighbours go in rags; and those that have none yet come first)
      const flocked = id => grown.get('h' + id) || 0;
      const flock = plan && !done && [...bare].filter(q => q[1] >= FOUND.herd.short * keen(q[0], 'herd') && !skip.has('h' + q[0]) && flocked(q[0]) < flocks(q[0]) && (room('herd') || !flocked(q[0])))
        .sort((a, b) => (flocked(a[0]) > 0) - (flocked(b[0]) > 0) || b[1] - a[1] || a[0] - b[0])[0];
      if (flock) {
        tried = true;
        grown.set('h' + flock[0], (grown.get('h' + flock[0]) || 0) + 1);
        const theirs = P.filter(p => p.nation === flock[0]);
        // (round the place that weaves most; failing that, round those with the most hands for it)
        const looms = theirs.filter(p => p.cap.cloth).sort((a, b) => (b.out.cloth || 0) - (a.out.cloth || 0) || b.cap.cloth - a.cap.cloth).slice(0, 4);
        if (!looms.length) looms.push(theirs.slice().sort((a, b) => b.pop - a.pop)[0]);
        let at = null, loom = looms[0];
        // (pasture may be poorer than a field must be, and may run down to the shore: on an island there is no other)
        const pasture = (q, tries) => spot(q.x, q.y, FOUND.herd, (x, y) => { const s = site(x, y, 'farm', 'herding'); return s ? s.L.land.graze / s.L.units * 1.5 - Math.hypot(x - q.x, y - q.y) / 600 + rng() * 0.15 : -Infinity; }, false, tries, true);
        for (const q of looms) { at = pasture(q, 120); if (at) { loom = q; break; } }
        // (it has no pasture of its own: then in the land of a neighbour, the nearest first, who will sell the wool)
        if (!at) {
          const far = p => Math.hypot(p.x - looms[0].x, p.y - looms[0].y);
          for (const q of P.filter(p => p.nation !== flock[0] && !(Polity.tie(pol.get(p.nation), pol.get(flock[0])) || {}).no).sort((a, b) => far(a) - far(b)).slice(0, 8)) { at = pasture(q, 50); if (at) { loom = q; break; } }
        }
        if (at) {
          const per = Economy.LIVING.herding.gives.wool * Economy.LEVEL[loom.level].grow;
          const t = found(at, 'farm', sized(at, 'farm', site(at.x, at.y, 'farm', 'herding').stage, L => L.land.graze * per >= flock[1], 'herding'));
          // (on the downs a farm keeps herds of itself; on land that would also bear corn it is told to)
          if (!landIf(B, t.x, t.y, 'farm', t.stage, { id: t.id }).does.herding) { t.living = 'herding'; renew(); }
          made.herd++; done = true;
        } else skip.add('h' + flock[0]);
      }
      if (!tried) break;
    }
    // Last, the capitals: one that would still go hungry even as the smallest place of its kind is fed all the same
    // (the hungriest first; a farm that grows for it may grow again, a farm founded for it is its one farm; before
    // the roads are laid, only one that lacks too little for a farm by the rule above: see the note on FOUND; and
    // once they are laid, none that they leave cut off: a road is what that one wants, and a farm would not reach it).
    for (let go = 0; go < 24; go++) {
      aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
      const P = economy(!real).nodes;
      const seat = P.filter(p => p.lack.food && (real ? !p.cut : p.lack.food.q < FOUND.farm.short) && !skip.has('f' + p.id) && seatUnfed(p)).sort((a, b) => b.lack.food.q - a.lack.food.q || a.id - b.id)[0];
      if (!seat) break;
      // (the spot for its farm is thrown by the capital's own seed, apart from all else: so the rest of the map
      // comes out as it would without that farm, and the same every time)
      const all = rng;
      rng = Noise.mulberry32((((S.cities.find(c => c.id === seat.id).seed >>> 0) ^ 0x73656174) + (real ? 7919 : 0)) >>> 0 || 1);
      const did = feed(seat, P);
      rng = all;
      if (did !== 'grown') skip.add('f' + seat.id);
    }
    // (P003, under the switch weave: a village grown here to smelt (raised, see grew) that the trade with the roads as they
    // lie no longer keeps once this press is done goes back a stage at a time, no further back than it was: what was
    // founded after it may have taken what kept it. grew judges it as it grows, and what follows is judged in the trade
    // with the roads to come. On the continent of 3 one grown from stage 3 to 5 was left a third short of its food)
    if (Economy.SW.weave && !real && S.roads.length) for (const [id, was] of raised) {
      const c = S.cities.find(q => q.id === id);
      while (c && c.stage > was) {
        aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
        const p = economy().byId.get(id);
        if (!p || p.cut || keeps(c, economy())) break;
        c.stage--; syncRegions(); renew();
      }
    }
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
    return S.cities.length - seeds;
  }
  // A new map's roads are laid by its trade. First the trade is taken as it would be with a road between all
  // neighbours: that says what would go between which places. Every place may have a road to the few nearest it;
  // the loads are put on those, each by its shortest way, and the road with the least on it is given up, again and
  // again, as long as its loads have another way that is not too long for what they weigh (ROADS.keep: a road is
  // kept if its load, times how much further the other way is, comes to that). What is left is built, the busiest
  // first, so that lesser roads join the great ones. Then every road is given the size of what it carries, on the
  // roads as they now are: a good road carries a load further, so the trade settles onto the main roads.
  // kept: the map has roads already (the Trade tab's "Lay the roads it asks for"). Then a road is laid only between
  // places that have no road between them, or only one more than ROADS.round times as long as the straight way; the
  // roads there are stay as they are, and the new ones get the size of what would go over them (only: no road but
  // to or from one of these places, by their ids: those a new map got after its roads were laid). Returns how many
  // roads were laid.
  const ROADS = { near: 4, far: 620, join: 780, keep: 30, detour: 2.6, wind: 3.6, round: 2 };
  // How many times as far the way of a load counts for going from one nation to another (Polity.tie: k, as
  // Economy.solve reckons it; what is taken by force is not bought: its way counts as at home, but see tieWithin).
  // T: the trade.
  const tieK = (T, t) => {
    const a = T.nodes[t.from].nation, b = T.nodes[t.to].nation, A = T.pol.get(a), B = T.pol.get(b);
    if (t.f || a === b || !A || !B) return 1;
    const q = Polity.tie(A, B);
    return (q && q.k) || 1;
  };
  // How far a load taken by force goes at the most, by the way as the roads make it: no further than those who take
  // it go for it (Polity.tie: within, which Economy.solve holds it to besides the reach of its good). Any other
  // load: Infinity.
  const tieWithin = (T, t) => {
    if (!t.f) return Infinity;
    const q = Polity.tie(T.pol.get(T.nodes[t.from].nation), T.pol.get(T.nodes[t.to].nation));
    return (q && q.within) || Infinity;
  };
  function tradeRoads(kept = false, only = null) {
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
    const E = economy(true), P = E.nodes, n = P.length, links = [], seen = new Set(), tried = new Set();
    const can = P.map(() => true), far = (i, j) => Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
    // (by the roads there are: how far it is from place to place, where a road, or a sea route, runs all the way)
    const T0 = kept ? economy() : null;
    const byRoad = (i, j) => {
      if (!T0) return Infinity;
      const way = T0.net.path(i, j).map(e => T0.edges[e]);
      return way.length && way.every(e => e.kind !== 'ship') ? way.reduce((a, e) => a + e.len, 0) : Infinity;
    };
    let laid = 0;
    const link = (i, j, wetMost) => {
      const key = i < j ? i * n + j : j * n + i;
      if (seen.has(key)) return true;
      const wet = lineShare(P[i].x, P[i].y, P[j].x, P[j].y, k => S.land[k] < 128);
      if (wet > wetMost) return false;
      seen.add(key);
      links.push({ a: i, b: j, len: far(i, j) * (1 + wet), on: true, load: 0, worth: 0 });
      return true;
    };
    // (no road is planned across a border that one of the two peoples keeps closed, or between sworn foes: such
    // nations are joined to the rest further down, where they would else hang apart, and by no more than that)
    const shut = (i, j) => { if (P[i].nation === P[j].nation) return false; const s = Polity.stance(E.pol.get(P[i].nation), E.pol.get(P[j].nation)); return s === 'shut' || s === 'feud'; };
    // (how readily a road that carries little is given up: by the peoples at its two ends, see Polity: keep)
    const keepOf = L => { const k = i => { const q = E.pol.get(P[i].nation); return q && q.D.keep ? q.D.keep : 1; }; return (k(L.a) + k(L.b)) / 2; };
    for (let i = 0; i < n; i++) {
      if (!can[i]) continue;
      const near = [];
      for (let j = 0; j < n; j++) if (j !== i && can[j] && far(i, j) < ROADS.far && !shut(i, j)) near.push(j);
      near.sort((a, b) => far(i, a) - far(i, b) || a - b);
      for (let q = 0, got = 0; q < near.length && got < ROADS.near; q++) if (link(i, near[q], 0.25)) got++;
    }
    const net = () => { const A = P.map(() => []); links.forEach((L, e) => { if (L.on) { A[L.a].push(e); A[L.b].push(e); } }); return A; };
    // The shortest ways from a place over the links (dist; via: the link each place is come to by).
    const ways = (A, s) => {
      const dist = new Float64Array(n).fill(Infinity), via = new Int32Array(n).fill(-1), done = new Uint8Array(n);
      dist[s] = 0;
      for (;;) {
        let m = -1;
        for (let q = 0; q < n; q++) if (!done[q] && dist[q] < Infinity && (m < 0 || dist[q] < dist[m])) m = q;
        if (m < 0) break;
        done[m] = 1;
        for (const e of A[m]) { const o = links[e].a === m ? links[e].b : links[e].a, d = dist[m] + links[e].len; if (d < dist[o]) { dist[o] = d; via[o] = e; } }
      }
      return { dist, via };
    };
    // (all one net, as far as the land allows: parts of it that hang apart are joined where they come nearest)
    for (let guard = 0; guard < n; guard++) {
      const part = new Int32Array(n).fill(-1), A = net();
      let parts = 0;
      for (let s = 0; s < n; s++) {
        if (!can[s] || part[s] >= 0) continue;
        const d = ways(A, s).dist;
        for (let q = 0; q < n; q++) if (d[q] < Infinity) part[q] = parts;
        parts++;
      }
      if (parts < 2) break;
      const pairs = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (can[i] && can[j] && part[i] !== part[j] && far(i, j) < ROADS.join) pairs.push([far(i, j), i, j]);
      pairs.sort((a, b) => a[0] - b[0]);
      const before = links.length;
      for (const [, i, j] of pairs) { link(i, j, 0.35); if (links.length > before) break; }
      if (links.length === before) break;
    }
    // (over: the loads that go over each link, each with how long its way over the links is)
    const load = () => {
      for (const L of links) { L.load = L.worth = 0; L.over = []; }
      const A = net(), from = new Map();
      for (const t of E.trades) {
        if (!can[t.from] || !can[t.to]) continue;
        if (!from.has(t.from)) from.set(t.from, ways(A, t.from));
        const w = from.get(t.from);
        if (w.dist[t.to] === Infinity) continue; // (it goes by sea)
        for (let m = t.to; m !== t.from;) {
          const L = links[w.via[m]];
          L.load += t.q * Economy.GOODS[t.g].weight; L.worth += t.q * Economy.GOODS[t.g].worth; L.over.push({ t, len: w.dist[t.to] });
          m = L.a === m ? L.b : L.a;
        }
      }
    };
    // How far a load can go over the links (a road between two places is longer than the line between them), and
    // whether every load that goes over a link, and is within its reach now, would be so still without that link
    // (to be asked while the link is out: wool that had 300 units to go must not be sent round by 600).
    const reach = g => Economy.GOODS[g].reach / E.haul / Economy.WIND / Economy.HAUL[Economy.PLANNED];
    const spared = L => {
      const A = net(), from = new Map();
      for (const { t, len } of L.over) {
        const full = reach(t.g), most = Math.min(full / tieK(E, t), tieWithin(E, t) / Economy.WIND / Economy.HAUL[Economy.PLANNED]);
        if (full >= 2000 || len > most) continue; // (what goes anywhere; what is too far as it is)
        if (!from.has(t.from)) from.set(t.from, ways(A, t.from).dist);
        if (from.get(t.from)[t.to] > most) return false;
      }
      return true;
    };
    for (let guard = 0; guard < links.length; guard++) {
      load();
      let drop = null;
      for (const L of links.filter(q => q.on).sort((p, q) => p.load - q.load || q.len - p.len)) {
        L.on = false;
        const other = ways(net(), L.a).dist[L.b], gone = other < Infinity && L.load * (other / L.len - 1) < ROADS.keep * keepOf(L) && spared(L);
        L.on = true;
        if (gone) { drop = L; break; }
      }
      if (!drop) break;
      drop.on = false;
    }
    load();
    // (join: a place that would else have no way to the rest. Its road may wind further, and be a bigger one where
    // a footpath finds no way: a bridge too long for it, a ravine too wide. It counts only if a road was laid)
    const build = (i, j, worth, join = false) => {
      const a = P[i], b = P[j], before = S.roads.length, Pa = E.pol.get(a.nation);
      let size = roadFit(worth, { k: Pa && Pa.D.road ? Pa.D.road : 1, most: Pa && Pa.D.roadMost ? Pa.D.roadMost : 5 });
      if (!join && byRoad(i, j) <= far(i, j) * ROADS.round) return true; // (they have their road)
      aux.roadCost = null;
      let pts = route(a.x, a.y, b.x, b.y, size);
      if (!pts && join) for (const s of [3, 4]) if (s > size) { aux.roadCost = null; pts = route(a.x, a.y, b.x, b.y, s); if (pts) { size = s; break; } }
      if (!pts || Geo.polyLength(pts) > far(i, j) * (join ? ROADS.wind : ROADS.detour)) return false;
      if (pts.tunnel && (a.cls === 'tower' || b.cls === 'tower')) return false; // (nobody digs a tunnel to a watch post: it stays in the wild)
      if (addRoadPieces(pts, a.id, b.id, size, true, !!pts.tunnel)) laid++;
      return !join || S.roads.length > before;
    };
    for (const L of links.filter(q => q.on).sort((p, q) => q.worth - p.worth || p.len - q.len)) if (!only || only.has(P[L.a].id) || only.has(P[L.b].id)) build(L.a, L.b, L.worth);
    // Nothing goes across open country: so every place must hang together with the rest, by road or by sea. What
    // does not (no road could be laid where one was wanted, or the trade asked for none) is joined to the rest: the
    // biggest such place first, to the nearest places it has no way to. (What hangs together is told by the net of
    // the trade as it now is: roads, the few steps to one, and the sea between harbours.)
    for (let guard = 0; guard < n; guard++) {
      aux.trade = aux.tradeMake = null;
      const D = economy().net.D, group = new Int32Array(n).fill(-1), heads = [];
      for (let i = 0; i < n; i++) {
        if (group[i] >= 0) continue;
        const g = heads.length;
        heads.push(0);
        for (let j = 0; j < n; j++) if (j === i || D[i * n + j] < Infinity) { group[j] = g; heads[g] += P[j].pop; }
      }
      if (heads.length < 2) break;
      const main = heads.indexOf(Math.max(...heads)), out = [];
      for (let i = 0; i < n; i++) if (group[i] !== main) out.push(i);
      out.sort((a, b) => P[b].pop - P[a].pop || a - b);
      let joined = false;
      for (const i of out) {
        const near = [];
        for (let j = 0; j < n; j++) if (group[j] !== group[i] && far(i, j) < ROADS.join && !tried.has(i * n + j)) near.push(j);
        near.sort((a, b) => far(i, a) - far(i, b) || a - b);
        for (const j of near.slice(0, 6)) {
          tried.add(i * n + j); tried.add(j * n + i);
          if (lineShare(P[i].x, P[i].y, P[j].x, P[j].y, k => S.land[k] < 128) <= 0.35 && build(i, j, 0, true)) { joined = true; break; }
        }
        if (joined) break;
      }
      if (!joined) break;
    }
    if (kept) aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = aux.roadCost = null; else sizeRoadsByTrade();
    return laid + seaLanes();
  }
  // Where much goes by sea between two harbours, a sea route is drawn between them: the busiest first, LANES.most
  // at most, where what goes there is worth LANES.worth or more. Each goes the way the ships do (see seaWays).
  // Returns how many were drawn.
  const LANES = { worth: 8, most: 8 };
  function seaLanes() {
    aux.trade = aux.tradeMake = null;
    // (LANES.most on the map in all, with those that are drawn already)
    const room = Math.max(0, LANES.most - S.roads.filter(r => r.style === 'sea').length);
    const E = economy(), busy = E.edges.filter(e => e.kind === 'ship' && e.worth >= LANES.worth).sort((a, b) => b.worth - a.worth).slice(0, room);
    if (!busy.length) return 0;
    let laid = 0;
    for (const e of busy) {
      const A = E.nodes[e.i], B = E.nodes[e.j];
      if (S.roads.some(r => r.style === 'sea' && ((r.a === A.id && r.b === B.id) || (r.a === B.id && r.b === A.id)))) continue;
      const pts = sailWay(A, B);
      if (!pts) continue;
      S.roads.push({ id: nid(), a: A.id, b: B.id, pts, style: 'sea', size: 3, smart: false, tunnel: false });
      laid++;
    }
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
    return laid;
  }
  // Every road is given the size of what it carries (Economy.sizeFor). What goes where depends on the roads in turn
  // (a load goes further on a better road), so it starts from every road as an ordinary one, and is done a few times
  // over. Returns how many roads have another size than they had.
  const ROAD_KEEP = 0.1;
  function sizeRoadsByTrade() {
    const was = new Map(S.roads.map(r => [r.id, roadSize(r)])), land = S.roads.filter(r => r.style !== 'sea'), H = Economy.HAUL;
    // (what goes over the roads as they are, of what is dug, cut and grown: a road that was built out so that such
    // a load reaches, for a prospect or by hand, stays as it is while that load goes over it. T0: the trade as it is)
    aux.trade = aux.tradeMake = null;
    const T0 = economy(), carried = T0.trades.filter(t => Economy.GOODS[t.g].raw && t.q >= 1);
    for (const r of land) r.size = 3;
    aux.trade = aux.tradeMake = null;
    let T = economy();
    // A road is built out where a load could not otherwise go: what would go between two places if the roads were
    // all that could be wished, or goes between them now, but is too heavy for the way there by ordinary roads,
    // gets a highway or a paved road all that way, if that brings it within reach. (Only what is dug, cut and
    // grown: the rest goes anywhere.)
    const n = T.nodes.length, least = new Map();
    for (const t of economy(true).trades.concat(carried)) {
      // (as far as the way counts between the two nations: see tieK; no road is built out for a sale across a
      // closed border that does not cross it yet: one that goes over a road built out by hand keeps that road. What
      // is taken by force is fetched no further than those who take go for it: see tieWithin)
      const now = carried.includes(t), k = tieK(T, t), reach = Math.min(Economy.GOODS[t.g].reach / T.haul / k, tieWithin(T, t)), way = T.net.D[t.from * n + t.to];
      if (!Economy.GOODS[t.g].raw || t.q < 1 || (k > 1 && !now) || way <= reach || way === Infinity) continue;
      // (all the way by road; the few steps from a place to a road that passes it by count as they are. A load that
      // goes now: by the way it goes)
      const W = now ? T0 : T, path = W.net.path(t.from, t.to).map(e => W.edges[e]);
      if (!path.length || path.some(e => (e.kind !== 'road' && e.kind !== 'off') || (e.kind === 'road' && e.road == null))) continue;
      // (a load that goes now keeps the roads built out on its way as they are, and has none built out further: else
      // it went another way on the roads built out for it, they were built back on the next press, and out again on
      // the one after, T053.R03)
      if (now) { for (const e of path) if (e.kind === 'road' && was.get(e.road) > 3) least.set(e.road, Math.max(least.get(e.road) || 0, was.get(e.road))); continue; }
      const steps = path.reduce((a, e) => a + (e.kind === 'off' ? e.w : 0), 0);
      const size = [4, 5].find(s => steps + path.reduce((a, e) => a + (e.kind === 'road' ? e.len * H[s] : 0), 0) <= reach);
      if (size) for (const e of path) if (e.kind === 'road') least.set(e.road, Math.max(least.get(e.road) || 0, size));
    }
    if (least.size) {
      for (const r of land) if (least.has(r.id)) r.size = least.get(r.id);
      aux.trade = aux.tradeMake = null;
      T = economy();
    }
    // A road is no worse than its loads can bear: ore that only just reaches its smelter by an ordinary road is not
    // sent over a footpath, however little of it there is. slack: how much longer the way of every load may get;
    // over: the loads that go over each road, with how far.
    const over = new Map(), slack = T.trades.map(t => Math.min(Economy.GOODS[t.g].reach / T.haul / tieK(T, t), tieWithin(T, t)) - T.net.D[t.from * n + t.to]);
    T.trades.forEach((t, ti) => {
      const far = new Map();
      for (const e of T.net.path(t.from, t.to)) { const q = T.edges[e]; if (q.kind === 'road' && q.road != null) far.set(q.road, (far.get(q.road) || 0) + q.len); }
      for (const [id, len] of far) { if (!over.has(id)) over.set(id, []); over.get(id).push({ ti, len }); }
    });
    // (what its load makes of a road goes by the people who build it as well: traders build broad, foresters no highway)
    const worth = r => (T.roads.get(r.id) || { worth: 0 }).worth, built = new Map(land.map(r => [r.id, roadPolicy(r, T.pol)]));
    for (const r of land.slice().sort((a, b) => worth(a) - worth(b) || a.id - b.id)) {
      const now = r.size, want = Math.max(roadFit(worth(r), built.get(r.id)), least.get(r.id) || 0), uses = over.get(r.id) || [];
      if (want >= now) { r.size = want; continue; }
      for (let s = want; s <= now; s++) {
        const worse = H[s] - H[now];
        if (s < now && !uses.every(u => slack[u.ti] >= u.len * worse - 1e-6)) continue;
        for (const u of uses) slack[u.ti] -= u.len * worse;
        r.size = s;
        break;
      }
    }
    // (better roads bring more onto them: a road may grow once more, and none shrinks)
    aux.trade = aux.tradeMake = null;
    T = economy();
    for (const r of land) { const q = T.roads.get(r.id), s = q ? roadFit(q.worth, built.get(r.id)) : 0; if (s > r.size) r.size = s; }
    for (const r of land) { const q = T.roads.get(r.id), w = was.get(r.id); if (q && w === r.size + 1 && roadFit(q.worth * (1 + ROAD_KEEP), built.get(r.id)) >= w) r.size = w; }
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = aux.roadCost = null;
    return land.filter(r => was.get(r.id) !== r.size).length;
  }

  // Every place is given the size its land and its supply carry.
  // gen: on a new map, where every place was founded as big as it would be (see populateMap): then a place that
  // lives on the land only shrinks to what its land carries, and what follows below is done. Else first, of the
  // map as it is:
  //   a place that lives on the land (a farm, a fishing harbour, a mine, a quarry, foresters) shrinks to what its
  //   land carries, or grows a stage where its land carries more and it sells SIZING.sells of what it wins;
  //   a village is as big as what its land gives it is worth (it stays bigger where it has a craft at work);
  //   a town, a city or a temple grows a stage where its crafts have all the hands they may and somebody within
  //   reach goes short of something it makes;
  //   a tower or a fortress grows to what the danger round it calls for (see GUARD).
  // Then no place stays bigger than what reaches it can keep. As long as any goes without what it cannot do without
  // (see unkept: its food; a great place, the timber and stone it builds with; a garrison, its arms as well), the
  // worst off shrink a stage (all that are SIZING.worst as badly off as the worst), and the trade is settled anew. A
  // garrison goes down the ladder: a fort that cannot be kept is a tower. A place cut off from every road is left
  // as it is (a road is what it wants). gen: a city that cannot be kept even as a small one is a town; and a mine,
  // a quarry, a foresters' camp or a watch post that goes without SIZING.starve of its food even at its smallest is
  // given up (see giveUp).
  // Returns how many places have another size than they had, or are gone.
  const SIZING = { sells: 0.75, rounds: 24, worst: 0.6, craft: 0.4, starve: 0.5 };
  function settleSizes(gen = false) {
    const was = new Map(S.cities.map(c => [c.id, c.cls + c.stage])), byId = id => S.cities.find(c => c.id === id), start = new Map(S.cities.map(c => [c.id, [c.cls, c.stage]]));
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
    const E0 = economy(), n = E0.nodes.length, next = [];
    for (const c of S.cities) {
      const p = E0.byId.get(c.id), K = Economy.LAND_WORK[c.cls];
      if (!p) continue;
      if (K && K.lives) {
        const carry = Math.max(1, carryOf(c, E0.book));
        let all = 0, left = 0;
        for (const g in p.prim) { all += (p.out[g] || 0) - robbed(p, g); left += p.left[g] || 0; }
        if (c.stage > carry) next.push([c, carry]);
        // (not a place whose land building was sized by hand: a stage more would win it nothing)
        else if (!gen && c.stage < carry && !p.cut && all > 0 && all - left >= SIZING.sells * all && Object.keys(p.prim).some(g => stageGains(c, p, g, E0.book))) next.push([c, c.stage + 1]);
      } else if (gen) continue;
      else if (c.cls === 'village') {
        const carry = carryOf(c, E0.book);
        // (it stays bigger than its land carries only where so much of its room for workshops is in use: a village
        // with no room for one, its buildings set by hand and no workshop among them, has no such reason)
        if (carry > c.stage || (carry < c.stage && !(p.maxWork > 0 && p.maxWork - p.idle >= SIZING.craft * p.maxWork))) next.push([c, carry]);
      } else if (c.cls === 'tower' || c.cls === 'fortress') {
        const g = guardRung(c), want = guardWant(dangerAt(c.x, c.y));
        if (g >= 0 && want > g) next.push([c, GUARD[want][1], GUARD[want][0]]);
      } else if ((c.cls === 'town' || c.cls === 'city' || c.cls === 'temple') && c.stage < 5 && !p.cut && p.maxWork > 0 && p.idle <= 0.05 * p.maxWork) {
        // (only for a good it would have more room for a stage bigger: a workshop sized by hand stays as it is)
        const more = Economy.profile(Object.assign({}, p.src, { stage: c.stage + 1 })).cap;
        if (Object.keys(p.cap).some(g => (more[g] || 0) > p.cap[g] + 1e-6 && E0.nodes.some(q => q !== p && q.lack[g] && E0.KD[p.i * n + q.i] <= Economy.GOODS[g].reach / E0.haul))) next.push([c, c.stage + 1]);
      }
    }
    for (const [c, stage, cls] of next) { c.stage = stage; if (cls) c.cls = cls; }
    if (next.length) syncRegions();
    // (B1's review: a place that grew for its land, one that lives on it or a village, has its land looked at again as grown: the land it
    // works is shared with its neighbours by their reach, so a stage more can leave it less than that stage carries; it then stands as big
    // as its land carries so, and never smaller than it was. Before, two Northern farms on the continent of 3 grew on one press and shrank
    // on the next, and the button never settled)
    if (!gen && next.length) {
      const B2 = landBook(), back = [];
      for (const [c, , cls] of next) {
        const s0 = start.get(c.id), K = Economy.LAND_WORK[c.cls];
        if (cls || !s0 || c.stage <= s0[1] || !(K && (K.lives || c.cls === 'village'))) continue;
        const carry = carryOf(c, B2);
        if (carry < c.stage) back.push([c, Math.max(s0[1], carry)]);
      }
      for (const [c, s] of back) c.stage = s;
      if (back.length) syncRegions();
    }
    // (one size down)
    const down = c => {
      const g = guardRung(c);
      if (g > 0) { c.cls = GUARD[g - 1][0]; c.stage = GUARD[g - 1][1]; } else if (c.stage > 1) c.stage--; else { c.cls = 'town'; c.stage = 4; }
    };
    const canDown = c => { const g = guardRung(c); return g > 0 || (g < 0 && (c.stage > 1 || (gen && c.cls === 'city'))); };
    // (gen: a camp, a mine or a watch post that starves even at its smallest is given up: nobody settles where
    // nothing feeds him. So is a hamlet that wins no food of its own, one that lives by its quarry or its
    // woodcutting alone. Never a place that feeds itself, and never a town or a temple.)
    const lost = (c, p) => gen && !c.capital && c.stage === 1 && (['mine', 'quarry', 'forester', 'tower', 'fortress'].includes(c.cls) || (c.cls === 'village' && !(p.out.food >= 0.05)));
    // (a place that had a way to the others when this began, and has none at the size it was given, is put back a
    // stage at a time until it has, and made no smaller after that: a road that passes a place by serves it within a
    // reach that goes by its size. T053.R03: a village founded and grown in one round was cut off by this step until
    // the next round's roads. held: those put back)
    const way = new Set(E0.nodes.filter(p => !p.cut).map(p => p.id)), held = new Set();
    const astray = E => {
      let back = 0;
      for (const c of S.cities) {
        const p = E.byId.get(c.id), s = start.get(c.id);
        if (!p || !p.cut || !way.has(c.id) || !s || (c.cls === s[0] && c.stage >= s[1])) continue;
        if (c.cls === s[0]) c.stage++; else [c.cls, c.stage] = s;
        held.add(c.id); back++;
      }
      if (back) syncRegions();
      return back;
    };
    let gone = 0;
    for (let round = 0; round < SIZING.rounds; round++) {
      aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
      const E = economy();
      if (astray(E)) continue;
      const bad = p => (p.cut ? 0 : unkept(p));
      const ill = E.nodes.map(p => [byId(p.id), bad(p)]).filter(q => q[0] && q[1] > 0 && canDown(q[0]) && !held.has(q[0].id)).sort((a, b) => b[1] - a[1] || a[0].id - b[0].id);
      const starved = ill.length ? [] : E.nodes.filter(p => !p.cut && p.hungry >= SIZING.starve).filter(p => { const c = byId(p.id); return c && lost(c, p); }).map(p => byId(p.id));
      if (!ill.length && !starved.length) break;
      for (const [c, v] of ill) if (v >= SIZING.worst * ill[0][1]) down(c);
      for (const c of starved) { giveUp(c); gone++; }
      syncRegions();
    }
    // (gen: a tower, a fortress or a temple that no road could be laid to, and that starves for it, was given up
    // long ago: it stands as ruins. So does a shrine that nothing reaches. Never a capital: that one has been
    // given a farm, where one could stand near it: see foundForTrade.)
    if (gen) {
      aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
      const E = economy();
      let ruined = false;
      for (const c of S.cities) {
        const p = E.byId.get(c.id);
        if (!p || c.capital || p.hungry < SIZING.starve || !['tower', 'fortress', 'temple'].includes(c.cls) || !(p.cut || (c.cls === 'temple' && c.stage === 1))) continue;
        c.stage = c.cls === 'fortress' ? 4 : c.cls === 'tower' ? 3 : Math.min(2, c.stage); c.cls = 'ruins';
        ruined = true;
      }
      if (ruined) syncRegions();
    }
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
    return S.cities.filter(c => was.get(c.id) !== c.cls + c.stage).length + gone;
  }
  // A place is given up: it goes from the map, and with it the road that led to it and nowhere else; and with that
  // road whatever ended on it, or at the place, and would now end in the open country. A road another place stands
  // on stays, as far as that place. (Only a new map gives places up: every road there is then is one the map laid.)
  function giveUp(c) {
    const R = Settlements.radius(c) + 8, end = (r, i) => Math.hypot(r.pts[i] - c.x, r.pts[i + 1] - c.y) <= R;
    const led = S.roads.filter(r => r.style !== 'sea' && (end(r, 0) || end(r, r.pts.length - 2))), gone = [];
    S.cities = S.cities.filter(o => o !== c);
    // Takes a road away from one of its ends (first: from where it begins) as far as the nearest place that stands
    // on it (as the trade counts that: see Economy.network) or the nearest road that ends on it, or all of it where
    // there is neither.
    const cut = (r, first) => {
      const p = r.pts;
      let stop = null;
      const stopAt = (h, o) => {
        h.o = o;
        h.s = h.i + Math.hypot(h.x - p[2 * h.i], h.y - p[2 * h.i + 1]) / (Math.hypot(p[2 * h.i + 2] - p[2 * h.i], p[2 * h.i + 3] - p[2 * h.i + 1]) || 1);
        if (!stop || (first ? h.s < stop.s : h.s > stop.s)) stop = h;
      };
      for (const o of S.cities) { const h = Geo.nearestOnPolyline(p, o.x, o.y); if (h.d <= Settlements.radius(o) * 0.6 + 4) stopAt(h, o); }
      for (const q of S.roads) if (q !== r && q.style !== 'sea') for (const i of [0, q.pts.length - 2]) { const h = Geo.nearestOnPolyline(p, q.pts[i], q.pts[i + 1]); if (h.d < 6) stopAt(h, null); }
      const near = stop && [...p.slice(0, 2 * stop.i + 2), stop.x, stop.y], far = stop && [stop.x, stop.y, ...p.slice(2 * stop.i + 2)], kept = stop && roundPts(first ? far : near);
      if (kept && Geo.polyLength(kept) > 12) { gone.push(first ? near : far); r.pts = kept; if (first) r.a = stop.o ? stop.o.id : null; else r.b = stop.o ? stop.o.id : null; }
      else { gone.push(p); S.roads = S.roads.filter(q => q !== r); }
    };
    // (the one laid to it: a place founded by another's road has none of its own, and that road stays)
    if (led.length === 1 && (led[0].a === c.id || led[0].b === c.id)) cut(led[0], end(led[0], 0));
    for (const r of S.roads) { if (r.a === c.id) r.a = null; if (r.b === c.id) r.b = null; }
    // (an end is open that was at the place or on a road taken away, and has no place and no road by it now)
    const open = (r, i) => {
      const x = r.pts[i], y = r.pts[i + 1];
      if (Math.hypot(x - c.x, y - c.y) > R && !gone.some(p => Geo.nearestOnPolyline(p, x, y).d < 6)) return false;
      return !S.cities.some(o => Math.hypot(o.x - x, o.y - y) <= Settlements.radius(o) + 8) && !S.roads.some(q => q !== r && q.style !== 'sea' && Geo.nearestOnPolyline(q.pts, x, y).d < 6);
    };
    for (let guard = 0; guard < 12; guard++) {
      const r = S.roads.find(q => q.style !== 'sea' && (open(q, 0) || open(q, q.pts.length - 2)));
      if (!r) break;
      cut(r, open(r, 0));
    }
    aux.roadCost = null;
  }
  // A new map's first places, as their land lets them be. Where a farm, a quarry or foresters would have stood, a
  // village stands if the land there keeps one (it ploughs, fells and cuts stone itself where its land is good for
  // it: what it wins is worth a hamlet's living at the least); else the camp stays, if its land carries it. A mine
  // stands only where there is ore enough for a mine proper, a fishing harbour where it has water to fish, and a
  // village only where it has some living from the land: else what the land there does carry (foresters, a quarry),
  // or a watchtower. A place that lives on the land is no bigger than its land carries, and a village as big as
  // what its land gives it is worth. (More camps come later, where the trade asks for them: see foundForTrade.)
  function suitSeeds() {
    for (const c of S.cities) {
      if (c.cls === 'ruins') continue;
      const B = landBook(c.id), at = cls => carryAt(B, c.x, c.y, cls, { id: c.id }), lives = () => Object.keys(landIf(B, c.x, c.y, 'village', 1).does).length > 0;
      const camp = () => (at('forester') >= 1 ? 'forester' : at('quarry') >= 1 ? 'quarry' : 'tower');
      // (where ore lies in lodes a mine off its lode is no watchtower in waiting: it is what the land there keeps)
      if (c.cls === 'mine' && at('mine') < 2) c.cls = riches().lodes ? (lives() ? 'village' : camp()) : 'tower';
      else if (c.cls === 'quarry' || c.cls === 'farm' || c.cls === 'forester') { if (at('village') >= 2) c.cls = 'village'; else if (at(c.cls) < 1) c.cls = lives() ? 'village' : camp(); }
      else if (c.cls === 'harbor' && (at('harbor') < 1 || !portOf(c))) c.cls = lives() ? 'village' : camp();
      else if (c.cls === 'village' && !lives()) c.cls = camp();
      const K = Economy.LAND_WORK[c.cls];
      if (K && K.lives) c.stage = clamp(Math.min(c.stage, at(c.cls)), 1, 5);
      else if (c.cls === 'village') c.stage = at('village');
    }
  }
  // ... and its garrisons as the danger round them asks: a tower or a fortress is what stands on the rung of the
  // ladder that the danger there calls for (see GUARD; now and then one rung more). The stronghold a map has from
  // the first is a wooden fort at the least; a wizard's tower in a quiet land is left as it is.
  function guardSeeds(rng) {
    for (const c of S.cities) {
      if (c.cls !== 'tower' && c.cls !== 'fortress') continue;
      const D = dangerAt(c.x, c.y), v = D.v, lift = rng() < 0.3 ? 1 : 0, keep = rng() < 0.5 ? 4 : 3;
      if (c.cls === 'tower' && c.stage >= 4 && v < 0.25) continue;
      const g = GUARD[clamp(Math.max(c.cls === 'fortress' ? keep : 0, guardWant(D) + lift), 0, GUARD.length - 1)];
      c.cls = g[0]; c.stage = g[1];
    }
  }

  // What the people of every nation build for themselves on a new map, by what they hold dear at home (Polity: the
  // sign of their domestic policy): a militarist people more garrisons where it is most dangerous, a devout one a
  // temple, seafarers fishing harbours, a learned people a tall tower for its sages, a courtly one a greater
  // capital... It is done once the first places and roads stand, when a nation is about as big as it will be (and
  // so its people about as advanced). A nation of SIGN.big places or more gets all its policy names, a smaller one
  // one of each. Every new place stands where the land suits it, SIGN.from to SIGN.to map units from one of the
  // nation's places; where no spot suits, it is left out. What is founded here is fed and joined to the roads with
  // all else that follows, and given up again like any other place if it cannot be kept.
  // Every nation throws its own dice (by its capital's seed): so the rest of the map comes out as it would
  // without, and the same every time. Returns the ids of the places founded.
  const SIGN = { from: 60, to: 260, big: 9, danger: 0.15, quiet: 0.2 };
  function policySeeds(toDecor) {
    const made = new Set();
    for (const P of [...polities().values()].sort((a, b) => a.id - b.id)) {
      const cap = S.cities.find(c => c.id === P.n.seat);
      if (!cap || !P.D.sign) continue;
      const rng = Noise.mulberry32((((S.settings.seed >>> 0) ^ 0x7369676e) + (cap.seed >>> 0)) >>> 0 || 1);
      const big = S.cities.filter(c => c.nation === P.id && c.cls !== 'ruins').length >= SIGN.big;
      for (const [what, count] of P.D.sign) for (let i = 0; i < (big ? count : 1); i++) {
        const c = signPlace(what, P, cap, rng, toDecor);
        if (c && c.fresh) { delete c.fresh; made.add(c.id); }
        syncRegions();
      }
    }
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = aux.roadCost = null;
    return made;
  }
  // One such thing for the nation P (cap: its capital): the place founded (marked fresh) or made greater, or null.
  function signPlace(what, P, cap, rng, toDecor) {
    const own = S.cities.filter(c => c.nation === P.id && c.cls !== 'ruins');
    if (what === 'capital') { if (cap.stage >= 5 || (cap.cls !== 'city' && cap.cls !== 'town')) return null; cap.stage++; return cap; }
    if (what === 'town') {
      const t = own.filter(c => c.cls === 'town' && c.stage < 5 && !c.capital).sort((a, b) => b.stage - a.stage || a.id - b.id)[0];
      if (t) t.stage++;
      return t || null;
    }
    const B = landBook(), from = own[Math.floor(rng() * own.length)] || cap;
    const spot = (score, shore = false, tries = 90) => spotNear(rng, toDecor, from.x, from.y, SIGN, score, shore, tries, false);
    const found = (p, cls, stage, living) => {
      const t = newSettlement(p.x, p.y, cls, stage, envAt(p.x, p.y), ' '); // (named with all the others)
      t.seed = (rng() * 4294967295) >>> 0 || 1;
      if (living) t.living = living;
      t.fresh = true;
      S.cities.push(t);
      return t;
    };
    const near = (x, y) => Math.hypot(x - from.x, y - from.y) / 600;
    // (a camp of a kind, where the land is best for its work and carries one: as big as a camp proper at the most)
    const camp = (cls, work, sort, most = 2) => {
      const at = spot((x, y) => { const q = siteAt(B, x, y, cls, work); return q && (!work || q.L.does[work]) ? q.L.land[sort] / q.L.units - near(x, y) + rng() * 0.1 : -Infinity; });
      const q = at && siteAt(B, at.x, at.y, cls, work);
      return q ? found(at, cls, Math.min(most, q.stage), work === 'herding' && !landIf(B, at.x, at.y, cls, Math.min(most, q.stage)).does.herding ? 'herding' : null) : null;
    };
    if (what === 'farm') return camp('farm', 'farming', 'fert', 3);
    if (what === 'herd') return camp('farm', 'herding', 'graze', 2);
    if (what === 'forester') return camp('forester', 'woodcutting', 'wood', 2);
    if (what === 'quarry') return camp('quarry', 'quarrying', 'rock', 2);
    if (what === 'village') {
      const at = spot((x, y) => { const s = carryAt(B, x, y, 'village'); return s >= 2 ? landWorth(landIf(B, x, y, 'village', s)) / 10 - near(x, y) + rng() * 0.2 : -Infinity; });
      return at ? found(at, 'village', Math.min(3, carryAt(B, at.x, at.y, 'village'))) : null;
    }
    if (what === 'harbor') {
      const at = spot((x, y) => (portOf({ x, y, cls: 'harbor', stage: 1, harbor: 'auto' }) === 1 && carryAt(B, x, y, 'harbor') >= 1 ? landIf(B, x, y, 'harbor', 1).mean.fish - near(x, y) + rng() * 0.1 : -Infinity), true, 160);
      return at ? found(at, 'harbor', Math.min(2, carryAt(B, at.x, at.y, 'harbor'))) : null;
    }
    if (what === 'temple') {
      // (apart from the towns, and rather on a height or in blessed land)
      const at = spot((x, y, k) => (S.cities.some(c => Math.hypot(c.x - x, c.y - y) < 70) ? -Infinity : (S.ter[k] === TER.hills ? 0.4 : 0) + (S.bio[k] === BIO.blessed ? 0.6 : 0) - near(x, y) + rng() * 0.5));
      return at ? found(at, 'temple', 2) : null;
    }
    const pol = polities();
    if (what === 'tower') {
      // (where it is most dangerous in the land, and no garrison stands near yet)
      const at = spot((x, y) => { const v = dangerAt(x, y, pol).v; return v >= SIGN.danger && !S.cities.some(c => guardRung(c) >= 0 && Math.hypot(c.x - x, c.y - y) < 110) ? v - near(x, y) * 0.3 + rng() * 0.05 : -Infinity; }, false, 140);
      if (!at) return null;
      const g = GUARD[guardWant(dangerAt(at.x, at.y, pol))];
      return found(at, g[0], g[1]);
    }
    if (what === 'spire') {
      // (a tall tower in a quiet place, apart from the towns: an archive, an observatory)
      const at = spot((x, y, k) => (dangerAt(x, y, pol).v < SIGN.quiet && !S.cities.some(c => Math.hypot(c.x - x, c.y - y) < 80) ? (S.ter[k] === TER.hills ? 0.4 : 0) - near(x, y) + rng() * 0.5 : -Infinity));
      return at ? found(at, 'tower', 4) : null;
    }
    return null;
  }

  // On a new map, a place that lives on what it sells and finds next to no taker is given up again: a farm, a
  // quarry or foresters that send others less than IDLE.least (in worth); a quarry or foresters, also less than
  // IDLE.share of what they win.
  // (The roads, as they came to lie, bring its goods nowhere; or what it was to supply has another source by now.)
  // The idlest goes first, and the trade is settled anew: what it did sell may go to its neighbour. Never a
  // capital, nor the farm a capital would starve without (see seatUnfed), and never a mine: iron is too scarce to
  // give a lode up. Returns how many places were given up.
  const IDLE = { least: 1.2, share: 0.15, none: 0.3 };
  function dropIdle() {
    let gone = 0;
    for (let guard = 0; guard < 24; guard++) {
      aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
      const E = economy(), idle = [];
      for (const c of S.cities) {
        const p = !c.capital && ['farm', 'quarry', 'forester'].includes(c.cls) ? E.byId.get(c.id) : null;
        if (!p) continue;
        // (the farm a capital lives on is wanted, however little it sells: without it the capital would starve)
        if (c.cls === 'farm' && (p.to.food || []).some(t => !t.f && seatUnfed(E.nodes[t.i], (E.nodes[t.i].got.food || 0) - t.q))) continue;
        let sent = 0, all = 0;
        for (const g in p.to) for (const t of p.to[g]) if (!t.f) sent += t.q * Economy.GOODS[g].worth; // (those who rob it are no takers)
        for (const g in p.out) all += p.out[g] * Economy.GOODS[g].worth;
        // (a farm that feeds a few miners sells little of what it grows, and is wanted all the same)
        if (sent < IDLE.least || (c.cls !== 'farm' && sent < IDLE.share * all)) idle.push([c, sent]);
      }
      if (!idle.length) break;
      idle.sort((a, b) => a[1] - b[1] || a[0].id - b[0].id);
      for (const [c, sent] of idle) {
        if (c !== idle[0][0] && sent >= IDLE.none) break;
        giveUp(c);
        gone++;
      }
      syncRegions();
    }
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = aux.roadCost = null;
    return gone;
  }

  // ----- prospects: what a place could be, and what its nation spends to get it there -----
  // A place that could be more than it is (its land would carry a bigger one; the danger where it stands asks for
  // a stronger garrison; on a new map, a town that its supply made smaller than it was meant to be) is a prospect.
  // Its nation weighs what the place would bring at that size against what it costs to keep it there:
  //   what it brings (gain): how much more the nation would make that finds a use, by its worth, in a season: the
  //   ore of a bigger mine, and with it the iron smelted from that ore and the tools forged of the iron; less what
  //   the bigger place uses up more itself. So a mine is worth a great deal to a nation short of iron, and little
  //   to one that has all it can use; and a place that lives on the land has a prospect only where it finds
  //   takers for what it wins as it is (SIZING.sells of it). A garrison makes nothing: see guardWorth.
  //   what holds it back: at that size it would go hungry, or want the timber and stone to build with (see
  //   unkept). Where those who make what it lacks have none to spare, the nearest of them grows a stage, if its
  //   land carries a bigger one (PROSPECT.grows of them at most). Where the nearest lies too far, the roads from
  //   it are built out, all the way, to the size that brings the load within its reach: a trail to a road, a road
  //   to a highway, a highway to a paved merchant route.
  //   what that costs (cost): the upkeep of the better roads, in a season: PROSPECT.upkeep by size, for every map
  //   unit of road, less what the road cost as it was.
  // It builds where the gain is PROSPECT.margin times the cost, and while all it spends this way at a time stays
  // within PROSPECT.budget of what it makes: a kingdom does not ruin itself for a slightly better mine. Where
  // nothing has to be built (the place can be kept at that size as things are), it grows if that brings
  // PROSPECT.free at the least: somebody must want what it wins. Of the sizes a place could have, the one is its
  // prospect that leaves most over what it costs (a bigger one only where it leaves PROSPECT.step more than a
  // smaller): so a road that is not worth it for a slightly bigger mine may be worth it for a fully built one.
  // And nothing is built that would leave another place short.
  const PROSPECT = { margin: 2, budget: 0.08, upkeep: [0, 0, 0.005, 0.015, 0.04, 0.09], free: 2, step: 1.5, guard: 12, grows: 2, tries: 6, spare: 0.5, favour: 2 };
  // What a nation makes that finds a use, in a season, by its worth: and what its people favour (Polity: want) counts
  // for as much more to it as they want more of it (PROSPECT.favour times that), so that a nation builds sooner for
  // what it holds dear.
  // (What is taken from a place by force, plunder and tribute, brings its nation nothing: see robbed.)
  function productOf(E, nation) {
    const P = E.pol ? E.pol.get(nation) : null, want = P ? P.want : null, dear = g => (want && want[g] > 1 ? 1 + (want[g] - 1) * PROSPECT.favour : 1);
    let w = 0;
    for (const p of E.nodes) if (p.nation === nation) for (const g in p.out) w += Math.max(0, p.out[g] - (p.left[g] || 0) - robbed(p, g)) * Economy.GOODS[g].worth * dear(g);
    return w;
  }
  // What is taken of a good from a place by force (plunder, tribute: the trades with f). It is no custom: it brings
  // the nation of the place nothing, and is not what the place sells.
  function robbed(p, g) { let q = 0; for (const t of p.to[g] || []) if (t.f) q += t.q; return q; }
  // The trade as it would be with some things otherwise (edits: [object, key, value]). They are put back after.
  function tradeIf(edits) {
    const k1 = making ? 'tradeMake' : 'trade', k2 = making ? 'tradeIdealMake' : 'tradeIdeal', kept = [aux[k1], aux[k2]], was = edits.map(([o, k]) => o[k]);
    for (const [o, k, v] of edits) o[k] = v;
    aux[k1] = null;
    try { return economy(); } finally {
      for (let i = edits.length - 1; i >= 0; i--) { const [o, k] = edits[i]; if (was[i] === undefined) delete o[k]; else o[k] = was[i]; }
      aux[k1] = kept[0]; aux[k2] = kept[1];
    }
  }
  // What a garrison is worth to its nation at a rung of its ladder, over the one it can keep (ground: see
  // prospectOf): PROSPECT.guard for every rung it climbs towards the one the danger asks for, times that danger. A
  // rung beyond that is worth nothing: where it is quiet, a nation builds no castle. (ground.want: the rung its
  // nation wants there, which for a people that builds strong is more than the danger asks; ground.dear: how many
  // times as much a rung is worth to them.)
  const guardWorth = (ground, rung) => PROSPECT.guard * (ground.dear || 1) * ground.danger * Math.max(0, Math.min(rung, ground.want) - ground.g0);
  // One size down from [kind, stage]: a garrison down its ladder, any other place a stage (null: there is none).
  const sizeDown = ([cls, stage]) => { const g = GUARD.findIndex(q => q[0] === cls && q[1] === stage); return g > 0 ? GUARD[g - 1] : g === 0 || stage <= 1 ? null : [cls, stage - 1]; };
  // The sizes a place could have that are bigger than `base` (what it can keep as things are), the biggest first,
  // as [kind, stage]: as big as its land carries, as strong as the danger asks; for the rest, the size it has, or
  // was meant to have (aim: on a new map, before its supply made it smaller).
  function potentialOf(c, E, aim = null, base = [c.cls, c.stage]) {
    const out = [], K = Economy.LAND_WORK[c.cls];
    if (c.cls === 'tower' || c.cls === 'fortress') {
      const g = GUARD.findIndex(q => q[0] === base[0] && q[1] === base[1]), want = Math.max(guardWant(dangerAt(c.x, c.y)), guardRung(c), aim ? guardRung(aim) : -1);
      if (g >= 0) for (let q = want; q > g; q--) out.push(GUARD[q]);
      return out;
    }
    const top = (K && K.lives) || c.cls === 'village' ? carryOf(c, E.book) : Math.max(c.stage, aim && aim.cls === c.cls ? aim.stage : 0);
    for (let s = Math.min(5, top); s > base[1]; s--) out.push([c.cls, s]);
    return out;
  }
  // The prospect of a place (null: it has none): { to: the size it could have, as [kind, stage]; gain and cost;
  // roads: the roads to build out, as [road, size]; grown: the places that would have to grow, as [place, stage];
  // lacks: what holds it back, and from: the nearest that makes that; why: 'free' (nothing stands in its way),
  // 'worth' (its nation builds for it), 'dear' (it costs too much for what it brings), 'budget' (its nation has
  // spent what it can), 'idle' (nobody wants more of what it wins; unsold: the share of what it wins now that
  // finds no taker, where it is for that; fixed: buildings sized by hand keep it from winning or making more), 'ill'
  // (it would leave another place short),
  // 'noway' (no road and no neighbour would bring what it lacks: then far says how many times too far the nearest
  // lies, or short that it has none to spare); ok: whether it is built }.
  // The biggest size that is worth it is the prospect; where none is, what stands in the way of the biggest.
  // o: { aim (see potentialOf), spent (what its nation has spent this way already), budget (and what it may) }.
  function prospectOf(c, o = {}) {
    const E1 = economy(), p1 = E1.byId.get(c.id);
    if (!p1 || p1.cut) return null;
    // What it can keep as things are (base): the size it has; or, where what reaches it is not enough for that,
    // as much smaller as it takes. Its prospect is weighed against that: to stay what it is counts as one too.
    let base = [c.cls, c.stage], E0 = E1, p0 = p1;
    for (let q = 0; q < 8 && unkept(p0) > 0; q++) {
      const d = sizeDown(base);
      if (!d) break;
      base = d; E0 = tradeIf([[c, 'cls', d[0]], [c, 'stage', d[1]]]); p0 = E0.byId.get(c.id);
    }
    // (a place that lives on the land and finds no taker for a good part of what it wins has no prospect worth a
    // thought: nobody wants more of it. sells: the share of what it wins that it uses or sells.)
    const lives = !!(Economy.LAND_WORK[c.cls] && Economy.LAND_WORK[c.cls].lives);
    const sells = p => { let all = 0, left = 0; for (const g in p.prim) { all += (p.out[g] || 0) - robbed(p, g); left += p.left[g] || 0; } return all > 0 ? 1 - left / all : -1; };
    const sold = lives ? sells(p0) : 1;
    if (sold < 0) return null; // (it wins nothing at all)
    const goals = potentialOf(c, E1, o.aim, base);
    if (!goals.length) return null;
    // (ill0: who is bigger than what reaches it keeps as things are. worse: somebody else would be as well)
    const nat = p0.nation, NP0 = productOf(E0, nat), ill0 = new Set(E0.nodes.filter(p => !p.cut && unkept(p) > 0).map(p => p.id));
    const worse = E => E.nodes.some(p => !p.cut && unkept(p) > 0 && !ill0.has(p.id));
    const byRoad = new Map(S.roads.map(r => [r.id, r])), H = Economy.HAUL, worth = g => Economy.GOODS[g].worth;
    const takes = p => (p ? Economy.ORDER.reduce((a, g) => a + (p.got[g] || 0) * worth(g), 0) : 0); // (what a place uses up, by its worth)
    const guard = c.cls === 'tower' || c.cls === 'fortress', g0 = GUARD.findIndex(q => q[0] === base[0] && q[1] === base[1]), Dg = guard ? dangerAt(c.x, c.y) : null, danger = Dg ? Dg.v : 0;
    const budget = o.budget == null ? PROSPECT.budget * NP0 : o.budget, mine = polityOf(nat);
    // (what it is weighed against: the place at the size it can keep; want: the rung its nation wants there, by
    // the danger and by how its people build; dear: how many times as much a rung is worth to them as to others)
    const ground = { size: base, NP0, takes0: takes(p0), ill0, g0, danger, want: Dg ? guardWant(Dg) : 0, dear: mine && mine.D.worth ? mine.D.worth : 1 };
    const none = (to, more) => Object.assign({ c, to, keeps: to[0] === c.cls && to[1] === c.stage, gain: 0, cost: 0, roads: [], grown: [], ok: false, base: ground }, more);
    if (sold < SIZING.sells) return none(goals[0], { why: 'idle', unsold: 1 - sold });
    let said = null, best = null;
    for (const [cls, stage] of goals) {
      const roads = new Map(), grown = new Map();
      let held = null, P = null;
      for (let t = 0; t < PROSPECT.tries; t++) {
        const E = tradeIf([[c, 'cls', cls], [c, 'stage', stage], ...[...roads].map(([r, s]) => [r, 'size', s]), ...[...grown].map(([q, s]) => [q, 'stage', s])]), p = E.byId.get(c.id);
        if (!p || p.cut) break;
        // (what it cannot do without and would lack at that size: the most of it first)
        const most = list => list.filter(g => p.lack[g]).sort((a, b) => p.lack[b].q * worth(b) - p.lack[a].q * worth(a))[0] || null;
        const lacks = p.hungry >= TRADE_ILL ? 'food' : overbuilt(p) ? most(['timber', 'stone']) : guard && p.short >= TRADE_ILL ? most(Object.keys(p.lack)) : null;
        if (!lacks) {
          // (what the nation makes more, less what the bigger place, and those that grew for it, take more of
          // themselves: a farm that grows to feed its own new mouths brings nothing)
          const more = [c, ...grown.keys()].reduce((a, q) => a + takes(E.byId.get(q.id)) - takes(E0.byId.get(q.id)), 0);
          const gain = guard ? guardWorth(ground, GUARD.findIndex(q => q[0] === cls && q[1] === stage)) : productOf(E, nat) - NP0 - more;
          let cost = 0;
          for (const [r, s] of roads) cost += Geo.polyLength(r.pts) * (PROSPECT.upkeep[s] - PROSPECT.upkeep[roadSize(r)]);
          const why = worse(E) ? 'ill' : gain < PROSPECT.free ? (cost > 0 ? 'dear' : 'idle') : cost <= 0 && !grown.size ? 'free'
            : gain < PROSPECT.margin * cost ? 'dear' : (o.spent || 0) + cost > budget ? 'budget' : 'worth';
          // (fixed: buildings of its list were sized by hand, smaller than the place would then be, and so it would
          // win or make no more: said of a place that finds takers for what it wins as it is. Smaller: a workshop
          // of a level below the stage the place would have (left to itself it would then have a bigger one, or,
          // where its kind builds none higher, more of them); a land building sized for the land of a lower stage)
          const list = handList(c), small = r => r.e != null && list[r.e] && list[r.e].lv > 0 && (r.work ? list[r.e].lv : r.lv) < stage, won = q => Object.keys(q.prim).reduce((a, g) => a + q.prim[g] * worth(g), 0), makes = q => Object.keys(q.out).reduce((a, g) => a + (Economy.GOODS[g].raw ? 0 : q.out[g] * worth(g)), 0); // (what its workshops make: not what its land wins)
          // (a land building sized small, where it sells what it wins and would win no more; or, of a place that does
          // not live on the land, a workshop sized small that is at all its work, where it would make no more)
          const fixed = why === 'idle' && !guard && !!list && ((p.rows.some(r => r.work && small(r)) && won(p) < won(p0) + 0.05 && sells(p0) >= SIZING.sells) || (!lives && !p.open.length && makes(p) < makes(p0) + 0.05 && p.rows.some(r => r.good && small(r) && r.made >= 0.05 && r.made >= 0.95 * r.full)));
          P = { c, to: [cls, stage], keeps: cls === c.cls && stage === c.stage, gain, cost, roads: [...roads], grown: [...grown], lacks: held && held.g, from: held && held.from, why, fixed, ok: why === 'free' || why === 'worth', base: ground };
          break;
        }
        // (off: how far off a place is, as the way counts between its nation and this one — never, where the two do not trade)
        const L = p.lack[lacks], n = E.nodes.length, reach = Economy.GOODS[lacks].reach / E.haul, off = q => E.KD[q.i * n + p.i];
        const shut = q => off(q) > E.net.D[q.i * n + p.i]; // (across a closed border: no road is built out across one, see sizeRoadsByTrade)
        const near = L && L.near >= 0 ? E.nodes[L.near] : null;
        // (who has it to spare and lies too far, the nearest first; failing that, the nearest that makes it at all)
        const away = E.nodes.filter(q => q !== p && (q.left[lacks] || 0) >= PROSPECT.spare && off(q) > reach && off(q) < Infinity && !shut(q)).sort((a, b) => off(a) - off(b) || a.i - b.i)[0]
          || (L && L.why === 'none' && near && !shut(near) ? near : null);
        held = { g: lacks, q: L ? L.q : 0, from: away ? away.name : near ? near.name : null, far: away ? off(away) / reach : L ? L.far : 0, short: !away && !!L && L.why === 'short' };
        // Those within reach have none to spare: the nearest that wins it grows, where its land carries more.
        const cs = L && L.why === 'short' && near ? S.cities.find(q => q.id === near.id) : null, Ks = cs && Economy.LAND_WORK[cs.cls];
        if (cs && Ks && Ks.lives && !grown.has(cs) && grown.size < PROSPECT.grows && carryOf(cs, E.book) > cs.stage) { grown.set(cs, cs.stage + 1); continue; }
        // Somebody further off has it: the roads from there are built out, as little as brings the load within reach.
        if (!away) break;
        const path = E.net.path(away.i, p.i).map(e => E.edges[e]), now = r => roads.get(r) || roadSize(r);
        const way = s => path.reduce((a, e) => { const r = e.kind === 'road' ? byRoad.get(e.road) : null; return a + (r ? e.len * H[Math.max(s, now(r))] : e.w); }, 0);
        const plain = E.net.D[away.i * n + p.i], times = plain > 0 && plain < Infinity ? off(away) / plain : 1;
        const s = path.length && times <= 1 ? [2, 3, 4, 5].find(q => way(q) * times <= reach) : 0; // (never across a closed border, where the way counts more than once)
        let any = false;
        if (s) for (const e of path) { const r = e.kind === 'road' ? byRoad.get(e.road) : null; if (r && now(r) < s) { roads.set(r, s); any = true; } }
        if (!any) break;
      }
      // (of the sizes that are worth it, the one that leaves most over what it costs; a bigger one only where it
      // leaves PROSPECT.step more than a smaller: the sizes are gone through from the biggest down)
      if (P && P.ok) { const over = P.gain - PROSPECT.margin * P.cost; if (!best || over >= best.over - PROSPECT.step) best = { P, over }; continue; }
      // (where none is: what stands in the way of the biggest it could be is what is said of it)
      const Q = P || (held ? none([cls, stage], { why: 'noway', lacks: held.g, need: held.q, from: held.from, far: held.far, short: held.short }) : null);
      if (Q && (!said || (said.why === 'idle' && Q.why !== 'idle'))) said = Q;
    }
    return best ? best.P : said;
  }
  // A prospect is built: the roads are built out, the places that have to grow do, and the place has its size.
  function buildProspect(P) {
    P.c.cls = P.to[0]; P.c.stage = P.to[1];
    for (const [r, s] of P.roads) r.size = s;
    for (const [q, s] of P.grown) q.stage = s;
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = aux.roadCost = null;
    syncRegions();
  }
  // A camp of its own for a prospect. Where what holds a place back is to be had from nobody (prospectOf: 'noway')
  // and it is food, timber or stone, its nation founds a farm, foresters or a quarry for it: where the land near
  // it is best for that (as far off as FOUND has it for each), as big as the place then needs, with a trail to it
  // (a road, where a trail would not carry the load that far; and where none can be laid to the best spot, the
  // next best is tried, CAMP_SPOTS in all: none is laid with more than CAMP_TUNNEL map units of it in the
  // mountains, or as a long way round). Where the place then still wants for something
  // else, what can be done for that is done as well: a road built out, a neighbour that grows, one more camp.
  // All of it costs what the camps use up themselves, by its worth, and the upkeep of the new and the better
  // roads. It stands where the place can then be kept at its size, brings PROSPECT.margin times that cost, within
  // what its nation may spend (o.spent, o.budget), and leaves no other place short; else all is put back.
  // o: { rng, toDecor (see spotNear), name: the camps are named now }. (deep: a second camp for the same place.)
  // Returns { camp, camps (how many), gain, cost, roads (how many were laid or built out) } where it was built,
  // null where not: then campFor.why says what stood in the way ('site': no land near it carries one; 'road': no
  // trail can be laid to it; 'kept': the place would still want for more; 'ill': another place would go short;
  // 'worth': it would cost too much for what it brings).
  const CAMP = { food: ['farm', 'farming', 'farm', 'fert'], timber: ['forester', 'woodcutting', 'wood', 'wood'], stone: ['quarry', 'quarrying', 'stone', 'rock'] }, CAMP_SPOTS = 3, CAMP_TUNNEL = 60;
  // How much of a line lies in the mountains (map units): what a road laid there would have to tunnel or climb.
  const underMountains = pts => {
    let d = 0;
    for (let i = 2; i < pts.length; i += 2) { const k = cellAt((pts[i] + pts[i - 2]) / 2, (pts[i + 1] + pts[i - 1]) / 2); if (k >= 0 && S.ter[k] === TER.mountains) d += Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]); }
    return d;
  };
  function campFor(P, o = {}, deep = false) {
    const K = P && P.why === 'noway' && P.base ? CAMP[P.lacks] : null;
    if (!deep) campFor.why = null;
    if (!K) return null;
    // (the spots tried are the same ones every time, for the same place on the same map: so is the answer)
    const c = P.c, [cls, work, key, sort] = K, rng = o.rng || Noise.mulberry32((((c.seed >>> 0) ^ 0x63616d70) + key.length * 7919 + (deep ? 31 : 0)) >>> 0 || 1), n = regionById(c.nation), level = n ? n.adv : 'civilized';
    if (!o.toDecor) { const decor = new Uint8Array(S.gw * S.gh); markDecor(decor); o.toDecor = Geo.chamfer(decor, S.gw, S.gh); }
    const B = landBook(), worth = g => Economy.GOODS[g].worth, takes = p => (p ? Economy.ORDER.reduce((a, g) => a + (p.got[g] || 0) * worth(g), 0) : 0);
    // (the map as it is, to put back what does not work out)
    const citiesWas = S.cities.slice(), sizesWas = citiesWas.map(q => [q.cls, q.stage]), roadsWas = S.roads.slice(), roadSizes = roadsWas.map(r => r.size), nextId = S.nextId;
    const E1 = economy(), takesWas = citiesWas.map(q => takes(E1.byId.get(q.id)));
    // (copies of the map as it was: put back as the lists themselves, the next spot tried laid its trail into them, and a
    // trail laid there and given up stayed on the map with no place at its end and no size; P003 found it)
    const back = why => {
      campFor.why = why;
      S.cities = citiesWas.slice(); citiesWas.forEach((q, i) => { q.cls = sizesWas[i][0]; q.stage = sizesWas[i][1]; });
      S.roads = roadsWas.slice(); roadsWas.forEach((r, i) => { r.size = roadSizes[i]; });
      S.nextId = nextId;
      aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = aux.roadCost = null; syncRegions();
      return null;
    };
    // The camp at a spot, with all that goes with it: what was built, or null (and all is put back).
    const campAt = at => {
      // (as big as what the place lacks of it at that size, and a little over; no bigger than its land carries)
      const most = Math.min(4, siteAt(B, at.x, at.y, cls, work).stage), per = Economy.LIVING[work].gives[P.lacks] * Economy.LEVEL[level].grow;
      let stage = most;
      for (let s = 1; s < most; s++) if (landIf(B, at.x, at.y, cls, s, { living: work }).land[sort] * per >= (P.need || 0) * 1.3) { stage = s; break; }
      const camp = newSettlement(at.x, at.y, cls, stage, envAt(at.x, at.y), ' ');
      camp.seed = (rng() * 4294967295) >>> 0 || 1;
      S.cities = S.cities.concat([camp]); syncRegions();
      aux.roadCost = null;
      const pts = route(camp.x, camp.y, c.x, c.y, 2), len = pts ? Geo.polyLength(pts) : Infinity, reach = Economy.GOODS[P.lacks].reach / (S.settings.haul || 1);
      // (no camp behind a mountain, where the trail would be a long tunnel, or at the end of a long way round)
      if (!pts || (pts.tunnel && underMountains(pts) > CAMP_TUNNEL) || len > Math.hypot(camp.x - c.x, camp.y - c.y) * ROADS.detour || len > reach * 0.95) return back('road');
      addRoadPieces(pts, camp.id, c.id, len * Economy.HAUL[2] <= reach * 0.95 ? 2 : 3, true, !!pts.tunnel);
      const settle = () => { aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = aux.roadCost = null; syncRegions(); return economy(); };
      c.cls = P.to[0]; c.stage = P.to[1];
      let E = settle(), p = E.byId.get(c.id);
      if (!p || p.cut) return back('road');
      if (unkept(p) > 0) {
        // (it wants for something else as well: what can be done for that, with the camp there)
        const now = sizesWas[citiesWas.indexOf(c)];
        c.cls = now[0]; c.stage = now[1]; settle();
        const more = prospectOf(c, { aim: { cls: P.to[0], stage: P.to[1] }, spent: 0, budget: Infinity, force: true });
        if (more && more.to[0] === P.to[0] && more.to[1] === P.to[1] && (more.why === 'worth' || more.why === 'free' || more.why === 'dear')) buildProspect(more);
        else if (!deep && more && more.why === 'noway' && more.to[0] === P.to[0] && more.to[1] === P.to[1]) {
          if (!campFor(Object.assign({}, more, { base: P.base }), Object.assign({}, o, { force: true, name: false }), true)) return back(campFor.why === 'ill' ? 'ill' : 'kept');
        } else return back('kept');
        c.cls = P.to[0]; c.stage = P.to[1];
        E = settle(); p = E.byId.get(c.id);
        if (!p || p.cut || unkept(p) > 0) return back('kept');
      }
      if (E.nodes.some(x => !x.cut && unkept(x) > 0 && !P.base.ill0.has(x.id))) return back('ill');
      // What all of it costs: the keep of the camps, the upkeep of the roads laid for them and of those built out.
      const camps = S.cities.filter(q => !citiesWas.includes(q)), laid = S.roads.filter(r => !roadsWas.includes(r)), guard = c.cls === 'tower' || c.cls === 'fortress';
      let cost = 0, keep = 0, better = 0;
      for (const q of camps) keep += takes(E.byId.get(q.id));
      cost += keep;
      for (const r of laid) cost += Geo.polyLength(r.pts) * PROSPECT.upkeep[roadSize(r)];
      roadsWas.forEach((r, i) => { const was = roadSizes[i] || 3; if (roadSize(r) > was) { cost += Geo.polyLength(r.pts) * (PROSPECT.upkeep[roadSize(r)] - PROSPECT.upkeep[was]); better++; } });
      // (what the nation then makes more that finds a use: less what the bigger place uses up more itself, the
      // camps use up, and those that grew for it use up more. So the timber of the camp counts where it goes to
      // others that wanted it; what the place takes of it counts by what the place makes more with it.)
      citiesWas.forEach((q, i) => { if (q !== c && (q.cls !== sizesWas[i][0] || q.stage !== sizesWas[i][1])) keep += takes(E.byId.get(q.id)) - takesWas[i]; });
      const gain = guard ? guardWorth(P.base, guardRung(c)) : productOf(E, p.nation) - P.base.NP0 - (takes(p) - P.base.takes0) - keep;
      if (!o.force && (gain < PROSPECT.free || gain < PROSPECT.margin * cost || (o.spent || 0) + cost > (o.budget == null ? PROSPECT.budget * P.base.NP0 : o.budget))) return back('worth');
      if (o.name) { for (const q of camps) q.name = settlementName(q.cls, q.stage, q.x, q.y, undefined, q); arrangeCityNames(camps); }
      return { camp, camps: camps.length, gain, cost, roads: laid.length + better };
    };
    // The best spot for it: where the land is best for it, rather near, and rather where no mountains lie between
    // (the trail to it has to be short). Where no trail can be laid to that one, the next best, CAMP_SPOTS of them
    // at most.
    const tried = [];
    for (let go = 0; go < CAMP_SPOTS; go++) {
      const at = spotNear(rng, o.toDecor, c.x, c.y, FOUND[key], (x, y) => {
        if (tried.some(t => Math.hypot(x - t.x, y - t.y) < 40)) return -Infinity;
        const q = siteAt(B, x, y, cls, work);
        return q ? q.L.land[sort] / q.L.units - Math.hypot(x - c.x, y - c.y) / 250 + rng() * 0.1 - (lineShare(c.x, c.y, x, y, k => S.ter[k] === TER.mountains) > 0.3 ? 2 : 0) : -Infinity;
      }, false, 90);
      if (!at) { if (!go) campFor.why = 'site'; return null; }
      tried.push(at);
      const made = campAt(at);
      if (made || campFor.why !== 'road') return made;
    }
    return null;
  }
  // Every nation builds for the prospects that are worth it to it, one place after the other: those that dig, cut
  // and fell first, then the farms and the villages, the garrisons, and the rest (aims: on a new map, the size each
  // place was meant to have; purse: what each nation has spent and may spend, where that is to hold over several
  // goes; o: see campFor). Returns how many places were built up, how many camps were founded for them and how many
  // roads were built out or laid.
  function buildProspects(aims = null, purse = { spent: new Map(), budget: new Map() }, o = {}) {
    const rank = { mine: 0, quarry: 1, forester: 1, farm: 2, harbor: 2, village: 3, fortress: 4, tower: 4 }, of = c => (c.cls in rank ? rank[c.cls] : 5);
    const { spent, budget } = purse, done = { places: 0, roads: 0, camps: 0 };
    aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null;
    for (const c of S.cities.filter(t => t.cls !== 'ruins').sort((a, b) => of(a) - of(b) || a.id - b.id)) {
      const E = economy(), p = E.byId.get(c.id);
      if (!p) continue;
      if (!budget.has(p.nation)) budget.set(p.nation, PROSPECT.budget * productOf(E, p.nation));
      const purseOf = { spent: spent.get(p.nation) || 0, budget: budget.get(p.nation) };
      const P = prospectOf(c, Object.assign({ aim: aims ? aims.get(c.id) : null }, purseOf));
      if (!P) continue;
      if (P.ok) {
        buildProspect(P);
        spent.set(p.nation, purseOf.spent + P.cost);
        done.places += 1 + P.grown.length; done.roads += P.roads.length;
      } else {
        // (nobody has what it lacks: a camp of its own, where that is worth it)
        const C = campFor(P, Object.assign(o, purseOf));
        if (C) { spent.set(p.nation, purseOf.spent + C.cost); done.places++; done.camps += C.camps; done.roads += C.roads; }
      }
    }
    return done;
  }
  // What the Trade tab says of the prospect of a place.
  function prospectText(P) {
    const guard = !!P && (P.to[0] === 'tower' || P.to[0] === 'fortress');
    // (a garrison that nothing stands in the way of grows by *Size every place*: nothing is said of it here)
    if (!P || (P.why === 'idle' && guard)) return '';
    const name = Settlements.stageName({ cls: P.to[0], stage: P.to[1] }).toLowerCase(), a = /^[aeiou]/.test(name) ? 'an' : 'a', n = regionById(P.c.nation);
    const what = P.lacks ? goodWord(P.lacks) : 'what it needs', K = Economy.LAND_WORK[P.c.cls], wins = K && K.lives ? 'wins' : 'makes';
    // (to stay what it is, where what reaches it does not keep it; else what it could become)
    const lead = P.keeps ? `To stay ${a} ${name}` : `Its prospect: ${a} ${name}`, holds = P.keeps ? 'What it wants for that is' : 'What holds it back is';
    if (P.why === 'idle') return P.unsold ? `${lead}. As it is it finds no taker for ${Math.max(1, Math.round(P.unsold * 100))}% of what it ${wins}, so its nation builds nothing for it.`
      : P.fixed ? `${lead}${P.keeps ? ' it wants more than reaches it' : ''}. Its buildings are sized by hand: ${P.keeps ? 'at that size' : 'bigger,'} it would ${wins.slice(0, -1)} no more until you build bigger ones, or more of them.`
      : `${lead}${P.keeps ? ' it wants more than reaches it' : ''}. That would bring its nation next to nothing: nobody wants more of what it ${wins}.`;
    if (P.why === 'ill') return `${lead}. Supplying it at that size would leave another place short, so nothing is built for it.`;
    if (P.why === 'noway') return `${lead}. ${holds} ${what}: ` + (!P.from ? 'nobody it trades with makes it.'
      : P.short ? `${P.from}, the nearest that makes it, has none to spare and can grow no more.` : `${P.from}, the nearest that makes it, lies ${fmtNum(P.far, 1)} times too far, and no road would bring it.`)
      + (CAMP[P.lacks] ? ` ${{ farm: 'A farm', forester: 'Foresters', quarry: 'A quarry' }[CAMP[P.lacks][0]]} of its own near it would: its nation founds that where the place then brings ${PROSPECT.margin} times what the camp costs to keep.` : '');
    const built = [], top = P.roads.reduce((s, q) => Math.max(s, q[1]), 0), size = roadSizeName(top).toLowerCase();
    if (P.roads.length) built.push(`${fmtKm(P.roads.reduce((s, q) => s + Geo.polyLength(q[0].pts), 0) * S.settings.kmPerUnit)} km of road built out to ${/^[aeiou]/.test(size) ? 'an' : 'a'} ${size}`);
    if (P.grown.length) built.push(`${listed(P.grown.map(q => q[0].name))} growing a stage`);
    const of = n ? n.name : 'its nation';
    // (a garrison: what its nation wants there is what the danger asks, and what its people build beyond or short of that: see guardWant)
    const to = guard ? GUARD.findIndex(q => q[0] === P.to[0] && q[1] === P.to[1]) : -1, asked = guard ? guardFor(P.base.danger) : 0, more = guard && to > P.base.want;
    const folk = guard && P.base.want > asked ? 'its people, who build stronger than the danger here asks, want' : 'its people, who keep fewer arms than the danger here asks, want';
    const adds = P.gain >= 0.05 ? `${loads(P.gain)} loads’ worth a season` : 'nothing';
    let s = guard ? (P.base.want === asked || (!more && to <= asked) ? (more ? `${lead}: more than the danger here asks for, and worth no more to its nation than what it does ask for.` : `${lead}, which the danger here asks for.`)
        : more ? `${lead}: more than ${folk}, and worth no more to its nation than that.` : `${lead}, which ${folk}.`)
      : P.keeps ? `${lead} it wants more than reaches it. So big it adds ${adds} to what ${of} makes.`
      : `${lead}. So big it would add ${adds} to what ${of} makes.`;
    // (the roads are built out from one that has it to spare; a neighbour that grows has none as it is)
    if (built.length) s += ` ${holds} ${what}${P.from && P.roads.length ? `, which ${P.from} has` : ''}. That takes ${listed(built)}${P.cost > 0 ? `, which costs ${loads(P.cost)} a season` : ''}.`;
    return s + (P.why === 'free' ? ' Nothing stands in its way.' : P.why === 'worth' ? ' That is worth it to its nation.' : P.why === 'budget' ? ' Its nation has no more to spend on such works for now.'
      : P.cost > 0 ? ` That is not worth it to its nation: a prospect must bring ${PROSPECT.margin} times what it costs.` : ` That would bring next to nothing: nobody wants more of what it ${wins}.`);
  }
  // ... and the prospect itself, worked out once for the map as it is (it takes a few goes at the whole trade).
  function prospectFor(o) {
    const E = economy();
    if (!E.prospects) E.prospects = new Map();
    if (!E.prospects.has(o.id)) E.prospects.set(o.id, prospectOf(o));
    return E.prospects.get(o.id);
  }

  // A new map's landmarks: a few on land, in its wilder places and away from the settlements, the roads and the
  // rivers, and one or two on the sea, not far off the coast. No kind comes twice before every kind has come once.
  function genLandmarks(rng, toDecor) {
    const { W, H, cell: c, land } = S, C = coastInfo(), Wt = waters(), want = Math.round(W * H / 420000) + 2, wet = Wt.hasSea ? Math.max(1, Math.round(want * 0.22)) : 0;
    const used = [];
    for (let t = 0, n = 0; t < 5000 && n < want; t++) {
      const x = 60 + rng() * (W - 120), y = 60 + rng() * (H - 120), k = cellAt(x, y);
      if (k < 0 || toDecor[k] * c < 44 || S.landmarks.some(m => Math.hypot(m.x - x, m.y - y) < 150)) continue;
      if (n < wet) { if (Wt.id[k] !== 1 || C.dist[k] < 8 || C.dist[k] > 40) continue; }
      else {
        if (land[k] < 200 || C.inland[k] < 4 || nearRiver(x, y, 18)) continue;
        if (S.cities.some(q => Math.hypot(q.x - x, q.y - y) < Settlements.radius(q) + 50) || S.roads.some(r => Geo.nearestOnPolyline(r.pts, x, y).d < 14)) continue;
        if (!S.bio[k] && S.ter[k] === TER.plains && rng() < 0.6) continue; // (the wilder places sooner than the open plains)
      }
      const kind = Landmarks.autoKind(Landmarks.placeAt(S, Wt, x, y), rng(), used);
      used.push(kind);
      if (used.length >= Landmarks.KINDS.length) used.length = 0;
      S.landmarks.push(Landmarks.migrate({ id: nid(), x: r1(x), y: r1(y), kind, variant: 'auto', size: 1, seed: (rng() * 4294967295) >>> 0 || 1, name: '', labelPos: 'below' }));
      n++;
    }
  }

  // A new map's names, the most important first, each clear of those before it: the settlements' and the landmarks',
  // the nations', the sea's, the provinces', then the names of the biggest lakes, the greatest mountains and the
  // widest biome lands, of the rivers, of the bays, straits, capes and islands, and of the widest forest, desert,
  // marsh and hills.
  function placeMapNames(water) {
    const { gw, gh, cell: c, land, ter, bio } = S, N = gw * gh;
    Settlements.setScale(Settlements.scaleFor(S));
    arrangeCityNames(standing());
    const R = regionMap(), recs = aux.regionRecs;
    const byArea = (M, own) => own.map((r, t) => [r, t]).filter(([r]) => r).sort((p, q) => M.stats[q[1]].cells - M.stats[p[1]].cells);
    const at = k => ({ x: (k % gw + 0.5) * c, y: (Math.floor(k / gw) + 0.5) * c });
    // A free name for the thing at p, fitted into it; a few names are tried (a shorter one may fit). What no name fits
    // stays unnamed.
    const name = (kind, p, style, size, tries = 1, area = kind) => {
      for (let i = 0; i < tries; i++) {
        const L = { id: nid(), x: r1(p.x), y: r1(p.y), text: Names.region(kind, kind === 'sea' ? null : peopleAt(p.x, p.y), envAt(p.x, p.y)), style, size, angle: 0, curve: 0 };
        if (fitLabel(L, p, false, area, 1.6)) { S.labels.push(L); return; }
      }
    };
    for (const [r, t] of byArea(R.nat, recs.nat)) addRegionLabel(r, R.nat, t);
    // The sea is named in its widest open water between the shores and the map's edge; each lake where it is widest.
    const Wt = waters(), seaD = Geo.chamfer(new Uint8Array(N).map((_, k) => 1 - water[k]), gw, gh), deep = new Map(), frame = 26 / c;
    for (let k = 0; k < N; k++) {
      const b = Wt.id[k];
      if (!b) continue;
      const i = k % gw, j = (k / gw) | 0, d = b === 1 ? Math.min(seaD[k], Math.min(i, j, gw - 1 - i, gh - 1 - j) - frame) : seaD[k];
      if (!deep.has(b) || d > deep.get(b).d) deep.set(b, { k, d });
    }
    const sea = deep.get(1);
    if (sea && sea.d > 10) name('sea', at(sea.k), 'sea', 24);
    for (const [r, t] of byArea(R.prov, recs.prov)) addRegionLabel(r, R.prov, t);
    for (const [, v] of [...deep].filter(([b, v]) => b > 1 && v.d > 4).sort((p, q) => q[1].d - p[1].d).slice(0, 3)) name('lake', at(v.k), 'sea', 17, 4);
    // The widest part of an area (away from the map's edge, too): where its name goes.
    const widest = inside => {
      const d = Geo.chamfer(new Uint8Array(N).map((_, k) => (inside(k) ? 0 : 1)), gw, gh);
      let best = -1, depth = 0;
      for (let k = 0; k < N; k++) {
        if (d[k] >= 1e8) continue;
        const i = k % gw, j = (k / gw) | 0, v = Math.min(d[k], Math.min(i, j, gw - 1 - i, gh - 1 - j) - frame);
        if (v > depth) { depth = v; best = k; }
      }
      return { k: best, depth };
    };
    const mt = widest(k => ter[k] === TER.mountains && land[k] >= 128);
    if (mt.k >= 0 && mt.depth > 4) name('mountain', at(mt.k), 'feature', 17, 2);
    // At most three biome lands; a volcano in the ashlands is named itself.
    const spots = [];
    for (let id = 1; id < BIO_KIND.length; id++) {
      const w = widest(k => bio[k] === id && land[k] >= 128);
      if (w.k >= 0 && w.depth > 5) spots.push({ id, k: w.k, depth: w.depth });
    }
    for (const sp of spots.sort((a, b) => b.depth - a.depth).slice(0, 3)) {
      const peak = sp.id === BIO.ashlands && ter[sp.k] === TER.mountains, p = at(sp.k);
      const below = { x: p.x, y: p.y + 30 }; // a peak's name goes below it
      if (peak) name('volcano', landAt(below.x, below.y) >= 128 ? below : p, 'feature', 16, 2, 'any');
      else name(BIO_KIND[sp.id], p, 'feature', 16, 2);
    }
    // Every river has a name; the greatest bear theirs along them, where there is room.
    const rank = r => Geo.polyLength(r.pts) * (0.6 + r.width / 5);
    S.rivers.filter(r => !forkSource(r)).sort((a, b) => rank(b) - rank(a)).forEach((r, i) => nameRiver(r, riverName(r), i < 8));
    // The coast: its biggest bays, its straits, its sharpest capes and its smaller islands (the large ones are
    // nations, and named as such). Each is named by the people of the nearest shore.
    const CF = coastFeatures(), geo = (kind, style, q, fit, small) => {
      for (let i = 0; i < 2; i++) {
        const L = { id: nid(), x: r1(q.x), y: r1(q.y), text: Names.region(kind, peopleNear(q.x, q.y), Object.assign(envAt(q.x, q.y), small ? { small: true } : null)), style, size: GEO_SIZE[kind], angle: 0, curve: 0, kind };
        if (fit(L)) { S.labels.push(L); return; }
      }
    };
    const apart = (list, n, d) => { const out = []; for (const q of list) { if (out.length >= n) break; if (out.every(o => Math.hypot(o.x - q.x, o.y - q.y) > d)) out.push(q); } return out; };
    for (const q of apart(CF.bays, 3, 260)) geo('bay', 'sea', q, L => fitLabel(L, q, false, null, 0.9), q.cells < 160);
    for (const q of apart(CF.straits, 2, 260)) geo('strait', 'sea', q, L => fitLabel(L, q, false, null, 0.8, 70));
    for (const q of apart(CF.capes, 3, 300)) geo('cape', 'feature', q, L => fitCape(L, q.k, false));
    for (const q of apart(CF.isles, 4, 120)) geo('island', 'feature', q, L => fitIsland(L, q.id, false), q.cells < 60);
    // The widest stretches of forest, desert, marsh and hills outside the biomes: at most three of them.
    const lands = [['forest', k => ter[k] === TER.forest || ter[k] === TER.pines], ['desert', k => ter[k] === TER.desert], ['swamp', k => ter[k] === TER.swamp], ['hills', k => ter[k] === TER.hills]]
      .map(([kind, is]) => ({ kind, w: widest(k => land[k] >= 128 && !bio[k] && is(k)) })).filter(q => q.w.k >= 0 && q.w.depth > 8).sort((a, b) => b.w.depth - a.w.depth);
    for (const q of lands.slice(0, 3)) name(q.kind, at(q.w.k), 'feature', 15, 2);
  }

  // ---------- generated nations ----------
  // A generated map is divided into nations, and the larger nations into provinces. Territories grow outward from
  // their leading settlements; mountains, rivers and the sea are slow to cross, so the lines where neighbours meet
  // follow the land. Those lines are then laid as natural borders.
  function generateNations(rng) {
    const { gw, gh, cell: c, land, ter } = S, st = 2, w = Math.ceil(gw / st), h = Math.ceil(gh / st), NN = w * h, cs = st * c;
    // How slow every node (8 units) is to cross.
    const cost = new Float32Array(NN), nz = Noise.perlin(((S.settings.seed | 0) ^ 0x7f4a) >>> 0), TC = [1, 1.3, 1.4, 7, 2, 1.5, 2.5];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = Math.min(gh - 1, j * st + 1) * gw + Math.min(gw - 1, i * st + 1);
      cost[j * w + i] = (land[k] < 128 ? 9 : TC[ter[k]]) * (0.65 + 0.35 * (Noise.fbm(nz, i * cs / 260, j * cs / 260, 2) + 1));
    }
    for (const r of S.rivers) { const p = Geo.resample(r.pts, cs / 2); for (let q = 0; q < p.length; q += 2) { const n = Math.floor(p[q + 1] / cs) * w + Math.floor(p[q] / cs); if (n >= 0 && n < NN) cost[n] += 10; } }
    const node = (x, y) => clamp(Math.floor(y / cs), 0, h - 1) * w + clamp(Math.floor(x / cs), 0, w - 1);
    // Leading settlements, well apart; open land where there are too few of them.
    const pickSeeds = (n, inside, spacing) => {
      const seeds = [];
      for (const t of S.cities.filter(t => t.cls !== 'ruins' && inside(node(t.x, t.y))).sort((a, b) => rankOf(b) - rankOf(a))) {
        if (seeds.length < n && seeds.every(s => Math.hypot(s.x - t.x, s.y - t.y) > spacing)) seeds.push({ x: t.x, y: t.y });
      }
      for (let tries = 0; seeds.length < n && tries < 3000; tries++) {
        const x = rng() * S.W, y = rng() * S.H, k = cellAt(x, y);
        if (k >= 0 && land[k] >= 160 && inside(node(x, y)) && seeds.every(s => Math.hypot(s.x - x, s.y - y) > spacing * (tries < 1500 ? 1 : 0.6))) seeds.push({ x, y });
      }
      return seeds.map(s => node(s.x, s.y));
    };
    // Each landmass (a large island is one of its own, small islands belong to the nearest) holds one or more
    // nations, by its size.
    const L0 = regionMap().nat, rep = m => Math.min(gh - 1, Math.floor(m / w) * st + 1) * gw + Math.min(gw - 1, (m % w) * st + 1);
    const T = new Int32Array(gw * gh).fill(-1);
    let K = 0;
    for (let t = 0; t < L0.n; t++) {
      const cells = L0.stats[t].cells, n = clamp(Math.round(cells * c * c / 420000 + rng() - 0.5), 1, 6);
      // fronts may cross the sea, to reach the small islands that go with this landmass
      const inside = m => { const k = rep(m); return L0.id[k] === t || (land[k] < 128 && L0.id[k] < 0); };
      const lab = growTerritories(cost, w, h, pickSeeds(n, inside, Math.sqrt(cells * c * c / n) * 0.6), inside);
      for (let k = 0; k < T.length; k++) if (land[k] >= 128 && L0.id[k] === t) { const v = lab[node((k % gw + 0.5) * c, (Math.floor(k / gw) + 0.5) * c)]; T[k] = v >= 0 ? K + v : K; }
      K += n;
    }
    if (K > 1) traceTerritories(T, 'realm', rng);
    // Provinces inside the larger nations, within the realm borders as they were actually laid.
    const R = regionMap(), natId = R.nat.id;
    for (let t = 0; t < R.nat.n; t++) {
      const n = R.nat.stats[t].cells, P = clamp(Math.round(n * c * c / 240000 + rng() * 0.8 - 0.4), 1, 4);
      if (P < 2) continue;
      const inside = m => natId[Math.min(gh - 1, Math.floor(m / w) * st + 1) * gw + Math.min(gw - 1, (m % w) * st + 1)] === t;
      const pl = growTerritories(cost, w, h, pickSeeds(P, inside, Math.sqrt(n * c * c / P) * 0.55), inside);
      const PT = new Int32Array(gw * gh);
      for (let k = 0; k < PT.length; k++) {
        if (land[k] < 128) PT[k] = -1;
        else if (natId[k] !== t) PT[k] = -2; // another nation: the edge is a realm border
        else { const v = pl[node((k % gw + 0.5) * c, (Math.floor(k / gw) + 0.5) * c)]; PT[k] = v >= 0 ? v : -4; }
      }
      // Cells at the nation's edge whose node lay just outside it take a neighbouring province.
      for (let pass = 0, left = 1; pass < 30 && left; pass++) {
        left = 0;
        for (let k = 0; k < PT.length; k++) {
          if (PT[k] !== -4) continue;
          const x = k % gw;
          for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) if (m >= 0 && m < PT.length && PT[m] >= 0) { PT[k] = PT[m]; break; }
          if (PT[k] === -4) left++;
        }
      }
      for (let k = 0; k < PT.length; k++) if (PT[k] === -4) PT[k] = -2;
      traceTerritories(PT, 'province', rng);
    }
  }

  // Territories grown from seed nodes over a cost grid (multi-source Dijkstra); inside(node) limits where they may grow.
  function growTerritories(cost, w, h, seeds, inside) {
    const N = w * h, lab = new Int32Array(N).fill(-1), dist = new Float64Array(N).fill(Infinity), hn = [], hd = []; // doubles, as in the heap

    const push = (n, d) => {
      let i = hn.length; hn.push(n); hd.push(d);
      while (i > 0) { const p = (i - 1) >> 1; if (hd[p] <= d) break; hn[i] = hn[p]; hd[i] = hd[p]; i = p; }
      hn[i] = n; hd[i] = d;
    };
    const pop = () => {
      const top = hn[0], ln = hn.pop(), ld = hd.pop();
      if (hn.length) {
        let i = 0;
        for (;;) { let ch = 2 * i + 1; if (ch >= hn.length) break; if (ch + 1 < hn.length && hd[ch + 1] < hd[ch]) ch++; if (hd[ch] >= ld) break; hn[i] = hn[ch]; hd[i] = hd[ch]; i = ch; }
        hn[i] = ln; hd[i] = ld;
      }
      return top;
    };
    seeds.forEach((s, i) => { if (lab[s] < 0) { lab[s] = i; dist[s] = 0; push(s, 0); } });
    while (hn.length) {
      const d = hd[0], n = pop();
      if (d > dist[n]) continue;
      const x = n % w, y = (n / w) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const m = yy * w + xx;
        if (inside && !inside(m)) continue;
        const nd = d + (dx && dy ? 1.414 : 1) * (cost[n] + cost[m]) / 2;
        if (nd < dist[m]) { dist[m] = nd; lab[m] = lab[n]; push(m, nd); }
      }
    }
    return lab;
  }

  // Lays natural borders along the edges of a territory grid T (land cells: territory; -1 water; -2 land outside the
  // area being divided, whose edge is already a realm border). The edges are traced exactly along the cell sides, as
  // lines between nodes: where three territories meet (a point every line meeting there shares), at the water, at
  // the map edge, or on the realm border around a nation being divided into provinces. Each line is then laid
  // naturally between its two nodes, so every territory is closed off.
  function traceTerritories(T, kind, rng) {
    const { gw, gh, cell: c } = S, VW = gw + 1;
    dropFragments(T);
    const L = (i, j) => (i < 0 || j < 0 || i >= gw || j >= gh ? -3 : T[j * gw + i]); // -3: beyond the map
    const cut = (a, b) => a >= 0 && b >= 0 && a !== b;
    // Edges at lattice vertex (i, j) (a cell corner) between two territories: [next i, next j, edge key].
    const edges = (i, j) => {
      const out = [];
      if (i > 0 && cut(L(i - 1, j - 1), L(i - 1, j))) out.push([i - 1, j, 2 * (j * VW + i - 1)]);
      if (i < gw && cut(L(i, j - 1), L(i, j))) out.push([i + 1, j, 2 * (j * VW + i)]);
      if (j > 0 && cut(L(i - 1, j - 1), L(i, j - 1))) out.push([i, j - 1, 2 * ((j - 1) * VW + i) + 1]);
      if (j < gh && cut(L(i - 1, j), L(i, j))) out.push([i, j + 1, 2 * (j * VW + i) + 1]);
      return out;
    };
    const around = (i, j) => [L(i - 1, j - 1), L(i, j - 1), L(i - 1, j), L(i, j)];
    const isNode = (i, j) => { const n = edges(i, j).length; return n > 0 && (n !== 2 || around(i, j).some(t => t < 0)); };
    // Chains of edges from node to node (or closed loops).
    const used = new Set(), chains = [];
    const walk = (i, j, e) => {
      const ch = [[i, j]];
      for (;;) {
        used.add(e[2]);
        [i, j] = e;
        ch.push([i, j]);
        if (isNode(i, j)) break;
        e = edges(i, j).find(q => !used.has(q[2]));
        if (!e) break;
      }
      return ch;
    };
    for (const nodes of [true, false]) for (let j = 0; j <= gh; j++) for (let i = 0; i <= gw; i++) {
      if (nodes && !isNode(i, j)) continue;
      for (const e of edges(i, j)) if (!used.has(e[2])) chains.push(walk(i, j, e));
    }
    // Where each node lies (shared by every line that meets there).
    const realmAt = (x, y, tol) => {
      let best = null;
      for (const b of S.borders) { if (b.kind === 'province') continue; const q = Geo.nearestOnPolyline(b.pts, x, y); if (q.d < tol && (!best || q.d < best.d)) best = q; }
      return best;
    };
    const ends = new Map();
    const endAt = (i, j) => {
      const key = j * VW + i;
      if (ends.has(key)) return ends.get(key);
      const x = i * c, y = j * c, A = around(i, j);
      let e;
      if (A.includes(-3)) e = { x, y, dir: [i === 0 ? -1 : i === gw ? 1 : 0, j === 0 ? -1 : j === gh ? 1 : 0] }; // off the map
      else if (A.includes(-1)) { // out over the water
        let dx = 0, dy = 0;
        [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].forEach((o, q) => { if (A[q] === -1) { dx += o[0]; dy += o[1]; } });
        const l = Math.hypot(dx, dy) || 1;
        e = { x, y, dir: [dx / l, dy / l] };
      } else if (A.includes(-2)) { const on = realmAt(x, y, 40); e = on ? { x: on.x, y: on.y, join: true } : { x, y, join: true }; }
      else { const p = outsideCities(x, y); e = { x: p[0], y: p[1], join: true }; }
      ends.set(key, e);
      return e;
    };
    const lay = (guide, a, b) => {
      if (Geo.polyLength(guide) < 24) return guide.slice(0, 2).concat(guide.slice(-2)); // a tiny link between two nodes
      const o = { wander: kind === 'realm' ? 0.28 : 0.22, seed: (rng() * 1e9) | 0, free: [], coast: [] };
      for (const e of [a, b]) if (e) (e.join ? o.free : o.coast).push([e.x, e.y, e.join ? 28 : 36]);
      return settleBorder(borderRoute(guide, o) || guide, o.seed);
    };
    for (const ch of chains) {
      if (ch.length < 2) continue;
      const guide = [];
      for (const [i, j] of ch) guide.push(i * c, j * c);
      const loop = ch.length > 3 && ch[0][0] === ch[ch.length - 1][0] && ch[0][1] === ch[ch.length - 1][1] && !isNode(ch[0][0], ch[0][1]);
      if (loop) { // a territory wholly inside another: its ring in two halves
        const m = (ch.length >> 1) * 2;
        for (const half of [guide.slice(0, m + 2), guide.slice(m)]) S.borders.push({ id: nid(), pts: roundPts(Geo.rdp(lay(half, null, null), 0.4)), kind });
        continue;
      }
      const a = endAt(...ch[0]), b = endAt(...ch[ch.length - 1]);
      guide[0] = a.x; guide[1] = a.y; guide[guide.length - 2] = b.x; guide[guide.length - 1] = b.y;
      const pts = lay(guide, a, b);
      if (a.dir) pts.unshift(...toWater(pts[0], pts[1], a.dir));
      if (b.dir) pts.push(...toWater(pts[pts.length - 2], pts[pts.length - 1], b.dir));
      S.borders.push({ id: nid(), pts: roundPts(Geo.rdp(pts, 0.4)), kind });
    }
  }
  // Small detached bits of a territory (a stretch of someone else's shore reached across the water) go to the
  // territory around them; real islands stay.
  function dropFragments(T) {
    const { gw, gh } = S, N = gw * gh, comp = new Int32Array(N).fill(-1), st = new Int32Array(N), parts = [];
    for (let k0 = 0; k0 < N; k0++) {
      if (T[k0] < 0 || comp[k0] >= 0) continue;
      const t = T[k0], cells = [k0];
      let top = 0;
      st[top++] = k0; comp[k0] = parts.length;
      while (top) {
        const k = st[--top], x = k % gw;
        for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) {
          if (m < 0 || m >= N || comp[m] >= 0 || T[m] !== t) continue;
          comp[m] = parts.length; st[top++] = m; cells.push(m);
        }
      }
      parts.push({ t, cells });
    }
    const biggest = new Map();
    for (const p of parts) if (!biggest.has(p.t) || p.cells.length > biggest.get(p.t).cells.length) biggest.set(p.t, p);
    for (const p of parts) {
      if (p.cells.length >= 150 || biggest.get(p.t) === p) continue;
      const cnt = new Map();
      for (const k of p.cells) {
        const x = k % gw;
        for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) if (m >= 0 && m < N && T[m] >= 0 && T[m] !== p.t) cnt.set(T[m], (cnt.get(T[m]) || 0) + 1);
      }
      let best = -1, bn = 0;
      for (const [t, n] of cnt) if (n > bn) { bn = n; best = t; }
      if (best >= 0) for (const k of p.cells) T[k] = best;
    }
  }
  // From a shore point, on out over the water (up to 30 units), so the line meets the coast however soft it is.
  function toWater(x, y, dir) {
    for (let d = 6; d <= 30; d += 3) {
      const px = x + dir[0] * d, py = y + dir[1] * d;
      if (landAt(px, py) < 110 || px < 0 || py < 0 || px > S.W || py > S.H) return [r1(px + dir[0] * 3), r1(py + dir[1] * 3)];
    }
    return [r1(x + dir[0] * 30), r1(y + dir[1] * 30)];
  }

  // Every nation gets a capital: its most important settlement, raised a stage when another one is nearly as grand.
  // A nation with no settlement at all is given a town.
  function appointCapitals(rng) {
    for (const r of S.regions) {
      if (r.level !== 'nation') continue;
      const inside = S.cities.filter(c => c.nation === r.id && c.cls !== 'ruins').sort((a, b) => rankOf(b) - rankOf(a));
      const cap = inside[0] || foundTown(r);
      if (!cap) continue;
      for (const o of inside.slice(1)) {
        if (rankOf(o) <= rankOf(cap) - 8) continue;
        if (cap.stage < 5) cap.stage++;
        else if (o.stage > 1) o.stage--;
      }
      r.capital = cap.id;
    }
  }
  function foundTown(r) {
    const R = regionMap(), t = R.nat.at(r.x, r.y), { gw, cell: c, land, ter } = S;
    if (t < 0) return null;
    // (not on top of a lode: that ground is its mine's. One kept under plain or sea holds nothing, and keeps no town off)
    const Gl = landGrid(), lodes = (riches().lodes || []).filter(L => landNodes(Gl, L.x, L.y, L.r).some(m => Gl.lode0[m] > 0));
    let best = null;
    for (let k = 0; k < land.length; k += 2) {
      if (R.nat.id[k] !== t || land[k] < 200 || ter[k] === TER.mountains || ter[k] === TER.swamp || S.bio[k] === BIO.glacier) continue;
      const x = (k % gw + 0.5) * c, y = (Math.floor(k / gw) + 0.5) * c, s = R.nat.D[k] - (nearRiver(x, y, 16) ? 30 : 0) - (lodes.some(L => Math.hypot(L.x - x, L.y - y) < L.r + 10) ? 1e6 : 0);
      if (!best || s > best.s) best = { s, x, y };
    }
    if (!best) return null;
    const town = newSettlement(best.x, best.y, 'town', 3, envAt(best.x, best.y));
    // (how it is laid out goes by the map's seed and by where it stands, not by chance: the same seed, the same town)
    town.seed = (Noise.hash2(Math.round(town.x * 10), Math.round(town.y * 10), S.settings.seed | 0) * 4294967295) >>> 0 || 1;
    S.cities.push(town);
    town.nation = r.id;
    return town;
  }
  // The word a nation can be named after in its capital's name ("Port Marenza" -> "Marenza").
  const coreName = name => Names.core(name);

  // Rivers spring from hills, mountains and glaciers and wander downhill (away from the high ground) to the sea.
  function genRivers(rng, toWater) {
    const { W, H, cell: c, ter } = S;
    const want = Math.round(W * H / 600000) + 2;
    // Walks downhill on a distance field until it reaches water other than `from` (the lake it leaves, if any).
    const walk = (x, y, field, rng, from = 0) => {
      const nz = Noise.perlin((rng() * 1e9) | 0), wb = waters().id;
      let cx = x, cy = y, ang = null, best = field[cellAt(x, y)], stall = 0;
      const pts = [cx, cy];
      for (let step = 0; step < 500; step++) {
        let pick = null;
        for (let a = 0; a < 16; a++) {
          const th = a / 16 * Math.PI * 2, nx = cx + Math.cos(th) * 12, ny = cy + Math.sin(th) * 12, kk = cellAt(nx, ny);
          if (kk < 0 || (from && wb[kk] === from)) continue;
          let sc = field[kk] * c + 40 * Noise.fbm(nz, nx / 110, ny / 110, 3) + (ter[kk] === 3 ? 10 : 0);
          if (ang != null) sc += 6 * (1 - Math.cos(th - ang));
          if (!pick || sc < pick.sc) pick = { sc, nx, ny, th, kk };
        }
        if (!pick) return null;
        cx = pick.nx; cy = pick.ny; ang = pick.th;
        pts.push(cx, cy);
        if (S.land[pick.kk] < 128) return pts;
        if (field[pick.kk] < best - 0.5) { best = field[pick.kk]; stall = 0; } else if (++stall > 25) return null;
      }
      return null;
    };
    const addGenRiver = (pts, width) => {
      const w = opts.riverWidth, m = opts.meander;
      opts.riverWidth = width; opts.meander = 60;
      const rp = makeRiver(pts, rng).pts; // (its bends from the map's seed, like its course)
      if (rp) S.rivers.push({ id: nid(), pts: rp, width: r1(opts.riverWidth) });
      opts.riverWidth = w; opts.meander = m;
      return !!rp;
    };
    let made = 0;
    for (let t = 0; t < 600 && made < want; t++) {
      const x = rng() * W, y = rng() * H, k = cellAt(x, y);
      if (k < 0 || !(ter[k] === 3 || ter[k] === 4 || S.bio[k] === BIO.glacier) || toWater[k] * c < 110) continue; // springs in the hills, mountains and glacier melt
      if (S.rivers.some(r => Math.hypot(r.pts[0] - x, r.pts[1] - y) < 160) || nearRiver(x, y, 20)) continue; // (a spring on a river would be a fork of it)
      const pts = walk(x, y, toWater, rng);
      if (!pts || Geo.polyLength(pts) < 150) continue;
      if (addGenRiver(pts, 1.4 + rng() * 4)) made++;
    }
    // Bigger lakes drain to the sea: an outflow leaves from the shore point nearest the sea.
    const Wt = waters();
    if (!Wt.hasSea) return;
    for (let id = 2; id < Wt.sizes.length; id++) {
      if (Wt.sizes[id] < 60) continue;
      // Try the shore points closest to the sea first, a little apart from each other.
      const cells = [];
      for (let k = 0; k < S.gw * S.gh; k++) if (Wt.id[k] === id) cells.push(k);
      cells.sort((a, b) => Wt.seaDist[a] - Wt.seaDist[b]);
      const tried = [];
      for (const k of cells) {
        if (tried.length >= 6) break;
        const x = (k % S.gw + 0.5) * c, y = (Math.floor(k / S.gw) + 0.5) * c;
        if (tried.some(([tx, ty]) => Math.hypot(tx - x, ty - y) < 40)) continue;
        tried.push([x, y]);
        const pts = walk(x, y, Wt.seaDist, rng, id);
        if (pts && addGenRiver(pts, Math.min(6, 2 + Math.sqrt(Wt.sizes[id]) / 12))) break;
      }
    }
  }

  // ---------- world files ----------
  // A world file holds the whole map as JSON: the land, terrain, biome and height grids, every settlement, road, river, border,
  // territory and name, and the map's settings (style, title, scale). The browser's autosave is the same data. Files
  // are passed between people, so nothing in one is taken on trust: readWorld() checks it and builds every object anew
  // from the fields it knows, bringing files of older versions up to date on the way. (Version 10: what a settlement
  // was set to live on, and how dear carriage is. The trade itself is not in the file: it is worked out from the map.
  // Version 12: the policies chosen for a nation, how rich the earth and how abundant the land of the map are, and
  // the lodes its ore lies in. A file from before has none of those: its nations have the policies of their peoples,
  // and its ore lies in sweeps as it did.)
  // (P011.R01: version 14, since files hold the takeover's mark, dye fields and crafts fixed as they stood, which the version before
  // leaves out: opened there, it now says the file was made with a newer version)
  const FILE_VERSION = 14, WORLD_MAX = { side: 8000, cells: 2e6, bytes: 64e6 };
  function b64(u8) {
    let s = '';
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function unb64(str) {
    const s = atob(str), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  }
  // The heights of the ground are saved in whole metres, as the step from each cell to the next, in half bytes (so
  // land that lies even takes half a byte a cell, and the sea next to nothing):
  //   0-12  a step of -6 to +6 metres
  //   13    three or more cells with no step; how many more than three follows, three bits to the half byte, its
  //         fourth bit saying that more follow
  //   14    a step of -128 to +127 metres, in the two half bytes that follow
  //   15    a height in full, in the four half bytes that follow
  function packElev(elev) {
    const nib = [];
    let prev = 0, level = 0;
    const flush = () => {
      if (level >= 3) { let n = level - 3; nib.push(13); for (; n > 7; n = Math.floor(n / 8)) nib.push(n % 8 + 8); nib.push(n); }
      else for (; level > 0; level--) nib.push(6);
      level = 0;
    };
    for (let k = 0; k < elev.length; k++) {
      const v = clamp(Math.round(elev[k]), 0, 65535), d = v - prev;
      prev = v;
      if (!d) { level++; continue; }
      flush();
      if (d >= -6 && d <= 6) nib.push(d + 6);
      else if (d >= -128 && d <= 127) nib.push(14, (d + 128) >> 4, (d + 128) & 15);
      else nib.push(15, v >> 12, (v >> 8) & 15, (v >> 4) & 15, v & 15);
    }
    flush();
    if (nib.length % 2) nib.push(0); // (a last half byte to fill the byte: it is not read)
    const u = new Uint8Array(nib.length / 2);
    for (let i = 0; i < u.length; i++) u[i] = nib[2 * i] << 4 | nib[2 * i + 1];
    return b64(u);
  }
  // The heights of n cells from a file, or null if they are not what packElev writes.
  function unpackElev(str, n) {
    let u;
    try { u = unb64(str); } catch (e) { return null; }
    const out = new Float32Array(n), count = u.length * 2, at = i => (i & 1 ? u[i >> 1] & 15 : u[i >> 1] >> 4);
    let i = 0, k = 0, prev = 0;
    while (k < n) {
      if (i >= count) return null;
      const c = at(i++);
      if (c === 13) {
        let run = 3, mul = 1, b;
        do { if (i >= count || mul > 2 ** 21) return null; b = at(i++); run += (b & 7) * mul; mul *= 8; } while (b & 8);
        if (k + run > n) return null;
        out.fill(prev, k, k + run); k += run;
        continue;
      }
      if (c <= 12) prev += c - 6;
      else if (i + (c === 14 ? 2 : 4) > count) return null;
      else if (c === 14) { prev += (at(i) << 4 | at(i + 1)) - 128; i += 2; }
      else { prev = at(i) << 12 | at(i + 1) << 8 | at(i + 2) << 4 | at(i + 3); i += 4; }
      if (prev < 0) return null;
      out[k++] = prev;
    }
    return count - i <= 1 ? out : null;
  }
  function serialize() {
    return JSON.stringify({
      app: 'mapster', version: FILE_VERSION, saved: new Date().toISOString(), W: S.W, H: S.H, cell: S.cell, land: b64(S.land), ter: b64(S.ter), bio: b64(S.bio), elev: packElev(S.elev),
      cities: S.cities, landmarks: S.landmarks, roads: S.roads, rivers: S.rivers, labels: S.labels, borders: S.borders, regions: S.regions, settings: S.settings, nextId: S.nextId,
      lodes: Array.isArray(S.lodes) ? S.lodes : undefined,
      // (the painted riches, by channel: { cell: figure }: T040)
      paint: S.paint || undefined,
    });
  }

  // The map in a parsed world file, as a new state. Throws, with a message for the user, if it isn't one.
  function readWorld(o) {
    if (!o || typeof o !== 'object' || o.app !== 'mapster') throw new Error('it is not a Mapster world file');
    const { W, H } = o;
    if (!Number.isInteger(W) || !Number.isInteger(H) || W < 100 || H < 100 || (o.cell != null && o.cell !== CELL)) throw new Error('its map data is damaged');
    if (W > WORLD_MAX.side || H > WORLD_MAX.side || Math.ceil(W / CELL) * Math.ceil(H / CELL) > WORLD_MAX.cells) throw new Error('its map is too large for this version of Mapster');
    const s = newState(W, H), N = s.gw * s.gh;
    const grid = (v, into) => {
      let u = null;
      if (typeof v === 'string' && v.length < N * 1.4 + 64) try { u = unb64(v); } catch (e) { /* not base64 */ }
      if (!u || u.length !== N) throw new Error('its map data is damaged');
      into.set(u);
    };
    grid(o.land, s.land); grid(o.ter, s.ter);
    if (o.bio != null) grid(o.bio, s.bio);
    if (o.elev != null) {
      const e = typeof o.elev === 'string' && o.elev.length <= N * 4 + 64 ? unpackElev(o.elev, N) : null;
      if (!e) throw new Error('its map data is damaged');
      for (let k = 0; k < N; k++) s.elev[k] = s.land[k] >= 128 ? Math.min(e[k], MAX_ELEV) : 0;
    }
    // Maps from before biomes had their own layer stored them as terrain 7-13: old id -> [biome, terrain].
    const OLD = { 7: [1, 1], 8: [2, 0], 9: [3, 0], 10: [4, 1], 11: [5, 0], 12: [6, 0], 13: [7, 3] };
    for (let k = 0; k < N; k++) {
      if (s.ter[k] >= 7) { const m = OLD[s.ter[k]] || [0, 0]; s.bio[k] = m[0]; s.ter[k] = m[1]; }
      if (s.bio[k] > 7) s.bio[k] = 0;
    }

    const num = (v, d, lo = -Infinity, hi = Infinity) => (typeof v === 'number' && isFinite(v) ? clamp(v, lo, hi) : d);
    const str = (v, max, d = '') => (typeof v === 'string' ? v.slice(0, max) : d);
    const pick = (v, list, d) => (list.includes(v) ? v : d);
    const flag = (v, d) => (typeof v === 'boolean' ? v : d);
    const ref = v => (Number.isInteger(v) && v > 0 && v < 2 ** 31 ? v : null); // the id of another object
    // A point on the map or not far off it (things can be dragged past the edge).
    const far = Math.max(W, H), px = v => r1(num(v, 0, -far, W + far)), py = v => r1(num(v, 0, -far, H + far));
    const line = v => {
      if (!Array.isArray(v) || v.length < 4 || v.some(q => typeof q !== 'number' || !isFinite(q))) return null;
      const p = [];
      for (let i = 0; i + 1 < v.length; i += 2) p.push(px(v[i]), py(v[i + 1]));
      return p;
    };
    const list = k => (Array.isArray(o[k]) ? o[k].filter(q => q && typeof q === 'object') : []);
    const src = { cities: list('cities'), landmarks: list('landmarks'), roads: list('roads'), rivers: list('rivers'), labels: list('labels'), borders: list('borders'), regions: list('regions') };
    // Ids are kept (objects refer to each other by them); a missing or repeated one is replaced.
    let next = ref(o.nextId) || 1;
    for (const k in src) for (const q of src[k]) if (ref(q.id) >= next) next = q.id + 1;
    const ids = () => { const seen = new Set(); return q => { let id = ref(q.id); if (!id || seen.has(id)) id = next++; seen.add(id); return id; }; };
    const each = (k, make) => { const id = ids(); return src[k].map(q => make(q, id)).filter(Boolean); };

    const CLS = Settlements.CLASSES.map(c => c[0]), STYLE = ['auto', ...Settlements.STYLES.map(c => c[0])];
    s.cities = each('cities', (q, id) => {
      if (typeof q.x !== 'number' || typeof q.y !== 'number') return null;
      const c = { id: id(q), x: px(q.x), y: py(q.y), stage: q.stage, seed: num(q.seed, 0) >>> 0, style: pick(q.style, STYLE, 'auto'),
        harbor: pick(q.harbor, ['auto', 'yes', 'no'], 'auto'), name: str(q.name, 80), labelPos: pick(q.labelPos, ['below', 'above', 'left', 'right', 'none'], 'below') };
      if (CLS.includes(q.cls)) c.cls = q.cls; else c.type = str(q.type, 20); // older saves: {type: 'castle'}
      if (q.living === 'none' || Object.prototype.hasOwnProperty.call(Economy.LIVING, q.living)) c.living = q.living; // what it was set to live on (since version 10)
      if (c.living === 'none' && Object.prototype.hasOwnProperty.call(Economy.LIVING, q.was)) c.was = q.was; // what it was set to before it kept to itself (since version 13)
      if (q.rich > 0) c.rich = num(q.rich, 1, 0.1, 3); // how rich its soil or its ore was set to be (since version 11)
      // The buildings chosen for it by hand (since version 13): none, where it builds for itself. Only the words are
      // checked here: what its kind, its stage and its people let it have is asked each time the list is used.
      // (Every building the panel lets a list name, those built by hand only among them (Economy.HAND_KEYS), and all the
      // trade reads of an entry (Economy.fit): its level and number, rounded as the trade rounds them, the specialty of
      // workshops or of a repair shop (s), how a smokehouse preserves (m), and of a processor the place had planned for
      // itself and kept so when it was taken over by hand, that mark, its work and whether it was for its tavern's board
      // (plan, d, board). Each entry stands as written, two of one building and level too, and a list may name every
      // building at each of its levels: T053.R01)
      if (Array.isArray(q.buildings)) {
        const B = Economy.BUILDINGS, mark = v => v === 1 || v === true;
        // (P006: and fields set to grow dye plants, kept whatever the switch; and the specialties as they are with the switch prepared on
        // and off together, so that a world saved with either opens with what it said)
        const SAID = { workshops: { s: [...new Set(['wares', 'wood', 'script', 'clay', 'gems'].concat(Object.keys(Economy.SPECIAL), Object.keys(Economy.SPECIAL_OFF)))] }, repairs: { s: ['engines'] }, smokehouse: { m: Object.keys(Economy.PRESERVE) }, fields: { m: ['dye'] } };
        c.buildings = q.buildings.slice(0, 5 * Object.keys(B).length)
          .filter(b => b && typeof b === 'object' && typeof b.k === 'string' && Object.prototype.hasOwnProperty.call(B, b.k) && (['land', 'craft'].includes(B[b.k].group) || b.k === 'guild' || b.k === 'tavern' || Economy.HAND_KEYS.includes(b.k)))
          .map(b => {
            const e = { k: b.k }, said = SAID[b.k] || {};
            if (b.lv > 0) e.lv = Math.round(num(b.lv, 1, 1, 5));
            if (b.n > 0) e.n = Math.round(num(b.n, 1, 1, 40));
            for (const f in said) if (said[f].includes(b[f])) e[f] = b[f];
            if (mark(b.plan)) { e.plan = 1; if (num(b.d, 0) > 0) e.d = b.d; if (mark(b.board)) e.board = 1; } else if (num(b.d, 0) > 0 && B[b.k].group === 'craft') e.d = b.d; // (P011.R01: a craft fixed as it stood)
            return e;
          });
        // (B1's review: and the mark of a list as a takeover made it, took, see the takeover; the trade asks whether the list still is so)
        if (typeof q.took === 'string' && q.took.length <= 100000) c.took = q.took;
      }
      Settlements.migrate(c);
      if (!CLS.includes(c.cls)) { c.cls = 'village'; c.stage = 2; }
      return c;
    });
    // Landmarks (since version 9): a kind, the place it is drawn for ('auto': the one it stands in), a size and a name.
    const POS = ['below', 'above', 'left', 'right', 'none'];
    s.landmarks = each('landmarks', (q, id) => {
      if (typeof q.x !== 'number' || typeof q.y !== 'number' || !Landmarks.isKind(q.kind)) return null;
      return Landmarks.migrate({ id: id(q), x: px(q.x), y: py(q.y), kind: q.kind, variant: Landmarks.isPlace(q.variant) ? q.variant : 'auto', size: num(q.size, 1, 0.6, 2), seed: num(q.seed, 0) >>> 0,
        name: str(q.name, 80), labelPos: pick(q.labelPos, POS, 'below') });
    });
    const town = new Set(s.cities.map(c => c.id)), cityRef = v => (town.has(v) ? v : null);
    s.roads = each('roads', (q, id) => {
      const pts = line(q.pts);
      const size = clamp(Math.round(num(q.size, 0) || (q.style === 'trail' ? 2 : 3)), 1, 5); // older saves: style 'trail' / 'road'
      return pts && { id: id(q), a: cityRef(q.a), b: cityRef(q.b), pts, style: q.style === 'sea' ? 'sea' : 'road', size, smart: !!q.smart, tunnel: !!q.tunnel };
    });
    s.rivers = each('rivers', (q, id) => {
      const pts = line(q.pts), r = pts && { id: id(q), pts, width: num(q.width, 4, 0.3, 20) };
      if (r && typeof q.name === 'string' && q.name) r.name = q.name.slice(0, 80);
      return r;
    });
    s.borders = each('borders', (q, id) => { const pts = line(q.pts); return pts && { id: id(q), pts, kind: q.kind === 'province' ? 'province' : 'realm' }; });
    const CULTURE = Names.CULTURES.map(c => c[0]), ALIGN = Names.ALIGNS.map(c => c[0]), ADV = Names.ADVANCES.map(c => c[0]);
    s.regions = each('regions', (q, id) => {
      if (typeof q.x !== 'number' || typeof q.y !== 'number') return null;
      const r = { id: id(q), level: q.level === 'province' ? 'province' : 'nation', x: px(q.x), y: py(q.y), area: num(q.area, 0, 0), name: str(q.name, 120) };
      if (r.level === 'nation') {
        r.culture = pick(q.culture, CULTURE, 'heartland'); r.capital = cityRef(q.capital); r.seat = cityRef(q.seat);
        // Its culture follows its land, or is the one chosen for it. Files from before version 4 say only what the
        // culture was: it is kept if the land would not have given it ('old', settled by followLand).
        if (q.keepCulture === true) r.keepCulture = true; else if (!(o.version >= 4)) r.keepCulture = 'old';
        if (q.fixCulture === true) r.fixCulture = true;
        if (typeof q.borderColor === 'string' && /^#[0-9a-f]{6}$/i.test(q.borderColor)) r.borderColor = q.borderColor;
      } else if (q.fixCulture === true && CULTURE.includes(q.culture)) { r.fixCulture = true; r.culture = q.culture; } // a province fixed with the culture it had
      // The alignment and the advancement of its people (a nation's, a province's): found for it, or kept as chosen
      // (see settlePeoples).
      if (ALIGN.includes(q.align)) { r.align = q.align; if (q.keepAlign === true) r.keepAlign = true; }
      if (ADV.includes(q.adv)) { r.adv = q.adv; if (q.keepAdv === true) r.keepAdv = true; }
      // The policies of a nation, at home and abroad: those of its people, or kept as chosen (see followPeople).
      if (r.level === 'nation') {
        if (Polity.DOMESTIC[q.domestic]) { r.domestic = q.domestic; if (q.keepDomestic === true) r.keepDomestic = true; }
        if (Polity.FOREIGN[q.foreign]) { r.foreign = q.foreign; if (q.keepForeign === true) r.keepForeign = true; }
      }
      if (q.noLabel) r.noLabel = true;
      return r;
    });
    // The lodes its ore lies in (a map made since Mapster had them; see riches). One may lie past the right or the
    // bottom edge, in the last square of thrownLodes.
    if (Array.isArray(o.lodes)) s.lodes = o.lodes.slice(0, 400).filter(L => L && [L.x, L.y, L.r, L.rich].every(v => typeof v === 'number' && isFinite(v)) && L.x >= 0 && L.y >= 0 && L.x <= W + LODE.grid && L.y <= H + LODE.grid)
      .map(L => ({ x: L.x, y: L.y, r: clamp(L.r, 8, 200), rich: clamp(L.rich, 0.05, 8) }));
    // (the painted riches, T040: of the four channels, cells of the map with a figure from 0 to PAINT.max)
    s.paint = null;
    if (o.paint && typeof o.paint === 'object') {
      const N = s.gw * s.gh, p = {};
      for (const ch of PAINT.channels) {
        const q = o.paint[ch], c = {};
        if (q && typeof q === 'object') for (const k in q) { const i = +k, v = q[k]; if (Number.isInteger(i) && i >= 0 && i < N && typeof v === 'number' && isFinite(v)) c[i] = clamp(v, 0, PAINT.max); }
        if (Object.keys(c).length) p[ch] = c;
      }
      if (Object.keys(p).length) s.paint = p;
    }
    const realm = new Set(s.regions.map(r => r.id)), stream = new Set(s.rivers.map(r => r.id)), named = new Set();
    s.labels = each('labels', (q, id) => {
      if (typeof q.x !== 'number' || typeof q.y !== 'number') return null;
      const L = { id: id(q), x: px(q.x), y: py(q.y), text: str(q.text, 120), style: pick(q.style, ['region', 'province', 'sea', 'feature'], 'region'),
        size: num(q.size, 16, 4, 200), angle: num(q.angle, 0, -180, 180), curve: num(q.curve, 0, -100, 100) };
      if (realm.has(q.region)) L.region = q.region;
      // What it names, where that is not told by where it lies: a river (its name lies along it), a part of the coast.
      else if (stream.has(q.river) && !named.has(q.river)) { L.river = q.river; L.kind = 'river'; named.add(q.river); }
      else if (GEO_KINDS.includes(q.kind) && q.kind !== 'river') L.kind = q.kind;
      if (typeof q.glow === 'boolean') L.glow = q.glow;
      return L;
    });
    s.nextId = next;

    const t = o.settings && typeof o.settings === 'object' ? o.settings : {}, d = s.settings, corner = ['br', 'bl', 'tr', 'tl'];
    s.settings = {
      theme: typeof t.theme === 'string' && Object.prototype.hasOwnProperty.call(Themes, t.theme) ? t.theme : d.theme, title: str(t.title, 120),
      border: flag(t.border, d.border), compass: flag(t.compass, d.compass), compassPos: pick(t.compassPos, corner, d.compassPos), plains: flag(t.plains, d.plains),
      seed: num(t.seed, d.seed) >>> 0, cityScale: num(t.cityScale, d.cityScale, 0.6, 2.5),
      // A map from before maps had a scale: one kilometre to the map unit.
      kmPerUnit: t.kmPerUnit > 0 ? num(t.kmPerUnit, d.kmPerUnit, KM.min / WORLD_MAX.side, KM.max / 100) : d.kmPerUnit,
      scaleBar: flag(t.scaleBar, d.scaleBar), scalePos: pick(t.scalePos, corner, d.scalePos), relief: flag(t.relief, d.relief),
      // A map from before symbols followed the scale keeps them at their usual size.
      symScale: t.symScale === 'auto' ? 'auto' : num(t.symScale, 1, 0.5, 4),
      sizes: Object.fromEntries(SIZE_SORTS.map(([k]) => [k, num((t.sizes || {})[k], 1, Settlements.SIZES.min, Settlements.SIZES.max)])),
      haul: num(t.haul, 1, 0.5, 2),
      // (A map from before its ore lay in lodes keeps it in sweeps, as it was made.)
      earth: num(t.earth, 1, 0.4, 2.5), plenty: num(t.plenty, 1, 0.4, 2.5), lodes: t.lodes === true,
      // (the definition of its riches it was made with: a map from before T039 was made with the first, T039)
      riches: Math.round(num(t.riches, 1, 1, RICHES.v)),
    };
    // A map from before maps had heights: its land gets the heights its coasts suggest (and, once it is the map
    // in use, its rivers cut their valleys into them: uncut).
    if (o.elev == null) { Gen.elevate(s); s.uncut = true; }
    return s;
  }
  // Makes a state the current map.
  function useWorld(s) {
    S = s;
    makeAux();
    if (S.uncut) { delete S.uncut; carveRivers(S.rivers); }
    undo = []; redo = []; gridCopy = {}; updateUndoButtons();
    sel = null; roadFrom = null; frameView = null;
    touched(); fitView(); renderPanel();
  }
  const loadData = o => useWorld(readWorld(o));
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { try { localStorage.setItem(SAVE_KEY, serialize()); } catch (e) { /* storage unavailable */ } }, 1200);
  }
  function fileBase() {
    return (S.settings.title || 'fantasy-map').trim().replace(/[^\w\- ]+/g, '').replace(/\s+/g, '-').toLowerCase() || 'fantasy-map';
  }
  // (the report's name: its file's, and its window's title, which a PDF saved from it is offered (V015). As fileBase, but keeping
  // every letter, mark and figure of any script, so that a title in another script reaches the name whole ("keeps every name in any
  // script"): the review of B29, V015-F1. An ASCII title gives fileBase's very name; the map's other files keep fileBase's)
  function reportBase() {
    return ((S.settings.title || 'fantasy-map').normalize('NFC').trim().replace(/[^\p{L}\p{M}\p{N}_\- ]+/gu, '').replace(/\s+/g, '-').toLowerCase() || 'fantasy-map') + '-report';
  }
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const worldBlob = () => new Blob([serialize()], { type: 'application/json' });
  const worldName = () => fileBase() + '.mapster.json';
  function saveFile() {
    download(worldBlob(), worldName());
    toast('World file saved to your downloads');
  }

  // Importing replaces the current map, so the file is read and checked first, then shown to be confirmed.
  let pendingWorld = null;
  async function importFile(f) {
    if (!f) return;
    try {
      if (f.size > WORLD_MAX.bytes) throw new Error('it is far too big to be a world file');
      let o, s;
      try { o = JSON.parse(await f.text()); } catch (e) { throw new Error('it is not a Mapster world file'); }
      try { s = readWorld(o); } catch (e) { throw o && o.app === 'mapster' && o.version > FILE_VERSION ? new Error('it was made with a newer version of Mapster') : e; }
      const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`, when = new Date(typeof o.saved === 'string' ? o.saved : NaN);
      $('#impName').textContent = s.settings.title.trim() || f.name.replace(/(\.mapster)?\.json$/i, '');
      $('#impInfo').textContent = [mapKm(s), count(s.cities.length, 'settlement'), count(s.landmarks.length, 'landmark'), count(s.regions.filter(r => r.level === 'nation').length, 'nation'),
        count(s.roads.length, 'road'), count(s.rivers.length, 'river')].join(' · ') + (isNaN(when) ? '' : ` · saved on ${when.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`);
      $('#impNewer').hidden = !(o.version > FILE_VERSION);
      pendingWorld = s;
      if (!$('#dlgImport').open) $('#dlgImport').showModal();
    } catch (err) { toast(`Could not import “${f.name}” — ${err.message}`); }
  }

  // ---------- export ----------
  const PAPER = { A5: [148, 210], A4: [210, 297], A3: [297, 420], A2: [420, 594], A1: [594, 841], A0: [841, 1189], Letter: [215.9, 279.4], Legal: [215.9, 355.6], Tabloid: [279.4, 431.8] };
  const MAX_SIDE = 16384, MAX_AREA = 120e6;
  let expFmt = 'png';
  // The scale of a print on which the map is mm wide, as "1 : 5,000,000".
  const printScale = mm => 'scale 1 : ' + fmtNum(+(S.W * S.settings.kmPerUnit * 1e6 / mm).toPrecision(2));

  function pdfPlan() {
    let [pw, ph] = PAPER[$('#expPaper').value];
    const o = $('#expOrient').value, land = o === 'landscape' || (o === 'auto' && S.W > S.H);
    if (land) [pw, ph] = [ph, pw];
    const m = clamp(+$('#expMargin').value || 0, 0, Math.min(pw, ph) / 3);
    const aw = pw - 2 * m, ah = ph - 2 * m, sc = Math.min(aw / S.W, ah / S.H);
    const bw = S.W * sc, bh = S.H * sc;
    let dpi = +$('#expDpi').value, px = Math.round(bw / 25.4 * dpi), py = Math.round(bh / 25.4 * dpi);
    const f = Math.min(1, MAX_SIDE / Math.max(px, py), Math.sqrt(MAX_AREA / (px * py)));
    if (f < 1) { px = Math.floor(px * f); py = Math.floor(py * f); dpi = Math.floor(dpi * f); }
    return { pw, ph, bw, bh, x: (pw - bw) / 2, y: (ph - bh) / 2, px, py, dpi };
  }
  // Poster split into overlapping sheets for a home printer. Picks the sheet orientation that needs fewer pages.
  function tilePlan() {
    const size = $('#tileSize').value;
    let mapW, mapH;
    if (size === 'custom') { mapW = clamp(+$('#tileCustom').value || 100, 20, 400) * 10; mapH = mapW * S.H / S.W; }
    else {
      let [pw, ph] = PAPER[size];
      if (S.W > S.H) [pw, ph] = [ph, pw];
      const sc = Math.min(pw / S.W, ph / S.H);
      mapW = S.W * sc; mapH = S.H * sc;
    }
    const [sw0, sh0] = PAPER[$('#tileSheet').value], margin = 8, ov = clamp(+$('#tileOverlap').value || 0, 0, 30);
    let best = null;
    for (const land of [false, true]) {
      const sw = land ? sh0 : sw0, sh = land ? sw0 : sh0, pw = sw - 2 * margin, ph = sh - 2 * margin - 6;
      const stepX = pw - ov, stepY = ph - ov;
      const cols = Math.max(1, Math.ceil((mapW - ov) / stepX)), rows = Math.max(1, Math.ceil((mapH - ov) / stepY));
      if (!best || cols * rows < best.cols * best.rows) best = { sw, sh, pw, ph, stepX, stepY, cols, rows, land };
    }
    return Object.assign(best, { mapW, mapH, margin, ov, dpi: +$('#tileDpi').value, sheet: $('#tileSheet').value });
  }

  async function exportTiles(status) {
    const t = tilePlan(), pt = 72 / 25.4, pxmm = t.dpi / 25.4, mmPerW = t.mapW / S.W, O = PDF.ops;
    if (isDirty() || (G && G.echoStale)) { G = Build.rebuild(S, pal(), null); dirty = { land: false, ter: false, obj: false }; }
    const jpeg = async cv => new Uint8Array(await (await toBlob(cv, 'image/jpeg', 0.92)).arrayBuffer());
    const pages = [], total = t.cols * t.rows, sheetName = (r, c) => `${String.fromCharCode(65 + r)}${c + 1}`;
    if ($('#tileGuide').checked) {
      const [gsw, gsh] = (t.mapW > t.mapH) === (t.sw > t.sh) ? [t.sw, t.sh] : [t.sh, t.sw];
      const aw = gsw - 2 * t.margin, ah = gsh - 2 * t.margin - 26, sc = Math.min(aw / t.mapW, ah / t.mapH);
      const gw = t.mapW * sc, gh = t.mapH * sc, gpx = 150 / 25.4;
      const cv = document.createElement('canvas');
      cv.width = Math.round(gw * gpx); cv.height = Math.round(gh * gpx);
      const c = cv.getContext('2d'), k = cv.width / S.W;
      Render.draw(c, S, G, { k, x: 0, y: 0 }, { politicalBorders: politicalBorders() });
      c.setTransform(k, 0, 0, k, 0, 0);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let r = 0; r < t.rows; r++) for (let cc = 0; cc < t.cols; cc++) {
        const x0 = cc * t.stepX / mmPerW, y0 = r * t.stepY / mmPerW, w = t.pw / mmPerW, h = t.ph / mmPerW;
        c.strokeStyle = 'rgba(170,30,30,0.9)'; c.lineWidth = 2.2 / k; c.setLineDash([]);
        c.strokeRect(x0 + 3 / k, y0 + 3 / k, Math.min(w, S.W - x0) - 6 / k, Math.min(h, S.H - y0) - 6 / k);
        const fs = Math.min(w, h) * 0.16;
        c.font = `600 ${fs}px sans-serif`;
        c.fillStyle = 'rgba(255,255,255,0.75)';
        c.fillRect(x0 + Math.min(w, S.W - x0) / 2 - fs, y0 + Math.min(h, S.H - y0) / 2 - fs * 0.7, fs * 2, fs * 1.4);
        c.fillStyle = 'rgba(170,30,30,1)';
        c.fillText(sheetName(r, cc), x0 + Math.min(w, S.W - x0) / 2, y0 + Math.min(h, S.H - y0) / 2);
      }
      const top = gsh - t.margin;
      pages.push({
        w: gsw * pt, h: gsh * pt, jpeg: await jpeg(cv), imgW: cv.width, imgH: cv.height,
        box: { x: (gsw - gw) / 2 * pt, y: (top - 24 - gh) * pt, w: gw * pt, h: gh * pt },
        extra: O.text(t.margin * pt, (top - 6) * pt, 15, `Assembly guide - ${S.settings.title || 'Fantasy map'}`, 0.1) +
          O.text(t.margin * pt, (top - 12) * pt, 9, `${total} ${t.sheet} sheets (${t.cols} across x ${t.rows} down, ${t.land ? 'landscape' : 'portrait'}) - finished poster ${(t.mapW / 10).toFixed(1)} x ${(t.mapH / 10).toFixed(1)} cm - ${t.ov} mm glue overlap`, 0.2) +
          O.text(t.margin * pt, (top - 17) * pt, 8, '1. Print every sheet at 100% / "actual size" (turn off fit to page).  2. Trim each sheet along its dashed line(s).', 0.3) +
          O.text(t.margin * pt, (top - 21) * pt, 8, '3. Lay the sheets out as shown, slide each trimmed edge over its neighbour until the picture lines up, then glue or tape.', 0.3),
      });
    }
    let n = 0;
    for (let r = 0; r < t.rows; r++) for (let cc = 0; cc < t.cols; cc++) {
      status.textContent = `Rendering sheet ${++n} of ${total}…`;
      await new Promise(res => setTimeout(res, 10));
      const W = Math.round(t.pw * pxmm), H = Math.round(t.ph * pxmm);
      const cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, H);
      const wx = cc * t.stepX / mmPerW, wy = r * t.stepY / mmPerW;
      Render.draw(c, S, G, { k: mmPerW * pxmm, x: -cc * t.stepX * pxmm, y: -r * t.stepY * pxmm }, { rect: { x0: wx, y0: wy, x1: wx + t.pw / mmPerW, y1: wy + t.ph / mmPerW }, politicalBorders: politicalBorders() });
      const L = t.margin, T = t.sh - t.margin, B = T - t.ph, R = L + t.pw, ov = t.ov;
      const cut = { dash: [4, 3], gray: 0.15, width: 0.7 }, tick = { gray: 0.3, width: 0.5 };
      let ex = '';
      if (cc > 0 && ov) ex += O.line((L + ov) * pt, B * pt, (L + ov) * pt, T * pt, cut) + O.text((L + ov + 1) * pt, (T + 1.5) * pt, 6, 'cut here');
      if (r > 0 && ov) ex += O.line(L * pt, (T - ov) * pt, R * pt, (T - ov) * pt, cut) + O.text((R + 1) * pt, (T - ov - 1) * pt, 6, 'cut');
      if (cc < t.cols - 1 && ov) ex += O.line((R - ov) * pt, (T + 1) * pt, (R - ov) * pt, (T + 4) * pt, tick) + O.line((R - ov) * pt, (B - 1) * pt, (R - ov) * pt, (B - 4) * pt, tick);
      if (r < t.rows - 1 && ov) ex += O.line((L - 1) * pt, (B + ov) * pt, (L - 4) * pt, (B + ov) * pt, tick) + O.line((R + 1) * pt, (B + ov) * pt, (R + 4) * pt, (B + ov) * pt, tick);
      ex += O.text(L * pt, (B - 5) * pt, 7, `Sheet ${sheetName(r, cc)}  (row ${r + 1} of ${t.rows}, column ${cc + 1} of ${t.cols})  -  trim the dashed edge, overlap it onto the neighbouring sheet and glue. Ticks mark where the next sheet's edge goes.`);
      pages.push({ w: t.sw * pt, h: t.sh * pt, jpeg: await jpeg(cv), imgW: W, imgH: H, box: { x: L * pt, y: B * pt, w: t.pw * pt, h: t.ph * pt }, extra: ex });
    }
    download(PDF.makePages(pages, S.settings.title), `${fileBase()}-poster-${t.cols}x${t.rows}-${t.sheet}.pdf`);
  }

  function updateExportInfo() {
    $('#expPng').hidden = expFmt !== 'png';
    $('#expPdf').hidden = expFmt !== 'pdf';
    $('#expTile').hidden = expFmt !== 'tile';
    $('#expWorld').hidden = expFmt !== 'world';
    $('#expReport').hidden = expFmt !== 'report';
    $('#expGo').disabled = false;
    if (expFmt === 'report') renderReportPicker();
    $('#tileCustomWrap').hidden = $('#tileSize').value !== 'custom';
    const tp = tilePlan();
    $('#expTileInfo').textContent = `${tp.cols} × ${tp.rows} = ${tp.cols * tp.rows} ${tp.sheet} sheets (${tp.land ? 'landscape' : 'portrait'})${$('#tileGuide').checked ? ' + guide page' : ''} · finished poster ${(tp.mapW / 10).toFixed(1)} × ${(tp.mapH / 10).toFixed(1)} cm · ${printScale(tp.mapW)}`;
    const w = clamp(Math.round(+$('#expW').value || 0), 256, MAX_SIDE), h = Math.round(w * S.H / S.W);
    const tooBig = w * h > MAX_AREA || h > MAX_SIDE;
    $('#expPngInfo').textContent = `${w} × ${h} px` + (tooBig ? ' — too large for the browser, please choose a smaller width' : ` · prints at ${(w / 300 * 2.54).toFixed(1)} × ${(h / 300 * 2.54).toFixed(1)} cm at 300 dpi (${printScale(w / 300 * 25.4)})`);
    const p = pdfPlan();
    $('#expPdfInfo').textContent = `Map area ${Math.round(p.bw)} × ${Math.round(p.bh)} mm on a ${Math.round(p.pw)} × ${Math.round(p.ph)} mm page · ${printScale(p.bw)} · ${p.px} × ${p.py} px at ${p.dpi} dpi`;
    if (expFmt === 'world') {
      const kb = worldBlob().size / 1024;
      $('#expWorldInfo').textContent = `${worldName()} · ${kb >= 1000 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB'} · ${mapKm()} · ${S.cities.length} settlements`;
    }
  }

  // ---------- the report's picker (ticket T044) ----------
  // The choices of a politics and economy report in the Export dialog: what it covers, what it says, its totals and
  // whether what is left out is omitted completely; kept in RS while the dialog is closed and opened again (for the
  // map in use: another map begins with everything chosen). off: the ids of entries left out. A parent's checkbox
  // sets all it holds; a child may be chosen without its parent (the parent then has no section of its own, and its
  // box shows a part chosen). The preview is the report's own model (Report.model, T043) of what is chosen.
  const RS = { of: null, off: new Set(), types: { nation: true, province: true, settlement: true, landmark: true }, cats: {}, detail: 'summary', totals: 'selected', omitExcluded: false };
  const RCAT = [['identity', 'Names'], ['geography', 'Where each lies'], ['culture', 'Culture and advancement'], ['policies', 'Policies'], ['population', 'Hands'], ['kind', 'Kind and stage'],
    ['production', 'Production and needs'], ['trade', 'Trade and partners'], ['landmark', 'Landmarks: kind and surroundings'], ['aptitudes', 'Aptitudes'], ['relations', 'Relations'], ['buildings', 'Buildings'],
    ['chains', 'Production chains'], ['terrain', 'Land and resources'], ['reserves', 'Reserve ideals']];
  const RTYPE = [['nation', 'Nations'], ['province', 'Provinces'], ['settlement', 'Settlements'], ['landmark', 'Landmarks']];
  function reportTree() {
    const R = new Map(), node = id => R.get(id) || R.set(id, { prov: [], places: [], marks: [] }).get(id);
    const nations = S.regions.filter(r => r.level === 'nation'), provinces = S.regions.filter(r => r.level === 'province');
    for (const n of nations) node(n.id);
    const loose = { prov: [], places: [], marks: [] };
    for (const p of provinces) { const n = regionsAt(p.x, p.y).nation; (n ? node(n.id) : loose).prov.push(p); node(p.id); }
    const put = (o, key) => { const r = regionsAt(o.x, o.y); (r.province ? node(r.province.id) : r.nation ? node(r.nation.id) : loose)[key].push(o); };
    for (const c of S.cities) put(c, 'places');
    for (const m of S.landmarks) put(m, 'marks');
    return { nations, R, loose };
  }
  // (every entry a parent holds, itself among them)
  function heldBy(T, o) { const H = T.R.get(o.id), out = [o.id]; if (H) { for (const p of H.prov) out.push(...heldBy(T, p)); for (const c of H.places) out.push(c.id); for (const m of H.marks) out.push(m.id); } return out; }
  // How the report looks and prints (ticket V016): kept in RS.look beside the other choices, while the dialog is closed and
  // opened again and when another map is opened (only the entries left out start afresh there). An RS without a look, or
  // with a field it does not know, opens with the defaults: every field is read through its default, never assumed. Each
  // default is the page as Report.html(M, { style: 'graphic' }) writes it, so that the choices at their defaults write the
  // very page the print checks print. compact: 'rule' (cards, or a table where a place's cards would spill over a page:
  // Report.CARDS_PAGE), 'cards' or 'table'; breaks: 'rule' (as graphic() has it) or the level a new page starts at; length:
  // 'auto' (shorter where the report holds more than Report.REDUCED_AT places), 'full' or 'reduced'
  const LOOK0 = { style: 'graphic', symbols: true, ink: 'colour', compact: 'rule', heads: 'map', figures: false, paper: 'auto', breaks: 'rule', length: 'auto' };
  const LOOK_OK = { style: ['graphic', 'plain'], symbols: [true, false], ink: ['colour', 'mono'], compact: ['rule', 'cards', 'table'], heads: ['map', 'line'], figures: [false, true], paper: ['auto', 'A4', 'Letter'], breaks: ['rule', 'place', 'province', 'nation', 'none'], length: ['auto', 'full', 'reduced'] };
  function lookOf() { const L = (RS.look && typeof RS.look === 'object') ? RS.look : {}, out = {}; for (const k in LOOK0) out[k] = LOOK_OK[k].includes(L[k]) ? L[k] : LOOK0[k]; return out; }
  function setLook(k, v) { RS.look = Object.assign(lookOf(), { [k]: v }); }
  // What Export makes of the report (ticket V015): 'html', the page as one file (the default, as before V015), or 'pdf', the
  // page laid out by the browser's own print engine in a window of its own and its print dialog opened on it, to save it as
  // a PDF (printReport). Kept in RS.as beside the look, as the look is kept; read through its default, so that an RS without
  // it (as before V015), or with a value it does not know, writes the page as a file
  const asOf = () => (RS.as === 'pdf' ? 'pdf' : 'html');
  // (the options of Report.html the look asks for: none for the plain page; for the graphic page its style and only the
  // options away from their defaults)
  function reportOpts(L) {
    if (L.style !== 'graphic') return undefined;
    const o = { style: 'graphic' };
    if (!L.symbols) o.symbols = false;
    if (L.ink === 'mono') o.ink = 'mono';
    if (L.compact !== 'rule') o.compact = L.compact === 'table';
    if (L.heads === 'line') o.heads = 'line';
    if (L.figures) o.figures = true;
    if (L.paper !== 'auto') o.paper = L.paper;
    if (L.breaks !== 'rule') o.breaks = L.breaks;
    if (L.length !== 'auto') o.detail = L.length;
    return o;
  }
  function reportSelection() {
    if (RS.of !== S) { RS.of = S; RS.off = new Set(); }
    const live = o => !RS.off.has(o.id), ids = l => l.filter(live).map(o => o.id);
    return { types: Object.assign({}, RS.types), nations: ids(S.regions.filter(r => r.level === 'nation')), provinces: ids(S.regions.filter(r => r.level === 'province')), places: ids(S.cities), landmarks: ids(S.landmarks),
      omit: [...RS.off], cats: Object.assign({}, RS.cats), detail: RS.detail, totals: RS.totals, omitExcluded: RS.omitExcluded };
  }
  function renderReportPicker() {
    const box = $('#expReport'), sel = reportSelection(), T = reportTree(), focus = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const redo = () => renderReportPicker();
    box.innerHTML = '';
    box.append(el('p', { class: 'hint' }, 'A report of the nations, provinces, settlements and landmarks you choose, and of what you choose to know of them, as the map and its trade are now. It changes nothing on the map.'));
    // what it covers
    box.append(el('div', { class: 'row sub' }, 'What it covers'));
    const types = el('div', { class: 'rtypes' });
    for (const [t, name] of RTYPE) { const c = el('input', { type: 'checkbox' }); c.checked = RS.types[t]; c.dataset.type = t; c.dataset.key = 'type:' + t; c.addEventListener('change', () => { RS.types[t] = c.checked; redo(); }); types.append(el('label', { class: 'check' }, c, name)); }
    box.append(types);
    const tree = el('div', { class: 'rtree', role: 'group', 'aria-label': 'Entries in the report' });
    const box1 = (o, kind, label, held) => {
      const c = el('input', { type: 'checkbox' }), on = held.filter(id => !RS.off.has(id)).length;
      c.checked = on === held.length; c.indeterminate = on > 0 && on < held.length; c.dataset.id = o.id; c.dataset.kind = kind; c.dataset.key = 'id:' + o.id;
      c.addEventListener('change', () => { const turnOn = !(on === held.length); for (const id of held) { if (turnOn) RS.off.delete(id); else RS.off.add(id); } redo(); });
      return el('label', { class: 'check' }, c, label);
    };
    const leaves = (H, into) => {
      for (const c of H.places) into.append(box1(c, 'settlement', (c.name || 'An unnamed place') + (c.cls === 'ruins' ? ' (ruins)' : ''), [c.id]));
      for (const m of H.marks) into.append(box1(m, 'landmark', (m.name || 'An unnamed landmark') + ' · ' + Landmarks.kindName(m.kind), [m.id]));
    };
    const branch = (o, kind) => {
      const H = T.R.get(o.id), d = el('details', { class: 'rnode' }), inner = el('div', { class: 'rkids' });
      const n = H.places.length + H.marks.length + H.prov.reduce((a, p) => a + T.R.get(p.id).places.length + T.R.get(p.id).marks.length, 0);
      d.append(el('summary', {}, box1(o, kind, `${o.name || (kind === 'nation' ? 'An unnamed nation' : 'An unnamed province')} (${n} entr${n === 1 ? 'y' : 'ies'})`, heldBy(T, o))));
      for (const p of H.prov) inner.append(branch(p, 'province'));
      leaves(H, inner);
      d.append(inner);
      if (RS.open && RS.open.has(o.id)) d.open = true;
      d.addEventListener('toggle', () => { (RS.open || (RS.open = new Set()))[d.open ? 'add' : 'delete'](o.id); });
      return d;
    };
    for (const n of T.nations) tree.append(branch(n, 'nation'));
    if (T.loose.prov.length || T.loose.places.length || T.loose.marks.length) { const nOut = T.loose.places.length + T.loose.marks.length + T.loose.prov.reduce((a, p) => a + T.R.get(p.id).places.length + T.R.get(p.id).marks.length, 0), d = el('details', { class: 'rnode' }, el('summary', {}, `Outside any nation (${nOut} entr${nOut === 1 ? 'y' : 'ies'})`)), inner = el('div', { class: 'rkids' }); for (const p of T.loose.prov) inner.append(branch(p, 'province')); leaves(T.loose, inner); d.append(inner);
      // (kept open as the picker is drawn again, as a nation's branch is: repair T053.R04)
      if (RS.open && RS.open.has('loose')) d.open = true;
      d.addEventListener('toggle', () => { (RS.open || (RS.open = new Set()))[d.open ? 'add' : 'delete']('loose'); });
      tree.append(d); }
    box.append(tree);
    box.append(el('div', { class: 'btnrow' }, el('button', { 'data-key': 'all', onclick: () => { RS.off.clear(); redo(); } }, 'Choose all'), el('button', { 'data-key': 'none', onclick: () => { for (const o of S.regions.concat(S.cities, S.landmarks)) RS.off.add(o.id); redo(); } }, 'Choose none')));
    // what it says
    box.append(el('div', { class: 'row sub' }, 'What it says'));
    box.append(segCtl([['summary', 'A summary'], ['detail', 'Every detail']], RS.detail, v => { RS.detail = v; redo(); }, 'Summary or every detail'));
    const cats = el('div', { class: 'rcats' }), graphicLook = lookOf().style === 'graphic';
    for (const [k, name] of RCAT) {
      // (B29b's review, V021-F6 and B29b-H1: in the graphic style Land and resources counts in a summary too (V021: the land of the nations
      // and provinces; a place's own land in every detail only), so its box stays open there, without "(in detail)"; in the plain style,
      // whose summary gives no land, it is greyed and marked as before)
      const only = !Report.SUMMARY.includes(k) && !(k === 'terrain' && graphicLook), c = el('input', { type: 'checkbox' });
      c.checked = RS.cats[k] !== false; c.disabled = only && RS.detail !== 'detail'; c.dataset.cat = k; c.dataset.key = 'cat:' + k;
      c.addEventListener('change', () => { RS.cats[k] = c.checked; redo(); });
      cats.append(el('label', { class: 'check' + (c.disabled ? ' off' : ''), title: only ? 'Given in a report of every detail' : '' }, c, name + (only ? ' (in detail)' : '')));
    }
    box.append(cats);
    // totals
    box.append(el('div', { class: 'row sub' }, 'Totals'));
    box.append(segCtl([['selected', 'Of what is in the report'], ['territory', 'Also of the whole territory']], RS.totals, v => { RS.totals = v; redo(); }, 'Totals'));
    // how it looks and prints (ticket V016): the graphic style by default, every choice at its default the page as
    // Report.html(M, { style: 'graphic' }) writes it. The plain style has none of the graphic one's choices: they are not
    // drawn while it is chosen, and a line says so. Each choice has a data-key, so that the focus stays on it as the picker
    // is drawn again; the rows of choices are named by their labels (js/helpids.js gives them dlg.export.report.<label>)
    const L = lookOf(), keyed = (s, key, options) => { [...s.children].forEach((b, i) => { b.dataset.key = key + ':' + options[i][0]; }); return s; };
    const lookRow = (label, ctl) => el('div', { class: 'ctl rlook' }, el('div', { class: 'row' }, el('span', {}, label)), ctl);
    box.append(el('div', { class: 'row sub' }, 'How it looks'));
    const STYLES = [['graphic', 'Graphic'], ['plain', 'Plain']];
    box.append(lookRow('Style', keyed(segCtl(STYLES, L.style, v => { setLook('style', v); redo(); }, 'Style'), 'style', STYLES)));
    box.append(el('p', { class: 'hint', 'data-k': 'rstyle' }, 'Graphic: charts, symbols and cards as the Trade window shows them, laid out for print. Plain: tables of words and figures, for a screen reader, an archive or a cheap print.'));
    if (L.style === 'plain') box.append(el('p', { class: 'hint', 'data-k': 'rplain' }, 'The plain page has none of the graphic style’s choices of symbols, colours, buildings, head pictures and print: it prints as the browser lays out its tables.'));
    else {
      const sym = el('input', { type: 'checkbox' });
      sym.checked = L.symbols; sym.dataset.key = 'symbols';
      sym.addEventListener('change', () => { setLook('symbols', sym.checked); redo(); });
      box.append(el('label', { class: 'check' }, sym, 'Symbols of buildings and chains'));
      const INKS = [['colour', 'Colour'], ['mono', 'Black and white']];
      box.append(lookRow('Colours', keyed(segCtl(INKS, L.ink, v => { setLook('ink', v); redo(); }, 'Colours'), 'ink', INKS)));
      // (what Report.CARDS_PAGE counts: a place's building rows, its cards, each a kind of building at its level, as the sheet's
      // own count says "in N kinds"; the words short enough to be read whole in a narrow window)
      const cards = selectCtl('Buildings', L.compact, [['rule', `Cards, or a table for more than ${fmtNum(Report.CARDS_PAGE)} kinds`], ['cards', 'Always cards'], ['table', 'Always a table']], v => { setLook('compact', v); redo(); });
      cards.querySelector('select').dataset.key = 'cards-or-table';
      box.append(cards);
      const HEADS = [['map', 'The map’s drawing'], ['line', 'A symbol of its kind']];
      box.append(lookRow('Head pictures', keyed(segCtl(HEADS, L.heads, v => { setLook('heads', v); redo(); }, 'Head pictures'), 'heads', HEADS)));
      box.append(el('div', { class: 'row sub' }, 'How it prints'));
      const figs = el('input', { type: 'checkbox' });
      figs.checked = L.figures; figs.dataset.key = 'print-figures';
      figs.addEventListener('change', () => { setLook('figures', figs.checked); redo(); });
      box.append(el('label', { class: 'check' }, figs, 'Print the tables of exact figures'));
      const PAPERS = [['auto', 'As the printer is set'], ['A4', 'A4'], ['Letter', 'Letter']];
      box.append(lookRow('Paper', keyed(segCtl(PAPERS, L.paper, v => { setLook('paper', v); redo(); }, 'Paper'), 'paper', PAPERS)));
      // (the print length before the new pages, whose rule follows it: a new page for each place in a full print, not in a
      // shorter one, as graphic() has it)
      const LENGTHS = [['auto', 'As it needs'], ['full', 'Full'], ['reduced', 'Shorter']];
      box.append(lookRow('Print length', keyed(segCtl(LENGTHS, L.length, v => { setLook('length', v); redo(); }, 'Print length'), 'length', LENGTHS)));
      box.append(el('p', { class: 'hint', 'data-k': 'rlength' }, `Shorter prints each place’s sheet on under the one before where more than a third of the page is left, with the gaps halved; nothing is left out. As it needs is shorter only where the report holds more than ${fmtNum(Report.REDUCED_AT)} places, ruins aside.`));
      const pages = selectCtl('Start a new page for', L.breaks, [['rule', 'As the print length needs'], ['place', 'Each nation, province and place'], ['province', 'Each nation and province'], ['nation', 'Each nation'], ['none', 'Nothing: every sheet runs on']], v => { setLook('breaks', v); redo(); });
      pages.querySelector('select').dataset.key = 'new-pages';
      box.append(pages);
      box.append(el('p', { class: 'hint', 'data-k': 'rpages' }, 'As the print length needs: a new page for each nation, province and place in a full print, for each nation and province in a shorter one.'));
    }
    // advanced: complete omission
    const omitBox = el('input', { type: 'checkbox' });
    omitBox.checked = RS.omitExcluded; omitBox.dataset.k = 'omit-all'; omitBox.dataset.key = 'omit-all';
    omitBox.addEventListener('change', () => { RS.omitExcluded = omitBox.checked; redo(); });
    const adv = el('details', { class: 'fold', 'data-k': 'radvanced' }, el('summary', {}, 'Advanced'),
      el('label', { class: 'check' }, omitBox, 'Completely omit excluded entities'),
      el('p', { class: 'hint' }, 'Ordinarily an entry you leave out has no section of its own, but other sections may still name it: a trading partner, a neighbour, the nation a place lies in. With this ticked, nothing in the report names it: what others trade with it is summed as “partners outside report scope”, and whole-territory totals are not given.'));
    if (RS.omitExcluded || RS.advOpen) adv.open = true;
    adv.addEventListener('toggle', () => { RS.advOpen = adv.open; });
    box.append(adv);
    // what Export makes of it (ticket V015), in both styles: the page as one file, or a PDF by the browser's own print dialog;
    // the last choice before Export, under a head of its own, as Totals is (its id dlg.export.report.export-as by its name)
    const AS = [['html', 'A page (HTML file)'], ['pdf', 'A PDF, by your browser’s print dialog']], A = asOf();
    box.append(el('div', { class: 'row sub' }, 'Export as'));
    box.append(keyed(segCtl(AS, A, v => { RS.as = v; redo(); }, 'Export as'), 'as', AS));
    box.append(el('p', { class: 'hint', 'data-k': 'ras' }, 'A page: one HTML file in your downloads, to open in any browser and print. A PDF: the report opens in a window of its own with your browser’s print dialog on it, where you choose Save as PDF as the printer.'));
    // the preview, from the report's own model
    const M = reportModel(sel), c = M.counts, n = M.sections.length, out = [];
    const plural = (k, one, many) => `${fmtNum(k)} ${k === 1 ? one : many}`;
    const left = { nation: 0, province: 0, settlement: 0, landmark: 0 };
    for (const o of S.regions) if (RS.off.has(o.id)) left[o.level === 'nation' ? 'nation' : 'province']++;
    for (const o of S.cities) if (RS.off.has(o.id)) left.settlement++;
    for (const o of S.landmarks) if (RS.off.has(o.id)) left.landmark++;
    const nLeft = left.nation + left.province + left.settlement + left.landmark;
    if (!n) out.push('Nothing is chosen yet: tick at least one nation, province, settlement or landmark, and the kind of entry it is.');
    else {
      out.push(`In the report: ${[plural(c.nation, 'nation', 'nations'), plural(c.province, 'province', 'provinces'), plural(c.settlement, 'settlement', 'settlements'), plural(c.landmark, 'landmark', 'landmarks')].join(', ')}, a section each (${plural(n, 'section', 'sections')}).`);
      out.push(`${M.mode.detail === 'detail' ? 'Every detail' : 'A summary'} of ${plural(M.cats.length, 'kind', 'kinds')} of information.`);
      if (nLeft) out.push(`Left out: ${plural(nLeft, 'entry', 'entries')}, ${RS.omitExcluded ? 'named nowhere in the report' : 'named where other sections mention them'}.`);
      out.push(RS.totals === 'territory' ? (RS.omitExcluded ? 'Whole-territory totals are not given while entries left out are omitted completely: only totals of what is in the report.' : 'Totals of what is in the report, and of the whole territory.') : 'Totals of what is in the report.');
      // (V016: the look, in one sentence: the style of the file Export writes, and how it prints. What "as it needs" and the
      // rule of new pages come to is said as graphic() reckons them: shorter where the report holds more than
      // Report.REDUCED_AT places, ruins aside, and a new page then only for each nation and province)
      if (L.style === 'plain') out.push('The plain style: tables of words and figures, printed as the browser lays them out.');
      else {
        const places = M.sections.filter(s => s.kind === 'settlement' && !(s.fields && s.fields.economy === 'not applicable')).length;
        const short = L.length === 'reduced' || (L.length === 'auto' && places > Report.REDUCED_AT), brk = L.breaks !== 'rule' ? L.breaks : short ? 'province' : 'place';
        const a = [L.symbols ? 'with symbols' : 'without symbols', L.ink === 'mono' ? 'in black and white' : 'in colour'];
        if (L.compact !== 'rule') a.push(L.compact === 'table' ? 'every place’s buildings in a table' : 'every place’s buildings as cards');
        if (L.heads === 'line') a.push('a symbol of its kind at the head of each sheet');
        const b = [L.paper === 'auto' ? 'printed on the paper the printer is set to' : 'printed on ' + L.paper,
          { place: 'a new page for each nation, province and place', province: 'a new page for each nation and province', nation: 'a new page for each nation', none: 'every sheet running on under the one before' }[brk]];
        if (short) b.push(L.length === 'auto' ? `shorter, as it holds more than ${fmtNum(Report.REDUCED_AT)} places` : 'shorter');
        b.push(L.figures ? 'the exact figures printed' : 'the exact figures on screen only');
        out.push(`Graphic style, ${a.join(', ')}; ${b.join(', ')}.`);
      }
    }
    // (the preview at the top, under the first word, where it is seen as the choices change)
    box.insertBefore(el('p', { class: 'stats' + (n ? '' : ' short'), 'data-k': 'rpreview', role: 'status' }, out.join(' ')), box.children[1]);
    // (Export writes it where anything is chosen: T045)
    $('#expGo').disabled = !n;
    // (the last line: what Export does, in the style chosen and, since V015, in the format: the page as a file, or the page in a
    // window of its own with the print dialog on it, which stays open with the report)
    box.append(el('p', { class: 'hint', 'data-k': 'rnext' }, A === 'pdf' ? `Export opens the report in the ${L.style === 'plain' ? 'plain' : 'graphic'} style in a window of its own, with your browser’s print dialog on it: choose Save as PDF as the printer to save it as a PDF file. The window stays open, to print it again ${L.style === 'plain' ? 'by Ctrl+P' : 'by its button Print or save as PDF'}.`
      : L.style === 'plain' ? 'Export writes the report in the plain style as one page (an HTML file) that opens in any browser, offline, and prints: its contents link to every entry in it.'
      : 'Export writes the report in the graphic style as one page (an HTML file) that opens in any browser, offline, and prints by its button Print or save as PDF: its contents link to every entry in it.'));
    if (typeof Help !== 'undefined') Help.attach(box);
    if (focus) { const f = box.querySelector(`[data-key="${focus}"]`); if (f) f.focus(); }
  }
  // (the dialog's own closing 0.7 s after a file is written: its handle kept, so that an export begun meanwhile, or the dialog opened
  // again, is not closed under the reader's hand: the review of B29, V015-F5)
  let expClose = 0;
  function openExport() {
    clearTimeout(expClose);
    if (!$('#expW').dataset.init) { $('#expW').dataset.init = '1'; }
    $('#expStatus').textContent = '';
    updateExportInfo();
    $('#dlgExport').showModal();
  }
  function renderToCanvas(w, h) {
    if (isDirty() || (G && G.echoStale)) { G = Build.rebuild(S, pal(), null); dirty = { land: false, ter: false, obj: false }; }
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const c = cv.getContext('2d');
    if (!c) throw new Error('Could not create a canvas that large');
    Render.draw(c, S, G, { k: w / S.W, x: 0, y: 0 }, { politicalBorders: politicalBorders() });
    return cv;
  }
  const toBlob = (cv, type, q) => new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('Encoding failed — try a smaller size')), type, q));

  // The report as a PDF (ticket V015), by the browser's own print engine, which keeps every name in any script and draws the
  // charts and symbols as they are. Its window is opened inside the click on Export, before anything is waited for, so that no
  // pop-up blocker stops it (openReportWindow); the page is written into it by the app's own script (document.open, write and
  // close: a window opened blank shares the app's origin, also for Mapster.html opened from disk, where a blob: window could not
  // be reached; the window then takes the app's address, as the HTML standard has it, so that the contents' links stay in it);
  // its title is the name a PDF saved from it is offered (Edge's Save as PDF takes the title); and once it is laid out its print
  // dialog is opened (printReport). The page is the very page A page writes for the same choices, its title apart, and the
  // window stays open with it, to print it again. Where no window opened, or it is gone or has no print dialog, the page is
  // downloaded as a file instead, as A page writes it, and the dialog says so. Nothing leaves the page; the map, Undo and the
  // autosave are not touched.
  function openReportWindow() {
    let w = null;
    try { w = window.open('', '_blank'); } catch (e) { w = null; }
    // (a line in it while the report is written, and its title: both written over by the report)
    if (w) try { w.document.title = reportBase(); w.document.body.textContent = 'Mapster is writing the report: your browser’s print dialog opens on it in a moment.'; } catch (e) { /* written over by the report */ }
    return w;
  }
  // (the page with its title the name to offer: the first title of the page is its own, in its head)
  const titled = (page, name) => page.replace(/<title>[^<]*<\/title>/, () => '<title>' + Report.esc(name) + '</title>');
  // (the page written into its window and its print dialog opened, or the page downloaded where that cannot be: the sentence the
  // dialog then says)
  async function printReport(w, page, name, style) {
    let shown = false;
    if (w && !w.closed && typeof w.print === 'function') {
      try {
        const d = w.document;
        d.open(); d.write(titled(page, name)); d.close();
        // (laid out: the page read whole and its fonts at hand, then its size taken; nothing of it comes from elsewhere)
        if (d.readyState !== 'complete') await new Promise(res => { w.addEventListener('load', res, { once: true }); setTimeout(res, 3000); });
        if (d.fonts && d.fonts.ready) await Promise.race([d.fonts.ready, new Promise(res => setTimeout(res, 1500))]);
        void d.documentElement.getBoundingClientRect();
        // (a window closed while its page was written or laid out has no print dialog to show: the page is downloaded instead, as
        // where none opened; a print asked of a closed window throws nothing: the review of B29, V015-F2)
        if (w.closed) throw new Error('the window was closed');
        w.focus();
        w.print();
        shown = true;
      } catch (e) { shown = false; }
    }
    if (shown) return `The report is in a window of its own, with your browser’s print dialog on it: choose Save as PDF as the printer to save it as a PDF file. The window stays open, to print it again ${style === 'plain' ? 'by Ctrl+P' : 'by its button Print or save as PDF'}.`;
    if (w && !w.closed) try { w.close(); } catch (e) { /* gone already */ }
    download(new Blob([page], { type: 'text/html' }), name + '.html');
    return `Your browser could not open the report in a window with its print dialog (it may block pop-ups), so it was downloaded as a page (an HTML file) instead. Open it, then print it or save it as a PDF ${style === 'plain' ? 'by Ctrl+P' : 'by its button Print or save as PDF, or by Ctrl+P'}.`;
  }

  async function doExport() {
    const status = $('#expStatus'), go = $('#expGo');
    clearTimeout(expClose);
    // (V015: the report as a PDF opens its window now, inside the click, before any wait)
    const win = expFmt === 'report' && asOf() === 'pdf' ? openReportWindow() : undefined;
    go.disabled = true;
    status.textContent = expFmt === 'world' ? '' : win !== undefined ? 'Writing the report and laying it out for print…' : 'Rendering… large sizes can take a few seconds.';
    await new Promise(r => setTimeout(r, 40));
    // (what the dialog says and keeps open to be read: the PDF route's sentence)
    let said = '';
    try {
      if (expFmt === 'world') {
        download(worldBlob(), worldName());
      } else if (expFmt === 'report') {
        // (the report of what the picker chooses, written out as one page: T045; since V016 in the style and with the options
        // the picker's look chooses, the graphic style by default; the plain style the plain page, as before V016. Since V015
        // as a file, or as a PDF by the print dialog: the same page in a window of its own)
        const M = reportModel(reportSelection());
        if (!M.sections.length) throw new Error('nothing is chosen for the report');
        const L = lookOf(), page = reportHtml(M, undefined, reportOpts(L)), name = reportBase();
        if (win === undefined) download(new Blob([page], { type: 'text/html' }), name + '.html');
        else said = await printReport(win, page, name, L.style);
      } else if (expFmt === 'png') {
        const w = clamp(Math.round(+$('#expW').value || 0), 256, MAX_SIDE), h = Math.round(w * S.H / S.W);
        if (w * h > MAX_AREA || h > MAX_SIDE) throw new Error('That size is too large — choose a smaller width');
        const blob = await toBlob(renderToCanvas(w, h), 'image/png');
        download(blob, `${fileBase()}-${w}x${h}.png`);
      } else if (expFmt === 'tile') {
        await exportTiles(status);
      } else {
        const p = pdfPlan(), pt = 72 / 25.4;
        const cv = renderToCanvas(p.px, p.py);
        const jpg = new Uint8Array(await (await toBlob(cv, 'image/jpeg', 0.93)).arrayBuffer());
        const blob = PDF.make(jpg, p.px, p.py, p.pw * pt, p.ph * pt, { x: p.x * pt, y: p.y * pt, w: p.bw * pt, h: p.bh * pt }, S.settings.title);
        download(blob, `${fileBase()}-${$('#expPaper').value}.pdf`);
      }
      if (said) status.textContent = said;
      else {
        status.textContent = 'Done — check your downloads.';
        expClose = setTimeout(() => $('#dlgExport').close(), 700);
      }
    } catch (e) {
      // (the report's window, where it opened with nothing in it yet, closed again)
      if (win && !win.closed && !said) try { win.close(); } catch (x) { /* gone already */ }
      status.textContent = 'Export failed: ' + e.message;
    } finally {
      go.disabled = false;
      // (Export greyed while it held the focus loses it to the page: put back on it while the dialog stays open, with the sentence of
      // the PDF route, its fallback or a failure to be read (the status line says it: role status): the review of B29, V015-F6)
      if ($('#dlgExport').open && (!document.activeElement || document.activeElement === document.body)) go.focus();
    }
  }

  // ---------- resource packs ----------
  // A resource pack's pictures and colours take the place of Mapster's own (see js/packs.js). The pack belongs to the
  // app, not to a map: it is kept in the browser between visits and used for every map and every export.
  function redrawAll() { dirty = { land: true, ter: true, obj: true }; renderDirty = true; ovDirty = true; renderPanel(); }
  function showPack(status = '') {
    const i = Packs.info(), n = (v, w) => `${fmtNum(v)} ${w}${v === 1 ? '' : 's'}`;
    $('#packName').textContent = i ? i.name : 'No resource pack';
    $('#packInfo').textContent = !i ? 'The map is drawn with Mapster’s own artwork.'
      : [i.author && 'by ' + i.author, n(i.terrain, 'terrain picture'), n(i.settlements, 'settlement'), n(i.landmarks, 'landmark'), i.decor ? 'a compass rose' : '', i.colors ? n(i.colors, 'colour') : ''].filter(Boolean).join(' · ')
        + (i.skippedCount ? ` · ${n(i.skippedCount, 'file')} not used (${i.skipped.slice(0, 3).join(', ')}${i.skippedCount > 3 ? '…' : ''})` : '') + (i.description ? ' — ' + i.description : '');
    $('#packRemove').disabled = !i;
    $('#packStatus').textContent = status;
  }
  async function importPack(files) {
    showPack('Reading the pack…');
    try {
      const i = await Packs.use(files), kept = await Packs.keep(files);
      redrawAll();
      showPack(`“${i.name}” is in use.` + (kept ? '' : ' This browser could not keep it for next time: import it again after a restart.'));
      toast(`Resource pack “${i.name}” imported`);
    } catch (err) { showPack(`Could not import it — ${err.message}.`); }
  }
  async function importPackZip(f) {
    if (!f) return;
    if (!$('#dlgPack').open) $('#dlgPack').showModal();
    showPack('Unpacking…');
    try { await importPack(await Packs.unzip(f)); } catch (err) { showPack(`Could not import “${f.name}” — ${err.message}.`); }
  }
  function removePack() {
    Packs.clear(); Packs.keep(null);
    redrawAll(); showPack('The pack is removed: the map is drawn with Mapster’s own artwork again.');
  }
  // Every picture Mapster draws now, in the current map style, as the files of a resource pack: each on the sheet of
  // its category (Packs.LAYOUT), in the place and under the name a pack needs. It is the pack to start a new one from.
  const PACK_TERRAIN = ['mountain', 'hill', 'tree', 'pine', 'dune', 'swamp', 'grass', 'jungle', 'palm', 'tuft', 'shrub', 'stone', 'spruce', 'serac', 'crevasse', 'shroom', 'bloom', 'flowers', 'sparkle',
    'deadtree', 'thorns', 'grave', 'fissure', 'volcano', 'cinder', 'lava', 'snowpatch', 'fern', 'mangrove', 'inkcap', 'minishroom', 'puffball', 'lotus', 'deadpine', 'barrow', 'bones', 'bog', 'charred', 'lavapool'];
  const PACK_MATERIAL = { kinds: ['mountain', 'hill', 'tree', 'pine'], biomes: ['jungle', 'tundra', 'glacier', 'mushroom', 'blessed', 'cursed', 'ash'] };
  const PACK_COLORS = ['water', 'shallow', 'land', 'ink', 'echo', 'river', 'road', 'label', 'seaLabel', 'halo', 'glow', 'frame', 'borderInk'];
  async function examplePack(say) {
    const L = Packs.LAYOUT, P = Themes[S.settings.theme] || Themes.parchment, out = [], was = S.settings.cityScale, all = { x0: -1e9, y0: -1e9, x1: 1e9, y1: 1e9 };
    const sheet = (cat, paint) => {
      const cv = document.createElement('canvas'), g = cv.getContext('2d');
      [cv.width, cv.height] = L[cat].size;
      try { Packs.builtIn(() => paint(g, L[cat])); } catch (e) { return null; } // (a drawing this style does not have)
      return cv;
    };
    const add = async (path, cv) => { if (cv) out.push({ path, blob: await toBlob(cv, 'image/png') }); };
    const step = async text => { say(text); await new Promise(r => setTimeout(r, 0)); };
    // The symbols of the land: four of each kind, and two of each kind that changes with its biome.
    await step('Drawing the terrain…');
    const glyph = (kind, m, v) => sheet('terrain', (g, T) => Symbols.drawAll(g, [{ kind, m, x: 0, y: 0, s: 36, v, fl: 1 }], T.unit / 36, T.anchor[0], T.anchor[1], P, all));
    for (const kind of PACK_TERRAIN) for (let v = 0; v < 4; v++) await add(`terrain/${kind}-${v + 1}.png`, glyph(kind, undefined, v));
    for (const kind of PACK_MATERIAL.kinds) for (const m of PACK_MATERIAL.biomes) for (let v = 0; v < 2; v++) await add(`terrain/${kind}.${m}-${v + 1}.png`, glyph(kind, m, v));
    // The settlements: every class at every stage, in the temperate building style.
    await step('Drawing the settlements…');
    Settlements.setScale(1);
    try {
      for (const [cls] of Settlements.CLASSES) for (let stage = 1; stage <= 5; stage++) await add(`settlements/${cls}-${stage}.png`, sheet('settlements', (g, T) => {
        g.translate(T.anchor[0], T.anchor[1]); g.scale(T.unit, T.unit);
        Settlements.draw(g, { id: 1, x: 0, y: 0, cls, stage, seed: 4242, style: 'temperate', harbor: 'no', name: '' }, { style: 'temperate', harbor: null, mill: null, shift: null, blocked: () => false }, P);
      }));
      // The landmarks: every kind in every place.
      await step('Drawing the landmarks…');
      const k = Landmarks.scale({ size: 1 }); // (how many map units a landmark's own unit is, at settlement size 1x)
      for (const [kind] of Landmarks.KINDS) for (const [place] of Landmarks.PLACES) await add(`landmarks/${kind}-${place}.png`, sheet('landmarks', (g, T) => {
        g.translate(T.anchor[0], T.anchor[1]); g.scale(T.unit / k, T.unit / k);
        Landmarks.draw(g, { kind, x: 0, y: 0, seed: 4242, size: 1 }, place, P);
      }));
    } finally { Settlements.setScale(Settlements.scaleFor(S)); }
    await add('decor/compass.png', sheet('compass', (g, T) => Symbols.drawCompass(g, T.anchor[0], T.anchor[1], T.unit, P)));
    const colors = {};
    for (const key of PACK_COLORS) if (typeof P[key] === 'string') colors[key] = P[key];
    const meta = { format: Packs.FORMAT, name: `Mapster example pack (${P.name})`, author: 'Mapster', description: 'Every picture Mapster draws, to start a pack of your own from.', smooth: true, colors, layout: L };
    out.unshift({ path: 'pack.json', blob: new Blob([JSON.stringify(meta, null, 2)], { type: 'application/json' }) }, { path: 'README.txt', blob: new Blob([PACK_README], { type: 'text/plain' }) });
    return out;
  }
  const PACK_README = `MAPSTER RESOURCE PACK

A pack is this folder: a pack.json and pictures. Import it with the Pack button (as a folder, or zipped).
Whatever a pack leaves out is drawn by Mapster as before, so delete every picture you do not want to change.

WHERE THE PICTURES GO
  terrain/<kind>-<n>.png            the symbols of the land. Any number of each (mountain-1, mountain-2, ...):
                                    Mapster uses them in turn, so that no two neighbours look alike.
  terrain/<kind>.<biome>-<n>.png    mountain, hill, tree and pine as they look inside a biome
                                    (jungle, tundra, glacier, mushroom, blessed, cursed, ash). Left out: the plain one is used.
  settlements/<class>-<stage>.png   village, town, city, fortress, farm, harbor, temple, mine, quarry, forester, tower, ruins;
                                    stages 1 to 5.
  settlements/<style>/<class>-<stage>.png
                                    the same in one building style (temperate, desert, northern, mountain, woodland,
                                    marsh, jungle, polar, fungal, blessed, cursed). Left out: the plain one is used.
  landmarks/<kind>-<place>.png      cave, lair, battle, wreck, tree, monument, portal, spring, rock, tomb, each in
                                    plains, forest, pines, hills, mountains, desert, swamp, jungle, tundra, glacier,
                                    mushroom, blessed, cursed, ashlands, sea, lake.
  decor/compass.png                 the compass rose.
PNG with a clear background is best; WebP, JPEG, GIF and SVG work too.

THE SHEETS
Every picture of a category is painted on the same sheet. Keep the sheet's proportions; a bigger picture
(twice or four times the size) is simply sharper.
  terrain      256 x 256, the symbol's foot at (128, 208), 96 pixels to the symbol's own size.
  settlements  512 x 512, the settlement's middle at (256, 352), 6 pixels to the map unit.
  landmarks    256 x 256, the landmark's foot at (128, 176), 6 pixels to its own unit.
  compass      512 x 512, its centre at (256, 256), 200 pixels to its radius.
The light falls from the upper left. "layout" in pack.json changes these numbers for a pack drawn differently.

PACK.JSON
  name, author, description   shown in Mapster.
  colors                      colours that take the place of the map style's: water, shallow, land, ink, echo (the
                              ripple lines), river, road, label, seaLabel, halo, glow, frame, borderInk and the others
                              a style has. Leave out what should stay.
  smooth                      false for pixel art (no smoothing when a picture is enlarged).
`;

  // ---------- wiring ----------
  function wire() {
    // Resource packs: the Pack button, or a .zip dropped onto the window.
    $('#btnPack').onclick = () => { showPack(); $('#dlgPack').showModal(); };
    $('#packClose').onclick = () => $('#dlgPack').close();
    $('#packZip').onclick = () => $('#filePackZip').click();
    $('#packFolder').onclick = () => $('#filePackFolder').click();
    $('#filePackZip').onchange = e => { const f = e.target.files[0]; e.target.value = ''; importPackZip(f); };
    $('#filePackFolder').onchange = e => { const fs = [...e.target.files].map(f => ({ path: (f.webkitRelativePath || f.name).replace(/\\/g, '/'), blob: f })); e.target.value = ''; if (fs.length) importPack(fs); };
    $('#packRemove').onclick = removePack;
    $('#packExample').onclick = async () => {
      const b = $('#packExample');
      b.disabled = true;
      try {
        const files = await examplePack(t => showPack(t));
        showPack('Packing…');
        download(await Packs.zip(files), 'mapster-example-pack.zip');
        showPack(`The example pack is in your downloads: ${files.length - 2} pictures in the ${(Themes[S.settings.theme] || Themes.parchment).name} style.`);
      } catch (err) { showPack(`Could not make the example pack — ${err.message}.`); } finally { b.disabled = false; }
    };
    $('#btnNew').onclick = () => { $('#newSeed').value = String((Math.random() * 1e6) | 0); $('#dlgNew').showModal(); };
    $('#newDice').onclick = () => { $('#newSeed').value = String((Math.random() * 1e6) | 0); };
    $('#newCancel').onclick = () => $('#dlgNew').close();
    let tpl = 'continent';
    for (const b of document.querySelectorAll('#newTpl button')) b.onclick = () => {
      tpl = b.dataset.v;
      for (const x of document.querySelectorAll('#newTpl button')) x.classList.toggle('on', x === b);
    };
    // Map size: a preset fills in the width and height; a size typed in is a custom one.
    const kmW = $('#newKmW'), kmH = $('#newKmH'), preset = $('#newSize');
    const newKm = () => (+kmW.value > 0 && +kmH.value > 0 ? kmSize(+kmW.value, +kmH.value) : null);
    const showSize = () => {
      const km = newKm();
      $('#newCreate').disabled = !km;
      $('#newSizeInfo').textContent = !km ? 'Enter how wide and how high the map is, in kilometres.'
        : km[0] !== +kmW.value || km[1] !== +kmH.value ? `A map can be ${KM.min} to ${fmtNum(KM.max)} km on a side and at most ${KM.aspect} times as long as it is wide: this one will be ${fmtKm(km[0])} × ${fmtKm(km[1])} km.`
          : `An area of ${fmtArea(km[0] * km[1])}. The scale bar and every distance on the map follow this size.`;
    };
    preset.onchange = () => {
      const m = /^(\d+)x(\d+)$/.exec(preset.value);
      if (m) { kmW.value = m[1]; kmH.value = m[2]; } else kmW.select();
      showSize();
    };
    for (const inp of [kmW, kmH]) inp.oninput = () => {
      const v = `${+kmW.value}x${+kmH.value}`;
      preset.value = [...preset.options].some(o => o.value === v) ? v : 'custom';
      showSize();
    };
    showSize();
    $('#newCreate').onclick = () => {
      const km = newKm();
      if (!km) return;
      const raw = $('#newSeed').value.trim();
      let seed = parseInt(raw, 10);
      if (!isFinite(seed)) { seed = 0; for (const ch of raw) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) | 0; }
      $('#dlgNew').close();
      toast('Generating map…');
      setTimeout(() => newMap({ km, template: tpl, seed, populate: $('#newPopulate').checked, earth: +$('#newEarth').value || 1, plenty: +$('#newPlenty').value || 1 }), 30);
    };
    // World files come in through the Import button, Ctrl+O, or by dropping one onto the window.
    $('#btnImport').onclick = () => $('#fileImport').click();
    $('#fileImport').onchange = e => { const f = e.target.files[0]; e.target.value = ''; importFile(f); };
    const carriesFile = e => !!e.dataTransfer && [...e.dataTransfer.types].includes('Files');
    window.addEventListener('dragover', e => { if (carriesFile(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
    window.addEventListener('drop', e => {
      if (!carriesFile(e)) return;
      e.preventDefault(); // or the browser would leave the app to show the file
      const f = e.dataTransfer.files[0];
      if (f && /\.zip$/i.test(f.name)) { if (!$('dialog[open]') || $('#dlgPack').open) importPackZip(f); } // (a zip is a resource pack)
      else if (!$('dialog[open]')) importFile(f);
    });
    $('#impCancel').onclick = () => $('#dlgImport').close();
    $('#dlgImport').addEventListener('close', () => { pendingWorld = null; });
    $('#impGo').onclick = () => {
      const s = pendingWorld;
      $('#dlgImport').close();
      if (!s) return;
      useWorld(s);
      toast('World imported — it is your map now, to edit as you like');
    };
    $('#btnSave').onclick = saveFile;
    $('#btnUndo').onclick = doUndo;
    $('#btnRedo').onclick = doRedo;
    $('#zoomIn').onclick = () => zoomAt(cw / 2, ch / 2, 1.25);
    $('#zoomOut').onclick = () => zoomAt(cw / 2, ch / 2, 0.8);
    $('#zoomFit').onclick = fitView;
    // (the first stop of the keyboard: straight to the side panel, past the toolbar's buttons)
    const skip = $('#skipPanel');
    if (skip) skip.onclick = e => { e.preventDefault(); ($('#panel .tabs button.on') || $('#panel')).focus({ preventScroll: true }); };
    $('#btnExport').onclick = openExport;
    $('#expCancel').onclick = () => $('#dlgExport').close();
    $('#expGo').onclick = doExport;
    for (const b of document.querySelectorAll('#expFmt button')) b.onclick = () => {
      expFmt = b.dataset.v;
      for (const x of document.querySelectorAll('#expFmt button')) x.classList.toggle('on', x === b);
      updateExportInfo();
    };
    for (const b of document.querySelectorAll('#expPresets button')) b.onclick = () => { $('#expW').value = b.dataset.v; updateExportInfo(); };
    for (const id of ['#expW', '#expPaper', '#expOrient', '#expMargin', '#expDpi', '#tileSize', '#tileCustom', '#tileSheet', '#tileOverlap', '#tileDpi', '#tileGuide']) { $(id).addEventListener('input', updateExportInfo); $(id).addEventListener('change', updateExportInfo); }
    // On a Mac the shortcuts are with the Command key (both keys work everywhere); redo is Shift+Command+Z there.
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
      for (const e of document.querySelectorAll('[title*="Ctrl+"]')) e.title = e.title.replace('Ctrl+Y', '⇧⌘Z').replace(/Ctrl\+/g, '⌘');
    }
    new ResizeObserver(resize).observe(stage);
  }

  // ---------- start ----------
  Symbols.build();
  buildToolbar();
  fitToolbar();
  window.addEventListener('resize', fitToolbar);
  wire();
  // The built-in help (H002, js/help.js): what is selected, which the page cannot say, and the world's names, which no
  // control's id may carry; then the marks and tips of what stands from the start: the top bar, the tool bar, the dialogs
  if (typeof Help !== 'undefined') {
    Help.init({
      context: () => ({ selType: sel ? sel.type : '', selLevel: sel && sel.type === 'region' ? ((regionById(sel.id) || {}).level || '') : '' }),
      names: () => {
        if (!S) return [];
        const all = new Set(), add = v => { if (v && typeof v === 'string' && v.trim().length > 1) all.add(v.trim()); };
        for (const r of S.regions) add(r.name);
        for (const c of S.cities) add(c.name);
        for (const m of S.landmarks || []) add(m.name);
        for (const r of S.rivers || []) add(r.name);
        for (const L of S.labels || []) add(L.text);
        add(S.settings && S.settings.title);
        return [...all].sort((a, b) => b.length - a.length);
      },
      checks: CHECKS,
    });
    for (const r of [$('#topbar'), $('#tools'), ...document.querySelectorAll('dialog')]) Help.attach(r);
  }
  let restored = false;
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    if (saved) { loadData(JSON.parse(saved)); restored = true; }
  } catch (e) { restored = false; }
  // (for its checks the app starts on an empty sea: they make the maps they need themselves)
  if (!restored) newMap(CHECKS ? { template: 'sea', seed: 1, populate: false } : { template: 'continent', seed: (Math.random() * 1e6) | 0, populate: true });
  // The resource pack kept from the last visit comes back once its pictures are read.
  Packs.restore().then(i => { if (i) redrawAll(); });
  resize();
  fitView();
  setTool('select');
  requestAnimationFrame(loop);
  if (restored) toast('Welcome back — your last map was restored');

  // ---------- the report's model (ticket T043) ----------
  // What a politics and economy report says, from the map and its trade as they are (js/report.js, Report.model): the
  // app hands it its ways of saying a building (in its people's names), a kind's cap, a place's reserve ideals (by its
  // nation's domestic policy), the regions at a spot and the ground there. Reading only: nothing is changed, and the
  // trade is the one already reckoned (economy() is the snapshot).
  const TER_KEY = Object.keys(TER), BIO_KEY = Object.keys(BIO);
  // (V021: the land of a nation or a province, for the graphic report: what each cell of land holds of the riches the trade's
  // farms and mines work (landGrid's fert and lode: the terrain's soil and ore with the riches as frozen and painted, a quarter
  // more soil by a river), each node's figure spread evenly over its cells of land; summed by territory, nation and province,
  // and over all the map's land, once a report. Reading only: nothing of the map, the trade or the save changes)
  const LAND_SORTS = ['fert', 'lode'];
  function landMeans() {
    const R = regionMap(), G = landGrid(), st = LANDS.st, gw = S.gw, N = S.gw * S.gh, cells = new Uint8Array(G.w * G.h), land = new Uint8Array(G.w * G.h);
    const nodeOf = k => Math.floor(Math.floor(k / gw) / st) * G.w + Math.floor((k % gw) / st);
    for (let k = 0; k < N; k++) { const m = nodeOf(k); cells[m]++; if (S.land[k] >= 128) land[m]++; }
    const sums = { nat: {}, prov: {} }, map = { cells: 0 };
    for (const s of LAND_SORTS) { sums.nat[s] = new Float64Array(R.nat.n); sums.prov[s] = new Float64Array(R.prov.n); map[s] = 0; }
    for (let k = 0; k < N; k++) {
      if (S.land[k] < 128) continue;
      const m = nodeOf(k), tn = R.nat.id[k], tp = R.prov.id[k];
      map.cells++;
      for (const s of LAND_SORTS) { const v = G[s][m] * cells[m] / land[m]; map[s] += v; if (tn >= 0) sums.nat[s][tn] += v; if (tp >= 0) sums.prov[s][tp] += v; }
    }
    return { R, sums, map };
  }
  // (a nation's or a province's land, as the region panel says it (makeUp of its territory's stats, the territory the panel
  // finds it by), the ashlands named as volcanic; and its ore and soil, each its mean over its cells of land and the map's mean
  // over all the map's land. None where it has no land)
  function regionLand(r, L) {
    const nat = r.level === 'nation', M = nat ? L.R.nat : L.R.prov, t = M.at(r.x, r.y), st = t >= 0 ? M.stats[t] : null;
    if (!st || !(st.cells > 0)) return null;
    const of = s => ({ mean: L.sums[nat ? 'nat' : 'prov'][s][t] / st.cells, map: L.map.cells ? L.map[s] / L.map.cells : 0 });
    return { cells: st.cells, kinds: makeUp(st).filter(q => q[1] > 0).map(([key, share]) => ({ key, name: key === 'ashlands' ? 'volcanic ashlands' : LANDSCAPE[key], share })), ore: of('lode'), fert: of('fert') };
  }
  function reportLook() {
    const E = economy();
    return {
      regionsAt: (x, y) => regionsAt(x, y),
      reserveOf: p => { const P = (E.pol || new Map()).get(p.nation), D = P && P.D; return Economy.reserveOf(p, D && D.reserve, D && D.name); },
      buildingName: (p, r) => buildingOf(p, r.k, r.lv),
      cap: (k, cls) => (Economy.SW.caps ? Catalogue.cap(k, cls) : 5),
      groundAt: (x, y) => { const k = cellAt(x, y); return k < 0 ? null : { water: S.land[k] < 128, terrain: TER_KEY.find(n => TER[n] === S.ter[k]) || null, biome: S.bio[k] ? BIO_KEY.find(n => BIO[n] === S.bio[k]) || null : null }; },
      markKind: kind => Landmarks.kindName(kind),
      // (for the graphic report's charts, V001: the people at a spot, whose names a place's buildings bear; a building's
      // family in the catalogue; the style the map draws a place in; the form a landmark takes where it stands)
      cultureAt: (x, y) => { const who = peopleAt(x, y); return who ? who.culture || null : null; },
      family: (k, cls) => { const f = Catalogue.family(k, cls); return f ? f.id : null; },
      placeStyle: c => { const i = G && G.cityInfo && G.cityInfo.get(c.id); return i && i.style ? i.style : null; },
      markPlace: m => placeOfMark(m),
      // (V013: a landmark in the words the map's own panel says it in: the name of its form where it stands, and where that is)
      markWords: m => { const p = placeOfMark(m); return { name: Landmarks.variantName(m.kind, p), phrase: Landmarks.placePhrase(p) }; },
      // (V013: the danger where a place stands and why (dangerFor), the politics reckoned once for the report)
      danger: (() => { let pol = null; return (x, y) => dangerFor(x, y, pol || (pol = polities())); })(),
      // (V021: the land of a nation or a province: the kinds of its land and its ore and soil against the whole map's, reckoned
      // once for the report)
      landOf: (() => { let L = null; return r => (r && (r.level === 'nation' || r.level === 'province') ? regionLand(r, L || (L = landMeans())) : null); })(),
    };
  }
  const reportModel = sel => Report.model(S, economy(), reportLook(), sel || {});
  // (the report written out as one page, T045: the map's title, when, and the app's words for goods, kinds of place,
  // cultures, alignments, advancements, policies, kinds of land, a place's water and a building's state)
  const REPORT_WATER = { near: 'fresh water within reach', well: 'drawn from its well', carried: 'carried from afar, or from small wells of its own' };
  const reportWord = (k, v) => {
    const of = list => (list.find(c => c[0] === v) || [v, v])[1];
    if (k === 'culture') return of(Names.CULTURES);
    if (k === 'align') return of(Names.ALIGNS);
    if (k === 'adv') return of(Names.ADVANCES);
    if (k === 'land') return LAND_NAME[v] || v;
    if (k === 'water') return REPORT_WATER[v] || v;
    return typeof v === 'string' ? v.charAt(0).toUpperCase() + v.slice(1) : v;
  };
  // (V011: o.style 'graphic' writes the graphic page, o.figures with its tables printed; since V016 the default of Export, as
  // the picker's look chooses (reportOpts); without a style, the plain page. V014: and the graphic page's options the picker
  // offers, as Report.html takes them: breaks, detail, ink, heads, symbols, compact, and since V016 paper; none given, the
  // owner's answers)
  const GRAPHIC_OPTS = ['breaks', 'detail', 'ink', 'heads', 'symbols', 'compact', 'paper'];
  const reportHtml = (M, made, o) => Report.html(M, Object.assign({ title: S.settings.title || 'An untitled map', made: made || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), good: goodWord, cls: clsName, word: reportWord, state: b => rowState(null, { why: b.state, good: b.good })[1] }, o && o.style === 'graphic' ? Object.assign({ style: 'graphic', figures: !!o.figures }, ...GRAPHIC_OPTS.filter(k => o[k] !== undefined).map(k => ({ [k]: o[k] }))) : null));

  // ---------- the app's own checks ----------
  // Opened with ?checks in its address, the app hands the check scripts under tools/checks a way in: they make maps
  // from fixed seeds, read what the trade reckons and press the app's own controls. With ?checks=run it also loads
  // tools/checks/page.js, which runs them in the page and shows what came of it. Opened as usual, none of this is
  // there: no behaviour of the app depends on it.
  if (CHECKS) {
    window.MapsterChecks = {
      api: 1,
      state: () => S, aux: () => aux, view: () => view, selection: () => sel, built: () => G,
      economy: ideal => economy(ideal), polities: () => polities(), riches: () => riches(),
      landBook: skip => landBook(skip), landIf: (...a) => landIf(...a), carryOf: (c, B) => carryOf(c, B),
      newMap: o => newMap(o), select: s => select(s), tab: t => { panelTab = t; renderPanel(); },
      // (the linked motion: T038. goTo as a link does it; the motion as it stands; the view at a time of it; the map's view's size)
      // (the report's model of the map as it is: T043)
      report: sel => reportModel(sel),
      // (the Trade window's view: read, or shown where a view is named: T048)
      tradeView: k => { if (k) { const b = document.querySelector('#panel .ttab[data-view="' + k + '"]'); if (b) b.click(); else tradeView = k; } return tradeView; },
      // (P008: the sheets that show each of the report's chains, and those a shortage is followed in)
      chainSheets: () => JSON.parse(JSON.stringify(CHAIN_SHEETS)), chainOf: () => JSON.parse(JSON.stringify(CHAIN_OF)),
      // (B2's review: the app's word for a good, as its chain sheets say it)
      goodWord: g => goodWord(g),
      // (V011: the graphic page by o = { style: 'graphic', figures }, the plain page without: P.reportPlain asks for the plain)
      // (V016: made, the date it is said to be made on, so that a check may write the very page Export writes today)
      reportHtml: (sel, o, made) => reportHtml(reportModel(sel), made || '1 January 2000', o),
      // (V016: the picker's look as it reads it, every field through its default)
      reportLook: () => lookOf(),
      // (V015: what Export makes of the report as the picker reads it, through its default: 'html' or 'pdf')
      reportAs: () => asOf(),
      // (V013: the app's own danger at a spot (dangerAt, as the garrisons weigh it) and its reaches, against which the checks
      // hold the report's danger and the places a landmark or ruins make more dangerous)
      dangerAt: (x, y, pol) => dangerAt(x, y, pol || polities()), dangerReach: () => Object.assign({}, DANGER),
      // (the app's words for what a report's model holds, for the design reference and the checks of the graphic report:
      // V001. Goods and parts (as a word and as a name), kinds of place, the cultures, alignments, advancements, policies,
      // kinds of land and water the model names, and the state of every building and chain step in it, by code and good)
      reportWords: M => {
        const out = { goods: {}, goodNames: {}, cls: {}, word: {}, state: {} };
        const seen = (k, v) => { if (v == null || v === '') return; (out.word[k] || (out.word[k] = {}))[v] = reportWord(k, v); };
        const state = (why, good) => { const key = (why || '') + '|' + (good || ''); if (!(key in out.state)) out.state[key] = rowState(null, { why, good })[1]; };
        for (const g of Economy.ORDER.concat(Economy.PARTS)) { out.goods[g] = goodWord(g); out.goodNames[g] = goodName(g); }
        for (const k of Catalogue.KINDS) out.cls[k] = clsName(k);
        for (const s of M.sections) {
          const f = s.fields, ch = s.charts || {};
          if (f.culture) { seen('culture', f.culture.culture); seen('align', f.culture.align); seen('adv', f.culture.adv); }
          if (f.policies) { seen('domestic', f.policies.domestic); seen('foreign', f.policies.foreign); }
          if (f.terrain) { for (const k in f.terrain.land || {}) seen('land', k); seen('water', f.terrain.water); }
          for (const b of (f.buildings || []).concat(ch.buildings || [])) state(b.state, b.good);
          for (const c of ch.chains || []) for (const st of c.steps) if (st.state) state(st.state, st.stateGood);
          // (P007: and every good a chain's step names, won, made, taken, burnt or had: fish and meat, gems, dye and the fine wares'
          // forms among them)
          for (const c of ch.chains || []) for (const st of c.steps) for (const g of [st.good].concat((st.ins || []).map(e => e.good), (st.fuel || []).map(e => e.good), (st.by || []).map(e => e.good))) if (g && !(g in out.goods)) { out.goods[g] = goodWord(g); out.goodNames[g] = goodName(g); }
          if (ch.place) seen('culture', ch.place.culture);
          for (const b of ch.buildings || []) { seen('culture', b.culture); seen('adv', b.adv); if (b.way) seen('culture', b.way.culture); }
          if (ch.mark) seen('culture', ch.mark.culture);
        }
        return out;
      },
      // (the Export dialog and the report's picker: T044)
      openExport: () => openExport(), reportSel: () => reportSelection(), reportPicker: () => RS,
      paint: (ch, pts, o) => paintStroke(ch, pts, o), landGrid: () => landGrid(), setTool: id => setTool(id), opts: () => opts, tool: () => tool, richLayer: kind => richLayer(kind),
      goTo: s => goTo(s), camera: () => (cam ? { t0: cam.t0, ms: cam.ms, box: !!cam.T.box } : null), camStep: t => camStep(t), camTarget: s => camTarget(s), stage: () => ({ w: cw, h: ch, rect: stage.getBoundingClientRect().toJSON() }),
      serialize: () => serialize(), load: o => loadData(o),
      undo: () => doUndo(), redo: () => doRedo(), steps: () => [undo.length, redo.length],
      edit: (key, fn, geo) => propEdit(key, fn, geo), touched: kind => touched(kind),
      prospectOf: (c, o) => prospectOf(c, o), regionById: id => regionById(id),
      // (the people at a point, and what the panel calls a building of a place: k, and its level where one is said)
      people: (x, y) => peopleAt(x, y) || null, regionsAt: (x, y) => regionsAt(x, y), building: (id, k, lv) => { const p = economy().byId.get(id); return p ? buildingOf(p, k, lv) : null; },
      // (a switch of the trade's reckoning, read or set: Economy.SW. What was reckoned before is forgotten)
      sw: (k, v) => { if (v !== undefined) { Economy.SW[k] = v; aux.trade = aux.tradeIdeal = aux.tradeMake = aux.tradeIdealMake = null; } return Economy.SW[k]; },
      // (builds and draws at once: a hidden page draws no frame by itself)
      frame: () => {
        if (isDirty()) { G = Build.rebuild(S, pal(), null, { land: true, ter: true, obj: true }, false, heights()); dirty = { land: false, ter: false, obj: false }; }
        fullRender(); drawOverlay();
      },
    };
    if (/[?&]checks=run(&|$)/.test(location.search)) document.head.append(Object.assign(document.createElement('script'), { src: 'tools/checks/page.js' }));
  }
})();
