// The building symbols of the graphic report (V004; the grammar of V003, output/economy-handoffs/V003.md): a symbol is
// its family's emblem in its frame (a house, open works, a wall, a tower, a furnace or a mill) in a 24 × 24 grid,
// dressed by its people (culture), grown by its level and finished by its advancement, drawn in the tier of detail of
// the size it is shown at. The same input always gives the same string, and no symbol depends on a place or a world.
// Its data (each family's frame and level materials, the twelve dresses) is js/glyphdata.js, made from tools/glyphs/spec.
// Glyphs.symbol({ family, culture, level, adv, method, px, mode, paper }) gives a symbol as SVG, kept once made (a
// cache); Glyphs.draw gives its parts. method: where a people builds the building its own way, the part of its way, as
// the report model names it (V008). It runs in the page and in Node (tools/glyphs, tools/checks).
(function (root, make) {
  const data = typeof module === 'object' && module.exports ? require('./glyphdata.js') : root.GlyphData;
  const designs = typeof module === 'object' && module.exports ? require('./glyphdesigns.js') : root.GlyphDesigns;
  if (!designs) throw new Error('The reviewed glyph designs are not loaded');
  const G = make(data, designs);
  if (typeof module === 'object' && module.exports) module.exports = G; else root.Glyphs = G;
})(typeof window !== 'undefined' ? window : globalThis, function (DATA, DESIGNS) {
'use strict';
const DRESS = Object.fromEntries(DATA.dresses.map(d => [d.key, d]));
const FRAME = Object.fromEntries(DATA.families.map(f => [f.id, f.frame]));
const FORM = Object.fromEntries(DATA.families.filter(f => f.form).map(f => [f.id, f.form]));
const ADV = DATA.advancements.slice();
// The ways a people builds its own (V008; tools/glyphs/spec/methods.json): by its culture and the part of its way (as the
// report model names it, charts.buildings' way.part), the families it is drawn on and the level it is had from
const WAYS = Object.fromEntries((DATA.ways || []).map(v => [v.culture + '|' + v.part, v]));
// The pens, and the three tiers of detail. A symbol is drawn in the tier of the size it is shown at: small beside text
// (under 20 px: its outline, its key and its level steps, nothing finer that would run together); medium at a chain
// node (20 to 31 px: as reviewed); large at a section's head or a legend (32 px and over: a finer pen inside, and the
// details its room allows, a window's panes, a sail's frame, a wall's courses). The outline and the bold keep one
// pixel weight at every size (the owner's answer to V003's question 3); the detail grows finer and fuller the larger
// the symbol (the owner's note of 19 October). W: the kinds of stroke, by their grid width at 16 px; PEN: each kind's
// width in pixels in each tier.
const W = { ink: 2, fine: 1.7, bold: 2.4, hair: 1.05 };
const PEN = { s: { ink: 1.33, fine: 1.13, bold: 1.6, hair: 1.13 }, m: { ink: 1.33, fine: 1, bold: 1.6, hair: 0.8 }, l: { ink: 1.33, fine: 0.85, bold: 1.6, hair: 0.65 } };
const KIND = w => (w === W.ink ? 'ink' : w === W.fine ? 'fine' : w === W.bold ? 'bold' : 'hair');
const TIERS = ['s', 'm', 'l'], tierOf = px => (px < 20 ? 's' : px < 32 ? 'm' : 'l');
// (a stroke's width in grid units when its symbol is shown at px pixels)
const unitWidth = (w, tier, px) => PEN[tier][KIND(w)] * 24 / px;
const n = v => String(Math.round(v * 100) / 100);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// A path's drawn points: its subpaths as lists of points, curves and arcs flattened (for where a roof or a furnace
// stands at a height, and for the validator's check of joints and edges)
function flatten(d) {
  const toks = d.match(/[MLHVQTAZhz]|-?\d*\.?\d+(?:e-?\d+)?/g) || [], subs = [];
  let i = 0, cmd = null, cur = [0, 0], start = [0, 0], ctrl = null, sub = null;
  const num = () => +toks[i++];
  const quad = (p, c, q) => { for (let k = 1; k <= 8; k++) { const t = k / 8, u = 1 - t; sub.pts.push([u * u * p[0] + 2 * u * t * c[0] + t * t * q[0], u * u * p[1] + 2 * u * t * c[1] + t * t * q[1]]); } };
  const arc = (p, rx, ry, large, sweep, q) => {
    const dx = (p[0] - q[0]) / 2, dy = (p[1] - q[1]) / 2, lam = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
    if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
    const sign = large !== sweep ? 1 : -1, nu = rx * rx * ry * ry - rx * rx * dy * dy - ry * ry * dx * dx, de = rx * rx * dy * dy + ry * ry * dx * dx;
    const co = sign * Math.sqrt(Math.max(0, nu / de)), cxp = co * (rx * dy / ry), cyp = co * (-ry * dx / rx), cx = cxp + (p[0] + q[0]) / 2, cy = cyp + (p[1] + q[1]) / 2;
    const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const t1 = ang(1, 0, (dx - cxp) / rx, (dy - cyp) / ry);
    let dt = ang((dx - cxp) / rx, (dy - cyp) / ry, (-dx - cxp) / rx, (-dy - cyp) / ry);
    if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
    for (let k = 1; k <= 12; k++) { const t = t1 + dt * k / 12; sub.pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); }
  };
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) cmd = toks[i++];
    if (cmd === 'M') { cur = [num(), num()]; start = cur; sub = { pts: [cur], closed: false }; subs.push(sub); ctrl = null; cmd = 'L'; }
    else if (cmd === 'L') { cur = [num(), num()]; sub.pts.push(cur); ctrl = null; }
    else if (cmd === 'H') { cur = [num(), cur[1]]; sub.pts.push(cur); ctrl = null; }
    else if (cmd === 'V') { cur = [cur[0], num()]; sub.pts.push(cur); ctrl = null; }
    else if (cmd === 'h') { cur = [cur[0] + num(), cur[1]]; sub.pts.push(cur); ctrl = null; }
    else if (cmd === 'Q') { const c = [num(), num()], q = [num(), num()]; quad(cur, c, q); ctrl = c; cur = q; }
    else if (cmd === 'T') { const c = ctrl ? [2 * cur[0] - ctrl[0], 2 * cur[1] - ctrl[1]] : cur, q = [num(), num()]; quad(cur, c, q); ctrl = c; cur = q; }
    else if (cmd === 'A') { const rx = num(), ry = num(); num(); const large = num(), sweep = num(), q = [num(), num()]; arc(cur, rx, ry, large, sweep, q); cur = q; ctrl = null; }
    else if (cmd === 'Z' || cmd === 'z') { sub.closed = true; cur = start; ctrl = null; }
    else i++;
  }
  return subs;
}

// An outline's heights: top(x), the highest point it reaches above x; span(y), the leftmost and rightmost places it
// crosses the height y (a line drawn across it from one to the other meets it there)
function outline(d) {
  const segs = [];
  for (const s of flatten(d)) for (let k = 1; k < s.pts.length; k++) segs.push([s.pts[k - 1], s.pts[k]]);
  const top = x => { let best = Infinity; for (const [p, q] of segs) { const a = Math.min(p[0], q[0]), b = Math.max(p[0], q[0]); if (x < a || x > b || a === b) continue; best = Math.min(best, p[1] + (x - p[0]) / (q[0] - p[0]) * (q[1] - p[1])); } return best; };
  const span = y => { let lo = Infinity, hi = -Infinity; for (const [p, q] of segs) { const a = Math.min(p[1], q[1]), b = Math.max(p[1], q[1]); if (y < a || y > b || a === b) continue; const x = p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0]); lo = Math.min(lo, x); hi = Math.max(hi, x); } return [lo, hi]; };
  return { top, span };
}

// A path in grid units. wander: where the finish is rough, how far a point strays: the same for the same point
// wherever it is drawn, so the lines of a rough outline still meet.
function pen(wander) {
  let d = '', x = 0, y = 0;
  const at = (a, b) => { x = a; y = b; if (!wander) return `${n(a)} ${n(b)}`; const [dx, dy] = wander(a, b); return `${n(a + dx)} ${n(b + dy)}`; };
  const P = {
    M: (a, b) => { d += 'M' + at(a, b); return P; },
    L: (a, b) => { d += 'L' + at(a, b); return P; },
    H: a => { d += wander ? 'L' + at(a, y) : 'H' + n(x = a); return P; },
    V: b => { d += wander ? 'L' + at(x, b) : 'V' + n(y = b); return P; },
    Q: (c, e, a, b) => { d += `Q${n(c)} ${n(e)} ${at(a, b)}`; return P; },
    T: (a, b) => { d += 'T' + at(a, b); return P; },
    A: (r, s, a, b) => { d += `A${n(r)} ${n(s)} 0 0 1 ${at(a, b)}`; return P; },
    Z: () => { d += 'Z'; return P; },
    dot: (a, b) => { d += `M${n(a)} ${n(b)}h.01`; return P; },
    get d() { return d; },
  };
  return P;
}

// The bodies of the dresses' houses: walls from l to r, floor at f, eaves at e (w is half the width). Each draws its
// outline and gives its roof (from eave to eave, for where things meet it), where a chimney rises (chim), the walls'
// x (lw, rw) and where the left wall meets the roof (lwTop), the height of a cornice under the eaves, where its
// ornament goes, and anything its material's lines need (band: a parapet between y0 and y1).
const BODY = {
  gable(g, l, r, e, f, m, w) { const ay = e - 0.95 * w, roof = g.out().M(l, e).L(m, ay).L(r, e); g.add(g.out().M(l, f).V(e).L(m, ay).L(r, e).V(f).Z()); const cx = r - 1.8; return { roof: roof.d, chim: [cx, ay + (cx - m) / (r - m) * (e - ay)], lw: l, rw: r, lwTop: e, cornice: e + 1, orn: { x: m, y: ay } }; },
  bough(g, l, r, e, f, m, w) { const ay = e - 1.3 * w, cy = e - 0.95 * w; const roof = g.out().M(l, e).Q(l + 0.1 * w, cy, m, ay).Q(r - 0.1 * w, cy, r, e); g.add(g.out().M(l, f).V(e).Q(l + 0.1 * w, cy, m, ay).Q(r - 0.1 * w, cy, r, e).V(f).Z()); return { roof: roof.d, chim: [r - 1.8, null], lw: l, rw: r, lwTop: e, cornice: e + 1, orn: { x: m, y: ay } }; },
  flat(g, l, r, e, f, m) { g.add(g.out().M(l - 0.6, f).L(l + 0.2, e).H(r - 0.2).L(r + 0.6, f).Z()); const slab = g.out().M(l - 1.2, e - 2.4).H(r + 1.2); g.add(slab); return { roof: slab.d, chim: [r - 1.8, e - 2.4], lw: l, rw: r, lwTop: e, cornice: e + 1, orn: { x: m, y: e - 2.4 }, band: { y0: e - 2.4, y1: e } }; },
  low(g, l, r, e, f, m, w) { const a = [l - 0.4 * w, e + 0.3 * w], t = [m, e - 0.6 * w], b = [r + 0.4 * w, e + 0.3 * w], yl = a[1] + (l - a[0]) / (t[0] - a[0]) * (t[1] - a[1]); const roof = g.out().M(...a).L(...t).L(...b); g.add(roof); g.add(g.out().M(l, yl).V(f).H(r).V(yl)); return { roof: roof.d, chim: [r - 1.8, null], lw: l, rw: r, lwTop: yl, cornice: e + 1.2, orn: { x: m, y: t[1] }, pts: [a, t, b] }; },
  dome(g, l, r, e, f, m, w) { const s = 0.33 * w, rr = w - s, roof = g.out().M(l, e).H(l + s).A(rr, rr, r - s, e).H(r); g.add(g.out().M(l, f).V(e).H(l + s).A(rr, rr, r - s, e).H(r).V(f).Z()); return { roof: roof.d, chim: [r - 0.9, e], lw: l, rw: r, lwTop: e, cornice: e + 1, orn: { x: m, y: e - rr } }; },
  // (a flat roof with a wind tower at one side)
  // (V008: the Desert's adobe homes, built their own way, with rounded corners, the one under the wind tower less)
  windtower(g, l, r, e, f, m) { g.add(g.roundHouse ? g.out().M(l, f).V(e + 2.4).Q(l, e, l + 2.4, e).H(r - 1.2).Q(r, e, r, e + 1.2).V(f).Z() : g.out().M(l, f).V(e).H(r).V(f).Z()); g.add(g.out().M(r - 3.4, e).V(e - 4.6).H(r - 0.8).V(e)); return { roof: g.out().M(l, e).H(r).d, chim: [l + 1.6, e], stack: [m - 0.8, e], lw: l, rw: r, lwTop: e, cornice: e + 1, orn: { x: r - 2.1, y: e - 4.6 } }; },
  steep(g, l, r, e, f, m, w) { const a = [l - 0.35 * w, e + 0.3 * w], t = [m, e - 1.2 * w], b = [r + 0.35 * w, e + 0.3 * w], yl = a[1] + (l - a[0]) / (t[0] - a[0]) * (t[1] - a[1]); const roof = g.out().M(...a).L(...t).L(...b); g.add(roof); g.add(g.out().M(l, yl).V(f).H(r).V(yl)); return { roof: roof.d, chim: [r - 1.8, null], lw: l, rw: r, lwTop: yl, cornice: e + 1, orn: { x: m, y: t[1], face: e }, pts: [a, t, b] }; },
  hip(g, l, r, e, f, m, w) { const ry = e - 0.8 * w, k = r - 0.55 * w, roof = g.out().M(l, e).L(l + 0.55 * w, ry).H(k).L(r, e); g.add(g.out().M(l, f).V(e).L(l + 0.55 * w, ry).H(k).L(r, e).V(f).Z()); return { roof: roof.d, chim: [r - 1.8, null], lw: l, rw: r, lwTop: e, cornice: e + 1, orn: { x: m, y: ry, half: k - m } }; },
  hull(g, l, r, e, f, m, w) { const c = [m, e - 1.35 * w], s = [r + 0.36 * w, e - 0.33 * w]; g.add(g.out().M(l - 0.36 * w, e - 0.33 * w).Q(l - 0.15 * w, e, l, e).Q(c[0], c[1], r, e).Q(r + 0.15 * w, e, s[0], s[1])); g.add(g.out().M(l, e).V(f).H(r).V(e)); return { roof: g.out().M(l, e).Q(c[0], c[1], r, e).d, chim: [r - 1.8, null], lw: l, rw: r, lwTop: e, cornice: e + 1, orn: { x: s[0], y: s[1] } }; },
  spire(g, l, r, e, f, m, w) { const ay = e - w, roof = g.out().M(l, e).L(m, ay).L(r, e); g.add(g.out().M(l, f).V(e).L(m, ay).L(r, e).V(f).Z()); g.add(g.out().M(m, ay).V(e - 1.45 * w)); return { roof: roof.d, chim: [r - 1.8, null], lw: l, rw: r, lwTop: e, cornice: e + 1, orn: { x: m, y: e - 1.45 * w } }; },
  spiked(g, l, r, e, f, m, w) { const ay = e - 1.5 * w, c = [m + 0.1 * w, e - 0.45 * w], roof = g.out().M(l, e).Q(m - 0.1 * w, c[1], m, ay).Q(c[0], c[1], r, e); g.add(g.out().M(l, f).V(e).Q(m - 0.1 * w, c[1], m, ay).Q(c[0], c[1], r, e).V(f).Z()); g.add(g.out().M(l, e).L(l - 0.3 * w, e - 0.3 * w).M(r, e).L(r + 0.3 * w, e - 0.3 * w)); return { roof: roof.d, chim: [r - 1.8, null], lw: l, rw: r, lwTop: e, cornice: e + 1, orn: { x: m, y: ay } }; },
  stepped(g, l, r, e, f, m, w) { const s1 = e - 0.45 * w, s2 = e - 0.9 * w, roof = g.out().M(l, s1).H(l + 0.4 * w).V(s2).H(r - 0.4 * w).V(s1).H(r); g.add(g.out().M(l, f).V(s1).H(l + 0.4 * w).V(s2).H(r - 0.4 * w).V(s1).H(r).V(f).Z()); return { roof: roof.d, chim: [r - 1.1, s1], lw: l, rw: r, lwTop: s1, cornice: e + 1, orn: { x: m, y: s2 }, steps: { s1, x1: l + 0.4 * w, x2: r - 0.4 * w } }; },
  // (V008: the Fungal cultivated homes, built their own way, with the cap grown out wider: capWide)
  cap(g, l, r, e, f, m, w) { const o = g.capWide || 1.4, a = [l - o, e + 0.4], c = [m, e - 1.6 * w], b = [r + o, e + 0.4], roof = g.out().M(...a).Q(...c, ...b); g.add(g.out().M(l + 0.9, e + 0.4).V(f).H(r - 0.9).V(e + 0.4)); g.add(g.out().M(...a).Q(...c, ...b).Z()); return { roof: roof.d, chim: [r - 1.4, null], lw: l + 0.9, rw: r - 0.9, lwTop: e + 0.4, cornice: e + 1.6, orn: { x: m, y: e + 0.2 - 0.8 * w } }; },
};

// The tops of the dresses' towers, over a cabin from l to r with its eaves at e (w is half the width)
const TOP = {
  gable(g, l, r, e, m, w) { const ay = e - 0.86 * w; g.add(g.out().M(l, e).L(m, ay).L(r, e)); return { x: m, y: ay }; },
  bough(g, l, r, e, m, w) { const ay = e - w, cy = e - 0.75 * w; g.add(g.out().M(l, e).Q(l + 0.1 * w, cy, m, ay).Q(r - 0.1 * w, cy, r, e)); return { x: m, y: ay }; },
  flat(g, l, r, e, m) { g.add(g.out().M(l, e).H(r).M(l + 0.6, e - 1.4).H(r - 0.6)); return { x: m, y: e - 1.4 }; },
  low(g, l, r, e, m, w) { const t = e - 0.54 * w; g.add(g.out().M(l - 0.4 * w, e + 0.27 * w).L(m, t).L(r + 0.4 * w, e + 0.27 * w)); return { x: m, y: t }; },
  dome(g, l, r, e, m, w) { g.add(g.out().M(l, e).A(w, 0.9 * w, r, e)); return { x: m, y: e - 0.9 * w }; },
  steep(g, l, r, e, m, w) { const t = e - 1.22 * w; g.add(g.out().M(l - 0.36 * w, e + 0.3 * w).L(m, t).L(r + 0.36 * w, e + 0.3 * w)); return { x: m, y: t, face: e }; },
  hip(g, l, r, e, m, w) { const ry = e - 0.72 * w, k = r - 0.55 * w; g.add(g.out().M(l, e).L(l + 0.55 * w, ry).H(k).L(r, e)); return { x: m, y: ry, half: k - m }; },
  crow(g, l, r, e, m) { g.add(g.out().M(l, e).H(r).M(m, e).V(e - 2.2)); g.add(g.pen().M(m - 1.3, e - 2.2).H(m + 1.3), { w: W.bold, cap: 'butt' }); return { x: m, y: e - 2.2 }; },
  spire(g, l, r, e, m, w) { const ay = e - 0.8 * w; g.add(g.out().M(l, e).L(m, ay).L(r, e).M(m, ay).V(e - 1.15 * w)); return { x: m, y: e - 1.15 * w }; },
  spiked(g, l, r, e, m, w) { const ay = e - 1.2 * w, c = e - 0.4 * w; g.add(g.out().M(l, e).Q(m - 0.1 * w, c, m, ay).Q(m + 0.1 * w, c, r, e).M(l, e).L(l - 0.3 * w, e - 0.27 * w).M(r, e).L(r + 0.3 * w, e - 0.27 * w)); return { x: m, y: ay }; },
  stepped(g, l, r, e, m, w) { g.add(g.pen().M(l, e - 0.6).H(r).M(l + 0.55 * w, e - 2.2).H(r - 0.55 * w), { w: W.bold, cap: 'butt' }); return { x: m, y: e - 3.4 }; },
  cap(g, l, r, e, m, w) { g.add(g.out().M(l - 1.6, e + 0.2).Q(m, e - 1.4 * w, r + 1.6, e + 0.2).Z()); return { x: m, y: e + 0.1 - 0.7 * w }; },
};

// The culture's one ornament (level 5), standing at (x, y) on top of what it adorns (half: half a ridge's length; face:
// the eaves under a roof whose face carries it)
function ornament(g, a) {
  // (beside text a third larger, so that the highest level reads at 14 px: V007)
  const H = { vane: 2.4, leaf: 2.5, rune: 2.2, crossed: 1.9, lantern: 2.3, sun: 2.9, bundle: 1.7, pennant: 2.8, halo: 1.8, spikes: 1.5, ember: 3.1, spores: 2, finial: 2.6 };
  // (and smaller than its usual size only where its anchor stands so high that it would reach the box's edge, as the Dark
  // people's lantern on their spiked roofs)
  const { x, y } = a, P = g.pen(), k = g.D.ornament, half = ['lantern', 'spores'].includes(k) ? (g.small ? 1.2 : g.large ? 0.57 : 0.8) : (g.small ? 0.85 : g.large ? 0.3 : 0.5);
  const z = Math.max(0.5, Math.min(g.small ? 1.35 : 1, (y - 0.35 - half) / (H[k] || 2.5))), s = v => v * z;
  if (k === 'vane') P.M(x, y).V(y - s(2.4)).M(x - s(1.4), y - s(2.4)).H(x + s(1.4));
  else if (k === 'leaf') P.M(x, y).Q(x + s(1.6), y - s(1.1), x + s(0.4), y - s(2.5)).Q(x - s(0.8), y - s(1.2), x, y);
  else if (k === 'rune') P.M(x - s(1.3), y - s(0.9)).L(x, y - s(2.2)).L(x + s(1.3), y - s(0.9));
  else if (k === 'crossed') P.M(x, y).L(x - s(1.5), y - s(1.9)).M(x, y).L(x + s(1.5), y - s(1.9));
  else if (k === 'lantern') { P.M(x, y).V(y - s(1.3)); g.add(g.pen().dot(x, y - s(2.3)), { w: W.bold }); }
  else if (k === 'sun') { const c = a.face ? y + 0.55 * (a.face - y) : y - s(1.9); P.M(x, c + s(1)).A(s(1), s(1), x, c - s(1)).A(s(1), s(1), x, c + s(1)); }
  else if (k === 'bundle') { const h = a.half || 2; P.M(x - h, y).V(y - s(1.7)).M(x + h, y).V(y - s(1.7)); }
  else if (k === 'pennant') P.M(x, y).V(y - s(2.8)).L(x + s(2), y - s(2.1));
  else if (k === 'halo') { const c = y - s(1); P.M(x - s(0.8), c).A(s(0.8), s(0.8), x + s(0.8), c).A(s(0.8), s(0.8), x - s(0.8), c); }
  // (the spikes rooted on the line they stand on, so that no rough line leaves one stopping just past it)
  else if (k === 'spikes') P.M(x - s(0.5), y).L(x - s(1.6), y - s(1.5)).M(x + s(0.5), y).L(x + s(1.6), y - s(1.5));
  else if (k === 'ember') { g.add(g.pen().dot(x, y - s(0.9)), { w: W.bold }); P.M(x, y - s(1.9)).Q(x + s(0.9), y - s(2.5), x, y - s(3.1)); }
  else if (k === 'spores') { g.add(g.pen().dot(x - s(1.5), y - s(1.3)).dot(x + s(1.3), y - s(2)), { w: W.bold }); return; }
  // (a dome's finial, the Desert's: a small dome on the line, its spike from its crown: V007)
  else if (k === 'finial') P.M(x - s(1.1), y).Q(x, y - s(2.4), x + s(1.1), y).M(x, y - s(1.2)).V(y - s(2.6));
  else throw new Error('no ornament ' + k);
  // (beside text in the bold pen as well where there is room above it, so that it is not lost: V007)
  g.add(P, { w: g.small && y - (H[k] || 2.5) * z >= 1.8 ? W.bold : W.fine });
}

// (a tier's share of a material's lines: small, the one that tells most; medium, the reviewed pair; large, the fuller
// set in the hair pen. Each entry draws one line, or one symmetrical pair, on a pen.)
const tiered = (g, M, L) => { const P = g.pen(); for (const f of g.small ? M.slice(0, 1) : g.large ? L : M) f(P); return [P, g.large ? W.hair : W.fine]; };

// A material's lines (the dressed finish) in a house's roof face, each meeting the outline where it ends. At a node:
// a timber collar and king post, two upright planks, two courses of thatch, a stone course with a joint below it,
// veins of growth, beam ends through the walls (adobe), joints in a parapet (a band), facets under the steps. At a
// head or legend the fuller pattern: a truss with its struts, four planks, four courses, two courses with their
// staggered joints, a fan of veins, a second row of beams, four joints, facets on both steps.
function dress(g, k, B, e, m) {
  const O = outline(B.roof), apexY = O.top(m), rise = e - apexY, Y = h => e - h * rise, span = h => O.span(Y(h));
  const across = h => P => { const [a, b] = span(h); P.M(a, Y(h)).H(b); }, up = x => P => P.M(x, e).V(O.top(x));
  const hw = (O.span(e - 0.05)[1] - O.span(e - 0.05)[0]) / 2;
  const vein = h => P => { const [a, b] = span(h); P.M(m, e).Q(m - 0.2 * (m - a), Y(h) + 0.3 * rise, a, Y(h)).M(m, e).Q(m + 0.2 * (b - m), Y(h) + 0.3 * rise, b, Y(h)); };
  let M, L;
  if (k === 'adobe') { const beams = y => P => P.M(B.lw - 2, y).H(B.lw).M(B.rw, y).H(B.rw + 2); M = [beams(e + 1)]; L = [beams(e + 1), beams(e + 2.6)]; }
  else if (B.band) { const { y0, y1 } = B.band, j = x => P => P.M(x, y0).V(y1); M = [j(m - 1.6), j(m + 1.6)]; L = [-2.4, -0.8, 0.8, 2.4].map(d => j(m + d)); }
  else if (B.steps) { const S = B.steps; M = [P => P.M(S.x1, S.s1).L(m, e).L(S.x2, S.s1)]; L = M.concat([P => P.M(S.x1, Y(1)).L(m, S.s1).L(S.x2, Y(1))]); }
  // (a flat roof with no band, as the Desert's: a material the level is of, timber or stone, is shown by its courses across
  // the front under the eaves, as its roof has no face for them: V004)
  else if (rise < 1 && k !== 'cloth') { const wall = y => P => P.M(B.lw, y).H(B.rw); M = [wall(e + 1)]; L = [wall(e + 1), wall(e + 2)]; }
  else if (k === 'timber') { const strut = s => P => { const [a, b] = span(0.28); P.M(m, e).L(s < 0 ? a : b, Y(0.28)); }; M = [across(0.45), P => P.M(m, apexY).V(e)]; L = M.concat([strut(-1), strut(1)]); }
  else if (k === 'plank') { M = [up(m - 0.35 * hw), up(m + 0.35 * hw)]; L = [-0.55, -0.2, 0.2, 0.55].map(d => up(m + d * hw)); }
  else if (k === 'reed') { M = [across(0.3), across(0.6)]; L = [0.2, 0.4, 0.6, 0.8].map(across); }
  else if (k === 'stone') { M = [across(0.4), P => P.M(m, e).V(Y(0.4))]; L = [across(0.33), across(0.66), P => P.M(m - 0.3 * hw, e).V(Y(0.33)), P => P.M(m + 0.3 * hw, e).V(Y(0.33)), P => P.M(m, Y(0.33)).V(Y(0.66))]; }
  else if (k === 'growth') { M = [vein(0.55)]; L = [vein(0.35), vein(0.75)]; }
  // (cloth, a tent's: its seams from the ridge to the eaves; under a flat roof, its folds hanging from the eaves: V004,
  // the lowest level of military accommodation, tent lines)
  else if (k === 'cloth') { const half = isFinite(hw) && hw > 0 ? hw : (B.rw - B.lw) / 2, seam = d => P => P.M(m, apexY).L(m + d * half, e), fold = d => P => P.M(m + d * half, e).V(e + 1.8); const S = rise >= 1.5 ? seam : fold; M = [S(-0.4), S(0.4)]; L = [-0.66, -0.33, 0.33, 0.66].map(S); }
  else throw new Error('no material ' + k);
  const [P, w] = tiered(g, M, L);
  g.add(P, { w });
}

// The culture's marker of open works, standing on the ground at (x, y), k its scale, w and cap its pen
function marker(g, x, y, k, w = W.fine, cap = null) {
  const P = g.out(), s = v => v * k, t = g.D.yard;
  if (t === 'hedge') P.M(x - s(1.8), y).Q(x - s(2.6), y - s(5.6), x, y - s(5.8)).Q(x + s(2.6), y - s(5.6), x + s(1.8), y);
  else if (t === 'roots') P.M(x, y - s(6)).V(y - s(2.2)).Q(x - s(1.6), y - s(1.8), x - s(2), y).M(x, y - s(2.2)).Q(x + s(1.6), y - s(1.8), x + s(2), y);
  else if (t === 'stones') P.M(x - s(2), y).Q(x, y - s(3.6), x + s(2), y).M(x - s(1.2), y - s(2.4)).Q(x, y - s(5.4), x + s(1.2), y - s(2.4));
  else if (t === 'stakes') P.M(x, y).V(y - s(5.2)).M(x - s(1.4), y - s(6.6)).L(x, y - s(5.2)).L(x + s(1.4), y - s(6.6));
  else if (t === 'dunes') P.M(x - s(2.2), y).Q(x - s(1.2), y - s(4.2), x + s(0.2), y).M(x - s(0.2), y).Q(x + s(1.2), y - s(3), x + s(2.2), y);
  else if (t === 'palms') P.M(x, y).Q(x - s(0.8), y - s(3.4), x + s(0.2), y - s(6.2)).M(x - s(2.2), y - s(4.8)).Q(x + s(0.2), y - s(7.8), x + s(2.4), y - s(4.8));
  else if (t === 'reeds') P.M(x - s(1.4), y).V(y - s(5.2)).M(x, y).V(y - s(6.6)).M(x + s(1.4), y).V(y - s(4.6));
  // (a mooring post through a coil of rope: the post's ends well past the coil, the coil's on the post, however a rough
  // line strays)
  else if (t === 'rope') P.M(x, y).V(y - s(6)).M(x, y - s(1.95)).A(s(1.4), s(1.05), x, y - s(4.05)).A(s(1.4), s(1.05), x, y - s(1.95));
  else if (t === 'shrine') P.M(x, y).V(y - s(4)).M(x - s(1.2), y - s(5.3)).A(s(1.2), s(1.2), x + s(1.2), y - s(5.3)).A(s(1.2), s(1.2), x - s(1.2), y - s(5.3));
  else if (t === 'thorns') P.M(x - s(1.8), y).L(x - s(0.6), y - s(3.4)).L(x + s(0.4), y - s(1.8)).L(x + s(1.8), y - s(6));
  else if (t === 'cinders') { P.M(x - s(2.2), y).L(x, y - s(4)).L(x + s(2.2), y); g.add(g.pen().dot(x, y - s(5.6)), { w: W.bold }); }
  else if (t === 'caps') P.M(x, y).V(y - s(3.4)).M(x - s(2.2), y - s(3.4)).Q(x, y - s(7.6), x + s(2.2), y - s(3.4)).Z();
  // (a lantern on its post, the Dark people's: its arm reaching in toward the works, the lantern hung from it: V007)
  else if (t === 'lantern') { const d = x < 12 ? -1 : 1; P.M(x, y).V(y - s(5.6)).H(x + d * s(1.6)).M(x + d * s(1.6), y - s(5.6)).V(y - s(4.9)); g.add(g.pen().dot(x + d * s(1.6), y - s(4)), { w: W.bold }); }
  else throw new Error('no marker ' + t);
  g.add(P, { w, cap });
}

// The culture's crop (F01's emblem): a plant standing on the ground at (x, y), k its scale. Its ear, head or fruit is
// filled, so that it reads as what it is at any size, and is its key: the nearest plant's carries the accent. det, how
// much of it is drawn: 0 far (a further plant beside text or at a node: its stalk and its key), 1 near (the nearest
// beside text, the further ones at a head or legend), 2 full (the nearest at a node: its leaves filled), 3 rich (the
// nearest at a head or legend: a detail or two more). Beside text berries and flowers are dots, elsewhere small discs.
function crop(g, kind, x, y, k, det, accent) {
  const X = v => x + v * k, Y = v => y - v * k, I = g.pen(), H = g.pen(), F = g.pen(), K = g.pen(), D = g.pen(), DI = g.pen(), B = g.pen();
  // (a leaf or grain from (a0, h0) to (a1, h1), b its fullness either side; a blade curving out through (ca, ch) to its
  // tip and back through (cb, hb); a disc; a dot. Points are across and up from the plant's foot, in its own units.)
  const leaf = (P, a0, h0, a1, h1, b) => { const ma = (a0 + a1) / 2, mh = (h0 + h1) / 2, l = Math.hypot(a1 - a0, h1 - h0) || 1, na = -(h1 - h0) / l * b, nh = (a1 - a0) / l * b; return P.M(X(a0), Y(h0)).Q(X(ma + na), Y(mh + nh), X(a1), Y(h1)).Q(X(ma - na), Y(mh - nh), X(a0), Y(h0)); };
  const blade = (P, a0, h0, ca, ch, a1, h1, cb, hb) => P.M(X(a0), Y(h0)).Q(X(ca), Y(ch), X(a1), Y(h1)).Q(X(cb), Y(hb), X(a0), Y(h0));
  const disc = (P, a, h, r) => P.M(X(a - r), Y(h)).A(r * k, r * k, X(a + r), Y(h)).A(r * k, r * k, X(a - r), Y(h));
  // (berries and flowers: the first two carry the accent, any more are ink)
  let nfruit = 0;
  const fruit = (a, h, r) => (nfruit++ < 2 ? (g.small ? D.dot(X(a), Y(h)) : disc(K, a, h, r)) : (g.small ? DI.dot(X(a), Y(h)) : disc(F, a, h, r)));
  let keyDepth = 0;
  if (kind === 'wheat') { // a stalk, its ear of grains in pairs up the stalk (far and near: the ear's shape alone), its leaves
    // (a further plant at a head or legend: its top grain and one pair)
    const grains = [[0, 8.6, -1.5, 10.6], [0, 8.6, 1.5, 10.6], [0, 10.4, -1.4, 12.4], [0, 10.4, 1.4, 12.4], [0, 12, 0, 14.4]], few = det === 1 && g.large;
    I.M(X(0), Y(0)).V(Y(det >= 2 ? 12 : few ? 10.4 : 8.2));
    if (det >= 2) for (const [a0, h0, a1, h1] of grains) leaf(K, a0, h0, a1, h1, 1.1);
    else if (few) for (const [a0, h0, a1, h1] of grains.slice(2)) leaf(K, a0, h0 - 1.8, a1, h1 - 1.8, 1.1);
    else leaf(K, 0, 7.8, 0, 13.6, 2.6);
    if (det === 1 && !g.large) I.M(X(0), Y(3)).Q(X(2.4), Y(3.8), X(3), Y(6.8));
    if (det >= 2) blade(F, 0, 3, 2.8, 3.4, 3.6, 7.2, 1.6, 4.6);
    if (det >= 3) { H.M(X(0), Y(14.4)).V(Y(15.8)).M(X(-1.4), Y(12.4)).L(X(-2.1), Y(13.8)).M(X(1.4), Y(12.4)).L(X(2.1), Y(13.8)); blade(F, 0, 5, -2.6, 5.4, -3.2, 9, -1.4, 6.6); }
  } else if (kind === 'barley') { // a stalk nodding over, its ear hanging with long awns, its leaves
    I.M(X(0), Y(0)).Q(X(0.4), Y(9.6), X(2.4), Y(12));
    leaf(K, 2.4, 12, 4.4, 7.6, 2.4);
    const awns = [[4.4, 7.6, 4.8, 3.4], [4, 9, 5, 4.8], [3.5, 10.2, 5.2, 6.4], [3, 8.6, 3.4, 4.4]].slice(0, [0, 1, 3, 4][det]), P = det >= 3 ? H : I;
    for (const [a0, h0, a1, h1] of awns) P.M(X(a0), Y(h0)).L(X(a1), Y(h1));
    if (det === 1) I.M(X(0), Y(3.4)).Q(X(-1.9), Y(4), X(-2.4), Y(6.4));
    if (det >= 2) blade(F, 0, 3.4, -2.8, 3.8, -3.4, 7.4, -1.4, 4.8);
    if (det >= 3) blade(F, 0.1, 6.4, -2.2, 6.8, -2.6, 10, -1, 7.6);
  } else if (kind === 'oats') { // a stalk, its loose head of spikelets hanging from fine branches, its leaf
    I.M(X(0), Y(0)).V(Y(13));
    for (const [h, s, a1, h1] of [[12.4, 1, 2.3, 11.4], [10.8, -1, -2.4, 9.8], [9.2, 1, 2.2, 8.2], [13, -1, -1.8, 12.2]].slice(0, [1, 2, 3, 4][det])) { I.M(X(0), Y(h)).Q(X(s * 1.4), Y(h + 0.7), X(a1), Y(h1)); leaf(K, a1, h1, a1 + s * 0.3, h1 - 2.4, 1.1); }
    if (det >= 2) blade(F, 0, 3.2, -2.8, 3.6, -3.4, 7, -1.4, 4.6);
  } else if (kind === 'berries') { // a bush: arching stems, leaves, its berries
    I.M(X(0), Y(0)).Q(X(-1), Y(5), X(0.4), Y(9.6));
    if (det >= 2) I.M(X(0), Y(0.2)).Q(X(1.6), Y(4), X(2.6), Y(7.6));
    for (const [a, h] of [[-1.6, 7.6], [1.4, 9.8], [-0.4, 11.2], [3, 8.8]].slice(0, [2, 3, 3, 4][det])) fruit(a, h, 0.9);
    if (det === 1) I.M(X(-0.4), Y(4.4)).Q(X(-2.4), Y(4.8), X(-3), Y(6.4));
    if (det >= 2) leaf(F, -0.6, 4.4, -3.2, 5.6, 1.2);
    if (det >= 3) leaf(F, 1.2, 3.2, 3.6, 3.6, 1);
  } else if (kind === 'dates') { // a date palm: its trunk, its crown of fronds, its dates hanging under the crown
    I.M(X(0), Y(0)).Q(X(-0.6), Y(6), X(0.4), Y(11.4));
    const fronds = [[-2, 13.6, -4.4, 9, -2, 12.6], [2.6, 13.8, 4.8, 9.2, 2.6, 12.8], [-0.6, 14.6, -2.2, 14, -0.8, 13.6], [1.6, 14.8, 2.8, 14, 1.6, 13.8]].slice(0, [2, 3, 3, 4][det]);
    for (const [ca, ch, a1, h1, cb, hb] of fronds) { if (det >= 2) blade(F, 0.4, 11.4, ca, ch, a1, h1, cb, hb); else I.M(X(0.4), Y(11.4)).Q(X(ca), Y(ch), X(a1), Y(h1)); }
    if (det === 0 && g.small) D.dot(X(-0.4), Y(9.6)); else leaf(K, 0.2, 10.8, -0.6, 8.2, 1.8);
    if (det >= 3) leaf(K, 0.8, 10.8, 1.6, 8.4, 1.6);
  } else if (kind === 'maize') { // a tall stalk, its long leaves, its cob, the tassel at the top
    I.M(X(0), Y(0)).V(Y(13));
    leaf(K, -0.3, 6.4, -2, 11, 2.2);
    const leaves = [[0, 4, 3.2, 8, 4, 5.6, 2.4, 6.2], [0, 9, 2.8, 12.6, 3.6, 10.2, 2.2, 10.6], [0, 2.6, -2.6, 5, -3.4, 3, -1.8, 3.6]].slice(0, [1, 2, 2, 3][det]);
    for (const [a0, h0, ca, ch, a1, h1, cb, hb] of leaves) { if (det >= 2) blade(F, a0, h0, ca, ch, a1, h1, cb, hb); else I.M(X(a0), Y(h0)).Q(X(ca), Y(ch), X(a1), Y(h1)); }
    if (det >= 2) I.M(X(0), Y(13)).L(X(-1), Y(14.6)).M(X(0), Y(13)).L(X(1), Y(14.8));
    if (det >= 3) H.M(X(-0.7), Y(7.4)).L(X(-1.6), Y(10)).M(X(-1.2), Y(7)).L(X(-2), Y(9.2));
  } else if (kind === 'flax') { // slender stems that fork, a flower at each tip
    const tips = det === 0 ? [[1.8, 12.2], [0, 8.4]] : [[-1.8, 11.8], [1.8, 12.4], [0, 13.2]].slice(0, det >= 2 ? 3 : 2);
    if (det === 0) I.M(X(0), Y(0)).V(Y(8.4)).L(X(1.8), Y(12.2));
    else { I.M(X(0), Y(0)).V(Y(8.4)); for (const [a, h] of tips) I.M(X(0), Y(8.4)).L(X(a), Y(h)); }
    for (const [a, h] of tips) fruit(a, h, det >= 2 ? 1 : 0.9);
    if (det >= 3) H.M(X(0), Y(3)).L(X(-1.4), Y(5.6)).M(X(0), Y(5)).L(X(1.4), Y(7.4));
  } else if (kind === 'cabbage') { // a round head of leaves on the ground, folding in to its heart (the key), its outer
    // leaves cupping it
    I.M(X(-2.6), Y(0)).Q(X(-3.2), Y(5.8), X(0), Y(6.1)).Q(X(3.2), Y(5.8), X(2.6), Y(0));
    leaf(K, -1.3, 4.4, 1.3, 4.4, 1.5);
    if (det >= 1) I.M(X(-0.3), Y(0.2)).Q(X(-2.1), Y(2.3), X(-1.3), Y(4.4));
    if (det >= 2) { I.M(X(0.3), Y(0.2)).Q(X(2.1), Y(2.3), X(1.3), Y(4.4)); blade(F, -1.6, 0, -4, 1.2, -3.4, 5.2, -2.7, 2.6); blade(F, 1.6, 0, 4, 1.2, 3.4, 5.2, 2.7, 2.6); }
    if (det >= 3) H.M(X(0), Y(0.2)).V(Y(3.6));
  } else if (kind === 'sheaf') { // a sheaf of stalks bound at the waist (the band is its key), its ears spread at the top
    // (far, and near beside text: the ears as one fan)
    if (det === 0 || (det === 1 && !g.large)) F.M(X(-0.6), Y(6)).L(X(-3), Y(11.4)).Q(X(0), Y(13.6), X(3), Y(11.4)).L(X(0.6), Y(6));
    else {
      I.M(X(-0.5), Y(6)).L(X(-2.4), Y(10.4)).M(X(0), Y(6)).V(Y(11)).M(X(0.5), Y(6)).L(X(2.4), Y(10.4));
      for (const [a0, h0, a1, h1] of [[-2.2, 10, -3.4, 13], [0, 10.6, 0, 13.8], [2.2, 10, 3.4, 13], [-1.1, 10.4, -1.6, 13.6], [1.1, 10.4, 1.6, 13.6]].slice(0, det >= 3 ? 5 : 3)) leaf(F, a0, h0, a1, h1, 1.2);
    }
    if (det === 0) I.M(X(0), Y(0)).V(Y(6));
    else { I.M(X(-2.2), Y(0)).L(X(0), Y(5.6)).L(X(2.2), Y(0)); B.M(X(-1.9), Y(5.8)).H(X(1.9)); }
    if (det >= 3) H.M(X(-1), Y(0)).L(X(-0.3), Y(4)).M(X(1), Y(0)).L(X(0.3), Y(4));
  } else if (kind === 'turnip') { // a round root, its tip in the ground, its shoulder coloured (the key), its leaves
    I.M(X(0), Y(0)).Q(X(-3.2), Y(1.8), X(-2.2), Y(4)).Q(X(0), Y(5.8), X(2.2), Y(4)).Q(X(3.2), Y(1.8), X(0), Y(0));
    if (det >= 1) K.M(X(-2.2), Y(4)).Q(X(0), Y(5.8), X(2.2), Y(4)).Q(X(0), Y(3), X(-2.2), Y(4));
    if (det <= 1) I.M(X(0), Y(4.9)).Q(X(-1.8), Y(7), X(-1.4), Y(9));
    else { leaf(F, -0.2, 4.9, -1.8, 9.4, 1.2); leaf(F, 0.3, 4.9, 2, 8.8, 1.1); }
    if (det >= 3) leaf(F, 0, 5, 0.2, 10, 1);
  } else if (kind === 'vine') { // a vine on its stake, a bunch of grapes (the key), a leaf and a tendril
    I.M(X(1.6), Y(0)).V(Y(11.4)).M(X(0), Y(0)).Q(X(-1.2), Y(5.4), X(1.6), Y(8.8));
    if (det === 0) leaf(K, -0.2, 8.4, -0.4, 4.4, 2.4);
    else if (det <= 2) K.M(X(-1.6), Y(8)).Q(X(0), Y(9.4), X(1.4), Y(8)).Q(X(1.2), Y(5.4), X(-0.2), Y(4.2)).Q(X(-1.8), Y(5.6), X(-1.6), Y(8));
    else for (const [a, h] of [[-0.8, 7.6], [0.8, 7.6], [0, 6.2], [0, 4.8]]) disc(K, a, h, 0.75);
    if (det >= 1) I.M(X(1.6), Y(8.8)).Q(X(3), Y(9.4), X(2.8), Y(7.8));
    if (det >= 2) blade(F, 1.6, 10, 4.2, 12.6, 4.4, 9.8, 3.6, 8.6);
  } else if (kind === 'mushrooms') { // a cap on its stalk (the cap is its key); a button at its foot; in full a stout
    // stalk with its ring, at a head or legend a spotted cap
    if (det >= 2) F.M(X(-0.7), Y(0)).L(X(-0.45), Y(5.4)).L(X(0.45), Y(5.4)).L(X(0.7), Y(0)); else I.M(X(0), Y(0)).V(Y(5.4));
    K.M(X(-2.8), Y(5.2)).Q(X(0), Y(10), X(2.8), Y(5.2)).Q(X(0), Y(5.8), X(-2.8), Y(5.2));
    if (det >= 1) { I.M(X(1.9), Y(0)).V(Y(1.4)); F.M(X(1), Y(1.3)).Q(X(1.9), Y(3.4), X(2.8), Y(1.3)).Q(X(1.9), Y(1.6), X(1), Y(1.3)); }
    if (det >= 2) I.M(X(-1.1), Y(3.5)).L(X(0), Y(4.3)).L(X(1.1), Y(3.5));
    if (det >= 3 && accent) { const S = g.pen(); disc(S, -1.1, 6.6, 0.6); disc(S, 0.9, 7.2, 0.55); disc(S, -0.1, 7.9, 0.4); S.Z(); g.add(S, { hide: true, stroke: false }); keyDepth = 0.5; }
  } else throw new Error('no crop ' + kind);
  g.add(I, { w: W.fine });
  g.add(H, { w: W.hair });
  g.add(F, { fill: 'ink', stroke: false });
  g.add(B, { w: W.bold, cap: 'butt', accent });
  // (the people's colour on the nearest plant's key only, so it stays under a fifth of the ink)
  g.add(K, accent ? { fill: 'accent', stroke: false, accent: true, depth: keyDepth } : { fill: 'ink', stroke: false, depth: keyDepth });
  g.add(D, { w: W.bold, accent });
  g.add(DI, { w: W.bold });
}

// Where a field's plants stand (F01), from how wide its crop is either side of the stalk, measured from the crop's own
// drawing at its fullest (the nearest rich, the further two near). The nearest plant (scale 1), the second (0.72) and
// the third (0.5) stand between the shed's side (x 6.4) and the field's edge (22.4) with the room between them shared
// out evenly (the last gap smaller), so no plant touches the next however wide its crop; but the first two stand far
// enough apart at their feet for a tick where the room allows. The ticks of tilled ground go midway between two
// plants' feet where one has room (2.4 units): between the first two, the second two, then before the first.
// (a low, wide crop is drawn a little smaller, so that its field keeps room for a tick of tilled ground: the
// Seafarers' cabbages)
const FIELDS = {}, CROP_SCALE = { cabbage: 0.9 };
function fieldOf(kind) {
  if (FIELDS[kind]) return FIELDS[kind];
  const ext = (k, det) => {
    const pts = [], m = { pen: () => pen(null), add: P => { for (const s of flatten(P.d)) pts.push(...s.pts); } };
    crop(m, kind, 0, 0, k * (CROP_SCALE[kind] || 1), det, false);
    const xs = pts.map(p => p[0]), feet = pts.filter(p => p[1] >= -1.6).map(p => p[0]);
    return { l: Math.min(...xs), r: Math.max(...xs), fl: Math.min(...feet), fr: Math.max(...feet) };
  };
  const P = [ext(1, 3), ext(0.72, 1), ext(0.5, 1)], free = 16 - P.reduce((t, p) => t + p.r - p.l, 0), gap = free / 3.4;
  const want = 2.4 - (P[0].r - P[0].fr) - (P[1].fl - P[1].l), g1 = want > gap && want <= free ? want : gap, rest = (free - g1) / 2.4;
  // (crowns too wide to have room each, as palms', overlap evenly within the field)
  const gaps = free >= 0 ? [rest, g1, rest] : [0, free / 2, free / 2];
  let x = 6.4; const at = P.map((p, i) => { const a = x + gaps[i] - p.l; x = a + p.r; return a; }), F = P.map((p, i) => [at[i] + p.fl, at[i] + p.fr]);
  const ticks = [[F[0][1], F[1][0]], [F[1][1], F[2][0]], [6, F[0][0]]].filter(([a, b]) => b - a >= 2.4 - 1e-9).map(([a, b]) => Math.round(((a + b) / 2 - 0.4) * 100) / 100);
  return (FIELDS[kind] = { at: at.map(v => Math.round(v * 100) / 100), gap: Math.round(Math.min(...gaps) * 100) / 100, ticks });
}

// The people's furnace (R10's emblem), as each people's description has it (js/descriptions.js, R10): its body and
// what stands by it, its mouth with the fire (the key, in the accent) and two lines of its material (the dressed
// finish). It gives where its ornament goes (top), the band round it at level 4 (band: from x0 to x1 at y) and what
// it stands on (ground: a line, water and a bank, or a quay).
function furnace(g, kind) {
  // (way: the furnace built its people's own way, where its place keeps it: one element more or changed, as each kind
  // says: V008)
  const add = (P, w) => g.add(P, { w: w || W.ink }), fine = P => g.add(P, { w: W.fine }), way = g.way === 'iron';
  let body, top, band, ground = 'line', mouth = [10, 21], dress, dressL;
  // (its material's lines, each meeting the outline: courses across it, and joints between courses)
  const course = (O, y) => P => { const [a, b] = O.span(y); P.M(a, y).H(b); }, courses = (O, ys) => ys.map(y => course(O, y)), joint = (x, y0, y1) => P => P.M(x, y0).V(y1);
  if (kind === 'bloomery') { // a beehive of clay and brick, open at its top, and its leather bellows
    body = g.out().M(6.2, 21).Q(6.2, 11.2, 9, 10.6).M(11, 10.6).Q(13.8, 11.2, 13.8, 21); add(body);
    const O = outline(body.d); add(g.out().M(1.8, 18.6).L(O.span(17.6)[0], 17.6).L(1.8, 15.8));
    top = [10, 10.6]; band = 15.4; dress = courses(O, [13.2, 11.8]); dressL = courses(O, [13.8, 12.6, 11.4]);
  } else if (kind === 'rootbellows') { // a clay cone in the grove, open at its top, its roots in the ground
    body = g.out().M(6.8, 21).L(9, 10).M(13.2, 21).L(11, 10); add(body);
    fine(g.out().M(6.8, 21).Q(5, 20.8, 3.8, 22.4).M(13.2, 21).Q(14.4, 20.8, 14.8, 22.4));
    const O = outline(body.d); top = [10, 10]; band = 15.4; dress = courses(O, [13, 11.6]); dressL = courses(O, [13.8, 12.6, 11.4]);
    // (the Sylvan way: its bellows of bark and hide beside it)
    if (way) add(g.out().M(1.8, 19.4).Q(5, 19.6, O.span(17.8)[0], 17.8).Q(5, 16, 1.8, 16.2).Z());
  } else if (kind === 'shaft') { // a tall stack of stone over the furnace
    body = g.out().M(7.2, 21).L(8.4, 4.8).H(11.6).L(12.8, 21); add(body);
    const O = outline(body.d); top = [10, 4.8]; band = 15.4; dress = courses(O, [12, 8.6]); dressL = courses(O, [13.4, 11.2, 9, 6.8]);
    // (the Mountain way: its draught pulled up through the rock, the rock face against the stack)
    if (way) add(g.out().M(1.5, 9.4).L(4.4, 10.6).L(5.4, 14.2).L(O.span(17.4)[0], 17.4));
  } else if (kind === 'hearth') { // a low hearth of clay and stone with its flue, blown by great leather bellows
    body = g.out().M(7.4, 21).V(12.6).H(14.2).V(21); add(body); g.add(g.pen().M(10.8, 12.6).V(9.6), { w: W.bold, cap: 'butt' });
    add(g.out().M(1.8, 19.6).L(7.4, 18).L(1.8, 15.6).Z());
    // (the Northern way, worked enclosed against wind and cold: a shelter's post and roof on the windward side, the roof
    // run to the flue)
    if (way) add(g.out().M(1.8, 21).V(13).L(10.8, 10.4));
    const O = outline(body.d); mouth = [10.8, 21]; top = [10.8, 9.6]; band = 16.2;
    dress = [course(O, 14), joint(10.8, 12.6, 14)]; dressL = [course(O, 13.8), course(O, 14.9), joint(10.8, 12.6, 13.8), joint(9.1, 13.8, 14.9), joint(12.5, 13.8, 14.9)];
  } else if (kind === 'winddraught') { // a clay cone facing the wind, its cowl turned to it
    body = g.out().M(7, 21).L(9.2, 9.8).M(13, 21).L(10.8, 9.8); add(body); add(g.out().M(10.8, 9.8).V(7.6).Q(10.8, 6, 7.4, 6.8));
    const O = outline(body.d); top = [9.4, 6.4]; band = 15.4; dress = courses(O, [13, 11.6]); dressL = courses(O, [13.8, 12.6, 11.4]);
    // (the Desert way, the wind's draught in place of bellows: the gusts blowing into its cowl)
    if (way) fine(g.pen().M(1.8, 6.4).Q(3.4, 5.5, 5.1, 6.2).M(2.4, 8.6).Q(4, 7.8, 5.7, 8.4));
  } else if (kind === 'claytower') { // a tall tower of clay, fed from a scaffold at its top
    body = g.out().M(7.4, 21).L(8.8, 5.8).H(11.2).L(12.6, 21); add(body);
    const O = outline(body.d); fine(g.out().M(2.8, 21).V(8.4).M(5.6, 21).V(8.4).M(2.8, 8.4).H(O.span(8.4)[0]));
    top = [10, 5.8]; band = 15.4; dress = courses(O, [12, 9.8]); dressL = courses(O, [13.4, 11.6, 9.8]);
    // (the Jungle way, fed by hand from the scaffold at its top: the scaffold a ladder)
    if (way) { const P = g.pen(); for (const y of g.small ? [18.2, 15.4, 12.6] : g.large ? [18.4, 15.8, 13.2, 10.6] : [17.6, 14.4, 11.2]) P.M(2.8, y).H(5.6); g.add(P, { w: g.small ? W.bold : W.fine, cap: g.small ? 'butt' : null }); }
  } else if (kind === 'raised') { // a hearth raised on a stone footing in the water of the fen, a dry bank beside it
    // (the Fen way, its hearth and charcoal kept off the damp, stone for its platform: the footing built higher, its
    // first top a course)
    const u = way ? 1.8 : 0;
    ground = 'own'; add(g.out().M(6.2, 21.2).V(17.4 - u).H(13.8).V(21.2)); add(g.out().M(1.5, 21.2).Q(3.85, 20.2, 6.2, 21.2).M(13.8, 21).H(22.5));
    if (way) add(g.out().M(6.2, 17.4).H(13.8));
    body = g.out().M(7.2, 17.4 - u).Q(7.2, 10.2 - u, 10, 10 - u).Q(12.8, 10.2 - u, 12.8, 17.4 - u); add(body);
    const F = P => y => P.M(6.2, y).H(13.8); mouth = [10, 17.4 - u]; top = [10, 10 - u]; band = 12.8 - u;
    dress = [P => F(P)(19.4), joint(10, 17.4, 19.4)]; dressL = [P => F(P)(18.6), P => F(P)(19.9), joint(10, 17.4, 18.6), joint(8.1, 18.6, 19.9), joint(11.9, 18.6, 19.9)];
  } else if (kind === 'quay') { // a furnace on the quay, the water at its foot, a bollard at the edge
    ground = 'own'; add(g.out().M(5.2, 22.4).V(21).H(22.5).M(1.8, 22).Q(2.8, 21, 3.8, 22)); body = g.out().M(7.4, 21).Q(7.4, 11.4, 10.6, 11).Q(13.8, 11.4, 13.8, 21); add(body); g.add(g.pen().M(6, 21).V(19.2), { w: W.bold, cap: 'butt' });
    const O = outline(body.d); mouth = [10.6, 21]; top = [10.6, 11]; band = 15.4; dress = courses(O, [13.2, 11.9]); dressL = courses(O, [13.8, 12.7, 11.7]);
  } else if (kind === 'chapter') { // a squat tower of pale stone and fireclay under a heavy coping
    body = g.out().M(6.4, 21).V(11.8).H(13.6).V(21); add(body); add(g.pen().M(5.4, 11.2).H(14.6), W.bold);
    const O = outline(body.d); top = [10, 9.4]; band = 15.6;
    dress = [course(O, 13.4), joint(10, 11.8, 13.4)]; dressL = [course(O, 13), course(O, 14.2), joint(10, 11.8, 13), joint(8.2, 13, 14.2), joint(11.8, 13, 14.2)];
  } else if (kind === 'vaultflue') { // a vaulted chamber of thick stone, its long flue carrying the smoke away
    body = g.out().M(6, 21).V(15).A(4, 3.6, 14, 15).V(21); add(body);
    const O = outline(body.d), fx = 11.6; add(g.out().M(fx, O.top(fx)).L(17.8, 9.8).V(4.8));
    // (the Dark way, its enclosed work ventilated and watched: a vent with its cap on the vault's shoulder)
    if (way) { const vx = 6.8, vy = O.top(vx); add(g.out().M(vx, vy).V(vy - 4.2)); g.add(g.pen().M(vx - 1, vy - 4.2).H(vx + 1), { w: W.bold, cap: 'butt' }); }
    top = [10, 11.4]; band = 16.2; dress = [course(O, 13.8), joint(10, 11.4, 13.8)]; dressL = [course(O, 13), course(O, 14.4), joint(10, 11.4, 13), joint(8, 13, 14.4), joint(12, 13, 14.4)];
  } else if (kind === 'refractory') { // a furnace lined with firebrick, fed through its air ports
    body = g.out().M(6, 21).Q(6, 10.4, 10, 10.4).Q(14, 10.4, 14, 21); add(body);
    // (the Fire way, its firebrick lining kept with stone as it works: the lining thicker and solid between the furnace's
    // walls, the chamber's courses lower)
    const O = outline(body.d), [lx, ly] = way ? [8.2, 13.4] : [7.8, 12.6], L = g.out().M(lx, 21).Q(lx, ly, 10, ly).Q(20 - lx, ly, 20 - lx, 21);
    if (way) g.add(g.out().M(6, 21).Q(6, 10.4, 10, 10.4).Q(14, 10.4, 14, 21).L(20 - lx, 21).Q(20 - lx, ly, 10, ly).Q(lx, ly, lx, 21), { fill: 'ink', stroke: false });
    else add(L, W.fine);
    const IL = outline(L.d); add(g.out().M(4.2, 13.4).H(O.span(13.4)[0]).M(4.2, 18.6).H(O.span(18.6)[0]));
    top = [10, 10.4]; band = 15.8;
    if (way) { dress = [course(IL, 14.6), joint(10, 13.4, 14.6)]; dressL = [course(IL, 14.4), course(IL, 15.6), joint(10, 13.4, 14.4), joint(9.2, 14.4, 15.6), joint(10.8, 14.4, 15.6)]; }
    else { dress = [course(IL, 13.6), joint(10, 12.6, 13.6)]; dressL = [course(IL, 13.4), course(IL, 14.6), joint(10, 12.6, 13.4), joint(9, 13.4, 14.6), joint(11, 13.4, 14.6)]; }
  } else if (kind === 'ceramicgill') { // a fired clay chamber, its vents ribbed like gills
    body = g.out().M(6.4, 21).Q(5.8, 10.8, 10, 10.8).Q(14.2, 10.8, 13.6, 21); add(body);
    const O = outline(body.d); add(g.out().M(8.4, O.top(8.4)).V(O.top(8.4) - 1.6).M(10, O.top(10)).V(O.top(10) - 2).M(11.6, O.top(11.6)).V(O.top(11.6) - 1.6), W.fine);
    top = [10, O.top(10) - 2]; band = 15.4; dress = courses(O, [13.2, 12]); dressL = courses(O, [14, 12.9, 11.8]);
    // (the Fungal way, a refractory chamber of fired clay: its gills as fins along its side, clear of the works)
    if (way) { const P = g.out(), k = g.small ? 2 : 1.7; for (const y of g.small ? [15.2, 18.2] : g.large ? [14, 15.8, 17.6, 19.4] : [14.6, 16.8, 19]) { const x = O.span(y)[0]; P.M(x, y).H(x - k); } g.add(P, { w: g.small ? W.bold : W.fine }); }
  } else throw new Error('no furnace ' + kind);
  // (the mouth, arched, and the fire in it; at a head or legend the fire's heart as well)
  const [mx, my] = mouth, mw = kind === 'raised' ? 1.4 : 1.6, mh = kind === 'raised' ? 2.4 : 2.6;
  add(g.pen().M(mx - mw, my).A(mw, mh, mx + mw, my));
  // (the Holy way, its stone lining kept with care, stone as it works: dressed blocks for its lining stacked beside it)
  if (way && kind === 'chapter') g.add(g.pen().M(2, 21).V(18.6).H(5).V(21).M(2.6, 18.2).V(16.4).H(4.4).V(18.2), { fill: 'ink', stroke: false });
  g.add(g.pen().M(mx, my - 0.4).Q(mx - 1.1 * mw / 1.6, my - 1.6, mx, my - 2.4 * mh / 2.6).Q(mx + 1.1 * mw / 1.6, my - 1.6, mx, my - 0.4), { accent: true, w: W.fine });
  if (g.large) g.add(g.pen().M(mx, my - 0.8).Q(mx - 0.5, my - 1.35, mx, my - 1.9).Q(mx + 0.5, my - 1.35, mx, my - 0.8), { w: W.hair });
  const O = outline(body.d), [b0, b1] = O.span(band);
  return { top: { x: top[0], y: top[1], face: top[2] }, band: [b0, b1, band], ground, dress, dressL };
}

// The culture's marks along a wall's top at y (the wall's own emblem: the marks in the accent, any posts or stalks
// that carry them in the ink)
function wallTop(g, y, accent = true) {
  const t = g.D.wallTop, P = g.out(), I = g.out(), three = [8.4, 12, 15.6], two = [9.6, 14.4];
  let w = W.fine, cap = null;
  if (t === 'hoarding') P.M(6.4, y - 1).L(12, y - 4).L(17.6, y - 1);
  else if (t === 'leaf') for (const x of three) P.M(x - 0.6, y - 0.6).Q(x + 1.6, y - 2, x - 0.2, y - 3.6);
  else if (t === 'coping') { P.M(8.4, y - 1.2).H(15.6); w = W.bold; cap = 'butt'; }
  else if (t === 'forked') for (const x of two) P.M(x - 1.4, y - 4).L(x, y - 1.2).L(x + 1.4, y - 4);
  else if (t === 'round') for (const x of three) P.M(x - 1.3, y - 0.9).A(1.3, 1.4, x + 1.3, y - 0.9);
  else if (t === 'pointed') for (const x of two) P.M(x - 1.2, y - 0.6).L(x, y - 3.6).L(x + 1.2, y - 0.6);
  else if (t === 'wattle') P.M(6.4, y - 1.8).Q(7.8, y - 3.6, 9.2, y - 1.8).T(12, y - 1.8).T(14.8, y - 1.8).T(17.6, y - 1.8);
  else if (t === 'rope') { I.M(6.4, y).V(y - 3.8).M(17.6, y).V(y - 3.8); P.M(6.4, y - 3.8).Q(12, y + 0.2, 17.6, y - 3.8); }
  else if (t === 'lancet') for (const x of two) P.M(x - 1, y - 0.6).Q(x - 1, y - 2.4, x, y - 3).Q(x + 1, y - 2.4, x + 1, y - 0.6);
  else if (t === 'spikes') for (const x of [8.4, 12, 15.6]) P.M(x, y - 0.8).L(x + (x < 12 ? -1 : x > 12 ? 1 : 0), y - 4);
  else if (t === 'stepped') { for (const x of two) P.M(x - 1.8, y - 1.2).H(x + 1.8).M(x - 0.8, y - 3.4).H(x + 0.8); w = W.bold; cap = 'butt'; }
  else if (t === 'caps') { for (const x of two) { I.M(x, y - 0.8).V(y - 2.2); P.M(x - 1.9, y - 2.2).Q(x, y - 5.4, x + 1.9, y - 2.2); } }
  else throw new Error('no wall top ' + t);
  if (I.d) g.add(I, { w: W.fine });
  g.add(P, { w, cap, accent });
}

// A small outbuilding in its people's roof: pitched, flat, round or pointed, as their houses' roofs (V007, the owner's
// answer 5 of V003: open works and mills given their people's own outline), in as many strokes as a plain lean-to.
// From the foot of its left side at (x0, yb) to that of its right at (x1, yb), its top at yt.
const ROOF_KIND = { gable: 'pitched', spire: 'pitched', low: 'pitched', steep: 'pitched', hip: 'pitched', flat: 'flat', windtower: 'flat', stepped: 'flat', bough: 'round', hull: 'round', cap: 'round', dome: 'round', spiked: 'pointed' };
function shed(g, x0, x1, yb, yt) {
  const P = g.out(), xm = (x0 + x1) / 2, k = ROOF_KIND[g.D.profile] || 'pitched';
  if (k === 'flat') P.M(x0, yb).V(yt + 1).H(x1).V(yb);
  else if (k === 'round') P.M(x0, yb).V(yt + 2).Q(xm, yt - 1.2, x1, yt + 2).V(yb);
  else if (k === 'pointed') P.M(x0, yb).Q(x0 + 0.6, yt + 1, xm, yt - 0.3).Q(x1 - 0.6, yt + 1, x1, yb);
  else P.M(x0, yb).L(xm, yt + 0.2).L(x1, yt + 2.2).V(yb);
  return P;
}

// A dressed footing under the whole: the worked finish, in every frame
const footing = (g, x0, x1) => g.add(g.pen().M(x0, 22.5).H(x1), { w: W.bold, cap: 'butt' });

// ---------- a people's own way of building (V008) ----------
// Where a place can keep its people's way (the trade's METHODS), its building is its ordinary symbol with one element
// changed, as the people's descriptions and the trade's way have it (tools/glyphs/spec/methods.json), and the way's mark:
// a small dark disc at the top right, the same on every building any people builds its own way (beside text a dot of the
// bold pen, a stroke fewer). The mark is in the ink, as the accent is the family's key and the smallest symbols have no
// room in the budget for more of it. The change is drawn in every finish: it is how the building is made, not how it is
// finished. Elsewhere the people build the ordinary way under their own names, and their symbol is the one drawn before
// (V004 to V007).
function wayMark(g) {
  const x = 21.3, y = 2.7;
  if (g.small) { g.add(g.pen().dot(x, y), { w: W.bold }); return; }
  const r = g.large ? 1.05 : 1.3;
  g.add(g.pen().M(x - r, y).A(r, r, x + r, y).A(r, r, x - r, y), { fill: 'ink', stroke: false });
}
// (homes: what each people's own way changes of its house. pre: where it stands (base, its floor f) and how high its
// roof (roof, a share); body(g, B, k): drawn with the house's body (B, its numbers k), before its ladder; front(g, b):
// drawn in its front, once its emblem stands (b, what the emblem was given); ledge: its storey line bold at every size;
// hill: the house behind its hillside, its door in front)
const HOME_WAY = {
  // the Heartland's homes of levels 4 and 5 of masonry below their timber frame (half their timber kept as stone): the
  // ground floor's top a bold ledge, and at a node its stone courses either side of the door
  heartland: { ledge: true, front(g, b) {
    if (g.small) return;
    const y = b.f - 1.4, c = b.m - 2.2, dx = 1.6 * Math.sqrt(1 - (1.4 / b.door) ** 2);
    g.add(g.pen().M(b.l, y).H(c - dx).M(c + dx, y).H(b.r), { w: W.fine });
    if (g.large) g.add(g.pen().M(12.2, y).V(b.f).M(14.2, y).V(b.f), { w: W.hair });
  } },
  // the Sylvan bough dwellings, their descriptions' platform cottages grown into the canopy: the house raised on a living
  // trunk whose boughs hold its floor, its roof a little lower so that it keeps in the box
  sylvan: { pre: { base: 'tree', f: 17.6, roof: 0.75 } },
  // the Mountain's underhall dwellings carved into the rock: the house half in the hillside, its door in the slope
  mountain: { hill: true },
  // the Northern insulated longhouses, their roofs thick with sod: a band of turf over the roof line (the ornament on it)
  northern: { body(g, B) {
    const [a, t, b] = B.pts, k = 1.9;
    g.add(g.out().M(...a).L(...t).L(...b).L(b[0], b[1] - k).L(t[0], t[1] - k).L(a[0], a[1] - k).Z(), { fill: 'ink', stroke: false });
    B.orn = Object.assign({}, B.orn, { y: B.orn.y - k });
  } },
  // the Desert's adobe homes round shaded courtyards: rounded corners (the left one well rounded, the right one under the
  // wind tower less), and the doorway in shade
  desert: { round: true, front(g, b) { g.add(g.pen().M(b.m - 3.8, b.f).A(1.6, b.door, b.m - 0.6, b.f).Z(), { fill: 'ink', stroke: false }); } },
  // the Jungle's homes on raised floors under leaf roofs: a notched pole leaning up to the floor at the left, clear of
  // the wing
  tropical: { body(g, B, k) {
    const x0 = k.l - 1.9, x = y => x0 + (k.foot - y) / (k.foot - k.f) * (k.l - x0), P = g.pen();
    g.add(g.out().M(x0, k.foot).L(k.l, k.f), { w: W.fine });
    for (const y of g.small ? [20.6, 18.6] : [21, 19.5, 18]) P.M(x(y), y).H(x(y) - 1);
    g.add(P, { w: g.large ? W.hair : W.fine });
  } },
  // the Fen folk's homes on piles, linked by boardwalks: a boardwalk on its own pile at the side, the pile clear of the
  // water's end
  marsh: { body(g, B, k) { g.add(g.out().M(1.5, k.f).H(k.l).M(3.4, k.f).V(k.foot)); } },
  // the Fire people's homes kept against heat and ash, their door screens renewed by hand: a screen hung in the doorway,
  // down to a little above the floor, and a hood against the ash over it
  infernal: { front(g, b) {
    const c = b.m - 2.2, h = 1.4, dx = 1.6 * Math.sqrt(1 - (h / b.door) ** 2);
    g.add(g.pen().M(c - dx, b.f - h).A(1.6, b.door, c + dx, b.f - h).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(c - 2, b.f - b.door - 0.9).H(c + 2), { w: W.bold, cap: 'butt' });
  } },
  // the Fungal cultivated homes, burrows roofed with growing caps: the cap grown out wider over the walls, its gills dark
  // under the rim
  fungal: { cap: 2.6, body(g, B, k) {
    const y = k.e + 0.4, a = k.l - 2.6, b = k.r + 2.6, il = k.l + 0.9, ir = k.r - 0.9;
    g.add(g.pen().M(a, y).H(il).V(y + 1.2).Z().M(b, y).H(ir).V(y + 1.2).Z(), { fill: 'ink', stroke: false });
  } },
};
// (perimeters: what each people's own way draws on the wall's face in place of its stakes or courses, at every finish)
const WALL_WAY = {
  // the Sylvan living thorn rampart, thorn barriers woven into fences: the thorn's strands crossing either side
  sylvan(g, lv) {
    const y0 = lv >= 2 ? 14.2 : 11.5, sides = lv >= 3 ? [[2.8, 9.4], [14.6, 21.2]] : [[2.8, 11.2], [12.8, 21.2]], P = g.out();
    for (const [a, b] of sides) P.M(a, y0).L(b, 21).M(b, y0).L(a, 21);
    g.add(P, { w: W.fine });
  },
  // the Mountain's ashlar palisade, stone where timber stood: block courses, more than an ordinary wall's, their joints
  // staggered at a node
  mountain(g, lv, course, joint) {
    const ys = g.small ? [17.2, 19.4] : g.large ? [16.2, 18, 19.8] : [16.6, 19], P = g.out();
    for (const y of ys) course(y)(P);
    if (!g.small) {
      const J = g.large ? [[5.2, 16.2, 18], [18.8, 16.2, 18], [3.8, 18, 19.8], [7.8, 18, 19.8], [16.2, 18, 19.8], [20.2, 18, 19.8], [5.6, 19.8, 21], [18.4, 19.8, 21]]
        : [[6.2, 16.6, 19], [17.8, 16.6, 19], [4.2, 19, 21], [8.2, 19, 21], [15.8, 19, 21], [19.8, 19, 21]];
      for (const [x, y0, y1] of J) joint(x, y0, y1)(P);
    }
    g.add(P, { w: g.large ? W.hair : W.fine });
  },
  // the Desert's adobe walls, freshly plastered: no courses, the beam ends in the plaster in a row (at a node two rows)
  desert(g, lv) {
    const y = lv >= 2 ? 16.6 : 15.6, xs = lv >= 3 ? [4.8, 7.8, 16.2, 19.2] : [4.8, 9.6, 14.4, 19.2], P = g.pen();
    for (const x of xs) P.dot(x, y);
    if (!g.small) for (const x of xs) P.dot(x, 19.4);
    g.add(P, { w: W.bold });
  },
  // the Fungal rampart of living root and thick stems: two roots climbing the face, knotted where they bend
  fungal(g, lv) {
    // (the knots at the roots' bends, halfway along their curves)
    const y0 = lv >= 2 ? 14.2 : 13, ky = 14.25 + 0.25 * y0;
    g.add(g.out().M(4.4, 21).Q(7.2, 18, 5.2, y0).M(19.6, 21).Q(16.8, 18, 18.8, y0), { w: W.fine });
    if (!g.small) g.add(g.pen().dot(6, ky).dot(18, ky), { w: W.bold });
  },
};

// The five frames. A frame draws what every family of it has, and asks its emblem for the family's own.
const FRAMES = {
  // a house: one storey at levels 1 and 2, two from level 3; on stilts or piles it stands on tall legs over the
  // ground or the water
  house(g, E) {
    // (H8: what its people's own way changes of the house, where it builds its homes its own way: V008)
    const { D, lv } = g, H8 = g.way === 'homes' ? HOME_WAY[D.key] || {} : null, pre = (H8 && H8.pre) || {};
    const base = pre.base || D.base, raised = base !== 'ground', l = 4.5, r = 15.5, m = (l + r) / 2;
    const f = pre.f || (raised ? 16.5 : 21), e = f - (raised ? (lv >= 3 ? 8 : 5.5) : (lv >= 3 ? 9.5 : 6.5)), foot = 22.4;
    // (a house cut into the hillside stands behind it, its door in front)
    if (H8 && H8.hill) { g.depth = 1; g.doorFront = true; }
    if (H8 && H8.round) g.roundHouse = true;
    if (H8 && H8.cap) g.capWide = H8.cap;
    const B = BODY[D.profile](g, l, r, e, f, m, (r - l) / 2 * (pre.roof || 1)), O = outline(B.roof);
    if (B.chim[1] == null) B.chim[1] = O.top(B.chim[0]);
    B.stack = B.stack || [2 * m - B.chim[0], O.top(2 * m - B.chim[0]) === Infinity ? B.chim[1] : O.top(2 * m - B.chim[0])];
    if (H8 && H8.body) H8.body(g, B, { l, r, e, f, m, foot });
    if (raised) {
      // (a house in the canopy: its trunk on the ground, its boughs holding the floor)
      if (base === 'tree') g.add(g.out().M(m - 2.4, foot).H(m + 2.4).M(m, foot).V(f + 2.6).M(m, f + 2.6).Q(m - 2.6, f + 2.2, l + 1.2, f).M(m, f + 2.6).Q(m + 2.6, f + 2.2, r - 1.2, f));
      else {
        g.add(g.out().M(l + 1, f).V(foot).M(r - 1, f).V(foot));
        // (the water under piles a shallow wave, so that a pile's foot never stops just past it, however a rough line
        // strays; beside text one swell, a stroke fewer, as level 5's second chimney needs it: V007)
        if (base === 'stilts') g.add(g.out().M(l - 2, foot).H(B.rw + 6)); else g.add(g.small ? g.out().M(1.5, 20.2).Q(12, 19.2, 22.5, 20.2) : g.out().M(1.5, 20.2).Q(6.8, 19.4, 12, 20.2).T(22.5, 20.2));
      }
    }
    const fr = { l, r, e, f, m, B, raised, door: raised ? 3.2 : 3.9, win: raised ? f - 2.6 : f - 3.2 };
    E.draw(g, fr);
    if (H8 && H8.front) H8.front(g, fr);
    // (the wing from level 2, a storey higher from level 4: V007, so that level 4 reads beside text)
    const up = lv >= 4 ? (raised ? 2 : 3) : 0;
    if (lv >= 2) g.add(raised ? g.out().M(B.rw, f - 3.6 - up).L(B.rw + 4.6, f - 2 - up).V(foot) : g.out().M(B.rw, f - 4.6 - up).L(B.rw + 4.6, f - 2.6 - up).V(f));
    // (deeper stores, room and a half, where a people builds its stores its own way: an annex against the left wall)
    if (g.way === 'stores') g.add(g.out().M(l, f - 3.6).L(1.6, f - 2.2).V(f).H(l));
    // (small, the ladder in strokes that do not run together: the wing, the taller walls of the upper storey, a chimney
    // and the wing's storey, the ornament with the chimney taller; larger, the storey line, the cornice and the wing's
    // storey, then the chimney with the ornament)
    const chimney = h => g.add(g.pen().M(B.chim[0], B.chim[1]).V(B.chim[1] - h), { w: W.bold });
    // (the storey line; where the ground floor is of masonry, built its people's own way, a bold ledge at every size)
    if (lv >= 3 && H8 && H8.ledge) g.add(g.out().M(B.lw, raised ? f - 5.3 : f - 6.4).H(B.rw), { w: W.bold, cap: 'butt' });
    else if (lv >= 3 && !g.small) g.add(g.out().M(B.lw, raised ? f - 5.3 : f - 6.4).H(B.rw));
    if (lv >= 4) { if (g.small) chimney(lv >= 5 ? Math.max(4, Math.min(5.6, B.chim[1] - 1.6)) : 4); else g.add(g.pen().M(B.lw, B.cornice).H(B.rw), { w: W.bold, cap: 'butt' }); }
    if (lv >= 5) { if (!g.small) chimney(4); ornament(g, B.orn); }
    // (beside text level 5 also a second chimney where the roof has its other stack, so that it reads at 14 px whatever
    // the roof: V007; the smokehouse's smoke rises there and needs none)
    if (lv >= 5 && g.small && !E.ownStack) g.add(g.pen().M(B.stack[0], B.stack[1]).V(B.stack[1] - Math.max(2.4, Math.min(4, B.stack[1] - 1.6))), { w: W.bold });
    if (!g.rough) dress(g, g.material, B, e, m);
    if (g.worked) footing(g, l - 1.6, B.rw + 5.6);
    // (the hillside in front of an underhall, down to its ground: what of the house it covers is hidden)
    if (H8 && H8.hill) {
      g.depth = 0;
      const top = e - 4, hill = () => g.out().M(1.5, top).Q(9.5, top, 12.4, f).H(1.5);
      g.add(hill());
      g.add(hill().Z(), { hide: true, stroke: false });
    }
  },
  // open works seen a little from above: the near row on the ground, the further rows shorter and higher (a family
  // whose work is itself its people's, as a field's crop, draws its own and needs no marker)
  yard(g, E) {
    const { lv } = g;
    g.add(g.out().M(1.5, 21).H(22.5));
    if (E.ownMark) {
      E.draw(g, { lv });
      if (lv >= 4) { g.add(g.out().M(1.6, 21).V(16.4).L(5.2, 15.2).V(21)); if (g.large) g.add(g.pen().M(3.4, 21).V(17.8), { w: W.hair }); }
      // (the fenced plot further off: beside text its rail and posts only)
      if (lv >= 5) { const P = g.out().M(15.6, 10).H(22.4).M(16.6, 10).V(6.8).M(21.4, 10).V(6.8); if (!g.small) P.M(16.6, 8.2).H(21.4); g.add(P); if (g.large) g.add(g.pen().M(16.6, 9.1).H(21.4), { w: W.hair }); }
      if (!g.rough) { const T = (E.ticks ? E.ticks(g) : [13.6, 18.6, 7.2]).map(x => P => P.M(x, 21).L(x + 0.8, 19.8)); const [P, w] = tiered(g, T.slice(0, 2), T.slice(0, 3)); g.add(P, { w }); }
    } else {
      marker(g, 3.6, 21, 1);
      E.draw(g, { rows: [[21, 1.5, 22.5], [16.8, 7, 19], [12.6, 9, 17]].slice(0, Math.min(lv, 3)) });
      // (the shed of level 4 in its people's roof)
      if (lv >= 4) g.add(shed(g, 12.8, 17, 12.6, 8.2));
      // (the second marker smaller, clear of the works' post and of the box's edge, whatever its people's marker; beside
      // text in the bold pen with square ends, a little further in, so that level 5 reads at 14 px: V007)
      if (lv >= 5) { if (g.small) marker(g, 20.1, 21, 0.85, W.bold, 'butt'); else marker(g, 20.3, 21, 0.9); }
      // (the works' posts; none where an emblem built its people's own way stands in their place: V008)
      if (!g.rough && !g.noPosts) g.add(g.pen().M(6.4, 21).V(17.8).M(17.6, 21).V(17.8), { w: W.fine });
    }
    if (g.worked) footing(g, 1.5, 22.5);
  },
  wall(g, E) {
    const { lv } = g;
    g.add(g.out().M(2, 21).V(11.5).H(22).V(21).Z());
    E.draw(g, { top: 11.5 });
    // (the people's own outline: its wall top along the walk, in the ink, behind what an emblem raises there; the
    // perimeter's emblem is that top in the people's colour: V007, the owner's answer 5 of V003)
    if (!E.ownTop) { g.depth = 1; wallTop(g, 11.5, false); g.depth = 0; }
    if (lv >= 2) g.add(g.out().M(2, 14.2).H(22));
    // (the gate; beside text its opening filled, so that level 3 reads at 14 px, in the colour where the gate is the
    // family's key: V007)
    if (lv >= 3) g.add(g.out().M(10.2, 21).V(17.8).A(1.8, 1.8, 13.8, 17.8).V(21), g.small ? (E.gateKey ? { fill: 'accent', accent: true } : { fill: 'ink' }) : {});
    if (lv >= 4) g.add(g.out().M(2, 11.5).V(6.6).H(5.6).V(11.5));
    // (level 5: the second tower, and at a node and over the people's ornament; beside text the tower alone, as a mill
    // has no ornament there)
    if (lv >= 5) { g.add(g.out().M(18.4, 11.5).V(6.6).H(22).V(11.5)); if (!g.small) ornament(g, { x: 3.8, y: 6.6, half: 1.2, face: 11.5 }); }
    // (stakes, or courses that end on the gate once there is one; a head or legend has more of them, and a portcullis;
    // where a people builds its perimeter its own way, what that way draws on the face, at every finish: V008)
    const arch = y => (y >= 17.8 ? [10.2, 13.8] : [12 - Math.sqrt(3.24 - (17.8 - y) ** 2), 12 + Math.sqrt(3.24 - (17.8 - y) ** 2)]);
    const stake = x => P => P.M(x, 11.5).V(21), course = y => P => { if (lv >= 3) { const [a, b] = arch(y); P.M(2, y).H(a).M(b, y).H(22); } else P.M(2, y).H(22); }, joint = (x, y0, y1) => P => P.M(x, y0).V(y1);
    if (g.way === 'perimeter') WALL_WAY[g.D.key](g, lv, course, joint);
    else if (!g.rough) {
      const [P, w] = ['timber', 'plank', 'growth', 'reed'].includes(g.material) ? tiered(g, [stake(6.6), stake(17.4)], [4.4, 7.6, 16.4, 19.6].map(stake)) : tiered(g, [course(18.6)], [course(16.4), course(19.2), joint(6.2, 16.4, 19.2), joint(17.8, 16.4, 19.2)]);
      g.add(P, { w });
    }
    if (lv >= 3 && g.large && !g.rough) { const top = 17.8 - Math.sqrt(3.24 - 0.36); g.add(g.pen().M(11.4, 21).V(top).M(12.6, 21).V(top).M(10.2, 18.4).H(13.8), { w: W.hair }); }
    if (g.worked) footing(g, 1, 23);
  },
  tower(g, E) {
    const { D, lv } = g, f = 13.4, e = 7.8, leg = (y, s) => (s < 0 ? 9 + (21.6 - y) / 8.2 : 15 - (21.6 - y) / 8.2);
    g.add(g.out().M(9, 21.6).L(10, f).M(15, 21.6).L(14, f));
    g.add(g.out().M(8, f).H(16));
    g.add(g.out().M(9.2, f).V(e).M(14.8, f).V(e));
    const T = TOP[D.towerTop](g, 7.8, 16.2, e, 12, 4.2);
    E.draw(g, { m: 12, f, e });
    if (lv >= 2) g.add(g.pen().M(leg(17.6, -1), 17.6).H(leg(17.6, 1)), { w: W.bold, cap: 'butt' });
    // (the bracing beside text in the bold pen, so that level 3 reads at 14 px: V007)
    if (lv >= 3) g.add(g.pen().M(leg(18.6, -1), 18.6).L(leg(21.2, 1), 21.2).M(leg(18.6, 1), 18.6).L(leg(21.2, -1), 21.2), { w: g.small ? W.bold : W.fine });
    if (lv >= 4) g.add(g.out().M(6.6, 21.6).L(leg(15.6, -1), 15.6).M(17.4, 21.6).L(leg(15.6, 1), 15.6));
    if (lv >= 5) { g.add(g.out().M(16, f).V(4.4).L(19, 5.4).L(16, 6.4)); ornament(g, T); }
    if (!g.rough) { const x = s => P => P.M(leg(14.4, -s), 14.4).L(leg(16.8, s), 16.8); const [P, w] = tiered(g, [x(1), x(-1)], [x(1), x(-1)]); g.add(P, { w }); }
    // (a head or legend: timber legs, a second line inside each)
    if (g.large) g.add(g.pen().M(9.7, 21.6).L(10.7, f).M(14.3, 21.6).L(13.3, f), { w: W.hair });
    if (g.worked) footing(g, 6.2, 17.8);
  },
  // a tower mill on the ground (a mill never stands on stilts or piles: the owner's review of V003), a tapered tower
  // capped in its people's tower top, its sails turning at the cap; the miller's lean-to at its foot
  mill(g, E) {
    const { D, lv } = g, f = 21, t = 11.6, m = 10, bl = 6.6, br = 13.4, tl = 7.8, tr = 12.2;
    const wall = (y, s) => (s < 0 ? bl + (f - y) / (f - t) * (tl - bl) : br - (f - y) / (f - t) * (br - tr));
    // (the tower and all it carries stand behind the sails, which hide what they cover)
    g.depth = 1;
    g.add(g.out().M(bl, f).L(tl, t).H(tr).L(br, f).Z());
    // (beside text the cap is no wider than the tower and the sails a little longer, so the sails do not run into the
    // cap's slopes; a low or steep roof, whose eaves hang down past the corners, keeps some overhang to stay clear of
    // the walls)
    const ov = g.small ? (['low', 'steep'].includes(D.towerTop) ? 1.4 : 0) : 2, T = TOP[D.towerTop](g, tl - ov, tr + ov, t, m, (tr - tl) / 2 + ov), hub = [m, t - 0.4];
    g.add(g.pen().M(m - 1.2, f).A(1.2, 1.8, m + 1.2, f));
    // (the miller's lean-to in its people's roof, pitched, flat, round or pointed: V007; the post of level 5 stands on it)
    const kind = ROOF_KIND[D.profile] || 'pitched', qy = (p0, p1, p2, x) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const t = (lo + hi) / 2, xt = (1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0]; if (xt < x) lo = t; else hi = t; } const t = (lo + hi) / 2; return (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1]; };
    const lean = kind === 'flat' ? { P: P => P.M(wall(18.6, 1), 18.6).H(19.4).V(f), y: () => 18.6 }
      : kind === 'round' ? { P: P => P.M(wall(18.4, 1), 18.4).Q(18.8, 18.2, 19.4, 19.8).V(f), y: x => qy([wall(18.4, 1), 18.4], [18.8, 18.2], [19.4, 19.8], x) }
      : kind === 'pointed' ? { P: P => P.M(wall(18, 1), 18).Q(18.4, 18.6, 19.4, 20.2).V(f), y: x => qy([wall(18, 1), 18], [18.4, 18.6], [19.4, 20.2], x) }
      : { P: P => P.M(wall(18.8, 1), 18.8).L(19.4, 19.8).V(f), y: x => 18.8 + (x - wall(18.8, 1)) / (19.4 - wall(18.8, 1)) };
    if (lv >= 2) g.add(lean.P(g.out()));
    // (beside text the stage in the bold pen and the post taller, so that levels 3 and 5 read at 14 px: V007)
    if (lv >= 3) g.add(g.out().M(wall(17, -1), 17).H(wall(17, 1)), g.small ? { w: W.bold, cap: 'butt' } : {});
    if (lv >= 5) { const y = lean.y(17.4); g.add(g.pen().M(17.4, y).V(y - (g.small ? 5 : 3.4)), { w: W.bold }); if (!g.small) ornament(g, T); }
    // (the courses, but beside text, where they would run into the sails; at a node the one below the sails, at a head
    // or legend three, the upper two showing between the sails)
    if (!g.rough && !g.small) { const c = y => P => P.M(wall(y, -1), y).H(wall(y, 1)); const [P, w] = tiered(g, [c(15.4)], [c(13.4), c(14.6), c(15.8)]); g.add(P, { w }); }
    if (g.worked) footing(g, 4.4, 20.6);
    // (the sails, in front; their cloth from level 4 is theirs to draw)
    g.depth = 0;
    E.draw(g, { hub });
  },
  // a furnace standing free on its ground, the works growing on its working side
  furnace(g, E) {
    const { lv } = g, F = E.draw(g, {});
    if (F.ground === 'line') g.add(g.out().M(1.5, 21).H(22.5));
    if (lv >= 2) { g.add(g.out().M(16.4, 21).V(13.4).L(22.2, 15.2).V(21)); if (g.large) g.add(g.pen().M(16.4, 15.4).L(18.2, 13.4 + 1.8 * 1.8 / 5.8), { w: W.hair }); }
    // (the heap of fuel; beside text filled, so that level 3 reads at 14 px: V007)
    if (lv >= 3) { if (g.small) g.add(g.out().M(16.9, 21).Q(19.3, 15.4, 21.7, 21), { fill: 'ink' }); else g.add(g.out().M(17.2, 21).Q(19.2, 16.6, 21.2, 21)); if (g.large) g.add(g.pen().dot(18.5, 20).dot(19.9, 19.6), { w: W.fine }); }
    if (lv >= 4) g.add(g.pen().M(F.band[0], F.band[2]).H(F.band[1]), { w: W.bold, cap: 'butt' });
    if (lv >= 5) ornament(g, F.top);
    if (!g.rough) { const [P, w] = tiered(g, F.dress, F.dressL); g.add(P, { w }); }
    if (g.worked) footing(g, 1.5, 22.5);
  },
};

// The emblems of the proof sheet's six families (the other 53 are drawn at V004 to V006). Each names its key element,
// which carries the culture's accent.
const EMBLEM = {
  // an arched door and a window under one roof (the door is its key)
  // (small: the door alone; large and dressed: the window's frame and panes, a plank in the door)
  H01: { draw(g, b) {
    // (the door in front of all, where the house stands behind a hillside: V008)
    g.add(g.pen().M(b.m - 3.8, b.f).A(1.6, b.door, b.m - 0.6, b.f), g.doorFront ? { accent: true, w: W.fine, depth: 0 } : { accent: true, w: W.fine });
    if (g.large && !g.rough) {
      const x0 = b.m + 1.2, x1 = b.m + 3.4, y0 = b.win - 1.1, y1 = b.win + 1.1;
      g.add(g.pen().M(x0, y0).H(x1).V(y1).H(x0).Z(), { w: W.fine });
      g.add(g.pen().M((x0 + x1) / 2, y0).V(y1).M(x0, b.win).H(x1).M(b.m - 2.2, b.f).V(b.f - b.door + 0.8), { w: W.hair });
    } else if (!g.small) g.add(g.pen().M(b.m + 1.2, b.win).H(b.m + 3.4), { w: W.bold, cap: 'butt' });
  } },
  // a windmill's sails at the cap of its tower, in front of it, so that each sail hides what it covers (one sail in the
  // accent is its key). A sail is a frame round its stock, open at the stock's end; from level 4 two opposite sails
  // carry their cloth (the frame filled). Beside text a bare sail is its stock alone, a little longer (a frame there
  // would run into a bar); at a node the stocks show only up to the frames; at a head or legend a stock runs on through
  // its frame, crossed by two bars.
  F06: { draw(g, b) {
    // (the frames start a little way out along the stocks, so that the people's cap shows between them)
    const [hx, hy] = b.hub, k = Math.SQRT1_2, len = (g.small ? 5.2 : 4.6) * Math.SQRT2, r0 = g.small ? 1.4 : 2.4, hw = g.small ? 1.1 : 1;
    const U = [[-k, -k], [k, -k], [k, k], [-k, k]], at = (u, r, o) => [hx + u[0] * r - u[1] * o, hy + u[1] * r + u[0] * o];
    const run = g.small || g.large ? len : r0;
    g.add(g.pen().M(...at(U[0], run, 0)).L(...at(U[2], run, 0)).M(...at(U[3], run, 0)).L(hx, hy), { w: W.fine });
    g.add(g.pen().M(hx, hy).L(...at(U[1], run, 0)), { accent: true, w: W.fine });
    if (!g.small) g.add(g.pen().dot(hx, hy), { w: W.bold });
    U.forEach((u, i) => {
      const cloth = g.lv >= 4 && i % 2 === 0;
      if (g.small && !cloth) return;
      const q = [at(u, r0, -hw), at(u, len, -hw), at(u, len, hw), at(u, r0, hw)], frame = () => g.pen().M(...q[0]).L(...q[1]).L(...q[2]).L(...q[3]).Z();
      // (beside text the cloth is its fill alone)
      if (cloth) { if (g.small) g.add(g.pen().M(...q[0]).L(...q[1]).L(...q[2]).L(...q[3]), { fill: 'ink', stroke: false }); else g.add(frame(), { w: W.fine, fill: 'ink' }); return; }
      g.add(g.pen().M(...q[0]).L(...q[1]).L(...q[2]).L(...q[3]), { w: W.fine, accent: i === 1 });
      g.add(frame(), { hide: true, stroke: false });
      if (g.large) { const P = g.pen(); for (const r of [r0 + (len - r0) / 3, r0 + 2 * (len - r0) / 3]) P.M(...at(u, r, -hw)).L(...at(u, r, hw)); g.add(P, { w: W.hair }); }
    });
  } },
  // the people's furnace with the fire at its mouth (the fire is its key)
  R10: { draw(g) { return furnace(g, g.D.furnace); } },
  // the people's own crop in its field (its ear, fruit or head is its key): one plant, then a second and a third, where
  // fieldOf sets them (the nearest near beside text, full at a node, rich at a head or legend; the further two far,
  // and near at a head or legend)
  F01: { ownMark: true, ticks: g => fieldOf(g.D.crop).ticks, draw(g, b) {
    const F = fieldOf(g.D.crop), far = g.large ? 1 : 0, c = CROP_SCALE[g.D.crop] || 1;
    crop(g, g.D.crop, F.at[0], 21, c, g.small ? 1 : g.large ? 3 : 2, true);
    if (b.lv >= 2) crop(g, g.D.crop, F.at[1], 21, 0.72 * c, far, false);
    if (b.lv >= 3) crop(g, g.D.crop, F.at[2], 21, 0.5 * c, far, false);
  } },
  // a stretch of the perimeter (its marks along the top are its key)
  D01: { ownTop: true, draw(g, b) { wallTop(g, b.top); } },
  // a tower with a beacon (the beacon's flame is its key)
  D04: { draw(g, b) {
    g.add(g.pen().M(12, b.f - 0.8).Q(10.6, b.f - 2.3, 12, b.f - 4).Q(13.4, b.f - 2.3, 12, b.f - 0.8), { accent: true, w: W.fine });
    if (g.large) g.add(g.pen().M(12, b.f - 1.4).Q(11.45, b.f - 2.2, 12, b.f - 3).Q(12.55, b.f - 2.2, 12, b.f - 1.4), { w: W.hair });
  } },
};

// The emblems of V004: the rest of housing and hospitality (H) and of food and farming (F). Each draws the one idea of
// its family (tools/glyphs/spec/families.json) in its frame's place, and names its key, which carries the accent. A
// house's emblem stands in its front, between its walls (l, r), on its floor (f), under its ceiling: the eaves, or the
// storey line from level 3 where it is drawn. So that a family reads beside text, where a symbol is 14 px, each house's
// emblem is a bold form of its own in a place of its own: a door's arch at the left, three dark doorways along the
// floor, a dark oven mouth, a hatch high up, a pot over its flames, a fan of a sheaf, bunks' boards, a churn; or a thing
// beside the house that changes its outline, a spear, a sign. Finer lines come at a node and over.
// (a house's door, at the left of its front, as H01's but in the ink; how high a thing in the front may reach; where a
// thing beside a raised house stands: on the ground under it, or in the water of its piles)
const houseDoor = (g, b, more) => g.add(g.pen().M(b.m - 3.8, b.f).A(1.6, b.door, b.m - 0.6, b.f), Object.assign({ w: W.fine }, more || {}));
const ceilOf = (g, b) => (g.lv >= 3 && !g.small ? b.f - (b.raised ? 5.3 : 6.4) : b.e);
const groundOf = (g, b) => (!b.raised ? b.f : g.D.base === 'stilts' ? 22.4 : 20.2);
Object.assign(EMBLEM, {
  // a house with a sheaf beside its door (the sheaf's band is its key), the farm dwelling: the people's crop is their
  // fields'; this is the sheaf of any farm, at the left of the front (its door at the right, so that it is not the dairy's
  // churn beside text): its ears spread in a dark fan over the band, its stalks under it; at a head or legend the ears one
  // by one. Beside text the sheaf alone.
  H02: { draw(g, b) {
    const x = b.m - 2.5, y = b.f, k = Math.min(1.15, (y - ceilOf(g, b) - 0.5) / 6.1), w = v => v * k, waist = y - w(2.4);
    if (!g.small) g.add(g.pen().M(b.m + 0.6, b.f).A(1.6, b.door, b.m + 3.8, b.f), { w: W.fine });
    g.add(g.pen().M(x - w(1.2), y).L(x - w(0.3), waist + 0.2).M(x + w(1.2), y).L(x + w(0.3), waist + 0.2), { w: W.fine });
    if (g.large) for (const [a0, a1, h1] of [[-0.25, -1.4, 5.4], [0, 0, 5.8], [0.25, 1.4, 5.4]]) g.add(g.pen().M(x + w(a0), waist - w(0.1)).Q(x + w((a0 + a1) / 2 - 0.6), y - w((2.4 + h1) / 2), x + w(a1), y - w(h1)).Q(x + w((a0 + a1) / 2 + 0.6), y - w((2.4 + h1) / 2), x + w(a0), waist - w(0.1)).Z(), { fill: 'ink', stroke: false });
    else g.add(g.pen().M(x - w(0.35), waist).L(x - w(1.9), y - w(4.9)).Q(x, y - w(6.1), x + w(1.9), y - w(4.9)).L(x + w(0.35), waist).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(x - w(0.8), waist).H(x + w(0.8)), { w: W.bold, cap: 'butt', accent: true });
  } },
  // a long hall with a row of bunks (the bunks' boards are its key), the barracks: two stacked bunks between their
  // posts, seen through the hall's front, their boards bold; at a node its door, at a head or legend a pillow on each
  H03: { draw(g, b) {
    const x0 = b.m + 0.3, x1 = b.m + 4.2, h = Math.min(3.8, b.f - ceilOf(g, b) - 0.9), y1 = b.f - 0.33 * h, y2 = b.f - 0.8 * h;
    g.add(g.pen().M(x0, b.f).V(b.f - h).M(x1, b.f).V(b.f - h), { w: W.fine });
    g.add(g.pen().M(x0, y1).H(x1).M(x0, y2).H(x1), { w: W.bold, cap: 'butt', accent: true });
    if (!g.small) houseDoor(g, b);
    if (g.large) g.add(g.pen().dot(x0 + 0.9, y1 - 0.75).dot(x0 + 0.9, y2 - 0.75), { w: W.bold });
  } },
  // a small hut with a spear beside the door (the spear's head is its key), the guardroom: the spear planted in the
  // ground at the left of the house, taller than the eaves; at a node the door
  H04: { draw(g, b) {
    const x = 1.5, foot = groundOf(g, b), top = Math.max(2.9, b.e - 1.4);
    g.add(g.out().M(x, foot).V(top), { w: W.fine });
    if (g.D.base === 'stilts') g.add(g.out().M(1.2, foot).H(b.l - 2), { w: W.fine });
    g.add(g.pen().M(x, top).Q(x - 1.1, top - 1.1, x, top - 2.6).Q(x + 1.1, top - 1.1, x, top).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) houseDoor(g, b);
  } },
  // a row of small arched doors, the cells (the middle one is its key): three dark doorways along the floor; at a node a
  // lintel over the row, at a head or legend a round window over the middle door
  H05: { draw(g, b) {
    const h = b.raised ? 2.4 : 2.9;
    [-3.4, 0, 3.4].forEach(d => g.add(g.pen().M(b.m + d - 1.35, b.f).A(1.35, h, b.m + d + 1.35, b.f).Z(), d === 0 ? { fill: 'accent', stroke: false, accent: true } : { fill: 'ink', stroke: false }));
    if (!g.small) g.add(g.pen().M(b.m - 4.9, b.f - h - 0.7).H(b.m + 4.9), { w: W.fine });
    if (g.large) { const y = b.f - h - 1.9; if (y - 0.6 > ceilOf(g, b) + 0.3) g.add(g.pen().M(b.m - 0.55, y).A(0.55, 0.55, b.m + 0.55, y).A(0.55, 0.55, b.m - 0.55, y), { w: W.hair }); }
  } },
  // a hanging sign with a tankard (the sign is its key), the tavern: a board hanging from a bracket on the left wall,
  // low enough to clear any eaves; at a node the door and the tankard painted on the board, at a head or legend the
  // board hanging on two chains
  H06: { draw(g, b) {
    const y = b.e + 2.4, top = g.large ? y + 0.6 : y, bot = top + 2.4, x0 = 1.4, x1 = 3.9;
    g.add(g.pen().M(b.l, y).H(1.1), { w: W.fine });
    g.add(g.pen().M(x0, top).V(bot).H(x1).V(top), { w: W.fine, accent: true });
    if (g.large) g.add(g.pen().M(x0 + 0.3, y).V(top).M(x1 - 0.3, y).V(top).M(x0, top).H(x1), { w: W.hair });
    if (!g.small) {
      houseDoor(g, b);
      const c = (x0 + x1) / 2, t0 = top + 0.7, t1 = bot - 0.5;
      g.add(g.pen().M(c - 0.55, t0).V(t1).H(c + 0.45).V(t0).M(c + 0.45, t0 + 0.35).H(c + 0.85).V(t1 - 0.35).H(c + 0.45), { w: W.hair });
    }
  } },
  // a fence rail over grass tufts, the pasture (the near rail's gate is its key): the rail between the works' posts
  // (their own, where the finish is rough), a gate post at its middle, the gate's rail in the accent; tufts of grass under
  // it, and further fences on the further rows
  F02: { draw(g, b) {
    const [near, ...far] = b.rows;
    if (g.rough) g.add(g.out().M(6.4, near[0]).V(17.8).M(17.6, near[0]).V(17.8), { w: W.fine });
    g.add(g.pen().M(12, near[0]).V(17.8).M(12, 18.8).H(17.6), { w: W.fine });
    g.add(g.pen().M(6.4, 18.8).H(12), { w: W.fine, accent: true });
    const tufts = g.small ? [14.8] : [9.2, 14.8], T = g.pen();
    for (const x of tufts) { T.M(x - 0.5, 21).L(x - 0.9, 19.9).M(x + 0.5, 21).L(x + 0.9, 19.9); if (g.large) T.M(x, 21).V(19.6); }
    g.add(T, { w: W.fine });
    far.forEach(([y, a, c], i) => {
      const P = g.out().M(a, y).H(c - 1.4);
      if (i === 0) P.M(a + 1.6, y).V(y - 2.4).M(c - 3, y).V(y - 2.4).M(a + 1.6, y - 1.6).H(c - 3);
      else if (!g.small) P.M(a + 2.2, y).L(a + 1.8, y - 1.1).M(a + 2.6, y).L(a + 3, y - 1.1);
      g.add(P, { w: W.fine });
    });
  } },
  // a landing stage with a fish over water, the fishing wharf (the fish is its key): the stage's deck on the works'
  // posts' heads, the fish over it, the water under it; a boat moored on the further row, posts or a net drying on the
  // furthest
  F03: { draw(g, b) {
    const [near, ...far] = b.rows;
    // (salt and storms, where a people keeps its exposed works against them: the stage braced by cross stays in place of
    // its posts: V008, the Seafarers' way)
    if (g.way === 'wear') { g.noPosts = true; g.add(g.out().M(6.4, 17.8).L(17.6, near[0]).M(17.6, 17.8).L(6.4, near[0]), { w: W.fine }); }
    else if (g.rough) g.add(g.out().M(6.4, near[0]).V(17.8).M(17.6, near[0]).V(17.8), { w: W.fine });
    g.add(g.pen().M(5.6, 17.8).H(17.6));
    g.add(g.pen().M(6.4, 15.8).Q(9, 13.9, 11.6, 15.8).Q(9, 16.75, 6.4, 15.8).Z(), { fill: 'accent', stroke: false, accent: true });
    g.add(g.pen().M(11.6, 15.8).L(12.9, 14.9).M(11.6, 15.8).L(12.9, 16.5), { w: W.fine });
    const Wv = g.pen().M(8.6, 22.6).Q(9.6, 22, 10.6, 22.6);
    if (!g.small) Wv.T(12.6, 22.6).M(14, 22.6).Q(15, 22, 16, 22.6);
    g.add(Wv, { w: W.fine });
    if (g.large) g.add(g.pen().dot(7.8, 15.5), { w: W.fine });
    far.forEach(([y, a, c], i) => {
      const b0 = c - 5.6, b1 = c - 1;
      if (i === 0) g.add(g.small ? g.out().M(b0, y - 1.4).Q((b0 + b1) / 2, y + 0.6, b1, y - 1.4) : g.out().M(b0, y - 1.4).H(b1).M(b0, y - 1.4).Q(b0 + 0.6, y, (b0 + b1) / 2, y).Q(b1 - 0.6, y, b1, y - 1.4), { w: W.fine });
      else if (g.small) g.add(g.out().M(a + 1, y).V(y - 3).M(c - 1, y).V(y - 3), { w: W.fine });
      else g.add(g.out().M(a + 1, y).V(y - 3).M(c - 1, y).V(y - 3).M(a + 1, y - 2.8).Q((a + c) / 2, y - 1.4, c - 1, y - 2.8), { w: W.fine });
    });
  } },
  // antlers over a door, the hunting lodge (the antlers are its key), bold, fitted between the door's head and the
  // ceiling; at a node and over two tines more
  F04: { draw(g, b) {
    houseDoor(g, b);
    const x = b.m - 2.2, y0 = b.f - b.door - 0.6, h = Math.max(1.1, Math.min(2.6, y0 - ceilOf(g, b) - 0.9)), y1 = y0 - h;
    g.add(g.pen().M(x, y0).Q(x - 2, y0 - 0.3, x - 2.6, y1).M(x, y0).Q(x + 2, y0 - 0.3, x + 2.6, y1), { w: W.bold, accent: true });
    if (!g.small) g.add(g.pen().M(x - 1.6, y0 - 0.5 * h).L(x - 0.85, y1 + 0.2 * h).M(x + 1.6, y0 - 0.5 * h).L(x + 0.85, y1 + 0.2 * h), { w: W.fine, accent: true });
  } },
  // a raised store with an ear of grain (the ear is its key), the granary: a dark hatch high in its front, the ear on
  // it; at a node the ladder up to the hatch, at a head or legend its rungs
  F05: { draw(g, b) {
    const x0 = b.m - 3, x1 = b.m + 2.2, y1 = b.f - 1.7, y0 = Math.max(ceilOf(g, b) + 0.6, y1 - 3.8), cx = (x0 + x1) / 2;
    g.add(g.pen().M(x0, y1).V(y0).H(x1).V(y1).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(cx, y1 - 0.35).Q(cx - 0.9, y1 - 0.5 * (y1 - y0), cx, y0 + 0.35).Q(cx + 0.9, y1 - 0.5 * (y1 - y0), cx, y1 - 0.35).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) {
      const L = g.pen().M(x0 - 1.4, b.f).L(x0 + 0.3, y1).M(x0 - 0.2, b.f).L(x0 + 1.5, y1);
      if (g.large) for (const t of [0.35, 0.7]) { const yy = b.f - t * (b.f - y1); L.M(x0 - 1.4 + 1.7 * t, yy).H(x0 - 0.2 + 1.7 * t); }
      g.add(L, { w: W.fine });
    }
  } },
  // an oven mouth with a loaf (the loaf is its key), the bakehouse: the oven's wide low mouth dark in its front, the loaf
  // in it; at a node the brick arch round the mouth, at a head or legend the loaf's scores
  F07: { draw(g, b) {
    const h = b.raised ? 2.7 : 3.4;
    // (a communal bakehouse, where a people's households bake together: two oven mouths side by side, the loaf in the
    // second, each with its arch at a node: V008, the Heartland's way)
    if (g.way === 'bread') {
      const hh = h * 0.85, hw = 1.6, c = b.m + 2.6;
      for (const x of [b.m - 2.6, c]) {
        g.add(g.pen().M(x - hw, b.f).A(hw, hh, x + hw, b.f).Z(), { fill: 'ink', stroke: false });
        if (!g.small) g.add(g.pen().M(x - hw - 0.6, b.f).A(hw + 0.6, hh + 0.6, x + hw + 0.6, b.f), { w: W.fine });
      }
      g.add(g.pen().M(c - 1.1, b.f - 0.35).Q(c, b.f - 1.8, c + 1.1, b.f - 0.35).Z(), { fill: 'accent', stroke: false, accent: true });
      if (g.large) g.add(g.pen().M(c - 0.55, b.f - 0.8).L(c - 0.15, b.f - 1.25).M(c + 0.25, b.f - 0.8).L(c + 0.65, b.f - 1.25), { w: W.hair });
      return;
    }
    const c = b.m + 0.7, hw = 3.4;
    g.add(g.pen().M(c - hw, b.f).A(hw, h, c + hw, b.f).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(c - 1.4, b.f - 0.35).Q(c, b.f - 2.1, c + 1.4, b.f - 0.35).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) g.add(g.pen().M(c - hw - 0.9, b.f).A(hw + 0.9, h + 0.9, c + hw + 0.9, b.f), { w: W.fine });
    if (g.large) g.add(g.pen().M(c - 0.7, b.f - 0.9).L(c - 0.2, b.f - 1.5).M(c + 0.3, b.f - 0.9).L(c + 0.8, b.f - 1.5), { w: W.hair });
  } },
  // a pot over a fire, the kitchen (the fire is its key): a dark cauldron over the hearth, the flames under it; at a
  // node the hook it hangs from, at a head or legend the steam
  F08: { draw(g, b) {
    const c = b.m + 0.6, ceil = ceilOf(g, b), rim = b.f - Math.min(5.1, b.f - ceil - 0.9), bot = rim + 2.8;
    g.add(g.pen().M(c - 2.6, rim).Q(c - 2.6, bot, c, bot).Q(c + 2.6, bot, c + 2.6, rim).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(c - 1.3, b.f).Q(c - 1.8, b.f - 1.1, c - 0.6, bot + 0.35).Q(c, b.f - 1, c + 0.6, bot + 0.35).Q(c + 1.8, b.f - 1.1, c + 1.3, b.f).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small && rim - ceil > 1.3) g.add(g.pen().M(c, rim).V(Math.max(ceil + 0.4, rim - 1.8)), { w: W.fine });
    if (g.large && rim - ceil > 2.4) g.add(g.pen().M(c + 2.8, rim - 0.4).Q(c + 3.4, rim - 1.2, c + 2.8, rim - 2), { w: W.hair });
  } },
  // a shed with smoke and a hanging fish, the smokehouse (the fish is its key): smoke rising from its roof, a fish
  // hanging in its front from a rail; at a node its door, at a head or legend a second fish
  F09: { ownStack: true, draw(g, b) {
    const [sx, sy] = b.B.stack, len = Math.max(1.6, Math.min(4.4, sy - 1.2));
    const Sm = g.pen().M(sx, sy - 0.3).Q(sx - 1.2, sy - 0.3 - 0.25 * len, sx, sy - 0.3 - 0.5 * len);
    if (!g.small) Sm.T(sx, sy - 0.3 - len);
    g.add(Sm, { w: g.small ? W.bold : W.fine });
    const x = b.m + 2.6, y0 = b.f - Math.min(5.2, b.f - ceilOf(g, b) - 0.6), fish = (fx, more) => {
      g.add(g.pen().M(fx, y0 + 0.6).Q(fx + 1.6, y0 + 2.1, fx, y0 + 3.8).Q(fx - 1.6, y0 + 2.1, fx, y0 + 0.6).Z(), Object.assign({ fill: 'accent', stroke: false, accent: true }, more || {}));
      g.add(g.pen().M(fx, y0 + 3.8).L(fx - 0.8, y0 + 4.5).M(fx, y0 + 3.8).L(fx + 0.8, y0 + 4.5), { w: W.fine });
    };
    g.add(g.small ? g.pen().M(x, y0).V(y0 + 0.6) : g.pen().M(x - 1.6, y0).H(x + 1.6).M(x, y0).V(y0 + 0.6), { w: W.fine });
    fish(x);
    if (!g.small) houseDoor(g, b);
    if (g.large) { g.add(g.pen().M(x + 1.3, y0).V(y0 + 0.6), { w: W.hair }); fish(x + 1.3, { fill: 'ink', accent: false }); }
  } },
  // a barn door with its cross brace (the brace is its key): the wide double door of a barn or byre, its leaves braced
  // corner to corner, one brace in the accent; at a node the meeting of its leaves, at a head or legend the hayloft's
  // hatch over it
  F10: { draw(g, b) {
    const x0 = b.m - 3.8, x1 = b.m + 3, h = Math.min(4.6, b.f - ceilOf(g, b) - 1.1), y = b.f - h;
    g.add(g.pen().M(x0, b.f).V(y).H(x1).V(b.f), { w: W.fine });
    g.add(g.pen().M(x1, y).L(x0, b.f), { w: W.fine });
    g.add(g.pen().M(x0, y).L(x1, b.f), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().M((x0 + x1) / 2, y).V(b.f), { w: W.hair });
    if (g.large && y - ceilOf(g, b) > 2.2) g.add(g.pen().M(b.m - 1.1, y - 0.6).V(y - 1.8).H(b.m + 0.3).V(y - 0.6), { w: W.hair });
  } },
  // a churn, the dairy (its dasher is its key): a tall tapering churn at the door, dark, its dasher rising from its lid;
  // at a node the door, at a head or legend a pail beside it
  F11: { draw(g, b) {
    const c = b.m + 2.2, top = b.f - Math.min(4.2, b.f - ceilOf(g, b) - 1.5), dash = Math.max(ceilOf(g, b) + 0.6, top - 2.1);
    g.add(g.pen().M(c - 1.8, b.f).L(c - 1.25, top).H(c + 1.25).L(c + 1.8, b.f).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(c, top).V(dash).M(c - 0.9, dash).H(c + 0.9), { w: W.bold, cap: 'butt', accent: true });
    if (!g.small) houseDoor(g, b);
    if (g.large) g.add(g.pen().M(c + 2.1, b.f).L(c + 2.3, b.f - 1.3).H(c + 3.3).L(c + 3.5, b.f), { w: W.hair });
  } },
});

// The emblems of V005: materials, extraction and fuel (R) and manufacture and repair (M). As V004's: one idea each
// (tools/glyphs/spec/families.json), its key in the accent, a bold filled form beside text in a place of its own. Open
// works draw on their rows: the near row on the ground between the works' posts (6.4 and 17.6), up to the further row's
// ground at 16.8 or through it, an end never stopping just past it; the further rows shorter and higher, their works
// kept clear of the shed of level 4 (x at most 11). A house's emblem stands in its front under its ceiling.
// (a yard's further rows: a ground line on each, and beside text nothing more; at a node and over what stands on it:
// put(P, y, a, c, i), i 0 the middle row, 1 the furthest; from level 4 the furthest ground ends at the shed's post, so that the post stands on its end)
const farRows = (g, rows, put) => rows.slice(1).forEach(([y, a, c], i) => { const P = g.out().M(a, y).H(i === 1 && g.lv >= 4 ? 12.8 : c - 1.4); if (!g.small) put(P, y, a, c, i); g.add(P, { w: W.fine }); });
Object.assign(EMBLEM, {
  // an axe in a stump, forestry (the axe's head is its key): a stump on the ground, the axe struck into its top; felled
  // logs and further stumps on the further rows
  R01: { draw(g, b) {
    g.add(g.pen().M(9.4, 21).L(9.9, 18.4).Q(12, 17.7, 14.1, 18.4).L(14.6, 21).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(12.6, 18.2).L(15, 15.4), { w: W.bold, cap: 'round' });
    g.add(g.pen().M(11.2, 18.3).L(12.2, 16.6).L(13.6, 17.8).Z(), { fill: 'accent', stroke: false, accent: true });
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(a + 0.6, y - 0.1).V(y - 1.2).H(a + 5).V(y - 0.1); else P.M(a + 0.8, y).V(y - 1.2).H(a + 2).V(y); });
  } },
  // a water wheel on the ground beside the house, the sawmill (the wheel's spokes are its key): the wheel at the front,
  // half under its floor in the race; at a node the race's water, at a head or legend its paddles
  R02: { draw(g, b) {
    const cx = b.m - 1.6, cy = b.f - 0.6, r = 2.2;
    g.add(g.pen().M(cx - r, cy).A(r, r, cx + r, cy).A(r, r, cx - r, cy).Z(), { w: W.fine });
    g.add(g.pen().M(cx - r, cy).H(cx + r).M(cx, cy - r).V(cy + r), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().M(cx + r + 0.6, b.f + 1.2).Q(cx + r + 1.8, b.f + 0.6, cx + r + 3, b.f + 1.2), { w: W.fine });
    if (g.large) { const k = Math.SQRT1_2 * r; g.add(g.pen().M(cx - k, cy - k).L(cx + k, cy + k).M(cx + k, cy - k).L(cx - k, cy + k), { w: W.hair }); }
  } },
  // stacked logs, the timber yard (the top log is its key): logs end on in a stack on the ground; longer stacks on the
  // further rows
  R03: { draw(g, b) {
    const r = 1.25, disc = (x, y, more) => g.add(g.pen().M(x - r, y).A(r, r, x + r, y).A(r, r, x - r, y), more);
    const logs = g.small ? [[10.7, 19.75], [13.3, 19.75]] : [[9.4, 19.75], [12, 19.75], [14.6, 19.75], [10.7, 17.5]];
    for (const [x, y] of logs) disc(x, y, { fill: 'ink', stroke: false });
    disc(g.small ? 12 : 13.3, 17.5, { fill: 'accent', stroke: false, accent: true });
    farRows(g, b.rows, (P, y, a, c, i) => { const x0 = a + 0.8, x1 = i === 0 ? a + 5.6 : a + 2; P.M(x0, y).V(y - 1.2).H(x1).V(y); if (g.large) P.M(x0, y - 0.6).H(x1); });
  } },
  // a smoking mound, the charcoal burner's (the smoke is its key): the mound on the ground, the smoke rising from its top
  // through the further row; further mounds on the further rows
  R04: { draw(g, b) {
    g.add(g.pen().M(7.6, 21).Q(12, 15.4, 16.4, 21).Z(), { fill: 'ink', stroke: false });
    const Sm = g.small ? g.pen().M(12, 18.4).Q(10.8, 17, 12, 15.4) : g.pen().M(12, 18.4).Q(10.9, 17.2, 12, 16).T(12, 14.6);
    g.add(Sm, { w: g.small ? W.bold : W.fine, accent: true });
    if (g.large) g.add(g.pen().M(9.6, 21).L(10.4, 19.6).M(14.4, 21).L(13.6, 19.6), { w: W.hair });
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(c - 6, y).Q(c - 3.8, y - 2.4, c - 1.6, y); else P.M(a + 0.6, y).Q(a + 1.5, y - 1.4, a + 2.4, y); });
  } },
  // stepped benches of cut stone, the quarry (the top bench's block is its key): the quarry face cut down in steps; a
  // block on the top bench; further faces on the further rows
  R05: { draw(g, b) {
    g.add(g.pen().M(6.4, 18.4).H(10.4).V(19.8).H(14.4).V(21), { w: W.bold, cap: 'butt' });
    g.add(g.pen().M(7.2, 18.4).V(16.9).H(9.4).V(18.4).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) g.add(g.pen().M(10.4, 19.8).V(21), { w: W.fine });
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(a + 0.6, y - 2).H(a + 2.6).V(y - 1).H(a + 4.6).V(y); else P.M(a + 0.8, y - 1.4).H(a + 2).V(y); });
  } },
  // a dressed block with a chisel, the mason's yard (the chisel is its key): a squared block on the ground, the chisel
  // leaning on it; further blocks on the further rows, to the left
  R06: { draw(g, b) {
    g.add(g.pen().M(8.2, 21).V(17.6).H(13.4).V(21).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(13.9, 18.2).L(16.4, 15.2), { w: W.bold, cap: 'butt', accent: true });
    if (!g.small) g.add(g.pen().M(8.2, 19.4).H(13.4), { w: W.hair });
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(a + 0.8, y).V(y - 1.4).H(a + 3).V(y); else P.M(a + 0.8, y).V(y - 1.2).H(a + 2).V(y); });
  } },
  // a kiln with a flame, the lime kiln (the flame is its key): a squat tapering kiln in the front, its flame at its top;
  // at a node its door, at a head or legend its courses; beside text the kiln lower and its flame larger
  R07: { draw(g, b) {
    const k = g.small ? 1.4 : 1, ceil = ceilOf(g, b), top = Math.max(ceil + 2.4 * k, b.f - 4.6), x = b.m + 1.8;
    g.add(g.pen().M(x - 2.2, b.f).L(x - 1.2, top).H(x + 1.2).L(x + 2.2, b.f).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(x - 0.8 * k, top - 0.2).Q(x - 0.9 * k, top - 1.5 * k, x, top - Math.min(2.1 * k, top - ceil - 0.3)).Q(x + 0.9 * k, top - 1.5 * k, x + 0.8 * k, top - 0.2).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) houseDoor(g, b);
    if (g.large) g.add(g.pen().M(x - 1.7, b.f - 1.6).H(x + 1.7).M(x - 1.45, b.f - 3).H(x + 1.45), { w: W.hair });
  } },
  // a pithead frame over a shaft, the mine (the wheel at its head is its key): the frame's legs low and wide over the
  // shaft's dark mouth (beside text a bold line under the ground), the winding wheel at its top, under the shed of level
  // 4; spoil heaps on the further rows, clear of the frame
  R08: { draw(g, b) {
    if (g.small) g.add(g.pen().M(10.6, 21.9).H(13.4), { w: W.bold, cap: 'butt' });
    else g.add(g.pen().M(10.4, 21).V(22.8).H(13.6).V(21).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(9.2, 21).L(12, 16.4).L(14.8, 21), { w: W.fine });
    g.add(g.pen().M(10.9, 15.6).A(1.1, 1.1, 13.1, 15.6).A(1.1, 1.1, 10.9, 15.6).Z(), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().M(10.42, 19).H(13.58), { w: W.fine });
    rowsBesideFrame(g, b.rows);
  } },
  // a heap of ore under a sieve, the ore yard (the sieve is its key): the heap on the ground, the sieve's screen over it,
  // under the further row; at a node the sieve's legs; further heaps on the further rows
  R09: { draw(g, b) {
    g.add(g.pen().M(8.8, 21).Q(10.2, 18.9, 11.8, 19.5).Q(13.2, 18.6, 15, 21).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(9.4, 18.2).L(14.6, 18), { w: W.bold, cap: 'butt', accent: true });
    if (!g.small) g.add(g.pen().M(9.6, 18.19).V(21).M(14.4, 18.01).V(21), { w: W.fine });
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(c - 4.4, y).Q(c - 3, y - 1.8, c - 1.6, y); else P.M(a + 0.6, y).Q(a + 1.5, y - 1.2, a + 2.4, y); });
  } },
  // a spindle wound with yarn, spinning (the yarn is its key): a drop spindle hanging in the front, its yarn wound on the
  // shaft over the whorl; at a node the thread it hangs by, at a head or legend the turns of the yarn
  M01: { draw(g, b) {
    const x = b.m - 2.2, ceil = ceilOf(g, b), top = Math.max(ceil + 0.4, b.f - 5.4);
    g.add(g.pen().M(x, top + 0.8).V(b.f - 1), { w: W.fine });
    g.add(g.pen().M(x, top + 1.2).Q(x + 1.8, top + 2.4, x, top + 3.8).Q(x - 1.8, top + 2.4, x, top + 1.2).Z(), { fill: 'accent', stroke: false, accent: true });
    g.add(g.pen().M(x - 1.3, b.f - 1).H(x + 1.3), { w: W.bold, cap: 'round' });
    if (!g.small) g.add(g.pen().M(x, top + 0.8).V(top), { w: W.hair });
    if (g.large) g.add(g.pen().M(x - 0.8, top + 2.1).L(x + 0.8, top + 2.7).M(x - 0.8, top + 2.8).L(x + 0.8, top + 3.3), { w: W.hair });
  } },
  // the warp threads of a loom, weaving (the cloth beam is its key): an upright loom in the front, its warp hanging from
  // its beam; at a node the cloth woven at its foot, at a head or legend more threads
  M03: { draw(g, b) {
    const x0 = b.m - 0.6, x1 = b.m + 4, top = Math.max(ceilOf(g, b) + 0.6, b.f - 4.8);
    g.add(g.pen().M(x0, b.f).V(top).M(x1, b.f).V(top), { w: W.fine });
    g.add(g.pen().M(x0 - 0.4, top + 0.5).H(x1 + 0.4), { w: W.bold, cap: 'butt', accent: true });
    const T = g.pen(), n = g.large ? 4 : g.small ? 2 : 3;
    for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / (n + 1); T.M(x, top + 0.5).V(b.f - (g.small ? 0 : 1.4)); }
    g.add(T, { w: W.fine });
    if (!g.small) { g.add(g.pen().M(x0, b.f - 1.4).H(x1).V(b.f - 0.4).H(x0).Z(), { fill: 'ink', stroke: false }); houseDoor(g, b); }
  } },
  // a hammer over an anvil, the smithy (the hammer's head is its key): the anvil dark on its foot, the hammer raised over
  // it; at a node its handle and the door (beside text the head longer, alone)
  M04: { draw(g, b) {
    const x = b.m + 1.6, y = b.f - 1.4, hy = Math.max(ceilOf(g, b) + 1.1, y - 3.4);
    g.add(g.pen().M(x - 2.6, y - 1.3).H(x + 2.6).L(x + 1, y).V(b.f).H(x - 1).V(y).Z(), { fill: 'ink', stroke: false });
    g.add(g.small ? g.pen().M(x - 1.4, hy + 0.3).L(x + 1.4, hy - 1.2) : g.pen().M(x - 0.9, hy).L(x + 0.9, hy - 1), { w: W.bold, cap: 'butt', accent: true });
    if (!g.small) { g.add(g.pen().M(x - 0.2, hy - 0.5).L(x - 2, hy + 1.4), { w: W.fine }); houseDoor(g, b); }
  } },
  // a sword over a shield, the armoury (the shield is its key): a shield hung in the front, a sword upright behind it; at
  // a node the shield's boss and the door
  M05: { draw(g, b) {
    const x = b.m + 0.4, ceil = ceilOf(g, b), top = Math.max(ceil + 0.6, b.f - 5.8), sy = top + 2.3;
    g.add(g.pen().M(x, top).V(b.f - 0.2).M(x - 1.4, top + 1.2).H(x + 1.4), { w: W.fine });
    g.add(g.pen().M(x - 1.6, sy).H(x + 1.6).V(sy + 1.4).Q(x + 1.6, b.f - 0.4, x, b.f - 0.1).Q(x - 1.6, b.f - 0.4, x - 1.6, sy + 1.4).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) { g.add(g.pen().dot(x, sy + 1.5), { w: W.bold }); houseDoor(g, b); }
  } },
  // a bench with a mallet and a vase, the fine crafts' workshops (the vase is its key): a bench in the front, a vase on
  // it; at a node the mallet and the door, at a head or legend the vase's neck; beside text the bench lower and the vase
  // larger, under the ceiling
  M06: { draw(g, b) {
    const x0 = b.m - 0.4, x1 = b.m + 4.6, y = b.f - (g.small ? 1.4 : 2), k = g.small ? Math.max(1, Math.min(1.3, (y - ceilOf(g, b) - 1.2) / 3.1)) : 1, c = x0 + 2.2, v = d => c + d * k;
    g.add(g.pen().M(x0, y).H(x1).M(x0 + 0.6, y).V(b.f).M(x1 - 0.6, y).V(b.f), { w: W.fine });
    g.add(g.pen().M(v(-0.8), y - 0.1).Q(v(-1.8), y - 1.8 * k, c, y - 3.1 * k).Q(v(1.8), y - 1.8 * k, v(0.8), y - 0.1).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) { g.add(g.pen().M(x1 - 1.2, y - 0.1).V(y - 1.6).M(x1 - 1.9, y - 1.6).H(x1 - 0.5), { w: W.bold, cap: 'butt' }); houseDoor(g, b); }
    if (g.large) g.add(g.pen().M(x0 + 1.8, y - 3.2).H(x0 + 2.6), { w: W.hair });
  } },
  // a gear wheel, the engine works (the hub is its key): a dark wheel in the front, its four teeth standing out; at a
  // node its door, and the wheel smaller between the door and the wall, under the ceiling
  M07: { draw(g, b) {
    const ceil = ceilOf(g, b), room = (b.f - ceil) / 2;
    const R = g.small ? Math.min(2.1, room - 0.9) : Math.min(2, (b.f - ceil - 2.3) / 2) - 0.6, t = g.small ? 0.7 : 0.6;
    const cx = b.m + (g.small ? 1.2 : 2.1), cy = g.small ? b.f - Math.max(R + 0.9, Math.min(2.8, room)) : (b.f + ceil) / 2;
    g.add(g.pen().M(cx - R, cy).A(R, R, cx + R, cy).A(R, R, cx - R, cy), { fill: 'ink', stroke: false });
    g.add(g.pen().M(cx - R - t, cy).H(cx + R + t).M(cx, cy - R - t).V(cy + R + t), { w: W.bold, cap: 'butt' });
    g.add(g.pen().dot(cx, cy), { w: R < 1.2 ? W.fine : W.bold, accent: true });
    if (!g.small) houseDoor(g, b);
  } },
  // a spanner and a bolt, the repair shop (the spanner is its key): a spanner hung in the front, a bolt's dark head
  // beside it; at a node its door
  M08: { draw(g, b) {
    const x = b.m + 2.4, y = b.f - Math.min(3.2, (b.f - ceilOf(g, b)) / 2);
    g.add(g.pen().M(x - 1.8, y + 1.4).L(x + 0.4, y - 0.4), { w: W.bold, cap: 'butt', accent: true });
    g.add(g.pen().M(x + 0.1, y - 1.4).A(1, 1, x + 1.3, y - 0.1), { w: W.bold, cap: 'butt', accent: true });
    g.add(g.pen().M(x + 1.3, b.f - 0.2).V(b.f - 1.4).H(x + 2.6).V(b.f - 0.2).Z(), { fill: 'ink', stroke: false });
    if (!g.small) houseDoor(g, b);
  } },
  // a needle and thread through cloth, the tailor's (the needle is its key): a cloth hanging in the front, the needle
  // through it slanting down to the right (not the repair shop's spanner, which climbs); at a node its thread hanging from
  // it, and the door
  M09: { draw(g, b) {
    const x0 = b.m + 0.4, x1 = b.m + 3.2, top = Math.max(ceilOf(g, b) + 0.8, b.f - 4.6);
    g.add(g.pen().M(x0, top).H(x1).L(x1 - 0.5, b.f - 0.4).Q((x0 + x1) / 2, b.f - 1.2, x0 + 0.5, b.f - 0.4).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(x0 - 0.2, top + 0.2).L(x1 + 0.6, top + 2.8), { w: W.bold, cap: 'round', accent: true });
    if (!g.small) { g.add(g.pen().M(x1 + 0.6, top + 2.8).Q(x1 + 1, top + 3.6, x1 + 0.2, b.f - 1.6), { w: W.fine }); houseDoor(g, b); }
  } },
  // a hide stretched on a frame, the tannery (the hide is its key): the frame's posts and rails, low, the hide in it; at a
  // node the lacing that holds it; racks on the further rows
  M02: { draw(g, b) {
    g.add(g.pen().M(8.4, 21).V(17.2).M(15.6, 21).V(17.2).M(8.4, 17.4).H(15.6).M(8.4, 20.4).H(15.6), { w: W.fine });
    g.add(g.pen().M(9.8, 18).Q(12, 18.6, 14.2, 18).Q(13.6, 18.9, 14.2, 19.8).Q(12, 19.2, 9.8, 19.8).Q(10.4, 18.9, 9.8, 18).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) g.add(g.pen().M(8.4, 18).H(9.8).M(8.4, 19.8).H(9.8).M(14.2, 18).H(15.6).M(14.2, 19.8).H(15.6), { w: W.hair });
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(a + 0.8, y).V(y - 1.8).M(a + 4.4, y).V(y - 1.8).M(a + 0.8, y - 1.6).H(a + 4.4); else P.M(a + 0.8, y).V(y - 1.4).M(a + 2.2, y).V(y - 1.4); });
  } },
  // a dye vat with a dripping cloth, the dye works (the cloth is its key): the vat on the ground, a cloth hung over a
  // rail above it; at a node its drip and post; vats on the further rows
  M10: { draw(g, b) {
    g.add(g.pen().M(8.4, 21).L(8.8, 18.8).H(13.2).L(13.6, 21).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(7.8, 17.6).H(16.2), { w: W.fine });
    g.add(g.pen().M(13.8, 17.6).V(19.8).H(15.6).V(17.6), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) g.add(g.pen().dot(14.7, 20.7), { w: W.bold });
    if (!g.small) g.add(g.pen().M(8.6, 17.6).V(18.6), { w: W.fine });
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(a + 0.8, y).L(a + 1, y - 1.4).H(a + 3.2).L(a + 3.4, y); else P.M(a + 0.6, y).L(a + 0.8, y - 1).H(a + 1.8).L(a + 2, y); });
  } },
});
// (the mine's further rows: the middle one broken round the frame's wheel, a spoil heap at its right; the furthest as
// the other works', over the wheel)
function rowsBesideFrame(g, rows) {
  rows.slice(1).forEach(([y, a, c], i) => {
    const P = g.out();
    if (i === 0) { P.M(a, y).H(8.6).M(15.4, y).H(c - 1.4); if (!g.small) P.M(15.8, y).Q(16.6, y - 1.3, 17.4, y); }
    else { P.M(a, y).H(g.lv >= 4 ? 12.8 : c - 1.4); if (!g.small) P.M(a + 0.6, y).Q(a + 1.5, y - 1.2, a + 2.4, y); }
    g.add(P, { w: W.fine });
  });
}

// The emblems of V006: civic, trade and institutions (C), utilities (U), and defence and military (D). As V004's and
// V005's: one idea each (tools/glyphs/spec/families.json), its key in the accent, a bold form beside text in a place of
// its own. A house's emblem stands in its front under its ceiling, or at its left, where it changes the outline (a staff,
// a banner, a bell, as the spear and the sign before them); open works on their rows; a wall's on the wall, clear of the
// gate and the towers its levels bring.
Object.assign(EMBLEM, {
  // a stall under an awning, the market (the awning is its key): two posts through the further row, the awning over
  // them, the counter between them; at a node the awning's scalloped edge; a small stall on the furthest row
  C01: { draw(g, b) {
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 1) P.M(a + 0.8, y).V(y - 1.4).M(a + 1.8, y).V(y - 1.4).M(a + 0.4, y - 1.4).H(a + 2.2); });
    g.add(g.pen().M(8.6, 21).V(14.4).M(15.4, 21).V(14.4).M(8.6, 18.6).H(15.4), { w: W.fine });
    if (g.small) g.add(g.pen().M(8.2, 14.2).H(15.8).L(15.2, 15.3).H(8.8), { fill: 'accent', stroke: false, accent: true });
    else g.add(g.pen().M(8.4, 14.2).H(15.6).V(14.9).Q(14.7, 15.5, 13.8, 14.9).Q(12.9, 15.5, 12, 14.9).Q(11.1, 15.5, 10.2, 14.9).Q(9.3, 15.5, 8.4, 14.9), { fill: 'accent', stroke: false, accent: true });
  } },
  // a pair of scales, the court (the beam is its key): the beam across the top of its post, a pan hanging from each end;
  // beside text in the middle of the front, at a node beside the door, the pans on their cords
  C02: { draw(g, b) {
    const x = b.m + (g.small ? 0.6 : 2.2), half = g.small ? 2.2 : 2, pr = g.small ? 0.9 : 0.7;
    const top = Math.max(ceilOf(g, b) + 1.2, b.f - 5.2), pan = top + 2.4, at = [x - half + 0.4, x + half - 0.4];
    g.add(g.pen().M(x, b.f).V(top), { w: W.fine });
    g.add(g.pen().M(x - half, top).H(x + half), { w: W.bold, cap: 'butt', accent: true });
    const Pn = g.pen(); for (const c of at) Pn.M(c + pr, pan).A(pr, pr * 0.8, c - pr, pan);
    g.add(Pn, { fill: 'ink', stroke: false });
    if (!g.small) { g.add(g.pen().M(at[0], top).V(pan).M(at[1], top).V(pan), { w: W.hair }); houseDoor(g, b); }
  } },
  // a flame on an altar, the sanctuary (the flame is its key): a wide low altar on the floor, its flame standing tall
  // over it; at a node the door and the altar's stepped top, at a head or legend the flame's heart
  C03: { draw(g, b) {
    const x = b.m + (g.small ? 0.4 : 2), hw = g.small ? 2.4 : 2.1, top = b.f - 1.9, fh = Math.min(3.6, top - ceilOf(g, b) - 0.8), fw = g.small ? 2.4 : 2;
    if (g.small) g.add(g.pen().M(x - hw, b.f).V(top).H(x + hw).V(b.f), { fill: 'ink', stroke: false });
    else g.add(g.pen().M(x - hw + 0.6, b.f).V(top + 0.7).H(x - hw).V(top).H(x + hw).V(top + 0.7).H(x + hw - 0.6).V(b.f), { fill: 'ink', stroke: false });
    g.add(g.pen().M(x, top - 0.1).Q(x - fw, top - fh * 0.45, x, top - fh).Q(x + fw, top - fh * 0.45, x, top - 0.1), { fill: 'accent', stroke: false, accent: true });
    // (rich ceremonies, where a people's sanctuary keeps more fine wares, its altar furnished with plate: a great dish set
    // up behind the altar's flame: V008, the Holy way)
    if (g.way === 'rich') { const R = g.small ? 2.4 : 2, cy = top - fh * 0.5; g.add(g.pen().M(x - R, cy).A(R, R, x + R, cy).A(R, R, x - R, cy).Z(), { w: W.fine }); }
    if (!g.small) houseDoor(g, b);
    if (g.large) g.add(g.pen().M(x, top - 0.6).Q(x - 0.8, top - fh * 0.4, x, top - fh * 0.7).Q(x + 0.8, top - fh * 0.4, x, top - 0.6), { w: W.hair });
  } },
  // a banner bearing a tool, the guild (the banner is its key): a banner hung from a pole out of the left wall, as low as
  // the tavern's sign so as to clear any eaves, its foot cut in a swallow's tail; at a node the door and the tool on the
  // banner, a hammer
  C04: { draw(g, b) {
    const y = b.e + 2.4, x0 = 1.3, x1 = 3.7, bot = y + (b.raised ? 3.4 : 3.8);
    g.add(g.pen().M(b.l, y).H(1.1), { w: W.fine });
    g.add(g.pen().M(x0, y).H(x1).V(bot).L((x0 + x1) / 2, bot - 1).L(x0, bot), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) { houseDoor(g, b); g.add(g.pen().M(2.5, y + 2.6).V(y + 1.2).M(1.9, y + 1.2).H(3.1), { w: W.hair }); }
  } },
  // a wide door with crates, the general warehouse (the crates are its key): a wide dark doorway, a crate beside it,
  // and at a node a second on it, their boards crossed
  C05: { draw(g, b) {
    const h = b.raised ? 2.8 : 3.4, x0 = b.m - 4, x1 = b.m + 0.8, c0 = b.m + 1.8, s1 = 2.2, s2 = 1.6;
    g.add(g.pen().M(x0, b.f).V(b.f - h).H(x1).V(b.f), { fill: 'ink', stroke: false });
    const K = g.pen().M(c0, b.f).V(b.f - s1).H(c0 + s1).V(b.f);
    if (!g.small) K.M(c0 + 0.3, b.f - s1).V(b.f - s1 - s2).H(c0 + 0.3 + s2).V(b.f - s1);
    g.add(K, { fill: 'accent', stroke: false, accent: true });
    if (!g.small) g.add(g.pen().M(c0, b.f - s1).L(c0 + s1, b.f).M(c0 + 0.3, b.f - s1 - s2).L(c0 + 0.3 + s2, b.f - s1), { w: W.hair });
  } },
  // a scroll and a book, records and learning (the open book is its key): the book open on a lectern; at a node the
  // door and a rolled scroll leaning on the lectern, at a head or legend the book's spine
  C08: { draw(g, b) {
    const x = b.m + (g.small ? 0.8 : 2.4), y = Math.max(ceilOf(g, b) + 2, b.f - 4);
    g.add(g.pen().M(x, b.f).V(y + 0.9), { w: W.fine });
    g.add(g.pen().M(x - 2.2, y - 1).L(x, y - 0.2).L(x + 2.2, y - 1).V(y + 0.4).L(x, y + 1.2).L(x - 2.2, y + 0.4), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) { houseDoor(g, b); g.add(g.pen().M(x - 1.6, b.f).L(x - 0.6, y + 2), { w: W.bold }); }
    if (g.large) g.add(g.pen().M(x, y - 0.2).V(y + 1.2), { w: W.hair });
  } },
  // a bowl with a healing leaf, healing (the leaf is its key): a dark bowl on the floor at the left of the front (its door
  // at the right, so that it is not the sanctuary's altar beside text), a broad leaf rising from it and leaning; at a node
  // the door and the leaf's vein
  C09: { draw(g, b) {
    const x = b.m - 2.2, rim = b.f - 1.6, lh = Math.min(3.4, rim - ceilOf(g, b) - 0.9);
    g.add(g.pen().M(x + 2, rim).A(2, 1.6, x - 2, rim), { fill: 'ink', stroke: false });
    g.add(g.pen().M(x - 0.2, rim + 0.1).Q(x - 1.6, rim - lh * 0.7, x + 1.2, rim - lh).Q(x + 1.4, rim - lh * 0.3, x - 0.2, rim + 0.1), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) { g.add(g.pen().M(b.m + 0.6, b.f).A(1.6, b.door, b.m + 3.8, b.f), { w: W.fine }); g.add(g.pen().M(x - 0.1, rim - 0.2).Q(x + 0.2, rim - lh * 0.55, x + 1.1, rim - lh + 0.2), { w: W.hair }); }
  } },
  // a cart wheel, the caravan and freight yard (its spokes are its key): a big wheel standing on the ground, its rim
  // through the further row, its spokes into the rim; at a node its hub; a cart and a crate on the further rows
  C06: { draw(g, b) {
    const cx = 12, cy = 18.4, r = 2.4, k = (r - 0.6) * Math.SQRT1_2;
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(c - 3.4, y).V(y - 1.2).H(c - 1.6).V(y); else P.M(a + 0.8, y).V(y - 1).H(a + 2).V(y); });
    g.add(g.pen().M(cx - r, cy).A(r, r, cx + r, cy).A(r, r, cx - r, cy).Z(), { w: W.fine });
    g.add(g.pen().M(cx - k, cy - k).L(cx + k, cy + k).M(cx + k, cy - k).L(cx - k, cy + k), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().dot(cx, cy), { w: W.bold });
  } },
  // a hull on its stocks, the boatyard (the hull's gunwale is its key): a boat's dark hull resting on two stocks under the
  // further row; at a node its stem post rising through that row, at a head or legend its ribs; further hulls on the
  // further rows
  C07: { draw(g, b) {
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(a + 0.8, y - 1.2).H(a + 4).Q(a + 3.2, y, a + 2.4, y).Q(a + 1.6, y, a + 0.8, y - 1.2); else P.M(a + 0.6, y - 0.8).H(a + 2.2).Q(a + 1.4, y, a + 0.6, y - 0.8); });
    g.add(g.pen().M(9.6, 21).V(19.6).M(14.4, 21).V(19.6), { w: W.fine });
    // (salt and storms: the hull shored against them, the shores in place of the works' posts: V008, the Seafarers' way)
    if (g.way === 'wear') { g.noPosts = true; g.add(g.out().M(6, 21).L(8, 18.6).M(18, 21).L(16, 18.6), { w: W.fine }); }
    g.add(g.pen().M(7.6, 17.9).H(16.4).Q(15.4, 20, 12, 20).Q(8.6, 20, 7.6, 17.9), { fill: 'ink', stroke: false });
    g.add(g.pen().M(9, 18.1).H(15), { w: W.bold, cap: 'butt', accent: true });
    if (!g.small) g.add(g.pen().M(15.8, 17.9).L(16.2, 15), { w: W.fine });
    if (g.large) g.add(g.pen().M(10, 18.1).V(19.6).M(12, 18.1).V(19.9).M(14, 18.1).V(19.6), { w: W.hair });
  } },
  // a well with a drop of water, the water supply (the drop is its key): the well's dark wall on the ground, its frame
  // over it through the further row, a drop hanging from the frame's bar; at a node the rope it hangs on; further wells
  // on the further rows
  U01: { draw(g, b) {
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(c - 3.6, y).V(y - 1).H(c - 1.8).V(y); else P.M(a + 0.8, y).V(y - 0.8).H(a + 2).V(y); });
    g.add(g.pen().M(9.6, 21).V(18.8).H(14.4).V(21), { fill: 'ink', stroke: false });
    g.add(g.pen().M(10, 18.8).V(14.8).H(14).V(18.8), { w: W.fine });
    if (!g.small) g.add(g.pen().M(12, 14.8).V(15.8), { w: W.hair });
    g.add(g.pen().M(12, 15.9).Q(13.4, 17.6, 12, 18.3).Q(10.6, 17.6, 12, 15.9), { fill: 'accent', stroke: false, accent: true });
  } },
  // a channel with its flow, waste and drainage (the flow is its key): a channel running from the near row into the
  // distance, its banks closing toward the further row, the water's flow down its middle and on beyond; a culvert and a
  // further channel on the further rows
  U02: { draw(g, b) {
    const far = b.rows.length > 1 ? 16.8 : 17.4;
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(c - 3.2, y).Q(c - 2.4, y - 1.4, c - 1.6, y); else P.M(a + 0.6, y).L(a + 1.1, y - 1).M(a + 2, y).L(a + 1.5, y - 1); });
    g.add(g.pen().M(8.2, 21).L(10.8, far).M(15.8, 21).L(13.2, far), { w: W.fine });
    g.add(g.small ? g.pen().M(12, 18.6).Q(11.2, 17.5, 12, 16.6).T(12, 15.2) : g.pen().M(12, 20.4).Q(11, 19.1, 12, 17.8).T(12, 15.2), { w: g.small ? W.bold : W.fine, accent: true });
  } },
  // a stack of firewood, the fuel reserve (its top course is its key): split wood stacked between two stakes through the
  // further row, its top course in the colour; beside text the stack dark, at a node its courses; further stacks on the
  // furthest row
  U03: { draw(g, b) {
    // (deeper stores, room and a half, where a people builds its stores its own way: the stack half as wide again, and no
    // works' posts beside its stakes: V008, the Northern way)
    // (the further row's line runs well past the right stake, as it does past the ordinary one)
    const wide = g.way === 'stores', x0 = wide ? 7.2 : 9.2, x1 = wide ? 15.6 : 14.8, s0 = wide ? 6.6 : 8.6, s1 = wide ? 16.2 : 15.4;
    if (wide) g.noPosts = true;
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 1) P.M(a + 0.8, y).V(y - 1).H(a + 2).V(y); });
    if (g.small) g.add(g.pen().M(x0, 21).V(15.4).H(x1).V(21), { fill: 'ink', stroke: false });
    else g.add(g.pen().M(x0, 21).V(15.4).M(x1, 21).V(15.4).M(x0, 19.6).H(x1).M(x0, 18.2).H(x1), { w: W.fine });
    g.add(g.pen().M(s0, 21).V(g.small ? 14.6 : 14.2).M(s1, 21).V(g.small ? 14.6 : 14.2), { w: W.fine });
    // (the top course in the colour as long as the ordinary stack's, its ends in the ink beside text and over)
    const k0 = wide ? x0 + 1.4 : x0, k1 = wide ? x1 - 1.4 : x1;
    if (wide && !g.small) g.add(g.pen().M(x0, 15.4).H(k0).M(k1, 15.4).H(x1), { w: W.fine });
    g.add(g.pen().M(k0, 15.4).H(k1), { w: W.bold, cap: 'butt', accent: true });
  } },
  // a bucket and a bell, fire response (the bell is its key): an alarm bell hung from a bracket on the left wall, low
  // enough to clear any eaves, a bucket on the floor in the front; at a node the door, the bell's clapper and the
  // bucket's handle
  U04: { draw(g, b) {
    const y = b.e + 1.2, x = 2.4, bh = 2.2, c = b.m + (g.small ? 0.6 : 2.4);
    g.add(g.pen().M(b.l, y).H(x).V(y + 0.5), { w: W.fine });
    g.add(g.pen().M(x - 1.2, y + 0.5 + bh).Q(x - 1.1, y + 0.5, x, y + 0.5).Q(x + 1.1, y + 0.5, x + 1.2, y + 0.5 + bh), { fill: 'accent', stroke: false, accent: true });
    g.add(g.pen().M(c - 1.1, b.f).L(c - 1.4, b.f - 2).H(c + 1.4).L(c + 1.1, b.f), { fill: 'ink', stroke: false });
    if (!g.small) { houseDoor(g, b); g.add(g.pen().dot(x, y + 0.9 + bh), { w: W.fine }); g.add(g.pen().M(c - 1.3, b.f - 2).Q(c, b.f - 3.6, c + 1.3, b.f - 2), { w: W.hair }); }
  } },
  // an arched gate in the wall, the gates (its leaves are its key): the gate's two leaves in the arch at the wall's foot,
  // where a wall from level 3 has its gate (below that level the arch is the gate's own), and from level 3 twin turrets on
  // the walk over it, the step the wall's own gate gives other walls; at a node the leaves' meeting
  // line, stopping short of the arch (a rough arch's crown strays further than its feet), at a head or legend their iron
  // bands
  D02: { gateKey: true, draw(g, b) {
    const arch = P => P.M(10.2, 21).V(17.8).A(1.8, 1.8, 13.8, 17.8).V(21);
    if (g.lv < 3) g.add(arch(g.out()));
    // (from level 3 beside text the wall's own gate, filled in the colour, is the leaves)
    if (g.lv < 3 || !g.small) g.add(g.pen().M(10.5, 21).V(17.8).A(1.5, 1.5, 13.5, 17.8).V(21), { fill: 'accent', stroke: false, accent: true });
    if (g.lv >= 3) {
      g.add(g.small ? g.pen().M(10.1, b.top).V(9.8).M(13.9, b.top).V(9.8) : g.out().M(9.4, b.top).V(9.6).H(10.8).V(b.top).M(13.2, b.top).V(9.6).H(14.6).V(b.top), g.small ? { w: W.bold, cap: 'butt' } : {});
      // (the turrets in front of the people's wall top, which they hide)
      g.add(g.small ? g.pen().M(8.9, b.top).V(8.6).H(11.3).V(b.top).Z().M(12.7, b.top).V(8.6).H(15.1).V(b.top).Z() : g.pen().M(9.4, b.top).V(9.6).H(10.8).V(b.top).Z().M(13.2, b.top).V(9.6).H(14.6).V(b.top).Z(), { hide: true, stroke: false });
    }
    if (!g.small) g.add(g.pen().M(12, 21).V(16.8), { w: W.hair });
    if (g.large) g.add(g.pen().M(10.6, 18.6).H(13.4).M(10.6, 20).H(13.4), { w: W.hair });
  } },
  // a wall with a projecting tower, the fighting works and bastions (its battlements are its key): a tower rising from the
  // middle of the wall's walk, between the towers its higher levels add; beside text its battlements a bold band, at a
  // node two merlons, at a head or legend its arrow slits
  D03: { draw(g, b) {
    const t = b.top, top = 7;
    // (the tower in front of the people's wall top, which it hides)
    g.add(g.pen().M(10, t).V(5.6).H(14).V(t).Z(), { hide: true, stroke: false });
    g.add(g.out().M(10, t).V(top).M(14, t).V(top));
    if (g.small) g.add(g.pen().M(10, top).H(14), { w: W.bold, cap: 'butt', accent: true });
    else g.add(g.pen().M(10, top).V(5.6).H(11.4).V(top).H(12.6).V(5.6).H(14).V(top), { w: W.fine, accent: true });
    if (g.large && !g.rough) g.add(g.pen().M(11.2, 10).V(8.6).M(12.8, 10).V(8.6), { w: W.hair });
  } },
  // crossed staves over a target, the training ground (the target's centre is its key): a target on two crossed staves
  // planted in the ground, its rim through the further row; at a node its inner ring; further targets on the further rows
  D05: { draw(g, b) {
    const cx = 12, cy = 15.8, r = 2.1, k = r * Math.SQRT1_2;
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(c - 2.4, y).V(y - 1.4).M(c - 3, y - 2).A(0.6, 0.6, c - 1.8, y - 2).A(0.6, 0.6, c - 3, y - 2); else P.M(a + 1.2, y).V(y - 1).M(a + 0.7, y - 1.5).A(0.5, 0.5, a + 1.7, y - 1.5).A(0.5, 0.5, a + 0.7, y - 1.5); });
    g.add(g.pen().M(9.4, 21).L(cx + k, cy + k).M(14.6, 21).L(cx - k, cy + k), { w: W.fine });
    g.add(g.pen().M(cx - r, cy).A(r, r, cx + r, cy).A(r, r, cx - r, cy).Z(), { w: W.fine });
    g.add(g.pen().M(cx - 0.9, cy).A(0.9, 0.9, cx + 0.9, cy).A(0.9, 0.9, cx - 0.9, cy), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) g.add(g.pen().M(cx - 1.5, cy).A(1.5, 1.5, cx + 1.5, cy).A(1.5, 1.5, cx - 1.5, cy).Z(), { w: W.hair });
  } },
  // a rack of spears, the arsenal (their heads are its key): three spears standing in their rack in the front, the rack's
  // bar across them (in a raised house's low front a fine bar across their middle, and beside text none); beside text two
  // spears, their heads bold and apart, at a node three with their blades, and the door
  D06: { draw(g, b) {
    const ceil = ceilOf(g, b), xs = g.small ? [8.6, 11.8] : [10.8, 12.2, 13.6];
    const top = b.raised ? Math.max(b.f - 4.6, ceil + (g.small ? 0 : 1.4)) : Math.max(ceil + 1.6, b.f - 6), sTop = top + 1.2;
    const S = g.pen(); for (const x of xs) S.M(x, b.f).V(sTop);
    g.add(S, { w: W.fine });
    if (!b.raised) g.add(g.pen().M(xs[0] - 0.8, b.f - 1.6).H(xs[xs.length - 1] + 0.8), { w: W.bold, cap: 'butt' });
    else if (!g.small) g.add(g.pen().M(xs[0] - 0.8, (b.f + sTop) / 2).H(xs[xs.length - 1] + 0.8), { w: W.fine, cap: 'butt' });
    if (g.small) { const H = g.pen(); for (const x of xs) H.M(x, top + 1.3).V(top); g.add(H, { w: W.bold, accent: true }); }
    else { const H = g.pen(); for (const x of xs) H.M(x, top + 1.4).Q(x - 0.8, top + 0.6, x, top - 0.6).Q(x + 0.8, top + 0.6, x, top + 1.4); g.add(H, { fill: 'accent', stroke: false, accent: true }); houseDoor(g, b); }
  } },
  // a horseshoe, the stables (the horseshoe is its key): a bold horseshoe in the front, its open side up; at a node the
  // door and its nail holes
  D07: { draw(g, b) {
    const k = Math.min(1, (b.f - ceilOf(g, b) - 2.6) / 3.4), x = b.m + (g.small ? 0.4 : 2.2), y = b.f - 1.4 - 1.2 * k, R = (g.small ? 1.8 : 1.6) * k;
    g.add(g.pen().M(x + R, y - 1.4 * k).V(y - 0.4 * k).A(R, R, x - R, y - 0.4 * k).V(y - 1.4 * k), { w: g.small || g.large ? W.fine : W.bold, accent: true });
    if (!g.small) { houseDoor(g, b); g.add(g.pen().dot(x - R, y - 0.9 * k).dot(x + R, y - 0.9 * k), { w: W.hair }); }
  } },
  // a pennant on a staff over a hall, the command (the pennant is its key): a tall staff planted at the left of the
  // hall, over its roof, the pennant flying from its head; at a node the door
  D08: { draw(g, b) {
    const x = 1.5, foot = groundOf(g, b), top = Math.max(1.4, b.e - 8);
    g.add(g.out().M(x, foot).V(top), { w: W.fine });
    if (g.D.base === 'stilts') g.add(g.out().M(1.2, foot).H(b.l - 2), { w: W.fine });
    g.add(g.pen().M(x, top).L(x + 3.4, top + 1.1).L(x, top + 2.2), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) houseDoor(g, b);
  } },
  // the arm of a catapult, siege engineering (the cup at its end is its key): the long arm raised on its frame, its tail
  // on the ground, the cup at its head over the further row; at a node the frame's cross brace; shot and a frame on the
  // further rows
  D09: { draw(g, b) {
    farRows(g, b.rows, (P, y, a, c, i) => { if (i === 0) P.M(c - 3.6, y).Q(c - 2.7, y - 1.4, c - 1.8, y); else P.M(a + 0.6, y).L(a + 1.4, y - 1.2).L(a + 2.2, y); });
    g.add(g.pen().M(10.6, 21).L(12.4, 18.4).L(14.2, 21), { w: W.fine });
    g.add(g.pen().M(15.4, 20.4).L(7.6, 15.2), { w: W.bold });
    g.add(g.pen().M(8.9, 14.9).A(1.3, 1.1, 6.3, 14.9), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) g.add(g.pen().M(11.3, 20).H(13.5), { w: W.fine });
  } },
});

// One symbol: { family, culture, level (1 to 5), adv (primitive, civilized, advanced), method (where its people build it
// their own way, the part of that way: V008), form (the catalogue's materials of the family's five levels, where it names
// them), tier (s, m or l: the detail of the size it is shown at; m where not said) } to its elements, each { d, w,
// accent, fill, stroke, cap, depth (0 in front; a part further back is hidden behind the areas in front of it), hide (an
// area drawn nowhere, only hiding what is behind it) }.
function draw(o) {
  const D = DRESS[o.culture], frame = FRAME[o.family], E = EMBLEM[o.family], tier = o.tier || 'm';
  if (!D || !frame || !E || !FRAMES[frame] || !(o.level >= 1 && o.level <= 5 && o.level % 1 === 0) || !ADV.includes(o.adv) || !TIERS.includes(tier)) throw new Error('no symbol for ' + JSON.stringify(o));
  // (a way is drawn only on the families of its part, from the level it is had from: any other is refused, not drawn as
  // the ordinary one)
  const way = o.method ? WAYS[o.culture + '|' + o.method] : null;
  if (o.method && !(way && way.families.includes(o.family) && o.level >= way.from)) throw new Error('no way of its own for ' + JSON.stringify(o));
  // (the same rough wander as the ordinary building's, so that all but the way's own element is drawn alike)
  const reviewed = DESIGNS.building(o, { W, PEN, DRESS, flatten, pen });
  if (reviewed) return reviewed;
  const seed = [o.family, o.culture, o.level, o.adv].join('|');
  const wander = o.adv === 'primitive' ? (a, b) => { const h = hash(`${seed}:${Math.round(a * 20)},${Math.round(b * 20)}`); return [((h & 0xffff) / 0xffff - 0.5) * 0.4, ((h >>> 16) / 0xffff - 0.5) * 0.4]; } : null;
  const els = [];
  const g = { D, lv: o.level, tier, small: tier === 's', large: tier === 'l', rough: o.adv === 'primitive', worked: o.adv === 'advanced', material: (o.form && o.form[o.level - 1]) || D.material, way: way ? o.method : null,
    pen: () => pen(null), out: () => pen(wander), add: (P, more) => { if (P.d) els.push(Object.assign({ d: P.d, w: W.ink, accent: false, fill: null, stroke: true, cap: null, depth: g.depth || 0 }, more || {})); } };
  FRAMES[frame](g, E);
  if (way) { g.depth = 0; wayMark(g); }
  return { els, accent: D.accent, tier };
}

// The weight of the outline at a size: one weight at every size, the outline as many pixels thick at 56 px as at 16
// (the owner's answer to V003's question 3). The finer pens follow the tier (PEN).
const weight = px => 16 / px;

// The symbol as SVG, at px pixels (none: drawn at 16 px's widths, for a page that sizes it itself). mode: 'page' (the
// ink at 75% in the page's colour, the accent at full strength), 'mono' (all black at full strength: the shape alone,
// for the raster comparisons), 'share' (ink blue, accent red, for measuring the accent's share) or 'fill' (only what is
// filled, black, for measuring how much of the box is solid). weighed: the size whose widths the strokes have (the
// shares are measured at a tier's own size, drawn large).
// (a drawing's colours and pens at a size and in a mode: A the accent, I the ink, one(e) how a part is written; a good
// given no colour has its key in the ink, as the ink is drawn: V009)
function pens(s, px, mode, weighed) {
  const A = mode === 'page' ? s.accent || 'currentColor' : mode === 'share' ? '#ff0000' : '#000000', I = mode === 'page' ? 'currentColor' : mode === 'share' ? '#0000ff' : '#000000', at = weighed || px || 16, t = s.tier || 'm';
  const one = e => {
    const fill = e.fill ? (e.fill === 'accent' ? A : I) : null;
    if (mode === 'fill') return fill ? `<path d="${e.d}" stroke="none" fill="#000000"/>` : '';
    return `<path d="${e.d}"${e.w !== W.ink ? ` stroke-width="${n(unitWidth(e.w, t, at))}"` : ''}${e.cap ? ` stroke-linecap="${e.cap}"` : ''}${fill ? ` fill="${fill}"` : ''}${e.stroke ? '' : ' stroke="none"'}/>`;
  };
  return { A, I, one, t, at, plainKey: mode === 'page' && !s.accent };
}
function svg(s, px, mode = 'page', weighed) {
  const { A, I, one, t, at, plainKey } = pens(s, px, mode, weighed), B = body(s, one, nameOf(s)), size = px ? ` width="${px}" height="${px}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"${size} fill="none" stroke-width="${n(unitWidth(W.ink, t, at))}" stroke-linecap="round" stroke-linejoin="round">${B.defs ? `<defs>${B.defs}</defs>` : ''}<g stroke="${I}"${mode === 'page' ? ' opacity=".75"' : ''}>${B.ink}</g>${B.acc ? `<g stroke="${A}"${plainKey ? ' opacity=".75"' : ''}>${B.acc}</g>` : ''}</svg>`;
}

// What hides what. A part further back (a greater depth; 0 is in front) is hidden behind the parts in front of it, by
// their area: a hidden area's (hide: drawn nowhere, as the inside of a sail's frame) or a fill's. Each depth with
// something in front of it is drawn under a mask cut by those areas; base names the masks (the same drawing, the same
// names, so that a page may hold many drawings). one: how a part is written.
function body(s, one, base) {
  const vis = s.els.filter(e => !e.hide), depths = [...new Set(vis.map(e => e.depth || 0))].sort((a, b) => b - a);
  const L = depths.map((d, i) => { const cover = s.els.filter(e => (e.depth || 0) < d && (e.hide || e.fill)); return { els: vis.filter(e => (e.depth || 0) === d), mask: cover.length ? { id: `${base}-m${i}`, cover } : null }; });
  const defs = L.filter(l => l.mask).map(l => `<mask id="${l.mask.id}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28"><rect x="-2" y="-2" width="28" height="28" fill="#fff"/>${l.mask.cover.map(e => `<path d="${e.d}" fill="#000"/>`).join('')}</mask>`).join('');
  const group = pick => L.map(l => { const inner = l.els.filter(pick).map(one).join(''); return inner && l.mask ? `<g mask="url(#${l.mask.id})">${inner}</g>` : inner; }).join('');
  return { defs, ink: group(e => !e.accent), acc: group(e => e.accent) };
}
// (a drawing's own name, from what it draws)
const nameOf = s => { const all = s.tier + s.accent + s.els.map(e => `${e.d}${e.hide ? 'h' : ''}${e.fill || ''}${e.depth || 0}`).join('|'); return 'g' + hash(all).toString(36) + hash(all + '#').toString(36); };

// The path segments of a symbol (every drawing command but a move; a dot is one) that are drawn, stroked or filled,
// against the budget's 24 inline; and those of its hidden areas, which are drawn nowhere
const count = (s, pick) => s.els.reduce((t, e) => t + (pick(e) ? (e.d.match(/[LHVQTACSZhlvqtacsz]/g) || []).length : 0), 0);
const segments = s => count(s, e => !e.hide && (e.stroke !== false || e.fill));
const maskSegments = s => count(s, e => e.hide);


// ---------- the engine's own: a symbol by what it is, kept once made ----------
// (a symbol's key: what it is, the size it is shown at, how it is coloured and on what paper)
const cache = new Map(), drawn = new Map();
function drawOf(o) {
  // (method: a people's own way of building, the part of its way (V008); a way not drawn on the family is refused)
  const tier = o.tier || (o.px ? tierOf(o.px) : 'm'), form = o.form || FORM[o.family] || null, key = [o.family, o.culture, o.level, o.adv, o.method || '', tier].join('|');
  if (!drawn.has(key)) drawn.set(key, draw({ family: o.family, culture: o.culture, level: o.level, adv: o.adv, method: o.method || null, form, tier }));
  return drawn.get(key);
}
// o: { family, culture, level (1 to 5), adv (primitive, civilized or advanced), method (where its people build it their
// own way, the part of that way, as the report model's way.part: V008), px (the size it is shown at: its tier of detail;
// 16 where not said), mode ('page', 'mono', 'share' or 'fill'), paper ('light' or 'dark': the accent's tone) }
function symbol(o) {
  const px = o.px || 16, mode = o.mode || 'page', paper = o.paper === 'dark' ? 'dark' : 'light', key = [o.family, o.culture, o.level, o.adv, o.method || '', px, mode, paper].join('|');
  if (cache.has(key)) return cache.get(key);
  let s = drawOf(Object.assign({}, o, { px }));
  if (paper === 'dark' && DRESS[o.culture] && DRESS[o.culture].accentDark) s = Object.assign({}, s, { accent: DRESS[o.culture].accentDark });
  const str = svg(s, px, mode);
  cache.set(key, str);
  return str;
}
// ---------- the goods (V009) ----------
// The trade's eleven goods and their parts (tools/glyphs/spec/chains-goods.json: each one's idea), drawn bare, without a
// building's frame, so that a good never reads as a building: the same grid and pens, beside text its outline and its
// key, at a node and over a detail or two more. The key carries the colour it is given (a people's accent in a chain
// dressed by culture, or the good's own ink where the report gives one); with none it is in the ink. The repair parts
// are their good with a mending stitch.
// (a cross stitch, the mark of what is mended, in the colour, where the good it mends leaves room; that good in the ink)
const stitch = (g, x, y) => { g.plain(); g.add(g.pen().M(x - 1.5, y - 1.5).L(x + 1.5, y + 1.5).M(x + 1.5, y - 1.5).L(x - 1.5, y + 1.5), { w: W.fine, accent: true }); };
const GOOD = {
  // a bowl with a curl of steam (the steam is its key)
  food(g) {
    g.add(g.pen().M(4.5, 12.5).H(19.5).Q(19.5, 19.5, 12, 19.5).Q(4.5, 19.5, 4.5, 12.5).Z());
    g.add(g.pen().M(12, 10.4).Q(10.4, 8.6, 12, 6.8).Q(13.6, 5, 12, 3.2), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().M(9.6, 21.2).H(14.4), { w: W.bold, cap: 'butt' });
    if (g.large) g.add(g.pen().M(15.2, 10.4).Q(14.2, 9.2, 15.2, 8), { w: W.hair });
  },
  // a log seen end on, with its rings (its heart is its key)
  timber(g) {
    g.add(g.pen().M(5, 12.5).A(7, 7, 19, 12.5).A(7, 7, 5, 12.5).Z());
    g.add(g.pen().M(10.5, 12.5).A(1.5, 1.5, 13.5, 12.5).A(1.5, 1.5, 10.5, 12.5).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) g.add(g.pen().M(8, 12.5).A(4, 4, 16, 12.5).A(4, 4, 8, 12.5).Z(), { w: W.fine });
    if (g.large) g.add(g.pen().M(14.6, 9.6).L(17.6, 6.9), { w: W.hair });
  },
  // two blocks, one on the other (the upper block's top is its key)
  stone(g) {
    g.add(g.pen().M(3.5, 20.5).V(14).H(20.5).V(20.5).Z());
    g.add(g.pen().M(7, 14).V(8).M(17, 8).V(14));
    g.add(g.pen().M(7, 8).H(17), { w: W.bold, cap: 'butt', accent: true });
    if (!g.small) g.add(g.pen().M(12, 20.5).V(14), { w: W.fine });
    if (g.large) g.add(g.pen().M(7.6, 17.2).H(10.4).M(14.6, 17.6).H(17.8), { w: W.hair });
  },
  // a lump with a glint (the glint is its key)
  ore(g) {
    g.add(g.pen().M(4.5, 20).L(5.6, 14).L(9.6, 10.4).L(15.4, 11).L(19.5, 15.4).L(18, 20).Z());
    g.add(g.pen().M(17.5, 4).V(8.2).M(15.4, 6.1).H(19.6), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().M(9.6, 10.4).L(11, 15.6).L(18, 20).M(11, 15.6).L(5.6, 14), { w: W.fine });
  },
  // a skein of wool (its band is its key)
  wool(g) {
    g.add(g.pen().M(12, 12).Q(7.5, 6.5, 3.5, 12).Q(7.5, 17.5, 12, 12).Q(16.5, 6.5, 20.5, 12).Q(16.5, 17.5, 12, 12).Z());
    g.add(g.pen().M(12, 8.9).V(15.1), { w: W.bold, cap: 'butt', accent: true });
    if (!g.small) g.add(g.pen().M(5.6, 12).Q(8.2, 9.9, 10.4, 12).M(13.6, 12).Q(15.8, 14.1, 18.4, 12), { w: g.large ? W.hair : W.fine });
  },
  // an ingot (the far edge of its top is its key)
  iron(g) {
    g.add(g.pen().M(3.5, 19.5).L(6, 13).H(18).L(20.5, 19.5).Z());
    g.add(g.pen().M(6, 13).L(8, 9.5).M(16, 9.5).L(18, 13));
    g.add(g.pen().M(8, 9.5).H(16), { w: W.bold, cap: 'butt', accent: true });
    if (g.large) g.add(g.pen().M(8.6, 16.6).H(15.4), { w: W.hair });
  },
  // a folded cloth (the crease at its corner is its key)
  cloth(g) {
    g.add(g.pen().M(4, 9).H(20).V(19).H(4).Z());
    g.add(g.pen().M(4, 13).Q(12, 15.6, 20, 13), { w: W.fine });
    g.add(g.pen().M(16.2, 9).L(20, 11.4), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().M(4, 16.4).Q(12, 18.6, 20, 16.4), { w: W.fine });
    if (g.large) g.add(g.pen().M(6.4, 9).V(11.2).M(17.6, 9).V(11.2), { w: W.hair });
  },
  // a hammer (the face of its head is its key)
  tools(g) {
    g.add(g.pen().M(5.6, 20.4).L(13.4, 12.6), { w: W.bold });
    g.add(g.pen().M(10.4, 9.6).L(14.8, 5.2).L(18.8, 9.2).L(14.4, 13.6).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(15.2, 4.4).L(19.6, 8.8), { w: W.fine, accent: true });
    if (g.large) g.add(g.pen().M(16.2, 6.6).L(13, 9.8), { w: W.hair });
  },
  // a sword (its pommel is its key)
  arms(g) {
    g.add(g.pen().M(10.9, 15.2).V(5.8).L(12, 3).L(13.1, 5.8).V(15.2));
    g.add(g.pen().M(7.2, 15.6).H(16.8), { w: W.bold, cap: 'butt' });
    g.add(g.pen().M(12, 16.4).V(19.6), { w: W.bold });
    g.add(g.pen().dot(12, 21.2), { w: W.bold, accent: true });
    if (g.large) g.add(g.pen().M(12, 6.4).V(14.2), { w: W.hair });
  },
  // a vase (the boss on its band is its key)
  wares(g) {
    const V = g.pen().M(9.6, 4.4).Q(10.4, 7.6, 7.8, 9.8).Q(4.6, 13.8, 7.6, 18.4).L(9.4, 20.4).H(14.6).L(16.4, 18.4).Q(19.4, 13.8, 16.2, 9.8).Q(13.6, 7.6, 14.4, 4.4);
    g.add(V); g.add(g.pen().M(8.6, 4.4).H(15.4), { w: W.bold, cap: 'butt' });
    const [a, b] = outline(V.d).span(13);
    g.add(g.pen().M(a, 13).H(b), { w: W.fine });
    g.add(g.pen().dot(12, 13), { w: W.bold, accent: true });
    if (!g.small) { const [c, d] = outline(V.d).span(16); g.add(g.pen().M(c, 16).H(d), { w: W.fine }); }
  },
  // a gear with a crank (its hub is its key)
  engines(g) {
    const cx = 10.6, cy = 11.4, R = 5, P = g.pen().M(cx - R, cy).A(R, R, cx + R, cy).A(R, R, cx - R, cy).Z();
    g.add(P);
    const T = g.pen();
    for (let k = 0; k < (g.small ? 4 : 8); k++) { const a = k * TAU / (g.small ? 4 : 8) + TAU / 16, s = Math.cos(a), c = Math.sin(a); T.M(cx + R * s, cy + R * c).L(cx + (R + 2) * s, cy + (R + 2) * c); }
    g.add(T, { w: W.bold, cap: 'butt' });
    g.add(g.pen().M(cx - 1.5, cy).A(1.5, 1.5, cx + 1.5, cy).A(1.5, 1.5, cx - 1.5, cy).Z(), { fill: 'accent', stroke: false, accent: true });
    g.add(g.pen().M(cx + 1.5, cy).L(19.4, 18.2).V(21), { w: W.fine });
  },
  // an ear of grain (a leaf on its stalk is its key)
  grain(g) {
    g.add(g.pen().M(12, 21).V(10.2));
    g.add(g.pen().M(12, 10.4).Q(9.4, 7, 12, 3).Q(14.6, 7, 12, 10.4).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().M(12, 15.4).Q(10.6, 14.9, 9.6, 13.4), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().M(12, 17.4).Q(14.8, 16.4, 16.2, 13.6), { w: W.fine });
    if (g.large) g.add(g.pen().M(12, 3).L(11.4, 1.4).M(12, 3).L(12.6, 1.4), { w: W.hair });
  },
  // a tied sack (its tie is its key)
  flour(g) {
    g.add(g.pen().M(9, 9).Q(5, 10.4, 5, 15.6).Q(5, 20.6, 9, 20.6).H(15).Q(19, 20.6, 19, 15.6).Q(19, 10.4, 15, 9));
    g.add(g.pen().M(9, 9).H(15), { w: W.bold, cap: 'butt', accent: true });
    g.add(g.pen().M(10, 9).L(8.8, 5.4).M(14, 9).L(15.2, 5.4), { w: W.fine });
    if (g.large) g.add(g.pen().M(8.4, 14.6).Q(12, 16, 15.6, 14.6), { w: W.hair });
  },
  // a fish (its eye is its key)
  catch(g) {
    g.add(g.pen().M(3.6, 12).Q(10, 6, 16.6, 12).Q(10, 18, 3.6, 12).Z());
    g.add(g.pen().M(16.6, 12).L(20.6, 8.4).V(15.6).Z(), { fill: 'ink', stroke: false });
    g.add(g.pen().dot(7.8, 11.2), { w: W.bold, accent: true });
    if (!g.small) g.add(g.pen().M(11.6, 9.4).Q(10.4, 12, 11.6, 14.6), { w: W.fine });
  },
  // a pail (the milk in it is its key)
  milk(g) {
    g.add(g.pen().M(6, 10).L(7.6, 20).H(16.4).L(18, 10));
    g.add(g.pen().M(5.2, 10).H(18.8), { w: W.bold, cap: 'butt' });
    g.add(g.pen().M(6.4, 9.2).Q(12, 0.8, 17.6, 9.2), { w: W.fine });
    g.add(g.pen().M(6.5, 13.2).H(17.5), { w: W.fine, accent: true });
  },
  // a loaf (its scores are its key)
  bread(g) {
    g.add(g.pen().M(3.5, 18.5).Q(3.5, 8, 12, 8).Q(20.5, 8, 20.5, 18.5).Z());
    const P = g.pen();
    for (const x of [9.6, 14.4]) P.M(x - 1.2, 15).L(x + 1.2, 11.4);
    g.add(P, { w: W.fine, accent: true });
  },
  // a sealed crock (the knot of its seal is its key)
  provisions(g) {
    g.add(g.pen().M(7, 7.5).Q(4, 9, 4.5, 14).Q(5, 20.5, 12, 20.5).Q(19, 20.5, 19.5, 14).Q(20, 9, 17, 7.5));
    g.add(g.pen().M(6.4, 7.5).H(17.6), { w: W.bold, cap: 'butt' });
    g.add(g.pen().dot(12, 5.6), { w: W.bold, accent: true });
  },
  // a cheese with a wedge cut out (a hole in it is its key)
  cheese(g) {
    const R = 7.6, c = [11, 12.4], a = [c[0] + R * Math.cos(-0.5), c[1] + R * Math.sin(-0.5)], b = [c[0] + R * Math.cos(0.5), c[1] + R * Math.sin(0.5)];
    g.add(g.pen().M(...a).A(R, R, c[0] - R, c[1]).A(R, R, ...b));
    g.add(g.pen().M(...a).L(...c).L(...b), { w: W.bold });
    g.add(g.pen().dot(8, 9.8), { w: W.bold, accent: true });
    if (!g.small) g.add(g.pen().dot(9.4, 15.4).dot(6, 13.4), { w: W.bold });
  },
  // two logs side by side, end on (the second log's heart is its key)
  logs(g) {
    for (const x of [7.4, 16.6]) g.add(g.pen().M(x - 4.2, 14).A(4.2, 4.2, x + 4.2, 14).A(4.2, 4.2, x - 4.2, 14).Z());
    g.add(g.pen().M(15.4, 14).A(1.2, 1.2, 17.8, 14).A(1.2, 1.2, 15.4, 14).Z(), { fill: 'accent', stroke: false, accent: true });
    g.add(g.pen().M(6.2, 14).A(1.2, 1.2, 8.6, 14).A(1.2, 1.2, 6.2, 14).Z(), { fill: 'ink', stroke: false });
    if (!g.small) g.add(g.pen().M(4.6, 14).A(2.8, 2.8, 10.2, 14).M(13.8, 14).A(2.8, 2.8, 19.4, 14), { w: W.hair });
  },
  // a stack of planks (the top plank's face is its key)
  boards(g) {
    g.add(g.pen().M(3, 20).H(21).V(17.2).H(3).Z());
    g.add(g.pen().M(4.4, 17.2).V(14.4).H(19.6).V(17.2));
    g.add(g.pen().M(5.8, 14.4).V(11.6).M(18.2, 11.6).V(14.4));
    g.add(g.pen().M(5.8, 11.6).H(18.2), { w: W.bold, cap: 'butt', accent: true });
    if (g.large) g.add(g.pen().M(8, 18.6).H(11).M(13.4, 15.8).H(16.4), { w: W.hair });
  },
  // a broken boulder (the head of its crack is its key)
  rough(g) {
    g.add(g.pen().M(4, 20).Q(3, 13, 8, 9).Q(13, 6, 17, 10).Q(21, 14, 20, 20).Z());
    g.add(g.pen().M(12.2, 7.4).L(11, 11.4), { w: W.fine, accent: true });
    g.add(g.pen().M(11, 11.4).L(13.4, 14.6).L(12.2, 20), { w: W.fine });
    if (!g.small) g.add(g.pen().M(13.4, 14.6).L(17.2, 15.8), { w: W.fine });
  },
  // a squared block with a chisel line (the chisel line is its key)
  blocks(g) {
    g.add(g.pen().M(4.5, 20).V(11).H(15).V(20).Z());
    g.add(g.pen().M(4.5, 11).L(8.5, 7).H(19.5).L(15, 11).M(19.5, 7).V(16).L(15, 20));
    g.add(g.pen().M(7, 15.4).H(12.6), { w: W.bold, cap: 'butt', accent: true });
  },
  // a heap of rubble (one stone in it is its key)
  unsorted(g) {
    g.add(g.pen().M(2.8, 20).Q(5, 13, 8.6, 13).Q(10.6, 9, 14, 10.6).Q(18.6, 11, 21.2, 20).Z());
    g.add(g.pen().M(11.2, 14.2).A(1.6, 1.6, 14.4, 14.2).A(1.6, 1.6, 11.2, 14.2).Z(), { fill: 'accent', stroke: false, accent: true });
    g.add(g.pen().dot(7.6, 17.4).dot(16.8, 17).dot(12.4, 18.6), { w: W.bold });
  },
  // three even nuggets in a row (the glint of the middle one is its key)
  prepared(g) {
    for (const x of [6, 12, 18]) g.add(g.pen().M(x - 2.6, 15).A(2.6, 2.1, x + 2.6, 15).A(2.6, 2.1, x - 2.6, 15).Z());
    g.add(g.pen().dot(11.2, 14.2), { w: W.bold, accent: true });
    if (!g.small) g.add(g.pen().M(3, 19.4).H(21), { w: W.fine });
  },
  // a fleece (its curls are its key)
  fleece(g) {
    g.add(g.pen().M(4, 17.6).Q(2.6, 13.2, 6, 12.6).Q(6.4, 8.8, 10, 9.8).Q(12, 7.2, 14.4, 9.8).Q(18, 8.8, 18.4, 12.6).Q(21.6, 13.2, 20.2, 17.6).Z());
    const P = g.pen().M(8.4, 15.6).Q(9.6, 13.4, 10.8, 15.6).M(13.2, 15.6).Q(14.4, 13.4, 15.6, 15.6);
    g.add(P, { w: W.fine, accent: true });
  },
  // a stretched hide (the cords at its head are its key)
  hides(g) {
    g.add(g.pen().M(7, 6.4).Q(12, 8.4, 17, 6.4).Q(15.6, 12, 17.6, 17.6).Q(12, 15.6, 6.4, 17.6).Q(8.4, 12, 7, 6.4).Z());
    g.add(g.pen().M(7, 6.4).L(4.4, 3.8).M(17, 6.4).L(19.6, 3.8), { w: W.fine, accent: true });
    g.add(g.pen().M(17.6, 17.6).L(20.2, 20.2).M(6.4, 17.6).L(3.8, 20.2), { w: W.fine });
    if (g.large) g.add(g.pen().M(12, 9.4).V(14.8), { w: W.hair });
  },
  // a ball of yarn (its loose end is its key)
  yarn(g) {
    g.add(g.pen().M(4.6, 12).A(6.2, 6.2, 17, 12).A(6.2, 6.2, 4.6, 12).Z());
    g.add(g.pen().M(14.9, 16.4).Q(18.6, 20.2, 21.2, 18.4), { w: W.fine, accent: true });
    // (the wound strands from the ball's edge to its edge)
    const on = a => [10.8 + 6.2 * Math.cos(a), 12 + 6.2 * Math.sin(a)], r = Math.PI / 180;
    g.add(g.pen().M(...on(210 * r)).Q(11.2, 11.4, ...on(-50 * r)).M(...on(155 * r)).Q(11, 13.2, ...on(25 * r)), { w: W.fine });
  },
  // a roll of cloth (the core of its rolled end is its key)
  bolts(g) {
    g.add(g.pen().M(6, 8).H(18.4).Q(20.6, 12.5, 18.4, 17).H(6));
    g.add(g.pen().M(6, 8).Q(3.4, 12.5, 6, 17).Q(8.6, 12.5, 6, 8).Z());
    g.add(g.pen().dot(6, 12.5), { w: W.bold, accent: true });
    if (!g.small) g.add(g.pen().M(10.2, 8).V(17).M(14.4, 8).V(17), { w: g.large ? W.hair : W.fine });
  },
  // a tunic (its neckline is its key)
  clothing(g) {
    g.add(g.pen().M(8.4, 4.6).L(3.6, 8.2).L(5.4, 11.6).L(7.6, 10.4).V(20.4).H(16.4).V(10.4).L(18.6, 11.6).L(20.4, 8.2).L(15.6, 4.6));
    g.add(g.pen().M(8.4, 4.6).Q(12, 8.8, 15.6, 4.6), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().M(7.6, 17.6).H(16.4), { w: W.fine });
  },
  // a satchel (the buckle of its flap is its key)
  leather(g) {
    g.add(g.pen().M(4.5, 10.4).H(19.5).V(20.4).H(4.5).Z());
    g.add(g.pen().M(7, 10.4).Q(12, 2, 17, 10.4), { w: W.fine });
    g.add(g.pen().M(4.5, 10.4).V(14).Q(12, 17.2, 19.5, 14).V(10.4), { w: W.fine });
    g.add(g.pen().dot(12, 15.6), { w: W.bold, accent: true });
  },
  // a joiner's chest (its lock is its key)
  woodwork(g) {
    g.add(g.pen().M(4, 11.4).H(20).V(20).H(4).Z());
    g.add(g.pen().M(4, 11.4).Q(4, 6.6, 12, 6.6).Q(20, 6.6, 20, 11.4));
    g.add(g.pen().M(10.6, 11.4).V(14.6).H(13.4).V(11.4).Z(), { fill: 'accent', stroke: false, accent: true });
    if (!g.small) g.add(g.pen().M(4, 17.2).H(20), { w: W.fine });
  },
  // a book with a quill (the quill's vane is its key)
  manuscripts(g) {
    g.add(g.pen().M(3, 17.4).L(12, 19).L(21, 17.4).V(8.6).L(12, 10.2).L(3, 8.6).Z());
    g.add(g.pen().M(12, 10.2).V(19));
    g.add(g.pen().M(14.6, 14.6).L(20.6, 2.6), { w: W.fine });
    g.add(g.pen().M(20.6, 2.6).Q(21, 6.6, 17.4, 9.4), { w: W.fine, accent: true });
    if (!g.small) g.add(g.pen().M(5, 11.6).L(9.6, 12.4).M(5, 14).L(9.6, 14.8), { w: W.hair });
  },
  // the hammer, the sword and the gear, each with a mending stitch (the stitch is its key)
  mended(g) { GOOD.tools(g); stitch(g, 18.1, 17.9); },
  refitted(g) { GOOD.arms(g); stitch(g, 5.1, 18.9); },
  serviced(g) { GOOD.engines(g); stitch(g, 18.1, 4.9); },
};
const GOOD_ALIAS = Object.assign({}, DATA.goodAliases || {});
// A good: { good (a good or a part, or an alias: a repair shop's parts are iron), culture (its accent for the key) or ink
// (a colour for the key), tier } to its elements
// (P008: an alias first, so that a form once drawn in its good's place, logs, rough, unsorted, fleece and bolts, a fish, and
// the forms of fine wares, is its good's own reviewed symbol: one symbol a good, the owner's review of P001)
function drawGood(o) {
  if (GOOD_ALIAS[o.good]) o = Object.assign({}, o, { good: GOOD_ALIAS[o.good] });
  const reviewed = DESIGNS.product(o, { W, PEN, DRESS, flatten });
  if (reviewed) return reviewed;
  const key = GOOD[o.good] ? o.good : GOOD_ALIAS[o.good], tier = o.tier || 'm';
  if (!GOOD[key] || !TIERS.includes(tier)) throw new Error('no symbol for the good ' + JSON.stringify(o));
  const els = [], g = { tier, small: tier === 's', large: tier === 'l', pen: () => pen(null), plain: () => els.forEach(e => { e.accent = false; if (e.fill === 'accent') e.fill = 'ink'; }), add: (P, more) => { if (P.d) els.push(Object.assign({ d: P.d, w: W.ink, accent: false, fill: null, stroke: true, cap: null, depth: 0 }, more || {})); } };
  GOOD[key](g);
  const D = o.culture && DRESS[o.culture];
  return { els, accent: o.ink || (D ? D.accent : null), accentDark: D ? D.accentDark : null, tier };
}
// o: { good, culture or ink, px, mode, paper } to SVG, kept once made
function good(o) {
  const px = o.px || 16, mode = o.mode || 'page', paper = o.paper === 'dark' ? 'dark' : 'light', key = ['good', o.good, o.culture || '', o.ink || '', px, mode, paper].join('|');
  if (cache.has(key)) return cache.get(key);
  let s = drawGood({ good: o.good, culture: o.culture, ink: o.ink, tier: tierOf(px) });
  if (paper === 'dark' && s.accentDark && !o.ink) s = Object.assign({}, s, { accent: s.accentDark });
  const str = svg(s, px, mode);
  cache.set(key, str);
  return str;
}

// ---------- the chains (V009) ----------
// A chain as the report shows it (tools/glyphs/spec/chains-goods.json, the report model's chains): its steps in order,
// the good won, the works that turn one good into another and the good had at the end, joined by arrows: dashed where
// the good is won from the land, plain where it passes from works to works, its head solid where the good is had at the
// end. A chain's store stands after a rule; a service chain is its buildings side by side. Every node is a symbol of its
// own at the size given, the buildings in the chain's people's dress (at the levels and the ways given, or level 1 and
// their ordinary way), the goods with their key in the people's colour.
const CHAINS = Object.fromEntries((DATA.chains || []).map(c => [c.key, c]));
// o: { chain, culture, adv (civilized where not said), levels ({ building key: level }), methods ({ building key: the
// part of its way }), good (the repair chain's: tools, arms or engines), px (24, a node's size), mode, paper } to SVG
function chain(o) {
  const C = CHAINS[o.chain], D = DRESS[o.culture];
  if (!C || !D) throw new Error('no chain symbol for ' + JSON.stringify({ chain: o.chain, culture: o.culture }));
  const px = o.px || 24, tier = tierOf(px), mode = o.mode || 'page', paper = o.paper === 'dark' ? 'dark' : 'light', adv = o.adv || 'civilized';
  const key = ['chain', o.chain, o.culture, adv, JSON.stringify(o.levels || {}), JSON.stringify(o.methods || {}), o.good || '', px, mode, paper].join('|');
  if (cache.has(key)) return cache.get(key);
  const lv = k => Math.max(1, Math.min(5, (o.levels || {})[k] || 1));
  const work = (k, fam) => drawOf({ family: fam, culture: o.culture, level: lv(k), adv, method: (o.methods || {})[k] || null, tier });
  const goodOf = gk => drawGood({ good: gk, culture: o.culture, tier });
  const nodes = [], service = !!(C.serves && C.serves.length);
  if (service) for (const sv of C.serves) nodes.push({ s: work(sv.key, sv.family), kind: 'work' });
  else C.steps.forEach((st, i) => {
    if (st.won) nodes.push({ s: goodOf(st.won), kind: 'won' });
    else if (st.work) { if (i === 0) nodes.push({ s: goodOf(st.from), kind: 'from' }); nodes.push({ s: work(st.work, st.family), kind: 'work' }); }
    else if (st.use) nodes.push({ s: goodOf(o.good && (st.or || []).includes(o.good) ? o.good : st.use), kind: 'use' });
  });
  const gap = service ? 3 : 8, placed = [], links = [];
  let x = 0, rule = null;
  nodes.forEach((nd, i) => {
    if (i && !service) links.push({ x0: x - gap + 1.2, x1: x - 1.2, kind: nodes[i - 1].kind === 'won' ? 'won' : nd.kind === 'use' ? 'made' : 'processed' });
    placed.push({ s: nd.s, x }); x += 24 + gap;
  });
  x -= gap;
  if (C.store) { rule = x + 4; placed.push({ s: work(C.store.key, C.store.family), x: x + 8 }); x += 32; }
  const accent = paper === 'dark' && D.accentDark ? D.accentDark : D.accent, A = mode === 'page' ? accent : mode === 'share' ? '#ff0000' : '#000000', I = mode === 'page' ? 'currentColor' : mode === 'share' ? '#0000ff' : '#000000';
  let defs = '', ink = '', acc = '';
  placed.forEach((p, i) => {
    const s = Object.assign({}, p.s, { accent }), B = body(s, pens(s, px, mode).one, nameOf(s) + 'n' + i), tr = `<g transform="translate(${n(p.x)} 0)">`;
    defs += B.defs; if (B.ink) ink += tr + B.ink + '</g>'; if (B.acc) acc += tr + B.acc + '</g>';
  });
  // (the arrows and the rule in the ink, in the fine pen and the hair; in the solid-only mode the solid heads alone)
  const fw = n(unitWidth(W.fine, tier, px));
  for (const L of links) {
    const head = L.kind === 'made' ? `<path d="M${n(L.x1 - 2.2)} 10.2L${n(L.x1)} 12L${n(L.x1 - 2.2)} 13.8Z" fill="${mode === 'fill' ? '#000000' : I}" stroke="none"/>` : `<path d="M${n(L.x1 - 2)} 10.4L${n(L.x1)} 12L${n(L.x1 - 2)} 13.6" stroke-width="${fw}"/>`;
    if (mode === 'fill') { if (L.kind === 'made') ink += head; continue; }
    ink += `<path d="M${n(L.x0)} 12H${n(L.kind === 'made' ? L.x1 - 2 : L.x1)}" stroke-width="${fw}"${L.kind === 'won' ? ' stroke-dasharray="1.4 1.3"' : ''}/>` + head;
  }
  if (rule != null && mode !== 'fill') ink += `<path d="M${n(rule)} 5V19" stroke-width="${n(unitWidth(W.hair, tier, px))}"/>`;
  const str = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n(x)} 24" width="${n(x * px / 24)}" height="${px}" fill="none" stroke-width="${n(unitWidth(W.ink, tier, px))}" stroke-linecap="round" stroke-linejoin="round">${defs ? `<defs>${defs}</defs>` : ''}<g stroke="${I}"${mode === 'page' ? ' opacity=".75"' : ''}>${ink}</g>${acc ? `<g stroke="${A}">${acc}</g>` : ''}</svg>`;
  cache.set(key, str);
  return str;
}

// ---------- the map's own pictures, as SVG (V009) ----------
// The report's heads show a place or a landmark as the map draws it (the owner's answer 10 of V002: 34 px within a ring,
// as the Trade window's head has it). recorder() is a canvas's 2D drawing context that keeps what is painted on it as
// SVG: the map's own drawing code (js/settlements.js, js/landmarks.js) paints into it unchanged, and the picture comes out
// in vector, with the same shapes, colours and strokes, to print. It knows what those drawings use: paths and Path2D
// (lines, curves, arcs, ellipses, rectangles), fills and strokes, alpha, dashes, joins and caps, the transform and its
// stack, and clips. Anything else it is asked to do is counted in missed, so that a check can say it was nothing.
// (f2: widths, alpha and the frame to two places; f1: the paths' points to one, a twentieth of a pixel at the head's size)
const TAU = Math.PI * 2, f2 = v => String(Math.round(v * 100) / 100), f1 = v => String(Math.round(v * 10) / 10);
// (an arc of an ellipse as cubic curves, as a canvas sweeps it: clockwise unless ccw, a whole turn at most; P(x, y) maps
// a point of the user's space where it is kept, to(cmd) takes each piece, lead(x, y) the line or move to its start)
function arcOf(cx, cy, rx, ry, rot, a0, a1, ccw, P, lead, to) {
  // (the end angle as the browser takes it: a whole turn where it asks one or more, else the way round it asks)
  let e = a1;
  if (!ccw && a1 - a0 >= TAU) e = a0 + TAU; else if (ccw && a0 - a1 >= TAU) e = a0 - TAU;
  else if (!ccw && a0 > a1) e = a0 + (TAU - ((a0 - a1) % TAU)); else if (ccw && a0 < a1) e = a0 - (TAU - ((a1 - a0) % TAU));
  const sweep = e - a0;
  const cr = Math.cos(rot), sr = Math.sin(rot), at = t => { const x = rx * Math.cos(t), y = ry * Math.sin(t); return P(cx + x * cr - y * sr, cy + x * sr + y * cr); };
  const dt = t => { const x = -rx * Math.sin(t), y = ry * Math.cos(t); return [x * cr - y * sr, x * sr + y * cr]; };
  lead(...at(a0));
  const n = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-9)), d = sweep / n, k = 4 / 3 * Math.tan(d / 4);
  for (let i = 0; i < n; i++) {
    const t1 = a0 + i * d, t2 = t1 + d, [x1, y1] = [cx + rx * Math.cos(t1) * cr - ry * Math.sin(t1) * sr, cy + rx * Math.cos(t1) * sr + ry * Math.sin(t1) * cr], [x2, y2] = [cx + rx * Math.cos(t2) * cr - ry * Math.sin(t2) * sr, cy + rx * Math.cos(t2) * sr + ry * Math.sin(t2) * cr];
    const [u1, v1] = dt(t1), [u2, v2] = dt(t2);
    to(['C', ...P(x1 + k * u1, y1 + k * v1), ...P(x2 - k * u2, y2 - k * v2), ...P(x2, y2)]);
  }
}
// (a path's commands, kept where pts maps its points: ['M', x, y], ['L', x, y], ['Q', ...], ['C', ...], ['Z'])
function pathOps(cmds, P) {
  let cur = null, start = null;
  const put = c => { cmds.push(c); if (c[0] === 'Z') cur = start; else { cur = [c[c.length - 2], c[c.length - 1]]; if (c[0] === 'M') start = cur; } };
  const lead = (x, y) => (cur ? put(['L', x, y]) : put(['M', x, y]));
  return {
    moveTo: (x, y) => put(['M', ...P(x, y)]), lineTo: (x, y) => (cur ? put(['L', ...P(x, y)]) : put(['M', ...P(x, y)])),
    quadraticCurveTo: (a, b, x, y) => { if (!cur) put(['M', ...P(a, b)]); put(['Q', ...P(a, b), ...P(x, y)]); },
    bezierCurveTo: (a, b, c, d, x, y) => { if (!cur) put(['M', ...P(a, b)]); put(['C', ...P(a, b), ...P(c, d), ...P(x, y)]); },
    arc: (x, y, r, a0, a1, ccw) => arcOf(x, y, r, r, 0, a0, a1, !!ccw, P, lead, put),
    ellipse: (x, y, rx, ry, rot, a0, a1, ccw) => arcOf(x, y, rx, ry, rot, a0, a1, !!ccw, P, lead, put),
    rect: (x, y, w, h) => { put(['M', ...P(x, y)]); put(['L', ...P(x + w, y)]); put(['L', ...P(x + w, y + h)]); put(['L', ...P(x, y + h)]); put(['Z']); put(['M', ...P(x, y)]); },
    closePath: () => { if (cur) put(['Z']); },
  };
}
// (an SVG path's d, its M, L, H, V, Q, C and Z, plain or relative, into a path's operations; what it cannot read is
// counted)
function parseD(d, ops) {
  const tk = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  let i = 0, cmd = null, x = 0, y = 0, sx = 0, sy = 0, missed = 0;
  const num = () => +tk[i++];
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
    const rel = cmd === cmd.toLowerCase() && cmd !== 'z', C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === 'M') { x = ox + num(); y = oy + num(); ops.moveTo(x, y); sx = x; sy = y; cmd = rel ? 'l' : 'L'; }
    else if (C === 'L') { x = ox + num(); y = oy + num(); ops.lineTo(x, y); }
    else if (C === 'H') { x = ox + num(); ops.lineTo(x, y); }
    else if (C === 'V') { y = oy + num(); ops.lineTo(x, y); }
    else if (C === 'Q') { const a = ox + num(), b = oy + num(); x = ox + num(); y = oy + num(); ops.quadraticCurveTo(a, b, x, y); }
    else if (C === 'C') { const a = ox + num(), b = oy + num(), c = ox + num(), e = oy + num(); x = ox + num(); y = oy + num(); ops.bezierCurveTo(a, b, c, e, x, y); }
    else if (C === 'Z') { ops.closePath(); x = sx; y = sy; }
    else { missed++; i++; }
  }
  return missed;
}
// (a Path2D the drawings build, kept in its own space and placed by the transform where it is filled, stroked or clipped.
// In the page it is the browser's own Path2D as well, so that a path a drawing keeps for later (the landmarks' engraved
// outlines) still serves the map's canvas; a path made before, of the browser's own, is read from the d it was made of.)
const NativePath = typeof Path2D !== 'undefined' ? Path2D : null, PATH_OPS = ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'arc', 'ellipse', 'rect', 'closePath'];
class RecPath extends (NativePath || Object) {
  constructor(d) {
    if (NativePath) super(d); else super();
    const c = [], rec = pathOps(c, (x, y) => [x, y]);
    Object.defineProperty(this, 'c', { value: c });
    for (const k of PATH_OPS) Object.defineProperty(this, k, { value: (...a) => { rec[k](...a); if (NativePath) NativePath.prototype[k].apply(this, a); } });
    if (d instanceof RecPath) c.push(...d.c.map(x => x.slice()));
    else if (typeof d === 'string') { this.d = d; this.missed = parseD(d, rec); }
  }
  addPath(p, m) { if (NativePath) NativePath.prototype.addPath.call(this, p, m); const k = cmdsOf(p); if (k) this.c.push(...k.map(x => x.slice())); }
}
// (the commands of a path the drawings hand over: the recorder's own, or one made from a d; null where it cannot be read)
function cmdsOf(p) {
  if (p instanceof RecPath) return p.c;
  if (p && typeof p.d === 'string') { const c = []; parseD(p.d, pathOps(c, (x, y) => [x, y])); return c; }
  return null;
}
const STATE = ['fillStyle', 'strokeStyle', 'lineWidth', 'globalAlpha', 'lineJoin', 'lineCap', 'miterLimit', 'font', 'textAlign', 'textBaseline', 'lineDashOffset', 'globalCompositeOperation', 'filter', 'shadowColor', 'shadowBlur', 'imageSmoothingEnabled', 'imageSmoothingQuality'];
function recorder() {
  let M = [1, 0, 0, 1, 0, 0], path = [], ops = null, clip = null, dash = [];
  const stack = [], els = [], clips = [], box = [Infinity, Infinity, -Infinity, -Infinity], missed = {};
  const miss = what => { missed[what] = (missed[what] || 0) + 1; };
  const P = (x, y) => [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]];
  const fresh = () => { path = []; ops = pathOps(path, P); };
  const placed = cmds => cmds.map(c => (c[0] === 'Z' ? ['Z'] : [c[0], ...c.slice(1).reduce((o, v, i, a) => (i % 2 ? o : o.concat(P(v, a[i + 1]))), [])]));
  const dOf = cmds => cmds.map(c => c[0] + c.slice(1).map(f1).join(' ')).join('');
  const scaleOf = () => Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2]));
  // (the picture's bounds: each part's, within what its clips leave of it)
  const boundsOf = (cmds, w) => { const b = [Infinity, Infinity, -Infinity, -Infinity]; for (const c of cmds) for (let i = 1; i < c.length; i += 2) { b[0] = Math.min(b[0], c[i] - w); b[1] = Math.min(b[1], c[i + 1] - w); b[2] = Math.max(b[2], c[i] + w); b[3] = Math.max(b[3], c[i + 1] + w); } return b; };
  const cut = (b, k) => (k == null ? b : [Math.max(b[0], clips[k].b[0]), Math.max(b[1], clips[k].b[1]), Math.min(b[2], clips[k].b[2]), Math.min(b[3], clips[k].b[3])]);
  const grow = (cmds, w) => { const b = cut(boundsOf(cmds, w), clip); if (b[0] > b[2] || b[1] > b[3]) return; box[0] = Math.min(box[0], b[0]); box[1] = Math.min(box[1], b[1]); box[2] = Math.max(box[2], b[2]); box[3] = Math.max(box[3], b[3]); };
  // (the path a fill, a stroke or a clip is of: the one being built, or a Path2D handed over, placed by the transform)
  const given = a => { if (!a || typeof a !== 'object') return path; const c = cmdsOf(a); if (!c) { miss('a path it cannot read'); return null; } return placed(c); };
  const colour = (v, what) => { if (typeof v === 'string') return v; miss(what + ' that is no colour'); return '#808080'; };
  fresh();
  const ctx = {
    canvas: { width: 0, height: 0 }, missed,
    fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, globalAlpha: 1, lineJoin: 'miter', lineCap: 'butt', miterLimit: 10, font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic',
    lineDashOffset: 0, globalCompositeOperation: 'source-over', filter: 'none', shadowColor: 'rgba(0, 0, 0, 0)', shadowBlur: 0, imageSmoothingEnabled: true, imageSmoothingQuality: 'low',
    beginPath: () => fresh(),
    moveTo: (x, y) => ops.moveTo(x, y), lineTo: (x, y) => ops.lineTo(x, y), quadraticCurveTo: (a, b, x, y) => ops.quadraticCurveTo(a, b, x, y), bezierCurveTo: (a, b, c, d, x, y) => ops.bezierCurveTo(a, b, c, d, x, y),
    arc: (x, y, r, a0, a1, ccw) => ops.arc(x, y, r, a0, a1, ccw), ellipse: (x, y, rx, ry, rot, a0, a1, ccw) => ops.ellipse(x, y, rx, ry, rot, a0, a1, ccw), rect: (x, y, w, h) => ops.rect(x, y, w, h), closePath: () => ops.closePath(),
    fill(a, b) {
      const cmds = given(a), rule = typeof a === 'string' ? a : b;
      if (!cmds || !cmds.length) return;
      if (ctx.globalCompositeOperation !== 'source-over') miss('composite ' + ctx.globalCompositeOperation);
      els.push({ d: dOf(cmds), fill: colour(ctx.fillStyle, 'fill'), fo: ctx.globalAlpha, rule, clip });
      grow(cmds, 0);
    },
    stroke(a) {
      const cmds = given(a);
      if (!cmds || !cmds.length) return;
      const w = ctx.lineWidth * scaleOf(), d = dOf(cmds), last = els[els.length - 1], s = { stroke: colour(ctx.strokeStyle, 'stroke'), so: ctx.globalAlpha, w, join: ctx.lineJoin, cap: ctx.lineCap, dash: dash.length ? dash.map(v => v * scaleOf()) : null };
      // (a fill and then a stroke of the same path, as the map's shapes are painted: one element)
      if (last && last.d === d && last.fill && !last.stroke && last.clip === clip) Object.assign(last, s); else els.push(Object.assign({ d, clip }, s));
      grow(cmds, w / 2);
    },
    clip(a, b) {
      const cmds = given(a) || [], rule = typeof a === 'string' ? a : b;
      clips.push({ d: dOf(cmds), rule, parent: clip, b: cut(boundsOf(cmds, 0), clip) }); clip = clips.length - 1;
    },
    fillRect(x, y, w, h) { const keep = path, k2 = ops; fresh(); ops.rect(x, y, w, h); ctx.fill(); path = keep; ops = k2; },
    strokeRect(x, y, w, h) { const keep = path, k2 = ops; fresh(); ops.rect(x, y, w, h); ctx.stroke(); path = keep; ops = k2; },
    clearRect: () => miss('clearRect'),
    save() { stack.push({ M: M.slice(), clip, dash: dash.slice(), st: Object.fromEntries(STATE.map(k => [k, ctx[k]])) }); },
    restore() { const s = stack.pop(); if (!s) return; M = s.M; clip = s.clip; dash = s.dash; Object.assign(ctx, s.st); },
    translate(x, y) { M = [M[0], M[1], M[2], M[3], M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]; },
    scale(x, y) { M = [M[0] * x, M[1] * x, M[2] * y, M[3] * y, M[4], M[5]]; },
    rotate(t) { const c = Math.cos(t), s = Math.sin(t); M = [M[0] * c + M[2] * s, M[1] * c + M[3] * s, -M[0] * s + M[2] * c, -M[1] * s + M[3] * c, M[4], M[5]]; },
    transform(a, b, c, d, e, f) { M = [M[0] * a + M[2] * b, M[1] * a + M[3] * b, M[0] * c + M[2] * d, M[1] * c + M[3] * d, M[0] * e + M[2] * f + M[4], M[1] * e + M[3] * f + M[5]]; },
    setTransform(a, b, c, d, e, f) { if (a && typeof a === 'object') M = [a.a, a.b, a.c, a.d, a.e, a.f]; else if (a === undefined) M = [1, 0, 0, 1, 0, 0]; else M = [a, b, c, d, e, f]; },
    resetTransform() { M = [1, 0, 0, 1, 0, 0]; },
    getTransform: () => ({ a: M[0], b: M[1], c: M[2], d: M[3], e: M[4], f: M[5], is2D: true }),
    setLineDash(a) { dash = Array.isArray(a) ? a.slice() : []; }, getLineDash: () => dash.slice(),
    fillText: () => miss('text'), strokeText: () => miss('text'), measureText: t => ({ width: String(t).length * 5 }),
    drawImage: () => miss('image'), createLinearGradient: () => { miss('gradient'); return { addColorStop() {} }; }, createRadialGradient: () => { miss('gradient'); return { addColorStop() {} }; }, createPattern: () => { miss('pattern'); return null; },
    isPointInPath: () => false,
    // (the picture as SVG: square, the drawing centred in it with a little room round it, px wide and high; names: the
    // clips' names' stem, so that many pictures can stand in one page)
    svg(px, title) {
      if (!els.length) return null;
      const w = box[2] - box[0], h = box[3] - box[1], side = Math.max(w, h) * 1.06 || 1, x0 = (box[0] + box[2]) / 2 - side / 2, y0 = (box[1] + box[3]) / 2 - side / 2;
      const body = els.map(e => `<path d="${e.d}"${e.fill ? ` fill="${e.fill}"${e.fo < 1 ? ` fill-opacity="${f2(e.fo)}"` : ''}${e.rule === 'evenodd' ? ' fill-rule="evenodd"' : ''}` : ' fill="none"'}${e.stroke ? ` stroke="${e.stroke}" stroke-width="${f2(e.w)}"${e.so < 1 ? ` stroke-opacity="${f2(e.so)}"` : ''}${e.join !== 'miter' ? ` stroke-linejoin="${e.join}"` : ''}${e.cap !== 'butt' ? ` stroke-linecap="${e.cap}"` : ''}${e.dash ? ` stroke-dasharray="${e.dash.map(f2).join(' ')}"` : ''}` : ''}${e.clip != null ? ` clip-path="url(#CLIP${e.clip})"` : ''}/>`).join('');
      const defs = clips.map((c, i) => `<clipPath id="CLIP${i}"${c.parent != null ? ` clip-path="url(#CLIP${c.parent})"` : ''}><path d="${c.d}"${c.rule === 'evenodd' ? ' clip-rule="evenodd"' : ''}/></clipPath>`).join('');
      const stem = 'p' + hash(defs + body).toString(36);
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f2(x0)} ${f2(y0)} ${f2(side)} ${f2(side)}"${px ? ` width="${px}" height="${px}"` : ''}>${title ? `<title>${title}</title>` : ''}${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>`.replace(/CLIP(\d+)/g, (_, i) => `${stem}-k${i}`);
    },
    count: () => els.length,
  };
  return ctx;
}
// (the map's own drawing, painted into a recorder: in the page the drawing modules are the page's; in Node a check passes
// them in (o.use). The page's Path2D is the recorder's while the drawing is painted, as the drawing is painted at once;
// a resource pack's pictures are left for the built-in drawings, as the report draws the map's own.)
function recordWith(use, paint) {
  const R = recorder(), host = use.host || (typeof window !== 'undefined' ? window : globalThis), had = host.Path2D;
  host.Path2D = RecPath;
  try { const P = use.Packs || inPage.Packs(); if (P && P.builtIn) P.builtIn(() => paint(R)); else paint(R); } finally { host.Path2D = had; }
  return R;
}
// (the page's modules are its scripts' constants, seen by name, not the window's properties)
const inPage = { Settlements: () => (typeof Settlements !== 'undefined' ? Settlements : null), Landmarks: () => (typeof Landmarks !== 'undefined' ? Landmarks : null), Themes: () => (typeof Themes !== 'undefined' ? Themes : null), Packs: () => (typeof Packs !== 'undefined' ? Packs : null) };
// A place as the map draws it: { cls, stage, style (the map's style of its people and land: cityInfo's), seed (the
// map's own place's, where it is given; 4242, the example pack's, where not), pal (the map's theme: the parchment where
// not given), px (34, the head's size), use } to SVG. The Trade window's head draws it at the same scale (placePicture).
function place(o) {
  const use = o.use || {}, S8 = use.Settlements || inPage.Settlements(), pal = o.pal || (use.Themes || inPage.Themes() || {}).parchment;
  if (!S8 || !pal) throw new Error('the map\'s settlement drawings are not loaded');
  const c = { id: 0, x: 0, y: 0, cls: o.cls, stage: o.stage, seed: o.seed || 4242, capital: !!o.capital, style: o.style || 'temperate', harbor: 'no', name: '' };
  const R = recordWith(use, R => { const k = 34 / Math.max(4, S8.radius(c)); R.scale(k, k); S8.draw(R, c, { style: c.style, harbor: null, mill: null, shift: null, blocked: () => false }, pal); });
  return { svg: R.svg(o.px === undefined ? 34 : o.px, o.title), missed: R.missed, parts: R.count() };
}
// A landmark as the map draws it: { kind, form (the place it stands in: plains, forest, the sea and so on), size, seed,
// pal, px, use } to SVG
function landmark(o) {
  const use = o.use || {}, L8 = use.Landmarks || inPage.Landmarks(), pal = o.pal || (use.Themes || inPage.Themes() || {}).parchment;
  if (!L8 || !pal) throw new Error('the map\'s landmark drawings are not loaded');
  const m = { kind: o.kind, x: 0, y: 0, seed: o.seed || 4242, size: o.size || 1 };
  const R = recordWith(use, R => L8.draw(R, m, o.form || 'plains', pal));
  return { svg: R.svg(o.px === undefined ? 34 : o.px, o.title), missed: R.missed, parts: R.count() };
}

const drawable = id => !!(FRAME[id] && EMBLEM[id]);
const api = { draw, svg, body, nameOf, segments, maskSegments, weight, flatten, unitWidth, tierOf, fieldOf, W, PEN, KIND, TIERS, DRESS, FRAME, ADV, FRAMES: Object.keys(FRAMES), EMBLEM: Object.keys(EMBLEM), WAYS, symbol, drawOf, drawable, FORM, cacheSize: () => cache.size, place, landmark, recorder, RecPath, drawGood, good, GOODS: (DATA.goods || Object.keys(GOOD)).slice(), GOOD_ALIAS, chain, CHAINS: Object.keys(CHAINS) };
return Object.assign(api, DESIGNS.createChains(api, DATA));
});
