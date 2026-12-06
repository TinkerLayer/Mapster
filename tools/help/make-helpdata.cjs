'use strict';
// H002: makes js/helpdata.js, the built-in help the app reads, from tools/help/entries/*.json (the entries), tools/help/
// glossary.json (the terms) and tools/help/controls.json (the inventory: each control's priority, and the figures its
// tokens stand for). It holds them to the writing checker first (tools/help/check.cjs): an error stops it, and nothing
// is written. Only what the coverage and stale checks report is let through (an entry whose control changed or is not
// in the inventory, until H007 makes those checks enforcing): such an entry is written as it is, and reported.
//
//   node tools/help/make-helpdata.cjs           check, then write js/helpdata.js
//   node tools/help/make-helpdata.cjs --check   check, and say whether js/helpdata.js is as it would be written
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..');
const Check = require('./check.cjs');
const OUT = path.join(root, 'js', 'helpdata.js');
// (the rules the coverage and stale checks report, never enforced until H007; tools/checks/run-help.cjs says them)
// (an entry that other controls take, one of which has changed since, is stale for that one: same.sig)
const REPORT_ONLY = ['sig.stale', 'same.sig', 'id.exists', 'see.exists'];
const TEXT = ['tip', 'name', 'what', 'changes', 'good'];

// What a token stands for, from the control's signature: its range, its default in words, its choices, its label
function figures(c) {
  const s = (c && c.signature) || {}, d = {}, ok = v => v != null && v !== 'varies' && v !== 'from the map';
  for (const k of ['min', 'max', 'step']) if (ok(s[k])) d[k] = String(s[k]);
  const opts = Array.isArray(s.options) ? s.options : null;
  if (opts) d.options = opts.map(o => o[1]);
  if (ok(s.value)) {
    const o = opts && opts.find(q => q[0] === s.value || q[1] === s.value);
    d.default = typeof s.value === 'boolean' ? (s.value ? 'ticked' : 'not ticked') : o ? o[1] : String(s.value);
  }
  if (c && c.label) d.label = c.label;
  return d;
}
function make() {
  const R = Check.run({ entries: 'tools/help/entries', glossary: 'tools/help/glossary.json', controls: 'tools/help/controls.json' });
  const errors = [], reported = [];
  for (const r of R.results) for (const x of r.errors) (REPORT_ONLY.includes(x.rule) ? reported : errors).push(`${r.id}: [${x.rule}] ${x.msg}`);
  const C = JSON.parse(fs.readFileSync(path.join(root, 'tools/help/controls.json'), 'utf8')), byId = new Map(C.controls.map(c => [c.id, c]));
  const { list, ctx } = Check.load({ entries: 'tools/help/entries', glossary: 'tools/help/glossary.json', controls: 'tools/help/controls.json' });
  const entries = {}, alias = {}, labels = {};
  for (const { e } of list.slice().sort((a, b) => a.e.id.localeCompare(b.e.id))) {
    const c = byId.get(e.id), out = { p: c ? c.priority : null };
    for (const k of TEXT.concat(['terms', 'see'])) if (e[k] != null && !(Array.isArray(e[k]) && !e[k].length)) out[k] = e[k];
    out.since = e.since; out.sig = e.sig; out.d = figures(c);
    entries[e.id] = out;
    for (const id of e.same || []) alias[id] = e.id;
    // (the controls an entry points to: their labels, for its links)
    const refs = [].concat(e.see || [], ...TEXT.map(k => [...String(e[k] || '').matchAll(/\{see:([^}]+)\}/g)].map(m => m[1])));
    for (const id of refs) { const d = byId.get(id); if (d) labels[id] = d.label; }
  }
  const glossary = {};
  for (const [t, T] of [...ctx.glossary].sort((a, b) => a[0].localeCompare(b[0]))) glossary[t] = Object.assign({ say: T.say }, T.forms && T.forms.length ? { forms: T.forms } : null);
  const data = { v: 1, entries, alias: Object.fromEntries(Object.entries(alias).sort((a, b) => a[0].localeCompare(b[0]))), labels: Object.fromEntries(Object.entries(labels).sort((a, b) => a[0].localeCompare(b[0]))), glossary, patterns: C.patterns || [] };
  const text = '// The built-in help: its entries, keyed by the ids of the controls (js/helpids.js), its glossary and the patterns of the\n'
    + '// labels made at run time. Made by node tools/help/make-helpdata.cjs from tools/help/entries/*.json, tools/help/glossary.json\n'
    + '// and tools/help/controls.json (H002): never edit it by hand. Change those files and make it again.\n'
    + '(typeof window !== \'undefined\' ? window : globalThis).HelpData = ' + JSON.stringify(data, null, 1) + ';\n';
  return { text, errors, reported, entries: list.length, terms: ctx.glossary.size, aliases: Object.keys(alias).length };
}
module.exports = { make, figures, REPORT_ONLY, OUT };

if (require.main === module) {
  const M = make();
  for (const x of M.errors) console.log('error  ' + x);
  for (const x of M.reported) console.log('report ' + x);
  if (M.errors.length) { console.log(`not made: ${M.errors.length} errors in the entries or the glossary`); process.exit(1); }
  const was = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
  if (process.argv.includes('--check')) {
    const same = was === M.text;
    console.log(same ? `js/helpdata.js is as made: ${M.entries} entries (${M.aliases} more controls take one of them), ${M.terms} terms` : 'js/helpdata.js is not as the help files make it: run node tools/help/make-helpdata.cjs');
    process.exit(same ? 0 : 1);
  }
  fs.writeFileSync(OUT, M.text);
  console.log(`${was === M.text ? 'js/helpdata.js unchanged' : 'made js/helpdata.js'}: ${M.entries} entries (${M.aliases} more controls take one of them), ${M.terms} terms, ${Buffer.byteLength(M.text)} bytes`);
}
