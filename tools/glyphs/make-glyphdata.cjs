'use strict';
// V004: makes js/glyphdata.js, the data the building symbols' engine (js/glyphs.js) draws from, out of the
// specification (tools/glyphs/spec: each family's frame, the twelve dresses, the advancements, the ways a people builds
// its own) and the catalogue
// (js/catalogue.js: the materials a family's five levels are of, where it names them). Only what the engine reads goes
// in: the reasons and descriptions stay in the specification. Like js/buildnames.js, it is never edited by hand.
//
//   node tools/glyphs/make-glyphdata.cjs           write js/glyphdata.js
//   node tools/glyphs/make-glyphdata.cjs --check   say whether js/glyphdata.js is as it would be written
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..', '..'), OUT = path.join(root, 'js', 'glyphdata.js');
const spec = f => JSON.parse(fs.readFileSync(path.join(__dirname, 'spec', f), 'utf8'));

function make() {
  const ctx = vm.createContext({ console });
  vm.runInContext(fs.readFileSync(path.join(root, 'js/catalogue.js'), 'utf8'), ctx, { filename: 'js/catalogue.js' });
  const C = vm.runInContext('Catalogue', ctx), F = spec('families.json'), K = spec('cultures.json'), L = spec('ladder.json'), M = spec('methods.json'), CG = spec('chains-goods.json');
  // (a chain's building by its key, as the catalogue gives its family)
  const fam = k => { const f = C.family(k); if (!f) throw new Error('chains: the building ' + k + ' has no family'); return f.id; };
  const data = {
    v: 1,
    // (each family's frame, and the material of each of its five levels where the catalogue names them)
    families: F.families.map(f => Object.assign({ id: f.id, frame: f.frame }, C.byId[f.id] && C.byId[f.id].form ? { form: C.byId[f.id].form.slice() } : null)),
    // (the dresses as the engine reads them: every token, and the accent on light paper and on dark)
    dresses: K.dresses.map(d => { const o = {}; for (const k of ['key', 'profile', 'base', 'material', 'yard', 'wallTop', 'towerTop', 'ornament', 'crop', 'furnace', 'accent', 'accentDark']) if (d[k] != null) o[k] = d[k]; return o; }),
    advancements: L.advancement.map(a => a.key),
    // (the ways a people builds its own, V008: its culture, the part of its way, the families of that part and the level
    // it is had from)
    ways: M.variants.map(v => ({ culture: v.culture, part: v.part, families: M.parts[v.part].families.slice(), from: v.fromLevel || 1 })),
    // (the chains, V009: each step's good or building with its family, a store, the buildings a service chain is; and
    // the goods' aliases, a repair shop's parts being iron)
    // (P008: a chain of works as its rows of steps, each work with the goods it takes besides its main one (also), the fuel it
    // burns (fuel) and the name of a workshop's specialty (name); the advancement it is drawn at where its works want one (adv).
    // Repairs keep one line, "layout": "line")
    chains: CG.chains.map(ch => {
      const step = s => (s.won ? { won: s.won } : s.work ? Object.assign({ work: s.work, family: fam(s.work), from: s.from, makes: s.makes }, s.also ? { also: s.also.slice() } : null, s.fuel ? { fuel: s.fuel.slice() } : null, s.name ? { name: s.name } : null, s.or ? { or: s.or.slice() } : null) : Object.assign({ use: s.use }, s.or ? { or: s.or.slice() } : null));
      const rows = ch.rows ? ch.rows.map(r => r.map(step)) : ch.layout !== 'line' && (ch.steps || []).some(s => s.work) ? [(ch.steps || []).map(step)] : null;
      return Object.assign({ key: ch.key }, ch.adv ? { adv: ch.adv } : null, { steps: (ch.steps || (ch.rows ? ch.rows.flat() : [])).map(step) }, rows ? { rows } : null, { store: ch.store ? { key: ch.store, family: fam(ch.store) } : null, serves: (ch.serves || []).map(k => ({ key: k, family: fam(k) })) });
    }),
    // (P008: the goods the engine draws, the trade's goods, their parts and the goods drawn only in chains (display); of each part
    // and display good, the good it is of; the aliases, forms drawn as their good)
    goods: (CG.goods || []).concat(CG.parts || [], CG.display || []).map(g => g.key),
    goodParts: Object.fromEntries((CG.parts || []).concat(CG.display || []).map(g => [g.key, g.of])),
    goodAliases: Object.assign({}, CG.aliases || {}),
  };
  return '// The data of the building symbols (js/glyphs.js): each family\'s frame and the materials of its levels, the twelve\n'
    + '// dresses, the advancements, the ways a people builds its own. Made by node tools/glyphs/make-glyphdata.cjs from\n'
    + '// tools/glyphs/spec and js/catalogue.js\n'
    + '// (V004): never edit it by hand. Change those and make it again.\n'
    + '(function (root, D) { if (typeof module === \'object\' && module.exports) module.exports = D; else root.GlyphData = D; })(typeof window !== \'undefined\' ? window : globalThis, '
    + JSON.stringify(data, null, 1) + ');\n';
}
module.exports = { make, OUT };

if (require.main === module) {
  const text = make(), was = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
  if (process.argv.includes('--check')) { console.log(was === text ? 'js/glyphdata.js is as made' : 'js/glyphdata.js is not as the specification makes it: run node tools/glyphs/make-glyphdata.cjs'); process.exit(was === text ? 0 : 1); }
  fs.writeFileSync(OUT, text);
  console.log(`${was === text ? 'js/glyphdata.js unchanged' : 'made js/glyphdata.js'} (${Buffer.byteLength(text)} bytes)`);
}
