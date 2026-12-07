'use strict';
// What a building is called. Every building is of a family (see js/catalogue.js) and has a level, and its name
// follows both: a perimeter of level 1 is defensive stakes, of level 4 a stone curtain wall. It follows the people
// who built it as well: their culture (an elven perimeter is a thorn barrier, and at level 4 a living thorn rampart)
// and how advanced they are (a primitive people's high levels are big in number, in timber and in earth, not in
// masonry and machines; an advanced people's smelter is a foundry). And a few buildings are called otherwise in one
// kind of place: a temple's workshop is its scriptorium, its tavern its guesthouse.
// A name is only a name. What a building is (its key, its family, its level) and all it does stay as they are
// whatever it is called, and nothing here is asked whether a place may have a building at all.
//
// THIS FILE IS MADE, not written: by tools/names/make-buildnames.cjs, from this text (tools/names/buildnames.head.js)
// and the lists of names beside it (tools/names/<culture>.json, one to a culture, and generic.json). To change a
// name, change it in its list and make the file again; tools/checks/run-names.cjs then checks all of it.
const BuildNames = (() => {
  // The names, by culture; 'generic' are those of a people that has none of its own (and of a place in no nation).
  // In each set: names (by family, the five levels among a civilized people, "|" between them); kinds (by kind of
  // place and family: what it is called there); primitive and advanced (by family: the levels that are called
  // otherwise among such a people; an empty level is called as among the civilized). A name that is many already
  // ("open fields") ends in an asterisk: it takes no article, and "them" where another takes "one".
  const SETS = {
/*SETS*/
  };

  // (a name that says "village", "town" or "city" is said of such a place: elsewhere it says what the place is. So
  // a village bakehouse is a town bakehouse in a town, and a town archive a fort archive in a fortress)
  const PLACE = { village: 'village', town: 'town', city: 'city', fortress: 'fort', harbor: 'harbour', mine: 'camp', quarry: 'camp', forester: 'camp', temple: 'precinct', tower: 'tower', farm: 'farm' };
  const ADV = ['primitive', 'civilized', 'advanced'];
  const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const split = s => (typeof s === 'string' ? s.split('|') : null), many = new Set();
  // (every name that is many, as of() can give it out, with each word a place may be called by: known from the
  // start, so that isMany never depends on what was asked before it)
  for (const S of Object.values(SETS)) for (const L of [].concat(Object.values(S.names || {}), Object.values(S.primitive || {}), Object.values(S.advanced || {}), ...Object.values(S.kinds || {}).map(o => Object.values(o))))
    for (const n of split(L) || []) if (/\*$/.test(n)) for (const w of new Set(Object.values(PLACE))) many.add(n.replace(/\*$/, '').replace(/\b(village|town|city)\b/g, w));
  // The name a set has for a family at a level, in a kind of place and among a people of an advancement: the
  // kind's own form first, then the advancement's, then the civilized name. Nothing where the set has none.
  function entry(S, id, lv, cls, adv) {
    const at = L => { const a = split(L); return (a && a[lv - 1]) || null; };
    return (S.kinds && has(S.kinds, cls) && at(S.kinds[cls][id])) || (adv !== 'civilized' && S[adv] && at(S[adv][id])) || at(S.names[id]);
  }
  // What a building is called: k (its key, a family's key or its identity), who: { cls (the kind of place), lv (its
  // level, 1 to 5), culture (of the people; none, or one that has no names of its own yet: the generic names), adv
  // (their advancement; civilized where none is said) }.
  // Gives { name, many (it is many already), set (whose name it is: the culture's, or 'generic'), family }.
  function of(k, who) {
    who = who || {};
    const cls = has(PLACE, who.cls) ? who.cls : 'village', f = Catalogue.family(k, cls);
    if (!f) return { name: String(k), many: false, set: null, family: null };
    const lv = Math.max(1, Math.min(5, Math.round(who.lv) || 1)), adv = ADV.includes(who.adv) ? who.adv : 'civilized';
    const own = who.culture !== 'generic' && has(SETS, who.culture) ? entry(SETS[who.culture], f.id, lv, cls, adv) : null;
    let raw = own || entry(SETS.generic, f.id, lv, cls, adv) || f.ladder[lv - 1].toLowerCase();
    const plural = /\*$/.test(raw);
    raw = raw.replace(/\*$/, '');
    raw = raw.replace(/\b(village|town|city)\b/g, PLACE[cls]);
    if (plural) many.add(raw);
    return { name: raw, many: plural, set: own ? who.culture : 'generic', family: f.id };
  }
  const name = (k, who) => of(k, who).name;
  // Whether a name this has given is many already (so that a sentence can say "fields" and "a granary").
  const isMany = n => many.has(n);
  // The cultures that have names of their own.
  const cultures = () => Object.keys(SETS).filter(c => c !== 'generic');

  return { SETS, of, name, isMany, cultures };
})();
