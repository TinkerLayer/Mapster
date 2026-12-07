// The graphic report's charts (ticket V010 of the report redesign queue): pure functions of the report model's data
// (Report.model: its charts and fields, output/economy-handoffs/V001/data-contract.md), each giving its drawing as inline
// SVG (or HTML holding SVG), a text alternative and the numbers it draws as the rows of a table. The look is the design
// reference's (references/report-redesign, V002) with the owner's answers (V002/answers.md): Q5 the inks, Q7 rank badges,
// Q10 the head's symbol of 34 px in a ring of 58 px, Q14 the small rules.
//
// Print-safe from the start: no gradient, shadow, filter, blend, opacity or <pattern> anywhere in a chart; every hatching
// and every dot is drawn as the chart's own vector strokes and squares (a browser prints a pattern as a picture); a pen's
// width is written on the element itself, so that a check can read it, and no stroke is under 0.3 pt at the smallest size
// a chart is drawn (a hairline keeps its width at any size: non-scaling; the rest scale with a bar, which is never drawn
// narrower than 120 px). Meaning is carried by hatching, shape and words, never by colour alone. The inks are the style
// sheet's (ReportCharts.css): the map's paper and ink on screen, light or dark; print-safe inks in print, always light;
// black and white (.rc-mono) in greys only.
//
// Every number a chart draws is written beside its mark (data-v) and in its table rows, so that a check holds the one to
// the other. No chart names what the model does not name: a partner is named only as the model's reference names it, and
// what lies outside the report is summed as "partners outside report scope", never named or counted.
//
// Nothing here touches a page, a world or the network: the same data always gives the same strings. Glyphs (js/glyphs.js)
// draws the symbol in a head's ring (opts.glyphs, or the page's own). It runs in the page and in Node (tools/checks).
(function (root, make) {
  const RC = make(root);
  if (typeof module === 'object' && module.exports) module.exports = RC; else root.ReportCharts = RC;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
'use strict';

// ---------- words and figures (as the report and the Trade tab round them) ----------
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// (one decimal below 100, whole numbers from 100, British separators)
const num = v => (typeof v === 'number' && isFinite(v) ? (Math.abs(v) >= 100 ? Math.round(v).toLocaleString('en-GB') : (Math.round(v * 10) / 10).toLocaleString('en-GB')) : '');
const two = v => (Math.round(v * 100) / 100).toLocaleString('en-GB');
// (to d places, one to three: one as num rounds it)
const fx = (v, d) => (d > 1 ? (Math.round(v * 10 ** d) / 10 ** d).toLocaleString('en-GB', { maximumFractionDigits: d }) : num(v));
// (how many places tell a from b where one place would round them alike: two for 2.97 of 3, three for 2.997 of 3; one
// where one place tells them apart, where they are the same, and from 100)
const placesOf = (a, b) => { if (num(a) !== num(b) || a === b || !(Math.abs(b) < 100)) return 1; for (const d of [2, 3]) if (Math.round(a * 10 ** d) !== Math.round(b * 10 ** d)) return d; return 1; };
const pc = f => Math.round(Math.max(0, f) * 100) + '%';
const cap1 = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
// (a of b, to as many places as tell them apart where one place would round them alike: 2.97 of 3, 2.997 of 3, not 3 of 3)
const pair = (a, b) => { const d = placesOf(a, b); return `${fx(a, d)} of ${fx(b, d)}`; };
const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const plural = (n, one, many) => (Math.abs(n - 1) < 0.05 ? one : many);
const fin = v => (typeof v === 'number' && isFinite(v) ? v : 0);
// (a coordinate to two places, never "-0"; a number drawn, as it is)
const f2 = v => { const r = Math.round(v * 100) / 100; return String(r === 0 ? 0 : r); };
const dv = v => String(+v);
const NS = ' vector-effect="non-scaling-stroke"';

// The eleven goods, in the trade's order; a part's ink is the ink of the good it is part of (an accent only: a good is
// always named beside its mark)
const ORDER = ['food', 'timber', 'stone', 'ore', 'wool', 'iron', 'cloth', 'tools', 'arms', 'wares', 'engines'];
const PART_OF = { grain: 'food', flour: 'food', bread: 'food', catch: 'food', fish: 'food', meat: 'food', provisions: 'food', milk: 'food', cheese: 'food', logs: 'timber', boards: 'timber', rough: 'stone', blocks: 'stone', unsorted: 'ore', prepared: 'ore', fleece: 'wool', yarn: 'wool', hides: 'wool', bolts: 'cloth', clothing: 'cloth', leather: 'wares', mended: 'tools', refitted: 'arms', manuscripts: 'wares', woodwork: 'wares', serviced: 'engines' };
const inkOf = g => (ORDER.includes(g) ? g : PART_OF[g] || null);

// What a chart calls things: the app's words where given (opts.words, as MapsterChecks.reportWords gives them: goods,
// word), or opts.good, else the key itself
function wordsOf(o) {
  const W = (o && o.words) || {};
  const good = g => (W.goods && W.goods[g]) || (o && typeof o.good === 'function' ? o.good(g) : null) || String(g);
  const word = (k, v) => (v == null ? '' : (W.word && W.word[k] && W.word[k][v]) || cap1(String(v)));
  return { good, Good: g => cap1(good(g)), word };
}
// (a reference, as the model gives it: a link to its section where the page gives one (opts.link), its name in plain words
// otherwise; one left out by default is named in italics, as the plain page names it)
function refHtml(r, o) {
  const name = r && r.name != null && r.name !== '' ? r.name : 'an unnamed entry';
  const href = r && r.section && o && typeof o.link === 'function' ? o.link(r) : null;
  return href ? `<a href="${esc(href)}">${esc(name)}</a>` : `<span class="${r && r.section === false ? 'rc-out' : 'rc-plain'}">${esc(name)}</span>`;
}
const refName = r => (r && r.name != null && r.name !== '' ? r.name : 'an unnamed entry');
// (what a chart gives: its drawing, its words, its table; empty where there is nothing to draw. fmt: how each column of
// its table is written (t words, n loads, i a whole number, p a share, x an aptitude, 2 two places); th: the column that
// names its row, -1 where none does)
const FMT = {
  season: [['t', 'n', 'n', 'p'], 0], goods: [['t', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'n', 'i'], 0], hands: [['t', 'n'], 0], pips: [['i', 'i'], -1],
  partners: [['t', 't', 'n', 't', 't'], 1], outside: [['t', 't', 'n'], 1], land: [['t', '2'], 0], reserves: [['t', 'n', 'n', 'n', 'n', 't', 't'], 0], aptitudes: [['t', 'x'], 0],
  relations: [['t', 't'], 0], compare: [['i', 't', 'n', 'p'], 1], rank: [['i', 'i', 'n', 'n', 'p'], -1], head: [[], -1],
  routes: [['i', 't', 't', 'n', 't', 't'], 1],
  // (V021: the land of a nation or a province: its kinds' shares (q: a share as a pie says it), and its ratings against the map)
  pie: [['t', 'q', 't'], 0], rating: [['t', 'i', 't', '3', '3'], 0],
};
const result = (kind, html, text, head, rows, more) => Object.assign({ kind, html, text, head, rows, empty: !html, fmt: FMT[kind][0].slice(0, head.length), th: FMT[kind][1] }, more || {});
const empty = kind => result(kind, '', '', [], []);

// ---------- fills, as strokes and squares of their own (no <pattern>) ----------
// A rectangle filled as one of the report's fills (design-notes.md, "Colour never alone"): own and kept solid; inn
// (from others) hatched rising; out (sent away) hatched falling; spare (no taker) dotted; short cross-hatched in a frame;
// little (a little unmet) a dashed outline, lightly tinted; outside (outside report scope) hatched grey; the hands' land
// solid, craft hatched, keep dotted; cmp (one ink) solid; an aptitude's more solid, less hatched falling. The first
// rectangle is always the part's own box: its true width on the chart's scale.
function paint(x, y, w, h, kind, ink, step) {
  step = step || 3.2;
  const g = ' rc-g-' + (ink || 'none');
  const box = cls => `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}" class="${cls}"/>`;
  // (lines at 45 degrees across the box, each cut to it: rising from bottom left, or falling from top left)
  const hatch = (rising, gap) => { let d = ''; for (let c = x - h; c < x + w; c += gap) { const s0 = Math.max(0, x - c), s1 = Math.min(h, x + w - c); if (s1 - s0 < 0.05) continue; d += rising ? `M${f2(c + s0)} ${f2(y + h - s0)}L${f2(c + s1)} ${f2(y + h - s1)}` : `M${f2(c + s0)} ${f2(y + s0)}L${f2(c + s1)} ${f2(y + s1)}`; } return d; };
  // (dots on a grid inside it, as small squares)
  const dots = () => { let d = ''; for (let i = x + step / 2 - 0.6; i + 1.2 <= x + w + 1e-9; i += step) for (let j = y + step / 2 - 0.6; j + 1.2 <= y + h + 1e-9; j += step) d += `M${f2(i)} ${f2(j)}h1.2v1.2h-1.2z`; return d; };
  const lines = (d, cls, wd) => (d ? `<path d="${d}" class="${cls}" fill="none" stroke-width="${wd}"/>` : '');
  const sq = (d, cls) => (d ? `<path d="${d}" class="${cls}"/>` : '');
  switch (kind) {
    case 'own': case 'kept': return box('rc-fill' + g);
    case 'inn': return box('rc-tint' + g) + lines(hatch(true, step), 'rc-line' + g, 1.1);
    case 'out': return box('rc-tint' + g) + lines(hatch(false, step), 'rc-line' + g, 1.1);
    case 'spare': return box('rc-tint' + g) + sq(dots(), 'rc-dot' + g);
    // (its inner frame inset by at most a quarter of its width, so that it stays within its own true width on the scale)
    case 'short': { const i = Math.min(0.5, w / 4); return box('rc-shortbg') + lines(hatch(true, 2.4) + hatch(false, 2.4), 'rc-shortline', 1) + `<rect x="${f2(x + i)}" y="${f2(y + 0.5)}" width="${f2(Math.max(0, w - 2 * i))}" height="${f2(Math.max(0.4, h - 1))}" class="rc-shortframe" fill="none" stroke-width="1"${NS}/>`; }
    case 'little': { const i = Math.min(0.4, w / 4); return box('rc-littlebg') + `<rect x="${f2(x + i)}" y="${f2(y + 0.4)}" width="${f2(Math.max(0, w - 2 * i))}" height="${f2(Math.max(0.4, h - 0.8))}" class="rc-little" fill="none" stroke-width=".8" stroke-dasharray="2 1.5"${NS}/>`; }
    case 'outside': return box('rc-outbg') + lines(hatch(true, step), 'rc-outline', 1);
    case 'land': return box('rc-hland');
    case 'craft': return box('rc-tint rc-hcraft') + lines(hatch(true, step), 'rc-line rc-hcraft', 1.1);
    case 'keep': return box('rc-tint rc-hkeep') + sq(dots(), 'rc-dot rc-hkeep');
    case 'more': return box('rc-amore');
    case 'less': return box('rc-tint rc-aless') + lines(hatch(false, 2.6), 'rc-line rc-aless', 1.1);
    default: return box('rc-cmp');
  }
}
// The fills a goods chart may draw, and the hands' and the partners' own: what each means, for keys and checks
const FILLS = {
  own: 'solid: its own making, kept', inn: 'hatched rising: from others', out: 'hatched falling: sent away', spare: 'dotted: no taker',
  short: 'cross-hatched in a frame: short', little: 'dashed outline, lightly tinted: a little unmet', outside: 'hatched grey: partners outside report scope',
  land: 'solid: at the land', craft: 'hatched: at crafts', keep: 'dotted: running the place', cmp: 'solid', more: 'solid: more apt', less: 'hatched: less apt',
};
// (a small sample of a fill, for a key; and one with the tick that marks a need not all met at its right end)
const swatch = (kind, ink) => `<svg class="rc-sw" viewBox="0 0 16 10" width="18" height="11" aria-hidden="true">${paint(0.4, 0.4, 15.2, 9.2, kind, ink)}<rect x="0.4" y="0.4" width="15.2" height="9.2" class="rc-kframe" fill="none" stroke-width=".6"${NS}/></svg>`;
const tickSwatch = (kind, tick) => `<svg class="rc-sw" viewBox="0 0 24 14" width="27" height="16" aria-hidden="true"><rect x="0.4" y="2.4" width="23.2" height="9.2" class="rc-track" stroke-width=".6"${NS}/>${paint(0.4, 2.4, 11, 9.2, kind, 'food')}<rect x="0.4" y="2.4" width="23.2" height="9.2" class="rc-kframe" fill="none" stroke-width=".6"${NS}/><line x1="11.4" y1="0" x2="11.4" y2="14" class="rc-tick rc-tick-${tick}" stroke-width="1.6"${tick === 'little' ? ' stroke-dasharray="2.6 1.8"' : ''}${NS}/></svg>`;
const blankSwatch = () => `<svg class="rc-sw" viewBox="0 0 16 10" width="18" height="11" aria-hidden="true"><rect x="0.4" y="0.4" width="15.2" height="9.2" class="rc-track" stroke-width=".6"${NS}/></svg>`;

// ---------- a bar on a scale ----------
// parts [{ v, kind, ink, title }], of: the most of its chart. In a viewBox of 240 x h units, drawn to the width of its
// column and never under 120 px (the style sheet). exact (a goods bar): every part at its true width on the chart's one
// scale, none under 0.05 loads; other bars draw a part of 0.005 and more at least 0.6 units wide. end: a need not all met,
// a tick taller than the bar at its true end (endAt), solid where short, dashed where a little is unmet.
const BW = 240;
function bar(parts, of, label, o) {
  o = o || {};
  const H = o.h || 10, k = of > 0 ? BW / of : 0;
  let x = 0, segs = '';
  for (const p of parts) {
    const v = p.v;
    if (!(v >= (o.exact ? 0.05 : 0.005))) continue;
    const w = o.exact ? Math.min(BW - x, v * k) : Math.max(0.6, Math.min(BW - x, v * k));
    if (!(w > 0)) continue;
    segs += `<g class="rc-seg" data-k="${p.kind}" data-v="${dv(v)}">${paint(x, 0.5, w, H - 1, p.kind, p.ink)}</g>`;
    x += w;
    // (no separator after a part narrower than the separator's line, which would cover it: the checkpoint after V011, F10)
    if (x < BW - 0.3 && w > 1) segs += `<line x1="${f2(x)}" y1="0.5" x2="${f2(x)}" y2="${H - 0.5}" class="rc-sep" stroke-width="1"${NS}/>`;
  }
  const end = o.end ? `<line x1="${f2(o.endAt * k)}" y1="-3" x2="${f2(o.endAt * k)}" y2="${H + 3}" class="rc-tick rc-tick-${o.end}" stroke-width="1.6"${o.end === 'little' ? ' stroke-dasharray="2.6 1.8"' : ''}${NS} data-k="tick" data-v="${dv(o.endAt)}"/>` : '';
  return `<svg class="rc-bar" viewBox="0 0 ${BW} ${H}" width="${BW}" height="${H}" role="img" aria-label="${esc(label)}" data-of="${dv(of)}"><rect x="0.3" y="0.3" width="${BW - 0.6}" height="${H - 0.6}" class="rc-track" stroke-width=".8"${NS}/>${segs}<rect x="0.3" y="0.3" width="${BW - 0.6}" height="${H - 0.6}" class="rc-frame" fill="none" stroke-width=".8"${NS}/>${end}</svg>`;
}

// ---------- season rings ----------
// A ring of a share met (the Trade window's season at a glance), drawn round from the top; its figure in the middle and its
// words under it. tone: ok, short or hands; frac null: not needed (a dashed ring and a dash). tick: all of it met.
function ring(frac, label, sub, tone, tick) {
  const r = 24, c = 2 * Math.PI * r, f = frac == null ? 0 : Math.max(0, Math.min(1, fin(frac)));
  // (a share not met in full never shows 100%)
  const fig = frac == null ? '' : frac < 1 && Math.round(frac * 100) >= 100 ? '99%' : pc(Math.min(fin(frac), 1));
  const mid = frac == null ? '—' : tick ? '✓' : fig;
  const said = label + ': ' + sub + (frac == null || tick ? '' : ' (' + fig + ')');
  const arc = frac == null ? '' : `<circle cx="30" cy="30" r="${r}" class="rc-ringarc rc-${tone}" fill="none" stroke-width="7" stroke-dasharray="${f2(c * f)} ${f2(c)}" transform="rotate(-90 30 30)" data-k="ring" data-v="${dv(fin(frac))}"/>`;
  const track = frac == null ? `<circle cx="30" cy="30" r="${r}" class="rc-ringnone" fill="none" stroke-width="1.2" stroke-dasharray="3 3"/>` : `<circle cx="30" cy="30" r="${r}" class="rc-ringtrack" fill="none" stroke-width="7"/>`;
  return { html: `<figure class="rc-ring rc-${frac == null ? 'none' : tone}"><svg class="rc-ringsvg" viewBox="0 0 60 60" width="62" height="62" role="img" aria-label="${esc(said)}">${track}${arc}<text x="30" y="34.5" text-anchor="middle" class="rc-ringtext">${mid}</text></svg><figcaption><b>${esc(label)}</b><small>${esc(sub)}</small></figcaption></figure>`, text: said };
}
// The season at a glance (charts.season of a place, a nation, a province or the report): food and timber, each
// { need, had, met } or null where none is needed; hands { atWork, pop, share }. All it needs and its tick where less than
// 0.05 is unmet; a little unmet where no more than 0.05 and 2% of the need (as the trade counts a shortage of many places).
function season(S0, o) {
  // (nothing at all where neither food nor timber is needed and no one is counted: an entry with no place in the report, an
  // empty report; not rings that say "not needed": the checkpoint after V011, F7)
  if (!S0 || (!S0.food && !S0.timber && !(S0.hands && S0.hands.pop > 0))) return empty('season');
  const rows = [], parts = [];
  const one = (m, label) => {
    if (!m) { rows.push([label, null, null, null]); return ring(null, label, 'not needed'); }
    // (a little unmet as the goods bar has it: by the trade's own short of the row where the model gives it (under 0.05
    // loads), else by the gap)
    const gap = fin(m.need) - fin(m.had), all = gap < 0.05, little = !all && (m.short != null ? !(fin(m.short) >= 0.05) : gap <= 0.05 + 0.02 * fin(m.need));
    rows.push([label, m.need, m.had, m.met]);
    return ring(m.met, label, all ? 'all it needs' : little ? 'a little unmet' : `${pc(Math.min(fin(m.met), 0.99))} of its need`, all || little ? 'ok' : 'short', all);
  };
  // (a ring only for what the model holds: a key it leaves out (production not chosen) is no ring; null is "not needed")
  if ('food' in S0) parts.push(one(S0.food, 'Food'));
  if ('timber' in S0) parts.push(one(S0.timber, 'Timber and fuel'));
  const H = S0.hands;
  let rowFmt = null;
  if (H && H.pop > 0) {
    // (its row in the table to as many places as its ring says them)
    const d = placesOf(fin(H.atWork), fin(H.pop));
    rows.push(['Hands at work', H.pop, H.atWork, H.share]);
    if (d > 1) rowFmt = { [rows.length - 1]: ['t', String(d), String(d), 'p'] };
    parts.push(ring(H.share, 'Hands at work', pair(H.atWork, H.pop), 'hands', false));
  }
  return result('season', `<div class="rc rc-rings">${parts.map(p => p.html).join('')}</div>`, parts.map(p => p.text).join('. ') + '.', ['Ring', 'Needed, or hands', 'Had, or at work', 'Share'], rows, rowFmt ? { rowFmt } : null);
}

// ---------- the goods chart ----------
// What the parts of a goods chart are called, by what it is of
const WORDS = {
  place: { need: 'Needed', made: 'Made', own: 'its own making', inn: 'from others', kept: 'kept', out: 'sent away', outShort: 'out' },
  nation: { need: 'Needed by its places', made: 'Made', own: 'of its own', inn: 'from abroad', kept: 'kept at home', out: 'gone abroad', outShort: 'abroad' },
  province: { need: 'Needed by its places', made: 'Made', own: 'of its own', inn: 'from beyond it', kept: 'kept within', out: 'sent beyond it', outShort: 'out' },
  report: { need: 'Needed', made: 'Made', own: 'from places in the report', inn: 'from beyond the report', kept: 'kept within', out: 'sent beyond the report', outShort: 'out' },
  territory: { need: 'Needed', made: 'Made', own: 'from within the territory', inn: 'from beyond the territory', kept: 'kept within', out: 'sent beyond the territory', outShort: 'out' },
  // (a nation or a province with places of its own left out of the report completely (charts.partial): what passes between
  // them and its places in the report is neither abroad nor beyond it)
  partial: { need: 'Needed by its places in this report', made: 'Made', own: 'of its own', inn: 'from beyond its places in this report', kept: 'kept among them', out: 'sent beyond them', outShort: 'out' },
};
// The goods (charts.goods): a row a good, its need (its own making solid, from others hatched rising, short cross-hatched,
// a little unmet dashed; the tick at the need's end where 0.05 loads or more are unmet) and what it made (kept solid, sent
// away hatched falling, no taker dotted), every bar on the chart's one scale (1.02 times the longest, so that a tick at
// the end stands clear of the track's end), no part under 0.05 loads; the figures beside. opts.of: place, nation,
// province, report or territory (the words of its parts); opts.partial: of a nation or a province with places of its own
// left out completely (charts.partial); opts.parts: the trade's parts of the goods (fields.production: made, wants, got), in
// its table under the goods' own rows.
function goods(rows, o) {
  o = o || {};
  const w = wordsOf(o), wd = o.partial && (o.of === 'nation' || o.of === 'province') ? WORDS.partial : WORDS[o.of] || WORDS.place;
  const list = (rows || []).filter(r => r && (fin(r.need) >= 0.05 || fin(r.made) >= 0.05));
  if (!list.length) return empty('goods');
  const most = Math.max(0.05, ...list.map(r => Math.max(fin(r.need), fin(r.made)))) * 1.02;
  const lack = list.some(r => r.lacking != null), T = [], said = [];
  const html = list.map(r => {
    const G = w.Good(r.good), ink = inkOf(r.good), need = fin(r.need), had = fin(r.had), made = fin(r.made);
    const gap = need - had, isShort = fin(r.short) >= 0.05, little = !isShort && gap >= 0.05, littleV = little ? gap : 0;
    T.push([G, need, had, fin(r.own), fin(r.inn), fin(r.short), littleV, made, fin(r.kept), fin(r.out), fin(r.spare)].concat(lack ? [r.lacking == null ? null : r.lacking] : []));
    const nPart = (v, words) => (v >= 0.05 ? `${num(v)} ${words}` : null);
    const needSaid = need >= 0.05 ? `${num(had)} of ${num(need)} needed (${[nPart(r.own, wd.own), nPart(r.inn, wd.inn), isShort ? `short ${num(r.short)}` : little ? `a little unmet, ${num(gap)}` : null].filter(Boolean).join(', ') || 'none had'})` : 'not needed';
    const madeSaid = made >= 0.05 ? `${num(made)} made (${[nPart(r.kept, wd.kept), nPart(r.out, wd.out), nPart(r.spare, 'with no taker')].filter(Boolean).join(', ')})` : 'none made';
    said.push(`${G}: ${needSaid}; ${madeSaid}`);
    const needBar = need >= 0.05 ? bar([{ v: r.own, kind: 'own', ink }, { v: r.inn, kind: 'inn', ink }, { v: r.short, kind: 'short' }, { v: littleV, kind: 'little' }], most, `${G}: ${needSaid}`, { exact: true, end: isShort ? 'short' : little ? 'little' : null, endAt: need }) : '<span class="rc-nil">not needed</span>';
    const madeBar = made >= 0.05 ? bar([{ v: r.kept, kind: 'kept', ink }, { v: r.out, kind: 'out', ink }, { v: r.spare, kind: 'spare', ink }], most, `${G}: ${madeSaid}`, { exact: true }) : '<span class="rc-nil">—</span>';
    const needFig = need >= 0.05 ? `${num(had)} of ${num(need)}${isShort ? ` · <b>short ${num(r.short)}</b>` : little ? ' · a little unmet' : ''}` : '';
    const madeFig = made >= 0.05 ? num(made) + (fin(r.out) >= 0.05 ? ` · ${num(r.out)} ${esc(wd.outShort)}` : '') : '';
    return `<div class="rc-grow${isShort ? ' rc-isshort' : ''}"><span class="rc-gname">${dot(r.good)}${esc(G)}</span><span class="rc-gbar" data-l="${esc(wd.need)}">${needBar}</span><small class="rc-gfig">${needFig}</small><span class="rc-gbar" data-l="${esc(wd.made)}">${madeBar}</span><small class="rc-gfig">${madeFig}</small></div>`;
  }).join('');
  const key = o.key === false ? '' : `<p class="rc-key"><span>${swatch('own', 'food')}${esc(wd.own)} / ${esc(wd.kept)}</span><span>${swatch('inn', 'food')}${esc(wd.inn)}</span><span>${swatch('out', 'food')}${esc(wd.out)}</span><span>${swatch('spare', 'food')}no taker</span><span>${tickSwatch('short', 'short')}short</span><span>${tickSwatch('little', 'little')}a little unmet</span></p>`;
  // (food made counts grain cooked whole by the load; its need counts what that grain feeds: said where the two part)
  const food = (o.of || 'place') === 'place' && list.find(r => r.good === 'food' && fin(r.kept) - fin(r.own) >= 0.05);
  const note = food ? `Food made counts grain cooked whole by the load, but its need counts what that grain feeds: so it keeps ${num(food.kept)} of what it makes, yet its own making meets ${num(food.own)} of its need.` : '';
  const head = ['Good', wd.need, 'Had', cap1(wd.own), cap1(wd.inn), 'Short', 'A little unmet', wd.made, cap1(wd.kept), cap1(wd.out), 'No taker'].concat(lack ? ['Places short'] : []);
  // (the parts of the goods (grain, flour, logs and the like) as the trade reckons them, in the table only: made, needed and
  // had, a dot where it reckons no such figure; and its caption, which says what places short counts. A good that is a row of
  // the chart itself (hides, gems, dye with their switches on) is never listed again as a part: the checkpoint after V011, F8)
  const P = o.parts || null, partKeys = P ? Object.keys(Object.assign({}, P.made, P.wants, P.got)).filter(g => !ORDER.includes(g) && !(rows || []).some(r => r && r.good === g) && (fin((P.made || {})[g]) >= 0.05 || fin((P.wants || {})[g]) >= 0.05 || fin((P.got || {})[g]) >= 0.05)) : [];
  const partRows = partKeys.map(g => [w.Good(g), fin((P.wants || {})[g]), fin((P.got || {})[g]), '·', '·', '·', '·', fin((P.made || {})[g]), '·', '·', '·'].concat(lack ? ['·'] : []));
  const caption = `Exact figures, loads a season${lack ? '; places short: how many of its places go short of the good, though the whole may not' : ''}${partRows.length ? '; under the goods, their parts (grain, flour, logs and the like) as the trade reckons them: made, needed and had' : ''}`;
  return result('goods', `<div class="rc rc-goods"><div class="rc-gchart" role="group" aria-label="Goods, in loads a season"><div class="rc-ghead"><span>loads a season</span><span class="rc-gh2">${esc(wd.need)}</span><span class="rc-gh2">${esc(wd.made)}</span></div>${html}</div>${key}${note ? `<p class="rc-hint">${esc(note)}</p>` : ''}</div>`, `Goods, in loads a season. ${said.join('. ')}.${note ? ' ' + note : ''}`, head, T, { scale: most, note, caption, partRows });
}
// (a good's mark beside its name: a small disc of its ink, an accent only)
const dot = g => `<svg class="rc-gdot" viewBox="0 0 10 10" width="9" height="9" aria-hidden="true"><circle cx="5" cy="5" r="4" class="rc-fill rc-g-${inkOf(g) || 'none'}"/></svg>`;

// ---------- the hands ----------
// Where the hands are at work (charts.hands): at the land solid, at crafts hatched, running the place dotted, with no work
// the empty track; its key with the figures under it, and a line where the buildings want more hands than they have.
// opts.many: of a nation, a province or the report (running their places).
function hands(H, o) {
  o = o || {};
  if (!H || !(H.pop > 0)) return empty('hands');
  const keepWords = o.many ? 'running their places' : 'running the place';
  const parts = [{ v: fin(H.land), kind: 'land', words: 'at the land' }, { v: fin(H.craft), kind: 'craft', words: 'at crafts' }, { v: fin(H.keep), kind: 'keep', words: keepWords }];
  // (to as many places as tell at work from the hands where one would round them alike, as the ring does: 2.97 of 3, and
  // 0.03 with no work; its warning line and its table the same)
  const d = placesOf(fin(H.work), fin(H.pop)), fine = d > 1, n = v => fx(v, d), least = fine ? 0.5 / 10 ** d : 0.05;
  const all = parts.concat([{ v: fin(H.idle), kind: 'idle', words: 'with no work' }]);
  const said = all.filter(q => q.v >= least).map(q => `${n(q.v)} ${q.words}`);
  const label = `${n(H.work)} of ${n(H.pop)} hands at work${said.length ? ': ' + said.join('; ') : ''}`;
  const warn = fin(H.lack) >= 0.05 ? `Short of hands: ${num(H.lack)}; ${o.many ? `the buildings of ${H.short === 1 ? 'one place' : num(H.short || 0) + ' places'} want more than they have` : `its buildings want ${num(H.want)} and it has ${n(H.work)} at work`}.` : '';
  const key = all.filter(q => q.v >= least).map(q => `<span>${q.kind === 'idle' ? blankSwatch() : swatch(q.kind)}${esc(n(q.v) + ' ' + q.words)}</span>`).join('');
  const rows = all.map(q => [cap1(q.words), q.v]).concat([['Hands', fin(H.pop)], ['At work', fin(H.work)]]).concat(H.want != null ? [['Wanted by its buildings', fin(H.want)], ['Short of hands', fin(H.lack)]] : []);
  return result('hands', `<div class="rc rc-hands">${bar(parts, H.pop, label, { h: 12 })}<p class="rc-key">${key}</p>${warn ? `<p class="rc-warn">${esc(warn)}</p>` : ''}</div>`, label + '.' + (warn ? ' ' + warn : ''), ['Hands', 'Number'], rows, fine ? { fmt: ['t', String(d)] } : null);
}

// ---------- level pips ----------
// Five marks: as many filled as its level, outlined up to its cap (the most its kind of place may build), hatched beyond.
// what: level or stage. A level not set (a row taken over by hand) is no mark filled.
function pips(level, cap, o) {
  o = o || {};
  const what = o.what || 'level', known = cap != null && isFinite(cap), lv = level == null || !isFinite(level) ? 0 : Math.max(0, Math.min(5, Math.round(level))), cp = known ? Math.max(0, Math.min(5, Math.round(cap))) : 5;
  // (a mark beyond its cap yet within its level: outlined in rust over its hatching, never filled as a mark within the cap)
  const marks = [1, 2, 3, 4, 5].map(i => (i > cp ? paint((i - 1) * 7 + 0.4, 0.4, 5.2, 5.2, 'outside', null, 1.7) : '') + `<rect x="${f2((i - 1) * 7 + 0.4)}" y="0.4" width="5.2" height="5.2" class="${i <= lv ? (i > cp ? 'rc-pover' : 'rc-pon') : i <= cp ? 'rc-pcap' : 'rc-poff'}" stroke-width="${i <= lv ? (i > cp ? '.8' : '.6') : i <= cp ? '.7' : '.5'}"${i <= lv && i <= cp ? '' : ' fill="none"'} data-k="${i <= lv ? 'on' : i <= cp ? 'cap' : 'off'}"/>`).join('');
  // (a cap not known is not said, nor written in its table)
  const label = level == null ? `${cap1(what)} not set${known ? `, its cap ${cp}` : ''}` : `${cap1(what)} ${lv}${known ? ` of ${cp}${lv > cp ? ' (beyond its cap)' : ''}` : ''}`;
  return result('pips', `<svg class="rc-pips" viewBox="0 0 34 6" width="40" height="7" role="img" aria-label="${esc(label)}" data-lv="${lv}" data-cap="${cp}">${marks}</svg>`, label + '.', [cap1(what), 'Cap'], [[level == null ? null : lv, known ? cp : null]]);
}

// ---------- partners ----------
// Whom it trades with (charts.partners): two columns, has from and sends to, a row a partner (the most first, six at most:
// opts.max), a bar of all that goes between them in one ink on one scale, the loads, and the goods by name with their loads;
// flows under 0.05 loads are left out. What goes to and from what the report leaves out completely is one hatched row,
// "partners outside report scope", with no name and no count. No network drawing: rows only. The table holds every partner.
const FORCE = f => (f & 1 && f & 2 ? 'some as plunder, some as tribute' : f & 1 ? 'some or all as plunder' : f & 2 ? 'some or all as tribute' : '');
const FORCE_GLYPH = f => (f & 1 ? '↯ ' : '') + (f & 2 ? '⚖ ' : '');
const OUTSIDE = 'partners outside report scope';
const UNNAMED = 'places in this report of nations not in it';
function partners(P, o) {
  o = o || {};
  const w = wordsOf(o), max = o.max || 6, heads = o.heads || ['Has goods from', 'Sends goods to'];
  if (!P || !P.from || !P.to) return empty('partners');
  // (unnamed: what a nation's places have from and send to places in the report whose nation is left out completely: a row
  // of its own in one ink, as a partner's, naming nothing; not outside report scope, for those places are in it)
  const side = s => ({ partners: (P[s].partners || []).filter(e => fin(e.loads) >= 0.05), outside: P[s].outside && fin(P[s].outside.loads) >= 0.05 ? P[s].outside : null, unnamed: P[s].unnamed && fin(P[s].unnamed.loads) >= 0.05 ? P[s].unnamed : null });
  const S = { from: side('from'), to: side('to') };
  if (!S.from.partners.length && !S.to.partners.length && !S.from.outside && !S.to.outside && !S.from.unnamed && !S.to.unnamed) return empty('partners');
  const most = Math.max(0.05, ...['from', 'to'].flatMap(s => S[s].partners.map(e => fin(e.loads)).concat(S[s].outside ? [fin(S[s].outside.loads)] : [], S[s].unnamed ? [fin(S[s].unnamed.loads)] : [])));
  const goodsOf = G => Object.keys(G || {}).filter(g => fin(G[g]) >= 0.05).sort((x, y) => G[y] - G[x] || (x < y ? -1 : 1));
  const goodsSaid = G => goodsOf(G).map(g => `${w.good(g)} ${num(G[g])}`);
  const rows = [], said = [];
  const col = (s, head) => {
    const L = S[s], shown = L.partners.slice(0, max), arrow = s === 'from' ? '←' : '→', how = s === 'from' ? 'has from' : 'sends to';
    for (const e of L.partners) rows.push([how, refName(e), fin(e.loads), goodsSaid(e.goods).join(', '), e.force ? FORCE(e.force) : '']);
    if (L.unnamed) rows.push([how, UNNAMED, fin(L.unnamed.loads), goodsSaid(L.unnamed.goods).join(', '), '']);
    if (L.outside) rows.push([how, OUTSIDE, fin(L.outside.loads), goodsSaid(L.outside.goods).join(', '), '']);
    if (!shown.length && !L.outside && !L.unnamed) return `<div class="rc-pcol"><h4>${esc(head)}</h4><p class="rc-nil">none</p></div>`;
    const row = e => {
      const gs = goodsSaid(e.goods), brief = gs.slice(0, 3).join(', ') + (gs.length > 3 ? ` and ${gs.length - 3} more` : ''), name = refName(e);
      const label = `${cap1(how)} ${name}: ${num(e.loads)} loads a season${gs.length ? ': ' + gs.join(', ') : ''}${e.force ? ' (' + FORCE(e.force) + ')' : ''}`;
      said.push(label);
      return `<div class="rc-prow"><span class="rc-pname">${arrow} ${FORCE_GLYPH(e.force || 0)}${refHtml(e, o)}</span>${bar([{ v: fin(e.loads), kind: 'cmp' }], most, label)}<small class="rc-pfig">${num(e.loads)}</small><small class="rc-pg">${esc(brief)}${e.force ? ' · ' + FORCE(e.force) : ''}</small></div>`;
    };
    // (in the order they stand: the partners, how many more, then outside report scope)
    const rowsHtml = shown.map(row).join('');
    // ("in the table" said only where the tables are shown (V002 Q2): .rc-figs on a box whose tables are shown)
    const more = L.partners.length > max ? `<p class="rc-more">and ${L.partners.length - max} more<span class="rc-when-figs">, in the table</span></p>` : '';
    if (L.partners.length > max) said.push(`And ${L.partners.length - max} more ${s === 'from' ? 'it has goods from' : 'it sends goods to'}`);
    const un = L.unnamed ? (() => {
      const gs = goodsSaid(L.unnamed.goods), label = `${cap1(how)} ${UNNAMED}: ${num(L.unnamed.loads)} loads a season${gs.length ? ': ' + gs.join(', ') : ''}`;
      said.push(label);
      return `<div class="rc-prow rc-unrow"><span class="rc-pname">${arrow} ${UNNAMED}</span>${bar([{ v: fin(L.unnamed.loads), kind: 'cmp' }], most, label)}<small class="rc-pfig">${num(L.unnamed.loads)}</small><small class="rc-pg">${esc(gs.slice(0, 3).join(', ') + (gs.length > 3 ? ` and ${gs.length - 3} more` : ''))}</small></div>`;
    })() : '';
    const out = L.outside ? (() => {
      const gs = goodsSaid(L.outside.goods), label = `${cap1(how)} ${OUTSIDE}: ${num(L.outside.loads)} loads a season${gs.length ? ': ' + gs.join(', ') : ''}`;
      said.push(label);
      return `<div class="rc-prow rc-outrow"><span class="rc-pname">${arrow} ${OUTSIDE}</span>${bar([{ v: fin(L.outside.loads), kind: 'outside' }], most, label)}<small class="rc-pfig">${num(L.outside.loads)}</small><small class="rc-pg">${esc(gs.slice(0, 3).join(', ') + (gs.length > 3 ? ` and ${gs.length - 3} more` : ''))}</small></div>`;
    })() : '';
    return `<div class="rc-pcol"><h4>${esc(head)}</h4>${rowsHtml}${more}${un}${out}</div>`;
  };
  const html = `<div class="rc rc-pbox"><div class="rc-partners">${col('from', heads[0])}${col('to', heads[1])}</div></div>`;
  return result('partners', html, said.join('. ') + '.', ['How', 'With', 'Loads', 'Goods', 'Taken by force'], rows, { scale: most });
}
// The one sum of "partners outside report scope" (the bundle's rule: one function for every chart that says it): since
// V011 the report's own (Report.outsideScope in js/report.js, beside the one rule that decides what is outside, partyOf),
// which this hands on: what the report's places have from and send to entries omitted completely, from the places' own rows
// (charts.partners.*.outside of every settlement section), each flow once, by good. Not totals.outside (T043), which counts
// some flows twice. opts.report: the Report API where it is not the page's (a module loaded on its own)
function outsideScope(sections, o) {
  const R = (o && o.report) || (typeof Report !== 'undefined' ? Report : root && root.Report) || null;
  if (!R || typeof R.outsideScope !== 'function') throw new Error('partners outside report scope: the report\'s own sum (Report.outsideScope, js/report.js) is not loaded');
  return R.outsideScope(sections);
}
// The panel of partners outside report scope (the totals with entries omitted completely): by good, each side a
// comparison of its goods in the hatched grey of outside, naming and counting nothing
function outside(sections, o) {
  o = o || {};
  const w = wordsOf(o), X = outsideScope(sections, o), rows = [], said = [];
  const sides = [['from', 'Has from partners outside report scope'], ['to', 'Sends to partners outside report scope']];
  const all = sides.flatMap(([s]) => Object.keys(X[s].goods).filter(g => X[s].goods[g] >= 0.05).map(g => X[s].goods[g]));
  if (!all.length) return empty('outside');
  const most = Math.max(0.05, ...all);
  const html = sides.map(([s, head]) => {
    const gs = Object.keys(X[s].goods).filter(g => X[s].goods[g] >= 0.05).sort((a, b) => X[s].goods[b] - X[s].goods[a] || (a < b ? -1 : 1));
    if (!gs.length) return '';
    for (const g of gs) rows.push([s === 'from' ? 'has from' : 'sends to', w.Good(g), X[s].goods[g]]);
    said.push(`${head}: ${gs.map(g => `${w.good(g)} ${num(X[s].goods[g])}`).join(', ')}`);
    return `<div class="rc-pcol"><h4>${esc(head)}</h4>${gs.map(g => `<div class="rc-prow"><span class="rc-pname">${dot(g)}${esc(w.Good(g))}</span>${bar([{ v: X[s].goods[g], kind: 'outside' }], most, `${w.Good(g)}: ${num(X[s].goods[g])} loads a season`)}<small class="rc-pfig">${num(X[s].goods[g])}</small></div>`).join('')}</div>`;
  }).join('');
  return result('outside', `<div class="rc rc-pbox"><div class="rc-partners">${html}</div></div>`, said.join('. ') + '.', ['How', 'Good', 'Loads'], rows, { sum: X, scale: most });
}

// ---------- the land ----------
// The land within a place's reach, of each sort (fields.terrain.land): a bar each, a tick at 1 (all of its reach of that
// sort, of middling riches); deep soil or a rich lode goes beyond
function land(T, o) {
  o = o || {};
  const w = wordsOf(o), L = T && T.land ? T.land : T && !('land' in T) ? T : null;
  const keys = L ? Object.keys(L).filter(k => fin(L[k]) >= 0.005) : [];
  if (!keys.length) return empty('land');
  const most = Math.max(1.2, ...keys.map(k => fin(L[k]))), x = BW / most, rows = [], said = [];
  const html = keys.map(k => {
    const v = fin(L[k]), name = w.word('land', k);
    rows.push([name, v]); said.push(`${name} ${two(v)}`);
    return `<div class="rc-lrow"><span>${esc(name)}</span><svg class="rc-bar" viewBox="0 0 ${BW} 8" width="${BW}" height="8" role="img" aria-label="${esc(name)}: ${two(v)}" data-of="${dv(most)}"><rect x="0.3" y="0.3" width="239.4" height="7.4" class="rc-track" stroke-width=".8"${NS}/><g class="rc-seg" data-k="reach" data-v="${dv(v)}"><rect x="0" y="1" width="${f2(Math.min(BW, v * x))}" height="6" class="rc-lfill"/></g><line x1="${f2(x)}" y1="-1" x2="${f2(x)}" y2="9" class="rc-mark" stroke-width=".8"${NS}/></svg><small>${two(v)}</small></div>`;
  }).join('');
  const hint = '1 is all of its reach of that sort, of middling riches (the mark); deep soil or a rich lode goes beyond.';
  return result('land', `<div class="rc rc-land">${html}<p class="rc-hint">${hint}</p></div>`, `Land within its reach: ${said.join(', ')}. ${hint}`, ['Land', 'Within reach'], rows, { scale: most });
}

// ---------- the land of a nation or a province (V021) ----------
// (the words' widths, as the flowcharts measure them (js/report.js, FLOW_CH and FLOW_ADV: Segoe UI as Edge sets it, each character's
// advance at 100 px, regular and semibold, measured in headless Edge at B28's close; a character not in the list as wide as a capital,
// and every width four in a hundred wider, for a font that stands in for it). The same tables: run-charts.cjs holds them to report.js's)
const TEXT_CH = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~’·—×‘é';
const TEXT_ADV = {
  400: [27.4, 28.4, 39.2, 59.1, 53.9, 81.8, 80, 23, 30.2, 30.2, 41.7, 68.4, 21.7, 40, 21.7, 39, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 21.7, 21.7, 68.4, 68.4, 68.4, 44.8, 95.5, 64.5, 57.3, 61.9, 70.1, 50.6, 48.8, 68.6, 71, 26.6, 35.7, 59.5, 47.1, 89.8, 74.8, 75.4, 56, 75.4, 59.8, 51.7, 43.6, 68.7, 62.1, 93.4, 59, 55.3, 57, 30.2, 37.9, 30.2, 68.4, 41.5, 26.8, 50.9, 58.8, 46.2, 58.9, 52.3, 31.3, 58.9, 56.6, 24.2, 24.2, 49.7, 24.2, 86.1, 56.6, 58.6, 58.8, 58.9, 34.8, 42.4, 33.9, 56.6, 47.9, 72.3, 45.9, 48.4, 45.2, 30.2, 23.9, 30.2, 68.4, 22.9, 21.7, 100, 68.4, 22.9, 52.3],
  600: [27.5, 30.4, 43.8, 59.1, 55.5, 84, 71.5, 25.8, 33.2, 33.2, 43.4, 69.4, 24.1, 40.2, 24.1, 41.4, 55.5, 55.5, 55.5, 55.5, 55.5, 55.5, 55.5, 53.6, 55.5, 55.5, 24.1, 24.1, 69.4, 69.4, 69.4, 44.4, 95.5, 67.1, 60.4, 62.1, 71.7, 51.8, 50.3, 69.7, 73.5, 29.2, 39.6, 61.1, 48.9, 92.4, 76.7, 75.6, 58.5, 75.6, 62.3, 54.4, 47.2, 70.3, 64.2, 96.6, 61.9, 57.7, 58.7, 33.2, 40.5, 33.2, 69.4, 41.5, 28.9, 52.2, 58.7, 45.8, 59, 51.9, 35.3, 59, 58.2, 26.1, 26.1, 52.5, 26.1, 88.6, 58.3, 56.9, 58.7, 59, 39.8, 43.1, 37.5, 58.3, 50.7, 75.6, 50.1, 50.8, 46.4, 33.2, 27.8, 33.2, 69.4, 25.6, 24.1, 100, 69.4, 25.6, 51.9],
};
const textW = (t, size, bold) => { const A = TEXT_ADV[bold ? 600 : 400]; let s = 0; for (const ch of String(t)) { const i = TEXT_CH.indexOf(ch); s += i >= 0 ? A[i] : 72; } return s * size / 100 * 1.04; };
// (each kind of land a muted ink of its own, print-safe, as the goods' ([light, light tint, dark, dark tint]); other the neutral one)
const LAND_INK = {
  plains: ['#857a2c', '#efeacb', '#d3c46c', '#3a3517'], forest: ['#4c7a30', '#dde9d0', '#93c06a', '#22341a'], pines: ['#2f5e47', '#d4e4dc', '#76b394', '#1a3127'],
  mountains: ['#6c6357', '#e5e1db', '#b9ae9f', '#33302b'], hills: ['#95692f', '#efe1cc', '#d6a560', '#41301b'], desert: ['#a06f20', '#f4e5c8', '#e3b45c', '#45321a'],
  swamp: ['#4b7065', '#d8e6e1', '#8fb8ab', '#1f332d'], jungle: ['#2d6b2a', '#d5e8d3', '#7cc272', '#183418'], tundra: ['#5b7385', '#e0e8ee', '#a8bfd1', '#28333c'],
  glacier: ['#3c7795', '#dbe9f2', '#8ec4e1', '#1b3542'], mushroom: ['#85587f', '#ecdee9', '#cf9fc8', '#3b2738'], blessed: ['#8d6f17', '#f2e8c6', '#e0c15a', '#3f3212'],
  cursed: ['#5d3b6b', '#e5dbe9', '#b48ac4', '#2c1d33'], ashlands: ['#8e3b2b', '#f1dcd6', '#e0806b', '#3f1f19'], other: ['#6f6150', '#ece5d6', '#b9ab92', '#352e25'],
};
const landVars = mode => Object.keys(LAND_INK).map(k => { const [l, lt, d, dt] = LAND_INK[k]; return mode === 'dark' ? `--rc-w-${k}:${d};--rc-wt-${k}:${dt};--rc-wf-${k}:initial;` : mode === 'mono' ? `--rc-w-${k}:#333;--rc-wt-${k}:#fff;--rc-wf-${k}:#555;` : `--rc-w-${k}:${l};--rc-wt-${k}:${lt};--rc-wf-${k}:initial;`; }).join('');
// (a wedge's fill by its place in the pie, the largest first: solid, then on its tint hatched rising, dotted, hatched falling, lined across,
// cross-hatched, lined upright, a grid; then the same seven wide (-w: twice the step, the dots larger); other last, its tint alone. So in
// black and white, greys only, each wedge is told from the others by its fill (fifteen fills, for the fourteen kinds of land there are),
// and its swatch in a key is its wedge's)
const PIE_FILLS = ['solid', 'rise', 'dots', 'fall', 'horiz', 'cross', 'vert', 'grid', 'rise-w', 'dots-w', 'fall-w', 'horiz-w', 'cross-w', 'vert-w', 'grid-w'];
// (the pie: its radius; the gap from its rim to a name; a name's leader, from the rim; the names' size; the most a pie with its names may
// be wide; how far apart two names must stand; the hatching's step (along x + y, as the bars'), the lines' and the dots' steps)
const PIE = { r: 48, pad: 3, gap: 7, tick: [1, 4], font: 11.5, maxW: 330, apart: 2, hatch: 4.6, line: 3.6, dot: 3.6 };
const deg = a => Math.round(a * 180 / Math.PI * 100) / 100;
// (a region's fill, as the chart's own strokes and squares, cut to the region here: every line split where it crosses the region's
// edge and each piece kept whose middle lies inside it; a dot kept where its four corners do. region: { box: [x0, y0, x1, y1],
// inside(x, y), cuts(ax, ay, bx, by): where along a segment (0 to 1) it crosses the region's edge })
function fillIn(region, fill, ink) {
  const [bx0, by0, bx1, by1] = region.box, k = ' rc-w-' + ink, segs = [], sq = [];
  const cut = (ax, ay, bx, by) => {
    const ts = [0, 1].concat(region.cuts(ax, ay, bx, by).filter(t => t > 1e-9 && t < 1 - 1e-9)).sort((a, b) => a - b);
    let open = null;
    for (let i = 0; i + 1 < ts.length; i++) {
      const t0 = ts[i], t1 = ts[i + 1];
      if (t1 - t0 < 1e-9) continue;
      const tm = (t0 + t1) / 2, inn = region.inside(ax + (bx - ax) * tm, ay + (by - ay) * tm);
      if (inn && open == null) open = t0;
      if (!inn && open != null) { segs.push([open, t0, ax, ay, bx, by]); open = null; }
    }
    if (open != null) segs.push([open, 1, ax, ay, bx, by]);
  };
  const [f, wide] = String(fill).split('-'), m = wide ? 2 : 1, H = PIE.hatch * m, S = PIE.line * m, D = wide ? PIE.dot * 5 / 3 : PIE.dot, Q = wide ? 2 : 1.2;
  if (f === 'rise' || f === 'cross') for (let c = bx0 + by0 + H / 2; c < bx1 + by1; c += H) { const xa = Math.max(bx0, c - by1), xb = Math.min(bx1, c - by0); if (xb - xa > 0.05) cut(xa, c - xa, xb, c - xb); }
  if (f === 'fall' || f === 'cross') for (let c = bx0 - by1 + H / 2; c < bx1 - by0; c += H) { const xa = Math.max(bx0, c + by0), xb = Math.min(bx1, c + by1); if (xb - xa > 0.05) cut(xa, xa - c, xb, xb - c); }
  if (f === 'horiz' || f === 'grid') for (let y = by0 + S / 2; y < by1; y += S) cut(bx0, y, bx1, y);
  if (f === 'vert' || f === 'grid') for (let x = bx0 + S / 2; x < bx1; x += S) cut(x, by0, x, by1);
  if (f === 'dots') for (let x = bx0 + D / 2 - Q / 2; x + Q <= bx1 + 1e-9; x += D) for (let y = by0 + D / 2 - Q / 2; y + Q <= by1 + 1e-9; y += D) if (region.inside(x, y) && region.inside(x + Q, y) && region.inside(x, y + Q) && region.inside(x + Q, y + Q)) sq.push(`M${f2(x)} ${f2(y)}h${Q}v${Q}h-${Q}z`);
  const d = segs.filter(([t0, t1, ax, ay, bx, by]) => Math.hypot((bx - ax) * (t1 - t0), (by - ay) * (t1 - t0)) >= 0.3).map(([t0, t1, ax, ay, bx, by]) => `M${f2(ax + (bx - ax) * t0)} ${f2(ay + (by - ay) * t0)}L${f2(ax + (bx - ax) * t1)} ${f2(ay + (by - ay) * t1)}`).join('');
  return (d ? `<path d="${d}" class="rc-wl${k}" fill="none" stroke-width="${f === 'rise' || f === 'fall' || f === 'cross' ? 1.1 : 1}"/>` : '') + (sq.length ? `<path d="${sq.join('')}" class="rc-wd${k}"/>` : '');
}
// (a wedge of the pie, from a0 to a1 (radians, clockwise from the top), as a region; and a key's swatch, a box)
function sector(cx, cy, R, a0, a1) {
  const full = a1 - a0 >= 2 * Math.PI - 1e-9, span = a1 - a0, TAU = 2 * Math.PI;
  const inAngle = (x, y) => { if (full) return true; let t = Math.atan2(x - cx, cy - y) - a0; t = ((t % TAU) + TAU) % TAU; return t <= span + 1e-9 || t >= TAU - 1e-9; };
  return {
    box: [cx - R, cy - R, cx + R, cy + R],
    inside: (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= R * R + 1e-6 && inAngle(x, y),
    cuts: (ax, ay, bx, by) => {
      const out = [], dx = bx - ax, dy = by - ay, fx0 = ax - cx, fy0 = ay - cy, A = dx * dx + dy * dy, B = 2 * (fx0 * dx + fy0 * dy), C = fx0 * fx0 + fy0 * fy0 - R * R, D = B * B - 4 * A * C;
      if (A > 0 && D >= 0) out.push((-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A));
      // (the two edges from the centre: where the segment meets each, within the rim)
      if (!full) for (const a of [a0, a1]) { const ux = Math.sin(a), uy = -Math.cos(a), den = dx * uy - dy * ux; if (Math.abs(den) < 1e-12) continue; const t = ((cx - ax) * uy - (cy - ay) * ux) / den, s = ((cx - ax) * dy - (cy - ay) * dx) / den; if (s >= -1e-9 && s <= R + 1e-9) out.push(t); }
      return out;
    },
  };
}
const boxRegion = (x0, y0, x1, y1) => ({ box: [x0, y0, x1, y1], inside: (x, y) => x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9, cuts: (ax, ay, bx, by) => { const o = []; for (const [p, q, v] of [[ax, bx, x0], [ax, bx, x1], [ay, by, y0], [ay, by, y1]]) if (Math.abs(q - p) > 1e-12) o.push((v - p) / (q - p)); return o; } });
// (a wedge's or a swatch's whole fill: its tint, or its ink where solid, under its strokes and squares)
const wedgeFill = (path, region, fill, ink) => (fill === 'solid' ? path(`rc-wf rc-w-${ink}`) : path(`rc-wt rc-w-${ink}`) + (fill === 'blank' ? '' : fillIn(region, fill, ink)));
const pieSwatch = (fill, ink) => `<svg class="rc-sw" data-fill="${fill}" viewBox="0 0 16 10" width="18" height="11" aria-hidden="true">${wedgeFill(cls => `<rect x="0.4" y="0.4" width="15.2" height="9.2" class="${cls}"/>`, boxRegion(0.4, 0.4, 15.6, 9.6), fill, ink)}<rect x="0.4" y="0.4" width="15.2" height="9.2" class="rc-kframe" fill="none" stroke-width=".6"${NS}/></svg>`;
// (a share as a pie says it: whole percentages, under 1% for less than half of one, never 100% for less than all)
const pcOf = v => (v > 0 && v < 0.005 ? 'under 1%' : v < 1 && Math.round(v * 100) >= 100 ? '99%' : pc(v));
const listWords = w => (w.length < 2 ? w.join('') : w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1]);
// Its land by kind, as a pie (charts.land.kinds, each { key, name, share }): a wedge a kind of 5% of its land and more (Q14), the largest
// first, clockwise from the top; the kinds under 5% together as other, last (named under the pie); each wedge in its kind's ink and the
// fill of its place (PIE_FILLS), its hatching cut to it. Every wedge named with its share at its rim, a short leader to it; or, where
// those names would run into one another or past the most a pie may be wide (measured by the font's advances), in a key beside the pie,
// in the wedges' order, each with its wedge's swatch
function pie(L, o) {
  o = o || {};
  const kinds = L && Array.isArray(L.kinds) ? L.kinds.filter(k => k && fin(k.share) > 0) : [];
  if (!kinds.length) return empty('pie');
  const order = kinds.map((k, i) => [k, i]).sort((a, b) => b[0].share - a[0].share || a[1] - b[1]).map(q => q[0]);
  const big = order.filter(k => k.share >= 0.05), small = order.filter(k => k.share < 0.05);
  const W = big.map((k, i) => ({ key: k.key, ink: LAND_INK[k.key] ? k.key : 'other', name: cap1(String(k.name || k.key)), word: String(k.name || k.key), share: k.share, fill: PIE_FILLS[i % PIE_FILLS.length] }));
  if (small.length) W.push({ key: 'other', ink: 'other', name: 'Other', word: 'other kinds', share: small.reduce((a, k) => a + k.share, 0), fill: 'blank' });
  const total = W.reduce((a, w) => a + w.share, 0), TAU = 2 * Math.PI, R = PIE.r, F = PIE.font, h = F * 1.17;
  let run = 0;
  for (const w of W) { w.a0 = run / total * TAU; run += w.share; w.a1 = run / total * TAU; w.mid = (w.a0 + w.a1) / 2; w.pc = W.length === 1 ? '100%' : pcOf(w.share); }
  // (each name's box beside its wedge, the pie's centre at 0 0: from a point gap beyond the rim at the wedge's middle, outwards; where
  // it would run into a name placed before it (clockwise), moved up or down away from it, along the side it stands on (down on the right
  // and at the foot, up on the left and at the top), at most twice its height, its leader then running from the rim to it)
  const labs = W.map(w => {
    const s = Math.sin(w.mid), c = Math.cos(w.mid), qx = (R + PIE.gap) * s, qy = -(R + PIE.gap) * c, tw = textW(w.name + ' ', F, false) + textW(w.pc, F, true);
    const anchor = s > 0.2 ? 'start' : s < -0.2 ? 'end' : 'middle', x0 = anchor === 'start' ? qx : anchor === 'end' ? qx - tw : qx - tw / 2;
    const y0 = c > 0.2 ? qy - h : c < -0.2 ? qy : qy - h / 2;
    return { w, x0, x1: x0 + tw, y0, y1: y0 + h, qx, anchor, s, c, dy: 0, way: c > 0.5 ? -1 : c < -0.5 ? 1 : s > 0 ? 1 : -1 };
  });
  const near = (a, b) => a.x0 < b.x1 + PIE.apart && b.x0 < a.x1 + PIE.apart && a.y0 < b.y1 + PIE.apart && b.y0 < a.y1 + PIE.apart;
  const onDisc = b => { const nx = Math.max(b.x0, Math.min(0, b.x1)), ny = Math.max(b.y0, Math.min(0, b.y1)); return nx * nx + ny * ny < (R + PIE.tick[1] + 1) ** 2; };
  let fits = true;
  labs.forEach((b, i) => {
    for (let n = 0; n < 8 && fits; n++) {
      const hit = labs.slice(0, i).find(a => near(a, b));
      if (!hit) break;
      const by = b.way > 0 ? hit.y1 + PIE.apart - b.y0 + 0.01 : hit.y0 - PIE.apart - b.y1 - 0.01;
      b.y0 += by; b.y1 += by; b.dy += by;
      if (Math.abs(b.dy) > 2 * h) fits = false;
    }
    b.base = b.y1 - F * 0.24;
    // (its leader: from the rim at its wedge's middle to the nearest point of its box, a pixel and a half short of it)
    const ax = b.anchor === 'start' ? b.x0 - 1.5 : b.anchor === 'end' ? b.x1 + 1.5 : (b.x0 + b.x1) / 2, ay = b.anchor === 'middle' ? (b.c > 0 ? b.y1 + 1.5 : b.y0 - 1.5) : (b.y0 + b.y1) / 2;
    b.lead = [(R + PIE.tick[0]) * b.s, -(R + PIE.tick[0]) * b.c, ax, ay];
  });
  // (a leader may not cross the pie nor another name)
  const segNear = ([x1, y1, x2, y2]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x1 + t * dx, y1 + t * dy); };
  const crosses = (L, b) => { for (let k = 0; k <= 20; k++) { const x = L[0] + (L[2] - L[0]) * k / 20, y = L[1] + (L[3] - L[1]) * k / 20; if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) return true; } return false; };
  const ext = { x0: Math.min(-R, ...labs.map(b => b.x0)), x1: Math.max(R, ...labs.map(b => b.x1)), y0: Math.min(-R, ...labs.map(b => b.y0)), y1: Math.max(R, ...labs.map(b => b.y1)) };
  const named = fits && !labs.some((a, i) => onDisc(a) || segNear(a.lead) < R + 0.5 || labs.some((b, j) => j !== i && ((j > i && near(a, b)) || crosses(a.lead, b)))) && ext.x1 - ext.x0 + 2 * PIE.pad <= PIE.maxW;
  // (the drawing: the centre where the names, or the pie alone, leave it)
  const ox = named ? PIE.pad - ext.x0 : PIE.pad + R, oy = named ? PIE.pad - ext.y0 : PIE.pad + R, VW = named ? ext.x1 - ext.x0 + 2 * PIE.pad : 2 * (R + PIE.pad), VH = named ? ext.y1 - ext.y0 + 2 * PIE.pad : 2 * (R + PIE.pad);
  const P = a => [ox + R * Math.sin(a), oy - R * Math.cos(a)];
  const wedges = W.map(w => {
    const full = w.a1 - w.a0 >= TAU - 1e-9, [x0, y0] = P(w.a0), [x1, y1] = P(w.a1);
    const d = full ? `M${f2(ox)} ${f2(oy - R)}A${R} ${R} 0 1 1 ${f2(ox)} ${f2(oy + R)}A${R} ${R} 0 1 1 ${f2(ox)} ${f2(oy - R)}Z` : `M${f2(ox)} ${f2(oy)}L${f2(x0)} ${f2(y0)}A${R} ${R} 0 ${w.a1 - w.a0 > Math.PI ? 1 : 0} 1 ${f2(x1)} ${f2(y1)}Z`;
    return `<g class="rc-wedge" data-k="wedge" data-v="${dv(w.share)}" data-key="${esc(w.key)}" data-fill="${w.fill}" data-a0="${deg(w.a0)}" data-a1="${deg(w.a1)}">${wedgeFill(cls => `<path d="${d}" class="${cls}"/>`, sector(ox, oy, R, w.a0, w.a1), w.fill, w.ink)}</g>`;
  }).join('');
  const seps = W.length > 1 ? W.map(w => { const [x, y] = P(w.a0); return `<line x1="${f2(ox)}" y1="${f2(oy)}" x2="${f2(x)}" y2="${f2(y)}" class="rc-wsep" stroke-width=".8"${NS}/>`; }).join('') : '';
  const ring = `<circle cx="${f2(ox)}" cy="${f2(oy)}" r="${R}" class="rc-wring" fill="none" stroke-width=".8"${NS}/>`;
  const ticks = named ? labs.map(b => `<line x1="${f2(ox + b.lead[0])}" y1="${f2(oy + b.lead[1])}" x2="${f2(ox + b.lead[2])}" y2="${f2(oy + b.lead[3])}" class="rc-wtick" stroke-width=".8"${NS}/>`).join('') : '';
  const names = named ? labs.map(b => `<text x="${f2(ox + b.qx)}" y="${f2(oy + b.base)}" text-anchor="${b.anchor}" class="rc-wlab" data-key="${esc(b.w.key)}">${esc(b.w.name)} <tspan class="rc-wpc">${esc(b.w.pc)}</tspan></text>`).join('') : '';
  const said = W.map(w => `${w.word} ${w.pc}`);
  const otherWords = small.length ? `Other: ${listWords(small.map(k => String(k.name || k.key)))}, ${small.length === 1 ? 'under' : 'each under'} 5% of its land.` : '';
  const text = `Its land by kind, of its whole territory: ${listWords(said)}.${otherWords ? ' ' + otherWords : ''}`;
  const svg = `<svg class="rc-pie" viewBox="0 0 ${f2(VW)} ${f2(VH)}" width="${f2(VW)}" height="${f2(VH)}" role="img" aria-label="${esc(text)}" data-r="${R}" data-cx="${f2(ox)}" data-cy="${f2(oy)}" data-named="${named ? 1 : 0}">${wedges}${seps}${ring}${ticks}${names}</svg>`;
  const key = named ? '' : `<ul class="rc-wkey">${W.map(w => `<li data-key="${esc(w.key)}">${pieSwatch(w.fill, w.ink)}<span>${esc(w.name)}</span> <b>${esc(w.pc)}</b></li>`).join('')}</ul>`;
  const rows = order.map(k => [cap1(String(k.name || k.key)), k.share, k.share >= 0.05 ? 'a wedge' : 'with other']);
  return result('pie', `<div class="rc rc-piew${named ? '' : ' rc-pkey'}">${svg}${key}</div>${otherWords ? `<p class="rc rc-hint rc-pother">${esc(otherWords)}</p>` : ''}`, text, ['Kind of land', 'Share of its land', 'In the pie'], rows, { wedges: W.map(w => ({ key: w.key, name: w.name, share: w.share, fill: w.fill, a0: w.a0, a1: w.a1 })), named });
}
// (a rating against the whole map: its figure where the map's average is 100, and its word: under 70 far below, 70 to 89 below, 90 to 110
// about, 111 to 140 above, over 140 far above the map's average; none where the map has none of it anywhere)
const RATE_WORDS = [[70, 'far below'], [90, 'below'], [111, 'about'], [141, 'above'], [Infinity, 'far above']];
const rateOf = q => (q && fin(q.map) > 0 ? Math.round(100 * fin(q.mean) / q.map) : null);
const rateWord = f => (f == null ? null : RATE_WORDS.find(([to]) => f < to)[1]);
const RATES = [['ore', 'Ore richness', 'ore its mines can win', 'rc-fill rc-g-ore'], ['fert', 'Fertility', 'how fertile its soil is for fields', 'rc-hland']];
// Its ore and its soil against the whole map's (charts.land.ore, .fert: { mean, map }): each its figure where the map's average is 100,
// a short bar on one scale for both (to 200, or beyond the larger), the map's average marked at 100, and its word
function rating(L, o) {
  o = o || {};
  const qs = L ? RATES.filter(([k]) => L[k] && isFinite(L[k].mean) && isFinite(L[k].map)) : [];
  if (!qs.length) return empty('rating');
  const figs = qs.map(([k]) => rateOf(L[k])), top = Math.max(200, ...figs.filter(f => f != null).map(f => f * 1.05)), x = BW / top, rows = [], said = [];
  const html = qs.map(([k, name, what, cls], i) => {
    const q = L[k], f = figs[i], wd = rateWord(f);
    rows.push([name, f, f == null ? 'none of it anywhere on the map' : wd + ' the map’s average', fin(q.mean), fin(q.map)]);
    if (f == null) { said.push(`${name.toLowerCase()}: none of it anywhere on the map`); return `<div class="rc-qrow" data-q="${k}"><span class="rc-qname">${esc(name)}</span><small class="rc-qw rc-qnone">None of it anywhere on the map to set it against</small></div>`; }
    said.push(`${name.toLowerCase()} ${f}, ${wd} the map’s average`);
    const seg = f > 0 ? `<g class="rc-seg" data-k="rate" data-v="${dv(f)}"><rect x="0" y="1" width="${f2(Math.max(0.6, Math.min(BW, f * x)))}" height="6" class="${cls}"/></g>` : '';
    // (the mark of the map's average on a band of the sheet's own colour, so that it shows where the bar runs past it)
    return `<div class="rc-qrow" data-q="${k}"><span class="rc-qname">${esc(name)}</span><svg class="rc-bar" viewBox="0 0 ${BW} 8" width="${BW}" height="8" role="img" aria-label="${esc(name)}: ${f}, ${wd} the map’s average (100)" data-of="${dv(top)}"><rect x="0.3" y="0.3" width="239.4" height="7.4" class="rc-track" stroke-width=".8"${NS}/>${seg}<line x1="${f2(100 * x)}" y1="-2" x2="${f2(100 * x)}" y2="10" class="rc-sep" stroke-width="2.6"${NS}/><line x1="${f2(100 * x)}" y1="-2" x2="${f2(100 * x)}" y2="10" class="rc-mark" stroke-width="1"${NS} data-k="avg" data-v="100"/></svg><b class="rc-qfig">${f}</b><small class="rc-qw">${esc(wd)} the map’s average</small></div>`;
  }).join('');
  const hint = 'The mark is the whole map’s average (100), taken over all its land, as its mines and its fields work it.';
  return result('rating', `<div class="rc rc-rate">${html}<p class="rc-hint">${hint}</p></div>`, `Against the whole map, where its average is 100: ${said.join('; ')}. ${hint}`, ['Of its land', 'Against the map (its average 100)', 'In words', 'Its mean', 'The map’s mean'], rows, { scale: top });
}

// ---------- reserve ideals ----------
// Reserve ideals (fields.reserves): of each good it uses, its people's ideal in seasons (a mark) and the room its stores
// have towards it (an outline, never filled: an ideal and a capacity, never a stock; nothing is stored and no season passes)
const OUTLOOK = { short: 'short now', imports: 'constrained by imports', own: 'its own making covers it' };
const PLAN = { enough: 'its room meets the ideal', needs: 'more room waits until its food and timber are met', room: 'it would add room, as far as its kind and its hands allow' };
function reserves(R, o) {
  o = o || {};
  const w = wordsOf(o), gs = R && R.goods ? Object.keys(R.goods) : [];
  if (!gs.length) return empty('reserves');
  // (the scale 2% beyond the most, so that an ideal's mark at the most stands within its bar)
  const G = g => R.goods[g], top = Math.max(4, ...gs.map(g => Math.max(fin(G(g).seasons), fin(G(g).roomSeasons)))) * 1.02, x = BW / top;
  const rows = [], said = [];
  const seasons = v => (v > 0 && v < 0.05 ? 'under a tenth of a season' : `${num(v)} ${plural(v, 'season', 'seasons')}`);
  for (const g of gs) { const q = G(g); rows.push([w.Good(g), fin(q.seasons), fin(q.ideal), fin(q.room) >= 0.05 ? fin(q.roomSeasons) : 0, fin(q.room), OUTLOOK[q.outlook] || q.outlook || '', PLAN[q.plan] || q.plan || '']); }
  const withRoom = gs.filter(g => fin(G(g).room) >= 0.05), roomless = gs.filter(g => !(fin(G(g).room) >= 0.05));
  const html = withRoom.map(g => {
    const q = G(g), room = fin(q.roomSeasons), label = `${w.Good(g)}: ideal ${seasons(fin(q.seasons))}, room for ${seasons(room)}`;
    said.push(label);
    const ticks = [1, 2, 3, 4, 5, 6, 7, 8].filter(s => s < top).map(s => `<line x1="${f2(s * x)}" y1="3" x2="${f2(s * x)}" y2="7" class="rc-mark" stroke-width=".8"${NS}/>`).join('');
    return `<div class="rc-rrow"><span>${esc(w.Good(g))}</span><svg class="rc-bar" viewBox="0 0 ${BW} 10" width="${BW}" height="10" role="img" aria-label="${esc(label)}" data-of="${dv(top)}"><line x1="0" y1="5" x2="${BW}" y2="5" class="rc-rline" stroke-width=".8"${NS}/>${ticks}${room > 0 ? `<g class="rc-seg" data-k="room" data-v="${dv(room)}"><rect x="0.4" y="1.5" width="${f2(Math.max(0.8, Math.min(BW, room * x) - 0.8))}" height="7" class="rc-room" fill="none" stroke-width="1"${NS}/></g>` : ''}<path d="M${f2(fin(q.seasons) * x)} 0.6l3.6 4.4-3.6 4.4-3.6-4.4z" class="rc-ideal" stroke-width=".8"${NS} data-k="ideal" data-v="${dv(fin(q.seasons))}"/></svg><small>room for ${esc(seasons(room))}, ideal ${esc(seasons(fin(q.seasons)))} · ${esc(OUTLOOK[q.outlook] || q.outlook || '')}</small></div>`;
  }).join('');
  const none = roomless.length ? `No room in its stores for ${roomless.map(g => `${w.good(g)} (${OUTLOOK[G(g).outlook] || G(g).outlook || ''})`).join(', ')}.` : '';
  const differ = gs.some(g => G(g).seasons !== R.pref);
  const lead = `An ideal of ${num(fin(R.pref))} ${plural(fin(R.pref), 'season', 'seasons')} of its own use (its people's policy${R.policy ? ': ' + w.word('domestic', R.policy).toLowerCase() : ''}${differ ? '; for some goods more or fewer, as the table gives' : ''}), and the room its stores have towards it: an ideal and a capacity, never a stock. Nothing is stored and no season passes.`;
  return result('reserves', `<div class="rc rc-res"><p class="rc-hint rc-lead">${esc(lead)}</p>${html ? `<div class="rc-rgrid">${html}</div>` : ''}${none ? `<p class="rc-hint">${esc(none)}</p>` : ''}</div>`, [lead].concat(said.map(q => q + '.')).concat(none ? [none] : []).join(' '), ['Good', 'Ideal, seasons', 'Ideal, loads', 'Room, seasons', 'Room, loads', 'Outlook', 'What it would do'], rows, { scale: top });
}

// ---------- aptitudes ----------
// Of each good, how apt its people are (fields.aptitudes): a bar from the mark of 1× towards less (to its left, hatched) or
// more (to its right, solid), figures to two places, so that 0.95 does not read 1× beside a bar on the side of less
function aptitudes(A, o) {
  o = o || {};
  const w = wordsOf(o), gs = A ? ORDER.filter(g => A[g] != null && isFinite(A[g])).concat(Object.keys(A).filter(g => !ORDER.includes(g) && A[g] != null && isFinite(A[g])).sort()) : [];
  if (!gs.length) return empty('aptitudes');
  const span = Math.max(0.5, ...gs.map(g => Math.abs(A[g] - 1))) * 1.1, x = 120 / span, rows = [], said = [];
  const html = gs.map(g => {
    const v = A[g], d = v - 1, wd = Math.min(120, Math.abs(d) * x), label = `${w.Good(g)}: ${two(v)}×`;
    rows.push([w.Good(g), v]); said.push(label);
    const seg = Math.abs(d) < 0.005 ? '' : `<g class="rc-seg" data-k="${d < 0 ? 'less' : 'more'}" data-v="${dv(v)}">${paint(d < 0 ? 120 - Math.max(0.6, wd) : 120, 1, Math.max(0.6, wd), 6, d < 0 ? 'less' : 'more')}</g>`;
    return `<div class="rc-arow"><span>${esc(w.Good(g))}</span><svg class="rc-bar" viewBox="0 0 ${BW} 8" width="${BW}" height="8" role="img" aria-label="${esc(label)}" data-of="${dv(span)}">${seg}<line x1="120" y1="-1" x2="120" y2="9" class="rc-mark" stroke-width=".8"${NS}/></svg><small>${two(v)}×</small></div>`;
  }).join('');
  const hint = 'The mark is as apt as any people (1×); to its left less, hatched; to its right more, solid.';
  return result('aptitudes', `<div class="rc rc-apt">${html}<p class="rc-hint">${hint}</p></div>`, `Aptitudes: ${said.join(', ')}. ${hint}`, ['Good', 'Aptitude'], rows, { scale: span });
}

// ---------- relations ----------
// Every other nation and what it is to this one (fields.relations): a strip, a glyph and the name each, the stance in
// words, and the sheet's sentence as the text. What passes this season is under whom it trades with, not here.
const STANCE = {
  plunders: ['↯', 'plundered by it', q => `It plunders ${q}.`], levies: ['⚖', 'pays it tribute', q => `It has tribute of ${q}.`], feud: ['⚔', 'sworn foe', q => `${q} is its sworn foe: they do not trade.`],
  patron: ['⌂', 'shelters under it', q => `${q} shelters under it, and sends it tribute.`], client: ['⌂', 'shelters it', q => `It shelters under ${q}, and sends it tribute.`],
  plundered: ['↯', 'plunders this nation', q => `${q} plunders it.`], tribute: ['⚖', 'has its tribute', q => `It owes ${q} tribute.`], ally: ['⚑', 'ally', q => `${q} is its ally.`],
  shut: ['⊘', 'border shut', q => `Little passes the border with ${q}.`], trade: ['⇄', 'trades freely', q => `It trades freely with ${q}.`], none: ['·', 'stranger', q => `${q} is a stranger: each supplies its own first.`],
};
function relations(list, o) {
  o = o || {};
  const L = (list || []).filter(Boolean);
  if (!L.length) return empty('relations');
  const rows = [], said = [];
  const html = L.map(r => {
    const st = STANCE[r.stance] || STANCE.none, name = r.name == null ? 'an unnamed nation' : r.name;
    rows.push([name, st[1]]); said.push(st[2](name));
    return `<li class="rc-rel" data-stance="${esc(r.stance || 'none')}"><span class="rc-stance" aria-hidden="true">${st[0]}</span>${refHtml(Object.assign({}, r, { name }), o)}<small>${esc(st[1])}</small></li>`;
  }).join('');
  return result('relations', `<ul class="rc rc-rels">${html}</ul>`, said.join(' '), ['Nation', 'Stance'], rows);
}

// ---------- comparison bars ----------
// Sections compared (nations or places by hands or by trade, goods by loads): rows [{ name, value, share, ref, sym }], the
// most first (ties as given), a bar each on one scale, the figure and the share beside; opts.max shown, "and n more" after
// them (all of them in the table). opts.what: what is compared, in words. A row's ref names it as the model does.
function compare(list, o) {
  o = o || {};
  const what = o.what || 'value', L = (list || []).filter(r => r && fin(r.value) >= 0.005).map((r, i) => ({ r, i })).sort((a, b) => fin(b.r.value) - fin(a.r.value) || a.i - b.i).map(q => q.r);
  if (!L.length) return empty('compare');
  const max = o.max || L.length, shown = L.slice(0, max), most = Math.max(0.05, fin(L[0].value)), rows = [], said = [];
  L.forEach((r, i) => rows.push([i + 1, r.ref ? refName(r.ref) : r.name, fin(r.value), r.share == null ? null : r.share]));
  const html = shown.map((r, i) => {
    const name = r.ref ? refName(r.ref) : r.name, label = `${name}: ${num(r.value)} ${what}${r.share != null ? ` (${pc(r.share)})` : ''}`;
    said.push(`${i + 1}. ${label}`);
    return `<div class="rc-crow"><span class="rc-crank">${i + 1}</span><span class="rc-cname">${r.sym || ''}${r.ref ? refHtml(r.ref, o) : `<span>${esc(name)}</span>`}</span>${bar([{ v: fin(r.value), kind: o.fill || 'cmp' }], most, label)}<small>${num(r.value)}${r.share != null ? ` · ${pc(r.share)}` : ''}</small></div>`;
  }).join('');
  const more = L.length > max ? `and ${L.length - max} more<span class="rc-when-figs">, in the table</span>` : '';
  return result('compare', `<div class="rc rc-cmpbox"><div class="rc-cmp" role="group" aria-label="${esc('By ' + what)}">${html}</div>${more ? `<p class="rc-more">${more}</p>` : ''}</div>`, said.join('. ') + '.' + (more ? ' And ' + (L.length - max) + ' more.' : ''), ['Rank', 'Name', cap1(what), 'Share'], rows, { scale: most });
}
// Rows to compare from the model's ranks (charts.ranks: { nation, province, settlement }, each { hands, trade, made }; each
// { of, n, order: [[id, value]] }): only sections in the report (the ranks hold no other), named by their headings
function fromRanks(M, kind, what, good) {
  const R = M && M.charts && M.charts.ranks && M.charts.ranks[kind], X = R ? (what === 'made' ? (R.made || {})[good] : R[what]) : null;
  if (!X || !X.order) return [];
  const byId = new Map((M.sections || []).filter(s => s.kind === kind).map(s => [s.id, s]));
  return X.order.filter(([id]) => byId.has(id)).map(([id, v]) => ({ ref: { id, name: byId.get(id).heading, section: true, kind }, value: v, share: X.of > 0 ? v / X.of : null }));
}

// ---------- trade routes between nations (ticket V011: the owner's answer to Q8 of V002) ----------
// The main routes (charts.routes of the model: rows { from, to, loads, goods, force }, the most first; unnamed and outside):
// a row a route (opts.max shown, ten by default; how many more said, every one in the table), from which nation to which,
// each named as the model's reference names it, a bar of its loads on one scale in one ink, the loads and its goods by name;
// what passes between the report's nations and places in it of nations not in it, one unnamed row; what passes to and from
// entries omitted completely, one hatched row of partners outside report scope. Flows under 0.05 loads are left out. It
// names and counts nothing the model does not name.
function routes(R, o) {
  o = o || {};
  const w = wordsOf(o), max = o.max || 10;
  if (!R) return empty('routes');
  const L = (R.rows || []).filter(e => e && fin(e.loads) >= 0.05), un = R.unnamed && fin(R.unnamed.loads) >= 0.05 ? R.unnamed : null, out = R.outside && fin(R.outside.loads) >= 0.05 ? R.outside : null;
  if (!L.length && !un && !out) return empty('routes');
  const most = Math.max(0.05, ...L.map(e => fin(e.loads)), un ? fin(un.loads) : 0, out ? fin(out.loads) : 0);
  const goodsSaid = G => Object.keys(G || {}).filter(g => fin(G[g]) >= 0.05).sort((x, y) => G[y] - G[x] || (x < y ? -1 : 1)).map(g => `${w.good(g)} ${num(G[g])}`);
  const brief = gs => gs.slice(0, 3).join(', ') + (gs.length > 3 ? ` and ${gs.length - 3} more` : '');
  const rows = [], said = [];
  L.forEach((e, i) => rows.push([i + 1, refName(e.from), refName(e.to), fin(e.loads), goodsSaid(e.goods).join(', '), e.force ? FORCE(e.force) : '']));
  if (un) rows.push([null, cap1(UNNAMED), '', fin(un.loads), goodsSaid(un.goods).join(', '), '']);
  if (out) rows.push([null, cap1(OUTSIDE), '', fin(out.loads), goodsSaid(out.goods).join(', '), '']);
  const shown = L.slice(0, max).map((e, i) => {
    const gs = goodsSaid(e.goods), label = `${refName(e.from)} to ${refName(e.to)}: ${num(e.loads)} loads a season${gs.length ? ': ' + gs.join(', ') : ''}${e.force ? ' (' + FORCE(e.force) + ')' : ''}`;
    said.push(`${i + 1}. ${label}`);
    return `<div class="rc-rtrow"><span class="rc-crank">${i + 1}</span><span class="rc-rtname">${FORCE_GLYPH(e.force || 0)}${refHtml(e.from, o)} → ${refHtml(e.to, o)}</span>${bar([{ v: fin(e.loads), kind: 'cmp' }], most, label)}<small class="rc-pfig">${num(e.loads)}</small><small class="rc-pg">${esc(brief(gs))}${e.force ? ' · ' + FORCE(e.force) : ''}</small></div>`;
  }).join('');
  const more = L.length > max ? `<p class="rc-more">and ${L.length - max} more route${L.length - max === 1 ? '' : 's'}<span class="rc-when-figs">, in the table</span></p>` : '';
  if (L.length > max) said.push(`And ${L.length - max} more`);
  const apart = (X, name, kind, cls) => { const gs = goodsSaid(X.goods), label = `${cap1(name)}: ${num(X.loads)} loads a season${gs.length ? ': ' + gs.join(', ') : ''}`; said.push(label); return `<div class="rc-rtrow ${cls}"><span class="rc-crank"></span><span class="rc-rtname">${esc(cap1(name))}</span>${bar([{ v: fin(X.loads), kind }], most, label)}<small class="rc-pfig">${num(X.loads)}</small><small class="rc-pg">${esc(brief(gs))}</small></div>`; };
  const html = `<div class="rc rc-rtbox"><div class="rc-routes" role="group" aria-label="Trade routes between nations, in loads a season">${shown}${more}${un ? apart(un, UNNAMED, 'cmp', 'rc-unrow') : ''}${out ? apart(out, OUTSIDE, 'outside', 'rc-outrow') : ''}</div></div>`;
  return result('routes', html, said.join('. ') + '.', ['Rank', 'From', 'To', 'Loads', 'Goods', 'Taken by force'], rows, { scale: most });
}
// A kind's line symbol at the size of a line of text (14 px, the symbol budget's inline size; the cover's counts 22), for the
// contents and the counts: hidden from a screen reader, as the name beside it says the same
const symbol = (kind, px) => `<svg class="rc-sym" viewBox="0 0 24 24" width="${px || 14}" height="${px || 14}" aria-hidden="true" focusable="false"><path d="${LINE[kind] || LINE.settlement}" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// ---------- rank badges ----------
// Its rank among the report's entries of its kind (charts.share.hands or .trade: { value, of, share, rank, n }), as "7th of
// 51 places by hands (2%)"; none among fewer than two (the owner's answer to Q7)
const KIND_PLURAL = { nation: 'nations', province: 'provinces', settlement: 'places' };
function rank(sh, o) {
  o = o || {};
  // (and none for nothing: an entry with no hands or no trade in the report has no rank by it: the checkpoint after V011, F7)
  if (!sh || !(sh.n >= 2) || !(sh.rank >= 1) || !(fin(sh.value) > 0)) return empty('rank');
  const label = `${ordinal(sh.rank)} of ${sh.n} ${KIND_PLURAL[o.kind] || o.kind || 'entries'} by ${o.what || 'hands'} (${pc(sh.share)})`;
  return result('rank', `<span class="rc rc-badge" title="${esc(`${num(sh.value)} of ${num(sh.of)}: ${pc(sh.share)}`)}">${esc(label)}</span>`, label + '.', ['Rank', 'Of', 'Value', 'Of all', 'Share'], [[sh.rank, sh.n, fin(sh.value), fin(sh.of), fin(sh.share)]]);
}

// ---------- the head's symbol in its ring ----------
// The symbol of a section's head, 34 px within a ring of 58 px (the owner's answer to Q10, as the Trade window's head):
// a place as the map draws it (Glyphs.place: kind, stage, capital, its people's style), a landmark as the map draws it
// (Glyphs.landmark: kind, the form of where it stands, size); a nation, a province, the overview and the totals a line
// symbol of their own. subject: { kind: 'settlement', cls, stage, capital, style } (charts.place), { kind: 'landmark',
// mark } (charts.mark), { kind: 'nation' | 'province' | 'overview' | 'totals' }. opts.glyphs: the Glyphs API (the page's
// own where not given); opts.use: the map's drawing modules where they are not the page's (Node). Without them the kind's
// line symbol stands in. The symbol carries no text (aria-hidden); the heading beside it names the section.
const LINE = {
  nation: 'M6 20.5V4M6 4.5c3-1.5 5 1.5 8 0s4 0 4 0v8s-1-1.5-4 0-5-1.5-8 0', province: 'M4 6.5 9 4.5l6 2 5-2v13l-5 2-6-2-5 2zM9 4.5v13M15 6.5v13',
  landmark: 'M12 3.5 19 12l-7 8.5L5 12zM12 9.5v5', settlement: 'M3 19.5h18M4.5 19.5v-5l3-2.5 3 2.5v5M13.5 19.5v-6.5l3-2.5 3 2.5v6.5M9 10.5l3-3 3 3',
  overview: 'M4 5.5h16v13H4zM4 9.5h16M9 9.5v9', totals: 'M5 4.5h14M5 19.5h14M7 4.5c0 5 10 5 10 7.5S7 14.5 7 19.5M17 4.5c0 5-10 5-10 7.5s10 2.5 10 7.5',
};
// The recorded drawing of a place or a landmark made print-safe once, as the charts are: every stroke at least 0.4 px
// (0.3 pt) at the 34 px it is drawn; every opacity (fill-, stroke- and an element's own, and a colour's alpha) folded into
// an opaque colour as it would stand over the last fill drawn before it (a hatching over its roof, a shade over its wall;
// the white sheet before any), and one so faint that it would not show left out; each colour
// given its grey for black and white (rc-f0 to rc-f4 of a fill, rc-s0 to rc-s4 of a stroke, dark to light); and its ids
// made its own by a fingerprint of the drawing, so that two heads on one page never share a clip
const GLYPH_PX = 34;
function rgbOf(c) {
  let h = /^#([0-9a-f]{6})$/i.exec(c);
  if (h) { const n = parseInt(h[1], 16); return [n >> 16, (n >> 8) & 255, n & 255, 1]; }
  h = /^#([0-9a-f]{3})$/i.exec(c);
  if (h) return [...h[1]].map(x => parseInt(x + x, 16)).concat(1);
  h = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(c);
  return h ? [+h[1], +h[2], +h[3], h[4] == null ? 1 : +h[4]] : null;
}
function printSafe(svg, uid) {
  const vb = /viewBox="[\d.-]+ [\d.-]+ ([\d.]+)/.exec(svg), side = vb ? +vb[1] : 0, least = side > 0 ? Math.ceil(0.4 * side / GLYPH_PX * 1000) / 1000 : 0;
  let h = 2166136261;
  for (let i = 0; i < svg.length; i++) { h ^= svg.charCodeAt(i); h = Math.imul(h, 16777619); }
  // (V011: and by the page's own count of its heads (opts.uid), so that two heads of the same drawing on one page never share
  // an id)
  const tag = '-' + (h >>> 0).toString(36) + (uid != null && uid !== '' ? '-' + String(uid).replace(/[^\w-]/g, '') : '');
  const grey = q => Math.min(4, Math.floor((0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2]) / 255 * 5));
  let under = [255, 255, 255];
  return svg.replace(/<([a-zA-Z][\w:-]*)((?:\s+[a-zA-Z_:][\w:.-]*="[^"]*")*)\s*(\/?)>/g, (m, name, a, self) => {
    const A = new Map();
    for (const q of a.matchAll(/\s+([a-zA-Z_:][\w:.-]*)="([^"]*)"/g)) A.set(q[1], q[2]);
    const op = A.has('opacity') ? +A.get('opacity') : 1, greys = [];
    let changed = false, kept = false;
    for (const [k, ko] of [['fill', 'fill-opacity'], ['stroke', 'stroke-opacity']]) {
      const c = A.get(k), q = c && c !== 'none' ? rgbOf(c) : null;
      if (!q) { if (c && c !== 'none') kept = true; continue; }
      const t = Math.max(0, Math.min(1, q[3] * op * (A.has(ko) ? +A.get(ko) : 1)));
      changed = true;
      A.delete(ko);
      if (t < 0.02) { A.set(k, 'none'); continue; }
      const mix = q.slice(0, 3).map((x, i) => Math.round(x * t + under[i] * (1 - t)));
      A.set(k, '#' + mix.map(x => x.toString(16).padStart(2, '0')).join(''));
      greys.push('rc-' + k.charAt(0) + grey(mix));
      if (k === 'fill') under = mix;
    }
    if (A.has('opacity') && !kept) { A.delete('opacity'); changed = true; }
    const hasStroke = A.has('stroke') && A.get('stroke') !== 'none';
    if (A.has('stroke-width') ? +A.get('stroke-width') < least : hasStroke && 1 < least) { A.set('stroke-width', String(least)); changed = true; }
    for (const [k, v] of A) {
      let nv = k === 'id' ? v + tag : v.replace(/url\(#([^)]+)\)/g, (q, id) => `url(#${id}${tag})`);
      if ((k === 'href' || k === 'xlink:href') && v.charAt(0) === '#') nv = v + tag;
      if (nv !== v) { A.set(k, nv); changed = true; }
    }
    if (greys.length) A.set('class', ((A.get('class') || '') + ' ' + greys.join(' ')).trim());
    if (!changed) return m;
    return `<${name}${[...A].map(([k, v]) => ` ${k}="${v}"`).join('')}${self ? '/' : ''}>`;
  });
}
function head(subject, o) {
  o = o || {};
  const S = subject || {}, kind = S.kind || 'settlement', G = o.glyphs || (typeof Glyphs !== 'undefined' ? Glyphs : root && root.Glyphs) || null;
  let inner = null, by = 'line';
  try {
    if (G && kind === 'settlement' && S.cls && typeof G.place === 'function') { const r = G.place({ cls: S.cls, stage: S.stage || 1, capital: !!S.capital, style: S.style || undefined, px: 34, use: o.use }); if (r && r.svg) { inner = r.svg; by = 'place'; } }
    else if (G && kind === 'landmark' && S.mark && S.mark.kind && typeof G.landmark === 'function') { const r = G.landmark({ kind: S.mark.kind, form: S.mark.form || undefined, size: S.mark.size || undefined, px: 34, use: o.use }); if (r && r.svg) { inner = r.svg; by = 'landmark'; } }
  } catch (e) { inner = null; by = 'line'; }
  if (inner) inner = printSafe(inner, o.uid);
  const sym = inner ? inner.replace(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" /, '<svg class="rc-glyph" x="12" y="12" ') : `<svg class="rc-linesym" x="12" y="12" width="34" height="34" viewBox="0 0 24 24"><path d="${LINE[kind] || LINE.settlement}" fill="none" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // (its words: what the symbol shows, for a list of the page's pictures; the symbol itself is hidden from a screen reader,
  // as the heading beside it says the same)
  // (in the map's own words for its kind, never its key)
  const SM = (o.use && o.use.Settlements) || (typeof Settlements !== 'undefined' ? Settlements : null), LM = (o.use && o.use.Landmarks) || (typeof Landmarks !== 'undefined' ? Landmarks : null);
  const wordOf = (list, k) => { const q = Array.isArray(list) ? list.find(x => x && x[0] === k) : null; return q && typeof q[1] === 'string' ? q[1].toLowerCase() : String(k).replace(/^harbor$/, 'harbour').replace(/[-_]/g, ' '); };
  const an = s => (/^[aeiou]/i.test(s) ? 'an ' : 'a ') + s;
  const said = kind === 'settlement' ? `The symbol of ${S.cls ? an(wordOf(SM && SM.CLASSES, S.cls)) : 'a place'}${S.stage ? ' at stage ' + S.stage : ''}${S.capital ? ', a capital' : ''}` : kind === 'landmark' ? `The symbol of a landmark${S.mark && S.mark.kind ? ': ' + wordOf(LM && LM.KINDS, S.mark.kind) : ''}` : `The symbol of ${kind === 'overview' ? 'the overview' : kind === 'totals' ? 'the totals' : 'a ' + kind}`;
  return result('head', `<svg class="rc rc-head" viewBox="0 0 58 58" width="58" height="58" aria-hidden="true" focusable="false" data-by="${by}"><circle cx="29" cy="29" r="28.4" class="rc-headring" fill="none" stroke-width="1"/>${sym}</svg>`, said + '.', [], [], { by });
}

// ---------- the approved symbols, print-safe (ticket V012) ----------
// The approved building and goods symbols (js/glyphs.js: the drawings Glyphs.drawOf and Glyphs.drawGood give, each part with
// its depth) are written by the engine's 'page' mode with the ink at 75% (an opacity on its group) and what hides what by
// masks. Edge prints a mask as a picture under a soft mask, and the print rules want vector pages with no transparency
// tricks (V002: no PDF holds a picture). Here the same drawing is written print-safe, its look unchanged:
//  - the ink one solid colour, the page's ink at 75% folded over the sheet's paper (--rc-gink, one to each ink set), which is
//    what the 75% group gives over that paper; the accent its people's colour at full strength, as the engine draws it
//    (--rc-acc-<culture>: the dark paper's own on a dark screen, a grey in black and white), but where a part of the ink is
//    filled with it, in the engine's 75% group: there the accent at 75% over the paper (--rc-accm-<culture>);
//  - what hides what by clip paths, not masks: each depth with something in front of it is cut to the engine's box (-2 to
//    26) with each area in front of it taken out (the area and the box together, even-odd), the cuts chained (each the one
//    before it less one area more), front first, as the engine's mask takes out all of them. Even-odd and the mask's
//    non-zero fill every area of every approved drawing alike (B28: 3,481 areas of every reachable drawing in its three
//    tiers and of every good, measured in Edge), so the cut is the mask's;
//  - the ink's parts drawn before the accent's, depth by depth, as the engine draws them; every pen as the engine's, and
//    none under 0.3 pt (0.4 px) where it is drawn.
// A drawing s ({ els, accent, tier }) at px, its clip paths named from stem: { defs, body }. culture: the people whose accent
// it wears (a class of its own, which the style sheet colours by ink set); with none, the accent written as its colour. G:
// the Glyphs API (its pens).
const GLYPH_BOX = 'M-2 -2H26V26H-2Z';
const gw = v => String(Math.round(v * 100) / 100);
function glyphSafe(G, s, px, stem, culture) {
  const t = s.tier || 'm', at = px || 16, least = 0.4 * 24 / at, pen = w => gw(Math.max(least, G.unitWidth(w, t, at))), ink = G.W.ink;
  const vis = s.els.filter(e => !e.hide), depths = [...new Set(vis.map(e => e.depth || 0))].sort((a, b) => b - a);
  // (the areas that hide what is behind them, front first; a depth is cut by every one of them in front of it)
  const covers = s.els.map((e, i) => [e, i]).filter(([e]) => e.hide || e.fill).sort((a, b) => (a[0].depth || 0) - (b[0].depth || 0) || a[1] - b[1]).map(q => q[0]);
  const cutOf = d => { let k = 0; while (k < covers.length && (covers[k].depth || 0) < d) k++; return k; };
  // (only the cuts a depth drawn uses, and those they are chained to: a cover that no depth behind it reaches is written nowhere, so
  // that no clip path stands on the page unused: the checkpoint after V012, P6)
  const used = depths.reduce((m, d) => Math.max(m, cutOf(d)), 0);
  const defs = covers.slice(0, used).map((e, i) => `<clipPath id="${stem}-k${i}"${i ? ` clip-path="url(#${stem}-k${i - 1})"` : ''}><path d="${e.d}${GLYPH_BOX}" clip-rule="evenodd"/></clipPath>`).join('');
  // (an accent fill among the ink's parts (a part not of the accent filled with it: the wharf's dots) sits in the engine's 75% group, so
  // it is the accent at 75% over the sheet's paper (--rc-accm-<culture>), not at full strength: the checkpoint after V012, P2)
  const accCls = s.accent ? (culture ? 'rc-ga-' + culture : null) : 'rc-gi', accFill = s.accent ? (culture ? 'rc-gaf-' + culture : null) : 'rc-gif', inkAccFill = s.accent ? (culture ? 'rc-giaf-' + culture : null) : 'rc-gif';
  const one = (e, inInk) => {
    const af = inInk ? inkAccFill : accFill, fill = e.fill ? (e.fill === 'accent' ? (af ? ` class="${af}"` : ` fill="${s.accent}"`) : ' class="rc-gif"') : '';
    return `<path d="${e.d}"${e.w !== ink ? ` stroke-width="${pen(e.w)}"` : ''}${e.cap ? ` stroke-linecap="${e.cap}"` : ''}${fill}${e.stroke ? '' : ' stroke="none"'}/>`;
  };
  const group = (pick, inInk) => depths.map(d => { const inner = vis.filter(e => (e.depth || 0) === d && pick(e)).map(e => one(e, inInk)).join(''), k = cutOf(d); return inner && k ? `<g clip-path="url(#${stem}-k${k - 1})">${inner}</g>` : inner; }).join('');
  const I = group(e => !e.accent, true), A = group(e => e.accent, false);
  return { defs, body: `<g fill="none" stroke-width="${pen(ink)}" stroke-linecap="round" stroke-linejoin="round">${I ? `<g class="rc-gi">${I}</g>` : ''}${A ? `<g ${accCls ? `class="${accCls}"` : `stroke="${s.accent}"`}>${A}</g>` : ''}</g>`, covers: covers.length };
}
// A page's approved symbols: each distinct one (its drawing at its size) drawn once, as a <symbol> in a container that is never
// display:none (Chromium applies no clip path defined in a tree not displayed), and shown by reference (<use>), so that a big
// report's weight stays bounded; ids of its own (stem and a count), unique on the page. use(q, px): q a building { family,
// culture, level, adv, method (the part of its people's way: charts.buildings' way.part) } or a good { good, culture }; px its
// size (16 on a card, 14 in a row, a chain node's own): the <svg> that shows it, hidden from a screen reader (the name beside
// it says the same), or '' where there is none to draw (no Glyphs; no people at the place, whose dress it wears; no family). A
// way the engine does not draw on that family and level is drawn as the ordinary building (method then none: what is drawn
// is written on the symbol, data-*). defs(): the container. opts.glyphs: the Glyphs API (the page's own where not given).
function glyphSet(o) {
  o = o || {};
  const G = o.glyphs || (typeof Glyphs !== 'undefined' ? Glyphs : root && root.Glyphs) || null, stem = o.stem || 'rc-g', made = new Map(), list = [];
  const draw = (q, px) => {
    if (!G || !q || !(px > 0)) return null;
    const good = q.good != null;
    if (!good && !(q.family && q.culture && q.level >= 1 && q.adv)) return null;
    const key = good ? ['good', q.good, q.culture || '', px].join('|') : [q.family, q.culture, q.level, q.adv, q.method || '', px].join('|');
    if (made.has(key)) return made.get(key);
    let s = null, method = good ? null : q.method || null;
    const tier = G.tierOf(px);
    try { s = good ? G.drawGood({ good: q.good, culture: q.culture || null, tier }) : G.drawOf({ family: q.family, culture: q.culture, level: q.level, adv: q.adv, method, tier }); }
    catch (e) { s = null; if (method) { method = null; try { s = G.drawOf({ family: q.family, culture: q.culture, level: q.level, adv: q.adv, method: null, tier }); } catch (e2) { s = null; } } }
    if (!s) { made.set(key, null); return null; }
    const id = stem + (list.length + 1), P = glyphSafe(G, s, px, id, q.culture && G.DRESS && G.DRESS[q.culture] ? q.culture : null);
    // (o.people false: the drawing as ever, its people's dress too, but its data without the culture and the advancement, which the
    // report leaves out: the review of B29, V016-F1)
    const pd = o.people !== false, data = good ? ` data-good="${esc(q.good)}"${pd ? ` data-culture="${esc(q.culture || '')}"` : ''}` : ` data-family="${esc(q.family)}"${pd ? ` data-culture="${esc(q.culture)}"` : ''} data-level="${q.level}"${pd ? ` data-adv="${esc(q.adv)}"` : ''} data-method="${esc(method || '')}"`;
    const rec = { id, px, good, input: good ? { good: q.good, culture: q.culture || null } : { family: q.family, culture: q.culture, level: q.level, adv: q.adv, method }, defs: P.defs, symbol: `<symbol id="${id}" viewBox="0 0 24 24"${data} data-px="${px}">${P.body}</symbol>` };
    made.set(key, rec); list.push(rec);
    return rec;
  };
  const use = (q, px, cls) => { const r = draw(q, px); return r ? `<svg class="rc-gsym${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true" focusable="false"><use href="#${r.id}" width="24" height="24"/></svg>` : ''; };
  const defs = () => (list.length ? `<svg class="rc-glyphs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${list.map(r => r.defs).join('')}</defs>${list.map(r => r.symbol).join('')}</svg>` : '');
  return { use, draw, defs, list: () => list.slice(), glyphs: G };
}
// The symbols' inks of each ink set (the style sheet's): the page's ink at 75% over the sheet's paper; each people's accent,
// on dark paper its own for dark (as the engine's paper 'dark'), in black and white a grey by its lightness (as the head's)
const hex6 = c => (c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c).toLowerCase();
const fold = (ink, paper, a) => { const p = c => [1, 3, 5].map(i => parseInt(hex6(c).slice(i, i + 2), 16)), I = p(ink), P = p(paper); return '#' + I.map((v, i) => Math.round(v * a + P[i] * (1 - a)).toString(16).padStart(2, '0')).join(''); };
const MONO_S = ['#000', '#333', '#555', '#777', '#999'], MONO_F = ['#444', '#777', '#a6a6a6', '#d2d2d2', '#f2f2f2'];
function glyphVars(G) {
  const D = G && G.DRESS ? G.DRESS : {}, cs = Object.keys(D).filter(c => /^[a-z]+$/.test(c) && D[c] && D[c].accent);
  const lum = c => { const v = [1, 3, 5].map(i => parseInt(hex6(c).slice(i, i + 2), 16)); return Math.min(4, Math.floor((0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255 * 5)); };
  // (and --rc-accm-<culture>: the accent at 75% over the paper, for an accent fill among the ink's parts, which the engine draws in its
  // 75% group: the checkpoint after V012, P2)
  const acc = (pick, paper) => cs.map(c => `--rc-acc-${c}:${hex6(pick(D[c]))};--rc-accf-${c}:${hex6(pick(D[c]))};--rc-accm-${c}:${fold(pick(D[c]), paper, 0.75)};`).join('');
  return {
    cultures: cs,
    light: `--rc-gink:${fold('#2b2118', '#fbf7ee', 0.75)};` + acc(d => d.accent, '#fbf7ee'),
    dark: `--rc-gink:${fold('#efe5d0', '#211c16', 0.75)};` + acc(d => d.accentDark || d.accent, '#211c16'),
    print: `--rc-gink:${fold('#111', '#fff', 0.75)};` + acc(d => d.accent, '#fff'),
    mono: cs.map(c => `--rc-acc-${c}:${MONO_S[lum(D[c].accent)]};--rc-accf-${c}:${MONO_F[lum(D[c].accent)]};--rc-accm-${c}:${fold(MONO_F[lum(D[c].accent)], '#fff', 0.75)};`).join(''),
  };
}

// ---------- a table of a chart's figures ----------
// The exact figures behind a chart, as a table (shown on screen when asked; printed when chosen: V002 Q2): its head and
// rows, each number as the report rounds it, a dash for none (under 0.05), and the caption said once
function cellOf(v, f) {
  if (v == null || v === '') return '—';
  if (typeof v !== 'number') return esc(v);
  if (f === 'i') return String(Math.round(v));
  if (f === 'p') return v < 1 && Math.round(v * 100) >= 100 ? '99%' : pc(v);
  if (f === 'q') return pcOf(v);
  if (f === 'x') return two(v) + '×';
  if (f === '2') return two(v);
  if (f === '3') return fx(v, 3);
  return v >= 0.05 || v <= -0.05 ? num(v) : '—';
}
function table(R, o) {
  o = o || {};
  if (!R || !R.rows || !R.rows.length) return '';
  const cap = o.caption || R.caption || 'Exact figures', extra = R.partRows || [];
  // (in a box of its own, which scrolls on a narrow screen; a row's own places where its chart says them so (rowFmt); the
  // parts of the goods under the goods' own rows)
  const tr = (r, F, cls) => `<tr${cls ? ` class="${cls}"` : ''}>${r.map((v, i) => (i === R.th ? `<th scope="row">${esc(v)}</th>` : `<td${F[i] === 't' ? ' class="rc-t"' : ''}>${cellOf(v, F[i])}</td>`)).join('')}</tr>`;
  return `<div class="rc-ftbox"><table class="rc-ft${R.rows.length + extra.length <= 6 ? ' rc-keep' : ''}"><caption>${esc(cap)}</caption><thead><tr>${R.head.map((h, i) => `<th scope="col"${R.fmt[i] === 't' ? ' class="rc-t"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${R.rows.map((r, ri) => tr(r, (R.rowFmt && R.rowFmt[ri]) || R.fmt)).join('')}${extra.map(r => tr(r, R.fmt, 'rc-part')).join('')}</tbody></table></div>`;
}

// ---------- the style sheet ----------
// Inks of the goods: the hues of the app's own, darkened and muted so that each holds on white paper and in grey; their
// tints for hatching ([light, light tint, dark, dark tint]). Arms a wine red, apart from the rust of short (Q5).
const INK = {
  food: ['#a8790f', '#f3e5c0', '#e0b54a', '#4a3a12'], timber: ['#557a26', '#e0ead0', '#9cc265', '#25351a'], stone: ['#746d5d', '#e7e3d8', '#c2baa8', '#3a362e'],
  ore: ['#b0661f', '#f4e1cc', '#e6a060', '#45301a'], wool: ['#86763c', '#eee7d1', '#d8c582', '#3d3620'], iron: ['#46618f', '#dbe2ee', '#93acd6', '#232f45'],
  cloth: ['#86468f', '#eadaec', '#d08bdc', '#3e2541'], tools: ['#23808c', '#d4eaed', '#62c4d1', '#173a3f'], arms: ['#8c2f5e', '#f0d8e4', '#e07aaa', '#3f2131'],
  wares: ['#b3631b', '#f4dfca', '#f0a25f', '#4a2f17'], engines: ['#2a8055', '#d3e9dd', '#6dd39e', '#173a29'], none: ['#6f6150', '#ece5d6', '#b9ab92', '#352e25'],
};
const goodVars = mode => Object.keys(INK).map(g => { const [l, lt, d, dt] = INK[g]; return mode === 'dark' ? `--rc-g-${g}:${d};--rc-gt-${g}:${dt};--rc-gf-${g}:initial;` : mode === 'mono' ? `--rc-g-${g}:#333;--rc-gt-${g}:#fff;--rc-gf-${g}:#555;` : `--rc-g-${g}:${l};--rc-gt-${g}:${lt};--rc-gf-${g}:initial;`; }).join('');
// (the map's paper and ink on screen, light and dark; print: white paper, black ink, the goods' print-safe inks; black and
// white: greys only, meaning by fill alone)
const SETS = {
  light: '--rc-paper:#efe6d2;--rc-sheet:#fbf7ee;--rc-ink:#2b2118;--rc-ink2:#5b4a35;--rc-ink3:#7d6a4b;--rc-rule:#c9b48a;--rc-rule2:#e7dbc1;--rc-gold:#8f6b1d;--rc-olive:#55723a;--rc-slate:#55687c;--rc-rust:#a3402c;--rc-rusttint:#f6e3da;--rc-track:#ece2cc;--rc-cmp:#8a6d38;--rc-hland:#55723a;--rc-hcraft:#9b6f22;--rc-hcraftt:#f0e3c7;--rc-hkeep:#55687c;--rc-hkeept:#e2e7ed;--rc-outbg:#ece7dc;--rc-outline:#7a715f;--rc-link:#6b4a12;' + goodVars('light') + landVars('light'),
  dark: '--rc-paper:#15120e;--rc-sheet:#211c16;--rc-ink:#efe5d0;--rc-ink2:#cdbf9f;--rc-ink3:#a39274;--rc-rule:#5d5141;--rc-rule2:#30281f;--rc-gold:#d2a955;--rc-olive:#93b26e;--rc-slate:#93a6ba;--rc-rust:#e3836c;--rc-rusttint:#3d2620;--rc-track:#2e2720;--rc-cmp:#c9a766;--rc-hland:#93b26e;--rc-hcraft:#d6a656;--rc-hcraftt:#3a2f1d;--rc-hkeep:#93a6ba;--rc-hkeept:#252b31;--rc-outbg:#2b2721;--rc-outline:#9f957f;--rc-link:#e2c07a;' + goodVars('dark') + landVars('dark'),
  print: '--rc-paper:#fff;--rc-sheet:#fff;--rc-ink:#111;--rc-ink2:#333;--rc-ink3:#555;--rc-rule:#8c8c8c;--rc-rule2:#c4c4c4;--rc-track:#f3f3f3;--rc-link:#111;',
  mono: '--rc-gold:#333;--rc-olive:#222;--rc-slate:#444;--rc-rust:#000;--rc-rusttint:#fff;--rc-cmp:#444;--rc-hland:#333;--rc-hcraft:#222;--rc-hcraftt:#fff;--rc-hkeep:#222;--rc-hkeept:#fff;--rc-outbg:#fff;--rc-outline:#555;--rc-track:#f3f3f3;--rc-rule:#777;' + goodVars('mono') + landVars('mono'),
};
// The charts' style sheet. Light on :root (the map's paper and ink), dark where the reader's screen is dark (not in print),
// and classes to set a box's inks: .rc-light, .rc-dark (screen only), .rc-print, .rc-mono (black and white). Print is always
// light: the dark inks are for the screen only. opts.scope: a selector to put the root's inks on instead of :root.
// (B28's review of V014: in print a table's caption kept with its head and first row, the aptitudes and the land kept whole as
// every other chart; the narrow screen's rules for screens only, so that a print scaled up in the print dialog keeps the print
// layout)
function css(o) {
  o = o || {};
  const R = o.scope || ':root';
  const goodRules = Object.keys(INK).map(g => `.rc-fill.rc-g-${g}{fill:var(--rc-gf-${g},var(--rc-g-${g}))}.rc-tint.rc-g-${g}{fill:var(--rc-gt-${g})}.rc-line.rc-g-${g}{stroke:var(--rc-g-${g})}.rc-dot.rc-g-${g}{fill:var(--rc-g-${g})}`).join('');
  // (V021: the kinds of land: a wedge's ink where solid, its tint, its hatching and its dots)
  const landRules = Object.keys(LAND_INK).map(k => `.rc-wf.rc-w-${k}{fill:var(--rc-wf-${k},var(--rc-w-${k}))}.rc-wt.rc-w-${k}{fill:var(--rc-wt-${k})}.rc-wl.rc-w-${k}{stroke:var(--rc-w-${k})}.rc-wd.rc-w-${k}{fill:var(--rc-w-${k})}`).join('');
  // (V012: the approved symbols' inks by ink set, and their classes: the class alone, as a symbol's parts are reached through
  // <use>, where a selector cannot look past the symbol; the inks come down to them by inheritance)
  const GV = glyphVars(o.glyphs || (typeof Glyphs !== 'undefined' ? Glyphs : root && root.Glyphs) || null);
  const glyphRules = '.rc-gi{stroke:var(--rc-gink)}.rc-gif{fill:var(--rc-gink)}' + GV.cultures.map(c => `.rc-ga-${c}{stroke:var(--rc-acc-${c})}.rc-gaf-${c}{fill:var(--rc-accf-${c})}.rc-giaf-${c}{fill:var(--rc-accm-${c})}`).join('');
  return `${R},.rc-light{${SETS.light}${GV.light}}
@media screen and (prefers-color-scheme:dark){${R}:not(.rc-light){${SETS.dark}${GV.dark}}}
@media screen{.rc-dark{${SETS.dark}${GV.dark}}}
.rc-print{${SETS.light}${SETS.print}${GV.light}${GV.print}}
.rc-mono{${SETS.light}${SETS.print}${SETS.mono}${GV.light}${GV.print}${GV.mono}}
@media print{${R},.rc-light,.rc-dark,.rc-print{${SETS.light}${SETS.print}${GV.light}${GV.print}}.rc-mono{${SETS.light}${SETS.print}${SETS.mono}${GV.light}${GV.print}${GV.mono}}}
${glyphRules}
svg.rc-gsym{flex:none;vertical-align:-3px}.rc-glyphs{position:absolute;width:0;height:0;overflow:hidden}
.rc{color:var(--rc-ink)}
.rc a{color:var(--rc-link)}
.rc-plain{font-style:normal}.rc-out{font-style:italic;color:var(--rc-ink3)}
.rc-nil,.rc-hint,.rc small{color:var(--rc-ink3)}
.rc-hint{font-size:12px;margin:6px 0 0}.rc-nil{font-size:12px}
.rc-warn{font-size:12px;color:var(--rc-rust);margin:4px 0}
.rc-more{font-size:12px;color:var(--rc-ink2);margin:4px 0}.rc-when-figs{display:none}.rc-figs .rc-when-figs{display:inline}
svg.rc-bar{display:block;width:100%;height:auto;min-width:120px;overflow:visible}
.rc-track{fill:var(--rc-track);stroke:var(--rc-rule)}.rc-frame{stroke:var(--rc-rule)}.rc-kframe{stroke:var(--rc-rule)}.rc-sep{stroke:var(--rc-sheet)}
${goodRules}
.rc-shortbg{fill:var(--rc-rusttint)}.rc-shortline{stroke:var(--rc-rust)}.rc-shortframe{stroke:var(--rc-rust)}
.rc-littlebg{fill:var(--rc-rusttint)}.rc-little{stroke:var(--rc-rust)}
.rc-tick{stroke:var(--rc-rust)}
.rc-outbg{fill:var(--rc-outbg)}.rc-outline{stroke:var(--rc-outline)}
.rc-hland{fill:var(--rc-hland)}.rc-tint.rc-hcraft{fill:var(--rc-hcraftt)}.rc-line.rc-hcraft{stroke:var(--rc-hcraft)}.rc-tint.rc-hkeep{fill:var(--rc-hkeept)}.rc-dot.rc-hkeep{fill:var(--rc-hkeep)}
.rc-cmp{fill:var(--rc-cmp)}.rc-amore{fill:var(--rc-olive)}.rc-tint.rc-aless{fill:var(--rc-sheet)}.rc-line.rc-aless{stroke:var(--rc-slate)}
.rc-lfill{fill:var(--rc-olive)}.rc-mark{stroke:var(--rc-ink2)}
${landRules}
.rc-wsep,.rc-wring,.rc-wtick{stroke:var(--rc-ink3)}.rc-wlab{font-size:11.5px;fill:var(--rc-ink2)}.rc-wpc{font-weight:600;fill:var(--rc-ink)}
.rc-piew{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center}svg.rc-pie{display:block;flex:none;max-width:100%;height:auto;overflow:visible}
.rc-wkey{list-style:none;margin:0;padding:0;display:grid;gap:3px;font-size:12px;color:var(--rc-ink2)}.rc-wkey li{display:flex;gap:6px;align-items:center}.rc-wkey b{color:var(--rc-ink);font-weight:600}
.rc-rate{display:grid;grid-template-columns:minmax(84px,.8fr) minmax(120px,1.6fr) 2.6em;gap:2px 8px;align-items:center;font-size:12.5px}
.rc-qrow{display:contents}.rc-qfig{font-size:12px;text-align:right;padding-right:2px}.rc-qw{grid-column:2/4;font-size:11.5px;margin:0 0 5px}.rc-qw.rc-qnone{margin:0}.rc-rate .rc-hint{grid-column:1/-1}
.rc-rline{stroke:var(--rc-rule)}.rc-room{stroke:var(--rc-ink2)}.rc-ideal{fill:var(--rc-gold);stroke:var(--rc-ink)}
.rc-pon{fill:var(--rc-gold);stroke:var(--rc-gold)}.rc-pover{stroke:var(--rc-rust)}.rc-pcap{stroke:var(--rc-ink3)}.rc-poff{stroke:var(--rc-rule)}
svg.rc-pips{vertical-align:0}
.rc-rings{display:flex;flex-wrap:wrap;gap:12px 18px}
.rc-ring{margin:0;display:flex;flex-direction:column;align-items:center;text-align:center;width:96px}
.rc-ring figcaption b{display:block;font-size:13px}.rc-ring figcaption small{display:block;font-size:11.5px;line-height:1.3}
.rc-ringtrack{stroke:var(--rc-track)}.rc-ringnone{stroke:var(--rc-ink3)}
.rc-ringarc{stroke:var(--rc-olive)}.rc-ringarc.rc-short{stroke:var(--rc-rust)}.rc-ringarc.rc-hands{stroke:var(--rc-hcraft)}
.rc-ringtext{font-weight:600;font-size:12.5px;fill:var(--rc-ink)}
svg.rc-gdot{display:inline-block;margin-right:6px;vertical-align:0;flex:none}
.rc-gchart{display:grid;grid-template-columns:minmax(84px,.7fr) minmax(120px,1.5fr) auto minmax(120px,1.5fr) auto;gap:3px 8px;align-items:center}
.rc-ghead{display:contents;font-size:11.5px;color:var(--rc-ink3)}.rc-ghead span.rc-gh2{grid-column:span 2;border-bottom:1px solid var(--rc-rule2)}
.rc-grow{display:contents}.rc-gname{font-size:13px;display:flex;align-items:center;line-height:1.2;min-width:0;overflow-wrap:anywhere}
.rc-gbar{min-width:0}.rc-gfig{font-size:11.5px;white-space:normal;text-align:right}
.rc-grow.rc-isshort .rc-gname{font-weight:600}
.rc-key{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 0;font-size:11.5px;color:var(--rc-ink2)}.rc-key span{display:inline-flex;gap:5px;align-items:center}
.rc-hands{max-width:560px}
.rc-partners{display:grid;grid-template-columns:1fr 1fr;gap:0 28px}
.rc-pcol h4{font-size:13.5px;margin:0 0 6px}
.rc-prow{display:grid;grid-template-columns:minmax(0,1fr) minmax(120px,1.3fr) 3.4em;grid-template-rows:auto auto;gap:0 8px;align-items:center;margin:0 0 6px}
.rc-prow .rc-pg{grid-column:1/4;font-size:11.5px;margin-top:-2px}.rc-pfig{font-size:11.5px;text-align:right}
.rc-outrow .rc-pname,.rc-unrow .rc-pname{font-style:italic;color:var(--rc-ink2)}
.rc-pname{font-size:13px;min-width:0;overflow-wrap:anywhere}
.rc-land,.rc-res .rc-rgrid,.rc-apt{display:grid;grid-template-columns:minmax(76px,.7fr) minmax(120px,1.6fr) auto;gap:4px 8px;align-items:center;font-size:12.5px}
.rc-lrow,.rc-rrow,.rc-arow{display:contents}.rc-land .rc-hint,.rc-apt .rc-hint{grid-column:1/-1}
.rc-land small,.rc-apt small{font-size:11.5px;white-space:nowrap}.rc-res small{font-size:11.5px}
.rc-rels{display:flex;flex-wrap:wrap;gap:4px 8px;margin:0;padding:0;list-style:none;font-size:13px}
.rc-rel{display:inline-flex;gap:5px;align-items:baseline;padding:2px 8px;border:1px solid var(--rc-rule2);border-radius:99px;max-width:100%;min-width:0;overflow-wrap:anywhere}.rc-rel>*{min-width:0}
.rc-rel small{font-size:11.5px}.rc-stance{width:14px;text-align:center;color:var(--rc-gold);flex:none}
.rc-cmp{display:grid;grid-template-columns:18px minmax(110px,1fr) minmax(120px,1.4fr) auto;gap:4px 8px;align-items:center;font-size:13px;padding-right:2px}
.rc-crow{display:contents}.rc-crank{color:var(--rc-ink3);text-align:right;font-size:11.5px}
.rc-cname{display:flex;gap:6px;align-items:center;min-width:0;overflow-wrap:anywhere}.rc-cmp small{font-size:11.5px;white-space:nowrap}
.rc-badge{display:inline-block;font-size:11.5px;padding:2px 8px;border:1px solid var(--rc-rule);border-radius:99px;color:var(--rc-ink2);white-space:nowrap}
.rc-rtbox{container-type:inline-size}
.rc-rtrow{display:grid;grid-template-columns:18px minmax(0,1.2fr) minmax(120px,1.3fr) 3.4em;grid-template-rows:auto auto;gap:0 8px;align-items:center;margin:0 0 6px}
.rc-rtrow .rc-pg{grid-column:2/5;font-size:11.5px;margin-top:-2px}.rc-rtname{font-size:13px;min-width:0;overflow-wrap:anywhere}
.rc-rtrow.rc-outrow .rc-rtname,.rc-rtrow.rc-unrow .rc-rtname{font-style:italic;color:var(--rc-ink2)}
@container (max-width:420px){.rc-rtrow{grid-template-columns:18px minmax(120px,1fr) 3.4em}.rc-rtname{grid-column:2/4}.rc-rtrow svg.rc-bar{grid-column:2}.rc-rtrow .rc-pg{grid-column:2/4}}
svg.rc-sym{vertical-align:-2px;color:var(--rc-ink2);flex:none}.rc-sym path{stroke:currentColor}
.rc-mono .rc-glyph .rc-f0{fill:#444}.rc-mono .rc-glyph .rc-f1{fill:#777}.rc-mono .rc-glyph .rc-f2{fill:#a6a6a6}.rc-mono .rc-glyph .rc-f3{fill:#d2d2d2}.rc-mono .rc-glyph .rc-f4{fill:#f2f2f2}.rc-mono .rc-glyph .rc-s0{stroke:#000}.rc-mono .rc-glyph .rc-s1{stroke:#333}.rc-mono .rc-glyph .rc-s2{stroke:#555}.rc-mono .rc-glyph .rc-s3{stroke:#777}.rc-mono .rc-glyph .rc-s4{stroke:#999}
svg.rc-head{flex:none;color:var(--rc-ink2)}.rc-headring{stroke:var(--rc-rule)}.rc-linesym path{stroke:currentColor}
table.rc-ft{border-collapse:collapse;width:100%;font-size:12px;table-layout:fixed}
table.rc-ft tr.rc-part th[scope=row]{font-weight:400;font-style:italic;font-size:11px}
table.rc-ft caption{text-align:left;font-size:11.5px;color:var(--rc-ink3);padding:0 0 3px}
table.rc-ft th,table.rc-ft td{border-bottom:1px solid var(--rc-rule2);padding:2px 5px;text-align:right;overflow-wrap:anywhere}
table.rc-ft th[scope=row],table.rc-ft thead th:first-child{text-align:left;font-weight:600}
table.rc-ft thead th{font-weight:600;color:var(--rc-ink2);border-bottom:1px solid var(--rc-rule)}
.rc-goods,.rc-pbox,.rc-cmpbox{container-type:inline-size}
table.rc-ft th.rc-t,table.rc-ft td.rc-t{text-align:left}
@container (max-width:540px){.rc-gchart{grid-template-columns:minmax(120px,1fr) auto}.rc-gname{grid-column:1/3;margin-top:6px}.rc-ghead{display:none}.rc-gbar[data-l]::before{content:attr(data-l);display:block;font-size:10.5px;line-height:1.2;color:var(--rc-ink3)}}
@container (max-width:620px){.rc-partners{grid-template-columns:1fr}}
@container (max-width:340px){.rc-cmp{grid-template-columns:16px minmax(60px,1fr) minmax(120px,1.4fr) auto}}
@media screen and (max-width:640px){.rc-rings{gap:6px}.rc-ring{width:84px}}
@media screen and (max-width:640px){.rc-ftbox{overflow-x:auto}.rc-ftbox table.rc-ft{table-layout:auto;width:max-content;min-width:100%}.rc-ftbox table.rc-ft th,.rc-ftbox table.rc-ft td{overflow-wrap:normal}}
@media print{.rc-rtrow,.rc-gchart,.rc-prow,.rc-crow,.rc-rrow,.rc-lrow,.rc-arow,.rc-ring,.rc-rings,.rc-hands,.rc-apt,.rc-land{break-inside:avoid}.rc-piew,.rc-rate{break-inside:avoid}.rc-pcol h4,.rc-ghead{break-after:avoid}table.rc-ft thead{display:table-header-group}table.rc-ft tr{break-inside:avoid}table.rc-ft tbody tr:nth-child(-n+2),table.rc-ft tbody tr:last-child{break-before:avoid}.rc-more{break-before:avoid}.rc-gchart{break-after:avoid}table.rc-ft.rc-keep{break-inside:avoid}table.rc-ft caption{break-after:avoid}.rc a{color:inherit;text-decoration:none}}
`;
}

return {
  VERSION: 1, ORDER, WORDS, FILLS, STANCE, OUTSIDE, UNNAMED, MIN_BAR_PX: 120, BAR_UNITS: BW,
  season, ring: (frac, label, sub, tone, tick) => ring(frac, label, sub, tone, tick), goods, hands, pips, partners, outsideScope, outside, land, reserves, aptitudes, relations, compare, fromRanks, rank, head, table, css,
  // (V011: the routes between nations; a kind's symbol at text size)
  routes, symbol,
  // (V012: the approved symbols print-safe: one drawing (glyphSafe), a page's set drawn once and used by reference (glyphSet),
  // their inks by ink set (glyphVars))
  glyphSafe, glyphSet, glyphVars, GLYPH_BOX,
  // (for the checks and the page: the fills as the charts draw them, and the words and figures as they round them; a key's
  // sample with the tick of a need not all met)
  paint, swatch: kind => swatch(kind, 'food'), tickSwatch: (kind, tick) => tickSwatch(kind, tick), num, pc, pair, esc,
  // (V021: the land of a nation or a province: its kinds as a pie, its ore and soil against the whole map's; and for the checks, the
  // pie's measures, its fills, the inks of its kinds, the words' widths it measures by, and the ratings' figure and word)
  pie, rating, PIE, PIE_FILLS, LAND_INK, TEXT_CH, TEXT_ADV, textW, RATE_WORDS, rateOf, rateWord, pcOf,
};
});
