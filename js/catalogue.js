'use strict';
// The catalogue of buildings: every construction family there is or is planned, 59 of them, each with an identity
// that does not change, the kinds of settlement that may have it and how high each may build it (its cap), what it
// is called at each level where nothing else is said, what it rests on, and which of today's buildings belong to it.
// A family is not a building: a place has buildings (a key, a level, how many: see Economy), the catalogue says what
// those can be. Being in the catalogue builds nothing: only the families that have a building today are in use
// (built), all others are planned and stand nowhere until the part of the trade they belong to is made.
// The one rule every part of the app asks here: a building stands no higher than the stage of its place, and no
// higher than its kind of place may build that family (attainable). A village has fields, but no estate; a city has
// a wall, but not a fortress's.
const Catalogue = (() => {
  // The kinds of settlement, in the order the caps are written in below. Ruins have no building of any family.
  const KINDS = ['village', 'town', 'city', 'farm', 'harbor', 'mine', 'quarry', 'forester', 'fortress', 'tower', 'temple', 'ruins'];
  // The groups, by the letter an identity begins with.
  const GROUPS = { H: 'Housing and hospitality', F: 'Food and farming', R: 'Materials, extraction and fuel', M: 'Manufacture and repair', C: 'Civic, trade and institutions', U: 'Utilities', D: 'Defence and military' };
  const ADV = ['primitive', 'civilized', 'advanced'];
  // The eleven goods of the overview (as Economy.ORDER has them: validate compares), what a building can be made of,
  // and what a site can be asked for: a sort of land within reach (as Economy.SORTS names it), a shore a ship can
  // lie at, or a source of water.
  const GOODS = ['food', 'timber', 'stone', 'ore', 'wool', 'iron', 'cloth', 'tools', 'arms', 'wares', 'engines'];
  const MATERIALS = ['timber', 'stone', 'cloth', 'earth'];
  const SITES = { soil: 'fert', pasture: 'graze', fishing: 'fish', woods: 'wood', game: 'game', rock: 'rock', lode: 'lode', shore: null, water: null };

  // The families. Each: its identity; its key (the word it goes by in a list of buildings and in the code: for a
  // family that has a building today, that building's key); its name; its caps, one digit for each kind in the order
  // of KINDS without the ruins (0: the kind has no such building; household forms inside its shelter apart); what it
  // is called at levels 1 to 5 where nothing else is said (the names a people gives it come with their own lists);
  // and what it rests on:
  //   uses: the goods it uses up, at work or in its upkeep (the main ones);
  //   needs: the families it rests on, for what it works up or for a service ("A/B": one of them will do). Whether
  //   that stands in the same place, is a household form or is reached nearby is for each chain to say;
  //   site: what the place must have;
  //   adv: from which advancement a people has it at all (primitive where nothing is said);
  //   form: what it is mainly built of at levels 1 to 5, where that is laid down (a people may build otherwise).
  // These five say what a family is to rest on once its part of the trade is made: they are read off the design,
  // and nothing reckons with them yet. What today's buildings are charged is laid down in the trade (Economy.BEARS
  // and the recipes), and the two differ: a barracks bears a fortress's arms and tools and a guardroom a tower's
  // arms, a town's walls bear its arms beside its stone, a herding farm's pasture its tools; and no primitive
  // people's capital has a court, though the catalogue has a headman's seat for it. The part of the trade that
  // makes a family's upkeep its own settles each of these then.
  const DEF = [
    ['H01', 'homes', 'Civilian housing', '34504433201', 'Shelter cluster|Cottage row|Residential quarter|Established district|Great residential district', { uses: 'timber', needs: 'U01 F08 U03' }],
    ['H02', 'farmhouse', 'Farm dwelling', '20050000001', 'Crofter’s hut|Farm cottage|Farmhouse|Estate hall|Manor house', { uses: 'timber', needs: 'U01 F08 U03' }],
    ['H03', 'barracks', 'Military accommodation', '03402211521', 'Tent lines|Troop huts|Barracks|Garrison barracks|Barracks complex', { uses: 'cloth timber stone', needs: 'U01 F08 U03', form: 'cloth timber timber stone stone' }],
    ['H04', 'guardroom', 'Watch accommodation', '13402211452', 'Sentry shelter|Guard hut|Guardroom|Watch chambers|Watch residence', { uses: 'timber stone', needs: 'U01 F08 U03' }],
    ['H05', 'cells', 'Religious accommodation', '01201000105', 'Pilgrim shelters|Novice dormitory|Cloister cells|Chapter lodging|Monastic lodging complex', { uses: 'timber stone', needs: 'U01 F08 C03' }],
    ['H06', 'tavern', 'Hospitality', '34514322215', 'Guest shelter|Alehouse|Tavern|Coaching inn|Great hostelry', { uses: 'food timber wares', needs: 'U01 F08' }],

    ['F01', 'fields', 'Fields and gardens', '30050000002', 'Garden plots|Croft fields|Farm fields|Estate fields|Great cultivated estate', { uses: 'tools', site: 'soil' }],
    ['F02', 'pasture', 'Grazing', '30050000001', 'Grazing patch|Herd pasture|Managed pasture|Breeding pastures|Great pastoral estate', { needs: 'U01', site: 'pasture' }],
    ['F03', 'wharf', 'Fishing', '33405000000', 'Fish weirs|Net landing|Fishing wharf|Fishing quay|Fisheries complex', { uses: 'timber cloth tools', site: 'fishing' }],
    ['F04', 'lodge', 'Hunting', '10010004000', 'Hunter’s shelter|Trapper’s hut|Hunter’s lodge|Hunting hall|Great game lodge', { uses: 'tools', site: 'game' }],
    ['F05', 'granary', 'Grain and dry-food storage', '34553222524', 'Grain bins|Grain store|Granary|Estate granary|Reserve granary complex', { uses: 'timber', form: 'timber timber timber stone stone' }],
    ['F06', 'mill', 'Milling', '35542111213', 'Hand quern|Milling shed|Grain mill|Millhouse|Milling complex', { uses: 'tools', needs: 'F01' }],
    ['F07', 'bakery', 'Baking', '34533222414', 'Bread hearth|Oven shed|Bakehouse|Communal bakery|Great bakery', { uses: 'timber', needs: 'F06 U01' }],
    ['F08', 'kitchen', 'Cooking', '34534333525', 'Fire pit|Sheltered hearth|Cookhouse|Communal kitchen|Great kitchen complex', { uses: 'food timber', needs: 'U01' }],
    ['F09', 'smokehouse', 'Preservation', '34545223423', 'Drying racks|Smoke shed|Smokehouse and cool store|Provision house|Reserve provision complex', { uses: 'timber', needs: 'F01/F02/F03/F04' }],
    ['F10', 'barn', 'Barns and livestock shelter', '31151111212', 'Livestock pen|Byre|Barn|Estate barns|Livestock court', { uses: 'timber', needs: 'F02' }],
    ['F11', 'dairy', 'Dairy', '33451000103', 'Milk shed|Dairy hut|Dairy|Cheese house|Dairy complex', { needs: 'F02 U01' }],

    ['R01', 'forestry', 'Forestry', '32211105001', 'Woodcutter’s shelter|Logging camp|Foresters’ lodge|Managed timber camp|Forest works', { uses: 'tools', site: 'woods' }],
    ['R02', 'sawmill', 'Sawmill', '33423215202', 'Saw pit|Saw shed|Sawmill|Powered sawmill|Timber mill complex', { uses: 'timber tools', needs: 'R01' }],
    ['R03', 'timberyard', 'Timber seasoning and storage', '34425335312', 'Log stack|Timber racks|Timber yard|Seasoning sheds|Great timber depot', { uses: 'timber', needs: 'R01' }],
    ['R04', 'charcoal', 'Charcoal', '34412415201', 'Charcoal mound|Charcoal clamp|Charcoal pit|Charcoal kilns|Charcoal works', { uses: 'timber', needs: 'R01' }],
    ['R05', 'quarrypit', 'Quarry', '22200350000', 'Stone gathering pit|Stone pit|Quarry|Benched quarry|Great quarry', { uses: 'tools timber', site: 'rock' }],
    ['R06', 'masonry', 'Masonry and stone dressing', '24512350313', 'Dressing bench|Mason’s shed|Mason’s yard|Stone works|Great masonry works', { uses: 'stone tools', needs: 'R05' }],
    ['R07', 'limekiln', 'Lime and mortar', '13401250201', 'Lime-burning pit|Lime kiln|Lime yard|Kiln battery|Mortar works', { uses: 'stone timber', needs: 'R05' }],
    ['R08', 'mineshaft', 'Mining', '00000500000', 'Ore diggings|Shallow mine|Mineshaft|Deep workings|Great mining complex', { uses: 'tools timber', site: 'lode' }],
    ['R09', 'oreyard', 'Ore preparation and storage', '34504510000', 'Sorting heap|Ore shed|Ore preparation yard|Crushing and washing works|Ore preparation complex', { uses: 'ore tools', needs: 'R08' }],
    ['R10', 'bloomery', 'Smelting', '34500500000', 'Smelting hearth|Bloom pit|Bloomery|Furnace hall|Great smelting works', { uses: 'ore timber', needs: 'R08 R04' }],

    ['M01', 'spinning', 'Fibre preparation and spinning', '34533001103', 'Spinning corner|Wool shed|Spinning house|Spinning hall|Fibre preparation works', { uses: 'wool', needs: 'F02/F04', adv: 'civilized' }],
    ['M02', 'tannery', 'Tannery and leatherwork', '24423002101', 'Hide racks|Curing shed|Tannery|Leather yard|Leatherworks', { uses: 'wool', needs: 'F02/F04 U01' }],
    ['M03', 'looms', 'Weaving', '34523001103', 'Household loom|Weaving hut|Loom house|Weaving hall|Textile works', { uses: 'wool', needs: 'F02/F04', adv: 'civilized' }],
    ['M04', 'smithy', 'Tool smithing', '34513422311', 'Smith’s hearth|Smith’s shed|Smithy|Forge hall|Toolmaking works', { uses: 'iron timber', needs: 'R10' }],
    ['M05', 'armoury', 'Arms manufacture', '04501400401', 'Weapon bench|Weapon smith’s shed|Armoury workshop|Arms forge|Arms manufactory', { uses: 'iron', needs: 'R10' }],
    ['M06', 'workshops', 'Fine crafts', '24514222115', 'Craft bench|Craft hut|Workshops|Artisan court|Fine-wares manufactory', { uses: 'cloth iron', needs: 'M03 R10', adv: 'civilized' }],
    ['M07', 'engineworks', 'Engine manufacture', '04503222301', 'Mechanism bench|Assembly shed|Engine workshop|Engine hall|Engine works', { uses: 'iron tools', needs: 'R10 M04', adv: 'advanced' }],
    ['M08', 'repairs', 'Repair workshops', '34525444522', 'Mending bench|Repair shed|Repair shop|Service yard|Repair works', { uses: 'tools iron', needs: 'M04' }],
    ['M09', 'tailoring', 'Tailoring and canvas', '34525212314', 'Sewing corner|Tailor’s hut|Tailor’s shop|Clothing hall|Clothing and canvas works', { uses: 'cloth', needs: 'M03', adv: 'civilized' }],
    ['M10', 'dyeworks', 'Dyeing and finishing', '24514000003', 'Dye pots|Dye shed|Dye house|Dye yard|Dye and finishing works', { uses: 'cloth', needs: 'M03 U01', adv: 'civilized' }],

    ['C01', 'market', 'Market', '24504211102', 'Exchange ground|Market stalls|Market square|Market hall|Great exchange', { uses: 'wares' }],
    ['C02', 'court', 'Court and administration', '14502211314', 'Headman’s seat|Council room|Court hall|Administrative court|Grand chancery', { uses: 'wares' }],
    ['C03', 'sanctuary', 'Sanctuary', '23412111215', 'Sacred place|Shrine|Sanctuary|Temple hall|Great sanctuary', { uses: 'stone wares' }],
    ['C04', 'guild', 'Guild', '24502111102', 'Craft circle|Craft lodge|Guildhall|Guild court|Great guild house', { needs: 'R10/M03/M04/M05/M06/M07' }],
    ['C05', 'warehouse', 'General warehouse', '34535444423', 'Covered stockpile|Store shed|Warehouse|Storehouse court|Warehouse district', { uses: 'timber' }],
    ['C06', 'freight', 'Caravan and freight facilities', '24525444312', 'Loading ground|Cart shelter|Freight yard|Caravan court|Freight depot', { uses: 'food timber' }],
    ['C07', 'shipyard', 'Boat repair and shipbuilding', '13505000100', 'Boat beach|Boat shed|Boat yard|Shipyard|Great shipworks', { uses: 'timber cloth iron', site: 'shore' }],
    ['C08', 'archive', 'Records and learning', '24513221435', 'Record chest|Scribe’s room|Archive|Library and school|Great archive or college', {}],
    ['C09', 'infirmary', 'Healing', '24513322425', 'Healer’s shelter|Herbalist’s hut|Infirmary|Healing house|Hospital complex', { uses: 'cloth', needs: 'U01' }],

    ['U01', 'water', 'Drinking-water supply', '34534332534', 'Water point|Well|Wellhouse or cistern|Water-distribution works|Great waterworks', { site: 'water' }],
    ['U02', 'drains', 'Waste and drainage', '24524432424', 'Latrine trench|Covered latrines|Drainage yard|Maintained drains|Sanitation works', { uses: 'tools' }],
    ['U03', 'fuelstore', 'Fuel reserve', '34534534523', 'Firewood stack|Covered woodpile|Fuel shed|Fuel yard|Fuel depot', { uses: 'timber' }],
    ['U04', 'firewatch', 'Fire response', '24525434423', 'Water tubs|Fire equipment shed|Fire watch house|Fire brigade yard|Fire service complex', { uses: 'tools', needs: 'U01' }],

    ['D01', 'perimeter', 'Defensive perimeter', '34413322523', 'Defensive stakes|Timber stockade|Reinforced village wall|Stone curtain wall|Great fortified perimeter', { uses: 'timber stone', form: 'timber timber timber stone stone' }],
    ['D02', 'gate', 'Gates', '23413211523', 'Watched gap|Stockade gate|Gatehouse|Fortified gatehouse|Great gate complex', { uses: 'timber iron', needs: 'D01' }],
    ['D03', 'bastions', 'Fighting works and bastions', '13402211532', 'Fighting platform|Timber strongpoint|Defended ramparts|Wall towers|Bastion complex', { uses: 'timber stone', needs: 'D01' }],
    ['D04', 'lookout', 'Observation and signals', '23414212553', 'Watch post|Watch platform|Watchtower|Signal tower|Signal and lookout network', { uses: 'timber stone' }],
    ['D05', 'training', 'Training', '23402101512', 'Muster clearing|Drill yard|Training grounds|Exercise courts|Military academy and grounds', { uses: 'arms' }],
    ['D06', 'arsenal', 'Arsenal', '13403211522', 'Weapon chest|Weapon store|Arms store|Arsenal|Great arsenal', { uses: 'arms' }],
    ['D07', 'stables', 'Mount and pack-animal facilities', '13432221512', 'Tethering lines|Mount shelters|Stables|Remount yard|Mount-training complex', { uses: 'food' }],
    ['D08', 'command', 'Command', '13402101532', 'Command fire|Command tent|Command lodge|Garrison hall|Headquarters court', {}],
    ['D09', 'siegeworks', 'Siege engineering', '02402101500', 'Ladder bench|Field-engine shed|Siege yard|Siege workshop|Military engineering works', { uses: 'timber tools iron' }],
  ];
  // The buildings there are today (the keys of Economy.BUILDINGS), each with its family. Three keys are one
  // family, the perimeter: a town's and a city's walls, a village's and a harbour's palisade, a fortress's
  // ramparts. A tower's "ramparts" are its lookout, which is another family: so that one goes by the kind of place.
  const BUILT = {
    homes: 'H01', farmhouse: 'H02', barracks: 'H03', guardroom: 'H04', cells: 'H05', tavern: 'H06',
    fields: 'F01', pasture: 'F02', wharf: 'F03', lodge: 'F04', forestry: 'R01', charcoal: 'R04', quarrypit: 'R05', mineshaft: 'R08', bloomery: 'R10',
    looms: 'M03', smithy: 'M04', armoury: 'M05', workshops: 'M06', engineworks: 'M07',
    market: 'C01', court: 'C02', sanctuary: 'C03', guild: 'C04',
    walls: 'D01', palisade: 'D01', ramparts: { tower: 'D04', '': 'D01' },
    // (basic living, by hand: ticket T012)
    kitchen: 'F08', water: 'U01', fuelstore: 'U03',
    // (the grain chain, by hand: ticket T013)
    granary: 'F05', mill: 'F06', bakery: 'F07',
    // (preserving, by hand: ticket T014)
    smokehouse: 'F09',
    // (the dairy and the barn, by hand: ticket T015)
    dairy: 'F11', barn: 'F10',
    // (the sawmill and the timber yard, by hand: ticket T016)
    sawmill: 'R02', timberyard: 'R03',
    // (the mason's yard and the lime kiln, by hand: ticket T017)
    masonry: 'R06', limekiln: 'R07',
    // (the ore yard, by hand: ticket T018)
    oreyard: 'R09',
    // (spinning, tailoring and dyeing, by hand: ticket T019)
    spinning: 'M01', tailoring: 'M09', dyeworks: 'M10',
    // (the tannery, by hand: ticket T020)
    tannery: 'M02',
    // (the repair shop, by hand: ticket T021)
    repairs: 'M08',
    // (a gate, fighting works and a lookout, by hand: ticket T025)
    gate: 'D02', bastions: 'D03', lookout: 'D04',
    // (training grounds, an arsenal, stables, a command and siege engineering, by hand: ticket T026)
    training: 'D05', arsenal: 'D06', stables: 'D07', command: 'D08', siegeworks: 'D09',
    // (a warehouse and a freight yard, by hand: ticket T027)
    warehouse: 'C05', freight: 'C06',
    // (a shipyard, by hand, at a harbour: ticket T028)
    shipyard: 'C07',
    // (institutions and public services, by hand: ticket T029; cells and a sanctuary were H05 and C03 already)
    archive: 'C08', infirmary: 'C09', drains: 'U02', firewatch: 'U04',
  };

  // The catalogue made of a list of definitions and the buildings of today: the families (list, byId, byKey) and
  // what is wrong with the list (problems: empty when all is well). A second family of an identity or key that is
  // taken already is left out and said.
  function make(def, built) {
    const list = [], byId = {}, byKey = {}, problems = [], words = s => (typeof s === 'string' && s.trim() ? s.trim().split(/\s+/) : []);
    def.forEach((d, at) => {
      const [id, key, name, caps, ladder, more] = Array.isArray(d) ? d : [], m = more || {}, who = id || 'entry ' + at;
      if (typeof id !== 'string' || !/^[HFRMCUD]\d\d$/.test(id)) { problems.push(`${who}: not an identity (a letter of ${Object.keys(GROUPS).join('')} and two digits)`); return; }
      if (byId[id]) { problems.push(`${id}: the identity is there twice`); return; }
      if (typeof key !== 'string' || !/^[a-z]+$/.test(key)) { problems.push(`${id}: its key must be one lower-case word`); return; }
      if (byKey[key]) { problems.push(`${id}: the key ${key} is ${byKey[key].id}'s already`); return; }
      // (what it rests on is said in five words and as text: a slip in one of them would lose it without a word)
      for (const k in m) { if (!['uses', 'needs', 'site', 'adv', 'form'].includes(k)) problems.push(`${id}: "${k}" is no part of an entry`); else if (typeof m[k] !== 'string') problems.push(`${id}: its ${k} must be written as text`); }
      const f = { id, key, name: String(name || ''), group: id[0], caps: {}, ladder: String(ladder || '').split('|'), uses: words(m.uses), needs: words(m.needs).map(n => n.split('/')), site: m.site || null, adv: m.adv || 'primitive',
        form: m.form ? words(m.form) : null, keys: [], built: false };
      if (!f.name) problems.push(`${id}: no name`);
      if (typeof caps !== 'string' || !/^[0-5]{11}$/.test(caps)) problems.push(`${id}: its caps must be eleven digits from 0 to 5, one for each kind`);
      KINDS.forEach((k, i) => { f.caps[k] = k === 'ruins' ? 0 : +(String(caps || '')[i]) || 0; });
      if (f.ladder.length !== 5 || f.ladder.some(n => !n.trim())) problems.push(`${id}: it must have a name for each of the five levels`);
      for (const g of f.uses) if (!GOODS.includes(g)) problems.push(`${id}: uses ${g}, which is no good of the trade`);
      if (f.site && !(f.site in SITES)) problems.push(`${id}: asks for a site "${f.site}" that is not known`);
      if (!ADV.includes(f.adv)) problems.push(`${id}: "${f.adv}" is no advancement`);
      if (f.form && (f.form.length !== 5 || f.form.some(x => !MATERIALS.includes(x)))) problems.push(`${id}: its form must name one of ${MATERIALS.join(', ')} for each of the five levels`);
      list.push(f); byId[id] = f; byKey[key] = f;
    });
    // (what a family rests on must be there, and must not come round to itself)
    for (const f of list) for (const one of f.needs) for (const n of one) {
      if (!byId[n]) problems.push(`${f.id}: rests on ${n}, which is not in the catalogue`);
      else if (n === f.id) problems.push(`${f.id}: rests on itself`);
    }
    const state = {}, round = f => {
      if (state[f.id] === 2) return false;
      if (state[f.id] === 1) return true;
      state[f.id] = 1;
      for (const one of f.needs) for (const n of one) if (byId[n] && n !== f.id && round(byId[n])) { problems.push(`${f.id}: what it rests on comes round to itself (by ${n})`); state[f.id] = 2; return false; }
      state[f.id] = 2;
      return false;
    };
    list.forEach(round);
    // (today's buildings: each of a family that is there; a family that has one is in use)
    const of = {};
    for (const k in built) {
      const v = built[k], ids = typeof v === 'string' ? { '': v } : v || {};
      of[k] = {};
      for (const cls in ids) {
        const f = byId[ids[cls]];
        if (!f) { problems.push(`the building ${k}: its family ${ids[cls]} is not in the catalogue`); continue; }
        if (cls && !KINDS.includes(cls)) { problems.push(`the building ${k}: "${cls}" is no kind of settlement`); continue; }
        of[k][cls] = f; f.built = true;
        if (!f.keys.includes(k)) f.keys.push(k);
      }
    }
    for (const k in of) if (byKey[k] && !Object.values(of[k]).includes(byKey[k])) problems.push(`the building ${k} has the key of ${byKey[k].id}, which is another family`);
    return { list, byId, byKey, of, problems };
  }
  const C = make(DEF, BUILT);

  // The family of a building in a kind of place: by the key of one of today's buildings, a family's own key or its
  // identity. Nothing where there is none.
  const own = (o, k) => (typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null);
  function family(k, cls) {
    const o = own(C.of, k);
    if (o) return own(o, cls) || o[''] || null;
    return own(C.byKey, k) || own(C.byId, k) || null;
  }
  // How high a kind of place may build it: 0 (it has none, or there is no such kind) to 5.
  function cap(k, cls) { const f = family(k, cls); return (f && own(f.caps, cls)) || 0; }
  const stageOf = s => Math.max(1, Math.min(5, Math.round(s) || 1));
  // The level it can stand at in a place of a kind and stage: the lower of the stage and the kind's cap. 0: never.
  function attainable(k, cls, stage) { const c = cap(k, cls); return c ? Math.min(c, stageOf(stage)) : 0; }
  // The same, with what holds it there: { level, cap, by: 'never' (its kind has none) | 'kind' (its kind builds it
  // no higher) | 'stage' (no building stands above the stage of its place) | null (it is at 5, the highest there is) }.
  function limit(k, cls, stage) {
    const c = cap(k, cls), s = stageOf(stage), level = c ? Math.min(c, s) : 0;
    return { level, cap: c, by: !c ? 'never' : level >= 5 ? null : c <= s ? 'kind' : 'stage' };
  }

  // What is wrong with the catalogue as it stands, and (given the app's Economy) where the two disagree: every
  // building of the trade has a family and every family's buildings exist; the goods and the kinds are the same;
  // no kind may or must have a building that its cap forbids; a craft is its people's from the advancement the
  // catalogue says. An empty list: all is well.
  function validate(E) {
    const bad = C.problems.slice();
    if (C.list.length !== 59) bad.push(`there are ${C.list.length} families, not 59`);
    for (const g in GROUPS) if (!C.list.some(f => f.group === g)) bad.push(`no family in the group ${g}`);
    for (const f of C.list) { if (f.caps.ruins) bad.push(`${f.id}: ruins have no buildings`); if (!KINDS.some(k => f.caps[k] > 0)) bad.push(`${f.id}: no kind of place may have it`); }
    if (!E) return bad;
    // (since P002 of the production chains, with the trade's switch fibres on, hides are a good of their own after wool)
    const goods0 = E.SW && E.SW.fibres ? GOODS.slice(0, GOODS.indexOf('wool') + 1).concat(['hides'], GOODS.slice(GOODS.indexOf('wool') + 1)) : GOODS;
    // (since P006, with the switch prepared on, gems after ore and dye after hides (after wool with fibres off))
    const goods = E.SW && E.SW.prepared ? (() => { const o = goods0.slice(); o.splice(o.indexOf('ore') + 1, 0, 'gems'); o.splice(o.indexOf(o.includes('hides') ? 'hides' : 'wool') + 1, 0, 'dyestuff'); return o; })() : goods0;
    if (E.ORDER.join() !== goods.join()) bad.push('the goods of the catalogue are not those of the trade');
    for (const k of Object.keys(E.POP)) if (!KINDS.includes(k)) bad.push(`the trade has a kind of place, ${k}, that the catalogue has not`);
    for (const k of KINDS) if (!E.POP[k]) bad.push(`the catalogue has a kind of place, ${k}, that the trade has not`);
    for (const k in E.BUILDINGS) if (!C.of[k]) bad.push(`the building ${k} has no family`);
    for (const k in C.of) if (!E.BUILDINGS[k]) bad.push(`the catalogue names a building, ${k}, that the trade has not`);
    for (const s of Object.values(SITES)) if (s && !E.SORTS.includes(s)) bad.push(`the catalogue asks for a sort of land, ${s}, that the trade has not`);
    // (what a kind must or may have today is never forbidden it by a cap of 0)
    for (const cls of KINDS) if (cls !== 'ruins') for (const level of ADV) for (const capital of [false, true]) {
      const L = E.lists(cls, level, capital);
      for (const m of L.must.concat(L.may)) if (!cap(m.k, cls)) bad.push(`${cls}: it has ${m.k} today, and the catalogue gives its kind none`);
    }
    // (a craft is its people's from the advancement the catalogue says; a later specialty of the same building, as engines
    // a repair shop services (T024), may come later, never earlier)
    // (since P006 a craft the trade has no recipe for with its switches as they are, dyed clothing with prepared off, is not asked)
    for (const g in E.SHOP_OF) {
      const f = family(E.SHOP_OF[g]), first = ADV.find(a => E.LEVEL[a].works[g]), own = E.GOOD_OF[E.SHOP_OF[g]] === g;
      if (f && first && (own ? first !== f.adv : ADV.indexOf(first) < ADV.indexOf(f.adv))) bad.push(`${f.id}: the trade has it from ${first} on, the catalogue from ${f.adv}`);
    }
    return bad;
  }

  return { KINDS, GROUPS, ADV, GOODS, MATERIALS, SITES, families: C.list, byId: C.byId, byKey: C.byKey, problems: C.problems, make, family, cap, attainable, limit, validate, DEF, BUILT };
})();
