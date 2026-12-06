// Makes js/buildnames.js: the text of buildnames.head.js with the lists of names written into it.
//   node tools\names\make-buildnames.cjs
// The lists are the .json files in this folder: generic.json and one to a culture (heartland.json, …), each
//   { "culture": "<key>", "names": { "H01": [five names], … 59 families … }, "kinds": { "temple": { "M06": [5], "H06": [5] } },
//     "primitive": { "<family>": [five names or null], … }, "advanced": { … }, "notes": "…" }
// A list is checked while it is written with validate-names.cjs, and all of them, as they stand in js/buildnames.js,
// by tools\checks\run-names.cjs. After making the file: raise its ?v= in index.html and build Mapster.html again.
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname, out = path.resolve(here, '..', '..', 'js', 'buildnames.js');
const IDS = ['H01', 'H02', 'H03', 'H04', 'H05', 'H06', 'F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08', 'R09', 'R10',
  'M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10', 'C01', 'C02', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'U01', 'U02', 'U03', 'U04', 'D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'D09'];
// (the cultures in the order the app has them; generic first)
const ORDER = ['generic', 'heartland', 'sylvan', 'mountain', 'northern', 'desert', 'tropical', 'marsh', 'maritime', 'holy', 'dark', 'infernal', 'fungal'];
const q = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const ladder = L => q(L.map(n => (n == null ? '' : String(n).trim())).join('|'));
const block = (name, set, pad) => { const keys = IDS.filter(id => set && set[id]); return keys.length ? `${pad}${name}: {\n` + keys.map(id => `${pad}  ${id}: ${ladder(set[id])},`).join('\n') + `\n${pad}},\n` : ''; };
function setText(d) {
  let s = `    ${d.culture}: {\n` + block('names', d.names, '      ');
  const kinds = Object.keys(d.kinds || {}).filter(c => Object.keys(d.kinds[c]).length);
  if (kinds.length) s += '      kinds: {\n' + kinds.map(c => `        ${c}: { ` + IDS.filter(id => d.kinds[c][id]).map(id => `${id}: ${ladder(d.kinds[c][id])}`).join(', ') + ' },').join('\n') + '\n      },\n';
  s += block('primitive', d.primitive, '      ') + block('advanced', d.advanced, '      ');
  return s + '    },';
}
// (a list saved by an editor that puts a byte order mark first is read all the same)
const text = f => { const s = fs.readFileSync(path.join(here, f), 'utf8'); return s.charCodeAt(0) === 0xFEFF ? s.slice(1) : s; };
const lists = fs.readdirSync(here).filter(f => /\.json$/.test(f)).sort().map(f => JSON.parse(text(f)));
for (const d of lists) if (!ORDER.includes(d.culture)) throw new Error(`"${d.culture}" is no culture and not "generic"`);
if (new Set(lists.map(d => d.culture)).size !== lists.length) throw new Error('two lists are of the same culture');
if (!lists.some(d => d.culture === 'generic')) throw new Error('there is no generic.json');
lists.sort((a, b) => ORDER.indexOf(a.culture) - ORDER.indexOf(b.culture));
const head = fs.readFileSync(path.join(here, 'buildnames.head.js'), 'utf8').replace(/\r\n/g, '\n');
if (!head.includes('/*SETS*/')) throw new Error('buildnames.head.js has no place for the lists (/*SETS*/)');
fs.writeFileSync(out, head.replace('/*SETS*/', () => lists.map(setText).join('\n')));
console.log('made js/buildnames.js: ' + lists.map(d => d.culture + ' (' + Object.keys(d.names).length + ')').join(', '));
