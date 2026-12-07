// Makes js/descriptions.js from the texts in this folder (ticket T050): levels.json, how a building of each family looks
// and works at each level, and one file to a culture (generic.json, heartland.json, …), how that people builds and runs a
// building of each family. A building's description is its level's sentence and its people's.
//   node tools\descriptions\make-descriptions.cjs
// The texts are checked, and pinned, by tools\checks\run-descriptions.cjs. After making the file: raise its ?v= in
// index.html and build Mapster.html again.
'use strict';
const fs = require('fs'), path = require('path');
const here = __dirname, out = path.resolve(here, '..', '..', 'js', 'descriptions.js');
const ORDER = ['generic', 'heartland', 'sylvan', 'mountain', 'northern', 'desert', 'tropical', 'marsh', 'maritime', 'holy', 'dark', 'infernal', 'fungal'];
const text = f => { const s = fs.readFileSync(path.join(here, f), 'utf8'); return JSON.parse(s.charCodeAt(0) === 0xFEFF ? s.slice(1) : s); };
const levels = text('levels.json'), cultures = {};
for (const c of ORDER) { const d = text(c + '.json'); if (d.culture !== c) throw new Error(c + '.json is of "' + d.culture + '"'); cultures[c] = d.families; }
const q = s => JSON.stringify(String(s).trim());
let js = `// Mapster — what a building looks like and how it works: a description for every family, level and people (ticket T050).
// Made by tools/descriptions/make-descriptions.cjs from the texts in tools/descriptions: do not edit by hand.
// Descriptions.of(family, level, culture): the sentence of its level and the sentence of its people ('generic' where a
// people has none of its own). Nothing here changes what a building does.
const Descriptions = (() => {
  const LEVELS = {
`;
for (const id of Object.keys(levels)) js += `    ${id}: [${levels[id].map(q).join(', ')}],\n`;
js += '  };\n  const PEOPLE = {\n';
for (const c of ORDER) { js += `    ${c}: {\n`; for (const id of Object.keys(levels)) js += `      ${id}: ${q(cultures[c][id])},\n`; js += '    },\n'; }
js += `  };
  // (a level outside 1 to 5 is held to them; a culture with no texts of its own takes the generic ones)
  function of(family, level, culture) {
    const L = LEVELS[family];
    if (!L) return '';
    const lv = Math.max(1, Math.min(5, Math.round(level) || 1)), P = PEOPLE[culture] || PEOPLE.generic;
    return L[lv - 1] + ' ' + (P[family] || PEOPLE.generic[family] || '');
  }
  return { LEVELS, PEOPLE, of };
})();
`;
fs.writeFileSync(out, js);
console.log('made ' + path.relative(path.resolve(here, '..', '..'), out) + ': ' + Object.keys(levels).length + ' families, ' + ORDER.length + ' sets');
