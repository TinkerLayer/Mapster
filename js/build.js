'use strict';
// Turns the editable map data (land/terrain grids + objects) into drawable geometry.
const Build = (() => {
  const edgeNoise = Noise.perlin(9001);
  const T_PLAINS = 0, T_FOREST = 1, T_PINES = 2, T_MOUNT = 3, T_HILLS = 4, T_DESERT = 5, T_SWAMP = 6;
  // Biomes are a separate layer (S.bio); the terrain inside a biome is drawn in the biome's own way.
  const B_NONE = 0, B_JUNGLE = 1, B_TUNDRA = 2, B_GLACIER = 3, B_SHROOM = 4, B_BLESSED = 5, B_CURSED = 6, B_ASH = 7;
  const bioOf = S => S.bio || (S.bio = new Uint8Array(S.gw * S.gh));
  // The height of the ground is a layer of its own too (S.elev, in metres above the sea).
  const elevOf = S => S.elev || (S.elev = new Float32Array(S.gw * S.gh));

  // dirty: { land, ter, obj } says which inputs changed since prev (biome and elevation edits count as ter);
  // fast skips the sea ripples (while painting). Ht: the heights of the land, if they are worked out already.
  function rebuild(S, pal, prev, dirty = { land: true, ter: true, obj: true }, fast = false, Ht = null) {
    const { gw, gh, cell: c, land, ter } = S, bio = bioOf(S);
    Settlements.setScale(Settlements.scaleFor(S));
    const N = gw * gh, G = prev ? Object.assign({}, prev) : {};
    const all = !prev || !G.echo;
    const F = new Float32Array(N);

    if (all || dirty.land) {
      // Coastline: contour of the land field, smoothed then given a hand-drawn wobble.
      for (let k = 0; k < N; k++) F[k] = land[k] - 127.5;
      const jn = (x, y) => Noise.fbm(edgeNoise, x, y, 2);
      const coast = Geo.contour(F, gw, gh, c).map(l => Geo.jitterClosed(Geo.smoothClosed(l, 2), jn, 1.3, 0.07));
      G.coast = Geo.loopsToPath(coast);
      G.bodies = Geo.waterBodies(land, gw, gh);
      // Lake outlines (inside = lake water, the sea excluded), traced at the same level as the coastline so they line up.
      G.lakes = null;
      if (G.bodies.sizes.length > 2) {
        for (let k = 0; k < N; k++) F[k] = G.bodies.id[k] === 1 ? -127.5 : 127.5 - land[k];
        G.lakes = Geo.loopsToPath(Geo.contour(F, gw, gh, c).map(l => Geo.jitterClosed(Geo.smoothClosed(l, 2), jn, 1.3, 0.07)));
      }
      G.echoStale = true;
    }
    if (all || (G.echoStale && !fast)) {
      // Ripple lines and shallows follow the distance from the shore.
      const src = new Uint8Array(N);
      for (let k = 0; k < N; k++) src[k] = land[k] >= 128 ? 1 : 0;
      const wd = Geo.chamfer(src, gw, gh);
      G.waterDist = wd;
      const level = (L, sm) => {
        for (let k = 0; k < N; k++) F[k] = L - wd[k];
        return Geo.loopsToPath(Geo.contour(F, gw, gh, c).map(l => Geo.smoothClosed(l, sm)));
      };
      G.echo = [1.6, 3.3, 5.6].map(L => level(L, 3));
      G.shallow = level(9, 4);
      G.echoStale = false;
    }
    if (all || dirty.land || dirty.ter) {
      // Distance of every cell to the edge of its terrain region (bigger peaks in the middle of ranges).
      const cls = new Uint8Array(N);
      for (let k = 0; k < N; k++) cls[k] = land[k] >= 128 ? ter[k] : 255;
      const bnd = new Uint8Array(N);
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const k = j * gw + i, v = cls[k];
        if ((i > 0 && cls[k - 1] !== v) || (i < gw - 1 && cls[k + 1] !== v) || (j > 0 && cls[k - gw] !== v) || (j < gh - 1 && cls[k + gw] !== v)) bnd[k] = 1;
      }
      G.rd = Geo.chamfer(bnd, gw, gh);
      // Mountains with slits of up to ~16 units closed (as the road router sees them): peaks overlap there.
      const m = new Uint8Array(N);
      for (let k = 0; k < N; k++) m[k] = land[k] >= 128 && ter[k] === T_MOUNT ? 1 : 0;
      const dil = Geo.chamfer(m, gw, gh), out = Geo.chamfer(dil.map(d => (d > 2.01 ? 1 : 0)), gw, gh);
      for (let k = 0; k < N; k++) if (!m[k] && land[k] >= 128 && out[k] > 2.01) m[k] = 1;
      G.mtn = m;
      // Glacier margins get a fine ink line. Water right next to the ice counts as ice, so the line leaves the
      // coast alone (it is drawn clipped to land).
      const gm = new Uint8Array(N);
      let ice = false;
      for (let k = 0; k < N; k++) if (land[k] >= 128 && bio[k] === B_GLACIER) { gm[k] = 1; ice = true; }
      G.iceEdge = null;
      if (ice) {
        const gd = Geo.chamfer(gm, gw, gh), jn = (x, y) => Noise.fbm(edgeNoise, x + 40, y + 40, 2);
        for (let k = 0; k < N; k++) F[k] = gm[k] || (land[k] < 128 && gd[k] <= 3) ? 1 : -1;
        G.iceEdge = Geo.loopsToPath(Geo.contour(F, gw, gh, c).map(l => Geo.jitterClosed(Geo.smoothClosed(l, 3), jn, 1.2, 0.08)));
      }
      G.tint = buildTint(S, pal);
      // The lie of the land: light and shade on the slopes of the ground, and its cliffs.
      const hts = Ht || heights(S, G.bodies);
      G.relief = buildRelief(S, hts, G.bodies.id);
      G.cliffs = buildCliffs(S, hts, G.bodies.id);
      G.ground = hts.ground; G.zone = hts.zone;
    }
    RW = riverWidths(S, G.bodies);
    // Rivers are drawn as wide as the map's size setting makes them (the water they carry is not changed by it).
    LK = Settlements.lineScale(S, 'rivers'); RK = Settlements.lineScale(S, 'roads');
    if (LK !== 1) for (const a of RW.values()) for (let i = 0; i < a.length; i++) a[i] *= LK;
    G.riverW = RW;
    G.cityInfo = settlementInfo(S);
    // The place every landmark is drawn for: the one chosen for it, or the one it stands in.
    G.markInfo = new Map((S.landmarks || []).map(m => [m.id, Landmarks.resolve(m, S, G.bodies)]));
    const rs = roadStructures(S, G.mtn, G.ground, G.zone);
    G.roadParts = rs.parts; G.portals = rs.portals; G.spans = rs.spans;
    // (a river at the bottom of a ravine is crossed by the bridge over the ravine: it gets none of its own)
    G.bridges = findBridges(S).filter(b => !rs.ravines.some(sp => Geo.nearestOnPolyline(sp, b.x, b.y).d < 4));
    G.canyons = findCanyons(S);
    G.junctions = findJunctions(S);
    G.rivers = riverCourses(S, G.bodies, G.cliffs.list);
    // (terrain glyphs keep clear of the rivers' mouths and falls, which are wider than the rivers)
    const wet = [];
    for (const m of G.rivers.mouths) for (let i = 0; i < m.line.length; i += 2) wet.push({ x: m.line[i], y: m.line[i + 1], r: m.r + 3.5 });
    for (const f of G.rivers.falls) for (const d of [0.3, 1, 1.5]) wet.push({ x: f.x + f.tx * f.len * d, y: f.y + f.ty * f.len * d, r: f.w / 2 + 6 });
    G.symbols = placeSymbols(S, G.rd, buildClear(S, G.cityInfo, G.canyons, G.junctions.concat(G.bridges), G.cliffs.list, wet));
    return G;
  }

  // ----- elevation -----
  // How high the land lies, cell by cell, in metres above the sea.
  //   ground: the ground as it was shaped (S.elev). The sea lies at 0; a lake lies level in its land (each of its
  //     cells takes the height of the shore nearest to it). The light and shade on the map and its cliffs are the
  //     ground's.
  //   H: the ground with the hills and mountains painted on it rising above it, the higher the deeper inside their
  //     range: how high a place lies, all told.
  //   zone: the cells a cliff runs through (with the drop there, in metres), or null where the ground has no cliff.
  //     A cliff is where the ground drops at once: by CLIFF.min metres or more from the cell uphill to the cell
  //     downhill, with the ground nearly level above and below. A slope carries on instead: beyond those two cells
  //     it rises or falls half as much again. CLIFF.sheer and CLIFF.steep are how much it may still do so at a
  //     cliff: a cliff is sheer somewhere, and runs on as far as it is at least steep. So a drop over up to three
  //     cells counts as a cliff all along it, and one over four or more as a slope.
  const RISE = { hill: 220, hillDepth: 5, mount: 1900, mountDepth: 9 }; // metres, and cells into the high ground
  const CLIFF = { min: 40, sheer: 0.2, steep: 0.36, cells: 18 };
  function heights(S, bodies) {
    const { gw, gh, cell: c, land, ter } = S, elev = elevOf(S), N = gw * gh, wb = (bodies || Geo.waterBodies(land, gw, gh)).id;
    const H = new Float32Array(N), ground = new Float32Array(N), low = new Uint8Array(N), flat = new Uint8Array(N);
    let high = false;
    for (let k = 0; k < N; k++) {
      const t = land[k] >= 128 ? ter[k] : T_PLAINS;
      if (t !== T_MOUNT) flat[k] = 1;
      if (t !== T_MOUNT && t !== T_HILLS) low[k] = 1; else high = true;
    }
    if (high) {
      const dH = Geo.chamfer(low, gw, gh), dM = Geo.chamfer(flat, gw, gh), ease = v => v * v * (3 - 2 * v);
      for (let k = 0; k < N; k++) {
        if (low[k]) continue;
        const x = (k % gw + 0.5) * c, y = (Math.floor(k / gw) + 0.5) * c;
        const rise = RISE.hill * ease(Math.min(1, dH[k] / RISE.hillDepth)) + (flat[k] ? 0 : RISE.mount * ease(Math.min(1, dM[k] / RISE.mountDepth)));
        H[k] = rise * (1 + 0.35 * Noise.fbm(edgeNoise, x / 60 + 9, y / 60 + 9, 2));
      }
      blur(H, gw, gh);
    }
    for (let k = 0; k < N; k++) {
      if (land[k] >= 128) { ground[k] = Math.max(0, elev[k]); H[k] += ground[k]; } else H[k] = 0;
    }
    // Lakes, filled in from their shores (from the lowest land beside each shore cell).
    const q = [];
    for (let k = 0; k < N; k++) {
      if (wb[k] < 2) continue;
      const x = k % gw;
      let from = -1;
      for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) if (m >= 0 && m < N && !wb[m] && (from < 0 || ground[m] < ground[from])) from = m;
      if (from >= 0) { ground[k] = ground[from]; H[k] = H[from]; low[k] = 2; q.push(k); }
    }
    for (let qi = 0; qi < q.length; qi++) {
      const k = q[qi], x = k % gw;
      for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) if (m >= 0 && m < N && wb[m] > 1 && low[m] !== 2) { ground[m] = ground[k]; H[m] = H[k]; low[m] = 2; q.push(m); }
    }
    let zone = null, sure = null;
    // The ground at a point between cells (x and y in cells).
    const at = (x, y) => {
      x = x < 0 ? 0 : x > gw - 1 ? gw - 1 : x; y = y < 0 ? 0 : y > gh - 1 ? gh - 1 : y;
      const i = Math.min(gw - 2, x | 0), j = Math.min(gh - 2, y | 0), fx = x - i, fy = y - j, k = j * gw + i;
      return (ground[k] * (1 - fx) + ground[k + 1] * fx) * (1 - fy) + (ground[k + gw] * (1 - fx) + ground[k + gw + 1] * fx) * fy;
    };
    // Every cell is tried along its own fall line (whichever way a cliff runs, it is found the same): the drop from
    // a cell's width uphill of it to a cell's width downhill, against how the ground carries on as far again beyond.
    for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
      const k = j * gw + i;
      if (wb[k] > 1) continue;
      const gx = ground[k + 1] - ground[k - 1], gy = ground[k + gw] - ground[k - gw], g = Math.sqrt(gx * gx + gy * gy);
      if (g < CLIFF.min * 0.7) continue;
      const ux = gx / g, uy = gy / g, up = at(i + ux, j + uy), down = at(i - ux, j - uy), a = up - down;
      if (a < CLIFF.min) continue;
      const on = Math.max(at(i + 2 * ux, j + 2 * uy) - up, down - at(i - 2 * ux, j - 2 * uy));
      if (on > CLIFF.steep * a) continue;
      if (!zone) { zone = new Float32Array(N); sure = new Uint8Array(N); }
      zone[k] = a;
      if (on <= CLIFF.sheer * a) sure[k] = 1;
    }
    // Steep cells count only where they run on from a sheer one (a steep bank alone is a slope, not a cliff), and
    // a cliff is at least CLIFF.cells cells of them together (a speck is not one).
    if (zone) {
      let any = false;
      for (let k0 = 0; k0 < N; k0++) {
        if (sure[k0] !== 1) continue;
        const part = [k0];
        sure[k0] = 2;
        for (let q = 0; q < part.length; q++) {
          const k = part[q], x = k % gw;
          for (let dj = -gw; dj <= gw; dj += gw) for (let di = -1; di <= 1; di++) {
            const m = k + dj + di;
            if (m < 0 || m >= N || x + di < 0 || x + di >= gw || !zone[m] || sure[m] >= 2) continue;
            sure[m] = 2; part.push(m);
          }
        }
        if (part.length >= CLIFF.cells) any = true; else for (const k of part) sure[k] = 3;
      }
      if (!any) zone = null; else for (let k = 0; k < N; k++) if (sure[k] !== 2) zone[k] = 0;
    }
    return { H, ground, zone };
  }

  // The cliffs, traced as smooth lines from the cells of their zones (mark: the drop at each such cell, 0 elsewhere).
  // CLIFFS: { blur: over how wide the ground around is taken (passes), smooth: how much a line is smoothed (passes),
  // points, length: the least a line is, ring: the least one that comes round to its start is }.
  // Returns [{ pts, side, drop, shore, back, closed }]: side says which side of a line is the low one (1: to the left
  // of its direction, -1: to the right); drop: the drop at every point; shore: where the cliff stands over the sea
  // (1) or not (0); back: how far its line is set back from the shore there.
  const CLIFFS = { blur: 3, smooth: 2, points: 4, length: 16, ring: 24 };
  const tickLen = drop => Math.max(2.8, Math.min(8, 2.4 + drop / 110));
  function traceCliffs(S, H, mark, wb) {
    const { gw, gh, cell: c } = S, N = gw * gh, list = [], o = CLIFFS;
    // A line runs where the ground passes the mean height of the ground around it: through the middle of the drop,
    // wherever between two cells that lies. Only the crossings at a marked cell, or beside one, are part of a line
    // (by: the greatest mark at or beside each cell; the ground is only looked at two cells to every side of them).
    const B = H.slice(), F = new Float32Array(N).fill(-1), by = new Float32Array(N);
    for (let p = 0; p < o.blur; p++) blur(B, gw, gh);
    for (let k = 0; k < N; k++) {
      if (!mark[k]) continue;
      const x = k % gw, y = (k / gw) | 0;
      for (let j = Math.max(0, y - 2); j <= Math.min(gh - 1, y + 2); j++) for (let i = Math.max(0, x - 2); i <= Math.min(gw - 1, x + 2); i++) {
        const m = j * gw + i;
        F[m] = H[m] - B[m];
        if (Math.abs(i - x) < 2 && Math.abs(j - y) < 2 && mark[k] > by[m]) by[m] = mark[k];
      }
    }
    const jn = (x, y) => Noise.fbm(edgeNoise, x + 80, y + 80, 2); // (a hand-drawn wobble, as the coastline has)
    for (const loop of Geo.contour(F, gw, gh, c)) {
      // Every point of the loop lies between two neighbouring cells: does the ground drop from one to the other there?
      const n = loop.length / 2, drop = new Float32Array(n), lx = new Float32Array(n), ly = new Float32Array(n), sea = new Uint8Array(n);
      let hits = 0;
      for (let i = 0; i < n; i++) {
        const u = loop[2 * i] / c - 0.5, v = loop[2 * i + 1] / c - 0.5, across = Math.abs(v - Math.round(v)) <= Math.abs(u - Math.round(u));
        const i0 = across ? Math.floor(u + 1e-6) : Math.round(u), j0 = across ? Math.round(v) : Math.floor(v + 1e-6);
        if (i0 < 0 || j0 < 0 || (across ? i0 >= gw - 1 || j0 >= gh : i0 >= gw || j0 >= gh - 1)) continue;
        const k1 = j0 * gw + i0, k2 = across ? k1 + 1 : k1 + gw, z = Math.max(by[k1], by[k2]), dh = H[k1] - H[k2];
        if (!z || wb[k1] > 1 || wb[k2] > 1 || Math.abs(dh) < 0.25 * z) continue;
        drop[i] = z; hits++;
        const sg = dh > 0 ? 1 : -1; // toward the lower cell
        if (across) lx[i] = sg; else ly[i] = sg;
        sea[i] = wb[dh > 0 ? k2 : k1] === 1 ? 1 : 0;
      }
      if (hits < o.points) continue;
      // Short gaps are closed (a drop does not stop for a cell); then every unbroken stretch is a line.
      for (let i = 0; i < n; i++) {
        if (drop[i] || !drop[(i + n - 1) % n]) continue;
        let j = i;
        while (j - i < 2 && !drop[(j + 1) % n]) j++;
        if (!drop[(j + 1) % n]) continue;
        for (let q = i; q <= j; q++) { const a = (i + n - 1) % n, m = q % n; drop[m] = Math.min(drop[a], drop[(j + 1) % n]); lx[m] = lx[a]; ly[m] = ly[a]; sea[m] = sea[a]; }
      }
      let start = -1;
      for (let i = 0; i < n; i++) if (!drop[i]) { start = i; break; }
      const runs = [];
      if (start < 0) runs.push({ at: 0, len: n, closed: true });
      else for (let q = 1; q <= n;) {
        if (!drop[(start + q) % n]) { q++; continue; }
        let e = q;
        while (e < n && drop[(start + e) % n]) e++;
        runs.push({ at: (start + q) % n, len: e - q, closed: false });
        q = e;
      }
      for (const run of runs) {
        if (run.len < o.points) continue;
        const m = run.len, idx = i => (run.at + i) % n;
        let p = new Array(2 * m), dr = new Float32Array(m), off = new Float32Array(m), shore = new Float32Array(m);
        for (let i = 0; i < m; i++) { const s = idx(i); p[2 * i] = loop[2 * s]; p[2 * i + 1] = loop[2 * s + 1]; dr[i] = drop[s]; shore[i] = sea[s]; off[i] = sea[s] ? tickLen(drop[s]) + 1.5 : 0; }
        p = wobble(p, run.closed, o.smooth, jn);
        dr = evenOut(dr, run.closed, 3); off = evenOut(off, run.closed, 3); shore = evenOut(shore, run.closed, 3);
        // Which side of the line is the low one; and a sea cliff's line is set back from the shore, where its face ends.
        let side = 0;
        const nrm = new Float32Array(2 * m);
        for (let i = 0; i < m; i++) {
          const a = run.closed ? (i + m - 1) % m : Math.max(0, i - 1), b = run.closed ? (i + 1) % m : Math.min(m - 1, i + 1);
          const tx = p[2 * b] - p[2 * a], ty = p[2 * b + 1] - p[2 * a + 1], L = Math.hypot(tx, ty) || 1;
          nrm[2 * i] = ty / L; nrm[2 * i + 1] = -tx / L; // to the left of the line's direction (y points down)
          side += nrm[2 * i] * lx[idx(i)] + nrm[2 * i + 1] * ly[idx(i)];
        }
        side = side >= 0 ? 1 : -1;
        for (let i = 0; i < m; i++) { p[2 * i] -= nrm[2 * i] * side * off[i]; p[2 * i + 1] -= nrm[2 * i + 1] * side * off[i]; }
        if (Geo.polyLength(p) < (run.closed ? o.ring : o.length)) continue; // (a ring that small is a speck)
        // Its corners are rounded off (twice), so that it stays a smooth line however far the map is zoomed in.
        let cl = { pts: p, drop: dr, shore, back: off };
        for (let pass = 0; pass < 2; pass++) cl = rounded(cl, run.closed);
        list.push(Object.assign(cl, { side, closed: run.closed }));
      }
    }
    return list;
  }

  // The heights of the land, carried on over the sea: every cell of the sea within reach cells of the shore takes
  // the height of the shore nearest to it. (So the sea is no foot of a slope: the land ends at its coast as high as
  // it stands there.)
  function overSea(F, wb, gw, gh, reach = 8) {
    const A = F.slice(), N = gw * gh, seen = new Uint8Array(N);
    let edge = [];
    for (let k = 0; k < N; k++) {
      if (wb[k] !== 1) continue;
      const x = k % gw;
      let h = -1;
      if (x > 0 && wb[k - 1] !== 1) h = F[k - 1];
      if (x < gw - 1 && wb[k + 1] !== 1 && F[k + 1] > h) h = F[k + 1];
      if (k >= gw && wb[k - gw] !== 1 && F[k - gw] > h) h = F[k - gw];
      if (k + gw < N && wb[k + gw] !== 1 && F[k + gw] > h) h = F[k + gw];
      if (h >= 0) { A[k] = h; seen[k] = 1; edge.push(k); }
    }
    for (let d = 1; d < reach && edge.length; d++) {
      const next = [];
      for (const k of edge) {
        const x = k % gw;
        for (const m of [x > 0 ? k - 1 : -1, x < gw - 1 ? k + 1 : -1, k - gw, k + gw]) {
          if (m >= 0 && m < N && wb[m] === 1 && !seen[m]) { A[m] = A[k]; seen[m] = 1; next.push(m); }
        }
      }
      edge = next;
    }
    return A;
  }

  // Light and shade on the slopes of the ground: how much shade every cell takes (0 to RELIEF.most), as a grid to
  // be read smoothly (see Geo.smoothRows): a soft wash, laid on with no edge to it, at any size (see Render).
  // The light falls from the upper left, as it does on every symbol. Every slope is toned a little, the more the
  // steeper it is (tone), so that a rise shows on all its sides; the side away from the light is shaded on top of
  // that (shade). Slopes are measured in RELIEF.z metres to the cell, on ground evened out a little first (smooth:
  // passes), so that the shade lies soft and follows no cell's edge; the darkest shade is come to by degrees (from
  // knee on), and all of it is laid toward the foot of its slope (foot: see below). The sea is no foot of a slope
  // (see overSea). (The hills and mountains painted on the ground are drawn as symbols, with their own shading.)
  // Returns null for land with no slope to shade.
  const LIGHT = [-0.5, -0.5, 0.7071], RELIEF = { z: 110, smooth: 2, tone: 0.16, shade: 0.8, most: 0.5, knee: 0.34, foot: 1.1, least: 0.004 };
  function buildRelief(S, Ht, wb) {
    const { gw, gh, cell: c } = S, N = gw * gh, H = overSea(Ht.ground, wb, gw, gh), R = RELIEF;
    const A = new Float32Array(N), ux = new Float32Array(N), uy = new Float32Array(N);
    for (let p = 0; p < R.smooth; p++) blur(H, gw, gh);
    let any = false;
    for (let j = 0; j < gh; j++) {
      const up = j > 0 ? -gw : 0, dn = j < gh - 1 ? gw : 0;
      for (let i = 0; i < gw; i++) {
        const k = j * gw + i, le = i > 0 ? -1 : 0, ri = i < gw - 1 ? 1 : 0;
        const gx = (H[k + ri + up] + 2 * H[k + ri] + H[k + ri + dn] - H[k + le + up] - 2 * H[k + le] - H[k + le + dn]) / (8 * R.z);
        const gy = (H[k + dn + le] + 2 * H[k + dn] + H[k + dn + ri] - H[k + up + le] - 2 * H[k + up] - H[k + up + ri]) / (8 * R.z);
        if (!gx && !gy) continue;
        // how much less light the slope takes than level ground does (a slope toward the light takes more: none)
        const g = Math.sqrt(gx * gx + gy * gy), v = LIGHT[2] - (LIGHT[2] - LIGHT[0] * gx - LIGHT[1] * gy) / Math.sqrt(g * g + 1);
        let a = R.tone * Math.tanh(2 * g) + Math.max(0, v) * R.shade;
        if (a > R.knee) a = R.knee + (R.most - R.knee) * (1 - Math.exp(-(a - R.knee) / (R.most - R.knee)));
        if (a > R.least) any = true;
        A[k] = a; ux[k] = gx / g; uy[k] = gy / g; // (and which way is uphill)
      }
    }
    if (!any) return null;
    // The shade lies at the foot of what it belongs to, not on its brow: every cell takes the shade found a little
    // way (foot: cells) up its own slope. On an even slope that is the same shade; under a cliff, it brings the
    // shade off the high ground onto the low. Then the shade is evened out once more.
    const B = new Float32Array(N);
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      if (!ux[k] && !uy[k]) continue;
      const x = Math.max(0, Math.min(gw - 1.001, i + ux[k] * R.foot)), y = Math.max(0, Math.min(gh - 1.001, j + uy[k] * R.foot));
      const i0 = x | 0, j0 = y | 0, fx = x - i0, fy = y - j0, m = j0 * gw + i0;
      B[k] = (A[m] * (1 - fx) + A[m + 1] * fx) * (1 - fy) + (A[m + gw] * (1 - fx) + A[m + gw + 1] * fx) * fy;
    }
    blur(B, gw, gh);
    return { F: B, gw, gh, c };
  }

  // Cliffs, as lines to draw: { list (see traceCliffs), line, ticks }. A cliff's line runs along its top, with
  // hachures down its face on the low side. (The shade beside a cliff is part of the light and shade on the ground:
  // see buildRelief.)
  function buildCliffs(S, Ht, wb) {
    const out = { list: [], line: new Path2D(), ticks: new Path2D() };
    if (!Ht.zone) return out;
    const list = out.list = traceCliffs(S, Ht.ground, Ht.zone, wb);
    list.forEach((cl, ci) => {
      const p = cl.pts, m = p.length / 2, total = Geo.polyLength(p);
      // The line along the top. A cliff over the sea has none: the hachures of its face fringe the shore instead.
      for (let i = 0, pen = false; i < (cl.closed ? m : m - 1); i++) {
        const b = (i + 1) % m;
        if (cl.shore[i] > 0.5 && cl.shore[b] > 0.5) { pen = false; continue; }
        if (!pen) out.line.moveTo(p[2 * i], p[2 * i + 1]);
        out.line.lineTo(p[2 * b], p[2 * b + 1]); pen = true;
      }
      // Hachures down the face: a little uneven, longer on a higher cliff, dwindling toward the ends of the line.
      let acc = 0, next = 1.2, t = 0;
      for (let i = 0; i < (cl.closed ? m : m - 1); i++) {
        const b = (i + 1) % m, ax = p[2 * i], ay = p[2 * i + 1], dx = p[2 * b] - ax, dy = p[2 * b + 1] - ay, L = Math.hypot(dx, dy);
        if (!L) continue;
        const nx = dy / L * cl.side, ny = -dx / L * cl.side;
        for (; next <= acc + L; t++) {
          const f = (next - acc) / L, x = ax + dx * f, y = ay + dy * f, h1 = Noise.hash2(ci, t, 71), h2 = Noise.hash2(ci, t, 72);
          const ends = cl.closed ? 1 : Math.min(1, next / 7, (total - next) / 7), lean = (h2 - 0.5) * 0.9;
          if (cl.shore[i] > 0.5) { // those of a sea cliff stand on the shore and reach inland, toward where its top is
            const far = cl.back[i] + 1.5, to = far * (0.45 - 0.5 * h1);
            out.ticks.moveTo(x + nx * far, y + ny * far);
            out.ticks.lineTo(x + nx * to + dx / L * lean, y + ny * to + dy / L * lean);
          } else {
            const len = tickLen(cl.drop[i] + (cl.drop[b] - cl.drop[i]) * f) * (0.65 + 0.6 * h1) * (0.35 + 0.65 * ends);
            out.ticks.moveTo(x, y);
            out.ticks.lineTo(x + nx * len + dx / L * lean, y + ny * len + dy / L * lean);
          }
          next += 2.3 + 0.9 * h2;
        }
        acc += L;
      }
    });
    return out;
  }
  // A traced line with every corner cut (each stretch gives two points, a quarter of the way in from either end);
  // what is known of each point (its drop, shore and back) is carried along. The ends of an open line stay put.
  function rounded(cl, closed) {
    const p = cl.pts, m = p.length / 2, out = { pts: [], drop: [], shore: [], back: [] };
    const put = (i, j, t) => {
      out.pts.push(p[2 * i] + (p[2 * j] - p[2 * i]) * t, p[2 * i + 1] + (p[2 * j + 1] - p[2 * i + 1]) * t);
      for (const k of ['drop', 'shore', 'back']) out[k].push(cl[k][i] + (cl[k][j] - cl[k][i]) * t);
    };
    if (!closed) put(0, 0, 0);
    for (let i = 0; i < (closed ? m : m - 1); i++) { const j = (i + 1) % m; put(i, j, 0.25); put(i, j, 0.75); }
    if (!closed) put(m - 1, m - 1, 0);
    return out;
  }
  // A traced line made smooth (in so many passes) and, with fn, given a hand-drawn wobble (as the coastline has);
  // the ends of an open line stay put.
  function wobble(p, closed, passes, fn) {
    if (closed) return fn ? Geo.jitterClosed(Geo.smoothClosed(p, passes), fn, 0.9, 0.08) : Geo.smoothClosed(p, passes);
    const n = p.length / 2;
    let a = p;
    for (let pass = 0; pass < passes; pass++) {
      const b = a.slice();
      for (let i = 1; i < n - 1; i++) { b[2 * i] = (a[2 * i - 2] + 2 * a[2 * i] + a[2 * i + 2]) / 4; b[2 * i + 1] = (a[2 * i - 1] + 2 * a[2 * i + 1] + a[2 * i + 3]) / 4; }
      a = b;
    }
    if (!fn) return a;
    const o = a.slice();
    for (let i = 1; i < n - 1; i++) {
      const tx = a[2 * i + 2] - a[2 * i - 2], ty = a[2 * i + 3] - a[2 * i - 1], L = Math.hypot(tx, ty) || 1, d = fn(a[2 * i] * 0.08, a[2 * i + 1] * 0.08) * 0.9;
      o[2 * i] = a[2 * i] - ty / L * d; o[2 * i + 1] = a[2 * i + 1] + tx / L * d;
    }
    return o;
  }
  // Values along a line, evened out between neighbours.
  function evenOut(v, closed, passes) {
    const n = v.length;
    let a = v;
    for (let pass = 0; pass < passes; pass++) {
      const b = new Float32Array(n);
      for (let i = 0; i < n; i++) b[i] = (a[closed ? (i + n - 1) % n : Math.max(0, i - 1)] + 2 * a[i] + a[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]) / 4;
      a = b;
    }
    return a;
  }

  // Where a river comes over a cliff, it falls. For every such place: { id: the river's, seg: the stretch of the
  // river it lies on (from its point seg to the next), x, y: where the river meets the cliff's line (the lip of the
  // falls), cx, cy: the way the cliff's line runs there, drop: how far the land drops, in metres }.
  function findFalls(S, cliffs) {
    const out = [];
    if (!cliffs.length || !S.rivers.length) return out;
    const box = p => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } return { x0, y0, x1, y1 }; };
    const lines = cliffs.map(cl => { const p = cl.closed ? cl.pts.concat(cl.pts[0], cl.pts[1]) : cl.pts; return { cl, p, b: box(p) }; });
    for (const r of S.rivers) {
      const rb = box(r.pts);
      for (const { cl, p, b } of lines) {
        if (b.x1 < rb.x0 || b.x0 > rb.x1 || b.y1 < rb.y0 || b.y0 > rb.y1) continue;
        for (let from = 0, guard = 0; guard < 12; guard++) {
          const h = Geo.firstCrossing(r.pts, p, from);
          if (!h) break;
          from = h.seg + 1;
          const i = h.seg, tx = r.pts[2 * i + 2] - r.pts[2 * i], ty = r.pts[2 * i + 3] - r.pts[2 * i + 1];
          const q = Geo.nearestOnPolyline(p, h.x, h.y).i, dx = p[2 * q + 2] - p[2 * q], dy = p[2 * q + 3] - p[2 * q + 1], L = Math.hypot(dx, dy) || 1;
          const nx = dy / L * cl.side, ny = -dx / L * cl.side;
          // It must come down the cliff; and a river that winds along the edge falls once, not at every turn.
          if (tx * nx + ty * ny <= 0 || out.some(o => Math.hypot(o.x - h.x, o.y - h.y) < 30)) continue;
          out.push({ id: r.id, seg: i, x: h.x, y: h.y, cx: dx / L, cy: dy / L, drop: cl.drop[Math.min(q, cl.drop.length - 1)] });
        }
      }
    }
    return out;
  }

  // How the rivers are drawn. A river is drawn where it runs over land in the open, in parts: each a line with the
  // river's width at every point of it.
  //   Where it runs out into the sea or a lake (and where it leaves a lake) it has a mouth. Its last stretch before
  //   the shore widens toward the water (to MOUTH.wide times its width again at the shore, the more the nearer:
  //   bow), over MOUTH.far[0] units and far[1] more for every unit of its width (far[2] at the most); its banks grow
  //   from the river's own outline to the weight of the shoreline (ink), and run out into it; and its water turns
  //   from the river's into that of the sea or the lake (see Render). An outflow narrows from the lake in the same
  //   way (out, outFar). A mouth's shape is carried on past units beyond the shore, so that it reaches the water
  //   whatever the drawn shoreline does there. A river that ends on land within near units of the shore, heading
  //   for it, is carried on to it.
  //   Where it comes over a cliff it falls: the line stops at the lip of the falls and runs on from their foot
  //   (FALLS: they are least units long at the least, one more for every per metres of the drop, most at the most).
  //   A river that falls close by the shore falls into the sea or the lake itself (into), and has no mouth there.
  // Returns { parts: [{ id, pts, w }], mouths: [{ kind: 'sea' or 'lake', water: its water (a path), banks: its two
  // banks (a path), ax: from where the mouth begins to the shore (for the turn of its colour), x, y, r: its place on
  // the shore and half its width there }], falls: [{ x, y: the middle of the lip, tx, ty: the way the water falls,
  // sl: how the lip slants across that (it runs along the cliff's line), len, w: the river's width, into }] }.
  const MOUTH = { wide: 1.5, bow: 2.2, far: [10, 2.2, 28], out: 0.8, outFar: [6, 1.2, 14], past: 6, ink: 1.9, near: 12 };
  const FALLS = { least: 7.5, per: 50, most: 14 };
  function riverCourses(S, bodies, cliffs) {
    const out = { parts: [], mouths: [], falls: [] };
    if (!S.rivers.length) return out;
    const { gw, gh, cell: c, land } = S;
    // The land as a smooth field (the shore lies where it is 127.5), read between the cells.
    const field = (x, y) => {
      const u = Math.max(0, Math.min(gw - 1.001, x / c - 0.5)), v = Math.max(0, Math.min(gh - 1.001, y / c - 0.5)), i = u | 0, j = v | 0, fx = u - i, fy = v - j, k = j * gw + i;
      return (land[k] * (1 - fx) + land[k + 1] * fx) * (1 - fy) + (land[k + gw] * (1 - fx) + land[k + gw + 1] * fx) * fy;
    };
    const inMap = (x, y) => x >= 0 && y >= 0 && x <= gw * c && y <= gh * c;
    // Which water lies at a point, or right beside it.
    const water = (x, y) => {
      const i0 = Math.floor(x / c), j0 = Math.floor(y / c);
      let sea = false;
      for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) {
        if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
        const b = bodies.id[j * gw + i];
        if (b > 1) return 'lake';
        if (b === 1) sea = true;
      }
      return sea ? 'sea' : null;
    };
    // The shore that lies ahead of a point on land, going the way (dx, dy), within `far` units: [x, y, which water].
    const ahead = (x, y, dx, dy, far) => {
      const L = Math.hypot(dx, dy);
      if (!L) return null;
      for (let d = 1; d <= far; d++) {
        const qx = x + dx / L * d, qy = y + dy / L * d;
        if (!inMap(qx, qy)) return null;
        if (field(qx, qy) >= 127.5) continue;
        const kind = water(qx, qy);
        if (!kind) return null;
        let ax = qx, ay = qy, bx = x + dx / L * (d - 1), by = y + dy / L * (d - 1);
        for (let q = 0; q < 8; q++) { const mx = (ax + bx) / 2, my = (ay + by) / 2; if (field(mx, my) >= 127.5) { bx = mx; by = my; } else { ax = mx; ay = my; } }
        return [(ax + bx) / 2, (ay + by) / 2, kind];
      }
      return null;
    };
    // The shape of a mouth. q, w: the river's last stretch before the shore and its width along it, from inland to
    // the shore; wide: by how many times its width it is wider at the shore.
    const mouth = (q, w, wide, kind) => {
      const m0 = q.length / 2, dx = q[2 * m0 - 2] - q[2 * Math.max(0, m0 - 3)], dy = q[2 * m0 - 1] - q[2 * Math.max(0, m0 - 3) + 1], dl = Math.hypot(dx, dy) || 1;
      q = q.slice(); w = w.slice();
      for (let e = 1; e <= 2; e++) { q.push(q[2 * m0 - 2] + dx / dl * MOUTH.past * e / 2, q[2 * m0 - 1] + dy / dl * MOUTH.past * e / 2); w.push(w[m0 - 1]); }
      const m = q.length / 2, u = [0];
      for (let i = 1; i < m; i++) u.push(u[i - 1] + Math.hypot(q[2 * i] - q[2 * i - 2], q[2 * i + 1] - q[2 * i - 1]));
      const D = u[m0 - 1] || 1, L = [], R = [], Lo = [], Ro = [];
      let r = 0;
      for (let i = 0; i < m; i++) {
        const a = Math.max(0, i - 1), b = Math.min(m - 1, i + 1), tx = q[2 * b] - q[2 * a], ty = q[2 * b + 1] - q[2 * a + 1], T = Math.hypot(tx, ty) || 1, nx = -ty / T, ny = tx / T;
        const f = Math.min(1.3, u[i] / D), hw = w[i] / 2 * (1 + wide * Math.pow(f, MOUTH.bow)), t0 = 0.7 + Math.min(0.5, 0.04 * w[i]);
        const ink = hw + t0 + (MOUTH.ink - t0) * Math.pow(Math.min(1, f), 1.5), inner = Math.max(0, hw - 0.3);
        if (i === m0 - 1) r = hw;
        L.push(q[2 * i] + nx * hw, q[2 * i + 1] + ny * hw); R.push(q[2 * i] - nx * hw, q[2 * i + 1] - ny * hw);
        Lo.push(q[2 * i] + nx * ink, q[2 * i + 1] + ny * ink, q[2 * i] + nx * inner, q[2 * i + 1] + ny * inner);
        Ro.push(q[2 * i] - nx * ink, q[2 * i + 1] - ny * ink, q[2 * i] - nx * inner, q[2 * i + 1] - ny * inner);
      }
      const water = new Path2D(), banks = new Path2D();
      water.moveTo(L[0], L[1]);
      for (let i = 1; i < m; i++) water.lineTo(L[2 * i], L[2 * i + 1]);
      for (let i = m - 1; i >= 0; i--) water.lineTo(R[2 * i], R[2 * i + 1]);
      water.closePath();
      for (const B of [Lo, Ro]) { // (each bank a ribbon: out along its outer edge, back along its inner)
        banks.moveTo(B[0], B[1]);
        for (let i = 1; i < m; i++) banks.lineTo(B[4 * i], B[4 * i + 1]);
        for (let i = m - 1; i >= 0; i--) banks.lineTo(B[4 * i + 2], B[4 * i + 3]);
        banks.closePath();
      }
      return { kind, water, banks, ax: [q[0], q[1], q[2 * m0 - 2], q[2 * m0 - 1]], x: q[2 * m0 - 2], y: q[2 * m0 - 1], r, line: q.slice(0, 2 * m0) };
    };
    const allFalls = findFalls(S, cliffs);
    for (const r of S.rivers) {
      const p = r.pts, n = p.length / 2;
      if (n < 2) continue;
      const W = RW.get(r.id), w0 = Math.min(0.7, r.width * 0.5);
      const wAt = i => (W ? W[Math.min(W.length - 1, i)] : (w0 + (r.width - w0) * Math.pow(i / Math.max(1, n - 1), 0.8)) * LK);
      const dry = new Uint8Array(n);
      for (let i = 0; i < n; i++) dry[i] = inMap(p[2 * i], p[2 * i + 1]) && field(p[2 * i], p[2 * i + 1]) >= 127.5 ? 1 : 0;
      // Where the shore lies between a point of the river in the water (iw) and the next one on land (il).
      const shore = (iw, il) => {
        let ax = p[2 * iw], ay = p[2 * iw + 1], bx = p[2 * il], by = p[2 * il + 1];
        for (let q = 0; q < 8; q++) { const mx = (ax + bx) / 2, my = (ay + by) / 2; if (field(mx, my) >= 127.5) { bx = mx; by = my; } else { ax = mx; ay = my; } }
        return [(ax + bx) / 2, (ay + by) / 2];
      };
      const falls = allFalls.filter(f => f.id === r.id).sort((a, b) => a.seg - b.seg);
      for (let a = 0; a < n;) {
        if (!dry[a]) { a++; continue; }
        let b = a;
        while (b + 1 < n && dry[b + 1]) b++;
        // The stretch from point a to point b lies on land: its line and widths, from shore to shore where it comes
        // from the water (from) or runs into it (to).
        const line = [], wid = [];
        let from = null, to = null;
        if (a > 0 && inMap(p[2 * a - 2], p[2 * a - 1]) && (from = water(p[2 * a - 2], p[2 * a - 1]))) { const s = shore(a - 1, a); line.push(s[0], s[1]); wid.push(wAt(a)); }
        else if (a === 0 && b > 0) { // (a river that begins right at a lake's shore runs out of the lake)
          const s = ahead(p[0], p[1], p[0] - p[2 * Math.min(b, 3)], p[1] - p[2 * Math.min(b, 3) + 1], MOUTH.near / 2);
          if (s && s[2] === 'lake') { line.push(s[0], s[1]); wid.push(wAt(0)); from = s[2]; }
        }
        const off = line.length / 2 - a;
        for (let i = a; i <= b; i++) { line.push(p[2 * i], p[2 * i + 1]); wid.push(wAt(i)); }
        if (b < n - 1 && inMap(p[2 * b + 2], p[2 * b + 3]) && (to = water(p[2 * b + 2], p[2 * b + 3]))) { const s = shore(b + 1, b); line.push(s[0], s[1]); wid.push(wAt(b)); }
        else if (b === n - 1 && b > a && !S.rivers.some(o => o !== r && Geo.nearestOnPolyline(o.pts, p[2 * b], p[2 * b + 1]).d < o.width / 2 + 6)) {
          // (a river that ends just short of the shore, and not in another river, runs on into the water)
          const e = Math.max(a, b - 3), s = ahead(p[2 * b], p[2 * b + 1], p[2 * b] - p[2 * e], p[2 * b + 1] - p[2 * e + 1], MOUTH.near);
          if (s) { line.push(s[0], s[1]); wid.push(wAt(b)); to = s[2]; }
        }
        const m = line.length / 2, len = [0];
        for (let i = 1; i < m; i++) len.push(len[i - 1] + Math.hypot(line[2 * i] - line[2 * i - 2], line[2 * i + 1] - line[2 * i - 1]));
        const total = len[m - 1];
        a = b + 1;
        if (m < 2 || total < 0.5) continue;
        // (a point of the stretch and the river's width there, by how far along the stretch it lies; and the part of
        // the stretch between two such places)
        const at = s => {
          let i = 1;
          while (i < m - 1 && len[i] < s) i++;
          const t = len[i] > len[i - 1] ? Math.max(0, Math.min(1, (s - len[i - 1]) / (len[i] - len[i - 1]))) : 0;
          return [line[2 * i - 2] + (line[2 * i] - line[2 * i - 2]) * t, line[2 * i - 1] + (line[2 * i + 1] - line[2 * i - 1]) * t, wid[i - 1] + (wid[i] - wid[i - 1]) * t];
        };
        const cut = (s0, s1) => {
          const A = at(s0), B = at(s1), pts = [A[0], A[1]], w = [A[2]];
          for (let i = 0; i < m; i++) if (len[i] > s0 + 0.05 && len[i] < s1 - 0.05) { pts.push(line[2 * i], line[2 * i + 1]); w.push(wid[i]); }
          pts.push(B[0], B[1]); w.push(B[2]);
          return { pts, w };
        };
        // Its falls: each takes a stretch out of the line, from its lip to its foot.
        let s = 0, open = true; // (how far along the stretch the river is drawn from; and whether it still runs on)
        const pieces = [];
        for (const f of falls) {
          const i = f.seg + off;
          if (i < 0 || i >= m - 1 || !open) continue;
          const lip = len[i] + Math.hypot(f.x - line[2 * i], f.y - line[2 * i + 1]);
          if (lip < s) continue;
          const fall = Math.max(FALLS.least, Math.min(FALLS.most, 6 + f.drop / FALLS.per)), foot = lip + fall, A = at(lip), w = A[2];
          let into = null, F;
          if (foot >= total - 1) { open = false; into = to; F = [A[0], A[1]]; }
          else F = at(foot);
          // (the way the water falls: from the lip to the foot, or where the river ends at the falls, as it ran there)
          const E = into || !open ? at(Math.min(total, lip + 1.5)) : F, B0 = at(Math.max(0, lip - 1.5));
          let tx = (into || !open ? E[0] - B0[0] : F[0] - A[0]), ty = (into || !open ? E[1] - B0[1] : F[1] - A[1]);
          const T = Math.hypot(tx, ty) || 1;
          tx /= T; ty /= T;
          // (how the lip slants: how far it runs along the fall for every unit across it)
          const across = f.cx * -ty + f.cy * tx, along = f.cx * tx + f.cy * ty, sl = Math.abs(across) < 0.25 ? 0 : Math.max(-0.35, Math.min(0.35, along / across));
          if (lip - s > 0.5) pieces.push(cut(s, lip));
          out.falls.push({ x: A[0], y: A[1], tx, ty, sl, len: open ? Math.hypot(F[0] - A[0], F[1] - A[1]) : fall, w, into: open ? null : into || 'land' });
          s = foot;
        }
        if (!open) { for (const pc of pieces) out.parts.push({ id: r.id, pts: Float32Array.from(pc.pts), w: Float32Array.from(pc.w) }); continue; }
        // Its mouths: at the end where it runs into the water, at the start where it comes out of it.
        const w1 = at(total)[2], wS = at(s)[2];
        let near = s === 0 && from ?Math.max(MOUTH.outFar[0], Math.min(MOUTH.outFar[2], MOUTH.outFar[0] + MOUTH.outFar[1] * wS)) : 0;
        let far = to ? Math.max(MOUTH.far[0], Math.min(MOUTH.far[2], MOUTH.far[0] + MOUTH.far[1] * w1)) : 0;
        const room = total - s;
        if (near + far > room - 2) { const k = Math.max(0, room - 2) / (near + far); near *= k; far *= k; }
        if (near > 1.5) { const pc = cut(s, s + near); out.mouths.push(mouth(reversed(pc.pts), pc.w.slice().reverse(), MOUTH.out * Math.min(1, near / MOUTH.outFar[0]), from)); } else near = 0;
        if (far > 1.5) { const pc = cut(total - far, total); out.mouths.push(mouth(pc.pts, pc.w, MOUTH.wide * Math.min(1, far / MOUTH.far[0]), to)); } else far = 0;
        if (room - near - far > 0.5) pieces.push(cut(s + near, total - far));
        for (const pc of pieces) out.parts.push({ id: r.id, pts: Float32Array.from(pc.pts), w: Float32Array.from(pc.w) });
      }
    }
    return out;
  }
  const reversed = q => { const o = []; for (let i = q.length - 2; i >= 0; i -= 2) o.push(q[i], q[i + 1]); return o; };

  // What surrounds each settlement: architectural style, nearby coast (-> harbor), river (-> mill).
  function settlementInfo(S) {
    const { cell: c, gw, gh, land, ter } = S, bio = bioOf(S);
    const at = (x, y) => { const i = Math.floor(x / c), j = Math.floor(y / c); return i < 0 || j < 0 || i >= gw || j >= gh ? -1 : j * gw + i; };
    const isWater = (x, y) => { const k = at(x, y); return k < 0 || land[k] < 128; };
    const info = new Map();
    for (const t of S.cities) {
      const R = Settlements.radius(t), cnt = new Array(8).fill(0), bcnt = new Array(8).fill(0);
      let n = 0;
      for (let dy = -56; dy <= 56; dy += 8) for (let dx = -56; dx <= 56; dx += 8) {
        if (dx * dx + dy * dy > 56 * 56) continue;
        const k = at(t.x + dx, t.y + dy);
        n++;
        if (k >= 0 && land[k] >= 128) { cnt[ter[k]]++; bcnt[bio[k]]++; }
      }
      const f = i => cnt[i] / n, fb = i => bcnt[i] / n, kc = at(t.x, t.y), centre = kc >= 0 ? ter[kc] : 0, bc = kc >= 0 ? bio[kc] : 0;
      // The biome decides first, then the terrain around the settlement.
      let style = 'temperate';
      if (fb(B_CURSED) > 0.25 || bc === B_CURSED) style = 'cursed';
      else if (fb(B_BLESSED) > 0.25 || bc === B_BLESSED) style = 'blessed';
      else if (fb(B_SHROOM) > 0.25 || bc === B_SHROOM) style = 'fungal';
      else if (fb(B_TUNDRA) + fb(B_GLACIER) > 0.3 || bc === B_TUNDRA || bc === B_GLACIER) style = 'polar';
      else if (fb(B_JUNGLE) > 0.3 || bc === B_JUNGLE) style = 'jungle';
      else if (fb(B_ASH) > 0.2 || bc === B_ASH) style = 'mountain';
      else if (f(5) > 0.25 || centre === 5) style = 'desert';
      else if (f(6) > 0.3 || centre === 6) style = 'marsh';
      else if (f(2) > 0.3 || centre === 2) style = 'northern';
      else if (f(3) + f(4) > 0.35 || centre === 3) style = 'mountain';
      else if (f(1) > 0.4 || centre === 1) style = 'woodland';
      if (t.style && t.style !== 'auto') style = t.style;

      // Nearest water: cast rays, average the directions that hit closest.
      const hits = [];
      for (let a = 0; a < 24; a++) {
        const ang = a / 24 * Math.PI * 2, ux = Math.cos(ang), uy = Math.sin(ang);
        for (let r = 4; r <= R + 40; r += 3) if (isWater(t.x + ux * r, t.y + uy * r)) { hits.push({ ang, r }); break; }
      }
      let coast = null;
      if (hits.length) {
        const minR = Math.min(...hits.map(h => h.r));
        let sx = 0, sy = 0;
        for (const h of hits) if (h.r <= minR + 6) { sx += Math.cos(h.ang); sy += Math.sin(h.ang); }
        coast = { ang: Math.atan2(sy, sx), r: minR };
      }
      const wants = t.harbor === 'yes' || t.cls === 'harbor' || (t.harbor !== 'no' && coast && coast.r <= R + 34 && Settlements.HARBOR_CLASSES.includes(t.cls));
      const I = { style, harbor: null, mill: null, shift: null, blocked: (x, y, r) => isWater(x, y) || S.rivers.some(rv => Geo.nearestOnPolyline(rv.pts, x, y).d < r + rv.width / 2 + 2) };
      if (wants && t.harbor !== 'no') {
        const h = coast || { ang: Math.PI / 2, r: R + 5 };
        if (coast && h.r < R * 0.9) { const d = R * 0.9 - h.r; I.shift = [-Math.cos(h.ang) * d, -Math.sin(h.ang) * d]; }
        I.harbor = Settlements.harborLayout(t, h, isWater);
      }
      if ((['village', 'farm', 'town'].includes(t.cls) && t.stage >= 2) || (t.cls === 'forester' && t.stage >= 3)) {
        let best = null;
        for (const rv of S.rivers) { const q = Geo.nearestOnPolyline(rv.pts, t.x, t.y); if (q.d < R + 16 && (!best || q.d < best.d)) best = q; }
        if (best && !isWater(best.x, best.y)) I.mill = { x: best.x, y: best.y };
      }
      info.set(t.id, I);
    }
    return info;
  }

  // River width along its course. A river swells from its source; where a tributary joins, its flow is
  // added downstream (widths combine like discharge: w = sqrt(w1^2 + w2^2)).
  let RW = new Map(), LK = 1, RK = 1; // (LK, RK: how much wider than usual rivers and roads are drawn, see Settlements.lineScale)
  // Width is discharge-based (w² adds up at confluences). A lake passes on what flows into it, shared among
  // its outflows in proportion to their own set sizes (width²), so a lake fed by one big river can spill
  // into one large and one small river. Outflows leave the lake at full width.
  // A river that starts on another is a fork of it: there the water divides between the two, again in proportion to
  // their set sizes, and both run on narrower.
  function riverWidths(S, bodies) {
    const W = new Map(), joins = new Map(), forks = new Map(), forkOf = new Map(), forkQ = new Map(), visiting = new Set(), asking = new Set();
    const bodyAt = (x, y) => {
      const i = Math.floor(x / S.cell), j = Math.floor(y / S.cell);
      return !bodies || i < 0 || j < 0 || i >= S.gw || j >= S.gh ? 0 : bodies.id[j * S.gw + i];
    };
    const lakeIn = new Map(), lakeOut = new Map(), push = (m, b, r) => { if (!m.has(b)) m.set(b, []); m.get(b).push(r); };
    for (const r of S.rivers) {
      const e = bodyAt(r.pts[r.pts.length - 2], r.pts[r.pts.length - 1]), s = bodyAt(r.pts[0], r.pts[1]);
      if (e > 1) push(lakeIn, e, r);
      if (s > 1) push(lakeOut, s, r);
    }
    // Discharge leaving the lake through outflow r.
    const lakeShare = r => {
      const b = bodyAt(r.pts[0], r.pts[1]), outs = lakeOut.get(b);
      const own = outs.reduce((a, o) => a + o.width * o.width, 0);
      let qin = 0;
      for (const t of lakeIn.get(b) || []) { if (t === r) continue; const tw = compute(t); if (tw) qin += tw[tw.length - 1] ** 2; }
      return Math.max(qin, own) * (r.width * r.width) / own;
    };
    for (const r of S.rivers) {
      const n = r.pts.length, ex = r.pts[n - 2], ey = r.pts[n - 1], sx = r.pts[0], sy = r.pts[1];
      let best = null, src = null;
      for (const o of S.rivers) {
        if (o === r) continue;
        const q = Geo.nearestOnPolyline(o.pts, ex, ey);
        if (q.d < o.width / 2 + 6 && (!best || q.d < best.q.d)) best = { o, q };
        const s = Geo.nearestOnPolyline(o.pts, sx, sy); // a fork starts right on the line of the river it leaves
        if (s.d < 3 && (!src || s.d < src.q.d)) src = { o, q: s };
      }
      if (best) push(joins, best.o.id, { j: best.q.i + 1, trib: r });
      if (src && bodyAt(sx, sy) <= 1) { push(forks, src.o.id, { j: src.q.i + 1, fork: r }); forkOf.set(r.id, src.o); }
    }
    const compute = r => {
      if (W.has(r.id)) return W.get(r.id);
      if (visiting.has(r.id)) return null;
      // A fork is given its share where the river it leaves is worked out: that one first.
      if (forkOf.has(r.id) && !forkQ.has(r.id) && !asking.has(r.id)) {
        asking.add(r.id); compute(forkOf.get(r.id)); asking.delete(r.id);
        if (W.has(r.id)) return W.get(r.id);
      }
      visiting.add(r.id);
      // A river springing from a source starts thin and grows; a lake outflow and a fork carry their share from the start.
      const q0 = bodyAt(r.pts[0], r.pts[1]) > 1 ? lakeShare(r) : forkQ.has(r.id) ? forkQ.get(r.id) : -1;
      const n = r.pts.length / 2, w0 = Math.min(0.7, r.width * 0.5), arr = new Float32Array(n);
      // What happens along it, in order: tributaries bring their water (trib), forks take their share away (fork).
      const events = (joins.get(r.id) || []).concat(forks.get(r.id) || []).sort((a, b) => a.j - b.j);
      let e = 0, more = 0;
      for (let i = 0; i < n; i++) {
        const own = w0 + (r.width - w0) * Math.pow(i / Math.max(1, n - 1), 0.8), q = q0 >= 0 ? q0 : own * own;
        for (; e < events.length && events[e].j <= i; e++) {
          const { trib, fork } = events[e];
          if (trib) { const tw = compute(trib); if (tw) more += tw[tw.length - 1] ** 2; continue; }
          // A fork at the very end of a river carries all of it on.
          const take = i >= n - 1 ? q + more : (q + more) * fork.width * fork.width / (fork.width * fork.width + r.width * r.width);
          forkQ.set(fork.id, take);
          if (i < n - 1) more -= take;
        }
        arr[i] = Math.min(18, Math.sqrt(q + more));
      }
      visiting.delete(r.id);
      W.set(r.id, arr);
      return arr;
    };
    for (const r of S.rivers) compute(r);
    return W;
  }
  function widthAt(r, t) {
    const a = RW.get(r.id);
    if (!a) return r.width * LK;
    return a[Math.max(0, Math.min(a.length - 1, Math.round(t * (a.length - 1))))];
  }

  // Roads through mountains run in tunnels (hidden, with portals at both ends); over open water they
  // run on long bridges. Returns the visible parts of each road for drawing and clearing.
  let RP = null;
  // A road crosses a cliff in one case only: over a ravine, on a bridge. A ravine is where the ground drops over a
  // cliff and comes up again over another to about the height it had (within RAVINE.level metres), no more than
  // max units further on, having been RAVINE.deep metres or more lower in between and nowhere higher. How far a
  // bridge reaches depends on the road (RAVINE.reach, by its size: a footpath has a fallen tree to cross on, a
  // paved merchant route a great bridge of stone), and RAVINE.kinds is what each is drawn as.
  // p: a line as points; wall: the cells a cliff lies in; ground: how high every cell lies. Returns the stretches of
  // the line that cross a ravine, as [a, b]: the last point before it and the first one after.
  const RAVINE = { level: 15, deep: 25, max: 80, reach: [0, 20, 28, 40, 56, 80], kinds: ['', 'log', 'rope', 'wood', 'stone', 'great'] };
  const PORTAL_CLEAR = 16; // how far from the edge of a settlement the mouth of a tunnel stands, at the least (map units: clear of its fields too)
  function ravineSpans(S, ground, wall, p, max = RAVINE.max) {
    const out = [], n = p.length / 2, { gw, gh, cell: c, land } = S;
    if (!wall || !ground) return out;
    const cellOf = i => { const x = Math.floor(p[2 * i] / c), y = Math.floor(p[2 * i + 1] / c); return x < 0 || y < 0 || x >= gw || y >= gh ? -1 : y * gw + x; };
    for (let i = 1; i < n; i++) {
      const k = cellOf(i), ka = cellOf(i - 1);
      if (k < 0 || !wall[k] || ka < 0 || wall[ka] || land[ka] < 128) continue;
      const ga = ground[ka];
      let lo = Infinity, hi = -Infinity, len = 0, found = -1;
      for (let b = i; b < n; b++) {
        len += Math.hypot(p[2 * b] - p[2 * b - 2], p[2 * b + 1] - p[2 * b - 1]);
        const kb = cellOf(b);
        if (len > max || kb < 0 || land[kb] < 128) break;
        const gb = ground[kb];
        if (!wall[kb] && Math.abs(gb - ga) <= RAVINE.level && lo <= Math.min(ga, gb) - RAVINE.deep && hi <= Math.max(ga, gb) + RAVINE.level) { found = b; break; }
        if (gb < lo) lo = gb;
        if (gb > hi) hi = gb;
      }
      if (found > 0) { out.push([i - 1, found]); i = found; }
    }
    return out;
  }
  function roadStructures(S, mtn, ground, zone) {
    const { cell: c, gw, gh, land, ter } = S, parts = new Map(), portals = [], spans = [], ravines = [];
    const kind = (x, y) => {
      const i = Math.floor(x / c), j = Math.floor(y / c);
      if (i < 0 || j < 0 || i >= gw || j >= gh) return 0;
      const k = j * gw + i;
      return land[k] < 128 ? 1 : (mtn ? mtn[k] : ter[k] === 3) ? 2 : 0;
    };
    // (a tunnel does not begin under a settlement: its mouth stands PORTAL_CLEAR map units clear of the place's
    // edge, and the road runs open from the place to it)
    const places = S.cities.map(t => ({ x: t.x, y: t.y, r: Settlements.radius(t) + PORTAL_CLEAR }));
    const inPlace = (x, y) => places.some(t => (x - t.x) * (x - t.x) + (y - t.y) * (y - t.y) < t.r * t.r);
    for (const r of S.roads) {
      if (r.style === 'sea') continue;
      const p = Geo.resample(r.pts, 3), n = p.length / 2, K = [];
      for (let i = 0; i < n; i++) K.push(kind(p[2 * i], p[2 * i + 1]));
      // ignore one-point flickers at terrain edges
      for (let i = 1; i < n - 1; i++) if (K[i] !== K[i - 1] && K[i] !== K[i + 1]) K[i] = K[i - 1];
      // A tunnel carries on under short slits between peaks (the router treats them as mountain too).
      if (r.tunnel) for (let i = 0; i < n; i++) {
        if (K[i] !== 2) continue;
        let j = i + 1;
        while (j < n && K[j] === 0) j++;
        if (j < n && K[j] === 2 && j - i - 1 <= 7) for (let q = i + 1; q < j; q++) K[q] = 2;
      }
      const vis = [];
      let cur = [];
      for (let i = 0; i < n; ) {
        let j = i;
        while (j + 1 < n && K[j + 1] === K[i]) j++;
        // (where the mountain stretch begins or ends inside a settlement, the tunnel begins beyond it)
        let a = i, b = j;
        if (K[i] === 2 && r.tunnel) {
          while (a < b && inPlace(p[2 * a], p[2 * a + 1])) a++;
          while (b > a && inPlace(p[2 * b], p[2 * b + 1])) b--;
        }
        const x0 = p[2 * a], y0 = p[2 * a + 1], x1 = p[2 * b], y1 = p[2 * b + 1];
        if (K[i] === 2 && r.tunnel && b - a >= 10) { // at least ~30 units, shorter ones read as a pass
          // tunnel: close the visible part, add portals facing along the road
          for (let q = i; q <= a; q++) cur.push(p[2 * q], p[2 * q + 1]);
          if (cur.length >= 4) vis.push(cur);
          const ang = Math.atan2(y1 - y0, x1 - x0);
          portals.push({ x: x0, y: y0, ang }, { x: x1, y: y1, ang: ang + Math.PI });
          cur = [];
          for (let q = b; q <= j; q++) cur.push(p[2 * q], p[2 * q + 1]);
        } else {
          for (let q = i; q <= j; q++) cur.push(p[2 * q], p[2 * q + 1]);
          if (K[i] === 1 && j - i >= 1) {
            const a = Math.max(0, i - 1), b = Math.min(n - 1, j + 1), sp = [];
            for (let q = a; q <= b; q++) sp.push(p[2 * q], p[2 * q + 1]);
            sp.paved = roadSize(r) >= 5; sp.high = roadSize(r) === 4;
            spans.push(sp);
          }
        }
        i = j + 1;
      }
      if (cur.length >= 4) vis.push(cur);
      parts.set(r.id, vis);
      // Over a ravine the road runs on a bridge, from rim to rim.
      for (const [a, b] of ravineSpans(S, ground, zone, p, RAVINE.reach[roadSize(r)])) {
        const sp = [];
        for (let q = a; q <= b; q++) sp.push(p[2 * q], p[2 * q + 1]);
        sp.kind = RAVINE.kinds[roadSize(r)];
        sp.high = roadSize(r) === 4;
        spans.push(sp); ravines.push(sp);
      }
    }
    RP = parts;
    return { parts, portals, spans, ravines };
  }

  // Stretches of river running through mountains become canyons.
  function findCanyons(S) {
    const { cell: c, gw, gh, land, ter } = S, out = [];
    const mtn = (x, y) => {
      let m = 0, n = 0;
      for (let dy = -8; dy <= 8; dy += 8) for (let dx = -8; dx <= 8; dx += 8) {
        const i = Math.floor((x + dx) / c), j = Math.floor((y + dy) / c);
        if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
        n++;
        const k = j * gw + i;
        if (land[k] >= 128 && ter[k] === 3) m++;
      }
      return n && m / n >= 0.5;
    };
    for (const r of S.rivers) {
      const p = Geo.resample(r.pts, 3), n = p.length / 2;
      let run = [], w = 0;
      const flush = () => { if (run.length >= 16) out.push({ pts: run, w: w / (run.length / 2) }); run = []; w = 0; };
      for (let i = 0; i < n; i++) {
        if (mtn(p[2 * i], p[2 * i + 1])) { run.push(p[2 * i], p[2 * i + 1]); w += widthAt(r, i / Math.max(1, n - 1)); }
        else flush();
      }
      flush();
    }
    return out;
  }

  // Road crossings and T-junctions (away from settlements) get a crossroads marker.
  function findJunctions(S) {
    const roads = S.roads.filter(r => r.style !== 'sea'), out = [];
    const add = (x, y) => {
      if (S.cities.some(c => Math.hypot(c.x - x, c.y - y) < Settlements.radius(c) + 25)) return;
      if (out.some(o => Math.hypot(o.x - x, o.y - y) < 45)) return;
      out.push({ x, y });
    };
    for (const r of roads) {
      const n = r.pts.length;
      for (const [ex, ey] of [[r.pts[0], r.pts[1]], [r.pts[n - 2], r.pts[n - 1]]]) {
        for (const o of roads) {
          if (o === r) continue;
          const m = o.pts.length;
          if (Math.hypot(o.pts[0] - ex, o.pts[1] - ey) < 6 || Math.hypot(o.pts[m - 2] - ex, o.pts[m - 1] - ey) < 6) continue;
          const q = Geo.nearestOnPolyline(o.pts, ex, ey);
          if (q.d < 3) add(q.x, q.y);
        }
      }
    }
    for (let a = 0; a < roads.length; a++) for (let b = a + 1; b < roads.length; b++) {
      let from = 0;
      for (let guard = 0; guard < 20; guard++) {
        const h = Geo.firstCrossing(roads[a].pts, roads[b].pts, from);
        if (!h) break;
        add(h.x, h.y);
        from = h.seg + 1;
      }
    }
    return out;
  }

  // Where roads cross rivers: stone bridges for wide rivers, wooden for narrow ones, fords for trails.
  function findBridges(S) {
    const out = [];
    const bbox = p => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } return { x0, y0, x1, y1 }; };
    const rivers = S.rivers.map(r => ({ r, b: bbox(r.pts) }));
    for (const road of S.roads) {
      if (road.style === 'sea') continue;
      const p = road.pts, rb = bbox(p);
      for (const { r, b } of rivers) {
        if (b.x1 < rb.x0 || b.x0 > rb.x1 || b.y1 < rb.y0 || b.y0 > rb.y1) continue;
        const q = r.pts, nq = q.length / 2;
        for (let i = 0; i < p.length - 2; i += 2) {
          const ax = p[i], ay = p[i + 1], bx = p[i + 2], by = p[i + 3];
          const sx0 = Math.min(ax, bx), sx1 = Math.max(ax, bx), sy0 = Math.min(ay, by), sy1 = Math.max(ay, by);
          if (sx1 < b.x0 || sx0 > b.x1 || sy1 < b.y0 || sy0 > b.y1) continue;
          const rx = bx - ax, ry = by - ay;
          for (let j = 0; j < q.length - 2; j += 2) {
            const cx = q[j], cy = q[j + 1], dx = q[j + 2], dy = q[j + 3];
            if (Math.max(cx, dx) < sx0 || Math.min(cx, dx) > sx1 || Math.max(cy, dy) < sy0 || Math.min(cy, dy) > sy1) continue;
            const qx = dx - cx, qy = dy - cy, den = rx * qy - ry * qx;
            if (!den) continue;
            const t = ((cx - ax) * qy - (cy - ay) * qx) / den, u = ((cx - ax) * ry - (cy - ay) * rx) / den;
            if (t < 0 || t > 1 || u < 0 || u > 1) continue;
            const X = ax + rx * t, Y = ay + ry * t;
            if (out.some(o => Math.hypot(o.x - X, o.y - Y) < 8)) continue;
            const w = widthAt(r, (j / 2) / Math.max(1, nq - 1));
            out.push({ x: X, y: Y, ang: Math.atan2(ry, rx), w, kind: roadSize(road) <= 1 ? 'ford' : roadSize(road) >= 5 || (roadSize(road) >= 3 && w > 3.2) ? 'stone' : 'wood' });
          }
        }
      }
    }
    return out;
  }

  // Cells kept free of terrain glyphs: around rivers, roads, cliffs, settlements and their names.
  function buildClear(S, cityInfo, canyons = [], spots = [], cliffs = [], wet = []) {
    const { gw, gh, cell: c } = S;
    // bit 1: keep clear; bit 2: a line (road or river) that terrain glyphs must not be drawn over.
    const M = new Uint8Array(gw * gh);
    let bit = 1;
    const disc = (x, y, r) => {
      const i0 = Math.max(0, Math.floor((x - r) / c)), i1 = Math.min(gw - 1, Math.floor((x + r) / c));
      const j0 = Math.max(0, Math.floor((y - r) / c)), j1 = Math.min(gh - 1, Math.floor((y + r) / c));
      const r2 = r * r;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const dx = (i + 0.5) * c - x, dy = (j + 0.5) * c - y;
        if (dx * dx + dy * dy <= r2) M[j * gw + i] |= bit;
      }
    };
    const box = (x0, y0, x1, y1) => {
      const i0 = Math.max(0, Math.floor(x0 / c)), i1 = Math.min(gw - 1, Math.floor(x1 / c));
      const j0 = Math.max(0, Math.floor(y0 / c)), j1 = Math.min(gh - 1, Math.floor(y1 / c));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) M[j * gw + i] = 1;
    };
    bit = 3;
    for (const r of S.rivers) {
      const p = Geo.resample(r.pts, 3);
      for (let i = 0; i < p.length; i += 2) disc(p[i], p[i + 1], widthAt(r, i / Math.max(1, p.length - 2)) * 0.5 + 3.5);
    }
    for (const r of S.roads) {
      if (r.style === 'sea') continue;
      for (const part of (RP && RP.get(r.id)) || [r.pts]) {
        const p = Geo.resample(part, 3);
        for (let i = 0; i < p.length; i += 2) disc(p[i], p[i + 1], 2.4 + roadSize(r) * 0.6 * RK);
      }
    }
    // A cliff's line and its face below it.
    for (const cl of cliffs) {
      const p = cl.pts, m = p.length / 2;
      for (let i = 0; i < m; i++) {
        const a = cl.closed ? (i + m - 1) % m : Math.max(0, i - 1), b = cl.closed ? (i + 1) % m : Math.min(m - 1, i + 1);
        const tx = p[2 * b] - p[2 * a], ty = p[2 * b + 1] - p[2 * a + 1], L = Math.hypot(tx, ty) || 1, h = tickLen(cl.drop[i]) / 2;
        disc(p[2 * i] + ty / L * cl.side * h, p[2 * i + 1] - tx / L * cl.side * h, h + 2.5);
      }
    }
    for (const sp of wet) disc(sp.x, sp.y, sp.r);
    bit = 1;
    for (const sp of spots) disc(sp.x, sp.y, 11);
    for (const cy of canyons) for (let i = 0; i < cy.pts.length; i += 2) disc(cy.pts[i], cy.pts[i + 1], cy.w / 2 + 7);
    for (const t of S.cities) {
      const I = cityInfo.get(t.id), sx = I && I.shift ? I.shift[0] : 0, sy = I && I.shift ? I.shift[1] : 0;
      disc(t.x + sx, t.y + sy, Settlements.radius(t) + 6);
      if (I && I.mill) disc(I.mill.x, I.mill.y, 9);
      if (I && I.harbor && I.harbor.lighthouse) disc(I.harbor.lighthouse.x, I.harbor.lighthouse.y, 7);
      const L = Settlements.label(t);
      if (L) box(L.box.x0 - 3, L.box.y0 - 3, L.box.x1 + 3, L.box.y1 + 3);
    }
    for (const m of S.landmarks || []) {
      const B = Landmarks.bounds(m), L = Landmarks.label(m);
      box(B.x0, B.y0, B.x1, B.y1);
      if (L) box(L.box.x0 - 3, L.box.y0 - 3, L.box.x1 + 3, L.box.y1 + 3);
    }
    return M;
  }

  function placeSymbols(S, rd, clear) {
    const { gw, gh, cell: c, land, ter, W, H } = S, bio = bioOf(S);
    // The symbols are as big, and stand as far apart, as the map's scale makes them (see Settlements.symbolScale): on a
    // map of a small area a mountain is a great thing and a range has few of them. z: the size of a cell's worth of symbol.
    const zoom = Settlements.envScale(S), z = c * zoom;
    const out = [], hs = Noise.hash2;
    const clr = (x, y) => {
      const i = Math.floor(x / c), j = Math.floor(y / c);
      return i >= 0 && j >= 0 && i < gw && j < gh && clear[j * gw + i];
    };
    // Which biome/terrain combinations are on the map, and where (cell bounding box). key = biome * 16 + terrain.
    const K = (b, t) => b * 16 + t, where = new Map();
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      if (land[k] < 150) continue;
      const key = K(bio[k], ter[k]), bb = where.get(key);
      if (!bb) where.set(key, [i, j, i, j]);
      else { if (i < bb[0]) bb[0] = i; else if (i > bb[2]) bb[2] = i; bb[3] = j; }
    }
    // Scan a jittered hex grid (the same grid all over the map) inside the area of one biome/terrain
    // combination; call make() where it matches.
    function scan(key, spC, salt, prob, make) {
      const bb = where.get(key);
      if (!bb) return;
      const sp = spC * z, sy = sp * 0.866;
      const r0 = Math.max(0, Math.floor((bb[1] * c - sy) / sy) - 1), r1 = Math.ceil(((bb[3] + 1) * c + sy) / sy);
      for (let row = r0; row <= r1; row++) {
        const gy = sy * 0.5 + row * sy;
        if (gy >= H) break;
        const off = (row & 1) ? sp * 0.5 : 0;
        const c0 = Math.max(0, Math.floor((bb[0] * c - sp - off) / sp)), c1 = Math.ceil(((bb[2] + 1) * c + sp - off) / sp);
        for (let col = c0; col <= c1; col++) {
          const gx = off + col * sp;
          if (gx >= W) break;
          if (prob < 1 && hs(col, row, salt + 5) > prob) continue;
          const x = gx + (hs(col, row, salt) - 0.5) * sp * 0.85, y = gy + (hs(col, row, salt + 1) - 0.5) * sy * 0.85;
          const i = Math.floor(x / c), j = Math.floor(y / c);
          if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
          const k = j * gw + i;
          if (K(bio[k], ter[k]) !== key || land[k] < 150 || clear[k]) continue;
          make(x, y, rd[k], hs(col, row, salt + 2), hs(col, row, salt + 3));
        }
      }
    }
    // Greedy packing, largest first, so big peaks own the centre of a range. A glyph may ask for more room
    // (p.sep). Returns the glyphs kept.
    function packed(list, sep) {
      list.sort((a, b) => b.s - a.s);
      const B = 48 * Math.max(1, zoom), bw = Math.ceil(W / B) + 3, buckets = new Map(), kept = [];
      for (const p of list) {
        const bx = Math.floor(p.x / B) + 1, by = Math.floor(p.y / B) + 1, ps = p.sep || sep;
        let ok = true;
        for (let yy = by - 2; yy <= by + 2 && ok; yy++) for (let xx = bx - 2; xx <= bx + 2 && ok; xx++) {
          const L = buckets.get(yy * bw + xx);
          if (!L) continue;
          for (const q of L) {
            const dx = p.x - q.x, dy = (p.y - q.y) * 1.7, m = (p.s + q.s) * Math.max(ps, q.sep || sep);
            if (dx * dx + dy * dy < m * m) { ok = false; break; }
          }
        }
        if (!ok) continue;
        const key = by * bw + bx;
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push(p);
        out.push(p); kept.push(p);
      }
      return kept;
    }

    // Would a peak-shaped glyph (base half-width hw, height ht, in units of s) be drawn over a road or river?
    const line = (x, y) => {
      const i = Math.floor(x / c), j = Math.floor(y / c);
      return i >= 0 && j >= 0 && i < gw && j < gh && (clear[j * gw + i] & 2);
    };
    const covers = (x, y, s, hw, ht) => {
      if (clr(x, y - s * ht * 0.5)) return true;
      const st = 5 / s;
      for (let v = 0.05; v < 0.95; v += st) {
        const rw = hw * (1 - v);
        for (let u = -rw; u <= rw + 1e-6; u += st) if (line(x + u * s, y - v * ht * s)) return true;
        if (line(x, y - v * ht * s)) return true;
      }
      return false;
    };
    const pick = (x, y, salt) => hs(Math.round(x * 3), Math.round(y * 3), salt);
    // m: the biome's material for peaks, hills and trees drawn in their biome colours (see Symbols).
    // Trees, pines, hills and peaks keep their shading on the same side as everywhere else on the map (no mirroring).
    const LIT = { tree: 1, pine: 1, hill: 1, mountain: 1 };
    const glyph = (kind, x, y, s, h1, h2, m) => ({ kind, x, y, s, v: (h2 * 1000) | 0, fl: LIT[kind] || h1 >= 0.5 ? 1 : -1, m });
    const MAT = [undefined, 'jungle', 'tundra', 'glacier', 'mushroom', 'blessed', 'cursed', 'ash'];
    const BIOMES = [B_NONE, B_JUNGLE, B_TUNDRA, B_GLACIER, B_SHROOM, B_BLESSED, B_CURSED, B_ASH];
    // Is (x, y) under one of these big glyphs?
    const under = (list, x, y, f) => list.some(q => Math.abs(q.x - x) < q.s * f && y > q.y - q.s * 1.05 && y < q.y + c * 1.5);
    // Scatter over one biome/terrain combination; each point picks a row [kind, weight, size (cells), material].
    const mix = (b, t, spC, salt, prob, rows, lift = 0.5) => {
      const total = rows.reduce((a, r) => a + r[1], 0);
      scan(K(b, t), spC, salt, prob, (x, y, d, h1, h2) => {
        let q = pick(x, y, salt) * total, row = rows[rows.length - 1];
        for (const r of rows) { if (q < r[1]) { row = r; break; } q -= r[1]; }
        const s = z * row[2] * (0.85 + 0.3 * h1);
        if (!clr(x, y - s * lift)) out.push(glyph(row[0], x, y, s, h1, h2, row[3]));
      });
    };

    // ----- mountains: peaks in every biome's colours; in the ashlands they are volcanoes -----
    const peaks = [];
    for (const b of BIOMES) scan(K(b, T_MOUNT), 2.4, 101, 1, (x, y, d, h1, h2) => {
      if (b === B_ASH) {
        const s = z * (3 + Math.min(d / zoom, 14) * 1.15) * (0.88 + 0.24 * h1);
        if (!covers(x, y, s, 0.95, 1)) peaks.push({ ...glyph('volcano', x, y, s, h1, h2), sep: 0.62 });
        return;
      }
      const s = z * (3.4 + Math.min(d / zoom, 9) * 0.95) * (0.82 + 0.36 * h1);
      if (!covers(x, y, s, 0.55, 1)) peaks.push({ kind: 'mountain', x, y, s, v: (h2 * 1000) | 0, fl: 1, m: MAT[b] });
    });
    // The biggest volcano of each group smokes; the others are quieter cinder cones.
    const cones = packed(peaks, 0.33).filter(p => p.kind === 'volcano'), smoking = [];
    for (const p of cones) { // largest first
      if (p.s > z * 5 && !smoking.some(q => Math.hypot(q.x - p.x, q.y - p.y) < (q.s + p.s) * 1.4)) { smoking.push(p); continue; }
      p.kind = 'cinder'; p.s *= 0.5;
    }

    // ----- hills: snowy, icy, green, golden, ashen...; barrows in cursed lands -----
    const knolls = [];
    for (const b of BIOMES) scan(K(b, T_HILLS), 2.6, 202, 1, (x, y, d, h1, h2) => {
      const s = z * (2.9 + Math.min(d / zoom, 5) * 0.55) * (0.85 + 0.3 * h1);
      if (b === B_CURSED) { if (!covers(x, y, s, 0.7, 0.6)) knolls.push({ ...glyph('barrow', x, y, s, h1, h2), sep: 0.55 }); return; }
      if (!covers(x, y, s, 0.6, 0.5)) knolls.push({ kind: 'hill', x, y, s, v: (h2 * 1000) | 0, fl: 1, m: MAT[b] });
    });
    packed(knolls, 0.42);

    // ----- forests -----
    scan(K(B_NONE, T_FOREST), 2.5, 303, 1, (x, y, d, h1, h2) => {
      const s = z * (2.4 + Math.min(d / zoom, 3) * 0.3) * (0.85 + 0.3 * h1);
      if (!clr(x, y - s * 0.6)) out.push({ kind: 'tree', x, y, s, v: (h2 * 1000) | 0, fl: 1 });
    });
    // jungle: a dense canopy of broad trees with palms mixed in
    scan(K(B_JUNGLE, T_FOREST), 2.15, 808, 1, (x, y, d, h1, h2) => {
      const palm = pick(x, y, 81) < 0.22, s = z * (palm ? 3.4 : 2.6 + Math.min(d / zoom, 3) * 0.4) * (0.85 + 0.3 * h1);
      if (!clr(x, y - s * 0.6)) out.push(glyph(palm ? 'palm' : 'jungle', x, y, s, h1, h2));
    });
    mix(B_TUNDRA, T_FOREST, 2.5, 1015, 1, [['tree', 1, 2.7, 'tundra']], 0.6);                   // frosted woods
    mix(B_GLACIER, T_FOREST, 3.3, 1115, 0.75, [['tree', 3, 2.5, 'glacier'], ['snowpatch', 1, 2.6]], 0.6); // trees buried in snow
    // mushroom forest: toadstools that grow into giants toward the middle of the forest
    const shr = [];
    scan(K(B_SHROOM, T_FOREST), 2.3, 1212, 1, (x, y, d, h1, h2) => {
      const s = z * (2.4 + Math.min(d / zoom, 10) * 0.55) * (0.7 + 0.6 * h1);
      if (!clr(x, y - s * 0.6)) shr.push(glyph('shroom', x, y, s, pick(x, y, 121), h2));
    });
    packed(shr, 0.4);
    mix(B_BLESSED, T_FOREST, 2.6, 1315, 1, [['bloom', 1, 2.9]], 0.6);                           // blossoming woods
    mix(B_CURSED, T_FOREST, 2.6, 1415, 1, [['deadtree', 7, 2.9], ['thorns', 1, 1.8]], 0.6);     // dead forest
    mix(B_ASH, T_FOREST, 2.8, 915, 1, [['charred', 1, 2.7]], 0.6);                             // burnt forest

    // ----- pine forests -----
    scan(K(B_NONE, T_PINES), 2.25, 404, 1, (x, y, d, h1, h2) => {
      const s = z * (2.8 + Math.min(d / zoom, 3) * 0.35) * (0.85 + 0.3 * h1);
      if (!clr(x, y - s * 0.6)) out.push({ kind: 'pine', x, y, s, v: (h2 * 1000) | 0, fl: 1 });
    });
    mix(B_JUNGLE, T_PINES, 2.5, 818, 1, [['palm', 4, 3.4], ['jungle', 1, 2.8]], 0.6);           // palm groves
    mix(B_TUNDRA, T_PINES, 2.2, 1018, 1, [['spruce', 1, 3.0]], 0.6);
    mix(B_GLACIER, T_PINES, 3.0, 1118, 0.75, [['spruce', 1, 2.6]], 0.6);
    mix(B_SHROOM, T_PINES, 3.0, 1218, 1, [['inkcap', 1, 4.4]], 0.6);                            // tall inkcaps
    mix(B_BLESSED, T_PINES, 2.25, 1318, 1, [['pine', 6, 3.0, 'blessed'], ['sparkle', 1, 1.6]], 0.6); // silver pines
    mix(B_CURSED, T_PINES, 2.3, 1418, 1, [['deadpine', 1, 3.0]], 0.6);
    mix(B_ASH, T_PINES, 2.3, 918, 1, [['pine', 6, 2.9, 'ash'], ['charred', 1, 2.6]], 0.6);       // burnt pines

    // ----- open land: ground cover only, never trees or peaks, so open land still reads as open land -----
    if (S.settings.plains) {
      scan(K(B_NONE, T_PLAINS), 9, 707, 0.3, (x, y, d, h1, h2) => {
        if (d > 1.5 * zoom) out.push({ kind: 'grass', x, y, s: z * (1.5 + h1 * 0.5), v: (h2 * 1000) | 0, fl: h2 < 0.5 ? -1 : 1 });
      });
    }
    mix(B_JUNGLE, T_PLAINS, 4.4, 820, 0.8, [['fern', 7, 2.0], ['shrub', 2, 1.9], ['flowers', 1, 2.0]]); // green clearings
    mix(B_TUNDRA, T_PLAINS, 4.2, 1010, 0.8, [['tuft', 36, 1.6], ['shrub', 20, 1.9], ['stone', 14, 1.7], ['snowpatch', 22, 2.6]], 0.4);
    // glacier: a smooth ice sheet scored by crevasses, with the odd cluster of ice blocks (seracs)
    const ice = [];
    scan(K(B_GLACIER, T_PLAINS), 5.5, 1111, 0.14, (x, y, d, h1, h2) => {
      const s = z * (3 + Math.min(d / zoom, 8) * 0.5) * (0.8 + 0.4 * h1);
      if (!covers(x, y, s, 0.6, 0.8)) ice.push(glyph('serac', x, y, s, h1, h2));
    });
    const seracs = packed(ice, 0.7);
    scan(K(B_GLACIER, T_PLAINS), 3.6, 1121, 0.6, (x, y, d, h1, h2) => {
      if (!clr(x, y) && !under(seracs, x, y, 0.75)) out.push(glyph('crevasse', x, y, z * (2.2 + h1 * 1.6), h1, h2));
    });
    mix(B_SHROOM, T_PLAINS, 4.4, 1220, 0.85, [['minishroom', 8, 1.9], ['puffball', 2, 1.9]]);     // spore meadows
    mix(B_BLESSED, T_PLAINS, 3.5, 1313, 0.9, [['flowers', 70, 2.2], ['sparkle', 22, 1.8]]);      // flower meadows
    mix(B_CURSED, T_PLAINS, 3.3, 1414, 0.9, [['thorns', 34, 1.8], ['fissure', 30, 2.1], ['grave', 18, 1.7], ['bones', 12, 1.9]]); // wasteland
    // ash fields: glowing lava cracks, kept off the foot of the volcanoes
    scan(K(B_ASH, T_PLAINS), 4.2, 919, 0.8, (x, y, d, h1, h2) => {
      if (!clr(x, y) && !under(cones, x, y, 0.9)) out.push(glyph('lava', x, y, z * (2.4 + h1 * 1.2), h1, h2));
    });

    // ----- deserts: dunes everywhere, with something of the biome among them -----
    scan(K(B_NONE, T_DESERT), 7, 505, 0.75, (x, y, d, h1, h2) => {
      out.push({ kind: 'dune', x, y, s: z * (3 + h1 * 1.4), v: (h2 * 1000) | 0, fl: h2 < 0.5 ? -1 : 1 });
    });
    const accent = { [B_JUNGLE]: ['shrub', 2.0], [B_TUNDRA]: ['snowpatch', 2.8], [B_GLACIER]: ['snowpatch', 2.8], [B_SHROOM]: ['puffball', 1.9],
      [B_BLESSED]: ['sparkle', 1.8], [B_CURSED]: ['bones', 1.9], [B_ASH]: ['lava', 2.8] };
    for (const b of BIOMES.slice(1)) mix(b, T_DESERT, 6, 505 + b, 0.8, [['dune', 1.3, 3.5], [accent[b][0], 1, accent[b][1]]], 0.3);

    // ----- swamps -----
    scan(K(B_NONE, T_SWAMP), 4.2, 606, 0.85, (x, y, d, h1, h2) => {
      out.push({ kind: 'swamp', x, y, s: z * (2 + h1 * 0.7), v: (h2 * 1000) | 0, fl: h2 < 0.5 ? -1 : 1 });
    });
    mix(B_JUNGLE, T_SWAMP, 3.4, 616, 0.9, [['mangrove', 7, 3.0], ['swamp', 3, 2.3]], 0.6);      // mangroves
    mix(B_TUNDRA, T_SWAMP, 4.2, 626, 0.85, [['swamp', 11, 2.3], ['snowpatch', 9, 2.6]]);         // frozen bog
    mix(B_GLACIER, T_SWAMP, 4.2, 636, 0.85, [['swamp', 1, 2.3], ['snowpatch', 1, 2.6]]);         // frozen fen
    mix(B_SHROOM, T_SWAMP, 4.2, 646, 0.85, [['swamp', 1, 2.3], ['minishroom', 1, 1.9]]);
    mix(B_BLESSED, T_SWAMP, 4.0, 656, 0.85, [['lotus', 3, 2.3], ['swamp', 2, 2.3]]);            // lotus ponds
    mix(B_CURSED, T_SWAMP, 4.0, 666, 0.85, [['bog', 13, 2.5], ['swamp', 7, 2.3]]);              // cursed bog
    mix(B_ASH, T_SWAMP, 4.0, 676, 0.85, [['lavapool', 13, 2.5], ['swamp', 7, 2.3]]);            // steaming marsh with lava pools

    out.sort((a, b) => a.y - b.y);
    return out;
  }

  function blur(A, w, h) {
    const T = new Float32Array(A.length);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      T[k] = (A[k] * 2 + (i > 0 ? A[k - 1] : A[k]) + (i < w - 1 ? A[k + 1] : A[k])) * 0.25;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      A[k] = (T[k] * 2 + (j > 0 ? T[k - w] : T[k]) + (j < h - 1 ? T[k + w] : T[k])) * 0.25;
    }
  }

  // Soft watercolour wash per terrain type (low-res, upscaled smoothly when drawn).
  function buildTint(S, pal) {
    const { gw, gh, land, ter } = S, N = gw * gh;
    const cv = document.createElement('canvas');
    cv.width = gw; cv.height = gh;
    if (!pal.tintAlpha) return cv;
    const R = new Float32Array(N), Gc = new Float32Array(N), B = new Float32Array(N), A = new Float32Array(N);
    const bio = bioOf(S), bt = pal.btints || {};
    for (let k = 0; k < N; k++) {
      if (land[k] < 110) continue;
      let col = pal.tints[ter[k]];
      const b = bt[bio[k]];
      // A biome wash mixes over the terrain's own colour (b[4] = how strongly the biome dominates).
      if (b) col = col ? [0, 1, 2].map(i => col[i] + (b[i] - col[i]) * b[4]).concat(Math.max(col[3] || 1, b[3])) : b;
      if (col) { const w = col[3] || 1; R[k] = col[0] * w; Gc[k] = col[1] * w; B[k] = col[2] * w; A[k] = w; }
    }
    for (let p = 0; p < 2; p++) { blur(R, gw, gh); blur(Gc, gw, gh); blur(B, gw, gh); blur(A, gw, gh); }
    const x = cv.getContext('2d'), img = x.createImageData(gw, gh), d = img.data;
    for (let k = 0; k < N; k++) {
      const a = A[k];
      if (a < 0.002) continue;
      d[4 * k] = R[k] / a; d[4 * k + 1] = Gc[k] / a; d[4 * k + 2] = B[k] / a; d[4 * k + 3] = Math.min(1, a * pal.tintAlpha) * 255;
    }
    x.putImageData(img, 0, 0);
    return cv;
  }

  // (cliffs: the lines of the cliffs alone, for what has to keep off them before the map is next built)
  const cliffs = (S, Ht, bodies) => (Ht.zone ? traceCliffs(S, Ht.ground, Ht.zone, (bodies || Geo.waterBodies(S.land, S.gw, S.gh)).id) : []);
  return { rebuild, heights, overSea, cliffs, riverWidths, ravineSpans, RAVINE };
})();
