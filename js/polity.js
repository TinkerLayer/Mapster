'use strict';
// Peoples and their politics. Every people (a culture in one alignment at one advancement: 12 x 3 x 3 = 108 of
// them) has, of its own:
//   an aptitude for every good: how adept it is at winning or making it (1: as anyone; dwarves dig ore as no one
//   else does and are poor ploughmen, wood elves the other way round);
//   a domestic policy: what it favours at home, what it wants more of than others do, and how it builds its land;
//   a foreign policy: how it deals with the nations around it.
// No two peoples have the same pair of policies. What a policy does is said here as a row of levers; the trade
// (Economy) and the app read them, and know nothing of the peoples otherwise.
const Polity = (() => {
  const GOODS = ['food', 'timber', 'stone', 'ore', 'wool', 'iron', 'cloth', 'tools', 'arms', 'wares', 'engines'];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // ----- aptitude -----
  // By culture (APT), and a little by alignment and advancement on top (the good tend their fields and looms and
  // are poor armourers, the evil the reverse; a tribe is at home with hides and timber, an empire with engines).
  // A domestic policy adds what its people have practised (see DOMESTIC: apt). All of it multiplies, and stays
  // within APT_RANGE.
  const APT = {
    heartland: { food: 1.35, timber: 1, stone: 0.85, ore: 0.8, wool: 1.1, iron: 0.9, cloth: 1.2, tools: 1.05, arms: 1, wares: 1, engines: 0.8 },
    sylvan: { food: 1.05, timber: 1.4, stone: 0.8, ore: 0.75, wool: 1.5, iron: 0.65, cloth: 1.25, tools: 0.85, arms: 0.9, wares: 1.25, engines: 0.6 },
    mountain: { food: 0.85, timber: 0.75, stone: 1.25, ore: 1.5, wool: 0.8, iron: 1.3, cloth: 0.7, tools: 1.2, arms: 1.2, wares: 1, engines: 1.1 },
    northern: { food: 0.9, timber: 1.2, stone: 0.8, ore: 1.05, wool: 1.3, iron: 1.1, cloth: 0.95, tools: 0.95, arms: 1.25, wares: 0.8, engines: 0.7 },
    desert: { food: 0.85, timber: 0.6, stone: 1.15, ore: 1.05, wool: 1.15, iron: 0.9, cloth: 1.3, tools: 0.9, arms: 1, wares: 1.4, engines: 0.9 },
    tropical: { food: 1.2, timber: 1.15, stone: 1.25, ore: 0.9, wool: 0.85, iron: 0.65, cloth: 1.1, tools: 0.8, arms: 0.9, wares: 1.35, engines: 0.7 },
    marsh: { food: 1.3, timber: 0.9, stone: 0.65, ore: 0.75, wool: 1.05, iron: 0.9, cloth: 1.25, tools: 0.95, arms: 0.85, wares: 1.15, engines: 1.2 },
    maritime: { food: 1.1, timber: 1.05, stone: 1, ore: 0.7, wool: 0.8, iron: 0.8, cloth: 1.25, tools: 1, arms: 0.9, wares: 1.45, engines: 1.1 },
    holy: { food: 1.2, timber: 0.95, stone: 1.25, ore: 0.8, wool: 1.1, iron: 0.8, cloth: 1.15, tools: 0.9, arms: 0.95, wares: 1.35, engines: 0.7 },
    dark: { food: 0.7, timber: 0.95, stone: 1.35, ore: 1.1, wool: 0.8, iron: 1, cloth: 1.1, tools: 0.95, arms: 1.05, wares: 1.3, engines: 0.85 },
    infernal: { food: 0.75, timber: 0.65, stone: 1.05, ore: 1.15, wool: 0.8, iron: 1.45, cloth: 0.75, tools: 1.15, arms: 1.3, wares: 1.05, engines: 1.15 },
    fungal: { food: 1.4, timber: 1.1, stone: 0.75, ore: 0.85, wool: 0.85, iron: 0.7, cloth: 1.2, tools: 0.95, arms: 0.8, wares: 1.35, engines: 0.95 },
  };
  const APT_ALIGN = { good: { food: 1.05, cloth: 1.05, wares: 1.05, arms: 0.9 }, neutral: {}, evil: { arms: 1.1, ore: 1.05, iron: 1.05, food: 0.95, wares: 0.95 } };
  const APT_ADV = { primitive: { wool: 1.1, timber: 1.05, stone: 0.95, tools: 0.95, wares: 0.9 }, civilized: {}, advanced: { engines: 1.1, tools: 1.05, wares: 1.05, wool: 0.95 } };
  const APT_RANGE = [0.55, 1.6];

  // ----- domestic policies -----
  // name: as it is said of a people ("a militarist people"); says: what it means, in a sentence.
  // want: how much more (or less) of a good its people want than others do; apt: what they have practised.
  // found: how soon the trade founds a thing for them (the shortage that founds a farm, foresters, a quarry, a
  //   mine, herders or a smelting village, times this: under 1 they found sooner).
  // road: what goes over a road counts this many times when the road is given its size (traders' roads are broad);
  //   roadMost: the biggest road they build; keep: how readily a road that carries little is given up (times
  //   ROADS.keep: under 1 they keep more roads).
  // guard: how many rungs further up the ladder they want a garrison than the danger asks; shield: how much more
  //   their garrisons keep plunderers off; worth: what a garrison's rung is worth to them (times PROSPECT.guard).
  // craft: how many more of their hands may be at a craft. first: whom they supply before their other places (by
  //   kind of place; 'capital').
  // sign: what a new map gives a nation of theirs before the trade founds the rest, each [what, how many]: 'tower'
  //   (a garrison where it is most dangerous), 'temple', 'harbor', 'farm', 'herd' (a farm of herders), 'forester',
  //   'quarry', 'village', 'spire' (a tall tower in a quiet place: an archive, an observatory), 'town' (its biggest
  //   town a stage bigger), 'capital' (its capital a stage bigger).
  // (reserve: how many seasons of what a place eats its people would like to have room for in store, as an ideal:
  // the design's section 1.9, ticket T013. Nothing is stored: T001 5.2)
  const RESERVE = { agrarian: 3, pastoral: 2, woodland: 2, delving: 3, artisan: 2, mercantile: 1, militarist: 4, devout: 3, seafaring: 2, courtly: 2, communal: 3, learned: 2 };
  const DOMESTIC = {
    agrarian: { name: 'agrarian', says: 'The plough comes first: they want full granaries, found farms sooner than others do and keep few forts.',
      want: { food: 1.15 }, apt: { food: 1.1 }, found: { farm: 0.7 }, road: 0.9, guard: -1, sign: [['farm', 1]] },
    pastoral: { name: 'pastoral', says: 'They live by their herds and flocks: wool, hides and cloth; scattered villages, and tracks rather than roads.',
      want: { wool: 1.2, cloth: 1.1 }, apt: { wool: 1.15 }, found: { herd: 0.5 }, road: 0.7, roadMost: 3, sign: [['herd', 1]] },
    woodland: { name: 'woodland', says: 'They live in and off the forest: foresters and hunters, timber and hides. They build in timber and make no great roads.',
      want: { timber: 1.25, stone: 0.6 }, apt: { timber: 1.1, wool: 1.05 }, found: { wood: 0.6 }, road: 0.5, roadMost: 3, sign: [['forester', 1]] },
    delving: { name: 'delving', says: 'They dig: a mine or a quarry wherever a lode or good rock lies, smelters beside them, and they build in stone.',
      want: { stone: 1.3, tools: 1.15, timber: 0.8 }, apt: { ore: 1.1, stone: 1.1 }, found: { dig: 0.6, stone: 0.6, smelt: 0.7 }, sign: [['quarry', 1]] },
    artisan: { name: 'artisan', says: 'Guilds and workshops: their places have room for more and bigger workshops than others’, and they want tools and fine wares.',
      want: { tools: 1.2, wares: 1.2 }, apt: { tools: 1.1, wares: 1.1, cloth: 1.05 }, craft: 1.2, sign: [['town', 1]] },
    mercantile: { name: 'mercantile', says: 'They live by exchange between their own towns: markets, broad well-kept roads, and a taste for fine wares and cloth.',
      want: { wares: 1.25, cloth: 1.15 }, apt: { wares: 1.05 }, road: 1.8, keep: 0.6, sign: [['town', 1]] },
    militarist: { name: 'militarist', says: 'Fortifications above all: many towers and forts, built a rung stronger than the danger asks and supplied sooner than it alone would have them; they want arms and stone.',
      want: { arms: 1.6, stone: 1.25 }, apt: { arms: 1.1 }, road: 1.2, guard: 1, shield: 1.5, worth: 2, first: ['tower', 'fortress'], sign: [['tower', 2]] },
    devout: { name: 'devout', says: 'Temples and shrines come first: they are supplied before the towns, and want fine wares and stone.',
      want: { wares: 1.2, stone: 1.2 }, apt: { wares: 1.05 }, first: ['temple'], sign: [['temple', 1]] },
    seafaring: { name: 'seafaring', says: 'Harbours and ships: fishing harbours and ports along their coast, sea lanes rather than roads, and a hunger for timber.',
      want: { timber: 1.2 }, apt: { food: 1.05 }, road: 0.8, sign: [['harbor', 2]] },
    courtly: { name: 'courtly', says: 'Everything for the capital and its court: a great capital, supplied before the towns, broad roads, and a court that wants fine wares and stone.',
      want: { wares: 1.4, stone: 1.2 }, road: 1.3, first: ['capital'], sign: [['capital', 1]] },
    communal: { name: 'communal', says: 'Self-reliant villages that hold their land in common: many villages, few wants, and little that is carried far.',
      want: { wares: 0.7, cloth: 0.9, arms: 0.9 }, apt: { food: 1.05 }, road: 0.7, keep: 1.5, sign: [['village', 1]] },
    learned: { name: 'learned', says: 'Lore, craft-secrets and artifice: a tall tower for their sages, and a want of tools and (where they build them) engines.',
      want: { tools: 1.15, engines: 1.5, wares: 1.1 }, apt: { engines: 1.15, tools: 1.05 }, craft: 1.1, sign: [['spire', 1]] },
  };
  for (const k in RESERVE) DOMESTIC[k].reserve = RESERVE[k];
  // ----- foreign policies -----
  // name: what a people of that policy are ("raiders"); says: what it means, in a sentence.
  // guard: how many rungs further up the ladder they want their garrisons; shield: how much better they keep
  //   plunderers off. What they are to another nation depends on that nation too: see tie and threat.
  const FOREIGN = {
    imperialists: { name: 'imperialists', says: 'They mean to rule their neighbours: a weaker neighbour owes them tribute, and their borders are heavily garrisoned.', guard: 1 },
    raiders: { name: 'raiders', says: 'They plunder their neighbours overland for food, timber, ore and hides, and buy nothing from those they rob.' },
    corsairs: { name: 'corsairs', says: 'They plunder foreign coasts from their harbours: what a place with a harbour wins from the land is not safe from them.' },
    traders: { name: 'traders', says: 'They live by exchange with other nations: what they have to spare goes abroad as readily as home, and further than anyone else’s.', guard: -1 },
    isolationists: { name: 'isolationists', says: 'They want neither war nor much exchange: across their border everything counts as twice as far.' },
    guardians: { name: 'guardians', says: 'They attack no one and hold their borders in strength; they trade as anyone does.', guard: 1, shield: 1.4 },
    confederates: { name: 'confederates', says: 'They seek leagues with neighbours of their own alignment: with those they share what they have to spare as with their own, and keep the peace.' },
    zealots: { name: 'zealots', says: 'Friends to those of their own alignment and sworn foes of the opposite one, with whom they do not trade.' },
    opportunists: { name: 'opportunists', says: 'They trade with the strong and raid the weak.' },
    tributaries: { name: 'tributaries', says: 'They shelter under their strongest neighbour: they send it tribute and are left in peace.', guard: -1 },
  };
  // What is taken by force, by whom: the share of what a place wins from the land that may be taken from it (take),
  // and how far, by the roads and the sea, those who take go for it (within). WEAKER: a nation counts as weaker
  // than another when its settlements come to less than this share of the other's.
  const FORCE = { raiders: { take: 0.3, within: 300 }, corsairs: { take: 0.3, within: 420 }, opportunists: { take: 0.2, within: 260 }, tribute: { take: 0.15, within: 520 }, sheltered: { take: 0.12, within: 520 } };
  const WEAKER = 0.8;
  // How far the way counts between two nations of which one or both keep their border closed, or live by trade.
  const BORDER = { closed: [1, 2, 3], open: [1, 0.8, 0.65] };

  // The people of a nation, as the policies see it: { id, align, foreign, might (what its settlements come to),
  // patron (for tributaries: the id of the neighbour they shelter under) }.
  const weaker = (x, y) => x.might < WEAKER * y.might;
  const opposed = (x, y) => (x.align === 'neutral' ? y.align !== 'neutral' : y.align !== x.align && y.align !== 'neutral');
  const sheltered = (x, y) => x.foreign === 'tributaries' && x.patron != null && x.patron === y.id; // (x under y)
  // x plunders y; x has tribute of y.
  const preys = (x, y) => !sheltered(y, x) && (x.foreign === 'raiders' || x.foreign === 'corsairs' || (x.foreign === 'opportunists' && weaker(y, x)));
  const levies = (x, y) => sheltered(y, x) || (x.foreign === 'imperialists' && weaker(y, x));
  const feud = (x, y) => !sheltered(x, y) && !sheltered(y, x) && ((x.foreign === 'zealots' && opposed(x, y)) || (y.foreign === 'zealots' && opposed(y, x)));
  const hostile = (x, y) => preys(x, y) || preys(y, x) || feud(x, y);
  const allied = (x, y) => !hostile(x, y) && !levies(x, y) && !levies(y, x) && x.align === y.align && (x.foreign === 'confederates' || y.foreign === 'confederates');
  // What a is to b for goods that would go from a place of a to a place of b (see Economy.solve): foes do not
  // trade (no); allies, and nations of which one lives by trade, send each other what their places have loose as
  // to their own (far 0), the traders further than others (k); a closed border counts as further (k); and what b
  // takes of a by force (take, within, kind, sea).
  function tie(a, b) {
    if (!a || !b || !a.foreign || !b.foreign) return null;
    const t = { far: 1, k: 1 };
    if (hostile(a, b)) t.no = true;
    else if (allied(a, b)) t.far = 0;
    else {
      const shut = (a.foreign === 'isolationists') + (b.foreign === 'isolationists'), open = (a.foreign === 'traders') + (b.foreign === 'traders');
      if (shut) t.k = BORDER.closed[shut];
      else if (open) { t.k = BORDER.open[open]; t.far = 0; }
    }
    // (by force: what b takes of a)
    const F = sheltered(a, b) ? FORCE.sheltered : preys(b, a) ? FORCE[b.foreign] : levies(b, a) ? FORCE.tribute : null;
    if (F) { t.take = F.take; t.within = F.within; t.kind = preys(b, a) && !sheltered(a, b) ? 1 : 2; if (t.kind === 1 && b.foreign === 'corsairs') t.sea = true; }
    return t;
  }
  // How dangerous a is to b, from 0.1 to 1: what the border with a means to a place of b (see the app's dangerAt).
  const THREAT = { imperialists: [1, 0.8], raiders: [1, 1], corsairs: [0.6, 0.6], opportunists: [0.9, 0.4], zealots: [0.6, 0.6], isolationists: [0.45, 0.45], guardians: [0.35, 0.35],
    traders: [0.3, 0.3], confederates: [0.45, 0.45], tributaries: [0.3, 0.3] };
  function threat(a, b) {
    if (!a || !b || !a.foreign || !b.foreign) return 0.7;
    if (allied(a, b)) return 0.12;
    if (sheltered(b, a)) return 0.2;
    let v = (THREAT[a.foreign] || [0.6, 0.6])[weaker(b, a) ? 0 : 1];
    if (a.foreign === 'zealots') v = opposed(a, b) ? 1 : a.align === b.align ? 0.2 : 0.6;
    if (feud(a, b)) v = Math.max(v, 0.9); // (b's own zealotry makes an enemy of a)
    return clamp(v * (a.align === 'evil' ? 1.15 : a.align === 'good' ? 0.85 : 1), 0.1, 1);
  }
  // ... and in a word, what a is to b: 'ally', 'patron' (b shelters under a), 'client' (a shelters under b),
  // 'plunders', 'levies' (a has tribute of b), 'feud', 'trade' (one of them lives by trade), 'shut' (one of them
  // keeps its border closed), or 'none'.
  function stance(a, b) {
    if (!a || !b || !a.foreign || !b.foreign) return 'none';
    if (sheltered(b, a)) return 'patron';
    if (sheltered(a, b)) return 'client';
    if (preys(a, b)) return 'plunders';
    if (levies(a, b)) return 'levies';
    if (feud(a, b)) return 'feud';
    if (preys(b, a)) return 'plundered';
    if (levies(b, a)) return 'tribute';
    if (allied(a, b)) return 'ally';
    if (a.foreign === 'isolationists' || b.foreign === 'isolationists') return 'shut';
    if (a.foreign === 'traders' || b.foreign === 'traders') return 'trade';
    return 'none';
  }

  // ----- the peoples -----
  // The policies of each people, as [domestic, foreign], by culture, then alignment (good, neutral, evil), then
  // advancement (primitive, civilized, advanced). The first pair is the people's own: no two peoples have the same.
  // The second and third are its other leanings (each differs from those before it in both policies): where
  // several nations of one people share a map, they take them in turn, so that neighbours of one blood are not
  // all alike (see of).
  const PEOPLE = {
    heartland: [[[['agrarian', 'isolationists'], ['communal', 'tributaries'], ['pastoral', 'confederates']],
        [['agrarian', 'zealots'], ['courtly', 'guardians'], ['devout', 'confederates']],
        [['mercantile', 'confederates'], ['artisan', 'traders'], ['learned', 'guardians']]],
      [[['pastoral', 'confederates'], ['woodland', 'guardians'], ['communal', 'opportunists']],
        [['agrarian', 'guardians'], ['mercantile', 'traders'], ['pastoral', 'opportunists']],
        [['mercantile', 'traders'], ['artisan', 'imperialists'], ['courtly', 'opportunists']]],
      [[['pastoral', 'raiders'], ['militarist', 'opportunists'], ['devout', 'imperialists']],
        [['agrarian', 'imperialists'], ['militarist', 'opportunists'], ['courtly', 'raiders']],
        [['delving', 'imperialists'], ['militarist', 'zealots'], ['courtly', 'opportunists']]]],
    sylvan: [[[['woodland', 'confederates'], ['communal', 'isolationists'], ['devout', 'tributaries']],
        [['woodland', 'traders'], ['devout', 'confederates'], ['artisan', 'guardians']],
        [['seafaring', 'zealots'], ['learned', 'guardians'], ['artisan', 'traders']]],
      [[['woodland', 'isolationists'], ['communal', 'guardians'], ['pastoral', 'opportunists']],
        [['woodland', 'guardians'], ['artisan', 'isolationists'], ['militarist', 'traders']],
        [['courtly', 'guardians'], ['artisan', 'traders'], ['mercantile', 'opportunists']]],
      [[['woodland', 'zealots'], ['militarist', 'raiders'], ['pastoral', 'opportunists']],
        [['woodland', 'imperialists'], ['courtly', 'opportunists'], ['militarist', 'raiders']],
        [['artisan', 'raiders'], ['militarist', 'imperialists'], ['devout', 'opportunists']]]],
    mountain: [[[['communal', 'tributaries'], ['pastoral', 'confederates'], ['agrarian', 'isolationists']],
        [['delving', 'confederates'], ['artisan', 'guardians'], ['agrarian', 'traders']],
        [['artisan', 'zealots'], ['learned', 'confederates'], ['delving', 'traders']]],
      [[['delving', 'isolationists'], ['devout', 'guardians'], ['communal', 'opportunists']],
        [['delving', 'guardians'], ['militarist', 'isolationists'], ['artisan', 'traders']],
        [['delving', 'traders'], ['mercantile', 'opportunists'], ['artisan', 'guardians']]],
      [[['militarist', 'raiders'], ['delving', 'opportunists'], ['woodland', 'zealots']],
        [['delving', 'opportunists'], ['courtly', 'imperialists'], ['militarist', 'raiders']],
        [['learned', 'imperialists'], ['militarist', 'zealots'], ['delving', 'opportunists']]]],
    northern: [[[['pastoral', 'isolationists'], ['communal', 'confederates'], ['woodland', 'guardians']],
        [['communal', 'traders'], ['agrarian', 'guardians'], ['pastoral', 'confederates']],
        [['seafaring', 'confederates'], ['learned', 'traders'], ['mercantile', 'guardians']]],
      [[['woodland', 'tributaries'], ['communal', 'isolationists'], ['pastoral', 'traders']],
        [['woodland', 'opportunists'], ['pastoral', 'traders'], ['seafaring', 'corsairs']],
        [['seafaring', 'traders'], ['mercantile', 'imperialists'], ['artisan', 'opportunists']]],
      [[['devout', 'corsairs'], ['militarist', 'raiders'], ['woodland', 'opportunists']],
        [['seafaring', 'imperialists'], ['militarist', 'corsairs'], ['devout', 'raiders']],
        [['courtly', 'corsairs'], ['militarist', 'imperialists'], ['delving', 'opportunists']]]],
    desert: [[[['pastoral', 'guardians'], ['communal', 'confederates'], ['devout', 'isolationists']],
        [['courtly', 'confederates'], ['agrarian', 'traders'], ['mercantile', 'guardians']],
        [['learned', 'zealots'], ['devout', 'traders'], ['artisan', 'guardians']]],
      [[['pastoral', 'tributaries'], ['communal', 'traders'], ['mercantile', 'isolationists']],
        [['mercantile', 'opportunists'], ['courtly', 'traders'], ['pastoral', 'imperialists']],
        [['artisan', 'imperialists'], ['mercantile', 'traders'], ['courtly', 'opportunists']]],
      [[['pastoral', 'imperialists'], ['militarist', 'raiders']],
        [['delving', 'corsairs'], ['militarist', 'raiders'], ['courtly', 'imperialists']],
        [['devout', 'imperialists'], ['delving', 'zealots'], ['courtly', 'raiders']]]],
    tropical: [[[['communal', 'confederates'], ['woodland', 'isolationists'], ['agrarian', 'guardians']],
        [['agrarian', 'confederates'], ['devout', 'guardians'], ['artisan', 'traders']],
        [['devout', 'traders'], ['learned', 'confederates'], ['artisan', 'guardians']]],
      [[['learned', 'isolationists'], ['woodland', 'guardians'], ['devout', 'opportunists']],
        [['artisan', 'opportunists'], ['courtly', 'traders'], ['delving', 'imperialists']],
        [['mercantile', 'imperialists'], ['artisan', 'traders'], ['courtly', 'opportunists']]],
      [[['militarist', 'corsairs'], ['woodland', 'raiders'], ['devout', 'opportunists']],
        [['devout', 'zealots'], ['militarist', 'raiders'], ['courtly', 'imperialists']],
        [['courtly', 'raiders'], ['militarist', 'imperialists'], ['devout', 'zealots']]]],
    marsh: [[[['artisan', 'isolationists'], ['communal', 'confederates'], ['seafaring', 'guardians']],
        [['pastoral', 'traders'], ['agrarian', 'guardians'], ['devout', 'confederates']],
        [['learned', 'guardians'], ['agrarian', 'confederates'], ['artisan', 'traders']]],
      [[['seafaring', 'tributaries'], ['woodland', 'isolationists'], ['communal', 'opportunists']],
        [['agrarian', 'opportunists'], ['militarist', 'guardians'], ['courtly', 'raiders']],
        [['mercantile', 'corsairs'], ['artisan', 'traders'], ['seafaring', 'opportunists']]],
      [[['woodland', 'corsairs'], ['devout', 'raiders'], ['militarist', 'opportunists']],
        [['militarist', 'isolationists'], ['devout', 'zealots'], ['learned', 'raiders']],
        [['learned', 'corsairs'], ['courtly', 'imperialists'], ['militarist', 'zealots']]]],
    maritime: [[[['artisan', 'tributaries'], ['communal', 'confederates'], ['seafaring', 'traders']],
        [['seafaring', 'guardians'], ['mercantile', 'traders'], ['artisan', 'confederates']],
        [['mercantile', 'guardians'], ['learned', 'traders'], ['seafaring', 'confederates']]],
      [[['seafaring', 'isolationists'], ['devout', 'opportunists'], ['communal', 'guardians']],
        [['seafaring', 'opportunists'], ['mercantile', 'traders'], ['artisan', 'confederates']],
        [['courtly', 'traders'], ['mercantile', 'imperialists'], ['artisan', 'opportunists']]],
      [[['seafaring', 'raiders'], ['militarist', 'corsairs'], ['devout', 'opportunists']],
        [['seafaring', 'corsairs'], ['militarist', 'opportunists'], ['mercantile', 'imperialists']],
        [['artisan', 'corsairs'], ['militarist', 'imperialists'], ['mercantile', 'opportunists']]]],
    holy: [[[['devout', 'tributaries'], ['pastoral', 'confederates'], ['communal', 'isolationists']],
        [['devout', 'confederates'], ['agrarian', 'guardians'], ['artisan', 'zealots']],
        [['artisan', 'confederates'], ['learned', 'traders'], ['devout', 'guardians']]],
      [[['communal', 'isolationists'], ['devout', 'guardians'], ['learned', 'tributaries']],
        [['artisan', 'guardians'], ['devout', 'traders'], ['agrarian', 'confederates']],
        [['devout', 'opportunists'], ['mercantile', 'traders'], ['courtly', 'imperialists']]],
      [[['communal', 'raiders'], ['devout', 'zealots'], ['militarist', 'opportunists']],
        [['militarist', 'zealots'], ['devout', 'imperialists'], ['delving', 'raiders']],
        [['militarist', 'imperialists'], ['courtly', 'zealots'], ['delving', 'corsairs']]]],
    dark: [[[['devout', 'isolationists'], ['communal', 'confederates'], ['pastoral', 'tributaries']],
        [['militarist', 'guardians'], ['devout', 'confederates'], ['agrarian', 'zealots']],
        [['militarist', 'confederates'], ['devout', 'zealots'], ['learned', 'guardians']]],
      [[['delving', 'tributaries'], ['woodland', 'isolationists'], ['devout', 'opportunists']],
        [['courtly', 'isolationists'], ['devout', 'guardians'], ['delving', 'opportunists']],
        [['artisan', 'traders'], ['mercantile', 'opportunists'], ['devout', 'guardians']]],
      [[['woodland', 'raiders'], ['militarist', 'opportunists'], ['delving', 'zealots']],
        [['learned', 'raiders'], ['militarist', 'opportunists'], ['delving', 'imperialists']],
        [['courtly', 'zealots'], ['delving', 'imperialists'], ['militarist', 'opportunists']]]],
    infernal: [[[['communal', 'guardians'], ['devout', 'confederates'], ['pastoral', 'isolationists']],
        [['militarist', 'traders'], ['artisan', 'guardians'], ['devout', 'confederates']],
        [['mercantile', 'zealots'], ['learned', 'confederates'], ['artisan', 'traders']]],
      [[['pastoral', 'opportunists'], ['communal', 'isolationists'], ['delving', 'raiders']],
        [['courtly', 'opportunists'], ['delving', 'imperialists'], ['artisan', 'traders']],
        [['learned', 'traders'], ['mercantile', 'opportunists'], ['artisan', 'guardians']]],
      [[['devout', 'raiders'], ['militarist', 'zealots'], ['pastoral', 'opportunists']],
        [['delving', 'raiders'], ['militarist', 'imperialists'], ['courtly', 'opportunists']],
        [['militarist', 'opportunists'], ['delving', 'imperialists'], ['courtly', 'zealots']]]],
    fungal: [[[['agrarian', 'tributaries'], ['communal', 'confederates'], ['woodland', 'isolationists']],
        [['devout', 'guardians'], ['agrarian', 'confederates'], ['woodland', 'traders']],
        [['learned', 'confederates'], ['devout', 'traders'], ['agrarian', 'guardians']]],
      [[['communal', 'opportunists'], ['woodland', 'isolationists'], ['learned', 'guardians']],
        [['agrarian', 'traders'], ['artisan', 'isolationists'], ['woodland', 'guardians']],
        [['learned', 'opportunists'], ['mercantile', 'traders'], ['artisan', 'confederates']]],
      [[['pastoral', 'zealots'], ['devout', 'raiders'], ['woodland', 'opportunists']],
        [['courtly', 'imperialists'], ['devout', 'opportunists'], ['delving', 'raiders']],
        [['delving', 'zealots'], ['militarist', 'imperialists'], ['devout', 'opportunists']]]],
  };
  const AL = ['good', 'neutral', 'evil'], AD = ['primitive', 'civilized', 'advanced'];
  // who: anything with a culture, an alignment and an advancement (a nation); nth: the how-manieth nation of that
  // people it is on its map (0: the first, which has the people's own pair; the next ones its other leanings, in
  // turn). Returns { domestic, foreign }.
  function of(who, nth = 0) {
    const C = who && PEOPLE[who.culture], a = AL.indexOf(who && who.align), v = AD.indexOf(who && who.adv);
    const all = C && C[a < 0 ? 1 : a] && C[a < 0 ? 1 : a][v < 0 ? 1 : v], p = all && all[(nth > 0 ? nth : 0) % all.length];
    return p ? { domestic: p[0], foreign: p[1] } : { domestic: 'agrarian', foreign: 'guardians' };
  }
  // How apt a people is at every good: { good: times as much }, with what its domestic policy (its own by default)
  // adds.
  const apts = new Map();
  function aptitude(who, domestic) {
    const cu = who && APT[who.culture] ? who.culture : 'heartland', al = AL.includes(who && who.align) ? who.align : 'neutral', ad = AD.includes(who && who.adv) ? who.adv : 'civilized';
    const d = DOMESTIC[domestic] ? domestic : of({ culture: cu, align: al, adv: ad }).domestic, key = cu + ' ' + al + ' ' + ad + ' ' + d;
    // (what it has practised: a people is a little apter at what its policy at home favours, whichever that is)
    if (!apts.has(key)) {
      const out = {}, D = DOMESTIC[d].apt || {};
      for (const g of GOODS) out[g] = Math.round(clamp(APT[cu][g] * (APT_ALIGN[al][g] || 1) * (APT_ADV[ad][g] || 1) * (D[g] || 1), APT_RANGE[0], APT_RANGE[1]) * 100) / 100;
      apts.set(key, out);
    }
    return apts.get(key);
  }
  // ... and in a word.
  const aptWord = v => (v >= 1.35 ? 'masters' : v >= 1.15 ? 'adept' : v > 0.9 ? 'able' : v > 0.75 ? 'poor' : 'inept');

  return { GOODS, APT, APT_ALIGN, APT_ADV, APT_RANGE, DOMESTIC, FOREIGN, FORCE, WEAKER, BORDER, THREAT, PEOPLE, RESERVE,
    DOMESTICS: Object.keys(DOMESTIC).map(k => [k, k.charAt(0).toUpperCase() + k.slice(1)]), FOREIGNS: Object.keys(FOREIGN).map(k => [k, k.charAt(0).toUpperCase() + k.slice(1)]),
    of, aptitude, aptWord, tie, threat, stance, weaker };
})();
