'use strict';
// Goods and trade. Every settlement works the land within its reach, as far as its kind can: a farm ploughs or
// keeps herds, a mine digs ore, a quarry cuts stone, foresters fell timber and hunt, a village does what its land is
// good for, a town has its crafts and is fed by the country round it. What it wins is what that land holds: how much
// of it there is, and how rich it is (its soil, its ore). What each kind can win, and what it never can, is laid
// down here (LAND_WORK, CRAFT); what it needs goes by its size and by how advanced the people of its nation are.
// All of that is done in buildings: a place has shelter, which houses its hands and eats; land buildings, which win
// what its land holds; workshops, which make one good of others; and what makes it of its kind. Every building has
// a level, none above the stage of its place nor above what its kind of place may build (the catalogue of buildings,
// js/catalogue.js), and is worked by hands the place itself houses (see "buildings").
// What a place has to spare goes to those that lack it, its own
// nation's before a neighbour's and the cheapest to reach first, as far as it is worth carrying. A load of ore or
// timber is heavy for what it is worth and goes a short way; iron, cloth and tools go far. So what is bulky is
// worked near where it is won (ore is smelted in a village close to the mine), and what is made of it travels.
// Goods go by road, trail or footpath, the further the better the road, and not across open country; a ship costs
// much to load and next to nothing to sail, so the sea is for the long way.
// Nothing of this is stored with a map but what was set by hand (a place's buildings, where they were chosen for
// it). It is worked out from the settlements, the people of their nations and the roads, and follows the map as it
// changes: also what every place builds for itself.
const Economy = (() => {
  // The goods, in the order they are made in: what is grown, cut and dug first, then what is made of it.
  // weight: what a load of it weighs on a road, and so what it costs to carry. worth: what a load of it is worth,
  // against a load of food. reach: how far it is worth carrying over an ordinary road, in map units: as far as its
  // carriage costs no more than the load is worth (CARRY map units for a load worth as much as it weighs; no
  // further than FAR). So ore, stone and timber stay near where they are won, and iron, cloth and tools go anywhere.
  const ORDER = ['food', 'timber', 'stone', 'ore', 'wool', 'iron', 'cloth', 'tools', 'arms', 'wares', 'engines'];
  // The parts of a good (ticket T013, T001 5.3): of food, the grain fields win and the flour a mill makes of it. What
  // a bakery makes of flour is bread, and bread is food. A part has figures of its own and is never added into its
  // good's. SO: the order the trade is settled in, what something is made of (and burns) before it: ORDER, with grain
  // and flour first and bread after the timber its oven burns (bread is settled under its own name, and said as food).
  // (since T014 also the fresh fish and game that fishing and hunting win, the catch, which a smokehouse makes into
  // provisions: food that is lighter and worth more a load, and so carried further)
  // (since T015 also the milk of herds, which a dairy makes into cheese and butter: food that keeps, lighter and worth
  // more a load still; the meat of herds is fresh meat, part of the catch)
  // (since T016 also of timber: the logs a sawmill takes; what it makes of them is boards, and boards are timber, which
  // build further than hewn logs. Logs are timber settled under timber's name, and told apart only where they go to a sawmill)
  // (since T017 also of stone: the rough stone a mason's yard dresses; dressed stone is stone that builds further)
  // (since T018 also of ore: the unsorted ore an ore yard sorts; prepared ore is ore without its waste, lighter a load)
  // (since T019 also of wool: the fleece a spinning house spins into yarn, which a loom weaves as wool and which goes
  // further; and of cloth: the bolts a tailor cuts into clothing, which is cloth that wears longer)
  // (since T020 also the hides a tannery cures, with bark, into leather goods: fine wares made of hides)
  // (since T021 also the tools a repair shop mends for its own place: told apart, never added into tools made)
  // (since T022 also the arms a garrison's repair shop refits for its own place)
  const PARTS = ['grain', 'flour', 'catch', 'milk', 'logs', 'rough', 'unsorted', 'fleece', 'bolts', 'hides', 'mended', 'refitted', 'serviced'];
  // (since ticket P002 of the production chains, under the switch fibres: hides are a good of their own, apart from wool,
  // won by herds and game and taken by tanneries and scriptoria; wool is the fleece of flocks. They are settled after wool
  // and before what is made of them. With the switch off nothing is won or asked of them, and they are, as before, only the
  // name of the wool and hides that went to a tannery or a scriptorium)
  // (since P006, under the switch prepared: gems, sorted out of ore at an ore yard, and dye, from dye fields and from ore, raw goods
  // of their own; and pottery, jewellery and dyed clothing, fine wares made three more ways. Settled after what they are made of
  // and before the pool of fine wares; with the switch off nothing is won, made or asked of them)
  const SO = ['grain', 'flour', 'catch', 'milk', 'food', 'timber', 'boards', 'bread', 'provisions', 'cheese', 'stone', 'blocks', 'ore', 'prepared', 'gems', 'wool', 'hides', 'dyestuff', 'leather', 'manuscripts', 'woodwork', 'pottery', 'yarn', 'iron', 'cloth', 'clothing', 'jewellery', 'fineclothing', 'mended', 'tools', 'refitted', 'arms', 'wares', 'serviced', 'engines'];
  // (the goods and the parts as they are said, with the switch fibres on: hides after wool among the goods, and no longer a
  // part of it; off, as before)
  const ORDER_FIBRES = ORDER.slice(0, ORDER.indexOf('wool') + 1).concat(['hides'], ORDER.slice(ORDER.indexOf('wool') + 1)), PARTS_FIBRES = PARTS.filter(g => g !== 'hides');
  // (P006, with the switch prepared on: gems after ore, dye after hides (after wool with fibres off))
  const withPrep = L => { const o = L.slice(); o.splice(o.indexOf('ore') + 1, 0, 'gems'); o.splice(o.indexOf(o.includes('hides') ? 'hides' : 'wool') + 1, 0, 'dyestuff'); return o; };
  const ORDER_PREP = withPrep(ORDER), ORDER_FIBRES_PREP = withPrep(ORDER_FIBRES);
  const order = () => (SW.prepared ? (SW.fibres ? ORDER_FIBRES_PREP : ORDER_PREP) : SW.fibres ? ORDER_FIBRES : ORDER), parts = () => (SW.fibres ? PARTS_FIBRES : PARTS);
  const GOODS = {
    grain: { name: 'Grain', weight: 3, worth: 1, raw: true, part: 'food' },
    flour: { name: 'Flour', weight: 3, worth: 1.1, part: 'food' },
    catch: { name: 'Fresh fish and meat', weight: 3, worth: 1, raw: true, part: 'food' },
    milk: { name: 'Milk', weight: 3, worth: 1, raw: true, part: 'food' },
    bread: { name: 'Bread', weight: 3, worth: 1, as: 'food' },
    provisions: { name: 'Provisions', weight: 1.5, worth: 1.4, as: 'food' },
    cheese: { name: 'Cheese and butter', weight: 1.2, worth: 1.8, as: 'food' },
    boards: { name: 'Boards', weight: 3.5, worth: 1.5, as: 'timber' },
    logs: { name: 'Logs', weight: 4, worth: 1.4, part: 'timber' },
    blocks: { name: 'Dressed stone', weight: 4.5, worth: 3, as: 'stone' },
    rough: { name: 'Rough stone', weight: 5, worth: 2.2, part: 'stone' },
    prepared: { name: 'Prepared ore', weight: 3, worth: 0.75, as: 'ore' },
    unsorted: { name: 'Unsorted ore', weight: 5, worth: 0.6, part: 'ore' },
    yarn: { name: 'Yarn', weight: 1.2, worth: 1.4, as: 'wool' },
    fleece: { name: 'Fleece', weight: 2, worth: 1, part: 'wool' },
    clothing: { name: 'Clothing', weight: 0.7, worth: 3.6, as: 'cloth' },
    bolts: { name: 'Bolts of cloth', weight: 0.8, worth: 3, part: 'cloth' },
    hides: { name: 'Hides', weight: 2, worth: 1 },
    leather: { name: 'Leather goods', weight: 0.6, worth: 6, as: 'wares' },
    mended: { name: 'Mended tools', weight: 0.5, worth: 6, part: 'tools' },
    refitted: { name: 'Refitted arms', weight: 0.5, worth: 7, part: 'arms' },
    // (the engines a repair shop services for its own place: T024)
    serviced: { name: 'Serviced engines', weight: 0.8, worth: 14, part: 'engines' },
    // (the specialties of workshops, which are fine wares: T023)
    woodwork: { name: 'Woodwork', weight: 0.8, worth: 5, as: 'wares' },
    manuscripts: { name: 'Manuscripts', weight: 0.2, worth: 12, as: 'wares' },
    // (P006, under the switch prepared: the three new ways of fine wares, a fine ware like any other; gems, light and precious
    // (weight and worth my choices, as manuscripts'); dye, a luxury, worth 15 a load and light (the design))
    pottery: { name: 'Pottery', weight: 0.3, worth: 10, as: 'wares' },
    jewellery: { name: 'Jewellery', weight: 0.3, worth: 10, as: 'wares' },
    fineclothing: { name: 'Dyed clothing', weight: 0.3, worth: 10, as: 'wares' },
    gems: { name: 'Gems', weight: 0.1, worth: 12, raw: true },
    dyestuff: { name: 'Dye', weight: 0.2, worth: 15, raw: true },
    food: { name: 'Food', weight: 3, worth: 1, raw: true },
    timber: { name: 'Timber', weight: 4, worth: 1.4, raw: true },
    stone: { name: 'Stone', weight: 5, worth: 2.2, raw: true },
    ore: { name: 'Ore', weight: 5, worth: 0.6, raw: true },
    wool: { name: 'Wool and hides', weight: 2, worth: 1, raw: true },
    iron: { name: 'Iron', weight: 1.2, worth: 2.5 },
    cloth: { name: 'Cloth', weight: 0.8, worth: 3 },
    tools: { name: 'Tools', weight: 0.5, worth: 6 },
    arms: { name: 'Arms', weight: 0.5, worth: 7 },
    wares: { name: 'Fine wares', weight: 0.3, worth: 10 },
    engines: { name: 'Engines', weight: 0.8, worth: 14 },
  };
  // (P002: with the switch fibres on, hides are won from the land, a good of their own, and wool is called wool; off, hides
  // are a part of wool, the name of what went to a tanner, and wool is "wool and hides", as before. A load of hides weighs
  // and is worth what a load of wool and hides did)
  Object.defineProperty(GOODS.hides, 'part', { get: () => (SW.fibres ? undefined : 'wool'), enumerable: true, configurable: true });
  Object.defineProperty(GOODS.hides, 'raw', { get: () => (SW.fibres ? true : undefined), enumerable: true, configurable: true });
  Object.defineProperty(GOODS.wool, 'name', { get: () => (SW.fibres ? 'Wool' : 'Wool and hides'), enumerable: true, configurable: true });
  const CARRY = 960, FAR = 4000, BUILDING = ['timber', 'stone']; // (BUILDING: what a place builds with)
  for (const g of SO.concat(['logs', 'rough', 'unsorted', 'fleece', 'bolts', 'hides'])) GOODS[g].reach = Math.min(FAR, Math.round(CARRY * GOODS[g].worth / GOODS[g].weight));
  // What a map unit of the way costs, against an ordinary road: by the size of the road (1 footpath … 5 paved
  // merchant route), and by sea. port: what loading a ship, or unloading it, comes to, in units of ordinary road:
  // a ship is dear to load and sails for next to nothing, so the sea is for the long way and the road for the short
  // (a voyage costs 2 × port before the ship has moved: an ordinary road is the cheaper way up to about 125 map
  // units, a highway up to 170, a paved road up to 240; and ore, which is not worth carrying that far by any way,
  // never goes by ship). join: the few steps from a place to a road that passes it by.
  // Nothing goes across open country: a place with no road, trail or footpath, and no harbour, trades with no one.
  const HAUL = { 1: 1.6, 2: 1.25, 3: 1, 4: 0.75, 5: 0.55, sea: 0.05, port: 60, join: 1.6 };
  // The size a road has by the worth of what goes over it in a season (merchants make a road, more than carts
  // do): a footpath below the first of these, a paved merchant route from the last.
  const ROAD_WORTH = [6, 16, 40, 90];
  // How many hands a place has, by its kind and its stage (1-5).
  const POP = {
    village: [1, 2, 3, 4, 6], town: [4, 6, 8, 11, 14], city: [12, 16, 20, 26, 32], fortress: [2, 3, 4, 6, 8], farm: [1, 1.5, 2, 3, 4],
    harbor: [1, 2, 4, 7, 10], temple: [0.5, 1, 2, 4, 6], mine: [1, 2, 3, 5, 8], quarry: [1, 2, 3, 5, 8], forester: [1, 2, 3, 4, 6],
    tower: [0.5, 0.5, 1, 1.5, 2], ruins: [0, 0, 0, 0, 0],
  };
  // ----- what a place wins from the land -----
  // The land is of several sorts, and each is worked for one thing: fert (soil to plough), graze (pasture), fish
  // (water to fish), wood, rock (stone to quarry), lode (ore to dig) and game. A place works the land within its
  // reach: a circle round it, the wider the bigger the place is. What it wins is what that land holds: every bit of
  // it counted by how much of the right sort it is and how rich (see the app's landGrid), in units: one unit is the
  // land within UNIT map units of a place, where all of it is of the right sort and middling in its riches.
  const UNIT = 36, SORTS = ['fert', 'graze', 'fish', 'wood', 'rock', 'lode', 'game'];
  const units = r => (r / UNIT) * (r / UNIT);
  // What each kind of place can win from the land, and so also what it never can: a village never digs ore, a mine
  // keeps no sheep, foresters fell and hunt and do nothing else; a fortress, a temple and a tower win nothing, and
  // use no land (a fort can stand right by a farm, a second farm cannot). By kind:
  //   reach: how far round it a place of each stage (1-5) works the land, in map units.
  //   works: what it can do there, each as [take, least].
  //     take: how much of that land within its reach it works: a farm all of it, a village half its fields (the
  //     rest is common, hedge and wood), a town a part of the woods at its gates.
  //     least: how good that land must be, taken over all its reach (0: there is none; 1: all of it the right sort,
  //     and middling), for the place to take the work up at all. Below that it is not worth a trade of its own: the
  //     place has the good brought, or a camp is founded where the land is better.
  //   first: what a place of the kind does whatever its land is like (a mine digs, however poor the lode).
  //   lives: the works a place of the kind lives on, where it lives on the land: it grows no bigger than the land
  //   for one of them carries (see LIVING: carry).
  //   most: how many works from the land it has at a time: those that pay best.
  // Land that two places work is shared between them, each by its take; so two farms side by side win little more
  // than one. (FIELDS: how good the soil must be, over all its reach, for a place to plough. On poorer land, or
  // where herds pay better, it keeps herds: fields and pasture are the same ground, and a place has one of the two.)
  const LAND_WORK = {
    farm: { reach: [36, 44, 51, 62, 72], works: { farming: [1, 0], herding: [1, 0] }, first: 'farming', lives: ['farming', 'herding', 'dyeplants'], most: 1 },
    village: { reach: [36, 48, 58, 66, 80], works: { farming: [0.5, 0.4], herding: [0.5, 0.3], fishing: [0.6, 0.15], woodcutting: [0.5, 0.45], quarrying: [0.4, 0.4] }, most: 2 },
    town: { reach: [48, 54, 60, 68, 78], works: { fishing: [0.4, 0.22], woodcutting: [0.35, 0.5], quarrying: [0.35, 0.45] }, most: 1 },
    city: { reach: [56, 62, 68, 76, 88], works: { fishing: [0.3, 0.25], woodcutting: [0.3, 0.55], quarrying: [0.3, 0.5] }, most: 1 },
    harbor: { reach: [36, 48, 64, 82, 98], works: { fishing: [1, 0] }, first: 'fishing', lives: ['fishing'], most: 1 },
    mine: { reach: [30, 40, 48, 60, 74], works: { mining: [1, 0], quarrying: [0.3, 0.4] }, first: 'mining', lives: ['mining'], most: 2 },
    quarry: { reach: [30, 40, 48, 60, 74], works: { quarrying: [1, 0] }, first: 'quarrying', lives: ['quarrying'], most: 1 },
    forester: { reach: [38, 50, 60, 70, 84], works: { woodcutting: [1, 0.15], hunting: [1, 0.45] }, first: 'woodcutting', lives: ['woodcutting', 'hunting'], most: 2 },
  };
  const FIELDS = 0.4;
  const reach = (cls, stage) => { const K = LAND_WORK[cls]; return K ? K.reach[Math.max(1, Math.min(5, Math.round(stage) || 1)) - 1] : 0; };
  // How big a village grows on its land: by the worth of what the land within its reach gives it (a village of
  // stage 2 and up wins that much at the least; see the app's sizes).
  const VILLAGE_WORTH = [0, 5, 10, 17, 30];
  // The crafts a place can take up (by what they make): from which stage on, and with how large a share of its
  // hands' work: the room it gives that craft when it builds for itself. WORK: how large a share all its crafts
  // together can have. (How many kinds of craft a place has at one time: see OWN and GUILD among the buildings. A
  // village has one, the one its trade asks most of it; a city has them all.)
  const CRAFT = {
    village: { iron: [2, 0.7], cloth: [2, 0.6], tools: [3, 0.4] },
    town: { iron: [1, 0.3], tools: [1, 0.3], arms: [1, 0.15], cloth: [1, 0.3], wares: [2, 0.25], engines: [3, 0.15] },
    city: { iron: [1, 0.08], tools: [1, 0.2], arms: [1, 0.12], cloth: [1, 0.2], wares: [1, 0.3], engines: [1, 0.15] },
    fortress: { arms: [3, 0.3] },
    harbor: { cloth: [3, 0.2], tools: [3, 0.2], wares: [4, 0.15] },
    temple: { wares: [4, 0.3] },
    mine: { iron: [4, 0.4], tools: [5, 0.2], arms: [5, 0.2] },
  };
  const WORK = { village: 0.8, town: 0.8, city: 0.8, fortress: 0.4, harbor: 0.5, temple: 0.5, mine: 0.6 };
  // (which of the crafts open to it a place takes up: the one it would make most by; and sooner than another a craft
  // whose stuff is heavy to carry, where that stuff is at hand: smelting by a mine, weaving among the flocks)
  const ANCHOR = { iron: 2.2, cloth: 1.3 };

  // What the people of a nation need and can make, by how advanced they are.
  //   grow: what their hands win from the land, against a civilized people's.
  //   needs: what every pair of hands needs in a season. extra: what a place of a kind needs on top of that.
  //   works: the crafts they have, by what each makes: what they call the place it is made in (name), how much a
  //   pair of hands makes in a season (per), and what goes into one load of it (in).
  // Tribes wear hides, make a little iron in pits and want for little; kingdoms smelt, forge and weave; empires
  // run foundries and mills that make far more with as many hands, and build engines.
  const LEVEL = {
    primitive: {
      grow: 0.75,
      needs: { food: 1, wool: 0.12, tools: 0.03 },
      extra: {
        town: { timber: 0.25 }, city: { timber: 0.3, stone: 0.05 }, fortress: { arms: 0.2, timber: 0.25 }, tower: { arms: 0.2 }, temple: { stone: 0.1 },
        mine: { tools: 0.15, timber: 0.3 }, quarry: { tools: 0.15 }, forester: { tools: 0.1 }, harbor: { timber: 0.3 },
      },
      works: {
        iron: { name: 'bloom pit', per: 2.5, in: { ore: 3 }, fuel: { timber: 0.2 } },
        // (tools are made with forge fuel and handles, timber, since T021: forge, under SW.forge)
        tools: { name: 'hearth-smith', per: 1.2, in: { iron: 1 }, fuel: { timber: 0.25 }, forge: true },
        // (arms are made with forge fuel and hafts, timber, since T022: forge, under SW.forge)
        arms: { name: 'weapon-smith', per: 1, in: { iron: 1.2 }, fuel: { timber: 0.3 }, forge: true, straps: { good: 'leather', part: 0.15, more: 1.25 } },
        // (the grain chain, built by hand only: ticket T013)
        flour: { name: 'quern house', per: 14, in: { grain: 1 } },
        bread: { name: 'bread oven', per: 8, in: { flour: 0.85 }, fuel: { timber: 0.06 } },
        // (preserving, by hand only, smoked unless set to dry: ticket T014)
        provisions: { name: 'smoking racks', per: 5, in: { catch: 1.25 }, fuel: { timber: 0.12 } },
        // (the dairy, by hand only: ticket T015)
        cheese: { name: 'cheese hut', per: 4, in: { milk: 1.7 }, fuel: { timber: 0.04 } },
        // (the sawmill, by hand only: ticket T016)
        boards: { name: 'saw pit', per: 3, in: { timber: 0.85 } },
        // (the mason's yard, by hand only: ticket T017)
        blocks: { name: 'dressing bench', per: 3, in: { stone: 0.85 } },
        // (the ore yard, by hand only: ticket T018)
        prepared: { name: 'sorting heap', per: 8, in: { ore: 1 } },
        // (the tannery, by hand only: ticket T020. Bark is the timber it takes, as an oven takes fuel)
        leather: { name: 'hide racks', per: 1.5, in: { wool: 1.8 }, fuel: { timber: 0.15 } },
        // (the repair shop, by hand only: ticket T021. Its iron is the parts of what it mends)
        mended: { name: 'mending bench', per: 4, in: { iron: 0.35 } },
        // (a garrison's repair shop refits its arms: T022)
        refitted: { name: 'mending bench', per: 3, in: { iron: 0.4 } },
      },
    },
    civilized: {
      grow: 1,
      needs: { food: 1, cloth: 0.1, tools: 0.05 },
      extra: {
        town: { timber: 0.35, stone: 0.1, wares: 0.04, arms: 0.02 }, city: { timber: 0.4, stone: 0.2, wares: 0.08, arms: 0.03 },
        fortress: { timber: 0.2, stone: 0.3, arms: 0.3, tools: 0.05 }, tower: { arms: 0.3, stone: 0.1 }, temple: { stone: 0.2, wares: 0.08 },
        mine: { tools: 0.25, timber: 0.5 }, quarry: { tools: 0.25, timber: 0.1 }, forester: { tools: 0.2 }, farm: { tools: 0.05 },
        harbor: { timber: 0.5, cloth: 0.05, tools: 0.03 },
      },
      works: {
        iron: { name: 'bloomery', per: 5, in: { ore: 2 }, fuel: { timber: 0.12 } },
        // (P003, under SW.weave: the looms weave yarn by its own recipe, refined: 8 loads a hand of 1 of yarn, and raw wool
        // as above, spinning their own, where they have no yarn. Not way: that is a people's own method, T030)
        cloth: { name: 'weavers’ looms', per: 3, in: { wool: 1 }, refined: { from: 'yarn', per: 8, part: 1 } },
        tools: { name: 'smithy', per: 2.5, in: { iron: 1 }, fuel: { timber: 0.15 }, forge: true },
        arms: { name: 'armoury', per: 2, in: { iron: 1.2 }, fuel: { timber: 0.2 }, forge: true, straps: { good: 'leather', part: 0.15, more: 1.25 } },
        wares: { name: 'workshops', per: 2, in: { cloth: 0.4, iron: 0.2 } },
        flour: { name: 'mill', per: 20, in: { grain: 1 } },
        bread: { name: 'bakery', per: 12, in: { flour: 0.8 }, fuel: { timber: 0.05 } },
        provisions: { name: 'smokehouse', per: 6, in: { catch: 1.25 }, fuel: { timber: 0.1 } },
        cheese: { name: 'dairy', per: 5, in: { milk: 1.6 }, fuel: { timber: 0.03 } },
        boards: { name: 'sawmill', per: 5, in: { timber: 0.8 } },
        blocks: { name: 'mason’s yard', per: 4, in: { stone: 0.8 } },
        prepared: { name: 'ore shed', per: 12, in: { ore: 1 } },
        // (spinning and tailoring, by hand only: ticket T019. A primitive people has neither: it wears hides)
        yarn: { name: 'spinning house', per: 6, in: { wool: 1 } },
        clothing: { name: 'tailor’s shop', per: 4, in: { cloth: 0.8 } },
        // (the specialties of workshops, set by hand: T023. Parchment is hides)
        woodwork: { name: 'joiners’ and carvers’ workshop', per: 2, in: { timber: 1.2 } },
        manuscripts: { name: 'scriptorium', per: 0.8, in: { wool: 0.5 } },
        leather: { name: 'tannery', per: 2, in: { wool: 1.6 }, fuel: { timber: 0.12 } },
        mended: { name: 'repair shop', per: 6, in: { iron: 0.3 } },
        refitted: { name: 'repair shop', per: 5, in: { iron: 0.35 } },
      },
    },
    advanced: {
      grow: 1.25,
      needs: { food: 1, cloth: 0.15, tools: 0.08, engines: 0.02 },
      extra: {
        town: { timber: 0.4, stone: 0.15, wares: 0.08, arms: 0.02, engines: 0.02 }, city: { timber: 0.45, stone: 0.25, wares: 0.12, arms: 0.03, engines: 0.03 },
        fortress: { timber: 0.2, stone: 0.35, arms: 0.35, tools: 0.05 }, tower: { arms: 0.3, stone: 0.1 }, temple: { stone: 0.25, wares: 0.1 },
        mine: { tools: 0.25, timber: 0.5, engines: 0.08 }, quarry: { tools: 0.25, timber: 0.1, engines: 0.04 }, forester: { tools: 0.2, engines: 0.03 },
        farm: { tools: 0.08, engines: 0.03 }, harbor: { timber: 0.5, cloth: 0.08, tools: 0.04 },
      },
      works: {
        iron: { name: 'foundry', per: 8, in: { ore: 1.6 }, fuel: { timber: 0.1 } },
        cloth: { name: 'cloth mill', per: 6, in: { wool: 0.9 }, refined: { from: 'yarn', per: 18, part: 0.85 } },
        tools: { name: 'ironworks', per: 5, in: { iron: 1 }, fuel: { timber: 0.1 }, forge: true },
        // (no 'arsenal': an arsenal stores arms and makes none, and is a later stage's: T022)
        arms: { name: 'arms manufactory', per: 4, in: { iron: 1.2 }, fuel: { timber: 0.15 }, forge: true, straps: { good: 'leather', part: 0.15, more: 1.25 } },
        wares: { name: 'manufactory', per: 4, in: { cloth: 0.4, iron: 0.2 } },
        // (and timber for frames and gearing, since T024, under SW.engines: switched)
        engines: { name: 'engine works', per: 2, in: { iron: 1, tools: 0.5, timber: 0.6 }, switched: { timber: 'engines' } },
        // (a repair shop servicing engines, by hand: T024)
        serviced: { name: 'engine servicing', per: 3, in: { tools: 0.25, iron: 0.15 } },
        flour: { name: 'great mill', per: 30, in: { grain: 1 } },
        bread: { name: 'bakery', per: 16, in: { flour: 0.75 }, fuel: { timber: 0.04 } },
        provisions: { name: 'smokehouse', per: 8, in: { catch: 1.2 }, fuel: { timber: 0.08 } },
        cheese: { name: 'dairy', per: 7, in: { milk: 1.5 }, fuel: { timber: 0.02 } },
        boards: { name: 'timber mill', per: 8, in: { timber: 0.75 } },
        blocks: { name: 'stone works', per: 6, in: { stone: 0.75 } },
        prepared: { name: 'ore preparation yard', per: 18, in: { ore: 1 } },
        yarn: { name: 'spinning mill', per: 10, in: { wool: 1 } },
        clothing: { name: 'clothing works', per: 6, in: { cloth: 0.75 } },
        woodwork: { name: 'woodworking shops', per: 3, in: { timber: 1.1 } },
        manuscripts: { name: 'scriptorium', per: 1.2, in: { wool: 0.45 } },
        leather: { name: 'leatherworks', per: 3, in: { wool: 1.5 }, fuel: { timber: 0.1 } },
        mended: { name: 'repair works', per: 9, in: { iron: 0.25 } },
        refitted: { name: 'repair works', per: 8, in: { iron: 0.3 } },
      },
    },
  };
  // (what herds give to eat (LIVING herding: food), as milk and fresh meat: so much of it milk, the rest meat, part of
  // the catch. T015)
  const HERDS = { milk: 0.6 };
  // (the other ways of preserving the catch, by advancement: drying on racks in sun and wind, which burns nothing
  // but takes more hands and loses more of the catch; salting, which needs salt, and no place makes salt: so it is
  // declared and never in use. T014)
  const PRESERVE = {
    dry: { primitive: { name: 'drying racks', per: 2.5, in: { catch: 1.4 } }, civilized: { name: 'drying racks', per: 3, in: { catch: 1.4 } }, advanced: { name: 'drying lofts', per: 4, in: { catch: 1.35 } } },
    salt: { needs: 'salt' },
  };
  // (P002, with the switch fibres on: a tannery and a scriptorium take hides, never wool, at the same rates; a primitive
  // people needs hides where it needed wool and hides, and wears wool for what hides cannot meet (the trade's phases of hides).
  // Everything else of each advancement as it is. A place's advancement is levelOf its people's, by the switch)
  const FIBRE_LEVEL = Object.fromEntries(Object.entries(LEVEL).map(([a, L]) => {
    const needs = {}, works = {};
    for (const g in L.needs) needs[g === 'wool' ? 'hides' : g] = L.needs[g];
    for (const g in L.works) { const w = L.works[g]; works[g] = (g === 'leather' || g === 'manuscripts') && w.in.wool != null ? Object.assign({}, w, { in: Object.fromEntries(Object.entries(w.in).map(([s, v]) => [s === 'wool' ? 'hides' : s, v])) }) : w; }
    return [a, Object.assign({}, L, { needs, works })];
  }));
  // (P006, with the switch prepared on: a bloomery smelts sorted ore (prepared) by its own recipe, refined, and raw ore by the
  // way below, at a loss: three-fifths of today's iron a hand, a quarter more ore and fuel; sorted ore burns four-fifths of
  // raw ore's fuel a load. An ore yard sorts twice today's ore a hand. The design's figures (approved 29 October), marked there
  // as my choices. Everything else of each advancement as it is: the tables as fibres has them, with these)
  // (and the joiners and the engine works take boards by their refined way, their timber at the same recipe as before where
  // they have no boards)
  // (and fine wares three more ways, small by design and set by hand only: potters of raw stone and fuel, jewellers of gems and a
  // little iron, dye works of clothing and dye. An ore yard sorts out a few gems: byproducts, of each load of ore it sorts)
  const PREP_WORKS = {
    // (not the primitive potter's hearth the design has (0.8 a hand, stone 1.5, fuel 0.4): a primitive people builds no workshops,
    // in the catalogue's families (M06 from civilized on), so it would have nowhere to stand. Left for the owner's word)
    primitive: { iron: { per: 1.5, in: { ore: 3.75 }, fuel: { timber: 0.25 }, refined: { from: 'prepared', per: 4, part: 2.4, fuel: { timber: 0.2 } } }, prepared: { per: 16, byproducts: { gems: 0.02 } } },
    civilized: { iron: { per: 3, in: { ore: 2.5 }, fuel: { timber: 0.15 }, refined: { from: 'prepared', per: 8, part: 1.6, fuel: { timber: 0.12 } } }, prepared: { per: 24, byproducts: { gems: 0.02 } }, woodwork: { refined: { from: 'boards', per: 3, part: 0.9 } },
      pottery: { name: 'potters’ kiln', per: 1.2, in: { stone: 1.4 }, fuel: { timber: 0.3 } }, jewellery: { name: 'jewellers’ workshop', per: 0.6, in: { gems: 0.5, iron: 0.05 }, fuel: { timber: 0.05 } }, fineclothing: { name: 'dye works', per: 1.5, in: { clothing: 1, dyestuff: 0.25 }, fuel: { timber: 0.1 } } },
    advanced: { iron: { per: 4.8, in: { ore: 2 }, fuel: { timber: 0.125 }, refined: { from: 'prepared', per: 13, part: 1.3, fuel: { timber: 0.1 } } }, prepared: { per: 36, byproducts: { gems: 0.02 } }, woodwork: { refined: { from: 'boards', per: 4.5, part: 0.8 } }, engines: { refined: { from: 'boards', per: 2.4, part: 0.45 } },
      pottery: { name: 'pottery works', per: 2, in: { stone: 1.3 }, fuel: { timber: 0.25 } }, jewellery: { name: 'jewellers', per: 1, in: { gems: 0.45, iron: 0.05 }, fuel: { timber: 0.04 } }, fineclothing: { name: 'dye works', per: 2.5, in: { clothing: 1, dyestuff: 0.2 }, fuel: { timber: 0.08 } } },
  };
  const prepTable = T => Object.fromEntries(Object.entries(T).map(([a, L]) => {
    const works = Object.assign({}, L.works);
    for (const g in PREP_WORKS[a]) works[g] = Object.assign({}, L.works[g], PREP_WORKS[a][g]);
    return [a, Object.assign({}, L, { works })];
  }));
  const PREP_LEVEL = prepTable(LEVEL), PREP_FIBRE_LEVEL = prepTable(FIBRE_LEVEL);
  // (the tables of the advancements as the switches have them)
  const levels = () => (SW.prepared ? (SW.fibres ? PREP_FIBRE_LEVEL : PREP_LEVEL) : SW.fibres ? FIBRE_LEVEL : LEVEL);
  const levelOf = lv => { const T = levels(); return T[lv] || T.civilized; };
  // (the refined way of a craft's works where its switch is on: yarn at the looms by weave, P003; the rest by prepared, P006.
  // And only where the craft takes the raw good the form stands for, as the switches have its recipe: an engine works with the
  // switch engines off takes no timber, so no boards either)
  const refinedOf = w => { const y = w && w.refined; if (!y || !(y.from === 'yarn' ? SW.weave : SW.prepared)) return null; const s = RAW_OF_FORM[y.from]; return w.in && w.in[s] != null && !(w.switched && w.switched[s] && !SW[w.switched[s]]) ? y : null; };
  // What a place can live on. From the land: the sort of land it is won from (land), what a unit of that land gives
  // in a season, in loads (gives), which works use the same ground and so share it (ground), and how good the land
  // must be, taken over all a place's reach, to carry a place of each stage that lives on it (carry: a homestead
  // does on thin soil, a manor needs deep soil all round it; a prospect is dug on any lode, a mining town only on a
  // rich one). By a craft: what the craft makes.
  // (Hunting gives little food and some hides: foresters take it up where game is plentiful. The hunt alone carries
  // no more than a camp: carry. words: what game is called, where that is not told by what it carries.)
  const LIVING = {
    farming: { name: 'farming', land: 'fert', ground: 'soil', gives: { food: 9 }, carry: [0.4, 0.48, 0.56, 0.65, 0.75] },
    herding: { name: 'herding', land: 'graze', ground: 'soil', gives: { wool: 4, food: 2.2 }, carry: [0.2, 0.3, 0.4, 0.5, 0.6] },
    fishing: { name: 'fishing', land: 'fish', ground: 'fish', gives: { food: 11 }, carry: [0.12, 0.18, 0.24, 0.3, 0.36] },
    woodcutting: { name: 'woodcutting', land: 'wood', ground: 'wood', gives: { timber: 9 }, carry: [0.2, 0.3, 0.4, 0.5, 0.6] },
    hunting: { name: 'hunting', land: 'game', ground: 'game', gives: { wool: 2.5, food: 1.2 }, carry: [0.3, 0.45, 9, 9, 9], words: [0.2, 0.3, 0.45, 0.6, 0.8] },
    quarrying: { name: 'quarrying', land: 'rock', ground: 'rock', gives: { stone: 15 }, carry: [0.2, 0.28, 0.36, 0.44, 0.52] },
    mining: { name: 'mining', land: 'lode', ground: 'lode', gives: { ore: 40 }, carry: [0.08, 0.16, 0.26, 0.4, 0.6] },
    smelting: { name: 'smelting', craft: 'iron' }, smithing: { name: 'smithing', craft: 'tools' }, arming: { name: 'arms-making', craft: 'arms' },
    weaving: { name: 'weaving', craft: 'cloth' }, crafts: { name: 'its workshops', craft: 'wares' }, engines: { name: 'engine-building', craft: 'engines' },
    milling: { name: 'milling', craft: 'flour' }, baking: { name: 'baking', craft: 'bread' }, preserving: { name: 'preserving', craft: 'provisions' }, dairying: { name: 'dairying', craft: 'cheese' }, sawing: { name: 'sawing', craft: 'boards' }, masonry: { name: 'stone dressing', craft: 'blocks' }, oresorting: { name: 'ore sorting', craft: 'prepared' }, spinning: { name: 'spinning', craft: 'yarn' }, tailoring: { name: 'tailoring', craft: 'clothing' }, tanning: { name: 'tanning', craft: 'leather' }, mending: { name: 'mending', craft: 'mended' }, refitting: { name: 'refitting arms', craft: 'refitted' }, woodworking: { name: 'woodworking', craft: 'woodwork' }, scribing: { name: 'scribing', craft: 'manuscripts' }, servicing: { name: 'engine servicing', craft: 'serviced' },
  };
  // (P002, with the switch fibres on: flocks give fleece every year and hides of what is slaughtered, game gives hides, the
  // same loads in all as before (the design's figures: output/production-chains-design.json, approved 29 October); off,
  // "wool and hides", as before)
  const FIBRE_GIVES = { herding: { wool: 3.2, hides: 0.8, food: 2.2 }, hunting: { hides: 2.5, food: 1.2 } };
  for (const a in FIBRE_GIVES) { const was = LIVING[a].gives; Object.defineProperty(LIVING[a], 'gives', { get: () => (SW.fibres ? FIBRE_GIVES[a] : was), enumerable: true, configurable: true }); }
  // (P006, under the switch prepared: dye plants, woad, madder, weld and indigo, grown on fields set to dye by hand, never by a
  // place for itself (its worth would take a village's fields from grain: the choice by worth is P012's); and the crafts of fine
  // wares made three more ways. DYE: a unit of land's dye, and how many times that in warm land and in cold (the design))
  LIVING.dyeplants = { name: 'growing dye plants', land: 'fert', ground: 'soil', gives: { dyestuff: 0.6 }, carry: LIVING.farming.carry };
  Object.assign(LIVING, { potting: { name: 'pottery', craft: 'pottery' }, jewelling: { name: 'jewellery', craft: 'jewellery' }, dyeing: { name: 'dyeing', craft: 'fineclothing' } });
  const DYE = { per: 0.6, warm: 2, cold: 0.5 };
  // (and the dye a Mountain or an Infernal people's ore yard sorts out of each load of ore, its earth pigments or ochre: a people's
  // own way, under the switch methods too)
  const PIGMENT_OF = { mountain: 0.01, infernal: 0.01 }, pigmentOf = cu => (SW.methods && PIGMENT_OF[cu]) || 0;
  // (how much a unit of a place's fields gives of dye by their warmth: c.lands' warm and cold, the shares of its land that are so,
  // as the app reads them from the map; the Fungal people's dye beds grow underground, alike in any climate)
  // (B1's review: the Fungal dye beds a people's own way, under the switch methods as every other; before, whatever it said)
  const dyeClimate = c => { const L = c && c.lands; if (!L || (SW.methods && c.culture === 'fungal')) return 1; return 1 + (DYE.warm - 1) * (L.warm || 0) - (1 - DYE.cold) * (L.cold || 0); };
  const BY_CRAFT = {};
  for (const k in LIVING) if (LIVING[k].craft) BY_CRAFT[LIVING[k].craft] = k;
  // Whether a place of a kind can live on a thing at all: a work from the land that is one of its kind's, or a craft
  // its kind can take up.
  const can = (cls, a) => !!LIVING[a] && (LIVING[a].land ? !!(LAND_WORK[cls] && LAND_WORK[cls].works[a]) : !!(CRAFT[cls] && CRAFT[cls][LIVING[a].craft]));
  // (P006: how much of its land of a work a kind takes, and how good it must be: of dye plants, by hand only, as of its fields)
  const takeOf = (K, a) => (K ? K.works[a] || (a === 'dyeplants' && SW.prepared ? K.works.farming : null) : null);
  // (and the work a land building set by hand is for: fields set to dye grow dye plants)
  const workOfEntry = e => (e ? (SW.prepared && e.k === 'fields' && e.m === 'dye' ? 'dyeplants' : WORK_OF[e.k]) : null);
  // (B1's review: a place whose works from the land were read with the switch prepared on and are reckoned with it off: its dye
  // fields are fields as before, in their place among its works. Before, reckoning it threw)
  // (B1's review: a list by hand as a mark, whatever the order of its entries' fields, as a world file writes and reads them: what the
  // app keeps of a list it made at a takeover (took), and what the trade compares it with, see compute)
  const listMark = list => (Array.isArray(list) ? JSON.stringify(list.map(e => (e && typeof e === 'object' ? [e.k, e.lv || 0, e.n || 0, e.s || '', e.m || '', e.plan ? 1 : 0, e.d || 0, e.board ? 1 : 0] : null))) : null);
  const plainDoes = c => {
    if (SW.prepared || !c || !c.does || c.does.dyeplants == null) return c;
    const d = {};
    for (const a in c.does) { if (a !== 'dyeplants') d[a] = c.does[a]; else if (c.does.farming == null) d.farming = c.does.dyeplants; }
    return Object.assign({}, c, { does: d });
  };
  // What a unit of land is worth to a place of a kind that works it for a thing (its take counted in).
  const pays = (cls, a) => { const y = LIVING[a].gives; let w = 0; for (const g in y) w += y[g] * GOODS[g].worth; return w * LAND_WORK[cls].works[a][0]; };
  // The works from the land a place has: { work: take }. c: { cls, living, buildings, mean: how good each sort of
  // land is, taken over all its reach (by sort: 0 and up) }. With its buildings chosen by hand (c.buildings: see
  // fit) it has the works of the land buildings in that list, whatever its land is like, and the one its kind is
  // nothing without. Set to one work from the land on an older map (c.living), it does that one; set to nothing,
  // none. Else every work of its kind that its land is good enough for, the best-paying first and no more than its
  // kind has at a time; and always the one its kind is nothing without.
  function does(c) {
    const K = LAND_WORK[c.cls], out = {};
    if (!K || c.living === 'none') return out;
    if (Array.isArray(c.buildings)) {
      let soil = false; // (fields and pasture are one ground: of the two, the one listed first)
      for (const e of c.buildings) {
        const a = workOfEntry(e), tk = a ? takeOf(K, a) : null;
        if (!a || !tk || out[a]) continue;
        if (LIVING[a].ground === 'soil') { if (soil) continue; soil = true; }
        out[a] = tk[0];
      }
      if (c.cls === 'farm' ? !soil : K.first && !out[K.first]) {
        const auto = does({ cls: c.cls, living: 'auto', mean: c.mean }), a = c.cls === 'farm' ? (auto.herding ? 'herding' : 'farming') : K.first;
        out[a] = K.works[a][0];
      }
      return out;
    }
    const set = c.living && c.living !== 'auto' && can(c.cls, c.living) ? c.living : null;
    if (set && LIVING[set].land) { out[set] = K.works[set][0]; return out; }
    const mean = c.mean || {}, at = a => mean[LIVING[a].land] || 0, worth = a => pays(c.cls, a) * at(a);
    let open = Object.keys(K.works).filter(a => at(a) >= K.works[a][1] && at(a) > 0);
    if (open.includes('farming') && open.includes('herding')) {
      // (fields where the soil is good enough for them, unless herds pay better; on poorer soil herds, unless
      // there is no pasture to speak of either)
      const plough = at('farming') >= FIELDS ? worth('farming') >= worth('herding') : at('herding') < LIVING.herding.carry[0] && worth('farming') > worth('herding');
      open = open.filter(a => a !== (plough ? 'herding' : 'farming'));
    }
    open.sort((a, b) => worth(b) - worth(a) || (a < b ? -1 : 1));
    // (what its kind is nothing without it does whatever its land is like: foresters fell, a mine digs; a farm has
    // its fields or its pasture)
    if (SW.must && K.first && !open.includes(K.first) && (c.cls !== 'farm' || !open.length)) open.unshift(K.first);
    open = open.slice(0, K.most);
    if (!open.length && K.first) open = [K.first];
    for (const a of open) out[a] = K.works[a][0];
    return out;
  }
  // (a place set to one craft on an older map has CRAFT_ALL_IN of its hands for it, at any stage)
  const CRAFT_ALL_IN = 0.8;

  // ----- buildings -----
  // A place has buildings, and its buildings are what win, make and need things. Every building has a level, 1 to
  // 5, and none stands higher than the stage of its place; a place may have several of a kind. There are five sorts:
  //   shelter houses its hands (HOUSES: how many, by level). A place of a kind and stage houses POP[kind][stage]:
  //   they eat there, and wear and wear out what their people need a head (LEVEL: needs). Nobody comes from
  //   elsewhere to work: every building is worked by hands the place itself houses. A tavern lodges a few more
  //   than its districts hold (INN), who eat like the rest and work like the rest;
  //   what makes a place of its kind (CIVIC: a town's market and its watch, a garrison's ramparts, a temple's
  //   sanctuary, a capital's court): one each, of the level its kind attains at its stage;
  //   land buildings turn the land a place holds into food, timber, stone, ore, wool and hides: one for each work
  //   from the land (LAND_OF). A land building of level L works the land a place of its kind reaches at stage L, so
  //   one of the level of the place works all it holds; it wants RHO hands for every unit of that land it works.
  //   Several of one work share its land (where its kind builds none as high as its stage, it has several: see
  //   landRows), and want between them the hands for the land they work, never for more than the place holds;
  //   workshops make one good each (SHOP_OF), by the recipe of their people (LEVEL: works). SHOP: the work one of
  //   each level holds, in hands at the recipe's rate, and the crew that takes at full work: a big one does its
  //   work with fewer hands than several small ones. Beside every bloomery stands a charcoal pit of its level (PIT:
  //   its crew), where the timber the smelting burns goes (the recipe's fuel);
  //   and a craftsmen's guild: a place has so many kinds of craft by itself (OWN), and one more for every level of
  //   guild (GUILD.most: how many levels a kind may hold, by its stage).
  // What a kind must have, may have and never has is laid down by SHELTER and CIVIC (must), LAND_WORK (first: must;
  // the other works: may, where the land is good enough), CRAFT (may, from a stage on, where it is asked for), and
  // by GUILD.most and INN.from (may); everything else it never has. See lists().
  // What a kind of place needs on top of its hands' needs (LEVEL: extra) is the upkeep of its buildings, each good
  // by the building that bears it (BEARS): a building of level L in a place of the kind bears what POP[kind][L] hands
  // did before there were buildings (the districts of a town or city: by the heads they house). So a place whose
  // buildings are all of the level of its stage needs what it always did; and one whose kind builds its wall or
  // its market no higher than a level below its stage needs that much less of what that building bears.
  // No building stands higher than its kind of place may build it (the caps of the catalogue of buildings, see
  // js/catalogue.js): a village's fields and its palisade stop at level 3, a city's wall at 4, and only a fortress
  // has ramparts of level 5. Where a place wants more than one building of that level does, it has several (homes,
  // workshops, land buildings); what makes it of its kind it has once, at the level it attains.
  // SW: what of this is in force (for trying each part by itself; with pass2 'could', man 'tilled', and guild,
  // fuel and must off, the trade is reckoned as before there were buildings. With caps and share off: as before
  // there were caps by kind. caps: the caps of the catalogue hold; share: the land buildings of one work share its
  // land, see profile).
  // (grain: fields win grain, which households cook whole and mills and bakeries set by hand make into flour and
  // bread (T013); off, fields win food, as before. With no mill and no bakery the trade is the same either way)
  // (catch: fishing and hunting win the catch, which households eat fresh and smokehouses set by hand preserve (T014);
  // off, they win food, as before. Without a smokehouse the trade is the same either way)
  // (milk: herds give milk and fresh meat, which households eat, and dairies set by hand make into cheese and butter
  // (T015); off, food, as before. Without a dairy the trade is the same either way)
  // (services: a guild set by hand with no crafts to gather beyond its place's own is out of use, and a freight yard
  // carries what leaves its place further (T027); off, the guild stands and the yard carries no further, as before.
  // A warehouse and a freight yard stand only where set by hand, either way)
  // (methods: a people builds some functions its own way where its place can keep it, see METHODS (T030 on); off, every
  // people builds the ordinary way)
  // (plan: a place that builds for itself sets up the processors its first reckoning shows it wants, see PLANNER (T036);
  // off, processors stand only where set by hand)
  // (home: home industry is a fallback at a loss, see HOMEMADE (T046); off, grain cooked whole feeds as much as bread, and a
  // tavern serves any food, as before)
  // (fibres: wool and hides are two goods, P002 of the production chains: herds win both, game hides; spinning houses and
  // looms take wool, never hides, and tanneries and scriptoria hides, never wool; a primitive people wears hides first, and
  // wool for what hides cannot meet. Off, "wool and hides" one good, as before (baseline T053.R03))
  // (weave: spinning and weaving a real chain, P003: the looms weave yarn by its own recipe (refined), faster than raw wool,
  // which they weave as before where they have no yarn; a bigger place whose looms used raw wool plans a spinning house
  // beside them (CHAIN_PLAN). Off, yarn stands in for wool at the looms at wool's rate, and spinning houses stand only
  // where set by hand, as before (baseline P002))
  // (tailor: clothing a real chain, P004: four peoples dress their own way (DRESS), with their need of cloth; a bigger place
  // whose people, or the places around it, went short of cloth plans a tailor's shop, where a fifth less cloth meets that
  // need, and its clothing comes only with the cloth it is cut of (sewAt). Off, as P003.R01 left it (baseline P003.R01))
  // (fittings: leather's outlets, P005: an armoury straps what it can with leather (straps and scabbards), 0.15 a piece, a
  // quarter more arms a pair of hands; the leather comes at leather's turn for crafts, after the fine wares' pool and the
  // linings; without it, arms as before. And, with fibres, a bigger place plans a tannery where hides gather and leather is
  // wanted, by running water (tanOf). Off, as P004 left it (baseline P004))
  // (prepared: prepared materials into crafts, P006: a bloomery smelts sorted ore by its own recipe (refined), faster and with
  // a fifth less ore, and raw ore at a loss where no ore yard sorts for it (PREP_LEVEL); a place that sizes its own bloomery
  // sets an ore yard beside it (sortPlan), and reckons the two as one in its first reckoning (compWorks). Off, as P005 left it)
  // (accounts: the accounts of every craft, P007 (bundle B2): of each place, what each of its crafts made, lost, its hands, each good
  // it took (the refined form and the raw good apart), its lining, its straps and the fuel it burnt (p.crafts), of each good it won
  // or had, where it went (p.flows), and by form what came to it and went from it, with whom (p.formIn, p.formOut: the report names
  // those places). Bookkeeping only, after the trade is reckoned: the trade is the same on and off; the report's chains follow the
  // approved design's eighteen (js/report.js, CHAIN_DEF). Off, no such accounts and the report's chains as B1 left them)
  // (repairs: P011's repairs of the trade (bundle B3; output/economy-handoffs/P011/findings.md): a craft that does not make clothing
  // never has clothing as its cloth (A01, with tailor); nothing had below nought (C02); a people's furnace with no stone within reach
  // smelts the common way (C01, with prepared and the methods). Off, the trade as B2 left it, so that the comparisons with the
  // baselines before (P006 with the accounts off, P004, P003.R01, P002, T053.R03) stay exact)
  // (plainMends: the plain report page's mends of V013 (the owner's answer to Q12 of V002; js/report.js, html): its partners
  // outside report scope the one sum, its narrow window and its print breaks. Not of the trade: nothing here reads it, and the
  // trade is the same on and off. Off, the plain page as P011 wrote it, byte for byte, so that the comparisons with the baselines
  // before (P011, P006, P004, P003.R01, P002, T053.R03) stay exact)
  const SW = { pass2: 'built', man: 'crews', guild: true, fuel: true, must: true, ownFirst: false, tavernAuto: true, caps: true, share: true, grain: true, catch: true, milk: true, forge: true, engines: true, defence: true, services: true, methods: true, plan: true, home: true, chains: true, fibres: true, weave: true, tailor: true, fittings: true, prepared: true, accounts: true, repairs: true, plainMends: true };
  // (B2's review: the accounts are kept only of the trade as the whole queue made it: wool and hides apart, yarn, the tailor, the
  // fittings and prepared materials, which their chains are built of. With any of those switches off, no accounts, as with
  // accounts off: the report and the Trade window as B1 left them)
  const accountsOn = () => !!(SW.accounts && SW.fibres && SW.weave && SW.tailor && SW.fittings && SW.prepared);
  // (chains: a bigger place plans more than a mill and a bakery, see CHAIN_PLAN, and a plan its hands cannot man is cut
  // back step by step (T047); it bakes its tavern's board itself where too little processed food comes, plans a sawmill or a
  // mason's yard only where the raw stuff will be there for it, and what a craft is given to make has its own place's raw
  // stuff set aside at once (T047.R01); who holds a shared processor is decided once, its mill and bakery sized for those
  // who leave their grain to it, and a tavern may rest on a neighbour's bread once the plans stand (T047.R02); off, as T046,
  // with T046's own tavern rule and its loose share as repaired in
  // T047.R01 (a tavern's board is what must be processed food; one resting on a bakery it plans goes with that bakery))
  // Home industry (T046, the user's correction of 15 October): a household that cooks its grain whole keeps itself alive,
  // but wastes much of it: a load cooked whole meets grain of a load of food need, where milled and baked it gives 1.2 to
  // 1.3 loads of bread. A small place without a mill and a bakery lives so; a bigger one gains by processing. And a
  // tavern's lodgers and boarders live on processed food (bread, provisions, cheese): a tavern stands only where that came.
  const HOMEMADE = { grain: 0.75 };
  const homeGrain = () => (SW.home ? HOMEMADE.grain : 1);
  // The level a building can stand at in a place of a kind and stage: the lower of the stage and what its kind may
  // build of it. capOf: how high its kind may build it at all.
  const capOf = (k, cls) => (SW.caps ? Catalogue.cap(k, cls) : 5);
  const attain = (k, cls, s) => (SW.caps ? Catalogue.attainable(k, cls, s) : s);
  // (least: a craft whose hands were at less work than this gets no workshop; head, more: a workshop is built for
  // so many times the work that was asked, and at least so much more: never for more than the craft's room)
  const PLAN = { least: 0.05, head: 1.25, more: 0.1 };
  // (dependency planning, T036: a place plans a mill and a bakery where its households cooked at least least loads of
  // grain whole a season in the first reckoning, and no place within the grain's reach cooked more; its processors stand in group 4, staffed from what its land leaves)
  const PLANNER = { least: 2, group: 4 };
  // (T047: what a bigger place plans besides its mill and bakery: for each raw good its people use as it is, the processor
  // whose made form goes further, as [raw good, made form] in the order they are given up where hands fall short, the last
  // first. bigPlace: those that plan them, towns and cities, and villages, harbours and temples from stage 4 on; smaller
  // places live on home industry)
  // (not the tailor's shop. T047 left it out for an accounting point: beside looms the wool counted as their input seemed
  // short of what their recipes ask. T052 found that to be the checks' reading, which took the clothing cut of the bolts
  // for cloth woven of wool; the trade was right. Planning one would change the trade of a map, and is not done here.
  // P004 plans it, under SW.tailor: see sewOf)
  const CHAIN_PLAN = [['timber', 'boards'], ['stone', 'blocks']];
  // (P003, under SW.weave: and a spinning house beside looms that used raw wool, given up last where hands fall short, as
  // spinning spares the weavers more hands than it takes. chainPlan: the list as the switch has it)
  // (P004, under SW.tailor: and a tailor's shop, given up first where hands fall short, as it spares cloth, not hands)
  const CHAIN_WEAVE = [['wool', 'yarn']].concat(CHAIN_PLAN), CHAIN_TAILOR = [CHAIN_PLAN.concat([['cloth', 'clothing']]), CHAIN_WEAVE.concat([['cloth', 'clothing']])];
  // (P005, under SW.fittings with fibres: and a tannery, last, so given up first where hands fall short: it spares no hands and
  // tans hides nobody took. The lists with it are kept, so that each is the same list every time)
  const CHAIN_TAN = new Map(), withTan = l => { if (!CHAIN_TAN.has(l)) CHAIN_TAN.set(l, l.concat([['hides', 'leather']])); return CHAIN_TAN.get(l); };
  // (P006, under SW.prepared: and a smokehouse and a dairy, last of all, so given up first where hands fall short: they spare no
  // hands and lose some of what they take; each where its catch or milk is won at all (SW.catch, SW.milk). See spoilOf)
  const CHAIN_SPOIL = new Map(), withSpoil = l => { const k = (SW.catch ? 1 : 0) + (SW.milk ? 2 : 0); if (!CHAIN_SPOIL.has(l)) CHAIN_SPOIL.set(l, []); const c = CHAIN_SPOIL.get(l); if (!c[k]) c[k] = l.concat(SW.catch ? [['catch', 'provisions']] : [], SW.milk ? [['milk', 'cheese']] : []); return c[k]; };
  const chainPlan = () => { const l0 = SW.tailor ? CHAIN_TAILOR[SW.weave ? 1 : 0] : SW.weave ? CHAIN_WEAVE : CHAIN_PLAN, l = SW.fittings && SW.fibres ? withTan(l0) : l0; return SW.prepared ? withSpoil(l) : l; };
  // (P006: the processors that preserve food, planned by what would otherwise go unsold, see spoilOf)
  const SPOIL_FORMS = ['provisions', 'cheese'];
  // (of a made form, the good it is made of: what a refined way's form stands for in a recipe's inputs, P003)
  const RAW_OF_FORM = { yarn: 'wool', boards: 'timber', blocks: 'stone', prepared: 'ore', clothing: 'cloth' };
  const bigPlace = q => q.cls === 'town' || q.cls === 'city' || (q.stage >= 4 && (q.cls === 'village' || q.cls === 'harbor' || q.cls === 'temple'));
  const HOUSES = { homes: [1, 2, 3, 4, 6], farmhouse: [1, 1.5, 2, 3, 4], barracks: [2, 3, 4, 6, 8], guardroom: [0.5, 0.5, 1, 1.5, 2], cells: [0.5, 1, 2, 4, 6] };
  const SHELTER = { village: 'homes', town: 'homes', city: 'homes', harbor: 'homes', mine: 'homes', quarry: 'homes', forester: 'homes', farm: 'farmhouse', fortress: 'barracks', tower: 'guardroom', temple: 'cells' };
  // (what makes a place of its kind, by kind: from which stage it stands there; crew: the share of the hands a place
  // of the kind and that level houses, where another than `crew` by kind)
  const CIVIC = {
    market: { town: 1, city: 1, crew: 0.05 }, walls: { town: 1, city: 1, crew: 0.05 }, palisade: { village: 5, harbor: 5, crew: 0.03 },
    ramparts: { fortress: 1, tower: 1, crew: 0.5, by: { tower: 1 } }, sanctuary: { temple: 1, crew: 0.4 },
  };
  const LAND_OF = { farming: 'fields', herding: 'pasture', fishing: 'wharf', woodcutting: 'forestry', hunting: 'lodge', quarrying: 'quarrypit', mining: 'mineshaft' };
  // (P006: pottery and jewellery are made in workshops, before wares, so that workshops stay wares' own; dyed clothing in dye works)
  const SHOP_OF = { woodwork: 'workshops', manuscripts: 'workshops', pottery: 'workshops', jewellery: 'workshops', fineclothing: 'dyeworks', iron: 'bloomery', cloth: 'looms', tools: 'smithy', arms: 'armoury', wares: 'workshops', engines: 'engineworks', flour: 'mill', bread: 'bakery', provisions: 'smokehouse', cheese: 'dairy', boards: 'sawmill', blocks: 'masonry', prepared: 'oreyard', yarn: 'spinning', clothing: 'tailoring', leather: 'tannery', refitted: 'repairs', serviced: 'repairs', mended: 'repairs' };
  const WORK_OF = {}, GOOD_OF = {};
  for (const a in LAND_OF) WORK_OF[LAND_OF[a]] = a;
  // (P006: dye plants grow on fields, set to dye by hand: { k: 'fields', m: 'dye' }; set after WORK_OF, whose fields stay farming's)
  LAND_OF.dyeplants = 'fields';
  for (const g in SHOP_OF) GOOD_OF[SHOP_OF[g]] = g;
  const RHO = { farming: 1, herding: 1, fishing: 0.8, woodcutting: 0.7, hunting: 0.18, quarrying: 1.1, mining: 1.1, dyeplants: 1 };
  const SHOP = { does: [0.7, 1.4, 2.1, 2.8, 4.2], crew: [0.7, 1.3, 1.9, 2.4, 3.4] }, PIT = [0.15, 0.3, 0.4, 0.55, 0.85];
  // (FUEL.least: what a bloomery still makes with no charcoal at all, of what its hands could: 1 would be a keep
  // that stops nothing, 0 no timber, no iron)
  const FUEL = { least: 0.5 };
  // (P007: what work that made so much and lost so much for want of fuel burnt of a fuel at so much a load, by that rule: with all
  // the fuel it wanted it lost nothing; with none it made FUEL.least of what its hands could. The building cards (js/app.js, fuelOf)
  // and the trade's accounts (p.crafts) both reckon by it)
  const burnt = (made, lost, rate) => (lost > 0 && FUEL.least < 1 ? Math.max(0, made - lost * FUEL.least / (1 - FUEL.least)) : made) * rate;
  const OWN = { village: 1, town: 2, city: 2, harbor: 1, mine: 1, fortress: 1, temple: 1 };
  // (crew: a level's; most: the levels a kind may hold, by stage; auto: from which stage a place builds one for
  // itself, where that is later than it may have one)
  const GUILD = { crew: 0.1, most: { village: [0, 0, 1, 1, 1], town: [0, 0, 1, 1, 1], city: [4, 4, 4, 4, 4], mine: [0, 0, 0, 0, 1] }, auto: { village: 4 } };
  // (how many kinds of craft a place had at a time before there were guilds: for SW.guild off)
  const MOST = { village: [1, 1, 1, 1, 1], harbor: [1, 1, 1, 1, 1], fortress: [1, 1, 1, 1, 1], temple: [1, 1, 1, 1, 1], mine: [1, 1, 1, 1, 2], town: [2, 2, 3, 3, 3], city: [9, 9, 9, 9, 9] };
  // (a tavern: how many it lodges, how many of them keep the house, and the food on its board; from which stage a
  // kind may have one; fed: a place builds one for itself only where those who feed it had so many times its
  // lodgers' food to spare)
  const INN = { lodges: [0.3, 0.6, 1, 1.5, 2], staff: [0.05, 0.1, 0.15, 0.2, 0.3], board: [0.1, 0.2, 0.3, 0.4, 0.6], from: { town: 1, city: 1, village: 2, harbor: 2, mine: 2, temple: 3, quarry: 3, forester: 3 }, fed: 2 };
  // ----- reserve ideals (ticket T042) -----
  // What a place's people would like to keep in reserve, as an ideal and nothing more (design 1.9). For each good it
  // uses itself this season (p.got: households, upkeep and crafts' inputs alike; what passes through or is sold on is
  // not its own use), so many seasons of that use as its nation's domestic policy prefers (pref, 1 to 4; RESERVE_MORE:
  // the goods a policy gives particular attention, a season more, four at most). Against it the room its stores have
  // for that good: a granary for food, a fuel store and a timber yard for timber, an arsenal for arms, and warehouses'
  // room for any good, shared out as far as the others leave each short of its ideal; said in seasons of that use.
  // outlook: how it stands to fill it from what it has now: short (it goes short of it now), imports (it has some of
  // it from others), own (its own making covers it). plan: whether it would add room: enough (its room meets the
  // ideal), needs (it goes short of food or timber now: its needs first), room (as far as its kind and hands allow).
  // Nothing is stored, no season passes, nothing is asked or made for it, and a place short now stays short.
  const RESERVE_MORE = { woodland: ['timber'], delving: ['tools'], artisan: ['iron', 'cloth'], seafaring: ['timber', 'cloth'], courtly: ['wares'], learned: ['tools'] };
  function reserveOf(p, pref, policy) {
    const P = Math.max(1, Math.min(4, Math.round(+pref || 1))), more = RESERVE_MORE[policy] || [], room = {}, add = (g, q) => { room[g] = (room[g] || 0) + q; };
    let shared = 0;
    for (const r of p.rows || []) {
      const lv = r.lv - 1, n = r.n || 1, h = r.holds || 1;
      if (r.k === 'granary') add('food', n * GRANARY.holds[lv] * h);
      else if (r.k === 'fuelstore') add('timber', n * LIVE.fuelstore.holds[lv] * h);
      else if (r.k === 'timberyard') add('timber', n * YARD.holds[lv]);
      else if (r.k === 'arsenal') add('arms', n * MILITARY.holds[lv] * h);
      else if (r.k === 'warehouse') shared += n * SERVICE.holds[lv];
    }
    const out = { pref: P, policy: policy || null, goods: {} }, goods = order().filter(g => ((p.got && p.got[g]) || 0) >= 0.05);
    let gaps = 0;
    for (const g of goods) { const s = Math.min(4, P + (more.includes(g) ? 1 : 0)); out.goods[g] = { use: p.got[g], seasons: s, ideal: p.got[g] * s }; gaps += Math.max(0, out.goods[g].ideal - (room[g] || 0)); }
    const needs = ['food', 'timber'].some(g => p.lack && p.lack[g] && p.lack[g].q >= 0.05);
    for (const g of goods) {
      const o = out.goods[g], gap = Math.max(0, o.ideal - (room[g] || 0)), from = ((p.from && p.from[g]) || []).reduce((a, t) => a + t.q, 0);
      o.room = (room[g] || 0) + (gaps > 1e-9 ? Math.min(gap, shared * gap / gaps) : 0);
      o.roomSeasons = o.room / o.use;
      o.outlook = p.lack && p.lack[g] && p.lack[g].q >= 0.05 ? 'short' : from >= 0.05 ? 'imports' : 'own';
      o.plan = o.room >= o.ideal - 1e-9 ? 'enough' : needs ? 'needs' : 'room';
    }
    return out;
  }
  // ----- basic living (ticket T012) -----
  // Every place lives by water, cooking, fuel and shelter. Its households do all of it themselves, as part of their
  // shelter (T001 5.5): they fetch water from a stream, a lake or the shore within reach, cook at their hearths and
  // gather their firewood; that takes no building, no crew and no load of the trade, so a place lives as it always
  // did. Where its kind already needs timber (LEVEL: extra), its hearths burn part of that: hearth, a head a season
  // (carved out of it, never added). A camp (a kind's first stage housed in tents: H03's first form) wears out its
  // tents and keeps a campfire: part of its people's cloth (hides, for a primitive people) and of its kind's timber.
  // Built by hand (families F08, U01, U03): a kitchen cooks for up to so many hands (serves, by level) with its crew,
  // and burns less timber a head than hearths (fuel), and needs water within reach or a well; a well gives a place
  // water where it has none; a fuel store holds a reserve of firewood (holds: loads, capacity only, nothing stored).
  const LIVE = {
    hearth: 0.08,
    kitchen: { serves: [2, 4, 8, 14, 24], crew: [0.1, 0.2, 0.35, 0.55, 0.8], fuel: 0.04 },
    water: { crew: [0, 0.05, 0.1, 0.2, 0.35] },
    fuelstore: { holds: [0.5, 1, 2, 4, 8] },
    camp: { tents: 0.05, poles: 0.04, fire: 0.06 },
  };
  const LIVING_KEYS = ['kitchen', 'water', 'fuelstore'];
  // ----- defences (ticket T025) -----
  // A place's perimeter (its walls, palisade or ramparts: what makes it of its kind) keeps what it is built of, by its
  // form (the catalogue's: timber to level 3, stone above): a village's and a harbour's palisade keeps timber (palisade),
  // as a town's, a city's and a garrison's walls keep the stone and timber their kind needs (BEARS). Built by hand: a
  // gate (D02), fighting works (D03) and a lookout (D04; a tower's ramparts are its lookout already). Each has its crew
  // (guards, sentries: crew), keeps what its form is built of (keep; timber below level stone, stone from it; a gate
  // iron for its fittings, iron a level) and guards the place against plunder: what is taken from it by force is less by
  // shield a level, as far as it is manned, and by no more than most in all. No battles are fought.
  const DEFENCE = {
    keys: ['gate', 'bastions', 'lookout'],
    crew: { gate: [0.05, 0.1, 0.2, 0.35, 0.5], bastions: [0.1, 0.2, 0.4, 0.7, 1], lookout: [0.03, 0.06, 0.12, 0.2, 0.3] },
    keep: { gate: [0.05, 0.1, 0.15, 0.25, 0.4], bastions: [0.1, 0.2, 0.35, 0.6, 1], lookout: [0.05, 0.1, 0.15, 0.25, 0.4] },
    stone: 3, iron: { gate: 0.02 }, shield: { gate: 0.03, bastions: 0.04, lookout: 0.02 }, most: 0.5,
    palisade: [0.05, 0.1, 0.2],
  };
  // ----- military life (ticket T026) -----
  // Built by hand, where a kind may have them: training grounds (D05: instructors, who train so many of the garrison's
  // hands a season, wearing arms in drill), an arsenal (D06: room for arms; it makes none), stables (D07: mounts for so
  // many riders, eating fodder, which is food), a command (D08: officers, by level) and siege engineering (D09: engines
  // of war built and kept of timber, tools and iron). Each has its crew (crew) and keeps what it uses (keep, by level).
  // What a garrison has of them is told as its readiness: shares, each plain (see readyOf), no score of them all.
  const MILITARY = {
    keys: ['training', 'arsenal', 'stables', 'command', 'siegeworks'],
    crew: { training: [0.05, 0.1, 0.2, 0.35, 0.5], arsenal: [0.02, 0.04, 0.08, 0.12, 0.2], stables: [0.05, 0.1, 0.2, 0.35, 0.5], command: [0.05, 0.1, 0.15, 0.25, 0.4], siegeworks: [0.1, 0.2, 0.4, 0.7, 1] },
    keep: { training: { arms: [0.02, 0.04, 0.08, 0.15, 0.25] }, stables: { food: [0.2, 0.4, 0.8, 1.4, 2.4] }, siegeworks: { timber: [0.1, 0.2, 0.4, 0.7, 1], tools: [0.02, 0.04, 0.08, 0.14, 0.2], iron: [0.02, 0.04, 0.08, 0.14, 0.2] } },
    trains: [2, 4, 8, 14, 24], holds: [0.5, 1, 2, 4, 8], mounts: [1, 2, 4, 7, 12],
  };
  // ----- trade and civic services (ticket T027) -----
  // Built by hand, where a kind may have them: a warehouse (C05: room for goods, holds by level; it makes nothing and
  // stores nothing as the seasons go; storekeepers, and timber for its roofs) and a freight yard (C06: carts and pack
  // animals that carry the loads leaving its place further, by reach a level, as far as it is manned, no more than
  // most in all; they eat fodder, which is food, and wear timber). Each has its crew and keep by level.
  const SERVICE = {
    keys: ['warehouse', 'freight'],
    crew: { warehouse: [0.02, 0.04, 0.08, 0.14, 0.24], freight: [0.05, 0.1, 0.2, 0.35, 0.6] },
    keep: { warehouse: { timber: [0.02, 0.04, 0.08, 0.14, 0.24] }, freight: { food: [0.1, 0.2, 0.4, 0.7, 1.2], timber: [0.05, 0.1, 0.15, 0.25, 0.4] } },
    holds: [2, 4, 8, 14, 24], reach: [0.05, 0.1, 0.15, 0.2, 0.3], most: 0.5,
  };
  // ----- ship facilities (ticket T028) -----
  // Built by hand, where a kind may have one, and only at a place with a harbour: a shore a ship can lie at (C07; no
  // river is navigable in the trade). Three scales by level, each with what the one below it does: a boat beach and a
  // boat shed (levels 1 and 2) mend boats, its fishers' working boats; a boat yard (3) refits ships too, those that carry
  // its trade by sea; a shipyard and great shipworks (4 and 5) build ships besides. Each as far as it is manned: boats,
  // the fishers' hands whose boats it keeps; ships, the loads a season it refits for; hulls a season, as far as its
  // timber, canvas (cloth) and fittings (iron) came too. A fishing wharf keeps its own boats, as before. It makes no
  // good: a ship is no good of the trade.
  const SHIP = {
    keys: ['shipyard'],
    crew: { shipyard: [0.1, 0.2, 0.4, 0.8, 1.5] },
    keep: { shipyard: { timber: [0.05, 0.1, 0.2, 0.6, 1.2], cloth: [0.02, 0.04, 0.08, 0.25, 0.5], iron: [0.01, 0.02, 0.04, 0.12, 0.25] } },
    boats: [2, 4, 8, 14, 24], ships: [0, 0, 10, 20, 40], hulls: [0, 0, 0, 1, 2],
  };
  // ----- institutions and public services (ticket T029) -----
  // Built by hand, where a kind may have them: cells (H05, a temple's shelter; elsewhere religious lodging, which
  // houses novices and pilgrims as a temple's cells house its people, HOUSES.cells, who eat and work like the rest;
  // only beside a sanctuary), a sanctuary beyond a temple's own (C03: a shrine), an archive (C08: records and learning),
  // an infirmary (C09: care, by fresh water within reach or a well, on linen, which is cloth), drains (U02: waste kept
  // from the water) and a fire watch (U04: by water too, with tools). Each set by hand has its crew and keep by level
  // and serves so many hands (an archive: so many loads of the place's trade, whose accounts it keeps), as far as it is
  // manned and as far as what it keeps came; a temple's own sanctuary keeps the rites of its hands by its level, as far
  // as manned and as far as its wares came. That is all: no disease, no fire and no blessing are reckoned, and no
  // people's faith or culture adds to any of it; where none stands, its households do without, as they always have.
  const CARE = {
    keys: ['cells', 'sanctuary', 'archive', 'infirmary', 'drains', 'firewatch'],
    crew: { cells: [0.02, 0.04, 0.08, 0.14, 0.24], sanctuary: [0.05, 0.1, 0.2, 0.3, 0.4], archive: [0.02, 0.05, 0.1, 0.2, 0.35], infirmary: [0.03, 0.06, 0.12, 0.24, 0.4], drains: [0.03, 0.06, 0.12, 0.2, 0.35], firewatch: [0.03, 0.06, 0.12, 0.2, 0.35] },
    keep: { cells: { timber: [0.02, 0.04, 0.08, 0.12, 0.2], stone: [0, 0, 0.04, 0.08, 0.15] }, sanctuary: { stone: [0.02, 0.04, 0.08, 0.15, 0.25], wares: [0.01, 0.02, 0.04, 0.08, 0.15] }, archive: { wares: [0.01, 0.02, 0.05, 0.1, 0.2] },
      infirmary: { cloth: [0.02, 0.04, 0.08, 0.15, 0.25] }, drains: { tools: [0.01, 0.02, 0.04, 0.07, 0.12] }, firewatch: { tools: [0.01, 0.02, 0.04, 0.07, 0.12] } },
    serves: [5, 10, 20, 35, 60], records: [5, 10, 20, 35, 60], water: ['infirmary', 'firewatch'],
  };
  // ----- cultural methods (tickets T030 to T035) -----
  // A people builds some functions its own way (the design's catalogues, 2.4). What a way changes is what a building
  // takes in, keeps up or wants hands for: never what it makes, and never a bonus beside its people's aptitude, which is
  // applied once, as before (worksOf). A way stands only where its place can keep it: its home land within reach, at
  // least least of it, and a living way water too (fresh water within reach or a well); elsewhere the people build the
  // ordinary way under their own names. Behind the switch methods, off while a map is made.
  //   sylvan (T030): a root-bellows smelter fires its charcoal with care, a quarter less timber for its iron, and its
  //   exacting work wants a fifth more hands; a living thorn rampart (a palisade, a town's walls) is grown and pruned:
  //   arborists' hands in place of most of its timber or stone; bough dwellings (homes) are living too: arborists' hands
  //   in place of some of the timber they are built of (never the firewood their hearths burn).
  //   mountain (T030): a draft-shaft furnace keeps its heat through sustained batches, less charcoal for its iron, but its
  //   thick refractory stonework is repaired with stone as it works, and its furnace crews and ventilation want a tenth
  //   more hands; an ashlar curtain (a palisade) keeps stone where timber was; underhall dwellings (homes) are cut in the
  //   rock: stone in place of the timber they are built of, and their air and water work wants hands.
  //   heartland (T031): communal bakehouses, where farms feed them (farmland within reach), bake with a fifth less fuel
  //   a loaf; homes of levels 4 and 5 are of masonry: half the timber they are built of is kept as stone, and masons
  //   want hands (below that, timber framing as any people's).
  //   northern (T031): a hearth-bellows furnace works enclosed against wind and cold: a tenth less charcoal, and its
  //   draught and its fire precautions want 15% more hands; insulated longhouses lose less heat: their hearths burn a
  //   fifth less; granaries, barns and fuel stores are sized for long winters, half as much room again. None of it is ice
  //   or snow, so it wants no own ground.
  //   desert (T032), on dry open ground (little woods within reach) and by water: a wind-draft smelter's flues draw the
  //   wind in place of the bellows, a tenth fewer hands, as much charcoal; homes and walls of adobe keep half the timber
  //   or stone they are built of, and their resurfacing wants hands; covered ovens and shared hearths burn 15% less.
  //   tropical, jungle folk (T032), in dense woods: a clay-tower furnace gets no free heat (as much charcoal), and its lining is relined
  //   by hand, a tenth more hands; homes on raised floors under leaf roofs keep a fifth less timber, and their roofs
  //   want upkeep against the damp.
  //   marsh, fen folk (T033), on damp ground (fresh water within reach, not a well): a raised-hearth smelter keeps its
  //   hearth and its dry charcoal off the damp: stone for its platform as it works and a tenth more hands for its
  //   foundation checks and water protection, as much charcoal; homes on piles keep a fifth more timber, flood control
  //   wants hands, and peat cut by hand burns in place of a quarter of their hearths' firewood.
  //   maritime, seafarers (T033), at a harbour: salt and storms wear what is exposed: a fishing wharf's and a shipyard's
  //   timber, cloth and iron a fifth more. Their quayside bellows furnace is the same furnace under their own name: its
  //   difference is freight handling, not heat (a name only).
  //   holy (T034): a chapter furnace is a conventional furnace worked by a fraternity, its stone lining kept with care,
  //   stone as it works; a sanctuary's ceremonies want a quarter more fine wares (plain working buildings none).
  //   dark (T034): a vault-flue smelter's protected chamber keeps its exhaust, and its enclosed work is ventilated and
  //   watched for fire: stone as it works, 15% more hands. Their sealed vaults and protective rites are names only, as
  //   no hazard and no curse is reckoned. Neither has to do with alignment, and neither wants own ground.
  //   infernal, the fire or ashland peoples (T035): a refractory hearth furnace's firebrick lining is kept with stone as
  //   it works, and its carefully controlled air burns a little less charcoal; their homes are kept against heat and ash,
  //   filters, seals and screens, by hand. No geothermal heat: no heat source is modelled, so none replaces fuel.
  //   fungal (T035): a ceramic-gill furnace is a non-living refractory furnace, stone as it works and a little more hands,
  //   on ordinary charcoal; cultivated homes and root ramparts of living mycelium stand in place of some of their timber
  //   or stone, by water, and their substrate, pruning and ventilation want hands.
  // The twelve cultures and what of each is reckoned: see output/economy-handoffs/methods-manifest.md.
  // iron: fuel, what its charcoal burns of what it did; hands, how many times the hands a load; in, what it takes in
  // besides; bread likewise. perimeter, homes: keep, the share of what they are built of they still keep (the rest is
  // care); swap, what they keep in place of their timber, share, how much of it (all where not said); care, the hands
  // their care wants (a level of a perimeter; a head housed); above, only homes of a higher level; fire, what their
  // hearths burn of what they did. holds: how many times the room of a granary, a barn and a fuel store. dry: its own
  // ground is where there is less than so much woods within reach. damp: its own ground is where fresh water is within
  // reach; sea: where it has a harbour. wear: how many times what its exposed works keep (by key). rich: how many times
  // a building keeps a good, by key and good (a sanctuary's fine wares).
  const METHODS = {
    sylvan: { home: 'wood', least: 0.3, water: true, iron: { name: 'root-bellows smelter', fuel: 0.75, hands: 1.2 }, perimeter: { keep: 0.3, care: 0.02 }, homes: { keep: 0.6, care: 0.01 } },
    mountain: { home: 'rock', least: 0.3, water: false, iron: { name: 'draft-shaft furnace', fuel: 0.85, hands: 1.1, in: { stone: 0.04 } }, perimeter: { swap: 'stone' }, homes: { swap: 'stone', care: 0.01 } },
    heartland: { home: 'fert', least: 0.3, water: false, bread: { name: 'communal bakehouse', fuel: 0.8 }, homes: { above: 3, swap: 'stone', share: 0.5, care: 0.005 } },
    northern: { home: null, water: false, iron: { name: 'hearth-bellows furnace', fuel: 0.9, hands: 1.15 }, homes: { fire: 0.8 }, holds: 1.5 },
    desert: { dry: 0.2, water: true, iron: { name: 'wind-draft smelter', fuel: 1, hands: 0.9 }, homes: { keep: 0.5, care: 0.005, fire: 0.85 }, perimeter: { keep: 0.5, care: 0.02 } },
    tropical: { home: 'wood', least: 0.5, water: false, iron: { name: 'clay-tower furnace', fuel: 1, hands: 1.1 }, homes: { keep: 0.8, care: 0.01 } },
    marsh: { damp: true, water: false, iron: { name: 'raised-hearth smelter', fuel: 1, hands: 1.1, in: { stone: 0.02 } }, homes: { keep: 1.2, care: 0.015, fire: 0.75 } },
    maritime: { sea: true, water: false, wear: { wharf: 1.2, shipyard: 1.2 } },
    holy: { home: null, water: false, iron: { name: 'chapter furnace', fuel: 1, hands: 1, in: { stone: 0.02 } }, rich: { sanctuary: { wares: 1.25 } } },
    dark: { home: null, water: false, iron: { name: 'vault-flue smelter', fuel: 1, hands: 1.15, in: { stone: 0.02 } } },
    infernal: { home: null, water: false, iron: { name: 'refractory hearth furnace', fuel: 0.95, hands: 1, in: { stone: 0.03 } }, homes: { care: 0.01 } },
    fungal: { home: null, water: true, iron: { name: 'ceramic-gill furnace', fuel: 1, hands: 1.05, in: { stone: 0.02 } }, homes: { keep: 0.7, care: 0.015 }, perimeter: { keep: 0.5, care: 0.02 } },
  };
  // (the way a place's people build, where it can keep it: null where it builds the ordinary way)
  const methodOf = c => { const M = SW.methods && c && METHODS[c.culture]; if (!M) return null; const mean = (c.lands && c.lands.mean) || {}; return M.dry != null ? ((mean.wood || 0) < M.dry ? M : null) : M.damp ? (c.water !== false ? M : null) : M.sea ? (c.port ? M : null) : !M.home || (mean[M.home] || 0) >= M.least ? M : null; };
  // ----- the grain chain (ticket T013) -----
  // Fields win grain. Its households cook it whole (porridge and flat bread at the hearth: T001 5.5), as much as
  // they eat, wherever it comes to: so where no mill and no bakery stand, grain eaten whole is food from the field on,
  // and the trade is as it was. Built by hand: a mill makes flour of grain, a bakery bread of flour, burning timber,
  // with water within reach or a well; bread goes further than grain eaten whole (its recipe asks less than a load
  // of flour for a load of bread: more food from the same harvest). A place eats bread where it can have it, then
  // food, then grain cooked whole, each the nearest first: one need, asked of all three at once (see solve). A
  // granary has room for a reserve of grain and dry food (holds: loads), as an ideal: nothing is stored (T001 5.2).
  // (and since T014 the smokehouse, which preserves the catch: smoked, dried or (never) salted, see PRESERVE)
  // (and since T015 the dairy, which makes milk into cheese and butter, with water; and the barn, room for fodder
  // and shelter for the herds that eat it: holds, loads of fodder, capacity only)
  // (and since T016 the sawmill, which makes logs into boards, by hand power at levels 1 and 2 and by water above them
  // (SAW.water); and the timber yard, room to season timber: holds, loads, capacity only)
  // (and since T017 the mason's yard, which dresses rough stone into blocks; and the lime kiln, declared and never in
  // use: lime needs a lime-bearing rock, and no place reckons one: NEVER_KEYS)
  // (and since T018 the ore yard, which sorts ore by hand, and from level 4 on washes it, with water)
  // (and since T019 the spinning house and the tailor's. Dye works are never in use: dyeing needs dyestuffs, and no place
  // reckons dye plants or dye earths. NEVER_WHY: what a building never in use says)
  const CHAIN_KEYS = ['mill', 'bakery', 'smokehouse', 'dairy', 'sawmill', 'masonry', 'oreyard', 'spinning', 'tailoring', 'tannery', 'repairs'], STORE_KEYS = ['granary', 'barn', 'timberyard'], NEVER_KEYS = ['limekiln', 'dyeworks'], NEVER_WHY = { limekiln: 'lime', dyeworks: 'dyes' };
  // (P006, under the switch prepared: dye works are in use, with dye from dye fields and from ore: only the lime kiln is never)
  const NEVER_KEYS_PREP = ['limekiln'], neverKeys = () => (SW.prepared ? NEVER_KEYS_PREP : NEVER_KEYS);
  // (repairs: a repair shop mends no more than share of what its place needs of tools: T021)
  // (and refits a garrison's arms instead, at the kinds of place in arms: T022)
  const REPAIR = { share: 0.35, arms: ['fortress', 'tower'] };
  // (the specialties of workshops, set by hand (s): what each makes; pottery and jewellery need clay and gems, which no
  // place reckons; a temple keeps a scriptorium or makes fine wares, and nothing else: T023)
  const SPECIAL = { wares: 'wares', wood: 'woodwork', script: 'manuscripts' }, SPECIAL_OFF = { clay: 'clay', gems: 'gems' }, TEMPLE_SPECIAL = ['wares', 'script'];
  // (P006, under the switch prepared: potters of raw stone and jewellers of the gems an ore yard sorts out are workshops' specialties
  // too; none is out of use)
  const SPECIAL_PREP = Object.assign({}, SPECIAL, { clay: 'pottery', gems: 'jewellery' }), special = () => (SW.prepared ? SPECIAL_PREP : SPECIAL), specialOff = () => (SW.prepared ? {} : SPECIAL_OFF);
  const GRANARY = { holds: [3, 6, 12, 24, 48] }, BARN = { holds: [2, 4, 8, 14, 24] }, YARD = { holds: [4, 8, 16, 28, 48] }, SAW = { water: 3 };
  // (ore: an ore yard washes its ore from level wash on, in running water; workings of level deep and up are deep, and
  // keep up services of their own, supports of timber, drainage and air, by their own hands and keep: T018)
  const ORE = { wash: 4, deep: 4, services: ['supports', 'drainage', 'air'] };
  // (what is built by hand only: basic living, the grain chain, the granary)
  const HAND_KEYS = LIVING_KEYS.concat(CHAIN_KEYS, STORE_KEYS, NEVER_KEYS, DEFENCE.keys, MILITARY.keys, SERVICE.keys, SHIP.keys, CARE.keys);
  const BEARS = {
    town: { timber: 'homes', stone: 'walls', arms: 'walls', wares: 'market', engines: 'market' }, city: { timber: 'homes', stone: 'walls', arms: 'walls', wares: 'market', engines: 'market' },
    fortress: { timber: 'ramparts', stone: 'ramparts', arms: 'barracks', tools: 'barracks' }, tower: { stone: 'ramparts', arms: 'guardroom' },
    temple: { stone: 'sanctuary', wares: 'sanctuary' }, mine: { tools: 'mineshaft', timber: 'mineshaft', engines: 'mineshaft' },
    quarry: { tools: 'quarrypit', timber: 'quarrypit', engines: 'quarrypit' }, forester: { tools: 'forestry', engines: 'forestry' },
    farm: { tools: 'fields|pasture', engines: 'fields|pasture' }, harbor: { timber: 'wharf', cloth: 'wharf', tools: 'wharf' },
  };
  // The buildings there are: their sort, and what they are called (by how advanced the people are: primitive,
  // civilized, advanced; by the kind of place where that differs; some by their level). A workshop is called as its
  // people call the craft (LEVEL: works), but for the cloth-maker of a village or a fishing harbour.
  const ADV = ['primitive', 'civilized', 'advanced'];
  const BUILDINGS = {
    homes: { group: 'shelter', name: ['longhouses', 'residential district', 'residential district'], camp: ['longhouses', 'housing district', 'housing district'] },
    farmhouse: { group: 'shelter', name: 'farmhouse' }, barracks: { group: 'shelter', name: ['warriors’ hall', 'barracks', 'barracks'] },
    guardroom: { group: 'shelter', name: 'guardroom', high: 'chambers' }, cells: { group: 'shelter', name: 'cells' },
    tavern: { group: 'shelter', name: ['mead hall', 'tavern', 'inn'], temple: 'guesthouse' },
    market: { group: 'civic', name: 'market' }, court: { group: 'civic', name: 'court' }, sanctuary: { group: 'civic', name: 'sanctuary' },
    walls: { group: 'civic', name: 'town watch', high: 'town wall', city: 'city wall' }, palisade: { group: 'civic', name: 'palisade' },
    ramparts: { group: 'civic', name: 'ramparts', tower: 'lookout' },
    fields: { group: 'land', name: 'fields' }, pasture: { group: 'land', name: 'pasture' }, wharf: { group: 'land', name: ['fish weirs', 'fishing wharf', 'fishing wharf'] },
    forestry: { group: 'land', name: 'forestry camp' }, lodge: { group: 'land', name: 'hunter’s lodge' }, quarrypit: { group: 'land', name: 'quarry pit' },
    mineshaft: { group: 'land', name: ['ore diggings', 'mineshaft', 'mineshaft'] },
    bloomery: { group: 'craft' }, looms: { group: 'craft', village: 'tailor', harbor: 'tailor', mine: 'tailor', quarry: 'tailor', forester: 'tailor', farm: 'tailor' }, smithy: { group: 'craft' }, armoury: { group: 'craft' },
    workshops: { group: 'craft', temple: 'scriptorium' }, engineworks: { group: 'craft' },
    charcoal: { group: 'support', name: ['charcoal clamp', 'charcoal pit', 'charcoal kilns'] }, guild: { group: 'support', name: ['craft lodge', 'craftsmen’s guild', 'craftsmen’s guild'] },
    // (basic living, by hand: ticket T012)
    kitchen: { group: 'support', name: 'kitchen' }, water: { group: 'support', name: 'well' }, fuelstore: { group: 'support', name: 'fuel store' },
    // (the grain chain, by hand: ticket T013)
    mill: { group: 'craft' }, bakery: { group: 'craft' }, granary: { group: 'support', name: 'granary' },
    // (preserving, by hand: ticket T014)
    smokehouse: { group: 'craft' },
    // (the dairy and the barn, by hand: ticket T015)
    dairy: { group: 'craft' }, barn: { group: 'support', name: 'barn' },
    // (the sawmill and the timber yard, by hand: ticket T016)
    sawmill: { group: 'craft' }, timberyard: { group: 'support', name: 'timber yard' },
    // (the mason's yard and the lime kiln, by hand: ticket T017)
    masonry: { group: 'craft' }, limekiln: { group: 'craft', name: 'lime kiln' },
    // (the ore yard, by hand: ticket T018)
    oreyard: { group: 'craft' },
    // (the spinning house, the tailor's and the dye works, by hand: ticket T019)
    spinning: { group: 'craft' }, tailoring: { group: 'craft' }, dyeworks: { group: 'craft', name: 'dye works' },
    // (the tannery, by hand: ticket T020)
    tannery: { group: 'craft' },
    // (the repair shop, by hand: ticket T021)
    repairs: { group: 'craft' },
    // (a gate, fighting works and a lookout, by hand: ticket T025)
    gate: { group: 'support', name: 'gate' }, bastions: { group: 'support', name: 'fighting works' }, lookout: { group: 'support', name: 'lookout' },
    // (training grounds, an arsenal, stables, a command and siege engineering, by hand: ticket T026)
    training: { group: 'support', name: 'training grounds' }, arsenal: { group: 'support', name: 'arsenal' }, stables: { group: 'support', name: 'stables' }, command: { group: 'support', name: 'command' }, siegeworks: { group: 'support', name: 'siege works' },
    // (a warehouse and a freight yard, by hand: ticket T027)
    warehouse: { group: 'support', name: 'warehouse' }, freight: { group: 'support', name: 'freight yard' },
    // (a shipyard, by hand, at a harbour: ticket T028)
    shipyard: { group: 'support', name: 'shipyard' },
    // (institutions and public services, by hand: ticket T029; cells and a sanctuary are above)
    archive: { group: 'support', name: 'archive' }, infirmary: { group: 'support', name: 'infirmary' }, drains: { group: 'support', name: 'drains' }, firewatch: { group: 'support', name: 'fire watch' },
  };
  // What a building is called in a place of a kind (cls), among a people of an advancement (level); lv: its level.
  function buildingName(k, cls, level, lv = 1) {
    const B = BUILDINGS[k], i = Math.max(0, ADV.indexOf(level in LEVEL ? level : 'civilized'));
    if (!B) return k;
    if (B[cls]) return B[cls];
    // (P006: dye works have no recipe in the tables of today: their name, below)
    if (GOOD_OF[k]) { const g = GOOD_OF[k], w = LEVEL[ADV[i]].works[g] || LEVEL.civilized.works[g] || LEVEL.advanced.works[g]; if (w) return w.name; }
    if (B.high && lv >= 4) return B.high;
    const v = k === 'homes' && ['harbor', 'mine', 'quarry', 'forester'].includes(cls) ? B.camp : B.name;
    return Array.isArray(v) ? v[i] : v;
  }
  const stageOf = c => Math.max(1, Math.min(5, Math.round(c.stage) || 1));
  const hasCourt = (cls, capital, L) => !!capital && !!(L.extra[cls] && L.extra[cls].wares);
  // (what makes a place of a kind and stage what it is, but for its court)
  const civics = (cls, s) => Object.keys(CIVIC).filter(k => CIVIC[k][cls] && s >= CIVIC[k][cls]);
  const civicCrew = (k, cls, lv) => { const C = CIVIC[k]; return (C.by && C.by[cls] != null ? C.by[cls] : C.crew) * (POP[cls] || POP.village)[lv - 1]; };
  // How many kinds of craft a place of a kind and stage has at a time, when it builds for itself: those its kind has
  // by itself and one for every level of guild it would build (a city: all).
  const kinds = (cls, s) => {
    if (!SW.guild) return (MOST[cls] || [0, 0, 0, 0, 0])[s - 1];
    if (!CRAFT[cls]) return 0;
    const n = (OWN[cls] || 0) + (s < (GUILD.auto[cls] || 0) ? 0 : (GUILD.most[cls] || [])[s - 1] || 0);
    return n >= 6 ? 9 : n;
  };
  // What a kind of place must have, may have and never has, among a people of an advancement (level). must: [{ k,
  // from: the stage it is a must from, where not from the first }]; may: [{ k, from (the stage), land (the sort of
  // land) and least (how good it must be over its reach), either (a farm has one of its two), room (the share of
  // its hands the place lets that craft have when it builds for itself), beside (it stands beside that building),
  // hand (a place builds none for itself) }]; never: the keys of all the rest (another kind's shelter and what
  // makes another kind of place among them). Every entry of must and may also says how high its kind may build it
  // (top: 1 to 5).
  function lists(cls, level, capital = false) {
    const LS = listsOf(cls, level, capital);
    for (const m of LS.must.concat(LS.may)) m.top = capOf(m.k, cls);
    return LS;
  }
  function listsOf(cls, level, capital) {
    const L = levelOf(level), K = LAND_WORK[cls], C = CRAFT[cls] || {}, must = [{ k: SHELTER[cls] || 'homes' }], may = [];
    for (const k in CIVIC) if (CIVIC[k][cls]) must.push(CIVIC[k][cls] > 1 ? { k, from: CIVIC[k][cls] } : { k });
    if (hasCourt(cls, capital, L)) must.push({ k: 'court' });
    if (K) for (const a in K.works) {
      if (cls !== 'farm' && K.first === a) must.push({ k: LAND_OF[a] });
      else may.push({ k: LAND_OF[a], land: LIVING[a].land, least: K.works[a][1], either: cls === 'farm' });
    }
    let iron = 0;
    for (const g of ORDER) if (C[g] && L.works[g]) { may.push({ k: SHOP_OF[g], from: C[g][0], room: C[g][1] }); if (g === 'iron') iron = C[g][0]; }
    if (iron) may.push({ k: 'charcoal', from: iron, beside: 'bloomery' });
    // (workshops with a specialty, by hand, where its kind may have workshops and makes no fine wares by itself: T023)
    if (!(C.wares && L.works.wares) && capOf('workshops', cls) > 0 && L.works.woodwork) may.push({ k: 'workshops', hand: true, special: true });
    const G = GUILD.most[cls];
    if (G && Object.keys(C).filter(g => L.works[g]).length > (OWN[cls] || 0)) may.push({ k: 'guild', from: G.findIndex(v => v > 0) + 1, auto: GUILD.auto[cls] || 0 });
    if (INN.from[cls]) may.push({ k: 'tavern', from: INN.from[cls], hand: !SW.tavernAuto });
    // (the buildings of basic living, where its kind may have them: by hand only, households do without: T012)
    for (const k of LIVING_KEYS) if (capOf(k, cls) > 0) may.push({ k, hand: true });
    // (and a gate, fighting works and a lookout, where its kind may have them: a tower's ramparts are its lookout: T025)
    for (const k of DEFENCE.keys) if (capOf(k, cls) > 0 && !(k === 'lookout' && cls === 'tower')) may.push({ k, hand: true });
    // (and the buildings of military life, where its kind may have them: T026)
    for (const k of MILITARY.keys) if (capOf(k, cls) > 0) may.push({ k, hand: true });
    // (and a warehouse and a freight yard, where its kind may have them: T027)
    for (const k of SERVICE.keys) if (capOf(k, cls) > 0) may.push({ k, hand: true });
    // (and a shipyard, where its kind may have one: whether the place has a harbour is for fit to say: T028)
    for (const k of SHIP.keys) if (capOf(k, cls) > 0) may.push({ k, hand: true });
    // (and the institutions and public services, where its kind may have them; a temple has its cells and its
    // sanctuary already: T029)
    for (const k of CARE.keys) if (capOf(k, cls) > 0 && !((k === 'sanctuary' || k === 'cells') && cls === 'temple')) may.push({ k, hand: true });
    // (and of the grain chain and the granary: by hand only, households cook grain whole without them: T013)
    // (P006: and dye works, by hand, where its people dye; never in use, as before, with the switch prepared off)
    for (const k of CHAIN_KEYS.concat(STORE_KEYS, NEVER_KEYS)) if (capOf(k, cls) > 0 && (!GOOD_OF[k] || L.works[GOOD_OF[k]] || neverKeys().includes(k))) may.push({ k, hand: true });
    const has = new Set(must.concat(may).map(m => m.k));
    return { must, may, never: Object.keys(BUILDINGS).filter(k => !has.has(k)) };
  }
  // The shelter of a place of a kind and stage: as few and as big buildings as its stage and its kind allow, as
  // [key, level, how many]. (A farmhouse, a barracks, a guardroom and cells house at each level what a place of
  // their kind and that stage does: one, of the level of the stage. Homes stop at level 3 in a village, a quarry
  // and a foresters' camp, and at 4 in a town, a harbour and a mine: a big one of those has several.)
  function housing(cls, s) {
    const k = SHELTER[cls] || 'homes', H = HOUSES[k], out = [];
    let left = (POP[cls] || POP.village)[s - 1];
    for (let lv = Math.max(1, attain(k, cls, s)); lv >= 1 && left > 1e-9; lv--) { const n = Math.floor((left + 1e-9) / H[lv - 1]); if (n > 0) { out.push([k, lv, n]); left -= n * H[lv - 1]; } }
    return out;
  }
  // The crew for w hands' work, read off a table by level (SHOP.crew, or PIT) by straight lines from nothing: so
  // the crew follows the work without steps, and a bigger workshop is the cheaper in hands.
  const crewAt = (T, w) => { const D = SHOP.does; let i = 0; while (i < 4 && D[i] < w - 1e-9) i++; const w0 = i ? D[i - 1] : 0, t0 = i ? T[i - 1] : 0; return t0 + (T[i] - t0) * Math.max(0, Math.min(1, (w - w0) / (D[i] - w0))); };
  // The workshops for w hands' work in a place of stage s, as [level, how many, the work each is built for]: as
  // big as the work and no bigger. One, of the smallest level that holds it; where the work is more than the level
  // of the stage holds, that level as often as the work fills it and one more for the rest.
  function sized(w, s) {
    const top = SHOP.does[s - 1], n = Math.floor((w + 1e-9) / top), rest = w - n * top, out = [];
    if (n > 0) out.push([s, n, top]);
    if (rest > 1e-6) { let lv = 1; while (SHOP.does[lv - 1] < rest - 1e-9) lv++; out.push([lv, 1, rest]); }
    return out;
  }
  // The land buildings that work, for a work, the land a place of a kind reaches at a stage, as [level, how many,
  // the land one of them works (in units)]: one, of the level of that stage, where its kind may build it that high.
  // Where not: of the highest level it may, as often as that land fills one, and one more for the rest, of the
  // smallest level that holds it. (A rest of less than LAND_REST of the land gets no building of its own: the
  // others work it between them.) Together they work exactly that land, neither less nor more: so a village of
  // stage 5, whose fields stop at level 3, has two of them, and they want the hands one of level 5 would.
  // This is what a place builds for itself (the stage: its own), and what a building sized by hand stands as: the
  // level it was sized at says how much land it works (that of a place of that stage), its kind in what form.
  const LAND_REST = 0.02;
  function landRows(cls, a, s) {
    const top = Math.max(1, attain(LAND_OF[a], cls, s)), full = units(reach(cls, s)), one = units(reach(cls, top));
    if (top >= s || !(one > 0)) return [[top, 1, full]];
    const n = Math.max(1, Math.floor(full / one + 1e-9)), rest = full - n * one;
    if (rest <= LAND_REST * full) return [[top, n, full / n]];
    let lv = 1;
    while (lv < top && units(reach(cls, lv)) < rest - 1e-9) lv++;
    return lv === top ? [[top, n + 1, full / (n + 1)]] : [[top, n, one], [lv, 1, rest]];
  }
  // A building of a place, as it is reckoned: k (which), lv (its level), n (how many of that level), group (the
  // order hands are shared in: 0 shelter, which takes none; 1 what makes it of its kind; 2 workshops, charcoal pits
  // and guilds; 3 its land buildings), crew (the hands one of them wants), manned (the share of them it has, as the
  // hands are counted) and staffed (the share of its work that is done: the same, but for a land building never
  // under LAND_LEAST). A
  // land building also has work (which work from the land) and u (the land one of them works, in units: that of
  // its level, or less where it stands for the rest of a place's land, see landRows), a workshop good and does (the
  // work one is built for: what its level holds, or less where it was sized for less), shelter houses (how many
  // one houses).
  const row = (k, lv, n, group, more) => Object.assign({ k, lv, n, group, crew: 0, staffed: 1 }, more);
  const landCrew = (cls, a, lv, u = units(reach(cls, lv))) => Math.min(RHO[a] * takeOf(LAND_WORK[cls], a)[0] * u, (POP[cls] || POP.village)[lv - 1]);
  // (the land one building of a row works)
  const landOf = (cls, r) => (r.u != null ? r.u : units(reach(cls, r.lv)));
  const shopRow = (g, lv, n, does = SHOP.does[lv - 1]) => row(SHOP_OF[g], lv, n, 2, { good: g, does, crew: crewAt(SHOP.crew, does) });
  const pitRow = (lv, n, does = SHOP.does[lv - 1]) => row('charcoal', lv, n, 2, { crew: crewAt(PIT, does) });
  // The charcoal pits beside n bloomeries of a level that each do so much work: one each, of the bloomery's level.
  // Where its kind builds no pit that high (a city's and a mine's stop at level 4): pits of the highest level it
  // does, for the same work (see sized).
  const pitRows = (cls, s, lv, n, does = SHOP.does[lv - 1]) => { const top = Math.max(1, attain('charcoal', cls, s)); return lv <= top ? [pitRow(lv, n, does)] : sized(does, top).map(([l, k, d]) => pitRow(l, n * k, d)); };
  // (so many levels of guild, in as few guilds as the level a guild may stand at there allows: s)
  const guildRows = (levels, s) => { const out = [], n = s > 0 ? Math.floor(levels / s) : 0, rest = s > 0 ? levels - n * s : 0; if (n) out.push(row('guild', s, n, 2, { crew: GUILD.crew * s })); if (rest) out.push(row('guild', rest, 1, 2, { crew: GUILD.crew * rest })); return out; };
  const tavernRow = lv => row('tavern', lv, 1, 0, { houses: INN.lodges[lv - 1], crew: INN.staff[lv - 1] });
  // Hands are shared out: those a tavern keeps for itself first, and the mill and the bakery of its board, which its
  // lodgers man (r.board: T047.R01); then group by group; within a group all its
  // buildings are short-handed alike. The land never gives less than LAND_LEAST of what its full crew would win
  // (whoever is at a craft still has a garden: that is work beside the craft, and counts no hands). Returns the
  // hands left without work (they eat all the same).
  const LAND_LEAST = 0.15;
  function staff(rows, housed) {
    let left = housed;
    for (const r of rows) if (r.k === 'tavern') left -= r.n * r.crew;
    { let need = 0; for (const r of rows) if (r.board) need += r.n * r.crew;
      const share = need > 1e-9 ? Math.min(1, Math.max(0, left) / need) : 1;
      for (const r of rows) if (r.board) { r.manned = share; r.staffed = share; }
      left -= need * share; }
    // (the care a people's way wants for its homes, first of all, as far as there are hands; homes that want none, as
    // any people's, are left as they were: T030.R01)
    { const care = r => r.group === 0 && r.k !== 'tavern' && r.crew > 0;
      let need = 0; for (const r of rows) if (care(r)) need += r.n * r.crew;
      const share = need > 1e-9 ? Math.min(1, Math.max(0, left) / need) : 1;
      for (const r of rows) if (care(r)) { r.manned = share; r.staffed = share; }
      left -= need * share; }
    // (group 4: what a place plans for itself besides, after its land: T036)
    for (let G = 1; G <= 4; G++) {
      let need = 0;
      for (const r of rows) if (r.group === G && !r.board) need += r.n * r.crew;
      const share = need > 1e-9 ? Math.min(1, Math.max(0, left) / need) : 1;
      for (const r of rows) if (r.group === G && !r.board) { r.manned = share; r.staffed = G === 3 ? Math.max(LAND_LEAST, share) : share; }
      left -= need * share;
    }
    return Math.max(0, left);
  }
  const crews = (rows, G) => { let t = 0; for (const r of rows) if (r.group === G) t += r.n * r.crew; return t; };
  // The work the workshops of a craft hold among a place's buildings, as they are staffed (in hands at the recipe's rate).
  const built = (rows, g) => { let t = 0; for (const r of rows) if (r.good === g) t += r.n * r.does * r.staffed; return t; };
  // What the land gives a place through its land buildings: of what its land holds (c.land, by sort), the share of
  // its reach they cover, as far as they are staffed.
  function yields(cls, s, rows, c, L) {
    const land = c.land || {}, apt = c.apt || null, k = L.grow, full = units(reach(cls, s)) || 1, out = { prim: {}, primBy: {}, does: [] };
    for (const a in c.does || {}) {
      let cover = 0, done = 0, worked = 0;
      for (const r of rows) if (r.work === a) { const u = r.n * landOf(cls, r) / full; cover += u; done += u * r.staffed; worked += u * (r.manned != null ? r.manned : r.staffed); }
      // (more of them than the land has room for: they share it, and want between them the hands for all of it and
      // no more (see profile), so what is won goes by how far they are staffed. Before they shared (SW.share off)
      // each wanted the hands for the land of its own level, and what their hands worked added up, to no more than
      // all of it: by the hands as they are counted, manned.) won: the share of what that land would give that is
      // won, said on each of its buildings.
      const even = cover > 0 ? Math.min(1, cover) * (done / cover) : 0, share = cover > 1 && !SW.share ? Math.max(even, Math.min(1, worked)) : even, y = LIVING[a].gives, q = land[LIVING[a].land] || 0;
      for (const r of rows) if (r.work === a) r.won = share;
      out.primBy[a] = {};
      // (fields win grain: T013. The same loads, by the same aptitude, under the name of the part they are)
      // (and fishing and hunting win the catch: T014)
      // (hides, a good of their own under fibres: by the people's aptitude for wool and hides, as before: P002)
      // (dye, P006: twice in warm land and half in cold, as its fields lie, dyeClimate)
      for (const g in y) { const v = q * k * y[g] * share * (apt && apt[g] > 0 ? apt[g] : apt && g === 'hides' && apt.wool > 0 ? apt.wool : 1) * (g === 'dyestuff' ? dyeClimate(c) : 1), h = g !== 'food' ? g : SW.grain && a === 'farming' ? 'grain' : SW.catch && (a === 'fishing' || a === 'hunting') ? 'catch' : g;
        // (herds give milk, and fresh meat for the rest, part of the catch: T015)
        if (v > 0 && SW.milk && a === 'herding' && g === 'food') { const m = v * HERDS.milk, d = v - m; out.primBy[a].milk = m; out.prim.milk = (out.prim.milk || 0) + m; out.primBy[a].catch = d; out.prim.catch = (out.prim.catch || 0) + d; continue; }
        if (v > 0) { out.primBy[a][h] = v; out.prim[h] = (out.prim[h] || 0) + v; } }
      out.does.push(a);
    }
    const worth = a => { let w = 0; for (const g in out.primBy[a]) w += out.primBy[a][g] * GOODS[g].worth; return w; };
    out.does.sort((a, b) => worth(b) - worth(a) || (a < b ? -1 : 1));
    return out;
  }
  // What a place needs: what the hands it houses eat, wear and wear out, the upkeep of its buildings, and the board
  // of its tavern.
  // P004, under SW.tailor (the design, section 3): four peoples dress by their climate and craft, as their buildings'
  // descriptions have it (M09); the other eight dress alike. need: how many times the cloth a head of them wears;
  // civilized, advanced: their tailors' recipe (per a pair of hands, in what a load takes); lining: what that recipe lines
  // its clothing with. The Jungle folk (tropical) sew light mantles and wraps, of less cloth; the Northern people line
  // heavy woollen cloaks with fleece (raw wool); the Mountain people make hooded coats of leather and heavy cloth, and the
  // Infernal people heatcloaks with layered linings. Its tailors line what they can of the lining that comes to them, and
  // cut the rest as common clothing, of the common clothing's cloth (see dressWorks, and the solver's lining). All of the
  // numbers are as the design has them (approved 29 October), marked there as my choices.
  const DRESS = {
    northern: { need: 1.25, lining: 'wool', civilized: { per: 4, in: { cloth: 0.6, wool: 0.3 } }, advanced: { per: 6, in: { cloth: 0.55, wool: 0.3 } } },
    tropical: { need: 0.5, civilized: { per: 4.5, in: { cloth: 0.6 } }, advanced: { per: 6.5, in: { cloth: 0.55 } } },
    mountain: { need: 1, lining: 'leather', civilized: { per: 4, in: { cloth: 0.6, leather: 0.2 } }, advanced: { per: 6, in: { cloth: 0.55, leather: 0.2 } } },
    infernal: { need: 1, lining: 'leather', civilized: { per: 4, in: { cloth: 0.65, leather: 0.15 } }, advanced: { per: 6, in: { cloth: 0.6, leather: 0.15 } } },
  };
  // (the need of cloth of a place's people, as many times as its people dress: c, the place as the app hands it)
  const dressNeed = c => (SW.tailor && c && DRESS[c.culture] ? DRESS[c.culture].need : 1);
  // (and at a camp, where its people live in tents: the tents a head wears out are of its cloth too (livingOf), and wear out
  // alike whatever its people wear, so their dress scales only the rest. campTents: those tents a head, where it matters;
  // the shelter as isTents has it)
  const campTents = (c, L, rows, cls) => {
    const base = (L && L.needs.cloth) || 0;
    if (!SW.tailor || !(base > 0) || dressNeed(c) === 1) return 0;
    const sh = (rows || []).find(r => r.k === (SHELTER[cls] || 'homes'));
    return sh && sh.k === 'barracks' && sh.lv === 1 ? Math.min(base, LIVE.camp.tents) : 0;
  };
  // (a people's works with its tailors' own recipe, of its advancement and at its aptitude for clothing; kept, as a people's
  // other works. Without a lining, the recipe itself (the Jungle folk's). With one: the common clothing's cloth (in), and the
  // lining (good, part a load), which spares so much of that cloth a lined load (save): its tailors line what they can, the
  // rest is common clothing)
  const DWORKS = new WeakMap();
  function dressWorks(works, c, L) {
    const D = SW.tailor && c && DRESS[c.culture], adv = c && c.level in LEVEL ? c.level : 'civilized', way = D && D[adv];
    if (!way || !works.clothing || !L.works.clothing) return works;
    let by = DWORKS.get(works);
    if (!by) DWORKS.set(works, by = new Map());
    if (!by.has(c.culture)) {
      const w = works.clothing, per = way.per * (w.per / L.works.clothing.per), lg = D.lining;
      const cl = lg ? { per, in: Object.assign({}, w.in), lining: { good: lg, part: way.in[lg], save: (w.in.cloth || 0) - way.in.cloth } } : { per, in: Object.assign({}, way.in) };
      by.set(c.culture, Object.assign({}, works, { clothing: Object.assign({}, w, cl, { dress: c.culture }) }));
    }
    return by.get(c.culture);
  }
  // (P006, under the switches prepared and methods: the peoples' own ways (the design, section 3, approved 29 October; the figures of
  // its civilized row, the others by the same ratios to the common recipe, my choices): what a people's building takes in, never
  // what it makes. Each is a change of the place's own works entry (w) as its people work it (aptitude and method already in it):
  // gate, where the place uses it (home: its people's own ground, as methodOf; herds: and a place within timber's reach keeps herds;
  // nowool: and no place within wool's reach wins wool (within yarn's, where wool is spun); nodye: it works no dye fields itself;
  // grain: a place within grain's reach wins grain; and, B1's review, what the way takes that the common recipe does not, of what
  // is won from the land, is won within its reach); else the common way. folkway: the way's name, for the words. Not METHODS' way,
  // which T030's words and glyphs read)
  const scaleF = (f, k) => (f ? Object.fromEntries(Object.keys(f).map(s => [s, f[s] * k])) : f);
  const FOLKWAYS = {
    sylvan: { leather: { name: 'bark tannery', gate: 'home', make: w => ({ in: Object.assign({}, w.in, w.in.hides != null ? { hides: w.in.hides * (1.45 / 1.6) } : { wool: (w.in.wool || 0) * (1.45 / 1.6) }), fuel: scaleF(w.fuel, 2) }) } },
    mountain: { bread: { name: 'stone oven', gate: 'home', make: w => ({ fuel: scaleF(w.fuel, 0.85) }) } },
    desert: { bread: { name: 'dung-fired ovens', gate: 'herds', make: w => ({ fuel: scaleF(w.fuel, 0.5) }) } },
    tropical: { cloth: { name: 'bark cloth', gate: 'nowool', make: w => ({ per: w.per * (2 / 3), in: { timber: (w.in.wool || 0) * 1.5 }, refined: undefined }) } },
    marsh: { provisions: { name: 'peat smoking', gate: 'home', make: w => ({ fuel: scaleF(w.fuel, 0.5) }) }, wares: { name: 'basketmakers', gate: 'home', make: w => ({ per: w.per * 0.75, in: { timber: (w.in.cloth || 0) * 2.5 } }) } },
    holy: { manuscripts: { name: 'monastic scriptorium', make: w => ({ per: w.per * 1.25 }) } },
    dark: { wares: { name: 'iron-bound wares', make: w => ({ in: Object.assign({}, w.in, { cloth: (w.in.cloth || 0) * 0.75, iron: (w.in.iron || 0) * 1.5 }) }) },
      fineclothing: { name: 'oak-gall black', gate: 'nodye', make: w => { const d = w.in.dyestuff || 0; return { per: 1 / (1 / w.per + d / 0.7), in: { clothing: w.in.clothing, timber: d * 2, iron: d * 0.1 }, gall: true }; } } },
    fungal: { bread: { name: 'mushroom bread', gate: 'grain', make: w => ({ in: Object.assign({}, w.in, { flour: w.in.flour * 0.75, grain: w.in.flour * 0.25 }) }) } },
  };
  // (a people's works with its own ways where their gates hold (ok: the gates that hold at the place); kept by table and gates)
  const FWORKS = new WeakMap();
  function folkWorks(works, cu, ok) {
    const F = SW.prepared && SW.methods && FOLKWAYS[cu];
    if (!F) return works;
    // (B1's review: and only where what the way takes besides the common recipe's inputs is to be had, ok.has; see solve)
    const keys = Object.keys(F).filter(g => works[g] && (!F[g].gate || ok[F[g].gate]) && (!ok.has || Object.keys(F[g].make(works[g]).in || {}).every(s => (works[g].in && works[g].in[s] != null) || ok.has(s))));
    if (!keys.length) return works;
    const sig = cu + ':' + keys.join(',');
    let by = FWORKS.get(works);
    if (!by) FWORKS.set(works, by = new Map());
    if (!by.has(sig)) { const W = Object.assign({}, works); for (const g of keys) W[g] = Object.assign({}, works[g], F[g].make(works[g]), { folkway: F[g].name }); by.set(sig, W); }
    return by.get(sig);
  }
  // (P006: and a people that dries its catch, where it builds a smokehouse for itself: the Desert and the Jungle folk always, the
  // Northern folk where their land has little wood (the design: wind racks by the shore, sun drying, sun mats; the reading taken,
  // mine). One set by hand smokes unless set to dry, as before)
  const driesAt = c => SW.prepared && SW.methods && !!c && (c.culture === 'desert' || c.culture === 'tropical' || (c.culture === 'northern' && ((c.lands && c.lands.mean && c.lands.mean.wood) || 0) < 0.2));
  function needsOf(cls, rows, housed, c, L) {
    // (hides under fibres: as much as its people wanted of wool and hides: P002)
    const want = c.want || null, wants = g => (want && want[g] > 0 ? want[g] : want && g === 'hides' && want.wool > 0 ? want.wool : 1), need = {};
    // (P004: and of cloth, as its people dress)
    for (const g in L.needs) need[g] = housed * L.needs[g] * wants(g) * (g === 'cloth' ? dressNeed(c) : 1);
    const tents = campTents(c, L, rows, cls);
    if (tents > 0) need.cloth = housed * wants('cloth') * (tents + (L.needs.cloth - tents) * dressNeed(c));
    const X = L.extra[cls], B = BEARS[cls] || {};
    if (X) for (const g in X) {
      const keys = B[g] ? B[g].split('|') : null;
      let heads = keys ? 0 : housed;
      // (keep: what each building bears of it, for the account of the place)
      if (keys) for (const r of rows) if (keys.includes(r.k)) { const h = r.n * (r.houses || (POP[cls] || POP.village)[r.lv - 1]); heads += h; (r.keep || (r.keep = {}))[g] = h * X[g] * wants(g); }
      if (heads > 0) need[g] = (need[g] || 0) + heads * X[g] * wants(g);
    }
    // (a people's own way of building its homes and its town's walls, where its place keeps it (r.way, see profile):
    // what they keep. Of the homes' timber only what they are built of: the firewood their hearths burn is as before: T030)
    for (const r of rows) {
      const M = r.way && METHODS[r.way], part = M && (r.k === 'homes' ? M.homes : r.k === 'walls' ? M.perimeter : null);
      if (!part || !r.keep) continue;
      // (swapped: of what they are built of, share of it; the hearths burn fire of what they did: T031)
      for (const g of ['timber', 'stone']) {
        if (!(r.keep[g] > 0)) continue;
        const fire = g === 'timber' && r.k === 'homes' ? r.n * (r.houses || 0) * cookTimber(cls, L, rows, true) * wants('timber') : 0, built = Math.max(0, r.keep[g] - fire);
        const swapped = part.swap ? (g === 'timber' ? built * (part.share != null ? part.share : 1) : 0) : 0;
        const off = swapped + (part.keep != null ? built * (1 - part.keep) : 0) + (part.fire != null ? fire * (1 - part.fire) : 0);
        if (Math.abs(off) < 1e-12) continue;
        r.keep[g] -= off; need[g] -= off;
        if (swapped > 0) { r.keep[part.swap] = (r.keep[part.swap] || 0) + swapped; need[part.swap] = (need[part.swap] || 0) + swapped; }
      }
    }
    if (c.capital && need.wares) { for (const r of rows) if (r.k === 'court') r.keep = { wares: need.wares }; need.wares *= 2; } // (a court)
    for (const r of rows) if (r.k === 'tavern') { const q = r.n * INN.board[r.lv - 1] * wants('food'); r.keep = { food: q }; need.food = (need.food || 0) + q; }
    // (kitchens, by hand: each cooks for so many of its hands as its crew allows, with water within reach or a well,
    // and burns its fuel; where its hearths burned timber of the trade (a part of its kind's timber), that part of
    // those hands' is saved, and so the building that bore it bears less: T012. Nothing of this without a kitchen.)
    const ks = rows.filter(r => r.k === 'kitchen');
    if (ks.length) {
      const water = c.water !== false || rows.some(r => r.k === 'water'), hearth = cookTimber(cls, L, rows);
      let served = 0, saved = 0;
      for (const r of ks) {
        const s = water ? Math.max(0, Math.min(housed - served, r.n * LIVE.kitchen.serves[r.lv - 1] * Math.min(1, r.staffed != null ? r.staffed : 1))) : 0;
        r.serves = s; served += s;
        r.keep = { timber: s * LIVE.kitchen.fuel * wants('timber') };
        need.timber = (need.timber || 0) + r.keep.timber;
      }
      if (hearth > 0 && served > 0) {
        // (taken off the keep of the buildings that bear the kind's timber, as far as they bear it)
        const keys = ((BEARS[cls] || {}).timber || '').split('|');
        let left = served * hearth * wants('timber');
        for (const r of rows) if (keys.includes(r.k) && r.keep && r.keep.timber > 0 && left > 1e-12) { const d = Math.min(left, r.keep.timber); r.keep.timber -= d; left -= d; saved += d; }
        need.timber -= saved;
      }
    }
    // (defences: a palisade keeps timber by its form, under SW.defence; a gate, fighting works and a lookout keep what
    // their form is built of, a gate iron for its fittings too: T025)
    for (const r of rows) {
      const D = DEFENCE, add = (g, q) => { if (!(q > 0)) return; (r.keep || (r.keep = {}))[g] = (r.keep[g] || 0) + q; need[g] = (need[g] || 0) + q; };
      // (a living thorn rampart keeps a part of that timber, its care the rest; an ashlar one stone in its place: T030)
      if (r.k === 'palisade' && SW.defence) { const q = r.n * D.palisade[Math.min(D.palisade.length, r.lv) - 1], pm = r.way && METHODS[r.way].perimeter; if (pm && pm.swap) add(pm.swap, q * wants(pm.swap)); else add('timber', q * (pm && pm.keep != null ? pm.keep : 1) * wants('timber')); }
      else if (D.keys.includes(r.k)) { const g = r.lv >= D.stone ? 'stone' : 'timber'; add(g, r.n * D.keep[r.k][r.lv - 1] * wants(g)); if (D.iron[r.k]) add('iron', r.n * r.lv * D.iron[r.k] * wants('iron')); }
      // (the buildings of military life keep what they use: drill wears arms, mounts eat fodder, siege works their stuff: T026)
      else if (MILITARY.keep[r.k]) for (const g in MILITARY.keep[r.k]) add(g, r.n * MILITARY.keep[r.k][g][r.lv - 1] * wants(g));
      // (a warehouse's roofs, a freight yard's fodder and carts: T027)
      else if (SERVICE.keep[r.k]) for (const g in SERVICE.keep[r.k]) add(g, r.n * SERVICE.keep[r.k][g][r.lv - 1] * wants(g));
      // (a shipyard's timber, canvas and fittings: T028)
      else if (SHIP.keep[r.k]) for (const g in SHIP.keep[r.k]) add(g, r.n * SHIP.keep[r.k][g][r.lv - 1] * wants(g));
      // (cells, a shrine, an archive, an infirmary, drains, a fire watch set by hand: T029. A temple's own cells and
      // sanctuary bear what they bore, by BEARS)
      else if (CARE.keep[r.k] && r.e != null) for (const g in CARE.keep[r.k]) add(g, r.n * CARE.keep[r.k][g][r.lv - 1] * wants(g));
    }
    // (works worn by salt and storms keep so many times what they keep, of their timber what is not the firewood of the
    // hearths it bears: T033)
    for (const r of rows) if (r.wear && r.keep) for (const g in r.keep) {
      const fire = g === 'timber' && ((BEARS[cls] || {}).timber || '').split('|').includes(r.k) ? r.n * (r.houses || (POP[cls] || POP.village)[r.lv - 1]) * cookTimber(cls, L, rows, true) * wants('timber') : 0;
      const d = Math.max(0, r.keep[g] - fire) * (r.wear - 1); r.keep[g] += d; need[g] = (need[g] || 0) + d;
    }
    // (and buildings richer in a good by their people's way keep so many times of it: T034)
    for (const r of rows) if (r.rich && r.keep) for (const g in r.rich) if (r.keep[g] > 0) { const d = r.keep[g] * (r.rich[g] - 1); r.keep[g] += d; need[g] = (need[g] || 0) + d; }
    // (machinery runs on motive power: a stream within reach turns its wheels, a harbour's wind its sails. With neither its
    // machinery stands, and the place needs no engines to keep it running: T024)
    if (SW.engines && need.engines > 0 && !power(c)) { need.engines = 0; for (const r of rows) if (r.keep && r.keep.engines) r.keep.engines = 0; }
    return need;
  }
  // (how much a place's own defences guard it against plunder: a share of what would be taken, by level and as far as
  // each is manned, no more than DEFENCE.most in all: T025)
  const guardOf = rows => { let g = 0; for (const r of rows) if (DEFENCE.shield[r.k]) g += r.n * r.lv * DEFENCE.shield[r.k] * Math.max(0, Math.min(1, r.staffed != null ? r.staffed : 1)); return Math.min(DEFENCE.most, g); };
  // (how much further a freight yard carries what leaves its place: 1 and the yard's reach by level, manned, no more
  // than 1 and SERVICE.most: T027)
  const freightOf = rows => { if (!SW.services) return 1; let f = 0; for (const r of rows) if (r.k === 'freight') f += r.n * SERVICE.reach[r.lv - 1] * Math.max(0, Math.min(1, r.staffed != null ? r.staffed : 1)); return 1 + Math.min(SERVICE.most, f); };
  // (a garrison's readiness, plainly, share by share, of what it has: housed (its hands, of what its kind and stage
  // house), fed and armed (what came, of what it needs), trained (the hands its training grounds train a season, as far
  // as manned and as far as their arms came, of its hands), mounted (the riders its stables keep, as far as their fodder
  // came, of its hands), commanded (its command's level, manned), its arsenal's room and its siege works (manned, as far
  // as their stuff came). No score of them all: T026)
  const readyOf = p => {
    const at = k => p.rows.filter(r => r.k === k), staffed = r => Math.max(0, Math.min(1, r.staffed != null ? r.staffed : 1)), keptOf = (k, g) => { const w = (p.wants[g] || 0), c = (p.got[g] || 0); return w > 1e-9 ? Math.min(1, c / w) : 1; };
    const share = (q, of) => (of > 1e-9 ? Math.min(1, q / of) : 0), hands = p.pop || 0;
    const trains = at('training').reduce((a, r) => a + r.n * MILITARY.trains[r.lv - 1] * staffed(r), 0) * keptOf('training', 'arms'), mounts = at('stables').reduce((a, r) => a + r.n * MILITARY.mounts[r.lv - 1] * staffed(r), 0) * keptOf('stables', 'food');
    return { hands, fed: keptOf(null, 'food'), armed: keptOf(null, 'arms'), trained: share(trains, hands), mounted: share(mounts, hands), command: at('command').reduce((a, r) => Math.max(a, r.lv * staffed(r)), 0), arsenal: at('arsenal').reduce((a, r) => a + r.n * MILITARY.holds[r.lv - 1], 0), siege: at('siegeworks').reduce((a, r) => a + r.n * r.lv * staffed(r), 0) * Math.min(keptOf(null, 'timber'), keptOf(null, 'tools'), keptOf(null, 'iron')) };
  };
  // (whether a place has motive power for machinery: a stream or a lake within reach, or a harbour's wind: T024)
  const power = c => c.water !== false || !!c.port;
  // The timber a head a season that a place's hearths burn of the trade, or in a camp its fire: a part of its kind's
  // timber where its kind needs timber (LEVEL: extra), else none (its households gather their firewood). T012.
  // (raw: as any people's hearths burn; else as its own do, where its homes are built to lose less heat: T031)
  const cookTimber = (cls, L, rows, raw = false) => {
    const t = L.extra[cls] && L.extra[cls].timber > 0 ? L.extra[cls].timber : 0, s = t ? rows.find(r => r.k === (SHELTER[cls] || 'homes')) : null;
    const f = !raw && s && s.way && METHODS[s.way].homes && METHODS[s.way].homes.fire != null ? METHODS[s.way].homes.fire : 1;
    return t ? Math.min(s && isTents(s.k, s.lv) ? LIVE.camp.fire : LIVE.hearth, t) * f : 0;
  };
  // (a place's works with its iron smelted its people's way, where its place keeps that way: T030)
  const waysWorks = (works, c) => { const M = methodOf(c); return M && WAY_RECIPES.some(g => M[g]) ? methodWorks(works, c.culture) : works; };
  // (its homes and its perimeter built its people's way, where its place keeps it, and a living way has water: each such
  // row says so (way) and wants the hands its care needs. Only where they keep something to be built otherwise: homes
  // where they bear their kind's timber (a town's, a city's), a palisade where it keeps timber (SW.defence), walls their
  // stone (and an ashlar way changes nothing of walls of stone). What it is: the culture, and which functions: T030)
  function waysOf(c, rows) {
    const M = methodOf(c);
    if (!M) return null;
    const wet = !M.water || c.water !== false || rows.some(r => r.k === 'water'), out = { culture: c.culture, iron: !!M.iron, bread: !!M.bread, homes: false, perimeter: false, stores: false };
    for (const r of rows) {
      // (a granary, a barn, a fuel store sized for long winters: its room, told: T031)
      // (exposed works worn by salt and storms: what they keep, so many times: T033)
      if (M.wear && M.wear[r.k]) { r.way = c.culture; r.wear = M.wear[r.k]; out.wear = true; continue; }
      // (a sanctuary's ceremonies, richer in fine wares: T034)
      if (M.rich && M.rich[r.k]) { r.way = c.culture; r.rich = M.rich[r.k]; out.rich = true; continue; }
      if (M.holds && (r.k === 'granary' || r.k === 'barn' || r.k === 'fuelstore')) { r.way = c.culture; r.holds = M.holds; out.stores = true; continue; }
      const part = r.k === 'homes' ? M.homes : r.k === 'palisade' || (r.k === 'walls' && !(M.perimeter && M.perimeter.swap)) ? M.perimeter : null;
      const bears = r.k === 'homes' ? ((BEARS[c.cls] || {}).timber || '').split('|').includes('homes') : r.k === 'palisade' ? SW.defence : true;
      if (!part || !wet || !bears || (part.above && r.lv <= part.above)) continue;
      r.way = c.culture;
      if (part.care) r.crew = (r.crew || 0) + (r.k === 'homes' ? r.n * (r.houses || 0) * part.care : r.n * r.lv * part.care);
      out[r.k === 'homes' ? 'homes' : 'perimeter'] = true;
    }
    return out;
  }
  // A list of buildings chosen by hand, as it holds for a place of a kind and stage and a people (L): entries of
  // { k, lv, n }, of land buildings, workshops, a guild and a tavern. A land building or a workshop with a level is
  // sized: so many of that level; one without is left to the place: a land building then has the level of the
  // place, a workshop is sized by what is asked of it (within the room a place of its kind gives that craft). A
  // guild has so many levels (lv), or without one as many as its crafts need; a tavern has its level. Shelter, and
  // what makes a place of its kind, follow kind and stage and are not chosen; a charcoal pit follows its bloomery.
  // What the kind never has, what its people have not and what comes at a later stage is left out (off: with the
  // reason, 'never', 'people', 'stage', 'ground' — fields and pasture are one ground — or 'crafts': more kinds of
  // craft than it has by itself and by its guild; and at: where in the list); a level above the stage, or above
  // what its kind may build, counts as the highest it can stand at there (the entry keeps what it says). Of a land
  // building the level says how much land it works, and only the stage holds that; where its kind builds none
  // that high it stands as several lower ones on the same land (landRows). One left to the place has lv 0 here.
  // Every building it gives says which entry of the list it comes from (e).
  // (site: what the place has that a building asks for: port, a harbour: T028)
  function fit(list, cls, s, L, site = {}) {
    const K = LAND_WORK[cls], C = CRAFT[cls] || {}, out = { land: {}, shops: [], open: [], openAt: {}, guild: 0, guildAt: -1, tavern: 0, tavernAt: -1, living: [], off: [] };
    const most = k => Math.max(1, attain(k, cls, s)), level = e => (e.lv > 0 ? Math.max(1, Math.min(most(e.k), Math.round(e.lv))) : 0), many = e => (e.n > 0 ? Math.max(1, Math.min(40, Math.round(e.n))) : 1);
    const mostG = (GUILD.most[cls] || [])[s - 1] || 0, order = [];
    let soil = false, guilds = -1;
    list.forEach((e, i) => {
      if (!e || !BUILDINGS[e.k]) return;
      // (a repair shop: set to engines by hand it services them (T024); a garrison's refits arms; any other mends tools)
      const k = e.k, a = workOfEntry(e), g = k === 'repairs' ? (e.s === 'engines' ? 'serviced' : REPAIR.arms.includes(cls) ? 'refitted' : 'mended') : GOOD_OF[k];
      // (a lime kiln: never in use, as lime needs a lime-bearing rock that no place reckons: T017; dye works, as no place
      // reckons dyestuffs: T019)
      // (P006, under the switch prepared: dye works dye clothing, by hand only, as a mill or a dairy is set)
      if (neverKeys().includes(k)) out.off.push([k, capOf(k, cls) ? NEVER_WHY[k] : 'never', i]);
      else if (CHAIN_KEYS.includes(k) || (SW.prepared && k === 'dyeworks')) {
        // (a mill, a bakery: by hand only and never a kind of craft of the place's own, of the level asked, else of
        // level 1: its crew is that of its level, so it is raised by hand where the work is there: T013)
        // (a smokehouse smokes unless set to dry, e.m; salting needs salt, which no place makes: never in use. All the
        // smokehouses of a place work as the first of them: T014)
        if (!capOf(k, cls)) out.off.push([k, 'never', i]);
        else if (!L.works[g]) out.off.push([k, 'people', i]);
        else if (k === 'smokehouse' && e.m === 'salt') out.off.push([k, 'salt', i]);
        // (one the place had planned for itself, kept so when it was taken over by hand, e.plan: manned as planned: T047)
        // (and one it had planned for its tavern's board, e.board, is manned as the board's are: T047.R01)
        else { out.shops.push({ g, lv: level(e) || 1, n: many(e), e: i, plan: !!e.plan, board: !!(e.plan && e.board), does: e.plan && e.d > 0 ? Math.min(e.d, SHOP.does[(level(e) || 1) - 1]) : undefined }); if (k === 'smokehouse' && !out.method) out.method = e.m === 'dry' ? 'dry' : 'smoke'; }
      } else if (a) {
        if (!K || !takeOf(K, a)) out.off.push([k, 'never', i]);
        else if (LIVING[a].ground === 'soil' && soil && !out.land[a]) out.off.push([k, 'ground', i]);
        // (a land building's level says how much land it works: that is held to the stage alone. What form it
        // stands in there, its kind says: see landRows. One with a number and no level: so many of the stage's)
        else { if (LIVING[a].ground === 'soil') soil = true; (out.land[a] || (out.land[a] = [])).push({ lv: e.lv > 0 ? Math.max(1, Math.min(s, Math.round(e.lv))) : many(e) > 1 ? s : 0, n: many(e), e: i }); }
      } else if (k === 'workshops' && e.s && e.s !== 'wares') {
        // (a workshop with a specialty: sized by hand, of the level asked, else of level 1; a craft of fine wares all the
        // same. Where its kind may have workshops at all (the catalogue's cap), a village's small ones too)
        const sg = special()[e.s], from = C.wares ? C.wares[0] : 1;
        if (!capOf(k, cls)) out.off.push([k, 'never', i]);
        else if (cls === 'temple' && !TEMPLE_SPECIAL.includes(e.s)) out.off.push([k, 'temple', i]);
        else if (!sg) out.off.push([k, specialOff()[e.s] || 'never', i]);
        else if (!L.works[sg]) out.off.push([k, 'people', i]);
        else if (s < from) out.off.push([k, 'stage', i]);
        else { out.shops.push({ g: sg, lv: level(e) || 1, n: many(e), e: i }); if (!order.includes('wares')) order.push('wares'); }
      } else if (g === 'engines' && !C.engines && capOf(k, cls) > 0) {
        // (engine works by hand where its kind may have them and builds none by itself, a fortress's, a mine's: of the
        // level asked, else 1, to the catalogue's cap: T024)
        if (!L.works.engines) out.off.push([k, 'people', i]);
        else { out.shops.push({ g, lv: level(e) || 1, n: many(e), e: i }); if (!order.includes(g)) order.push(g); }
      } else if (g) {
        // (workshops with no specialty where its kind makes no fine wares by itself, but may have small ones with a
        // specialty by hand (T023): out of use until they are given one; where its people have not those crafts, for want
        // of them: T053.R02)
        if (!C[g]) out.off.push([k, k === 'workshops' && capOf(k, cls) > 0 ? (L.works.woodwork ? 'special' : 'people') : 'never', i]);
        else if (!L.works[g]) out.off.push([k, 'people', i]);
        else if (s < C[g][0]) out.off.push([k, 'stage', i]);
        else {
          // (P011.R01: one fixed as it stood, "size it myself" (e.d, the work it did then), keeps that work and its crew. Before, it
          // became a shop of its level's full work, manned in full, and the trade moved)
          if (level(e)) out.shops.push({ g, lv: level(e), n: many(e), e: i, does: e.d > 0 ? Math.min(e.d, SHOP.does[level(e) - 1]) : undefined });
          else if (!(g in out.openAt)) { out.open.push(g); out.openAt[g] = i; }
          if (!order.includes(g)) order.push(g);
        }
      } else if (k === 'guild') {
        if (!GUILD.most[cls]) out.off.push([k, 'never', i]);
        else if (!mostG) out.off.push([k, 'stage', i]);
        else if (out.guildAt < 0) { out.guildAt = i; guilds = e.lv > 0 ? Math.max(1, Math.round(e.lv)) : -1; }
      } else if (k === 'tavern') {
        if (!INN.from[cls]) out.off.push([k, 'never', i]);
        else if (s < INN.from[cls]) out.off.push([k, 'stage', i]);
        else if (out.tavernAt < 0) { out.tavernAt = i; out.tavern = level(e) || Math.min(most(k), 2); }
      } else if (LIVING_KEYS.includes(k) || STORE_KEYS.includes(k) || DEFENCE.keys.includes(k) || MILITARY.keys.includes(k) || SERVICE.keys.includes(k) || SHIP.keys.includes(k) || CARE.keys.includes(k)) {
        // (a kitchen, a well, a fuel store, a granary: of the level asked, else of the highest its kind and stage allow)
        // (and a gate, fighting works, a lookout: a tower's ramparts are its lookout, so it has no other: T025)
        if (!capOf(k, cls)) out.off.push([k, 'never', i]);
        else if (k === 'lookout' && cls === 'tower') out.off.push([k, 'ramparts', i]);
        // (a shipyard needs a shore a ship can lie at: a harbour: T028)
        else if (SHIP.keys.includes(k) && !site.port) out.off.push([k, 'shore', i]);
        // (a temple's cells are its shelter and its sanctuary what makes it a temple: it has them already: T029)
        else if ((k === 'sanctuary' || k === 'cells') && cls === 'temple') out.off.push([k, 'own', i]);
        else out.living.push({ k, lv: level(e) || most(k), n: many(e), e: i });
      }
    });
    // (cells set by hand stand beside a sanctuary, a shrine set by hand: with none, they are out of use: T029)
    if (!out.living.some(q => q.k === 'sanctuary')) out.living = out.living.filter(q => { if (q.k !== 'cells') return true; out.off.push(['cells', 'nosanctuary', q.e]); return false; });
    // (a craft that is sized is not also left to the place; so many kinds of craft as it has by itself and by its
    // guild: the first listed)
    out.open = out.open.filter(g => !out.shops.some(q => q.g === g));
    const own = OWN[cls] || 0;
    out.guild = out.guildAt < 0 ? 0 : Math.min(mostG, guilds > 0 ? guilds : Math.max(0, order.length - own));
    // (a guild gathers the crafts beyond what its place keeps by itself: with none, it is out of use: T027)
    if (SW.services && out.guildAt >= 0 && mostG && order.length <= own) { out.off.push(['guild', 'nocraft', out.guildAt]); out.guild = 0; }
    // (a workshop with a specialty is of the kind of craft it counts as, fine wares, and goes with its entry; and a kind
    // that keeps no craft by itself, a quarry, foresters, a farm or a tower, keeps the small workshops with a specialty
    // it may have by hand all the same, their fine wares its one kind of craft (T023): T053.R02)
    const kept = own ? order.slice(0, own + out.guild) : order.filter(g => g === 'wares');
    for (const g of order.filter(g => !kept.includes(g))) {
      out.open = out.open.filter(x => x !== g); out.shops = out.shops.filter(q => q.g !== g && GOOD_OF[list[q.e].k] !== g);
      // (every entry of that craft is out of use: said once, by the first, and all of them marked)
      list.forEach((e, i) => { if (e && GOOD_OF[e.k] === g) out.off.push([SHOP_OF[g], 'crafts', i]); });
    }
    return out;
  }
  // The crafts of a people as its hands work them: those of its advancement (LEVEL: works), each making as much a
  // pair of hands as the people is apt at it (apt: { good: times as much }; 1 where it says nothing). Kept, so that
  // every place of one people has the same list.
  const WORKS = new WeakMap();
  function worksOf(L, apt) {
    if (!apt) return L.works;
    let by = WORKS.get(apt);
    if (!by) WORKS.set(apt, by = new Map());
    if (!by.has(L)) {
      const W = {};
      // (and the rate of a refined way the same, P003)
      for (const g in L.works) W[g] = apt[g] > 0 && apt[g] !== 1 ? Object.assign({}, L.works[g], { per: L.works[g].per * apt[g] }, L.works[g].refined ? { refined: Object.assign({}, L.works[g].refined, { per: L.works[g].refined.per * apt[g] }) } : null) : L.works[g];
      by.set(L, W);
    }
    return by.get(L);
  }
  // A people's works with its catch dried rather than smoked (PRESERVE.dry of its advancement, at its aptitude for
  // preserving): kept, so that every place of a people that dries shares one table (and one set of recipes). T014.
  const DRIED = new WeakMap();
  function driedOf(works, L) {
    let w = DRIED.get(works);
    if (!w) {
      const adv = ADV.find(a => LEVEL[a] === L || FIBRE_LEVEL[a] === L || PREP_LEVEL[a] === L || PREP_FIBRE_LEVEL[a] === L) || 'civilized', d = PRESERVE.dry[adv], apt = works.provisions && L.works.provisions ? works.provisions.per / L.works.provisions.per : 1;
      w = Object.assign({}, works, { provisions: Object.assign({}, d, { per: d.per * apt }) });
      DRIED.set(works, w);
    }
    return w;
  }
  // A people's works with its iron smelted its own way (METHODS: iron): kept, so that every place of a people that
  // smelts so shares one table (and one set of recipes). Its ore makes the same iron: only its fuel, its hands and what
  // it takes in besides change. T030.
  const MWORKS = new WeakMap();
  // (and its bread baked its own way: T031)
  const WAY_RECIPES = ['iron', 'bread'];
  function methodWorks(works, cu) {
    const M = METHODS[cu], keys = M ? WAY_RECIPES.filter(g => M[g] && works[g]) : [];
    if (!keys.length) return works;
    let by = MWORKS.get(works);
    if (!by) MWORKS.set(works, by = new Map());
    if (!by.has(cu)) {
      const W = Object.assign({}, works);
      // (P006: and its refined way the same, so that a people's own furnace keeps its way on either input, sorted ore or raw)
      for (const g of keys) { const m = M[g], w = works[g], scale = f => (f ? Object.fromEntries(Object.keys(f).map(k => [k, f[k] * (m.fuel != null ? m.fuel : 1)])) : f); W[g] = Object.assign({}, w, { name: m.name || w.name, per: w.per / (m.hands || 1), in: Object.assign({}, w.in, m.in || {}), fuel: scale(w.fuel), way: cu }, w.refined ? { refined: Object.assign({}, w.refined, { per: w.refined.per / (m.hands || 1), fuel: scale(w.refined.fuel) }) } : null); }
      by.set(cu, W);
    }
    return by.get(cu);
  }
  // (C01 of P011's playtest: of a place whose iron is smelted its people's way, its works as built before that way (PLAIN, by its
  // profile); and a people's works with its iron smelted the common way, kept by table and iron as the others are (plainIron))
  const PLAIN = new WeakMap(), PIRON = new WeakMap();
  const plainIron = (works, iron) => { let by = PIRON.get(works); if (!by) PIRON.set(works, by = new Map()); if (!by.has(iron)) by.set(iron, Object.assign({}, works, { iron })); return by.get(iron); };
  // (P006, under SW.prepared: a people's works with its bloomery and the ore yard beside it reckoned as one craft, for the first
  // reckoning of a place that would set a yard beside its bloomery (see solve): raw ore in at the sorted way's part (and what
  // the people's own furnace takes besides), at the hands of both together, burning the sorted way's fuel. So what places take
  // up, and how much, is not moved by a yard nobody has set yet (the reading taken, mine). Kept, as a people's other works)
  const CWORKS = new WeakMap();
  function compWorks(works) {
    const w = works.iron, y = refinedOf(w), yd = works.prepared;
    if (!y || !yd || y.from !== 'prepared') return works;
    let c = CWORKS.get(works);
    if (!c) {
      const ore = (yd.in && yd.in.ore) || 1;
      c = Object.assign({}, works, { iron: Object.assign({}, w, { per: 1 / (1 / y.per + y.part * ore / yd.per), in: Object.assign({}, w.in, { ore: y.part * ore }), fuel: y.fuel || w.fuel, refined: undefined, comp: true }) });
      CWORKS.set(works, c);
    }
    return c;
  }
  // (P006: what a village founded to smelt a mine's ore smelts by, for the map maker's sizing: with the switch prepared on, its
  // bloomery and the ore yard it sets beside it as one (compWorks); off, the bloomery's recipe as it is)
  const smelter = lv => { const L = levelOf(lv); return SW.prepared ? compWorks(L.works).iron : L.works.iron; };
  // ----- recipes and services (ticket T011) -----
  // Every craft as a recipe, the one shape in which the trade reads what is made of what: the head good it makes as
  // the overview counts it (good), its name, what a pair of hands makes of it in a season (per), its process inputs
  // (inputs: [good, how much goes into a load], used only for what is made) and its operating fuel (fuel: [good, how
  // much a load], charged for the work done, made or lost for want of it), and the building that does it. A people's
  // aptitude scales its per and nothing else (worksOf). Several recipes may serve one head good: each advancement
  // has its own, and a world of mixed peoples trades what they make as one good, counted once.
  // (bread is settled under its own name and counted as food: head says what the overview counts it as, T013)
  function recipeOf(g, w) {
    return { id: g + ':' + w.name, good: g, head: GOODS[g] && GOODS[g].as ? GOODS[g].as : g, name: w.name, per: w.per, inputs: Object.keys(w.in || {}).filter(s => !(w.switched && w.switched[s] && !SW[w.switched[s]])).map(s => [s, w.in[s]]), fuel: w.forge && !SW.forge ? [] : Object.keys(w.fuel || {}).map(s => [s, w.fuel[s]]), building: SHOP_OF[g] || null };
  }
  const RECIPES = Object.keys(LEVEL).flatMap(a => Object.keys(LEVEL[a].works).map(g => Object.assign(recipeOf(g, LEVEL[a].works[g]), { adv: a })));
  // (and with the switch fibres on, P002: the tannery's and the scriptorium's of hides)
  const RECIPES_FIBRES = Object.keys(FIBRE_LEVEL).flatMap(a => Object.keys(FIBRE_LEVEL[a].works).map(g => Object.assign(recipeOf(g, FIBRE_LEVEL[a].works[g]), { adv: a })));
  // (and with the switch prepared on, P006: the bloomery's raw way and the ore yard's rate; the tables of each, by the switches)
  const RECIPES_PREP = new Map(), recipesNow = () => { const T = levels(); if (T === LEVEL) return RECIPES; if (T === FIBRE_LEVEL) return RECIPES_FIBRES; if (!RECIPES_PREP.has(T)) RECIPES_PREP.set(T, Object.keys(T).flatMap(a => Object.keys(T[a].works).map(g => Object.assign(recipeOf(g, T[a].works[g]), { adv: a })))); return RECIPES_PREP.get(T); };
  // The recipes of a works table (a people's crafts), by the good each makes; kept with the table for one reckoning
  // of the trade (era: every compute reads the works afresh, as the solver always did, so a table changed in place
  // is seen at the next reckoning).
  const RECIPE_OF = new WeakMap();
  let recipeEra = 0;
  function recipesOf(works) {
    let c = RECIPE_OF.get(works);
    if (!c || c.era !== recipeEra) { const R = {}; for (const g of SO) if (works[g]) R[g] = recipeOf(g, works[g]); RECIPE_OF.set(works, c = { R, era: recipeEra }); }
    return c.R;
  }
  // What is wrong with recipes as the trade would solve them: a good that is none of SO, a number that is no
  // number or not above 0, an input that does not come before what it goes into (the solver works the goods in
  // SO, inputs first), and a cycle of recipes each needing the next (a depth-first walk over what each good is
  // made of). Reported (E.problems), never solved round. Empty: all is well.
  function checkRecipes(list) {
    const bad = [], at = g => SO.indexOf(g), of = {};
    for (const r of list) {
      if (at(r.good) < 0) bad.push(`${r.id}: makes ${r.good}, which is no good of the trade`);
      if (!(r.per > 0) || !isFinite(r.per)) bad.push(`${r.id}: a pair of hands makes ${r.per}`);
      for (const [g, q] of r.inputs.concat(r.fuel)) {
        (of[r.good] || (of[r.good] = new Set())).add(g);
        if (at(g) < 0) bad.push(`${r.id}: takes ${g}, which is no good of the trade`);
        else if (!(q > 0) || !isFinite(q)) bad.push(`${r.id}: takes ${q} of ${g} a load`);
        else if (at(r.good) >= 0 && at(g) >= at(r.good)) bad.push(`${r.id}: takes ${g}, which does not come before ${r.good}`);
      }
    }
    const state = {}, path = [];
    const walk = g => {
      if (state[g] === 2) return;
      if (state[g] === 1) { bad.push('a cycle of recipes: ' + path.slice(path.indexOf(g)).concat(g).join(' ← ')); return; }
      state[g] = 1; path.push(g);
      for (const h of of[g] || []) walk(h);
      path.pop(); state[g] = 2;
    };
    for (const g of Object.keys(of)) walk(g);
    return [...new Set(bad)];
  }
  // Every building that makes nothing, as a service: what it gives the place (gives), where its hands are reckoned
  // (staff) and what it bears of the place's upkeep (keep). The numbers stay in the tables named; this says which
  // building is which kind of service, for the account and the Trade tab (each row's role, see compute).
  const SERVICES = {
    shelter: { gives: 'houses the hands of the place', staff: null, keep: 'BEARS' },
    tavern: { gives: 'lodges hands beyond those its homes house', staff: 'INN.staff', keep: 'INN.board (food)' },
    civic: { gives: 'what makes the place of its kind: its walls, its market, its sanctuary', staff: 'CIVIC.crew', keep: 'BEARS' },
    court: { gives: 'the household of a capital', staff: 'CIVIC.crew', keep: 'wares, as much as its people need' },
    guild: { gives: 'a kind of craft more for each level', staff: 'GUILD.crew', keep: null },
    charcoal: { gives: 'burns the timber of the bloomery beside it (its recipe\'s fuel)', staff: 'PIT', keep: null },
    // (basic living, by hand: T012; what households do without them is in each place's living account)
    kitchen: { gives: 'cooks for so many of the place\'s hands, with less fuel a head than their hearths', staff: 'LIVE.kitchen.crew', keep: 'timber, its fuel' },
    water: { gives: 'water where there is none within reach', staff: 'LIVE.water.crew', keep: null },
    fuelstore: { gives: 'room for a reserve of firewood (capacity only)', staff: null, keep: null },
    // (the granary, by hand: T013; a mill and a bakery are recipes)
    granary: { gives: 'room for a reserve of grain and dry food (capacity only)', staff: null, keep: null },
    // (the barn, by hand: T015; a dairy is a recipe)
    barn: { gives: 'room for fodder and shelter for the herds that eat it (capacity only)', staff: null, keep: null },
    // (the timber yard, by hand: T016; a sawmill is a recipe)
    timberyard: { gives: 'room to season timber (capacity only: nothing seasons as no time passes)', staff: null, keep: null },
    // (the buildings set by hand since T025, each with its own role: until T028 they were counted as civic)
    defence: { gives: 'guards the place against plunder, a share by level, as far as manned', staff: 'DEFENCE.crew', keep: 'timber or stone by its form, a gate iron for its fittings' },
    military: { gives: 'a garrison\'s readiness: training, room for arms, mounts, command, siege engines', staff: 'MILITARY.crew', keep: 'MILITARY.keep' },
    warehouse: { gives: 'room for goods (capacity only)', staff: 'SERVICE.crew', keep: 'timber for its roofs' },
    freight: { gives: 'carries what leaves the place further, as far as manned', staff: 'SERVICE.crew', keep: 'food for fodder, timber for its carts' },
    shipyard: { gives: 'mends boats; at level 3 refits ships too; at 4 and 5 builds hulls besides', staff: 'SHIP.crew', keep: 'timber, cloth (canvas) and iron (fittings)' },
    // (institutions and public services, by hand: T029. A temple's own cells are its shelter, its sanctuary civic; a
    // shrine set by hand is civic too)
    cells: { gives: 'houses novices and pilgrims beside a sanctuary, who eat and work like the rest', staff: 'CARE.crew', keep: 'timber, and stone from level 3' },
    archive: { gives: 'keeps the accounts of so many loads of the place\'s trade, and its knowledge', staff: 'CARE.crew', keep: 'wares (parchment, ink and books)' },
    infirmary: { gives: 'cares for the sick and hurt of so many hands, by water', staff: 'CARE.crew', keep: 'cloth (linen)' },
    drains: { gives: 'keeps the waste of so many hands from the water', staff: 'CARE.crew', keep: 'tools' },
    firewatch: { gives: 'watches over the homes of so many hands, by water', staff: 'CARE.crew', keep: 'tools' },
  };
  const roleOf = r => (r.good ? 'recipe' : r.work ? 'land' : LIVING_KEYS.includes(r.k) || STORE_KEYS.includes(r.k) ? r.k : r.k === 'charcoal' ? 'charcoal' : r.k === 'tavern' ? 'tavern' : r.k === 'court' ? 'court' : r.k === 'guild' ? 'guild' : DEFENCE.keys.includes(r.k) ? 'defence' : MILITARY.keys.includes(r.k) ? 'military' : SERVICE.keys.includes(r.k) ? r.k : SHIP.keys.includes(r.k) ? 'shipyard' : CARE.keys.includes(r.k) && r.k !== 'sanctuary' && r.e != null ? r.k : BUILDINGS[r.k] && BUILDINGS[r.k].group === 'shelter' ? 'shelter' : 'civic');
  // How a place lives (T012), an account that reckons nothing the trade did not: water ('near': fresh water within
  // its reach, as the app finds it on the map, c.water; 'well': none, and a well; 'carried': none and no well, its
  // households carry it from afar or draw it from small wells of their own); cooking (the hands cooked for at hearths, at a camp's fire, and by its kitchens); fuel (what its hearths
  // burn: 'timber' of the trade, a part of its kind's timber, else 'gathered'; the loads of it, and its kitchens'
  // timber); camp (where its people live in tents: what the tents wear out, of cloth or hides, and the poles and the
  // fire, in timber); reserve (the firewood its fuel stores hold, in loads: capacity, nothing stored).
  const isTents = (k, lv) => k === 'barracks' && lv === 1;
  function livingOf(p) {
    const cls = p.cls, L = p.L || LEVEL.civilized, src = p.src || {}, want = g => (src.want && src.want[g] > 0 ? src.want[g] : src.want && g === 'hides' && src.want.wool > 0 ? src.want.wool : 1);
    const served = p.rows.reduce((a, r) => a + (r.k === 'kitchen' ? r.serves || 0 : 0), 0), shelter = p.rows.find(r => r.k === (SHELTER[cls] || 'homes'));
    const camp = !!shelter && isTents(shelter.k, shelter.lv), rate = cookTimber(cls, L, p.rows), at = Math.max(0, p.pop - served);
    // (the most its hearths, or its camp, can burn: what the buildings that bear its kind's timber bear of it, after
    // what its kitchens saved; so the living is carved out of that timber and never stacked on it)
    const keys = ((BEARS[cls] || {}).timber || '').split('|');
    let bear = 0;
    for (const r of p.rows) if (keys.includes(r.k) && r.keep && r.keep.timber > 0) bear += r.keep.timber;
    const hearthTimber = camp ? 0 : Math.min(at * rate * want('timber'), bear);
    const out = {
      water: src.water !== false ? 'near' : p.rows.some(r => r.k === 'water') ? 'well' : 'carried',
      cooking: { hearths: camp ? 0 : at, fire: camp ? at : 0, kitchens: served },
      fuel: { hearths: camp ? 'fire' : rate > 0 && bear > 0 ? 'timber' : 'gathered', hearthTimber, kitchenTimber: p.rows.reduce((a, r) => a + (r.k === 'kitchen' && r.keep ? r.keep.timber || 0 : 0), 0) },
      camp: null,
      reserve: p.rows.reduce((a, r) => a + (r.k === 'fuelstore' ? r.n * LIVE.fuelstore.holds[r.lv - 1] * (r.holds || 1) : 0), 0),
    };
    if (camp) {
      // (its tents of cloth, or of hides where its people wear hides; poles and fire of the timber its kind needs)
      // (of hides under fibres, which is what such a people wears, with the wool it wears for want of them: P002)
      const g = L.needs.cloth > 0 ? 'cloth' : SW.fibres ? 'hides' : 'wool', t = p.use[g] || { people: 0 };
      const tentsLoads = Math.min(p.pop * LIVE.camp.tents * want(g), t.people), poles = Math.min(p.pop * LIVE.camp.poles * want('timber'), bear), fire = Math.min(at * rate * want('timber'), Math.max(0, bear - poles));
      out.camp = { tents: g, tentsLoads, poles, fire };
    }
    return out;
  }
  // How a building stands, as a reason code the Trade tab shows (it reckons nothing itself): idle (nothing to do, or
  // its place keeps to itself); hands (short of its crew); fuel (a workshop that made less for want of what its work
  // burns); input:<g> (it made less, and its place goes short of g, which it is made of); limit:<g> (it made less: no
  // more g within reach, while its place lacks nothing; with the accounts on, also one that made nothing for it: P011's C05);
  // keep:<g> (its place goes short of g, which its keep takes);
  // cap (at the highest level its kind of place builds it, below the place's stage: no fault); ok. The first that
  // holds, in this order.
  function whyOf(p, r) {
    // (a bakery with no water within reach and no well: T013; a sawmill with no water to drive it: T016)
    if (r.dry) return 'water';
    if (r.nopower) return 'power';
    // (C05 of P011's playtest, with the accounts on (accountsOn): a work that made nothing for want of what it is made of, no longer
    // to be had within its reach (tight), says so, limit:<g>, as one that made less for it does. Before, idle, as one that nothing
    // was asked of)
    if (r.good && !r.idle && !(r.made >= 0.05) && r.tight && accountsOn()) return 'limit:' + r.tight;
    if (r.idle || (r.good && !(r.made >= 0.05))) return 'idle';
    if (r.staffed < 0.9) return 'hands';
    // (a kitchen: water (none within reach and no well), idle (no hands left to cook for), fuel (its place goes short
    // of timber): T012)
    if (r.k === 'kitchen') {
      if (!(r.serves > 0)) return p.src && p.src.water === false && !p.rows.some(q => q.k === 'water') ? 'water' : 'idle';
      if (p.lack.timber) return 'fuel';
    }
    if (r.good) {
      const w = p.work[r.good];
      if (w && (w.lost || 0) >= 0.05) return 'fuel';
      if (r.made < 0.9 * r.full) {
        const rc = recipesOf(p.works)[r.good], lack = rc ? rc.inputs.map(q => q[0]).find(g => p.lack[g]) : null;
        if (lack) return 'input:' + lack;
        if (r.tight) return 'limit:' + r.tight;
      }
    }
    if (r.keep) { const k = Object.keys(r.keep).find(g => p.lack[g]); if (k) return 'keep:' + k; }
    const cap = Math.max(1, capOf(r.k, p.cls));
    return r.lv >= cap && cap < p.stage ? 'cap' : 'ok';
  }
  // A settlement as the trade sees it before anything is asked of it: what it has for certain, and what it could
  // build. c: { cls, stage, capital, living ('auto', or on an older map a key of LIVING, or 'none': it keeps to
  // itself), buildings (the list chosen for it by hand, or nothing), level (its nation's advancement), does (its
  // works from the land: see does), land (how many units of each sort of land it has to work, its take and what
  // others take of the same land counted in), and of its people: apt (how apt they are at winning and making each
  // good: { good: times as much }), want (how much more or less of each good they want than others do) and craft
  // (how many more of their hands a people of craftsmen have at their crafts: 1 as a rule) }.
  // It says: pop (the hands it houses, lodgers with them); rows (its buildings so far: shelter, what makes it of
  // its kind, its land buildings, and the workshops sized by hand, each as it is staffed); does, primBy and prim
  // (its works from the land, the best-paying first, and what they give it); need (what it needs of each good);
  // pool (the hands' work its crafts may have: the room its kind gives them), open (the crafts it may size
  // workshops for by what is asked of it), cap (the work each craft could do, in hands at the recipe's rate),
  // maxWork (all of them together) and most (how many kinds of craft it has at a time); set (what it was set to:
  // 'none', 'hand', on an older map a living, or nothing).
  function profile(c) {
    const L = levelOf(c.level), s = stageOf(c), cls = c.cls, K = LAND_WORK[cls] || null, C = CRAFT[cls] || {}, lever = c.craft > 0 ? c.craft : 1;
    const shut = c.living === 'none', hand = !shut && Array.isArray(c.buildings) ? fit(c.buildings, cls, s, L, { port: !!c.port }) : null;
    const set = shut ? 'none' : hand ? 'hand' : c.living && c.living !== 'auto' && can(cls, c.living) && (LIVING[c.living].land || L.works[LIVING[c.living].craft]) ? c.living : null;
    const one = set && LIVING[set], only = one && one.craft ? one.craft : null, rows = [];
    let worksDry = false;
    for (const [k, lv, n] of housing(cls, s)) rows.push(row(k, lv, n, 0, { houses: HOUSES[k][lv - 1] }));
    let housed = (POP[cls] || POP.village)[s - 1];
    if (hand && hand.tavern) { rows.push(Object.assign(tavernRow(hand.tavern), { e: hand.tavernAt })); housed += INN.lodges[hand.tavern - 1]; }
    // (cells set by hand house novices and pilgrims, as a temple's cells of that level house its people: T029)
    if (hand) for (const q of hand.living) if (q.k === 'cells') housed += q.n * HOUSES.cells[q.lv - 1];
    // (what makes it of its kind: one each, of the level its kind attains at its stage)
    for (const k of civics(cls, s)) { const lv = Math.max(1, attain(k, cls, s)); rows.push(row(k, lv, 1, 1, { crew: civicCrew(k, cls, lv) })); }
    if (hasCourt(cls, c.capital, L)) rows.push(row('court', Math.max(1, attain('court', cls, s)), 1, 1));
    const full = units(reach(cls, s)) || 1;
    for (const a in c.does || {}) {
      const own = K && (K.first === a || cls === 'farm');
      // (left to the place: what it builds for itself at its stage. Sized by hand: so many times the land of the
      // level it was sized at, in the form its kind builds: see landRows)
      for (const e of (hand && hand.land[a]) || [{ lv: 0, n: 1 }]) for (const [lv, n, u] of landRows(cls, a, e.lv || s)) rows.push(row(LAND_OF[a], lv, n * (e.lv ? e.n : 1), SW.ownFirst && own ? 1 : 3, { work: a, u, crew: landCrew(cls, a, lv, u), e: e.e }));
      // (the land buildings of one work share its land: where they are more than it has room for, they want
      // between them the hands for all of it, and no more)
      if (SW.share) {
        let cover = 0;
        for (const r of rows) if (r.work === a) cover += r.n * landOf(cls, r) / full;
        if (cover > 1 + 1e-9) for (const r of rows) if (r.work === a) r.crew /= cover;
      }
    }
    // (a place that keeps to itself works no land, and one set to other work on an older map not the land its kind
    // is nothing without: that building stands idle, and is kept up)
    if (K && K.first && !(c.does && (c.does[K.first] || (cls === 'farm' && c.does.herding)))) rows.push(row(LAND_OF[K.first], Math.max(1, attain(LAND_OF[K.first], cls, s)), 1, 3, { idle: true }));
    // (later: T047.R02, what the place had planned for itself and you took over by hand (q.plan): it stands from the second
    // reckoning on, as when the place planned it, so that taking a place over leaves the first reckoning, from which every
    // place plans, as it was. With the switch chains off, from the first, as in T047)
    const open = [], later = [];
    if (hand) {
      // (P006: an ore yard the place had set beside its bloomery and you took over is manned with its workshops, as when it set it)
      for (const q of hand.shops) { const r = Object.assign(shopRow(q.g, q.lv, q.n, q.does), { e: q.e }, q.plan && !q.board && !(SW.prepared && q.g === 'prepared') ? { group: PLANNER.group } : null, q.board ? { board: true } : null); (q.plan && SW.chains ? later : rows).push(r); if (q.g === 'iron') rows.push(...pitRows(cls, s, q.lv, q.n, q.does)); }
      for (const r of guildRows(hand.guild, attain('guild', cls, s))) rows.push(Object.assign(r, { e: hand.guildAt }));
      // (a kitchen, a well, a fuel store, by hand: their crews share the hands with the workshops, after what makes
      // the place of its kind: so a place with no hand to spare has its kitchen short of hands: T012)
      for (const q of hand.living) rows.push(row(q.k, q.lv, q.n, 2, { crew: q.k === 'kitchen' ? LIVE.kitchen.crew[q.lv - 1] : q.k === 'water' ? LIVE.water.crew[q.lv - 1] : DEFENCE.crew[q.k] ? DEFENCE.crew[q.k][q.lv - 1] : MILITARY.crew[q.k] ? MILITARY.crew[q.k][q.lv - 1] : SERVICE.crew[q.k] ? SERVICE.crew[q.k][q.lv - 1] : SHIP.crew[q.k] ? SHIP.crew[q.k][q.lv - 1] : CARE.crew[q.k] ? CARE.crew[q.k][q.lv - 1] : 0, e: q.e, houses: q.k === 'cells' ? HOUSES.cells[q.lv - 1] : undefined }));
      // (its smokehouses dry the catch where they were set to: the people's works with drying for preserving: T014)
      if (hand.method === 'dry') worksDry = true;
      // (P006: and one it had planned for itself and you took over dries as it did, where its people dry: stored so, m 'dry')
      // (a bakery bakes with water: with none within reach and no well it stands dry, and its bakers have no work: T013)
      // (and so does a dairy: T015; and a spinning house, which washes its fleece: T019)
      // (P006: and dye works, which wash and dye in water: the catalogue's U01; a well serves, the reading taken, mine)
      if (c.water === false && !hand.living.some(q => q.k === 'water')) for (const r of rows.concat(later)) if (r.k === 'bakery' || r.k === 'dairy' || r.k === 'spinning' || (SW.prepared && r.k === 'dyeworks')) Object.assign(r, { does: 0, crew: 0, dry: true });
      // (an infirmary and a fire watch work by water: with none within reach and no well, they stand dry: T029)
      if (c.water === false && !hand.living.some(q => q.k === 'water')) for (const r of rows) if (CARE.water.includes(r.k)) Object.assign(r, { crew: 0, dry: true });
      // (a sawmill above a saw shed is driven by water, a stream within reach (a well drives none): with none, it stands
      // with no power, and its sawyers have no work: T016)
      if (c.water === false) for (const r of rows.concat(later)) if (r.k === 'sawmill' && r.lv >= SAW.water) Object.assign(r, { does: 0, crew: 0, nopower: true });
      // (an ore yard that washes its ore, from level 4 on, washes it in running water within reach: a well is for
      // drinking, as the water a mine drains is not drunk: T018)
      // (P006: a planned one you took over too)
      if (c.water === false) for (const r of SW.prepared ? rows.concat(later) : rows) if (r.k === 'oreyard' && r.lv >= ORE.wash) Object.assign(r, { does: 0, crew: 0, dry: true, wash: true });
      // (a tannery tans in running water within reach, its waste kept from what is drunk: a well does not serve it: T020)
      // (P005, under SW.fittings: a planned one you took over too, as for a sawmill and a spinning house. B1's review: with the switch
      // off, as before)
      if (c.water === false) for (const r of SW.fittings ? rows.concat(later) : rows) if (r.k === 'tannery') Object.assign(r, { does: 0, crew: 0, dry: true, foul: true });
      open.push(...hand.open);
    } else if (!shut && !(one && one.land)) {
      for (const g of ORDER) if (L.works[g] && (only ? g === only : C[g] && s >= C[g][0])) open.push(g);
    }
    // (its homes and its perimeter built its people's way, where its place keeps it: they say so (way), and take the hands
    // their care wants: T030)
    const ways = waysOf(c, rows);
    // (P006: a place that builds for itself dries the catch in the smokehouse it would plan, where its people dry: driesAt)
    if (!hand && driesAt(c)) worksDry = true;
    const left = staff(rows, housed);
    const Y = yields(cls, s, rows, c, L), room = housed * (only ? 0.85 : Math.min(0.9, (WORK[cls] || 0) * lever));
    // (C01 of P011's playtest: and its works as built before its people's way, kept apart (PLAIN) for a people's furnace that has
    // not what it takes within reach, see solve)
    const base = worksDry ? driedOf(worksOf(L, c.apt || null), L) : worksOf(L, c.apt || null);
    const node = { pop: housed, stage: s, cls, level: c.level in LEVEL ? c.level : 'civilized', works: dressWorks(waysWorks(base, c), c, L), rows, later, open, hand: !!hand, off: hand ? hand.off : null, method: hand && hand.method ? hand.method : !hand && worksDry ? 'dry' : null, openAt: hand ? hand.openAt : null, src: c, L, set, ways,
      prim: Y.prim, primBy: Y.primBy, does: Y.does, land: Y.does[0] || null, need: needsOf(cls, rows, housed, c, L), cap: {}, left };
    // (by hand: the workshops that were sized have their crews whatever its kind's room; those left to the place
    // have that room, as far as the sized ones and a tavern's own keepers leave hands)
    node.pool = hand ? Math.max(0, Math.min(room, housed - crews(rows, 0) - crews(rows, 1) - crews(rows, 2))) : SW.ownFirst ? Math.max(0, Math.min(room, housed - crews(rows, 1))) : room;
    let fixed = 0;
    for (const g in L.works) {
      let h = built(rows, g);
      fixed += h;
      if (open.includes(g)) h += Math.min(node.pool, housed * (only ? CRAFT_ALL_IN : Math.min(0.9, C[g][1] * lever)));
      if (h > 0) node.cap[g] = h;
    }
    node.maxWork = fixed + (hand && !open.length ? 0 : node.pool);
    node.most = hand ? 9 : only ? 1 : kinds(cls, s);
    if (node.works.iron && node.works.iron.way) PLAIN.set(node, dressWorks(base, c, L));
    return node;
  }
  // What a place builds once the trade has been reckoned with what it could build (R: that reckoning; j: the place
  // in it; P: all the places; KD, far: how far the ways between them count and how far each good goes), and so what
  // the second reckoning is given for it: its buildings (rows), the hands it houses (pop), what its land buildings
  // then win (prim, primBy, does) and what it needs (need), the work its workshops hold (cap, maxWork), and the
  // hands left without work (left).
  //   A craft it may size for itself gets workshops for the work its hands were at (what it made, and what its
  //   bloomery's hands were at and did not make for want of charcoal), with a little to spare (PLAN) and never more
  //   than its room: see sized. A craft nothing was asked of gets none. Beside every bloomery a charcoal pit.
  //   More kinds of craft than its kind has by itself: a level of guild for each.
  //   A tavern, where it builds one for itself (SW.tavernAuto): if its kind may at its stage, its crafts were at
  //   all the room they have, the hands it houses all have work, it had its food and those within reach who grow
  //   food had INN.fed times the lodgers' to spare; and, with home industry at a loss (SW.home), processed food for what
  //   it serves (INN.board): what came, or what a bakery it plans bakes. A bigger place where too little comes bakes its
  //   board itself where it may: a small mill and bakery its lodgers man (T047.R01: see boardRows).
  //   Then the hands are shared (see staff): what makes it of its kind, its workshops, its land buildings.
  // (T047.R02: who holds each processor that places may share, decided once for all of them from the first reckoning R: of the
  // places that may plan it (mayHold), the one using most of the raw good as it is first; each holds it unless one that holds
  // it already is within the good's reach, and then it leaves its own to that one; a place that may not plan it leaves it to
  // such a one within reach, or to none. Returns, for grain (the mill and the bakery) and for each raw good of CHAIN_PLAN, by
  // place: the place it leaves its processor to (0 and up), -1 where it holds it, -2 where none within reach does. Before, a
  // place left its processor to whoever within reach used more, who might have none: T036, T047)
  // (cut: the places that could not man one they were to hold, by place, its key: they hold it no more, see solve)
  // (S2, P006: what spoilOf reads, where the reckoning with the plans showed more than the first: see solve)
  function holders(R, P, KD, far, idle, cut, S2) {
    const N = P.length, out = {};
    // (foodLeft, B1's review: the food short at each place that no smokehouse or dairy holder took yet, the catch's holders first, then
    // the milk's: one place's hunger is shared out once among them all. Before, once to each, and both were planned for it: the one
    // that lost the trade stood idle)
    let foodLeft = null;
    for (const [raw, form] of [['grain', 'flour']].concat(chainPlan())) {
      const gi = SO.indexOf(raw), hold = new Int32Array(N).fill(-2), near = (a, b) => KD[a * N + b] <= far[gi] || KD[b * N + a] <= far[gi], may = [], held = [];
      for (let j = 0; j < N; j++) if (mayHold(P[j], j, raw, form, R, P, KD, far, idle, S2) && !(cut && cut.get(j) && cut.get(j).has(SHOP_OF[form]))) may.push(j);
      // (P005: of hides, by the hides a tannery would gather there, see tanOf: where people wear cloth nobody uses them as they are)
      // (P006: of the catch and milk, by what went unsold at the place itself, so that the smokehouse or the dairy stands beside
      // them and only what it makes travels)
      const spl = SW.prepared && SPOIL_FORMS.includes(form), spo = spl ? new Map(may.map(m => [m, spoilOf(P[m], m, raw, form, R, P, KD, far, S2)])) : null;
      const tans = raw === 'hides' ? new Map(may.map(m => [m, tanOf(P[m], m, R, P, KD, far)])) : null, key = m => (tans ? tans.get(m).hides : spo ? spo.get(m).own : R.cooked[gi][m]);
      may.sort((a, b) => key(b) - key(a) || a - b);
      // (P005: and of hides, the leather each holder's tannery is for: what is wanted within leather's reach of it that no holder
      // before it took, those with the most hides first, each no more than its hides make. Leather goes far: else every holder
      // would be sized for the same want)
      // (P006: and of the catch and milk, the food each holder's smokehouse or dairy is for: what is short within its form's reach
      // that no holder before it took, those with the most unsold first, each no more than what is unsold around it makes)
      // (B1's review: and only a place whose share is more than nothing holds one; else the want around it is met by the holders
      // before it ('met', metOf), and the places within its reach leave theirs to one that has one. Before, such a place held one
      // and planned nothing, and its neighbours left theirs to it: a map's three places left their tannery to one that had none)
      let share = null, shared = null;
      if (tans) { const LTx = SO.indexOf('leather'), left = leatherWanted(R, P); shared = out.leatherFor = new Float64Array(N); share = h => { const t = tans.get(h), cap = t.hides / ((P[h].works.leather && P[h].works.leather.in.hides) || 1); let q = 0; for (let m = 0; m < N && q < cap; m++) if (KD[h * N + m] <= far[LTx] && left[m] > 1e-9) { const take = Math.min(left[m], cap - q); left[m] -= take; q += take; } return q; }; }
      if (spo) { const fi = SO.indexOf(form), left = foodLeft || (foodLeft = Float64Array.from(S2 ? S2.food : R.unmet[SO.indexOf('food')], v => Math.max(0, v))); shared = (out.spoilFor || (out.spoilFor = {}))[raw] = new Float64Array(N); share = h => { const s = spo.get(h), cap = s.spare / s.part; let q = 0; for (let m = 0; m < N && q < cap; m++) if (KD[h * N + m] <= far[fi] && left[m] > 1e-9) { const take = Math.min(left[m], cap - q); left[m] -= take; q += take; } return q; }; }
      for (const j of may) {
        const h = held.find(k => near(k, j));
        if (h != null) { hold[j] = h; continue; }
        if (share) { const q = share(j); if (!(q > EPS)) { const M = out.metOf || (out.metOf = {}); (M[raw] || (M[raw] = new Set())).add(j); continue; } shared[j] = q; }
        hold[j] = -1; held.push(j);
      }
      for (let j = 0; j < N; j++) if (hold[j] === -2) { const h = held.find(k => near(k, j)); if (h != null) hold[j] = h; }
      out[raw] = hold;
      // (and of grain, what those who leave it to a holder cook whole, by holder: its mill and bakery are sized for it too)
      if (raw === 'grain') { const of = new Float64Array(N); for (let j = 0; j < N; j++) if (hold[j] >= 0) of[hold[j]] += R.cooked[gi][j]; out.grainFor = of; }
    }
    return out;
  }
  // (whether a place may hold a processor for a raw good, as plan's build would plan it. A place set by hand holds what it had
  // planned for itself and you took over, as before you took it over)
  function mayHold(p, j, raw, form, R, P, KD, far, idle, S2) {
    const shop = SHOP_OF[form], gi = SO.indexOf(raw), cls = p.cls;
    if (p.hand) return (p.later || []).some(r => r.k === shop && r.group === PLANNER.group);
    // (P006: a smokehouse or a dairy by its own measure, see spoilOf; a dairy by water, as a dairy set by hand)
    if (SW.prepared && SPOIL_FORMS.includes(form)) return SW.plan && p.set !== 'none' && bigPlace(p) && !!p.works[form] && capOf(shop, cls) > 0 && !(form === 'cheese' && p.src && p.src.water === false) && spoilOf(p, j, raw, form, R, P, KD, far, S2).fits && !(idle && idle.get(j) && idle.get(j).has(shop));
    // (P005: a tannery by its own measure, see tanOf; by running water only: a well does not serve a tannery, T020)
    if (form === 'leather') return SW.plan && p.set !== 'none' && bigPlace(p) && !!p.works.leather && capOf(shop, cls) > 0 && !(p.src && p.src.water === false) && tanOf(p, j, R, P, KD, far).fits && !(idle && idle.get(j) && idle.get(j).has(shop));
    if (!SW.plan || p.set === 'none' || !(R.cooked[gi][j] >= PLANNER.least)) return false;
    if (raw === 'grain') return !!(p.works.flour && p.works.bread) && capOf('mill', cls) > 0 && capOf('bakery', cls) > 0 && !(p.src && p.src.water === false);
    // (P003: a spinning house washes its fleece, as a sawmill is driven by water)
    // (P004: a tailor's shop where the places around it went short of cloth, see sewOf)
    return bigPlace(p) && !!p.works[form] && capOf(shop, cls) > 0 && !((form === 'boards' || form === 'yarn') && p.src && p.src.water === false) && (form === 'clothing' ? sewOf(p, j, R, P, KD, far).fits : enough(p, j, raw, form, R, P, KD, far)) && !(idle && idle.get(j) && idle.get(j).has(shop));
  }
  // (P004, under SW.tailor: a tailor's shop pays where the places within cloth's reach of it, its own among them, went short
  // of cloth in the first reckoning, by more than a twentieth of their need: its clothing, cut of a fifth less cloth, goes to
  // their need as to its own (the reading taken, mine: a bigger place clothes the places around it; the design's words, "a
  // place whose need of cloth is short", would plan none on the test maps, where the bigger places are served first).
  // fits: whether it pays; q, the clothing its shop is sized for: of the cloth its own people wore as it is (no more than
  // their need) and the cloth the places within reach that went short wore, the clothing it would cut, no more than the
  // need of them all. The cloth is there for it: its tailors have it with the clothing they give, see the solver's sewAt)
  function sewOf(p, j, R, P, KD, far) {
    const CTx = SO.indexOf('cloth'), N = P.length, part = (p.works.clothing && p.works.clothing.in.cloth) || 1;
    let need = 0, short = 0, worn = 0, clothe = 0;
    for (let m = 0; m < N; m++) {
      if (m !== j && !(KD[m * N + j] <= far[CTx] || KD[j * N + m] <= far[CTx])) continue;
      const nd = (P[m].need && P[m].need.cloth) || 0, u = R.unmet[CTx][m];
      need += nd; short += u;
      if (m === j) { worn += Math.min(R.cooked[CTx][m], nd); clothe += nd; } else if (u > 0.05 * nd + 1e-9) { worn += R.cooked[CTx][m]; clothe += nd; }
    }
    return { fits: short > 0.05 * need + 1e-9, q: Math.min(clothe, worn / part) };
  }
  // (P005, under SW.fittings with fibres: the leather wanted at each place in a reckoning R: its need of fine wares unmet; its
  // armoury's arms not strapped, at their straps' part; and (my reading, since P004's Mountain and Infernal tailors line with
  // it) its clothing not lined where its people line with leather, at the lining's part)
  function leatherWanted(R, P) {
    const N = P.length, WRx = SO.indexOf('wares'), ARx = SO.indexOf('arms'), CLx = SO.indexOf('clothing'), out = new Float64Array(N);
    for (let m = 0; m < N; m++) {
      const wk = P[m].works || {}, wa = wk.arms, wc = wk.clothing;
      let w = Math.max(0, R.unmet[WRx][m]);
      if (wa && wa.straps) w += Math.max(0, R.out[ARx][m] - (R.strapped ? R.strapped[m] : 0)) * wa.straps.part;
      if (SW.tailor && wc && wc.lining && wc.lining.good === 'leather') w += Math.max(0, R.out[CLx][m] - (R.lined ? R.lined[m] : 0)) * wc.lining.part;
      out[m] = w;
    }
    return out;
  }
  // (P005: a tannery pays where hides gather and leather is wanted (the design, section 6), as the first reckoning had them:
  // hides, those that found no taker within hides' reach of it, less what places there went short of (a primitive people wears
  // hides before a tannery has them); wanted, the leather wanted within leather's reach of it. fits (my reading): the less of
  // the two, in hides, at least the planner's least; q, the leather it would make, the less of what its hides make and what is
  // wanted)
  function tanOf(p, j, R, P, KD, far) {
    const HDx = SO.indexOf('hides'), LTx = SO.indexOf('leather'), N = P.length, w = p.works && p.works.leather, part = (w && w.in && w.in.hides) || 1, want = leatherWanted(R, P);
    let hides = 0, wanted = 0;
    for (let m = 0; m < N; m++) {
      if (KD[m * N + j] <= far[HDx]) hides += Math.max(0, R.spare[HDx][m]);
      if (m !== j && (KD[m * N + j] <= far[HDx] || KD[j * N + m] <= far[HDx])) hides -= Math.max(0, R.unmet[HDx][m]);
      if (KD[j * N + m] <= far[LTx]) wanted += want[m];
    }
    hides = Math.max(0, hides);
    const q = Math.min(hides / part, wanted);
    return { hides, wanted, fits: q * part >= PLANNER.least, q };
  }
  // (P006, under SW.prepared: a smokehouse or a dairy pays where what it takes would otherwise go unsold and food is short around
  // it (the design: "as the sawmill is planned: where catch or milk would otherwise go unsold"; the reading taken, mine): spare,
  // the catch or milk nobody asked for within the raw good's reach of it; short, the food the places within the preserved food's
  // reach of it, its own among them, went short of; own, its own unsold. Preserved food is had after every fresh food, so with
  // nobody short around it a smokehouse would stand idle. fits: the less of the two, in loads of the raw good, at least the
  // planner's least; q, what it would make. Read from the first reckoning R, or from S2 where given: the figures of the first
  // reckoning and of the reckonings with the plans, whichever was more (see solve))
  function spoilOf(p, j, raw, form, R, P, KD, far, S2) {
    const gi = SO.indexOf(raw), fi = SO.indexOf(form), N = P.length, w = p.works && p.works[form], part = (w && w.in && w.in[raw]) || 1;
    const sp = S2 ? S2[raw] : R.spare[gi], un = S2 ? S2.food : R.unmet[SO.indexOf('food')];
    let spare = 0, short = 0;
    for (let m = 0; m < N; m++) { if (KD[m * N + j] <= far[gi]) spare += Math.max(0, sp[m]); if (KD[j * N + m] <= far[fi]) short += Math.max(0, un[m]); }
    const q = Math.min(spare / part, short);
    return { spare, short, own: Math.max(0, sp[j]), part, fits: q * part >= PLANNER.least, q };
  }
  // (T047.R01: whether a processor's raw stuff will be there for it: what its people used as it is and what was to spare within
  // its reach, less what those within its reach went short of (they take it as it is before the processor asks for it), holds
  // what it would take)
  function enough(p, j, raw, form, R, P, KD, far) {
    const gi = SO.indexOf(raw), N = P.length, used = R.cooked[gi][j], w = p.works[form];
    let free = used;
    for (let m = 0; m < N; m++) if (KD[m * N + j] <= far[gi] || KD[j * N + m] <= far[gi]) free += (KD[m * N + j] <= far[gi] ? R.spare[gi][m] : 0) - (m !== j ? R.unmet[gi][m] : 0);
    return free >= used * ((w.in && w.in[raw]) || 1);
  }
  // (idle: T047.R01, the processors of CHAIN_PLAN it is not to plan, as they stood idle in the reckoning with them while it
  // went short of what they were for: see solve. H: T047.R02, who holds the processors places share: see holders. came2:
  // T047.R02, the processed food that came to it in the reckoning with the plans, for its tavern's decision: see solve)
  // (S2, P006: what spoilOf reads, see holders)
  function plan(p, j, R, P, KD, far, idle, H, came2, S2) {
    const s = p.stage, cls = p.cls, FOOD = SO.indexOf('food'), GRAIN = SO.indexOf('grain'), BREAD = SO.indexOf('bread'), CATCH = SO.indexOf('catch'), PROV = SO.indexOf('provisions'), MILK = SO.indexOf('milk'), CHEESE = SO.indexOf('cheese');
    // (T047.R01: the small mill and bakery a bigger place plans for its tavern's board, so many loads of bread a season: of
    // the levels its kind builds, as big as that bread with no timber to fire its ovens (short of fuel a bakery bakes
    // FUEL.least of what its hands could) and no bigger. They stand with its workshops (group 2) but are manned next after
    // the tavern's keepers, by its lodgers (see staff): a processor staffed after the land is never manned in a village,
    // whose land takes every hand)
    const boardRows = bread => { const out = [], b = bread / FUEL.least, flour = b * (p.works.bread.in.flour || 1); for (const [g, w] of [['flour', flour / p.works.flour.per], ['bread', b / p.works.bread.per]]) for (const [lv, k, does] of sized(w, Math.max(1, attain(SHOP_OF[g], cls, s)))) out.push(Object.assign(shopRow(g, lv, k, does), { auto: true, board: true })); return out; };
    // (the hands' work a craft's hands were at)
    // (P003: of a craft with a refined way, as the solver had them, at the rates of what it made of)
    // (P005: and of an armoury that strapped arms, the hands it was at)
    // (P006: and of a bloomery the first reckoning had smelt through the ore yard it would set, at the rate of the two as one)
    const comp = g => (g === 'iron' && R.comp && R.comp[j] > 0 ? R.comp[j] : 0);
    const done = g => { const gi = SO.indexOf(g); return comp(g) ? (R.out[gi][j] + R.lost[gi][j]) / comp(g) : (refinedOf(p.works[g]) && R.work) || (SW.fittings && p.works[g].straps && R.strapped && R.strapped[j] > EPS) ? R.work[gi][j] : (R.out[gi][j] + R.lost[gi][j]) / p.works[g].per; };
    // (P003, under SW.weave: whether it plans a spinning house beside its looms, as the chains below decide a processor, and
    // the yarn it is for: what its looms wove of the wool they spun themselves, at the yarn a load of cloth takes; why it
    // plans none, as the chains say it. Decided before its looms are sized, which then weave that yarn at its rate)
    const spinPlan = (keep, CP, top) => {
      const WLx = SO.indexOf('wool'), CTx = SO.indexOf('cloth'), w = p.works.yarn, lw = p.works.cloth, x = CP.findIndex(c => c[1] === 'yarn');
      if (x < 0 || !(SW.plan && SW.chains && !p.hand && p.set !== 'none' && bigPlace(p)) || !w || !lw || !lw.refined || capOf('spinning', cls) <= 0) return null;
      const used = R.cooked[WLx][j];
      if (!(used >= PLANNER.least)) return null;
      const other = H ? H.wool[j] : top(WLx, j, bigPlace);
      if (other >= 0) return { why: ['spinning', 'shared', P[other].id] };
      if (p.src && p.src.water === false) return { why: ['spinning', 'water'] };
      if (!enough(p, j, 'wool', 'yarn', R, P, KD, far) || (idle && idle.has('spinning'))) return { why: ['spinning', 'supply'] };
      if (x >= keep) return { why: ['spinning', 'hands'] };
      const c = R.out[CTx][j] + R.lost[CTx][j], fy = R.wayMade ? R.wayMade[CTx][j] : 0, yarn = Math.min(used, Math.max(0, c - fy) * lw.refined.part);
      return yarn > EPS ? { yarn } : null;
    };
    // (the work of its looms once they weave that yarn at its rate, and the rest of their cloth of wool)
    const loomsWith = yarn => { const CTx = SO.indexOf('cloth'), lw = p.works.cloth, c = R.out[CTx][j] + R.lost[CTx][j], fy = R.wayMade ? R.wayMade[CTx][j] : 0, cy = Math.min(c, fy + yarn / lw.refined.part); return cy / lw.refined.per + (c - cy) / lw.per; };
    // (P006, under SW.prepared: whether it sets an ore yard beside its bloomery: a place that sizes its own bloomery and smelt
    // through the yard it would set in the first reckoning (comp), PLANNER.least loads of ore at the least (fewer: it smelts them
    // raw). No bigger place and no holder: the design sets one beside every bloomery with ore within reach. Not given up where it
    // stands idle, as T047.R01's processors are: without it its bloomery would smelt at a loss, with more ore (the reading taken,
    // mine). Its bloomery is then sized at the sorted way's rate for the iron it smelt; without one, at the raw way's)
    // (B1's review: and one set by hand that took over such a yard (later) sizes its bloomery as when it set the yard, at the sorted
    // way's rate (taken: so that taking a place over leaves the trade as it was, T047.R02's rule; before, at the raw way's, nearly
    // three times its work); where its hands cannot man the yard in full (noYard, see settle), none, as T036's processors)
    const sortPlan = () => {
      const ORx = SO.indexOf('ore');
      if (noYard || !comp('iron') || !refinedOf(p.works.iron) || !p.works.prepared) return null;
      if (p.hand) return (p.later || []).some(r => r.k === 'oreyard') ? { sort: true, taken: true } : null;
      return R.cooked[ORx][j] >= PLANNER.least ? { sort: true } : null;
    };
    // (the bloomery's work, for the iron the first reckoning smelt through it: at the sorted way's rate where an ore yard sorts for it;
    // else (B1's review) the iron of the sorted ore that came, as sorted ore, at that rate too, and only that of raw ore at the raw
    // way's. Before, all at the raw way's: a village whose ore came sorted from a mine's yard had a bloomery three times its work)
    const ironWith = sorted => {
      const IRx = SO.indexOf('iron'), ORx = SO.indexOf('ore'), w = p.works.iron, y = refinedOf(w), all = R.out[IRx][j] + R.lost[IRx][j];
      if (sorted) return all / y.per;
      const c = R.comp && R.comp[j] > 0 && y && p.works.prepared ? compWorks(p.works).iron.in.ore : 0, raw = c > 0 ? Math.min(all, R.cooked[ORx][j] / c) : all;
      return raw / w.per + (all - raw) / (y ? y.per : w.per);
    };
    // (the work of its ore yard per hand of its bloomery's, and one: its bloomery and yard together are sized within the room the
    // two had as one in the first reckoning, as a bloomery alone is within its own. B1's review: before, the bloomery was, and the
    // yard came on top, with its own headroom: a small smelting village's workshops then wanted more hands than it houses)
    const yardF = () => { const y = refinedOf(p.works.iron), yd = p.works.prepared; return 1 + y.per * y.part / yd.per; };
    // Its buildings with the workshops for the work that was asked. tavern: the level of a tavern it builds besides
    // (0: none); more: the work its lodgers can do, which the crafts that were at all their room have besides: once
    // between them, the first in ORDER first.
    // (mode, T047: how far its plan is cut back for want of hands: see below)
    const build = (tavern, more, mode = 0) => {
      last = [tavern, more];
      // (and what a place set by hand had planned and you took over, kept out of the first reckoning: see profile, T047.R02)
      const rows = p.rows.concat(p.later || []).map(r => Object.assign({}, r));
      if (tavern) rows.push(tavernRow(tavern));
      // (by hand: the crafts left to the place have, all together, the hands its sized workshops leave, the first
      // in ORDER first. A workshop's crew is never more than its work, a pit's never more than PIT[0] / SHOP.does[0]
      // of it)
      // (P011.R01: not a place whose list is as the takeover made it: its crafts are sized as when it built for itself)
      let spare = p.hand && !p.took ? p.pool : Infinity, n = 0;
      // (T047: keep: how many of CHAIN_PLAN are kept. Mode 0 all of them; then they are left out from the last; past them the
      // mill and the bakery too: since T047.R02 first sized for the place's own grain alone, then left out)
      const CP = chainPlan(), N = P.length, keep = SW.chains ? CP.length - mode : 0;
      // (of a good, the place within its reach using most of it as it is, more than k, of those ok allows)
      const top = (gi, k, ok) => { let b = -1; for (let m = 0; m < N; m++) if (m !== k && ok(P[m]) && (KD[m * N + k] <= far[gi] || KD[k * N + m] <= far[gi]) && (R.cooked[gi][m] > R.cooked[gi][k] || (R.cooked[gi][m] === R.cooked[gi][k] && m < k)) && (b < 0 || R.cooked[gi][m] > R.cooked[gi][b] || (R.cooked[gi][m] === R.cooked[gi][b] && m < b))) b = m; return b; };
      // (P003: the spinning house it plans, decided first: see spinPlan)
      const spin = SW.weave ? spinPlan(keep, CP, top) : null;
      // (P006: and the ore yard beside its bloomery, see sortPlan: besides, what it sets beside its crafts so)
      const sort = SW.prepared ? sortPlan() : null, besides = [];
      for (const g of ORDER) {
        if (!p.works[g]) continue;
        if (p.open.includes(g)) {
          const u = g === 'cloth' && spin && spin.yarn > 0 ? loomsWith(spin.yarn) : g === 'iron' && comp(g) ? ironWith(!!(sort && sort.sort)) : done(g);
          if (u >= PLAN.least) {
            // (B1's review: f, of a bloomery with an ore yard beside it, the two's work per hand of the bloomery's, see yardF; else 1)
            const f = g === 'iron' && sort && sort.sort ? yardF() : 1;
            const lift = u * f >= 0.95 * p.cap[g] ? more : 0;
            const w = Math.min((p.cap[g] + lift) / f, Math.max(u * PLAN.head, u + PLAN.more), g === 'iron' ? spare / (f + PIT[0] / SHOP.does[0]) : spare);
            more -= Math.max(0, Math.min(lift, w * f - p.cap[g]));
            if (w >= PLAN.least) for (const [lv, k, does] of sized(w, Math.max(1, attain(SHOP_OF[g], cls, s)))) {
              const r = Object.assign(shopRow(g, lv, k, does), p.openAt ? { e: p.openAt[g] } : null), pits = g === 'iron' ? pitRows(cls, s, lv, k, does) : [];
              rows.push(r, ...pits);
              // (the crew of the pits beside one of them: one pit as a rule, several where its kind builds pits no higher)
              spare -= k * (r.crew + (pits.length === 1 && pits[0].n === k ? pits[0].crew : pits.reduce((a, q) => a + q.n * q.crew, 0) / k));
            }
            // (P006: the ore yard beside its bloomery, after its pits, sized for the sorted ore the bloomery as sized smelts; of the
            // levels its kind builds, and with no running water within reach no higher than sorting by hand (ORE.wash: the
            // reading taken, mine). Manned with the bloomery (group 2); where the hands cannot man it in full, not set: see settle.
            // One taken over by hand stands as it was taken over)
            if (g === 'iron' && sort && sort.sort && !sort.taken && w >= PLAN.least) {
              const yd = p.works.prepared, y = refinedOf(p.works.iron), top = Math.max(1, Math.min(attain('oreyard', cls, s), p.src && p.src.water === false ? ORE.wash - 1 : 5));
              for (const [lv, k, does] of sized(w * y.per * y.part / yd.per, top)) { const r = Object.assign(shopRow('prepared', lv, k, does), { auto: true, beside: 'iron' }); rows.push(r); besides.push(['oreyard', lv, k]); spare -= k * r.crew; }
            }
          }
        }
        if (rows.some(r => r.good === g)) n++;
      }
      if (!p.hand && SW.guild) rows.push(...guildRows(Math.min(Math.max(0, n - (OWN[cls] || 0)), (GUILD.most[cls] || [])[s - 1] || 0), attain('guild', cls, s)));
      // (dependency planning: a mill and a bakery for the grain its households cooked whole, where its kind may have them
      // and a bakery has water; of the levels its kind builds; staffed last. The grain not milled is cooked whole: T036)
      planned = []; unplanned = [];
      planned.push(...besides);
      if (noYard) unplanned.push(['oreyard', 'hands']);
      const grain = R.cooked[GRAIN][j];
      if (SW.plan && !p.hand && p.set !== 'none' && grain >= PLANNER.least && p.works.flour && p.works.bread && capOf('mill', cls) > 0 && capOf('bakery', cls) > 0) {
        // (shared: where a place within the grain's reach cooked more of it whole, that one has the mill and the bakery,
        // and this one sends its grain there)
        // (T047.R02: with the planner on, the place that holds them within reach, see holders: one that has them, or will;
        // with it off, T036's rule)
        const reachG = far[GRAIN], other = H ? H.grain[j] : P.findIndex((q, k) => k !== j && (KD[k * N + j] <= reachG || KD[j * N + k] <= reachG) && (R.cooked[GRAIN][k] > grain || (R.cooked[GRAIN][k] === grain && k < j)));
        if (other >= 0) unplanned.push(['mill', 'shared', P[other].id]);
        else if (p.src && p.src.water === false) unplanned.push(['bakery', 'water']);
        else if (SW.chains && mode > CP.length + 1) unplanned.push(['mill', 'hands'], ['bakery', 'hands']);
        else {
          // (T047.R02: and for the grain of those who leave theirs to it, see holders, but where its hands cannot man them so
          // big: then for its own)
          const fed = (grain + (H && H.grainFor && !(SW.chains && mode > CP.length) ? H.grainFor[j] : 0)) * homeGrain(), wf = fed * (p.works.flour.in.grain || 1) / p.works.flour.per, wb = fed / (p.works.bread.in.flour || 1) / p.works.bread.per;
          for (const [g, w] of [['flour', wf], ['bread', wb]]) for (const [lv, k, does] of sized(w, Math.max(1, attain(SHOP_OF[g], cls, s)))) { rows.push(Object.assign(shopRow(g, lv, k, does), { group: PLANNER.group, auto: true })); planned.push([SHOP_OF[g], lv, k]); }
        }
      }
      // (T047.R01: the small mill and bakery for its tavern's board, where it plans none for its grain: see boardRows)
      if (board > 0 && !planned.some(q => q[0] === 'bakery')) for (const r of boardRows(board)) { rows.push(r); planned.push([r.k, r.lv, r.n]); }
      // (T047: a bigger place's processors for what its people use as it is, of the levels its kind builds; where a bigger
      // place within reach uses more, that one has it; a sawmill only by water, which drives it)
      if (SW.plan && SW.chains && !p.hand && p.set !== 'none' && bigPlace(p)) CP.forEach(([raw, form], x) => {
        // (P003: the spinning house as spinPlan decided it, sized for the yarn its looms are to weave)
        if (form === 'yarn') { const w = p.works.yarn; if (spin && spin.why) unplanned.push(spin.why); else if (spin && spin.yarn > 0) for (const [lv, k, does] of sized(spin.yarn * (w.in.wool || 1) / w.per, Math.max(1, attain('spinning', cls, s)))) { rows.push(Object.assign(shopRow('yarn', lv, k, does), { group: PLANNER.group, auto: true })); planned.push(['spinning', lv, k]); } return; }
        // (P005: a tannery by its own measure, see tanOf: where hides gather and leather is wanted, by running water, one to a
        // region of hides (H.hides), sized for the leather it is to make (H.leatherFor). Too few hides around it: no reason given,
        // as a mill's where too little grain is cooked whole; leather not wanted: 'met')
        if (form === 'leather') {
          const w = p.works.leather;
          if (!w || capOf('tannery', cls) <= 0) return;
          const t = tanOf(p, j, R, P, KD, far);
          if (!(t.hides >= PLANNER.least)) return;
          const other = H && H.hides ? H.hides[j] : -1;
          if (other >= 0) { unplanned.push(['tannery', 'shared', P[other].id]); return; }
          if (p.src && p.src.water === false) { unplanned.push(['tannery', 'water']); return; }
          if (!t.fits || (H && H.metOf && H.metOf.hides && H.metOf.hides.has(j))) { unplanned.push(['tannery', 'met']); return; }
          if (idle && idle.has('tannery')) { unplanned.push(['tannery', 'supply']); return; }
          // (and one that may hold it but holds it no more, its hands having been too few for it (solve's fallOut): it said nothing
          // before, its share of the want being nothing. Mended in P006)
          if (x >= keep || (H && H.hides && H.hides[j] === -2)) { unplanned.push(['tannery', 'hands']); return; }
          const q = Math.min(t.q, H && H.leatherFor ? H.leatherFor[j] : Infinity);
          if (q > EPS) for (const [lv, k, does] of sized(q / w.per, Math.max(1, attain('tannery', cls, s)))) { rows.push(Object.assign(shopRow('leather', lv, k, does), { group: PLANNER.group, auto: true })); planned.push(['tannery', lv, k]); }
          return;
        }
        // (P006: a smokehouse or a dairy by its own measure, see spoilOf: where catch or milk would go unsold and food is short around
        // it, one to a region of catch or milk (H), sized for the food it is for (H.spoilFor). Too little unsold: no reason given,
        // as a mill's; nobody short around it: 'met'; a dairy with no water: 'water')
        if (SW.prepared && SPOIL_FORMS.includes(form)) {
          const w = p.works[form], shop = SHOP_OF[form];
          if (!w || capOf(shop, cls) <= 0) return;
          const sp = spoilOf(p, j, raw, form, R, P, KD, far, S2);
          if (!(sp.spare >= PLANNER.least)) return;
          const other = H && H[raw] ? H[raw][j] : -1;
          if (other >= 0) { unplanned.push([shop, 'shared', P[other].id]); return; }
          if (form === 'cheese' && p.src && p.src.water === false) { unplanned.push([shop, 'water']); return; }
          if (!sp.fits || (H && H.metOf && H.metOf[raw] && H.metOf[raw].has(j))) { unplanned.push([shop, 'met']); return; }
          if (idle && idle.has(shop)) { unplanned.push([shop, 'supply']); return; }
          // (and one that may hold it but holds it no more, its hands having been too few for it: see solve's fallOut)
          if (x >= keep || (H && H[raw] && H[raw][j] === -2)) { unplanned.push([shop, 'hands']); return; }
          const q = Math.min(sp.q, H && H.spoilFor && H.spoilFor[raw] ? H.spoilFor[raw][j] : Infinity);
          if (q > EPS) for (const [lv, k, does] of sized(q / w.per, Math.max(1, attain(shop, cls, s)))) { rows.push(Object.assign(shopRow(form, lv, k, does), { group: PLANNER.group, auto: true })); planned.push([shop, lv, k]); }
          return;
        }
        const gi = SO.indexOf(raw), used = R.cooked[gi][j], w = p.works[form], shop = SHOP_OF[form];
        if (!(used >= PLANNER.least) || !w || capOf(shop, cls) <= 0) return;
        // (T047.R02: the place that holds it within reach, see holders: one that has it, or will)
        const other = H ? H[raw][j] : top(gi, j, bigPlace);
        if (other >= 0) { unplanned.push([shop, 'shared', P[other].id]); return; }
        if (form === 'boards' && p.src && p.src.water === false) { unplanned.push([shop, 'water']); return; }
        // (T047.R01: and only where its raw stuff will be there for it: what its people used as it is and what was to spare
        // within its reach, less what those within its reach went short of (they take it as it is before the processor asks
        // for it), holds what the processor would take. Elsewhere it stood idle while its own place went short: 'supply')
        // (P004: a tailor's shop only where the places around it went short of cloth ('met': they had all they need), sized
        // for the clothing that clothes them, see sewOf)
        const sew = form === 'clothing' ? sewOf(p, j, R, P, KD, far) : null;
        if (sew && !sew.fits) { unplanned.push([shop, 'met']); return; }
        if ((!sew && !enough(p, j, raw, form, R, P, KD, far)) || (idle && idle.has(shop))) { unplanned.push([shop, 'supply']); return; }
        if (x >= keep) { unplanned.push([shop, 'hands']); return; }
        for (const [lv, k, does] of sized((sew ? sew.q : used) / w.per, Math.max(1, attain(shop, cls, s)))) { rows.push(Object.assign(shopRow(form, lv, k, does), { group: PLANNER.group, auto: true })); planned.push([shop, lv, k]); }
      });
      return rows;
    };
    // (board: the bread of its tavern's board it bakes itself, see boardRows; 0: none)
    // (innLv: the level of the tavern it weighed, where it weighed one)
    // (noYard, B1's review: its hands could not man the ore yard beside its bloomery in full, see settle)
    let planned = [], unplanned = [], last = [0, 0], board = 0, innLv = 0, noYard = false;
    let rows = build(0, 0), housed = p.pop, more = 0, inn = null, left = staff(rows, housed), byBakery = false;
    // (inn: why it built no tavern for itself where its kind may have one at its stage: 'crafts' (it has no craft to
    // lodge hands for), 'room' (its crafts were not at all the room they have), 'idle' (hands it houses have no work
    // as it is), 'food' (it was short of food) or 'spare' (those who feed it had too little to spare for lodgers))
    if (SW.tavernAuto && !p.hand && s >= (INN.from[cls] || 9)) {
      // (at all their room: no hands left for a craft; or as many kinds of craft at work as it has at a time, and
      // every one of them at the room a place of its kind gives that craft)
      const at = p.open.filter(g => done(g) >= PLAN.least);
      if (!p.open.length) inn = 'crafts';
      else if (!(R.hands[j] <= 0.05 * p.maxWork || (at.length > 0 && at.length >= Math.min(p.most, p.open.length) && at.every(g => done(g) >= 0.95 * p.cap[g])))) inn = 'room';
      else if (left > 0.05 * housed) inn = 'idle';
      // (its food: what came as food, as bread and as grain its households cooked whole: T013)
      else if (!(R.got[FOOD][j] + R.got[BREAD][j] + R.got[PROV][j] + R.got[CHEESE][j] + R.cooked[GRAIN][j] * homeGrain() + R.cooked[CATCH][j] + R.cooked[MILK][j] >= 0.98 * (p.need.food || 0))) inn = 'food';
      else {
        // (as big as lodges hands for one workshop of the smallest size, and no bigger; no higher than its kind
        // builds one: at a quarry and among foresters a tavern stops at level 2)
        let lv = 1, spare = 0;
        const most = Math.max(1, attain('tavern', cls, s));
        while (lv < most && INN.lodges[lv - 1] - INN.staff[lv - 1] < SHOP.does[0]) lv++;
        // (grain to spare at what it feeds cooked whole: T046, as repaired in T047.R01)
        for (let q = 0; q < P.length; q++) if (q !== j && KD[q * P.length + j] <= far[FOOD]) spare += R.spare[FOOD][q] + R.spare[GRAIN][q] * homeGrain() + R.spare[CATCH][q] + R.spare[MILK][q];
        // (T046, as repaired in T047.R01: what it serves, its board, is processed food: as much of it as came as bread,
        // provisions and cheese, or as the bakery it plans for itself would bake (what that bakery holds); its lodgers eat like
        // the rest. Where too little comes, a bigger place that may have a mill and a bakery, by water, bakes it itself (bake:
        // see boardRows), with the planner on (SW.chains). A tavern resting on its own bakery's bread (byBakery) goes with that
        // bakery: see below)
        // (T047.R02: or as came in the reckoning with the plans, where the plans were made again for it: came2)
        const serve = INN.board[lv - 1], came = Math.max(R.got[BREAD][j] + R.got[PROV][j] + R.got[CHEESE][j], came2 || 0), made = came + rows.reduce((a, r) => a + (r.auto && r.k === 'bakery' ? r.n * r.does * p.works.bread.per : 0), 0);
        innLv = lv;
        const bake = SW.home && SW.plan && SW.chains && came < serve && bigPlace(p) && p.set !== 'none' && !!p.works.flour && !!p.works.bread && capOf('mill', cls) > 0 && capOf('bakery', cls) > 0 && !(p.src && p.src.water === false);
        if (SW.home && made < serve && !bake) inn = 'processed';
        else if (spare >= INN.fed * (INN.lodges[lv - 1] + INN.board[lv - 1])) {
          if (SW.home && came < serve) byBakery = true;
          if (bake) board = serve;
          // (its lodgers keep the house, man the mill and the bakery of its board where it plans them, and work the crafts)
          const baking = board > 0 && !planned.some(q => q[0] === 'bakery') ? boardRows(board).reduce((a, r) => a + r.n * r.crew, 0) : 0;
          more = Math.max(0, INN.lodges[lv - 1] - INN.staff[lv - 1] - baking); housed += INN.lodges[lv - 1]; rows = build(lv, more); left = staff(rows, housed);
        } else inn = 'spare';
      }
    }
    // (a processor its hands cannot man in full is not built: what its land and crafts leave decides: T036)
    // (T047: the processors planned last are left out one by one, the mill and the bakery last of all)
    // (P006: an ore yard beside a bloomery (beside) is manned with it, and stands or falls with it: not left out with the processors
    // below. B1's review: but where its hands cannot man it in full (its workshops want more than the hands the place has for them),
    // it is not set, as T036's processors, first of all: its bloomery is then sized at the raw way's rate (see sortPlan, ironWith).
    // Before, it stood short-handed with every workshop beside it, and the place's planned processors were said to be manned in full)
    const besideKey = k => SW.prepared && k === 'oreyard';
    const settle = () => {
      if (!noYard && rows.some(r => r.beside && r.staffed < 0.999)) { noYard = true; rows = build(last[0], last[1]); left = staff(rows, housed); }
      if (SW.chains) for (let mode = 1; mode <= chainPlan().length + 2 && rows.some(r => r.auto && !r.beside && r.staffed < 0.999); mode++) { rows = build(last[0], last[1], mode); left = staff(rows, housed); }
      if (rows.some(r => r.auto && !r.beside && r.staffed < 0.999)) { rows = rows.filter(r => !r.auto || r.beside); for (const q of planned) if (!besideKey(q[0])) unplanned.push([q[0], 'hands']); planned = planned.filter(q => besideKey(q[0])); left = staff(rows, housed); }
    };
    settle();
    // (T047, as repaired in T047.R01: a tavern built on the bread of the bakery it planned, for its grain or for its board, is
    // given up where that bakery was left out for want of hands ('hands'), or where its land, as its hands are now shared,
    // wins less than INN.fed times the grain of its board ('processed'); the place then plans as it would with no tavern)
    if (byBakery) {
      const bakes = rows.some(r => r.auto && r.k === 'bakery'), grain = bakes && rows.some(r => r.board) ? yields(cls, s, rows, p.src, p.L).prim.grain || 0 : Infinity;
      if (!bakes || grain < INN.fed * board * (p.works.bread.in.flour || 1) * (p.works.flour.in.grain || 1)) { inn = bakes ? 'processed' : 'hands'; more = 0; housed = p.pop; board = 0; rows = build(0, 0); left = staff(rows, housed); settle(); }
    }
    const Y = yields(cls, s, rows, p.src, p.L), out = { rows, pop: housed, prim: Y.prim, primBy: Y.primBy, does: Y.does, need: housed === p.pop ? p.need : needsOf(cls, rows, housed, p.src, p.L), cap: {}, maxWork: 0, most: 9, left, inn, innLv };
    for (const g in p.works) { const h = built(rows, g); if (h > 0) { out.cap[g] = h; out.maxWork += h; } }
    // (all its workshops together do no more work than its room for crafts lets them, as when it was asked)
    // (T047.R01: and the mill and the bakery of its tavern's board besides, which its lodgers man: see boardRows)
    // (P011.R01: and a place whose list is as the takeover made it, within the work its first reckoning gave it, as when it built for
    // itself)
    if (!p.hand || p.took) out.maxWork = Math.min(out.maxWork, (p.took ? p.tookMax : p.maxWork) + more + rows.reduce((a, r) => a + (r.board ? r.n * r.does * r.staffed : 0), 0));
    // (what it planned for itself, and what it could not, with why: T036)
    out.planned = planned; out.unplanned = unplanned;
    return out;
  }

  // ----- the ways goods can go -----
  // env: { cities: [{ x, y, r, port (0, or the water it has a harbour on) }], roads: [{ id, pts, size, sea }] or null,
  // wet(ax, ay, bx, by): how much of a straight line lies over water (0-1),
  // sail(i, j): how far it is by sea from one place with a harbour to another }.
  // With no roads given (null), every pair of places not too far apart counts as joined by an ordinary road: the
  // trade there would be if the roads were built, by which a new map's roads are laid.
  // Returns the net: nodes, edges { a, b, len, w (what the way costs, in units of ordinary road), road (its id),
  // s0, s1 (the stretch of that road), kind: 'road' | 'sea' (a sea route that is drawn) | 'off' (the few steps from
  // a place to a road that passes it by) | 'ship' (by sea from harbour to harbour, with the two places i and j) },
  // at (the node of every place), cut (for every place: 1 where no way at all leads from it), D (what the cheapest
  // way from place to place costs, n × n) and path(i, j): the edges of that way.
  // REACH: how near its edge a road must pass a place to serve it (join), how far a ship sails (ship), and how far
  // apart two places may lie to count as neighbours where no roads are given (ideal).
  // (WIND: how much longer than the straight line a road between two places is taken to be, where none is built yet)
  // (PLANNED: the size of road that is reckoned with where none is built yet: an ordinary one. Reckoning with
  // highways was tried: half the roads of a map then had to be paved to make up for their bends.)
  const REACH = { join: 30, ship: 9000, ideal: 700 }, WIND = 1.45, PLANNED = 3;
  function network(env) {
    const cities = env.cities, n = cities.length, nodes = [], edges = [], adj = [], hash = new Map();
    const nodeAt = (x, y, tol) => {
      const gx = Math.floor(x / 8), gy = Math.floor(y / 8);
      if (tol > 0) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const list = hash.get((gx + dx) + ':' + (gy + dy));
        if (list) for (const m of list) if (Math.hypot(nodes[m].x - x, nodes[m].y - y) <= tol) return m;
      }
      const m = nodes.length, key = gx + ':' + gy;
      nodes.push({ x, y }); adj.push([]);
      if (!hash.has(key)) hash.set(key, []);
      hash.get(key).push(m);
      return m;
    };
    const link = (a, b, len, w, kind, more) => {
      if (a === b || !(w >= 0)) return;
      const e = edges.length;
      edges.push(Object.assign({ a, b, len, w, kind }, more));
      adj[a].push(e); adj[b].push(e);
    };
    const at = cities.map(c => nodeAt(c.x, c.y, 0));
    const onRoad = new Uint8Array(n), routed = new Set(); // (routed: the pairs of places with a sea route drawn between them)
    if (env.roads) {
      const R = env.roads.filter(r => r.pts && r.pts.length >= 4).map(r => {
        const p = r.pts, m = p.length / 2, cum = new Float32Array(m);
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (let q = 0; q < m; q++) {
          if (q) cum[q] = cum[q - 1] + Math.hypot(p[2 * q] - p[2 * q - 2], p[2 * q + 1] - p[2 * q - 1]);
          x0 = Math.min(x0, p[2 * q]); x1 = Math.max(x1, p[2 * q]); y0 = Math.min(y0, p[2 * q + 1]); y1 = Math.max(y1, p[2 * q + 1]);
        }
        return { r, p, m, cum, L: cum[m - 1], x0, y0, x1, y1, stops: [] };
      });
      const along = (o, q) => o.cum[q.i] + Math.hypot(q.x - o.p[2 * q.i], q.y - o.p[2 * q.i + 1]);
      const land = R.filter(o => !o.r.sea), sea = R.filter(o => o.r.sea);
      for (const o of land) {
        const p = o.p, m = o.m;
        o.stops.push({ s: 0, n: nodeAt(p[0], p[1], 4) }, { s: o.L, n: nodeAt(p[2 * m - 2], p[2 * m - 1], 4) });
        // the places it runs to or through
        cities.forEach((c, i) => {
          const pad = c.r + 6;
          if (c.x < o.x0 - pad || c.x > o.x1 + pad || c.y < o.y0 - pad || c.y > o.y1 + pad) return;
          const q = Geo.nearestOnPolyline(p, c.x, c.y);
          if (q.d <= c.r * 0.6 + 4) { o.stops.push({ s: along(o, q), n: at[i] }); onRoad[i] = 1; }
        });
        // the roads that end on it, and those that cross it
        for (const b of land) {
          if (b === o || b.x1 < o.x0 - 4 || b.x0 > o.x1 + 4 || b.y1 < o.y0 - 4 || b.y0 > o.y1 + 4) continue;
          for (const e of [0, b.m - 1]) {
            const x = b.p[2 * e], y = b.p[2 * e + 1], q = Geo.nearestOnPolyline(p, x, y);
            if (q.d < 4) o.stops.push({ s: along(o, q), n: nodeAt(x, y, 4) });
          }
          for (let from = 0, guard = 0; guard < 12; guard++) {
            const h = Geo.firstCrossing(p, b.p, from);
            if (!h) break;
            o.stops.push({ s: o.cum[h.seg] + Math.hypot(h.x - p[2 * h.seg], h.y - p[2 * h.seg + 1]), n: nodeAt(h.x, h.y, 4) });
            from = h.seg + 1;
          }
        }
      }
      // A place that no road comes to, but that one passes close by, has the few steps to it.
      cities.forEach((c, i) => {
        if (onRoad[i]) return;
        const far = c.r + REACH.join;
        let best = null;
        for (const o of land) {
          if (c.x < o.x0 - far || c.x > o.x1 + far || c.y < o.y0 - far || c.y > o.y1 + far) continue;
          const q = Geo.nearestOnPolyline(o.p, c.x, c.y);
          if (q.d < far && (!best || q.d < best.q.d)) best = { o, q };
        }
        if (!best || env.wet(c.x, c.y, best.q.x, best.q.y) > 0.12) return;
        const m = nodeAt(best.q.x, best.q.y, 4);
        best.o.stops.push({ s: along(best.o, best.q), n: m });
        link(at[i], m, best.q.d, best.q.d * HAUL.join, 'off');
      });
      for (const o of land) {
        o.stops.sort((a, b) => a.s - b.s);
        const f = HAUL[Math.max(1, Math.min(5, o.r.size || 3))];
        for (let q = 1; q < o.stops.length; q++) {
          const a = o.stops[q - 1], b = o.stops[q];
          if (b.s - a.s > 0.05) link(a.n, b.n, b.s - a.s, (b.s - a.s) * f, 'road', { road: o.r.id, s0: a.s, s1: b.s });
        }
      }
      // A sea route that was drawn runs from the place at one end of it to the place at the other.
      const portAt = (x, y) => {
        let best = -1, bd = Infinity;
        cities.forEach((c, i) => { const d = Math.hypot(c.x - x, c.y - y); if (d < c.r + 30 && d < bd) { bd = d; best = i; } });
        return best >= 0 ? at[best] : nodeAt(x, y, 6);
      };
      for (const o of sea) {
        const a = portAt(o.p[0], o.p[1]), b = portAt(o.p[2 * o.m - 2], o.p[2 * o.m - 1]);
        link(a, b, o.L, o.L * HAUL.sea + 2 * HAUL.port, 'sea', { road: o.r.id, s0: 0, s1: o.L });
        routed.add(a < b ? a + ':' + b : b + ':' + a);
      }
    }
    // With no roads given: every pair of neighbours as by an ordinary road, where not too much water lies between.
    // (With the roads as they are, nothing goes from place to place across open country.)
    if (!env.roads) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = cities[i], b = cities[j], d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d >= REACH.ideal) continue;
      const wet = env.wet(a.x, a.y, b.x, b.y);
      if (wet <= 0.2) { const len = d * (WIND + 2 * wet); link(at[i], at[j], len, len * HAUL[PLANNED], 'road'); }
    }
    // By sea, between the harbours of one water (where no sea route is drawn between the two: then by that).
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = cities[i], b = cities[j];
      if (!a.port || a.port !== b.port || routed.has(at[i] < at[j] ? at[i] + ':' + at[j] : at[j] + ':' + at[i])) continue;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d > REACH.ship) continue;
      // (as far as a ship has to sail, if the map says: round a headland, or a whole land)
      const len = env.sail ? env.sail(i, j) : d * (env.wet(a.x, a.y, b.x, b.y) < 0.65 ? 1.6 : 1.2);
      if (len < REACH.ship) link(at[i], at[j], len, len * HAUL.sea + 2 * HAUL.port, 'ship', { i, j });
    }
    const cut = new Uint8Array(n);
    for (let i = 0; i < n; i++) cut[i] = adj[at[i]].length ? 0 : 1;
    // The cheapest way from every place to every other.
    const N = nodes.length, D = new Float32Array(n * n).fill(Infinity), pred = [];
    const dist = new Float64Array(N), hn = [], hd = [];
    const push = (m, d) => {
      let i = hn.length; hn.push(m); hd.push(d);
      while (i > 0) { const p = (i - 1) >> 1; if (hd[p] <= d) break; hn[i] = hn[p]; hd[i] = hd[p]; i = p; }
      hn[i] = m; hd[i] = d;
    };
    const pop = () => {
      const top = hn[0], ln = hn.pop(), ld = hd.pop();
      if (hn.length) {
        let i = 0;
        for (;;) { let c = 2 * i + 1; if (c >= hn.length) break; if (c + 1 < hn.length && hd[c + 1] < hd[c]) c++; if (hd[c] >= ld) break; hn[i] = hn[c]; hd[i] = hd[c]; i = c; }
        hn[i] = ln; hd[i] = ld;
      }
      return top;
    };
    for (let i = 0; i < n; i++) {
      const via = new Int32Array(N).fill(-1);
      dist.fill(Infinity); dist[at[i]] = 0; hn.length = hd.length = 0; push(at[i], 0);
      while (hn.length) {
        const d = hd[0], m = pop();
        if (d > dist[m]) continue;
        for (const e of adj[m]) {
          const E = edges[e], o = E.a === m ? E.b : E.a, nd = d + E.w;
          if (nd < dist[o]) { dist[o] = nd; via[o] = e; push(o, nd); }
        }
      }
      for (let j = 0; j < n; j++) D[i * n + j] = dist[at[j]];
      pred.push(via);
    }
    const path = (i, j) => {
      const out = [], via = pred[i];
      for (let m = at[j], guard = 0; m !== at[i] && guard < N; guard++) {
        const e = via[m];
        if (e < 0) return [];
        out.push(e);
        m = edges[e].a === m ? edges[e].b : edges[e].a;
      }
      return out;
    };
    return { nodes, edges, at, cut, D, n, path };
  }

  // ----- who supplies whom -----
  // It is settled in rounds, each over what the rounds before left open. In a round:
  //   (1) what every good would cost at every place at the least: the dearest part of a thing is fetching what it
  //       is made of, so a craft is cheapest where its stuff is near;
  //   (2) every need still open is asked of whoever can supply it cheapest, from the goods made last back to those
  //       dug and grown: its own nation first, another only for what is left; and within a nation those it supplies
  //       first (pri: a garrison that stands where there is danger, a mine or a camp) before the rest. What a craft
  //       is asked to make, it asks for in turn of what that is made of;
  //   (3) what can be made of that: no place has more hands than it has, and nothing is made of what did not arrive
  //       (what arrives goes to the crafts first: a place short of cloth goes ragged before its workshops stop);
  //   (4) nothing is sent that is then not used: it stays where it was made, for the next round.
  // What was settled stands, and the next round begins with what is still wanted, the hands still free and the stock
  // still unsold. All of it is gone through twice: first with what every place could build; then every place
  // builds for what was asked of it (see plan), and it is settled again with what stands, the land short of the
  // hands that are in a workshop.
  const ROUNDS = 8, EPS = 1e-6;
  // What two nations are to each other in the trade, said of goods that would go from a place of the one to a place
  // of the other (see compute: ties): far (0: what a place has beyond all its own nation could ask of it goes to
  // them as to its own, the nearest first; 1: only what their own leave), k (how many times as far the way between
  // them counts: closed borders make it longer, merchants shorter), no (they do not trade), and what the second
  // takes of the first by force: take (the share of what a place wins from the land that may be taken from it),
  // kind (1: plunder, 2: tribute), within (how far they go for it) and sea (only from harbour to harbour).
  const HOME = { far: 0, k: 1 }, ABROAD = { far: 1, k: 1 };
  function solve(P, net, haul, ties) {
    const n = P.length, D = net.D, G = SO.length, reach = SO.map(g => GOODS[g].reach / haul), W = SO.map(g => GOODS[g].weight), raw = SO.map(g => !!GOODS[g].raw);
    const zero = () => SO.map(() => new Float64Array(n));
    // (the food chains, T013 and T014: a need of food is met by bread, provisions, food, the catch eaten fresh and
    // grain cooked whole, asked of all of them at once where the last of the made ones is settled (FOODS, at POOL);
    // grain and the catch are the households' (hh) or a mill's and a smokehouse's (HHK))
    const GR = SO.indexOf('grain'), FR = SO.indexOf('catch'), ML = SO.indexOf('milk'), FD = SO.indexOf('food'), BR = SO.indexOf('bread'), PV = SO.indexOf('provisions'), CH = SO.indexOf('cheese');
    // (and timber's need, met by boards and timber, asked of both at once where boards are settled (TFORMS, at BD): boards
    // only for a place's own need, never for what a craft burns; timber's own use is kept apart from a sawmill's: T016)
    // (and stone's the same, with dressed blocks: T017. FORM_OF: of a building good, the form made of it; RAW_OF: of
    // that form, the good)
    // (and ore's, T018: the ore a bloomery asks met by prepared ore and ore at once, prepared first; OPEN: the forms that
    // serve a place's own need only, never a craft's ask)
    // (and wool's and cloth's, T019: a loom's wool met by yarn first, a place's own need of cloth by clothing first.
    // CRAFTS: the forms that serve what crafts ask only, never a place's own need: yarn is no garment)
    const TM = SO.indexOf('timber'), BD = SO.indexOf('boards'), ST = SO.indexOf('stone'), BK = SO.indexOf('blocks'), OR = SO.indexOf('ore'), PR = SO.indexOf('prepared');
    const WL = SO.indexOf('wool'), YN = SO.indexOf('yarn'), CT = SO.indexOf('cloth'), CL = SO.indexOf('clothing'), HD = SO.indexOf('hides');
    const FORM_OF = { [TM]: BD, [ST]: BK, [OR]: PR, [WL]: YN, [CT]: CL }, RAW_OF = { [BD]: TM, [BK]: ST, [PR]: OR, [YN]: WL, [CL]: CT }, OPEN = [BD, BK, CL], CRAFTS = [PR, YN];
    // (T020: PROCS, of a good with a form, the crafts that take it at its own index: the form's maker, and a tannery of
    // wool, which is not the maker of yarn, so no yarn goes to it. And the need of fine wares is met by leather goods and
    // wares at once, leather first, asked where wares are: a pool of two made goods, as food's)
    // (T021: the need of tools met by the tools a place's own repair shop mends, first, then new tools: MD, a made
    // good of its own, asked with tools where tools are, for no more than REPAIR.share of the place's own need)
    // (and arms, met by the arms a garrison's own repair shop refits: T022. MEND: of a good, its mended form)
    const MD = SO.indexOf('mended'), TL = SO.indexOf('tools'), RF = SO.indexOf('refitted'), AR = SO.indexOf('arms'), SV = SO.indexOf('serviced'), EN = SO.indexOf('engines'), MEND = { [TL]: MD, [AR]: RF, [EN]: SV }, MENDED = [MD, RF, SV];
    // (T023: and woodwork and manuscripts, the specialties of workshops: FINE, the forms of fine wares; a scriptorium takes
    // its parchment as a tannery takes hides)
    // (P006, under SW.prepared: and pottery, jewellery and dyed clothing, fine wares made three more ways; gems and dye, raw goods
    // an ore yard sorts out of ore (GM; and DY, of a Mountain or Infernal people's: earth pigments and ochre))
    const GM = SO.indexOf('gems'), DY = SO.indexOf('dyestuff'), PT = SO.indexOf('pottery'), JW = SO.indexOf('jewellery'), FC = SO.indexOf('fineclothing');
    const LT = SO.indexOf('leather'), WR = SO.indexOf('wares'), MS = SO.indexOf('manuscripts'), WW = SO.indexOf('woodwork'), FINE = SW.prepared ? [LT, MS, WW, PT, JW, FC] : [LT, MS, WW], PROCS = { [TM]: [BD], [ST]: [BK], [OR]: [PR], [WL]: SW.fibres ? [YN] : [YN, LT, MS], [HD]: [LT, MS], [CT]: [CL] };
    // (P002: under fibres the tannery and the scriptorium take hides, a good of their own, and wool goes to spinning houses
    // only; what a place's people wear of hides is its households', as of grain and the catch: HHK)
    const FOODS = [BR, PV, CH, FD, FR, ML, GR], HHK = [GR, FR, ML, TM, ST, OR, WL, HD, CT], POOL = Math.max(BR, PV, CH);
    // (what a load of each form meets of a need of food: grain cooked whole less than a load, at home: T046)
    // (P003, under SW.weave: and what a load of yarn meets of the wool a place's looms ask, by its looms' refined way: WK, of
    // each place, or 1. i: the place it goes to)
    // (P006, under SW.prepared: and what a load of sorted ore meets of the raw ore a place's bloomery asks, by its refined way:
    // WKP, of each place, or 1)
    let WK = null, WKP = null;
    const IR = SO.indexOf('iron');
    const HG = homeGrain(), worth = (gi, k, i) => (gi === POOL && k === GR ? HG : WK && k === YN && i != null ? WK[i] : WKP && k === PR && i != null ? WKP[i] : 1);
    // The crafts of each place, as its people work them: what goes into a load, as [which good, how much, soft]
    // (ins), and for every good the crafts that use it, as [what they make, how much goes into a load of that, soft]
    // (U). soft: 0 for what a load is made of: nothing is made of what did not arrive. More than 0 for what the work
    // burns (the recipe's fuel: the timber of a bloomery's charcoal pit): without it the hands still make that
    // share of what they could (FUEL.least), with part of it that much more of the rest.
    // (read from the recipes of the works, in their order: inputs, then fuel: ticket T011)
    const byWorks = new Map(), recipes = works => {
      if (!byWorks.has(works)) {
        // (P003, under SW.weave: a craft with a refined way (works' refined: the form it takes, its rate and how much of it a
        // load), as way: F, the form; R, the raw good it stands for among the inputs; per, part; k, how much of the raw good a
        // load of the form stands for. A load made of the form is made at its rate, the rest of the raw good at the craft's)
        // (P006: a way by its own switch, refinedOf; and what a load made of the form burns, of each fuel the craft burns: fuel,
        // by SO index, where the refined way says so (a bloomery's sorted ore burns four-fifths of raw ore's fuel))
        const wayIn = (g, rc) => { const y = refinedOf(works[g]), F = y ? SO.indexOf(y.from) : -1, raw = F >= 0 ? rc.inputs.find(([src]) => FORM_OF[SO.indexOf(src)] === F) : null; return raw ? { F, R: SO.indexOf(raw[0]), per: y.per, part: y.part, k: raw[1] / y.part, fuel: y.fuel && SW.fuel ? Object.fromEntries(Object.keys(y.fuel).map(s => [SO.indexOf(s), y.fuel[s]])) : null } : null; };
        // (P004, under SW.tailor: and a lining, of a people that lines its clothing (DRESS): L, the good; part, of it a load;
        // save, the cloth a lined load spares. Not among ins: a tailor without it makes the common clothing)
        const liningIn = g => { const l = SW.tailor && works[g].lining; return l ? { L: SO.indexOf(l.good), part: l.part, save: l.save } : null; };
        // (P005, under SW.fittings: and straps, an armoury's leather: L, the good; part, of it a load; per, the rate a pair of
        // hands makes strapped loads at. Not among ins: an armoury without it makes arms as before)
        const strapIn = g => { const s = SW.fittings && works[g].straps; return s ? { L: SO.indexOf(s.good), part: s.part, per: works[g].per * s.more } : null; };
        // (P006, under SW.prepared: and what a load sorts out besides, byp: [good, so much a load of what it takes])
        const bypIn = g => { const b = SW.prepared && works[g].byproducts; return b ? Object.keys(b).map(s => [SO.indexOf(s), b[s]]) : null; };
        const RC = recipesOf(works), R = SO.map(g => { const rc = RC[g]; return rc ? { per: rc.per, ins: rc.inputs.map(([src, part]) => [SO.indexOf(src), part, 0]).concat(SW.fuel ? rc.fuel.map(([src, part]) => [SO.indexOf(src), part, FUEL.least]) : []), way: wayIn(g, rc), lining: liningIn(g), strap: strapIn(g), byp: bypIn(g) } : null; });
        const U = SO.map(() => []);
        R.forEach((w, oi) => { if (w) for (const [si, part, soft] of w.ins) U[si].push([oi, part, soft]); });
        byWorks.set(works, { R, U });
      }
      return byWorks.get(works);
    };
    // (the nations, and what each pair of them is to each other)
    const nats = [...new Set(P.map(p => p.nation))], NN = nats.length, natOf = Int32Array.from(P, p => nats.indexOf(p.nation)), TIE = new Array(NN * NN);
    for (let a = 0; a < NN; a++) for (let b = 0; b < NN; b++) TIE[a * NN + b] = a === b ? HOME : (ties && ties(nats[a], nats[b])) || ABROAD;
    const tie = (j, i) => TIE[natOf[j] * NN + natOf[i]];
    // (KD: how far the way from each place to each counts, between their nations: never there, where the two do
    // not trade; free: the nations that send what is loose to another as to their own; force: whether any takes)
    const KD = new Float64Array(n * n), freeNat = new Uint8Array(NN);
    let force = false;
    // (what leaves a place with a freight yard goes further: its way counts that much less: T027)
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const t = tie(j, i); KD[j * n + i] = t.no ? Infinity : D[j * n + i] * t.k / (P[j].freight || 1); }
    for (let a = 0; a < NN; a++) for (let b = 0; b < NN; b++) { const t = TIE[a * NN + b]; if (a !== b && !t.far && !t.no) freeNat[a] = 1; if (t.take > 0) force = true; }
    // (C01 of P011's playtest, under SW.prepared and SW.methods: a people's own furnace that takes what the common one does not
    // (METHODS: iron, in: the stone of the Marsh, Holy, Dark, Infernal, Fungal and Mountain folk) smelts so only where that is won
    // within its reach, as B1's review has the folkways (ok.has): else the place smelts the common way, as built before its people's
    // way (PLAIN), and does not say it smelts its people's way (ways.iron). A place taken over by hand is reckoned so in the first
    // reckoning too, which takes its works from here (P1). Before, such a place with no stone within reach smelted nothing at all,
    // and one that built for itself took up no bloomery. With the switch repairs, as P011's other repairs of the trade)
    if (SW.repairs && SW.prepared && SW.methods) for (let j = 0; j < n; j++) {
      const w = P[j].works.iron, M = w && w.way ? METHODS[w.way] : null, ins = M && M.iron && M.iron.in, plain = PLAIN.get(P[j]);
      if (!ins || !plain || !plain.iron || plain.iron.way) continue;
      if (Object.keys(ins).every(s => { const gi = SO.indexOf(s); return gi < 0 || !raw[gi] || P.some((q, m) => KD[m * n + j] <= reach[gi] && !!q.prim && q.prim[s] > EPS); })) continue;
      P[j].works = plainIron(P[j].works, plain.iron);
      if (P[j].ways) P[j].ways = Object.assign({}, P[j].ways, { iron: false });
    }
    // (P006, under SW.prepared and SW.methods: the peoples' own ways where their gates hold, see FOLKWAYS: the place's works as its
    // people work them there, for the trade and its accounts alike. Read here, as some gates ask what places within reach win)
    if (SW.prepared && SW.methods) for (let j = 0; j < n; j++) {
      const c = P[j].src, cu = c && c.culture;
      if (!cu || !FOLKWAYS[cu]) continue;
      const M = methodOf(c), near = (g, test) => P.some((q, m) => KD[m * n + j] <= reach[SO.indexOf(g)] && test(q));
      // (B1's review: nowool, no wool won within yarn's reach either where wool is spun (weave), as it comes spun that far; has, what
      // a way takes that the common way does not, of what is won from the land, won within its reach: else the common way, as the
      // design says. Before, a Jungle town beyond wool's reach but within yarn's no longer wove the yarn that came to it, and one
      // with no timber within reach wove nothing at all)
      const ok = { home: !!M, herds: !!M && near('timber', q => (q.does || []).includes('herding')), nowool: !!M && !near(SW.weave ? 'yarn' : 'wool', q => !!q.prim && q.prim.wool > EPS), nodye: !(P[j].does || []).includes('dyeplants'), grain: near('grain', q => !!q.prim && q.prim.grain > EPS),
        has: s => { const gi = SO.indexOf(s); return gi < 0 || !raw[gi] || near(s, q => !!q.prim && q.prim[s] > EPS); } };
      P[j].works = folkWorks(P[j].works, cu, ok);
    }
    // (P006, under SW.prepared and SW.methods: the places whose bread is ship's biscuit, a Maritime people's harbour's: see the pairs)
    const biscuit = SW.prepared && SW.methods ? Uint8Array.from(P, p => (p.src && p.src.culture === 'maritime' && methodOf(p.src) ? 1 : 0)) : null;
    // (P006: let, as the first reckoning may be gone through with other recipes at some places, see compWorks)
    let RP = P.map(p => recipes(p.works));
    const recipe = (gi, j) => RP[j].R[gi];
    // (P003: of each place, what a load of yarn stands for of its looms' wool; and the hands q loads of a craft with a way
    // take, of which so much of its form came: those made of the form at its rate, first)
    // (P006: and of sorted ore, of its bloomery's raw ore: WKP)
    const wkOf = (F, C) => Float64Array.from(RP, rp => (rp.R[C] && rp.R[C].way && rp.R[C].way.F === F ? rp.R[C].way.k : 1));
    if (SW.weave) WK = wkOf(YN, CT);
    if (SW.prepared) WKP = wkOf(PR, IR);
    const wayHands = (w, q, form) => { const y = w.way, qy = Math.min(q, Math.max(0, form) / y.part); return qy / y.per + (q - qy) / w.per; };
    // (P006: what q loads of a craft burn of si (part, a load by its recipe), of which so much of its form came: those made of
    // the form at its refined way's fuel, where it has one)
    const burnOf = (w, si, part, q, form) => { const y = w && w.way, fy = y && y.fuel ? y.fuel[si] : null; if (fy == null) return q * part; const qy = Math.min(q, Math.max(0, form) / y.part); return qy * fy + (q - qy) * part; };
    // (P006: the forms crafts take by a refined way that come with their raw good from the craft's own processor (P003.R01's
    // via): F, the form; R, its raw good; C, the craft; K, what a load of it stands for, by place)
    const VIA = [];
    if (WK) VIA.push({ F: YN, R: WL, C: CT, K: WK });
    if (WKP) VIA.push({ F: PR, R: OR, C: IR, K: WKP });
    // (P006, under SW.prepared: the crafts that take boards by a refined way, the joiners and the engine works. Boards meet a
    // place's own need of timber one for one, and what these crafts take of them stands for more timber a board (way.k): so
    // what comes to them is kept apart, brdR (per round, below), and their boards are given before the place's own need)
    const BW = SW.prepared ? [WW, EN] : null, BWF = BD;
    // (P005: the hands q loads of arms take, of which so much leather came for straps: those strapped at their rate, first)
    const strapHands = (w, q, lea) => { const y = w.strap, qs = Math.min(q, Math.max(0, lea) / y.part); return qs / y.per + (q - qs) / w.per; };
    // (and the most a craft makes with h hands, so much leather having come for straps: strapHands turned round)
    const strapFit = (w, h, lea) => { const y = w.strap, hs = Math.max(0, lea) / y.part / y.per; return h <= hs ? h * y.per : Math.max(0, lea) / y.part + (h - hs) * w.per; };
    // (X: for every place what it wins from the land (prim), the work each of its crafts can do and all of them
    // together (cap, maxWork: in hands at the recipe's rate), how many kinds of craft it has at a time (most) and
    // what it needs (need): first as every place could build, then as each has built. given0: the crafts the places
    // gave up for having too many when this was gone through before: they are left to others again)
    const once = (X, given0) => {
      // supply: what the land gives each place; left: what of it is unsold; room: what a craft can still make;
      // hands: the hands still free for crafts; open: the needs not yet met; out, got: what was made and what came;
      // lost: what a bloomery's hands were at and did not make, for want of charcoal.
      const supply = zero(), left = zero(), room = zero(), open = zero(), out = zero(), got = zero(), can = zero(), wish = zero(), spare = zero(), lost = zero();
      // (P003: of a craft with a refined way, what it made of its form, and the hands it was at)
      const wayMade = zero(), work = zero();
      // (P004, under SW.tailor: of each place, the clothing its tailors lined (lined), and the leather that came for its crafts
      // (lcGot), kept apart from the leather that came for its need of fine wares; each round's as lcR and linedR, below)
      const lined = new Float64Array(n), lcGot = SW.tailor ? new Float64Array(n) : null;
      // (P005, under SW.fittings: of each place, the arms its armoury strapped (strapped), and the leather that came for its
      // straps (strapGot), apart from the linings' and the fine wares'; each round's as strappedR and strapR, below)
      const strapped = SW.fittings ? new Float64Array(n) : null, strapGot = SW.fittings ? new Float64Array(n) : null;
      // (P006, under SW.prepared: of each place, the boards that came for its joiners and its engine works, all rounds together)
      const brdGot = BW ? new Float64Array(n) : null;
      // (and the clothing that came for its dye works; the dye its ore yards sorted out of ore, earth pigments or ochre, kept apart
      // from its fields' dye: gems and pigments are counted as sorted out only as far as they were taken, see the end)
      const dyGot = SW.prepared ? new Float64Array(n) : null, pigSup = SW.prepared ? new Float64Array(n) : null;
      const hands = new Float64Array(n), sum = new Map(), dead = SO.map((g, gi) => (given0 ? Uint8Array.from(given0[gi]) : new Uint8Array(n)));
      // (the grain the households of each place cooked whole, and the catch they ate fresh, in all: T013, T014)
      const cooked = SO.map((g, k) => (HHK.includes(k) ? new Float64Array(n) : null)), worn = new Float64Array(n);
      const taken = zero(); // (what was taken from each place by force so far)
      // (tight: of a craft with room and hands for more, 1 + the good it is made of that is no longer to be had
      // within its reach; 0 while it can still offer some: then it is only that nobody asks)
      const tight = zero();
      const gone = SO.map((g, gi) => (given0 ? Uint8Array.from(given0[gi]) : new Uint8Array(n))); // (the crafts given up for having too many)
      const spent = SO.map(() => new Uint8Array(n)); // (the crafts a place was asked for and gave up: its hands were all wanted for others)
      // (first: nothing is settled yet; again: how often a round was gone through again for the crafts a place gave up)
      let first = true, again = 0;
      for (let gi = 0; gi < G; gi++) for (let j = 0; j < n; j++) {
        const g = SO[gi];
        if (raw[gi]) supply[gi][j] = left[gi][j] = X[j].prim[g] || 0;
        else { const w = recipe(gi, j), c = X[j].cap[g] || 0; room[gi][j] = w && c > 0 ? c * w.per : 0; }
        open[gi][j] = X[j].need[g] || 0;
      }
      // (by hand: the crafts left to a place have, all together, the hands its sized workshops leave, whatever work
      // those are at, as in plan. shared: which crafts those are; pool: the hands' work they still have)
      const pool = new Float64Array(n).fill(Infinity), shared = SO.map(() => new Uint8Array(n));
      // (T047.R01: of a made good at a place, what of the goods K asked for at once it is made of, by the load: directly, or
      // through one made good between (bread's grain through its flour). See the pairs below)
      const madeOf = (k, j, K) => { const out = [], w = recipe(k, j); if (w) for (const [si, part, soft] of w.ins) { if (soft) continue; const x = K.indexOf(si); if (x >= 0) { out.push([x, part]); continue; } const w2 = raw[si] ? null : recipe(si, j); if (w2) for (const [s2, p2, soft2] of w2.ins) { const x2 = soft2 ? -1 : K.indexOf(s2); if (x2 >= 0) out.push([x2, part * p2]); } } return out; };
      for (let j = 0; j < n; j++) {
        hands[j] = X[j].maxWork;
        if (X[j].hand) { pool[j] = X[j].pool; for (const g of X[j].open) shared[SO.indexOf(g)][j] = 1; }
      }
      for (let round = 0; round < ROUNDS; round++) {
        // (1) what it would cost, at the least; and how much of it each place has to offer (free): of what it wins
        // from the land, what is unsold; of a craft, what its hands still allow, and no more than can be made of
        // what is to be had within its reach (so that nobody is asked for iron whose mine has no ore left)
        const price = zero(), make = zero(), free = zero();
        for (let gi = 0; gi < G; gi++) {
          for (let j = 0; j < n; j++) {
            if (raw[gi]) { free[gi][j] = left[gi][j]; make[gi][j] = left[gi][j] > EPS ? 0 : Infinity; continue; }
            const w = recipe(gi, j), y = w && w.way && !dead[gi][j] ? w.way : null;
            // (P003: of a craft with a refined way, the loads of its form within reach are made at the form's rate, the rest at
            // its own: what its hands allow, and what its raw good and its form within reach make)
            let nearF = 0;
            if (y) for (let q = 0; q < n; q++) if (free[y.F][q] > EPS && KD[q * n + j] <= reach[y.F]) nearF += free[y.F][q];
            const HW = y ? Math.min(room[gi][j] / w.per, hands[j], shared[gi][j] ? pool[j] : Infinity) : 0, LF = y ? nearF / y.part : 0;
            let can = w && !dead[gi][j] ? (y ? (HW * y.per <= LF ? HW * y.per : LF + (HW - LF / y.per) * w.per) : Math.min(room[gi][j], hands[j] * w.per, shared[gi][j] ? pool[j] * w.per : Infinity)) : 0, c = 0, by = -1;
            const base = can;
            if (can > EPS) for (const [si, part, soft] of w.ins) {
              // (what the work burns does not bound it: short of it the same hands make less, and it is the dearer
              // for having to be fetched)
              if (soft) { c += part * (price[si][j] < Infinity ? price[si][j] : W[si] * reach[si]); continue; }
              let near = 0, cost = price[si][j];
              for (let q = 0; q < n; q++) {
                if (free[si][q] <= EPS) continue;
                if (KD[q * n + j] <= reach[si]) { near += free[si][q]; continue; }
                // (what it cannot buy of those its nation plunders it may take: as much as may be taken from them)
                if (!force || !raw[si]) continue;
                const t = tie(q, j), d = D[q * n + j];
                if (!(t.take > 0) || d > reach[si] || d > (t.within || Infinity) || (t.sea && !(P[j].port && P[q].port))) continue;
                const most = Math.min(free[si][q], t.take * (1 - (P[q].shield || 0)) * supply[si][q] - taken[si][q]);
                if (most > EPS) { near += most; cost = Math.min(cost, W[si] * d); }
              }
              // (of ore, what is to be had of it prepared, within prepared ore's reach, too: T018)
              const F = FORM_OF[si];
              if (F != null && F !== gi && !OPEN.includes(F) && !PROCS[si].includes(gi)) { for (let q = 0; q < n; q++) if (free[F][q] > EPS && KD[q * n + j] <= reach[F]) near += free[F][q]; cost = Math.min(cost, price[F][j]); }
              // (P006: boards, a form a place's own need takes too, are not among near: nothing to take off)
              const lim = y && si === y.R ? (OPEN.includes(y.F) ? near : Math.max(0, near - nearF)) / part + LF : near / part;
              if (lim < can) by = si;
              can = Math.min(can, lim);
              c += part * cost;
            }
            if (base > 0.01) tight[gi][j] = can > 0.01 ? 0 : by + 1;
            free[gi][j] = can > EPS ? can : 0;
            make[gi][j] = can > EPS ? c : Infinity;
          }
          for (let i = 0; i < n; i++) {
            let best = Infinity;
            for (let j = 0; j < n; j++) {
              if (make[gi][j] === Infinity) continue;
              const d = KD[j * n + i];
              if (d <= reach[gi] && make[gi][j] + W[gi] * d < best) best = make[gi][j] + W[gi] * d;
            }
            price[gi][i] = best;
          }
        }
        if (first) for (let gi = 0; gi < G; gi++) for (let j = 0; j < n; j++) can[gi][j] = make[gi][j] < Infinity ? 1 : 0;
        // (2) who is asked for what
        const ask = zero(), given = zero(), rec = zero(), asked = new Float64Array(n), T = SO.map(() => []);
        // (hh: of grain and the catch, what each place's households took this round to eat; hhOf: of each place, what
        // households took of its grain or its catch this round)
        const hh = SO.map((g, k) => (HHK.includes(k) ? new Float64Array(n) : null)), hhOf = SO.map((g, k) => (HHK.includes(k) ? new Float64Array(n) : null));
        // (wornR: of the wool each place's people wore this round for want of hides: P002)
        const wornR = new Float64Array(n);
        // (askFuel: what the crafts asked of timber (or stone) to burn, by the time its need was asked for: the rest a
        // sawmill (a mason's yard) asks)
        const askFuel = SO.map(() => null);
        // (P003.R01: spunFor, of each place, the wool given its own spinning house at yarn's turn for the yarn of its looms:
        // see spinAt below. It is not asked for again at wool's turn)
        // (P006: and the ore given its own ore yard at sorted ore's turn for its bloomery: by raw good, as VIA has them)
        const spunFor = VIA.length ? {} : null;
        for (const v of VIA) spunFor[v.R] = new Float64Array(n);
        // (P004, under SW.tailor: clothFor, of each place, the cloth given its tailors at clothing's turn with the clothing they
        // gave, see sewAt below, not asked for again at cloth's turn; liningW, the wool its tailors asked for a lining, which
        // yarn never meets; lcR, the leather that came for its crafts this round; linedR, the clothing its tailors lined)
        const clothFor = SW.tailor ? new Float64Array(n) : null, liningW = SW.tailor ? new Float64Array(n) : null, lcR = SW.tailor ? new Float64Array(n) : null, linedR = new Float64Array(n);
        // (P005, under SW.fittings: strapAsk, the leather each place's armoury asked for straps, all its arms strapped; strapR,
        // what came for them this round; strappedR, the arms it strapped; strapH, the hands step 3 gave its armoury)
        const strapAsk = SW.fittings ? new Float64Array(n) : null, strapR = SW.fittings ? new Float64Array(n) : null, strappedR = SW.fittings ? new Float64Array(n) : null, strapH = SW.fittings ? new Float64Array(n) : null;
        // (P006, under SW.prepared: brdR, of each craft that takes boards by its way (BW), what came of them to each place this round)
        const brdR = BW ? SO.map((g, k) => (BW.includes(k) ? new Float64Array(n) : null)) : null;
        // (and dyR, the clothing that came for each place's dye works this round, apart from its people's)
        const dyR = SW.prepared ? new Float64Array(n) : null;
        // (and the form that came to a craft with a refined way: of boards, its own; else what came of the form to its place)
        const formFor = (w, gi, j) => (w.way.F === BD ? (brdR && brdR[gi] ? brdR[gi][j] : 0) : rec[w.way.F][j]);
        for (let gi = G - 1; gi >= 0; gi--) {
          // (food is asked for with the other forms of it, at POOL; and bread and provisions are, but for what they
          // ask in turn, below: T013, T014)
          if (gi === FD) continue;
          if (!(FOODS.includes(gi) && !raw[gi] && gi !== POOL) && !FINE.includes(gi) && !MENDED.includes(gi)) {
          // (the goods that meet the need asked for here: for a need of food all its forms; else the good itself.
          // need: whose need it is; offers: what each place has to offer of each of them)
          // (P002: of hides under fibres, hides and the wool a people wears for want of them)
          const R0 = RAW_OF[gi], K = gi === POOL ? FOODS : gi === WR ? FINE.concat([WR]) : MEND[gi] != null ? [MEND[gi], gi] : R0 != null ? [gi, R0] : gi === HD && SW.fibres ? [HD, WL] : [gi], need = gi === POOL ? FD : R0 != null ? R0 : gi;
          if (R0 != null) askFuel[R0] = ask[R0].slice();
          // (boards and blocks, for no more than the place's own need of timber or stone)
          const openLeft = R0 != null && OPEN.includes(gi) ? open[R0].slice() : null;
          // (yarn, for no more than its crafts ask: T019)
          // (P004: and never for the wool a tailor lines its clothing with: liningW)
          const craftLeft = R0 != null && CRAFTS.includes(gi) ? (liningW && gi === YN ? Float64Array.from(askFuel[R0], (a, i) => Math.max(0, a - liningW[i])) : askFuel[R0].slice()) : null;
          // (mended tools: no more than a share of the place's own need of tools, less what it mended before: T021)
          const mendLeft = MEND[gi] != null ? Float64Array.from(X, (x, i) => Math.max(0, REPAIR.share * (x.need[SO[gi]] || 0) - out[MEND[gi]][i])) : null;
          const offers = K.map(k => free[k].slice());
          // (what households took of a place's grain or catch is no longer there for a mill or a smokehouse)
          if (hh[gi]) for (let j = 0; j < n; j++) offers[0][j] = Math.max(0, offers[0][j] - hhOf[gi][j]);
          // (and of the wool a people wears for want of hides, not what households took of it for their looms and their own)
          if (gi === HD && SW.fibres) for (let j = 0; j < n; j++) offers[1][j] = Math.max(0, offers[1][j] - hhOf[WL][j]);
          // (P002: of hides under fibres, what a place's people wear is asked for first, as its households' (phase 1): hides
          // first, wool for what hides cannot meet once every hide within reach is had; then what its tanneries and scriptoria
          // ask (phase 2), of hides only: a craft has what came for it, not what its people wore, as of grain and the catch.
          // Every other good, and hides with the switch off, in one go (phase 0), as before)
          for (const phase of (SW.fibres && gi === HD ? [1, 2] : [0])) {
          const want = new Float64Array(n), pairs = [], took = new Float64Array(n), sold = new Float64Array(n), loose = new Float64Array(n);
          for (let i = 0; i < n; i++) want[i] = phase === 1 ? open[need][i] : phase === 2 ? ask[need][i] : FORM_OF[gi] != null ? Math.max(0, ask[gi][i] - (askFuel[gi] ? askFuel[gi][i] : 0) - (spunFor && spunFor[gi] ? spunFor[gi][i] : 0) - (clothFor && gi === CT ? clothFor[i] : 0)) : open[need][i] + ask[need][i];
          // (P004, under SW.tailor: sewAt, of each place whose tailors have clothing to offer, the places whose cloth is within
          // its reach, its own first, then its own nation's, the cheapest first: its clothing is given only with the cloth it is
          // cut of, taken from them at once (see below), at the common clothing's part, clothPart)
          const sewAt = clothFor && gi === CL ? Array.from({ length: n }, (_, t) => (offers[0][t] > EPS && recipe(CL, t) ? [...Array(n).keys()].filter(s => offers[1][s] > EPS && KD[s * n + t] <= reach[CT]).sort((a, b) => (a !== t) - (b !== t) || (natOf[a] !== natOf[t]) - (natOf[b] !== natOf[t]) || make[CT][a] + W[CT] * KD[a * n + t] - (make[CT][b] + W[CT] * KD[b * n + t]) || a - b) : null)) : null;
          const clothPart = sewAt ? Float64Array.from({ length: n }, (_, t) => { const w = recipe(CL, t), c = w ? w.ins.find(([si]) => si === CT) : null; return c ? c[1] : 0; }) : null;
          // (P003.R01, under SW.weave: spinAt, the places whose looms weave yarn by their refined way and whose own spinning
          // house has yarn to offer. Their looms have that yarn only with the wool it is spun of, given its spinning house at
          // once, from what is within its reach, in the order yarn is had (via): so the spinning house no longer asks for
          // its wool after every other place's looms have taken theirs as it is, and the looms no longer fill their room with
          // raw wool while their own spinning house stands half idle)
          // (P006: and so the places whose bloomery smelts sorted ore and whose own ore yard has some to offer: VIA)
          const via = VIA.find(v => v.F === gi) || null, spinAt = via ? Uint8Array.from(want, (wt, i) => { const w = recipe(via.C, i), y = recipe(gi, i); return wt > EPS && w && w.way && w.way.F === gi && y && offers[0][i] > EPS ? 1 : 0; }) : null;
          // (P006, under SW.prepared: at boards' turn, the boards each place's joiners and engine works would take, all their loads
          // made of boards (brdLeft, by craft in BW's order; brdAll, together), and the timber a board stands for among them, WKB)
          const brdLeft = brdR && gi === BWF ? BW.map(g => Float64Array.from({ length: n }, (_, i) => { const w = recipe(g, i); return w && w.way && w.way.F === BWF ? given[g][i] * w.way.part : 0; })) : null;
          const brdAll = brdLeft ? Float64Array.from({ length: n }, (_, i) => brdLeft.reduce((a, L) => a + L[i], 0)) : null;
          const WKB = brdLeft ? Float64Array.from({ length: n }, (_, i) => { let r = 0, b = 0; BW.forEach((g, x) => { if (brdLeft[x][i] > 0) { r += brdLeft[x][i] * recipe(g, i).way.k; b += brdLeft[x][i]; } }); return b > 0 ? r / b : 1; }) : null;
          // (in what its loads meet of the need: grain cooked whole less than a load, T046 as repaired in T047.R01)
          const offerAll = j => { let o = 0; for (let x = 0; x < K.length; x++) o += offers[x][j] * worth(gi, K[x]); return o; };
          // (loose: what a place has beyond all that its own nation could ask of it)
          for (let j = 0; j < n; j++) {
            const o = K.length > 1 && phase !== 2 ? offerAll(j) : offers[0][j];
            if (o <= EPS || !freeNat[natOf[j]]) continue;
            let home = 0;
            for (let i = 0; i < n; i++) if (natOf[i] === natOf[j] && want[i] > EPS && D[j * n + i] <= reach[need]) home += want[i];
            loose[j] = Math.max(0, o - home);
          }
          // (by force: of what is won from the land, for a need of food from all of it; never for a mill or a smokehouse)
          // (P006: not gems, which an ore yard sorts out for its jewellers' taking)
          const byForce = force && raw[need] && need !== GM && (!hh[gi] || phase === 1), supplyOf = j => { let s = 0; for (const k of K) if (raw[k]) s += supply[k][j]; return s; }, takenOf = j => { let s = 0; for (const k of K) if (raw[k]) s += taken[k][j]; return s; };
          for (let i = 0; i < n; i++) {
            if (want[i] <= EPS) continue;
            const pri = P[i].pri || 0;
            for (let j = 0; j < n; j++) {
              let some = false;
              // (what a tannery or a scriptorium asks is met of hides only: P002)
              const KN = phase === 2 ? 1 : K.length;
              for (let x = 0; x < KN; x++) if (offers[x][j] > EPS) { some = true; break; }
              if (!some) continue;
              const d = D[j * n + i], kd = KD[j * n + i], home = natOf[j] === natOf[i], t = home ? null : tie(j, i);
              for (let x = 0; x < KN; x++) {
                // (bread first, where a place can have it: its bakery is for that; provisions last: what is preserved
                // is what could not be eaten fresh, nearer, and keeps for those whom nothing fresh reaches: T014)
                // (and the wool a people wears for want of hides after every hide it can have: P002)
                const k = K[x], pref = k === BR || k === BD || k === BK || k === PR || k === YN || k === CL || FINE.includes(k) || MENDED.includes(k) ? 0 : k === PV || k === CH || (gi === HD && k === WL) ? 2 : 1;
                if (offers[x][j] <= EPS) continue;
                // (a repair shop mends its own place's tools only: T021)
                if (MENDED.includes(k) && j !== i) continue;
                // (P003.R01: its own spinning house's yarn comes with its wool, below)
                if (spinAt && spinAt[i] && x === 0 && j === i) continue;
                // (P006: a Maritime harbour's bread is ship's biscuit, which keeps: beyond bread's reach it goes as far as provisions,
                // at their carriage and after every fresh food, as preserved food is had. bk: such a load)
                const bk = !!biscuit && k === BR && !!biscuit[j] && kd > reach[k] && kd <= reach[PV];
                if (home) {
                  if (kd <= reach[k]) {
                    pairs.push({ x, j, i, d, c: make[k][j] + W[k] * kd, band: 2, pri, pref, own: j === i ? 0 : 1, f: 0, most: Infinity, s: 0 });
                    // (P004: a tailor's clothing, given with its cloth, again where that cloth is had: once every place has had
                    // its own, of its own nation's cloth; once every nation has had its own, of cloth from abroad. See sewAt)
                    if (sewAt && x === 0 && sewAt[j]) for (const band of j === i ? [2, 3] : [3]) pairs.push({ x, j, i, d, c: make[k][j] + W[k] * kd, band, pri, pref, own: 1, f: 0, most: Infinity, s: 0 });
                  } else if (bk) pairs.push({ x, j, i, d, c: make[k][j] + W[PV] * kd, band: 2, pri, pref: 2, own: 1, f: 0, most: Infinity, s: 0 });
                  continue;
                }
                // (by force: a share of what a place wins from the land, taken by those who plunder it or have
                // tribute of it, less as it is better guarded; and no further off than they go for it)
                if (byForce && raw[k] && t.take > 0 && d <= reach[k] && d <= (t.within || Infinity) && (!t.sea || (P[i].port && P[j].port))) {
                  const most = t.take * (1 - (P[j].shield || 0)) * supplyOf(j) - takenOf(j);
                  if (most > EPS) pairs.push({ x, j, i, d, c: d, band: 1, pri, pref, own: 1, f: t.kind || 1, most, s: 0 });
                }
                if (kd > reach[k] && !bk) continue;
                const c = make[k][j] + (bk ? W[PV] : W[k]) * kd, pf = bk ? 2 : pref;
                // (to a nation it trades with as with its own, a place sends as to its own what is loose: the
                // nearest has it, whose ever they are; the rest is its own nation's first, as with any other)
                if (!t.far && loose[j] > EPS) pairs.push({ x, j, i, d, c, band: 2, pri: 0, pref: pf, own: 1, f: 0, most: loose[j], s: 1 });
                // (P004: a tailor's clothing abroad after all it gives its own nation abroad's cloth for, sub: see sewAt)
                pairs.push({ x, j, i, d, c, band: 3, pri, pref: pf, own: 1, f: 0, most: Infinity, s: 0, sub: sewAt && x === 0 && sewAt[j] ? 1 : 0 });
              }
              // (P003.R01: the wool of this place spun by the looms' own spinning house into the yarn they weave, had as yarn
              // is had: before wool as it is, its own nation's before a neighbour's, the cheapest first)
              // (P006: and the ore of this place sorted by the bloomery's own ore yard, the same way: R0, the raw good)
              // (B1's review, under SW.prepared: and to a nation that trades with this one's as with its own, of what this place has loose,
              // as its raw good as it is goes there. Before, the raw good came first, so that a bloomery smelt foreign ore raw, at a
              // loss, while its own yard stood half idle; and looms wove foreign wool while their spinning house did)
              if (spinAt && spinAt[i] && offers[1][j] > EPS && kd <= reach[R0]) {
                pairs.push({ x: 1, j, i, d, c: make[R0][j] + W[R0] * kd, band: home ? 2 : 3, pri, pref: 0, own: j === i ? 0 : 1, f: 0, most: Infinity, s: 0, via: 1 });
                if (SW.prepared && !home && !t.far && loose[j] > EPS) pairs.push({ x: 1, j, i, d, c: make[R0][j] + W[R0] * kd, band: 2, pri: 0, pref: 0, own: 1, f: 0, most: loose[j], s: 1, via: 1 });
              }
            }
          }
          // (what a place makes is its own first; then what is taken from it by force; then its own nation's before
          // a neighbour's, those its nation supplies first before the rest, and the cheapest first)
          // (what is preserved comes after all that is fresh, even a place's own: T014, T015)
          pairs.sort((a, b) => (a.pref > 1) - (b.pref > 1) || a.own - b.own || a.band - b.band || (a.sub || 0) - (b.sub || 0) || b.pri - a.pri || a.pref - b.pref || a.c - b.c || a.d - b.d || a.j - b.j || a.i - b.i || a.x - b.x);
          for (const p of pairs) {
            // (P003.R01: wool given the looms' own spinning house, and the yarn it spins of it to the looms, at once)
            // (P006: and ore given the bloomery's own ore yard, and the sorted ore it makes of it to the bloomery: gi the form, R0
            // its raw good)
            if (p.via) {
              const fy = worth(gi, gi, p.i), wy = recipe(gi, p.i).ins.find(([si]) => si === R0)[1], q = Math.min(offers[1][p.j], offers[0][p.i] * wy, want[p.i] / fy * wy, craftLeft ? craftLeft[p.i] / fy * wy : Infinity, p.s ? Math.max(0, p.most - sold[p.j] - took[p.j]) : Infinity), y = q / wy;
              if (q <= EPS) continue;
              if (p.s) sold[p.j] += q;
              offers[1][p.j] -= q; offers[0][p.i] -= y; want[p.i] -= y * fy;
              if (craftLeft) craftLeft[p.i] = Math.max(0, craftLeft[p.i] - y * fy);
              // (and taken from its place, as what households took of it is: so that it is not offered again at hides' turn
              // or at wool's own, see hhOf)
              given[R0][p.j] += q; rec[R0][p.i] += q; spunFor[R0][p.i] += q; hhOf[R0][p.j] += q; T[R0].push({ j: p.j, i: p.i, q, d: p.d, f: 0, hh: 0 });
              given[gi][p.i] += y; rec[gi][p.i] += y; T[gi].push({ j: p.i, i: p.i, q: y, d: 0, f: 0, hh: 0 });
              continue;
            }
            // (P004: clothing given only with the cloth it is cut of, given its tailor at once from sewAt, and taken from the
            // places it came from, as what households took of it is: so that no place takes clothing in place of cloth the
            // tailor then cannot make. Its cloth is at the common clothing's part; where a lining spares some, it is put right)
            if (sewAt && p.x === 0 && sewAt[p.j]) {
              // (its cloth as cloth is had, by the pair's place in the order, lvl: its own place's at a place's own (0); its own
              // nation's once every place has had its own (1); from abroad once every nation has had its own (2). Clothing a
              // tailor sends as to its own to a nation it trades with as with its own (p.s) is of what each place its cloth
              // comes from has loose, as cloth sent there as it is would be; and its clothing to another nation comes after all
              // it gives its own nation of cloth from abroad (sub, in the order))
              const t = p.j, part = clothPart[t], lvl = p.own === 0 ? 0 : p.band <= 2 ? 1 : 2;
              let q = Math.min(offers[0][t], want[p.i], openLeft ? openLeft[p.i] : Infinity, p.s ? p.most - sold[t] - took[t] : Infinity), had = 0;
              if (!(q > EPS && part > 0)) continue;
              for (const s of sewAt[t]) {
                if (had >= q * part - EPS) break;
                if ((s === t ? 0 : natOf[s] === natOf[t] ? 1 : 2) > lvl) continue;
                const take = Math.min(offers[1][s], q * part - had, p.s && s !== t ? Math.max(0, loose[s] - sold[s] - took[s]) : Infinity);
                if (take <= EPS) continue;
                if (p.s && s !== t) sold[s] += take;
                offers[1][s] -= take; given[CT][s] += take; rec[CT][t] += take; hhOf[CT][s] += take; clothFor[t] += take; had += take;
                T[CT].push({ j: s, i: t, q: take, d: D[s * n + t], f: 0, hh: 0 });
              }
              q = had / part;
              if (q <= EPS) continue;
              if (p.s) sold[t] += q;
              offers[0][t] -= q; want[p.i] -= q; given[CL][t] += q; rec[CL][p.i] += q;
              if (openLeft) openLeft[p.i] = Math.max(0, openLeft[p.i] - q);
              T[CL].push({ j: t, i: p.i, q, d: p.d, f: 0, hh: 0 });
              continue;
            }
            // (P006: boards for the joiners and the engine works that take them by their way, before the place's own need: a board
            // meets WKB of the timber they asked; shared among them as each would take, kept apart (brdR) and told apart (brd: the
            // craft). Then, below, boards for the place's own need as before)
            if (brdAll && p.x === 0 && brdAll[p.i] > EPS && !p.f) {
              const kb = WKB[p.i], qc = Math.min(offers[0][p.j], brdAll[p.i], want[p.i] / kb, p.s ? Math.max(0, p.most - sold[p.j] - took[p.j]) / kb : Infinity);
              if (qc > EPS) {
                if (p.s) sold[p.j] += qc * kb;
                offers[0][p.j] -= qc; want[p.i] -= qc * kb; given[BWF][p.j] += qc;
                if (SW.chains) for (const [xr, per] of madeOf(BWF, p.j, K)) offers[xr][p.j] -= Math.min(offers[xr][p.j], qc * per);
                const all = brdAll[p.i];
                BW.forEach((g, x) => { const q = qc * brdLeft[x][p.i] / all; if (!(q > 0)) return; brdLeft[x][p.i] = Math.max(0, brdLeft[x][p.i] - q); brdR[g][p.i] += q; T[BWF].push({ j: p.j, i: p.i, q, d: p.d, f: 0, hh: 0, brd: g }); });
                brdAll[p.i] = Math.max(0, all - qc);
              }
            }
            // (what is loose is what is left beyond its own nation's wants once those who take by force have taken)
            const k = K[p.x], fk = worth(gi, k, p.i), q = Math.min(offers[p.x][p.j], want[p.i] / fk, p.f ? p.most - took[p.j] : p.s ? (p.most - sold[p.j] - took[p.j]) / fk : Infinity, RAW_OF[k] != null && openLeft ? openLeft[p.i] : Infinity, RAW_OF[k] != null && craftLeft ? craftLeft[p.i] / fk : Infinity, MENDED.includes(k) && mendLeft ? mendLeft[p.i] : Infinity);
            if (q <= EPS) continue;
            if (p.f) took[p.j] += q;
            else if (p.s) sold[p.j] += q * fk;
            offers[p.x][p.j] -= q; want[p.i] -= q * fk; given[k][p.j] += q; rec[k][p.i] += q;
            // (T047.R01: what a craft is given to make is its work, and what it is made of, where that is among the goods asked
            // for here as they are and its own place has it, is spoken for at once: so that nobody eats or uses as it is, in the
            // same step, what the craft's own place has for it to make it of. Its own first, as what a place makes is its own
            // first: nobody else's is spoken for. With the planner off (SW.chains), as before)
            if (SW.chains && K.length > 1 && !raw[k]) for (const [xr, per] of madeOf(k, p.j, K)) offers[xr][p.j] -= Math.min(offers[xr][p.j], q * per);
            if (openLeft) openLeft[p.i] = Math.max(0, openLeft[p.i] - q);
            if (craftLeft && RAW_OF[k] != null) craftLeft[p.i] = Math.max(0, craftLeft[p.i] - q * fk);
            if (mendLeft && MENDED.includes(k)) mendLeft[p.i] = Math.max(0, mendLeft[p.i] - q);
            const cook = (gi === POOL || R0 != null || phase === 1) && !!hh[k];
            if (cook) { hh[k][p.i] += q; hhOf[k][p.j] += q; }
            T[k].push({ j: p.j, i: p.i, q, d: p.d, f: p.f, hh: cook ? 1 : 0 });
            if (phase === 1 && k === WL) wornR[p.i] += q;
          }
          // (P006, under SW.prepared: clothing for the dye works that dye it (ask[CL], at dyed clothing's turn), apart from the
          // people's: of what the tailors still have to offer, its own place's first, its own nation's, the cheapest, each load with
          // the cloth it is cut of where tailors cut it of cloth that comes with it (sewAt, P004); dyR, what came for them, told apart
          // (craft 3). Before the asks below, so that its tailors ask for its cloth)
          if (dyR && gi === CL) {
            const dw = Float64Array.from(ask[CL]), dp = [];
            for (let i = 0; i < n; i++) if (dw[i] > EPS) for (let j = 0; j < n; j++) { const kd = KD[j * n + i]; if (offers[0][j] > EPS && kd <= reach[CL]) dp.push({ j, i, d: D[j * n + i], c: make[CL][j] + W[CL] * kd, own: j === i ? 0 : 1, band: natOf[j] === natOf[i] ? 2 : 3, pri: P[i].pri || 0 }); }
            dp.sort((a, b) => a.own - b.own || a.band - b.band || b.pri - a.pri || a.c - b.c || a.d - b.d || a.j - b.j || a.i - b.i);
            for (const p of dp) {
              let q = Math.min(offers[0][p.j], dw[p.i]);
              if (q <= EPS) continue;
              if (sewAt && sewAt[p.j]) {
                const t = p.j, part = clothPart[t];
                let had = 0;
                if (!(part > 0)) continue;
                for (const s of sewAt[t]) { if (had >= q * part - EPS) break; const take = Math.min(offers[1][s], q * part - had); if (take <= EPS) continue; offers[1][s] -= take; given[CT][s] += take; rec[CT][t] += take; hhOf[CT][s] += take; clothFor[t] += take; had += take; T[CT].push({ j: s, i: t, q: take, d: D[s * n + t], f: 0, hh: 0 }); }
                q = had / part;
                if (q <= EPS) continue;
              }
              offers[0][p.j] -= q; dw[p.i] -= q; given[CL][p.j] += q; dyR[p.i] += q;
              T[CL].push({ j: p.j, i: p.i, q, d: p.d, f: 0, hh: 0, craft: 3 });
            }
          }
          // (as it was asked for at first, before anything fell short: what a place would have taken, and what
          // nobody asked it for: of grain and the catch, once the mills and smokehouses have asked too)
          if (first) for (let i = 0; i < n; i++) { if (FORM_OF[gi] == null) wish[need][i] = phase === 2 ? wish[need][i] + want[i] : want[i]; if (raw[need]) spare[need][i] = left[need][i] - given[need][i]; }
          } // (the phases of hides: P002)
          }
          // (P004, under SW.tailor: leather for what crafts ask of it (a tailor's lining), at its own turn, apart from the need
          // of fine wares, which takes leather in their pool at wares' turn: of what is still to be had once that pool has taken
          // its own, its own place's first, its own nation's, the cheapest first; lcR, what came for crafts)
          if (lcR && gi === LT) {
            const pairs = [], rest = Float64Array.from(free[LT], (f, j) => Math.max(0, f - given[LT][j])), want = Float64Array.from(ask[LT]);
            for (let i = 0; i < n; i++) if (want[i] > EPS) for (let j = 0; j < n; j++) { const kd = KD[j * n + i]; if (rest[j] > EPS && kd <= reach[LT]) pairs.push({ j, i, d: D[j * n + i], c: make[LT][j] + W[LT] * kd, own: j === i ? 0 : 1, band: natOf[j] === natOf[i] ? 2 : 3, pri: P[i].pri || 0 }); }
            pairs.sort((a, b) => a.own - b.own || a.band - b.band || b.pri - a.pri || a.c - b.c || a.d - b.d || a.j - b.j || a.i - b.i);
            for (const p of pairs) { const q = Math.min(rest[p.j], want[p.i]); if (q <= EPS) continue; rest[p.j] -= q; want[p.i] -= q; given[LT][p.j] += q; lcR[p.i] += q; T[LT].push({ j: p.j, i: p.i, q, d: p.d, f: 0, hh: 0, craft: 1 }); }
          }
          // (P005, under SW.fittings: and leather for an armoury's straps, in a pass of its own after the linings': of what is
          // still to be had, in the same order; strapR, what came for them. Before the crafts' asks below, so that a tannery
          // asks for the hides of it)
          if (strapR && gi === LT) {
            const pairs = [], rest = Float64Array.from(free[LT], (f, j) => Math.max(0, f - given[LT][j])), want = Float64Array.from(strapAsk);
            for (let i = 0; i < n; i++) if (want[i] > EPS) for (let j = 0; j < n; j++) { const kd = KD[j * n + i]; if (rest[j] > EPS && kd <= reach[LT]) pairs.push({ j, i, d: D[j * n + i], c: make[LT][j] + W[LT] * kd, own: j === i ? 0 : 1, band: natOf[j] === natOf[i] ? 2 : 3, pri: P[i].pri || 0 }); }
            pairs.sort((a, b) => a.own - b.own || a.band - b.band || b.pri - a.pri || a.c - b.c || a.d - b.d || a.j - b.j || a.i - b.i);
            for (const p of pairs) { const q = Math.min(rest[p.j], want[p.i]); if (q <= EPS) continue; rest[p.j] -= q; want[p.i] -= q; given[LT][p.j] += q; strapR[p.i] += q; T[LT].push({ j: p.j, i: p.i, q, d: p.d, f: 0, hh: 0, craft: 2 }); }
          }
          if (!raw[gi]) for (let j = 0; j < n; j++) {
            if (given[gi][j] <= EPS) continue;
            const w = recipe(gi, j);
            asked[j] += given[gi][j] / w.per;
            for (const [si, part] of w.ins) ask[si][j] += given[gi][j] * part; // (what it is made of, and what the work burns)
            // (P004: and the lining a tailor would line it with, all of it lined; what does not come it cuts as common clothing)
            if (w.lining) { ask[w.lining.L][j] += given[gi][j] * w.lining.part; if (w.lining.L === WL && liningW) liningW[j] += given[gi][j] * w.lining.part; }
            // (P005: and the leather an armoury would strap its arms with, all of them strapped; what does not come it makes plain)
            if (w.strap && strapAsk) strapAsk[j] += given[gi][j] * w.strap.part;
          }
          // (P003: the hands of looms asked at cloth's turn as for raw wool: of the cloth their yarn makes, at yarn's rate)
          // (P006: and of a bloomery at iron's turn, at sorted ore's; and what it burns, asked as for raw ore, at the mix of the two)
          for (const v of VIA) if (v.F === gi) for (let j = 0; j < n; j++) { const w = recipe(v.C, j); if (w && w.way && w.way.F === gi && given[v.C][j] > EPS && rec[gi][j] > EPS) { asked[j] -= given[v.C][j] / w.per - wayHands(w, given[v.C][j], rec[gi][j]); if (w.way.fuel) for (const [si, part, soft] of w.ins) if (soft && w.way.fuel[si] != null) ask[si][j] -= given[v.C][j] * part - burnOf(w, si, part, given[v.C][j], rec[gi][j]); } }
          // (P006: and of the joiners and the engine works at boards' turn, at the boards that came for them)
          if (brdR && gi === BWF) for (const g of BW) for (let j = 0; j < n; j++) { const w = recipe(g, j); if (w && w.way && w.way.F === BWF && given[g][j] > EPS && brdR[g][j] > EPS) asked[j] -= given[g][j] / w.per - wayHands(w, given[g][j], brdR[g][j]); }
          // (P005: the hands of an armoury asked at arms' turn as for plain arms: of the arms its straps' leather makes, at their rate)
          if (strapR && gi === LT) for (let j = 0; j < n; j++) { const w = recipe(AR, j); if (w && w.strap && given[AR][j] > EPS && strapR[j] > EPS) asked[j] -= given[AR][j] / w.per - strapHands(w, given[AR][j], strapR[j]); }
        }
        // (3) what can be made of it. A place with more asked of it than it has hands for gives up first what could
        // as well be made elsewhere: the crafts furthest from what is dug and grown.
        // (phi: the share of what a craft's hands were at that came out, for the charcoal they had: 1 where the work
        // burns nothing)
        const made = zero(), byHands = zero(), phi = zero(), waits = [];
        // (the share of what came of a fuel that is one craft's, by what each craft that burns it asked for)
        // (P006: what came of its form, of a craft with a refined way; and what each burns at the mix it was asked for)
        const formIn = (w, j) => (w && w.way ? rec[w.way.F][j] : 0);
        const burns = (si, gi, j, part) => { let all = 0; for (const [oi, p2, s2] of RP[j].U[si]) if (s2) { const wo = RP[j].R[oi]; all += burnOf(wo, si, p2, given[oi][j], formIn(wo, j)); } const w = recipe(gi, j); return all > EPS ? burnOf(w, si, part, given[gi][j], formIn(w, j)) / all : 1; };
        for (let j = 0; j < n; j++) {
          let over = asked[j] - hands[j], over2 = -pool[j];
          // (P003: a craft with a refined way, at the hands the mix of what came for it takes)
          // (P005: and an armoury, at the hands the leather that came for its straps spares)
          if (over2 > -Infinity) for (let gi = 0; gi < G; gi++) if (shared[gi][j]) { const w = recipe(gi, j), h = w.way ? wayHands(w, given[gi][j], formFor(w, gi, j)) : w.strap && strapR ? strapHands(w, given[gi][j], strapR[j]) : given[gi][j] / w.per; if (h > EPS) over2 += h; }
          for (let gi = G - 1; gi >= 0; gi--) {
            const w = raw[gi] ? null : recipe(gi, j), h = w ? (w.way ? wayHands(w, given[gi][j], formFor(w, gi, j)) : w.strap && strapR ? strapHands(w, given[gi][j], strapR[j]) : given[gi][j] / w.per) : 0;
            if (h <= EPS) continue;
            // (by hand: the crafts left to the place give way among themselves too, the last in ORDER first, as plan
            // builds them. waits: one that gave way to them alone, wholly: it is given up only if they then use
            // their hands up, see below)
            const c1 = over > EPS ? Math.min(h, over) : 0, c2 = shared[gi][j] && over2 > EPS ? Math.min(h, over2) : 0, cut = Math.max(c1, c2);
            made[gi][j] = byHands[gi][j] = 1 - cut / h; // (for now: the share of what was asked that its hands allow)
            if (w.strap && strapH) strapH[j] = h - cut; // (P005: the hands its armoury has, for the fit below)
            if (c2 > c1 + EPS && 1 - cut / h < 0.05) waits.push(gi * n + j);
            over -= cut;
            if (shared[gi][j]) over2 -= cut;
          }
        }
        for (let gi = 0; gi < G; gi++) {
          if (raw[gi]) { for (let j = 0; j < n; j++) made[gi][j] = given[gi][j]; continue; }
          for (let j = 0; j < n; j++) {
            if (given[gi][j] <= EPS) { made[gi][j] = 0; continue; }
            let f = made[gi][j], fuel = 1;
            // (of grain or the catch, a mill or a smokehouse has what came for it: not what its households took to eat)
            // (P003: and of a craft with a refined way, a load of its form as so much of the raw good: yw.k)
            const yw = recipe(gi, j).way;
            // (P004, under SW.tailor: of wool, the looms' own ask, not the fleece its tailors asked for a lining: the looms
            // weave what came for them, and a lining has what they did not weave, see linedR below)
            // (P006: of timber, the boards that came for the joiners and the engine works too, each as the timber it stands for; the
            // boards that came for the place's own need as timber, a board a load)
            // (P006: of clothing, a dye works has what came for it, dyR: never its people's)
            // (B1's review: the boards that came for the joiners and the engine works count for those two only; and potters fire raw
            // stone only, never the dressed stone that came for their place's own need. Before, a Marsh town's basketmakers wove of
            // the joiners' boards, and potters fired the blocks its roofs were to have)
            // (P011.R01, under SW.tailor with the switch repairs: and of cloth, a craft that does not make clothing has the cloth that came, never the
            // clothing, which serves a place's people only (OPEN). Before, a Northern town's fine-wares workshops took clothing
            // that came for its people as cloth: the people went short, and the accounts showed cloth from nowhere)
            for (const [si, , soft] of recipe(gi, j).ins) { const F = FORM_OF[si], mine = F != null && PROCS[si].includes(gi), a = F != null && askFuel[si] ? (mine ? ask[si][j] - askFuel[si][j] : Math.max(0, askFuel[si][j] - (liningW && si === WL ? liningW[j] : 0))) : ask[si][j], have = dyR && si === CL ? dyR[j] : F != null ? (mine ? rec[si][j] - hh[si][j] : hh[si][j] + ((gi === PT && si === ST) || (SW.repairs && SW.tailor && si === CT) ? 0 : rec[F][j] * (yw && si === yw.R && yw.F !== BWF ? yw.k : 1)) + (brdR && F === BWF && BW.includes(gi) ? BW.reduce((s, g) => s + (brdR[g][j] > 0 ? brdR[g][j] * recipe(g, j).way.k : 0), 0) : 0)) : hh[si] ? rec[si][j] - hh[si][j] : rec[si][j]; if (!soft && a > EPS) f = Math.min(f, have / a); }
            // (P003: and within its room, at the hands the mix of what came for it takes: it was asked for as much as the form
            // within its reach would make, and of that some may have gone to others, its own wool taking more hands)
            if (yw) { const wr = recipe(gi, j), roomH = room[gi][j] / wr.per, q = given[gi][j] * Math.max(0, f), fm = formFor(wr, gi, j); if (q > EPS && wayHands(wr, q, fm) > roomH + 1e-12) { const yc = Math.max(0, fm) / yw.part, fit = roomH <= yc / yw.per ? roomH * yw.per : yc + (roomH - yc / yw.per) * wr.per; f = Math.min(f, fit / given[gi][j]); } }
            // (P005: and an armoury, within the hands it was given: where its tannery made less than it gave for straps, fewer
            // arms are strapped and the rest take more hands)
            const ws = recipe(gi, j).strap;
            if (ws && strapH) { const wr = recipe(gi, j), q = given[gi][j] * Math.max(0, f); if (q > EPS && strapHands(wr, q, strapR[j]) > strapH[j] + 1e-12) f = Math.min(f, strapFit(wr, strapH[j], strapR[j]) / given[gi][j]); }
            f = Math.max(0, Math.min(1, f));
            // (what the work burns: with less of it than the work it is at wants, that much less comes out)
            // (and its own need of that comes first: a place keeps its roofs and its props before it burns charcoal)
            // (two crafts that burn it, a bloomery and a bakery, share what came of it as they asked for it)
            // (of timber, what came for its own need and to burn, and its boards: not what came for its sawmill)
            for (const [si, part, soft] of recipe(gi, j).ins) if (soft) fuel = Math.min(fuel, soft + (1 - soft) * Math.max(0, Math.min(1, ((FORM_OF[si] != null ? hh[si][j] + rec[FORM_OF[si]][j] : rec[si][j]) - open[si][j]) * burns(si, gi, j, part) / Math.max(EPS, burnOf(recipe(gi, j), si, part, given[gi][j] * f, formIn(recipe(gi, j), j))))));
            phi[gi][j] = fuel;
            f *= fuel;
            made[gi][j] = given[gi][j] * f;
            // (of cloth, the first made good with a share that households and crafts took as such, that share is less too: T019)
            // (what it could not make is not sent to those it supplies dearest: its own place comes first, and its
            // own nation's before another's, to whom only what it has loose goes as to its own)
            // (P004: leather that went to a craft, lcR, as what came for it)
            // (P005: and leather that went to an armoury's straps, strapR)
            if (f < 1 - 1e-9) { let still = made[gi][j]; for (const abroad of [false, true]) for (const t of T[gi]) if (t.j === j && (natOf[t.i] !== natOf[j]) === abroad) { const q = Math.min(t.q, still); if (t.craft === 3) dyR[t.i] -= t.q - q; else if (t.craft === 2) strapR[t.i] -= t.q - q; else if (t.craft) lcR[t.i] -= t.q - q; else if (t.brd) brdR[t.brd][t.i] -= t.q - q; else rec[gi][t.i] -= t.q - q; if (t.hh && hh[gi]) hh[gi][t.i] -= t.q - q; t.q = q; still -= q; } }
            // (P005: of an armoury's arms, those it strapped, as far as the leather for their straps came)
            if (ws && strappedR) strappedR[j] = Math.min(made[gi][j], Math.max(0, strapR[j]) / ws.part);
            // (P004, under SW.tailor: of a tailor's clothing, what it lined, as far as its lining came: wool, of what came as it is
            // and its looms did not weave; leather, of what came for its crafts. The rest it cut as common clothing)
            const wl = recipe(gi, j).lining;
            if (wl && made[gi][j] > EPS) {
              let have = 0;
              if (wl.L === WL) { const lw = recipe(CT, j), mc = made[CT][j], pw = lw ? (lw.ins.find(([si]) => si === WL) || [0, 0])[1] : 0, fy = lw && lw.way ? Math.min(mc, Math.max(0, rec[YN][j]) / lw.way.part) : 0, loomRaw = lw ? (lw.way ? (mc - fy) * pw : Math.max(0, mc * pw - Math.max(0, rec[YN][j]))) : 0; have = Math.max(0, hh[WL][j] - loomRaw); }
              else if (wl.L === LT && lcR) have = Math.max(0, lcR[j]);
              linedR[j] = Math.min(made[gi][j], have / wl.part);
            }
          }
        }
        // A place has only so many crafts at a time (most): of those newly asked of it, the ones it would make most
        // by (in worth). The others it gives up for good: they are asked of someone else, and the round is gone
        // through again.
        let tooMany = false;
        for (let j = 0; j < n; j++) {
          const m = X[j].most;
          if (!(m < 9)) continue;
          const fresh = [];
          let has = 0;
          for (let gi = 0; gi < G; gi++) if (!raw[gi]) { if (out[gi][j] > EPS) has++; else if (made[gi][j] > 1e-4) fresh.push(gi); }
          if (has + fresh.length <= m) continue;
          // (by what it could make of each, were that its only craft, as far as it is asked for: in worth; and what
          // is made of heavy stuff, sooner than the rest, where the stuff is)
          const could = gi => GOODS[SO[gi]].worth * Math.min(free[gi][j], 3 * given[gi][j]) * (ANCHOR[SO[gi]] || 1);
          fresh.sort((a, b) => could(b) - could(a) || a - b);
          for (const gi of fresh.slice(Math.max(0, m - has))) dead[gi][j] = gone[gi][j] = 1;
          tooMany = true;
        }
        if (tooMany && again++ < 4 * n) { round--; continue; }
        // (4) nothing is sent that is not used; and what came is put to the needs it came for
        // (P004: what a place's tailors used of a lining, L, in the clothing they lined)
        const liningUse = (i, L) => { const w = recipe(CL, i); return w && w.lining && w.lining.L === L ? linedR[i] * w.lining.part : 0; };
        for (let gi = G - 1; gi >= 0; gi--) for (let i = 0; i < n; i++) {
          // (P004: once clothing is put right, what its tailors lined is no more than the clothing they made: the cloth, the
          // fleece and the leather put right below read it)
          if (gi === CT && i === 0) for (let j = 0; j < n; j++) linedR[j] = Math.min(linedR[j], Math.max(0, made[CL][j]));
          // (P005: and, once arms are put right (they come before cloth), what an armoury strapped no more than the arms it made:
          // the leather put right below reads it)
          if (strappedR && gi === CT && i === 0) for (let j = 0; j < n; j++) strappedR[j] = Math.min(strappedR[j], Math.max(0, made[AR][j]));
          // (a need of food: put to it what came of all its forms, the households' share of grain and the catch, all of
          // which was asked for it alone, so never more than it: T013, T014)
          if (gi === FD || (FOODS.includes(gi) && !raw[gi] && gi !== POOL)) continue;
          if (gi === POOL) { let all = 0; for (const k of FOODS) all += hh[k] ? hh[k][i] * worth(POOL, k) : rec[k][i]; if (all > EPS) open[FD][i] -= Math.max(0, Math.min(open[FD][i], all)); continue; }
          // (P004: the leather that came for crafts beyond what their linings used is put right, apart from the need of fine wares)
          if (gi === LT && lcR && lcR[i] > EPS) { const use = liningUse(i, LT); if (lcR[i] > use + EPS) { const k = use / lcR[i]; for (const t of T[LT]) if (t.i === i && t.craft === 1) { made[LT][t.j] -= t.q * (1 - k); t.q *= k; } lcR[i] = use; } }
          // (P005: and the leather that came for an armoury's straps beyond what it strapped, apart from the linings' too)
          if (gi === LT && strapR && strapR[i] > EPS) { const w = recipe(AR, i), use = w && w.strap ? strappedR[i] * w.strap.part : 0; if (strapR[i] > use + EPS) { const k = use / strapR[i]; for (const t of T[LT]) if (t.i === i && t.craft === 2) { made[LT][t.j] -= t.q * (1 - k); t.q *= k; } strapR[i] = use; } }
          // (the need of fine wares: what came of leather goods and of wares, never more than it, as wares always were: T020)
          if (FINE.includes(gi) || MENDED.includes(gi)) continue;
          // (the need of tools, and what crafts take of them: what came of mended tools and of tools, never more than it: T021)
          if (MEND[gi] != null) {
            const M = MEND[gi], all = rec[gi][i] + rec[M][i];
            if (all <= EPS) continue;
            let use = 0;
            for (const [oi, part] of RP[i].U[gi]) use += made[oi][i] * part;
            const need = open[gi][i] + use;
            if (all > need + EPS) { const k = need / all; for (const g of [gi, M]) { for (const t of T[g]) if (t.i === i) { made[g][t.j] -= t.q * (1 - k); t.q *= k; } rec[g][i] *= k; } }
            open[gi][i] -= Math.max(0, Math.min(open[gi][i], rec[gi][i] + rec[M][i] - use));
            continue;
          }
          if (gi === WR) {
            const all = FINE.reduce((a, g) => a + rec[g][i], rec[WR][i]), need = open[WR][i];
            if (all <= EPS) continue;
            if (all > need + EPS) { const k = need / all; for (const g of FINE.concat([WR])) { for (const t of T[g]) if (t.i === i && !t.craft) { made[g][t.j] -= t.q * (1 - k); t.q *= k; } rec[g][i] *= k; } }
            open[WR][i] -= Math.max(0, Math.min(open[WR][i], FINE.reduce((a, g) => a + rec[g][i], rec[WR][i])));
            continue;
          }
          // (the need of timber: what came of timber for it and to burn, and of boards; what its crafts burnt of it, the
          // rest put right, as timber always was. A sawmill's timber is put right at timber's own index: T016)
          if (RAW_OF[gi] != null) {
            const TM = RAW_OF[gi], BD = gi, all = hh[TM][i] + rec[BD][i];
            // (P006: of boards, those that came for the joiners and the engine works beyond what they made of them are put right,
            // each craft apart (bcy: what each made of boards); what they made of timber as it is is what their timber went to)
            // (P006: and of clothing, what came for the dye works beyond what they dyed is put right, apart from the people's)
            if (dyR && gi === CL && dyR[i] > EPS) { const w = recipe(FC, i), part = w ? (w.ins.find(([si]) => si === CL) || [0, 0])[1] : 0, use = Math.max(0, made[FC][i]) * part; if (dyR[i] > use + EPS) { const k = use / dyR[i]; for (const t of T[CL]) if (t.i === i && t.craft === 3) { made[CL][t.j] -= t.q * (1 - k); t.q *= k; } dyR[i] = use; } }
            const bcy = brdR && gi === BWF ? BW.map(g => { const w = recipe(g, i); if (!(w && w.way && w.way.F === BWF)) return 0; const cy = Math.min(Math.max(0, made[g][i]), Math.max(0, brdR[g][i]) / w.way.part), used = cy * w.way.part; if (brdR[g][i] > used + EPS) { const k = used / brdR[g][i]; for (const t of T[BWF]) if (t.i === i && t.brd === g) { made[BWF][t.j] -= t.q * (1 - k); t.q *= k; } brdR[g][i] = used; } return cy; }) : null;
            if (all <= EPS) continue;
            // (P003: of wool, where its looms have a refined way, the yarn they wove at its rate and the wool they spun
            // themselves are put right apart: of yarn what went beyond the cloth it made, then of wool what went beyond what
            // its looms, its people and its other crafts used of it)
            // (P006: and of ore, where its bloomery has one, the sorted ore it smelted at its rate and the raw ore the rest: VIA)
            const vv = VIA.find(v => v.F === BD) || null, yl = vv ? recipe(vv.C, i) : null, yw = yl && yl.way && yl.way.F === BD ? yl.way : null;
            if (yw) {
              const YC = vv.C, cloth = Math.max(0, made[YC][i]), cy = Math.min(cloth, rec[BD][i] / yw.part), yUse = cy * yw.part;
              let use = 0;
              for (const [oi, part, soft] of RP[i].U[TM]) if (!soft && !PROCS[TM].includes(oi)) use += oi === YC ? (cloth - cy) * part : made[oi][i] * part;
              use += liningUse(i, TM); // (P004: and a tailor's lining)
              const need = open[TM][i] + use + (SW.fibres && TM === WL ? wornR[i] : 0);
              if (rec[BD][i] > yUse + EPS) { const k = yUse / rec[BD][i]; for (const t of T[BD]) if (t.i === i) { made[BD][t.j] -= t.q * (1 - k); t.q *= k; } rec[BD][i] = yUse; }
              if (hh[TM][i] > need + EPS) { const k = need / hh[TM][i], saw = rec[TM][i] - hh[TM][i]; for (const t of T[TM]) if (t.i === i && t.hh) { made[TM][t.j] -= t.q * (1 - k); t.q *= k; } hh[TM][i] = need; rec[TM][i] = hh[TM][i] + saw; }
              open[TM][i] -= Math.max(0, Math.min(open[TM][i], hh[TM][i] - use));
              continue;
            }
            let use = 0, burnt = 0;
            for (const [oi, part0, soft] of RP[i].U[TM]) {
              if (!soft) { const bx = bcy ? BW.indexOf(oi) : -1; if (!PROCS[TM].includes(oi)) use += (bx >= 0 ? Math.max(0, made[oi][i] - bcy[bx]) : made[oi][i]) * part0; continue; }
              // (P006: a bloomery at the fuel of the mix it smelted, sorted ore and raw)
              const m = Math.max(0, made[oi][i]), had = Math.max(0, all - open[TM][i] - burnt), wo = RP[i].R[oi], part = wo.way && wo.way.fuel && wo.way.fuel[TM] != null && m > EPS ? burnOf(wo, TM, part0, m, rec[wo.way.F][i]) / m : part0;
              if (m > EPS) phi[oi][i] = had >= m * part ? 1 : soft * m / (m - (1 - soft) * had / part);
              const b = Math.min(had, m * part);
              use += b; burnt += b;
            }
            use += liningUse(i, TM); // (P004: and a tailor's lining)
            // (P002: of wool under fibres, what a place's people wore of it for want of hides is theirs too)
            const need = open[TM][i] + use + (SW.fibres && TM === WL ? wornR[i] : 0);
            if (all > need + EPS) {
              const k = need / all, saw = rec[TM][i] - hh[TM][i];
              for (const t of T[TM]) if (t.i === i && t.hh) { made[TM][t.j] -= t.q * (1 - k); t.q *= k; }
              for (const t of T[BD]) if (t.i === i && !t.brd && !t.craft) { made[BD][t.j] -= t.q * (1 - k); t.q *= k; } // (P006: not the crafts' boards, nor the dye works' clothing, put right above)
              if (rec[BD][i] > 0) { hh[TM][i] *= k; rec[BD][i] *= k; } else hh[TM][i] = need;
              rec[TM][i] = hh[TM][i] + saw;
            }
            open[TM][i] -= Math.max(0, Math.min(open[TM][i], hh[TM][i] + rec[BD][i] - use));
            continue;
          }
          if (FORM_OF[gi] != null) {
            const TM = gi, saw = rec[TM][i] - hh[TM][i];
            if (saw <= EPS) continue;
            let use = 0;
            for (const [oi, part, soft] of RP[i].U[TM]) if (!soft && PROCS[gi].includes(oi)) use += made[oi][i] * part;
            // (P004: less the cloth a tailor's lining spared)
            if (TM === CT) { const w = recipe(CL, i); if (w && w.lining) use = Math.max(0, use - linedR[i] * w.lining.save); }
            if (saw > use + EPS) { const k = use / saw; for (const t of T[TM]) if (t.i === i && !t.hh) { made[TM][t.j] -= t.q * (1 - k); t.q *= k; } rec[TM][i] = hh[TM][i] + use; }
            continue;
          }
          // (P002: of hides under fibres, HDx: what a place's people wore, of hides and of the wool they wore for want of
          // them, is theirs and is what their need is met of; what came for its tanneries and scriptoria beyond what they
          // used is put right, as a mill's or a smokehouse's)
          const HDx = SW.fibres && gi === HD;
          if (rec[gi][i] <= EPS && !(HDx && wornR[i] > EPS)) continue;
          let use = 0, burnt = 0;
          for (const [oi, part, soft] of RP[i].U[gi]) {
            if (!soft) { use += made[oi][i] * part; continue; }
            // (what the work burnt, for what came out of it in the end: where less of that was used than was made,
            // its hands were at less and the charcoal they had went further. phi is put right for it: with all the
            // timber that work wants, nothing stood cold. Two that burn it, a bloomery and a bakery: what the first
            // burnt is gone for the second)
            const m = Math.max(0, made[oi][i]), had = Math.max(0, rec[gi][i] - open[gi][i] - burnt);
            if (m > EPS) phi[oi][i] = had >= m * part ? 1 : soft * m / (m - (1 - soft) * had / part);
            const b = Math.min(had, m * part);
            use += b; burnt += b;
          }
          // (of grain and the catch, what its households took to eat was used, all of it; a mill's or a smokehouse's
          // alone is put right)
          const need = HDx ? use + hh[gi][i] : open[gi][i] + use + (hh[gi] ? hh[gi][i] : 0);
          if (rec[gi][i] > need + EPS) {
            if (hh[gi]) { const mill = rec[gi][i] - hh[gi][i], k = mill > EPS ? use / mill : 0; for (const t of T[gi]) if (t.i === i && !t.hh) { made[gi][t.j] -= t.q * (1 - k); t.q *= k; } }
            else { const k = need / rec[gi][i]; for (const t of T[gi]) if (t.i === i) { made[gi][t.j] -= t.q * (1 - k); t.q *= k; } }
            rec[gi][i] = need;
          }
          open[gi][i] -= HDx ? Math.max(0, Math.min(open[gi][i], hh[gi][i] + wornR[i])) : Math.max(0, Math.min(open[gi][i], rec[gi][i] - use));
        }
        // A craft that was asked, in a place whose hands were all wanted for what is nearer the mine and the field, is
        // asked no more: what it was to make is made elsewhere. (Not one that only waited for what it is made of: that
        // comes another way in the next round.)
        let gaveUp = false;
        const waiting = waits.length ? new Set(waits) : null;
        for (let gi = 0; gi < G; gi++) if (!raw[gi]) for (let j = 0; j < n; j++) if (given[gi][j] > 0.01 && byHands[gi][j] < 0.05 && !(waiting && waiting.has(gi * n + j))) { dead[gi][j] = spent[gi][j] = 1; gaveUp = true; }
        // what was settled stands
        first = false;
        let moved = 0;
        for (let gi = 0; gi < G; gi++) {
          for (const t of T[gi]) {
            if (t.q <= EPS) continue;
            const f = t.f || 0, h = t.hh || 0, key = (((gi * n + t.j) * n + t.i) * 3 + f) * 2 + h, was = sum.get(key);
            if (was) was.q += t.q; else sum.set(key, { gi, j: t.j, i: t.i, q: t.q, d: t.d, f, hh: h });
            if (f) taken[gi][t.j] += t.q;
            moved += t.q;
          }
          for (let j = 0; j < n; j++) {
            const m = Math.max(0, made[gi][j]);
            if (raw[gi]) left[gi][j] = Math.max(0, left[gi][j] - m);
            // (P003: a craft with a refined way at the hands the mix it made of took; its room counted in its own rate's loads)
            // (P005: an armoury that strapped arms, at the hands they and its plain arms took (the work lost for want of fuel at
            // the plain rate); its room in loads at the plain rate; and the hands every armoury was at, kept as work)
            // (P006: of boards, by what came for the craft itself, formFor)
            // (B1's measurements: and what a craft with a way or straps lost for want of fuel at the mix of what it made: before, the
            // lost loads counted at the plain rate, more hands than it had, and a bloomery short of charcoal used its room up early)
            else if (m > EPS) { const w = recipe(gi, j), did = m / (phi[gi][j] || 1), st = !!w.strap && strappedR[j] > EPS, fm = w.way ? formFor(w, gi, j) : 0, hu = w.way ? wayHands(w, m, fm) * (did / m) : st ? strapHands(w, m, strappedR[j] * w.strap.part) * (did / m) : did / w.per; room[gi][j] = Math.max(0, room[gi][j] - (w.way || st ? hu * w.per : did)); hands[j] = Math.max(0, hands[j] - hu); if (shared[gi][j]) pool[j] = Math.max(0, pool[j] - hu); out[gi][j] += m; lost[gi][j] += did - m; if (w.way) { wayMade[gi][j] += Math.min(m, Math.max(0, fm) / w.way.part); work[gi][j] += hu; } if (w.strap) work[gi][j] += hu; }
            // (P004, P005: and the leather that came for its crafts; P006: and the boards that came for its joiners and engine works)
            got[gi][j] += rec[gi][j] + (gi === LT && lcR ? lcR[j] : 0) + (gi === LT && strapR ? strapR[j] : 0) + (gi === BWF && brdR ? BW.reduce((a, g) => a + brdR[g][j], 0) : 0) + (gi === CL && dyR ? dyR[j] : 0);
            // (P006: what an ore yard sorts out besides, gems, and of a Mountain or Infernal people's earth pigments or ochre, as dye:
            // to be had from the next round on, as what the land gives is)
            if (m > EPS && !raw[gi]) { const w = recipe(gi, j); if (w.byp) { const ore = (w.ins.find(([si]) => si === OR) || [0, 1])[1]; for (const [bi, share] of w.byp) { const v = m * ore * share; supply[bi][j] += v; left[bi][j] += v; can[bi][j] = 1; } const pg = P[j].src ? pigmentOf(P[j].src.culture) : 0; if (pg && pigSup) { const v = m * ore * pg; supply[DY][j] += v; left[DY][j] += v; pigSup[j] += v; can[DY][j] = 1; } } }
          }
        }
        // (P004: the clothing its tailors lined, and the leather that came for its crafts, all rounds together; P005: the arms
        // its armoury strapped and the leather that came for their straps)
        for (let j = 0; j < n; j++) { lined[j] += linedR[j]; if (lcGot) lcGot[j] += lcR[j]; if (strapped) { strapped[j] += strappedR[j]; strapGot[j] += strapR[j]; } if (brdGot) for (const g of BW) brdGot[j] += brdR[g][j]; if (dyGot) dyGot[j] += dyR[j]; }
        for (const k of HHK) for (let j = 0; j < n; j++) cooked[k][j] += hh[k][j];
        for (let j = 0; j < n; j++) worn[j] += wornR[j];
        // (by hand: a craft that gave way to the other crafts left to its place is given up once those have used
        // the hands up that they share; while some are left, it is asked again in the next round)
        for (const k of waits) { const j = k % n, gi = (k - j) / n; if (pool[j] < 0.01) { dead[gi][j] = spent[gi][j] = 1; gaveUp = true; } }
        if (moved < 0.01 && !gaveUp) break;
      }
      for (let gi = 0; gi < G; gi++) if (raw[gi]) out[gi].set(supply[gi]);
      // (P006: gems and pigments are counted as sorted out only as far as they were taken: what nobody took stays in the waste rock;
      // what dye fields grew is won, taken or not)
      // (pigOut: of each place, the pigments or ochre taken, which its dye counts besides its fields')
      const pigOut = pigSup ? new Float64Array(n) : null;
      if (pigSup) for (let j = 0; j < n; j++) { out[GM][j] = Math.max(0, supply[GM][j] - left[GM][j]); pigOut[j] = Math.max(0, pigSup[j] - Math.min(pigSup[j], left[DY][j])); out[DY][j] = Math.max(0, supply[DY][j] - pigSup[j] + pigOut[j]); }
      return { out, got, cooked, worn, can, wish, spare, hands, gone, spent, lost, tight, unmet: open, wayMade, work, lined, lcGot, strapped, strapGot, brdGot, dyGot, pigOut, trades: [...sum.values()] };
    };
    // First with what every place could build. Then every place builds for what was asked of it (see plan), and
    // it is reckoned again with what stands: the hands that are in a workshop are not on the land.
    // (SW: with pass2 'could' every place keeps in the second reckoning what it could build, and with man 'tilled'
    // its land gives what the hands not at a craft would till of it, as before there were buildings)
    // (P006, under SW.prepared with the planner: a place that would set an ore yard beside its bloomery, one that builds its
    // crafts for itself and may smelt, or one set by hand that took over such a yard (later), smelts through it in the first
    // reckoning, the two as one craft (compWorks); comp, of each such place, that craft's rate, for plan)
    // (B1's review: a place taken over by hand whose list is still as the takeover made it is in the first reckoning the place that built
    // for itself (p.first, see compute), with the crafts it could take up: so taking it over leaves the first reckoning, from which every
    // place plans, as it was (T047.R02's rule). Its works are its own as reckoned here. Before, the crafts it could take up and had not
    // built were gone from that reckoning: on a map of the checks a village's looms, which took its cloth and wove none for want of wool,
    // no longer did, and the cloth went elsewhere)
    const P1 = P.map(p => (p.first ? Object.assign({}, p.first, { works: p.works, src: p.src }) : p));
    const sorts = SW.prepared && SW.plan && SW.chains && SW.pass2 !== 'could' ? Uint8Array.from(P1, p => (p.set !== 'none' && p.works.iron && refinedOf(p.works.iron) && p.works.prepared && capOf('oreyard', p.cls) > 0 && (p.hand ? (p.later || []).some(r => r.k === 'oreyard') : p.open.includes('iron')) ? 1 : 0)) : null;
    let could;
    if (sorts && sorts.some(x => x)) {
      const RP2 = RP;
      RP = P.map((p, j) => (sorts[j] ? recipes(compWorks(p.works)) : RP2[j]));
      WKP.set(wkOf(PR, IR));
      could = once(P1, null);
      RP = RP2; WKP.set(wkOf(PR, IR));
      could.comp = Float64Array.from(P, (p, j) => (sorts[j] ? compWorks(p.works).iron.per : 0));
    } else could = once(P1, null);
    // (P011.R01: a place whose list is as the takeover made it is planned below as when it built for itself: its open crafts not
    // bound by its hands, within the work its first reckoning gave it. Before, taking over a village that planned an ore yard
    // shrank its bloomery, and a fortress's armoury made more; the trade moved, though B1 meant it to stay as it was)
    for (const p of P) { if (p.first) { p.took = true; p.tookMax = p.first.maxWork; } delete p.first; }
    // (P006, under SW.prepared with the planner: what the smokehouses and dairies are planned by (spoilOf): the catch and milk
    // nobody asked for and the food short at each place, as the first reckoning had them; raised below where a reckoning with the
    // plans shows more (the planned mills and bakeries feed places that ate the catch and milk fresh before: the reading taken,
    // mine), never lowered, so that the plans settle)
    const S2 = SW.prepared && SW.chains && SW.plan && SW.pass2 !== 'could' ? { catch: Float64Array.from(could.spare[FR]), milk: Float64Array.from(could.spare[ML]), food: Float64Array.from(could.unmet[FD]) } : null;
    // (T047.R02: who holds the processors places share, with the planner on: see holders)
    let H = SW.chains && SW.plan && SW.pass2 !== 'could' ? holders(could, P, KD, reach, null, null, S2) : null;
    let X = SW.pass2 === 'could' ? P : P.map((p, j) => plan(p, j, could, P, KD, reach, null, H, undefined, S2)), any = SW.pass2 !== 'could' || SW.man !== 'tilled';
    // (and a place chosen to hold one that cannot man it holds it no more: who holds is decided again and the places plan
    // again, from the same first reckoning, until none falls out; four times at most)
    // (Hc: the holders the plans were made by)
    const cutH = new Map(), fallOut = Hc => { let fresh = false; for (let j = 0; j < n; j++) for (const [raw, form] of [['grain', 'flour']].concat(chainPlan())) { const shop = SHOP_OF[form]; if (Hc[raw][j] === -1 && !P[j].hand && (X[j].unplanned || []).some(u => u[0] === shop && u[1] === 'hands')) { if (!cutH.has(j)) cutH.set(j, new Set()); if (!cutH.get(j).has(shop)) { cutH.get(j).add(shop); fresh = true; } } } return fresh; };
    if (H) for (let k = 0; k < 4 && fallOut(H); k++) { H = holders(could, P, KD, reach, null, cutH, S2); X = P.map((p, j) => plan(p, j, could, P, KD, reach, null, H, undefined, S2)); }
    if (SW.man === 'tilled') X = X.map((x, j) => {
      const busy = P[j].maxWork - could.hands[j], f = P[j].pop > 0 && busy > 0.01 ? Math.max(0.15, 1 - busy / P[j].pop) : 1, prim = {}, primBy = {};
      if (f < 1) any = true;
      for (const g in P[j].prim) prim[g] = P[j].prim[g] * f;
      for (const a in P[j].primBy) { primBy[a] = {}; for (const g in P[j].primBy[a]) primBy[a][g] = P[j].primBy[a][g] * f; }
      return Object.assign({}, x, { prim, primBy });
    });
    let res = any ? once(X, could.gone) : could;
    // (T047.R01: a sawmill or a mason's yard a place planned that still stood idle, making less than half of what it holds,
    // while its place went short of the good it was for, is not planned, and the trade is reckoned once more: others took its
    // raw stuff as it is before it asked for it. T047.R02: who holds the processors is decided again without those, and every
    // place plans anew; and once more where a place that holds one only from that plan on stands idle too. Twice at most:
    // what the places then do stands)
    // (P003, under SW.weave: four times at most, as the holders are decided again above. A spinning house given up leaves
    // those who left theirs to it to plan their own, by the same wool, and one of them may stand idle too: on the duchy a
    // harbour's spun nothing, and on the coast a city's under half, both planned only in the last of two)
    if (SW.chains && SW.plan && SW.pass2 !== 'could' && SW.man !== 'tilled') {
      const idle = new Map(), came2 = new Float64Array(n);
      // (P006: four times at most under SW.prepared too, as smokehouses and dairies are planned by what a reckoning with the plans
      // shows, see S2)
      const fitsNow = () => { if (!S2) return ''; let s = ''; for (let j = 0; j < n; j++) for (const [raw, form] of chainPlan()) if (SPOIL_FORMS.includes(form)) s += !P[j].hand && P[j].set !== 'none' && bigPlace(P[j]) && P[j].works[form] && spoilOf(P[j], j, raw, form, could, P, KD, reach, S2).fits ? '1' : '0'; return s; };
      for (let pass = 0; pass < (SW.weave || SW.prepared ? 4 : 2); pass++) {
        let fresh = false;
        // (and a place refused a tavern for want of processed food that this reckoning shows receiving INN.fed times its board
        // builds it, the plans made again: its bread, provisions or cheese come from a neighbour's planned processor, which
        // the first reckoning has not)
        if (SW.home) for (let j = 0; j < n; j++) if (X[j].inn === 'processed' && X[j].innLv > 0 && !(came2[j] > 0)) { const got = res.got[BR][j] + res.got[PV][j] + res.got[CH][j]; if (got >= INN.fed * INN.board[X[j].innLv - 1]) { came2[j] = got; fresh = true; } }
        // (P006: the catch and milk unsold and the food short as this reckoning has them, where more than so far: a bigger place that
        // would now plan a smokehouse or a dairy it would not before plans again)
        if (S2) { const was = fitsNow(); for (let m = 0; m < n; m++) { S2.catch[m] = Math.max(S2.catch[m], res.spare[FR][m]); S2.milk[m] = Math.max(S2.milk[m], res.spare[ML][m]); S2.food[m] = Math.max(S2.food[m], res.unmet[FD][m]); } if (fitsNow() !== was) fresh = true; }
        for (let j = 0; j < n; j++) for (const [raw, form] of chainPlan()) {
          const shop = SHOP_OF[form], w = P[j].works && P[j].works[form], mine = X[j].rows.filter(r => r.auto && r.k === shop);
          if (!w || !mine.length) continue;
          const holds = mine.reduce((a, r) => a + r.n * r.does * r.staffed, 0) * w.per, fi = SO.indexOf(form), ri = SO.indexOf(raw);
          // (P003: a spinning house's yarn is for its looms: it went short where they wove less than in the first reckoning, by
          // more than 0.05 of that. It asks for its wool after the looms that weave wool as it is, as a sawmill asks for its
          // timber after those who use it as it is; its looms, sized for its yarn, cannot weave as much of wool)
          // (P004: a tailor's shop clothes the places around it: it went short where they did, see sewOf)
          const near = m => KD[m * n + j] <= reach[CT] || KD[j * n + m] <= reach[CT], around = form === 'clothing' ? X.reduce((a, x, m) => (m === j || near(m) ? [a[0] + res.unmet[CT][m], a[1] + ((x.need && x.need.cloth) || 0)] : a), [0, 0]) : null;
          // (P005: a tannery tans for the places around it: it went short where leather was still wanted within its reach, by
          // more than 0.05 of what it holds)
          const tanned = form === 'leather' ? (() => { const wl = leatherWanted(res, P); let wnt = 0; for (let m = 0; m < n; m++) if (KD[j * n + m] <= reach[LT]) wnt += wl[m]; return wnt > 0.05 * holds + 1e-9; })() : null;
          // (P006: a smokehouse or a dairy that stands idle is given up whether food is still short around it or not: short, its catch
          // or milk went elsewhere; met, nobody wants what it makes. B1's measurements: two maps planned dairies that made nothing,
          // their food met, which the rule of the other processors (given up only where the good they are for fell short) kept)
          const fed = SW.prepared && SPOIL_FORMS.includes(form) ? true : null;
          const short = tanned != null ? tanned : fed != null ? fed : form === 'yarn' ? res.out[CT][j] + res.lost[CT][j] < 0.95 * (could.out[CT][j] + could.lost[CT][j]) : around ? around[0] > 0.05 * around[1] + 1e-9 : res.unmet[ri][j] > 0.05 * (X[j].need[raw] || 0) + 1e-9;
          if (res.out[fi][j] < 0.5 * holds && short) { if (!idle.has(j)) idle.set(j, new Set()); if (!idle.get(j).has(shop)) { idle.get(j).add(shop); fresh = true; } }
          // (B1's measurements: and of a smokehouse or a dairy, the places within its catch's or milk's reach too, as holding one
          // there would stand idle alike: the region's catch or milk and its hunger are what they were. Else the next place held one
          // there, which stood idle in its turn, till the passes ran out)
          if (fed && res.out[fi][j] < 0.5 * holds) for (let m = 0; m < n; m++) if (m !== j && (KD[m * n + j] <= reach[ri] || KD[j * n + m] <= reach[ri])) { if (!idle.has(m)) idle.set(m, new Set()); if (!idle.get(m).has(shop)) { idle.get(m).add(shop); fresh = true; } }
        }
        if (!fresh) break;
        let H2 = holders(could, P, KD, reach, idle, cutH, S2); X = P.map((p, j) => plan(p, j, could, P, KD, reach, idle.get(j) || null, H2, came2[j], S2));
        // (B1's review, under SW.prepared: and here too a place chosen to hold one that cannot man it holds it no more, as above: a
        // smokehouse's or a dairy's holder first chosen in a pass (S2) that could not man it left its region with none)
        if (SW.prepared) for (let k = 0; k < 4 && fallOut(H2); k++) { H2 = holders(could, P, KD, reach, idle, cutH, S2); X = P.map((p, j) => plan(p, j, could, P, KD, reach, idle.get(j) || null, H2, came2[j], S2)); }
        res = once(X, could.gone);
      }
    }
    res.plans = X; res.could = could;
    res.KD = KD; // (how far each way counted: compute asks it, of those who go short)
    return res;
  }

  // ----- all of it, for a map -----
  // env: what network() takes, with for every place also { id, name, cls, stage, capital, living, level, nation,
  // does, land, apt, want (see profile), lands (all the app knows of its land: handed on as it is), pri (0, or how
  // much sooner than others its nation supplies it), shield (0-1: how well it is guarded against those who take by
  // force), water (false: no fresh water within its reach, so its kitchens need a well; T012) }, haul: how dear carriage is (1: as usual; 2: everything can go half as far), and ties(a, b): what the
  // nation a is to the nation b for goods that would go from a to b (see solve; nothing: they trade as strangers
  // do, each supplying its own first).
  // Returns { nodes (one for every place, in their order), byId, trades ({ g, from, to, q, d, f: 0, or how it was
  // taken by force: 1 plunder, 2 tribute }), nations (what each makes, needs, got, buys from and sells to which
  // other, and takes from and loses to which by force), roads (by id: the load and the worth of what goes
  // over each, and the size that suits it), edges (the net's, each with what goes over it), world, net, haul }.
  // A node says of its place: pop; cut (no road, trail or footpath leads to it, and it has no harbour); lives (what
  // it lives on, the most first); idle (the hands it has for crafts that nothing was asked of); out (what it makes
  // of each good), own
  // (what of that it uses itself), left (what it found no taker for); wants and got (what it needs, its crafts'
  // needs with its own, and what of that came); from and to (who it has it from and sends it to: [{ i, q, d }]);
  // lack (what it goes short of: { q, why: 'none' — nobody within reach makes it — or 'short', near, far });
  // wish and spare (what it would have taken, and what nobody asked it for, had every craft got all it asked for);
  // work (its crafts at work: { name, heads, out }); hungry, short and unbuilt (how badly off it is, 0 to 1).
  function compute(env) {
    recipeEra++;
    const haul = Math.max(0.25, Math.min(4, env.haul || 1)), cities = env.cities, n = cities.length;
    // (and how its own gate, fighting works and lookout guard it: T025)
    // (B1's review: first, of a place taken over by hand whose list is still as the takeover made it (took, see js/app.js), the place as
    // it built for itself, for the first reckoning: see solve)
    // (P011.R01: only while its list is read: q.hand, false while it keeps to itself. Before, a place taken over and then set to keep
    // to itself was reckoned as trading in the first reckoning, and every place planned from that)
    const P = cities.map(c0 => { const c = plainDoes(c0), q = profile(c); if (q.hand && typeof c.took === 'string' && c.took === listMark(c.buildings)) q.first = profile(Object.assign({}, c, { buildings: null, living: 'auto', took: null })); return Object.assign(q, { id: c.id, name: c.name, cls: c.cls, stage: c.stage, x: c.x, y: c.y, nation: c.nation == null ? 0 : c.nation, capital: !!c.capital,
      lands: c.lands || null, pri: c.pri || 0, port: c.port || 0, guard: guardOf(q.rows), freight: freightOf(q.rows), shield: Math.max(0, Math.min(1, (c.shield || 0) + guardOf(q.rows))) }); });
    const net = network(env), S = solve(P, net, haul, env.ties || null), G = SO.length;
    const GRi = SO.indexOf('grain'), FLi = SO.indexOf('flour'), FDi = SO.indexOf('food'), BRi = SO.indexOf('bread'), FRi = SO.indexOf('catch'), PVi = SO.indexOf('provisions'), MLi = SO.indexOf('milk'), CHi = SO.indexOf('cheese'), TMi = SO.indexOf('timber'), BDi = SO.indexOf('boards'), STi = SO.indexOf('stone'), BKi = SO.indexOf('blocks'), ORi = SO.indexOf('ore'), PRi = SO.indexOf('prepared'), WLi = SO.indexOf('wool'), YNi = SO.indexOf('yarn'), CTi = SO.indexOf('cloth'), CLi = SO.indexOf('clothing'), LTi = SO.indexOf('leather'), WRi = SO.indexOf('wares'), MDi = SO.indexOf('mended'), RFi = SO.indexOf('refitted'), MSi = SO.indexOf('manuscripts'), WWi = SO.indexOf('woodwork'), SVi = SO.indexOf('serviced'), ENi = SO.indexOf('engines'), HDi = SO.indexOf('hides');
    // (P006: and the fine wares made three more ways, gems and dye)
    const PTi = SO.indexOf('pottery'), JWi = SO.indexOf('jewellery'), FCi = SO.indexOf('fineclothing'), GMi = SO.indexOf('gems'), DYi = SO.indexOf('dyestuff');
    // (T020: of wool and hides that went to a place's spinning houses and tanneries, which was hides: by what each of them
    // used of it there. Told so on the road, a trade split in two where a place has both)
    // (and since T023 a scriptorium's parchment is hides too; leatherShare: a tannery's part of them)
    const woolUse = i => { const w = P[i].works; return { y: (w.yarn ? w.yarn.in.wool : 0) * S.out[YNi][i], l: (w.leather ? w.leather.in.wool : 0) * S.out[LTi][i], m: (w.manuscripts ? w.manuscripts.in.wool : 0) * S.out[MSi][i] }; };
    // (P002: under fibres no wool goes to a tannery or a scriptorium, and hides are their own good: hideShare, of the hides a
    // place's crafts took, its tannery's part)
    const tanShare = i => { if (SW.fibres) return 0; const u = woolUse(i), all = u.y + u.l + u.m; return all > EPS ? (u.l + u.m) / all : S.out[LTi][i] + S.out[MSi][i] > EPS ? 1 : 0; };
    const leatherShare = i => { if (SW.fibres) return 0; const u = woolUse(i), all = u.y + u.l + u.m; return all > EPS ? u.l / all : S.out[LTi][i] > EPS ? 1 : 0; };
    const hideShare = i => { const w = P[i].works, l = (w.leather && w.leather.in.hides || 0) * S.out[LTi][i], m = (w.manuscripts && w.manuscripts.in.hides || 0) * S.out[MSi][i]; return l + m > EPS ? l / (l + m) : S.out[LTi][i] > EPS ? 1 : 0; };
    const blank = () => ({});
    // (every place as it built: see plan. What it could have at its crafts stays as it was reckoned first: cap,
    // maxWork, most. built: the work its workshops do; idle: the hands it could still put to a craft; free: those
    // without work.)
    // (what a place wins, as the eleven goods count it: the grain its fields win is food, as when it is cooked whole.
    // primBy keeps the grain under its own name, for the buildings that win it: T013)
    const asFood = w => { if (!(w.grain > 0) && !(w.catch > 0) && !(w.milk > 0)) return w; const o = Object.assign({}, w); for (const g of ['grain', 'catch', 'milk']) if (o[g] > 0) { o.food = (o.food || 0) + o[g]; delete o[g]; } return o; };
    P.forEach((p, i) => {
      const q = S.plans[i];
      Object.assign(p, { i, rows: q.rows, planned: q.planned || [], unplanned: q.unplanned || [], pop: q.pop, prim: asFood(q.prim), primBy: q.primBy, does: q.does, need: q.need, built: q.cap, room2: q.maxWork, free: q.left != null ? q.left : p.left, inn: q.inn || null,
        out: blank(), own: blank(), left: blank(), wants: blank(), got: blank(), use: blank(), from: blank(), to: blank(), lack: blank(), work: blank(), wish: blank(), spare: blank(), lives: [] });
    });
    // (what is wrong with the recipes the places work, if anything: reported, never solved round: ticket T011)
    const seenWorks = new Set(), problems = [];
    for (const p of P) if (!seenWorks.has(p.works)) { seenWorks.add(p.works); for (const b of checkRecipes(Object.values(recipesOf(p.works)))) if (!problems.includes(b)) problems.push(b); }
    const sent = SO.map(() => new Float64Array(n));
    // (T013: a load goes by what it is used as. Grain its households cook whole is food from the field on, and so is
    // bread; grain for a mill is grain, flour is flour. hhSent, millSent: of each place's grain, what went to be cooked
    // whole and what went to a mill, its own among them. Loads of one good between the same two places, of whatever
    // that was settled under, are one trade.)
    // (and timber: what goes to a sawmill is logs; boards are timber: T016)
    const label = t => (t.gi === GRi || t.gi === FRi || t.gi === MLi ? (t.hh ? 'food' : SO[t.gi]) : t.gi === TMi ? (t.hh ? 'timber' : 'logs') : t.gi === STi ? (t.hh ? 'stone' : 'rough') : t.gi === ORi ? (t.hh ? 'ore' : 'unsorted') : t.gi === WLi ? (t.hh ? 'wool' : t.lab || 'fleece') : t.gi === CTi ? (t.hh ? 'cloth' : 'bolts') : GOODS[SO[t.gi]].as || SO[t.gi]);
    const hhSent = { [GRi]: new Float64Array(n), [FRi]: new Float64Array(n), [MLi]: new Float64Array(n), [TMi]: new Float64Array(n), [STi]: new Float64Array(n), [ORi]: new Float64Array(n), [WLi]: new Float64Array(n), [HDi]: new Float64Array(n), [CTi]: new Float64Array(n) }, millSent = { [GRi]: new Float64Array(n), [FRi]: new Float64Array(n), [MLi]: new Float64Array(n), [TMi]: new Float64Array(n), [STi]: new Float64Array(n), [ORi]: new Float64Array(n), [WLi]: new Float64Array(n), [HDi]: new Float64Array(n), [CTi]: new Float64Array(n) }, hidesSent = new Float64Array(n), trades = [], byKey = new Map();
    const pieces = [];
    // (P007, under SW.accounts (accountsOn): of each good, what each place used of its own making: its sent less this is what went away)
    const ownG = accountsOn() ? SO.map(() => new Float64Array(n)) : null;
    // (and by form, at each place: the good, with ':hh' where the trade gave it at another good's turn (HHX: the goods the trade
    // gives either way): to households as food, and the raw good at its refined form's turn (raw wool for looms, timber to burn);
    // without, at its own turn, to its processor and to any craft that takes it so (a mushroom bakery's grain). What came of its
    // own making and what was brought, from whom (formIn), and of its making what it kept and what went away, to whom (formOut).
    // The report names those places through its references; no account holds them)
    const HHX = new Set([GRi, FRi, MLi, TMi, STi, ORi, WLi, HDi, CTi]);
    if (ownG) for (const p of P) { p.formIn = {}; p.formOut = {}; }
    for (const t of S.trades) {
      if (ownG && t.j === t.i) ownG[t.gi][t.j] += t.q;
      if (t.gi !== WLi || t.hh) { pieces.push(t); continue; }
      const s = tanShare(t.i);
      if (s < 1) pieces.push(Object.assign({}, t, { q: t.q * (1 - s), lab: 'fleece' }));
      if (s > 0) { pieces.push(Object.assign({}, t, { q: t.q * s, lab: 'hides' })); hidesSent[t.j] += t.q * s; }
    }
    for (const t of pieces) {
      const g = label(t);
      sent[t.gi][t.j] += t.q;
      if (t.gi === GRi || t.gi === FRi || t.gi === MLi || t.gi === TMi || t.gi === STi || t.gi === ORi || t.gi === WLi || t.gi === HDi || t.gi === CTi) (t.hh ? hhSent : millSent)[t.gi][t.j] += t.q;
      if (ownG) {
        const fk = (t.lab === 'hides' ? 'hides' : SO[t.gi]) + (HHX.has(t.gi) && t.hh ? ':hh' : ''), A = P[t.i].formIn[fk] || (P[t.i].formIn[fk] = { own: 0, brought: 0, from: [] }), B = P[t.j].formOut[fk] || (P[t.j].formOut[fk] = { own: 0, away: 0, to: [] });
        if (t.j === t.i) { A.own += t.q; B.own += t.q; }
        else { A.brought += t.q; B.away += t.q; const a = A.from.find(e => e.i === t.j), b = B.to.find(e => e.i === t.i); if (a) a.q += t.q; else A.from.push({ i: t.j, q: t.q }); if (b) b.q += t.q; else B.to.push({ i: t.i, q: t.q }); }
      }
      if (t.j === t.i) { P[t.i].own[g] = (P[t.i].own[g] || 0) + t.q; continue; }
      const key = g + ':' + t.j + ':' + t.i + ':' + (t.f || 0), was = byKey.get(key);
      if (was) { was.q += t.q; was.a.q += t.q; was.b.q += t.q; continue; }
      const a = { i: t.j, q: t.q, d: t.d, f: t.f || 0 }, b = { i: t.i, q: t.q, d: t.d, f: t.f || 0 }, tr = { g, from: t.j, to: t.i, q: t.q, d: t.d, f: t.f || 0 };
      (P[t.i].from[g] || (P[t.i].from[g] = [])).push(a);
      (P[t.j].to[g] || (P[t.j].to[g] = [])).push(b);
      trades.push(tr);
      byKey.set(key, Object.assign(tr, { a, b }));
    }
    for (const t of trades) { delete t.a; delete t.b; }
    const world = { made: {}, need: {}, got: {}, moved: {}, abroad: {}, forced: {}, drift: {} };
    // (drift: what the second reckoning left unmet of a made good that the first, with what every place could
    // build, had met: how far what was built falls short of what was promised)
    if (S.could !== S) for (let gi = 0; gi < G; gi++) if (!GOODS[SO[gi]].raw) { let d = 0; for (let i = 0; i < n; i++) d += Math.max(0, S.unmet[gi][i] - S.could.unmet[gi][i]); if (d > 0.005) world.drift[GOODS[SO[gi]].as || SO[gi]] = (world.drift[GOODS[SO[gi]].as || SO[gi]] || 0) + d; }
    const nations = new Map(), nat = id => { if (!nations.has(id)) nations.set(id, { made: {}, need: {}, got: {}, buys: {}, sells: {}, takes: {}, loses: {} }); return nations.get(id); };
    const add = (o, g, q) => { o[g] = (o[g] || 0) + q; };
    P.forEach((p, i) => {
      const N = nat(p.nation);
      p.cut = !!net.cut[i];
      // (T013: food is all that is eaten as food: what was won as food, the grain not milled (cooked whole wherever
      // it went, or found no taker) and bread; its need is met by all of them (got), and its left over is the food
      // and the grain that found no taker. Grain is the grain that went to a mill, and what mills need of it; flour
      // as any good. Bread has no figures of its own: it is food)
      const RC = recipesOf(p.works);
      const of = (g, A) => (g === 'food' ? A[FDi][i] + A[BRi][i] : A[SO.indexOf(g)][i]);
      // (P007, under SW.accounts: of each craft, each good it took, its lining, its straps and the fuel it burnt, as the account of
      // each good below charges them: K, by the good the craft makes)
      const K = accountsOn() ? {} : null, kOf = g => K[g] || (K[g] = { ins: {}, fuel: {} });
      // (P002: under fibres hides are a good, with figures of their own, and no part of wool)
      for (const g of order().concat(parts())) {
        const gi = SO.indexOf(g === 'logs' ? 'timber' : g === 'rough' ? 'stone' : g === 'unsorted' ? 'ore' : g === 'fleece' || (g === 'hides' && !SW.fibres) ? 'wool' : g === 'bolts' ? 'cloth' : g), raw = GOODS[g].raw && !GOODS[g].part;
        const made = g === 'food' ? S.out[FDi][i] + (S.out[GRi][i] - millSent[GRi][i]) + (S.out[FRi][i] - millSent[FRi][i]) + (S.out[MLi][i] - millSent[MLi][i]) + S.out[BRi][i] + S.out[PVi][i] + S.out[CHi][i] : g === 'fleece' ? millSent[WLi][i] - hidesSent[i] : g === 'hides' ? (SW.fibres ? S.out[HDi][i] : hidesSent[i]) : g === 'grain' || g === 'catch' || g === 'milk' || g === 'logs' || g === 'rough' || g === 'unsorted' || g === 'bolts' ? millSent[gi][i] : g === 'timber' ? S.out[TMi][i] - millSent[TMi][i] + S.out[BDi][i] : g === 'stone' ? S.out[STi][i] - millSent[STi][i] + S.out[BKi][i] : g === 'ore' ? S.out[ORi][i] - millSent[ORi][i] + S.out[PRi][i] : g === 'wool' ? S.out[WLi][i] - millSent[WLi][i] + S.out[YNi][i] : g === 'cloth' ? S.out[CTi][i] - millSent[CTi][i] + S.out[CLi][i] : g === 'wares' ? S.out[WRi][i] + S.out[LTi][i] + S.out[MSi][i] + S.out[WWi][i] + (SW.prepared ? S.out[PTi][i] + S.out[JWi][i] + S.out[FCi][i] : 0) : S.out[gi][i];
        if (made > EPS) { p.out[g] = made; add(world.made, g, made); add(N.made, g, made); }
        // (what found no taker, of what is won from the land: for food, of the food and the grain it won)
        const won = g === 'food' ? S.out[FDi][i] + S.out[GRi][i] + S.out[FRi][i] + S.out[MLi][i] : g === 'timber' ? S.out[TMi][i] : g === 'stone' ? S.out[STi][i] : g === 'ore' ? S.out[ORi][i] : g === 'wool' ? S.out[WLi][i] : made, gone = g === 'food' ? sent[FDi][i] + sent[GRi][i] + sent[FRi][i] + sent[MLi][i] : sent[gi][i];
        if (raw && won - gone > 0.02 + won * 0.01) p.left[g] = won - gone;
        // what it needs: for itself, and for what its crafts made, as their recipes say it; and the account of it by
        // kind (use, ticket T011): its people's support (what its hands eat, wear and wear out), the keep of its
        // buildings, the process inputs of its crafts and the fuel their work burnt
        // (of tools, what its repair shop mended is need of new tools no more: T021)
        // (and of arms, what its garrison's repair shop refitted: T022)
        let wants = Math.max(0, (p.need[g] || 0) - (g === 'tools' ? S.got[MDi][i] : g === 'arms' ? S.got[RFi][i] : g === 'engines' ? S.got[SVi][i] : 0));
        // (P002: under fibres hides by the people's want of wool and hides)
        // (P004: of cloth, as its people dress)
        const tents = g === 'cloth' ? campTents(p.src, p.L, p.rows, p.cls) : 0, head = tents > 0 ? tents + (p.L.needs.cloth - tents) * dressNeed(p.src) : ((p.L && p.L.needs[g]) || 0) * (g === 'cloth' ? dressNeed(p.src) : 1), fw = p.src && p.src.want ? (p.src.want[g] > 0 ? p.src.want[g] : SW.fibres && g === 'hides' && p.src.want.wool > 0 ? p.src.want.wool : 1) : 1;
        const people = Math.min(wants, p.pop * head * fw), use = { people, keep: wants - people, inputs: 0, fuel: 0 };
        // (what came of it: of food, as bread and as grain its households cooked whole too; of grain, what came for
        // its mills)
        const came = g === 'food' ? S.got[FDi][i] + S.got[BRi][i] + S.got[PVi][i] + S.got[CHi][i] + S.cooked[GRi][i] * homeGrain() + S.cooked[FRi][i] + S.cooked[MLi][i] : g === 'fleece' ? (S.got[WLi][i] - S.cooked[WLi][i]) * (1 - tanShare(i)) : g === 'hides' ? (SW.fibres ? S.got[HDi][i] + S.worn[i] : (S.got[WLi][i] - S.cooked[WLi][i]) * tanShare(i)) : g === 'grain' || g === 'catch' || g === 'milk' || g === 'logs' || g === 'rough' || g === 'unsorted' || g === 'bolts' ? S.got[gi][i] - S.cooked[gi][i] : g === 'timber' ? S.cooked[TMi][i] + S.got[BDi][i] : g === 'stone' ? S.cooked[STi][i] + S.got[BKi][i] : g === 'ore' ? S.cooked[ORi][i] + S.got[PRi][i] : g === 'wool' ? S.cooked[WLi][i] + S.got[YNi][i] - (SW.fibres ? S.worn[i] : 0) : g === 'cloth' ? S.cooked[CTi][i] + S.got[CLi][i] : g === 'wares' ? S.got[WRi][i] + S.got[LTi][i] + S.got[MSi][i] + S.got[WWi][i] + (SW.prepared ? S.got[PTi][i] + S.got[JWi][i] + S.got[FCi][i] : 0) : S.got[gi][i];
        for (let oi = 0; oi < G; oi++) {
          const rc = RC[SO[oi]];
          if (!rc) continue;
          // (a sawmill's timber is logs: T016)
          // (P003: of a craft with a refined way, what it took of the raw good and of its form, each at its part)
          // (P006: a bloomery's sorted ore too, by its own switch)
          const yw = refinedOf(p.works[rc.good]);
          // (P004: and of a tailor that lines its clothing, the cloth its lining spared, and the lining it used)
          const ln = SW.tailor && p.works[rc.good] && p.works[rc.good].lining;
          if (ln && (GOODS[ln.good].as || ln.good) === g && S.lined[i] > EPS) { const q = S.lined[i] * ln.part; wants += q; use.inputs += q; if (K) kOf(rc.good).lining = { good: ln.good, q, lined: S.lined[i], label: g }; }
          // (P005: and of an armoury that straps its arms, the leather it strapped them with)
          const sp = SW.fittings && p.works[rc.good] && p.works[rc.good].straps;
          if (sp && (GOODS[sp.good].as || sp.good) === g && S.strapped && S.strapped[i] > EPS) { const q = S.strapped[i] * sp.part; wants += q; use.inputs += q; if (K) kOf(rc.good).straps = { good: sp.good, q, strapped: S.strapped[i], label: g }; }
          for (const [s, part] of rc.inputs) if (((s === 'timber' && rc.good === 'boards' ? 'logs' : s === 'stone' && rc.good === 'blocks' ? 'rough' : s === 'ore' && rc.good === 'prepared' ? 'unsorted' : s === 'wool' && rc.good === 'yarn' ? 'fleece' : s === 'wool' && (rc.good === 'leather' || rc.good === 'manuscripts') ? 'hides' : s === 'cloth' && rc.good === 'clothing' ? 'bolts' : s) === g || (SW.prepared && s === 'clothing' && g === 'cloth')) && S.out[oi][i] > EPS) { const q = yw && RAW_OF_FORM[yw.from] === s ? S.wayMade[oi][i] * yw.part + (S.out[oi][i] - S.wayMade[oi][i]) * part : S.out[oi][i] * part - (ln && s === 'cloth' ? S.lined[i] * ln.save : 0); wants += q; use.inputs += q;
            // (P007: the same, by the craft: the refined form and the raw good apart where it has a refined way)
            if (K) { const k = kOf(rc.good); if (yw && RAW_OF_FORM[yw.from] === s) { const fr = S.wayMade[oi][i] * yw.part, ra = (S.out[oi][i] - S.wayMade[oi][i]) * part; if (fr > 0) k.ins[yw.from] = { q: fr, way: 'refined', of: s, label: g }; if (ra > 0 || !(fr > 0)) k.ins[s] = { q: ra, way: 'raw', label: g }; } else k.ins[s] = { q, label: g }; } }
          // (and what the work burnt, or should have: the timber of its charcoal pit, of its bakery's oven)
          // (P006: a bloomery that smelt sorted ore at the fuel of its mix, what it lost for want of charcoal at the same)
          if (SW.fuel) for (const [s, part] of rc.fuel) if (s === g && S.out[oi][i] + S.lost[oi][i] > EPS) { const fy = yw && yw.fuel && yw.fuel[s] != null && S.out[oi][i] > EPS ? yw.fuel[s] : null, pe = fy != null ? (S.wayMade[oi][i] * fy + (S.out[oi][i] - S.wayMade[oi][i]) * part) / S.out[oi][i] : part, q = (S.out[oi][i] + S.lost[oi][i]) * pe, F = p.fuel || (p.fuel = {}), was = F[g] ? F[g].want : 0; wants += q; use.fuel += q; F[g] = { want: was + q, got: Math.max(0, Math.min(was + q, came - (p.need[g] || 0))) }; if (K) kOf(rc.good).fuel[s] = { want: q, rate: pe }; }
        }
        // (what it had to burn of it is what came less what its people need of it and what its works are made of. P002 found
        // a city whose engine works took, as their timber, what its smithy's account counted as fuel: its smithy, short of
        // fuel, burnt what was left, and the account now says so. Where nothing went short this is what it said before)
        if (SW.fuel && p.fuel && p.fuel[g] && use.inputs > EPS) p.fuel[g].got = Math.max(0, Math.min(p.fuel[g].want, came - (p.need[g] || 0) - use.inputs));
        // (P011.R01, with the switch repairs: never less than nothing. The rounds' sums left a tool 'had' of -2e-16 on the islands of
        // 21, shown as '-0')
        const got = SW.repairs ? Math.max(0, Math.min(wants, came)) : Math.min(wants, came);
        if (wants > EPS) { p.wants[g] = wants; p.got[g] = got; p.use[g] = use; add(world.need, g, wants); add(world.got, g, got); add(N.need, g, wants); add(N.got, g, got); }
        if (wants - got > 0.03 + wants * 0.02) {
          // who could have supplied it: the nearest that makes it at all, of those it trades with, and as far as
          // the way to it counts between their two nations
          let near = -1, nd = Infinity;
          const can = j => (g === 'food' ? S.can[FDi][j] || S.can[GRi][j] || S.can[FRi][j] || S.can[MLi][j] || S.can[BRi][j] || S.can[PVi][j] || S.can[CHi][j] : g === 'timber' ? S.can[TMi][j] || S.can[BDi][j] : g === 'stone' ? S.can[STi][j] || S.can[BKi][j] : g === 'ore' ? S.can[ORi][j] || S.can[PRi][j] : g === 'wool' ? S.can[WLi][j] || S.can[YNi][j] : g === 'cloth' ? S.can[CTi][j] || S.can[CLi][j] : g === 'wares' ? S.can[WRi][j] || S.can[LTi][j] || S.can[MSi][j] || S.can[WWi][j] || (SW.prepared && (S.can[PTi][j] || S.can[JWi][j] || S.can[FCi][j])) : S.can[gi][j]);
          for (let j = 0; j < n; j++) if (j !== i && can(j) && S.KD[j * n + i] < nd) { nd = S.KD[j * n + i]; near = j; }
          const reach = GOODS[g].reach / haul;
          p.lack[g] = { q: wants - got, why: p.cut ? 'cut' : nd <= reach ? 'short' : 'none', near: nd < Infinity ? near : -1, far: nd < Infinity ? nd / reach : 0 };
        }
        if (g !== 'logs' && g !== 'rough' && g !== 'unsorted' && g !== 'fleece' && g !== 'bolts' && (g !== 'hides' || SW.fibres) && S.wish[gi][i] > 0.05) p.wish[g] = S.wish[gi][i];
        // (what nobody asked of what it wins: of food, the grain too)
        const spare = g === 'food' ? S.spare[FDi][i] + S.spare[GRi][i] + S.spare[FRi][i] + S.spare[MLi][i] : g === 'logs' || g === 'rough' || g === 'unsorted' || g === 'fleece' || g === 'bolts' || (g === 'hides' && !SW.fibres) ? 0 : S.spare[gi][i];
        if (raw && spare > 0.05) p.spare[g] = spare;
      }
      for (let gi = 0; gi < G; gi++) {
        const g = SO[gi], w = p.works[g], made = S.out[gi][i];
        // (P003: of a craft with a refined way, its hands as the solver had them, at the rates of what it made of)
        // (P005: an armoury that strapped arms, at the hands the solver kept)
        if (w && made > EPS && !GOODS[g].raw) p.work[g] = { name: w.name, heads: refinedOf(w) || (SW.fittings && w.straps && S.strapped && S.strapped[i] > EPS) ? S.work[gi][i] : (made + S.lost[gi][i]) / w.per, out: made, lost: S.lost[gi][i] };
      }
      // (P007, under SW.accounts: the account of each craft at the place, by the good it makes (p.crafts): what it made and lost, its
      // hands, each good it took as the trade charged it (the refined form and the raw good apart: way), its lining and its straps,
      // the fuel its work would burn (want) and burnt (by the cards' rule, burnt), what it made each way where it has a refined way
      // (byWay, way), a people's own way (folkway), T030's method and a people's dress; and of what it made, what the place kept,
      // what went away and what found no taker. An ore yard's gems and earth pigments with it. And of each good won from the land or
      // had (p.flows): what was won, used as it is and sent to processors (its own and others'), kept, sent away, unsold, and what
      // came of it as it is and for processors. Bookkeeping only: no figure of the trade changes; no place is named)
      if (K) {
        p.crafts = {};
        for (let gi = 0; gi < G; gi++) {
          const g = SO[gi], w = p.works[g], made = S.out[gi][i], lost = S.lost[gi][i];
          if (!w || GOODS[g].raw || !(made > EPS || lost > EPS)) continue;
          const k = K[g] || { ins: {}, fuel: {} }, pw = p.work[g], lc = pw && pw.out > 0 && lost >= 0.05 ? lost : 0, y = refinedOf(w);
          const c = { made, lost, hands: pw ? pw.heads : 0, ins: [], fuel: [], kept: ownG[gi][i], away: Math.max(0, sent[gi][i] - ownG[gi][i]), unsold: Math.max(0, made - sent[gi][i]) };
          // (charged: the good of the place's needs the trade charged it to, as p.use has it: logs for a sawmill's timber, fleece for
          // a spinning house's wool, cloth for a dye works' clothing)
          for (const s in k.ins) c.ins.push(Object.assign({ good: s, loads: k.ins[s].q, charged: k.ins[s].label }, k.ins[s].way ? { way: k.ins[s].way } : null));
          if (k.lining) c.lining = { good: k.lining.good, loads: k.lining.q, lined: k.lining.lined, charged: k.lining.label };
          if (k.straps) c.straps = { good: k.straps.good, loads: k.straps.q, strapped: k.straps.strapped, charged: k.straps.label };
          for (const s in k.fuel) c.fuel.push({ good: s, want: k.fuel[s].want, burnt: burnt(made, lc, k.fuel[s].rate), rate: k.fuel[s].rate });
          if (y) { const fy = Math.min(made, S.wayMade[gi][i]), fr = made - fy; c.byWay = { refined: fy, raw: fr }; c.way = fy > EPS ? (fr > EPS ? 'both' : 'refined') : fr > EPS ? 'raw' : null; }
          if (w.folkway) c.folkway = w.folkway;
          if (w.way) c.method = w.way;
          if (w.dress) c.dress = w.dress;
          p.crafts[g] = c;
        }
        if (SW.prepared && p.crafts.prepared) { if (S.out[GMi][i] > EPS) p.crafts.prepared.gems = S.out[GMi][i]; if (S.pigOut && S.pigOut[i] > EPS) p.crafts.prepared.pigments = S.pigOut[i]; }
        p.flows = {};
        for (const gi of [GRi, FRi, MLi, TMi, STi, ORi, WLi].concat(SW.fibres ? [HDi] : [], SW.prepared ? [GMi, DYi] : [])) {
          const won = S.out[gi][i], got = S.got[gi][i];
          if (!(won > EPS || got > EPS)) continue;
          const f = { won, sent: sent[gi][i], kept: ownG[gi][i], unsold: Math.max(0, won - sent[gi][i]), got };
          if (HHX.has(gi)) Object.assign(f, { asIs: hhSent[gi][i], toWork: millSent[gi][i], had: S.cooked[gi][i], forWork: Math.max(0, got - S.cooked[gi][i]) });
          if (gi === DYi && S.pigOut && S.pigOut[i] > EPS) f.pigments = S.pigOut[i];
          p.flows[SO[gi]] = f;
        }
      }
      // (the grain chain at this place, for its Trade tab: the grain it won, what of it went to be cooked whole and to
      // the mills, its own and others', and what found no taker; the flour its mills made and its bakeries took; the
      // bread they made; and the room its granaries have. Only where it has any of it: T013)
      if (S.out[GRi][i] > EPS || S.cooked[GRi][i] > EPS || S.got[GRi][i] > EPS || S.out[FLi][i] > EPS || S.got[FLi][i] > EPS || S.out[BRi][i] > EPS || S.got[BRi][i] > EPS || p.rows.some(r => r.k === 'mill' || r.k === 'bakery' || STORE_KEYS.includes(r.k))) {
        p.chain = {
          won: S.out[GRi][i], whole: hhSent[GRi][i], milled: millSent[GRi][i], unsold: Math.max(0, S.out[GRi][i] - sent[GRi][i]), cooked: S.cooked[GRi][i], toMills: Math.max(0, S.got[GRi][i] - S.cooked[GRi][i]),
          flour: { made: S.out[FLi][i], got: S.got[FLi][i], sent: sent[FLi][i] }, bread: { made: S.out[BRi][i], got: S.got[BRi][i], sent: sent[BRi][i] },
          store: p.rows.reduce((a, r) => a + (r.k === 'granary' ? r.n * GRANARY.holds[r.lv - 1] * (r.holds || 1) : 0), 0),
        };
      }
      // (the catch at this place, the same way: what it won, what went to be eaten fresh and to the smokehouses, its own and
      // others', and what found no taker; what its households ate fresh; what came for its smokehouses; the provisions
      // they made, had and sent; and how it preserves (method: smoke or dry). T014)
      if (S.out[FRi][i] > EPS || S.cooked[FRi][i] > EPS || S.got[FRi][i] > EPS || S.out[PVi][i] > EPS || S.got[PVi][i] > EPS || p.rows.some(r => r.k === 'smokehouse')) {
        p.preserve = {
          won: S.out[FRi][i], fresh: hhSent[FRi][i], preserved: millSent[FRi][i], unsold: Math.max(0, S.out[FRi][i] - sent[FRi][i]), eaten: S.cooked[FRi][i], toSmoke: Math.max(0, S.got[FRi][i] - S.cooked[FRi][i]),
          provisions: { made: S.out[PVi][i], got: S.got[PVi][i], sent: sent[PVi][i] }, method: p.method || 'smoke',
        };
      }
      // (P004, under SW.tailor: the catch, fish and meat apart (the design, section 1): of a place's catch, fishing's share is
      // fish, hunting's and the herds' meat; what came for its smokehouse, by the share of the place each load came from. An
      // account only: the trade is as before)
      if (SW.tailor && p.preserve) {
        const share = q => { const B = q.primBy || {}, fi = (B.fishing && B.fishing.catch) || 0, me = ((B.hunting && B.hunting.catch) || 0) + ((B.herding && B.herding.catch) || 0); return fi + me > EPS ? fi / (fi + me) : 0; };
        let fish = 0, all = 0;
        for (const t of S.trades) if (t.gi === FRi && t.i === i && !t.hh) { fish += t.q * share(P[t.j]); all += t.q; }
        const sh = share(p);
        Object.assign(p.preserve, { fish: { won: p.preserve.won * sh, smoked: fish }, meat: { won: p.preserve.won * (1 - sh), smoked: all - fish } });
      }
      // (the milk at this place, the same way: what its herds gave, what went to be drunk and eaten fresh and to the
      // dairies, what found no taker; what its households had; what came for its dairies; the cheese and butter they made,
      // had and sent; its barns' room. T015)
      if (S.out[MLi][i] > EPS || S.cooked[MLi][i] > EPS || S.got[MLi][i] > EPS || S.out[CHi][i] > EPS || S.got[CHi][i] > EPS || p.rows.some(r => r.k === 'dairy' || r.k === 'barn')) {
        p.dairy = {
          won: S.out[MLi][i], fresh: hhSent[MLi][i], toDairy: millSent[MLi][i], unsold: Math.max(0, S.out[MLi][i] - sent[MLi][i]), drunk: S.cooked[MLi][i], forDairy: Math.max(0, S.got[MLi][i] - S.cooked[MLi][i]),
          cheese: { made: S.out[CHi][i], got: S.got[CHi][i], sent: sent[CHi][i] }, barn: p.rows.reduce((a, r) => a + (r.k === 'barn' ? r.n * BARN.holds[r.lv - 1] * (r.holds || 1) : 0), 0),
        };
      }
      // (the timber at this place, where a sawmill or a timber yard is in it: what it won, what of it went to be used as
      // it is and to the sawmills, what found no taker; what came for its own need and to burn, and for its sawmills; the
      // boards they made, had and sent; whether a sawmill stands for want of water to drive it; its yards' room. T016)
      if (S.out[BDi][i] > EPS || S.got[BDi][i] > EPS || millSent[TMi][i] > EPS || S.got[TMi][i] - S.cooked[TMi][i] > EPS || p.rows.some(r => r.k === 'sawmill' || r.k === 'timberyard')) {
        p.saw = {
          won: S.out[TMi][i], used: hhSent[TMi][i], toSaw: millSent[TMi][i], unsold: Math.max(0, S.out[TMi][i] - sent[TMi][i]), had: S.cooked[TMi][i], forSaw: Math.max(0, S.got[TMi][i] - S.cooked[TMi][i]),
          boards: { made: S.out[BDi][i], got: S.got[BDi][i], sent: sent[BDi][i] }, nopower: p.rows.some(r => r.nopower), yard: p.rows.reduce((a, r) => a + (r.k === 'timberyard' ? r.n * YARD.holds[r.lv - 1] : 0), 0),
        };
        // (P006, under SW.prepared: of the boards it had, those its joiners and engine works took; only where some)
        if (S.brdGot && S.brdGot[i] > EPS) p.saw.boards.crafts = S.brdGot[i];
      }
      // (P006, under SW.prepared: of its joiners and its engine works, what each made of boards at its rate and of timber as it is,
      // what each took and the hands each was at, by craft)
      for (const g of ['woodwork', 'engines']) {
        const w = p.works[g], y = refinedOf(w), gi = SO.indexOf(g);
        if (!y || !(S.out[gi][i] > EPS)) continue;
        const fy = Math.min(S.out[gi][i], S.wayMade[gi][i]), fr = S.out[gi][i] - fy;
        (p.boarded || (p.boarded = {}))[g] = { made: S.out[gi][i], fromBoards: fy, boards: fy * y.part, fromTimber: fr, timber: fr * (w.in.timber || 0), hands: S.work[gi][i], per: { boards: y.per, timber: w.per } };
      }
      // (the stone at this place, the same way, where a mason's yard is in it or its rough stone goes to one: T017)
      if (S.out[BKi][i] > EPS || S.got[BKi][i] > EPS || millSent[STi][i] > EPS || S.got[STi][i] - S.cooked[STi][i] > EPS || p.rows.some(r => r.k === 'masonry')) {
        p.mason = {
          won: S.out[STi][i], used: hhSent[STi][i], toMason: millSent[STi][i], unsold: Math.max(0, S.out[STi][i] - sent[STi][i]), had: S.cooked[STi][i], forMason: Math.max(0, S.got[STi][i] - S.cooked[STi][i]),
          blocks: { made: S.out[BKi][i], got: S.got[BKi][i], sent: sent[BKi][i] },
        };
      }
      // (the ore at this place, the same way, where an ore yard is in it or its ore goes to one: T018)
      if (S.out[PRi][i] > EPS || S.got[PRi][i] > EPS || millSent[ORi][i] > EPS || S.got[ORi][i] - S.cooked[ORi][i] > EPS || p.rows.some(r => r.k === 'oreyard')) {
        p.oreyard = {
          won: S.out[ORi][i], used: hhSent[ORi][i], toYard: millSent[ORi][i], unsold: Math.max(0, S.out[ORi][i] - sent[ORi][i]), had: S.cooked[ORi][i], forYard: Math.max(0, S.got[ORi][i] - S.cooked[ORi][i]),
          prepared: { made: S.out[PRi][i], got: S.got[PRi][i], sent: sent[PRi][i] },
        };
        // (P006, under SW.prepared: what its yards sorted out besides and was taken, gems, and a Mountain or Infernal people's earth
        // pigments or ochre, as dye; only where some)
        if (SW.prepared && S.out[GMi][i] > EPS) p.oreyard.gems = { sorted: S.out[GMi][i], sent: sent[GMi][i] };
        if (SW.prepared && S.pigOut && S.pigOut[i] > EPS) p.oreyard.pigments = { sorted: S.pigOut[i] };
      }
      // (the wool at this place, the same way, where a spinning house is in it or its fleece goes to one; and its cloth,
      // where a tailor's is in it or its bolts go to one: T019)
      if (S.out[YNi][i] > EPS || S.got[YNi][i] > EPS || millSent[WLi][i] - hidesSent[i] > EPS || (S.got[WLi][i] - S.cooked[WLi][i]) * (1 - tanShare(i)) > EPS || p.rows.some(r => r.k === 'spinning')) {
        p.spin = {
          won: S.out[WLi][i], used: hhSent[WLi][i], toSpin: millSent[WLi][i] - hidesSent[i], toTan: hidesSent[i], unsold: Math.max(0, S.out[WLi][i] - sent[WLi][i]), had: S.cooked[WLi][i] - (SW.fibres ? S.worn[i] : 0), forSpin: Math.max(0, S.got[WLi][i] - S.cooked[WLi][i]) * (1 - tanShare(i)),
          yarn: { made: S.out[YNi][i], got: S.got[YNi][i], sent: sent[YNi][i] },
        };
      }
      // (P003, under SW.weave: the cloth its looms wove, of yarn at its rate and of the wool they spun themselves, what each
      // took and the hands they were at)
      if (SW.weave && p.works.cloth && p.works.cloth.refined && S.out[CTi][i] > EPS) {
        const w = p.works.cloth, fy = Math.min(S.out[CTi][i], S.wayMade[CTi][i]);
        p.weave = { cloth: S.out[CTi][i], fromYarn: fy, yarn: fy * w.refined.part, fromWool: S.out[CTi][i] - fy, wool: (S.out[CTi][i] - fy) * (w.in.wool || 0), hands: S.work[CTi][i], per: { yarn: w.refined.per, wool: w.per } };
      }
      // (P006, under SW.prepared: the iron its bloomery smelt, of sorted ore at its rate and of raw ore at a loss, what each took,
      // the hands it was at and the fuel a load at its mix)
      const IRi = SO.indexOf('iron'), iw = p.works.iron, iy = refinedOf(iw);
      if (iy && S.out[IRi][i] > EPS) {
        const fy = Math.min(S.out[IRi][i], S.wayMade[IRi][i]), fr = S.out[IRi][i] - fy, fuel = {};
        for (const s in iw.fuel || {}) fuel[s] = (fy * (iy.fuel && iy.fuel[s] != null ? iy.fuel[s] : iw.fuel[s]) + fr * iw.fuel[s]) / S.out[IRi][i];
        p.smelt = { iron: S.out[IRi][i], fromSorted: fy, sorted: fy * iy.part, fromOre: fr, ore: fr * (iw.in.ore || 0), hands: S.work[IRi][i], per: { sorted: iy.per, ore: iw.per }, fuel };
      }
      if (S.out[CLi][i] > EPS || S.got[CLi][i] > EPS || millSent[CTi][i] > EPS || S.got[CTi][i] - S.cooked[CTi][i] > EPS || p.rows.some(r => r.k === 'tailoring')) {
        // (P006, under SW.prepared: of the clothing it had, what its dye works dyed, apart from what its people wore: dye)
        const dyed = S.dyGot ? S.dyGot[i] : 0;
        p.tailor = {
          woven: S.out[CTi][i], used: hhSent[CTi][i], toTailor: millSent[CTi][i], had: S.cooked[CTi][i], forTailor: Math.max(0, S.got[CTi][i] - S.cooked[CTi][i]),
          clothing: Object.assign({ made: S.out[CLi][i], got: S.got[CLi][i] - dyed, sent: sent[CLi][i] }, dyed > EPS ? { dye: dyed } : null),
        };
        // (P004, under SW.tailor: of a people that dresses its own way, its tailors' way, and what they lined of their clothing,
        // what that lining took and the cloth it spared)
        const cw = p.works.clothing;
        if (SW.tailor && cw && cw.dress) p.tailor.dress = { people: cw.dress, lined: S.lined[i], lining: cw.lining ? { good: cw.lining.good, used: S.lined[i] * cw.lining.part, spared: S.lined[i] * cw.lining.save } : null };
      }
      // (the hides at this place, where a tannery is in it or its hides go to one: what it won of wool and hides, what went
      // to tanneries, what came for its own; the leather goods made, had and sent: T020)
      // (P002: under fibres, of the hides themselves, a good of their own: what it won, wore, sent to tanneries and
      // scriptoria and found no taker for; what came for its tannery)
      if (SW.fibres) {
        if (S.out[LTi][i] > EPS || S.got[LTi][i] > EPS || millSent[HDi][i] > EPS || p.rows.some(r => r.k === 'tannery')) {
          p.tan = {
            won: S.out[HDi][i], used: hhSent[HDi][i], toTan: millSent[HDi][i], unsold: Math.max(0, S.out[HDi][i] - sent[HDi][i]), forTan: Math.max(0, S.got[HDi][i] - S.cooked[HDi][i]) * hideShare(i),
            leather: { made: S.out[LTi][i], got: S.got[LTi][i], sent: sent[LTi][i] },
          };
        }
        // (and the wool its people wore for want of hides, counted with the hides they wore)
        if (S.worn[i] > EPS) p.woolWorn = S.worn[i];
      } else if (S.out[LTi][i] > EPS || S.got[LTi][i] > EPS || hidesSent[i] > EPS || p.rows.some(r => r.k === 'tannery')) {
        p.tan = {
          won: S.out[WLi][i], used: hhSent[WLi][i], toTan: hidesSent[i], unsold: Math.max(0, S.out[WLi][i] - sent[WLi][i]), forTan: Math.max(0, S.got[WLi][i] - S.cooked[WLi][i]) * leatherShare(i),
          leather: { made: S.out[LTi][i], got: S.got[LTi][i], sent: sent[LTi][i] },
        };
      }
      // (P004, under SW.tailor: the leather that came for its tailors' linings, lining, apart from what it had as fine wares)
      if (p.tan && S.lcGot && S.lcGot[i] > EPS) Object.assign(p.tan.leather, { got: Math.max(0, S.got[LTi][i] - S.lcGot[i]), lining: S.lcGot[i] });
      // (P005, under SW.fittings: and what came for its armoury's straps, straps, apart from both)
      if (p.tan && S.strapGot && S.strapGot[i] > EPS) Object.assign(p.tan.leather, { got: Math.max(0, S.got[LTi][i] - (S.lcGot ? S.lcGot[i] : 0) - S.strapGot[i]), straps: S.strapGot[i] });
      // (and its armoury's account: the arms it made, those it strapped, the leather they took, and the hands it was at)
      if (SW.fittings && S.strapped && S.strapped[i] > EPS && p.works.arms) { const ARx = SO.indexOf('arms'); p.arms = { made: S.out[ARx][i], strapped: S.strapped[i], leather: S.strapped[i] * p.works.arms.straps.part, hands: S.work[ARx][i], per: { strapped: p.works.arms.per * p.works.arms.straps.more, plain: p.works.arms.per } }; }
      // (its repair shop: what it mended, of what iron for parts, against what its place needs of tools: T021)
      // (a garrison's repair shop refits arms instead of mending tools: good, what it keeps up: T022)
      // (and one set to engines services them, of tools and iron: T024)
      { const rr = p.rows.find(r => r.k === 'repairs'), rg = rr ? rr.good : S.out[RFi][i] > EPS ? 'refitted' : S.out[SVi][i] > EPS ? 'serviced' : 'mended';
        if (rr || S.out[MDi][i] > EPS || S.out[RFi][i] > EPS || S.out[SVi][i] > EPS) { const g = rg === 'refitted' ? 'arms' : rg === 'serviced' ? 'engines' : 'tools', m = S.out[SO.indexOf(rg)][i], w = p.works[rg]; p.repair = { good: g, mended: m, parts: m * (w ? (w.in.iron || 0) + (w.in.tools || 0) : 0), need: p.need[g] || 0, most: REPAIR.share * (p.need[g] || 0) }; } }
      // (its services: what passes through its market (its trade in and out a season), its warehouses' room, how much
      // further its freight yard carries what leaves it; a capital's court, the rolls it keeps of its people's places
      // and their hands: T027)
      // (every load, under whatever it went as: logs for a sawmill and grain for a mill too)
      { let through = 0; for (const g in p.from) for (const t of p.from[g]) through += t.q; for (const g in p.to) for (const t of p.to[g]) through += t.q;
        const room = p.rows.reduce((a, r) => a + (r.k === 'warehouse' ? r.n * SERVICE.holds[r.lv - 1] : 0), 0);
        let governs = null;
        if (p.capital && p.rows.some(r => r.k === 'court')) { governs = { places: 0, hands: 0 }; for (const q of P) if (q.nation === p.nation) { governs.places++; governs.hands += q.pop || 0; } }
        if (room > 0 || p.freight > 1 || governs || p.rows.some(r => r.k === 'market' || r.k === 'freight')) p.services = { through, room, freight: p.freight || 1, governs }; }
      // (its shipyard: its fishers' hands and the boats of theirs it keeps; the loads its trade sends and takes by sea and
      // those it refits ships for; the hulls it lays down, as far as its timber, canvas and fittings came: T028)
      if (p.rows.some(r => SHIP.keys.includes(r.k))) {
        const man = r => Math.max(0, Math.min(1, r.staffed != null ? r.staffed : 1)), kept = g => { const w = p.wants[g] || 0; return w > 1e-9 ? Math.min(1, (p.got[g] || 0) / w) : 1; };
        const bySeaTo = j => net.path(i, j).some(e => net.edges[e].kind === 'sea' || net.edges[e].kind === 'ship');
        let fishers = 0, bySea = 0, boats = 0, ships = 0, hulls = 0, scale = 0;
        for (const r of p.rows) if (r.work === 'fishing') fishers += r.n * (r.crew || 0) * man(r);
        for (const g in p.from) for (const t of p.from[g]) if (bySeaTo(t.i)) bySea += t.q;
        for (const g in p.to) for (const t of p.to[g]) if (bySeaTo(t.i)) bySea += t.q;
        for (const r of p.rows) if (SHIP.keys.includes(r.k)) { boats += r.n * SHIP.boats[r.lv - 1] * man(r); ships += r.n * SHIP.ships[r.lv - 1] * man(r); hulls += r.n * SHIP.hulls[r.lv - 1] * man(r); scale = Math.max(scale, r.lv); }
        const stuff = Math.min(kept('timber'), kept('cloth'), kept('iron'));
        p.ships = { scale, fishers, boats: Math.min(boats, fishers), bySea, ships: Math.min(ships, bySea), hulls: hulls * stuff, stuff };
      }
      // (its institutions and public services: the hands its cells house, its sanctuaries' rites, its archive's accounts
      // (of the loads that pass through it), the hands its infirmary cares for, its drains serve, its fire watch watches
      // over; each as far as manned and as far as what it keeps came, and no more than its hands. A temple's own
      // sanctuary keeps rites too; its own cells are its shelter: T029)
      { const set = k => p.rows.filter(r => r.k === k && (r.e != null || k === 'sanctuary'));
        if (CARE.keys.some(k => set(k).length)) {
          const man = r => Math.max(0, Math.min(1, r.staffed != null ? r.staffed : 1)), kept = g => { const w = p.wants[g] || 0; return w > 1e-9 ? Math.min(1, (p.got[g] || 0) / w) : 1; }, hands = p.pop || 0;
          const sum = (k, g) => Math.min(hands, set(k).reduce((a, r) => a + (r.dry ? 0 : r.n * CARE.serves[r.lv - 1] * man(r)), 0) * kept(g));
          let through = 0; for (const g in p.from) for (const t of p.from[g]) through += t.q; for (const g in p.to) for (const t of p.to[g]) through += t.q;
          p.care = { hands, lodged: set('cells').reduce((a, r) => a + r.n * HOUSES.cells[r.lv - 1], 0), rites: sum('sanctuary', 'wares'), through, records: Math.min(through, set('archive').reduce((a, r) => a + r.n * CARE.records[r.lv - 1] * man(r), 0) * kept('wares')),
            cared: sum('infirmary', 'cloth'), drained: sum('drains', 'tools'), watched: sum('firewatch', 'tools'), dry: p.rows.filter(r => r.dry && CARE.water.includes(r.k)).map(r => r.k) };
        } }
      // (its readiness: a garrison's, or any place's with buildings of military life: T026)
      if (p.cls === 'fortress' || p.cls === 'tower' || p.rows.some(r => MILITARY.keys.includes(r.k))) p.ready = readyOf(p);
      // (its engines: what its machinery wears, if it has motive power, and what its engine works make: T024)
      if (p.L && p.L.needs.engines > 0) p.engines = { power: power(p.src || {}) ? (p.src && p.src.water === false ? 'wind' : 'water') : 'none', running: p.need.engines || 0, made: S.out[ENi][i] };
      // Its buildings, each with what it did: a workshop what it made of what it could (made, full: loads), a land
      // building its part of what that work won (part: 0-1).
      // (could: of the crafts it may size workshops for, whether what each is made of was within its reach when it
      // was asked, whether it gave the craft up for having too many kinds (gone) or because its hands were all
      // wanted for others (spent), and what it is made of that ran out within its reach (tight))
      p.could = {};
      for (const g of p.open) { const gi = SO.indexOf(g), t = S.could.tight[gi][i]; p.could[g] = { can: !!S.could.can[gi][i], gone: !!S.could.gone[gi][i], spent: !!S.could.spent[gi][i], asked: S.could.out[gi][i] + S.could.lost[gi][i], tight: t ? SO[t - 1] : null }; }
      // (idle: the room for crafts that nothing was asked of, in hands at the recipe's rate)
      let busy = 0;
      for (const g in p.work) busy += p.work[g].heads;
      p.idle = Math.max(0, p.maxWork - busy);
      p.atWork = Math.max(0, p.pop - (p.free || 0));
      for (const r of p.rows) {
        // (P003: of a craft with a refined way, its room at the rate it was at)
        if (r.good) { const gi = SO.indexOf(r.good), h = built(p.rows, r.good), w = p.works[r.good], mine = r.n * r.does * r.staffed, t = S.tight[gi][i], pw = p.work[r.good]; r.full = mine * ((refinedOf(w) || (SW.fittings && w.straps && S.strapped && S.strapped[i] > EPS)) && pw && pw.heads > EPS ? pw.out / pw.heads : w.per); r.made = h > EPS ? S.out[gi][i] * mine / h : 0; r.tight = t ? SO[t - 1] : null; }
        if (r.work) { let all = 0; for (const o of p.rows) if (o.work === r.work) all += o.n * landOf(p.cls, o) * o.staffed; r.part = all > 0 ? r.n * landOf(p.cls, r) * r.staffed / all : 0; }
      }
      // (each building's role, and how it stands as a reason code for the Trade tab, after all the above: T011)
      for (const r of p.rows) { r.role = roleOf(r); r.why = whyOf(p, r); }
      // (how it lives, and the part of its needs that is its living, taken out of its people's support and its
      // buildings' keep: the same loads, said apart: T012)
      p.living = livingOf(p);
      const LV = p.living, tim = p.use.timber, tg = LV.camp && LV.camp.tents, tl = tg && p.use[tg];
      for (const u of Object.values(p.use)) u.living = 0;
      if (tim) { const q = Math.min(tim.keep, LV.fuel.hearthTimber + LV.fuel.kitchenTimber + (LV.camp ? LV.camp.poles + LV.camp.fire : 0)); tim.keep -= q; tim.living = q; }
      if (tl) { const q = Math.min(tl.people, LV.camp.tentsLoads); tl.people -= q; tl.living = q; }
      // (P004, under SW.tailor: of its cloth, the canvas: the sails its wharves and its shipyard keep (a harbour's cloth is its
      // wharves', see BEARS; a shipyard's canvas, see SHIP) and the tents of its camp; met as far as its cloth was. An account
      // only: the trade is as before)
      if (SW.tailor) {
        let sails = 0;
        for (const r of p.rows) if ((r.k === 'wharf' || r.k === 'shipyard') && r.keep && r.keep.cloth > 0) sails += r.keep.cloth;
        const tents = LV.camp && LV.camp.tents === 'cloth' ? LV.camp.tentsLoads : 0, want = p.wants.cloth || 0, met = want > EPS ? Math.min(1, (p.got.cloth || 0) / want) : 1;
        if (sails + tents > EPS) p.canvas = { sails, tents, met };
      }
      // What it lives on: its works from the land and its crafts, by what each earns it (the worth of what it
      // uses or sells of it: timber nobody takes feeds no one), the most first.
      const earns = {};
      let all = 0;
      // (food and grain as one: what it won of either, less what of it found no taker, by its part of all it won: T013)
      const wonFood = S.out[FDi][i] + S.out[GRi][i] + S.out[FRi][i] + S.out[MLi][i], primFood = p.prim.food || 0;
      for (const a of p.does) {
        earns[a] = 0;
        for (const g in p.primBy[a]) earns[a] += (g === 'food' || g === 'grain' || g === 'catch' || g === 'milk' ? Math.max(0, wonFood - (p.left.food || 0)) * (p.primBy[a][g] / primFood) : Math.max(0, (g === 'timber' ? S.out[TMi][i] : g === 'stone' ? S.out[STi][i] : g === 'ore' ? S.out[ORi][i] : g === 'wool' ? S.out[WLi][i] : p.out[g] || 0) - (p.left[g] || 0)) * (p.primBy[a][g] / p.prim[g])) * GOODS[g].worth;
      }
      for (const g in p.work) earns[BY_CRAFT[g]] = p.work[g].out * GOODS[g].worth;
      for (const a in earns) all += earns[a];
      p.lives = Object.keys(earns).filter(a => earns[a] > 0.05 && earns[a] >= 0.15 * all).sort((a, b) => earns[b] - earns[a] || (a < b ? -1 : 1)).slice(0, 3);
      // How badly off it is: the share of its food it goes without (hungry), and the share of all it needs, by its
      // worth, that it goes without (short).
      let wanted = 0, lacking = 0;
      for (const g in p.wants) { wanted += p.wants[g] * GOODS[g].worth; if (p.lack[g]) lacking += p.lack[g].q * GOODS[g].worth; }
      p.hungry = p.lack.food ? p.lack.food.q / p.wants.food : 0;
      p.short = wanted > 0 ? lacking / wanted : 0;
      // ... and the share of what it needs to build with, timber and stone (by their worth), that it goes without
      // (unbuilt).
      let build = 0, none = 0;
      // (its own need of them: what its charcoal pit burns is no building, and comes after)
      for (const g of BUILDING) if (p.need[g] > 0) { build += p.need[g] * GOODS[g].worth; if (p.lack[g]) none += Math.min(Math.max(0, p.need[g] - (p.got[g] || 0)), p.need[g]) * GOODS[g].worth; }
      p.unbuilt = build > 0 ? none / build : 0;
    });    // What goes over which road, and across which border.
    for (const e of net.edges) { e.load = 0; e.worth = 0; e.goods = null; }
    for (const t of trades) {
      add(world.moved, t.g, t.q);
      const a = P[t.from], b = P[t.to];
      if (a.nation !== b.nation) {
        // (what is sold across a border; and what is taken across one by force: plunder and tribute)
        const A = nat(a.nation), B = nat(b.nation), [gave, had] = t.f ? ['loses', 'takes'] : ['sells', 'buys'];
        add(t.f ? world.forced : world.abroad, t.g, t.q);
        (A[gave][t.g] || (A[gave][t.g] = new Map())).set(b.nation, ((A[gave][t.g].get(b.nation)) || 0) + t.q);
        (B[had][t.g] || (B[had][t.g] = new Map())).set(a.nation, ((B[had][t.g].get(a.nation)) || 0) + t.q);
      }
      for (const ei of net.path(t.from, t.to)) {
        const e = net.edges[ei];
        e.load += t.q * GOODS[t.g].weight; e.worth += t.q * GOODS[t.g].worth;
        add(e.goods || (e.goods = {}), t.g, t.q);
      }
    }
    const roads = new Map();
    for (const e of net.edges) {
      if (e.road == null) continue;
      const r = roads.get(e.road);
      if (!r || e.worth > r.worth) roads.set(e.road, { load: e.load, worth: e.worth, goods: e.goods || {}, size: sizeFor(e.worth) });
    }
    // (KD: how far the way from each place to each counts in the trade, between their two nations: see solve)
    return { nodes: P, byId: new Map(P.map(p => [p.id, p])), trades, nations, roads, edges: net.edges, world, net, haul, KD: S.KD, problems };
  }
  // The size of road that suits what goes over it (by its worth).
  function sizeFor(worth) {
    let s = 1;
    for (const t of ROAD_WORTH) if (worth >= t) s++;
    return s;
  }
  // A stretch of a line (flat points), from s0 to s1 along it.
  function stretch(p, s0, s1) {
    const out = [];
    let acc = 0;
    for (let i = 0; i + 3 < p.length; i += 2) {
      const ax = p[i], ay = p[i + 1], bx = p[i + 2], by = p[i + 3], L = Math.hypot(bx - ax, by - ay);
      if (acc + L >= s0 && acc <= s1 && L > 0) {
        const t0 = Math.max(0, (s0 - acc) / L), t1 = Math.min(1, (s1 - acc) / L);
        if (!out.length) out.push(ax + (bx - ax) * t0, ay + (by - ay) * t0);
        out.push(ax + (bx - ax) * t1, ay + (by - ay) * t1);
      }
      acc += L;
      if (acc > s1) break;
    }
    return out;
  }

  // (ORDER, PARTS, LEVEL and RECIPES as they are under the switches: P002's fibres)
  return { HOMEMADE, homeGrain, get ORDER() { return order(); }, GOODS, HAUL, ROAD_WORTH, get LEVEL() { return levels(); }, smelter, listMark, LIVING, POP, LAND_WORK, CRAFT, WORK, WIND, PLANNED, UNIT, SORTS, FIELDS, VILLAGE_WORTH, units, reach, can, pays, does, compute, profile, network,
    SW, accountsOn, PLAN, BUILDINGS, HOUSES, SHELTER, CIVIC, LAND_OF, WORK_OF, SHOP_OF, GOOD_OF, SHOP, PIT, FUEL, burnt, OWN, GUILD, MOST, INN, RHO, BEARS, LAND_LEAST, buildingName, lists, housing, fit, civics, kinds, crewAt, sized,
    capOf, attain, landRows, landOf, LAND_REST, sizeFor, stretch, get RECIPES() { return recipesNow(); }, recipesOf, checkRecipes, SERVICES, roleOf, whyOf, LIVE, LIVING_KEYS, livingOf,
    SO, get PARTS() { return parts(); }, CHAIN_KEYS, STORE_KEYS, get NEVER_KEYS() { return neverKeys(); }, HAND_KEYS, GRANARY, PRESERVE, HERDS, BARN, YARD, SAW, ORE, NEVER_WHY, REPAIR, get SPECIAL() { return special(); }, get SPECIAL_OFF() { return specialOff(); }, DYE, PIGMENT_OF, power, DEFENCE, guardOf, MILITARY, readyOf, SERVICE, freightOf, SHIP, CARE, METHODS, methodOf, PLANNER, RESERVE_MORE, reserveOf, DRESS };
})();
