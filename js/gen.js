'use strict';
// Procedural starting points: continent, archipelago, coastline or all land.
const Gen = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  function generate(S, tpl) {
    const { gw, gh, cell: c, W, H, land, ter } = S, bio = S.bio || (S.bio = new Uint8Array(gw * gh));
    const seed = S.settings.seed | 0;
    const nE = Noise.perlin(seed), nR = Noise.perlin(seed + 101), nM = Noise.perlin(seed + 202), nT = Noise.perlin(seed + 303), nP = Noise.perlin(seed + 404);
    const base = Math.min(W, H);
    // The land is as coarse or as fine as the map's scale makes it. q: how much broader than usual its ranges, woods
    // and wastes are (a map of a small area holds a piece of a range, not several whole ones). g: how much of the
    // climates between the poles and the tropics it spans (all of them from about 1,500 km from north to south; a
    // duchy has one climate).
    const zoom = Settlements.symbolScale(S), q = clamp(Math.pow(zoom, 0.7), 0.7, 2.2), far = base * q;
    const g = S.settings.symScale === 'auto' ? clamp(H * (S.settings.kmPerUnit > 0 ? S.settings.kmPerUnit : 1) / 1500, 0.15, 1) : 1;
    // How abundant the land is (settings.plenty; 1: as usual): abundant land has more forest and less desert, scarce
    // land the reverse (lush: by how much the cuts between open land, forest and desert shift).
    const lush = clamp(Math.log2(S.settings.plenty > 0 ? S.settings.plenty : 1), -1, 1);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i, x = (i + 0.5) * c, y = (j + 0.5) * c;
      const nx = x / W * 2 - 1, ny = y / H * 2 - 1;
      let e;
      if (tpl === 'islands') {
        const sc = base / 4.5;
        e = Noise.fbm(nE, x / sc, y / sc, 5) - 0.1 - 0.5 * Math.pow(Math.max(Math.abs(nx), Math.abs(ny)), 6);
      } else if (tpl === 'land') {
        e = 0.45 + Noise.fbm(nE, x / (base / 3), y / (base / 3), 4) * 0.3;
      } else if (tpl === 'coast') {
        const sc = base / 2.8;
        e = nx * 0.8 + 0.15 + Noise.fbm(nE, x / sc, y / sc, 6) * 0.7;
      } else {
        const sc = base / 2.6, d = Math.sqrt(nx * nx * 0.9 + ny * ny * 1.1);
        e = Noise.fbm(nE, x / sc, y / sc, 6) * 0.85 + 0.5 - Math.pow(d, 2.6) * 0.95;
      }
      land[k] = clamp(128 + e * 700, 0, 255);
      ter[k] = 0; bio[k] = 0;
      if (e <= 0.02) continue;
      const ridge = 1 - Math.abs(Noise.fbm(nR, x / (far / 3), y / (far / 3), 5)) * 3.4;
      const m = Noise.fbm(nM, x / (far / 2.5), y / (far / 2.5), 4);
      const t = (-ny * 0.5 + Noise.fbm(nT, x / (base / 2), y / (base / 2), 3) * 0.8) * g;
      const patch = Noise.fbm(nP, x / (70 * q), y / (70 * q), 2);
      let id = 0;
      if (ridge > 0.83 && e > 0.08) id = 3;
      else if (ridge > 0.64 && e > 0.05 && patch > -0.05) id = 4;
      else if (m > 0.03 && m <= 0.09 && e < 0.12 && patch > 0.05) id = 6; // (marsh lies where it always did: the abundance of the land moves forest and desert only)
      else if (m > 0.09 - 0.1 * lush) id = t < -0.18 ? 2 : 1;
      else if (m < -0.15 - 0.07 * lush && t > 0.12) id = 5;
      else if (t < -0.35 && m > -0.04) id = 2;
      ter[k] = id;
      // Climate: the cold end freezes (tundra, then glacier), the hot and wet end is jungle. The terrain stays and
      // takes on the biome's look — forests become snowy spruce or jungle, hills and mountains snow-covered...
      if (t < -0.58 && e > 0.06) bio[k] = 3;
      else if (t < -0.42) bio[k] = 2;
      else if (t > 0.3 && m > 0.04) bio[k] = 1;
    }
    fantasy(S);
    elevate(S);
  }

  // The height of the ground (S.elev, in metres above the sea) for land that has none yet: a newly generated map, or
  // one from before maps had heights. It lies low at the coast and rises, in broad swells, to uplands far inland.
  // The hills and mountains painted on the land stand on this ground (see Build.heights).
  const UPLAND = 420, INLAND = 320; // metres the uplands reach, and map units from the sea over which the land rises
  function elevate(S) {
    const { gw, gh, cell: c, W, H, land } = S, elev = S.elev || (S.elev = new Float32Array(gw * gh));
    const seed = S.settings.seed | 0, nS = Noise.perlin(seed + 505), nD = Noise.perlin(seed + 606), base = Math.min(W, H);
    const sea = Geo.waterBodies(land, gw, gh).seaDist;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      if (land[k] < 128) { elev[k] = 0; continue; }
      const x = (i + 0.5) * c, y = (j + 0.5) * c, rise = 1 - Math.exp(-Math.min(sea[k] * c, 1e5) / INLAND);
      const swell = 0.85 + 0.9 * Noise.fbm(nS, x / (base / 2.2), y / (base / 2.2), 3);
      elev[k] = Math.max(0, Math.round(rise * (UPLAND * swell + 12 * Noise.fbm(nD, x / 55, y / 55, 2))));
    }
  }

  // A few places out of legend: volcanic ashlands around a mountain peak, and one or two cursed, blessed or
  // mushroom lands.
  function fantasy(S) {
    const { gw, gh, cell: c, land, ter, bio } = S, N = gw * gh;
    const rng = Noise.mulberry32(((S.settings.seed | 0) * 13 + 7) >>> 0);
    const inland = ok => { const out = []; for (let k = 0; k < N; k += 5) if (land[k] > 200 && ok(k)) out.push(k); return out; };
    // A noisy blob of radius R around cell k0: arr[k] = id where ok(k).
    const blob = (arr, k0, R, id, ok) => {
      const n = Noise.perlin((rng() * 1e9) | 0), cx = (k0 % gw + 0.5) * c, cy = (Math.floor(k0 / gw) + 0.5) * c, M = R * 1.6;
      const i0 = Math.max(0, Math.floor((cx - M) / c)), i1 = Math.min(gw - 1, Math.floor((cx + M) / c));
      const j0 = Math.max(0, Math.floor((cy - M) / c)), j1 = Math.min(gh - 1, Math.floor((cy + M) / c));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * gw + i, x = (i + 0.5) * c, y = (j + 0.5) * c;
        const d = Math.hypot(x - cx, y - cy) / R + Noise.fbm(n, x / 70, y / 70, 3) * 0.7;
        if (d < 1 && land[k] >= 140 && ok(k)) arr[k] = id;
      }
    };
    // Ashlands: the mountains inside become volcanoes; a solid core of mountain makes sure one stands in the middle.
    const peaks = inland(k => ter[k] === 3 && !bio[k]);
    if (peaks.length && rng() < 0.75) {
      const k0 = peaks[(rng() * peaks.length) | 0], R = 75 + rng() * 40;
      blob(bio, k0, R, 7, () => true);
      blob(ter, k0, R * 0.28, 3, () => true);
    }
    const kinds = [6, 5, 4];
    for (let i = kinds.length - 1; i > 0; i--) { const j = (rng() * (i + 1)) | 0; [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    for (const id of kinds.slice(0, rng() < 0.45 ? 2 : 1)) {
      // mushrooms take over woodland; cursed and blessed lands anywhere open or wooded
      const pool = inland(k => !bio[k] && (id === 4 ? ter[k] === 1 || ter[k] === 2 : ter[k] <= 2));
      if (pool.length) blob(bio, pool[(rng() * pool.length) | 0], 70 + rng() * 60, id, k => bio[k] !== 7 && bio[k] !== 3);
    }
  }

  return { generate, elevate };
})();
