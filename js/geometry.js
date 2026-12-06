'use strict';
// Geometry helpers: contour tracing, distance fields, polyline smoothing, path finding.
const Geo = (() => {
  // Marching squares over a scalar grid F (inside where F > level).
  // Returns closed loops as flat [x0, y0, x1, y1, ...] arrays in world units.
  let Ebuf = null; // edge -> segment table, reused between calls (reset after use)
  function contour(F, gw, gh, cell, level = 0) {
    const PW = gw + 2, PH = gh + 2;
    const V = new Float32Array(PW * PH).fill(-1);
    for (let j = 0; j < gh; j++) {
      const o = (j + 1) * PW + 1, r = j * gw;
      for (let i = 0; i < gw; i++) V[o + i] = F[r + i] - level;
    }
    const segA = [], segB = [];
    if (!Ebuf || Ebuf.length !== PW * PH * 4) Ebuf = new Int32Array(PW * PH * 4).fill(-1);
    const E = Ebuf;
    const link = (e, s) => { const b = e * 2; if (E[b] < 0) E[b] = s; else E[b + 1] = s; };
    const add = (e1, e2) => { const s = segA.length; segA.push(e1); segB.push(e2); link(e1, s); link(e2, s); };
    const cr = [0, 0, 0, 0];
    for (let sj = 0; sj < PH - 1; sj++) {
      for (let si = 0; si < PW - 1; si++) {
        const ia = sj * PW + si;
        const a = V[ia], b = V[ia + 1], c = V[ia + PW + 1], d = V[ia + PW];
        const ca = a > 0, cb = b > 0, cc = c > 0, cd = d > 0;
        if (ca === cb && cb === cc && cc === cd) continue;
        const T = ia * 2, L = ia * 2 + 1, B = (ia + PW) * 2, R = (ia + 1) * 2 + 1;
        let n = 0;
        if (ca !== cb) cr[n++] = T;
        if (cb !== cc) cr[n++] = R;
        if (cd !== cc) cr[n++] = B;
        if (ca !== cd) cr[n++] = L;
        if (n === 2) add(cr[0], cr[1]);
        else {
          const center = a + b + c + d > 0;
          if (ca) { if (center) { add(T, R); add(L, B); } else { add(T, L); add(R, B); } }
          else { if (center) { add(T, L); add(R, B); } else { add(T, R); add(L, B); } }
        }
      }
    }
    const pt = (e, out) => {
      const idx = e >> 1, x0 = idx % PW, y0 = (idx / PW) | 0, v0 = V[idx];
      let px, py;
      if ((e & 1) === 0) { const v1 = V[idx + 1]; px = x0 + v0 / (v0 - v1); py = y0; }
      else { const v1 = V[idx + PW]; px = x0; py = y0 + v0 / (v0 - v1); }
      out.push((px - 0.5) * cell, (py - 0.5) * cell);
    };
    const ns = segA.length, used = new Uint8Array(ns), loops = [];
    for (let s0 = 0; s0 < ns; s0++) {
      if (used[s0]) continue;
      used[s0] = 1;
      const loop = [], e0 = segA[s0];
      pt(e0, loop);
      let cur = s0, e = segB[s0];
      for (;;) {
        if (e === e0) break;
        pt(e, loop);
        const b = e * 2, o = E[b] === cur ? E[b + 1] : E[b];
        if (o < 0 || used[o]) break;
        used[o] = 1;
        e = segA[o] === e ? segB[o] : segA[o];
        cur = o;
      }
      if (loop.length >= 6) loops.push(loop);
    }
    for (let s = 0; s < ns; s++) {
      E[segA[s] * 2] = E[segA[s] * 2 + 1] = -1;
      E[segB[s] * 2] = E[segB[s] * 2 + 1] = -1;
    }
    return loops;
  }

  function smoothClosed(p, iters) {
    const n = p.length / 2;
    if (n < 4) return p;
    let a = p;
    for (let k = 0; k < iters; k++) {
      const b = new Array(a.length);
      for (let i = 0; i < n; i++) {
        const pi = ((i - 1 + n) % n) * 2, ni = ((i + 1) % n) * 2;
        b[i * 2] = (a[pi] + 2 * a[i * 2] + a[ni]) * 0.25;
        b[i * 2 + 1] = (a[pi + 1] + 2 * a[i * 2 + 1] + a[ni + 1]) * 0.25;
      }
      a = b;
    }
    return a;
  }

  // Displace a closed loop along its normals by a noise function (hand-drawn wobble).
  function jitterClosed(p, fn, amp, freq) {
    const n = p.length / 2;
    if (n < 4) return p;
    const o = new Array(p.length);
    for (let i = 0; i < n; i++) {
      const a = ((i - 1 + n) % n) * 2, b = ((i + 1) % n) * 2;
      const tx = p[b] - p[a], ty = p[b + 1] - p[a + 1];
      const L = Math.hypot(tx, ty) || 1;
      const x = p[2 * i], y = p[2 * i + 1];
      const d = fn(x * freq, y * freq) * amp;
      o[2 * i] = x - ty / L * d;
      o[2 * i + 1] = y + tx / L * d;
    }
    return o;
  }

  function loopsToPath(loops) {
    const P = new Path2D();
    for (const l of loops) {
      P.moveTo(l[0], l[1]);
      for (let i = 2; i < l.length; i += 2) P.lineTo(l[i], l[i + 1]);
      P.closePath();
    }
    return P;
  }

  function polyPath(p) {
    const P = new Path2D();
    P.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) P.lineTo(p[i], p[i + 1]);
    return P;
  }

  // Two-pass chamfer distance transform (distance in cells to nearest source cell).
  function chamfer(src, w, h) {
    const D = new Float32Array(w * h), S2 = 1.4142;
    for (let k = 0; k < w * h; k++) D[k] = src[k] ? 0 : 1e9;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const k = j * w + i;
        let d = D[k];
        if (d === 0) continue;
        if (i > 0) d = Math.min(d, D[k - 1] + 1);
        if (j > 0) {
          d = Math.min(d, D[k - w] + 1);
          if (i > 0) d = Math.min(d, D[k - w - 1] + S2);
          if (i < w - 1) d = Math.min(d, D[k - w + 1] + S2);
        }
        D[k] = d;
      }
    }
    for (let j = h - 1; j >= 0; j--) {
      for (let i = w - 1; i >= 0; i--) {
        const k = j * w + i;
        let d = D[k];
        if (d === 0) continue;
        if (i < w - 1) d = Math.min(d, D[k + 1] + 1);
        if (j < h - 1) {
          d = Math.min(d, D[k + w] + 1);
          if (i < w - 1) d = Math.min(d, D[k + w + 1] + S2);
          if (i > 0) d = Math.min(d, D[k + w - 1] + S2);
        }
        D[k] = d;
      }
    }
    return D;
  }

  // A grid of values, one to a cell (lv: { F, gw, gh, c: the width of a cell }), read as a smooth surface: one
  // without edges or creases however far it is enlarged (a cubic B-spline over the cells' values, which also softens
  // them a little). smoothRows hands over the surface at w x h points, dx and dy apart, the first at (x0, y0), a
  // row at a time: each(j, row). Read at points much further apart than its cells, a grid is first averaged down
  // (coarser), so that nothing lying between the points is skipped.
  function coarser(lv) {
    if (lv.half) return lv.half;
    const { F, gw, gh } = lv, w = (gw + 1) >> 1, h = (gh + 1) >> 1, A = new Float32Array(w * h);
    for (let j = 0; j < h; j++) {
      const r0 = 2 * j * gw, r1 = Math.min(gh - 1, 2 * j + 1) * gw;
      for (let i = 0; i < w; i++) {
        const a = 2 * i, b = Math.min(gw - 1, a + 1);
        A[j * w + i] = (F[r0 + a] + F[r0 + b] + F[r1 + a] + F[r1 + b]) / 4;
      }
    }
    return (lv.half = { F: A, gw: w, gh: h, c: lv.c * 2 });
  }
  function smoothRows(lv, x0, dx, w, y0, dy, h, each) {
    while (Math.min(dx, dy) > 1.5 * lv.c && lv.gw > 4 && lv.gh > 4) lv = coarser(lv);
    const { F, gw, gh, c } = lv;
    // how much of each of the four cells nearest to a point (in either direction) counts there
    const part = (f, W, o) => {
      const g = 1 - f;
      W[o] = g * g * g / 6; W[o + 1] = (3 * f * f * f - 6 * f * f + 4) / 6; W[o + 2] = (3 * g * g * g - 6 * g * g + 4) / 6; W[o + 3] = f * f * f / 6;
    };
    const ix = new Int32Array(4 * w), wx = new Float32Array(4 * w), wy = new Float32Array(4);
    for (let i = 0; i < w; i++) {
      const u = (x0 + i * dx) / c - 0.5, i0 = Math.floor(u);
      part(u - i0, wx, 4 * i);
      for (let t = 0; t < 4; t++) ix[4 * i + t] = Math.max(0, Math.min(gw - 1, i0 - 1 + t));
    }
    // the rows of cells, each read across once (and kept while the points go through it)
    const kept = new Map(), spare = [], out = new Float32Array(w);
    const across = r => {
      let row = kept.get(r);
      if (row) return row;
      row = spare.pop() || new Float32Array(w);
      for (let i = 0, o = 0, b = r * gw; i < w; i++, o += 4) row[i] = wx[o] * F[b + ix[o]] + wx[o + 1] * F[b + ix[o + 1]] + wx[o + 2] * F[b + ix[o + 2]] + wx[o + 3] * F[b + ix[o + 3]];
      kept.set(r, row);
      return row;
    };
    const rowAt = r => across(Math.max(0, Math.min(gh - 1, r)));
    for (let j = 0; j < h; j++) {
      const v = (y0 + j * dy) / c - 0.5, j0 = Math.floor(v);
      part(v - j0, wy, 0);
      for (const [r, row] of kept) if (r < Math.min(gh - 1, j0 - 1)) { kept.delete(r); spare.push(row); }
      const a = rowAt(j0 - 1), b = rowAt(j0), d = rowAt(j0 + 1), e = rowAt(j0 + 2), w0 = wy[0], w1 = wy[1], w2 = wy[2], w3 = wy[3];
      for (let i = 0; i < w; i++) out[i] = w0 * a[i] + w1 * b[i] + w2 * d[i] + w3 * e[i];
      each(j, out);
    }
  }

  function resample(p, step) {
    if (p.length < 4) return p.slice();
    const out = [p[0], p[1]];
    let px = p[0], py = p[1], acc = 0;
    for (let i = 2; i < p.length; i += 2) {
      const x = p[i], y = p[i + 1];
      let dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
      while (d > 0 && acc + d >= step) {
        const t = (step - acc) / d;
        px += dx * t; py += dy * t;
        out.push(px, py);
        dx = x - px; dy = y - py; d = Math.hypot(dx, dy);
        acc = 0;
      }
      acc += d; px = x; py = y;
    }
    const lx = p[p.length - 2], ly = p[p.length - 1];
    if (Math.hypot(lx - out[out.length - 2], ly - out[out.length - 1]) > step * 0.3) out.push(lx, ly);
    else if (out.length > 2) { out[out.length - 2] = lx; out[out.length - 1] = ly; }
    return out;
  }

  function chaikinOpen(p, iters) {
    let a = p;
    for (let k = 0; k < iters; k++) {
      const n = a.length / 2;
      if (n < 3) return a;
      const o = [a[0], a[1]];
      for (let i = 0; i < n - 1; i++) {
        const x0 = a[2 * i], y0 = a[2 * i + 1], x1 = a[2 * i + 2], y1 = a[2 * i + 3];
        o.push(0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1, 0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1);
      }
      o.push(a[a.length - 2], a[a.length - 1]);
      a = o;
    }
    return a;
  }

  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
  }

  function rdp(p, eps) {
    const n = p.length / 2;
    if (n < 3) return p.slice();
    const keep = new Uint8Array(n);
    keep[0] = keep[n - 1] = 1;
    const stack = [[0, n - 1]];
    while (stack.length) {
      const [a, b] = stack.pop();
      let md = 0, mi = -1;
      for (let i = a + 1; i < b; i++) {
        const d = segDist(p[2 * i], p[2 * i + 1], p[2 * a], p[2 * a + 1], p[2 * b], p[2 * b + 1]);
        if (d > md) { md = d; mi = i; }
      }
      if (md > eps) { keep[mi] = 1; stack.push([a, mi], [mi, b]); }
    }
    const out = [];
    for (let i = 0; i < n; i++) if (keep[i]) out.push(p[2 * i], p[2 * i + 1]);
    return out;
  }

  function nearestOnPolyline(p, x, y) {
    let best = { d: Infinity, x: 0, y: 0, i: 0 };
    for (let i = 0; i < p.length - 2; i += 2) {
      const ax = p[i], ay = p[i + 1], dx = p[i + 2] - ax, dy = p[i + 3] - ay, L = dx * dx + dy * dy;
      let t = L ? ((x - ax) * dx + (y - ay) * dy) / L : 0;
      t = Math.max(0, Math.min(1, t));
      const qx = ax + dx * t, qy = ay + dy * t, d = Math.hypot(x - qx, y - qy);
      if (d < best.d) best = { d, x: qx, y: qy, i: i / 2 };
    }
    return best;
  }

  // A* over a cost grid (Infinity = impassable). Returns node indices or null.
  // Optional K (node class) and E (one-off cost): stepping between classes costs max(E[a], E[b]) once,
  // e.g. building a bridge or digging a tunnel. hw weights the distance heuristic (0 = plain Dijkstra, for
  // grids whose cells can be very cheap). A step slantwise never squeezes between two impassable nodes: a line of
  // them is a wall, even where they only touch at their corners.
  // Optional Z ({ lo, hi: the lowest and highest a way may lie at every node, cost(dz, len), z0: the height it
  // sets out at }): the way has a height of its own, which it keeps from node to node as long as that lies between
  // the next node's lo and hi; where it does not, it rises or falls just as far as it must, and that step costs
  // cost(the rise or fall, the step's length in nodes) more. So a way that can keep its height is cheaper than one
  // that climbs. (Nodes whose lo is NaN have no height: the way crosses them at the height it has.)
  // Optional J (a Map: node -> [{ m, cost, len }]): ways that lead from a node straight to one further off, over
  // what lies between (a bridge over a ravine), each at a cost of its own.
  function astar(C, w, h, s, g, K = null, E = null, hw = 0.3, Z = null, J = null) {
    const N = w * h;
    const gS = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    const zs = Z ? new Float32Array(N) : null;
    if (Z) zs[s] = Z.lo[s] !== Z.lo[s] ? NaN : Z.z0 == null ? (Z.lo[s] + Z.hi[s]) / 2 : Math.max(Z.lo[s], Math.min(Z.hi[s], Z.z0));
    const hn = [], hf = [];
    const push = (n, f) => {
      let i = hn.length; hn.push(n); hf.push(f);
      while (i > 0) { const pa = (i - 1) >> 1; if (hf[pa] <= f) break; hn[i] = hn[pa]; hf[i] = hf[pa]; i = pa; }
      hn[i] = n; hf[i] = f;
    };
    const pop = () => {
      const top = hn[0], ln = hn.pop(), lf = hf.pop();
      if (hn.length) {
        let i = 0; const L = hn.length;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= L) break;
          if (c + 1 < L && hf[c + 1] < hf[c]) c++;
          if (hf[c] >= lf) break;
          hn[i] = hn[c]; hf[i] = hf[c]; i = c;
        }
        hn[i] = ln; hf[i] = lf;
      }
      return top;
    };
    const gx = g % w, gy = (g / w) | 0;
    const H = n => Math.hypot(n % w - gx, ((n / w) | 0) - gy) * hw;
    const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
    gS[s] = 0; push(s, H(s));
    while (hn.length) {
      const n = pop();
      if (n === g) break;
      if (closed[n]) continue;
      closed[n] = 1;
      const x = n % w, y = (n / w) | 0;
      let cn = C[n]; if (!isFinite(cn)) cn = 1.5;
      for (let d = 0; d < 8; d++) {
        const nx = x + DX[d], ny = y + DY[d];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const m = ny * w + nx;
        if (closed[m]) continue;
        if (d > 3 && !isFinite(C[y * w + nx]) && !isFinite(C[ny * w + x])) continue;
        let cm = C[m];
        if (!isFinite(cm)) { if (m !== g) continue; cm = 1.5; }
        let ng = gS[n] + (d < 4 ? 1 : 1.4142) * (cn + cm) * 0.5;
        if (K && K[m] !== K[n]) ng += Math.max(E[m], E[n]);
        let zm = 0;
        if (Z) {
          const z = zs[n], lo = Z.lo[m], hi = Z.hi[m];
          if (lo !== lo) zm = z;
          else if (z !== z) zm = (lo + hi) / 2;
          else {
            zm = z < lo ? lo : z > hi ? hi : z;
            if (zm !== z) ng += Z.cost(zm > z ? zm - z : z - zm, d < 4 ? 1 : 1.4142);
          }
        }
        if (ng < gS[m]) { gS[m] = ng; from[m] = n; if (Z) zs[m] = zm; push(m, ng + H(m)); }
      }
      if (J && J.has(n)) for (const e of J.get(n)) {
        const m = e.m;
        if (closed[m] || (!isFinite(C[m]) && m !== g)) continue;
        let ng = gS[n] + e.cost, zm = 0;
        if (Z) {
          const z = zs[n], lo = Z.lo[m], hi = Z.hi[m];
          if (lo !== lo) zm = z;
          else if (z !== z) zm = (lo + hi) / 2;
          else {
            zm = z < lo ? lo : z > hi ? hi : z;
            if (zm !== z) ng += Z.cost(zm > z ? zm - z : z - zm, e.len);
          }
        }
        if (ng < gS[m]) { gS[m] = ng; from[m] = n; if (Z) zs[m] = zm; push(m, ng + H(m)); }
      }
    }
    if (s !== g && from[g] < 0) return null;
    const path = [];
    for (let n = g; n !== -1; n = from[n]) { path.push(n); if (n === s) break; }
    return path.reverse();
  }

  // Intersection of segments AB and CD -> {x, y, t, u} or null.
  function segX(ax, ay, bx, by, cx, cy, dx, dy) {
    const rx = bx - ax, ry = by - ay, qx = dx - cx, qy = dy - cy, den = rx * qy - ry * qx;
    if (!den) return null;
    const t = ((cx - ax) * qy - (cy - ay) * qx) / den, u = ((cx - ax) * ry - (cy - ay) * rx) / den;
    if (t < 0 || t > 1 || u < 0 || u > 1) return null;
    return { x: ax + rx * t, y: ay + ry * t, t, u };
  }

  // First crossing of polyline p with polyline q (both flat arrays), scanning p from its start.
  function firstCrossing(p, q, fromSeg = 0) {
    for (let i = fromSeg * 2; i < p.length - 2; i += 2) {
      const ax = p[i], ay = p[i + 1], bx = p[i + 2], by = p[i + 3];
      const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), y0 = Math.min(ay, by), y1 = Math.max(ay, by);
      for (let j = 0; j < q.length - 2; j += 2) {
        if (Math.max(q[j], q[j + 2]) < x0 || Math.min(q[j], q[j + 2]) > x1 || Math.max(q[j + 1], q[j + 3]) < y0 || Math.min(q[j + 1], q[j + 3]) > y1) continue;
        const h = segX(ax, ay, bx, by, q[j], q[j + 1], q[j + 2], q[j + 3]);
        if (h) return { x: h.x, y: h.y, seg: i / 2 };
      }
    }
    return null;
  }

  // Cut out loops: whenever the path comes back near an earlier point, drop everything in between.
  function removeLoops(p, d, skip = 4) {
    const out = [];
    for (let i = 0; i < p.length; i += 2) {
      const x = p[i], y = p[i + 1];
      for (let j = 0; j < out.length / 2 - skip; j++) {
        if (Math.hypot(out[2 * j] - x, out[2 * j + 1] - y) < d) { out.length = (j + 1) * 2; break; }
      }
      out.push(x, y);
    }
    return out;
  }

  // Remove hairpin spikes (turns sharper than maxTurn radians).
  function removeSpikes(p, maxTurn = 2.0) {
    let a = p.slice(), changed = true;
    while (changed && a.length > 6) {
      changed = false;
      for (let i = 2; i < a.length - 2; i += 2) {
        const ux = a[i] - a[i - 2], uy = a[i + 1] - a[i - 1], vx = a[i + 2] - a[i], vy = a[i + 3] - a[i + 1];
        const turn = Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy));
        if (turn > maxTurn) { a.splice(i, 2); changed = true; break; }
      }
    }
    return a;
  }

  function polyLength(p) {
    let L = 0;
    for (let i = 2; i < p.length; i += 2) L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
    return L;
  }

  // Separate bodies of water: id 0 = land, 1 = the sea (any water touching the map edge), 2+ = inland lakes.
  // sizes[id] = cell count; seaDist = distance (cells) to the sea, 1e9 everywhere when there is no sea.
  function waterBodies(land, w, h) {
    const N = w * h, id = new Int32Array(N), stack = new Int32Array(N), sizes = [0, 0];
    let next = 2;
    const fill = (k0, v) => {
      let top = 0, n = 0;
      stack[top++] = k0; id[k0] = v;
      while (top) {
        const k = stack[--top], x = k % w;
        n++;
        if (x > 0 && !id[k - 1] && land[k - 1] < 128) { id[k - 1] = v; stack[top++] = k - 1; }
        if (x < w - 1 && !id[k + 1] && land[k + 1] < 128) { id[k + 1] = v; stack[top++] = k + 1; }
        if (k >= w && !id[k - w] && land[k - w] < 128) { id[k - w] = v; stack[top++] = k - w; }
        if (k < N - w && !id[k + w] && land[k + w] < 128) { id[k + w] = v; stack[top++] = k + w; }
      }
      return n;
    };
    for (let k = 0; k < N; k++) {
      const x = k % w, y = (k / w) | 0;
      if ((x === 0 || y === 0 || x === w - 1 || y === h - 1) && !id[k] && land[k] < 128) sizes[1] += fill(k, 1);
    }
    for (let k = 0; k < N; k++) if (!id[k] && land[k] < 128) { sizes[next] = fill(k, next); next++; }
    const seaDist = chamfer(id.map(v => (v === 1 ? 1 : 0)), w, h);
    return { id, sizes, seaDist, hasSea: sizes[1] > 0 };
  }

  return { contour, smoothClosed, jitterClosed, loopsToPath, polyPath, chamfer, smoothRows, resample, chaikinOpen, rdp, segDist, nearestOnPolyline, astar, polyLength, segX, firstCrossing, removeLoops, removeSpikes, waterBodies };
})();
