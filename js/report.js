// Mapster — the politics and economy report's model (ticket T043, design 2.11). Presentation-neutral: what a report
// says, built from one snapshot of the world (S) and of its trade (E), which it reads and never changes; the export
// dialog (T044) chooses, the renderer (T045) writes it out.
//
//   Report.model(S, E, look, sel) -> { sections, totals, counts, cats, mode }
//   look (from the app): regionsAt(x, y) -> { nation, province }; reserveOf(p); buildingName(p, row); cap(key, cls);
//     groundAt(x, y) -> { terrain, biome, water }; markKind(kind) -> its name.
//   sel (every part optional):
//     types:      { nation, province, settlement, landmark }, each true unless set false;
//     nations, provinces, places, landmarks: 'all' (the default) or a list of ids. A type with no list of its own
//                 follows its parents: chosen nations bound their provinces, chosen nations and provinces their
//                 places and landmarks. A list of its own is taken as it is (a child chosen by itself);
//     omit:       ids left out whatever else is chosen (an omission is never restored by a parent or a list);
//     cats:       { identity, geography, culture, policies, aptitudes, relations, population, kind, buildings,
//                 chains, production, trade, terrain, reserves, landmark }, each true unless set false;
//     detail:     'summary' (the default: SUMMARY's categories) or 'detail' (every category chosen);
//     totals:     'selected' (the default: of the sections in the report) or 'territory' (also of the whole
//                 territory of the chosen nations, or of the map: never with omitExcluded);
//     omitExcluded: false (the default). By default an entity left out has no section of its own, but other sections
//                 still name it, in plain text (a reference with section: false). With omitExcluded nothing names it:
//                 no reference, id or figure of its own; what an included place or nation trades with it is summed as
//                 "partners outside report scope", and a region's figures are those of its included places. Where an
//                 entry lies (its nation and province, a nation's capital) is then false, as against null for none.
// Figures of a season are rates (production.rates: true); reserves are an ideal and room (reserves.ideal: true),
// never a stock. A landmark, and a ruin, has no economy ('not applicable'): none is invented.
//
// What the graphic report draws (ticket V001: the data contract; output/economy-handoffs/V001/data-contract.md has it in
// full). Added beside what there was, never in it: every section has `charts` beside its `fields`, and the model has
// `charts` of its own; nothing of `fields`, `totals`, `counts`, `cats` or `mode` changed (the plain report's regression,
// tools/checks/lib/plain.js, leaves charts out and finds the rest as the code of T053.R03 wrote it). The figures are the
// trade's own, read as the Trade window reads them (placeSummary, handsOf, seasonGauges, byPartner and summaryOfNation in
// js/app.js), so that a chart says what the Trade tab says; a category off is off in charts too (shares by it, totals
// apart: those are given as totals are). Omission-safe by construction: an entity is named only through ref(), so that
// nothing names one omitted completely; a figure of a region, of the report or of a rank is of the places in scope only;
// what a place or a nation trades with what is omitted completely is summed apart (outside: loads by good, no count).
//   a settlement's charts: place (its symbol: kind, stage, capital, the people whose names its buildings bear, its
//     advancement, its style on the map); season (food and timber: need, had and the share met, or null where it needs
//     none; hands at work: atWork, pop, share); goods (a row a good: need, had, own, inn, short; made, kept, out, spare:
//     the Trade window's goods chart); short (its shortages, the costliest first: good, loads, why, and near: the
//     nearest maker beyond reach, a reference, null where there is none or it is omitted completely); hands (at the land,
//     at crafts, running the place, with no work; work, pop, want, lack, short); cut (no road reaches it); buildings (a row
//     a building, as fields.buildings: key, family (its catalogue identity, H01 ...), group, level, cap, count, culture
//     and advancement (its symbol's dress), way (where its people build it their own way: culture and part), state);
//     chains (a chain a list of steps: won, work (a building turning one good into another, its state), use, and the
//     service steps; each with its goods and loads); partners (from and to: a row a partner, a reference with loads,
//     goods and force; outside where omitted completely); share (hands, trade and each good made: value, of, share,
//     rank, n among the report's settlements).
//   a nation's: seat (its capital's symbol, where it is named), season, goods (its places in scope; inn and out across
//     its borders), hands, partners (nation by nation, from its places in scope), share; a province's: season, goods
//     (inn and out across its bounds), hands, share; a landmark's: mark (kind, form, the people of where it lies, size);
//     since V013 (the owner's answer to Q11 of V002) a landmark's words (its form in the map's words) and raises (the places
//     whose danger it raises), a settlement's danger (its figure, rung and reasons, as the app's dangerAt weighs them) and a
//     ruin's raises: look.danger and look.markWords, named only through ref(); since V021 a nation's and a province's land
//     (the land of its whole territory: cells, its kinds by share, the largest first, each { key, name, share }, and ore and
//     fert, each { mean, map }: its mean over its land and the whole map's over all its land, of what the trade's mines and
//     farms work), where Land and resources is ticked, in a summary too: look.landOf(region).
//   the model's: totals (selected, and territory where it is given: season, goods, hands) and ranks (by kind: hands,
//     trade and each good made, the most first); since V011 tree (the report as the hierarchy of Q1: nations, their
//     provinces, their places; groups of what has no nation here; the landmarks apart) and routes (the main trade routes
//     between nations, Q8), each partner through the one rule of partners outside report scope (partyOf, below).
// Report.html(M, meta) writes the plain page (T045); with meta.style 'graphic' the graphic page of the redesign (V011).
const Report = (() => {
  const TYPES = ['nation', 'province', 'settlement', 'landmark'];
  const CATS = ['identity', 'geography', 'culture', 'policies', 'aptitudes', 'relations', 'population', 'kind', 'buildings', 'chains', 'production', 'trade', 'terrain', 'reserves', 'landmark'];
  const KIND = { nation: 'Nation', province: 'Province', settlement: 'Settlement', landmark: 'Landmark' };
  // (what a summary says; a detailed report says every category chosen)
  const SUMMARY = ['identity', 'geography', 'culture', 'policies', 'population', 'kind', 'production', 'trade', 'landmark'];
  const OUTSIDE = 'partners outside report scope';
  // (P007/P008 of the production chains: the chains of the trade as the approved design has them, eighteen, in order: each its key,
  // its title, the advancement its works are drawn at where they want one, and its rows of steps: a good won, a work (its building,
  // the good it takes, the goods it takes besides, the fuel it burns, the good it makes; a workshop's specialty by name), the good
  // had at the end; a store; the buildings a service chain is. The chain symbols are composed by these (tools/glyphs/spec/
  // chains-goods.json, held to them by tools/glyphs/validate.cjs); the report's chains by place, figures from the trade's accounts,
  // come with the switch accounts (P007). Until then the report's chains are CHAIN_STEPS', below)
  const CW = (work, from, makes, more) => Object.assign({ work, from, makes }, more || null);
  const CHAIN_DEF = [
    { key: 'grain', title: 'Grain, flour and bread', rows: [[{ won: 'grain' }, CW('mill', 'grain', 'flour'), CW('bakery', 'flour', 'bread', { fuel: ['timber'] }), { use: 'food' }]], store: 'granary' },
    { key: 'preserve', title: 'Fish, meat and provisions', rows: [[{ won: 'fish' }, { won: 'meat' }, CW('smokehouse', 'catch', 'provisions', { fuel: ['timber'] }), { use: 'food' }]] },
    { key: 'dairy', title: 'Milk, cheese and butter', rows: [[{ won: 'milk' }, CW('dairy', 'milk', 'cheese', { fuel: ['timber'] }), { use: 'food' }]], store: 'barn' },
    { key: 'saw', title: 'Timber and boards', rows: [[{ won: 'timber' }, CW('sawmill', 'timber', 'boards'), { use: 'timber' }]], store: 'timberyard' },
    { key: 'mason', title: 'Stone', rows: [[{ won: 'stone' }, CW('masonry', 'stone', 'blocks'), { use: 'stone' }]] },
    { key: 'iron', title: 'Ore to iron', rows: [[{ won: 'ore' }, CW('oreyard', 'ore', 'prepared'), CW('bloomery', 'prepared', 'iron', { fuel: ['timber'] }), { use: 'iron' }]] },
    { key: 'forge', title: 'Tools, arms and engines', adv: 'advanced', rows: [
      [CW('smithy', 'iron', 'tools', { fuel: ['timber'] }), { use: 'tools' }],
      [CW('armoury', 'iron', 'arms', { also: ['leather'], fuel: ['timber'] }), { use: 'arms' }],
      [CW('engineworks', 'iron', 'engines', { also: ['tools', 'boards'] }), { use: 'engines' }]] },
    { key: 'spin', title: 'Wool, yarn, cloth and clothing', rows: [[{ won: 'wool' }, CW('spinning', 'wool', 'yarn'), CW('looms', 'yarn', 'cloth'), CW('tailoring', 'cloth', 'clothing'), { use: 'cloth' }]] },
    { key: 'tan', title: 'Hides and leather', rows: [
      [{ won: 'hides' }, CW('tannery', 'hides', 'leather', { fuel: ['timber'] }), { use: 'wares' }],
      [{ won: 'hides' }, CW('workshops', 'hides', 'manuscripts', { name: 'scriptorium' }), { use: 'wares' }]] },
    { key: 'wares', title: 'Fine wares', rows: [
      [CW('workshops', 'cloth', 'wares', { also: ['iron'] }), { use: 'wares' }],
      [CW('workshops', 'boards', 'woodwork', { name: 'joiners and carvers' }), { use: 'wares' }]] },
    { key: 'gems', title: 'Gems into fine wares', rows: [[{ won: 'ore' }, CW('oreyard', 'ore', 'gems'), CW('workshops', 'gems', 'jewellery', { also: ['iron'], fuel: ['timber'], name: 'jewellers' }), { use: 'wares' }]] },
    { key: 'dyes', title: 'Dyes into fine wares', rows: [[{ won: 'dyestuff' }, CW('dyeworks', 'dyestuff', 'fineclothing', { also: ['clothing'], fuel: ['timber'] }), { use: 'wares' }]] },
    { key: 'pottery', title: 'Pottery into fine wares', rows: [[{ won: 'stone' }, CW('workshops', 'stone', 'pottery', { fuel: ['timber'], name: 'potters' }), { use: 'wares' }]] },
    { key: 'repair', title: 'Repairs', rows: [[CW('repairs', 'parts', 'tools', { or: ['arms', 'engines'] }), { use: 'tools', or: ['arms', 'engines'] }]] },
    { key: 'fuel', title: 'Fuel for its crafts', rows: [[{ use: 'timber' }]], store: 'fuelstore' },
    { key: 'services', title: 'Market, warehouses and court', serves: ['market', 'warehouse', 'freight', 'court'] },
    { key: 'ships', title: 'Boats and ships', serves: ['shipyard'] },
    { key: 'care', title: 'Institutions and public services', serves: ['cells', 'sanctuary', 'archive', 'infirmary', 'drains', 'firewatch'] },
  ];
  const copy = v => (v == null ? null : JSON.parse(JSON.stringify(v)));
  const add = (into, from) => { for (const g in from || {}) if (typeof from[g] === 'number') into[g] = (into[g] || 0) + from[g]; return into; };
  // ---- partners outside report scope: the one rule (ticket V011; V001/data-contract.md, "Partners outside report scope") ----
  // What the report may say of the place at the other end of a flow of trade, q (a node of the trade), seen from a place
  // (level 'place') or from a nation (level 'nation': a nation's partner rows, the routes between nations). named: its
  // reference (a place its own; seen from a nation, its nation's); unnamed (seen from a nation only): a place in the report
  // whose nation is omitted completely: not outside the report, as the place is in it, yet its nation is named nowhere, so
  // its trade is summed in one unnamed row ("places in this report of nations not in it"); outside: a place omitted
  // completely (or none): its trade summed as "partners outside report scope", by good, never named or counted. By default
  // (references kept) nothing is outside and nothing unnamed: an entry left out is named in plain words. at: { inside (the
  // ids of the report's entries), ref (the model's reference), hidden (complete omission) }. Used by every chart that says
  // whom something trades with: a place's partners, a nation's, the overview's routes (and V012's and V013's after them).
  // none (seen from a nation only; the checkpoint after V011, F6): a place in no nation that is not omitted completely: no
  // nation to name, and neither outside the report nor unnamed; the charts of nations leave its trade out, as the trade's own
  // sheets of nations do (they count partners that are nations only)
  function partyOf(q, level, at) {
    if (!q || (at.hidden && !at.inside.has(q.id))) return { as: 'outside' };
    if (level === 'place') { const r = at.ref(q.id); return r ? { as: 'named', ref: r } : { as: 'outside' }; }
    if (q.nation == null) return { as: 'none' };
    const r = at.ref(q.nation);
    return r ? { as: 'named', ref: r } : { as: at.hidden ? 'unnamed' : 'outside' };
  }
  // The one sum of partners outside report scope (the totals' panel; ReportCharts.outsideScope is this): what the report's
  // places have from and send to entries omitted completely, from the places' own rows (charts.partners.*.outside of every
  // settlement section, which partyOf decided), each flow once, by good. Not totals.outside (T043), which counts some twice
  function outsideScope(sections) {
    const sum = { from: { loads: 0, goods: {} }, to: { loads: 0, goods: {} } }, fin = v => (typeof v === 'number' && isFinite(v) ? v : 0);
    for (const s of sections || []) {
      if (!s || s.kind !== 'settlement' || !s.charts || !s.charts.partners) continue;
      for (const side of ['from', 'to']) {
        const X = s.charts.partners[side] && s.charts.partners[side].outside;
        if (!X) continue;
        sum[side].loads += fin(X.loads);
        for (const g in X.goods || {}) sum[side].goods[g] = (sum[side].goods[g] || 0) + fin(X.goods[g]);
      }
    }
    return sum;
  }

  // (P007: a place's chains from the trade's accounts (its switch accounts): the approved design's eighteen (CHAIN_DEF), each as rows of
  // steps from the trade's accounts of the place's crafts and goods (p.crafts, p.flows, p.formIn and p.formOut, js/economy.js), every
  // figure the trade's own: a good won, and where it went (to its own processors, used here as it is, sent away, unsold); a work, what it
  // made and lost, its hands, every good it took (the refined form and the raw good apart, a lining, straps), the fuel it burnt of what
  // its work would, its way, and where what it made went; and the good had at the end, of the chain's goods. Each input's form (form:
  // the good, ':hh' where it is used as it is) has its sources in the chain's sources: of its own making and brought, from whom. A place
  // is named only through ref(id) (null for one omitted completely: summed apart, outside); with named false, no place at all (the
  // plain report's fields). familyOf(k, cls): a building's catalogue family. The report's model and the Trade window (js/app.js) read
  // the chains alike; repairs, fuel and the service chains are not its: kit.chain gives null for them)
  function ledgerKit(E, ref, familyOf) {
    const EC = typeof Economy !== 'undefined' && Economy.ORDER ? Economy : null, of0 = (o, g) => (o && o[g]) || 0, okRow = r => ['ok', 'cap'].includes(String(r.why || 'ok').split(':')[0]);
    const HG = EC && EC.homeGrain ? EC.homeGrain() : 1;
  const HHG = new Set(['grain', 'catch', 'milk', 'timber', 'stone', 'ore', 'wool', 'hides', 'cloth']);
  const FORM_IN = { flour: 'grain', provisions: 'catch', cheese: 'milk', boards: 'timber', blocks: 'stone', prepared: 'ore', yarn: 'wool', leather: 'hides', manuscripts: 'hides', clothing: 'cloth' };
  const RAW_OF_FORM = { yarn: 'wool', boards: 'timber', blocks: 'stone', prepared: 'ore', clothing: 'cloth' };
  const MATERIAL = { grain: 'grain', preserve: 'catch', dairy: 'milk', saw: 'timber', mason: 'stone', iron: 'ore', spin: 'wool', tan: 'hides', dyes: 'dyestuff' };
  const OLD_ACCOUNT = { grain: 'chain', preserve: 'preserve', dairy: 'dairy', saw: 'saw', mason: 'mason', iron: 'oreyard', spin: 'spin', tan: 'tan' };
  // (the form a craft's input came in, as the trade gives it (js/economy.js, formIn): a good its processor takes at the good's own
  // turn; so too grain, the catch, milk and hides to any craft, as they have no refined form (a mushroom bakery's grain); the raw
  // good of a refined form at that form's turn, used as it is (':hh': raw wool at looms, timber to burn); households' food as it is)
  const OWN_TURN = new Set(['grain', 'catch', 'milk', 'hides']);
  const formKey = (makes, g) => (FORM_IN[makes] === g || (makes && OWN_TURN.has(g)) ? g : HHG.has(g) ? g + ':hh' : g);
  // (the work that makes each good, as the chains have it: its building, and a workshop's specialty by name)
  const MAKER = {};
  for (const d of CHAIN_DEF) for (const r of d.rows || []) for (const s of r) if (s.work && !MAKER[s.makes]) MAKER[s.makes] = s;
  const partOfGood = g => (EC && EC.GOODS && EC.GOODS[g] ? EC.GOODS[g].part || EC.GOODS[g].as || g : g);
  // (named places of a list [{i, q}]: by ref(), the most first; what goes with places omitted completely summed apart)
  const placesOf = list => { const M = new Map(); let out = 0; for (const e of list) { const q = E.nodes[e.i], r = q ? ref(q.id) : null; if (!r) { out += e.q; continue; } const m = M.get(e.i); if (m) m.loads += e.q; else M.set(e.i, Object.assign({ loads: e.q, at: e.i }, r)); } const rows = [...M.values()].filter(e => e.loads >= 0.005).sort((a, b) => b.loads - a.loads || a.at - b.at).map(e => { const o = Object.assign({}, e); delete o.at; return o; }); return { rows, outside: out >= 0.005 ? out : 0 }; };
  const sourcesOf = (p, key, named) => { const A = (p.formIn || {})[key]; if (!A) return null; const o = { own: A.own, brought: A.brought }; if (named) { const L = placesOf(A.from); o.from = L.rows; if (L.outside) o.outside = L.outside; } return o; };
  const takersOf = (p, keys, named) => { const o = { own: 0, away: 0 }, all = []; for (const k of keys) { const B = (p.formOut || {})[k]; if (!B) continue; o.own += B.own; o.away += B.away; all.push(...B.to); } if (named) { const L = placesOf(all); o.to = L.rows; if (L.outside) o.outside = L.outside; } return o; };
  const hadOf = (p, key) => { const A = (p.formIn || {})[key]; return A ? A.own + A.brought : 0; };
  const keysOf = g => (HHG.has(g) ? [g, g + ':hh'] : [g]);
  const wonOf = (p, g, named) => {
    // (fish and meat: what of the catch was won by fishing and by hunting and herds (p.preserve, under the switch tailor); where
    // the catch went is the catch's, said of each by its part of it, the places it went to too)
    if (g === 'fish' || g === 'meat') {
      const P = p.preserve && p.preserve[g], C = p.flows && p.flows.catch;
      if (!P || !(P.won >= 0.05)) return null;
      const w = wonOf(p, 'catch', named), k = C && C.won > 0 ? P.won / C.won : 0;
      return { step: 'won', good: g, loads: P.won, shared: true, parts: w ? w.parts.map(q => Object.assign({}, q, { loads: q.loads * k }, q.to ? { to: q.to.map(e => Object.assign({}, e, { loads: e.loads * k })) } : null, q.outside ? { outside: q.outside * k } : null)).filter(q => q.loads >= 0.05) : [] };
    }
    const f = p.flows && p.flows[g];
    if (!f || !(f.won >= 0.05)) return null;
    const T = takersOf(p, keysOf(g), named), O = p.formOut || {}, mine = HHG.has(g) ? (O[g] ? O[g].own : 0) : T.own, here = HHG.has(g) ? (O[g + ':hh'] ? O[g + ':hh'].own : 0) : 0;
    // (what went to its own crafts, by the building of each craft that took it at the good's own turn (its form g): each its share of
    // what came of that form, as the trade pools what a place has by form; to its own crafts where none says it took any)
    const took = new Map(); let all = 0;
    for (const m in p.crafts || {}) for (const e of p.crafts[m].ins) if (e.good === g && formKey(m, g) === g && e.loads > 0) { const s = MAKER[m], k = s ? s.work + '|' + (s.name || '') : '|'; took.set(k, (took.get(k) || 0) + e.loads); all += e.loads; }
    const work = all > 0 ? [...took].map(([k, q]) => { const [w, nm] = k.split('|'); return Object.assign({ key: 'work', loads: mine * q / all, next: w || null }, nm ? { name: nm } : null); }).sort((a, b) => b.loads - a.loads || String(a.next).localeCompare(String(b.next))) : [{ key: 'work', loads: mine, next: null }];
    const parts = work.concat([{ key: 'here', loads: here }, Object.assign({ key: 'away', loads: T.away }, named ? { to: T.to } : null, named && T.outside ? { outside: T.outside } : null), { key: 'unsold', loads: f.unsold }]).filter(q => q.loads >= 0.05);
    return Object.assign({ step: 'won', good: g, loads: f.won, parts }, f.pigments >= 0.05 ? { pigments: f.pigments } : null);
  };
  const workOf = (p, w, named) => {
    const gems = w.makes === 'gems', g = gems ? 'prepared' : w.makes, c = p.crafts && p.crafts[g], W = (p.works || {})[g] || null;
    const rows = (p.rows || []).filter(r => r.k === w.work && (r.good == null || r.good === g));
    const made = c ? (gems ? c.gems || 0 : c.made) : 0;
    // (an ore yard's gems only where it sorted some: its ore and its state are the iron chain's)
    if (gems ? !(made >= 0.005) : !rows.length && !(made >= 0.005) && !(c && c.lost >= 0.005)) return null;
    const bad = rows.find(r => !okRow(r)), rank = e => (e.way === 'refined' ? 0 : e.good === w.from || RAW_OF_FORM[w.from] === e.good ? 1 : e.lining || e.straps ? 3 : 2);
    const ins = c ? c.ins.concat(c.lining ? [Object.assign({ lining: true }, c.lining)] : [], c.straps ? [Object.assign({ straps: true }, c.straps)] : []).filter(e => e.loads >= 0.005).map(e => Object.assign({ good: e.good, loads: e.loads, way: e.way || null, form: e.lining || e.straps ? formKey('', e.good) : formKey(g, e.good) }, e.lining ? { lining: true } : null, e.straps ? { straps: true, strapped: e.strapped } : null)).sort((a, b) => rank(a) - rank(b)) : [];
    const fuel = c && !gems ? c.fuel.filter(f => f.want >= 0.005).map(f => ({ good: f.good, loads: f.burnt, of: f.want, form: formKey('', f.good) })) : [];
    const T = takersOf(p, keysOf(w.makes), named), kept = gems ? T.own : c ? c.kept : 0, away = gems ? T.away : c ? c.away : 0, unsold = gems ? Math.max(0, made - T.own - T.away) : c ? c.unsold : 0;
    const parts = [{ key: 'here', loads: kept }, Object.assign({ key: 'away', loads: away }, named ? { to: T.to } : null, named && T.outside ? { outside: T.outside } : null), { key: 'unsold', loads: unsold }].filter(q => q.loads >= 0.05);
    const alts = [];
    if (c && c.byWay && W && W.refined) alts.push({ way: 'refined', good: W.refined.from }, { way: 'raw', good: RAW_OF_FORM[W.refined.from] || null });
    if (W && W.straps && EC.SW.fittings) alts.push({ way: 'strapped', good: W.straps.good }, { way: 'plain', good: null });
    if (c && c.folkway) alts.push({ way: 'folk', name: c.folkway });
    // (P011's review: tailors whose people line their clothing take the lining's good or, for want of it, cut common clothing)
    if (W && W.lining && W.lining.good && EC.SW.tailor) alts.push({ way: 'lined', good: W.lining.good }, { way: 'common', good: null });
    return Object.assign({ step: 'work', key: w.work, family: familyOf(w.work, p.cls), good: w.makes, loads: made, lost: c && !gems ? c.lost : 0, hands: c && !gems ? c.hands : 0, ins, fuel, parts, built: rows.length > 0, state: bad ? bad.why : rows.length ? 'ok' : null, stateGood: bad ? bad.good || null : null, held: !!bad },
      w.name ? { name: w.name } : null, c && c.way && !gems ? { way: c.way, byWay: c.byWay } : null, c && c.folkway && !gems ? { folkway: c.folkway } : null, c && c.method && !gems ? { method: c.method } : null, c && c.dress && !gems ? { dress: c.dress } : null, alts.length ? { alts } : null);
  };
  // (the good had at the end: the place's had and need of it, and of the chain's goods counted in it, what it had of each for
  // its own need: what came of each form, less what its crafts took of it as their inputs (flour its bakeries took is no food
  // had; the catch eaten fresh is). Fish and meat are the catch's)
  const takenHere = p => { const T = {}, put = (k, q) => { T[k] = (T[k] || 0) + q; }; for (const g2 in p.crafts || {}) { const c = p.crafts[g2]; for (const e of c.ins) put(formKey(g2, e.good), e.loads); for (const e of [c.lining, c.straps]) if (e) put(formKey('', e.good), e.loads); } return T; };
  // (B28's close's review, CH1: the forms of a good that the good had counts, as the trade reckons what came of it (js/economy.js, the
  // need's "came"): the good itself (as it is, where it has a form for households: timber, stone, cloth), a good counted as it (bread as
  // food, boards as timber, clothing as cloth, leather as fine wares), and the raw good of a part of it used as it is (grain cooked
  // whole, the catch eaten fresh, milk drunk); never a processor's form (flour, logs, rough stone, bolts). The good had's figure (p.got)
  // counts its crafts' inputs too, so what of it came of the place's own making is each such form's own (formIn), not its by)
  const countedIn = (g, u) => { const G0 = EC && EC.GOODS && EC.GOODS[g]; return g === u || !!(G0 && (G0.as === u || (G0.part === u && HHG.has(g)))); };
  const useOf = (p, u, steps, named, defRow) => {
    const by = [], seen = new Set(), T = takenHere(p), mine = [];
    for (const s of steps) {
      const g = s.good === 'fish' || s.good === 'meat' ? 'catch' : s.good;
      if (seen.has(g) || (partOfGood(g) !== u && g !== u)) continue;
      seen.add(g);
      const k = HHG.has(g) ? g + ':hh' : g, q = Math.max(0, hadOf(p, k) - (T[k] || 0));
      if (q >= 0.05) by.push(Object.assign({ good: g, loads: q }, g === 'grain' ? { feeds: q * HG } : null));
    }
    // (what of the good had came of the place's own making of each good along the row, at the form the good had counts it: where the
    // flowchart draws an arrow from that good into the good had. With places named only (the report's charts and the Trade window),
    // so that the plain report's fields stay as they were)
    if (named) { const seen2 = new Set(); for (const s of steps) { const g = s.good === 'fish' || s.good === 'meat' ? 'catch' : s.good; if (s.step === 'use' || seen2.has(g) || !countedIn(g, u)) continue; seen2.add(g); const A = (p.formIn || {})[HHG.has(g) ? g + ':hh' : g], q = A ? A.own : 0; if (q >= 0.005) mine.push({ good: g, loads: q }); } }
    // (B29b's review, V020-F1: what of the good had was brought from other places for the place's own needs, at the form of each good of
    // the chain's row in the design that the good had counts (the design's row, so a good it brings and does not make too: iron at an ore
    // yard, bread at a place without a bakery; fish and meat as the catch): what was brought of that form, less its share of what the place's
    // crafts took of the form (their goods, linings, straps and fuel, which stand in their own chains' Imported boxes), as the trade pools
    // what a place has of a form. Each form on the one chain whose row holds its good. With places named only (the report's charts and the
    // Trade window), so that the plain report's fields stay as they were)
    const brought = [];
    if (named && defRow) {
      const TF = Object.assign({}, T), seen3 = new Set();
      for (const g2 in p.crafts || {}) for (const f of p.crafts[g2].fuel || []) { const k = formKey('', f.good); TF[k] = (TF[k] || 0) + (f.burnt || 0); }
      for (const s of defRow) {
        const g0 = s.won || (s.work ? s.makes : null), g = g0 === 'fish' || g0 === 'meat' ? 'catch' : g0;
        if (!g || seen3.has(g) || !countedIn(g, u)) continue;
        seen3.add(g);
        const k = HHG.has(g) ? g + ':hh' : g, A = (p.formIn || {})[k], all = A ? A.own + A.brought : 0;
        const q = all > 0 ? A.brought * Math.max(0, all - (TF[k] || 0)) / all : 0;
        if (q >= 0.005) brought.push({ good: g, loads: q });
      }
    }
    const had = of0(p.got, u), of = of0(p.wants, u);
    return had >= 0.05 || of >= 0.05 || by.length ? Object.assign({ step: 'use', good: u, loads: had, of, by, parts: [] }, named ? { mine } : null, named && defRow ? { brought } : null) : null;
  };
  // (a chain is at a place where one of its works is, where it wins the chain's material, or where the trade kept an account of
  // the chain before (the granary of a place that wins no grain); a tailor's shop is the wool chain's)
  const presentAt = (p, d) => d.rows.some(r => r.some(s => s.work && workOf(p, s, false))) || !!(MATERIAL[d.key] && p.flows && p.flows[MATERIAL[d.key]] && p.flows[MATERIAL[d.key]].won >= 0.05) || !!(OLD_ACCOUNT[d.key] && p[OLD_ACCOUNT[d.key]]) || (d.key === 'spin' && !!p.tailor);
    const chain = (p, d, named) => {
      if (!d || d.serves || d.key === 'repair' || d.key === 'fuel') return null;
    if (!presentAt(p, d)) return null;
    const rows = [], seen = new Set(), forms = new Set();
    for (const row of d.rows) {
      const steps = [];
      row.forEach((s, x) => {
        if (s.won) { if (seen.has(s.won)) return; seen.add(s.won); const st = wonOf(p, s.won, named); if (st) steps.push(st); }
        else if (s.work) { const st = workOf(p, s, named); if (st) { steps.push(st); for (const e of st.ins.concat(st.fuel)) forms.add(e.form); } }
        else if (s.use && steps.length) { const st = useOf(p, s.use, steps, named, row); if (st) steps.push(st); }
      });
      if (steps.length) rows.push(steps);
    }
    const C = OLD_ACCOUNT[d.key] ? p[OLD_ACCOUNT[d.key]] : null;
    const room = d.key === 'grain' && C && C.store > 0 ? { key: 'granary', loads: C.store } : d.key === 'dairy' && C && C.barn > 0 ? { key: 'barn', loads: C.barn } : d.key === 'saw' && C && C.yard > 0 ? { key: 'timberyard', loads: C.yard } : null;
    const upstream = [];
    if (named && d.key === 'grain') for (const t of ((p.from || {}).flour || [])) { const q = E.nodes[t.i], m = q && (q.rows || []).find(r => r.k === 'mill' && !okRow(r)), r = m ? ref(q.id) : null; if (r) upstream.push(Object.assign({ key: 'mill', state: m.why, stateGood: m.good || null }, r)); }
    const sources = {};
    for (const k of forms) { const s = sourcesOf(p, k, named); if (s && s.own + s.brought >= 0.005) sources[k] = s; }
    const steps = [].concat(...rows);
    if (!steps.length && !room) return null;
    return Object.assign({ chain: d.key, rows, steps, held: steps.some(s => s.held) || upstream.length > 0 }, Object.keys(sources).length ? { sources } : null, room ? { room } : null, upstream.length ? { upstream } : null);
    };
    return { chain, formKey, chains: (p, named) => CHAIN_DEF.map(d => chain(p, d, named)).filter(Boolean) };
  }
  function model(S, E, look = {}, sel = {}) {
    const detail = sel.detail === 'detail', omit = new Set(sel.omit || []), excludedHidden = !!sel.omitExcluded;
    const on = c => !(sel.cats && sel.cats[c] === false) && (detail || SUMMARY.includes(c));
    const type = t => !(sel.types && sel.types[t] === false);
    const list = v => (v == null || v === 'all' ? null : new Set(v));
    const at = (x, y) => (look.regionsAt ? look.regionsAt(x, y) || {} : {});
    const regionOf = o => { const r = at(o.x, o.y); return { nation: r.nation ? r.nation.id : null, province: r.province ? r.province.id : null }; };
    const N = list(sel.nations), Pv = list(sel.provinces), Pl = list(sel.places), Lm = list(sel.landmarks);
    const nationsAll = S.regions.filter(r => r.level === 'nation'), provincesAll = S.regions.filter(r => r.level === 'province');
    // (the scope: what each type would include, then the omissions. A place or a landmark goes by the nearest parent
    // chosen: its province where provinces are chosen and it lies in one, else its nation where nations are chosen; with
    // provinces alone chosen, what lies in no province is out)
    const within = o => { const r = regionOf(o); if (Pv && r.province != null) return Pv.has(r.province); if (Pv && !N) return false; return !N || N.has(r.nation); };
    const lists = {
      nation: type('nation') ? nationsAll.filter(o => !N || N.has(o.id)) : [],
      province: type('province') ? provincesAll.filter(o => (Pv ? Pv.has(o.id) : !N || N.has(regionOf(o).nation))) : [],
      settlement: type('settlement') ? S.cities.filter(c => (Pl ? Pl.has(c.id) : within(c))) : [],
      landmark: type('landmark') ? S.landmarks.filter(m => (Lm ? Lm.has(m.id) : within(m))) : [],
    };
    for (const k in lists) lists[k] = lists[k].filter(o => !omit.has(o.id));
    const inside = new Set(), names = new Map();
    for (const k in lists) for (const o of lists[k]) inside.add(o.id);
    for (const o of S.regions.concat(S.cities, S.landmarks)) names.set(o.id, o.name || null);
    // (a reference to another entity: its name, plain where it has no section of its own; with omitExcluded, nothing
    // of an entity left out: null, its share counted apart by the caller)
    const ref = id => (id == null ? null : inside.has(id) ? { id, name: names.get(id), section: true } : excludedHidden ? null : { id, name: names.get(id), section: false });
    // (the one rule of partners outside report scope, above: what may be said of the place at the other end of a flow)
    const party = (q, level) => partyOf(q, level, { inside, ref, hidden: excludedHidden });
    // (where an entry lies, and a nation's capital: null where there is none, false where there is one omitted
    // completely: named nowhere, yet not said to be none. T045)
    const where = id => (id == null ? null : ref(id) || false);
    const territory = sel.totals === 'territory' && !excludedHidden;
    const nodeOf = id => (E.byId ? E.byId.get(id) : null) || null;
    const placesOfRegion = (r, level) => S.cities.filter(c => regionOf(c)[level] === r.id && (territory || inside.has(c.id)));
    const outside = {};
    const sections = [], counter = {};
    const heading = (kind, o) => { counter[kind] = (counter[kind] || 0) + 1; return on('identity') && o.name ? o.name : `${KIND[kind]} ${counter[kind]}`; };
    // (the figures of some places together: hands and the goods of a season)
    const figures = cs => { const f = { places: 0, hands: 0, atWork: 0, made: {}, wants: {}, got: {} }; for (const c of cs) { const p = nodeOf(c.id); if (!p) continue; f.places++; f.hands += p.pop || 0; f.atWork += p.atWork || 0; add(f.made, p.out); add(f.wants, p.wants); add(f.got, p.got); } return f; };

    // ---- what the graphic report draws: charts (ticket V001; see the head of this file) ----
    // (the goods as the trade has them when the report is made: since P002 its switch fibres makes hides a good of their own)
    const EC = typeof Economy !== 'undefined' && Economy.ORDER ? Economy : null, orderNow = () => (EC ? EC.ORDER : []), allNow = () => (EC ? EC.ORDER.concat(EC.PARTS || []) : []), fibres = () => !!(EC && EC.SW && EC.SW.fibres);
    const qsum = list => (list || []).reduce((a, t) => a + t.q, 0), of0 = (o, g) => (o && o[g]) || 0;
    const worth = g => (EC && EC.GOODS && EC.GOODS[g] && EC.GOODS[g].worth) || 1;
    const nodesOf = cs => cs.map(c => nodeOf(c.id)).filter(Boolean);
    const regionCache = new Map(), regionOfNode = q => { if (!regionCache.has(q.id)) regionCache.set(q.id, regionOf(q)); return regionCache.get(q.id); };
    // (the people at a spot, whose names a place's buildings bear: the province's where it has a culture of its own)
    const cultureAt = (o, nat) => (look.cultureAt ? look.cultureAt(o.x, o.y) || null : nat ? nat.culture || null : null);
    const familyOf = (k, cls) => (look.family ? look.family(k, cls) || null : null);
    // (V013, the owner's answer to Q11 of V002: the danger where a place stands and why, as the app's dangerAt weighs it
    // (look.danger): its figure v (0 quiet to 1), its rung of words (level, 0 small to 6 very great) and its reasons, each
    // standing while it weighs, named only as ref() may name: a border (the nation over it; with complete omission one
    // omitted is named nowhere, nor what its people are to this one), the wild (cursed land round it), a lair (the lair
    // landmarks within reach) and ruins (the ruins within reach), each list only of those the report may name. Reckoned once
    // a place of the map, for the places a lair or ruins make more dangerous (raises) too)
    const dangerSeen = new Map(), dangerAtPlace = c => { if (!look.danger) return null; if (!dangerSeen.has(c.id)) dangerSeen.set(c.id, look.danger(c.x, c.y) || null); return dangerSeen.get(c.id); };
    // (the checkpoint after V012, F1: what the people over the border are to this nation (stance, foe) tells of this nation too: where
    // the place's own nation is omitted completely, they are named nowhere, as where the nation over the border is)
    const dangerOf = c => {
      const D = dangerAtPlace(c);
      if (!D) return null;
      const reasons = [], own = regionOf(c).nation, ownHidden = own != null && !ref(own);
      if (D.border) { const r = ref(D.border.nation); reasons.push(Object.assign({ why: 'border', near: D.border.near, km: D.border.km }, r ? { nation: r, stance: ownHidden ? null : D.border.what || null, foe: ownHidden ? null : D.border.foe || null } : { nation: null })); }
      if (D.curse > 0) reasons.push({ why: 'wild', share: D.curse });
      if (D.lairs && D.lairs.length) reasons.push({ why: 'lair', marks: D.lairs.map(ref).filter(Boolean) });
      if (D.ruins && D.ruins.length) reasons.push({ why: 'ruins', places: D.ruins.map(ref).filter(Boolean) });
      return { v: D.v, level: D.level, reasons };
    };
    // (the places of the map whose danger a lair (what: 'lairs') or ruins ('ruins'), o, raise: those whose reasons hold it,
    // each as ref() may name it: with complete omission one omitted is named and counted nowhere)
    const raisesOf = (o, what) => (look.danger ? S.cities.filter(c => { const D = dangerAtPlace(c); return !!D && (D[what] || []).includes(o.id); }).map(c => ref(c.id)).filter(Boolean) : null);
    // (a place's goods as the Trade window's chart of them has them: placeSummary and summaryOfPlace in js/app.js. need,
    // had (all it got), own (of its own making), inn (from others), short; made, kept, out (sent away), spare (no taker))
    const placeGoods = p => orderNow().filter(g => of0(p.out, g) >= 0.05 || of0(p.wants, g) >= 0.05).map(g => {
      const made = of0(p.out, g), need = of0(p.wants, g), had = of0(p.got, g), out = qsum((p.to || {})[g]), spare = of0(p.left, g), inn = Math.min(qsum((p.from || {})[g]), had);
      return { good: g, need, had, own: Math.max(0, had - inn), inn, short: p.lack && p.lack[g] ? p.lack[g].q : 0, made, kept: Math.max(0, made - out - spare), out, spare };
    });
    // (the goods of some places together, as the Trade window's sheet of a nation has them (summaryOfNation): inn what
    // came to them from beyond them, out what went beyond them (within: whether a place is one of them); short where more
    // than a fiftieth of the need is unmet; lacking: how many of them go short of it)
    const groupGoods = (ps, within) => {
      const T = {};
      for (const p of ps) for (const g of orderNow()) {
        let inn = 0, out = 0;
        for (const t of ((p.from || {})[g] || [])) if (!within(E.nodes[t.i])) inn += t.q;
        for (const t of ((p.to || {})[g] || [])) if (!within(E.nodes[t.i])) out += t.q;
        const w = of0(p.wants, g), m = of0(p.out, g), h = of0(p.got, g), s = of0(p.left, g);
        if (!(w || m || h || s || inn || out)) continue;
        const r = T[g] || (T[g] = { need: 0, had: 0, made: 0, inn: 0, out: 0, spare: 0, lacking: 0 });
        r.need += w; r.had += h; r.made += m; r.spare += s; r.inn += inn; r.out += out;
        if (p.lack && p.lack[g] && p.lack[g].q >= 0.05) r.lacking++;
      }
      return orderNow().filter(g => T[g] && (T[g].made >= 0.05 || T[g].need >= 0.05)).map(g => {
        const r = T[g], gap = Math.max(0, r.need - r.had), inn = Math.min(r.had, r.inn);
        return { good: g, need: r.need, had: r.had, own: Math.max(0, r.had - inn), inn, short: gap > 0.05 + r.need * 0.02 ? gap : 0, made: r.made, kept: Math.max(0, r.made - r.out - r.spare), out: r.out, spare: r.spare, lacking: r.lacking };
      });
    };
    // (where the hands of some places are at work, as the Trade window's bar of hands has it: handsOf in js/app.js)
    const handsOf = ps => {
      const H = { land: 0, craft: 0, keep: 0, idle: 0, work: 0, pop: 0, want: 0, lack: 0, short: 0 }, B = EC && EC.BUILDINGS;
      for (const p of ps) {
        const at = { land: 0, craft: 0, keep: 0 };
        let lack = 0;
        for (const r of p.rows || []) {
          const grp = B && B[r.k] ? B[r.k].group : null, all = r.n * r.crew, crew = all * Math.min(1, r.manned != null ? r.manned : r.staffed);
          if (crew > 0) at[grp === 'land' ? 'land' : grp === 'craft' || r.k === 'charcoal' ? 'craft' : 'keep'] += crew;
          if (all > 0) { H.want += all; if (r.staffed < 0.9) lack += Math.max(0, all - crew); }
        }
        const all = at.land + at.craft + at.keep, f = all > 0 ? p.atWork / all : 0;
        if (all > 0) { H.land += at.land * f; H.craft += at.craft * f; H.keep += at.keep * f; } else H.keep += p.atWork;
        H.work += p.atWork; H.pop += p.pop; H.idle += Math.max(0, p.pop - p.atWork);
        if (lack >= 0.05) { H.lack += lack; H.short++; }
      }
      return H;
    };
    // (the season at a glance, as the Trade window's rings have it (seasonGauges): of food and of timber the need, what was
    // had and the share met, null where none is needed; the hands at work and their share. By the categories chosen)
    // (with the trade's own short of the row, so that the ring says short where the goods bar does)
    const metOf = (rows, g) => { const r = rows.find(q => q.good === g); return r && r.need >= 0.05 ? Object.assign({ need: r.need, had: r.had, met: r.had / r.need }, r.short != null ? { short: r.short } : null) : null; };
    const seasonOf = (rows, H) => { const o = {}; if (rows) { o.food = metOf(rows, 'food'); o.timber = metOf(rows, 'timber'); } if (H) o.hands = { atWork: H.work, pop: H.pop, share: H.pop > 0 ? H.work / H.pop : 0 }; return o; };
    // (a place as the map draws it, for a symbol beside its name: its kind, stage, whether a capital, its people and
    // advancement, the style the map draws it in)
    const placeMark = (c, nat) => { const p = nodeOf(c.id); return { cls: c.cls, stage: c.stage, capital: !!c.capital, culture: cultureAt(c, nat), adv: p ? p.level || null : null, style: look.placeStyle ? look.placeStyle(c) || null : null }; };
    // (where a people builds a building its own way: the culture and which part of its way, as the building's card says it)
    const wayOf = (p, r) => {
      const W = p.works || {}, cu = r.way || (r.good === 'iron' && W.iron && W.iron.way) || (r.good === 'bread' && W.bread && W.bread.way) || null;
      return cu ? { culture: cu, part: r.wear ? 'wear' : r.rich ? 'rich' : r.holds ? 'stores' : r.k === 'homes' ? 'homes' : r.k === 'palisade' || r.k === 'walls' ? 'perimeter' : r.good === 'iron' ? 'iron' : r.good === 'bread' ? 'bread' : null } : null;
    };
    // (a chain as steps, as the Trade window's views of a place's chains have them: won (a good won, and where it went:
    // parts), work (a building that turns one good into another, from: what came to it; built: whether it stands; its
    // state, held where it holds the chain back), use (what is had of it here, and of what: parts) and the steps of a
    // service; every figure the trade's own account of the chain at the place)
    const okRow = r => ['ok', 'cap'].includes(String(r.why || 'ok').split(':')[0]);
    const partsOf = list => list.filter(q => typeof q[1] === 'number' && q[1] >= 0.05).map(([key, loads, more]) => Object.assign({ key, loads }, more || null));
    const wonStep = (good, q, list) => (q >= 0.05 ? { step: 'won', good, loads: q, parts: partsOf(list) } : null);
    const useStep = (good, q, list) => (q >= 0.05 ? { step: 'use', good, loads: q, parts: partsOf(list) } : null);
    const workStep = (p, k, from, inQ, good, outQ, more) => {
      const rows = (p.rows || []).filter(r => r.k === k);
      if (!rows.length && !(inQ >= 0.05)) return null;
      const bad = rows.find(r => !okRow(r));
      return Object.assign({ step: 'work', key: k, family: familyOf(k, p.cls), from: { good: from, loads: inQ || 0 }, good, loads: outQ || 0, built: rows.length > 0, state: bad ? bad.why : rows.length ? 'ok' : null, stateGood: bad ? bad.good || null : null, held: !!bad }, more || null);
    };
    const serviceStep = (p, step, key, o) => Object.assign({ step, key, family: key ? familyOf(key, p.cls) : null }, o);
    const HG = EC && EC.homeGrain ? EC.homeGrain() : 1;
    const CHAIN_STEPS = {
      grain: (p, C) => [wonStep('grain', C.won, [['whole', C.whole], ['mills', C.milled], ['unsold', C.unsold]]), workStep(p, 'mill', 'grain', C.toMills, 'flour', C.flour && C.flour.made), workStep(p, 'bakery', 'flour', C.flour && C.flour.got, 'bread', C.bread && C.bread.made),
        useStep('food', ((C.bread && C.bread.got) || 0) + (C.cooked || 0) * HG, [['bread', C.bread && C.bread.got], ['whole', C.cooked, { feeds: (C.cooked || 0) * HG }]])],
      preserve: (p, C) => [wonStep('catch', C.won, [['fresh', C.fresh], ['smoke', C.preserved], ['unsold', C.unsold]]), workStep(p, 'smokehouse', 'catch', C.toSmoke, 'provisions', C.provisions && C.provisions.made, { method: C.method === 'dry' ? 'dry' : 'smoke' }),
        useStep('food', ((C.provisions && C.provisions.got) || 0) + (C.eaten || 0), [['provisions', C.provisions && C.provisions.got], ['fresh', C.eaten]])],
      dairy: (p, C) => [wonStep('milk', C.won, [['fresh', C.fresh], ['dairy', C.toDairy], ['unsold', C.unsold]]), workStep(p, 'dairy', 'milk', C.forDairy, 'cheese', C.cheese && C.cheese.made),
        useStep('food', ((C.cheese && C.cheese.got) || 0) + (C.drunk || 0), [['cheese', C.cheese && C.cheese.got], ['milk', C.drunk]])],
      saw: (p, C) => [wonStep('timber', C.won, [['used', C.used], ['saw', C.toSaw], ['unsold', C.unsold]]), workStep(p, 'sawmill', 'logs', C.forSaw, 'boards', C.boards && C.boards.made, C.nopower ? { nopower: true } : null),
        useStep('timber', ((C.boards && C.boards.got) || 0) + (C.had || 0), [['boards', C.boards && C.boards.got], ['timber', C.had]])],
      mason: (p, C) => [wonStep('stone', C.won, [['used', C.used], ['mason', C.toMason], ['unsold', C.unsold]]), workStep(p, 'masonry', 'rough', C.forMason, 'blocks', C.blocks && C.blocks.made),
        useStep('stone', ((C.blocks && C.blocks.got) || 0) + (C.had || 0), [['blocks', C.blocks && C.blocks.got], ['rough', C.had]])],
      oreyard: (p, C) => [wonStep('ore', C.won, [['used', C.used], ['yard', C.toYard], ['unsold', C.unsold]]), workStep(p, 'oreyard', 'unsorted', C.forYard, 'prepared', C.prepared && C.prepared.made),
        useStep('ore', ((C.prepared && C.prepared.got) || 0) + (C.had || 0), [['prepared', C.prepared && C.prepared.got], ['unsorted', C.had]])],
      spin: (p, C) => [wonStep('wool', C.won, [['used', C.used], ['spin', C.toSpin], ['unsold', C.unsold]]), workStep(p, 'spinning', 'fleece', C.forSpin, 'yarn', C.yarn && C.yarn.made),
        useStep('wool', ((C.yarn && C.yarn.got) || 0) + (C.had || 0), [['yarn', C.yarn && C.yarn.got], ['wool', C.had]])],
      tailor: (p, C) => [wonStep('cloth', C.woven, [['used', C.used], ['tailor', C.toTailor]]), workStep(p, 'tailoring', 'bolts', C.forTailor, 'clothing', C.clothing && C.clothing.made),
        useStep('cloth', ((C.clothing && C.clothing.got) || 0) + (C.had || 0), [['clothing', C.clothing && C.clothing.got], ['cloth', C.had]])],
      // (since P002, with the trade's switch fibres on: hides won, a good of their own, with no fleece among them)
      tan: (p, C) => [fibres() ? wonStep('hides', C.won, [['used', C.used], ['tan', C.toTan], ['unsold', C.unsold]]) : wonStep('wool', C.won, [['used', C.used], ['spin', p.spin ? p.spin.toSpin : 0], ['tan', C.toTan], ['unsold', C.unsold]]), workStep(p, 'tannery', 'hides', C.forTan, 'leather', C.leather && C.leather.made),
        // (P004, under the trade's switch tailor: with the leather its tailors lined clothing with, as before, until P007 gives
        // that a step of its own; P005, under fittings: and the leather of its armourers' straps)
        useStep('wares', ((C.leather && C.leather.got) || 0) + ((C.leather && C.leather.lining) || 0) + ((C.leather && C.leather.straps) || 0), [['leather', C.leather && C.leather.got + (C.leather.lining || 0) + (C.leather.straps || 0)]])],
      // (a repair shop: what it mended of a good (tools, arms or engines), of so many loads for parts (iron; tools and
      // iron for engines), and the new of that good the place had against what it wants)
      repair: (p, C) => { const g = C.good || 'tools'; return [workStep(p, 'repairs', 'parts', C.parts, g, C.mended, { most: C.most || 0 }), { step: 'use', good: g, loads: of0(p.got, g), of: of0(p.wants, g), parts: [] }]; },
      // (what its crafts burn: of each good, what they had against what their work would burn)
      fuel: (p, C) => Object.keys(C).filter(g => C[g] && C[g].want >= 0.05).map(g => ({ step: 'use', good: g, loads: C[g].got, of: C[g].want, parts: [] })),
      // (its market, warehouses, freight yard and court: what passes through it, its room (held where it is far bigger
      // than its trade), how much further its freight goes; not the rolls its court keeps where entries are omitted
      // completely, as they count places of its people that may be among them)
      services: (p, C) => [serviceStep(p, 'through', 'market', { loads: C.through || 0 }), C.room > 0 ? serviceStep(p, 'room', 'warehouse', { loads: C.room, held: C.room > 2 * Math.max(0.5, C.through || 0) }) : null,
        C.freight > 1 ? serviceStep(p, 'freight', 'freight', { share: C.freight - 1 }) : null, C.governs && !excludedHidden ? serviceStep(p, 'governs', 'court', { places: C.governs.places, hands: C.governs.hands }) : null],
      ships: (p, C) => [serviceStep(p, 'boats', 'shipyard', { hands: C.boats || 0, of: C.fishers || 0 }), C.scale >= 3 ? serviceStep(p, 'refit', 'shipyard', { loads: C.ships || 0, of: C.bySea || 0 }) : null, C.scale >= 4 ? serviceStep(p, 'hulls', 'shipyard', { count: C.hulls || 0, held: C.stuff < 0.9 }) : null],
      care: (p, C) => { const has = k => (p.rows || []).some(r => r.k === k), dry = k => !!(C.dry && C.dry.includes(k));
        return [C.lodged > 0 ? serviceStep(p, 'lodged', 'cells', { hands: C.lodged }) : null, has('sanctuary') ? serviceStep(p, 'rites', 'sanctuary', { hands: C.rites || 0, of: C.hands || 0 }) : null,
          has('archive') ? serviceStep(p, 'records', 'archive', { loads: C.records || 0, of: C.through || 0 }) : null, has('infirmary') ? serviceStep(p, 'cared', 'infirmary', { hands: C.cared || 0, of: C.hands || 0, held: dry('infirmary') }) : null,
          has('drains') ? serviceStep(p, 'drained', 'drains', { hands: C.drained || 0, of: C.hands || 0 }) : null, has('firewatch') ? serviceStep(p, 'watched', 'firewatch', { hands: C.watched || 0, of: C.hands || 0, held: dry('firewatch') }) : null]; },
    };
    const CHAIN_ACCOUNT = { grain: 'chain', preserve: 'preserve', dairy: 'dairy', saw: 'saw', mason: 'mason', oreyard: 'oreyard', spin: 'spin', tailor: 'tailor', tan: 'tan', repair: 'repair', fuel: 'fuel', services: 'services', ships: 'ships', care: 'care' };
    const chainsOf = p => Object.keys(CHAIN_STEPS).filter(k => p[CHAIN_ACCOUNT[k]]).map(k => {
      const steps = CHAIN_STEPS[k](p, p[CHAIN_ACCOUNT[k]]).filter(Boolean), C = p[CHAIN_ACCOUNT[k]];
      const room = k === 'grain' && C.store > 0 ? { key: 'granary', loads: C.store } : k === 'dairy' && C.barn > 0 ? { key: 'barn', loads: C.barn } : k === 'saw' && C.yard > 0 ? { key: 'timberyard', loads: C.yard } : null;
      // (grain: a bakery held back by its flour, where the mill that grinds it elsewhere is not working: that place, as a reference)
      const upstream = [];
      if (k === 'grain') for (const t of ((p.from || {}).flour || [])) { const q = E.nodes[t.i], m = q && (q.rows || []).find(r => r.k === 'mill' && !okRow(r)), r = m ? ref(q.id) : null; if (r) upstream.push(Object.assign({ key: 'mill', state: m.why, stateGood: m.good || null }, r)); }
      return Object.assign({ chain: k, steps, held: steps.some(s => s.held) || upstream.length > 0 }, room ? { room } : null, upstream.length ? { upstream } : null);
    });
    // ---- P007: a place's chains from the trade's accounts (its switch accounts): ledgerKit, above; repairs, fuel and the service
    // chains the steps they were, fuel with its store ----
    const ACC = !!(EC && EC.SW && (EC.accountsOn ? EC.accountsOn() : EC.SW.accounts)), KIT = ledgerKit(E, ref, familyOf);
    const ledgerChain = (p, d, named) => {
      if (d.serves || d.key === 'repair' || d.key === 'fuel') {
        const A = p[{ repair: 'repair', fuel: 'fuel', services: 'services', ships: 'ships', care: 'care' }[d.key]];
        if (!A) return null;
        const steps = CHAIN_STEPS[d.key](p, A).filter(Boolean), store = d.key === 'fuel' && p.living && p.living.reserve > 0 ? { key: 'fuelstore', loads: p.living.reserve } : null;
        return Object.assign({ chain: d.key, rows: [steps], steps, held: steps.some(s => s.held) }, store ? { room: store } : null);
      }
      return KIT.chain(p, d, named);
    };
    const ledgerChains = (p, named) => CHAIN_DEF.map(d => ledgerChain(p, d, named)).filter(Boolean);
    // (whom a place trades with: from (it has goods from) and to (its goods go to), a row a partner, the most first, as
    // the Trade window's byPartner has them, of the eleven goods and their parts: loads, goods by good, force (1 plunder,
    // 2 tribute); what goes between it and what is omitted completely summed apart: outside, loads and goods, no count)
    const flowsOf = (p, side) => {
      const M = new Map(), outside = { loads: 0, goods: {} };
      for (const g of allNow()) for (const t of ((p[side] || {})[g] || [])) {
        if (!(t.q > 0)) continue;
        const P = party(E.nodes[t.i], 'place'), r = P.as === 'named' ? P.ref : null;
        if (!r) { outside.loads += t.q; outside.goods[g] = (outside.goods[g] || 0) + t.q; continue; }
        const e = M.get(t.i) || M.set(t.i, Object.assign({ loads: 0, goods: {}, force: 0, at: t.i }, r)).get(t.i);
        e.loads += t.q; e.goods[g] = (e.goods[g] || 0) + t.q; e.force |= t.f || 0;
      }
      const rows = [...M.values()].filter(e => e.loads >= 0.05).sort((a, b) => b.loads - a.loads || a.at - b.at).map(e => { const o = Object.assign({}, e); delete o.at; return o; });
      return { partners: rows, outside: outside.loads >= 0.005 ? outside : null };
    };
    // (whom a nation trades with, nation by nation, from its places in scope (ps) and what they send across its borders and
    // have from beyond them, as the Trade window's sheet of a nation has it (E.trades by nation; partners that are nations
    // only); a partner place omitted completely summed apart (outside); one in the report whose nation is omitted completely
    // summed apart too, unnamed (it is not outside the report))
    const nationFlows = (o, ps) => {
      const mine = new Set(ps.map(p => p.id)), sides = { from: new Map(), to: new Map() }, outside = { from: { loads: 0, goods: {} }, to: { loads: 0, goods: {} } }, unnamed = { from: { loads: 0, goods: {} }, to: { loads: 0, goods: {} } };
      const isNation = new Set(nationsAll.map(n => n.id));
      for (const t of E.trades || []) {
        const a = E.nodes[t.from], b = E.nodes[t.to];
        if (!a || !b || a.nation === b.nation) continue;
        const side = mine.has(b.id) && b.nation === o.id ? 'from' : mine.has(a.id) && a.nation === o.id ? 'to' : null;
        if (!side) continue;
        const other = side === 'from' ? a : b;
        if (!isNation.has(other.nation)) continue;
        const P = party(other, 'nation'), r = P.as === 'named' ? P.ref : null;
        if (!r) { const X = (P.as === 'unnamed' ? unnamed : outside)[side]; X.loads += t.q; X.goods[t.g] = (X.goods[t.g] || 0) + t.q; continue; }
        const e = sides[side].get(other.nation) || sides[side].set(other.nation, Object.assign({ loads: 0, goods: {}, force: 0 }, r)).get(other.nation);
        e.loads += t.q; e.goods[t.g] = (e.goods[t.g] || 0) + t.q; e.force |= t.f || 0;
      }
      const list = side => [...sides[side].values()].filter(e => e.loads >= 0.05).sort((x, y) => y.loads - x.loads || x.id - y.id);
      const of = side => Object.assign({ partners: list(side), outside: outside[side].loads >= 0.005 ? outside[side] : null }, unnamed[side].loads >= 0.005 ? { unnamed: unnamed[side] } : null);
      return { from: of('from'), to: of('to') };
    };
    // (what each section counts for, for its shares and ranks: hands, loads traded and each good made; by the categories
    // chosen, of its places in scope)
    const worthOf = new Map();
    const tally = (s, ps, tradeLoads) => { const v = {}; if (on('population')) v.hands = ps.reduce((a, p) => a + (p.pop || 0), 0); if (on('production')) { v.made = {}; for (const p of ps) add(v.made, p.out); } if (on('trade') && tradeLoads != null) v.trade = tradeLoads; worthOf.set(s, v); };
    const traded = F => F.from.partners.concat(F.to.partners).reduce((a, e) => a + e.loads, 0) + (F.from.outside ? F.from.outside.loads : 0) + (F.to.outside ? F.to.outside.loads : 0) + (F.from.unnamed ? F.from.unnamed.loads : 0) + (F.to.unnamed ? F.to.unnamed.loads : 0);
    // (a nation or a province with places of its own in the trade left out of the report completely: its goods from and to
    // them are from and to beyond its places in the report, neither abroad nor beyond it (charts.partial))
    const partialOf = (o, level) => excludedHidden && S.cities.some(c => regionOf(c)[level] === o.id && !inside.has(c.id) && nodeOf(c.id));
    // (V021: the land of a nation's or a province's whole territory, as the app's look gives it (look.landOf: the kinds of its land
    // by share, the largest first, and its ore's and its soil's means over its land with the whole map's), for the graphic page:
    // under charts only, where Land and resources is ticked, in a summary too (on() gives that kind in every detail only, and M.cats
    // keeps that rule, so that the plain page is as it was); none where the look gives none, or nothing of it)
    const ticked = c => !(sel.cats && sel.cats[c] === false);
    const landOf = o => { const L = ticked('terrain') && typeof look.landOf === 'function' ? look.landOf(o) : null; return L && Array.isArray(L.kinds) && L.kinds.length ? copy(L) : null; };

    for (const o of lists.nation) {
      const f = {}, P = E.pol && E.pol.get ? E.pol.get(o.id) : null, cs = placesOfRegion(o, 'nation');
      if (on('identity')) f.identity = { name: o.name || null };
      if (on('geography')) f.geography = { x: o.x, y: o.y, area: o.area != null ? o.area : null, capital: where(o.seat), provinces: provincesAll.filter(r => regionOf(r).nation === o.id).map(r => ref(r.id)).filter(Boolean) };
      if (on('culture')) f.culture = { culture: o.culture || null, align: o.align || null, adv: o.adv || null };
      if (on('policies')) f.policies = { domestic: o.domestic || null, foreign: o.foreign || null };
      if (on('aptitudes') && P) f.aptitudes = copy(P.apt || {});
      if (on('relations') && P && E.pol && typeof Polity !== 'undefined') f.relations = [...E.pol].filter(([id]) => id !== o.id).map(([id, Q]) => { const r = ref(id); return r && Object.assign({ stance: Polity.stance(P, Q) }, r); }).filter(Boolean);
      const fig = figures(cs);
      if (on('population')) f.population = { scope: territory ? 'territory' : 'selected', places: fig.places, hands: fig.hands, atWork: fig.atWork };
      if (on('production')) f.production = { rates: true, scope: territory ? 'territory' : 'selected', made: fig.made, wants: fig.wants, got: fig.got };
      if (on('trade') && E.nations && E.nations.get(o.id)) {
        const T = E.nations.get(o.id), partners = [];
        for (const side of ['buys', 'sells', 'takes', 'loses']) for (const g in T[side] || {}) for (const [id, q] of T[side][g]) { const r = ref(id); if (r) partners.push(Object.assign({ side, good: g, loads: q }, r)); else outside[g] = (outside[g] || 0) + q; }
        f.trade = { partners };
      }
      // (its charts: its capital's symbol where it is named; its places in scope: the season, their goods (from abroad and
      // gone abroad across its borders), their hands; whom they trade with, nation by nation)
      const ch = {}, sec = { kind: 'nation', id: o.id, heading: heading('nation', o), fields: f, charts: ch };
      if (EC) {
        // (inn and out: across its borders; with complete omission also what goes between its places in the report and one
        // of its own omitted completely, which is outside the report as any partner is)
        const ps = nodesOf(cs), rows = on('production') ? groupGoods(ps, q => !!q && q.nation === o.id && (!excludedHidden || inside.has(q.id))) : null, H = on('population') ? handsOf(ps) : null, seat = o.seat != null && where(o.seat) ? S.cities.find(c => c.id === o.seat) : null;
        if (seat && on('geography')) ch.seat = placeMark(seat, o);
        if (rows || H) ch.season = seasonOf(rows, H);
        if (rows) ch.goods = rows;
        if (H) ch.hands = H;
        if (on('trade')) ch.partners = nationFlows(o, ps);
        if (partialOf(o, 'nation')) ch.partial = true;
        tally(sec, ps, ch.partners ? traded(ch.partners) : null);
      }
      { const L = landOf(o); if (L) ch.land = L; }
      sections.push(sec);
    }
    for (const o of lists.province) {
      const f = {}, cs = placesOfRegion(o, 'province'), fig = figures(cs);
      if (on('identity')) f.identity = { name: o.name || null };
      if (on('geography')) f.geography = { x: o.x, y: o.y, area: o.area != null ? o.area : null, nation: where(regionOf(o).nation) };
      if (on('culture')) f.culture = { align: o.align || null, adv: o.adv || null };
      if (on('population')) f.population = { scope: territory ? 'territory' : 'selected', places: fig.places, hands: fig.hands, atWork: fig.atWork };
      if (on('production')) f.production = { rates: true, scope: territory ? 'territory' : 'selected', made: fig.made, wants: fig.wants, got: fig.got };
      // (its charts: its places in scope: the season, their goods (inn and out across its bounds), their hands)
      const ch = {}, sec = { kind: 'province', id: o.id, heading: heading('province', o), fields: f, charts: ch };
      if (EC) {
        const ps = nodesOf(cs), rows = on('production') ? groupGoods(ps, q => !!q && regionOfNode(q).province === o.id && (!excludedHidden || inside.has(q.id))) : null, H = on('population') ? handsOf(ps) : null;
        if (rows || H) ch.season = seasonOf(rows, H);
        if (rows) ch.goods = rows;
        if (H) ch.hands = H;
        if (partialOf(o, 'province')) ch.partial = true;
        tally(sec, ps, null);
      }
      { const L = landOf(o); if (L) ch.land = L; }
      sections.push(sec);
    }
    for (const c of lists.settlement) {
      const f = {}, p = nodeOf(c.id), rg = regionOf(c), nat = S.regions.find(r => r.id === rg.nation) || null;
      if (on('identity')) f.identity = { name: c.name || null };
      if (on('geography')) f.geography = { x: c.x, y: c.y, nation: where(rg.nation), province: where(rg.province) };
      if (on('culture')) f.culture = { culture: nat ? nat.culture || null : null, adv: p ? p.level || null : null };
      if (on('kind')) f.kind = { cls: c.cls, stage: c.stage, capital: !!c.capital, inactive: !p };
      if (!p) f.economy = 'not applicable';
      else {
        if (on('population')) f.population = { hands: p.pop, atWork: p.atWork, free: p.free, hungry: p.hungry, short: p.short };
        if (on('buildings')) f.buildings = p.rows.map(r => ({ key: r.k, name: look.buildingName ? look.buildingName(p, r) : r.k, level: r.lv, count: r.n, cap: look.cap ? look.cap(r.k, c.cls) : null, hands: r.n * (r.crew || 0), state: r.why || null, good: r.good || null, planned: !!r.auto }));
        // (every chain the trade keeps an account of at the place: T045 added those of milk, timber, stone, ore, wool,
        // cloth, hides and repairs to T043's grain, catch, fuel, services, ships and care)
        // (P007: with the trade's switch accounts on, the approved design's chains, figures only (no place named): rows of steps from
        // the trade's accounts; repairs, fuel and the service chains as their accounts were)
        if (on('chains') && ACC) { const ch = {}; for (const c of ledgerChains(p, false)) { if (['repair', 'fuel', 'services', 'ships', 'care'].includes(c.chain)) ch[c.chain] = copy(p[c.chain]); else { const o = Object.assign({}, c); delete o.steps; ch[c.chain] = copy(o); } } f.chains = ch; }
        else if (on('chains')) { const ch = {}; for (const k of ['chain', 'preserve', 'dairy', 'saw', 'mason', 'oreyard', 'spin', 'tailor', 'tan', 'repair', 'fuel', 'services', 'ships', 'care']) if (p[k]) ch[k === 'chain' ? 'grain' : k] = copy(p[k]); f.chains = ch; }
        if (on('production')) f.production = { rates: true, made: copy(p.out || {}), wants: copy(p.wants || {}), got: copy(p.got || {}), short: Object.keys(p.lack || {}).map(g => ({ good: g, loads: p.lack[g].q, why: p.lack[g].why === 'cut' || p.lack[g].why === 'short' || p.lack[g].why === 'none' ? p.lack[g].why : null })) };
        if (on('trade')) {
          const partners = [];
          for (const side of ['from', 'to']) for (const g in p[side] || {}) for (const t of p[side][g]) { const q = E.nodes[t.i], r = q ? ref(q.id) : null; if (r) partners.push(Object.assign({ side, good: g, loads: t.q, forced: !!t.f }, r)); else outside[g] = (outside[g] || 0) + t.q; }
          f.trade = { partners };
        }
        // (the land within its reach, of each sort, as the trade has it: p.lands.mean, where T043 read a p.land the trade
        // has not, and found none: T045)
        if (on('terrain')) f.terrain = { land: copy((p.lands && p.lands.mean) || {}), water: p.living ? p.living.water : null, ground: look.groundAt ? look.groundAt(c.x, c.y) : null };
        if (on('reserves') && look.reserveOf) f.reserves = Object.assign({ ideal: true }, copy(look.reserveOf(p)));
      }
      // (its charts: its symbol; and where it takes part in the trade the season, its goods, its shortages with their
      // causes, its hands, whether no road reaches it, its buildings, its chains, whom it trades with)
      const ch = {}, sec = { kind: 'settlement', id: c.id, heading: heading('settlement', c), fields: f, charts: ch };
      if (on('kind')) ch.place = placeMark(c, nat);
      // (V013, Q11: its danger and why; ruins, the places they make more dangerous)
      if (on('geography') && look.danger) { const d = dangerOf(c); if (d) ch.danger = d; if (c.cls === 'ruins') ch.raises = raisesOf(c, 'ruins'); }
      if (EC && p) {
        const rows = on('production') ? placeGoods(p) : null, H = on('population') ? handsOf([p]) : null;
        if (rows || H) ch.season = seasonOf(rows, H);
        if (rows) {
          ch.goods = rows;
          ch.short = orderNow().filter(g => p.lack && p.lack[g] && p.lack[g].q >= 0.05 && rows.some(q => q.good === g)).sort((a, b) => p.lack[b].q * worth(b) - p.lack[a].q * worth(a) || orderNow().indexOf(a) - orderNow().indexOf(b))
            .map(g => { const L = p.lack[g], q = L.why !== 'cut' && L.why !== 'short' && L.near >= 0 ? E.nodes[L.near] : null; return { good: g, loads: L.q, why: L.why || null, near: (q && ref(q.id)) || null }; });
        }
        if (H) ch.hands = H;
        if (on('production') || on('trade')) ch.cut = !!p.cut;
        if (on('buildings')) ch.buildings = p.rows.map(r => { const fam = familyOf(r.k, c.cls); return { key: r.k, family: fam, group: fam ? fam.charAt(0) : null, level: r.lv, cap: look.cap ? look.cap(r.k, c.cls) : null, count: r.n, culture: cultureAt(c, nat), adv: p.level || null, way: wayOf(p, r), state: r.why || null, good: r.good || null, planned: !!r.auto }; });
        if (on('chains')) ch.chains = ACC ? ledgerChains(p, true) : chainsOf(p);
        if (on('trade')) ch.partners = { from: flowsOf(p, 'from'), to: flowsOf(p, 'to') };
        tally(sec, [p], ch.partners ? traded(ch.partners) : null);
      }
      sections.push(sec);
    }
    for (const m of lists.landmark) {
      const f = {}, rg = regionOf(m);
      if (on('identity')) f.identity = { name: m.name || null };
      if (on('geography')) f.geography = { x: m.x, y: m.y, nation: where(rg.nation), province: where(rg.province) };
      if (on('landmark')) f.landmark = { kind: m.kind, kindName: look.markKind ? look.markKind(m.kind) : m.kind, surroundings: look.groundAt ? look.groundAt(m.x, m.y) : null };
      f.economy = 'not applicable';
      // (its charts: its symbol as the map draws it: its kind, the form it takes where it stands, the people of where it
      // lies (whose words name its kind), its size. No economy)
      const ch = {};
      if (on('landmark')) { const nat = rg.nation != null ? nationsAll.find(r => r.id === rg.nation) || null : null; ch.mark = { kind: m.kind, form: look.markPlace ? look.markPlace(m) || null : null, culture: cultureAt(m, nat), size: m.size || 1 }; }
      // (V013: its kind in the words the map's panel says it in: the name of its form where it stands, and where that is)
      if (on('landmark') && look.markWords) { const w = look.markWords(m); if (w && w.name) ch.words = { name: w.name, phrase: w.phrase || null }; }
      // (V013, Q11: the places whose danger it raises: a lair's within its reach, as dangerAt weighs it; none for another kind)
      if (on('geography') && look.danger) ch.raises = m.kind === 'lair' ? raisesOf(m, 'lairs') : [];
      sections.push({ kind: 'landmark', id: m.id, heading: heading('landmark', m), fields: f, charts: ch });
    }
    // (the totals: of the places in the report; of the whole territory only where asked, never with what is left out
    // hidden, and said so)
    const sel0 = figures(lists.settlement);
    const totals = { selected: { scope: 'selected', rates: true, places: sel0.places, hands: sel0.hands, atWork: sel0.atWork, made: sel0.made, wants: sel0.wants, got: sel0.got } };
    if (sel.totals === 'territory') {
      if (excludedHidden) totals.territory = { disabled: 'whole-territory totals are not given while entities left out are omitted completely' };
      else { const ns = lists.nation.length ? new Set(lists.nation.map(n => n.id)) : null, all = figures(S.cities.filter(c => !ns || ns.has(regionOf(c).nation))); totals.territory = { scope: 'territory', rates: true, places: all.places, hands: all.hands, atWork: all.atWork, made: all.made, wants: all.wants, got: all.got }; }
    }
    if (excludedHidden && Object.keys(outside).length) totals.outside = { label: OUTSIDE, loads: outside };
    const counts = {};
    for (const k in lists) counts[k] = lists[k].length;
    // (shares and ranks across the report: of each kind, by hands, by loads traded and by each good made, the most first
    // (ties in the order of the report); each section its own value, the sum of its kind (of), its share, rank and n. Of
    // the sections in the report only, and by the categories chosen)
    const ranks = {};
    for (const kind of ['nation', 'province', 'settlement']) {
      const secs = sections.filter(s => s.kind === kind && worthOf.has(s));
      if (!secs.length) continue;
      const rank = val => {
        const list = secs.map(s => [s, val(worthOf.get(s))]).filter(q => typeof q[1] === 'number' && isFinite(q[1]));
        if (!list.length) return null;
        const of = list.reduce((a, q) => a + q[1], 0);
        list.sort((a, b) => b[1] - a[1] || sections.indexOf(a[0]) - sections.indexOf(b[0]));
        return { of, n: list.length, order: list.map(q => [q[0].id, q[1]]) };
      };
      const R = {};
      if (on('population')) R.hands = rank(v => v.hands);
      if (on('trade')) { const t = rank(v => v.trade); if (t) R.trade = t; }
      if (on('production')) { R.made = {}; for (const g of orderNow()) { const r = rank(v => (v.made && v.made[g] >= 0.05 ? v.made[g] : undefined)); if (r) R.made[g] = r; } }
      ranks[kind] = R;
      const place = (r, id) => { const i = r.order.findIndex(q => q[0] === id); return i < 0 ? null : { value: r.order[i][1], of: r.of, share: r.of > 0 ? r.order[i][1] / r.of : 0, rank: i + 1, n: r.n }; };
      for (const s of secs) {
        const sh = {};
        if (R.hands) sh.hands = place(R.hands, s.id);
        if (R.trade) { const t = place(R.trade, s.id); if (t) sh.trade = t; }
        if (R.made) { sh.made = {}; for (const g in R.made) { const t = place(R.made[g], s.id); if (t) sh.made[g] = t; } }
        s.charts.share = sh;
      }
    }
    // (the totals' charts: the season, the goods (inn and out: what came from and went to places not in the report) and
    // the hands of the places in the report; and of the whole territory where its totals are given, as they are)
    const totalsCharts = (cs, set) => { const ps = nodesOf(cs), rows = groupGoods(ps, q => !!q && set.has(q.id)), H = handsOf(ps); return { season: seasonOf(rows, H), goods: rows, hands: H }; };
    const charts = { totals: {}, ranks };
    if (EC) {
      charts.totals.selected = totalsCharts(lists.settlement, new Set(lists.settlement.map(c => c.id)));
      if (totals.territory && !totals.territory.disabled) { const ns = lists.nation.length ? new Set(lists.nation.map(n => n.id)) : null, cs = S.cities.filter(c => !ns || ns.has(regionOf(c).nation)); charts.totals.territory = totalsCharts(cs, new Set(cs.map(c => c.id))); }
    }
    // (the report as a hierarchy, the owner's answer to Q1 of V002 (ticket V011): every nation with a section, its provinces
    // with sections, the places of each province; a place whose province has no section here stands directly under its
    // nation. What has no nation with a section is grouped by its nation: one left out by default named in plain words (of:
    // its reference), those omitted completely in one group that names none (of: false), and the places in no nation in a
    // group of their own (of: null). The landmarks are a part of their own (marks), each also mentioned under its province
    // (or its nation, where its province has no section). Ids only, of sections in this report; the order the model's)
    const tree = { nations: lists.nation.map(o => ({ id: o.id, provinces: [], places: [], marks: [] })), groups: [], marks: lists.landmark.map(m => m.id) };
    {
      const natNode = new Map(tree.nations.map(n => [n.id, n])), provNode = new Map(), keyed = new Map();
      const groupOf = nid => { const r = nid == null ? null : ref(nid) || false, key = r === null ? 'none' : r === false ? 'out' : 'n' + nid; if (!keyed.has(key)) keyed.set(key, { of: r, provinces: [], places: [], marks: [], rank: r === null ? 2e9 : r === false ? 1e9 : nationsAll.findIndex(n => n.id === nid) }); return keyed.get(key); };
      for (const o of lists.province) { const n = regionOf(o).nation, node = { id: o.id, places: [], marks: [] }; provNode.set(o.id, node); (natNode.get(n) || groupOf(n)).provinces.push(node); }
      for (const c of lists.settlement) { const r = regionOf(c); (provNode.get(r.province) || natNode.get(r.nation) || groupOf(r.nation)).places.push(c.id); }
      for (const m of lists.landmark) { const r = regionOf(m), at = provNode.get(r.province) || natNode.get(r.nation); if (at) at.marks.push(m.id); }
      tree.groups = [...keyed.values()].sort((a, b) => a.rank - b.rank).map(g => ({ of: g.of, provinces: g.provinces, places: g.places }));
    }
    charts.tree = tree;
    // (the main trade routes between nations, the owner's answer to Q8 of V002 (ticket V011): every flow of the trade between
    // places of two nations (as a nation's sheet counts them: E.trades, nations only) of which one place at least is in the
    // report's scope (in it, or with the whole territory of a nation in it), summed from nation to nation, the most first.
    // Each end is what partyOf makes of it seen from a nation: a route only between two nations named; a flow with an end
    // omitted completely summed as partners outside report scope (outside), one with an end in the report whose nation is
    // omitted completely in the unnamed row (unnamed). Of 0.05 loads and more; with the trade chosen)
    if (EC && on('trade')) {
      const isNation = new Set(nationsAll.map(n => n.id)), inNat = new Set(lists.nation.map(n => n.id)), inScope = q => inside.has(q.id) || (territory && inNat.has(q.nation));
      const R = new Map(), un = { loads: 0, goods: {} }, out = { loads: 0, goods: {} }, put = (X, t) => { X.loads += t.q; X.goods[t.g] = (X.goods[t.g] || 0) + t.q; };
      for (const t of E.trades || []) {
        const a = E.nodes[t.from], b = E.nodes[t.to];
        if (!a || !b || a.nation === b.nation || !isNation.has(a.nation) || !isNation.has(b.nation) || !(inScope(a) || inScope(b)) || !(t.q > 0)) continue;
        const A = party(a, 'nation'), B = party(b, 'nation');
        if (A.as === 'outside' || B.as === 'outside') { put(out, t); continue; }
        if (A.as === 'unnamed' || B.as === 'unnamed') { put(un, t); continue; }
        const k = A.ref.id + '>' + B.ref.id, e = R.get(k) || R.set(k, { from: A.ref, to: B.ref, loads: 0, goods: {}, force: 0 }).get(k);
        put(e, t); e.force |= t.f || 0;
      }
      const rows = [...R.values()].filter(e => e.loads >= 0.05).sort((x, y) => y.loads - x.loads || x.from.id - y.from.id || x.to.id - y.to.id);
      charts.routes = Object.assign({ rows }, un.loads >= 0.005 ? { unnamed: un } : null, out.loads >= 0.005 ? { outside: out } : null);
    }
    return { sections, totals, counts, cats: CATS.filter(on), mode: { detail: detail ? 'detail' : 'summary', omitExcluded: excludedHidden, totals: territory ? 'territory' : 'selected' }, charts };
  }
  // ---- the report written out (ticket T045) ----
  // html(M, meta): a report's model as one self-contained page: a title, what it covers and how, its contents, a
  // section to each entry (an anchor each: kind and id, the same for the same entry in every report of the map), the
  // totals. Every text the user or the map gave is escaped. A reference links only to an entry with a section in this
  // report; one outside it is plain words, and with complete omission there is none. No script, no font or picture
  // from elsewhere: it reads and prints offline. meta: { title, made (when, in words), good(g) and cls(k) (words for a
  // good and a kind of place), word(kind, key) (for a culture, an alignment, an advancement, a domestic or foreign
  // policy, a kind of land and a place's water), state(building) (a building's state, as its Trade tab says it) }.
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  // (what a nation is to another, q, in the words of its sheet: Polity.stance(it, q), "it" the nation of the section)
  const STANCE = { plunders: q => `It plunders ${q}.`, levies: q => `It has tribute of ${q}.`, feud: q => `${q} is its sworn foe: they do not trade.`,
    patron: q => `${q} shelters under it, and sends it tribute.`, client: q => `It shelters under ${q}, and sends it tribute.`, plundered: q => `${q} plunders it.`,
    tribute: q => `It owes ${q} tribute.`, ally: q => `${q} is its ally.`, shut: q => `Little passes the border with ${q}.`, trade: q => `It trades freely with ${q}.`, none: q => `${q} is a stranger: each supplies its own first.` };
  const SIDE = { buys: 'buys from', sells: 'sells to', takes: 'takes by force from', loses: 'loses by force to', from: 'has from', to: 'sends to' };
  const OUTLOOK = { short: 'short now', imports: 'constrained by imports', own: 'its own making covers it' };
  const PLAN = { enough: 'its room meets the ideal', needs: 'more room waits until its food and timber are met', room: 'it would add room, as far as its kind and its hands allow' };
  function html(M, meta = {}) {
    // (whether the trade's switch fibres is on, for the words of the wool and hides accounts: P002, mended in P003, where it
    // was out of reach here and the report of a place with such an account could not be written)
    const fibres = () => typeof Economy !== 'undefined' && !!(Economy.SW && Economy.SW.fibres);
    // (the app's words for a key: a culture, an alignment, an advancement, a policy, a kind of land, a place's water)
    const word = (k, v) => esc(v == null || v === '' ? '' : meta.word ? meta.word(k, v) : v);
    const good = g => esc(meta.good ? meta.good(g) : g), num = v => (typeof v === 'number' && isFinite(v) ? (Math.abs(v) >= 100 ? Math.round(v).toLocaleString('en-GB') : (Math.round(v * 10) / 10).toLocaleString('en-GB')) : '');
    const kindOf = new Map(M.sections.map(s => [s.id, s.kind]));
    const anchor = (kind, id) => `${kind}-${id}`;
    // (a reference: a link to its section, its name in plain words where it has none; where an entry lies, one omitted
    // completely is "not in this report", and none is "none")
    const ref = r => (r === false ? '<span class="out">not in this report</span>' : !r ? '<span class="plain">none</span>' : r.section && kindOf.has(r.id) ? `<a href="#${anchor(kindOf.get(r.id), r.id)}">${esc(r.name || 'an unnamed entry')}</a>` : `<span class="plain">${esc(r.name || 'an unnamed entry')}</span>`);
    const row = (k, v) => (v === '' || v == null ? '' : `<tr><th scope="row">${k}</th><td>${v}</td></tr>`);
    const table = (head, rows) => (rows.length ? `<table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '');
    const goodsTable = (P, label) => { const gs = [...new Set(Object.keys(P.made || {}).concat(Object.keys(P.wants || {}), Object.keys(P.got || {})))].filter(g => (P.made[g] || 0) >= 0.05 || (P.wants[g] || 0) >= 0.05 || (P.got[g] || 0) >= 0.05); return gs.length ? `<p class="note">${label}, in loads a season (rates, as the trade reckons them).</p>` + table(['Good', 'Made', 'Needed', 'Had'], gs.map(g => [good(g), num(P.made[g] || 0), num(P.wants[g] || 0), num(P.got[g] || 0)])) : ''; };
    const part = (title, body) => (body ? `<h3>${title}</h3>${body}` : '');
    // (a chain in words, from the trade's account of it at the place: the figures of a season unless said, each left
    // out below 0.05)
    const some = parts => parts.filter(q => typeof q[0] === 'number' && q[0] >= 0.05).map(q => `${num(q[0])} ${q[1]}`).join('; ');
    const room = (v, where) => (v >= 0.05 ? `; room for ${num(v)} in its ${where}` : '');
    const CHAINS = [
      ['grain', 'Grain, flour and bread', C => some([[C.won, 'grain won'], [C.cooked, 'cooked whole at home'], [C.toMills, 'to its mills'], [C.flour && C.flour.made, 'flour milled'], [C.bread && C.bread.made, 'bread baked']]) + room(C.store, 'granaries')],
      ['preserve', 'The catch', C => some([[C.won, 'fresh fish and meat won'], [C.eaten, 'eaten fresh'], [C.toSmoke, C.method === 'dry' ? 'to be dried' : 'to be smoked'], [C.provisions && C.provisions.made, 'provisions made']])],
      ['dairy', 'Milk, cheese and butter', C => some([[C.won, 'milk won'], [C.drunk, 'drunk and eaten fresh'], [C.forDairy, 'to its dairies'], [C.cheese && C.cheese.made, 'cheese and butter made']]) + room(C.barn, 'barns')],
      ['saw', 'Timber and boards', C => some([[C.won, 'timber won'], [C.had, 'used as it is'], [C.forSaw, 'to its sawmills'], [C.boards && C.boards.made, 'boards sawn']]) + room(C.yard, 'timber yards') + (C.nopower ? '; a sawmill stands for want of water to drive it' : '')],
      ['mason', 'Stone', C => some([[C.won, 'rough stone won'], [C.had, 'used as it is'], [C.forMason, 'to its masons'], [C.blocks && C.blocks.made, 'dressed stone made']])],
      ['oreyard', 'Ore', C => some([[C.won, 'ore won'], [C.had, 'smelted as it is'], [C.forYard, 'to its ore yards'], [C.prepared && C.prepared.made, 'prepared ore sorted']])],
      ['spin', 'Wool and yarn', C => some([[C.won, fibres() ? 'wool won' : 'wool and hides won'], [C.had, 'used as it is'], [C.forSpin, 'to its spinners'], [C.yarn && C.yarn.made, 'yarn spun']])],
      ['tailor', 'Cloth and clothing', C => some([[C.woven, 'cloth woven'], [C.had, 'used as it is'], [C.forTailor, 'to its tailors'], [C.clothing && C.clothing.made, 'clothing made']])],
      ['tan', 'Hides and leather', C => some((fibres() ? [[C.won, 'hides won'], [C.used, 'used as they are']] : []).concat([[C.forTan, 'hides to its tanners'], [C.leather && C.leather.made, 'leather goods made']]))],
      ['repair', 'Repairs', C => some([[C.mended, `${good(C.good)} ${C.good === 'arms' ? 'refitted' : C.good === 'engines' ? 'serviced' : 'mended'}`], [C.need, 'needed'], [C.parts, 'iron for parts']])],
      ['fuel', 'Fuel for its crafts', C => Object.keys(C).filter(g => C[g] && C[g].want >= 0.05).map(g => `${num(C[g].got)} of ${num(C[g].want)} ${good(g)} to burn`).join('; ')],
      // (the graphic page with entries omitted completely leaves out a court's rolls, as V001 ruled for the charts: they count
      // places omitted completely; the checkpoint after V011, F1. The plain page as it was)
      ['services', 'Market, warehouses and court', C => some([[C.through, 'pass through it']]) + room(C.room, 'warehouses') + (C.freight > 1.005 ? `; its freight goes ${num(C.freight)} times as far` : '') + (C.governs && !(meta.style === 'graphic' && M.mode && M.mode.omitExcluded) ? `; its court keeps the rolls of ${num(C.governs.places)} place${C.governs.places === 1 ? '' : 's'}, ${num(C.governs.hands)} hands` : '')],
      ['ships', 'Boats and ships', C => some([[C.boats, 'fishing boats kept up'], [C.bySea, 'loads by sea'], [C.ships, 'of them on ships it refits'], [C.hulls, 'hulls laid down']])],
      ['care', 'Institutions and public services', C => some([[C.lodged, 'hands lodged in cells'], [C.rites, 'hands its rites serve'], [C.records, 'loads its archive keeps account of'], [C.cared, 'hands its infirmary cares for'], [C.drained, 'hands its drains serve'], [C.watched, 'hands its fire watch keeps']]) + (C.dry && C.dry.length ? '; some stand dry, with no water within reach' : '')],
    ];
    // (P007: a chain of the trade's accounts in words, step by step: what was won and where it went; what each work made, of what
    // (the raw way said where it took raw goods), the fuel it burnt of what its work would, what it lost for want of fuel, a
    // people's own way, whether it is held back; the good had at the end, of what)
    const BUILT = { mill: 'its mills', bakery: 'its bakeries', smokehouse: 'its smokehouses', dairy: 'its dairies', sawmill: 'its sawmills', masonry: 'its masons', oreyard: 'its ore yards', bloomery: 'its bloomeries', smithy: 'its smithies', armoury: 'its armouries', engineworks: 'its engine works', spinning: 'its spinning houses', looms: 'its looms', tailoring: 'its tailors', tannery: 'its tanneries', workshops: 'its workshops', dyeworks: 'its dye works' };
    const WON_PART = { work: (n, q) => (q && q.name ? `to its ${esc(q.name)}` : n && BUILT[n] ? `to ${BUILT[n]}` : 'to its own crafts'), here: () => 'used here as it is', away: () => 'sent away', unsold: () => 'found no taker' };
    const stepWords = s => {
      if (s.step === 'won') return `${num(s.loads)} ${good(s.good)} won` + (s.parts && s.parts.length ? ` (${s.parts.map(q => `${num(q.loads)} ${(WON_PART[q.key] || (() => esc(q.key)))(q.next, q)}`).join(', ')})` : '');
      if (s.step === 'work') {
        // (P011's review: a figure under 0.05 to two places, as the Trade window's boxes say it, so that what a work made, took or
        // burnt never reads as none; and where what it made went beyond the place, as a good won says it: sent away, no taker)
        const fig = v => (typeof v === 'number' && v > 0 && v < 0.05 ? (Math.round(v * 100) / 100).toLocaleString('en-GB') : num(v)), went = (s.parts || []).filter(q => q.key !== 'here' && WON_PART[q.key]);
        const by = s.name ? `its ${esc(s.name)}` : BUILT[s.key] || esc(s.key), ins = (s.ins || []).map(e => `${fig(e.loads)} ${good(e.good)}${e.way === 'raw' ? ' as it is, at a loss' : ''}${e.lining ? ' for linings' : e.straps ? ' for straps' : ''}`);
        return `${by} made ${fig(s.loads)} ${good(s.good)}` + (ins.length ? ` of ${ins.join(' and ')}` : '') + ((s.fuel || []).length ? `, burning ${s.fuel.map(f => `${fig(f.loads)} of the ${fig(f.of)} ${good(f.good)} its work would`).join(' and ')}` : '') + (s.lost >= 0.05 ? `, and lost ${num(s.lost)} for want of fuel` : '') + (s.folkway ? ` (${esc(s.folkway)})` : '')
          + (went.length ? ` (${went.map(q => `${num(q.loads)} ${WON_PART[q.key](q.next, q)}`).join(', ')})` : '')
          + (!s.built ? ' (none stands here)' : s.held ? ` (held back${meta.state ? ': ' + esc(meta.state({ key: s.key, state: s.state, good: s.stateGood })) : ''})` : '');
      }
      // (grain cooked whole is food by what it feeds: so many loads of food from so many of grain)
      if (s.step === 'use') return `${num(s.loads)} of the ${num(s.of)} ${good(s.good)} it needs had` + (s.by && s.by.length ? `, of it ${s.by.map(b => (b.feeds != null ? `${num(b.feeds)} from ${num(b.loads)} ${good(b.good)} cooked whole` : `${num(b.loads)} ${good(b.good)}`)).join(' and ')}` : '');
      return '';
    };
    const chainWords = C => C.rows.map(r => r.map(stepWords).filter(Boolean).join('; ')).filter(Boolean).join('. ') + (C.room ? room(C.room.loads, { granary: 'granaries', barn: 'barns', timberyard: 'timber yards', fuelstore: 'fuel store' }[C.room.key] || esc(C.room.key)) : '');
    // (an entry's words and tables, under its heading: the plain page's section, and inside the graphic frame until V012 and
    // V013 draw them anew, the same)
    const body = s => {
      const f = s.fields, out = [];
      if (f.geography) { const G = f.geography; out.push(part('Where it lies', `<table class="kv">${row('Position', `x ${num(G.x)}, y ${num(G.y)} (map units)`)}${G.area != null ? row('Area', num(G.area) + ' cells') : ''}${'nation' in G ? row('Nation', ref(G.nation)) : ''}${'province' in G ? row('Province', ref(G.province)) : ''}${'capital' in G ? row('Capital', ref(G.capital)) : ''}${G.provinces && G.provinces.length ? row('Provinces', G.provinces.map(ref).join(', ')) : ''}</table>`)); }
      if (f.culture) out.push(part('Culture and advancement', `<table class="kv">${row('Culture', word('culture', f.culture.culture))}${row('Alignment', word('align', f.culture.align))}${row('Advancement', word('adv', f.culture.adv))}</table>`));
      if (f.policies) out.push(part('Policies', `<table class="kv">${row('Domestic', word('domestic', f.policies.domestic))}${row('Foreign', word('foreign', f.policies.foreign))}</table>`));
      if (f.aptitudes && Object.keys(f.aptitudes).length) out.push(part('Aptitudes', table(['Good', 'Aptitude'], Object.keys(f.aptitudes).map(g => [good(g), num(f.aptitudes[g]) + '×']))));
      if (f.relations && f.relations.length) out.push(part('Relations', `<ul class="rel">${f.relations.map(r => `<li>${(STANCE[r.stance] || STANCE.none)(ref(r))}</li>`).join('')}</ul>`));
      if (f.kind) out.push(part('Kind and stage', `<table class="kv">${row('Kind', esc(meta.cls ? meta.cls(f.kind.cls) : f.kind.cls))}${row('Stage', String(f.kind.stage))}${f.kind.capital ? row('Capital', 'yes') : ''}${f.kind.inactive ? row('State', 'inactive: it works no land and trades nothing') : ''}</table>`));
      if (f.economy === 'not applicable') out.push('<p class="note">Economy: not applicable.</p>');
      if (f.population) { const P = f.population; out.push(part('Hands', `<table class="kv">${'places' in P ? row('Places', num(P.places)) : ''}${row('Hands', num(P.hands))}${row('At work', num(P.atWork))}${'free' in P ? row('Without work', num(P.free)) : ''}${'hungry' in P ? row('Short of food', Math.round((P.hungry || 0) * 100) + '%') : ''}${P.scope ? row('Counted', P.scope === 'territory' ? 'its whole territory' : 'its entries in this report') : ''}</table>`)); }
      if (f.buildings && f.buildings.length) out.push(part('Buildings', table(['Building', 'Level', 'Number', 'Hands', 'State'], f.buildings.map(b => [esc(b.name) + (b.planned ? ' <span class="note">(set up by the place)</span>' : ''), `${b.level} of ${b.cap != null ? b.cap : '?'}`, num(b.count), num(b.hands), esc(meta.state ? meta.state(b) : b.state || '')]))));
      if (f.chains && Object.keys(f.chains).length) {
        // (P007: a model made with the trade's switch accounts on has the design's chains as rows of steps: said step by step, in
        // the design's order; repairs, fuel and the service chains as before)
        const ledger = Object.values(f.chains).some(C => C && Array.isArray(C.rows));
        const rows = ledger ? CHAIN_DEF.filter(d => f.chains[d.key]).map(d => { const C = f.chains[d.key], old = CHAINS.find(q => q[0] === d.key); return Array.isArray(C.rows) ? [esc(d.title), chainWords(C) || 'nothing this season'] : old ? [old[1], old[2](C) || 'nothing this season'] : null; }).filter(Boolean)
          : CHAINS.filter(([k]) => f.chains[k]).map(([k, label, say]) => [label, say(f.chains[k]) || 'nothing this season']);
        out.push(part('Production chains', '<p class="note">In loads a season, unless said otherwise.</p>' + table(['Chain', 'What it does'], rows)));
      }
      if (f.production) { out.push(part('Production and needs', goodsTable(f.production, f.production.scope ? (f.production.scope === 'territory' ? 'Of its whole territory' : 'Of its entries in this report') : 'Made, needed and had'))); if (f.production.short && f.production.short.length) out.push(`<p class="short">Short of: ${f.production.short.map(s => `${good(s.good)} (${num(s.loads)})`).join(', ')}.</p>`); }
      if (f.trade && f.trade.partners.length) out.push(part('Trade and partners', table(['With', 'How', 'Good', 'Loads a season'], f.trade.partners.map(t => [ref(t), esc(SIDE[t.side] || t.side) + (t.forced ? ' (by force)' : ''), good(t.good), num(t.loads)]))));
      if (f.terrain) { const T = f.terrain, land = Object.keys(T.land || {}).filter(k => T.land[k] >= 0.005); out.push(part('Land and resources', (land.length ? '<p class="note">The land within its reach, of each sort: 1 is all of its reach of that sort, of middling riches; deep soil or a rich lode goes beyond.</p>' + table(['Land', 'Within its reach'], land.map(k => [word('land', k), (Math.round(T.land[k] * 100) / 100).toLocaleString('en-GB')])) : '') + `<table class="kv">${row('Water', word('water', T.water))}${T.ground ? row('Ground', esc([T.ground.terrain, T.ground.biome].filter(Boolean).join(', '))) : ''}</table>`)); }
      if (f.reserves && Object.keys(f.reserves.goods || {}).length) { const R = f.reserves; out.push(part('Reserve ideals', `<p class="note">An ideal of ${R.pref} season${R.pref === 1 ? '' : 's'} of its own use (its people's policy${R.policy ? ': ' + esc(R.policy) : ''}) and the room its stores have: an ideal and a capacity, not a stock. Nothing is stored and no season passes.</p>` + table(['Good', 'Ideal', 'Capacity', 'Outlook', 'What it would do'], Object.keys(R.goods).map(g => { const o = R.goods[g]; return [good(g), `${o.seasons} season${o.seasons === 1 ? '' : 's'} (${num(o.ideal)})`, o.room >= 0.05 ? `${num(o.roomSeasons)} seasons (${num(o.room)})` : 'none', esc(OUTLOOK[o.outlook] || o.outlook), esc(PLAN[o.plan] || o.plan)]; })))); }
      if (f.landmark) out.push(part('Landmark', `<table class="kv">${row('Kind', esc(f.landmark.kindName || f.landmark.kind))}${f.landmark.surroundings ? row('Surroundings', esc([f.landmark.surroundings.water ? 'water' : null, f.landmark.surroundings.terrain, f.landmark.surroundings.biome].filter(Boolean).join(', '))) : ''}</table>`));
      return out.join('');
    };
    const sec = s => `<section id="${anchor(s.kind, s.id)}" class="entry ${s.kind}"><h2>${esc(s.heading)}</h2><p class="kind">${KIND[s.kind]}</p>${body(s)}</section>`;
    const groups = TYPES.map(k => [k, M.sections.filter(s => s.kind === k)]).filter(g => g[1].length);
    const plural = { nation: 'Nations', province: 'Provinces', settlement: 'Settlements', landmark: 'Landmarks' };
    const contents = groups.map(([k, list]) => `<li>${plural[k]}<ol>${list.map(s => `<li><a href="#${anchor(s.kind, s.id)}">${esc(s.heading)}</a></li>`).join('')}</ol></li>`).join('');
    const T = M.totals, tot = [];
    if (T.selected) tot.push(`<h3>Of the entries in this report</h3><table class="kv">${row('Places', num(T.selected.places))}${row('Hands', num(T.selected.hands))}${row('At work', num(T.selected.atWork))}</table>` + goodsTable(T.selected, 'Their goods'));
    if (T.territory) tot.push(T.territory.disabled ? `<p class="note">${esc(T.territory.disabled)}.</p>` : `<h3>Of the whole territory</h3><p class="note">Including entries left out of this report.</p><table class="kv">${row('Places', num(T.territory.places))}${row('Hands', num(T.territory.hands))}</table>` + goodsTable(T.territory, 'Its goods'));
    // (V013, the owner's answer to Q12 of V002, behind the switch plainMends (js/economy.js, Economy.SW; on in the app): the plain
    // page's partners outside report scope the one sum (outsideScope), each flow counted once, where T043's sum (totals.outside, kept
    // in the model as it was) counted some twice and some trade between two places in the report; at 360 px no word broken inside
    // a table cell and no sideways scroll (each table in a box that scrolls on a narrow screen); in print a lead line kept with its
    // table. Off, the plain page as P011 wrote it, byte for byte)
    const mends = typeof Economy !== 'undefined' && !!(Economy.SW && Economy.SW.plainMends);
    if (mends) {
      const X = outsideScope(M.sections), sum = {};
      for (const side of ['from', 'to']) for (const g in X[side].goods) sum[g] = (sum[g] || 0) + X[side].goods[g];
      const gs = Object.keys(sum).filter(g => sum[g] >= 0.005);
      if (M.mode && M.mode.omitExcluded && gs.length) tot.push(`<h3>${esc(OUTSIDE)}</h3><p class="note">What the places in this report have from and send to entries omitted completely, summed by good, each flow counted once.</p>` + table(['Good', 'Loads a season'], gs.map(g => [good(g), num(sum[g])])));
    } else if (T.outside) tot.push(`<h3>${esc(T.outside.label)}</h3><p class="note">What the entries in this report trade with entries left out, summed.</p>` + table(['Good', 'Loads a season'], Object.keys(T.outside.loads).map(g => [good(g), num(T.outside.loads[g])])));
    const scope = `${M.mode.detail === 'detail' ? 'Every detail' : 'A summary'}; ${M.mode.omitExcluded ? 'entries left out are named nowhere' : 'entries left out are named, in plain words, where others mention them'}; totals of the entries in this report${M.mode.totals === 'territory' ? ' and of the whole territory' : ''}.`;
    // (ticket V011: the graphic page, reached by meta.style 'graphic' alone; the plain page as it was otherwise. V016 makes it
    // the default)
    if (meta.style === 'graphic') return graphic(M, meta, { esc, word, good, num, ref, anchor, kindOf, body, tot, scope });
    const css = `body{font:15px/1.45 Georgia,'Times New Roman',serif;color:#2b2118;background:#fbf6ea;margin:0 auto;max-width:880px;padding:24px}h1{font-size:28px;margin:0 0 4px}h2{font-size:21px;margin:0;border-bottom:1px solid #b9a37a}h3{font-size:15px;margin:12px 0 4px;color:#5a4527}.kind{margin:2px 0 6px;color:#7a6440;font-style:italic}nav ol{columns:2;margin:4px 0}nav li{break-inside:avoid}section.entry{margin:22px 0;padding-top:4px}table{border-collapse:collapse;width:100%;margin:4px 0 8px;table-layout:fixed}th,td{border:1px solid #d8c8a6;padding:3px 6px;text-align:left;vertical-align:top;overflow-wrap:anywhere}thead th{background:#efe4c9}table.kv th{width:30%;background:#f4ecd8}.note{color:#6b5a3e;font-size:13px;margin:4px 0}.short{color:#8a3a1a}.plain{font-style:italic}.out{color:#8a7a5e;font-style:italic}a{color:#5b3a12}td:first-child::first-letter{text-transform:uppercase}ul.rel{margin:4px 0 8px;padding-left:22px}@media print{body{background:#fff;max-width:none;padding:0;font-size:11pt}h2{break-after:avoid}h3{break-after:avoid}tr{break-inside:avoid}thead{display:table-header-group}nav{break-after:page}a{color:inherit;text-decoration:none}}`
      // (V013, Q12, with the switch plainMends: on a narrow screen (360 px and up to 640) a table in its box (.tbox), which scrolls
      // sideways where its words need more room than the screen has, so that no word in a cell is broken and the page itself never
      // scrolls sideways; in print a lead line (a note just before a table) kept with its table, as a heading is with its lead line)
      + (mends ? '@media screen and (max-width:640px){body{padding:16px 12px}nav ol{columns:1}.tbox{overflow-x:auto}.tbox table{table-layout:auto}th,td{overflow-wrap:normal}h1,h2,h3,p,li{overflow-wrap:break-word}}@media print{.note+.tbox{break-before:avoid}}' : '');
    const boxed = h => (mends ? h.replace(/<table/g, '<div class="tbox"><table').replace(/<\/table>/g, '</table></div>') : h);
    return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc((meta.title || 'A map') + ' — politics and economy')}</title><style>${css}</style></head><body>`
      + `<header><h1>${esc(meta.title || 'A map')}</h1><p class="note">Politics and economy${meta.made ? ', as on ' + esc(meta.made) : ''}. ${esc(scope)} Figures of goods are loads a season, as the trade reckons them; reserves are ideals and room, never a stock.</p></header>`
      + (M.sections.length ? `<nav><h2>Contents</h2><ol>${contents}<li><a href="#totals">Totals</a></li></ol></nav>${boxed(M.sections.map(sec).join(''))}<section id="totals" class="entry totals"><h2>Totals</h2>${boxed(tot.join(''))}</section>` : '<p>Nothing is in this report.</p>')
      + '</body></html>\n';
  }
  // ---- B28's close, the owner's answers of 7 November 2026: a chain drawn as a flowchart of what the place does ----
  // "For the chain symbols, they should be dynamically made according to what the place actually does. If a place doesn't have a
  // loom, it should not assert that it does have one" and "balance it a bit more so that the individual words are not quite as bulky
  // and the symbols are a tad more prevalent, with the most important numbers being mentioned still. Also, if you should have a line
  // break or start a new line within a chain, then arrows are important. Connect everything similar to a flowchart." A chain is drawn
  // from the place's own steps (graphic(): flowOf), each node an approved symbol at FLOW.node px (the budget's node size since that
  // answer, tools/glyphs/budget.json) with a short caption under it; arrows in the approved grammar where goods flow; where a row runs
  // onto a new line, an arrow that carries the flow from the end of one line to the start of the next (the approved composer's return
  // route). Laid out here, for three widths of the chain's column (FLOW_W): the page shows the one that fits (a container query in
  // its style, no script) and prints the widest, so that no caption shrinks. Each line its own picture (a slice), so that print may
  // break a chain between its lines, each line whole with its return arrow. Measures in CSS px.
  // (V020: a column of a chain's ends, ends px wide: two boxes, eStack apart, each its word in a band of eHead (its baseline eBase down,
  // so that the font's whole height stays inside the frame, as measured in Edge) and its goods a row each, eRow apart, within ePad: a
  // swatch of its fill eSw square, the good's symbol at eSym px, its words beside them, eGap apart)
  const FLOW = { node: 32, fuel: 21, col: 74, svcCol: 104, gap: 20, side: 10, outer: 7, sub: 74, subGap: 4, lineGap: 22, rowGap: 16, capTop: 4, stackGap: 6, aboveArrow: 16, fuelArrow: 9, lane: 14, laneAt: 3, clear: 2, head: 4, half: 2.6, fhead: 3, fhalf: 2, pen: 1, hair: 0.65, f1: 11, h1: 13, f2: 10, h2: 12, pad: 5,
    ends: 100, ePad: 4, eSw: 9, eSym: 16, eGap: 3, eHead: 16, eBase: 12, eRow: 4, eStack: 6 };
  // (the widths of the chain's column at which each layout is shown: s from its least (282: at 360 px a chain's column is 288), m from
  // 470, l from 658 (A4's text width gives a chain 666, Letter's 688; a screen of 782 px and more)
  const FLOW_W = { s: 282, m: 470, l: 658 };
  // (the captions' font, Segoe UI, as Edge sets it: each character's advance at 100 px, regular and semibold (measured in headless Edge,
  // B28's close); a character not in the list taken as wide as a capital, and every width four in a hundred wider, for a font that
  // stands in for it)
  const FLOW_CH = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~’·—×‘é';
  const FLOW_ADV = {
    400: [27.4, 28.4, 39.2, 59.1, 53.9, 81.8, 80, 23, 30.2, 30.2, 41.7, 68.4, 21.7, 40, 21.7, 39, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 53.9, 21.7, 21.7, 68.4, 68.4, 68.4, 44.8, 95.5, 64.5, 57.3, 61.9, 70.1, 50.6, 48.8, 68.6, 71, 26.6, 35.7, 59.5, 47.1, 89.8, 74.8, 75.4, 56, 75.4, 59.8, 51.7, 43.6, 68.7, 62.1, 93.4, 59, 55.3, 57, 30.2, 37.9, 30.2, 68.4, 41.5, 26.8, 50.9, 58.8, 46.2, 58.9, 52.3, 31.3, 58.9, 56.6, 24.2, 24.2, 49.7, 24.2, 86.1, 56.6, 58.6, 58.8, 58.9, 34.8, 42.4, 33.9, 56.6, 47.9, 72.3, 45.9, 48.4, 45.2, 30.2, 23.9, 30.2, 68.4, 22.9, 21.7, 100, 68.4, 22.9, 52.3],
    600: [27.5, 30.4, 43.8, 59.1, 55.5, 84, 71.5, 25.8, 33.2, 33.2, 43.4, 69.4, 24.1, 40.2, 24.1, 41.4, 55.5, 55.5, 55.5, 55.5, 55.5, 55.5, 55.5, 53.6, 55.5, 55.5, 24.1, 24.1, 69.4, 69.4, 69.4, 44.4, 95.5, 67.1, 60.4, 62.1, 71.7, 51.8, 50.3, 69.7, 73.5, 29.2, 39.6, 61.1, 48.9, 92.4, 76.7, 75.6, 58.5, 75.6, 62.3, 54.4, 47.2, 70.3, 64.2, 96.6, 61.9, 57.7, 58.7, 33.2, 40.5, 33.2, 69.4, 41.5, 28.9, 52.2, 58.7, 45.8, 59, 51.9, 35.3, 59, 58.2, 26.1, 26.1, 52.5, 26.1, 88.6, 58.3, 56.9, 58.7, 59, 39.8, 43.1, 37.5, 58.3, 50.7, 75.6, 50.1, 50.8, 46.4, 33.2, 27.8, 33.2, 69.4, 25.6, 24.1, 100, 69.4, 25.6, 51.9],
  };
  const flowTextW = (t, size, bold) => { const A = FLOW_ADV[bold ? 600 : 400]; let s = 0; for (const ch of String(t)) { const i = FLOW_CH.indexOf(ch); s += i >= 0 ? A[i] : 72; } return s * size / 100 * 1.04; };
  // A caption: rows, each { k, runs: [{ t, b }] }: k 'm' its main row (11 px, its figure bold), 's' a small row (10 px, the third ink),
  // 'h' a held row (10 px, rust, semibold). Wrapped to w: its lines, each { k, size, lh, words: [{ t, b }], w }; a word wider than w
  // broken where it must
  // (balanced: each row wrapped to the least width that keeps it in as few lines as the whole width does, so that its lines are even,
  // "1 new had," over "of 1", not "1 new had, of" over "1")
  // (wMax: the most a single word may take, running into the gap beside its column, before it is broken: at a hyphen where it has one)
  function flowWrap(cap, w, wMax) {
    const out = [], most = Math.max(w, wMax || w);
    for (const row of (cap || []).filter(Boolean)) {
      const n = flowWrap1(row, w, most).length;
      let lo = 8, hi = w;
      if (n > 1) { while (hi - lo > 1) { const mid = (lo + hi) / 2; if (flowWrap1(row, mid, most).length <= n) hi = mid; else lo = mid; } }
      out.push(...flowWrap1(row, n > 1 ? hi : w, most));
    }
    return out;
  }
  function flowWrap1(row, w, most) {
    const out = [];
    {
      const size = row.k === 'm' ? FLOW.f1 : FLOW.f2, lh = row.k === 'm' ? FLOW.h1 : FLOW.h2, words = [];
      for (const r of row.runs) for (const t of String(r.t).split(' ')) if (t) words.push({ t, b: !!r.b || row.k === 'h' });
      let line = [], lw = 0;
      const push = () => { if (line.length) out.push({ k: row.k, size, lh, words: line, w: lw }); line = []; lw = 0; };
      for (const wd of words) {
        let ww = flowTextW(wd.t, size, wd.b);
        if (ww > w && ww <= most) { push(); out.push({ k: row.k, size, lh, words: [wd], w: ww }); continue; }
        if (ww > w) { push(); let rest = wd.t; while (rest) { let n = rest.length; while (n > 1 && flowTextW(rest.slice(0, n), size, wd.b) > most) n--; const hy = rest.slice(0, n).lastIndexOf('-'); if (n < rest.length && hy > 0) n = hy + 1; out.push({ k: row.k, size, lh, words: [{ t: rest.slice(0, n), b: wd.b }], w: flowTextW(rest.slice(0, n), size, wd.b) }); rest = rest.slice(n); } continue; }
        const sp = line.length ? flowTextW(' ', size, false) : 0;
        if (line.length && lw + sp + ww > w) { push(); ww = flowTextW(wd.t, size, wd.b); }
        lw += (line.length ? flowTextW(' ', size, false) : 0) + ww; line.push(wd);
      }
      push();
    }
    return out;
  }
  const flowCapH = L => L.reduce((a, l) => a + l.lh, 0);
  // The layout of a chain's graph G at the width maxW of its column. G: { rows: [{ cols, links }] }: a row's columns in its order, each
  // { nodes: [its node on the line, then any stacked above it (goods won together)], above: [the goods a work takes from above], fuel:
  // [the fuel it burns, below it], store }; a node { id, kind, cap, px }; a link { a, b, dash, head } between nodes (head: 'open',
  // 'filled' or 'fuel'). Returns { W, H, lines, nodes (id: placed), routes, seps }: each line { row, cols, top, yMain, bottom, right };
  // each node placed { id, cx, cy, px, line, col, place: 'main'|'stack'|'above'|'fuel', lines (its caption wrapped), capTop };
  // each route { a, b, dash, head, pts (its polyline), how: 'straight'|'stack'|'above'|'fuel'|'return'|'lane'|'outer' }
  function flowLayout(G, maxW) {
    const F = FLOW, placed = new Map(), lines = [], routes = [], seps = [];
    // (B28's close's review, LOOK-6: a work's fuel below it with a caption of its own, its figure, as a good a work takes from above has;
    // the work's own caption directly under the work, the fuel under that, its small arrow up into the work's caption: set under the
    // fuel, the work's name read as the fuel's)
    const colW = c => (c.ends ? F.ends : Math.max(c.wide ? F.svcCol : F.col, c.above.length ? c.above.length * F.sub + (c.above.length - 1) * F.subGap : 0, c.fuel.length ? c.fuel.length * F.sub + (c.fuel.length - 1) * F.subGap : 0));
    // (V020: a column of the chain's ends laid out: each box its band, then a row a good (its swatch, its symbol where one is drawn, its
    // words wrapped beside them), or a dash where it holds none; its height, from the top of the line's nodes)
    const layEnds = c => {
      let y0 = 0;
      for (const b of c.boxes) {
        let iy = F.eHead;
        b.y = y0;
        b.rows = (b.items.length ? b.items : [null]).map(it => {
          const sym = !!(it && it.sym), tx = F.ePad + F.eSw + F.eGap + (sym ? F.eSym + F.eGap : 0), lines = flowWrap(it ? it.cap : [{ k: 'b', runs: [{ t: '—' }] }], F.ends - tx - F.ePad);
          const th = flowCapH(lines), r = { it, sym, tx, lines, th, y: iy, h: Math.max(sym ? F.eSym : F.h2, th) };
          iy += r.h + F.eRow;
          return r;
        });
        b.h = iy - F.eRow + F.ePad;
        y0 += b.h + F.eStack;
      }
      c.eh = y0 - F.eStack;
    };
    let y = F.pad, maxRight = 0, outerAt = 0;
    const ends = [];
    G.rows.forEach((R, ri) => {
      const cols = R.cols, n = cols.length, W = cols.map(colW), colOf = new Map();
      cols.forEach((c, i) => { for (const nd of c.nodes.concat(c.above, c.fuel)) colOf.set(nd.id, i); });
      // (a flow from a column to the next; the store glued to the column before it; a link that leaps columns needs the outer route
      // when its ends fall on different lines, its room kept)
      // (V020: and the chain's ends glued to its first and last columns; the store, after the ends, glued to nothing, so that the ends keep
      // to their column where the store would take them to a line of their own)
      const flow = cols.map((c, i) => i < n - 1 && R.links.some(l => colOf.get(l.a) === i && l.b === (cols[i + 1].nodes[0] || {}).id));
      const glueOf = loose => cols.map((c, i) => i < n - 1 && ((!!cols[i + 1].store && !c.ends) || (!loose && (c.ends === 'start' || cols[i + 1].ends === 'end'))));
      const leaps = R.links.filter(l => colOf.has(l.a) && colOf.has(l.b) && colOf.get(l.b) > colOf.get(l.a) + 1 && cols[colOf.get(l.b)].nodes[0] && cols[colOf.get(l.b)].nodes[0].id === l.b);
      // (the captions, wrapped to their columns, a word too long for one running into the gap beside it; how far a column's captions
      // run past its right edge, which a line ending with it must hold)
      cols.forEach((c, i) => { if (c.ends) layEnds(c); c.nodes.forEach(nd => { nd.lines = flowWrap(nd.cap, W[i] - 4, W[i] + F.gap - 4); }); c.above.forEach(nd => { nd.lines = flowWrap(nd.cap, F.sub - 4); }); c.fuel.forEach(nd => { nd.lines = flowWrap(nd.cap, F.sub - 4); }); });
      const over = cols.map((c, i) => Math.max(0, ...c.nodes.map(nd => Math.max(0, ...(nd.lines || []).map(l => l.w / 2 - W[i] / 2)))));
      const cap = maxW - (leaps.length ? F.side + F.outer : 0), wOf = (i, j) => 2 * F.side + W.slice(i, j + 1).reduce((a, b) => a + b, 0) + (j - i) * F.gap + over[j];
      // (its lines: the fewest that hold it within the width, then the fewest breaks where goods flow across, then the narrowest widest;
      // V020: where no such lines keep the ends with their columns (a narrow width), the ends on a line of their own beside them)
      const search = glue => {
        let best = null;
        for (let mask = 0; mask < (1 << Math.max(0, n - 1)); mask++) {
          let ok = true, start = 0, fb = 0; const L = [];
          for (let i = 0; i < n && ok; i++) {
            const brk = i === n - 1 || ((mask >> i) & 1) === 1;
            if (i < n - 1 && brk && glue[i]) { ok = false; break; }
            if (brk) { if (i > start && wOf(start, i) > cap + 0.01) { ok = false; break; } L.push([start, i]); if (i < n - 1 && flow[i]) fb++; start = i + 1; }
          }
          if (!ok) continue;
          const sc = [L.length, fb, Math.max(...L.map(([a, b]) => wOf(a, b)))];
          if (!best || sc[0] < best.sc[0] || (sc[0] === best.sc[0] && (sc[1] < best.sc[1] || (sc[1] === best.sc[1] && sc[2] < best.sc[2] - 0.01)))) best = { L, sc };
        }
        return best;
      };
      const best = search(glueOf(false)) || search(glueOf(true)), L = best ? best.L : [[0, Math.max(0, n - 1)]], lineOfCol = [];
      L.forEach(([a, b], k) => { for (let i = a; i <= b; i++) lineOfCol[i] = lines.length + k; });
      L.forEach(([a, b], k) => {
        const idx = lines.length, lane = leaps.some(l => lineOfCol[colOf.get(l.a)] === idx || lineOfCol[colOf.get(l.b)] === idx) ? F.lane : 0;
        let above = 0, below = 0;
        for (let i = a; i <= b; i++) {
          const c = cols[i];
          if (c.above.length) above = Math.max(above, Math.max(...c.above.map(nd => flowCapH(nd.lines) + 2 + F.node)) + F.aboveArrow);
          if (c.nodes.length > 1) above = Math.max(above, c.nodes.slice(1).reduce((s, nd) => s + F.node + F.capTop + flowCapH(nd.lines) + F.stackGap, 0));
          below = Math.max(below, F.capTop + flowCapH(c.nodes[0] ? c.nodes[0].lines : []) + (c.fuel.length ? F.fuelArrow + F.fuel + F.capTop + Math.max(...c.fuel.map(nd => flowCapH(nd.lines))) : 0));
          // (V020: a column of ends from the top of the line's nodes down)
          if (c.ends) below = Math.max(below, c.eh - F.node);
        }
        const Ln = { row: ri, first: k === 0, last: k === L.length - 1, cols: [a, b], top: y, lane, yMain: y + lane + above + F.node / 2 };
        Ln.bottom = Ln.yMain + F.node / 2 + below;
        let x = F.side;
        for (let i = a; i <= b; i++) {
          const c = cols[i], cx = x + W[i] / 2;
          c.x0 = x; c.w = W[i]; c.cx = cx; c.line = idx;
          const main = c.nodes[0];
          if (main) placed.set(main.id, { id: main.id, node: main, cx, cy: Ln.yMain, px: main.px, line: idx, col: i, place: 'main', lines: main.lines, capTop: Ln.yMain + F.node / 2 + F.capTop });
          let cy = Ln.yMain;
          c.nodes.slice(1).forEach(nd => { cy = cy - F.node - F.capTop - flowCapH(nd.lines) - F.stackGap; placed.set(nd.id, { id: nd.id, node: nd, cx, cy, px: nd.px, line: idx, col: i, place: 'stack', lines: nd.lines, capTop: cy + F.node / 2 + F.capTop }); });
          c.above.forEach((nd, j) => { const ax = cx + (j - (c.above.length - 1) / 2) * (F.sub + F.subGap), ay = Ln.yMain - F.node - F.aboveArrow; placed.set(nd.id, { id: nd.id, node: nd, cx: ax, cy: ay, px: nd.px, line: idx, col: i, place: 'above', lines: nd.lines, capTop: ay - F.node / 2 - 2 - flowCapH(nd.lines) }); });
          c.fuel.forEach((nd, j) => { const fx = cx + (j - (c.fuel.length - 1) / 2) * (F.sub + F.subGap), fy = Ln.yMain + F.node / 2 + F.capTop + flowCapH(main ? main.lines : []) + F.fuelArrow + F.fuel / 2; placed.set(nd.id, { id: nd.id, node: nd, cx: fx, cy: fy, px: nd.px, line: idx, col: i, place: 'fuel', lines: nd.lines, capTop: fy + F.fuel / 2 + F.capTop }); });
          if (c.store && i > a) { const p = cols[i - 1]; seps.push({ x: (p.x0 + p.w + c.x0) / 2, y0: Ln.yMain - 12, y1: Ln.yMain + 12, line: idx }); }
          if (c.ends) ends.push({ line: idx, row: ri, side: c.ends, x0: x, y0: Ln.yMain - F.node / 2, col: c });
          x += W[i] + F.gap;
        }
        // (its right edge: its last column's, or a caption's that runs past it)
        Ln.right = x - F.gap;
        for (let i = a; i <= b; i++) for (const nd of cols[i].nodes) for (const l of nd.lines || []) Ln.right = Math.max(Ln.right, cols[i].cx + l.w / 2);
        maxRight = Math.max(maxRight, Ln.right);
        lines.push(Ln);
        y = Ln.bottom + (k < L.length - 1 ? F.lineGap : F.rowGap);
      });
      if (leaps.some(l => lineOfCol[colOf.get(l.a)] !== lineOfCol[colOf.get(l.b)])) outerAt = 1;
      R.lineOfCol = lineOfCol; R.colOf = colOf; R.leaps = leaps;
    });
    const xOuter = maxRight + F.side + F.outer / 2, H = (lines.length ? lines[lines.length - 1].bottom : 0) + F.pad, Wd = maxRight + F.side + (outerAt ? F.side + F.outer : 0);
    // (the routes, in the approved grammar: a straight arrow to the column after; from a good stacked above, an elbow; a work's goods
    // from above into it, its fuel from below with its small arrow up; across a line break the return route (out to the right, back
    // along the gap, down at the left, into the first node of the next line); a link that leaps columns along the lane over its line
    // into the good had from above, or by the outer route down the right where its ends fall on different lines)
    G.rows.forEach(R => {
      for (const l of R.links) {
        const A = placed.get(l.a), B = placed.get(l.b);
        if (!A || !B) continue;
        const LA = lines[A.line], LB = lines[B.line], r = F.node / 2, cl = F.clear;
        let pts, how;
        if (A.place === 'fuel') { const yb = B.capTop + flowCapH(B.lines) + cl, y0 = A.cy - F.fuel / 2 - cl, ym = (yb + y0) / 2; pts = A.cx === B.cx ? [[A.cx, y0], [B.cx, yb]] : [[A.cx, y0], [A.cx, ym], [B.cx, ym], [B.cx, yb]]; how = 'fuel'; }
        else if (A.place === 'above') { const ya = A.cy + r + cl, ym = A.cy + r + F.aboveArrow / 2; pts = Math.abs(A.cx - B.cx) < 0.01 ? [[A.cx, ya], [B.cx, B.cy - r - cl]] : [[A.cx, ya], [A.cx, ym], [B.cx, ym], [B.cx, B.cy - r - cl]]; how = 'above'; }
        else if (B.col === A.col + 1 && A.line === B.line) { const x0 = A.cx + r + cl, x1 = B.cx - r - cl; if (A.place === 'stack') { const xm = (x0 + x1) / 2; pts = [[x0, A.cy], [xm, A.cy], [xm, B.cy], [x1, B.cy]]; how = 'stack'; } else { pts = [[x0, A.cy], [x1, B.cy]]; how = 'straight'; } }
        else if (B.col === A.col + 1) { const xR = LA.right + F.side / 2, yG = (LA.bottom + LB.top) / 2, xL = F.side / 2; pts = [[A.cx + r + cl, A.cy], [xR, A.cy], [xR, yG], [xL, yG], [xL, B.cy], [B.cx - r - cl, B.cy]]; how = 'return'; }
        else {
          // (a leap: up from the top of its good where nothing stands above it, else up in the gap after it; along the lane at the top of
          // its line; into the good had from above)
          const cA = R.cols[A.col], top = A.place === 'main' && cA.nodes.length === 1 && !cA.above.length, yA = LA.top + F.laneAt, yB = LB.top + F.laneAt;
          const start = top ? [[A.cx, A.cy - r - cl], [A.cx, yA]] : [[A.cx + r + cl, A.cy], [cA.x0 + cA.w + F.gap * 0.7, A.cy], [cA.x0 + cA.w + F.gap * 0.7, yA]];
          pts = A.line === B.line ? start.concat([[B.cx, yA], [B.cx, B.cy - r - cl]]) : start.concat([[xOuter, yA], [xOuter, yB], [B.cx, yB], [B.cx, B.cy - r - cl]]);
          how = A.line === B.line ? 'lane' : 'outer';
        }
        routes.push({ a: l.a, b: l.b, dash: !!l.dash, head: l.head, pts, how });
      }
    });
    return { W: Math.ceil(Wd), H: Math.ceil(H), lines, nodes: placed, routes, seps, ends, maxW };
  }
  // A layout cut into its lines' pictures: each slice { line, y0, y1 } holds its line's nodes and captions, and the pieces of the routes
  // within it (a route's points clipped to the slice: a return route's horizontal along the gap in the line it leaves, its way down at
  // the left beyond it in the next), each arrow's head in the slice its tip stands in
  function flowSlices(Lo) {
    const S = [], L = Lo.lines;
    for (let t = 0; t < L.length; t++) {
      const next = L[t + 1], y1 = !next ? Lo.H : next.row === L[t].row ? (L[t].bottom + next.top) / 2 + 4 : (L[t].bottom + next.top) / 2;
      S.push({ line: t, y0: t ? S[t - 1].y1 : 0, y1: Math.round(y1 * 100) / 100 });
    }
    if (S.length) S[S.length - 1].y1 = Lo.H;
    for (const s of S) s.pieces = [];
    for (const r of Lo.routes) {
      r.pts.forEach((p, i) => {
        if (!i) return;
        const q = r.pts[i - 1];
        for (const s of S) {
          if (Math.abs(p[1] - q[1]) < 1e-9) { if (p[1] >= s.y0 - 1e-9 && (p[1] < s.y1 - 1e-9 || s === S[S.length - 1])) s.pieces.push({ r, seg: [q, p] }); }
          else { const lo = Math.max(Math.min(p[1], q[1]), s.y0), hi = Math.min(Math.max(p[1], q[1]), s.y1); if (hi - lo > 0.01) { const down = p[1] > q[1]; s.pieces.push({ r, seg: down ? [[q[0], lo], [p[0], hi]] : [[q[0], hi], [p[0], lo]] }); } }
        }
      });
      const tip = r.pts[r.pts.length - 1], hs = S.find(s => tip[1] >= s.y0 - 1e-9 && tip[1] < s.y1 + 1e-9) || S[S.length - 1];
      if (hs) hs.pieces.push({ r, head: true });
    }
    return S;
  }
  // ---- the graphic page (ticket V011 of the report redesign) ----
  // graphic(M, meta, P): the model as the graphic page of the reviewed design (references/report-redesign, V002 and the owner's
  // answers), drawn with ReportCharts (js/reportcharts.js): a cover (what it covers and how, the season of all its places, how
  // to read it: Q6); the overview (the nations by hands and by trade; each nation with its provinces and the main trade routes
  // between nations: Q8; the largest places; the report's goods); the contents in the hierarchy of Q1, each entry with its
  // kind's symbol; then a sheet to each entry in that order. A nation's and a province's sheet are drawn anew (goods, hands,
  // partners, policies, aptitudes and relations in words and graphics, rank badges (Q7), the head's symbol in its ring (Q10));
  // a place's sheet and a ruin's are drawn since V012 (the season, what it goes short of and why, its goods, hands, land and
  // danger, its buildings as cards with their approved symbols or Q9's compact table, why a garrison stands (Q11), whom it
  // trades with, its reserve ideals; its chains of making, since B28's close each a flowchart of what the place does); a landmark's
  // sheet is drawn since V013 (its kind in the map's words, where it lies, the places whose danger it raises: Q11), and a
  // nation's and a province's mention of it names those places; the totals' sheet is drawn since V013 too (the season, goods and
  // hands of the report and, where asked, of the whole territory; partners outside report scope the one sum). Every entry's anchor is the plain page's (kind-id), and its reference rules hold: a link only to
  // an entry with a section here, one left out by default named in plain words, one omitted completely named nowhere. In
  // print: the running head and "Page n of m" (Q4), a new page for the contents and for each nation, province and place, ruins
  // and landmarks running on (Q3), headings kept with what follows, a chart with its short table (Q13); the exact figures'
  // tables printed only where meta.figures asks (Q2: off by default; V016 gives the choice). Nothing from elsewhere, and no script
  // but the Print or save as PDF button's one handler (V014). Since V014 (the print layout completed, measured on the checks'
  // maps in Edge's print, B28's record): the page's options (meta.breaks, meta.detail, meta.ink, meta.heads: graphic(), below); a
  // partner chart's two columns kept whole on one page, so that a PDF's text reads its columns in order, and a tall one (more than
  // four rows on a side: rp-ptall, graphic()'s pChart) its columns one under the other, free to break between rows; a
  // chain of several rows broken between its rows where it must be (since B28's close between the lines of its flowchart, each line a
  // picture of its own, whole with its return arrow), its title kept with its first line and its closing lines with its last (kept
  // whole, a tall chain left a page up to two thirds empty mid-sheet); the cover's counts in one row,
  // so that the cover fits one page of Letter as of A4; ligatures off in print, so that a PDF's text keeps its words whole
  // ("fl", "fi" of the title font); the button hidden in print; a sheet's head kept whole (a sheet that runs on may begin near a
  // page's foot, and its head's three columns, split there, read out of order in a PDF's text: found by run-print.cjs on the largest map
  // in reduced detail). Since B28's review of V014: with the tables printed (meta.figures), a part holding a table of more than six
  // rows flows (rp-tlong), so that its long table may go overleaf from its chart and break between its rows (Q13), its chart kept
  // whole (kept whole, such parts left pages up to two thirds empty mid-sheet); and the tables of the reserve ideals and of a chain
  // laid out by their content (their words, in columns of equal shares, wrapped to three and four lines a row, so that short reserve
  // ideals, kept whole with their heading, and a chain with its short table, kept whole with it, as Q13 asks, stood half a page and
  // more tall): their cells broken between words only, but a chain's places (a name may be one long word), which take the room left; the compact table's caption with its head and first
  // row, its first two rows together and its last never alone, one of six rows or fewer kept whole (rp-bkeep, as Q13's short
  // tables); a contents entry kept with its first sub-entry (a province alone at a column's foot); a name of one long word broken in
  // the contents and the overview rather than run past its column; the scrolling box of a table on a narrow screen showing the
  // page's own focus; the narrow screen's rules for screens only (a print scaled up in the print dialog keeps the print layout; there
  // reduced detail's parts stand side by side only where each has 280 px, else one under the other, so that nothing runs past the text).
  // Since B28's close (the owner's answer to question 3 at V014's gate): in reduced detail a place's sheet that runs on starts a new page
  // where a third of the page or less is left blank after the sheet before it: a probe before it (.rp-gap, shown in print only), kept
  // whole, a third of the page's text height (100vh in Edge's print is the page's text height, on A4 and Letter alike) less the 9 mm gap
  // it carries above it, with a bottom margin as much less, so that where it fits it takes no room and the sheet runs on 9 mm under the
  // one before as it did, and where it does not it goes to the next page and the sheet with it (there the gap above it is dropped, as
  // margins are at the top of a page). The sheet's own top margin is then nought (the probe carries the gap).
  // P: the plain page's own helpers (esc, word, good, num, ref, anchor, kindOf, body, tot, scope).
  const PAGE_CSS = `*{box-sizing:border-box}
html,body{background:var(--rc-paper)}
body{margin:0;color:var(--rc-ink);font:14px/1.5 'Segoe UI',system-ui,-apple-system,'Helvetica Neue',Arial,sans-serif;font-variant-numeric:tabular-nums}
.rp-doc{max-width:920px;margin:0 auto;padding:12px 16px 24px}
.rp-sheet{margin:16px 0;padding:28px 34px 30px;background:var(--rc-sheet);border:1px solid var(--rc-rule);border-radius:4px}
h1,h2,h3,h4{font-family:'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif;font-weight:600;color:var(--rc-ink);margin:0}
h2{font-size:26px;line-height:1.15}
h3,h2.rp-h3{font-size:17px;line-height:1.25;margin:0 0 8px;padding-bottom:3px;border-bottom:1px solid var(--rc-rule2)}
h4{font-size:14.5px;margin:0 0 6px}
a{color:var(--rc-link)}
.plain{font-style:italic}.out{font-style:italic;color:var(--rc-ink3)}
.rp-unit,.rp-count{font:400 11.5px 'Segoe UI',system-ui,Arial,sans-serif;color:var(--rc-ink3);margin-left:6px}
.rp-hint{font-size:12.5px;color:var(--rc-ink3);margin:6px 0 0}
.rp-head{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 16px;align-items:start;padding-bottom:12px;margin-bottom:14px;border-bottom:1.5px solid var(--rc-rule)}
.rp-title{min-width:0;overflow-wrap:break-word}
.rp-crumbs{margin:0 0 2px;font-size:12.5px;color:var(--rc-ink3)}
.rp-sub{margin:3px 0 0;color:var(--rc-ink2);font-size:13.5px}
.rp-badges{display:flex;flex-direction:column;gap:4px;align-items:flex-end}
.rp-block{margin:0 0 18px;min-width:0}
.rp-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 28px}
.rp-landw{display:flex;flex-wrap:wrap;gap:10px 28px;align-items:flex-start}.rp-landw>.rp-chart{flex:1 1 280px}
.rp-pop{margin:0 0 14px;color:var(--rc-ink2)}
.rp-chart{min-width:0}
details.rp-figs{margin:6px 0 0}details.rp-figs summary{cursor:pointer;font-size:12px;color:var(--rc-ink2)}
.rp-np{margin:0 0 12px;break-inside:avoid}.rp-np h4{overflow-wrap:anywhere}.rp-np h4 small{font:400 11.5px 'Segoe UI',Arial,sans-serif;color:var(--rc-ink3)}
.rp-marks{font-size:13px;color:var(--rc-ink2);margin:0 0 12px}
.rp-where{display:flex;flex-wrap:wrap;gap:2px 20px;margin:0 0 4px;min-width:0;overflow-wrap:break-word}.rp-where span{min-width:0}
.rp-raises{margin:0 0 6px;overflow-wrap:break-word}
.rp-brand{font:600 13px 'Palatino Linotype',Georgia,serif;letter-spacing:.24em;text-transform:uppercase;color:var(--rc-gold);margin:0}
.rp-cover h1{font-size:40px;line-height:1.08;margin:6px 0 0;overflow-wrap:break-word}
.rp-made{font:italic 17px 'Palatino Linotype',Georgia,serif;margin:4px 0 0;color:var(--rc-ink2)}
.rp-scope{max-width:62ch;color:var(--rc-ink2);margin:10px 0 0}
.rp-counts{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0 18px}
.rp-ct{display:grid;grid-template-columns:auto 1fr;gap:0 10px;align-items:center;padding:8px 14px;border:1px solid var(--rc-rule);border-radius:4px;min-width:130px}
.rp-ct svg{grid-row:span 2}.rp-ct b{font:600 21px 'Palatino Linotype',Georgia,serif;color:var(--rc-ink)}.rp-ct span{font-size:12px;color:var(--rc-ink2)}
.rp-howto{padding:12px 14px;border:1px solid var(--rc-rule);border-radius:4px}
.rp-howto p{font-size:12.5px;margin:4px 0}
.rp-ringline{display:flex;gap:10px;align-items:center}.rp-mini{flex:none}.rp-mini .rc-ring{width:auto}.rp-mini svg{width:34px;height:34px}.rp-mini figcaption{display:none}
nav.rp-contents ol{list-style:none;margin:0;padding:0}
nav.rp-contents ol ol{padding-left:18px}
nav.rp-contents>ol{columns:2 260px;column-gap:28px;font-size:13px}
nav.rp-contents li{margin:2px 0}
.rp-ci{display:flex;gap:6px;align-items:center;break-inside:avoid;min-width:0;overflow-wrap:break-word}.rp-ci>a{min-width:0;overflow-wrap:anywhere}
.rp-plain h3{font-size:15px;margin:12px 0 4px;border:0;padding:0;color:var(--rc-ink2)}
.rp-tbox{max-width:100%}
.rp-plain table{border-collapse:collapse;width:100%;margin:4px 0 8px;table-layout:fixed;font-size:13px}
.rp-plain th,.rp-plain td{border:1px solid var(--rc-rule2);padding:3px 6px;text-align:left;vertical-align:top;overflow-wrap:break-word}
.rp-plain thead th{background:var(--rc-track)}.rp-plain table.kv th{width:30%;background:var(--rc-track)}
.rp-plain td:first-child::first-letter{text-transform:uppercase}
.rp-plain .note{color:var(--rc-ink3);font-size:13px;margin:4px 0}.rp-plain .short{color:var(--rc-rust)}
.rp-plain ul.rel{margin:4px 0 8px;padding-left:22px}
.rp-glance{display:flex;flex-wrap:wrap;gap:12px 26px;align-items:flex-start}.rp-glance>.rp-chart{flex:0 1 auto;min-width:0;max-width:100%}.rp-needs{flex:1;min-width:min(220px,100%)}
ul.rp-short{margin:0;padding:0;list-style:none}ul.rp-short li{margin:0 0 6px;padding:5px 9px;border-left:3px solid var(--rc-rust);background:var(--rc-rusttint);font-size:13.5px;overflow-wrap:break-word}
.rp-fine{margin:4px 0;color:var(--rc-ink2)}.rp-more{font-size:12.5px;color:var(--rc-ink2);margin:4px 0}.rp-warn{font-size:12.5px;color:var(--rc-rust);margin:4px 0}
.rp-na{padding:10px 12px;border:1px dashed var(--rc-rule);color:var(--rc-ink2);margin:0 0 14px}
.rp-danger,.rp-why{margin:6px 0 0;overflow-wrap:break-word}
.rp-bgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:6px 10px}
.rp-bcard{display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-rows:auto auto;gap:0 8px;align-items:center;padding:5px 8px;border:1px solid var(--rc-rule2);border-radius:4px;min-width:0}
.rp-bcard>svg.rc-gsym,.rp-bcard>.rp-bnone{grid-row:span 2}.rp-bnone{display:inline-block;width:16px;height:16px;flex:none}
.rp-bname{font-size:13px;font-weight:600;min-width:0;overflow-wrap:break-word}.rp-bname small{font-weight:400;color:var(--rc-ink3)}
.rp-bstate{grid-column:2/4;font-size:11.5px;color:var(--rc-ink3);min-width:0;overflow-wrap:break-word}
.rp-bwarn{border-left:3px solid var(--rc-rust)}
table.rp-btab{border-collapse:collapse;width:100%;font-size:12.5px}table.rp-btab caption{text-align:left;font-size:11.5px;color:var(--rc-ink3);padding:0 0 3px}
table.rp-btab th,table.rp-btab td{border-bottom:1px solid var(--rc-rule2);padding:3px 6px;text-align:left;vertical-align:middle}table.rp-btab thead th{color:var(--rc-ink2)}table.rp-btab th[scope=row]{font-weight:600}
.rp-bn{display:inline-flex;gap:6px;align-items:center;min-width:0;overflow-wrap:break-word}.rp-bn .rp-bnone{width:14px;height:14px}table.rp-btab tr.rp-bwarn>th{border-left:3px solid var(--rc-rust)}
.rp-chain{margin:0 0 10px;padding:8px 10px;border:1px solid var(--rc-rule2);border-radius:4px;min-width:0}.rp-chain.rp-cheld{border-left:3px solid var(--rc-rust)}
.rp-flag{font:600 11px 'Segoe UI',system-ui,Arial,sans-serif;color:var(--rc-rust);margin-left:6px}
.rp-fcs{container-type:inline-size;margin:2px 0 4px}
.rp-fv{display:none}.rp-fv-s,.rp-fv-sm,.rp-fv-sml{display:block}
@container (min-width:${FLOW_W.m}px){.rp-fv-s{display:none}.rp-fv-m,.rp-fv-ml{display:block}}
@container (min-width:${FLOW_W.l}px){.rp-fv-sm,.rp-fv-m{display:none}.rp-fv-l,.rp-fv-ml{display:block}}
svg.rp-chsym{display:block;max-width:100%;height:auto}
.rp-fx{fill:var(--rc-ink);font:400 ${FLOW.f1}px 'Segoe UI',system-ui,Arial,sans-serif}.rp-fb{font-weight:600}.rp-fs{fill:var(--rc-ink3);font-size:${FLOW.f2}px}.rp-fh{fill:var(--rc-rust);font-size:${FLOW.f2}px;font-weight:600}
.rp-fslot{fill:none;stroke:var(--rc-rule);stroke-width:1}.rp-fheld{fill:none;stroke:var(--rc-rust);stroke-width:1.5}
.rp-ef{fill:none;stroke:var(--rc-rule)}.rp-eh{fill:var(--rc-ink2);font:600 ${FLOW.f2}px 'Segoe UI',system-ui,Arial,sans-serif}.rp-ex{fill:var(--rc-ink);font:400 ${FLOW.f2}px 'Segoe UI',system-ui,Arial,sans-serif}
.rp-es{fill:var(--rc-gf-none,var(--rc-g-none))}.rp-et{fill:var(--rc-gt-none)}.rp-el{stroke:var(--rc-g-none)}.rp-ed{fill:var(--rc-g-none)}.rp-ew{stroke:var(--rc-rule)}
.rp-cnone{overflow-wrap:break-word}
.rp-tools{display:flex;justify-content:flex-end;margin:4px 0 -8px}
.rp-gap{display:none}.rp-ck{display:none}
.rp-print{font:500 12.5px 'Segoe UI',system-ui,Arial,sans-serif;padding:4px 11px;border:1px solid var(--rc-rule);border-radius:4px;background:var(--rc-sheet);color:var(--rc-ink);cursor:pointer}.rp-print:hover{border-color:var(--rc-ink3)}
a:focus-visible,summary:focus-visible,.rp-print:focus-visible,.rc-ftbox:focus-visible{outline:2px solid var(--rc-link);outline-offset:2px}
@media screen and (max-width:640px){.rp-doc{padding:8px 10px 16px}.rp-sheet{padding:18px 14px;margin:10px 0}.rp-head{grid-template-columns:auto minmax(0,1fr)}.rp-badges{grid-column:1/3;flex-direction:row;flex-wrap:wrap;align-items:flex-start}svg.rc-head{width:46px;height:46px}h2{font-size:22px}.rp-cover h1{font-size:30px}.rp-cols{grid-template-columns:minmax(0,1fr)}
.rp-tbox{overflow-x:auto}.rp-tbox table{table-layout:auto;min-width:100%}.rp-plain th,.rp-plain td{overflow-wrap:normal}}
@page{margin:15mm 14mm 16mm;@top-right{content:"Mapster \\2014  politics and economy";font:8pt 'Segoe UI',Arial,sans-serif;color:#555}@bottom-center{content:"Page " counter(page) " of " counter(pages);font:8pt 'Segoe UI',Arial,sans-serif;color:#555}}
@media print{html,body{background:#fff}body{font-size:9.5pt}.rp-doc{max-width:none;padding:0}
.rp-sheet{margin:0;padding:0;border:0;border-radius:0;background:#fff}
.rp-new{break-before:page}.rp-cover{break-before:auto}
.rp-runon,.rp-cont{break-before:auto;margin-top:9mm;padding-top:6mm;border-top:1px solid var(--rc-rule)}
.rp-cont{border-top:0;margin-top:4mm;padding-top:0}
details.rp-figs:not([open]){display:none}details.rp-figs>summary{display:none}
h2{font-size:20pt}h3,h2.rp-h3{font-size:12pt}h4{font-size:10.5pt}
h2,h3,h4,.rp-head,.rp-crumbs{break-after:avoid}
.rp-block,.rp-np,.rp-howto,.rp-counts,.rp-ct,.rp-keep,.rp-pop,.rp-marks,.rp-where,.rp-raises,.rp-head{break-inside:avoid}.rp-block.rp-flow{break-inside:auto}.rp-block.rp-tlong{break-inside:auto}
.rc-res+details.rp-figs table.rc-ft,.rp-chain>.rp-chart>details.rp-figs table.rc-ft{table-layout:auto}.rc-res+details.rp-figs table.rc-ft th,.rc-res+details.rp-figs table.rc-ft td,.rp-chain>.rp-chart>details.rp-figs table.rc-ft th,.rp-chain>.rp-chart>details.rp-figs table.rc-ft td{overflow-wrap:break-word}.rp-chain>.rp-chart>details.rp-figs table.rc-ft td.rc-t{overflow-wrap:anywhere}
.rp-cols{display:block}.rp-cols>.rp-block{margin:0 0 14px}
nav.rp-contents>ol{columns:2;font-size:9pt}nav.rp-contents .rp-ci:has(+ol){break-after:avoid}
a{color:inherit;text-decoration:none}
.rp-plain table{font-size:9pt}.rp-plain tr{break-inside:avoid}.rp-plain thead{display:table-header-group}.rp-plain h3{break-after:avoid}.rp-plain th,.rp-plain td{overflow-wrap:anywhere}
.rp-plain thead th,.rp-plain table.kv th{background:none}
.rp-bgrid{grid-template-columns:repeat(3,minmax(0,1fr))}.rp-bcard,table.rp-btab tr,.rp-na,.rp-why,.rp-danger,.rp-glance,.rp-where,.rp-lead{break-inside:avoid}.rp-lead{break-after:avoid}table.rp-btab thead{display:table-header-group}
table.rp-btab caption{break-after:avoid}table.rp-btab tbody tr:nth-child(-n+2),table.rp-btab tbody tr:last-child{break-before:avoid}table.rp-btab.rp-bkeep{break-inside:avoid}
table.rp-btab{font-size:8pt}table.rp-btab caption{font-size:7.5pt}table.rp-btab th,table.rp-btab td{padding:0 5px;line-height:1.2}table.rp-btab .rp-bn{gap:4px}
svg.rp-chsym{break-inside:avoid}.rp-chain h4{break-after:avoid}.rp-chain .rp-chart>.rp-warn,.rp-chain .rp-chart>.rp-hint{break-before:avoid}
.rp-ck{display:block;height:var(--rp-ck,0px);margin-bottom:calc(-1 * var(--rp-ck,0px));break-inside:avoid}.rp-chain{box-decoration-break:clone}.rp-chain:has(>.rp-chart.rp-keep){break-inside:avoid}
ul.rp-short li{background:none;border:1px solid var(--rc-rust);border-left-width:3px}
.rp-tools{display:none}
.rc-partners{break-inside:avoid}.rp-ptall .rc-partners{display:block;break-inside:auto}.rp-ptall .rc-partners>.rc-pcol+.rc-pcol{margin-top:8px}
.rp-counts{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.rp-ct{min-width:0;padding:6px 10px}
body{font-variant-ligatures:no-common-ligatures}
.rp-reduced .entry .rp-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}.rp-reduced .rp-cols>.rp-block,.rp-reduced .rp-block{margin:0 0 9px}.rp-reduced .rp-head{padding-bottom:6px;margin-bottom:8px}
.rp-reduced .rp-gap{display:block;height:calc(100vh / 3 - 9mm);margin:9mm 0 calc(9mm - 100vh / 3);break-inside:avoid}.rp-reduced .rp-gap+.rp-runon{margin-top:0}}
`;
  // (V012, the owner's answer to Q9 of V002: a place's buildings are cards unless its cards would spill over a printed page,
  // then a compact table. The most cards one printed page holds, its heading with them: measured in Edge's print of A4 and
  // Letter at the print layout's three columns (B28's record); the fewer of the two)
  const CARDS_PAGE = 45;
  // (V014: the report holding more places than this (ruins aside) is printed in reduced detail unless meta.detail says otherwise: on
  // the checks' maps a report prints two to two and a half pages an entry in full detail, so that past 60 places it runs to about 200
  // pages of A4 or more (B28's record))
  const REDUCED_AT = 60;
  function graphic(M, meta, P) {
    const RC = meta.charts || (typeof ReportCharts !== 'undefined' ? ReportCharts : null);
    if (!RC) throw new Error('the graphic report needs js/reportcharts.js');
    const { esc, word, num, ref, anchor, kindOf } = P, figsOn = !!meta.figures;
    const T = (M.charts && M.charts.tree) || { nations: [], groups: [], marks: [] }, Ch = M.charts || {};
    const byKey = new Map(M.sections.map(s => [s.kind + '-' + s.id, s])), sec = (kind, id) => byKey.get(kind + '-' + id) || null;
    // (a chart's link to an entry: only to one with a section here, by the plain page's anchor)
    const link = r => (r && r.section && kindOf.has(r.id) ? '#' + anchor(kindOf.get(r.id), r.id) : null);
    const o = { good: g => (meta.good ? meta.good(g) : g), link };
    let uid = 0, afterBanner = false;
    // ---- the page's options (ticket V014), each its default the owner's answer; V016's picker offers them ----
    // meta.detail: 'full', 'reduced' (a very large report printed shorter, nothing of it lost and every chart and symbol kept: in print
    // each place's sheet runs on under the one before, as ruins and landmarks do, while each nation and province still starts a page;
    // since B28's close (the owner's answer to question 3 at V014's gate: "a threshold would be most appropriate here") a place's sheet
    // runs on only where more than a third of the page is left blank after the sheet before it, and starts a new page where a third or
    // less is left (placeSheet's probe, rp-gap); the parts that stand side by side on screen (its hands and its land; a nation's hands and
    // its people's aptitudes) side by side in print too, each kept whole; the gaps between parts halved), or undefined: reduced where
    // the report holds more places than REDUCED_AT, full otherwise. Measured on the checks' maps in Edge's print (B28's record, V014 and
    // B28's close)
    const placeCount = M.sections.filter(s => s.kind === 'settlement' && !(s.fields && s.fields.economy === 'not applicable')).length;
    const reduced = meta.detail === 'reduced' || (meta.detail !== 'full' && placeCount > REDUCED_AT);
    // meta.breaks: where a printed page is started by force. 'place' (Q3: the contents, the overview, each nation, province and place,
    // and the parts of the report: the groups, the landmarks and the totals; ruins and landmarks run on), 'province' (each nation and
    // province, their places running on), 'nation' (each nation, its provinces and places running on) or 'none' (nothing: every sheet
    // runs on under the one before). Not given: 'place', or 'province' in reduced detail. The paper is the browser's choice
    const BREAKS = ['place', 'province', 'nation', 'none'].includes(meta.breaks) ? meta.breaks : reduced ? 'province' : 'place';
    const STARTS = { place: ['part', 'nation', 'province', 'place'], province: ['part', 'nation', 'province'], nation: ['part', 'nation'], none: [] }[BREAKS];
    const newOr = level => (STARTS.includes(level) ? 'rp-new' : 'rp-runon');
    // meta.heads: a sheet's head shows the map's own drawing of a place or a landmark in its ring ('map', V011's, the default: the
    // owner's answer at V014's gate, 7 November 2026, "The current symbol is fine") or the line symbol of its kind ('line')
    const heads = meta.heads === 'line' ? 'line' : 'map';
    // meta.ink: 'mono', the page in its own black-and-white inks (ReportCharts' rc-mono: greys only, on light paper on any screen and in
    // print), else its colours (the map's paper and ink on screen, the print-safe inks in print)
    const mono = meta.ink === 'mono';
    // (whether a kind of information is in the report (the model's cats, as the picker ticked them): what is unticked the page says
    // nowhere, in its words or its data, as the plain page leaves it out (the review of B29, V016-F1 to F4))
    const catOn = c => !Array.isArray(M.cats) || M.cats.includes(c);
    // meta.paper (V016): 'A4' or 'Letter', the paper the page asks the print dialog for (@page size, after the page's own @page
    // rule), so that a PDF saved from it comes out on that paper; not given, the paper is the browser's choice, and the page is
    // byte for byte as before. Nothing else of the page changes: its layout holds for both (V014)
    const paper = meta.paper === 'A4' ? 'A4' : meta.paper === 'Letter' ? 'letter' : null;
    // (the head's symbol in its ring: each drawn with ids of its own on the page)
    const ring = subject => RC.head(heads === 'line' ? { kind: subject.kind } : subject, Object.assign({}, o, { uid: 'h' + ++uid })).html;
    const many = (n, one, more) => (n === 1 ? one : more);
    const brk = def => { if (afterBanner) { afterBanner = false; return 'rp-cont'; } return def; };
    // (a chart and, under it, the exact figures behind it in a foldout: opened on screen when wanted, printed only where the
    // report asks for its tables (Q2), its box then marked .rc-figs; a chart with a table of six rows or fewer kept with it on
    // one page (Q13))
    const chart = (R, more) => {
      if (!R || R.empty) return '';
      const t = more && more.noTable ? '' : RC.table(R), n = R.rows.length + (R.partRows || []).length;
      return `<div class="rp-chart${figsOn && t ? ' rc-figs' + (n <= 6 ? ' rp-keep' : '') : ''}${more && more.cls ? ' ' + more.cls : ''}">${R.html}${t ? `<details class="rp-figs"${figsOn ? ' open' : ''}><summary title="The exact figures behind this chart, as a table">Exact figures</summary>${t}</details>` : ''}</div>`;
    };
    // (V014: a chart in two columns (whom it trades with; partners outside report scope) of more than P_TALL rows on a side is marked
    // tall: in print its columns stand one under the other, free to break between rows; a shorter one stays two columns, kept whole on
    // one page. Kept whole, a tall one left up to two fifths of a page of Letter empty before it; split, its two columns read out of
    // order in a PDF's text)
    const P_TALL = 4;
    const pChart = R => chart(R, { cls: R && !R.empty && R.html.split('<div class="rc-pcol">').slice(1).some(c => (c.match(/<div class="rc-prow/g) || []).length > P_TALL) ? 'rp-ptall' : '' });
    // (h2: a part directly under the cover's title (h1), its heading an h2 that looks as a part's, so that no level of headings is
    // skipped: V014's access)
    // (B28's review of V014: with the tables printed, a part holding a table of more than six rows (a chart of its own, rc-figs without
    // rp-keep) marked rp-tlong: in print it flows, its long table free to go overleaf from its chart and to break between its rows (Q13),
    // its chart kept whole by the chart's own rule; kept whole, such a part left pages up to two thirds empty mid-sheet)
    const TLONG = /<div class="rp-chart rc-figs(?! rp-keep)[ "]/;
    // (lead: what stands before the part's heading: the probe of print that keeps it with what follows, B28's close's review)
    const part = (title, html, unit, cls, h2, lead) => (html ? `<div class="rp-block${cls ? ' ' + cls : ''}${figsOn && TLONG.test(html) ? ' rp-tlong' : ''}">${lead || ''}${h2 ? '<h2 class="rp-h3">' : '<h3>'}${title}${unit ? ` <small class="rp-unit">${unit}</small>` : ''}${h2 ? '</h2>' : '</h3>'}${html}</div>` : '');
    const badges = s => { const sh = (s.charts && s.charts.share) || {}; return [sh.hands ? RC.rank(sh.hands, { kind: s.kind, what: 'hands' }) : null, sh.trade ? RC.rank(sh.trade, { kind: s.kind, what: 'loads traded' }) : null].filter(R => R && !R.empty).map(R => R.html).join(''); };
    const headOf = (s, symbol, crumbs, subs) => { const b = s.kind ? badges(s) : ''; return `<header class="rp-head">${symbol}<div class="rp-title">${crumbs ? `<p class="rp-crumbs">${crumbs}</p>` : ''}<h2>${esc(s.heading)}</h2>${subs.filter(Boolean).map(x => `<p class="rp-sub">${x}</p>`).join('')}</div>${b ? `<div class="rp-badges">${b}</div>` : ''}</header>`; };
    const whereOf = G => (G && G.x != null ? `Position x ${num(G.x)}, y ${num(G.y)} (map units)${G.area != null ? ` · area ${num(G.area)} cells` : ''}` : '');
    const popOf = Pp => (Pp ? `<p class="rp-pop">${num(Pp.places)} ${many(Pp.places, 'place', 'places')}, ${num(Pp.hands)} hands, ${num(Pp.atWork)} at work: counted of ${Pp.scope === 'territory' ? 'its whole territory' : 'its entries in this report'}.</p>` : '');
    const handsOf = s => (s && s.charts && s.charts.hands ? s.charts.hands.pop : s && s.fields && s.fields.population ? s.fields.population.hands : null);
    const scopeOf = Pr => (Pr && Pr.scope ? (Pr.scope === 'territory' ? ', of its whole territory' : ', of its entries in this report') : '');
    const crumbsOf = G => [G.nation, G.province].filter(r => r === false || (r && r.name)).map(ref).filter((x, i, l) => l.indexOf(x) === i).join(' <span aria-hidden="true">›</span> ');
    const wrapTables = h => h.replace(/<table/g, '<div class="rp-tbox"><table').replace(/<\/table>/g, '</table></div>');
    const named = s => `<a href="#${anchor(s.kind, s.id)}">${esc(s.heading)}</a>`;
    // (the landmarks of a province or a nation, mentioned there (Q1): each its link and its kind; and since V013 (Q11) the
    // places whose danger it raises, as the model names them (charts.raises: only those the report may name))
    const listOf = w => (w.length < 2 ? w.join('') : w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1]);
    const raisesOf = s => { const R = (s.charts && s.charts.raises) || []; return R.length ? ` <small class="rp-raises">— it makes ${listOf(R.map(ref))} more dangerous</small>` : ''; };
    const markLine = (ids, words) => { const L = (ids || []).map(id => sec('landmark', id)).filter(Boolean), any = L.some(s => s.charts && s.charts.raises && s.charts.raises.length); return L.length ? `<p class="rp-marks">${RC.symbol('landmark')} ${words}: ${L.map(s => named(s) + (s.fields.landmark ? ` <small>(${esc(s.fields.landmark.kindName || s.fields.landmark.kind)})</small>` : '') + raisesOf(s)).join(any ? '; ' : ', ')}.</p>` : ''; };
    // (places compared by their hands, the most first: of the report's settlements, each its share of all the report's hands)
    const placesBy = (ids, max) => { const L = (ids || []).map(id => sec('settlement', id)).filter(s => s && s.charts && s.charts.share && s.charts.share.hands); return L.length ? RC.compare(L.map(s => ({ ref: { id: s.id, name: s.heading, section: true }, value: s.charts.share.hands.value, share: s.charts.share.hands.share })), Object.assign({ what: 'hands', max }, o)) : null; };
    // (provinces compared by their hands, each its share of its nation's)
    // (and those with no hands in this report, or none counted, named after them, so that every province is listed)
    const provincesBy = (list, nat) => {
      const h = handsOf(nat), L = (list || []).map(p => sec('province', p.id)).filter(Boolean).map(q => ({ q, v: handsOf(q) })), with_ = L.filter(x => x.v != null && x.v >= 0.005), rest = L.filter(x => !(x.v != null && x.v >= 0.005));
      const R = with_.length ? RC.compare(with_.map(({ q, v }) => ({ ref: { id: q.id, name: q.heading, section: true }, value: v, share: h > 0 ? v / h : null })), Object.assign({ what: 'hands' }, o)) : null;
      return (R ? chart(R, { noTable: true }) : '') + (rest.length ? `<p class="rp-hint">${with_.length ? 'Also, with no hands counted here' : 'With no hands counted here'}: ${rest.map(x => named(x.q)).join(', ')}.</p>` : '');
    };
    // (a nation with no province at all, as its geography lists them: said so, rather than that none is in this report (the
    // checkpoint after V011, F10); with entries omitted completely its provinces may be omitted, so it is not said then)
    const noProvinces = s => { const G = (s && s.fields && s.fields.geography) || null; return !!(G && Array.isArray(G.provinces) && !G.provinces.length && !(M.mode && M.mode.omitExcluded)); };
    // (V021: a nation's or a province's land, of its whole territory (charts.land, where Land and resources is ticked, in a summary too):
    // its kinds as a pie, and its ore and its soil against the whole map's, side by side where there is room)
    const landPart = L => (L ? part('Its land', `<div class="rp-landw">${chart(RC.pie(L, o))}${chart(RC.rating(L, o))}</div>`, 'of its whole territory') : '');
    const groupTitle = g => (g.of === null ? 'In no nation' : g.of === false ? 'Of nations not in this report' : `Of ${ref(g.of)}, left out of this report`);
    const groupWords = g => (g.of === null ? 'The places of this report that lie in no nation.' : g.of === false ? 'The provinces and places of this report whose nation is not in it.' : 'The provinces and places of this report whose nation has no sheet of its own here.');

    const nationSheet = (s, node) => {
      const f = s.fields, ch = s.charts || {}, G = f.geography || {}, C = f.culture || {}, Po = f.policies;
      const words = [C.culture ? word('culture', C.culture) : '', C.align ? word('align', C.align) : '', C.adv ? word('adv', C.adv) : ''].filter(Boolean).join(' · ');
      const seat = 'capital' in G ? `Capital: ${ch.seat ? RC.symbol('settlement') + ' ' : ''}${ref(G.capital)}` : '';
      const provs = G.provinces && G.provinces.length ? `${G.provinces.length} ${many(G.provinces.length, 'province', 'provinces')}: ${G.provinces.map(ref).join(', ')}` : '';
      const places = node ? node.places.concat(...node.provinces.map(p => p.places)) : [];
      const pv = node && node.provinces.length ? provincesBy(node.provinces, s) : noProvinces(s) ? '<p class="rp-hint">It has no provinces.</p>' : '<p class="rp-hint">No province of it is in this report: its places in it stand directly under it.</p>';
      const pol = Po ? `<p><b>At home:</b> ${word('domestic', Po.domestic) || '<span class="plain">not set</span>'}</p><p><b>Abroad:</b> ${word('foreign', Po.foreign) || '<span class="plain">not set</span>'}</p>` : '';
      const rel = f.relations && f.relations.length ? chart(RC.relations(f.relations, o)) + '<p class="rp-hint">These are stances; what passes between them this season is under <i>Whom it trades with</i>.</p>' : '';
      return `<section id="${anchor('nation', s.id)}" class="rp-sheet ${brk(newOr('nation'))} entry nation">${headOf(s, ring({ kind: 'nation' }), 'Nation', [words, [seat, provs].filter(Boolean).join(' · '), whereOf(G)])}`
        + popOf(f.population)
        // (the part named by what it holds: policies alone where relations are unticked or not in a summary, relations alone where
        // policies are unticked: the review of B29, V016-F4)
        + (pol || rel ? part(pol && rel ? 'Policies and relations' : pol ? 'Policies' : 'Relations', `<div class="rp-cols"><div>${pol}</div><div>${rel}</div></div>`) : '')
        + part('Its places at a glance', chart(RC.season(ch.season, o)), 'as the trade has it')
        + part('Its goods', chart(RC.goods(ch.goods, Object.assign({ of: 'nation', partial: !!ch.partial, parts: f.production || null }, o))), 'loads a season' + scopeOf(f.production), 'rp-flow')
        + landPart(ch.land)
        + `<div class="rp-cols">${part('Its working hands', chart(RC.hands(ch.hands, Object.assign({ many: true }, o))))}${part('Its people’s aptitudes', chart(RC.aptitudes(f.aptitudes, o)), 'against any people')}</div>`
        + part('Whom it trades with', pChart(RC.partners(ch.partners, Object.assign({ heads: ['It has goods from', 'Its goods go to'] }, o))), 'loads a season, nation by nation', 'rp-flow')
        + part(`Its provinces <small class="rp-count">${node ? node.provinces.length : 0}</small>`, pv, 'by hands, each its share of the nation’s')
        + part(`Its largest places <small class="rp-count">${places.length}</small>`, chart(placesBy(places, 10), { noTable: true }), 'by hands, each its share of all the report’s')
        + markLine(node ? node.marks.concat(...node.provinces.map(p => p.marks)) : [], 'Landmarks in it')
        + '</section>';
    };
    const provinceSheet = (s, node) => {
      const f = s.fields, ch = s.charts || {}, G = f.geography || {}, C = f.culture || {};
      const crumbs = ('nation' in G ? ref(G.nation) + ' <span aria-hidden="true">›</span> ' : '') + 'Province';
      return `<section id="${anchor('province', s.id)}" class="rp-sheet ${brk(newOr('province'))} entry province">${headOf(s, ring({ kind: 'province' }), crumbs, [[C.align ? word('align', C.align) : '', C.adv ? word('adv', C.adv) : ''].filter(Boolean).join(' · '), whereOf(G)])}`
        + popOf(f.population)
        + part('Its places at a glance', chart(RC.season(ch.season, o)), 'as the trade has it')
        + part('Its goods', chart(RC.goods(ch.goods, Object.assign({ of: 'province', partial: !!ch.partial, parts: f.production || null }, o))), 'loads a season' + scopeOf(f.production), 'rp-flow')
        + landPart(ch.land)
        + `<div class="rp-cols">${part('Its working hands', chart(RC.hands(ch.hands, Object.assign({ many: true }, o))))}${part(`Its places <small class="rp-count">${node ? node.places.length : 0}</small>`, chart(placesBy(node ? node.places : [], 8), { noTable: true }) || '<p class="rp-hint">None of its places is in this report.</p>', 'by hands, the most first')}</div>`
        + markLine(node ? node.marks : [], 'Landmarks in it')
        + '</section>';
    };
    // ---- a place's sheet, drawn (ticket V012) ----
    // (every approved symbol of the page through this one helper, so that "symbols off" is one switch (meta.symbols false; V016's
    // picker gives it): each drawn once, print-safe, and shown by reference: ReportCharts.glyphSet)
    // (with Culture and advancement unticked the symbols are drawn as ever, their people's dress too, but their data say neither the
    // culture nor the advancement: the review of B29, V016-F1)
    const GS = RC.glyphSet ? RC.glyphSet({ glyphs: meta.glyphs || undefined, people: catOn('culture') }) : null;
    const sym = (q, px, cls) => (meta.symbols !== false && GS ? GS.use(q, px, cls) : '');
    // (a building row's symbol: its own family, level, culture, advancement and its people's way (way.part) as its method)
    const bInput = b => ({ family: b.family, culture: b.culture, level: b.level, adv: b.adv, method: b.way && b.way.part ? b.way.part : null });
    const cap1 = t => (t ? t.charAt(0).toUpperCase() + t.slice(1) : t);
    // (whether a building's name is many already ("craft workshops are"), as BuildNames knows of the names it gives; where it is not
    // on the page, by the name's ending)
    const isMany = n => (typeof BuildNames !== 'undefined' && BuildNames && typeof BuildNames.isMany === 'function' ? BuildNames.isMany(n) : /s$/.test(n));
    // (the danger where a place stands, in the Trade tab's words (dangerText: its rung and its reasons), read from the model's
    // charts.danger; each reason's cause named as the model names it, a link where it has a sheet; where the model may not name
    // it (complete omission), the reason said without a name. self: the place itself, which a ruin's reasons hold)
    const RUNG = ['small', 'slight', 'real', 'serious', 'grave', 'great', 'very great'];
    const THEY = { plunders: ', whose people plunder this nation', levies: ', whose people have tribute of this nation', feud: ', a sworn foe', patron: ', under whose shelter this nation stands', plundered: ', which this nation plunders', tribute: ', which owes this nation tribute', ally: ', an ally', client: ', which shelters under this nation', trade: ', whose people come to trade', shut: ', a border all but closed' };
    const km = v => (typeof v === 'number' && isFinite(v) ? v.toLocaleString('en-GB', { maximumFractionDigits: v >= 100 ? 0 : v >= 10 ? 1 : 2 }) : '');
    const clauseOf = r => (r.why === 'border' && r.nation ? THEY[r.stance] || (r.foe === 'war' ? ', and its people are no friends' : '') : '');
    const whyOf = (D, self) => (D.reasons || []).map(r => {
      if (r.why === 'border') return r.nation ? `the border with ${ref(r.nation)} is ${km(r.km)} km off${clauseOf(r)}` : `a border is ${km(r.km)} km off`;
      if (r.why === 'wild') return 'cursed land lies round it';
      if (r.why === 'lair') return `a lair is near${r.marks && r.marks.length ? ` (${listOf(r.marks.map(ref))})` : ''}`;
      // (the place itself among the ruins: "here", which says its kind, only with Kind and stage ticked; unticked, only the ruins near
      // it are named, and no reason where it stands alone: the review of B29, V016-F3. Ruins the report may not name: "near", as before)
      if (r.why === 'ruins') { const P = (r.places || []).filter(q => !(self && q.id === self)), own = !!(self && (r.places || []).some(q => q.id === self)), here = own && catOn('kind'); if (own && !here && !P.length) return ''; return `ruins stand ${here ? (P.length ? 'here and near' : 'here') : 'near'}${P.length ? ` (${listOf(P.map(ref))})` : ''}`; }
      return '';
    }).filter(Boolean);
    // (the reasons in a list; where the border's people are said in a clause of their own (", which this nation plunders") and one
    // reason more follows, the clause is closed by a comma before it, so that it does not run into the next: the checkpoint after
    // V012, P4. The border is always the first reason)
    const reasonsOf = (D, self) => { const w = whyOf(D, self), first = (D.reasons || [])[0]; return w.length === 2 && first && clauseOf(first) ? w[0] + ', and ' + w[1] : listOf(w); };
    const dangerLine = (D, self) => `The danger here is ${RUNG[D.level] || RUNG[0]}${whyOf(D, self).length ? ': ' + reasonsOf(D, self) : ''}.`;
    // (the ladder of garrisons, as the app's (GUARD in js/app.js): a watch post, a watchtower and a stone tower, then a wooden fort, a
    // motte and keep, a castle and a great fortress. A place on it is a garrison, which the trade grows by the danger where it stands; a
    // tall tower (a mage tower or a great spire: an archive, an observatory) and a military camp stand on no rung of it and are no
    // garrison: the checkpoint after V012, W1. The danger's rung (charts.danger.level: the app's guardFor) is the rung it asks for)
    const LADDER = [['tower', 1], ['tower', 2], ['tower', 3], ['fortress', 2], ['fortress', 3], ['fortress', 4], ['fortress', 5]];
    const rungOf = K => LADDER.findIndex(g => g[0] === K.cls && g[1] === K.stage);
    // (a building's state in the Trade tab's words, as the plain page says it)
    const stateOf = fb => esc(meta.state ? meta.state(fb) : fb.state || '');
    // (Q9: the buildings as cards, one a building as named, unless a place's cards would spill over a printed page: then a
    // compact table, a row a building, its symbol at 14 px beside its name (CARDS_PAGE, below). meta.compact: true or false
    // forces the one or the other (V016's picker), undefined the rule)
    const countOf = B => { const n = B.reduce((a, b) => a + (b.count || 0), 0), k = B.length; return n === k ? num(n) : `${num(n)} in ${num(k)} kinds`; };
    // (raised: a garrison raised against the danger where it stands, whose defences (group D) are said to be raised against it; not
    // one that stands stronger than that danger asks for: the checkpoint after V012, W2)
    const buildingsOf = (s, raised) => {
      const f = s.fields, B = (s.charts && s.charts.buildings) || [], F = f.buildings || [];
      if (!B.length) return '';
      const compact = meta.compact === true || (meta.compact !== false && B.length > CARDS_PAGE);
      const said = (b, fb) => [stateOf(fb), b.planned ? 'set up by the place' : '', b.way ? 'its people’s way' : '', raised && b.group === 'D' ? 'raised against the danger here' : ''].filter(Boolean).join(' · ');
      // (its culture and advancement only with Culture and advancement ticked: the review of B29, V016-F1)
      const people = catOn('culture'), data = (b, i) => ` data-i="${i}" data-key="${esc(b.key)}" data-family="${esc(b.family || '')}"${people ? ` data-culture="${esc(b.culture || '')}"` : ''} data-level="${b.level == null ? '' : b.level}"${people ? ` data-adv="${esc(b.adv || '')}"` : ''} data-method="${esc(b.way && b.way.part ? b.way.part : '')}"`;
      const warn = b => !!(b.state && !/^(ok|cap)/.test(b.state));
      const named = (b, fb) => `${esc(cap1(fb.name))}${b.count > 1 ? ` <small>×${num(b.count)}</small>` : ''}`;
      const html = compact
        ? `<table class="rp-btab${B.length <= 6 ? ' rp-bkeep' : ''}"><caption>Its buildings, a row a building: its level filled against the cap of its kind, and its state</caption><thead><tr><th scope="col">Building</th><th scope="col">Level</th><th scope="col">State</th></tr></thead><tbody>${B.map((b, i) => { const fb = F[i] || {}, pp = RC.pips(b.level, b.cap, {}); return `<tr class="rp-brow${warn(b) ? ' rp-bwarn' : ''}"${data(b, i)}><th scope="row"><span class="rp-bn">${sym(bInput(b), 14) || '<span class="rp-bnone" aria-hidden="true"></span>'}<span>${named(b, fb)}</span></span></th><td>${pp.html}</td><td>${said(b, fb)}</td></tr>`; }).join('')}</tbody></table>`
        : `<p class="rp-hint rp-lead">Each card: ${meta.symbols !== false ? 'its symbol, ' : ''}its name in its people’s words, its level filled against the cap of its kind outlined (beyond it hatched), and its state.</p><div class="rp-bgrid">${B.map((b, i) => { const fb = F[i] || {}; return `<div class="rp-bcard${warn(b) ? ' rp-bwarn' : ''}"${data(b, i)}>${sym(bInput(b), 16) || '<span class="rp-bnone" aria-hidden="true"></span>'}<span class="rp-bname">${named(b, fb)}</span>${RC.pips(b.level, b.cap, {}).html}<small class="rp-bstate">${said(b, fb)}</small></div>`; }).join('')}</div>`;
      // (the exact figures: building, level of its cap, number, hands wanted, state; as the plain page's table)
      const R = { kind: 'buildings', html, empty: false, head: ['Building', 'Level', 'Number', 'Hands wanted', 'State'], fmt: ['t', 't', 'i', 'n', 't'], th: 0, caption: 'Exact figures; hands wanted: the hands each building wants at its level and number',
        rows: F.map(fb => [cap1(fb.name) + (fb.planned ? ' (set up by the place)' : ''), `${fb.level} of ${fb.cap != null ? fb.cap : '?'}`, fb.count, fb.hands, meta.state ? meta.state(fb) : fb.state || '']) };
      return part(`Its buildings <small class="rp-count">${countOf(B)}</small>`, chart(R), '', 'rp-flow' + (compact ? ' rp-compact' : ''));
    };
    // ---- a place's chains of making, drawn as flowcharts of what the place does (B28's close: the owner's answers of 7 November 2026) ----
    // Each chain the model gives a place (charts.chains: with the trade's switch accounts on the eighteen of CHAIN_DEF, rows of steps
    // from the trade's accounts; with it off the older fourteen) is drawn where something is won, worked or kept at the place, or a
    // service stands, and the fuel its crafts burn (the approved design's filter); the others are said in a line, with what the place
    // has of their goods. A chain drawn: its title (held back said where it is) and its flowchart, made from what the place does
    // (flowOf), laid out by flowLayout (above):
    //  - a node for each good it wins, each work that stands there (one the model gives as not standing is not drawn), each good a work
    //    takes (the one its line brings it, the others from above it), the fuel a work burns (below it), each good a work makes, the
    //    good had at the end where the place has it, and its store where one stands; a service chain's buildings that stand, side by
    //    side, with no arrow (they are not a flow);
    //  - each node the approved symbol (a building as its card draws it, at its level, in its people's dress, advancement and way; a
    //    good as Glyphs.good draws it), print-safe and drawn once a page (ReportCharts.glyphSet), at FLOW.node px (the fuel at
    //    FLOW.fuel), and under it a short caption: its most important figure in bold with a word or two, a held work's state in the
    //    Trade window's words in rust, what went away or found no taker in a small line; no place named in it;
    //  - an arrow only where goods flow at the place: a good won to the work that takes it of the place's own (the chain's sources); a
    //    work's product to the next work that takes it of the place's own making; a good made or won to the good had where it is used
    //    here (the good had's own figures of it); a work's other goods into it from above, its fuel from below; what is brought a node
    //    of its own at its work, with no arrow from the place's own steps to it. Dashed where a good is won from the land, plain from
    //    works to works, a filled head where the good is had at the end; across a line break the return route;
    //  - the rest (where each good came from and went, every place by name; a work's hands, its ways, what it lost for want of fuel,
    //    linings and straps) in its table of exact figures (its foldout, chainRows), and under the flowchart the lines that say what
    //    holds it back and the room of its store.
    // Places only as the model's references name them, in the table; with complete omission what goes to or comes from an entry
    // omitted completely said there as partners outside report scope, never named or counted
    const OLD_TITLE = { grain: 'Grain, flour and bread', preserve: 'The catch', dairy: 'Milk, cheese and butter', saw: 'Timber and boards', mason: 'Stone', oreyard: 'Ore', spin: 'Wool and yarn', tailor: 'Cloth and clothing', tan: 'Hides and leather', repair: 'Repairs', fuel: 'Fuel for its crafts', services: 'Market, warehouses and court', ships: 'Boats and ships', care: 'Institutions and public services' };
    const DEFS = new Map(CHAIN_DEF.map(d => [d.key, d]));
    const chainTitle = c => (Array.isArray(c.rows) && DEFS.has(c.chain) ? DEFS.get(c.chain).title : OLD_TITLE[c.chain] || c.chain);
    const SERVES = ['services', 'ships', 'care'];
    const shown = c => !!(c.room || (c.steps || []).some(st => st.step !== 'use') || c.chain === 'fuel');
    // (the works of a building, as the Trade window's sheets say them: a work by its building's name at the place (a workshop by
    // its specialty, its building beside it); where its building is not in the report, the works in plain words)
    const WORKS = { mill: 'mills', bakery: 'bakeries', smokehouse: 'smokehouses', dairy: 'dairies', sawmill: 'sawmills', masonry: 'masons', oreyard: 'ore yards', bloomery: 'bloomeries', smithy: 'smithies', armoury: 'armouries', engineworks: 'engine works', spinning: 'spinning houses', looms: 'looms', tailoring: 'tailors', tannery: 'tanneries', workshops: 'workshops', dyeworks: 'dye works', repairs: 'repair shops', granary: 'granaries', barn: 'barns', timberyard: 'timber yards', fuelstore: 'fuel store', market: 'market', warehouse: 'warehouses', freight: 'freight yard', court: 'court', shipyard: 'shipyard', cells: 'cells', sanctuary: 'sanctuary', archive: 'archive', infirmary: 'infirmary', drains: 'drains', firewatch: 'fire watch' };
    const fig2 = v => (typeof v === 'number' && v > 0 && v < 0.05 ? (Math.round(v * 100) / 100).toLocaleString('en-GB') : num(v));
    const pcOf = v => Math.round((v || 0) * 100) + '%';
    const PARTWORD = { whole: 'cooked whole', mills: 'to mills', unsold: 'no taker', fresh: 'eaten fresh', smoke: 'to smokehouses', dairy: 'to dairies', used: 'used as it is', saw: 'to sawmills', mason: 'to mason’s yards', yard: 'to ore yards', spin: 'to spinning houses', tailor: 'to tailors', tan: 'to tanneries', bread: 'bread', provisions: 'provisions', cheese: 'cheese and butter', milk: 'milk fresh', boards: 'boards', timber: 'timber', blocks: 'dressed', rough: 'raw', prepared: 'prepared', unsorted: 'as dug', yarn: 'yarn', wool: 'wool', clothing: 'clothing', cloth: 'cloth', leather: 'leather goods' };
    const FROMWORD = { logs: 'timber', rough: 'raw stone', unsorted: 'ore', fleece: 'wool', bolts: 'cloth', catch: 'fresh fish and meat' };
    // (the ways a work can take, in the Trade window's words: its table says them)
    const WAY_T = { refined: a => o.good(a.good), raw: a => `${o.good(a.good)} as it is, at a loss`, strapped: a => `${o.good(a.good)} for straps`, plain: () => 'nothing for straps', folk: a => `its people’s own way (${a.name})`, lined: a => `${o.good(a.good)} for linings`, common: () => 'no linings, for common clothing' };
    const orList = w => (w.length < 2 ? w.join('') : w.slice(0, -1).join(', ') + ' or ' + w[w.length - 1]);
    // (the building of a work at the place, by its key (and its good, a workshop's specialty): its name in its people's words)
    const rowsOfKey = (s, k, good) => (s.fields.buildings || []).filter(b => b.key === k && (good == null || b.good == null || b.good === good));
    const bnameOf = (s, k, good) => { const r = rowsOfKey(s, k, good)[0]; return r ? r.name : WORKS[k] || k; };
    // (how a held work stands, in the Trade tab's words, as plain text)
    const stateT = (st, k) => (meta.state ? meta.state({ key: k || st.key, state: st.state, good: st.stateGood }) || '' : st.state || '');
    // (the symbols of a place's chains: its people's dress and advancement, as its cards wear them; none where the place has no people,
    // symbols are off, or there is no Glyphs. A building's symbol is its card's: the place's building of that key (a workshop of that
    // specialty) at its highest level there; a good's, Glyphs.good's)
    const dressOf = s => {
      const ch = s.charts || {}, B = ch.buildings || [], Pl = ch.place || {}, culture = Pl.culture || (B[0] && B[0].culture) || null, adv = Pl.adv || (B[0] && B[0].adv) || null, G = GS && GS.glyphs;
      return meta.symbols !== false && G && culture && adv && G.DRESS && G.DRESS[culture] ? { culture, adv } : null;
    };
    const cardOf = (s, k, good) => { const R = ((s.charts && s.charts.buildings) || []).filter(b => b.key === k && (k !== 'workshops' || good == null || b.good === good)); return R.length ? R.reduce((a, b) => ((b.level || 0) > (a.level || 0) ? b : a)) : null; };
    const standing = (s, k) => !!cardOf(s, k, null);
    // (a building's symbol input from its card; a good's)
    const qBuilding = (D, b) => (D && b && b.family && b.culture ? bInput(b) : null);
    const qGood = (D, g) => (D ? { good: g, culture: D.culture } : null);
    // (where a good a work took came from, in a word: its own making, brought, or both, as the Trade window says them; the places in the
    // table)
    // (B28's close's review, B28C-8: said wherever the figure beside it shows some of it, as the table says it, to two places below 0.05)
    const srcWords = S => (S ? [S.own >= 0.005 ? 'its own' : '', S.brought >= 0.005 ? 'brought' : ''].filter(Boolean).join('; ') : '');
    // (a work by its building's name at the place, as the line of what holds it back and the table name it (a workshop of a specialty by
    // its specialty): one building one name on a sheet (B28's close's review, CH6: the ore yard of the gems chain and a repair shop had
    // fallen back to plain words, as their goods are not their building rows')
    const workName = (s, st) => st.name || bnameOf(s, st.key);
    const went = q => (q.key === 'away' ? `${num(q.loads)} sent away` : q.key === 'unsold' ? `${num(q.loads)} no taker` : '');
    const capM = (fig, words) => ({ k: 'm', runs: fig != null && fig !== '' ? [{ t: fig, b: true }, { t: ' ' + words }] : [{ t: words }] });
    const capS = t => (t ? { k: 's', runs: [{ t }] } : null), capHeld = t => (t ? { k: 'h', runs: [{ t }] } : null);
    // (the design's main good of each work: what its line brings it, where the place makes or wins that good)
    const FROM_OF = {};
    for (const d of CHAIN_DEF) for (const r of d.rows || []) for (const q of r) if (q.work) FROM_OF[q.work + '|' + q.makes] = q.from;
    // (V020, the owner's twenty-second instruction (8 November 2026): "At the beginning and end of every single production chain … two
    // fields": at its start Made above Imported, at its end Kept above Exported. Of a chain of the trade's accounts (accounts on; not
    // repairs, fuel or a service chain, whose accounts give no origins or move no goods) that draws a good won or a work. What enters it:
    // every good it wins (made in the place), and every good its drawn works take (their goods, linings and straps, the fuel they burnt) by
    // origin, as the chain's sources give the form it came in: the share of the place's own making in Made, the rest in Imported; of a
    // good the chain itself wins or makes, only what was brought (its own passes through the chain). What leaves it: of every good it wins
    // or a drawn work makes, what was sent away in Exported; what found no taker in Kept, marked so; what was used here (by its own crafts
    // and as it is), less what the chain's own works took of it of the place's own, in Kept. Fish and meat each by its share of the catch
    // the chain wins. A box's items of one good summed, none under 0.05 drawn (Q14); a good with two items at an end each with its share of
    // that good there. Computed here, from the chain the page already has: nothing of the model changes)
    const ENDS_OFF = ['repair', 'fuel', 'services', 'ships', 'care'];
    const ENDS_WORD = { made: 'Made', imported: 'Imported', kept: 'Kept', exported: 'Exported' };
    const shareT = v => { const r = Math.round(v * 100); return r < 1 ? 'under 1%' : r > 99 ? 'over 99%' : r + '%'; };
    const endsOf = (c, D) => {
      if (!Array.isArray(c.rows) || ENDS_OFF.includes(c.chain)) return null;
      const won = [], works = [];
      for (const R of c.rows.length ? c.rows : [c.steps || []]) for (const st of R) { if (st.step === 'won') won.push(st); else if (st.step === 'work' && st.built) works.push(st); }
      if (!won.length && !works.length) return null;
      const key = g => (g === 'fish' || g === 'meat' ? 'catch' : g), mine = new Set(won.map(st => key(st.good)).concat(works.filter(st => st.loads >= 0.005).map(st => st.good)));
      const made = new Map(), brought = new Map(), inner = new Map(), put = (M0, g, v) => M0.set(g, (M0.get(g) || 0) + v);
      for (const st of won) put(made, st.good, st.loads);
      for (const st of works) for (const e of (st.ins || []).concat((st.fuel || []).filter(f => f.loads >= 0.005))) {
        const S = c.sources && c.sources[e.form], all = S ? S.own + S.brought : 0;
        if (!(all > 0)) return null;
        const own = e.loads * S.own / all;
        put(mine.has(e.good) ? inner : made, e.good, own); put(brought, e.good, e.loads - own);
      }
      const kept = new Map(), spare = new Map(), away = new Map(), catchW = won.filter(st => st.good === 'fish' || st.good === 'meat').reduce((a, st) => a + st.loads, 0);
      for (const st of won.concat(works.filter(q => q.loads >= 0.005))) {
        const g = st.good, sum = ks => (st.parts || []).filter(q => ks.includes(q.key)).reduce((a, q) => a + q.loads, 0), share = g === 'fish' || g === 'meat' ? (catchW > 0 ? st.loads / catchW : 0) : 1;
        put(kept, g, Math.max(0, sum(['work', 'here']) - (inner.get(key(g)) || 0) * share)); put(spare, g, sum(['unsold'])); put(away, g, sum(['away']));
      }
      // (B29b's review, V020-F1: the owner's "every good brought from outside the settlement in Imported": what of each good had the
      // chain's drawing lays on it (its rows' good had, drawn) was brought for the place's own needs, by form as the model gives it (useOf's
      // brought), in Imported after what its works took, painted as brought (hatched rising) and said "for its needs")
      const needs = new Map();
      for (const R of c.rows.length ? c.rows : [c.steps || []]) for (const st of R) if (st.step === 'use' && st.loads >= 0.05) for (const e of st.brought || []) put(needs, e.good, e.loads);
      // (B29b's review, V020-F2: one rule for one picture: what its works took, at the start, from 0.005 loads and at two places under 0.05,
      // as the captions of the goods its works took give them (B28's close's review, B28C-8), so that a good a caption says was brought, or
      // its own, stands in its box; the rest from 0.05 (Q14))
      const items = (M0, kind, min) => [...M0].filter(([, v]) => v >= (min || 0.05)).map(([g, v]) => ({ good: g, loads: v, kind }));
      const keptItems = [];
      for (const g of kept.keys()) keptItems.push(...items(new Map([[g, kept.get(g)]]), 'kept'), ...items(new Map([[g, spare.get(g)]]), 'spare'));
      const E = { start: [{ box: 'made', items: items(made, 'own', 0.005) }, { box: 'imported', items: items(brought, 'inn', 0.005).concat(items(needs, 'need')) }], end: [{ box: 'kept', items: keptItems }, { box: 'exported', items: items(away, 'out') }] };
      for (const side of [E.start, E.end]) {
        const all = [].concat(...side.map(b => b.items)), tot = new Map(), cnt = new Map();
        for (const it of all) { tot.set(it.good, (tot.get(it.good) || 0) + it.loads); cnt.set(it.good, (cnt.get(it.good) || 0) + 1); }
        for (const it of all) {
          it.share = cnt.get(it.good) > 1 ? it.loads / tot.get(it.good) : null;
          it.name = it.good === 'gems' ? 'gems' : String(o.good(it.good));
          // (its words after its name joined by a comma, so that where they wrap the share keeps no dot at its line's head)
          it.extra = [it.kind === 'spare' ? 'no taker' : it.kind === 'need' ? 'for its needs' : '', it.share != null ? shareT(it.share) : ''].filter(Boolean).join(', ');
          it.q = qGood(D, it.good); it.sym = !!(it.q && GS && GS.draw(it.q, FLOW.eSym));
          it.cap = [{ k: 'b', runs: [{ t: fig2(it.loads), b: true }, { t: ' ' + it.name }] }, it.extra ? capS(it.extra) : null].filter(Boolean);
        }
      }
      return E;
    };
    // The graph of a chain at a place: { rows: [{ cols, links }] } as flowLayout takes it, every node { id, kind, s (its step's index
    // among the chain's steps), i (a good a work takes: its index among the work's), f (its fuel's), p ('brought': what of the good its
    // line brings it came from elsewhere), q (its symbol's input, or null), px, cap }, every link { a, b, dash (from a good won), head }.
    // Nodes and links only of what the model says the place does
    const flowOf = (s, c) => {
      // (a step's index among the chain's steps, by its place in the rows, which laid end to end are the steps: so too in a model copied
      // whole, where a row's step and the same step among the steps are two objects)
      const D = dressOf(s), rows = [], at = new Map(), RR0 = Array.isArray(c.rows) && c.rows.length ? c.rows : [c.steps || []];
      { let k0 = 0; for (const R of RR0) { R.forEach((st, j) => at.set(st, k0 + j)); k0 += R.length; } }
      let n = 0;
      const node = (kind, st, more) => Object.assign({ id: 'n' + n++, kind, s: st ? at.get(st) : null, step: st || null, px: kind === 'fuel' ? FLOW.fuel : FLOW.node }, more || null);
      const link = (a, b, head) => ({ a: a.id, b: b.id, dash: a.kind === 'won', head: head || (b.kind === 'use' ? 'filled' : 'open') });
      const col = (nodes, more) => Object.assign({ nodes, above: [], fuel: [] }, more || null);
      const ledger = Array.isArray(c.rows) && !SERVES.includes(c.chain) && !['repair', 'fuel'].includes(c.chain);
      if (SERVES.includes(c.chain)) {
        // (a service chain: each building that stands, once, beside the next; its services in its caption)
        const cols = [], seen = new Map();
        (c.steps || []).forEach(st => {
          if (!st.key || !standing(s, st.key)) return;
          let nd = seen.get(st.key);
          if (!nd) { nd = node('svc', st, { key: st.key, q: qBuilding(D, cardOf(s, st.key, null)), cap: [], steps: [] }); seen.set(st.key, nd); cols.push(col([nd], { wide: true })); }
          nd.steps.push(st);
          const [v, w] = SVCCAP[st.step](svcOf(s, c, st));
          nd.cap.push(capM(v, w));
          if (st.held && SVCHELD[st.step]) nd.cap.push(capHeld(SVCHELD[st.step]));
          if (st.step === 'boats' && svcOf(s, c, st).bySea >= 0.05) nd.cap.push(capS(`${num(svcOf(s, c, st).bySea)} loads go by sea`));
        });
        for (const nd of seen.values()) nd.cap.push(capS(cap1(bnameOf(s, nd.key))));
        if (cols.length) rows.push({ cols, links: [] });
        return { rows, svc: true, D };
      }
      const RR = Array.isArray(c.rows) && c.rows.length ? c.rows : [c.steps || []], usedUp = new Set();
      RR.forEach(R => {
        const cols = [], links = [], wonN = [], madeOf = new Map();
        let prev = null;
        const won = R.filter(st => st.step === 'won');
        if (won.length) {
          const ns = won.map(st => node('won', st, { good: st.good, q: qGood(D, st.good), cap: [capM(num(st.loads), `${o.good(st.good)} ${!ledger && c.chain === 'tailor' && st.good === 'cloth' ? 'woven' : 'won'}`), capS((st.parts || []).map(went).filter(Boolean).join(' · '))].filter(Boolean) }));
          cols.push(col(ns)); wonN.push(...ns); prev = ns;
        }
        const use = R.find(st => st.step === 'use');
        for (const st of R.filter(q => q.step === 'work')) {
          // (a work the model gives as not standing here is not drawn, nor what it made: its figures are in the table)
          if (!st.built) continue;
          const rep = st.key === 'repairs', name = cap1(workName(s, st)) + (!ledger && st.method === 'dry' ? ', dried' : !ledger && st.method === 'smoke' ? ', smoked' : '');
          const w = node('work', st, { key: st.key, good: st.good, held: !!st.held, q: qBuilding(D, cardOf(s, st.key, st.good)), cap: [capM(null, name), capHeld(st.held ? stateT(st) : ''), capHeld(st.nopower ? 'no water to drive it' : '')].filter(Boolean) });
          const wc = col([w]);
          if (ledger) {
            // (the good its line brings it: of the goods it took, the one the column before it makes or wins (fish and meat for the catch);
            // else its design's main good, else its first. Drawn from that column where the place's own of it came to the work (the chain's
            // sources), what was brought of it beside, from above; else a node of its own on the line before the work)
            const ins = st.ins || [], srcOf = e => (c.sources && c.sources[e.form]) || null;
            let main = null;
            if (prev) for (let i = 0; i < ins.length && !main; i++) { const e = ins[i], sn = prev.filter(q => q.good === e.good || (e.good === 'catch' && (q.good === 'fish' || q.good === 'meat'))); if (sn.length) main = { e, i, sn }; }
            if (!main && ins.length) { const from = FROM_OF[st.key + '|' + st.good], i = Math.max(0, ins.findIndex(e => e.good === from && e.way !== 'raw')); main = { e: ins[i], i, sn: null }; }
            if (main) {
              const S = srcOf(main.e), own = !!S && S.own >= 0.05, brought = !!S && S.brought >= 0.05;
              if (main.sn && own) {
                for (const q of main.sn) links.push(link(q, w));
                if (brought) { const a = node('in', st, { i: main.i, p: 'brought', good: main.e.good, q: qGood(D, main.e.good), cap: [capM(fig2(S.brought), o.good(main.e.good)), capS('brought')] }); wc.above.push(a); links.push(link(a, w)); }
              } else { const f = node('from', st, { i: main.i, good: main.e.good, q: qGood(D, main.e.good), cap: [capM(fig2(main.e.loads), o.good(main.e.good)), capS(srcWords(S))].filter(Boolean) }); cols.push(col([f])); links.push(link(f, w)); }
            }
            ins.forEach((e, i) => { if (main && i === main.i) return; const a = node('in', st, { i, good: e.good, q: qGood(D, e.good), cap: [capM(fig2(e.loads), o.good(e.good)), capS(srcWords(srcOf(e)))].filter(Boolean) }); wc.above.push(a); links.push(link(a, w)); });
            // (the fuel it burnt, below it, its figure under its own symbol (B28's close's review, LOOK-6: set under the fuel, the work's name
            // read as the fuel's); a fuel it would burn and burnt none of said under the work, as no node stands for it)
            (st.fuel || []).forEach((f, j) => {
              const words = `${o.good(f.good)} burnt${f.of > f.loads && fig2(f.of) !== fig2(f.loads) ? `, of ${fig2(f.of)} it needs` : ''}`;
              if (!(f.loads >= 0.005)) { w.cap.push(capS(`${fig2(f.loads)} ${words}`)); return; }
              const fn = node('fuel', st, { f: j, good: f.good, q: qGood(D, f.good), cap: [capM(fig2(f.loads), words)] }); wc.fuel.push(fn); links.push(link(fn, w, 'fuel'));
            });
          } else {
            // (the older chains, repairs and fuel: what came to the work (from) from the column before, a good won its account sends to this
            // work or the good the work before made; else a node of its own)
            const F0 = st.from || {}, wonStep = R.find(q => q.step === 'won');
            const fromWon = !!(prev && prev[0] && prev[0].kind === 'won' && PROC[st.key] && wonStep && (wonStep.parts || []).some(q => q.key === PROC[st.key] && q.loads >= 0.05));
            const fromMade = !!(prev && prev[0] && prev[0].kind === 'made' && prev[0].good === F0.good && F0.loads >= 0.05);
            if (fromWon || fromMade) links.push(link(prev[0], w));
            else if (F0.loads >= 0.05) { const g = F0.good, f = node('from', st, { good: g, q: qGood(D, g), cap: [capM(num(F0.loads), rep ? (st.good === 'engines' ? 'tools and iron' : o.good('iron')) : FROMWORD[g] || o.good(g)), capS(rep ? 'for parts' : '')].filter(Boolean) }); cols.push(col([f])); links.push(link(f, w)); }
          }
          cols.push(wc);
          // (what it made; a repair shop's mended goods are the good had at the end, with the new of it the place has: one node, as the
          // approved composer draws it, where it mended some. Where it mended none, that is said under it, and the good had stands alone
          // only where the place has some new of it (B28's close's review, CH3: "0 tools mended, 0 new had" was a node of a good the
          // place neither mends nor has))
          if (rep && use) {
            const g = st.good, verb = g === 'arms' ? 'refitted' : g === 'engines' ? 'serviced' : 'mended';
            if (st.loads >= 0.005) { const u = node('use', use, { good: g, q: qGood(D, g), cap: [capM(num(st.loads), `${o.good(g)} ${verb}`), capS(`${num(use.loads)} new had, of ${num(use.of)} it needs`)] }); links.push(link(w, u)); cols.push(col([u])); }
            else { w.cap.push(capS(`${num(st.loads)} ${o.good(g)} ${verb}`)); if (use.loads >= 0.05) cols.push(col([node('use', use, { good: g, q: qGood(D, g), cap: [capM(num(use.loads), `new ${o.good(g)} had, of ${num(use.of)} it needs`)] })])); }
            prev = null; usedUp.add(use);
            continue;
          }
          if (st.loads >= 0.005) {
            const m = node('made', st, { good: st.good, q: qGood(D, st.good), cap: [capM(ledger ? fig2(st.loads) : num(st.loads), st.good === 'gems' ? 'gems' : o.good(st.good)), capS((st.parts || []).map(went).filter(Boolean).join(' · '))].filter(Boolean) });
            cols.push(col([m])); links.push(link(w, m)); madeOf.set(st.good, m); prev = [m];
          } else { w.cap.push(capS(`${ledger ? fig2(st.loads) : num(st.loads)} ${o.good(st.good)} made`)); prev = null; }
        }
        // (the good had at the end, where the place has it; into it what is used here of each good made or won along the row)
        if (use && !usedUp.has(use) && (c.chain === 'fuel' ? true : use.loads >= 0.05)) {
          if (c.chain === 'fuel') {
            // (what its crafts have to burn of what they would burn: each good they burn of which they have some to burn (B28's close's
            // review, CH4: a node of a good the place has none of was a good drawn that it does not have); the need of one it has none of
            // to burn is said under the flowchart (chainOf))
            for (const u of R.filter(q => q.step === 'use' && q.of >= 0.05 && q.loads >= 0.05)) cols.push(col([node('use', u, { good: u.good, q: qGood(D, u.good), cap: [capM(num(u.loads), `${o.good(u.good)} to burn, of ${num(u.of)} it needs`)] })]));
          } else {
            // (B28's close's review, LOOK-5: of what it needs, in the Trade window's words)
            const u = node('use', use, { good: use.good, q: qGood(D, use.good), cap: [capM(num(use.loads), `${o.good(use.good)} had` + (use.of != null ? `, of ${num(use.of)} it needs` : ''))] });
            cols.push(col([u]));
            const here = st => ((st.parts || []).some(q => q.key === 'here' && q.loads >= 0.05));
            if (ledger) {
              // (from each good made or won along the row of which the good had counts some of the place's own making (its use step's
              // mine): B28's close's review, CH1, as the good had's figure counts its crafts' inputs too (a smithy's iron of its own
              // bloomery), which its by, a household's need, sets aside)
              for (const b of use.mine || []) {
                if (!(b.loads >= 0.05)) continue;
                const src = madeOf.has(b.good) ? [madeOf.get(b.good)] : wonN.filter(q => q.good === b.good || (b.good === 'catch' && (q.good === 'fish' || q.good === 'meat')));
                for (const q of src) if (q.step && here(q.step)) links.push(link(q, u));
              }
            } else {
              // (the older chains: from a good won only where some of it was given as it is, its part whole, fresh or used (B28's close's
              // review, CH5: none of it so given, the timber had was all brought); the older accounts do not say whose)
              for (const q of use.parts || []) {
                if (!(q.loads >= 0.05) || !USEPART[q.key]) continue;
                const src = USEPART[q.key] === 'made' ? [...madeOf.values()].filter(m => MADEPART[m.good] === q.key) : wonN.filter(sn => ((sn.step && sn.step.parts) || []).some(x => ASIS.includes(x.key) && x.loads >= 0.05));
                for (const sn of src) links.push(link(sn, u));
              }
            }
          }
        }
        if (cols.length) rows.push({ cols, links });
      });
      // (V020: its ends, where it has them: Made above Imported glued before the first row's first column, Kept above Exported after the
      // last row's last column; before its store, which stands apart after them)
      const ends = rows.length ? endsOf(c, D) : null;
      if (ends) { rows[0].cols.unshift(col([], { ends: 'start', boxes: ends.start })); rows[rows.length - 1].cols.push(col([], { ends: 'end', boxes: ends.end })); }
      // (its store, where one stands: after the first row, apart, no arrow; its room in its caption)
      if (c.room && standing(s, c.room.key)) {
        const st = node('store', null, { key: c.room.key, q: qBuilding(D, cardOf(s, c.room.key, null)), cap: [capM(num(c.room.loads), c.room.loads >= 0.95 && c.room.loads < 1.05 ? 'load of room' : 'loads of room'), capS(cap1(bnameOf(s, c.room.key)))] });
        if (rows.length) rows[0].cols.push(col([st], { store: true })); else rows.push({ cols: [col([st], { store: true })], links: [] });
      }
      return { rows, svc: false, D, ends };
    };
    // (the older chains: the part a good won sends to a work, the made good of a part of the good had)
    const PROC = { mill: 'mills', smokehouse: 'smoke', dairy: 'dairy', sawmill: 'saw', masonry: 'mason', oreyard: 'yard', spinning: 'spin', tailoring: 'tailor', tannery: 'tan' };
    const USEPART = { bread: 'made', provisions: 'made', cheese: 'made', boards: 'made', blocks: 'made', prepared: 'made', yarn: 'made', clothing: 'made', leather: 'made', whole: 'won', fresh: 'won', milk: 'won', timber: 'won', rough: 'won', unsorted: 'won', wool: 'won', cloth: 'won' };
    const MADEPART = { bread: 'bread', provisions: 'provisions', cheese: 'cheese', boards: 'boards', blocks: 'blocks', prepared: 'prepared', yarn: 'yarn', clothing: 'clothing', leather: 'leather' };
    // (the parts of a good won given as it is, at the households' turn: grain cooked whole, the catch and milk fresh, the rest used)
    const ASIS = ['whole', 'fresh', 'used'];
    // (a service, in a few words under its building's symbol: its figure and what it counts; held, why, in the Trade window's words;
    // its whole sentence in the table)
    // (B28's close's review, LOOK-4: a figure that counts hands says hands, as the table does: "2 of 2 hands, rites kept", not "2 of 2
    // rites kept"; a fisher's boats counted by the fishers)
    const SVCCAP = { through: st => [num(st.loads), 'loads pass through'], room: st => [num(st.loads), 'loads of room'], freight: st => [pcOf(st.share), 'further its freight goes'], governs: st => [num(st.places), `${st.places === 1 ? 'place' : 'places'} on its rolls`],
      boats: st => [num(st.hands), `of ${num(st.of)} fishers, boats mended`], refit: st => [num(st.loads), `of ${num(st.of)} loads refitted`], hulls: st => [num(st.count), `${num(st.count) === '1' ? 'hull' : 'hulls'} laid down`],
      lodged: st => [num(st.hands), 'hands housed'], rites: st => [num(st.hands), `of ${num(st.of)} hands, rites kept`], records: st => [num(st.loads), `of ${num(st.of)} loads accounted`], cared: st => [num(st.hands), `of ${num(st.of)} hands cared for`], drained: st => [num(st.hands), `of ${num(st.of)} hands, waste drained`], watched: st => [num(st.hands), `of ${num(st.of)} hands, homes watched`] };
    const SVCHELD = { room: 'far bigger than its trade', hulls: 'short of timber, canvas or fittings', cared: 'it stands dry', watched: 'it stands dry' };
    // (a shipyard below level 3 refits no ships, yet the trade's account says what goes by sea: said with its boats, as the plain page
    // says it)
    const svcOf = (s, c, st) => (st.step === 'boats' && !(c.steps || []).some(q => q.step === 'refit') && s.fields.chains && s.fields.chains.ships ? Object.assign({}, st, { bySea: s.fields.chains.ships.bySea || 0 }) : st);
    // (the drawing's offset in its slot: its paint centred on the node, as the approved composer centres it, by the bounds of what it
    // paints at its size)
    const OFF = new Map();
    const offOf = (q, px) => {
      const G = GS && GS.glyphs, k = JSON.stringify([q, px]);
      if (!G || !G.flatten || !G.unitWidth) return [0, 0];
      if (OFF.has(k)) return OFF.get(k);
      let d = null;
      try { d = q.good != null ? G.drawGood({ good: q.good, culture: q.culture || null, tier: G.tierOf(px) }) : G.drawOf({ family: q.family, culture: q.culture, level: q.level, adv: q.adv, method: q.method || null, tier: G.tierOf(px) }); } catch (e) { d = null; }
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      if (d) for (const e of d.els) { if (e.hide || (e.stroke === false && !e.fill)) continue; const r = e.stroke === false ? 0 : G.unitWidth(e.w, d.tier, px) / 2; for (const sub of G.flatten(e.d)) for (const [x, y] of sub.pts) { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); } }
      const v = isFinite(x0) ? [(12 - (x0 + x1) / 2) * px / 24, (12 - (y0 + y1) / 2) * px / 24] : [0, 0];
      OFF.set(k, v);
      return v;
    };
    const f2 = v => String(Math.round(v * 100) / 100);
    // (a chain's flowchart, written: for each width (FLOW_W) whose layout differs, a variant of it (rp-fv-s, -m, -l, or one shown at
    // several: -sm, -ml, -sml), named for a screen reader by the chain's figures in its order (role img: its words are drawn, and the
    // label says them once), each line of it a picture of its own (svg.rp-chsym, hidden from a screen reader): its nodes (the approved
    // symbol by reference, data-n its node; with none to draw, its slot outlined), a held work's rust frame, every caption (data-c its
    // node), every arrow's pieces within the line (data-a 'from>to', its kind: data-k dash or plain) and heads (data-h, filled or open),
    // the store's rule (data-sep))
    // (B28's close's review, LOOK-2: Edge's print does not keep a chain's title with its first line, nor its closing lines with its last
    // (break-after and break-before avoid are not honoured there, where the break falls inside the boxes that hold the first picture), so
    // that a title stood alone at a page's foot in an empty box, and a "Held back" line alone overleaf. In print a probe keeps each, as
    // reduced detail's space threshold does: a block kept whole, as tall as what it keeps, its bottom margin as much less, so that it takes
    // no room where that fits and goes to the next page, taking what follows with it, where it does not (rp-ck, PAGE_CSS): one before the
    // chain's box (chainsOf; the first chain's before the part's heading) holds its title and first line, or the whole chain where it is one
    // line; one before the last line of each layout of several lines holds that line with the closing lines. (Tried first as the box's own
    // ::before: where the break before the box was one to avoid, after the part's heading, Edge broke inside the box before it, and an
    // empty box stood at the page's foot.) closeH(ks): the height of what stands under the last line, at the narrowest width the layout is
    // shown at. Returns the flowchart's markup and the title's keep)
    const flowSvg = (G, label, closeH) => {
      const keys = ['s', 'm', 'l'], lays = keys.map(k => flowLayout(G, FLOW_W[k])), sig = Lo => Lo.lines.map(l => l.row + ':' + l.cols.join('-')).join('|') + '/' + Lo.W;
      const groups = [];
      keys.forEach((k, i) => { const last = groups[groups.length - 1]; if (last && sig(last.lay) === sig(lays[i])) last.ks += k; else groups.push({ ks: k, lay: lays[i] }); });
      let keep = 0;
      const html = groups.map(g => {
        const SL = flowSlices(g.lay), last = SL.length - 1, hOf = S => S.y1 - S.y0;
        keep = Math.max(keep, last ? hOf(SL[0]) : hOf(SL[0]) + closeH(g.ks));
        return `<div class="rp-fv rp-fv-${g.ks}" role="img" aria-label="${esc(label)}">${SL.map((S, i) => (i && i === last ? `<span class="rp-ck" aria-hidden="true" style="--rp-ck:${Math.ceil(hOf(S) + closeH(g.ks))}px"></span>` : '') + sliceSvg(g.lay, S, g.ks)).join('')}</div>`;
      }).join('');
      return { html, keep };
    };
    const sliceSvg = (Lo, S, ks) => {
      const y0 = S.y0, h = Math.max(1, S.y1 - S.y0), Y = v => f2(v - y0), F = FLOW;
      let uses = '', caps = '', frames = '';
      for (const P of Lo.nodes.values()) {
        if (P.line !== S.line) continue;
        const nd = P.node, d = nd.q ? GS.draw(nd.q, nd.px) : null, data = ` data-n="${nd.id}" data-k="${nd.kind}"${nd.s != null ? ` data-s="${nd.s}"` : ''}${nd.i != null ? ` data-i="${nd.i}"` : ''}${nd.f != null ? ` data-f="${nd.f}"` : ''}${nd.p ? ` data-p="${nd.p}"` : ''} data-cx="${f2(P.cx)}" data-cy="${Y(P.cy)}" data-px="${nd.px}"`;
        if (d) { const [dx, dy] = offOf(nd.q, nd.px); uses += `<use href="#${d.id}" x="${f2(P.cx - nd.px / 2 + dx)}" y="${Y(P.cy - nd.px / 2 + dy)}" width="${nd.px}" height="${nd.px}"${data}/>`; }
        else { const b = nd.px * 0.7; uses += `<rect class="rp-fslot" x="${f2(P.cx - b / 2)}" y="${Y(P.cy - b / 2)}" width="${f2(b)}" height="${f2(b)}" rx="4"${data}/>`; }
        if (nd.held) frames += `<rect class="rp-fheld" x="${f2(P.cx - F.node / 2 - 3)}" y="${Y(P.cy - F.node / 2 - 3)}" width="${F.node + 6}" height="${F.node + 6}" rx="5" data-held="${nd.id}"/>`;
        if (P.lines.length) {
          let ty = P.capTop;
          const spans = P.lines.map(l => { const base = ty + l.lh * 0.78; ty += l.lh; const parts = []; for (const wd of l.words) { const last = parts[parts.length - 1]; if (last && last.b === wd.b) last.t += ' ' + wd.t; else parts.push({ t: (parts.length ? ' ' : '') + wd.t, b: wd.b }); } return `<tspan x="${f2(P.cx)}" y="${Y(base)}"${l.k === 's' ? ' class="rp-fs"' : l.k === 'h' ? ' class="rp-fh"' : ''}>${parts.map(q => (q.b && l.k !== 'h' ? `<tspan class="rp-fb">${esc(q.t)}</tspan>` : esc(q.t))).join('')}</tspan>`; }).join('');
          caps += `<text class="rp-fx" text-anchor="middle" data-c="${nd.id}">${spans}</text>`;
        }
      }
      // (the arrows' pieces, joined where they meet; a filled head's line stopped short of its tip, so that it does not show through it)
      const byR = new Map();
      for (const pc of S.pieces) { if (!byR.has(pc.r)) byR.set(pc.r, []); byR.get(pc.r).push(pc); }
      let links = '';
      for (const [r, pcs] of byR) {
        const tip = r.pts[r.pts.length - 1], prev = r.pts[r.pts.length - 2], len = Math.hypot(tip[0] - prev[0], tip[1] - prev[1]) || 1, u = [(tip[0] - prev[0]) / len, (tip[1] - prev[1]) / len], hl = r.head === 'fuel' ? F.fhead : F.head, hh = r.head === 'fuel' ? F.fhalf : F.half;
        const segs = pcs.filter(q => q.seg).map(q => q.seg.map(p => p.slice()));
        // (stop the last segment short of a filled head)
        if (r.head === 'filled') for (const sg of segs) if (Math.abs(sg[1][0] - tip[0]) < 1e-6 && Math.abs(sg[1][1] - tip[1]) < 1e-6) { sg[1][0] -= u[0] * hl; sg[1][1] -= u[1] * hl; }
        let d = '', end = null;
        for (const sg of segs) { if (end && Math.abs(end[0] - sg[0][0]) < 1e-6 && Math.abs(end[1] - sg[0][1]) < 1e-6) d += `L${f2(sg[1][0])} ${Y(sg[1][1])}`; else d += `M${f2(sg[0][0])} ${Y(sg[0][1])}L${f2(sg[1][0])} ${Y(sg[1][1])}`; end = sg[1]; }
        const ab = ` data-a="${r.a}>${r.b}"`;
        if (d) links += `<path d="${d}"${ab} data-k="${r.dash ? 'dash' : 'plain'}"${r.dash ? ' stroke-dasharray="2.5 2"' : ''}/>`;
        if (pcs.some(q => q.head)) {
          const n0 = [-u[1], u[0]], a = [tip[0] - u[0] * hl + n0[0] * hh, tip[1] - u[1] * hl + n0[1] * hh], b = [tip[0] - u[0] * hl - n0[0] * hh, tip[1] - u[1] * hl - n0[1] * hh];
          const hd = `M${f2(a[0])} ${Y(a[1])}L${f2(tip[0])} ${Y(tip[1])}L${f2(b[0])} ${Y(b[1])}`;
          links += r.head === 'filled' ? `<path d="${hd}Z" class="rc-gif" stroke="none" data-h="${r.a}>${r.b}" data-t="filled"/>` : `<path d="${hd}" data-h="${r.a}>${r.b}" data-t="${r.head}"/>`;
        }
      }
      for (const sp of Lo.seps) if (sp.line === S.line) links += `<path d="M${f2(sp.x)} ${Y(sp.y0)}V${Y(sp.y1)}" stroke-width="${F.hair}" data-sep="1"/>`;
      // (V020: the chain's ends on this line: each box framed (data-e its word's key), its word, and a group a good (data-ei its box, data-ek
      // its fill, data-g its good): its swatch painted as the goods charts paint that fill (paint(), its classes the page's own: a rule of
      // the class alone, as a chain's pictures want), its symbol by reference, its words; a dash where the box holds nothing)
      let ends = '';
      for (const E of Lo.ends || []) {
        if (E.line !== S.line) continue;
        for (const b of E.col.boxes) {
          const by = E.y0 + b.y, x0 = E.x0;
          ends += `<rect class="rp-ef" x="${f2(x0)}" y="${Y(by)}" width="${F.ends}" height="${f2(b.h)}" rx="3" stroke-width="${F.hair}" data-e="${b.box}"/><text class="rp-eh" x="${f2(x0 + F.ePad)}" y="${Y(by + F.eBase)}" data-eh="${b.box}">${ENDS_WORD[b.box]}</text>`;
          for (const r of b.rows) {
            const it = r.it, iy = by + r.y, band = r.sym ? F.eSym : F.h2;
            let body = '';
            if (it) {
              const sx = x0 + F.ePad, sy = iy + (band - F.eSw) / 2;
              body += RC.paint(sx, sy - y0, F.eSw, F.eSw, it.kind === 'need' ? 'inn' : it.kind, 'none').replace(/class="rc-(fill|tint|line|dot) rc-g-none"/g, (m, k) => `class="${ENDS_CLS[k]}"`) + `<rect class="rp-ew" x="${f2(sx)}" y="${Y(sy)}" width="${F.eSw}" height="${F.eSw}" fill="none" stroke-width=".6"/>`;
              const d = r.sym ? GS.draw(it.q, F.eSym) : null;
              if (d) { const [dx, dy] = offOf(it.q, F.eSym); body += `<use href="#${d.id}" x="${f2(sx + F.eSw + F.eGap + dx)}" y="${Y(iy + dy)}" width="${F.eSym}" height="${F.eSym}"/>`; }
            }
            let ty = iy + (r.th < r.h ? (r.h - r.th) / 2 : 0);
            const spans = r.lines.map(l => { const base = ty + l.lh * 0.78; ty += l.lh; const parts = []; for (const wd of l.words) { const last = parts[parts.length - 1]; if (last && last.b === wd.b) last.t += ' ' + wd.t; else parts.push({ t: (parts.length ? ' ' : '') + wd.t, b: wd.b }); } return `<tspan x="${f2(x0 + r.tx)}" y="${Y(base)}"${l.k === 's' ? ' class="rp-fs"' : ''}>${parts.map(q => (q.b ? `<tspan class="rp-fb">${esc(q.t)}</tspan>` : esc(q.t))).join('')}</tspan>`; }).join('');
            ends += `<g data-ei="${b.box}" data-ek="${it ? it.kind : 'none'}" data-g="${it ? esc(it.good) : ''}">${body}<text class="rp-ex">${spans}</text></g>`;
          }
        }
      }
      return `<svg class="rp-chsym" viewBox="0 0 ${Lo.W} ${f2(h)}" width="${Lo.W}" height="${f2(h)}" aria-hidden="true" focusable="false" data-v="${ks}" data-line="${S.line}" data-y0="${f2(y0)}">${frames}${uses}${links ? `<g class="rc-gi" fill="none" stroke-width="${F.pen}" stroke-linecap="round" stroke-linejoin="round">${links}</g>` : ''}${caps}${ends}</svg>`;
    };
    const ENDS_CLS = { fill: 'rp-es', tint: 'rp-et', line: 'rp-el', dot: 'rp-ed' };
    // (a chain's words for a screen reader: its title, then each node's caption in the chain's order)
    const flowLabel = (c, G) => {
      const capText = nd => (nd.cap || []).map(r => r.runs.map(x => x.t).join('')).join(', ');
      const parts = [];
      for (const R of G.rows) for (const cl of R.cols) for (const nd of cl.above.concat(cl.nodes.slice(1).reverse(), cl.nodes.slice(0, 1), cl.fuel)) { const t = capText(nd); if (t) parts.push(t); }
      // (V020: its ends, the start's first and the end's last: each box's word and its goods, each with its figure, and its share and "no
      // taker" where it has them; "none" where it holds nothing)
      const endW = side => side.map(b => `${ENDS_WORD[b.box]}: ${b.items.length ? b.items.map(it => `${fig2(it.loads)} ${it.name}${it.extra ? ` (${it.extra})` : ''}`).join(', ') : 'none'}`);
      if (G.ends) { parts.unshift(...endW(G.ends.start)); parts.push(...endW(G.ends.end)); }
      return `${chainTitle(c)}, a flowchart: ${parts.join('; ')}.`;
    };
    // (a service's row of exact figures: what it is, in words that name its unit; its figure; of what, where it has an "of"; its
    // building. Under the head Service, Figure, Of: a service counts hands, places, a share or hulls as well as loads, which a column
    // headed Loads would mislabel: the checkpoint after V012, F6)
    const SVCROW = { through: st => ['Loads that pass through it a season', num(st.loads), ''], room: st => ['Loads of room in its warehouses' + (st.held ? ': far bigger than its trade' : ''), num(st.loads), ''], freight: st => [`How much further its freight goes (${num(1 + (st.share || 0))} times as far)`, pcOf(st.share), ''], governs: st => [`Places on its court’s rolls (${num(st.hands)} hands in all)`, num(st.places), ''],
      boats: st => ['Fishers’ boats mended, counted in hands' + (st.bySea >= 0.05 ? ` (${num(st.bySea)} loads go by sea)` : ''), num(st.hands), num(st.of)], refit: st => ['Loads by sea whose ships it refits', num(st.loads), num(st.of)], hulls: st => [`${num(st.count) === '1' ? 'Hull' : 'Hulls'} laid down a season` + (st.held ? ': short of timber, canvas or fittings' : ''), num(st.count), ''],
      lodged: st => ['Novices and pilgrims housed, counted in hands', num(st.hands), ''], rites: st => ['Hands whose rites it keeps', num(st.hands), num(st.of)], records: st => ['Loads it keeps accounts of', num(st.loads), num(st.of)], cared: st => ['Hands cared for' + (st.held ? ': it stands dry' : ''), num(st.hands), num(st.of)], drained: st => ['Hands whose waste is drained', num(st.hands), num(st.of)], watched: st => ['Hands whose homes are watched' + (st.held ? ': it stands dry' : ''), num(st.hands), num(st.of)] };
    // (the exact figures of a chain, a step a row: what each step is, its loads, of what, and where from or to, every place named
    // with its loads (those omitted completely as partners outside report scope); since B28's close also each work's ways, a sawmill
    // with no water to drive it and what a repair shop's place needs, which its flowchart does not say)
    const withLoads = (to, out) => (to || []).map(e => `${e.name || 'an unnamed entry'} ${fig2(e.loads)}`).concat(out >= 0.005 ? [`${OUTSIDE} ${fig2(out)}`] : []).join(', ');
    const chainRows = (s, c) => {
      const tv = v => (v == null ? '' : v >= 0.005 ? fig2(v) : '—'), rows = [], put = (a, v, of, w) => rows.push([a, tv(v), tv(of), w || '']);
      const srcRow = form => { const S = c.sources && c.sources[form]; if (!S) return ''; return [S.own >= 0.005 ? `its own ${fig2(S.own)}` : '', S.brought >= 0.005 ? `brought ${fig2(S.brought)}${(S.from || []).length || S.outside >= 0.005 ? ': ' + withLoads(S.from, S.outside) : ''}` : ''].filter(Boolean).join('; '); };
      const G = g => (meta.good ? meta.good(g) : g);
      for (const st of c.steps || []) {
        if (st.step === 'won') {
          put(`${cap1(G(st.good))} won`, st.loads, null, st.pigments >= 0.05 ? `of it ${num(st.pigments)} earth pigments from its ore yard` : '');
          for (const q of st.parts || []) q.key === 'away' ? put('— sent away', q.loads, null, withLoads(q.to, q.outside)) : put(`— ${q.key === 'work' ? `to its ${q.name || WORKS[q.next] || 'own crafts'}` : q.key === 'here' ? 'used here' : PARTWORD[q.key] || q.key}${q.feeds != null ? `, feeding ${num(q.feeds)}` : ''}`, q.loads);
        } else if (st.step === 'work') {
          const name = st.name || bnameOf(s, st.key), g = st.good, how = !st.built ? 'none stands here' : st.held ? stateT(st) : 'working';
          put(`${st.good === 'gems' ? 'Gems sorted out' : cap1(G(g)) + (st.key === 'repairs' ? (g === 'arms' ? ' refitted' : g === 'engines' ? ' serviced' : ' mended') : ' made')}, ${name}`, st.loads, null, how + (st.way === 'raw' ? '; all of it the raw way, at a loss' : st.way === 'both' ? `; part the raw way, at a loss (${Object.keys(st.byWay || {}).map(k => `${k} ${fig2(st.byWay[k])}`).join(', ')})` : '') + (st.folkway ? '; ' + st.folkway : '') + (st.nopower ? '; it stands for want of water to drive it' : '') + (st.held ? '; holds the chain back' : ''));
          if (st.from) put(`— of ${FROMWORD[st.from.good] || G(st.from.good)}`, st.from.loads);
          for (const e of st.ins || []) put(`— of ${G(e.good)}${e.way === 'raw' ? ', as it is, at a loss' : ''}${e.lining ? ', for linings' : e.straps ? ', for straps' : ''}`, e.loads, null, srcRow(e.form));
          for (const f of st.fuel || []) put(`— ${G(f.good)} burnt`, f.loads, f.of, f.loads >= 0.005 ? srcRow(f.form) : '');
          if (st.lost >= 0.005) put('— lost for want of fuel', st.lost);
          if (st.hands >= 0.005) rows.push(['— its hands', num(st.hands), '', '']);
          if (st.most >= 0.005) put('— the most it mends a season', st.most);
          if (st.key === 'repairs' && s.fields.chains && s.fields.chains.repair && typeof s.fields.chains.repair.need === 'number') put(`— ${G(g)} the place needs`, s.fields.chains.repair.need);
          for (const q of st.parts || []) q.key === 'away' ? put('— sent away', q.loads, null, withLoads(q.to, q.outside)) : put(q.key === 'here' ? '— used here' : '— no taker', q.loads);
          if ((st.alts || []).length > 1) rows.push([`— the ways ${name} can take`, '', '', orList(st.alts.filter(a => WAY_T[a.way]).map(a => WAY_T[a.way](a)))]);
        } else if (st.step === 'use') {
          put(c.chain === 'fuel' ? `${cap1(G(st.good))} to burn` : `${cap1(G(st.good))} had`, st.loads, st.of, (st.by || []).map(b => (b.feeds != null ? `${num(b.feeds)} from ${num(b.loads)} ${G(b.good)} cooked whole` : `${num(b.loads)} ${G(b.good)}`)).concat((st.parts || []).map(q => `${num(q.loads)} ${PARTWORD[q.key] || q.key}`)).join(', '));
        } else if (SVCROW[st.step]) { const [w, v, of] = SVCROW[st.step](svcOf(s, c, st)); rows.push([w, v, of, st.key ? cap1(bnameOf(s, st.key)) : '']); }
      }
      if (c.room) put(`Room in its ${bnameOf(s, c.room.key)}`, c.room.loads, null, 'room only, never a stock');
      for (const u of c.upstream || []) rows.push([`Its flour from ${u.name || 'an unnamed entry'}`, '', '', `its mill is ${meta.state ? meta.state({ key: 'mill', state: u.state, good: u.stateGood }) : u.state}`]);
      return rows;
    };
    // (a room, in the Trade window's words: room only, never a stock)
    const ROOM = { granary: 'of grain and dry food: room only, nothing is stored', barn: 'of fodder, and shelter for the herds that eat it: room only, its herds graze as before', timberyard: 'to season: room only, as no season passes', fuelstore: 'of firewood in reserve: room only, nothing is stored as the seasons go' };
    const chainOf = (s, c) => {
      const svc = SERVES.includes(c.chain), G = flowOf(s, c), any = G.rows.some(R => R.cols.length);
      // (held back, in the Trade window's words: each held work and how it stands, its name taking "are" where it is many, as the Trade
      // window says it (a workshop's specialty by its ending, any other building as BuildNames knows it: the checkpoint after V012, W6);
      // the place whose mill holds its bread back)
      const workNm = st => st.name || bnameOf(s, st.key), many = st => (st.name ? /s$/.test(st.name) : isMany(workNm(st)));
      const held = (c.steps || []).filter(st => st.held && st.step === 'work').map(st => `its ${esc(workNm(st))} ${many(st) ? 'are' : 'is'} ${esc(stateT(st))}`).concat((c.upstream || []).map(u => `its flour comes from ${ref(u)}, whose mill is ${meta.state ? esc(meta.state({ key: 'mill', state: u.state, good: u.stateGood })) : esc(u.state)}`));
      const room = c.room ? `Its ${esc(bnameOf(s, c.room.key))} has room for ${num(c.room.loads)} ${c.room.loads >= 0.95 && c.room.loads < 1.05 ? 'load' : 'loads'} ${ROOM[c.room.key] || ': room only, nothing is stored'}.` : '';
      // (B28's close's review, CH4: the fuel its crafts would burn and have none of, or under 0.05 of, to burn: said here, as no node of a
      // good the place has none of is drawn)
      const lack = c.chain === 'fuel' ? (c.steps || []).filter(u => u.step === 'use' && u.of >= 0.05 && !(u.loads >= 0.05)).map(u => `Its crafts have ${num(u.loads)} of the ${num(u.of)} ${P.good(u.good)} they need to burn.`) : [];
      // (its closing lines: what holds it back, its store's room, what its crafts lack to burn; their height under its last line in print,
      // at a column of w px: each line of 12.5 px type 18.75 px high (wrapped by the measured widths of its type), the gaps between them, the
      // box's padding and border, and a little to spare)
      const closing = [held.length ? ['rp-warn', `Held back: ${listOf(held)}.`] : null, room ? ['rp-hint', room] : null].concat(lack.map(t => ['rp-hint', t])).filter(Boolean);
      const closeAt = w => 4 + closing.reduce((a, [, t]) => a + 6 + Math.max(1, Math.ceil(flowTextW(String(t).replace(/<[^>]+>/g, ''), 12.5, false) / Math.max(100, w - 8))) * 18.75, 0) + 4 + 8 + 1 + 4;
      const FS = any ? flowSvg(G, flowLabel(c, G), ks => closeAt(FLOW_W[ks.charAt(0)])) : null;
      // (the chain's title kept with its first line, or with all of it where it is one line or nothing is drawn: its title 21 px and the gap
      // of 6 under it; with nothing drawn, its line "Nothing of it this season." where nothing is said in its stead)
      const none = !any && !lack.length ? [['rp-hint', 'Nothing of it this season.']] : [];
      const keep = Math.ceil(27 + (FS ? FS.keep : none.concat(closing).reduce((a, [, t]) => a + 6 + Math.max(1, Math.ceil(flowTextW(String(t).replace(/<[^>]+>/g, ''), 12.5, false) / (FLOW_W.s - 8))) * 18.75, 0) + 4 + 8 + 1 + 4));
      const html = (FS ? `<div class="rp-fcs">${FS.html}</div>` : none.map(([k, t]) => `<p class="${k}">${t}</p>`).join(''))
        + closing.map(([k, t]) => `<p class="${k}">${t}</p>`).join('');
      const R = { kind: 'chain', html, empty: false, head: svc ? ['Service', 'Figure', 'Of', 'Building'] : ['Step', 'Loads', 'Of', 'Building, state, where from or to'], fmt: ['t', 'n', 'n', 't'], th: 0, caption: `Exact figures of ${chainTitle(c).toLowerCase()}, a step a row`, rows: chainRows(s, c) };
      // (its keep, from its box's top edge: the box's border and padding (9 px) and the rest above; the probe that keeps it stands before
      // the box (chainsOf), never in it, so that a break before it leaves no empty box at a page's foot)
      return { keep: keep + 9, html: `<div class="rp-chain${c.held ? ' rp-cheld' : ''}" data-chain="${esc(c.chain)}"><h4>${esc(chainTitle(c))}${c.held ? ' <span class="rp-flag">held back</span>' : ''}</h4>${chart(R)}</div>` };
    };
    // (a probe of print: a block kept whole as tall as what it keeps, its bottom margin as much less: PAGE_CSS's rp-ck)
    const probe = h => `<div class="rp-ck" aria-hidden="true" style="--rp-ck:${Math.ceil(h)}px"></div>`;
    // (the chains of a place: those drawn, and a line of those of which nothing is won, worked or kept here, with what it has of
    // their goods, as the plain page says it)
    const chainsOf = s => {
      const C = (s.charts && s.charts.chains) || [];
      if (!C.length) return '';
      const drawn = C.filter(shown), rest = C.filter(c => !shown(c));
      // (what it has of their goods: as the plain page says it of a chain of the trade's accounts, of what it needs; of an older chain,
      // what it had and of what)
      const said = c => { const u = (c.steps || []).filter(st => st.step === 'use'); return u.length ? u.map(st => (st.of != null ? `${num(st.loads)} of the ${num(st.of)} ${P.good(st.good)} it needs had` : `${num(st.loads)} ${P.good(st.good)} had`) + ((st.by || []).length ? `, of it ${st.by.map(b => (b.feeds != null ? `${num(b.feeds)} from ${num(b.loads)} ${P.good(b.good)} cooked whole` : `${num(b.loads)} ${P.good(b.good)}`)).join(' and ')}` : '') + ((st.parts || []).length ? `, of it ${st.parts.map(q => `${num(q.loads)} ${PARTWORD[q.key] || esc(q.key)}${q.feeds != null ? `, feeding ${num(q.feeds)}` : ''}`).join(' and ')}` : '')).join('; ') : 'nothing this season'; };
      const none = rest.length ? `<p class="rp-hint rp-cnone" data-none="${rest.map(c => esc(c.chain)).join(' ')}">Not drawn, as nothing of ${rest.length === 1 ? 'it' : 'them'} is won, worked or kept here: ${rest.map(c => `${esc(chainTitle(c))} (${said(c)})`).join('; ')}.</p>` : '';
      // (B28's close's review, LOOK-2: in print each chain's probe before it; the first's before the part's heading, with the heading's room
      // (32 px), so that the heading too is kept with the first chain's title and first line)
      const D = drawn.map(c => chainOf(s, c));
      return { html: D.map((q, i) => (i ? probe(q.keep) : '') + q.html).join('') + none, lead: D.length ? probe(32 + D[0].keep) : '' };
    };
    // (where it stands: its nation and province as the model names them, its position and its ground; its water. The ground in the
    // words of the landmarks' places ("in the hills", "in a pine forest", "in blessed lands": js/landmarks.js), as the approved design
    // says it (V002's review, S13), never the app's keys; a key they lack said "on" it: the checkpoint after V012, W4)
    const FORM = { plains: 'on open land', forest: 'in a forest', pines: 'in a pine forest', hills: 'in the hills', mountains: 'in the mountains', desert: 'in the desert', swamp: 'in marshland', jungle: 'in the jungle', tundra: 'in the tundra', glacier: 'on a glacier', mushroom: 'in mushroom groves', mushrooms: 'in mushroom groves', blessed: 'in blessed lands', cursed: 'in cursed lands', ashlands: 'in the ashlands' };
    const groundOf = g => (g ? [g.terrain, g.biome].filter(Boolean).map(k => FORM[k] || 'on ' + k).join(', ') : '');
    const whereOfPlace = (f, G) => { const T = f.terrain || null, Gd = T ? groundOf(T.ground) : ''; return `<p class="rp-where">${'nation' in G ? `<span><b>Nation:</b> ${ref(G.nation)}</span>` : ''}${'province' in G ? `<span><b>Province:</b> ${ref(G.province)}</span>` : ''}${G.x != null ? `<span><b>Position:</b> x ${num(G.x)}, y ${num(G.y)} (map units)${Gd ? ', ' + esc(Gd) : ''}</span>` : Gd ? `<span>${esc(cap1(Gd))}</span>` : ''}</p>`; };
    // (a place's sheet (V012): its head (its symbol in its ring, where it lies, kind, stage, culture, advancement, stage marks,
    // rank badges); a garrison's why; the season at a glance with what it goes short of and why; its goods; its working hands;
    // its land, where it stands and its danger; its buildings (cards, or Q9's compact table); its chains of making (chainsOf,
    // above); whom it trades with; its reserve ideals. A ruin: no economy, where it stands,
    // and the danger its ruins bring. Every figure behind a chart in its foldout (printed only where asked: Q2))
    const placeSheet = s => {
      const f = s.fields, ch = s.charts || {}, G = f.geography || {}, K = f.kind || {}, C = f.culture || {}, Pl = ch.place || {}, ruin = f.economy === 'not applicable';
      // (a garrison: a place on the ladder of garrisons (LADDER, above); raised against the danger where it stands where that danger
      // asks for it or more (its rung at least the garrison's), else stronger than that danger asks for: the checkpoint after V012, W1
      // and W2)
      const rung = ruin ? -1 : rungOf(K), garrison = rung >= 0, D = ch.danger || null, raised = garrison && !!D && D.level >= rung;
      const sub = [K.cls ? esc(meta.cls ? meta.cls(K.cls) : K.cls) : '', K.stage ? 'stage ' + esc(K.stage) : '', C.culture ? word('culture', C.culture) : '', C.align ? word('align', C.align) : '', C.adv ? word('adv', C.adv) : '', K.capital ? 'capital' : ''].filter(Boolean).join(' · ');
      // (only with Culture and advancement ticked (f.culture): unticked, the page says no place's people, as the plain page does not:
      // the review of B29, V016-F1)
      const people = f.culture && Pl.culture && Pl.culture !== C.culture ? `Its people here: ${word('culture', Pl.culture)}` : '';
      const pips = K.stage && !ruin ? ' ' + RC.pips(K.stage, 5, { what: 'stage' }).html : '';
      const sym0 = ring(ch.place ? Object.assign({ kind: 'settlement' }, ch.place) : { kind: 'settlement', cls: K.cls, stage: K.stage, capital: K.capital });
      // (B28's close, the owner's answer to question 3 at V014's gate: in reduced detail a place's sheet that runs on starts a new page
      // where a third of the page or less is left blank after the sheet before it, and runs on where more is left. In print a probe stands
      // before it (rp-gap: PAGE_CSS), a block kept whole, a third of the page's text height tall less the 9 mm gap above it, its bottom
      // margin as much less, so that it takes no room where it fits and goes to the next page, taking the sheet with it, where it does not.
      // Ruins and landmarks run on as before (Q3), and a place directly under a part's banner continues it)
      const cls = brk(ruin ? 'rp-runon' : newOr('place')), gap = reduced && !ruin && cls === 'rp-runon' ? '<div class="rp-gap" aria-hidden="true"></div>' : '';
      const open = `${gap}<section id="${anchor('settlement', s.id)}" class="rp-sheet ${cls} entry settlement">${headOf(s, sym0, [crumbsOf(G), 'Settlement'].filter(Boolean).join(' · '), [sub + pips, people])}`;
      if (ruin) {
        // (a ruin: no economy (it works no land and trades nothing); where it stands; the places whose danger its ruins raise,
        // its own spot among them, as dangerAt weighs ruins where they stand too)
        const R = Array.isArray(ch.raises) ? ch.raises : null, others = R ? R.filter(r => r.id !== s.id) : [], own = !!(R && R.some(r => r.id === s.id));
        const brings = !R ? '' : `<p class="rp-raises">${others.length ? `${RC.symbol('settlement')} It makes ${others.length === 1 ? 'this place' : 'these places'} more dangerous: ${listOf(others.map(ref))}.` : M.mode && M.mode.omitExcluded ? 'It makes no other place in this report more dangerous.' : 'No other place lies near enough for it to make it more dangerous.'}${own && catOn('kind') ? ' Ruins weigh on their own spot too: the danger where it stands counts them.' : ''}</p>`;
        return open + '<p class="rp-na"><b>Economy: not applicable.</b> It works no land and trades nothing: nothing of it is reckoned.</p>'
          + part('Where it stands', whereOfPlace(f, G) + (D ? `<p class="rp-danger">${dangerLine(D, s.id)}</p>` : ''))
          + part('The danger it brings', brings) + '</section>';
      }
      const short = ch.short || [], cut = 'No road, trail or footpath leads to it, and it has no harbour: nothing comes to it and nothing leaves. Goods do not go across open country.';
      // (why it goes short, in the words of its Trade window's needs box (causeOf in js/app.js), as the approved design has them, the
      // nearest maker said with the good it would bring: the checkpoint after V012, F3 and W11)
      const why = q => (q.why === 'cut' ? 'nothing reaches it' : q.why === 'short' ? 'its suppliers have none to spare' : q.near ? `the nearest maker, ${ref(q.near)}, is too far for ${P.good(q.good)} to be brought` : 'nobody it trades with makes it');
      const needs = (short.length ? `<ul class="rp-short">${short.slice(0, 3).map(q => `<li><b>Short of ${P.good(q.good)}: ${num(q.loads)} ${q.loads >= 0.95 && q.loads < 1.05 ? 'load' : 'loads'}</b> — ${why(q)}.</li>`).join('')}</ul>${short.length > 3 ? `<p class="rp-more">Also short of ${short.slice(3).map(q => `${P.good(q.good)} (${num(q.loads)})`).join(', ')}.</p>` : ''}` : `<p class="rp-fine">${ch.cut ? 'Nothing reaches it, and it sends nothing away.' : 'It goes short of nothing.'}</p>`) + (ch.cut ? `<p class="rp-warn">${cut}</p>` : '');
      // (its hands, at work and without work to two places where one would round hands and at work alike (2.97 of 3, 0.03 without
      // work), as its ring and the key of its bar of hands say them: the approved design; the checkpoint after V012, F2 and W3)
      const Pp = f.population, two = v => (Math.round(v * 100) / 100).toLocaleString('en-GB'), fine = !!Pp && num(Pp.hands) === num(Pp.atWork) && Math.abs(Pp.hands - Pp.atWork) >= 0.005, n2 = v => (fine ? two(v) : num(v));
      const handsLine = Pp ? `<p class="rp-hint">Hands ${num(Pp.hands)} · at work ${n2(Pp.atWork)} · without work ${n2(Pp.free)} · short of food ${Math.round((Pp.hungry || 0) * 100)}%</p>` : '';
      // (its land in the app's words, as the plain page says each sort: fields, pasture, woodland and so on)
      const T = f.terrain || null, landWords = T ? { word: { land: Object.fromEntries(Object.keys(T.land || {}).map(k => [k, meta.word ? meta.word('land', k) : k])) } } : null;
      const landHtml = T ? (chart(RC.land(T, Object.assign({ words: landWords }, o))) || '<p class="rp-hint">No land of any sort within its reach.</p>') + (T.water ? `<p class="rp-hint">Water: ${word('water', T.water)}.</p>` : '') : '';
      const reasons = D ? (whyOf(D, s.id).length ? reasonsOf(D, s.id) : 'nothing near it adds to it') : '';
      const garrisonWhy = garrison && D ? part('Why it stands', raised ? `<p class="rp-why">A garrison, raised against the danger where it stands, which is ${RUNG[D.level] || RUNG[0]}: ${reasons}.</p><p class="rp-hint">The trade grows a tower into a fortress, and a fortress stronger, by the danger where it stands, as far as it can be supplied.</p>`
        : `<p class="rp-why">A garrison, stronger than the danger where it stands asks for. That danger is ${RUNG[D.level] || RUNG[0]}: ${reasons}.</p>`) : '';
      // (what is taken or given by force, good by good, as the plain page's rows say it: the partner chart says it by partner)
      const forced = f.trade ? f.trade.partners.filter(t => t.forced && t.loads >= 0.05) : [];
      const byForce = forced.length ? `<p class="rp-hint">By force: ${forced.map(t => `${P.good(t.good)} ${num(t.loads)} ${t.side === 'from' ? 'from' : 'to'} ${ref(t)}`).join('; ')}.</p>` : '';
      const chains = chainsOf(s);
      return open + garrisonWhy
        + part('The season at a glance', `<div class="rp-glance">${chart(RC.season(ch.season, o))}<div class="rp-needs">${needs}</div></div>`, 'as the trade has it')
        + part('Its goods', chart(RC.goods(ch.goods, Object.assign({ of: 'place', parts: f.production || null }, o))), 'loads a season', 'rp-flow')
        + `<div class="rp-cols">${part('Its working hands', chart(RC.hands(ch.hands, o)) + handsLine)}${part('Its land', landHtml + whereOfPlace(f, G) + (D && !garrison ? `<p class="rp-danger">${dangerLine(D, null)}</p>` : ''), 'within its reach')}</div>`
        + buildingsOf(s, raised)
        // (its chains of making, drawn: V012's second part)
        + (chains && chains.html ? part('Its chains of making', chains.html, 'loads a season, unless said otherwise', 'rp-flow', false, chains.lead) : '')
        + part('Whom it trades with', pChart(RC.partners(ch.partners, Object.assign({ heads: ['It has goods from', 'Its goods go to'] }, o))) + byForce, 'loads a season', 'rp-flow')
        + part('Reserve ideals', chart(RC.reserves(f.reserves, o)), 'an ideal, never a stock', f.reserves && f.reserves.goods && Object.keys(f.reserves.goods).length > 6 ? 'rp-flow' : '')
        + '</section>';
    };
    // (a landmark's sheet, drawn since V013: the map's own symbol of it in its ring, its kind in the people's words, where it
    // lies (its nation and province as the model names them, its position, the land round it), the places whose danger it
    // raises (Q11: charts.raises, a lair's within its reach; only those the report may name), and that it has no economy.
    // Every word the plain page says of it is said here too)
    const markSheet = s => {
      const f = s.fields, ch = s.charts || {}, G = f.geography || null, L = f.landmark || {}, Sd = L.surroundings || null;
      const sym = ring({ kind: 'landmark', mark: ch.mark || (L.kind ? { kind: L.kind } : null) });
      const kind = (L.kindName || L.kind ? esc(L.kindName || L.kind) : '') + (ch.words && ch.words.name ? `${L.kindName || L.kind ? ' · ' : ''}${esc(ch.words.name)}${ch.words.phrase ? ', as it is ' + esc(ch.words.phrase) : ''}` : '');
      const round = Sd ? [Sd.water ? 'water' : null, Sd.terrain, Sd.biome].filter(Boolean).map(esc).join(', ') : '';
      const where = G ? `<p class="rp-where">${'nation' in G ? `<span><b>Nation:</b> ${ref(G.nation)}</span>` : ''}${'province' in G ? `<span><b>Province:</b> ${ref(G.province)}</span>` : ''}<span><b>Position:</b> x ${num(G.x)}, y ${num(G.y)} (map units)</span>${round ? `<span><b>Round it:</b> ${round}</span>` : ''}</p>` : (round ? `<p class="rp-where"><span><b>Round it:</b> ${round}</span></p>` : '');
      const R = Array.isArray(ch.raises) ? ch.raises : null, lair = L.kind === 'lair' || !!(R && R.length);
      const danger = !R ? '' : R.length ? `<p class="rp-raises">${RC.symbol('settlement')} It makes ${R.length === 1 ? 'this place' : 'these places'} more dangerous: ${listOf(R.map(ref))}.</p><p class="rp-hint">A lair adds to the danger of every place within reach of it; where a place is dangerous enough, its nation wants a garrison there.</p>`
        : `<p class="rp-hint">${L.kind && !lair ? 'It makes no place more dangerous: of the landmarks, only a lair does.' : M.mode && M.mode.omitExcluded ? 'It makes no place in this report more dangerous.' : lair ? 'No place lies near enough for it to make it more dangerous.' : 'It makes no place more dangerous.'}</p>`;
      return `<section id="${anchor('landmark', s.id)}" class="rp-sheet ${brk('rp-runon')} entry landmark">${headOf(s, sym, [G ? crumbsOf(G) : '', 'Landmark'].filter(Boolean).join(' · '), [kind])}`
        + part('Where it lies', where) + part('The danger it brings', danger)
        + (f.economy === 'not applicable' ? '<p class="rp-hint rp-noecon">A landmark has no economy: it makes, needs and trades nothing.</p>' : '') + '</section>';
    };
    const banner = (id, symbol, title, words) => `<section class="rp-sheet ${newOr('part')} rp-group" id="${id}"><header class="rp-head">${symbol}<div class="rp-title"><p class="rp-crumbs">A part of this report</p><h2>${title}</h2><p class="rp-sub">${words}</p></div></header></section>`;

    const cover = () => {
      const c = M.counts || {}, Ts = M.totals.selected || {}, TC = Ch.totals && Ch.totals.selected;
      const rankBy = [catOn('population') ? 'by hands' : '', catOn('trade') ? 'by loads traded' : ''].filter(Boolean).join(' and ');
      const counts = [['nation', 'nation', 'nations'], ['province', 'province', 'provinces'], ['settlement', 'settlement', 'settlements'], ['landmark', 'landmark', 'landmarks']].map(([k, one, more]) => `<div class="rp-ct">${RC.symbol(k, 22)}<b>${num(c[k] || 0)}</b><span>${many(c[k] || 0, one, more)}</span></div>`).join('') + `<div class="rp-ct">${RC.symbol('totals', 22)}<b>${num(Ts.hands || 0)}</b><span>hands, ${num(Ts.atWork || 0)} at work</span></div>`;
      const howto = `<div class="rp-howto"><h2 class="rp-h3">How to read this report</h2><div class="rp-cols"><div>`
        + `<div class="rp-ringline"><div class="rp-mini">${RC.ring(0.82, 'A ring', 'the share of a need met', 'short', false).html}</div><p>A ring is the share of a need that is met: full, with a tick, where all of it is met; dashed where none is needed. The ring of hands is the share of the hands at work: hands without work are no shortage.</p></div>`
        + `<p class="rc-key">${[['own', 'solid: its own making, or kept'], ['inn', 'hatched rising: from others'], ['out', 'hatched falling: sent away'], ['spare', 'dotted: no taker']].map(([k, t]) => `<span>${RC.swatch(k)}${t}</span>`).join('')}<span>${RC.tickSwatch('short', 'short')}cross-hatched: short</span><span>${RC.tickSwatch('little', 'little')}dashed: a little unmet</span></p>`
        + '<p>Bars are drawn to scale, in loads a season. Where 0.05 loads or more of a need are unmet, a tick at the end of the need marks it: solid where it is short, dashed where a little is unmet, however small the gap looks.</p></div><div>'
        // (V016: a report made without the symbols of buildings and chains (meta.symbols false) says so, and how its chains then
        // read: each step an empty box with its name and its figure under it; the kinds' small symbols stay)
        // (B29b's review, PF5: the words on the chains, their flowcharts and the boxes at their ends, only where the report gives a
        // place's chains (Production chains ticked, in every detail): a summary, or a report without them, draws no chain to read so)
        + `<p>${RC.symbol('settlement')} A small symbol beside a name says what kind of entry it is; the name always stands beside it. ${meta.symbols !== false ? 'A building’s symbol shows its kind of building as its people build it, at its level.' : 'This report is made without the symbols of buildings and chains: each building is named in words alone.'}${catOn('chains') && M.sections.some(s => s.kind === 'settlement' && s.charts && (s.charts.chains || []).length) ? ' A chain is drawn as a flowchart of what the place does of it: each good it wins, takes, makes or has and each work that stands there, ' + (meta.symbols !== false ? 'as its people build them, with its main figure under it' : 'an empty box with its name and its main figure under it') + '; a dashed arrow where a good is won from the land, a plain one from work to work, a filled head where the good is had at the end, and where its goods flow on to a new line, an arrow from the end of one line to the start of the next. Where each good comes from and goes is in the boxes at its ends and in its table.' : ''}</p>`
        // (V020: the chains' ends in a clause of the sentence above, not a paragraph of their own: the cover's How-to is kept whole in
        // print, and on Letter it had 4 px to spare before them (measured in Edge's print emulation, 8 November 2026); so worded, the
        // How-to keeps its lines on A4 and Letter, with the symbols and without them. Their words name the boxes; the help of the
        // Production chains tick box says what each holds)
        + `<p>Each chart has its figures beside it. The exact figures behind a chart are in a table under it, behind <i>Exact figures</i>: open it on screen to read them. ${figsOn ? 'This report prints those tables too.' : 'In print those tables are left out unless they are chosen when the report is made; this report leaves them out.'} Figures are rounded, so parts may not add up to their whole exactly.</p>`
        + '<p>Charts that compare entries by hands or by trade have no table: each entry’s figures are on its own sheet, and the entries past a chart’s first rows (“and so many more”) are in the contents.</p>'
        // (the rank badges said by what the report ranks: by hands with Hands ticked, by loads traded with Trade ticked, and not at all
        // without either: the review of B29, V016-F2)
        + `<p>↯ taken by plunder, ⚖ by tribute: said in words beside the partner too.${rankBy ? ` Rank badges say where an entry stands among those of its kind in this report, ${rankBy}; there is no rank among fewer than two.` : ''}</p>`
        + (M.mode && M.mode.omitExcluded ? `<p><i>${esc(RC.OUTSIDE)}</i>: what the places in this report trade with entries left out of it, summed by good; nothing names or counts them. <i>${esc(RC.UNNAMED)}</i>: places that are in this report, though their nation is not.</p>` : '<p>An entry left out of this report is named in plain words, without a link, where another mentions it.</p>')
        + '</div></div></div>';
      return `<section class="rp-sheet rp-cover" id="rp-cover" aria-label="Cover"><p class="rp-brand">Mapster</p><h1>${esc(meta.title || 'A map')}</h1><p class="rp-made">Politics and economy${meta.made ? ', as on ' + esc(meta.made) : ''}</p><p class="rp-scope">${esc(P.scope)} Figures of goods are loads a season, as the trade reckons them; reserves are ideals and room, never a stock.</p><div class="rp-counts">${counts}</div>`
        + (TC ? part('The season at a glance', chart(RC.season(TC.season, o)), 'of every place in this report', '', true) : '') + howto + '</section>';
    };
    const overview = () => {
      const c = M.counts || {}, TC = Ch.totals && Ch.totals.selected;
      const sub = [['nation', 'nation', 'nations'], ['province', 'province', 'provinces'], ['settlement', 'settlement', 'settlements'], ['landmark', 'landmark', 'landmarks']].map(([k, one, more]) => `${num(c[k] || 0)} ${many(c[k] || 0, one, more)}`).join(' · ') + ` · ${num((M.totals.selected || {}).hands || 0)} hands`;
      const natProv = T.nations.map(n => { const s = sec('nation', n.id); if (!s) return ''; const h = handsOf(s);
        return `<div class="rp-np"><h4>${RC.symbol('nation')} ${named(s)}${h != null ? ` <small>${num(h)} hands</small>` : ''}</h4>${n.provinces.length ? provincesBy(n.provinces, s) : noProvinces(s) ? '<p class="rp-hint">It has no provinces.</p>' : '<p class="rp-hint">No province of it is in this report.</p>'}</div>`; }).join('')
        + T.groups.filter(g => g.provinces.length).map(g => `<div class="rp-np"><h4>${RC.symbol('nation')} ${groupTitle(g)}</h4><p>${g.provinces.map(p => sec('province', p.id)).filter(Boolean).map(named).join(', ')}</p></div>`).join('');
      const routes = Ch.routes ? chart(RC.routes(Ch.routes, Object.assign({ max: 10 }, o))) || '<p class="rp-hint">No goods pass between the nations of this report this season.</p>' : '';
      return `<section class="rp-sheet ${newOr('part')}" id="rp-overview" aria-label="Overview">${headOf({ heading: 'Overview' }, ring({ kind: 'overview' }), 'The whole report', [sub])}`
        + `<div class="rp-cols">${part('Nations by hands', chart(RC.compare(RC.fromRanks(M, 'nation', 'hands'), Object.assign({ what: 'hands' }, o)), { noTable: true }), 'each its share')}${part('Nations by trade', chart(RC.compare(RC.fromRanks(M, 'nation', 'trade'), Object.assign({ what: 'loads traded' }, o)), { noTable: true }), 'loads a season traded')}</div>`
        + part('Each nation and its provinces', natProv, 'by hands, each province its share of its nation’s', 'rp-flow')
        + part('The main trade routes between nations', routes, 'loads a season, from nation to nation, the most first', 'rp-flow')
        + part('The largest places', chart(RC.compare(RC.fromRanks(M, 'settlement', 'hands'), Object.assign({ what: 'hands', max: 8 }, o)), { noTable: true }), 'by hands, each its share of all the report’s')
        + (TC ? part('Goods of the report', chart(RC.goods(TC.goods, Object.assign({ of: 'report', parts: M.totals.selected || null }, o))), 'loads a season', 'rp-flow') : '')
        + '</section>';
    };
    const contents = () => {
      const item = (kind, s, inner) => `<li><span class="rp-ci">${RC.symbol(kind)}${named(s)}</span>${inner ? `<ol>${inner}</ol>` : ''}</li>`;
      const places = ids => ids.map(id => sec('settlement', id)).filter(Boolean).map(s => item('settlement', s)).join('');
      const provs = list => list.map(p => { const s = sec('province', p.id); return s ? item('province', s, places(p.places)) : ''; }).join('');
      const nat = T.nations.map(n => { const s = sec('nation', n.id); return s ? item('nation', s, provs(n.provinces) + places(n.places)) : ''; }).join('');
      const grp = T.groups.map((g, i) => `<li><span class="rp-ci">${RC.symbol(g.of === null ? 'settlement' : 'nation')}<a href="#rp-group-${i + 1}">${groupTitle(g)}</a></span><ol>${provs(g.provinces)}${places(g.places)}</ol></li>`).join('');
      const marks = T.marks.length ? `<li><span class="rp-ci">${RC.symbol('landmark')}<a href="#rp-landmarks">Landmarks</a></span><ol>${T.marks.map(id => sec('landmark', id)).filter(Boolean).map(s => item('landmark', s)).join('')}</ol></li>` : '';
      return `<nav class="rp-sheet ${newOr('part')} rp-contents" id="rp-contents" aria-label="Contents"><h2>Contents</h2><ol class="rp-tree"><li><span class="rp-ci">${RC.symbol('overview')}<a href="#rp-overview">Overview</a></span></li>${nat}${grp}${marks}<li><span class="rp-ci">${RC.symbol('totals')}<a href="#totals">Totals</a></span></li></ol><p class="rp-hint">In print the contents have no page numbers: browsers cannot yet print a page number beside each entry. The pages themselves are numbered at their foot.${reduced ? ' This report is printed in reduced detail: each place’s sheet runs on under the one before where more than a third of the page is left, and starts a new page where a third or less is left; its parts stand closer, and nothing of it is left out.' : ''}</p></nav>`;
    };
    // (the totals' sheet, drawn since V013: of the entries in this report, their places, hands and at work as the model counts them
    // and the season, the goods and the working hands of charts.totals.selected; of the whole territory where it was asked for, the
    // same of charts.totals.territory (entries left out included), or why it is not given (never with complete omission); with
    // complete omission, partners outside report scope: the one sum (outsideScope), each side by good, each flow counted once,
    // naming and counting none (ReportCharts.outside). A model with no charts of its totals (no trade) keeps the plain page's words,
    // its partners outside report scope the one sum)
    const totalsSheet = () => {
      const Ts = M.totals.selected || null, Tt = M.totals.territory || null, TC = Ch.totals && Ch.totals.selected, TT = Ch.totals && Ch.totals.territory;
      const hidden = !!(M.mode && M.mode.omitExcluded), up = t => t.charAt(0).toUpperCase() + t.slice(1);
      const open = `<section id="totals" class="rp-sheet ${newOr('part')} entry totals">${headOf({ heading: 'Totals' }, ring({ kind: 'totals' }), 'The whole report', [TC ? 'Of the entries in this report' + (Tt && !Tt.disabled && TT ? ', and of the whole territory' : '') : ''])}`;
      if (!TC || !Ts) {
        const X = outsideScope(M.sections), sum = {};
        for (const side of ['from', 'to']) for (const g in X[side].goods) sum[g] = (sum[g] || 0) + X[side].goods[g];
        const gs = Object.keys(sum).filter(g => sum[g] >= 0.005);
        const outPart = hidden && gs.length ? `<h3>${esc(OUTSIDE)}</h3><p class="note">What the places in this report have from and send to entries omitted completely, summed by good, each flow counted once.</p><table><thead><tr><th scope="col">Good</th><th scope="col">Loads a season</th></tr></thead><tbody>${gs.map(g => `<tr><td>${P.good(g)}</td><td>${num(sum[g])}</td></tr>`).join('')}</tbody></table>` : '';
        // (V014: each of the plain page's tables named by the heading or the note before it (aria-label), as the drawn tables are by
        // their captions; what is shown the same)
        const named0 = h => { let last = ''; return h.replace(/<h3>([\s\S]*?)<\/h3>|<p class="note">([\s\S]*?)<\/p>|<table([^>]*)>/g, (m, h3, note, at) => { if (h3 == null && note == null) return last ? `<table${at} aria-label="${last.replace(/"/g, '&quot;')}">` : m; last = (h3 != null ? h3 : note).replace(/<[^>]+>/g, '').trim(); return m; }); };
        return `${open}<div class="rp-plain">${wrapTables(named0(P.tot.filter(h => !h.startsWith('<h3>' + esc(OUTSIDE) + '</h3>')).join('') + outPart))}</div></section>`;
      }
      const counted = (X, of) => `<p class="rp-pop">${num(X.places)} ${many(X.places, 'place', 'places')}, ${num(X.hands)} hands, ${num(X.atWork)} at work: counted of ${of}.</p>`;
      const sel = part('Of the entries in this report', counted(Ts, 'the entries in this report') + chart(RC.season(TC.season, o)), 'as the trade has it')
        + part('Their goods', chart(RC.goods(TC.goods, Object.assign({ of: 'report', parts: Ts }, o))), 'loads a season', 'rp-flow')
        + part('Their working hands', chart(RC.hands(TC.hands, Object.assign({ many: true }, o))));
      // (Q14, a small rule taken as drawn: a whole territory that adds nothing, its places, hands and at work and its charts the
      // entries' own, is said in a line with its figures, not drawn a second time; one that differs is drawn as its own)
      const same = !!(Tt && !Tt.disabled && TT && Tt.places === Ts.places && Tt.hands === Ts.hands && Tt.atWork === Ts.atWork && JSON.stringify(TT) === JSON.stringify(TC));
      const ter = !Tt ? '' : Tt.disabled ? part('Of the whole territory', `<p class="rp-hint">${esc(up(String(Tt.disabled)))}.</p>`) : !TT ? '' :
        same ? part('Of the whole territory', `<p class="rp-hint">The whole territory adds nothing to this report: every place of it is among the entries above, so its figures are theirs (${num(Tt.places)} ${many(Tt.places, 'place', 'places')}, ${num(Tt.hands)} hands).</p>`) :
        part('Of the whole territory', '<p class="rp-hint">Including entries left out of this report.</p>' + counted(Tt, 'the whole territory') + chart(RC.season(TT.season, o)), 'as the trade has it')
        + part('Its goods', chart(RC.goods(TT.goods, Object.assign({ of: 'territory', parts: Tt }, o))), 'loads a season', 'rp-flow')
        + part('Its working hands', chart(RC.hands(TT.hands, Object.assign({ many: true }, o))));
      const X = hidden ? RC.outside(M.sections, Object.assign({ report: { outsideScope } }, o)) : null;
      const out = !hidden ? '' : X && !X.empty ? part(up(OUTSIDE), pChart(X) + '<p class="rp-hint">What the places in this report have from and send to entries omitted completely, summed by good, each flow counted once: nothing names or counts those entries.</p>', 'loads a season, by good', 'rp-flow')
        : part(up(OUTSIDE), '<p class="rp-hint">Nothing passes between the places in this report and entries omitted completely this season.</p>');
      return open + sel + ter + out + '</section>';
    };
    // (the entries in the order of the hierarchy; any the hierarchy would not place, after them, so that none is lost)
    const entries = [], placed = new Set(), put = (s, html) => { placed.add(s.kind + '-' + s.id); entries.push(html); };
    const placeAll = ids => { for (const id of ids) { const s = sec('settlement', id); if (s) put(s, placeSheet(s)); } };
    const provAll = list => { for (const p of list) { const q = sec('province', p.id); if (q) put(q, provinceSheet(q, p)); placeAll(p.places); } };
    if (M.sections.length) {
      for (const n of T.nations) { const s = sec('nation', n.id); if (!s) continue; put(s, nationSheet(s, n)); provAll(n.provinces); placeAll(n.places); }
      T.groups.forEach((g, i) => { entries.push(banner(`rp-group-${i + 1}`, ring({ kind: g.of === null ? 'settlement' : 'nation' }), groupTitle(g), groupWords(g))); afterBanner = true; provAll(g.provinces); placeAll(g.places); afterBanner = false; });
      for (const s of M.sections) if (!placed.has(s.kind + '-' + s.id) && s.kind !== 'landmark') put(s, s.kind === 'nation' ? nationSheet(s, null) : s.kind === 'province' ? provinceSheet(s, null) : placeSheet(s));
      const marks = T.marks.map(id => sec('landmark', id)).filter(Boolean).concat(M.sections.filter(s => s.kind === 'landmark' && !T.marks.includes(s.id)));
      if (marks.length) { entries.push(banner('rp-landmarks', ring({ kind: 'landmark' }), 'Landmarks', 'The landmarks of this report, in a part of their own, as they need not lie in a nation; each is also named under the province or nation it lies in, where that has a sheet here. A landmark has no economy.')); afterBanner = true; for (const s of marks) put(s, markSheet(s)); afterBanner = false; }
      entries.push(totalsSheet());
    }
    // (V012: the symbols the sheets use, each drawn once, before the sheets: a container that takes no room and is never hidden)
    const content = cover() + (M.sections.length ? overview() + contents() + entries.join('') : `<section class="rp-sheet ${newOr('part')}"><p>Nothing is in this report.</p></section>`);
    // (V014: the Print or save as PDF button, small, at the top of the page and hidden in print; its one handler opens the browser's print
    // dialog, the only script of the page, which reads and prints the same without it (Ctrl+P). The page in British English (V002's
    // study); in black and white (meta.ink 'mono') its root takes the page's own black-and-white inks, on light paper on any screen)
    const tools = '<div class="rp-tools"><button type="button" class="rp-print" onclick="window.print()" title="Opens the browser’s print dialog, to print this report or save it as a PDF; Ctrl+P does the same">Print or save as PDF</button></div>';
    return `<!doctype html>\n<html lang="en-GB"${mono ? ' class="rc-mono rc-light"' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc((meta.title || 'A map') + ' — politics and economy')}</title><style>${RC.css(meta.glyphs ? { glyphs: meta.glyphs } : undefined)}\n${PAGE_CSS}${paper ? `@page{size:${paper}}\n` : ''}</style></head><body class="rp">${GS ? GS.defs() : ''}<main class="rp-doc${reduced ? ' rp-reduced' : ''}">`
      + tools + content
      + '</main></body></html>\n';
  }
  return { TYPES, CATS, SUMMARY, OUTSIDE, CHAIN_DEF: copy(CHAIN_DEF), ledgerKit, model, html, esc, partyOf, outsideScope, CARDS_PAGE, REDUCED_AT };
})();
