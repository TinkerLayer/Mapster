'use strict';
// H001: the checker of the built-in help. It holds every entry of help (tools/help/entries/*.json) and every term of
// the glossary (tools/help/glossary.json) to the contract (tools/help/schema.json) and to the writing rules
// (tools/help/README.md, "Writing"): what a script can check, it checks; what it cannot, it leaves to the reader.
//
// node tools/help/check.cjs [--entries <folder or file>] [--glossary <file>] [--controls <file>]
// node tools/help/check.cjs --test   (the samples in tools/help/samples: the good ones must pass, and every bad one must
//                                     fail for the reason it names)
// Exit code 1 on any error (a warning does not fail).
const fs = require('fs'), path = require('path');
const here = __dirname, root = path.resolve(here, '..', '..');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const SCHEMA = JSON.parse(fs.readFileSync(path.join(here, 'schema.json'), 'utf8'));
const TEXT = ['tip', 'name', 'what', 'changes', 'good'];

// ---------- the writing rules: word lists ----------
// (American spellings and their British forms, as Mapster writes them; an -ize word is written -ise, but for the terms
// the app has in its own words: "civilized", an advancement)
const US = { color: 'colour', colors: 'colours', colored: 'coloured', coloring: 'colouring', favorite: 'favourite', favor: 'favour', honor: 'honour', behavior: 'behaviour', neighbor: 'neighbour', neighbors: 'neighbours', harbor: 'harbour', harbors: 'harbours', center: 'centre', centers: 'centres', centered: 'centred', gray: 'grey', defense: 'defence', offense: 'offence', catalog: 'catalogue', meter: 'metre', meters: 'metres', liter: 'litre', traveled: 'travelled', traveling: 'travelling', canceled: 'cancelled', modeling: 'modelling', labeled: 'labelled', jewelry: 'jewellery', plow: 'plough', plows: 'ploughs', plowed: 'ploughed', arbor: 'arbour', mold: 'mould', fulfill: 'fulfil', skeptical: 'sceptical', aluminum: 'aluminium', artifact: 'artefact', whiskey: 'whisky' };
// (words in -ize that are no American spelling: a size and its kin, a prize, maize; and the app's own term)
const IZE_OK = /size|^(civilized|prize|prizes|seize|seized|seizes|maize|capsize|capsized|baize)$/;
// (words a plain help does without, and what to write instead)
const AVOID = { 'pop-up': 'field', 'popup': 'field', 'click on': 'click', 'e.g.': 'for example', 'i.e.': 'that is', 'etc.': 'and so on (or name them)', 'simply': '(leave it out)', 'obviously': '(leave it out)' };
const PASSIVE = /\b(is|are|was|were|be|been|being)\s+(\w+ed|built|made|drawn|shown|given|taken|kept|set|laid|found|thrown|known|done|seen|written|left|held|put|cut|won|sold|paid|brought|bought|grown|run|begun)\b/gi;
// (V016: figures the program's code holds, by the name of their token {code:<name>}: read from the code itself, so that the
// help cannot drift from it; each with the area of controls whose help may not type it by hand)
const CODE = (() => {
  const out = {}, file = path.join(root, 'js', 'report.js'), src = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  for (const [name, re] of [['cards-page', /\bconst CARDS_PAGE = (\d+);/], ['reduced-at', /\bconst REDUCED_AT = (\d+);/]]) { const m = re.exec(src); if (m) out[name] = { value: +m[1], of: 'dlg.export.report' }; }
  return out;
})();
const NOT = /\b(not|never|nothing|no\b|none|stays|stay|unchanged|leaves .* as it is|only)\b/i;
const words = s => String(s || '').trim().split(/\s+/).filter(Boolean);
const sentences = s => String(s || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?:;])\s+(?=[A-Z0-9{(“"])/).filter(x => /\w/.test(x));

// ---------- one entry ----------
function checkEntry(e, ctx) {
  const errors = [], warns = [], err = (rule, msg) => errors.push({ rule, msg }), warn = (rule, msg) => warns.push({ rule, msg });
  const C = ctx.controls.get(e.id), P = C ? C.priority : null;
  // (the schema)
  for (const [k, f] of Object.entries(SCHEMA.entry)) {
    const v = e[k], need = f.need === 'always' || (f.need === 'p1' && P === 'P1');
    if (v == null || v === '') { if (need) err('schema.need', `it has no ${k}${f.need === 'p1' ? ' (a P1 control’s entry needs it)' : ''}`); continue; }
    if (f.type === 'string' && typeof v !== 'string') err('schema.type', `${k} is not a text`);
    if (f.type === 'array' && !(Array.isArray(v) && v.every(x => typeof x === 'string'))) err('schema.type', `${k} is not a list of texts`);
    if (f.max && typeof v === 'string' && v.length > f.max) err(k === 'tip' ? 'schema.tip' : 'schema.max', `${k} is ${v.length} characters long, over ${f.max}`);
    if (f.pattern && typeof v === 'string' && !new RegExp(f.pattern).test(v)) err('schema.pattern', `${k} “${v}” is not of the form ${f.pattern}`);
  }
  for (const k of Object.keys(e)) if (!SCHEMA.entry[k]) err('schema.unknown', `it has a field the contract does not know: ${k}`);
  if (typeof e.tip === 'string' && (sentences(e.tip).length > 1 || /\n/.test(e.tip))) err('schema.tip', 'the tip is more than one line or one sentence');
  // (its control: there, a control, and the same as when the entry was written)
  if (!C) err('id.exists', `no control ${e.id} in ${path.relative(root, ctx.controlsFile)}: it was removed or its id changed`);
  else {
    if (P === 'P3') err('id.p3', `${e.id} is no control (P3): it takes no help`);
    if (e.sig && e.sig !== C.sig) err('sig.stale', `the control changed since the entry was written (sig ${e.sig}, now ${C.sig}): read the entry again, and set its sig anew`);
  }
  for (const id of [].concat(e.see || [], e.same || [])) if (!ctx.controls.has(id)) err('see.exists', `it points to ${id}, which is no control`);
  for (const id of e.same || []) { const D = ctx.controls.get(id); if (D && C && D.sig !== C.sig && JSON.stringify(Object.assign({}, D.signature, { label: '' })) !== JSON.stringify(Object.assign({}, C.signature, { label: '' }))) err('same.sig', `${id} does not have the same signature as ${e.id}: give it an entry of its own`); }
  // (the writing)
  const text = TEXT.map(k => e[k]).filter(x => typeof x === 'string');
  writing(text, e, C, ctx, err, warn);
  return { errors, warns };
}
// The writing rules, over the texts of an entry or of a term
function writing(text, e, C, ctx, err, warn) {
  const all = text.join(' '), lower = all.toLowerCase();
  // British spelling
  for (const w of new Set(lower.match(/[a-z][a-z’'-]*[a-z]/g) || [])) {
    if (Object.prototype.hasOwnProperty.call(US, w) && US[w]) err('spell.british', `“${w}”: write “${US[w]}”`);
    else if (/iz(e|ed|es|ing|ation|ations)$/.test(w) && !IZE_OK.test(w)) err('spell.british', `“${w}”: Mapster writes -ise (${w.replace(/iz(?=e|ed|es|ing|ation)/, 'is')})`);
  }
  // sentences under twenty words on average, none run on
  const S = text.flatMap(sentences), n = S.reduce((a, s) => a + words(s).length, 0);
  if (S.length && n / S.length >= 20) err('words.sentence', `its sentences are ${(n / S.length).toFixed(1)} words long on average: keep them under 20`);
  for (const s of S) if (words(s).length > 35) err('words.sentence', `a sentence of ${words(s).length} words: “${s.slice(0, 60)}…”`);
  // words a plain help does without
  for (const [w, instead] of Object.entries(AVOID)) if (new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)', 'i').test(all)) err('words.avoid', `“${w}”: ${instead}`);
  // active voice: a warning, as a script cannot tell for sure
  for (const m of all.matchAll(PASSIVE)) warn('voice.passive', `“${m[0]}”: could it be said actively?`);
  if (!e) return;
  // the terms it uses: each in the glossary and named in its terms, so that its field links it
  const listed = new Set((e.terms || []).map(t => t.toLowerCase()));
  for (const t of listed) if (!ctx.glossary.has(t)) err('words.terms', `“${t}” is named in its terms but is no term of the glossary`);
  for (const [t, T] of ctx.glossary) {
    const forms = [t, ...(T.forms || [])].map(f => f.toLowerCase());
    if (forms.some(f => new RegExp('(^|[^a-z])' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(lower)) && !listed.has(t)) err('words.terms', `it uses “${t}”, a term of the glossary, without naming it in its terms`);
  }
  // a P1 entry says what does not change
  if (C && C.priority === 'P1' && typeof e.changes === 'string' && !NOT.test(e.changes)) err('words.not', 'its “changes” does not say what is not affected (“… does not change”, “only …”, “nothing …”)');
  // tokens: each resolves; no figure the program knows is typed by hand
  const sig = (C && C.signature) || {};
  for (const m of all.matchAll(/\{([a-z]+)(?::([^}]*))?\}/g)) {
    const [tok, name, rest] = m;
    if (name === 'see') { if (!ctx.controls.has(rest)) err('tokens.unknown', `${tok}: no control ${rest}`); continue; }
    if (name === 'code') { if (!CODE[rest]) err('tokens.unknown', `${tok}: the code holds no figure ${rest} (${Object.keys(CODE).join(', ') || 'none found'})`); continue; }
    const key = { min: 'min', max: 'max', step: 'step', default: 'value', options: 'options', label: 'label' }[name];
    if (!key) { err('tokens.unknown', `${tok} is no token (${Object.keys(SCHEMA.tokens).filter(k => k !== 'about').join(', ')})`); continue; }
    if (sig[key] == null || sig[key] === 'varies' || sig[key] === 'from the map') err('tokens.unknown', `${tok} resolves to nothing for ${C ? C.id : 'this control'}: its signature has no ${key} of its own`);
  }
  const known = ['min', 'max', 'step', 'value'].map(k => sig[k]).filter(v => v != null && v !== 'varies' && !isNaN(+v)).map(Number);
  // (the code's figures of the area this entry's control stands in)
  const coded = Object.entries(CODE).filter(([, f]) => C && String(C.id).startsWith(f.of));
  for (const m of all.replace(/\{[^}]*\}/g, ' ').matchAll(/(?<![\w.])(\d+(?:[.,]\d+)?)(?![\w])/g)) {
    const v = +m[1].replace(',', '.'), c = coded.find(([, f]) => f.value === v);
    if (c) err('tokens.byhand', `${m[1]} is typed by hand where the program's code holds it: write {code:${c[0]}}`);
    else if (known.includes(v)) err('tokens.byhand', `${m[1]} is typed by hand where the program knows it: write {min}, {max}, {step} or {default}`);
  }
}
// The glossary's terms, by the same rules (a term may use other terms; it need not name them)
function checkGlossary(G) {
  const out = [];
  for (const [t, T] of G) {
    const errors = [], warns = [], err = (rule, msg) => errors.push({ rule, msg }), warn = (rule, msg) => warns.push({ rule, msg });
    for (const [k, f] of Object.entries(SCHEMA.term)) if (f.need === 'always' && !T[k]) err('schema.need', `the term has no ${k}`);
    for (const k of Object.keys(T)) if (!SCHEMA.term[k]) err('schema.unknown', `the term has a field the contract does not know: ${k}`);
    if (T.say) writing([T.say], null, null, null, err, warn);
    out.push({ id: 'glossary: ' + t, errors, warns });
  }
  return out;
}

// ---------- loading ----------
function load({ entries, glossary, controls }) {
  const controlsFile = path.resolve(root, controls), J = JSON.parse(fs.readFileSync(controlsFile, 'utf8'));
  const ctx = { controls: new Map(J.controls.map(c => [c.id, c])), controlsFile, glossary: new Map() };
  if (glossary && fs.existsSync(path.resolve(root, glossary))) { const G = JSON.parse(fs.readFileSync(path.resolve(root, glossary), 'utf8')); for (const [t, T] of Object.entries(G.terms || {})) ctx.glossary.set(t.toLowerCase(), T); }
  const list = [], p = entries && path.resolve(root, entries);
  const files = !p || !fs.existsSync(p) ? [] : fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter(f => f.endsWith('.json')).map(f => path.join(p, f)) : [p];
  for (const f of files) { const F = JSON.parse(fs.readFileSync(f, 'utf8')); for (const e of F.entries || []) list.push(Object.assign({ file: path.relative(root, f) }, { e })); }
  return { ctx, list };
}
// (an id with two entries: one entry a control)
function twice(list) { const ids = new Map(), out = []; for (const { file, e } of list) { if (ids.has(e.id)) out.push({ id: e.id, rule: 'id.twice', msg: `${e.id} has two entries (${ids.get(e.id)} and ${file})` }); else ids.set(e.id, file); } return out; }
function run(opts) {
  const { ctx, list } = load(opts), results = [];
  for (const { file, e } of list) results.push(Object.assign({ id: e.id, file }, checkEntry(e, ctx)));
  for (const t of twice(list)) results.find(r => r.id === t.id).errors.push({ rule: t.rule, msg: t.msg });
  results.push(...checkGlossary(ctx.glossary));
  return { results, entries: list.length, terms: ctx.glossary.size };
}
const say = R => { for (const r of R.results) for (const x of r.errors) console.log(`error  ${r.id}: [${x.rule}] ${x.msg}`); for (const r of R.results) for (const x of r.warns) console.log(`warn   ${r.id}: [${x.rule}] ${x.msg}`); };

module.exports = { checkEntry, checkGlossary, writing, load, run, US, AVOID, CODE };

if (require.main === module) {
  const controls = arg('--controls', 'tools/help/controls.json');
  if (argv.includes('--test')) {
    // (the samples: the good ones pass, and each bad one fails for the reason it names, and the glossary's samples pass)
    const glossary = 'tools/help/samples/glossary.json', good = run({ entries: 'tools/help/samples/entries-good.json', glossary, controls });
    say(good);
    const goodErr = good.results.reduce((a, r) => a + r.errors.length, 0);
    console.log(`good samples: ${good.entries} entries and ${good.terms} terms, ${goodErr} errors`);
    const { ctx, list: goodList } = load({ entries: 'tools/help/samples/entries-good.json', glossary, controls }), bad = JSON.parse(fs.readFileSync(path.join(root, 'tools/help/samples/entries-bad.json'), 'utf8')).entries;
    let missed = 0;
    for (const b of bad) {
      const e = Object.assign({}, b); delete e.expect; delete e.because;
      const r = checkEntry(e, ctx), got = r.errors.map(x => x.rule);
      // (each is checked with the good samples beside it, as a file of entries is: so that an id given a second entry
      // is found)
      for (const t of twice(goodList.concat([{ file: 'entries-bad.json', e }]))) got.push(t.rule);
      const ok = got.includes(b.expect);
      if (!ok) missed++;
      console.log(`${ok ? 'caught' : 'MISSED'}  ${b.expect}: ${b.because}${ok ? '' : ` (it gave: ${got.join(', ') || 'nothing'})`}`);
    }
    console.log(`bad samples: ${bad.length - missed} of ${bad.length} caught`);
    process.exitCode = goodErr || missed ? 1 : 0;
  } else {
    const R = run({ entries: arg('--entries', 'tools/help/entries'), glossary: arg('--glossary', 'tools/help/glossary.json'), controls });
    say(R);
    const n = R.results.reduce((a, r) => a + r.errors.length, 0), w = R.results.reduce((a, r) => a + r.warns.length, 0);
    console.log(`${R.entries} entries and ${R.terms} terms checked: ${n} errors, ${w} warnings${R.entries ? '' : ' (there are no entries yet: H002 writes the first)'}`);
    process.exitCode = n ? 1 : 0;
  }
}
