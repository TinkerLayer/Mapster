'use strict';
// Fantasy name generator. Names fit their place without spelling it out: a word that promises something (a port, a
// ford, a delve, a fen) is only used where that is actually there. And they fit the people who give them: every nation
// has a culture, an alignment and an advancement, each with words and customs of its own, and a people who settle in
// land that is strange to them name the place for it.
const Names = (() => {
  const R = Math.random;
  const pick = a => a[Math.floor(R() * a.length)];

  // Word lists hold plain entries and conditional ones, [entry, 'tag|tag']: a conditional entry is used only where one
  // of its tags holds ('!tag': where it doesn't). The tags are the flags of what a place or a territory has:
  //   sea, lake, river · peaks (real mountains), high (mountains or hills), hills · forest, jungle, swamp, desert,
  //   open (fields) · cold, ice, mushroom, blessed, cursed, volcano · mine, port, farm, temple, fort, holds (several
  //   mines or forts), towns (several towns) · isle (an island), isles (several) · big, small (realms)
  // the ones made from them: water, oasis, fjord; and good, evil, primitive, advanced: the alignment and the
  // advancement of the people who name it; church: where they build churches. No Delves without a mine, no port
  // away from the sea. ('a&b': where both hold.)
  const fits = (e, F) => typeof e === 'string' || e[1].split('|').some(alt => alt.split('&').every(t => (t[0] === '!' ? !F[t.slice(1)] : !!F[t])));
  const opts = (list, F) => (list || []).filter(e => fits(e, F)).map(e => (typeof e === 'string' ? e : e[0]));
  // Flags from envAt() (a place) or from a territory's make-up, completed. K: the people who name it (see kit).
  function feats(F, K) {
    if (F && F.$) return F;
    const G = Object.assign({}, F);
    G.$ = true;
    if (G.sea == null) G.sea = !!G.coast && !G.lake; // envAt's coast: any water close by
    if (G.high == null) G.high = !!(G.mountain || G.hills || G.peaks);
    G.water = !!(G.sea || G.lake || G.river);
    G.oasis = !!(G.desert && (G.lake || G.river));
    G.fjord = !!(G.sea && (G.high || G.cold));
    G.good = !!K && K.align === 'good'; G.evil = !!K && K.align === 'evil';
    G.primitive = !!K && K.adv === 'primitive'; G.advanced = !!K && K.adv === 'advanced';
    G.church = !K || CHURCHED.includes(K.culture);
    return G;
  }
  // The cultures whose temples are churches (kirks, priories and cathedrals); the others have shrines and temples.
  const CHURCHED = ['heartland', 'holy', 'maritime', 'marsh', 'dark'];

  const PRE = ['Ash', 'Amber', 'Black', 'Bright', 'Briar', 'Cold', 'Crow', 'Dun', 'Eld', 'Elm', 'Ember', 'Fair', 'Fern', 'Frost',
    'Glen', 'Gold', 'Grey', 'Hart', 'High', 'Holl', 'Iron', 'Kings', 'Lark', 'Lore', ['Marsh', 'swamp'], 'Mist', 'Moon', 'North', 'Oak',
    'Raven', 'Red', 'Rose', ['Salt', 'sea|desert'], 'Silver', 'Stone', 'Storm', 'Summer', 'Thorn', 'Wester', 'White', 'Wolf', 'Wind', 'Winter',
    'Yew', 'Hawk', 'Bram', 'Cinder', 'Dusk', 'Hollow', ['Mill', 'river'], ['Otter', 'water'], ['Pine', 'forest|cold'], 'Shade', 'Star', 'Sun',
    ['Tarn', 'lake'], 'Umber', 'Vale', ['Heron', 'water|swamp'], ['Gull', 'sea'], ['Reed', 'water|swamp'], ['Copper', 'mine|high'], ['Flint', 'mine|high']];
  // Endings: the plain ones fit anywhere, the others only where there is what they name.
  const SUF = ['burg', 'bury', 'by', 'cester', 'gate', 'ham', 'helm', 'hold', 'keep', 'rest', 'stead', 'stow', 'ton', 'watch',
    'wick', 'worth', 'garde', 'wall', 'well', 'dale', 'vale', 'thorpe', ['field', '!desert'], ['shire', '!desert'], ['ley', '!desert'],
    ['bridge', 'river'], ['ford', 'river'], ['brook', 'river'], ['reach', 'river|sea'], ['fall', 'river|high'], ['holm', 'water'],
    ['mere', 'lake|swamp'], ['haven', 'sea|lake'], ['moor', 'high|swamp|cold'], ['hurst', 'forest'], ['fell', 'high|cold'], ['crest', 'high']];
  // Endings a place is more often given for what it has.
  const ENV = {
    sea: ['port', 'haven', 'mouth', 'bay', 'strand', 'cove'],
    lake: ['mere', 'water', ['tarn', 'high'], 'side', 'shore', 'wick'],
    high: ['helm', ['crag', 'peaks'], ['peak', 'peaks'], 'hold', 'garde', 'fell', ['spire', 'peaks']],
    forest: ['wood', 'glen', 'holt', 'hurst', 'grove', 'shaw'],
    river: ['ford', 'bridge', 'brook', ['mouth', 'sea'], 'water', 'wash'],
    swamp: ['fen', 'mire', 'marsh', 'moss', 'carr'],
    desert: ['well', 'wells', 'sands', 'spring'],
    mine: ['delve', 'deep', 'shaft', 'pit'],
    jungle: ['grove', 'root', 'vine', 'hollow', ['falls', 'river|high']],
    cold: ['hold', 'holm', 'rime', 'fell', 'watch'],
    mushroom: ['hollow', 'glade', 'dell', 'burrow', 'cap'],
    blessed: ['haven', 'light', 'grace', 'dawn', 'rest', 'glade'],
    cursed: ['grave', 'hollow', 'moor', 'barrow', ['mire', 'swamp|lake'], 'gloom'],
    volcano: ['forge', 'peak', 'crag', 'ash', 'fire'],
  };
  // Word stems that fit a biome, used instead of the usual ones most of the time.
  const ENV_PRE = {
    jungle: ['Vine', 'Jade', 'Serpent', 'Orchid', 'Tiger', 'Parrot', 'Emerald', 'Moss', 'Mango', 'Jaguar'],
    cold: ['Frost', 'Rime', 'Snow', 'Ice', 'Winter', 'Hoar', 'White', 'Sleet', 'North', 'Cold'],
    mushroom: ['Spore', 'Toad', 'Morel', 'Puff', 'Gill', 'Mould', 'Truffle', 'Cap', 'Fungle', 'Dapple'],
    blessed: ['Bright', 'Dawn', 'Grace', 'Gold', 'Silver', 'Hallow', 'Sun', 'Light', 'Fair', 'Lily'],
    cursed: ['Grim', 'Dread', 'Bone', 'Mourn', 'Blight', 'Gloom', 'Hex', 'Wither', 'Carrion', 'Raven'],
    volcano: ['Ash', 'Cinder', 'Ember', 'Fire', 'Brim', 'Smoke', 'Slag', 'Obsidian', 'Char', 'Magma'],
  };
  const POS = ['Shining', 'Golden', 'Hallowed', 'Radiant', 'Gentle', 'Sacred', 'Serene', 'Dawnlit', 'Blessed', 'Silver'];
  const A = ['Ael', 'Ara', 'Bel', 'Cal', 'Cel', 'Dor', 'Eld', 'Eri', 'Fal', 'Gal', 'Ith', 'Kel', 'Lor', 'Mel', 'Mir', 'Mor',
    'Nal', 'Nim', 'Or', 'Ost', 'Rho', 'Sil', 'Tal', 'Thal', 'Ul', 'Val', 'Ves', 'Yr', 'Zan', 'Kha', 'Dra', 'Gor', 'Bar', 'Ist', 'Quen'];
  const B = ['adan', 'amar', 'andor', 'anor', 'ath', 'dor', 'duin', 'endil', 'eth', 'ia', 'ion', 'ith', 'lond', 'mar', 'nor',
    'ond', 'oria', 'os', 'riel', 'thas', 'ure', 'wyn', 'ys', 'ek', 'ul', 'grim', 'dhel', 'goth', 'heim', 'ara', 'enn', 'is'];
  const ADJ = ['Grey', 'Iron', 'Silver', ['Shattered', '!good'], 'Whispering', ['Misty', '!desert'], ['Sunken', 'water|swamp'], ['Ashen', 'volcano|cursed'],
    ['Frozen', 'cold|peaks'], ['Golden', '!evil'], ['Burning', 'volcano|desert'], 'Silent', ['Crimson', '!good'], 'Lonely', ['Shadow', '!good'], 'Storm',
    ['Emerald', 'forest|jungle|open'], 'Pale', ['Broken', '!good'], ['Howling', '!good'], ['Weeping', '!good'], 'Dragon', 'Elder', 'Sable',
    ['Gentle', 'good'], ['Fair', 'good'], ['Shining', 'good'], ['Laughing', 'good'], ['Black', 'evil'], ['Bitter', 'evil'], ['Hungry', 'evil'],
    ['Spirit', 'primitive'], ['Ancestor', 'primitive'], ['Totem', 'primitive'], ['Imperial', 'advanced'], ['Royal', 'advanced']];
  const PLU = ['Storms', 'Whispers', ['Sorrows', '!good'], 'Mists', 'Glass', ['Stars', '!evil'], 'Kings', ['Tears', '!good'], ['Serpents', '!good'], 'Echoes',
    ['Ghosts', '!good'], 'Winds', ['Songs', 'good'], ['Blossoms', 'good'], ['Larks', 'good'], ['Bones', 'evil'], ['Ashes', 'evil'], ['Wolves', 'evil'],
    ['Spirits', 'primitive'], ['Ancestors', 'primitive'], ['Emperors', 'advanced'], ['Sages', 'advanced']];

  const fantasy = () => pick(A) + pick(B);

  // ---------- cultures ----------
  // Every nation has a culture that follows its dominant landscape; all names inside it are made in that style.
  // A + (mid) + B: made-up words; pre + suf: descriptive compounds; lead, tail: optional words before and after a
  // made-up word (leads, tails: how often); words: how often a settlement gets a made-up word rather than a compound;
  // nation, province, lake: its titles and customs (those for its buildings are in CUSTOM, below the cultures).
  // A culture comes in three alignments. As written it is neutral; `good` and `evil` hold what a good or an evil
  // people of that culture have in place of it: words of their own and other customs (see kit).
  // And in three advancements. As written it is civilized; `primitive` and `advanced` hold what a people with few and
  // small settlements, or with many and large ones, have in place of it whatever their alignment, and inside those
  // `good`, `neutral` and `evil` what each alignment has at that advancement: the shires, tribes and hordes of the
  // primitive, the commonwealths, empires and dominions of the advanced. pre2, suf2: the stems and endings of an
  // advancement, used in compounds beside those of the alignment; shun: endings of the alignment it does not use.
  // folk: what its people are called. home: the lands they are at home in, and sig: the words of their own that they
  // carry into the others (see strange lands, below).
  const CULT = {
    heartland: {
      label: 'Heartland (plains folk)', folk: 'plains folk', home: 'forest',
      sig: ['ton', 'ham', 'stead', 'wick', 'bury', 'stow', 'by', 'worth'],
      good: {
        folk: 'knightly lords', words: 0.3,
        A: ['Al', 'Avel', 'Bel', 'Ber', 'Cor', 'Ed', 'El', 'Elan', 'Gal', 'Gwen', 'Hal', 'Lin', 'Lor', 'Mar', 'Mel', 'Mer', 'Ros', 'Sel', 'Wil', 'Win'],
        B: ['aby', 'adel', 'and', 'bury', 'den', 'dor', 'ia', 'iel', 'ind', 'ion', 'ith', 'ley', 'mar', 'mond', 'ora', 'wen', 'wyn', 'ys', 'ean', 'ar'],
        pre: ['Apple', 'Honey', 'Swan', 'Lark', 'Clover', 'May', 'Rose', 'Dove', 'Summer', 'Gold', 'Silver', 'White', 'Green', 'Fair', 'Bright', 'Sun', 'Star', 'Lily', 'Barley', 'Linden'],
        suf: ['rest', 'well', 'stead', 'ham', 'ton', 'bury', 'dale', 'home', 'hope', 'garden', ['field', '!desert'], ['meadow', '!desert'], ['haven', 'sea|lake'],
          ['brook', 'river'], ['ford', 'river'], ['mere', 'lake']],
        lead: ['Saint ', 'Fair ', 'New '],
        nation: ['Kingdom of X', 'The Fair Realm of X', 'The Rose Kingdom of X', 'The Crown of X', ['The Golden Kingdom of X', 'big'], ['High Kingdom of X', '!small'],
          ['Free Duchy of X', 'small'], ['Principality of X', 'small']],
        province: ['County of X', 'Vale of X', 'Free March of X', 'Duchy of X', ['Shire of X', '!desert'], ['The Y Fields', 'open|farm']],
        lake: ['Lake X', 'X Mere', 'The Y Water'],
        sig: ['rest', 'home', 'hope', 'ham', 'stead', 'ton', 'well', ['haven', 'sea|lake']],
      },
      evil: {
        folk: 'iron lords', words: 0.3,
        A: ['Bar', 'Bran', 'Cad', 'Carn', 'Dag', 'Drak', 'Gor', 'Grim', 'Har', 'Kar', 'Mal', 'Mor', 'Rag', 'Ruk', 'Skar', 'Thorn', 'Ulf', 'Var', 'Vor', 'Wulf'],
        B: ['ach', 'ard', 'ath', 'ax', 'burg', 'ek', 'gar', 'gard', 'gath', 'grim', 'mark', 'mund', 'ok', 'rak', 'rath', 'stag', 'ulf', 'vik', 'wald', 'zen'],
        pre: ['Black', 'Grim', 'Crow', 'Raven', 'Thorn', 'Iron', 'Gallow', 'Bleak', 'Rook', 'Wolf', 'Dusk', 'Cinder', 'Flint', 'Stark', 'Cold', 'Stone', 'Hawk', 'Boar', 'Blood', 'Skull'],
        suf: ['hold', 'keep', 'watch', 'gate', 'moor', 'fall', 'wall', 'gard', 'stone', 'burg', 'cross', 'wick', 'stead', 'scar', 'grave',
          ['reach', 'river|sea'], ['ford', 'river'], ['mire', 'swamp|lake']],
        lead: ['Old ', 'Fort ', 'Black '],
        nation: ['Tyranny of X', 'Dominion of X', 'Despotate of X', 'The Iron Crown of X', ['The Black Kingdom of X', 'big'],
          ['Overlordship of X', '!small'], ['Robber Barony of X', 'small'], ['March of X', 'small']],
        province: ['March of X', 'The Y March', 'Barony of X', 'Wardenry of X', 'Fief of X', ['The Y Reach', 'sea|river'], ['Garrison of X', 'fort']],
        lake: ['X Mere', 'The Y Water', 'Lake X', 'The Black Water of X'],
        sig: ['hold', 'watch', 'moor', 'burg', 'gate', 'keep', 'wall', 'scar'],
      },
      // Few and small settlements: the shires of a good people, the tribes of a neutral one, the hordes of an evil one.
      primitive: {
        words: 0.3, shun: ['keep', 'burg', 'wall', 'gate'],
        lake: ['X Water', 'The Y Pool', 'Lake X'],
        neutral: {
          folk: 'plains tribes',
          A: ['Bren', 'Cael', 'Dur', 'Tor', 'Mab', 'Rhos', 'Cad', 'Gwen', 'Tal', 'Ban', 'Cor', 'Eog', 'Pen', 'Lug', 'Nem', 'Aed', 'Bod', 'Vel', 'Mael', 'Sen'],
          B: ['ach', 'wen', 'og', 'urn', 'ath', 'uin', 'ell', 'ock', 'wyn', 'an', 'eth', 'oc', 'ag', 'yr', 'arn', 'ed', 'ail', 'ith'],
          pre: ['Elk', 'Bear', 'Wolf', 'Stag', 'Boar', 'Crow', 'Fox', 'Hawk', 'Red', 'Grey', 'White', 'Old', 'Long', 'Wide', 'Stone', 'Oak', 'Ash', 'Thorn', 'Wind', 'Sun'],
          suf: ['moot', 'camp', 'rock', 'tree', 'stone', 'den', 'run', 'hill', 'mound', 'fire', 'lodge', 'cairn', 'barrow', 'field', 'mark', ['ford', 'river'],
            ['water', 'lake|river'], ['wood', 'forest']],
          lead: ['Old ', 'Big '], tail: [' Moot', ' Camp', ' Stones', [' Ford', 'river']],
          nation: ['The X Tribes', 'The Tribes of X', 'The X Clans', 'Clanlands of X', 'The X Moot', 'The Y Tribes', ['The Great Moot of X', 'big'], ['The X Clan', 'small']],
          province: ['The X Moot', 'Hunting Grounds of X', 'The Y Range', 'Clanhold of X', 'The X Camps', 'Grazing of X'],
          sig: ['moot', 'camp', 'cairn', 'lodge', 'stone', 'fire'],
        },
        good: {
          folk: 'shire folk',
          pre2: ['Straw', 'Barley', 'Butter', 'Bramble', 'Hay', 'Nettle', 'Puddle', 'Thistle', 'Turnip', 'Goose', 'Hedge', 'Plum', 'Wheat', 'Mill', 'Cob', 'Duck'],
          suf2: ['worth', 'bottom', 'by', 'wick', 'cot', 'croft', 'nook', 'green', 'stead', 'bank', 'end', 'thorpe', 'dell', 'lea', 'combe', ['brook', 'river'],
            ['pond', 'lake|river']],
          lead: ['Little ', 'Old ', 'Nether ', 'Upper ', 'Much '], leads: 0.15, tail: [' Green', ' Bottom', ' Cross', [' Mill', 'river']],
          nation: ['Y Shire', 'X Shire', 'The Shire of X', 'The Y Dales', 'The Greens of X', 'The Y Commons', ['The Free Shires of X', 'towns']],
          province: ['X Hundred', 'The Y Riding', 'X Dale', 'The Y Meadows', 'Parish of X', 'The Y Downs', ['The Y Fields', 'open|farm']],
          sig: ['worth', 'cot', 'croft', 'nook', 'stead', 'ham', 'bottom', 'green'],
        },
        evil: {
          folk: 'barbarian hordes', words: 0.4,
          pre2: ['Skull', 'Blood', 'Bone', 'Axe', 'War', 'Red', 'Black', 'Wolf', 'Vulture', 'Fang', 'Rage', 'Burnt'],
          suf2: ['camp', 'pit', 'rock', 'fire', 'maw', 'pyre', 'mound', 'heap', 'den', 'howe', 'cairn', 'stake', ['ford', 'river']],
          lead: ['Black ', 'Red ', 'Old '], tail: [' Rock', ' Camp', ' Pyre'],
          nation: ['The X Horde', 'The Horde of X', 'The Reavers of X', 'The X Warbands', 'The Y Horde', 'Warlands of X', ['The Great Horde of X', 'big'], ['The X Raiders', 'small']],
          province: ['The X Warband', 'Raiding Grounds of X', 'Warcamp of X', 'The Y Camps', 'The X Ravagers', 'Skull Fields of X', 'The Y Wastes'],
          sig: ['camp', 'pit', 'pyre', 'maw', 'howe', 'scar'],
        },
      },
      // Many and large settlements: the commonwealths of a good people, the empires of a neutral one, the dominions of
      // an evil one.
      advanced: {
        words: 0.5, leads: 0.2,
        pre2: ['Crown', 'Guild', 'Market', 'Castle', 'Tower', 'Merchant', 'High', ['Kings', '!evil'], ['Queens', '!evil'], ['Bishops', '!evil'], ['Abbots', '!evil'], ['Bell', '!evil'],
          ['Free', '!evil'], ['Legion', 'evil'], ['Gallows', 'evil'], ['Warden', 'evil'], ['Chain', 'evil'], ['Hammer', 'evil']],
        suf2: ['gate', 'cross', 'court', 'wall', 'market', 'spire', 'square', 'hall', 'bury', ['minster', '!evil'], ['haven', 'sea|lake'], ['port', 'sea'], ['bridge', 'river'],
          ['ford', 'river'], ['bastion', 'evil'], ['garrison', 'evil']],
        lead: ['New ', 'Great ', 'High ', 'Fort ', ['Port ', 'sea|port'], ['Saint ', '!evil']], tail: [' Regis', ' Magna', ' Cross', ' Market', [' Bridge', 'river'], [' Haven', 'sea|lake']],
        neutral: {
          folk: 'imperial burghers',
          A: ['Val', 'Cor', 'Bel', 'Tal', 'Mar', 'Cal', 'Ar', 'Est', 'Lor', 'Mer', 'Nor', 'Ost', 'Rav', 'Sar', 'Tor', 'Ver', 'Al', 'Dor', 'Hal', 'Car'],
          B: ['oria', 'andor', 'amar', 'anor', 'enburg', 'ia', 'ion', 'aris', 'mark', 'heim', 'ond', 'avia', 'essa', 'emont', 'ovar', 'ania', 'elle', 'adon'],
          pre: PRE, suf: SUF,
          nation: ['The X Empire', 'Empire of X', 'The Imperial Crown of X', 'The X Imperium', ['The United Provinces of X', 'towns'], ['The X League', 'towns'],
            ['The Great Empire of X', 'big'], ['Grand Duchy of X', 'small'], ['Free Imperial City of X', 'small']],
          province: ['Province of X', 'Prefecture of X', 'X Province', 'Electorate of X', 'Palatinate of X', 'The X Circle', 'Margraviate of X'],
        },
        good: {
          folk: 'free citizens',
          nation: ['The Free Commonwealth of X', 'High Kingdom of X', 'The Golden Realm of X', 'Republic of X', 'The X Concord', 'The Crowned Republic of X',
            ['The Free Cities of X', 'towns'], ['The Golden Empire of X', 'big'], ['Free City of X', 'small']],
          province: ['Canton of X', 'Commune of X', 'Free County of X', 'X Province', 'Chartered Vale of X', ['The Y Fields', 'open|farm']],
        },
        evil: {
          folk: 'iron legions',
          nation: ['The Iron Empire of X', 'The X Imperium', 'Dominion of X', 'The Dread Empire of X', 'The Black Legion of X', 'Hegemony of X', 'The X Autocracy',
            ['The Iron City of X', 'small']],
          province: ['Prefecture of X', 'Military March of X', 'X Protectorate', 'Exarchate of X', 'The Y Marches', 'Garrison Province of X', 'Legion District of X'],
        },
      },
    },
    sylvan: {
      label: 'Sylvan (elven woods)', folk: 'wood elves', home: 'forest',
      A: ['Ael', 'Ela', 'Eri', 'Fae', 'Gal', 'Ith', 'Lae', 'Lor', 'Mel', 'Nim', 'Sil', 'Syl', 'Tha', 'Ara', 'Cel', 'Lin', 'Mir', 'Nae', 'Quel', 'Elen'],
      B: ['adriel', 'andor', 'arion', 'dell', 'dor', 'ethil', 'ian', 'iel', 'ion', 'ith', 'lanor', 'las', 'linde', 'lor', 'mir', 'nor', 'rion', 'thas', 'wen', 'wyn'],
      pre: ['Silver', 'Moon', 'Star', 'Leaf', 'Glim', 'Dawn', 'Green', 'Elder', 'Mist', 'Fern', 'Willow', 'Ash'],
      suf: [['glade', 'forest|jungle'], ['wood', 'forest|jungle'], ['bough', 'forest|jungle'], 'grove', 'hollow', ['leaf', 'forest|jungle'], 'shade',
        ['bower', 'forest|jungle'], ['thicket', 'forest|jungle'], 'dell', 'vale', 'song', ['mere', 'lake'], ['brook', 'river']],
      nation: ['The Sylvan Realm of X', 'Elvenrealm of X', 'The Y Realm', 'Kingdom of X', ['The Greenwood Throne of X', 'forest']],
      province: [['Glade of X', 'forest'], ['The X Woods', 'forest'], 'Vale of X', ['The Y Wood', 'forest'], 'Demesne of X', 'The Y March'],
      lake: ['Mirror of X', 'Lake X', 'X Mere', 'The Y Pool'],
      sig: ['bough', 'leaf', 'glade', 'shade', 'song', 'bower'],
      good: {
        folk: 'star elves',
        A: ['Ael', 'Aur', 'Cal', 'Cel', 'Elan', 'El', 'Fin', 'Gal', 'Il', 'Lor', 'Lin', 'Loth', 'Mir', 'Nim', 'Sil', 'Tel', 'Van', 'Yav', 'Isil', 'Anar'],
        B: ['adil', 'ador', 'iel', 'ion', 'alas', 'elin', 'alond', 'amir', 'anor', 'ariel', 'arion', 'awen', 'ewyn', 'ethir', 'elien', 'andil', 'ien', 'eth', 'ael', 'oril'],
        pre: ['Star', 'Dawn', 'Silver', 'Gold', 'Sun', 'Bright', 'Glim', 'Lily', 'Lark', 'Swan', 'White', 'Song'],
        suf: ['grove', 'bloom', 'song', 'light', 'spring', 'vale', 'dell', 'rest', ['glade', 'forest|jungle'], ['bough', 'forest|jungle'], ['leaf', 'forest|jungle'],
          ['haven', 'sea|lake'], ['mere', 'lake'], ['brook', 'river']],
        lead: ['Tel '],
        nation: ['The Starlit Realm of X', 'The Fair Realm of X', 'Kingdom of X', 'The Silver Court of X', 'Elvenhome of X', ['The Golden Wood of X', 'forest']],
        province: ['Vale of X', 'Haven of X', 'Demesne of X', 'The Y Bower', ['Glade of X', 'forest'], ['The Y Wood', 'forest']],
        sig: ['bough', 'leaf', 'bloom', 'song', 'glade', 'light'],
      },
      evil: {
        folk: 'thorn elves',
        A: ['Bael', 'Draeg', 'Il', 'Mal', 'Mor', 'Nael', 'Nyx', 'Rhael', 'Syl', 'Thael', 'Ul', 'Vael', 'Vel', 'Xil', 'Yth', 'Zael', 'Shael', 'Quel', 'Nar', 'Vir'],
        mid: ['\''],
        B: ['ath', 'dris', 'eth', 'ithra', 'lith', 'lyth', 'nar', 'ryn', 'thas', 'thil', 'vir', 'yss', 'zar', 'rae', 'noth', 'vyr', 'ess', 'mor', 'dra', 'iss'],
        pre: ['Thorn', 'Night', 'Shadow', 'Black', 'Briar', 'Widow', 'Spider', 'Moon', 'Raven', 'Nettle', 'Yew', 'Moth', 'Hemlock', 'Dusk', 'Venom', 'Silk'],
        suf: ['briar', 'shade', 'hollow', 'web', 'root', 'thorn', 'veil', 'grove', 'bower', 'snare', 'fang', ['thicket', 'forest|jungle'], ['bough', 'forest|jungle'], ['mere', 'lake']],
        nation: ['The Thorn Court of X', 'The Unseelie Realm of X', 'The Night Court of X', 'Dominion of X', ['The Nightwood Throne of X', 'forest']],
        province: ['Thornmarch of X', 'Demesne of X', 'The Y Shade', 'Weald of X', ['The X Briars', 'forest'], ['The Y Wood', 'forest']],
        lake: ['The Black Pool of X', 'X Mere', 'Lake X'],
        sig: ['thorn', 'briar', 'shade', 'web', 'snare', 'root'],
      },
      primitive: {
        folk: 'wild elves', words: 0.4,
        pre2: ['Moss', 'Fern', 'Owl', 'Deer', 'Fox', 'Acorn', 'Bark', 'Hazel', 'Rowan', 'Birch', 'Antler', 'Dew', 'Old', ['Wild', '!good'], ['Fang', 'evil'], ['Blood', 'evil']],
        suf2: ['hollow', 'root', 'nest', 'den', 'moss', 'fern', 'brake', 'stone', 'tree', 'burrow', 'glen', ['pool', 'water|swamp'], ['thicket', 'forest|jungle'], ['snare', 'evil']],
        lead: ['Old '], tail: [' Tree', ' Hollow', ' Glen', [' Pool', 'water|swamp']],
        nation: ['The Wild Elves of X', 'The X Wildwood', 'The Tribes of X', 'The Deepwood of X', 'The X Kindreds', 'The Y Tribes'],
        province: ['The X Kindred', 'Hunting Grounds of X', 'The X Wilds', 'The Y Range', ['The Y Thicket', 'forest']],
        good: {
          folk: 'glade folk',
          nation: ['The Glade Folk of X', 'The X Glades', 'The Dancing Rings of X', 'The Wildwood of X', 'The Y Glades', 'The Free Folk of X'],
          province: ['The X Glade', 'Dancing Green of X', 'The Y Hollow', 'X Dell', 'The Y Bower'],
        },
        evil: {
          folk: 'briar stalkers',
          nation: ['The X Stalkers', 'The Wild Hunt of X', 'The Briar Packs of X', 'The Y Hunt', 'The Feral Court of X', 'The Fangs of X'],
          province: ['Hunting Grounds of X', 'The X Snare', 'The X Pack', 'Killing Glades of X', ['The Y Thicket', 'forest']],
        },
      },
      advanced: {
        folk: 'court elves', words: 0.6, leads: 0.2,
        pre2: ['High', 'White', 'Crystal', 'Pearl', 'Star', 'Sun', 'Silver', 'Ever', 'Gem', ['Dawn', '!evil'], ['Gold', '!evil'], ['Onyx', 'evil'], ['Spider', 'evil'], ['Night', 'evil']],
        suf2: ['spire', 'tower', 'court', 'hall', 'gate', 'crown', 'mirror', 'terrace', ['garden', '!evil'], ['fountain', '!evil'], ['haven', 'sea|lake'], ['bridge', 'river'],
          ['web', 'evil'], ['throne', 'evil']],
        lead: ['Tel ', 'Aen ', 'Sil '], tail: [' Spire', ' Court', [' Havens', 'sea|lake']],
        nation: ['The Elven Empire of X', 'The Twilight Court of X', 'The Evergreen Throne of X', 'The Great Houses of X', 'The Elder Realm of X', ['The Hidden City of X', 'small']],
        province: ['House of X', 'Province of X', 'The X Estates', 'Marches of X', 'Demesne of X', ['The Y Preserve', 'forest']],
        good: {
          folk: 'high elves',
          nation: ['The High Kingdom of X', 'The Eternal Realm of X', 'The Star Throne of X', 'The White Towers of X', 'The Radiant Court of X', ['The Golden Empire of X', 'big'],
            ['The Hidden City of X', 'small']],
          province: ['Principality of X', 'Haven of X', 'The Y Gardens', 'Marches of X', 'The X Reach', 'Demesne of X'],
        },
        evil: {
          folk: 'dark elves',
          nation: ['The Night Empire of X', 'The Spider Court of X', 'The Onyx Throne of X', 'Dominion of X', 'The Shadow Imperium of X', 'The Web of X', 'The Matriarchy of X'],
          province: ['House of X', 'Thrall Province of X', 'The X Web', 'The Y Shade', 'Slave Marches of X', 'Demesne of X'],
        },
      },
    },
    mountain: {
      label: 'Mountain (dwarven holds)', folk: 'hold dwarves', home: 'peaks|forest',
      A: ['Bar', 'Bol', 'Dor', 'Dur', 'Dun', 'Gor', 'Grim', 'Hald', 'Kar', 'Khaz', 'Kil', 'Mor', 'Nar', 'Thor', 'Thrak', 'Zar', 'Bram', 'Ghel', 'Brak', 'Durn'],
      B: ['ak', 'aduum', 'bad', 'dum', 'ek', 'grund', 'heim', 'in', 'kar', 'mund', 'nar', 'ok', 'rak', 'thrum', 'um', 'uz', 'zul', 'gar', 'drin', 'dal'],
      pre: ['Iron', 'Stone', ['Deep', 'mine|peaks'], 'Anvil', 'Hammer', 'Granite', 'Copper', 'Flint', 'Gold', 'Coal', 'Silver', 'Grey'],
      suf: ['hold', ['deep', 'mine'], ['delve', 'mine'], 'forge', 'gate', 'hall', ['peak', 'peaks'], ['crag', 'high'], ['mount', 'high'], ['shaft', 'mine'], 'helm', 'guard'],
      lead: ['Karak ', 'Khaz ', 'Dun '],
      nation: [['The Dwarven Holds of X', 'holds'], ['The Iron Kingdom of X', 'mine'], 'Kingdom of X', ['The Mountain Throne of X', 'peaks'], ['The Y Holds', 'holds'], 'The Stone Kingdom of X'],
      province: ['Hold of X', ['The Deeps of X', 'mine'], 'X Hold', ['The Y Delves', 'mine'], ['Highlands of X', 'high'], 'Thanedom of X'],
      lake: [['X Tarn', 'high'], 'The Deepwater of X', 'Lake X', ['Y Tarn', 'high']],
      sig: ['forge', 'hold', 'hall', 'hammer', 'anvil', 'helm'],
      good: {
        folk: 'hearth dwarves',
        A: ['Bald', 'Bram', 'Brok', 'Dag', 'Dorn', 'Fund', 'Gar', 'Gund', 'Hal', 'Har', 'Kaz', 'Mar', 'Nor', 'Od', 'Rag', 'Storn', 'Thun', 'Tor', 'Ulf', 'Yng'],
        B: ['ar', 'bek', 'dal', 'din', 'drin', 'gar', 'grim', 'heim', 'mund', 'nar', 'or', 'rik', 'rim', 'run', 'stein', 'thrum', 'ur', 'val', 'vir', 'dur'],
        pre: ['Gold', 'Hearth', 'Silver', 'Bright', 'Mead', 'Oath', 'Gem', 'Crystal', 'Anvil', 'Bronze', 'Amber', 'Kin', 'Stout'],
        suf: ['hall', 'hearth', 'hold', 'forge', 'gate', 'home', 'helm', 'guard', 'vault', ['deep', 'mine'], ['delve', 'mine'], ['mount', 'high']],
        lead: ['Dun ', 'Bar '],
        nation: ['Kingdom of X', 'The Golden Halls of X', 'The Oathbound Clans of X', 'The Hearth-Kingdom of X', ['The Free Holds of X', 'holds'], ['The High Throne of X', 'peaks']],
        province: ['Hold of X', 'Clanhold of X', 'X Hold', 'Thanedom of X', ['The Y Delves', 'mine'], ['Highlands of X', 'high']],
        sig: ['hall', 'hearth', 'forge', 'hold', 'anvil', 'helm'],
      },
      evil: {
        folk: 'iron tyrants',
        A: ['Az', 'Bur', 'Drak', 'Dur', 'Ghaz', 'Gor', 'Grak', 'Khar', 'Kraz', 'Naz', 'Skar', 'Thrak', 'Ugr', 'Uz', 'Vork', 'Zag', 'Zar', 'Zhar', 'Gul', 'Mog'],
        B: ['ak', 'azg', 'bad', 'dum', 'gash', 'grud', 'kar', 'nak', 'ok', 'rak', 'ruk', 'thak', 'ukh', 'uz', 'zak', 'zul', 'gor', 'dush', 'drak', 'mog'],
        pre: ['Iron', 'Black', 'Slag', 'Chain', 'Soot', 'Rust', 'Coal', 'Dross', 'Ash', 'Brass', 'Thrall', 'Doom', 'Skull'],
        suf: ['forge', 'hold', 'pit', 'gate', 'anvil', 'vault', 'works', 'stack', 'hammer', 'maw', ['deep', 'mine'], ['shaft', 'mine'], ['crag', 'high']],
        lead: ['Karak ', 'Grom '],
        nation: ['Despotate of X', 'Tyranny of X', 'The Iron Tyranny of X', ['The Thrall-Holds of X', 'holds'], ['The Black Forge of X', 'mine'], ['The Deep Tyranny of X', 'big']],
        province: ['Thrallhold of X', 'X Hold', 'Fief of X', 'Wardship of X', ['The Pits of X', 'mine'], ['The Y Deeps', 'mine'], ['The Y Crags', 'high']],
        lake: ['The Black Water of X', 'Lake X', ['X Tarn', 'high']],
        sig: ['forge', 'pit', 'maw', 'anvil', 'hold', 'works'],
      },
      primitive: {
        folk: 'stone clans', words: 0.35, shun: ['gate', 'vault', 'works', 'stack'],
        pre2: ['Flint', 'Bone', 'Bear', 'Goat', 'Ram', 'Eagle', 'Smoke', 'Rock', 'Echo', 'Cold', 'Old', ['Skull', 'evil'], ['Blood', 'evil'], ['Hearth', 'good']],
        suf2: ['cave', 'hole', 'den', 'rock', 'stone', 'scar', 'ledge', 'pit', 'hearth', 'cleft', ['crag', 'high'], ['tor', 'high'], ['maw', 'evil']],
        lead: ['Old ', 'Dun '], tail: [' Cave', ' Rock', ' Hearth'],
        nation: ['The Stone Clans of X', 'The X Clans', 'The Cave Clans of X', 'Clanlands of X', 'The Y Clans', 'The X Kindred'],
        province: ['Clan X', 'Clanhold of X', 'The Y Caves', 'Range of X', ['The X Crags', 'high']],
        good: {
          folk: 'hill dwarves',
          nation: ['The Hill Clans of X', 'The Hearth Clans of X', 'The X Clans', 'The Kinfolk of X', 'The Y Clans', 'The Free Folds of X'],
          province: ['Clan X', 'X Fold', 'The Y Hearths', 'Kinhold of X', 'The X Steadings', ['Highlands of X', 'high']],
        },
        evil: {
          folk: 'cave reavers',
          nation: ['The Cave Reavers of X', 'The X Ravagers', 'The Stone Eaters of X', 'The X Warbands', 'The Y Reavers', 'The Skull Clans of X'],
          province: ['Warband of X', 'The Y Pits', 'The X Lairs', 'Thrall Caves of X', ['Raiding Crags of X', 'high']],
        },
      },
      advanced: {
        folk: 'forge guilds', words: 0.5, leads: 0.2,
        pre2: ['Rune', 'Steel', 'Adamant', 'Gear', 'Brass', 'Great', 'High', 'Thunder', 'Crown', 'Guild', ['Gold', '!evil'], ['Silver', '!evil'], ['Chain', 'evil'], ['Slag', 'evil'],
          ['Soot', 'evil']],
        suf2: ['forge', 'works', 'vault', 'gate', 'hall', 'bridge', 'foundry', 'bastion', 'spire', 'mint', 'anvil', ['engine', 'evil'], ['stack', 'evil']],
        lead: ['Karak ', 'Khaz ', 'Great '], tail: [' Deep', ' Gate', ' Forge'],
        nation: ['The Forge Guilds of X', 'The Deep Kingdom of X', 'The Mountain Empire of X', 'The Great Holds of X', ['The Guild Holds of X', 'holds'], ['The Iron Empire of X', 'big'],
          ['The Great Hold of X', 'small']],
        province: ['Guildhold of X', 'Hold of X', 'The X Works', 'Thanedom of X', 'Mint of X', ['The Y Deeps', 'mine']],
        good: {
          folk: 'rune lords',
          nation: ['The Rune Kingdom of X', 'The Rune Throne of X', 'The Free Guilds of X', 'The Runeforge Kingdom of X', 'The Deep Realm of X', ['The United Holds of X', 'holds'],
            ['The Gilded Deeps of X', 'mine']],
          province: ['Guildhold of X', 'Hold of X', 'Thanedom of X', 'Runehold of X', 'The Y Works', ['The Y Delves', 'mine']],
        },
        evil: {
          folk: 'engine tyrants',
          nation: ['The Engine Tyranny of X', 'The Iron Dominion of X', 'The Chain Empire of X', 'The Slag Throne of X', 'The Under-Empire of X', ['The Great Furnace of X', 'mine']],
          province: ['Thrallworks of X', 'The X Foundries', 'Forge District of X', 'Wardship of X', 'The Y Stacks', ['The Pits of X', 'mine']],
        },
      },
    },
    northern: {
      label: 'Northern (frost jarls)', folk: 'frost jarls', home: 'cold|ice|peaks|forest',
      A: ['Ask', 'Bjor', 'Dag', 'Eir', 'Frey', 'Grim', 'Hal', 'Hrafn', 'Ing', 'Jarn', 'Kol', 'Lof', 'Rag', 'Sig', 'Skal', 'Stor', 'Thor', 'Ulf', 'Vig', 'Yng'],
      B: ['borg', 'by', 'dal', ['fjord', 'fjord'], 'gard', 'heim', ['holm', 'water'], 'mark', ['nes', 'sea'], 'rik', 'stad', ['strand', 'sea|lake'], ['vik', 'sea'],
        'vald', ['ey', 'water'], ['fell', 'high|cold'], ['havn', 'sea|lake'], 'lund'],
      pre: ['Frost', 'Rime', 'Snow', 'Ice', 'Winter', 'White', 'Wolf', 'Bear', 'Raven', 'Storm', 'Elk', 'Iron'],
      suf: ['hold', ['fell', 'high|cold'], 'watch', 'gard', 'heim', ['reach', 'sea|river'], ['haven', 'sea|lake'], 'mark', ['fjord', 'fjord'], 'hall', 'stead'],
      nation: ['Jarldom of X', ['The Frost Kingdom of X', 'cold'], 'Kingdom of X', 'The Northern Crown of X', ['High Jarldom of X', '!small']],
      province: ['Jarldom of X', 'X Mark', 'Earldom of X', ['The Y Reach', 'sea|river'], ['Fjordlands of X', 'fjord']],
      lake: ['X Vatn', 'Lake X', 'The Y Water', ['Frostmere of X', 'cold']],
      sig: ['heim', 'gard', 'hall', 'stead', 'mark', ['fell', 'high']],
      good: {
        folk: 'hearth jarls',
        A: ['Alf', 'Arn', 'Ast', 'Bryn', 'Dag', 'Eir', 'Frey', 'Frid', 'Gud', 'Hild', 'Idun', 'Liv', 'Sig', 'Sol', 'Sunn', 'Svan', 'Thor', 'Val', 'Yng', 'Bjarn'],
        B: ['borg', 'by', 'dal', 'gard', 'heim', 'lund', 'mark', 'rik', 'stad', 'var', 'run', 'hild', 'lind', 'vang', 'sal', ['holm', 'water'], ['nes', 'sea'], ['vik', 'sea'],
          ['havn', 'sea|lake'], ['ey', 'water']],
        pre: ['Sun', 'Gold', 'Hearth', 'Mead', 'Swan', 'Silver', 'Bright', 'Star', 'Oath', 'Elk', 'Snow', 'White'],
        suf: ['hall', 'hearth', 'heim', 'gard', 'stead', 'mark', 'holt', 'lund', 'watch', ['haven', 'sea|lake'], ['fjord', 'fjord'], ['fell', 'high|cold']],
        nation: ['Kingdom of X', 'Jarldom of X', 'The Sworn Clans of X', 'The Althing of X', ['The Free Jarldoms of X', 'towns'], ['The Bright North of X', 'cold'],
          ['High Kingdom of X', '!small']],
        province: ['Jarldom of X', 'X Mark', 'Thing of X', 'Hearthland of X', ['The Y Reach', 'sea|river'], ['Fjordlands of X', 'fjord']],
        sig: ['heim', 'hall', 'hearth', 'gard', 'stead', 'lund'],
      },
      evil: {
        folk: 'reaver jarls',
        A: ['Blod', 'Dreng', 'Fen', 'Garm', 'Grim', 'Hel', 'Hrafn', 'Hrym', 'Jot', 'Kol', 'Nid', 'Rag', 'Skol', 'Skar', 'Surt', 'Ulf', 'Varg', 'Vig', 'Ygg', 'Drauk'],
        B: ['borg', 'dal', 'gard', 'grav', 'heim', 'hel', 'mark', 'rok', 'skar', 'stad', 'ulf', 'vald', 'varg', 'grim', 'hogg', 'thrym', 'gil', 'mund', ['nes', 'sea'], ['vik', 'sea']],
        pre: ['Wolf', 'Raven', 'Black', 'Grim', 'Storm', 'Iron', 'Frost', 'Shield', 'Axe', 'Oar', 'Salt', 'Crow', 'Blood', 'Bone'],
        suf: ['hold', 'gard', 'heim', 'mark', 'hall', 'howe', 'wall', 'stead', 'fang', 'grave', ['fell', 'high|cold'], ['reach', 'sea|river'], ['fjord', 'fjord'], ['skerry', 'sea']],
        nation: ['Jarldom of X', 'The Reaver Kingdom of X', 'The Wolf-Clans of X', 'The Raven Crown of X', ['The Black North of X', 'cold'], ['Sea-Kingdom of X', 'sea'],
          ['High Jarldom of X', '!small']],
        province: ['Jarldom of X', 'X Mark', 'Reaverhold of X', 'Wolflands of X', ['The Y Reach', 'sea|river'], ['Fjordlands of X', 'fjord']],
        sig: ['howe', 'gard', 'heim', 'hold', 'hall', 'fang'],
      },
      primitive: {
        folk: 'ice tribes', words: 0.4,
        pre2: ['Elk', 'Seal', 'Walrus', 'Mammoth', 'Bear', 'Wolf', 'Snow', 'Ice', 'Bone', 'Tusk', 'Hide', 'Old', ['Blood', 'evil'], ['Skull', 'evil']],
        suf2: ['camp', 'tent', 'hide', 'drift', 'cairn', 'hearth', 'den', 'howe', 'stone', 'tusk', 'horn', ['floe', 'sea'], ['strand', 'sea|lake']],
        lead: ['Old '], tail: [' Camp', ' Stones', ' Howe'],
        nation: ['The Ice Tribes of X', 'The X Tribes', 'The Frost Clans of X', 'The Y Tribes', 'Clanlands of X', 'The Tribes of X'],
        province: ['Clan X', 'Hunting Grounds of X', 'The X Ice', 'The Y Range', 'X Mark'],
        good: {
          folk: 'snow herders',
          nation: ['The Herders of X', 'The Hearth Clans of X', 'The X Kin', 'The Elk Folk of X', 'The Y Clans', 'The Free Clans of X'],
          province: ['Clan X', 'X Pastures', 'The Y Herds', 'Hearthland of X', 'Wintering of X'],
        },
        evil: {
          folk: 'berserker bands',
          nation: ['The Berserkers of X', 'The X Wolfpack', 'The Reaver Bands of X', 'The Y Raiders', 'The X Warbands', 'The Blood Clans of X', ['The Sea Wolves of X', 'sea']],
          province: ['Warband of X', 'Raiding Grounds of X', 'The X Pack', 'Wolflands of X', 'The Y Camps'],
        },
      },
      advanced: {
        folk: 'longship kings', words: 0.55, leads: 0.2,
        pre2: ['King', 'Jarl', 'Law', 'Amber', 'Ship', 'Shield', 'Crown', 'High', 'Great', 'Rune', ['Gold', '!evil'], ['Silver', '!evil'], ['Raven', 'evil'], ['Iron', 'evil']],
        suf2: ['borg', 'stad', 'market', 'kirk', 'ting', 'gard', 'hall', ['havn', 'sea|lake'], ['bro', 'river'], ['holm', 'water'], ['port', 'sea']],
        lead: ['Stor ', 'Ny ', 'Kong '],
        nation: ['The Northern Empire of X', 'The Great Jarldom of X', 'The High Throne of X', ['The X League', 'towns'], ['The Sea Empire of X', 'sea'],
          ['The Longship Realm of X', 'sea']],
        province: ['Jarldom of X', 'X Fylke', 'Earldom of X', 'X Mark', ['The Y Reach', 'sea|river'], ['Fjordlands of X', 'fjord']],
        good: {
          folk: 'saga kings',
          nation: ['The Saga Kingdom of X', 'The Lawspeaker Realm of X', 'Commonwealth of X', 'The Great Althing of X', ['The United Jarldoms of X', 'towns'], ['The Golden North of X', 'cold']],
          province: ['Thing of X', 'Jarldom of X', 'X Fylke', 'X Mark', 'Hearthland of X', ['Fjordlands of X', 'fjord']],
        },
        evil: {
          folk: 'winter tyrants',
          nation: ['The Winter Throne of X', 'The Raven Empire of X', 'Tyranny of X', 'The Fimbul Throne of X', ['The Iron North of X', 'cold'], ['The Black Longships of X', 'sea']],
          province: ['Tribute Mark of X', 'Thrallmark of X', 'Jarldom of X', 'Wardenry of X', 'Wolflands of X', ['The Y Reach', 'sea|river']],
        },
      },
    },
    desert: {
      label: 'Desert (sand kingdoms)', folk: 'desert emirs', home: 'desert',
      A: ['Al', 'Ash', 'Bah', 'Dar', 'Fa', 'Ha', 'Ja', 'Kha', 'Ma', 'Na', 'Qa', 'Ra', 'Sa', 'Ta', 'Za', 'Zah', 'Suh', 'Qir', 'Mir', 'Tar'],
      mid: ['a', 'i', 'u', 'ra', 'ha'],
      B: ['bad', 'dir', 'far', 'hir', 'jan', 'kesh', 'lim', 'mar', 'nir', 'qand', 'rash', 'rim', 'sar', 'tar', 'zim', 'zar', 'hab', 'rum', 'sun', 'lah'],
      pre: ['Sun', 'Sand', ['Dune', 'desert'], 'Golden', 'Amber', ['Oasis', 'oasis'], 'Scorpion', 'Mirage', 'Salt', 'Copper', 'Palm', 'Jackal'],
      suf: ['well', 'gate', 'spire', 'reach', 'hold', 'rest', ['haven', 'sea|lake'], 'wells', 'stone', ['garden', 'water']],
      lead: ['Al-', 'El-'],
      nation: ['Sultanate of X', 'Emirate of X', ['The Great Sultanate of X', 'big'], ['The Sand Kingdom of X', 'desert'], 'Khanate of X'],
      province: ['Emirate of X', 'Satrapy of X', ['Oasis of X', 'oasis'], ['The Y Sands', 'desert']],
      lake: ['Bahr X', ['The Oasis of X', 'desert'], 'Lake X'],
      sig: ['well', 'spire', 'gate', 'tent', 'court', 'rest'],
      good: {
        folk: 'garden sultans',
        A: ['Am', 'As', 'Ay', 'Fa', 'Ha', 'Ja', 'La', 'Lay', 'Ma', 'Na', 'Nu', 'Sa', 'Sha', 'Su', 'Ya', 'Za', 'Zay', 'Rah', 'Sal', 'Jam'],
        mid: ['a', 'i', 'ra', 'li', 'mi'],
        B: ['dah', 'han', 'lah', 'lim', 'mah', 'nah', 'nur', 'rah', 'sim', 'yah', 'zar', 'bad', 'diya', 'man', 'rif', 'fir', 'dil', 'rin', 'mar', 'nis'],
        pre: ['Sun', 'Golden', 'Jasmine', 'Palm', 'Pearl', 'Amber', 'Star', 'Rose', 'Honey', 'Silk', 'Saffron', ['Oasis', 'oasis']],
        suf: ['well', 'garden', 'gate', 'rest', 'court', 'spring', 'wells', 'shade', 'fountain', ['haven', 'sea|lake']],
        lead: ['Dar ', 'Bir '],
        nation: ['Sultanate of X', 'Emirate of X', 'The Garden Sultanate of X', 'The Serene Emirate of X', 'The Sun Court of X', ['The Golden Sultanate of X', 'big'],
          ['Kingdom of the X Oases', 'oasis']],
        province: ['Emirate of X', 'Vale of X', 'Wilayah of X', ['Gardens of X', 'water'], ['Oasis of X', 'oasis'], ['The Y Sands', 'desert']],
        sig: ['well', 'garden', 'spring', 'shade', 'court', 'rest'],
      },
      evil: {
        folk: 'scorpion khans',
        A: ['Akh', 'Ash', 'Baz', 'Dhar', 'Ghul', 'Haz', 'Iz', 'Kha', 'Khar', 'Maz', 'Naz', 'Qar', 'Raz', 'Sek', 'Sarr', 'Taz', 'Uz', 'Zah', 'Zar', 'Zul'],
        mid: ['a', 'u', 'ra'],
        B: ['bad', 'dun', 'ghul', 'har', 'hesh', 'kesh', 'khan', 'maz', 'qar', 'rak', 'rash', 'tan', 'thar', 'tun', 'zad', 'zar', 'zim', 'kar', 'gash', 'mut'],
        pre: ['Scorpion', 'Vulture', 'Jackal', 'Dust', 'Viper', 'Thirst', 'Black', 'Brass', 'Salt', 'Hyena', 'Bone', 'Blood'],
        suf: ['gate', 'spire', 'hold', 'wells', 'reach', 'market', 'rock', 'wall', 'camp', 'fang', 'tomb', ['sands', 'desert']],
        lead: ['Tell ', 'Ras '],
        nation: ['Khanate of X', 'Despotate of X', 'Tyranny of X', 'The Scorpion Khanate of X', ['The Great Khanate of X', 'big'], ['The Raider Emirates of X', 'towns']],
        province: ['Satrapy of X', 'Khanate of X', 'Tributary of X', ['The Y Wastes', 'desert'], ['The Sands of X', 'desert']],
        lake: ['Bahr X', 'The Bitter Lake of X', 'Lake X'],
        sig: ['gate', 'spire', 'rock', 'camp', 'tomb', 'fang'],
      },
      primitive: {
        folk: 'dune nomads', words: 0.4, mids: 0.1, shun: ['gate', 'spire', 'court', 'fountain', 'market', 'wall', 'tomb', 'garden'],
        pre2: ['Camel', 'Goat', 'Jackal', 'Lizard', 'Dust', 'Sun', 'Moon', 'Wind', 'Thorn', 'Salt', 'Red', 'Dry', ['Vulture', 'evil'], ['Bone', 'evil']],
        suf2: ['tent', 'camp', 'well', 'wells', 'rock', 'wadi', 'shade', 'trail', 'herd', 'rest', ['dune', 'desert'], ['bones', 'evil']],
        lead: ['Bir ', 'Ain '], tail: [' Wells', ' Camp', ' Rock'],
        nation: ['The Nomads of X', 'The X Tribes', 'The Tribes of X', 'The X Caravans', 'The Y Tribes', 'The Wandering Tents of X', ['The Dune Clans of X', 'desert']],
        province: ['Tents of X', 'Range of X', 'The X Trail', 'The Y Wells', ['The Y Sands', 'desert']],
        good: {
          folk: 'oasis herders',
          nation: ['The Herders of X', 'The Well Keepers of X', 'The Tents of X', 'The Free Tribes of X', 'The X Tribes', 'The Y Tribes', ['The Oasis Folk of X', 'oasis']],
          province: ['Tents of X', 'Grazing of X', 'The Y Wells', 'The X Pastures', ['Oasis of X', 'oasis'], ['The Y Sands', 'desert']],
        },
        evil: {
          folk: 'sand raiders',
          nation: ['The Raiders of X', 'The X Horde', 'The Scorpion Tribes of X', 'The Y Raiders', 'The Dust Horde of X', 'The Slavers of X', 'The Vulture Clans of X'],
          province: ['Raiding Grounds of X', 'The X Warband', 'Slave Camps of X', 'The Y Bones', ['The Y Wastes', 'desert']],
        },
      },
      advanced: {
        folk: 'spice princes', words: 0.55, leads: 0.2, mids: 0.6, shun: ['camp', 'tent'],
        pre2: ['Golden', 'Jewel', 'Silk', 'Spice', 'Sapphire', 'Ivory', 'Grand', 'Star', 'Emerald', 'Lapis', ['Brass', 'evil'], ['Slave', 'evil']],
        suf2: ['bazaar', 'gate', 'minaret', 'palace', 'court', 'dome', 'spire', 'market', 'citadel', ['garden', '!evil'], ['fountain', '!evil'], ['tomb', 'evil']],
        lead: ['Madinat ', 'Dar ', 'Bab '],
        nation: ['The Grand Sultanate of X', 'Caliphate of X', 'The Sublime Sultanate of X', 'The Caravan Empire of X', 'The Spice Emirates of X', 'Empire of X',
          ['The Bazaar Cities of X', 'towns']],
        province: ['Emirate of X', 'Satrapy of X', 'Vizierate of X', 'Pashalik of X', ['Oasis of X', 'oasis'], ['The Y Sands', 'desert']],
        good: {
          folk: 'scholar caliphs',
          nation: ['The Enlightened Caliphate of X', 'The Golden Caliphate of X', 'The Star Sultanate of X', 'The Thousand Gardens of X', 'The Serene Sultanate of X',
            'The Scholar Emirates of X'],
          province: ['Wilayah of X', 'Emirate of X', 'Vizierate of X', 'Governorate of X', ['Gardens of X', 'water'], ['Oasis of X', 'oasis']],
        },
        evil: {
          folk: 'god-kings',
          nation: ['The God-Kingdom of X', 'The Brass Empire of X', 'The Eternal Dynasty of X', 'The Scorpion Empire of X', 'Dominion of X', 'The Slave Empire of X'],
          province: ['Satrapy of X', 'Tributary of X', 'Nome of X', 'Slave Province of X', ['The Y Wastes', 'desert'], ['The X Quarries', 'mine']],
        },
      },
    },
    tropical: {
      label: 'Jungle (serpent thrones)', folk: 'serpent kings', home: 'jungle|forest|swamp',
      A: ['Ca', 'Chi', 'Hu', 'Itz', 'Ix', 'Ko', 'Ma', 'Na', 'Oax', 'Pa', 'Qu', 'Te', 'Tla', 'To', 'Tzi', 'Xa', 'Xo', 'Ya', 'Yax', 'Zo'],
      mid: ['a', 'e', 'o', 'ta', 'hu'],
      B: ['ca', 'chan', 'co', 'hual', 'lan', 'lco', 'mal', 'pan', 'quen', 'tan', 'tec', 'tl', 'tlan', 'tzin', 'xal', 'ya', 'zal', 'hua', 'can', 'pec'],
      pre: ['Jade', 'Serpent', 'Jaguar', 'Sun', 'Feather', 'Obsidian', 'Emerald', 'Vine', 'Orchid', 'Macaw', 'Moon', 'Smoke'],
      suf: ['temple', ['falls', 'river|high'], 'steps', 'grove', 'root', ['pool', 'water|swamp'], 'altar', 'mound', ['canopy', 'jungle|forest'], 'spring'],
      nation: [['The Jade Kingdom of X', 'big'], ['X Confederacy', 'towns'], 'The Serpent Throne of X', 'The Sun Kingdom of X', 'Kingdom of X'],
      province: ['Province of X', 'The Y Lands', 'Dominion of X', 'Vassal Lands of X'],
      lake: ['Lake X', 'The X Cenote', 'Y Pool'],
      sig: ['fang', 'feather', 'coil', 'idol', 'steps', 'vine'],
      good: {
        folk: 'sun kings',
        A: ['Ama', 'Chal', 'Cit', 'Coa', 'Hua', 'Itza', 'Ix', 'Mayu', 'Na', 'Tona', 'Xochi', 'Ya', 'Yol', 'Zyan', 'Inti', 'Kusi', 'Illa', 'Tika', 'Quetza', 'Chima'],
        mid: null,
        B: ['can', 'chan', 'huatl', 'lan', 'li', 'mal', 'pan', 'quen', 'tan', 'tl', 'tlan', 'tzin', 'ya', 'pilli', 'huara', 'may', 'ri', 'xal', 'catl', 'lli'],
        pre: ['Sun', 'Feather', 'Jade', 'Orchid', 'Macaw', 'Quetzal', 'Golden', 'Maize', 'Honey', 'Flower', 'Rain', 'Dawn'],
        suf: ['temple', 'steps', 'grove', 'garden', 'terrace', 'spring', 'plaza', 'nest', 'court', ['falls', 'river|high'], ['pool', 'water|swamp'], ['canopy', 'jungle|forest']],
        nation: ['Kingdom of X', 'The Feathered Throne of X', 'The Sun Kingdom of X', 'The Flower Realm of X', ['The Great Sun Kingdom of X', 'big'], ['X Confederacy', 'towns']],
        province: ['Province of X', 'The Y Lands', 'Gardens of X', 'Vale of X', ['Terraces of X', 'high']],
        sig: ['feather', 'bloom', 'steps', 'nest', 'terrace', 'court'],
      },
      evil: {
        folk: 'blood priests',
        A: ['Chac', 'Hun', 'Itz', 'Kaz', 'Mic', 'Tez', 'Tla', 'Tzo', 'Xib', 'Xol', 'Zot', 'Cab', 'Yum', 'Pux', 'Kis', 'Vuc', 'Naz', 'Tox', 'Cuz', 'Oxo'],
        mid: null,
        B: ['bal', 'cab', 'catl', 'lotl', 'mitl', 'pec', 'tec', 'tl', 'tlan', 'toc', 'tzotz', 'xal', 'zotz', 'chan', 'kimil', 'co', 'tecuh', 'pan', 'can', 'mec'],
        pre: ['Serpent', 'Obsidian', 'Jaguar', 'Smoke', 'Bat', 'Night', 'Flint', 'Ash', 'Vulture', 'Caiman', 'Blood', 'Skull'],
        suf: ['altar', 'temple', 'steps', 'mound', 'coil', 'idol', 'stone', 'gate', 'court', 'fang', 'maw', ['pool', 'water|swamp']],
        nation: ['The Obsidian Throne of X', 'The Serpent Throne of X', 'The Night Kingdom of X', 'Dominion of X', ['The Jaguar Kingdom of X', 'big'], ['The Tribute-Cities of X', 'towns']],
        province: ['Tributary of X', 'The Y Lands', 'Dominion of X', 'Altarlands of X', 'Captive Lands of X'],
        lake: ['The X Cenote', 'The Drowned Well of X', 'Lake X'],
        sig: ['coil', 'altar', 'idol', 'steps', 'fang', 'maw'],
      },
      primitive: {
        folk: 'jungle tribes', words: 0.4, mids: 0.1, shun: ['temple', 'steps', 'plaza', 'terrace', 'court', 'gate'],
        pre2: ['Monkey', 'Parrot', 'Frog', 'Tapir', 'Snake', 'Ant', 'Bamboo', 'Mango', 'Rain', 'Mud', 'Tall', 'Old', 'Bat', ['Skull', 'evil'], ['Venom', 'evil']],
        suf2: ['hut', 'nest', 'root', 'vine', 'mud', 'tree', 'drum', 'mound', 'stone', 'fire', 'den', ['pool', 'water|swamp'], ['bank', 'river'], ['snare', 'evil']],
        tail: [' Tree', ' Rock', [' Pool', 'water|swamp']],
        nation: ['The Jungle Tribes of X', 'The X Tribes', 'The Tribes of X', 'Tribelands of X', 'The Y Tribes', 'The X Peoples'],
        province: ['Tribelands of X', 'Hunting Grounds of X', 'The Y Lands', 'The X Wilds', 'The Y Groves'],
        good: {
          folk: 'canopy folk',
          nation: ['The Canopy Folk of X', 'The X Tribes', 'The Garden Tribes of X', 'The Y Tribes', 'The Free Villages of X', ['The River Folk of X', 'river']],
          province: ['Villages of X', 'The Y Gardens', 'Tribelands of X', 'The X Canopy', 'The Y Groves'],
        },
        evil: {
          folk: 'headhunters',
          nation: ['The Headhunters of X', 'The Skull Tribes of X', 'The Y Hunters', 'The Blowgun Clans of X', 'The Venom Tribes of X', 'The X Stalkers'],
          province: ['Hunting Grounds of X', 'Skull Groves of X', 'The X Stalkers', 'The Y Snares', 'Tribelands of X'],
        },
      },
      advanced: {
        folk: 'jade lords', words: 0.6, leads: 0.15, mids: 0.6,
        pre2: ['Great', 'Golden', 'Jade', 'Sun', 'Star', 'Feather', 'Royal', 'High', 'Turquoise', 'Crystal', ['Obsidian', 'evil'], ['Blood', 'evil']],
        suf2: ['pyramid', 'causeway', 'plaza', 'terrace', 'canal', 'palace', 'temple', 'court', 'market', 'tower', ['garden', '!evil'], ['altar', 'evil']],
        lead: ['Great ', 'New '],
        nation: ['The Jade Empire of X', 'The Grand Alliance of X', 'The Serpent Empire of X', 'Empire of X', ['The X Confederacy', 'towns'], ['The Pyramid Cities of X', 'towns']],
        province: ['Province of X', 'Tributary of X', 'The Y Lands', 'Citylands of X', 'Dominion of X'],
        good: {
          folk: 'feathered sages',
          nation: ['The Sun Empire of X', 'The Feathered Empire of X', 'The Dawn Empire of X', 'The Flower Empire of X', ['The Golden League of X', 'towns'], ['The Star League of X', 'towns']],
          province: ['Province of X', 'Gardens of X', 'The Y Lands', 'Citylands of X', ['Terraces of X', 'high']],
        },
        evil: {
          folk: 'obsidian emperors',
          nation: ['The Obsidian Empire of X', 'The Blood Empire of X', 'The Eclipse Empire of X', 'The Jaguar Empire of X', 'Dominion of X', 'The Tribute Empire of X'],
          province: ['Tributary of X', 'Altarlands of X', 'Slave Province of X', 'The Y Lands', 'Dominion of X'],
        },
      },
    },
    marsh: {
      label: 'Fen folk (marsh barons)', folk: 'marsh barons', home: 'swamp|forest',
      A: ['Blat', ['Bog', 'swamp|water'], 'Dro', ['Fen', 'swamp|water'], 'Gor', 'Mok', 'Mur', 'Pol', 'Rud', 'Sog', 'Tor', 'Vod', 'Wil', 'Zab', 'Grend', 'Holl', 'Mos', ['Sump', 'swamp|water']],
      B: ['ava', 'ets', 'ice', 'ino', ['mere', 'lake|swamp'], 'moss', 'ovo', 'wick', 'ey', ['fen', 'swamp|water'], 'lode', 'ny', 'ograd', 'ow', 'itz', 'ek'],
      pre: [['Reed', 'water|swamp'], 'Mud', ['Frog', 'water|swamp'], ['Eel', 'water|swamp'], 'Moss', 'Black', 'Grey', 'Mist', ['Rush', 'water|swamp'], 'Willow',
        ['Heron', 'water|swamp'], ['Peat', 'swamp|high']],
      suf: [['fen', 'swamp'], ['mire', 'swamp'], ['marsh', 'swamp'], ['bog', 'swamp'], 'moor', ['sump', 'swamp'], ['hithe', 'river|lake'], 'wick', ['ford', 'river'],
        ['stilts', 'swamp|lake'], 'ham', 'stow'],
      nation: [['The Fen Kingdom of X', 'swamp'], 'Barony of X', 'The Marchlands of X', ['The Mirelands of X', 'swamp'], ['Bog Duchy of X', 'swamp']],
      province: ['Barony of X', ['The X Fens', 'swamp'], ['The Y Mire', 'swamp'], ['Marsh of X', 'swamp'], 'Hundred of X'],
      lake: ['X Mere', 'Black Water of X', 'Lake X', 'The Y Pool'],
      sig: ['wick', 'ham', 'stow', 'moss', 'lode', ['hithe', 'river|lake']],
      good: {
        folk: 'lily folk',
        A: ['Ald', 'Blin', 'Cal', 'Dew', 'Ell', 'Lil', 'Mal', 'Mer', 'Nym', 'Pad', 'Pim', 'Rill', 'Sed', 'Tam', 'Wen', 'Wil', 'Wim', 'Yar', 'Lin', 'Min'],
        B: ['ava', 'by', 'ey', 'ica', 'ina', 'low', 'ny', 'ow', 'sey', 'wick', 'lea', 'more', 'den', 'ock', 'ling', ['brook', 'river'], ['mere', 'lake|swamp'], ['pool', 'water|swamp']],
        pre: ['Lily', 'Lotus', 'Willow', 'Dew', 'Swan', 'Otter', 'Iris', 'Mist', 'Green', 'Drake', ['Heron', 'water|swamp'], ['Reed', 'water|swamp']],
        suf: ['wick', 'ham', 'stow', 'rest', 'nook', ['fen', 'swamp'], ['pond', 'water|swamp'], ['pool', 'water|swamp'], ['isle', 'water|swamp'], ['ford', 'river'],
          ['hithe', 'river|lake'], ['stilts', 'swamp|lake']],
        nation: ['Barony of X', 'The Free Marches of X', 'The Mist Realm of X', ['The Lily Kingdom of X', 'swamp|lake'], ['The Fens of X', 'swamp'],
          ['The Reed Commonwealth of X', 'swamp|water']],
        province: ['Barony of X', 'Hundred of X', 'Meadows of X', ['The X Fens', 'swamp'], ['The Y Pools', 'swamp|water'], ['Meres of X', 'lake|swamp']],
        lake: ['X Mere', 'The Lily Water of X', 'Lake X', 'The Y Pool'],
        sig: ['wick', 'ham', 'nook', 'rest', 'lily', ['pond', 'water|swamp']],
      },
      evil: {
        folk: 'bog hags',
        A: ['Blat', 'Drog', 'Gor', 'Grend', 'Mok', 'Mur', 'Vod', 'Zab', 'Krov', 'Chern', 'Nav', 'Yag', 'Kosh', 'Dus', 'Vurd', 'Strig', 'Mor', 'Upyr', 'Zmey', 'Bol'],
        B: ['ava', 'ets', 'ice', 'itz', 'ograd', 'ow', 'ek', 'uk', 'nik', 'ovo', 'ach', 'ug', 'och', 'ina', 'ilo', 'ysh', 'eny', 'ask', ['mire', 'swamp|lake'], ['sump', 'swamp']],
        pre: ['Black', 'Toad', 'Witch', 'Crow', 'Alder', 'Mist', 'Night', 'Raven', 'Leech', 'Hag', 'Rot', ['Eel', 'water|swamp'], ['Bog', 'swamp|water'], ['Reed', 'water|swamp']],
        suf: ['moor', 'wick', 'hollow', 'stow', 'ham', 'hut', 'rot', 'hole', ['fen', 'swamp'], ['mire', 'swamp'], ['bog', 'swamp'], ['sump', 'swamp'], ['stilts', 'swamp|lake'], ['ford', 'river']],
        nation: ['Barony of X', 'Tyranny of X', 'The Coven of X', 'The Hag-Barony of X', ['The Drowned Kingdom of X', 'swamp|water'], ['The Black Fens of X', 'swamp'], ['Bog Duchy of X', 'swamp']],
        province: ['Barony of X', 'Hundred of X', 'The Y Moors', ['The X Fens', 'swamp'], ['The Y Mire', 'swamp'], ['Quagmire of X', 'swamp']],
        lake: ['Black Water of X', 'The Drowning Pool of X', 'X Mere', 'Lake X'],
        sig: ['wick', 'moor', 'stow', 'hut', 'rot', ['mire', 'swamp']],
      },
      primitive: {
        folk: 'fen tribes', words: 0.4,
        pre2: ['Frog', 'Newt', 'Eel', 'Heron', 'Otter', 'Mud', 'Reed', 'Peat', 'Toad', 'Old', 'Midge', ['Leech', 'evil'], ['Drown', 'evil'], ['Lily', 'good']],
        suf2: ['hut', 'raft', 'mud', 'nest', 'reed', 'hole', 'mound', 'den', 'bank', 'log', 'hide', ['pool', 'water|swamp'], ['islet', 'water|swamp']],
        lead: ['Old '], tail: [' Hole', ' Bank', ' Mound'],
        nation: ['The Fen Tribes of X', 'The X Tribes', 'The Bog Clans of X', 'The Marsh Folk of X', 'The Y Tribes', 'Clanlands of X'],
        province: ['Clan X', 'Fishing Grounds of X', 'The X Reeds', ['The X Fens', 'swamp'], ['The Y Mire', 'swamp']],
        good: {
          folk: 'reed weavers',
          nation: ['The Reed Folk of X', 'The X Fenfolk', 'The Pond Villages of X', 'The Y Folk', 'The Weavers of X', ['The Free Fens of X', 'swamp']],
          province: ['Villages of X', 'The X Reeds', 'X Commons', 'Hundred of X', ['The Y Pools', 'swamp|water']],
        },
        evil: {
          folk: 'mire stalkers',
          nation: ['The Mire Stalkers of X', 'The Leech Clans of X', 'The X Lurkers', 'The Bog Reavers of X', 'The Y Stalkers', 'The Drowners of X'],
          province: ['The X Lurks', 'Drowning Grounds of X', 'The X Sumps', 'Leech Pools of X', ['The Y Mire', 'swamp']],
        },
      },
      advanced: {
        folk: 'canal burghers', words: 0.5, leads: 0.2, shun: ['hut', 'hole'],
        pre2: ['Great', 'New', 'Guild', 'Mill', 'Stone', 'Amber', 'Tall', 'Lock', 'Wind', ['Gold', '!evil'], ['Bell', '!evil'], ['Free', '!evil'], ['Witch', 'evil'], ['Black', 'evil']],
        suf2: ['dam', 'dike', 'sluice', 'canal', 'lock', 'bridge', 'polder', 'mill', 'market', 'gate', ['quay', 'water|port'], ['wharf', 'water']],
        lead: ['New ', 'Great '], tail: [' Lock', ' Sluice', ' Dam'],
        nation: ['The Canal Republic of X', 'The Grand Duchy of X', 'The Low Kingdom of X', ['The United Provinces of X', 'towns'], ['The X League', 'towns'],
          ['The Burgher Cities of X', 'towns'], ['The Marsh Empire of X', 'big']],
        province: ['Barony of X', 'Polder of X', 'County of X', 'The Y Polders', 'Hundred of X', ['The X Fens', 'swamp']],
        good: {
          folk: 'dike wardens',
          nation: ['The Free Polders of X', 'The Water Commonwealth of X', 'Republic of X', 'The Lily Republic of X', 'The Dike Wardens of X', ['The Canal Cities of X', 'towns'],
            ['The United Fens of X', 'swamp']],
          province: ['Polder of X', 'Commune of X', 'Hundred of X', 'The Y Polders', ['The X Fens', 'swamp']],
        },
        evil: {
          folk: 'witch queens',
          nation: ['The Witch Queendom of X', 'The Drowned Empire of X', 'The Grand Coven of X', 'The Black Canals of X', 'Dominion of X', 'The Mire Throne of X'],
          province: ['Coven of X', 'Barony of X', 'Drowned March of X', 'Thrall Polders of X', ['The Y Mire', 'swamp'], ['Quagmire of X', 'swamp']],
        },
      },
    },
    maritime: {
      label: 'Seafarers (merchant ports)', folk: 'merchant princes', home: 'forest',
      A: ['Ama', 'Bel', 'Cal', 'Cor', 'Del', 'Fal', 'Gen', 'Lis', 'Mar', 'Nav', 'Pal', 'Por', 'Rav', 'Sal', 'Tir', 'Val', 'Ven', 'Ser', 'Cas', 'Ost'],
      B: ['ara', 'ato', 'ena', 'enza', 'ezia', 'ina', 'ino', 'ira', 'ona', 'ossa', 'ano', 'ella', 'essa', 'ia', 'ora', 'uzzi', 'eto', 'ada'],
      pre: ['Salt', ['Tide', 'sea'], ['Gull', 'sea|lake'], ['Anchor', 'sea|port'], ['Coral', 'sea'], ['Pearl', 'sea'], ['Wave', 'sea|lake'], ['Harbour', 'sea|port'],
        ['Shell', 'sea|lake'], ['Sail', 'water|port'], ['Brine', 'sea'], ['Spray', 'sea'], 'Silk', 'Gold', 'Crown', 'Lantern'],
      suf: [['port', 'sea|port'], ['haven', 'sea|lake'], ['bay', 'sea'], ['cove', 'sea'], ['mouth', 'sea|river'], ['quay', 'water|port'], ['strand', 'sea|lake'],
        ['point', 'sea'], ['harbour', 'sea|port'], 'moor', 'mont', 'gate', 'field'],
      lead: [['Porto ', 'sea|port'], ['Port ', 'sea|port']],
      nation: ['Republic of X', 'Principality of X', ['Maritime Republic of X', 'sea'], ['Free Cities of X', 'towns'], ['Sea Kingdom of X', 'sea'],
        ['Merchant League of X', 'towns|port']],
      province: ['Signory of X', ['The X Coast', 'sea'], ['Isles of X', 'isles'], ['Isle of X', 'isle'], 'March of X'],
      lake: ['Lago X', 'Lake X', 'The Y Water'],
      sig: ['gate', 'mont', 'market', 'cross', 'anchor', ['port', 'sea|port'], ['haven', 'sea|lake'], ['quay', 'water|port']],
      good: {
        folk: 'free captains',
        A: ['Am', 'Aur', 'Bel', 'Ben', 'Cal', 'Clem', 'Dol', 'Fel', 'Flor', 'Luc', 'Mar', 'Mir', 'Pal', 'Sal', 'Ser', 'Sol', 'Stel', 'Val', 'Viv', 'Vit'],
        B: ['ara', 'ella', 'ena', 'enza', 'essa', 'etta', 'ia', 'iana', 'ina', 'ira', 'isa', 'ona', 'ora', 'osa', 'una', 'ada', 'alia', 'inda', 'anza', 'eno'],
        pre: ['Pearl', 'Gold', 'Lantern', 'Dolphin', 'Star', 'Silk', 'Fair', 'Sun', 'Swan', ['Coral', 'sea'], ['Gull', 'sea|lake'], ['Sail', 'water|port']],
        suf: ['gate', 'mont', 'market', 'light', 'rest', 'bell', ['port', 'sea|port'], ['haven', 'sea|lake'], ['bay', 'sea'], ['quay', 'water|port'], ['harbour', 'sea|port'],
          ['strand', 'sea|lake']],
        lead: ['Santa ', 'Bella ', ['Porto ', 'sea|port']],
        nation: ['Free Republic of X', 'The Harbour Kingdom of X', 'The Lantern Republic of X', ['The Free Ports of X', 'sea|port'], ['Maritime Republic of X', 'sea'],
          ['Free Cities of X', 'towns'], ['The Pearl Republic of X', 'sea']],
        province: ['Signory of X', 'Commune of X', 'March of X', ['The X Coast', 'sea'], ['The Y Riviera', 'sea'], ['Isles of X', 'isles'], ['Isle of X', 'isle']],
        sig: ['light', 'bell', 'market', 'gate', 'rest', ['haven', 'sea|lake'], ['port', 'sea|port']],
      },
      evil: {
        folk: 'corsair lords',
        A: ['Bar', 'Brut', 'Cor', 'Drag', 'Gar', 'Gal', 'Krak', 'Mal', 'Mor', 'Rav', 'Raz', 'Sar', 'Scar', 'Tar', 'Tor', 'Var', 'Vor', 'Zan', 'Sang', 'Carn'],
        B: ['aga', 'ago', 'ano', 'atto', 'azzo', 'enza', 'essa', 'ino', 'ona', 'ossa', 'otto', 'ucca', 'ugo', 'uzzi', 'accio', 'ante', 'ardo', 'ezza', 'acco', 'oga'],
        pre: ['Black', 'Storm', 'Gallows', 'Cutlass', 'Rum', 'Powder', 'Skull', 'Blood', 'Dead', ['Shark', 'sea'], ['Wreck', 'sea'], ['Kraken', 'sea'], ['Reef', 'sea']],
        suf: ['gate', 'hold', 'hook', 'rock', 'drop', 'den', 'market', ['port', 'sea|port'], ['cove', 'sea'], ['bay', 'sea'], ['reef', 'sea'], ['harbour', 'sea|port'],
          ['quay', 'water|port']],
        lead: ['Forte ', ['Port ', 'sea|port']],
        nation: ['Tyranny of X', 'Despotate of X', 'Signory of X', ['The Corsair Kingdom of X', 'sea'], ['Pirate Republic of X', 'sea|port'],
          ['The Black Fleet of X', 'sea'], ['Reaver Isles of X', 'isles'], ['The Corsair League of X', 'towns']],
        province: ['Signory of X', 'Captaincy of X', 'March of X', ['The X Coast', 'sea'], ['The Wreck Coast of X', 'sea'], ['Isles of X', 'isles'], ['Isle of X', 'isle']],
        lake: ['Lago X', 'The Black Water of X', 'Lake X'],
        sig: ['hook', 'den', 'hold', 'rock', 'drop', 'skull', ['cove', 'sea']],
      },
      primitive: {
        folk: 'fisher clans', words: 0.4, shun: ['port', 'quay', 'harbour', 'market', 'gate', 'cross', 'bell', 'mont'],
        pre2: ['Crab', 'Gull', 'Seal', 'Shell', 'Kelp', 'Drift', 'Salt', 'Sand', 'Whale', 'Fish', 'Net', 'Pebble', 'Old', ['Shark', 'evil'], ['Wreck', 'evil']],
        suf2: ['beach', 'shell', 'rock', 'net', 'raft', 'hut', 'sand', 'drift', 'landing', 'pool', ['cove', 'sea'], ['reef', 'sea'], ['shoal', 'sea'], ['strand', 'sea|lake']],
        lead: [], tail: [' Beach', ' Rock', [' Cove', 'sea']],
        nation: ['The Fisher Clans of X', 'The X Clans', 'The Shore Tribes of X', 'The Y Clans', ['The Sea Tribes of X', 'sea'], ['The Wave Riders of X', 'sea']],
        province: ['Clan X', 'Fishing Grounds of X', ['The X Shore', 'sea'], ['Isle of X', 'isle'], ['Isles of X', 'isles']],
        good: {
          folk: 'pearl divers',
          nation: ['The Pearl Divers of X', 'The X Fisherfolk', 'The Shell Villages of X', 'The Y Folk', ['The Free Shores of X', 'sea'], ['The Reef Folk of X', 'sea']],
          province: ['Villages of X', 'Fishing Grounds of X', ['The X Shore', 'sea'], ['The Y Beaches', 'sea'], ['Isle of X', 'isle'], ['Isles of X', 'isles']],
        },
        evil: {
          folk: 'wreckers',
          nation: ['The Wreckers of X', 'The X Raiders', 'The Y Wreckers', ['The Reef Raiders of X', 'sea'], ['The Shark Clans of X', 'sea'], ['The Sea Wolves of X', 'sea']],
          province: ['The X Wrecks', 'Raiding Shore of X', 'The Y Rocks', ['The Wreck Coast of X', 'sea'], ['Isle of X', 'isle'], ['Isles of X', 'isles']],
        },
      },
      advanced: {
        folk: 'grand doges', words: 0.55, leads: 0.2,
        pre2: ['Grand', 'Ducal', 'Marble', 'Crown', 'Silk', 'Spice', 'Star', 'Royal', 'Noble', ['Gold', '!evil'], ['Lantern', '!evil'], ['Chain', 'evil'], ['Black', 'evil']],
        suf2: ['arsenal', 'exchange', 'bridge', 'palace', 'piazza', 'tower', 'mole', 'mint', 'gate', ['light', '!evil'], ['dock', 'sea|port'], ['gaol', 'evil']],
        lead: ['Nova ', 'Gran ', ['Porto ', 'sea|port'], ['Santa ', '!evil']], tail: [' Maggiore', [' Marina', 'sea']],
        nation: ['The Grand Republic of X', 'The Ducal Republic of X', 'The Merchant Empire of X', 'Most Serene Republic of X', ['The X Thalassocracy', 'sea'], ['The X League', 'towns'],
          ['The Golden Ports of X', 'sea|port']],
        province: ['Signory of X', 'Captaincy of X', 'Province of X', ['The X Coast', 'sea'], ['Isles of X', 'isles'], ['Isle of X', 'isle']],
        good: {
          folk: 'star navigators',
          nation: ['The Most Serene Republic of X', 'The Beacon Republic of X', 'The Free Commonwealth of X', 'The Navigator Republic of X', ['The Grand League of X', 'towns'],
            ['The Pearl Empire of X', 'big']],
          province: ['Commune of X', 'Signory of X', 'Province of X', ['The Y Riviera', 'sea'], ['Isles of X', 'isles'], ['Isle of X', 'isle']],
        },
        evil: {
          folk: 'black admirals',
          nation: ['The Black Armada of X', 'The Corsair Empire of X', 'The Slaver Republic of X', 'The Admiralty of X', 'Dominion of X', ['The Tribute Ports of X', 'sea|port']],
          province: ['Captaincy of X', 'Admiralty of X', 'Tributary of X', ['The Chain Coast of X', 'sea'], ['Isles of X', 'isles'], ['Isle of X', 'isle']],
        },
      },
    },
    holy: {
      label: 'Holy (blessed lands)', folk: 'temple folk', home: 'blessed|forest',
      A: ['Aur', 'Bea', 'Cael', 'Cor', 'Glor', 'Lum', 'Sanct', 'Sera', 'Sol', 'Val', 'Ver', 'Vit', 'Ang', 'Ben', 'Cel', 'Dom', 'Fid', 'Lux', 'Pax', 'Aeth'],
      B: ['aria', 'elis', 'entia', 'ia', 'idon', 'ina', 'ion', 'ium', 'ora', 'orum', 'aris', 'ella', 'ius', 'enne', 'ata', 'avia', 'iel'],
      pre: ['Dawn', 'Light', 'Grace', 'Gold', 'Silver', 'Hallow', 'Sun', 'Lily', 'Halo', 'Bright', 'Star', 'Faith'],
      suf: ['haven', 'spire', 'rest', ['mount', 'high'], 'vale', 'shrine', 'hope', 'grace', 'light', 'gate'],
      lead: ['Saint ', 'Holy '],
      nation: ['Holy Realm of X', 'Theocracy of X', 'The Sanctum of X', 'Blessed Kingdom of X', 'The Radiant Throne of X'],
      province: ['Diocese of X', 'Bishopric of X', 'Holy March of X', ['The Y Fields', 'open|farm']],
      lake: ['Lake of Saint X', 'Holy Mere of X', 'Lake X'],
      sig: ['grace', 'light', 'hope', 'shrine', 'halo', 'spire'],
      good: {
        folk: 'radiant orders',
        A: ['Aur', 'Beat', 'Cael', 'Clar', 'Elys', 'Evan', 'Gab', 'Glor', 'Lum', 'Mir', 'Or', 'Ser', 'Sol', 'Ul', 'Val', 'Ang', 'Cel', 'Hal', 'Lior', 'Seraph'],
        B: ['aria', 'elis', 'ia', 'iel', 'ina', 'ion', 'ora', 'ella', 'enne', 'iah', 'ael', 'uel', 'ana', 'ith', 'ys', 'ara', 'ium', 'ine', 'iana', 'el'],
        pre: ['Dawn', 'Lily', 'Dove', 'Star', 'Gold', 'Silver', 'Bell', 'Candle', 'Lamb', 'Olive', 'Pilgrim', 'Rose'],
        suf: ['haven', 'rest', 'spire', 'vale', 'gate', 'well', 'field', 'cross', 'stead', ['ford', 'river'], ['bridge', 'river'], ['mount', 'high']],
        lead: ['Saint ', 'Blessed '],
        nation: ['The Radiant Throne of X', 'Blessed Kingdom of X', 'The Sanctum of X', 'Holy Realm of X', 'The Pilgrim Realm of X', 'The Dawn Kingdom of X'],
        province: ['Diocese of X', 'Bishopric of X', 'Sanctuary of X', 'Abbacy of X', 'Vale of Saint X', ['The Y Fields', 'open|farm']],
        sig: ['haven', 'rest', 'spire', 'gate', 'well', 'cross'],
      },
      evil: {
        folk: 'zealot inquisitors',
        A: ['Arg', 'Cast', 'Crux', 'Dom', 'Fer', 'Flag', 'Ign', 'Jud', 'Mart', 'Mort', 'Pen', 'Purg', 'Sanc', 'Sev', 'Tor', 'Ult', 'Ver', 'Vind', 'Zel', 'Exor'],
        B: ['ator', 'atus', 'entia', 'icar', 'idon', 'itas', 'ium', 'orum', 'ax', 'ex', 'imus', 'antis', 'alis', 'ion', 'ius', 'ata', 'ema', 'orn', 'us', 'ix'],
        pre: ['Ash', 'Iron', 'Thorn', 'Nail', 'Flint', 'Salt', 'Stone', 'Grey', 'Brand', 'Pyre', 'Scourge', 'Wrath'],
        suf: ['spire', 'gate', 'cross', 'hold', 'vigil', 'shrine', 'watch', 'cell', 'cloister', 'tower', 'pyre', 'stake', ['mount', 'high']],
        nation: ['Theocracy of X', 'The Holy Inquisition of X', 'The Iron Faith of X', 'Crusader Kingdom of X', 'Holy See of X'],
        province: ['Diocese of X', 'See of X', 'Inquisitory of X', 'Penitentiary of X', 'Crusader March of X', 'The Y March'],
        lake: ['Lake of Saint X', 'The Font of X', 'Lake X'],
        sig: ['vigil', 'cross', 'spire', 'cell', 'pyre', 'stake'],
      },
      primitive: {
        folk: 'shrine keepers', words: 0.4, shun: ['spire', 'gate', 'cloister', 'tower', 'bridge'],
        pre2: ['Hermit', 'Pilgrim', 'Lamb', 'Dove', 'Shepherd', 'Holy', 'Spring', 'White', 'Olive', 'Reed', ['Meek', '!evil'], ['Scourge', 'evil'], ['Thorn', 'evil'], ['Ash', 'evil']],
        suf2: ['cell', 'cave', 'well', 'spring', 'stone', 'cairn', 'grove', 'rest', 'hut', 'rock', 'tree', ['ford', 'river'], ['bell', '!evil'], ['pyre', 'evil']],
        lead: ['Saint ', 'Old '], tail: [' Well', ' Cell', ' Stone'],
        nation: ['The Shrine Tribes of X', 'The Keepers of X', 'The X Tribes', 'The Spirit Clans of X', 'The Y Keepers', 'The Tribes of Saint X'],
        province: ['Shrinelands of X', 'Clan X', 'The Y Stones', 'Parish of X', 'The X Springs'],
        good: {
          folk: 'barefoot pilgrims',
          nation: ['The Pilgrim Folk of X', 'The Hermits of X', 'The Shepherds of X', 'The Flock of X', 'The Meek of X', 'The Y Brethren', 'The Blessed Folk of X'],
          province: ['Flock of X', 'Hermitage of X', 'The Y Pastures', 'Parish of X', 'The X Springs'],
        },
        evil: {
          folk: 'wild fanatics',
          nation: ['The Flagellants of X', 'The X Fanatics', 'The Burning Mobs of X', 'The Scourge of X', 'The Y Penitents', 'The Wrathful of X', 'The Howling Faithful of X'],
          province: ['The X Penitents', 'Scourgelands of X', 'The Y Pyres', 'Purging Grounds of X', 'Parish of X'],
        },
      },
      advanced: {
        folk: 'prince-bishops', words: 0.55, leads: 0.2,
        pre2: ['Arch', 'Grand', 'High', 'Golden', 'Crown', 'Chapter', 'Canon', 'Glory', 'Bishops', ['Seraph', '!evil'], ['Angel', '!evil'], ['Iron', 'evil'], ['Pyre', 'evil']],
        suf2: ['minster', 'dome', 'spire', 'cloister', 'college', 'chapter', 'gate', 'cross', 'sanctum', 'court', ['bell', '!evil'], ['bridge', 'river'], ['tribunal', 'evil']],
        lead: ['Saint ', 'Holy ', 'New ', ['Mount ', 'high']], tail: [' Minster', ' Sanctum', ' Magna'],
        nation: ['The Holy Empire of X', 'Prince-Bishopric of X', 'The Pontificate of X', 'The Sacred Empire of X', 'The Grand Theocracy of X', ['The Cathedral Cities of X', 'towns']],
        province: ['Archdiocese of X', 'Diocese of X', 'Bishopric of X', 'Prelature of X', 'Legation of X', 'Holy March of X'],
        good: {
          folk: 'luminous hierarchs',
          nation: ['The Celestial Throne of X', 'The Luminous See of X', 'The Holy Commonwealth of X', 'The Seraphic Realm of X', 'Holy Republic of X', ['The Blessed Empire of X', 'big']],
          province: ['Archdiocese of X', 'Diocese of X', 'Sanctuary of X', 'Abbacy of X', 'Canonry of X', ['The Y Fields', 'open|farm']],
        },
        evil: {
          folk: 'iron pontiffs',
          nation: ['The Iron Pontificate of X', 'The Grand Inquisition of X', 'The God-Empire of X', 'The Eternal Crusade of X', 'The Black Synod of X', 'Ecclesiarchy of X'],
          province: ['Grand Inquisitory of X', 'Archdiocese of X', 'Tribunal of X', 'Crusader Province of X', 'Purgatory of X', 'Exarchate of X'],
        },
      },
    },
    // The cursed lands weigh on whoever lives in them: left to themselves their people are evil (see the app's alignment).
    // The neutral ones keep the graves; the good ones, rarer still, stand watch over them.
    dark: {
      label: 'Dark (cursed dominions)', folk: 'grave folk', home: 'cursed|swamp|forest',
      A: ['Bar', 'Cair', 'Dol', 'Dun', 'Eld', 'Gaunt', 'Grav', 'Hol', 'Mor', 'Mourn', 'Nev', 'Noc', 'Rav', 'Sor', 'Thren', 'Umb', 'Vel', 'Wen', 'Yew', 'Ash'],
      B: ['ath', 'eth', 'gaunt', 'grave', 'moor', 'oth', 'rath', 'vane', 'wych', 'os', 'rim', 'mourn', 'holm', 'ow', 'wen', 'shade', 'ral', 'en', 'dirge', ['mire', 'swamp|lake']],
      pre: ['Grey', 'Raven', 'Ash', 'Crow', 'Mist', 'Yew', 'Dusk', 'Pale', 'Moth', 'Owl', 'Mourn', 'Gloom'],
      suf: ['hollow', 'moor', 'barrow', 'gate', 'wick', 'fall', 'spire', 'stow', 'grave', 'crypt', ['mire', 'swamp|lake']],
      lead: ['Old ', 'Fallen '],
      nation: ['The Haunted Kingdom of X', 'The Grey Dominion of X', 'The Shadow Realm of X', 'The Mourning Crown of X', 'Kingdom of X'],
      province: ['Barony of X', 'Gravelands of X', 'March of X', ['The X Blight', 'cursed'], ['The Y Moors', 'high|swamp|cursed']],
      lake: ['Black Mere of X', 'The Still Water of X', 'Lake X'],
      sig: ['grave', 'barrow', 'moor', 'crypt', 'wick', 'fall'],
      good: {
        folk: 'grave wardens',
        A: ['Ald', 'Bar', 'Cair', 'Dol', 'Eld', 'Hal', 'Lan', 'Mern', 'Nev', 'Sel', 'Sol', 'Than', 'Vel', 'Ves', 'Wen', 'Yew', 'Aev', 'Orl', 'Ael', 'Ilen'],
        B: ['ael', 'and', 'ane', 'eth', 'ian', 'ith', 'or', 'os', 'wen', 'wych', 'yn', 'ath', 'ine', 'ora', 'el', 'holm', 'ar', 'is', 'ard', ['mere', 'lake|swamp']],
        pre: ['Lantern', 'Candle', 'Silver', 'Ash', 'Grey', 'Yew', 'Bell', 'Lamp', 'Moth', 'Cairn', 'Willow', 'Dove'],
        suf: ['watch', 'vigil', 'rest', 'ward', 'light', 'barrow', 'gate', 'keep', 'cairn', 'haven', 'bell', 'stow'],
        lead: ['Old ', 'Saint '],
        nation: ['The Vigil of X', 'The Warden Kingdom of X', 'The Lantern Realm of X', 'The Penitent Crown of X', 'The Hallowed Graves of X', 'The Grey Vigil of X'],
        province: ['Wardenry of X', 'Vigil of X', 'The Y Watch', 'Rest of X', 'Gravelands of X', ['The X Barrows', 'cursed|high']],
        lake: ['The Still Mere of X', 'Lake X', 'The Y Water'],
        sig: ['vigil', 'watch', 'ward', 'rest', 'cairn', 'light'],
      },
      evil: {
        folk: 'necromancer kings', words: 0.6,
        A: ['Bal', 'Drak', 'Gul', 'Hex', 'Kor', 'Mal', 'Mor', 'Nec', 'Nar', 'Sang', 'Thrag', 'Vor', 'Xul', 'Zorn', 'Vex', 'Lich', 'Ghul', 'Azg', 'Kel', 'Zul'],
        B: ['ath', 'eth', 'gath', 'oth', 'rath', 'reth', 'thul', 'vek', 'drek', 'ul', 'ash', 'mor', 'zeth', 'nok', 'grim', 'azar', 'ruk', 'this', 'gor', 'vane'],
        pre: ['Bone', 'Black', 'Grim', 'Ash', 'Lich', 'Crow', 'Iron', 'Night', 'Pale', 'Raven', 'Dread', 'Blight', 'Skull', 'Plague'],
        suf: ['gate', 'spire', 'hold', 'fall', 'wick', 'moor', 'crypt', 'barrow', 'keep', 'grave', 'tomb', 'maw', ['mire', 'swamp|lake']],
        lead: ['Fallen ', 'Black '],
        nation: ['Necrocracy of X', 'The Dread Dominion of X', 'The Bone Throne of X', 'Dominion of X', ['The Lich Kingdom of X', 'big']],
        province: ['Dreadmarch of X', 'Thralldom of X', 'Necropolis of X', 'Charnel of X', ['The X Blight', 'cursed'], ['The Y Barrows', 'high|cursed']],
        lake: ['Black Mere of X', 'The Drowning Pool of X', 'Lake X'],
        sig: ['crypt', 'barrow', 'gate', 'spire', 'grave', 'tomb'],
      },
      primitive: {
        folk: 'barrow clans', words: 0.4, shun: ['gate', 'spire', 'keep', 'crypt'],
        pre2: ['Bone', 'Crow', 'Rat', 'Worm', 'Ash', 'Grey', 'Cold', 'Hollow', 'Moth', 'Owl', 'Old', ['Carrion', 'evil'], ['Maggot', 'evil'], ['Candle', 'good']],
        suf2: ['barrow', 'cairn', 'pit', 'bone', 'den', 'hole', 'mound', 'stone', 'hollow', 'heap', 'howe', ['bog', 'swamp'], ['rot', 'evil']],
        lead: ['Old '], tail: [' Barrow', ' Cairn', ' Pit'],
        nation: ['The Barrow Clans of X', 'The X Clans', 'The Grave Tribes of X', 'The Bone Clans of X', 'The Y Clans', 'Clanlands of X'],
        province: ['Clan X', 'The X Barrows', 'Gravelands of X', 'Bonefields of X', ['The Y Moors', 'high|swamp|cursed']],
        good: {
          folk: 'cairn tenders',
          nation: ['The Cairn Tenders of X', 'The Barrow Keepers of X', 'The Mourners of X', 'The Vigil Clans of X', 'The Y Keepers', 'The Quiet Folk of X'],
          province: ['Clan X', 'The X Cairns', 'Rest of X', 'Vigil of X', ['The Y Barrows', 'cursed|high']],
        },
        evil: {
          folk: 'ghoul packs',
          nation: ['The Ghoul Packs of X', 'The X Devourers', 'The Carrion Clans of X', 'The Y Ghouls', 'The Hungry Dead of X', 'The Bone Gnawers of X'],
          province: ['The X Pack', 'Feeding Grounds of X', 'The Y Pits', 'Charnel of X', 'Boneyards of X'],
        },
      },
      advanced: {
        folk: 'embalmer guilds', words: 0.55, leads: 0.2,
        pre2: ['Grand', 'Marble', 'Obsidian', 'Silent', 'Eternal', 'Pale', 'Sable', 'High', 'Onyx', 'Ivory', ['Silver', 'good'], ['Lantern', 'good'], ['Lich', 'evil'], ['Dread', 'evil']],
        suf2: ['vault', 'spire', 'tomb', 'gate', 'crypt', 'obelisk', 'archive', 'court', 'tower', 'catacomb', ['light', 'good'], ['throne', 'evil']],
        lead: ['Fallen ', 'Old ', 'Great '], tail: [' Necropolis', ' Vault', ' Spire'],
        nation: ['The Mortuary Kingdom of X', 'The Embalmer Guilds of X', 'The Grey Empire of X', 'The Silent Empire of X', 'The Sepulchral Throne of X',
          ['The Tomb Cities of X', 'towns'], ['The Necropolis of X', 'small']],
        province: ['Necropolis of X', 'Barony of X', 'Gravelands of X', 'Mortuary of X', 'The X Catacombs', ['The Y Moors', 'high|swamp|cursed']],
        good: {
          folk: 'exorcist orders',
          nation: ['The Lantern Order of X', 'The Grand Vigil of X', 'The Silver Order of X', 'The Hallowed Republic of X', 'The Exorcist Kingdom of X', 'The Eternal Watch of X',
            ['The Warden Empire of X', 'big']],
          province: ['Commandery of X', 'Chapter of X', 'Priory of X', 'Grand Vigil of X', 'The Y Watch', ['The X Barrows', 'cursed|high']],
        },
        evil: {
          folk: 'lich emperors',
          nation: ['The Lich Empire of X', 'The Undying Empire of X', 'The Eternal Dominion of X', 'The Grand Necrocracy of X', 'The Deathless Throne of X', 'The Bone Empire of X',
            'The Dust Empire of X'],
          province: ['Necropolis of X', 'Thrall Province of X', 'Dread Prefecture of X', 'Charnel Province of X', 'Phylactery of X', ['The X Blight', 'cursed']],
        },
      },
    },
    infernal: {
      label: 'Fire (ashland thrones)', folk: 'ashland lords', home: 'volcano|peaks|desert',
      A: ['Ash', 'Brim', 'Char', 'Drac', 'Emb', 'Ign', 'Kal', 'Mag', 'Obs', 'Pyr', 'Scor', 'Sulf', 'Vulc', 'Zar', 'Blaz', 'Cind', 'Fum', 'Tor', 'Ruk', 'Vyr'],
      B: ['ax', 'ar', 'ath', 'eon', 'is', 'mar', 'nox', 'os', 'rak', 'ros', 'rax', 'thar', 'yx', 'on', 'uum', 'zeth', 'gar', 'ion'],
      pre: ['Ash', 'Cinder', 'Ember', 'Fire', 'Brim', 'Smoke', 'Slag', 'Obsidian', 'Char', 'Magma', 'Scorch', 'Flame'],
      suf: ['forge', ['peak', 'peaks|volcano'], ['crag', 'high|volcano'], 'fall', 'hold', 'maw', 'gate', 'spire', 'heart', 'reach'],
      nation: ['The Ember Throne of X', 'Dragon Kingdom of X', ['The Cinder Dominion of X', 'volcano'], ['The Obsidian Kingdom of X', 'big'], 'The Y Throne'],
      province: ['Ember March of X', ['The X Cinders', 'volcano'], 'Satrapy of X', ['The Y Fields', 'open|volcano']],
      lake: ['Lake X', 'The Boiling Mere of X', 'Y Pool'],
      sig: ['forge', 'ember', 'flame', 'spark', 'cinder', 'brand'],
      good: {
        folk: 'phoenix guardians',
        A: ['Aes', 'Aur', 'Bel', 'Bren', 'Cal', 'Fen', 'Hel', 'Ign', 'Kal', 'Lum', 'Phen', 'Pyr', 'Sol', 'Sun', 'Tor', 'Val', 'Ves', 'Vul', 'Zar', 'Eos'],
        B: ['ar', 'ara', 'eon', 'ion', 'is', 'ix', 'or', 'os', 'yx', 'ath', 'ael', 'ia', 'ium', 'ander', 'aris', 'on', 'una', 'andra', 'ius', 'eth'],
        pre: ['Phoenix', 'Hearth', 'Sun', 'Ember', 'Gold', 'Dawn', 'Forge', 'Lantern', 'Beacon', 'Flame', 'Bright', 'Copper'],
        suf: ['forge', 'hearth', 'light', 'hold', 'gate', 'spire', 'heart', 'reach', 'wing', 'rest', ['peak', 'peaks|volcano']],
        nation: ['The Phoenix Throne of X', 'The Hearthfire Kingdom of X', 'The Forge Realm of X', 'The Sun Forge of X', 'The Beacon Kingdom of X', ['The Sunfire Kingdom of X', 'big']],
        province: ['Ember March of X', 'Hearthlands of X', 'Forgehold of X', ['The X Cinders', 'volcano'], ['The Y Fields', 'open|volcano']],
        lake: ['Lake X', 'The Warm Mere of X', 'Y Pool'],
        sig: ['forge', 'hearth', 'flame', 'spark', 'beacon', 'wing'],
      },
      evil: {
        folk: 'dragon tyrants',
        A: ['Azg', 'Bal', 'Brim', 'Char', 'Drac', 'Ghar', 'Ign', 'Kaz', 'Mag', 'Mol', 'Pyr', 'Rag', 'Scor', 'Sulf', 'Vulc', 'Zar', 'Zeth', 'Gor', 'Ruk', 'Vyr'],
        B: ['ax', 'ath', 'goth', 'nox', 'rak', 'rax', 'thar', 'yx', 'uum', 'zeth', 'gar', 'ash', 'gul', 'mor', 'thrax', 'zul', 'kar', 'nar', 'oth', 'drak'],
        pre: ['Ash', 'Cinder', 'Brim', 'Smoke', 'Slag', 'Char', 'Scorch', 'Dragon', 'Wyrm', 'Sulphur', 'Hell', 'Doom'],
        suf: ['forge', 'fall', 'hold', 'gate', 'spire', 'scar', 'roost', 'rock', 'maw', 'pyre', ['peak', 'peaks|volcano'], ['crag', 'high|volcano']],
        nation: ['Tyranny of X', 'The Dragon Throne of X', 'The Brimstone Throne of X', 'The Ashen Dominion of X', ['The Cinder Dominion of X', 'volcano'], ['The Great Dragon Throne of X', 'big']],
        province: ['Ember March of X', 'Satrapy of X', 'Scorchlands of X', 'Thralldom of X', ['The X Cinders', 'volcano'], ['The Slag Pits of X', 'mine']],
        lake: ['The Boiling Mere of X', 'Lake X', 'Y Pool'],
        sig: ['forge', 'scar', 'cinder', 'brand', 'pyre', 'maw'],
      },
      primitive: {
        folk: 'cinder tribes', words: 0.4, shun: ['gate', 'spire', 'forge'],
        pre2: ['Lizard', 'Soot', 'Burnt', 'Red', 'Black', 'Smoke', 'Coal', 'Flint', 'Old', 'Char', 'Hot', 'Drake', ['Skull', 'evil'], ['Brand', 'evil']],
        suf2: ['ash', 'pit', 'vent', 'rock', 'scorch', 'coal', 'smoke', 'cave', 'glow', 'crack', 'heap', ['hearth', '!evil'], ['pyre', 'evil']],
        lead: ['Old '], tail: [' Vent', ' Rock', ' Pit'],
        nation: ['The Cinder Tribes of X', 'The X Tribes', 'The Ash Nomads of X', 'The Tribes of X', 'The Y Tribes', 'The Smoke Clans of X'],
        province: ['Clan X', 'Range of X', 'The Y Vents', 'Tribelands of X', ['The X Cinders', 'volcano']],
        good: {
          folk: 'fire dancers',
          nation: ['The Fire Dancers of X', 'The Ember Keepers of X', 'The Hearth Tribes of X', 'The X Tribes', 'The Y Dancers', 'The Kindled Folk of X'],
          province: ['Hearth of X', 'The X Embers', 'Tribelands of X', 'The Y Fires', 'Dancing Grounds of X'],
        },
        evil: {
          folk: 'scorch raiders',
          nation: ['The Scorch Raiders of X', 'The Burners of X', 'The X Horde', 'The Ash Horde of X', 'The Y Burners', 'The Wyrm Cults of X', 'The Brand Clans of X'],
          province: ['Warband of X', 'Burning Grounds of X', 'The Y Pyres', 'Scorchlands of X', 'The X Brands'],
        },
      },
      advanced: {
        folk: 'obsidian guilds', words: 0.55, leads: 0.2,
        pre2: ['Grand', 'Obsidian', 'Brass', 'Molten', 'Star', 'Crown', 'High', 'Adamant', 'Ruby', ['Golden', '!evil'], ['Sun', '!evil'], ['Dragon', '!good'], ['Hell', 'evil']],
        suf2: ['foundry', 'furnace', 'crucible', 'spire', 'citadel', 'gate', 'works', 'tower', 'bastion', 'kiln', 'mint', ['beacon', '!evil'], ['engine', 'evil']],
        lead: ['Great ', 'New '], tail: [' Citadel', ' Forge', ' Spire'],
        nation: ['The Obsidian Empire of X', 'The Forge Empire of X', 'The Magma Thrones of X', 'The Furnace Kingdom of X', 'The Ember Imperium of X', 'Empire of X',
          ['The Guild Cities of X', 'towns']],
        province: ['Satrapy of X', 'Forge District of X', 'Ember March of X', 'Province of X', 'The Y Foundries', ['The X Cinders', 'volcano']],
        good: {
          folk: 'sunforge sages',
          nation: ['The Sunforge Empire of X', 'The Phoenix Empire of X', 'The Beacon Republic of X', 'The Golden Forge of X', 'The Dawnfire Commonwealth of X', 'The Radiant Forge of X'],
          province: ['Forgehold of X', 'Hearthlands of X', 'Beacon of X', 'Province of X', 'The Y Forges', ['The X Cinders', 'volcano']],
        },
        evil: {
          folk: 'wyrm emperors',
          nation: ['The Dragon Empire of X', 'The Wyrm Imperium of X', 'The Brimstone Empire of X', 'The Infernal Throne of X', 'Dominion of X', 'The Ashen Imperium of X',
            'The Hellforge Empire of X'],
          province: ['Satrapy of X', 'Thralldom of X', 'Scorchlands of X', 'Tribute March of X', 'The Y Furnaces', ['The Slag Pits of X', 'mine']],
        },
      },
    },
    fungal: {
      label: 'Fungal (mushroom folk)', folk: 'mushroom folk', home: 'mushroom|forest|swamp',
      A: ['Bim', 'Blew', 'Chan', 'Fizz', 'Gill', 'Kip', 'Mor', 'Nib', 'Pip', 'Puff', 'Shii', 'Spor', 'Truf', 'Wim', 'Zib', 'Mycel', 'Tump', 'Nod', 'Pod', 'Quib'],
      B: ['bottle', 'bun', 'cap', 'dell', ['fen', 'swamp|water'], 'gill', 'kin', 'let', 'ling', 'nock', 'pot', 'puff', 'sprout', 'stool', 'tuck', 'wick', 'wort', 'ble'],
      pre: ['Spore', 'Toad', 'Morel', 'Puff', 'Gill', 'Mould', 'Truffle', 'Cap', 'Dapple', 'Moss', 'Button', 'Glow'],
      suf: ['hollow', 'dell', 'burrow', 'glade', 'ring', 'stool', 'bottom', 'nook', 'mound', 'patch'],
      nation: ['The Spore Principality of X', 'The Mycelial Realm of X', ['Toadstool Kingdom of X', 'mushroom'], 'The Y Burrows', 'Fairy-ring Realm of X'],
      province: ['Hollow of X', 'Ring of X', 'The Y Burrows', ['The X Sporewood', 'mushroom']],
      lake: ['X Puddle', 'Lake X', 'The Y Pond'],
      sig: ['shroom', 'cap', 'spore', 'gill', 'stool', 'puff'],
      good: {
        folk: 'glowcap folk',
        A: ['Bim', 'Bop', 'Dew', 'Glim', 'Honey', 'Lum', 'Mel', 'Mim', 'Nib', 'Pip', 'Pom', 'Puff', 'Tum', 'Twin', 'Wim', 'Zib', 'Fen', 'Lil', 'Pim', 'Glow'],
        B: ['bell', 'bun', 'cap', 'dell', 'kin', 'let', 'ling', 'low', 'nock', 'pot', 'puff', 'sprout', 'tuck', 'wick', 'wort', 'ble', 'bloom', 'glow', 'by', 'kle'],
        pre: ['Glow', 'Honey', 'Dew', 'Button', 'Lantern', 'Moon', 'Dapple', 'Fairy', 'Pearl', 'Morel', 'Truffle', 'Bright'],
        suf: ['cap', 'dell', 'glade', 'ring', 'nook', 'hollow', 'burrow', 'bloom', 'patch', 'glow', 'bell', 'bottom'],
        nation: ['The Fairy Rings of X', 'The Glowcap Kingdom of X', 'The Dewcap Realm of X', 'The Moot of X', 'The Lantern Hollows of X', ['Toadstool Kingdom of X', 'mushroom']],
        province: ['Hollow of X', 'Ring of X', 'The Y Burrows', 'Dell of X', 'Garden of X', ['The X Glowwood', 'mushroom']],
        lake: ['X Puddle', 'Lake X', 'The Y Pond', 'Dewpond of X'],
        sig: ['cap', 'glow', 'button', 'bell', 'ring', 'bloom'],
      },
      evil: {
        folk: 'rot courts',
        A: ['Mur', 'Ves', 'Sil', 'Nyx', 'Mor', 'Ulm', 'Vel', 'Sor', 'Hys', 'Mis', 'Tam', 'Usk', 'Oss', 'Ink', 'Wen', 'Yss', 'Lur', 'Qual', 'Morb', 'Zel'],
        B: ['cap', 'gill', 'kin', 'sel', 'wort', 'mel', 'tuck', 'nock', 'ris', 'thel', 'stool', 'ven', 'lock', 'dun', 'web', 'wick', 'len', 'rim', 'ling', ['mire', 'swamp|lake']],
        pre: ['Web', 'Ink', 'Pale', 'Veil', 'Brittle', 'Panther', 'Shroud', 'Ghost', 'Milk', 'Rot', 'Blight', 'Death', 'Mould'],
        suf: ['cap', 'gill', 'horn', 'bell', 'stool', 'ring', 'vault', 'hollow', 'burrow', 'knot', 'rot', 'mound'],
        nation: ['The Rot Court of X', 'The Pale Court of X', 'Tyranny of X', 'The Webcap Throne of X', 'Dominion of X', 'The Y Burrows', ['Deathcap Kingdom of X', 'mushroom']],
        province: ['Hollow of X', 'Ring of X', 'The Y Burrows', 'Cellars of X', 'Thrall-ring of X', ['The X Palewood', 'mushroom']],
        lake: ['X Sump', 'The Y Pool', 'Lake X'],
        sig: ['rot', 'mould', 'cap', 'gill', 'horn', 'stool'],
      },
      primitive: {
        folk: 'spore tribes', words: 0.4, shun: ['vault'],
        pre2: ['Slug', 'Snail', 'Beetle', 'Grub', 'Worm', 'Damp', 'Dew', 'Mud', 'Moss', 'Old', ['Blight', 'evil'], ['Maggot', 'evil']],
        suf2: ['log', 'stump', 'heap', 'patch', 'hole', 'moss', 'bed', 'nest', 'mulch', 'den', 'root', 'leaf', ['rot', 'evil']],
        lead: ['Old ', 'Little '], tail: [' Log', ' Stump', ' Patch'],
        nation: ['The Spore Tribes of X', 'The X Tribes', 'The Foragers of X', 'The Drifting Spores of X', 'The Y Tribes', 'The Colonies of X'],
        province: ['Colony of X', 'The X Patches', 'Ring of X', 'The Y Burrows', 'Foraging Grounds of X'],
        good: {
          folk: 'button folk',
          nation: ['The Button Folk of X', 'The X Rings', 'The Dew Gatherers of X', 'The Little Folk of X', 'The Y Folk', 'The Merry Rings of X'],
          province: ['Ring of X', 'The Y Patches', 'Dell of X', 'The X Beds', 'Hollow of X'],
        },
        evil: {
          folk: 'mould creepers',
          nation: ['The Mould Creepers of X', 'The Rot Swarms of X', 'The X Blight', 'The Creeping Rot of X', 'The Y Swarm', 'The Spore Plague of X'],
          province: ['Swarm of X', 'The X Rot', 'The Y Heaps', 'Blight Patches of X', 'Feeding Grounds of X'],
        },
      },
      advanced: {
        folk: 'spore guilds', words: 0.55, leads: 0.2,
        pre2: ['Great', 'Grand', 'Amber', 'Glass', 'Violet', 'Indigo', 'Silver', 'High', 'Royal', ['Lantern', '!evil'], ['Web', 'evil'], ['Pale', 'evil']],
        suf2: ['spire', 'vault', 'tier', 'gallery', 'market', 'tower', 'archive', 'works', 'cellar', 'terrace', 'bridge', ['garden', '!evil']],
        lead: ['Great ', 'New ', 'Upper ', 'Nether '], tail: [' Colony', ' Deep', ' Spire'],
        nation: ['The Mycelial Empire of X', 'The Spore Guilds of X', 'The Great Colony of X', 'The Fungal League of X', ['The United Colonies of X', 'towns'],
          ['The Toadstool Empire of X', 'mushroom']],
        province: ['Colony of X', 'Canton of X', 'Ring of X', 'The X Cellars', 'The Y Tiers', ['The X Sporewood', 'mushroom']],
        good: {
          folk: 'mycelial sages',
          nation: ['The Mycelial Commonwealth of X', 'The Glowcap Republic of X', 'The Lantern Empire of X', 'The Great Ring of X', 'The Thousand Rings of X', 'The Luminous Colonies of X'],
          province: ['Canton of X', 'Ring of X', 'Colony of X', 'Garden of X', 'The Y Tiers', ['The X Glowwood', 'mushroom']],
        },
        evil: {
          folk: 'blight hegemons',
          nation: ['The Blight Hegemony of X', 'The Rot Empire of X', 'The Pale Imperium of X', 'The Consuming Court of X', 'The Spore Dominion of X', ['The Deathcap Empire of X', 'mushroom']],
          province: ['Thrall Colony of X', 'Cellars of X', 'The X Rot', 'Blight Province of X', 'The Y Vaults', ['The X Palewood', 'mushroom']],
        },
      },
    },
  };
  // ---------- buildings ----------
  // A fortress, a farm, a harbour, a temple, a mine, a tower and ruins bear a title that says what stands there, and
  // every stage of each is a building of its own: a camp is no citadel, a homestead no manor, a shrine no cathedral.
  // In a title X is a made-up word of the people who name it, Y a compound of theirs and Z either; J is an
  // adjective and P a plural (of ADJ and PLU). A title with a condition is used only where that holds: the tags of
  // the word lists, and s1 to s5 for the stage (s12: stages 1 and 2, s345: 3 to 5, and so on for every run of them).
  // 'a&b': where both hold.
  //   BUILT: the titles that the peoples of one advancement share, for each class by stage (1 to 5): six or more
  //   different ones at every stage, so that no building of any people is short of names.
  //   CUSTOM: the titles a culture has of its own, at each advancement; and under good and evil what a people of
  //   that alignment adds to them. A building's name is one of the people's own most of the time (OWN: how often
  //   where five or more of them fit its stage; less often, in proportion, where fewer do), else a shared one.
  const BUILT = {
    primitive: {
      fort: [
        ['X Camp', 'Y Camp', 'The J Camp', 'Y Fires', 'Y Tents', 'Y Hides', 'Y Lodges', 'Y Wintering'],
        ['The Y Stockade', 'Y Palisade', 'X Ring', 'Y Thornwall', 'Y Fence', 'The J Stockade', 'Y Stakes'],
        ['X Hillfort', 'Y Ring', 'Y Mound', 'The Y Palisade', 'X Dun', 'Y Rath', 'Y Earthworks'],
        ['X Hillfort', 'The Great Ring of X', 'X Dun', 'Y Stronghold', 'Y Ramparts', 'The J Walls', 'Y Broch'],
        ['The Great Hillfort of X', 'The Great Ring of X', 'Y Ramparts', 'The J Stronghold', 'The High Dun of X', 'Y Earthworks', 'The Hundred Fires of X', ['The War-Seat of X', '!good']],
      ],
      farm: [
        ['Y Patch', 'Y Hut', 'Y Clearing', 'Y Plot', 'Y Garden', 'Y Fold', 'Y'],
        ['Y Patch', 'Y Croft', 'Y Clearing', 'Y Fold', 'Y Pasture', 'Y Pens', 'Y Huts'],
        ['Y Croft', 'Y Pasture', 'Y Herds', 'Y Fields', 'Y Pens', 'Y Gardens', 'Y Grazing'],
        ['Y Herds', 'X Pastures', 'Y Fields', 'Y Grazing', 'The Y Folds', 'Y Granary', 'The Y Plantings'],
        ['The Great Herds of X', 'X Pastures', 'The Y Fields', 'Y Granaries', 'The Y Storehouses', 'The Long Fields of X', 'X Grazing'],
      ],
      harbor: [
        ['Y Landing', 'Y Beach', 'Y Shallows', 'Y Nets', 'Y Rafts', 'Y Racks', 'Y'],
        ['X Landing', 'Y Beach', 'Y Shallows', 'Y Nets', 'Y Canoes', 'Y Weirs', 'Y'],
        ['X Landing', 'Y Strand', 'Y Moorings', 'Y Weirs', 'Y Canoes', 'Y Boats', 'Y'],
        ['X Landing', 'The Y Boats', 'Y Moorings', 'Y Strand', 'The Great Landing of X', 'Y Fleet', 'Y'],
        ['The Great Landing of X', 'The Hundred Boats of X', 'Y Moorings', 'X Strand', 'The Y Fleet', 'The Long Beach of X', 'Y'],
      ],
      temple: [
        ['The Y Stones', 'X Cairn', 'The J Stone', 'Y Totem', 'Spirit Tree of X', 'The J Pole', 'Y Offering'],
        ['The Y Stones', 'X Cairn', 'Y Circle', 'The J Totem', 'Spirit Well of X', 'Y Mound', 'The J Idol'],
        ['Y Circle', 'The Y Stones', 'The Old Stones of X', 'X Mound', 'The J Idol', 'Spirit House of X', 'The Y Ring'],
        ['The Great Circle of X', 'The Old Stones of X', 'X Barrow', 'The Y Henge', 'Ancestor Mound of X', 'The J Idols', 'Spirit House of X'],
        ['The Great Circle of X', 'The Great Henge of X', 'The Ancestor Stones of X', 'The Y Avenue', 'The Hundred Stones of X', 'The Spirit Hall of X'],
      ],
      mine: [
        ['Y Pit', 'Y Scrapes', 'Y Hole', 'X Diggings', 'Y Scratchings', 'Y Pickings'],
        ['Y Pit', 'X Diggings', 'Y Hole', 'The Y Scrapes', 'Y Burrow', 'Y Quarry'],
        ['Y Pits', 'X Diggings', 'Y Quarry', 'The Y Holes', 'Y Cuts', 'Y Seam'],
        ['The Y Pits', 'X Diggings', 'Y Quarries', 'The Deep Pits of X', 'Y Cuts', 'Y Seams', 'The Y Holes'],
        ['The Deep Pits of X', 'The Great Quarry of X', 'X Caves', 'The Y Warrens', 'The Hundred Pits of X', 'The Y Deeps'],
      ],
      tower: [
        ['Y Lookout', 'Y Perch', 'Y Rock', 'Y Watch', 'Y Roost', 'The J Watcher'],
        ['X Lookout', 'Y Watch', 'Y Beacon', 'Y Perch', 'The J Watcher', 'Y Signal Fire'],
        ['X Lookout', 'Y Beacon', 'The J Pillar', 'Y Stack', 'X Broch', 'Y Tor', 'The J Watcher'],
        ['Seer Rock of X', 'The J Pillar', 'X Broch', 'The Witch Stone of X', 'Y Tor', 'The Omen Tree of X', 'Y Needle'],
        ['The Great Pillar of X', 'The Sky Stone of X', 'The J Needle', 'X Broch', 'The High Tor of X', 'The Sky Ladder of X', 'The J Finger'],
      ],
      ruins: [
        ['The J Stones', 'Y Stones', 'The Old Stones of X', 'Y Circle', 'Y Cairns', 'The J Teeth', 'The Sleepers of X'],
        ['The Old Walls of X', 'Y Walls', 'The J Walls', 'Y Bones', 'The Elder Stones of X', 'Old X', 'The Forbidden Stones of X'],
        ['The Broken Tooth of X', 'The J Finger', 'The Fallen Stone of X', 'Old X', 'Y Stump', 'The Dead Tower of X'],
        ['The Old Walls of X', 'The Ghost Halls of X', 'The J Halls', 'Old X', 'The Fallen Halls of X', 'Y Bones', 'The Forbidden Hill of X'],
        ['The Dead City of X', 'The Ghost City of X', 'Old X', 'The Bones of X', 'The Forbidden City of X', 'The Elder Halls of X', 'The City of P'],
      ],
      quarry: [
        ['Y Stonepit', 'Y Scrapes', 'X Stones', 'Y Flints', 'The J Stonepit', 'Y Stonebreak'],
        ['Y Stonepit', 'X Quarry', 'Y Flints', 'The Y Cuts', 'Y Stonebreak', 'Y Quarry'],
        ['X Quarry', 'Y Quarry', 'The Y Cuts', 'Y Stonebreakers', 'Y Slabs', 'The J Quarry'],
        ['The Y Quarries', 'X Quarry', 'The Great Cut of X', 'Y Slabs', 'The Y Stonebreakers', 'The J Cliffs'],
        ['The Great Quarry of X', 'The Y Quarries', 'The Hundred Cuts of X', 'The Stone Fields of X', 'The J Cliffs', 'X Slabs'],
      ],
      forester: [
        ['Y Clearing', 'Y Stumps', 'Y Woodpile', 'X Felling', 'Y Axe', 'The J Clearing'],
        ['Y Clearing', 'X Felling', 'Y Stumps', 'Y Axes', 'Y Woodcutters', 'The J Clearing'],
        ['X Felling', 'Y Woodcutters', 'Y Axes', 'The Y Clearings', 'Y Timbers', 'Y Logs'],
        ['The Y Fellings', 'X Timbers', 'Y Woodcutters', 'The Y Clearings', 'The Long Stacks of X', 'Y Logs'],
        ['The Great Felling of X', 'X Timbers', 'The Y Clearings', 'The Hundred Axes of X', 'The Y Stacks', 'The J Timbers'],
      ],
    },
    civilized: {
      fort: [
        ['Camp X', 'Y Camp', 'The J Camp', 'Y Encampment', 'Y Leaguer', 'Y Muster', 'The J Tents', 'Y Picket'],
        ['Fort Z', 'Y Stockade', 'The J Fort', 'Y Palisade', 'Y Blockhouse', 'Z Outpost', 'Y Redoubt', 'Z Garrison'],
        ['Z Keep', 'Y Motte', 'Y Bailey', 'Y Hold', 'Fort X', 'The J Keep', 'Y Peel', 'Z Garrison'],
        ['Castle X', 'Z Castle', 'Z Keep', 'Y Hold', 'Y Stronghold', 'The J Keep', 'Y Donjon', 'Y Fastness'],
        ['Z Citadel', 'The J Citadel', 'Y Fastness', 'The Bastion of X', 'Z Fortress', 'Y Stronghold', 'The J Bulwark', 'Castle X', 'The Z Redoubt'],
      ],
      farm: [
        ['Y Homestead', 'Y Croft', 'Y Steading', 'Y Cot', 'Y Toft', 'Y Holding', 'Y'],
        ['Y Farmstead', 'Y Farm', 'Y Croft', 'Y Steading', 'Y Barton', 'Y Garth', 'Y Fold', 'Y'],
        ['Y Farm', 'Y Grange', 'Y Barton', 'Y Farmstead', 'Y Acres', 'Y Fields', 'Y Dairy', ['Y Mill', 'river'], 'Y'],
        ['Z Estate', 'Y Grange', 'Y Lodge', 'Y Park', 'Z Demesne', 'Z House', 'Y Chase', 'The Y Lands'],
        ['Z Manor', 'Z Hall', 'Y Court', 'Z House', 'Y Park', 'Y Place', 'Y Chase', 'Z Grange'],
      ],
      harbor: [
        ['Y Landing', 'Y Strand', 'Y Nets', 'Y Slip', 'Y Shallows', 'Y Hard', 'Z', 'Z'],
        ['Y Quay', 'Y Staithe', 'Y Hythe', 'Y Haven', 'Y Landing', 'Y Jetty', ['Y Cove', 'sea'], 'Z', 'Z'],
        ['Z Harbour', 'Port X', 'Z Haven', 'Y Quay', 'Y Anchorage', 'Y Moorings', 'Y Wharf', 'Z', 'Z'],
        ['Port X', 'Z Harbour', 'Z Docks', 'Y Wharf', 'Z Haven', 'Y Roads', 'Y Quays', 'Z', 'Z'],
        ['Port X', 'The Z Docks', 'The Free Port of X', 'Grand Harbour of X', 'Y Roads', 'The Port of X', 'Z Havens', 'The Z Quays', 'Z'],
      ],
      temple: [
        ['Shrine of P', 'Z Shrine', 'The J Shrine', 'Z Stones', 'Z Hermitage', 'The J Altar', 'Y Wayshrine', ['Y Cross', 'church'], ['The J Grotto', '!church']],
        ['Z Fane', ['Z Chapel', 'church'], ['Chapel of P', 'church'], ['The J Chapel', 'church'], ['Y Kirk', 'church'], ['Y Church', 'church'], ['Z Oratory', 'church'], ['Y Chantry', 'church'],
          ['Y Steeple', 'church'], ['Y Prayer Hall', '!church'], ['Y Oracle', '!church'], ['Z Hallow', '!church'], ['Z Shrine', '!church'], ['Shrine of P', '!church'], ['The J Altar', '!church']],
        ['Temple of P', 'Z Temple', 'The J Temple', 'Z Sanctuary', 'Z Fane', 'House of P', 'Hall of P', ['Z Tabernacle', 'church'], ['Y Church', 'church'], ['Z Oracle', '!church']],
        ['Z Monastery', 'Y Cloister', 'Z Hermitage', ['Z Abbey', 'church'], ['Z Priory', 'church'], ['Z Friary', 'church'], ['Z Convent', 'church'], ['Y Charterhouse', 'church'], ['Abbey of P', 'church'],
          ['Z Retreat', '!church'], ['Sanctuary of P', '!church'], ['Y Cells', '!church']],
        ['The Great Temple of X', 'The J Sanctum', 'The Grand Sanctuary of X', ['Z Cathedral', 'church'], ['Cathedral of P', 'church'], ['Z Minster', 'church'], ['Z Basilica', 'church'],
          ['The High Temple of X', '!church'], ['The Pantheon of X', '!church'], ['The Oracle of X', '!church']],
      ],
      mine: [
        ['Z Prospect', 'Y Diggings', 'Y Claim', 'Y Pit', 'Y Adit', 'Y Scrapes', 'The J Diggings'],
        ['Z Mine', 'Z Delve', 'Y Pit', 'Y Shaft', 'Y Workings', 'The J Mine', 'Y Drift'],
        ['Z Mine', 'Z Delve', 'Y Diggings', 'Y Workings', 'Y Lode', 'Y Pits', 'Y Stopes'],
        ['Z Mines', 'Z Deep', 'Y Lode', 'Y Works', 'Z Delves', 'Y Pithead', 'Y Stannary'],
        ['X Hold', 'X Deep', 'The Halls of X', 'X Delving', 'Y Vaults', 'The Deeps of X', 'The Underhalls of X'],
      ],
      tower: [
        ['Z Watch', 'Y Lookout', 'Y Beacon', 'Y Vigil', 'Y Outlook', 'The J Watch', 'Y Sentry'],
        ['Z Tower', 'Z Watch', 'Y Watchtower', 'Y Beacon', 'The J Tower', 'Y Ward', 'Y Lookout'],
        ['Z Tower', 'The J Tower', 'Tower of X', 'Y Turret', 'Z Broch', 'Y Pillar', 'Y Rook', 'Y Column', ['Y Belfry', 'church']],
        ['Tower of P', 'Spire of X', 'Z Spire', 'The J Tower', 'Z Observatory', 'Y Needle', 'The J Spire', 'Z Athenaeum', 'The Orrery of X'],
        ['The J Spire', 'Spire of P', 'The Spire of X', 'Z Pinnacle', 'The Great Tower of X', 'The Needle of X', 'Pillar of P', 'The High Tower of X'],
      ],
      ruins: [
        ['The J Stones', 'Z Stones', 'Y Henge', 'Y Circle', 'The Stones of X', 'Y Menhirs', 'Y Dolmen', 'Y Cairn'],
        ['Ruins of X', 'Old Z', 'Z Ruins', 'Y Walls', 'The J Walls', 'Fallen X', 'Y Remains', 'Lost X'],
        ['Ruins of X', 'The Broken Tower of X', 'Z Ruins', 'X\'s Folly', 'The Fallen Tower of X', 'Old Z', 'Y Stump'],
        ['Ruins of X', 'Old Castle X', 'The Fallen Keep of X', 'Z Ruins', 'X\'s Fall', 'The J Ruin', 'The Broken Halls of X', 'Fallen X'],
        ['Ruins of X', 'The Lost City of X', 'Fallen X', 'Old X', 'The Bones of X', 'The Silent City of X', 'Lost X', ['The Dead City of X', '!good']],
      ],
      quarry: [
        ['Y Stone Pit', 'Y Pit', 'Y Scar', 'The J Pit', 'Y Delf', 'X Stonepit'],
        ['X Quarry', 'Y Quarry', 'Y Delf', 'Y Scar', 'The J Quarry', 'Y Stonepit'],
        ['X Quarry', 'Y Quarries', 'The Y Cuts', 'Y Masons', 'X Stonecutters', 'Y Delf'],
        ['X Quarries', 'The Y Quarries', 'The Great Quarry of X', 'Y Masons', 'The Y Cuts', 'X Freestone'],
        ['The Great Quarry of X', 'X Stoneworks', 'The Y Quarries', 'The Masons’ Yard of X', 'The Royal Quarries of X', 'X Freestone'],
      ],
      forester: [
        ['Y Lodge', 'Y Clearing', 'X Coppice', 'Y Fell', 'The J Lodge', 'Y Woodpile'],
        ['Y Camp', 'X Fellings', 'Y Clearing', 'Y Coppice', 'Y Lodge', 'X Woodyard'],
        ['X Fellings', 'Y Sawpit', 'Y Woodyard', 'The Y Lodge', 'Y Hurst', 'X Foresters'],
        ['X Sawmill', 'Y Sawmill', 'Y Mill', 'X Timberyard', 'The Y Fellings', 'Y Woodyard'],
        ['X Timberworks', 'The Y Sawmills', 'The Great Timberyard of X', 'X Sawmills', 'The Y Yards', 'The Forest Lodge of X'],
      ],
    },
    advanced: {
      fort: [
        ['Camp X', 'Y Cantonment', 'The J Camp', 'Y Barracks', 'Y Muster', 'Y Outpost', 'Y Drillfield'],
        ['Fort X', 'Y Redoubt', 'Y Outpost', 'Y Blockhouse', 'Z Garrison', 'Y Battery', 'The J Fort'],
        ['Fort X', 'Z Keep', 'Z Garrison', 'Y Redoubt', 'Y Bastion', 'Z Barbican', 'Y Arsenal'],
        ['Castle X', 'Z Citadel', 'The Y Bastion', 'Z Fortress', 'Y Stronghold', 'The J Redoubt', 'Z Castle'],
        ['Z Citadel', 'The Great Citadel of X', 'The J Bastion', 'The Fortress of X', 'The Y Bulwark', 'The High Citadel of X', 'The Y Ramparts', 'The Star Fort of X'],
      ],
      farm: [
        ['Y Homestead', 'Y Holding', 'Y Smallholding', 'Y Tenancy', 'Y Lot', 'Y Farm', 'Y'],
        ['Y Farm', 'Y Farmstead', 'Y Holding', 'Y Grange', 'Y Dairy', 'Y Orchard', 'Y Tenancy'],
        ['Y Grange', 'Y Farm', 'Z Estate', 'Y Orchards', 'Y Dairy', ['Y Mill', 'river'], 'Y Vineyard', 'Y Acres'],
        ['Z Estate', 'Y Manor', 'Y Plantation', 'The Y Granaries', 'Y Vineyards', 'Z Villa', 'Y Park', 'Y Orchards'],
        ['Z Manor', 'Z Estate', 'Z Hall', 'Villa X', 'The Y Granaries', 'Z Court', 'The Y Estates', 'Y Park', 'Z House'],
      ],
      harbor: [
        ['Y Landing', 'Y Slip', 'Y Jetty', 'Y Fishery', 'Y Nets', 'Y Hard', 'Z'],
        ['Y Quay', 'Y Jetty', 'Y Fishery', 'Y Wharf', 'Y Haven', 'Y Mole', 'Z'],
        ['Port X', 'Z Harbour', 'Z Docks', 'Y Wharf', 'Y Quays', 'Y Mole', 'Z Haven', 'Z'],
        ['Port X', 'The Z Docks', 'Z Harbour', 'Y Wharves', 'Y Roads', 'Z Shipyards', 'The Y Quays', 'Z'],
        ['Port X', 'The Z Docks', 'The Grand Harbour of X', 'The X Arsenal', 'The X Shipyards', 'The Free Port of X', 'Y Roads', 'The Great Quays of X', 'Z'],
      ],
      temple: [
        ['Shrine of P', 'Z Shrine', 'The J Shrine', 'Y Wayshrine', 'The J Altar', 'Z Hermitage', ['Z Chapel', 'church'], ['Y Oratory', 'church'], ['Y Cross', 'church'], ['The J Grotto', '!church'],
          ['Z Stones', '!church']],
        ['Z Fane', ['Z Chapel', 'church'], ['Chapel of P', 'church'], ['The J Chapel', 'church'], ['Z Oratory', 'church'], ['Y Church', 'church'], ['Y Chantry', 'church'], ['Y Baptistery', 'church'],
          ['Y Kirk', 'church'], ['Y Prayer Hall', '!church'], ['Y Oracle', '!church'], ['Z Hallow', '!church'], ['Z Shrine', '!church'], ['Shrine of P', '!church'], ['The J Altar', '!church']],
        ['Temple of P', 'Z Temple', 'The J Temple', 'Z Sanctuary', 'House of P', 'Hall of P', 'Z Fane', ['Z Church', 'church'], ['Z Minster', 'church'], ['Z Tabernacle', 'church'], ['Z Oracle', '!church']],
        ['Z Monastery', 'College of X', 'Z Seminary', 'Y Cloister', 'Z Hermitage', ['Z Abbey', 'church'], ['Z Priory', 'church'], ['Z Charterhouse', 'church'], ['Z Retreat', '!church']],
        ['The Grand Temple of X', 'The J Sanctum', 'The Grand Sanctuary of X', 'The Great Temple of X', ['Z Cathedral', 'church'], ['Cathedral of P', 'church'], ['Z Basilica', 'church'], ['Z Minster', 'church'],
          ['Z Archabbey', 'church'], ['The High Temple of X', '!church'], ['The Pantheon of X', '!church'], ['The Oracle of X', '!church']],
      ],
      mine: [
        ['Z Prospect', 'Y Claim', 'Y Survey', 'Y Adit', 'Y Assay', 'Y Diggings', 'Y Trial Pit'],
        ['Z Mine', 'Y Shaft', 'Y Pit', 'Y Workings', 'Y Colliery', 'Y Quarry', 'Y Drift'],
        ['Z Mine', 'Y Workings', 'Y Lode', 'Y Quarries', 'Z Colliery', 'Y Pits', 'Y Stopes'],
        ['The Z Works', 'Z Mines', 'Y Foundry', 'Y Quarries', 'Y Smeltery', 'Y Lode', 'Z Pithead'],
        ['The Z Works', 'Royal Mines of X', 'The Great Mines of X', 'X Deep', 'The Y Foundries', 'X Hold', 'The Deepworks of X', 'Y Vaults'],
      ],
      tower: [
        ['Y Watch', 'Y Lookout', 'Y Beacon', 'Y Signal', 'Y Sentry', 'Y Post'],
        ['Z Tower', 'Y Watchtower', 'Y Beacon', ['Y Lighthouse', 'sea|lake'], 'Y Signal', 'Z Watch', 'Y Ward', ['Y Belfry', 'church']],
        ['Z Tower', 'Tower of X', 'Y Turret', 'Z Observatory', 'Y Clocktower', 'Y Rook', 'Y Column', ['Y Pharos', 'sea'], ['Y Belfry', 'church']],
        ['Tower of P', 'Z Observatory', 'Z Spire', 'Academy of X', 'Z Athenaeum', 'The J Tower', 'The Orrery of X'],
        ['The J Spire', 'The Spire of X', 'The Great Tower of X', 'Z Pinnacle', 'The Grand Observatory of X', 'The Needle of X', 'Spire of P', 'The Tower of P'],
      ],
      ruins: [
        ['The J Stones', 'Z Stones', 'Y Henge', 'The Stones of X', 'Y Megaliths', 'Y Circle', 'Y Dolmen', 'Y Menhirs', 'Y Cairn'],
        ['Ruins of X', 'Old Z', 'Z Ruins', 'Y Walls', 'Y Remains', 'The Foundations of X', 'Lost X'],
        ['Ruins of X', 'The Broken Tower of X', 'X\'s Folly', 'Old Z', 'The Fallen Tower of X', 'Y Remains', 'Z Ruins'],
        ['Ruins of X', 'Old Castle X', 'The Fallen Keep of X', 'X\'s Fall', 'The Broken Halls of X', 'The J Ruin', 'Z Ruins', 'The Relics of X'],
        ['Ruins of X', 'The Lost City of X', 'Old X', 'Fallen X', 'The Antiquities of X', 'The Silent City of X', 'Lost X', 'The Elder City of X'],
      ],
      quarry: [
        ['Y Stone Pit', 'Y Cutting', 'Y Trial Pit', 'The J Cutting', 'X Stonepit', 'Y Scar'],
        ['X Quarry', 'Y Cutting', 'Y Quarry', 'Y Stoneyard', 'The J Quarry', 'X Cut'],
        ['X Quarries', 'Y Stoneyard', 'The Y Cuttings', 'X Stonecutters', 'Y Masonworks', 'Y Quarry'],
        ['X Quarries', 'The Y Stoneworks', 'The Great Quarry of X', 'X Stoneyards', 'Y Masonworks', 'The Y Cuttings'],
        ['The X Stoneworks', 'The Great Quarries of X', 'Royal Quarries of X', 'The Y Stoneyards', 'The Marble Works of X', 'X Masonworks'],
      ],
      forester: [
        ['Y Lodge', 'Y Plot', 'X Coppice', 'Y Station', 'The J Lodge', 'Y Clearing'],
        ['Y Camp', 'X Fellings', 'Y Plantation', 'Y Woodyard', 'Y Station', 'X Coppice'],
        ['X Sawpit', 'Y Woodyard', 'Y Plantation', 'X Foresters', 'The Y Lodge', 'Y Timberyard'],
        ['X Sawmill', 'Y Sawmills', 'X Timberyard', 'The Y Mill', 'Y Lumberworks', 'The Y Plantations'],
        ['X Timberworks', 'The X Sawmills', 'The Great Timberyards of X', 'Royal Forestry of X', 'The Y Lumberworks', 'X Shipwood Yards'],
      ],
    },
  };
  const OWN = { primitive: 0.85, civilized: 0.65, advanced: 0.75, full: 5 };
  const CUSTOM = {
    // (the plains folk of the heartland, neutral and civilized, are the people the shared titles are those of)
    heartland: {
      civilized: {
        good: {
          fort: [['Y Pavilions', 's1'], ['Y Tiltyard', 's12'], ['Y Watch', 's123'], ['Fort X', 's23'], ['Y Gatehouse', 's23'], ['X Keep', 's34'], ['Castle X', 's345'], ['Y Garde', 's345'],
            ['The White Keep of X', 's45']],
          temple: [['Saint X\'s Well', 's1'], ['Y Cross', 's12'], ['X Chapel', 's123'], ['Y Chantry', 's23'], ['Abbey of Saint X', 's34'], ['Y Priory', 's34'], ['Y Minster', 's45'],
            ['Cathedral of Saint X', 's5']],
          farm: [['Y Farm', 's123'], ['Y Orchard', 's1234'], ['Y Meadows', 's123'], ['Y Dairy', 's23'], ['X Grange', 's34'], ['Y Vineyard', 's34'], ['Y Manor', 's45'], ['X Hall', 's5']],
          harbor: ['Y', ['Y Landing', 's12'], ['Y Quay', 's123'], ['X Haven', 's234'], ['Port X', 's345'], ['Port Saint X', 's45']],
          mine: [['Y Diggings', 's12'], ['Y Pit', 's123'], ['X Mine', 's234'], ['Y Workings', 's234'], ['Y Lode', 's345'], ['The Crown Mines of X', 's45']],
          tower: [['Y Beacon', 's123'], ['Y Watch', 's12'], ['X Tower', 's234'], ['Y Belfry', 's23'], ['Tower of Saint X', 's345'], ['The White Tower of X', 's45'], ['Y Spire', 's45']],
          ruins: [['The Hallowed Stones of X', 's1'], ['The Y Stones', 's1'], ['Old X', 's2345'], ['X\'s Rest', 's234'], ['The Fallen Keep of X', 's34'], ['Lost X', 's45']],
        },
        evil: {
          fort: [['Y Warcamp', 's12'], ['Y Pale', 's12'], ['Fort X', 's23'], ['Y Gaol', 's234'], ['X Keep', 's34'], ['Castle X', 's345'], ['Y Dungeon', 's345'], ['The Y Bastion', 's45'],
            ['The Iron Keep of X', 's45']],
          temple: [['The J Altar', 's12'], ['Y Reliquary', 's12'], ['Chapel of X', 's123'], ['Y Crypt', 's23'], ['Y Priory', 's34'], ['Temple of X', 's345'], ['The Black Minster of X', 's45']],
          mine: [['Y Pit', 's123'], ['Y Scrapes', 's12'], ['X Mine', 's234'], ['The Y Workings', 's234'], ['The Y Pits', 's345'], ['The Chain Mines of X', 's45']],
          farm: [['Y Croft', 's12'], ['Y Byre', 's12'], ['Y Steading', 's123'], ['X Grange', 's34'], ['Y Tithe Barn', 's34'], ['Y Demesne', 's45'], ['The Y Fief', 's45']],
          harbor: ['Y', ['Y Landing', 's12'], ['Y Hythe', 's123'], ['Port X', 's345'], ['Y Chains', 's45'], ['X Roads', 's45']],
          tower: [['Y Watch', 's12'], ['Y Gibbet', 's12'], ['Y Turret', 's23'], ['X Tower', 's234'], ['The J Tower', 's345'], ['Y Spike', 's345'], ['The Black Tower of X', 's45']],
          ruins: [['The J Stones', 's1'], ['Old X', 's2345'], ['Y Wreck', 's23'], ['The Burnt Walls of X', 's23'], ['The Broken Keep of X', 's34'], ['X\'s Doom', 's345']],
        },
      },
      primitive: {
        fort: [['X Camp', 's12'], ['The Y Stockade', 's123'], ['Y Ring', 's1234'], ['Y Dyke', 's234'], ['X Hillfort', 's345'], ['X Dun', 's345'], ['The Great Ring of X', 's45'], ['Y Ramparts', 's45']],
        temple: [['X Cairn', 's12'], ['Y Totem', 's12'], ['The Y Stones', 's123'], ['Y Barrow', 's23'], ['Y Circle', 's234'], ['The Old Stones of X', 's345'], ['The Y Henge', 's45'],
          ['The Long Barrow of X', 's45']],
        mine: [['The Y Scrapes', 's12'], ['Y Pit', 's123'], ['X Diggings', 's1234'], ['Y Flintpits', 's23'], ['The Y Quarry', 's345'], ['The Deep Pits of X', 's45']],
        farm: [['Y Patch', 's12'], ['Y Croft', 's123'], ['Y Fold', 's123'], ['X Pasture', 's234'], ['Y Herds', 's345'], ['The Y Fields', 's345'], ['X Grazing', 's45']],
        harbor: ['Y', ['Y Shallows', 's12'], ['X Landing', 's1234'], ['Y Weirs', 's23'], ['Y Boats', 's345'], ['The Great Landing of X', 's45']],
        tower: [['Y Lookout', 's12'], ['Y Beacon', 's123'], ['X Watch', 's123'], ['The J Watcher', 's234'], ['Y Tor', 's345'], ['X Broch', 's345'], ['The Seer Stone of X', 's45']],
        ruins: [['The Old Stones of X', 's1'], ['The J Stones', 's1'], ['Y Walls', 's23'], ['The Elder Walls of X', 's234'], ['Old X', 's2345'], ['Y Bones', 's345'], ['The Ghost Halls of X', 's45']],
        good: {
          fort: [['X Watch', 's123'], ['Y Beacon', 's12'], ['The Y Muster', 's12'], ['X Hill', 's234'], ['Y Bounds', 's345']],
          temple: [['Saint X\'s Well', 's12'], ['The Y Oak', 's12'], ['X Chapel', 's23'], ['Y Church', 's234'], ['Y Meeting House', 's345']],
          farm: [['Y Farm', 's123'], ['X Croft', 's12'], ['Y Allotments', 's12'], ['Y Orchard', 's234'], ['Y Mill', 's234'], ['Y Brewery', 's45'], ['Y Hall', 's5']],
          harbor: [['Y Landing', 's12'], ['Y Ferry', 's123'], ['X Quay', 's234'], ['Y Staithe', 's345']],
          mine: [['Y Clay Pit', 's12'], ['Y Diggings', 's123'], ['Y Quarry', 's234']],
          tower: [['Y Beacon', 's123'], ['Y Windmill', 's23'], ['Y Belfry', 's345'], ['The Y Folly', 's45']],
          ruins: [['The Y Stones', 's1'], ['Y Barrow', 's12'], ['The Bare Walls of X', 's234'], ['The Old Folly of X', 's345']],
        },
        evil: {
          fort: [['Y Spikes', 's12'], ['X Warcamp', 's123'], ['The Y Palisade', 's123'], ['The Skull Ring of X', 's345'], ['The War-Seat of X', 's45']],
          temple: [['Y Pyre', 's12'], ['The Y Hanging Tree', 's12'], ['X Altar', 's123'], ['The Skull Pile of X', 's234'], ['The Blood Stones of X', 's345']],
          mine: [['Y Hole', 's12'], ['The Slave Pits of X', 's345'], ['The Thrall Pits of X', 's45']],
          farm: [['Y Pens', 's123'], ['Y Shambles', 's23'], ['X Herds', 's345'], ['The Thrall Fields of X', 's45']],
          harbor: [['The Y Beach', 's12'], ['Y Wrecks', 's23'], ['The Reaver Landing of X', 's345']],
          tower: [['Y Skullpole', 's12'], ['The J Watcher', 's23'], ['Y Spike', 's234'], ['The War Horn of X', 's345']],
          ruins: [['The Skull Stones of X', 's1'], ['The Burnt Hall of X', 's234'], ['Y Ashes', 's345'], ['The Sacked City of X', 's5']],
        },
      },
      advanced: {
        fort: [['Y Barracks', 's12'], ['Y Cantonment', 's12'], ['Fort X', 's123'], ['Y Arsenal', 's23'], ['The Y Redoubt', 's234'], ['Castle X', 's34'], ['The Y Bastion', 's345'], ['X Citadel', 's45'],
          ['The Crown Fortress of X', 's5']],
        temple: [['Y Oratory', 's12'], ['Y Chantry', 's12'], ['Y Parish', 's123'], ['Y Church', 's23'], ['X Abbey', 's34'], ['College of X', 's34'], ['Y Minster', 's345'], ['X Cathedral', 's5'],
          ['The Grand Temple of X', 's5']],
        mine: [['Y Survey', 's1'], ['Y Shaft', 's12'], ['X Quarries', 's234'], ['Y Colliery', 's234'], ['Y Foundry', 's345'], ['The X Works', 's345'], ['Royal Mines of X', 's45']],
        farm: [['Y Holding', 's12'], ['Y Tenancy', 's12'], ['Y Dairy', 's23'], ['Y Grange', 's234'], ['X Estate', 's345'], ['The Y Granaries', 's345'], ['Y Manor', 's45'], ['Y Park', 's45']],
        harbor: ['Y', ['Y Jetty', 's12'], ['Y Fishery', 's12'], ['Y Wharf', 's234'], ['X Harbour', 's234'], ['Port X', 's345'], ['The X Docks', 's45'], ['X Shipyards', 's45']],
        tower: [['Y Beacon', 's12'], ['Y Signal', 's12'], ['Y Belfry', 's23'], ['X Tower', 's234'], ['Y Clocktower', 's34'], ['X Observatory', 's45'], ['Academy of X', 's45'], ['The Y Spire', 's45']],
        ruins: [['The Y Stones', 's1'], ['Y Megaliths', 's1'], ['Ruins of X', 's234'], ['The Foundations of X', 's23'], ['Old X', 's2345'], ['X\'s Folly', 's3'], ['The Antiquities of X', 's45'],
          ['The Lost City of X', 's5']],
      },
    },
    sylvan: {
      civilized: {
        fort: [['The Y Thornwall', 's12'], ['Y Sentinels', 's12'], ['X Watch', 's123'], ['Y Ward', 's1234'], ['X Vigil', 's234'], ['The Guarded Glade of X', 's34'], ['Tower of X', 's345'],
          ['X Greenhold', 's345'], ['The Hidden Hold of X', 's45']],
        temple: [['Shrine of the Y', 's12'], ['The Y Tree', 's12'], ['Grove of X', 's1234'], ['X Glade', 's23'], ['Y Hallow', 's234'], ['The Moonwell of X', 's234'], ['X Sanctuary', 's345'],
          ['The Singing Grove of X', 's45'], ['The Elder Tree of X', 's45']],
        farm: [['Y Glade', 's12'], ['Y Bower', 's12'], ['Y Hazels', 's12'], ['Y Garden', 's123'], ['Y Vines', 's23'], ['X Orchard', 's234'], ['X Arbor', 's345'], ['The Y Gardens', 's345'],
          ['The Y Orchards', 's45']],
        harbor: ['Y', ['Y Shallows', 's12'], ['Y Strand', 's123'], ['X Mooring', 's123'], ['X Haven', 's2345'], ['The Y Haven', 's345'], ['X Havens', 's45'], ['The Swan Quays of X', 's45']],
        mine: [['Y Hollow', 's12'], ['Y Seam', 's123'], ['Y Delve', 's1234'], ['X Quarry', 's234'], ['X Gemdelve', 's345'], ['The Y Lode', 's345'], ['The Deep Roots of X', 's45']],
        tower: [['Y Eyrie', 's12'], ['Y Perch', 's12'], ['The Y Bough', 's12'], ['X Tower', 's234'], ['Y Needle', 's345'], ['X Spire', 's345'], ['Tower of the Y', 's345'], ['The Star Tower of X', 's45']],
        ruins: [['The Sleeping Stones of X', 's1'], ['The Y Stones', 's1'], ['Y Ring', 's1'], ['The Forsaken Bower of X', 's23'], ['The Overgrown Tower of X', 's3'], ['Old X', 's2345'], ['Lost X', 's2345'],
          ['The Faded Halls of X', 's345'], ['X-that-was', 's45']],
        good: {
          fort: [['The Silver Ward of X', 's345']], temple: [['The Starwell of X', 's234'], ['The White Tree of X', 's345']], tower: [['The Dawn Tower of X', 's345']],
        },
        evil: {
          fort: [['The Y Snare', 's123'], ['X Spire', 's345'], ['The Thorn Keep of X', 's345']], temple: [['Shrine of X', 's12'], ['Altar of X', 's123'], ['The Y Grove', 's234'], ['The Bleeding Tree of X', 's345']],
          tower: [['Y Web', 's12'], ['The Night Needle of X', 's345']], ruins: [['The Strangled Halls of X', 's345']],
        },
      },
      primitive: {
        fort: [['X Lookout', 's12'], ['Y Hide', 's12'], ['The Y Thicket', 's123'], ['Y Thornwall', 's1234'], ['Y Deadfall', 's23'], ['Y Hedge', 's234'], ['The Thorn Ring of X', 's345'],
          ['The Great Thicket of X', 's45']],
        temple: [['The Y Stones', 's12'], ['The Y Pool', 's12'], ['The Y Tree', 's123'], ['The Antler Shrine of X', 's23'], ['X Glade', 's234'], ['Spirit Grove of X', 's2345'],
          ['The Dancing Ring of X', 's345'], ['The Mother Tree of X', 's45']],
        mine: [['Y Burrow', 's12'], ['Y Flints', 's12'], ['Y Pit', 's123'], ['The Y Clay', 's23'], ['X Diggings', 's1234'], ['Y Quarry', 's345'], ['The Deep Roots of X', 's45']],
        farm: [['Y Patch', 's12'], ['Y Berries', 's12'], ['Y Hazels', 's123'], ['Y Hives', 's23'], ['X Clearing', 's1234'], ['The Y Groves', 's345'], ['X Forage', 's345']],
        harbor: ['Y', ['Y Shallows', 's12'], ['Y Reeds', 's12'], ['X Landing', 's1234'], ['Y Canoes', 's234'], ['The Y Bank', 's345'], ['The Willow Landing of X', 's45']],
        tower: [['Y Perch', 's12'], ['Y Nest', 's12'], ['X Lookout', 's123'], ['The Y Bough', 's234'], ['The Tall Tree of X', 's345'], ['Y Crown', 's345'], ['The Owl Tree of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Elder Stones of X', 's1'], ['The Moss Walls of X', 's23'], ['The Forbidden Glade of X', 's234'], ['Old X', 's2345'], ['Y Bones', 's345'],
          ['The Root-bound Halls of X', 's45']],
      },
      advanced: {
        fort: [['Y Guardhall', 's12'], ['Y Ward', 's123'], ['The Y Rampart', 's23'], ['Tower of X', 's234'], ['X Spire', 's345'], ['The Y Citadel', 's45'], ['The High Ward of X', 's45'],
          ['The Crystal Bastion of X', 's5']],
        temple: [['Y Shrine', 's12'], ['The Y Fount', 's12'], ['Temple of the Y', 's234'], ['X Sanctuary', 's234'], ['Y Cloister', 's34'], ['The Starhall of X', '!evil&s345'],
          ['The Moonless Shrine of X', 'evil&s345'], ['Academy of X', 's45'], ['The High Temple of X', 's5']],
        mine: [['Y Seam', 's12'], ['X Quarry', 's1234'], ['Y Silverworks', 's34'], ['The Y Delve', 's2345'], ['X Gemworks', 's345'], ['The Crystal Halls of X', 's45']],
        farm: [['Y Garden', 's12'], ['Y Arbor', 's12'], ['Y Gardens', 's234'], ['X Orchards', 's234'], ['The Y Vineyards', 's345'], ['House of X', 's45'], ['The Y Pleasance', 's45'], ['X Park', 's45']],
        harbor: ['Y', ['Y Mooring', 's12'], ['Y Slip', 's12'], ['The Y Haven', 's234'], ['X Harbour', 's34'], ['X Havens', 's345'], ['The White Quays of X', 's45'], ['The Swan Harbour of X', 's5']],
        tower: [['Y Lantern', 's12'], ['Y Watch', 's12'], ['X Tower', 's23'], ['Tower of the Y', 's234'], ['X Spire', 's345'], ['The Y Observatory', 's45'], ['Y Pinnacle', 's45'],
          ['The Crystal Spire of X', 's5']],
        ruins: [['The Y Stones', 's1'], ['The First Stones of X', 's1'], ['The Memory of X', 's234'], ['The Broken Spire of X', 's34'], ['Old X', 's2345'], ['Lost X', 's2345'],
          ['The Faded Court of X', 's345'], ['The Fallen Towers of X', 's45']],
      },
    },
    mountain: {
      civilized: {
        fort: [['Y Guardpost', 's12'], ['Y Wall', 's12'], ['Y Shieldhall', 's23'], ['Fort X', 's23'], ['Y Gate', 's1234'], ['X Hold', 's345'], ['Karak X', 's345'], ['Y Bulwark', 's345'],
          ['The Iron Gate of X', 's45']],
        temple: [['Y Runestone', 's12'], ['Y Hearth', 's12'], ['The Y Anvil', 's123'], ['Ancestor Shrine of X', 's23'], ['Hall of X', 's234'], ['The Oathstone of X', 's234'], ['Y Tombs', 's34'],
          ['Ancestor Hall of X', 's45'], ['The Stone Fathers of X', 's45']],
        farm: [['Y Fold', 's12'], ['Y Goatfold', 's12'], ['Y Terraces', 's1234'], ['X Steading', 's23'], ['Y Brewhouse', 's23'], ['Y Malthouse', 's34'], ['The Y Granary', 's345'],
          ['The Y Breweries', 's45'], ['X Halls', 's5']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Jetty', 's12'], ['X Wharf', 's234'], ['Y Stonequay', 's234'], ['X Docks', 's345'], ['Port X', 's345'], ['The Iron Quay of X', 's45']],
        mine: [['X Diggings', 's12'], ['Y Shaft', 's12'], ['Y Seam', 's123'], ['Y Delve', 's1234'], ['Y Lode', 's234'], ['X Deep', 's345'], ['Khaz X', 's45'], ['The Y Deeps', 's45']],
        tower: [['Y Watch', 's12'], ['Y Beacon', 's12'], ['Y Horn', 's12'], ['Y Belltower', 's23'], ['X Tower', 's234'], ['The Y Pillar', 's345'], ['The High Watch of X', 's345'],
          ['The Rune Tower of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Rune Stones of X', 's1'], ['The Sealed Gate of X', 's234'], ['Old X', 's2345'], ['Fallen X', 's2345'], ['The Broken Hold of X', 's345'],
          ['The Lost Halls of X', 's45'], ['The Empty Deeps of X', 's45']],
        good: {
          fort: [['The Y Bulwark', 's345'], ['The Hearth Gate of X', 's345']], temple: [['The Hearth of X', 's234']], mine: [['The Y Lode', 's345'], ['The Golden Seam of X', 's45']],
        },
        evil: {
          fort: [['The Y Gate', 's234'], ['X Bastion', 's345'], ['The Chain Gate of X', 's45']], temple: [['The Black Anvil of X', 's345']],
          mine: [['X Pit', 's123'], ['The X Workings', 's234'], ['The Y Pits', 's345'], ['The Thrall Shafts of X', 's45']],
        },
      },
      primitive: {
        fort: [['The Y Ledge', 's12'], ['The Y Cave', 's12'], ['Y Wall', 's1234'], ['X Crag', 's1234'], ['Y Scarp', 's234'], ['X Hillfort', 's345'], ['The Stone Ring of X', 's345'],
          ['The Great Cave of X', 's45']],
        temple: [['X Cairn', 's12'], ['The Y Stones', 's123'], ['The Y Hearth', 's123'], ['The Bone Cairn of X', 's23'], ['Ancestor Cave of X', 's2345'], ['The Painted Cave of X', 's345'],
          ['The Stone Fathers of X', 's45']],
        mine: [['X Hole', 's12'], ['The Y Scratchings', 's12'], ['Y Flints', 's12'], ['Y Pit', 's123'], ['X Diggings', 's1234'], ['The Y Quarry', 's345'], ['The Deep Caves of X', 's45']],
        farm: [['Y Ledge', 's12'], ['Y Fold', 's123'], ['Y Caves', 's23'], ['X Goatfold', 's1234'], ['Y Terraces', 's2345'], ['Y Herds', 's345'], ['The Y Pastures', 's345']],
        harbor: ['Y', ['Y Rocks', 's12'], ['Y Shingle', 's123'], ['X Landing', 's12345'], ['Y Rafts', 's234'], ['The Y Cove', 's345'], ['The Stone Landing of X', 's45']],
        tower: [['Y Ledge', 's12'], ['Y Perch', 's12'], ['X Lookout', 's123'], ['The Echo Stone of X', 's234'], ['Y Tor', 's2345'], ['The Y Pinnacle', 's345'], ['The Sky Seat of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Giant Stones of X', 's1'], ['The Fallen Wall of X', 's23'], ['The Old Caves of X', 's234'], ['Old X', 's2345'], ['Y Bones', 's345'],
          ['The Ghost Caves of X', 's45']],
      },
      advanced: {
        fort: [['Y Guardhall', 's12'], ['Y Gatehouse', 's12'], ['Y Battery', 's23'], ['Y Armoury', 's23'], ['Karak X', 's2345'], ['The Y Bastion', 's345'], ['X Citadel', 's45'],
          ['The Great Gate of X', 's45']],
        temple: [['Y Runestone', 's12'], ['The Y Anvil', 's12'], ['Runehall of X', 's234'], ['The Y Vault', 's234'], ['Ancestor Hall of X', 's345'], ['The Oath Hall of X', 's345'],
          ['The Great Forge of X', 's45'], ['The Lore Vault of X', 's45']],
        mine: [['Y Assay', 's1'], ['Y Shaft', 's12'], ['Y Adit', 's12'], ['The Y Lode', 's234'], ['The Y Smelters', 's34'], ['Y Foundry', 's345'], ['The X Deepworks', 's345'], ['Royal Mines of X', 's45']],
        farm: [['Y Fold', 's12'], ['Y Terraces', 's1234'], ['Y Malthouse', 's23'], ['Y Hopyards', 's23'], ['X Granaries', 's345'], ['The Y Breweries', 's345'], ['Y Brewhall', 's45'],
          ['The Y Storehalls', 's45']],
        harbor: ['Y', ['Y Jetty', 's12'], ['Y Slip', 's12'], ['X Locks', 's234'], ['X Docks', 's234'], ['Port X', 's345'], ['The Y Drydock', 's345'], ['The Iron Quays of X', 's45']],
        tower: [['Y Signal', 's12'], ['Y Horn', 's12'], ['Y Belltower', 's23'], ['X Tower', 's234'], ['The Y Chimney', 's34'], ['The Rune Tower of X', 's45'], ['The Y Observatory', 's45'],
          ['The Great Clock of X', 's45']],
        ruins: [['The Rune Stones of X', 's1'], ['The Y Stones', 's1'], ['The Sealed Gate of X', 's234'], ['The Broken Works of X', 's34'], ['Old X', 's2345'], ['The Cold Forges of X', 's345'],
          ['The Lost Halls of X', 's45'], ['The Flooded Deeps of X', 's45']],
      },
    },
    northern: {
      civilized: {
        fort: [['Y Shieldwall', 's12'], ['Y Garth', 's12'], ['Y Skans', 's23'], ['Fort X', 's23'], ['Y Hold', 's234'], ['X Borg', 's345'], ['The Y Ringfort', 's345'], ['The Jarl Hall of X', 's45']],
        temple: [['Y Runestone', 's12'], ['Y Horg', 's12'], ['The Y Stones', 's123'], ['Y Howe', 's123'], ['Hof of X', 's234'], ['Stave Hall of X', 's34'], ['X Hall', 's345'], ['The High Hof of X', 's45']],
        farm: [['Y Seter', 's12'], ['Y Byre', 's12'], ['Y Stead', 's123'], ['Y Thorp', 's23'], ['X Gard', 's234'], ['The Y Longhouse', 's345'], ['Y Odal', 's45'], ['X Gardar', 's45']],
        harbor: ['Y', ['Y Naust', 's12'], ['Y Strand', 's12'], ['X Vik', 's123'], ['Y Brygge', 's234'], ['X Havn', 's2345'], ['Port X', 's45'], ['The Longship Sheds of X', 's45']],
        mine: [['Y Pit', 's12'], ['Y Ironbog', 's12'], ['X Diggings', 's123'], ['X Mine', 's234'], ['Y Berg', 's234'], ['The Y Lode', 's345'], ['X Mines', 's45'], ['The Deep Mines of X', 's45']],
        tower: [['Y Varde', 's12'], ['Y Beacon', 's12'], ['Y Watch', 's123'], ['The Y Horn', 's23'], ['X Tower', 's234'], ['Y Kastal', 's34'], ['The Raven Tower of X', 's45'],
          ['The Rune Tower of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Ship Stones of X', 's1'], ['Y Howes', 's12'], ['The Burnt Hall of X', 's234'], ['Old X', 's2345'], ['The Fallen Borg of X', 's345'], ['Lost X', 's45'],
          ['The Frozen Halls of X', 's45']],
        good: { temple: [['The Sun Stone of X', 's12'], ['The Hearth Hof of X', 's234']] },
        evil: {
          temple: [['The Y Altar', 's123'], ['Blot-stones of X', 's1234'], ['X Howe', 's234']], fort: [['The Wolf Hall of X', 's345']], ruins: [['The Blood Howe of X', 's12']],
        },
      },
      primitive: {
        fort: [['Y Tents', 's12'], ['Y Snowwall', 's12'], ['The Y Palisade', 's123'], ['Y Wall', 's1234'], ['X Ring', 's1234'], ['X Hillfort', 's345'], ['The Bone Ring of X', 's345'],
          ['The Great Camp of X', 's45']],
        temple: [['The Y Cairn', 's12'], ['Spirit Pole of X', 's123'], ['The Y Stones', 's123'], ['X Howe', 's234'], ['The Drum Ground of X', 's234'], ['The Tusk Circle of X', 's345'],
          ['The Ancestor Howe of X', 's45']],
        mine: [['Y Flints', 's12'], ['Y Bonefield', 's12'], ['Y Pit', 's123'], ['The Y Ironbog', 's23'], ['X Diggings', 's1234'], ['The Y Quarry', 's345'], ['The Deep Pits of X', 's45']],
        farm: [['Y Fold', 's12'], ['Y Racks', 's12'], ['Y Wintering', 's23'], ['Y Herds', 's1234'], ['X Pasture', 's234'], ['The Reindeer Grounds of X', 's345'], ['The Great Herd of X', 's45']],
        harbor: ['Y', ['Y Beach', 's12'], ['Y Skerries', 's12'], ['X Landing', 's1234'], ['X Strand', 's234'], ['Y Boats', 's345'], ['The Whale Beach of X', 's45']],
        tower: [['Y Cairn', 's12'], ['Y Lookout', 's12'], ['X Watch', 's123'], ['The Y Pole', 's23'], ['The Signal Fire of X', 's234'], ['The Ice Pillar of X', 's345'], ['The Tusk Tower of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Ship Stones of X', 's1'], ['The Old Howes of X', 's12'], ['The Giant Walls of X', 's234'], ['Old X', 's2345'], ['The Frozen Hall of X', 's345'],
          ['The Ghost Camp of X', 's45']],
      },
      advanced: {
        fort: [['Y Garrison', 's12'], ['Y Skans', 's12'], ['Fort X', 's123'], ['Y Kastal', 's23'], ['X Borg', 's2345'], ['The Great Hall of X', 's45'], ['The Y Citadel', 's45'], ['The Kingsborg of X', 's5']],
        temple: [['Y Runestone', 's12'], ['The Law Rock of X', 's12'], ['The Y Hof', 's1234'], ['X Kirk', 's234'], ['Stave Hall of X', 's234'], ['Y Cloister', 's34'], ['The Rune Hall of X', 's345'],
          ['The Great Kirk of X', 's5']],
        mine: [['Y Pit', 's12'], ['Y Shaft', 's12'], ['X Mines', 's234'], ['The Y Lode', 's234'], ['The X Works', 's345'], ['Y Ironworks', 's345'], ['The Crown Mines of X', 's45']],
        farm: [['Y Stead', 's12'], ['Y Seter', 's12'], ['X Gard', 's234'], ['Y Odal', 's34'], ['Y Estate', 's345'], ['The Y Granaries', 's345'], ['Y Meadhall', 's45'], ['The Kingsgard of X', 's5']],
        harbor: ['Y', ['Y Naust', 's12'], ['Y Brygge', 's123'], ['The Longship Sheds of X', 's34'], ['X Havn', 's2345'], ['Port X', 's345'], ['The X Shipyards', 's45'], ['The Y Kontor', 's45']],
        tower: [['Y Varde', 's12'], ['Y Beacon', 's12'], ['Y Kastal', 's234'], ['X Tower', 's234'], ['The Y Fyr', 'sea&s234'], ['The Rune Tower of X', 's45'], ['The Skald Tower of X', 's45'],
          ['The Star Tower of X', 's5']],
        ruins: [['The Ship Stones of X', 's1'], ['The Y Stones', 's1'], ['The Saga Stones of X', 's12'], ['The Burnt Hall of X', 's234'], ['Old X', 's2345'], ['The Fallen Borg of X', 's345'],
          ['The Drowned Havn of X', 's45'], ['The Silent Halls of X', 's45']],
      },
    },
    desert: {
      civilized: {
        fort: [['Y Camp', 's1'], ['Burj X', 's12'], ['Ribat X', 's123'], ['Fort X', 's23'], ['Qasr X', 's234'], ['Hisn X', 's34'], ['Kasbah X', 's345'], ['Qalat X', 's45']],
        temple: [['Shrine of X', 's12'], ['Maqam X', 's12'], ['The Y Minaret', 's234'], ['Zawiya X', 's234'], ['Temple of X', 's345'], ['The Y Dome', 's345'], ['Madrasa of X', 's45'],
          ['The Great Shrine of X', 's5']],
        farm: [['Y Well', 's12'], ['Y Palms', 's12'], ['Y Grove', 's123'], ['X Oasis', 'oasis'], ['Y Orchard', 's23'], ['Bustan X', 's234'], ['Gardens of X', 's2345'], ['The Y Terraces', 's345'],
          ['Y Plantation', 's45'], ['Dar X', 's45']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Strand', 's12'], ['Marsa X', 's123'], ['Y Quay', 's234'], ['Bandar X', 's2345'], ['Port X', 's345'], ['The Dhow Yards of X', 's45']],
        mine: [['Y Pit', 's12'], ['The Salt Pans of X', 's12'], ['X Diggings', 's123'], ['X Mine', 's234'], ['The Y Quarry', 's234'], ['X Pits', 's345'], ['The Y Workings', 's345'],
          ['The Turquoise Mines of X', 's45']],
        tower: [['Y Watch', 's12'], ['Y Beacon', 's12'], ['Burj X', 's1234'], ['Y Pillar', 's23'], ['The Y Minaret', 's234'], ['Manara X', 's345'], ['The Star Tower of X', 's45'], ['The Y Spire', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Worn Stones of X', 's1'], ['The Buried Walls of X', 's23'], ['Khirbat X', 's234'], ['The Broken Qasr of X', 's34'], ['Tell X', 's2345'], ['Old X', 's2345'],
          ['The Buried City of X', 's5']],
        good: { temple: [['The Y Fountain', 's123'], ['Gardens of X', 's234']], farm: [['The Rose Gardens of X', 's45']] },
        evil: {
          fort: [['The Brass Gate of X', 's345'], ['The Y Citadel', 's45']], temple: [['Tomb of X', 's1234'], ['The Y Ziggurat', 's345']], mine: [['The Slave Pits of X', 's345']],
        },
      },
      primitive: {
        fort: [['The Y Zareba', 's12'], ['The Y Tents', 's12'], ['X Watch', 's12'], ['The Y Camp', 's123'], ['Y Wall', 's234'], ['X Rock', 's1234'], ['The Red Rock of X', 's345'],
          ['The Hundred Tents of X', 's45']],
        temple: [['X Cairn', 's12'], ['The Y Rock', 's123'], ['The Y Stones', 's123'], ['Spirit Well of X', 's234'], ['The Star Stone of X', 's345'], ['The Painted Rock of X', 's345'],
          ['The Ancestor Well of X', 's45']],
        mine: [['Y Flints', 's12'], ['Y Scrapes', 's12'], ['Y Pit', 's123'], ['X Diggings', 's1234'], ['The Salt Pans of X', 's2345'], ['The Y Quarry', 's345'], ['The Copper Holes of X', 's45']],
        farm: [['Y Well', 's12'], ['Y Goats', 's12'], ['X Oasis', 'oasis'], ['Y Palms', 's123'], ['Y Herds', 's1234'], ['X Grazing', 's234'], ['The Y Wadi', 's345'], ['The Date Groves of X', 's45']],
        harbor: ['Y', ['Y Beach', 's12'], ['Y Shallows', 's12'], ['X Landing', 's1234'], ['Y Boats', 's234'], ['The Y Creek', 's345'], ['The Pearl Beach of X', 's45']],
        tower: [['Y Rock', 's12'], ['Y Cairn', 's12'], ['X Watch', 's123'], ['The Signal Rock of X', 's234'], ['The Y Pillar', 's2345'], ['The Wind Tower of X', 's345'], ['The Star Rock of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Dry Well of X', 's12'], ['The Ghost Tents of X', 's23'], ['The Buried Walls of X', 's234'], ['Tell X', 's2345'], ['Old X', 's2345'],
          ['The Buried City of X', 's45'], ['The City of P', 's5']],
      },
      advanced: {
        fort: [['Burj X', 's12'], ['Ribat X', 's12'], ['Y Barracks', 's12'], ['Qasr X', 's234'], ['The Y Arsenal', 's34'], ['Kasbah X', 's345'], ['Qalat X', 's345'], ['The Y Citadel', 's45'],
          ['The Citadel of X', 's45']],
        temple: [['Maqam X', 's12'], ['The Y Fountain', 's12'], ['The Y Minaret', 's234'], ['Madrasa of X', 's34'], ['The Y Dome', 's345'], ['House of Wisdom of X', 's45'], ['Observatory of X', 's45'],
          ['The Great Shrine of X', 's5']],
        mine: [['Y Assay', 's1'], ['Y Shaft', 's12'], ['The Salt Works of X', 's123'], ['The Y Quarries', 's234'], ['Y Gemcutters', 's34'], ['The X Works', 's345'], ['Royal Mines of X', 's45'],
          ['The Turquoise Mines of X', 's45']],
        farm: [['Y Garden', 's12'], ['Bustan X', 's123'], ['X Oasis', 'oasis'], ['Gardens of X', 's234'], ['The Y Orchards', 's345'], ['Y Plantation', 's345'], ['Dar X', 's45'],
          ['The Hanging Gardens of X', 's5']],
        harbor: ['Y', ['Marsa X', 's12'], ['Y Jetty', 's12'], ['Bandar X', 's2345'], ['Port X', 's345'], ['The Dhow Yards of X', 's345'], ['The X Docks', 's45'], ['The Spice Quays of X', 's45']],
        tower: [['Y Beacon', 's12'], ['Burj X', 's123'], ['The Wind Tower of X', 's23'], ['The Y Minaret', 's234'], ['Manara X', 's234'], ['Observatory of X', 's45'], ['The Star Tower of X', 's45'],
          ['The Y Spire', 's5']],
        ruins: [['The Worn Stones of X', 's1'], ['The Y Stones', 's1'], ['Khirbat X', 's234'], ['The Broken Dome of X', 's34'], ['Tell X', 's2345'], ['Old X', 's2345'], ['The Lost Bazaar of X', 's45'],
          ['The Buried City of X', 's5']],
        evil: { temple: [['The Y Ziggurat', 's345'], ['Great Tomb of X', 's45'], ['The Y Colossus', 's45']] },
      },
    },
    tropical: {
      civilized: {
        fort: [['Y Stockade', 's12'], ['Y Palisade', 's12'], ['The Y Watch', 's12'], ['Fort X', 's23'], ['Y Steps', 's234'], ['The Y Rampart', 's34'], ['X Stronghold', 's345'],
          ['The Jaguar House of X', 's345'], ['The Eagle House of X', 's45']],
        temple: [['X Altar', 's12'], ['The Y Idol', 's12'], ['Shrine of the Y', 's12'], ['The Y Stela', 's123'], ['Temple of the Y', 's234'], ['The Y Ballcourt', 's34'], ['Pyramid of X', 's345'],
          ['The Great Steps of X', 's45'], ['The Sun Pyramid of X', 's5']],
        farm: [['Y Milpa', 's12'], ['Y Clearing', 's12'], ['Y Gardens', 's123'], ['X Groves', 's234'], ['Y Terraces', 's2345'], ['The Cacao Groves of X', 's345'], ['The Floating Gardens of X', 's45'],
          ['X Plantation', 's45']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Canoes', 's12'], ['Y Bank', 's12'], ['X Moorings', 's234'], ['The Y Causeway', 's345'], ['Port X', 's345'], ['The Canoe Docks of X', 's45']],
        mine: [['Y Pit', 's12'], ['Y Diggings', 's12'], ['The Gold Washings of X', 's123'], ['X Quarry', 's234'], ['Y Workings', 's234'], ['The Jade Pits of X', 's234'],
          ['The Obsidian Cuts of X', 's345'], ['The X Quarries', 's45']],
        tower: [['Y Lookout', 's12'], ['Y Platform', 's12'], ['The Y Drum', 's12'], ['The Y Stela', 's23'], ['X Tower', 's234'], ['Y Steps', 's34'], ['The Star Tower of X', 's45'],
          ['The Y Observatory', 's45'], ['The Feathered Spire of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Strangled Stones of X', 's1'], ['The Y Mounds', 's12'], ['The Lost Steps of X', 's234'], ['The Overgrown Court of X', 's34'], ['Old X', 's2345'],
          ['The Sunken Pyramid of X', 's345'], ['The Lost City of X', 's5']],
        good: { temple: [['The Flower Shrine of X', 's12'], ['Sun Temple of X', 's345']], farm: [['X Gardens', 's234']] },
        evil: {
          temple: [['Altar of X', 's123'], ['Skull-rack of X', 's234'], ['Pyramid of the Y', 's345']], fort: [['The Jaguar Pit of X', 's23']], ruins: [['The Blood Steps of X', 's345']],
        },
      },
      primitive: {
        fort: [['X Lookout', 's12'], ['Y Stakes', 's12'], ['Y Thornwall', 's123'], ['Y Pitfalls', 's23'], ['The Y Palisade', 's1234'], ['X Stockade', 's2345'], ['The Tree Fort of X', 's345'],
          ['The Great Stockade of X', 's45']],
        temple: [['The Y Stones', 's12'], ['The Y Idol', 's123'], ['The Y Totems', 's23'], ['Spirit Tree of X', 's1234'], ['X Mound', 's234'], ['The Drum Circle of X', 's234'],
          ['The Mask House of X', 's345'], ['The Great Idol of X', 's45']],
        mine: [['Y Clay', 's12'], ['The Y Hole', 's12'], ['Y Pit', 's123'], ['The Y Washings', 's123'], ['X Diggings', 's1234'], ['The Y Quarry', 's345'], ['The Jade Stream of X', 's45']],
        farm: [['Y Patch', 's12'], ['Y Yams', 's12'], ['Y Burn', 's12'], ['X Clearing', 's1234'], ['Y Gardens', 's2345'], ['The Y Groves', 's345'], ['The Fruit Groves of X', 's45']],
        harbor: ['Y', ['Y Beach', 's12'], ['Y Bank', 's12'], ['Y Canoes', 's123'], ['The Y Mudflats', 's23'], ['X Landing', 's1234'], ['The Y Rafts', 's234'], ['The Great Canoes of X', 's45']],
        tower: [['Y Perch', 's12'], ['X Lookout', 's123'], ['The Y Drum', 's123'], ['Y Platform', 's23'], ['The Tall Tree of X', 's2345'], ['The Canopy Watch of X', 's345'], ['The Sky Tree of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Strangled Stones of X', 's1'], ['The Old Mounds of X', 's12'], ['The Stone Faces of X', 's234'], ['Old X', 's2345'], ['The Vine Halls of X', 's345'],
          ['The Monkey Halls of X', 's45'], ['The Forbidden City of X', 's5']],
      },
      advanced: {
        fort: [['Y Garrison', 's12'], ['Y Guardhouse', 's12'], ['The Y Rampart', 's23'], ['X Stronghold', 's234'], ['The Eagle House of X', 's345'], ['The Y Bastion', 's345'], ['X Citadel', 's45'],
          ['The Jaguar Citadel of X', 's5']],
        temple: [['The Y Stela', 's12'], ['X Altar', 's12'], ['Temple of the Y', 's234'], ['The Sun Stone of X', 's234'], ['Pyramid of X', 's34'], ['The Y Ballcourt', 's34'], ['Observatory of X', 's45'],
          ['The Calendar House of X', 's45'], ['Great Pyramid of X', 's5']],
        mine: [['Y Washings', 's12'], ['Y Cuts', 's12'], ['Y Pits', 's123'], ['The X Quarries', 's234'], ['Jade Works of X', 's345'], ['The Obsidian Works of X', 's345'], ['The Gold Terraces of X', 's45']],
        farm: [['Y Milpa', 's12'], ['Y Gardens', 's12'], ['Y Orchards', 's23'], ['Y Terraces', 's1234'], ['X Plantations', 's345'], ['Floating Gardens of X', 's345'], ['The Cacao Estates of X', 's45'],
          ['The Royal Gardens of X', 's5']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Moorings', 's12'], ['X Canals', 's234'], ['The Y Causeway', 's34'], ['Port X', 's345'], ['The Great Canal of X', 's45'], ['The Jade Quays of X', 's45']],
        tower: [['Y Platform', 's12'], ['The Y Drum', 's12'], ['The Y Stela', 's23'], ['X Tower', 's234'], ['The Y Steps', 's34'], ['Observatory of X', 's45'], ['The Star Tower of X', 's45'],
          ['The Feathered Spire of X', 's5']],
        ruins: [['The Y Stones', 's1'], ['The First Stela of X', 's1'], ['The Broken Causeway of X', 's23'], ['The Lost Steps of X', 's234'], ['Old X', 's2345'], ['The Sunken Pyramid of X', 's345'],
          ['The Silent Plaza of X', 's45'], ['The Lost City of X', 's5']],
      },
    },
    marsh: {
      civilized: {
        fort: [['Y Mound', 's12'], ['Y Palisade', 's12'], ['Y Crannog', 's123'], ['Fort X', 's23'], ['X Motte', 's23'], ['Y Dike', 's234'], ['The Y Causeway', 's34'], ['Castle X', 's345'],
          ['X Waterfort', 's345'], ['The Moated Keep of X', 's45']],
        temple: [['Y Well', 's12'], ['The Y Willow', 's12'], ['Y Shrine', 's12'], ['X Chapel', 's23'], ['Y Church', 's23'], ['The Stilt Chapel of X', 's23'], ['X Abbey', 's34'], ['Y Priory', 's34'],
          ['Y Minster', 's45'], ['The Isle Abbey of X', 's45']],
        farm: [['Y Patch', 's12'], ['Y Reedbeds', 's12'], ['Y Traps', 's12'], ['Y Croft', 's123'], ['Y Withies', 's23'], ['Y Meadows', 's234'], ['X Grange', 's34'], ['Y Polder', 's345'],
          ['The Y Levels', 's45'], ['X Hall', 's5']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Ferry', 's12'], ['Y Staithe', 's123'], ['Y Hithe', 's123'], ['X Lode', 's234'], ['Port X', 's345'], ['X Quay', 's345'], ['The Y Wharves', 's45']],
        mine: [['Y Peatcut', 's12'], ['Y Turbary', 's123'], ['The Y Ironbog', 's123'], ['Y Claypits', 's23'], ['X Diggings', 's234'], ['Y Saltern', 's234'], ['The Y Peatworks', 's345'],
          ['X Saltings', 's45']],
        tower: [['Y Beacon', 's12'], ['Y Lantern', 's12'], ['Y Stiltwatch', 's12'], ['Y Belfry', 's23'], ['X Tower', 's234'], ['The Marsh Light of X', 's234'], ['The Leaning Tower of X', 's34'],
          ['The Mist Tower of X', 's45'], ['The Y Spire', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Sunken Stones of X', 's1'], ['Y Hulks', 's23'], ['The Drowned Walls of X', 's234'], ['The Sunken Tower of X', 's3'], ['Old X', 's2345'],
          ['The Drowned Keep of X', 's4'], ['Lost X', 's45'], ['The Drowned City of X', 's5']],
        good: { temple: [['The Lily Shrine of X', 's12'], ['The Y Lilypool', 's123']], tower: [['The Lantern Stilts of X', 's234']] },
        evil: { temple: [['The Hag Stone of X', 's12'], ['The Y Cauldron', 's123']], tower: [['The Witch Tower of X', 's345']], fort: [['The Gibbet Mound of X', 's12']] },
      },
      primitive: {
        fort: [['Y Reedwall', 's12'], ['The Y Islet', 's12'], ['Y Mound', 's123'], ['The Y Palisade', 's123'], ['Y Stakes', 's23'], ['X Crannog', 's2345'], ['X Stiltfort', 's345'],
          ['The Great Crannog of X', 's45']],
        temple: [['The Y Stones', 's12'], ['The Y Willow', 's12'], ['Y Totem', 's12'], ['Spirit Pool of X', 's1234'], ['X Mound', 's234'], ['The Bog Shrine of X', 's234'],
          ['The Offering Pool of X', 's345'], ['The Bog Mother of X', 's45']],
        mine: [['Y Clay', 's12'], ['Y Mudpits', 's12'], ['X Diggings', 's123'], ['Y Peatcut', 's1234'], ['The Bog Oaks of X', 's34'], ['The Y Ironbog', 's2345'], ['The Great Peatcut of X', 's45']],
        farm: [['Y Patch', 's12'], ['Y Weirs', 's123'], ['Y Ponds', 's23'], ['Y Traps', 's1234'], ['X Reedbeds', 's2345'], ['The Eel Runs of X', 's345'], ['The Great Reedbeds of X', 's45']],
        harbor: ['Y', ['Y Rafts', 's12'], ['Y Punts', 's123'], ['X Landing', 's1234'], ['Y Staithe', 's2345'], ['The Y Channel', 's345'], ['The Hundred Punts of X', 's45']],
        tower: [['Y Perch', 's12'], ['Y Stilts', 's12'], ['X Lookout', 's123'], ['The Heron Pole of X', 's23'], ['The Y Platform', 's234'], ['The Wisp Light of X', 's345'], ['The Tall Stilts of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Sunken Stones of X', 's1'], ['The Drowned Mound of X', 's23'], ['The Sunken Walls of X', 's234'], ['Old X', 's2345'], ['The Lost Crannog of X', 's345'],
          ['The Bog Halls of X', 's45']],
      },
      advanced: {
        fort: [['Y Lockhouse', 's12'], ['Y Sconce', 's12'], ['Fort X', 's123'], ['The Y Dike', 's234'], ['X Waterfort', 's234'], ['The Y Ravelin', 's34'], ['The Y Bastion', 's345'],
          ['The Star Fort of X', 's45'], ['The Water Citadel of X', 's5']],
        temple: [['Y Chapel', 's12'], ['Y Oratory', 's12'], ['The Y Belfry', 's23'], ['Y Church', 's23'], ['Y Almshouse', 's34'], ['X Cloister', 's34'], ['The Y Minster', 's345'],
          ['Great Church of X', 's45'], ['X Cathedral', 's5']],
        mine: [['Y Turbary', 's12'], ['Y Claypits', 's12'], ['X Peatworks', 's234'], ['The Y Saltworks', 's234'], ['X Ironworks', 's345'], ['The Y Brickworks', 's345'], ['The Great Saltern of X', 's45']],
        farm: [['Y Croft', 's12'], ['Y Withies', 's12'], ['Y Dairy', 's23'], ['Y Polder', 's1234'], ['The Y Mills', 's234'], ['X Estate', 's345'], ['The Y Fields', 's345'], ['Y Manor', 's45'],
          ['The Great Polder of X', 's5']],
        harbor: ['Y', ['Y Staithe', 's12'], ['Y Ferry', 's12'], ['The Y Sluice', 's23'], ['X Docks', 's234'], ['Port X', 's345'], ['The X Wharves', 's345'], ['The Y Locks', 's345'],
          ['The Great Basin of X', 's45']],
        tower: [['Y Beacon', 's12'], ['Y Windmill', 's123'], ['Y Belfry', 's23'], ['X Tower', 's234'], ['The Y Lighthouse', 's234'], ['The Y Clocktower', 's34'], ['The Great Belfry of X', 's45'],
          ['X Observatory', 's45']],
        ruins: [['The Sunken Stones of X', 's1'], ['The Y Stones', 's1'], ['The Breached Dike of X', 's23'], ['The Drowned Mill of X', 's23'], ['The Drowned Keep of X', 's34'], ['Old X', 's2345'],
          ['The Silted Docks of X', 's45'], ['The Drowned City of X', 's5']],
        evil: { temple: [['The Y Cauldron', 's123'], ['Coven Hall of X', 's234'], ['The Black Minster of X', 's45']] },
      },
    },
    maritime: {
      civilized: {
        fort: [['Y Watch', 's12'], ['Torre X', 's12'], ['Y Battery', 's12'], ['Fort X', 's23'], ['Forte X', 's23'], ['Rocca X', 's234'], ['The Y Mole', 's34'], ['X Bastion', 's345'], ['Castel X', 's345'],
          ['The Sea Fort of X', 's45']],
        temple: [['Y Shrine', 's12'], ['Y Cross', 's12'], ['Y Oratory', 's12'], ['Chapel of the Y', 's123'], ['X Church', 's23'], ['The Mariner Chapel of X', 's23'], ['Santa X', '!evil&s234'],
          ['Abbey of X', 's34'], ['Y Campanile', 's34'], ['Basilica of X', 's45'], ['Duomo of X', 's5']],
        farm: [['Y Garden', 's12'], ['Y Grove', 's12'], ['Y Olives', 's123'], ['Y Farm', 's23'], ['Casa X', 's23'], ['Y Vineyard', 's1234'], ['Y Terraces', 's234'], ['Villa X', 's345'], ['X Estate', 's45'],
          ['The Y Vineyards', 's45']],
        harbor: ['Y', ['Y Cove', 's12'], ['Y Slip', 's12'], ['Cala X', 's12'], ['Marina X', 's23'], ['X Quay', 's234'], ['Porto X', 's2345'], ['Port X', 's345'], ['The Y Mole', 's345'],
          ['The X Docks', 's45']],
        mine: [['Y Pit', 's12'], ['Y Diggings', 's12'], ['Y Saltpans', 's123'], ['X Quarry', 's234'], ['Cava X', 's234'], ['Y Workings', 's234'], ['The Marble Cuts of X', 's345'], ['The X Quarries', 's45']],
        tower: [['Y Beacon', 's12'], ['Y Lantern', 's12'], ['Torre X', 's1234'], ['Y Lighthouse', 's234'], ['Faro X', 's234'], ['Y Campanile', 's34'], ['The Y Pharos', 's45'], ['The Star Tower of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Old Columns of X', 's12'], ['The Broken Mole of X', 's23'], ['Y Hulks', 's23'], ['The Fallen Rocca of X', 's34'], ['Old X', 's2345'],
          ['The Drowned Quays of X', 's345'], ['The Sunken City of X', 's5']],
        good: { fort: [['X Lighthouse', 'sea&s123']], temple: [['The Lantern Chapel of X', 's23']], tower: [['The Great Lantern of X', 's45']] },
        evil: { fort: [['The Hulks of X', 's12'], ['The Y Gaol', 's234']], harbor: [['Y Wrecks', 's12'], ['The Black Docks of X', 's45']], tower: [['The Y Gibbet', 's12']] },
      },
      primitive: {
        fort: [['X Lookout', 's12'], ['Y Shellwall', 's12'], ['X Headland', 'sea'], ['Y Rock', 's1234'], ['The Y Palisade', 's1234'], ['The Y Stack', 's234'], ['The Cliff Fort of X', 's345'],
          ['The Whalebone Ring of X', 's45']],
        temple: [['X Cairn', 's12'], ['The Y Idol', 's123'], ['The Y Stones', 's123'], ['Sea Shrine of X', 'sea'], ['The Tide Stones of X', 's234'], ['The Shell Mound of X', 's234'],
          ['The Whale Shrine of X', 's345'], ['The Great Idol of X', 's45']],
        mine: [['Y Shellbeds', 's12'], ['Y Flints', 's12'], ['Y Pit', 's123'], ['X Diggings', 's1234'], ['The Salt Pans of X', 's2345'], ['The Y Quarry', 's345'], ['The Amber Shore of X', 's45']],
        farm: [['Y Patch', 's12'], ['Y Racks', 's12'], ['Y Croft', 's123'], ['Y Kelpbeds', 's23'], ['X Gardens', 's234'], ['The Oyster Beds of X', 's345'], ['The Y Fields', 's45']],
        harbor: ['Y', ['Y Beach', 's12'], ['X Shallows', 's12'], ['Y Nets', 's12'], ['X Landing', 's1234'], ['Y Boats', 's234'], ['The Y Cove', 's345'], ['The Hundred Boats of X', 's45']],
        tower: [['Y Rock', 's12'], ['Y Cairn', 's12'], ['X Lookout', 's123'], ['The Y Stack', 's234'], ['The Signal Fire of X', 's234'], ['The Gull Rock of X', 's345'], ['The Whalebone Tower of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Tide Stones of X', 's1'], ['The Drowned Stones of X', 's12'], ['Y Hulks', 's23'], ['The Salt Walls of X', 's234'], ['Old X', 's2345'],
          ['The Drowned Halls of X', 's45'], ['The Sunken City of X', 's5']],
      },
      advanced: {
        fort: [['Torre X', 's12'], ['Y Battery', 's12'], ['Forte X', 's123'], ['Rocca X', 's234'], ['The Y Ravelin', 's34'], ['X Bastion', 's345'], ['Castel X', 's345'], ['The Arsenal of X', 's45'],
          ['The Sea Citadel of X', 's5']],
        temple: [['Y Oratory', 's12'], ['Chapel of the Y', 's12'], ['The Y Baptistery', 's23'], ['Santa X', '!evil&s234'], ['The Y Campanile', 's234'], ['Abbey of X', 's34'], ['Scuola of X', 's34'],
          ['Basilica of X', 's45'], ['Duomo of X', 's5']],
        mine: [['Y Saltpans', 's12'], ['Cava X', 's123'], ['Y Quarries', 's234'], ['The Y Glassworks', 's34'], ['The X Works', 's345'], ['The Marble Works of X', 's345'], ['Royal Mines of X', 's45']],
        farm: [['Y Garden', 's12'], ['Casa X', 's12'], ['Y Olives', 's23'], ['Y Vineyards', 's234'], ['The Y Terraces', 's34'], ['Villa X', 's345'], ['X Estate', 's345'], ['Tenuta X', 's45'],
          ['Palazzo X', 's5']],
        harbor: ['Y', ['Cala X', 's12'], ['Marina X', 's123'], ['The Y Mole', 's34'], ['Porto X', 's2345'], ['Port X', 's345'], ['The X Arsenal', 's45'], ['The Y Exchange', 's45'],
          ['The Grand Canal of X', 's5']],
        tower: [['Y Lantern', 's12'], ['Torre X', 's123'], ['Faro X', 's234'], ['The Y Campanile', 's234'], ['The Clock Tower of X', 's34'], ['The Y Pharos', 's345'], ['X Observatory', 's45'],
          ['The Navigator Tower of X', 's45']],
        ruins: [['The Old Columns of X', 's1'], ['The Y Stones', 's1'], ['The Broken Mole of X', 's23'], ['The Fallen Rocca of X', 's34'], ['The Sunken Palazzo of X', 's4'], ['Old X', 's2345'],
          ['The Drowned Quays of X', 's345'], ['The Antiquities of X', 's45'], ['The Sunken City of X', 's5']],
      },
    },
    holy: {
      civilized: {
        fort: [['Y Vigil', 's12'], ['The Pilgrim Watch of X', 's12'], ['Fort X', 's23'], ['The Y Preceptory', 's23'], ['Y Commandery', 's234'], ['Y Keep', 's34'], ['Bastion of X', 's345'],
          ['Castle of Saint X', 's45'], ['The Shield of Saint X', 's45']],
        temple: [['Saint X\'s Well', 's1'], ['Y Shrine', 's12'], ['Y Hermitage', 's12'], ['Chapel of Saint X', 's23'], ['Sanctum of X', 's234'], ['Y Abbey', 's34'], ['Y Cloister', 's34'],
          ['Basilica of Saint X', 's45'], ['Cathedral of X', 's5']],
        farm: [['Y Garden', 's12'], ['Y Flock', 's12'], ['Y Glebe', 's123'], ['Y Almonry', 's23'], ['Y Grange', 's234'], ['Abbey Farm of X', 's234'], ['Y Vineyard', 's34'],
          ['The Tithe Barns of X', 's345'], ['Abbey Lands of X', 's45']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Ferry', 's12'], ['Pilgrim Landing of X', 's123'], ['Y Haven', 's234'], ['Port Saint X', 's345'], ['Port X', 's345'], ['The Pilgrim Quays of X', 's45']],
        mine: [['Y Pit', 's12'], ['Y Diggings', 's12'], ['X Quarry', 's234'], ['Y Workings', 's234'], ['Abbey Mines of X', 's345'], ['The Y Lode', 's345'], ['The Blessed Seam of X', 's45'],
          ['The Marble Quarries of X', 's45']],
        tower: [['Y Beacon', 's12'], ['Y Vigil', 's12'], ['Y Belfry', 's123'], ['The Hermit Pillar of X', 's23'], ['X Tower', 's234'], ['Bell Tower of Saint X', 's234'], ['The Y Spire', 's345'],
          ['The Spire of Saint X', 's45'], ['The Seraph Tower of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Hallowed Stones of X', 's1'], ['The Roofless Chapel of X', 's23'], ['Saint X\'s Rest', 's234'], ['The Fallen Abbey of X', 's34'], ['Old X', 's2345'],
          ['The Lost Sanctum of X', 's45'], ['The Silent Cathedral of X', 's5']],
        good: { temple: [['Chapel of the Y', 's23']], tower: [['The Dove Tower of X', 's234']] },
        evil: {
          temple: [['The Y Reliquary', 's123'], ['Tribunal of X', 's345']], fort: [['The Y Gaol', 's234']], tower: [['The Pyre Tower of X', 's345']], ruins: [['The Scourged Chapel of X', 's23']],
        },
      },
      primitive: {
        fort: [['X Watch', 's12'], ['The Y Fold', 's12'], ['Y Rock', 's123'], ['The Y Palisade', 's1234'], ['The Sanctuary Ring of X', 's34'], ['X Refuge', 's2345'], ['The Pilgrim Wall of X', 's345'],
          ['The Holy Hill of X', 's45']],
        temple: [['Saint X\'s Well', 's12'], ['The Y Cell', 's12'], ['Shrine of X', 's123'], ['The Y Stones', 's123'], ['Hermitage of X', 's234'], ['The Holy Spring of X', 's234'],
          ['The Y Grotto', 's345'], ['The Hundred Cells of X', 's45'], ['The Great Shrine of X', 's45']],
        mine: [['Y Clay', 's12'], ['Y Scrapes', 's12'], ['Y Pit', 's123'], ['The Hermit Quarry of X', 's23'], ['X Diggings', 's1234'], ['The Y Quarry', 's345'], ['The White Stone Pits of X', 's45']],
        farm: [['Y Hives', 's12'], ['Y Fold', 's12'], ['Y Garden', 's123'], ['Y Flock', 's1234'], ['X Pasture', 's234'], ['The Y Pastures', 's345'], ['The Shepherd Fields of X', 's45']],
        harbor: ['Y', ['Y Shallows', 's12'], ['Y Ferry', 's123'], ['Y Coracles', 's23'], ['X Landing', 's1234'], ['Pilgrim Landing of X', 's345'], ['The Blessed Shore of X', 's45']],
        tower: [['Y Rock', 's12'], ['X Watch', 's123'], ['The Bell Tree of X', 's23'], ['The Hermit Pillar of X', 's234'], ['The Y Pillar', 's1234'], ['The Y Beacon', 's345'],
          ['The Pilgrim Light of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Hallowed Stones of X', 's1'], ['The Empty Cell of X', 's12'], ['The Roofless Shrine of X', 's23'], ['Saint X\'s Rest', 's234'], ['Old X', 's2345'],
          ['The Forgotten Shrine of X', 's345'], ['The Silent Cells of X', 's45']],
      },
      advanced: {
        fort: [['Y Vigil', 's12'], ['Y Commandery', 's123'], ['Fort X', 's23'], ['The Y Preceptory', 's23'], ['Bastion of X', 's234'], ['Castle of Saint X', 's345'], ['The Y Citadel', 's45'],
          ['The Bishop Rock of X', 's45'], ['The Holy Citadel of X', 's5']],
        temple: [['Y Oratory', 's12'], ['Y Chantry', 's12'], ['Chapel of Saint X', 's23'], ['The Y Sanctum', 's234'], ['Seminary of X', 's34'], ['Y Collegiate', 's34'], ['Archabbey of X', 's45'],
          ['Basilica of Saint X', 's45'], ['Grand Cathedral of X', 's5']],
        mine: [['Y Pit', 's12'], ['Y Shaft', 's12'], ['Y Quarries', 's234'], ['Abbey Mines of X', 's234'], ['The X Works', 's345'], ['The Chapter Mines of X', 's45'], ['The Marble Quarries of X', 's45']],
        farm: [['Y Glebe', 's12'], ['Y Almonry', 's12'], ['X Priory Farm', 's23'], ['Y Grange', 's234'], ['Y Vineyards', 's234'], ['Abbey Lands of X', 's345'], ['The Tithe Barns of X', 's345'],
          ['The Chapter Estates of X', 's45']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Ferry', 's12'], ['Port X', 's234'], ['Port Saint X', 's345'], ['The Pilgrim Quays of X', 's345'], ['The Y Docks', 's45'], ['The Holy Harbour of X', 's5']],
        tower: [['Y Beacon', 's12'], ['Y Belfry', 's123'], ['Bell Tower of Saint X', 's234'], ['The Chapter Tower of X', 's34'], ['The Y Spire', 's345'], ['The Y Observatory', 's45'],
          ['The Spire of Saint X', 's45'], ['The Seraph Tower of X', 's45']],
        ruins: [['The Hallowed Stones of X', 's1'], ['The Y Stones', 's1'], ['The Roofless Chapel of X', 's23'], ['The Relics of X', 's234'], ['The Fallen Abbey of X', 's34'], ['Old X', 's2345'],
          ['The Lost Sanctum of X', 's45'], ['The Silent Cathedral of X', 's5']],
      },
    },
    dark: {
      civilized: {
        fort: [['Y Watch', 's12'], ['Y Gibbet', 's12'], ['Y Palisade', 's12'], ['The Y Gate', 's23'], ['Y Hold', 's234'], ['Y Keep', 's34'], ['The Y Barbican', 's34'], ['Castle X', 's345'],
          ['X Spire', 's345'], ['The Grey Keep of X', 's45']],
        temple: [['Y Grave', 's12'], ['The Y Cairn', 's12'], ['Y Lychgate', 's12'], ['Y Charnel', 's123'], ['Crypt of X', 's234'], ['Y Ossuary', 's234'], ['Temple of X', 's345'], ['Y Mausoleum', 's45'],
          ['The Y Catacombs', 's45']],
        farm: [['Y Plot', 's12'], ['Y Croft', 's12'], ['Y Patch', 's12'], ['Y Steading', 's23'], ['The Y Acres', 's234'], ['Y Grange', 's34'], ['The Yew Gardens of X', 's34'], ['The Y Fields', 's345'],
          ['X Manor', 's45']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Ferry', 's12'], ['Y Hythe', 's123'], ['X Mooring', 's23'], ['Port X', 's345'], ['The Y Quay', 's345'], ['The Ferryman Docks of X', 's45']],
        mine: [['Y Hole', 's12'], ['Y Pit', 's123'], ['X Diggings', 's123'], ['Y Shaft', 's234'], ['The Y Workings', 's234'], ['The Y Deeps', 's345'], ['The Bone Mines of X', 's45'],
          ['The Barrow Delves of X', 's45']],
        tower: [['Y Watch', 's12'], ['Y Lantern', 's12'], ['Y Gibbet', 's12'], ['X Tower', 's234'], ['The J Tower', 's234'], ['X Spire', 's345'], ['The Raven Tower of X', 's345'], ['The Tower of P', 's45'],
          ['The Y Needle', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Mourning Stones of X', 's1'], ['The Y Barrows', 's12'], ['The Hollow Walls of X', 's23'], ['The Haunted Tower of X', 's3'], ['Old X', 's2345'],
          ['Fallen X', 's2345'], ['The Haunted Keep of X', 's4'], ['The Dead City of X', 's5']],
        good: {
          temple: [['Shrine of X', 's12'], ['Y Chantry', 's123'], ['Sepulchre of X', 's234']], fort: [['X Watch', 's123'], ['The Y Ward', 's234']], tower: [['The Lantern Tower of X', 's345']],
        },
        evil: { temple: [['The Bone Altar of X', 's123'], ['Black Temple of X', 's345']], fort: [['The Bone Keep of X', 's345']], tower: [['The Lich Tower of X', 's45']] },
      },
      primitive: {
        fort: [['Y Ditch', 's12'], ['Y Stakes', 's12'], ['Y Ring', 's123'], ['The Y Palisade', 's123'], ['The Y Mound', 's234'], ['X Howe', 's2345'], ['The Bone Wall of X', 's345'],
          ['The Great Howe of X', 's45']],
        temple: [['The Y Cairn', 's12'], ['The Grave Poles of X', 's12'], ['The Y Stones', 's123'], ['The Skull Cairn of X', 's23'], ['X Barrow', 's234'], ['Bone Pit of X', 's234'],
          ['The Long Barrow of X', 's345'], ['The Hundred Barrows of X', 's45']],
        mine: [['The Y Hole', 's12'], ['Y Bonefield', 's12'], ['Y Flints', 's12'], ['Y Pit', 's123'], ['X Diggings', 's1234'], ['The Y Quarry', 's345'], ['The Deep Holes of X', 's45']],
        farm: [['Y Plot', 's12'], ['Y Patch', 's12'], ['Y Roots', 's12'], ['Y Fold', 's23'], ['X Croft', 's1234'], ['The Y Fields', 's345'], ['The Grey Fields of X', 's45']],
        harbor: ['Y', ['Y Shallows', 's12'], ['Y Rafts', 's12'], ['X Landing', 's1234'], ['The Y Crossing', 's234'], ['The Ferry Stones of X', 's345'], ['The Dead Shore of X', 's45']],
        tower: [['Y Cairn', 's12'], ['Y Pole', 's12'], ['X Watch', 's123'], ['The Crow Pole of X', 's23'], ['The Y Finger', 's234'], ['The Watcher Stone of X', 's345'], ['The Tall Barrow of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Mourning Stones of X', 's1'], ['The Elder Barrows of X', 's12'], ['The Hollow Walls of X', 's23'], ['The Ghost Hall of X', 's34'], ['Old X', 's2345'],
          ['The Forbidden Halls of X', 's45'], ['The Dead City of X', 's5']],
      },
      advanced: {
        fort: [['Y Guardhouse', 's12'], ['Y Barbican', 's12'], ['The Y Gate', 's23'], ['The Y Rampart', 's23'], ['Castle X', 's34'], ['X Spire', 's345'], ['The Y Citadel', 's45'],
          ['The Black Bastion of X', '!good&s45'], ['The Marble Bastion of X', 's45']],
        temple: [['Y Lychgate', 's12'], ['Y Columbarium', 's12'], ['The Y Ossuary', 's234'], ['Y Mausoleum', 's34'], ['The Embalming Hall of X', 's34'], ['Catacombs of X', 's345'],
          ['The Y Necropolis', 's45'], ['Grand Mausoleum of X', 's5'], ['Black Cathedral of X', '!good&s5']],
        mine: [['Y Pit', 's12'], ['Y Shaft', 's12'], ['Y Quarries', 's234'], ['The Salt Vaults of X', 's34'], ['The X Works', 's345'], ['The Bone Mines of X', 's345'], ['The Marble Quarries of X', 's45']],
        farm: [['Y Plot', 's12'], ['Y Steading', 's12'], ['Y Grange', 's23'], ['The Y Fields', 's234'], ['Y Estate', 's345'], ['X Plantation', 's345'], ['X Manor', 's45'], ['The Poppy Fields of X', 's45']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Ferry', 's12'], ['X Docks', 's234'], ['Port X', 's345'], ['The Y Quays', 's345'], ['The Barge Docks of X', 's45'], ['The Ferryman Docks of X', 's45']],
        tower: [['Y Lantern', 's12'], ['Y Watch', 's12'], ['X Tower', 's234'], ['The Y Obelisk', 's234'], ['X Spire', 's345'], ['The Y Needle', 's345'], ['The Y Archive', 's45'],
          ['The Silent Tower of X', 's45']],
        ruins: [['The Mourning Stones of X', 's1'], ['The Y Stones', 's1'], ['The Broken Obelisk of X', 's23'], ['Old X', 's2345'], ['Fallen X', 's2345'], ['The Plundered Tombs of X', 's345'],
          ['The Haunted Keep of X', 's4'], ['The Dead City of X', 's5']],
        good: {
          fort: [['X Watch', 's123'], ['Commandery of X', 's234'], ['The Y Ward', 's234']],
          temple: [['Y Chantry', 's123'], ['The Lantern Hall of X', 's345'], ['Grand Sepulchre of X', 's45'], ['Cathedral of the Y', 's5']],
        },
      },
    },
    infernal: {
      civilized: {
        fort: [['Y Watch', 's12'], ['Y Palisade', 's12'], ['Y Cinderwall', 's12'], ['Fort X', 's23'], ['Y Hold', 's234'], ['The Y Gate', 's234'], ['X Keep', 's34'], ['The Ember Keep of X', 's345'],
          ['X Citadel', 's45'], ['The Obsidian Hold of X', 's45']],
        temple: [['Y Brazier', 's12'], ['The Y Flame', 's12'], ['Shrine of X', 's12'], ['Y Hearth', 's123'], ['Temple of the Y', 's234'], ['The Y Altar', 's234'], ['The Fire Temple of X', 's345'],
          ['The Y Crucible', 's45'], ['The Great Pyre of X', 's45']],
        farm: [['Y Patch', 's12'], ['Y Ashgarden', 's12'], ['Y Steading', 's23'], ['X Herds', 's23'], ['Y Terraces', 's1234'], ['Y Vineyard', 's234'], ['The Hot Springs of X', 's345'],
          ['The Y Vineyards', 's45'], ['X Estate', 's45']],
        harbor: ['Y', ['Y Landing', 's12'], ['Y Blacksand', 's12'], ['Y Jetty', 's123'], ['X Quay', 's234'], ['Port X', 's345'], ['X Docks', 's345'], ['The Basalt Quays of X', 's45']],
        mine: [['Y Vent', 's12'], ['Y Sulphurpit', 's12'], ['Y Pits', 's123'], ['X Delve', 's234'], ['The Obsidian Cuts of X', 's234'], ['X Forge', 's2345'], ['The Y Smelters', 's345'],
          ['The Y Foundry', 's45']],
        tower: [['Y Beacon', 's12'], ['Y Watch', 's12'], ['Y Brazier', 's12'], ['The Y Chimney', 's23'], ['X Tower', 's234'], ['X Spire', 's345'], ['The Flame Tower of X', 's345'],
          ['The Y Pinnacle', 's45'], ['The Ember Spire of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Scorched Stones of X', 's1'], ['The Burnt Walls of X', 's23'], ['The Ashen Tower of X', 's3'], ['The Cold Forge of X', 's234'], ['Old X', 's2345'],
          ['The Buried Keep of X', 's4'], ['The Glass Halls of X', 's45'], ['The Buried City of X', 's5']],
        good: { fort: [['The Y Beacon', 's123']], mine: [['X Smithy', 's123'], ['Y Delve', 's234']], temple: [['The Eternal Flame of X', 's345']] },
        evil: {
          fort: [['The Y Bastion', 's345'], ['The Dragon Roost of X', 's45']], mine: [['The Y Slagworks', 's345']], temple: [['Pyre of X', 's123'], ['Temple of X', 's345']],
        },
      },
      primitive: {
        fort: [['X Lookout', 's12'], ['The Y Cave', 's12'], ['The Y Palisade', 's123'], ['Y Wall', 's1234'], ['The Ash Ring of X', 's234'], ['X Crag', 's2345'], ['The Black Rock of X', 's345'],
          ['The Great Crag of X', 's45']],
        temple: [['The Y Stones', 's12'], ['The Y Glow', 's12'], ['Fire Pit of X', 's123'], ['The Y Vent', 's1234'], ['Ember Shrine of X', 's234'], ['The Dancing Fire of X', 's234'],
          ['The Smoking Stone of X', 's345'], ['The Great Fire of X', 's45']],
        mine: [['Y Vent', 's12'], ['Y Scrapes', 's12'], ['Y Pit', 's123'], ['The Y Glasspits', 's23'], ['X Diggings', 's1234'], ['The Sulphur Pits of X', 's2345'], ['The Y Quarry', 's345'],
          ['The Black Glass Cuts of X', 's45']],
        farm: [['Y Patch', 's12'], ['Y Pens', 's12'], ['Y Ashbeds', 's23'], ['X Herds', 's1234'], ['Y Terraces', 's2345'], ['The Warm Fields of X', 's345'], ['The Great Herd of X', 's45']],
        harbor: ['Y', ['Y Beach', 's12'], ['Y Rafts', 's12'], ['Y Blacksand', 's123'], ['X Landing', 's1234'], ['The Y Cove', 's345'], ['The Steam Shore of X', 's45']],
        tower: [['Y Rock', 's12'], ['The Smoke Signal of X', 's12'], ['X Lookout', 's123'], ['The Y Pillar', 's234'], ['The Signal Fire of X', 's234'], ['The Black Finger of X', 's345'], ['The Fire Pillar of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Scorched Stones of X', 's1'], ['The Glass Stones of X', 's12'], ['The Burnt Walls of X', 's23'], ['The Smoking Ruin of X', 's34'], ['Old X', 's2345'],
          ['The Ash Halls of X', 's345'], ['The Buried City of X', 's5']],
      },
      advanced: {
        fort: [['Y Guardpost', 's12'], ['Y Battery', 's12'], ['Fort X', 's123'], ['The Y Redoubt', 's23'], ['The Y Bastion', 's234'], ['Y Arsenal', 's34'], ['The Obsidian Gate of X', 's345'],
          ['X Citadel', 's45'], ['The Molten Citadel of X', 's5']],
        temple: [['Y Brazier', 's12'], ['The Y Flame', 's12'], ['The Y Kiln', 's12'], ['Temple of the Y', 's23'], ['The Y Crucible', 's234'], ['The Flame Academy of X', 's34'],
          ['The Eternal Flame of X', '!evil&s2345'], ['Great Temple of the Y', 's45'], ['Fire Cathedral of X', 's5']],
        mine: [['Y Assay', 's1'], ['Y Shaft', 's12'], ['Y Works', 's234'], ['The Y Smelters', 's234'], ['X Slagworks', 'evil&s2345'], ['The X Foundries', 's345'], ['The Obsidian Works of X', 's345'],
          ['Royal Forge of X', 's45'], ['The Great Furnace of X', 's5']],
        farm: [['Y Ashgarden', 's12'], ['Y Hothouse', 's23'], ['Y Orchards', 's23'], ['Y Terraces', 's1234'], ['The Y Vineyards', 's345'], ['X Estate', 's345'], ['The Y Hothouses', 's45'],
          ['X Manor', 's45']],
        harbor: ['Y', ['Y Jetty', 's12'], ['Y Slip', 's12'], ['X Docks', 's234'], ['The Y Mole', 's34'], ['Port X', 's345'], ['The Basalt Quays of X', 's345'], ['The Iron Docks of X', 's45']],
        tower: [['Y Beacon', 's12'], ['Y Brazier', 's12'], ['The Y Chimney', 's23'], ['X Tower', 's234'], ['X Spire', 's345'], ['The Flame Tower of X', 's345'], ['The Y Observatory', 's45'],
          ['The Obsidian Spire of X', 's5']],
        ruins: [['The Scorched Stones of X', 's1'], ['The Y Stones', 's1'], ['The Slag Heaps of X', 's23'], ['The Cold Forge of X', 's234'], ['The Burst Furnace of X', 's34'], ['Old X', 's2345'],
          ['The Glass Halls of X', 's45'], ['The Buried City of X', 's5']],
      },
    },
    fungal: {
      civilized: {
        fort: [['Y Ring', 's12'], ['Y Thicket', 's12'], ['Y Palisade', 's12'], ['Fort X', 's23'], ['X Stump', 's1234'], ['Y Warren', 's234'], ['The Y Stalk', 's34'], ['X Capfort', 's345'],
          ['The Spore Wall of X', 's345'], ['The Great Stump of X', 's45']],
        temple: [['Shrine of X', 's12'], ['Y Glow', 's12'], ['The Y Ring', 's123'], ['The Y Circle', 's1234'], ['Ring of X', 's234'], ['The Y Grotto', 's234'], ['The Elder Cap of X', 's345'],
          ['The Mother Ring of X', 's45'], ['The Deep Ring of X', 's45']],
        farm: [['Y Log', 's12'], ['Y Mulch', 's12'], ['Y Patch', 's123'], ['Y Cellar', 's23'], ['Y Beds', 's1234'], ['X Garden', 's234'], ['The Y Nursery', 's345'], ['Y Caves', 's345'],
          ['The X Gardens', 's45']],
        harbor: ['Y', ['Y Bank', 's12'], ['Y Puddle', 's12'], ['Y Pads', 's12'], ['Y Raft', 's23'], ['X Landing', 's1234'], ['X Moorings', 's234'], ['Port X', 's345'], ['The Cap Boats of X', 's45']],
        mine: [['Y Hole', 's12'], ['Y Burrow', 's123'], ['Y Rootmine', 's23'], ['X Diggings', 's1234'], ['Y Cellars', 's234'], ['The Y Burrows', 's345'], ['The Deep Burrows of X', 's45']],
        tower: [['Y Perch', 's12'], ['Y Lantern', 's12'], ['Y Stalk', 's1234'], ['X Tower', 's234'], ['The Tall Cap of X', 's2345'], ['The Glow Tower of X', 's345'], ['The Y Spire', 's45'],
          ['The Great Stalk of X', 's45']],
        ruins: [['The Y Stones', 's1'], ['The Old Ring of X', 's1'], ['The Withered Ring of X', 's12'], ['The Rotten Stump of X', 's23'], ['The Hollow Log of X', 's23'], ['The Fallen Cap of X', 's34'],
          ['Old X', 's2345'], ['The Dry Burrows of X', 's45'], ['The Dead Colony of X', 's5']],
        good: { temple: [['The Lantern Ring of X', 's234']], farm: [['Y Dewbeds', 's123']], tower: [['The Glowcap of X', 's345']] },
        evil: { temple: [['Rot-altar of X', 's1234']], fort: [['The Web Warren of X', 's345']], ruins: [['The Blighted Ring of X', 's12']] },
      },
      primitive: {
        fort: [['Y Heap', 's12'], ['The Y Ring', 's123'], ['Y Mound', 's123'], ['X Stump', 's1234'], ['The Bramble Ring of X', 's234'], ['X Burrow', 's2345'], ['The Great Stump of X', 's45'],
          ['The Hundred Burrows of X', 's45']],
        temple: [['The Dew Pool of X', 's12'], ['Y Glow', 's12'], ['The Y Ring', 's123'], ['Spore Stone of X', 's123'], ['X Circle', 's234'], ['The Great Log of X', 's345'], ['The First Cap of X', 's345'],
          ['The Great Ring of X', 's45']],
        mine: [['Y Grubpits', 's12'], ['Y Mud', 's12'], ['Y Hole', 's123'], ['X Diggings', 's1234'], ['The Y Burrows', 's2345'], ['The Root Holes of X', 's345'], ['The Deep Burrows of X', 's45']],
        farm: [['Y Log', 's12'], ['Y Mulch', 's12'], ['Y Patch', 's123'], ['The Slug Pens of X', 's23'], ['Y Beds', 's1234'], ['X Garden', 's234'], ['The Y Heaps', 's345'], ['The Great Beds of X', 's45']],
        harbor: ['Y', ['Y Puddle', 's12'], ['Y Bank', 's123'], ['Y Leafboats', 's23'], ['X Landing', 's1234'], ['The Y Shallows', 's345'], ['The Great Bank of X', 's45']],
        tower: [['Y Perch', 's12'], ['The Y Glow', 's12'], ['X Lookout', 's123'], ['The Y Stump', 's23'], ['Y Stalk', 's1234'], ['The Tall Cap of X', 's2345'], ['The Great Stalk of X', 's45']],
        ruins: [['The Old Ring of X', 's1'], ['The Y Stones', 's1'], ['The Withered Ring of X', 's12'], ['The Rotten Stump of X', 's23'], ['The Hollow Log of X', 's234'], ['Old X', 's2345'],
          ['The Dry Burrows of X', 's45'], ['The Dead Colony of X', 's5']],
      },
      advanced: {
        fort: [['Y Guardpost', 's12'], ['Y Warren', 's12'], ['Fort X', 's123'], ['The Y Tier', 's23'], ['Great Stump of X', 's234'], ['The Y Bastion', 's345'], ['X Citadel', 's45'],
          ['The Cap Citadel of X', 's5']],
        temple: [['Y Glow', 's12'], ['The Y Circle', 's123'], ['The Y Gallery', 's23'], ['The Y Archive', 's234'], ['The Spore Vault of X', 's34'], ['Great Ring of X', 's345'],
          ['The Mother Spore of X', 's45'], ['The Great Mycelium of X', 's5']],
        mine: [['Y Hole', 's12'], ['Y Burrow', 's12'], ['Y Cellars', 's234'], ['The Y Diggings', 's234'], ['The X Works', 's345'], ['The Y Galleries', 's345'], ['The Deep Cellars of X', 's45']],
        farm: [['Y Patch', 's12'], ['Y Cellar', 's12'], ['Y Beds', 's1234'], ['The Y Nursery', 's234'], ['The X Gardens', 's345'], ['The Y Terraces', 's345'], ['The Spore Houses of X', 's45'],
          ['The Great Nursery of X', 's5']],
        harbor: ['Y', ['Y Bank', 's12'], ['Y Moorings', 's12'], ['X Docks', 's234'], ['The Y Wharf', 's234'], ['Port X', 's345'], ['The Cap Fleet of X', 's45'], ['The Great Basin of X', 's45']],
        tower: [['Y Lantern', 's12'], ['Y Stalk', 's123'], ['X Tower', 's234'], ['The Tall Cap of X', 's234'], ['The Y Spire', 's345'], ['The Glow Tower of X', 's345'], ['The Y Archive', 's45'],
          ['The Amber Spire of X', 's5']],
        ruins: [['The Old Ring of X', 's1'], ['The Y Stones', 's1'], ['The Rotten Stump of X', 's23'], ['The Dry Cellars of X', 's234'], ['The Fallen Cap of X', 's34'], ['Old X', 's2345'],
          ['The Collapsed Tiers of X', 's45'], ['The Dead Colony of X', 's5']],
      },
    },
  };
  const BUILDINGS = { fortress: 'fort', farm: 'farm', harbor: 'harbor', temple: 'temple', mine: 'mine', quarry: 'quarry', forester: 'forester', tower: 'tower', ruins: 'ruins' };
  const CULTURES = Object.keys(CULT).map(k => [k, CULT[k].label]);
  const ALIGNS = [['good', 'Good'], ['neutral', 'Neutral'], ['evil', 'Evil']];
  const ADVANCES = [['primitive', 'Primitive'], ['civilized', 'Civilized'], ['advanced', 'Advanced']];

  // The words and customs of a people: their culture's, with those of their alignment in place of them where it has
  // its own, then those of their advancement, and of the two together. who: a culture's key (a neutral, civilized
  // people), or anything with a culture, an alignment and an advancement, as a nation has.
  // Their titles for buildings (fort, farm, harbor...) are those their culture has at their advancement, and with
  // them what their alignment adds there (CUSTOM).
  const kits = {};
  function kit(who) {
    const cu = who && (who.culture || who), C = typeof cu === 'string' && CULT.hasOwnProperty(cu) ? CULT[cu] : null;
    if (!C) return null;
    const al = who.align === 'good' || who.align === 'evil' ? who.align : 'neutral', adv = who.adv === 'primitive' || who.adv === 'advanced' ? who.adv : 'civilized';
    const key = cu + ' ' + al + ' ' + adv, L = C[adv];
    if (kits[key]) return kits[key];
    const K = kits[key] = Object.assign({ culture: cu, align: al, adv }, C, C[al], L, L && L[al]), own = (CUSTOM[cu] || {})[adv] || {}, more = own[al] || {};
    for (const k of Object.values(BUILDINGS)) {
      const seen = new Set();
      K[k] = (own[k] || []).concat(more[k] || []).filter(e => { const id = String(e); return !seen.has(id) && seen.add(id); });
    }
    return K;
  }

  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  // One of the endings X on a: never doubling a letter across the join, or saying a word twice.
  function join(a, X) {
    const l = a.toLowerCase();
    let b = pick(X);
    for (let i = 0; i < 6 && (l.endsWith(b[0]) || l === b); i++) b = pick(X);
    return a + b;
  }
  // A made-up word in the style of a people.
  function word(K, F = {}) {
    if (!K || !K.A) return fantasy();
    const a = pick(opts(K.A, F)), ends = opts(K.B, F);
    let b = pick(ends);
    for (let i = 0; i < 6 && a.toLowerCase() === b; i++) b = pick(ends);
    const w = a + (K.mid && R() < (K.mids != null ? K.mids : 0.35) ? pick(K.mid) : '') + b;
    return cap(w.replace(/(.)\1\1/g, '$1$1').toLowerCase());
  }
  // The endings of a list that a people uses: their advancement leaves some to others (shun): a tribe has no -gate
  // and no -spire, an empire no -hut.
  const used = (K, list) => { const l = K.shun ? list.filter(s => !K.shun.includes(s)) : list; return l.length ? l : list; };
  // A descriptive compound (Silverglade, Ironhold, Frostheim...). Parts that don't fit the place are left out; with
  // none left, a made-up word. avoid: text the compound goes into ("The Y Delves" makes no "Irondelve Delves").
  // A people's advancement has stems and endings of its own (pre2, suf2): the stem is one of those a third of the
  // time, the ending half of the time, so that a compound tells of their alignment or their advancement, or of both.
  function compound(K, F0, avoid = '') {
    const F = feats(F0);
    if (!K || !K.pre) return english(F, avoid);
    const no = avoid.toLowerCase(), ends = list => used(K, opts(list, F)).filter(s => !no.includes(s));
    const P2 = K.pre2 && R() < 0.35 ? opts(K.pre2, F) : [], X2 = K.suf2 && R() < 0.5 ? ends(K.suf2) : [];
    const P = P2.length ? P2 : opts(K.pre, F), X = X2.length ? X2 : ends(K.suf);
    if (!P.length || !X.length) return word(K, F);
    return join(pick(P), X);
  }
  // Fills a pattern: X = a made-up word (or x), Y = a compound (or y), Z = either of the two; J = an adjective and
  // P = a plural, of those every people has.
  const fill = (t, K, F, x, y) => t.replace(/\b[XYZJP]\b/g, m => {
    if (m === 'J') return pick(opts(ADJ, F));
    if (m === 'P') return pick(opts(PLU, F));
    return m === 'X' || (m === 'Z' && R() < 0.5) ? x || word(K, F) : y || compound(K, F, t);
  });
  // A settlement name in a people's style: a made-up word, now and then with one of their leads before it (leads: how
  // often) or one of their tails after it (tails), or a compound.
  function place(K, F) {
    const r = R(), lead = opts(K.lead, F), tail = opts(K.tail, F), a = lead.length ? K.leads || 0.1 : 0, b = a + (tail.length ? K.tails || 0.1 : 0);
    if (r < a) return pick(lead) + word(K, F);
    if (r < b) return word(K, F) + pick(tail);
    return r < Math.max(b, K.words || 0.55) ? word(K, F) : compound(K, F);
  }

  function english(F0, avoid = '') {
    const F = feats(F0), no = avoid.toLowerCase();
    let suf = opts(SUF, F);
    for (const k in ENV) if (F[k]) { const e = opts(ENV[k], F); suf = suf.concat(e, e); }
    suf = suf.filter(s => !no.includes(s));
    const biome = Object.keys(ENV_PRE).find(k => F[k]);
    return join(biome && R() < 0.75 ? pick(ENV_PRE[biome]) : pick(opts(PRE, F)), suf);
  }

  // ---------- strange lands ----------
  // The biomes, and the terrains that are not everyone's, each with words for it. A people who settle in one that is
  // not among their own (their culture's `home`) name the place for it: a word for that land, then one of theirs
  // (`sig`). Mushroom folk in the tundra found Shivershroom and Snowcap.
  const ODD = {
    cursed: ['Blight', 'Grim', 'Dread', 'Bone', 'Hex', 'Wither', 'Gloom', 'Grave', 'Bane', 'Ghost', 'Wraith', 'Mourn'],
    blessed: ['Hallow', 'Dawn', 'Bright', 'Grace', 'Gold', 'Sun', 'Halo', 'Lily', 'Blossom', 'Glory', ['Glare', 'evil'], ['Blind', 'evil']],
    volcano: ['Ash', 'Cinder', 'Ember', 'Smoke', 'Soot', 'Slag', 'Brim', 'Char', 'Scorch', 'Lava', 'Magma', 'Fume'],
    mushroom: ['Spore', 'Toad', 'Puff', 'Morel', 'Truffle', 'Gill', 'Shroom', ['Mould', '!good'], ['Glow', '!evil'], ['Rot', 'evil']],
    ice: ['Ice', 'Floe', 'Berg', 'Glacier', 'Rime', 'Hail', 'Frost', ['Crystal', '!evil'], ['Glass', '!evil'], ['Shard', '!good'], ['Numb', 'evil']],
    cold: ['Snow', 'Frost', 'Rime', 'Winter', 'Sleet', 'Hoar', 'Chill', 'Drift', ['Shiver', '!good'], ['Silver', 'good'], ['Bitter', 'evil']],
    jungle: ['Vine', 'Fern', 'Jade', 'Steam', 'Rain', 'Moss', 'Liana', 'Monsoon', ['Orchid', '!evil'], ['Parrot', '!evil'], ['Fever', '!good'], ['Venom', 'evil']],
    desert: ['Dust', 'Sand', 'Dune', 'Sun', 'Parch', 'Dry', 'Mirage', 'Salt', ['Thirst', '!good'], ['Amber', 'good'], ['Bleach', 'evil']],
    swamp: ['Bog', 'Mire', 'Mud', 'Reed', 'Fen', 'Murk', 'Peat', 'Moss', 'Damp', ['Lily', 'good'], ['Leech', 'evil'], ['Rot', 'evil']],
    peaks: ['Crag', 'Stone', 'Cliff', 'Sky', 'Cloud', 'High', 'Rock', 'Scree', 'Eagle', 'Peak', ['Storm', '!good'], ['Vulture', 'evil']],
    forest: ['Leaf', 'Bough', 'Bramble', 'Thorn', 'Oak', 'Shade', 'Root', 'Wood', 'Green', 'Acorn', ['Briar', '!good'], ['Bloom', 'good']],
  };
  // The strange land a place lies in, for the people K (null: they are at home there). The biome it stands in
  // decides; outside the biomes, the terrain it stands on. Land that is merely near does not count.
  function strange(K, F) {
    if (!K) return null;
    const home = (K.home || '').split('|'), k = F.inBiome || F.onTerrain;
    return ODD[k] && !home.includes(k) ? k : null;
  }
  // The land that made a people what they are is half home to them: cursed land to the evil, blessed land to the good.
  // A place there is named for it every other time (Dreadrot beside Vesgill); in any other strange land, always.
  const ownLand = K => (K.align === 'evil' ? 'cursed' : K.align === 'good' ? 'blessed' : null);
  const telling = (K, F) => { const k = strange(K, F); return k && (k !== ownLand(K) || R() < 0.5) ? k : null; };
  // A name that tells of the strange land k, in the words of the people K (now and then an ending of their
  // advancement: a primitive people's Snowpatch, an advanced one's Snowspire).
  function oddName(K, F, k) {
    const own = used(K, opts(K.sig, F)), more = used(K, opts(K.suf2 && R() < 0.5 ? K.suf2 : K.suf, F));
    return join(pick(opts(ODD[k], F)), more.length && R() < 0.3 ? more : own);
  }

  // env: what the place has (envAt); who (optional): the people of the nation it lies in.
  function city(env, who) {
    const K = kit(who), F = feats(env, K), odd = telling(K, F);
    return odd ? oddName(K, F, odd) : town(K, F);
  }
  // A settlement's name where its people are at home.
  function town(K, F) {
    if (K && K.A) return place(K, F);
    const r = R();
    if (r < 0.6) return english(F);
    if (r < 0.87) return fantasy();
    if (F.sea && R() < 0.6) return 'Port ' + fantasy();
    return pick(['Fort ', 'Saint ', 'Old ', 'New ']) + (R() < 0.5 ? fantasy() : english(F));
  }

  // Nations: o.share = its part of all land (small realms are duchies, big ones empires), o.core = a name to build on
  // (such as its capital's), o.F = what its land holds.
  function nation(who, o = {}) {
    const K = kit(who), s = o.share || 0.25, F = feats(Object.assign({ big: s > 0.35, small: s < 0.1 }, o.F, { $: false }), K);
    const core = o.core || (K && K.A ? word(K, F) : R() < 0.6 ? fantasy() : english(F));
    const T = K && K.nation ? K.nation : s > 0.4 ? REALM.big : s < 0.12 ? REALM.small : REALM.middling;
    return fill(pick(opts(T, F)), K, F, core);
  }
  // The titles of a people without customs of their own, by the size of the realm.
  const REALM = {
    big: ['Empire of X', 'Kingdom of X', 'The X Empire', 'High Kingdom of X'],
    small: ['Duchy of X', 'Principality of X', 'County of X', 'Barony of X', ['Isle of X', 'isle']],
    middling: ['Kingdom of X', 'The X Realm', 'Grand Duchy of X', 'Kingdom of X', 'The Crown of X', ['Kingdom of the X Isles', 'isles']],
  };
  // Provinces are named for their landscape, for something they hold, or with a title of their nation's culture.
  const LAND = {
    forest: ['Weald', 'Greenwood', 'Woodlands', 'Holt'], pines: ['Pinewood', 'Firwood', 'Pinelands'], mountains: ['Highlands', 'Heights', 'Crags', 'Fells'],
    hills: ['Downs', 'Uplands', 'Wolds', 'Hills'], desert: ['Sands', 'Wastes', 'Dunes'], swamp: ['Fens', 'Marshes', 'Mire', 'Carrs'],
    plains: ['Vale', 'Fields', 'Lowlands', 'Meadows', 'Leas'], coast: ['Coast', 'Shore', 'Strand'], river: ['Riverlands', 'Vale', 'Fords'],
    lake: ['Lakelands', 'Meres', 'Waters'], jungle: ['Jungle', 'Wilds'], tundra: ['Tundra', 'Barrens', 'Frostlands'], glacier: ['Icefields', 'Rime', 'Snows'],
    mushroom: ['Sporelands', 'Mycelium'], blessed: ['Hallows', 'Blessed Vale'], cursed: ['Blight', 'Barrows'], ashlands: ['Ashlands', 'Cinders'],
  };
  const HELD = [['The X Delves', 'mine'], ['The Deeps of X', 'mine'], ['Isles of X', 'isles'], ['Isle of X', 'isle'], ['The X Meres', 'lake'],
    ['The X Fords', 'river'], ['The X Fields', 'farm'], ['The X Strand', 'sea'], ['Fjordlands of X', 'fjord'], ['Oasis of X', 'oasis'], ['The X Tors', 'peaks']];
  const HEART_PROV = ['Duchy of X', 'County of X', ['X Shire', '!desert'], 'The X March', 'Barony of X', 'Earldom of X'];
  function province(who, land, F0) {
    const K = kit(who), F = feats(F0, K), w = K && K.A ? word(K, F) : R() < 0.5 ? fantasy() : english(F), r = R();
    if (r < 0.3) { const L = pick(LAND[land] || LAND.plains); return R() < 0.7 ? `The ${w} ${L}` : `${L} of ${w}`; }
    const held = opts(HELD, F);
    if (r < 0.45 && held.length) return pick(held).replace('X', w);
    return fill(pick(opts(K && K.province ? K.province : HEART_PROV, F)), K, F, w);
  }

  // What each kind of named area has, for the words its name is made of.
  const KIND_F = {
    sea: { sea: true }, lake: { lake: true, sea: false }, mountain: { peaks: true, high: true }, hills: { hills: true, high: true },
    forest: { forest: true }, desert: { desert: true }, swamp: { swamp: true }, jungle: { jungle: true }, tundra: { cold: true },
    glacier: { cold: true, ice: true }, mushroom: { mushroom: true }, blessed: { blessed: true }, cursed: { cursed: true },
    volcano: { volcano: true, peaks: true, high: true }, ashlands: { volcano: true },
    river: { river: true }, island: { isle: true, sea: true }, cape: { sea: true }, bay: { sea: true }, strait: { sea: true },
  };
  // What each culture calls a river and the parts of a coast (a river, an island, a cape, a bay, a strait), beside the
  // words every people has for them (see region). 'small': a brook, a rock, a cove.
  const GEO = {
    heartland: { river: ['River X', 'The X', 'X Water', ['X Brook', 'small'], ['X Bourne', 'small']], island: ['Isle of X', 'X Island', 'X Holm'], cape: ['X Head', 'X Point', 'Cape X'],
      bay: ['X Bay', 'The Y Bight', 'Bay of X', ['X Cove', 'small']], strait: ['The X Narrows', 'X Sound', 'The Straits of X'] },
    sylvan: { river: ['The X', 'X Flow', 'Stream of X', 'The Y Run', ['X Rill', 'small']], island: ['Isle of X', 'X Eyot', 'The Y Isle'], cape: ['Cape X', 'The Point of X', 'X Ness'],
      bay: ['Bay of X', 'The Haven of X', 'X Bight'], strait: ['The X Channel', 'Straits of X', 'The Y Narrows'] },
    mountain: { river: ['The X', 'X Torrent', 'The Y Race', ['X Beck', 'small']], island: ['X Rock', 'Isle of X', 'X Skerry'], cape: ['X Head', 'The Y Horn', 'X Nose'],
      bay: ['X Haven', 'The Y Cove', 'X Bay'], strait: ['The X Gap', 'X Gut', 'The Y Narrows'] },
    northern: { river: ['X Elv', 'The X', 'River X', ['X Beck', 'small']], island: ['X Holm', 'X Ey', 'Isle of X'], cape: ['X Nes', 'Cape X', 'X Horn'],
      bay: ['X Vik', 'X Fjord', 'Bay of X'], strait: ['X Sund', 'The X Sound', 'Straits of X'] },
    desert: { river: ['Wadi X', 'Nahr X', 'The X'], island: ['Jazirat X', 'Isle of X', 'X Island'], cape: ['Ras X', 'Cape X', 'X Point'],
      bay: ['Khor X', 'Bay of X', 'Gulf of X'], strait: ['Bab X', 'Straits of X', 'The Gate of X'] },
    tropical: { river: ['The X', 'X River', 'The Y Water', 'Mother X'], island: ['X Cay', 'Isle of X', 'X Island'], cape: ['Cape X', 'X Point', 'The Y Head'],
      bay: ['X Lagoon', 'Bay of X', 'X Bight'], strait: ['The X Passage', 'Straits of X', 'The Y Channel'] },
    marsh: { river: ['The X', 'X Lode', 'X Drain', 'The Y Leam'], island: ['X Eyot', 'Isle of X', 'X Holm'], cape: ['X Spit', 'X Ness', 'X Point'],
      bay: ['The X Wash', 'X Bight', 'X Haven'], strait: ['The X Gut', 'X Roads', 'The Y Swash'] },
    maritime: { river: ['Rio X', 'The X', 'Fiume X'], island: ['Isola X', 'Isle of X', 'X Cay'], cape: ['Capo X', 'Cape X', 'Punta X'],
      bay: ['Golfo di X', 'Bay of X', 'Cala X'], strait: ['Stretto di X', 'The X Passage', 'Bocca di X'] },
    holy: { river: ['The X', 'River of Saint X', 'The Y Water'], island: ['Isle of Saint X', 'Holy Isle of X', 'X Island'], cape: ['Saint X’s Head', 'Cape X', 'Point of X'],
      bay: ['Bay of Saint X', 'X Bay', 'The Y Haven'], strait: ['Saint X’s Sound', 'Straits of X', 'The X Passage'] },
    dark: { river: ['The X', 'The Y Water', 'River X', 'The Black X'], island: ['Isle of X', 'X Rock', 'The Isle of P'], cape: ['Cape X', 'X Head', 'The Y Point'],
      bay: ['Bay of X', 'The Y Bight', 'Bay of P'], strait: ['The X Narrows', 'Straits of X', 'The Y Gullet'] },
    infernal: { river: ['The X', 'X Flow', 'River X', 'The Y Run'], island: ['Isle of X', 'X Rock', 'X Cinder'], cape: ['Cape X', 'X Horn', 'X Point'],
      bay: ['Bay of X', 'The Y Cauldron', 'Gulf of X'], strait: ['The X Throat', 'Straits of X', 'The Y Narrows'] },
    fungal: { river: ['The X', 'X Trickle', 'X Brook', 'The Y Dribble'], island: ['X Tuft', 'Isle of X', 'X Islet'], cape: ['X Nose', 'X Point', 'Cape X'],
      bay: ['X Bay', 'The Y Dip', 'X Cove'], strait: ['The X Squeeze', 'X Narrows', 'The Y Gap'] },
  };
  // env (optional): what the place around it has (envAt), and for a river, an island or a bay its size (small, big).
  function region(kind, who, env) {
    const K = kit(who), F = feats(Object.assign({}, env, KIND_F[kind], { $: false }), K), alien = !!(K && K.A), W = () => (alien ? word(K, F) : fantasy());
    if (alien && kind === 'lake' && K.lake && R() < 0.7) return fill(pick(opts(K.lake, F)), K, F);
    const geo = alien && GEO[K.culture] && GEO[K.culture][kind];
    if (geo && R() < 0.55) return fill(pick(opts(geo, F)), K, F);
    const made = !!KIND_F[kind] && 'river island cape bay strait'.includes(kind) && R() < 0.8; // (these bear a word of their own more often than a compound)
    const X = made ? W() : alien ? (R() < 0.6 ? word(K, F) : compound(K, F)) : R() < 0.55 ? fantasy() : english(F), Y = pick(opts(ADJ, F)), Z = pick(opts(PLU, F)), P = pick(POS);
    const T = {
      jungle: [`The ${X} Jungle`, `${X} Rainforest`, `The ${Y} Jungle`, `Jungle of ${Z}`, `The ${Y} Canopy`, `The ${X} Wilds`],
      tundra: [`The ${X} Tundra`, `The ${Y} Barrens`, `${X} Steppe`, `Tundra of ${Z}`, `The ${Y} Wastes`, `The ${X} Flats`],
      glacier: [`The ${X} Glacier`, `${X} Icefield`, `The ${Y} Ice`, `Glacier of ${Z}`, `The ${X} Icesheet`, `The ${Y} Rime`],
      mushroom: [`The ${X} Sporewood`, `${X} Mushroom Forest`, `The ${Y} Toadstools`, `Fungal Groves of ${Z}`, `The ${X} Mycelium`, `${X} Shroomvale`],
      blessed: [`The Blessed Vale of ${X}`, `Fields of ${pick(['Grace', 'Light', 'Dawn', 'Plenty', 'Blossoms'])}`, `The ${P} Fields`, `${X} Sanctum`, `The ${P} Lands`, `Garden of ${X}`],
      cursed: [`The Cursed ${X}`, `The ${Y} Blight`, `${X} Wastes`, `The Blighted ${X}`, `Barrows of ${Z}`, `The Withered ${X}`],
      volcano: [`Mount ${W()}`, `The ${Y} Caldera`, `${X} Firepeak`, `The ${X} Volcano`, `Mount ${X}`, `The Smoking ${X}`],
      ashlands: [`The ${X} Ashlands`, `The ${Y} Cinders`, `${X} Ashfields`, `The Burning ${X}`, `Wastes of ${Z}`, `The ${X} Lavafields`],
      sea: [`The ${Y} Sea`, `Sea of ${Z}`, `The ${X} Sea`, `The ${Y} Waters`, `The ${Y} Deep`, `The ${X} Main`, `Sea of ${X}`],
      river: F.small ? [`${X} Brook`, `${X} Beck`, `${X} Burn`, `The ${X}`, `${X} Water`, `${X} Rill`]
        : F.big ? [`The Great ${X}`, `River ${X}`, `The ${X}`, `The ${Y} River`, `${X} Flood`, `The ${X} Water`]
          : [`River ${X}`, `The ${X}`, `${X} Water`, `The ${Y} River`, `${X} Run`, `The ${Y} Water`],
      island: F.small ? [`${X} Rock`, `${X} Skerry`, `${X} Holm`, `Isle of ${X}`, `The ${Y} Rock`] : [`Isle of ${X}`, `${X} Island`, `${X} Isle`, `The ${Y} Isle`, `${X} Holm`, `Isle of ${Z}`],
      cape: [`Cape ${X}`, `${X} Head`, `${X} Point`, `The ${Y} Cape`, `${X} Ness`, `Point ${X}`, `Cape of ${Z}`, `${X} Horn`],
      bay: F.small ? [`${X} Cove`, `${X} Bay`, `The ${Y} Cove`, `${X} Haven`] : [`${X} Bay`, `Bay of ${Z}`, `Gulf of ${X}`, `${X} Sound`, `The ${Y} Bight`, `Bay of ${X}`, `${X} Firth`],
      strait: [`Strait of ${X}`, `${X} Strait`, `The ${Y} Narrows`, `${X} Channel`, `${X} Sound`, `The ${X} Passage`, `Straits of ${Z}`],
      lake: [`Lake ${X}`, `${X} Mere`, `The ${Y} Lake`, `${X} Water`, `Loch ${W()}`, `The ${Y} Tarn`, `Lake of ${Z}`],
      mountain: [`The ${Y} Mountains`, `${X} Peaks`, `The ${Y} Spine`, `Mountains of ${Z}`, `The ${X} Range`, `The ${Y} Crags`],
      hills: [`${X} Downs`, `The ${Y} Hills`, `${X} Heights`, `The ${X} Barrows`],
      forest: [`${X} Wood`, `The ${Y} Forest`, `Forest of ${Z}`, `${X} Weald`, `The ${Y} Wood`],
      desert: [`The ${Y} Wastes`, `${X} Desert`, `Sands of ${Z}`, `The ${Y} Expanse`],
      swamp: [`${X} Marshes`, `The ${Y} Fen`, `${X} Mire`, `Bog of ${Z}`],
      land: [`Kingdom of ${X}`, `${X}`, `The Realm of ${X}`, `Duchy of ${X}`, `${X} Vale`, `The ${Y} Plains`, `The ${X} Marches`],
    };
    return pick(T[kind] || T.land);
  }

  // Names that fit a settlement class, its stage of development and its place (in the style of the people who, if
  // given). A city, a town and a village get a name of their own; every other class is a building, and its name bears
  // a title that fits its stage (see buildings). "Elkhold Hold" becomes "Elkhold".
  function forClass(cls, stage = 3, env = {}, who) {
    const K = kit(who), F = builtFlags(cls, stage, env, K);
    const w = forClass0(cls, F, K).split(' ');
    if (w.length > 1 && w[w.length - 2].toLowerCase().endsWith(w[w.length - 1].toLowerCase())) w.pop();
    return w.join(' ');
  }
  // What a settlement of a class and a stage has, with what its place has (env): the flags its name is made by. The
  // stage is told by every run of stages it lies in: at stage 3 that is s3, s23, s34, s123, s234, s345, s1234...
  function builtFlags(cls, stage, env, K) {
    const sea = env.sea != null ? env.sea : !!env.coast && !env.lake, st = Math.max(1, Math.min(5, Math.round(stage) || 3));
    // (mine: a mine or a quarry, or a place that lives by one: the village that smelts its ore)
    const flags = { $: false, stage: st, sea: sea || (cls === 'harbor' && !env.lake), mine: cls === 'mine' || cls === 'quarry' || !!env.mine, port: cls === 'harbor', farm: cls === 'farm', temple: cls === 'temple', fort: cls === 'fortress' };
    if (cls === 'forester') flags.forest = true; // (foresters stand in their wood, whatever else is about)
    for (let a = 1; a <= 5; a++) for (let b = a; b <= 5; b++) if (st >= a && st <= b) flags['s' + '12345'.slice(a - 1, b)] = true;
    return feats(Object.assign({}, env, flags), K);
  }
  // The titles the name of a building may bear: those of its people's own that fit it (own), those every people of
  // their advancement shares at its stage (common), and how often it is one of their own (p).
  function titles(cls, F, K) {
    const k = BUILDINGS[cls], level = K ? K.adv : 'civilized', own = K && K.A ? opts(K[k], F) : [];
    return { own, common: opts(BUILT[level][k][F.stage - 1], F), p: Math.min(1, own.length / OWN.full) * OWN[level] };
  }
  function forClass0(cls, F, K) {
    // In strange land the name is built on one that tells of it: Snowcap Keep, the Ruins of Shivershroom.
    const odd = telling(K, F), tell = odd ? oddName(K, F, odd) : null;
    if (!BUILDINGS[cls]) return tell || town(K, F); // (a city, a town, a village: a name and no title)
    let { own, common, p } = titles(cls, F, K);
    if (tell) {
      const named = t => /\b[XYZ]\b/.test(t);
      own = own.filter(named); common = common.filter(named);
      p = Math.min(1, own.length / OWN.full) * OWN[K.adv];
    }
    const t = (own.length && R() < p) || !common.length ? pick(own) : pick(common);
    return t ? fill(t, K, F, tell, tell) : tell || town(K, F);
  }

  // ---------- landmarks ----------
  // What a landmark is called, by its kind and by the place it stands in (the place decides the form it takes: a cave
  // on the sea is an arch, a lair in the mountains a dragon's). '': where the kind has no words of its own for a
  // place; a name in place of a list: the same words as that place. X, Y, Z, J and P as in fill; in a lair X is the
  // beast's own name.
  const MARK = {
    cave: {
      '': ['X Cave', 'The Y Hollow', 'Caves of X', 'The J Cavern', 'Cavern of P', 'X’s Hole', 'The Y Den', 'The Mouth of X'],
      forest: ['The Root Cave of X', 'The Y Hollow', 'X’s Hole', 'The J Hollow', 'Caves of X', 'The Hollow of P', 'The Old Sett of X'],
      pines: ['The Bear Cave of X', 'Old X’s Den', 'The Y Hollow', 'The J Den', 'Caves of X', 'The Winter Den of X', 'Cavern of P'],
      mountains: ['The Caverns of X', 'X Deeps', 'The J Cavern', 'Cavern of P', 'X’s Halls', 'The Y Caves', 'The Echoing Halls of X'],
      desert: ['The Rock Shelter of X', 'Caves of X', 'The J Shelter', 'X’s Shade', 'The Painted Cave of X', 'The Hermit Caves of X', 'Cavern of P'],
      swamp: ['The Sunken Grotto of X', 'The J Sink', 'X’s Sump', 'The Y Hole', 'The Dripping Cave of X', 'The Mire Mouth of X'],
      jungle: ['The Vine Cave of X', 'The J Hollow', 'X’s Mouth', 'Caves of P', 'The Y Den', 'The Bat Caves of X', 'The Green Mouth of X'],
      tundra: ['The Frost Cave of X', 'X’s Winter Den', 'The J Snowhole', 'Caves of X', 'The Y Hollow', 'The Rime Caves of X'],
      glacier: ['The Ice Caves of X', 'The J Ice Cave', 'X’s Icehall', 'The Blue Caves of X', 'Cavern of P', 'The Frozen Mouth of X', 'The Glass Halls of X'],
      mushroom: ['The Spore Hollow of X', 'The Y Burrow', 'X’s Cellar', 'The J Hollow', 'The Glow Caves of X', 'The Damp Hole of X', 'Hollow of P'],
      blessed: ['The Crystal Grotto of X', 'The J Grotto', 'X’s Cell', 'The Shining Caves of X', 'Grotto of P', 'The Y Sanctum', 'The Hermit Cave of X'],
      cursed: ['The Maw of X', 'The J Maw', 'X’s Gullet', 'The Mouth of P', 'The Skull Cave of X', 'The Whispering Hole', 'The Y Pit', 'The Throat of X'],
      ashlands: ['The Lava Tube of X', 'The Firemouth of X', 'The J Vent', 'X’s Furnace', 'The Burning Hollow of X', 'The Y Flue', 'Throat of P'],
      sea: ['X Arch', 'The J Arch', 'The Gate of P', 'X’s Eye', 'The Y Grotto', 'The Arch of X', 'The Needle’s Eye'],
      lake: ['The Lake Grotto of X', 'The J Grotto', 'X’s Eye', 'The Y Arch', 'The Arch of X', 'Grotto of P'],
    },
    lair: {
      '': ['The Beast of Y', 'X’s Den', 'The J Beast', 'Old X’s Lair', 'The Wolf Den of X', 'The Den of P', 'Lair of X'],
      forest: ['The Webs of X', 'X’s Web', 'The J Spinner', 'The Weaver of Y', 'The Silk Halls of X', 'Old X’s Larder', 'The Spider Queen of Y'],
      pines: ['The Troll of Y', 'X’s Den', 'The J Troll', 'Old X’s Hole', 'The Troll Hole of Y', 'The Den of P', 'Lair of X'],
      hills: ['The Wyvern of Y', 'X’s Roost', 'The J Wyvern', 'Roost of X', 'The Y Eyrie', 'Old X’s Perch', 'Wyvern Rock'],
      mountains: ['The Dragon of Y', 'X’s Lair', 'Lair of X', 'The J Wyrm', 'Old X’s Hoard', 'The Wyrmrest of X', 'Roost of X', 'The Hoard of X'],
      desert: ['The Worm of Y', 'X’s Pit', 'The J Worm', 'The Maw of the Sands', 'Old X’s Hole', 'The Sandwyrm of Y', 'The Devourer of Y'],
      swamp: ['The Hydra of Y', 'X’s Pool', 'The J Hydra', 'The Seven Heads of X', 'Old X’s Wallow', 'The Mire Wyrm of Y'],
      jungle: ['The Great Serpent of Y', 'X’s Coils', 'The J Serpent', 'Old X’s Nest', 'The Strangler of Y', 'Nest of X', 'The Serpent Mother of Y'],
      tundra: ['The Yeti of Y', 'X’s Den', 'The J Snow Beast', 'Old X’s Hole', 'The White Thing of Y', 'The Den of P', 'Lair of X'],
      glacier: ['The Frost Wyrm of Y', 'X’s Ice Lair', 'The J Wyrm', 'Lair of X the White', 'The Rimewyrm of Y', 'Old X’s Hoard'],
      mushroom: ['The Spore Beast of Y', 'X’s Burrow', 'The J Creeper', 'Old X’s Burrow', 'The Mould Mother of Y', 'Burrow of P', 'The Lurker of Y'],
      blessed: ['The Griffin of Y', 'X’s Eyrie', 'The J Eyrie', 'Eyrie of X', 'The Golden Nest of X', 'The Firebird of Y', 'The Nest of P'],
      cursed: ['The Ghoul Warren of X', 'X’s Larder', 'The J Warren', 'The Gnawing Pits of X', 'The Bone Pits of X', 'Warren of P', 'The Hungry Holes'],
      ashlands: ['The Fire Drake of Y', 'X’s Forge', 'Lair of X the Red', 'The J Drake', 'The Ember Hoard of X', 'The Cinderwyrm of Y', 'Old X’s Furnace'],
      sea: ['The Serpent of Y', 'X’s Deep', 'The J Serpent', 'The Leviathan of Y', 'Old X’s Waters', 'The Coils of X', 'The Sea Wyrm of Y', 'Here Be Serpents'],
      lake: ['The Monster of Y', 'Old X’s Pool', 'X’s Deep', 'The J Lurker', 'The Lake Wyrm of Y', 'The Thing in the Water'],
    },
    battle: {
      '': ['Field of X', 'The Battle of Y', 'X’s Fall', 'The J Field', 'Field of P', 'X’s Last Stand', 'The Rout of Y', 'The Y Field'],
      forest: ['The Ambush of Y', 'X’s Folly', 'The J Glade', 'The Battle of Y', 'Glade of P', 'The Red Glade', 'The Fallen Wood of X'], pines: 'forest',
      hills: ['X’s Last Stand', 'The Stand of Y', 'The J Hill', 'Hill of P', 'The Battle of Y', 'X’s Hill', 'The Hill of the Fallen'],
      mountains: ['The Battle of X Pass', 'X’s Stand', 'The Pass of the Fallen', 'The J Pass', 'Cairns of P', 'The Pass of X', 'The Slaughter of Y'],
      desert: ['The Buried Host of X', 'X’s Folly', 'The J Sands', 'Sands of P', 'The Lost Legion of Y', 'The Battle of Y', 'The Thirsting Field'],
      swamp: ['The Drowned Host of X', 'X’s Mire', 'The J Mire', 'The Battle of Y', 'Mire of P', 'The Sinking Field', 'The Red Fen of X'],
      jungle: ['The Overgrown Field of X', 'X’s Folly', 'The J Field', 'The Battle of Y', 'Field of P', 'The Vanished Host of X'],
      tundra: ['The Frozen Field of X', 'X’s Last Winter', 'The J Field', 'The Battle of Y', 'Field of P', 'The White Field', 'The Winter War of Y'],
      glacier: ['The Host in the Ice', 'X’s Last March', 'The J Host', 'The Frozen Legion of Y', 'The Battle on the Ice', 'Ice of P'],
      mushroom: ['The Mouldering Field of X', 'X’s Rot', 'The J Field', 'The Battle of Y', 'Field of P', 'The Spore War of Y'],
      blessed: ['The Field of Honour', 'X’s Victory', 'The Triumph of Y', 'The Hallowed Field of X', 'The J Field', 'The Field of the Martyrs', 'The Battle of Y'],
      cursed: ['The Field of Bones', 'The Bonefield of X', 'X’s Doom', 'The Slaughter of Y', 'The J Field', 'Field of P', 'The Crow Field of X'],
      ashlands: ['The Scorched Field of X', 'X’s Pyre', 'The J Field', 'The Burning of Y', 'Field of P', 'The Ashen Host of X', 'The Battle of Y'],
      sea: ['The Sea Fight of Y', 'X’s Doom', 'The J Wrecks', 'The Sunk Fleet of X', 'Waters of P', 'The Fleet Grave of X', 'The Battle of X Sound'],
      lake: ['The Lake Battle of Y', 'X’s Doom', 'The J Wrecks', 'The Sunk Boats of X', 'Waters of P', 'The Battle of X Water'],
    },
    wreck: {
      '': ['The Wreck of the X', 'The Bones of the X', 'X’s Folly', 'The J Hull', 'The Lost X', 'The Hulk of the Y', 'The Last Voyage of the X'],
      forest: ['The Overgrown Hull', 'The Wreck of the X', 'X’s Folly', 'The J Hull', 'The Green Ship of X', 'The Ship in the Wood', 'The Lost X'], pines: 'forest',
      jungle: ['The Vine-bound Hull', 'The Wreck of the X', 'X’s Folly', 'The J Hull', 'The Green Ship of X', 'The Lost X', 'The Ship of P'],
      mountains: ['The Ark of X', 'The Ship on the Mountain', 'X’s Ark', 'The J Ark', 'The Stranded X', 'The Keel of X', 'The Flood Ship'],
      desert: ['The Ship of the Sands', 'The Bones of the X', 'X’s Folly', 'The J Ribs', 'The Dry Voyage of the X', 'The Sand Ship X', 'The Lost X'],
      swamp: ['The Rotting Barge', 'The Wreck of the X', 'X’s Folly', 'The J Hulk', 'The Mired X', 'The Bog Ship of Y'],
      tundra: ['The Snowbound X', 'The Frozen X', 'X’s Last Winter', 'The J Hulk', 'The Wreck of the X', 'The Ship in the Snow'],
      glacier: ['The Icebound X', 'The Frozen X', 'X’s Last Winter', 'The J Hulk', 'The Wreck of the X', 'The Ship in the Ice'],
      mushroom: ['The Mouldering Hull', 'The Wreck of the X', 'X’s Folly', 'The J Hull', 'The Spore Ship of Y', 'The Soft Ship'],
      blessed: ['The Ark of X', 'The Hallowed Ark', 'Saint X’s Ship', 'The J Ark', 'The Pilgrim Ship X', 'The Swan of X'],
      cursed: ['The Ghost Ship X', 'The J Hulk', 'The Damned X', 'The Black X', 'The Wraith of the X', 'X’s Curse', 'The Ship of P'],
      ashlands: ['The Burnt X', 'The J Hulk', 'The Cinder Ship', 'X’s Pyre', 'The Charred Ribs of the X', 'The Wreck of the X'],
      sea: ['The Wreck of the X', 'The X', 'The Sunken Y', 'The J Wreck', 'X’s Rest', 'The Drowned X', 'The Lost X'],
      lake: ['The Sunken Barge', 'The Wreck of the X', 'X’s Rest', 'The J Wreck', 'The Drowned X', 'The Lost Ferry of Y'],
    },
    tree: {
      // Match the species drawn by Landmarks.VARIANTS.tree, including distinct water forms.
      '': ['The X Oak', 'X’s Oak', 'The J Oak', 'The Elder Tree of X', 'The Y Tree', 'The Moot Oak of X', 'The Tree of P', 'Old X’s Oak'],
      forest: ['The Forest Giant', 'The X Beech', 'X’s Beech', 'The J Beech', 'The Mother Beech of X', 'The Y Beech', 'The Beech of P', 'The Elder of the Wood'],
      pines: ['The X Fir', 'The J Fir', 'X’s Mast', 'The Lone Fir of X', 'The Y Fir', 'The Watch Fir', 'The Fir of P'],
      hills: ['The Hawthorn of X', 'The J Hawthorn', 'X’s Thorn', 'The Windswept Hawthorn', 'The Y Hawthorn', 'The Wind-bent Tree of X', 'The Thorn of P', 'Old X’s Hawthorn'],
      mountains: ['The Sky Pine', 'The Bristlecone of X', 'X’s Twisted Pine', 'The J Bristlecone', 'The Lone Bristlecone of X', 'The Ancient Pine of X', 'The Bristlecone of P'],
      tundra: ['The Frost Larch of X', 'The J Larch', 'X’s Larch', 'The Last Larch', 'The Winter Larch of X', 'The Larch of P'],
      desert: ['The Baobab of X', 'The J Baobab', 'X’s Cistern', 'The Water Tree of X', 'The Elder Tree of X', 'The Tree of P'],
      swamp: ['The Cypress of X', 'The J Cypress', 'X’s Cypress', 'The Drowned Cypress of X', 'The Y Cypress', 'The Cypress of P'],
      jungle: ['The Banyan of X', 'The J Banyan', 'X’s Thousand Roots', 'The Mother Tree of X', 'The Y Banyan', 'The Tree of P'],
      glacier: ['The Ice Birch of X', 'The J Birch', 'X’s Glass Birch', 'The Frozen Birch of X', 'The Winter Birch', 'The Rime Birch of X'],
      mushroom: ['The Great Cap of X', 'The J Toadstool', 'X’s Parasol', 'The Elder Cap', 'The Mother Shroom of X', 'The Y Cap'],
      blessed: ['The Golden Ginkgo of X', 'The World Tree', 'X’s Golden Bough', 'The J Ginkgo', 'The Tree of Life', 'The Hallowed Ginkgo of X', 'The Ginkgo of P'],
      cursed: ['The Hanging Elm', 'X’s Gallows', 'The J Gallows Elm', 'The Gibbet Elm of X', 'The Elm of P', 'The Crow Elm of X', 'The Hangman’s Elm'],
      ashlands: ['The Charred Snag of X', 'The J Cinder Tree', 'X’s Torch', 'The Burnt Giant', 'The Ember Snag of X', 'The Last Tree of X'],
      sea: ['The Lone Palm of X', 'X Holm', 'X’s Palm', 'The J Palm', 'One Palm Rock', 'The Palm Isle of X', 'The Palm of P'],
      lake: ['The Isle Willow of X', 'The J Willow', 'X’s Weeper', 'The Willow Holm', 'The Y Willow', 'The Willow of P', 'The Weeping Isle of X'],
    },
    monument: {
      '': ['The Colossus of X', 'The Stone King', 'X’s Likeness', 'The J King', 'The Watcher of Y', 'The Giant of X', 'The Statue of X the Great'],
      hills: ['The Standing King', 'X’s Likeness', 'The J King', 'The Watcher of Y', 'The Old King of Y', 'The Sentinel of X', 'The Statue of X the Elder'],
      forest: ['The Carved Tree of X', 'The J Face', 'X’s Face', 'The Green Man of Y', 'The Watcher in the Wood', 'The Old Face of X'],
      pines: ['The Totem of X', 'The J Totem', 'X’s Pole', 'The Ancestor Pole', 'The Faces of X', 'The Spirit Post of Y', 'The Totem of P'],
      mountains: ['The Carved King', 'X’s Throne', 'The J King', 'The Seated King of Y', 'The Stone Throne of X', 'The Mountain King', 'The King of P'],
      desert: ['The Obelisk of X', 'X’s Needle', 'The J Obelisk', 'The Needle of P', 'The Sun Pillar of X', 'The Y Pillar'],
      swamp: ['The Sunken Idol', 'X’s Face', 'The J Idol', 'The Drowned God of Y', 'The Idol of X', 'The Sinking King'],
      jungle: ['The Stone Head of X', 'The J Head', 'X’s Face', 'The Sleeping Giant', 'The Old King of Y', 'The Watcher in the Vines', 'The Head of P'],
      tundra: ['The Rune Stone of X', 'X’s Stone', 'The J Stone', 'The Saga Stone', 'The Y Stone', 'The Stone of P', 'X’s Memorial'],
      glacier: ['The Ice Statue of X', 'The Frozen King', 'X’s Likeness', 'The J Watcher', 'The Ice Giant of Y', 'The Glass King'],
      mushroom: ['The Spore Idol of X', 'The J Idol', 'X’s Idol', 'The Mould Father', 'The Idol of Y', 'The Great Morel', 'The Idol of P'],
      blessed: ['The Angel of X', 'Saint X’s Statue', 'The J Guardian', 'The Winged Lady of Y', 'The Herald of X', 'The Guardian of P'],
      cursed: ['The Dread Idol of X', 'X’s Idol', 'The J Idol', 'The Horned God of Y', 'The Idol of P', 'The Hungry God'],
      ashlands: ['The Obsidian Needle', 'X’s Spike', 'The J Needle', 'The Black Pillar of X', 'The Glass Spire of X', 'The Needle of P'],
      sea: ['The Colossus of X', 'The Guardian of Y', 'X’s Beacon', 'The J Colossus', 'The Lady of the Waves', 'The Sea King'],
      lake: ['The Lake Guardian', 'The Guardian of Y', 'X’s Watch', 'The J Guardian', 'The Lady of the Lake', 'The Warden of X'],
    },
    portal: {
      '': ['The X Gate', 'Gate of X', 'The J Gate', 'The Gate of P', 'X’s Door', 'The Y Arch', 'The Standing Gate'],
      forest: ['The Elder Gate', 'The Green Gate of X', 'X’s Bower', 'The J Arch', 'The Woven Gate', 'The Root Gate of X', 'The Gate of P'],
      pines: ['The Timber Gate of X', 'The J Gate', 'X’s Gate', 'The Spirit Gate', 'The Pine Gate of X', 'The Gate of P'],
      hills: ['The X Ring', 'The Stone Ring of X', 'The J Circle', 'X’s Dance', 'The Circle of P', 'The Nine Stones of X', 'The Y Stones'],
      mountains: ['The Doors of X', 'X’s Door', 'The J Door', 'The Hidden Door', 'The Door of P', 'The Sealed Gate of X', 'The Deep Gate of Y'],
      desert: ['The Sun Gate of X', 'The J Gate', 'The Gate of the Sun', 'X’s Gate', 'The Door of Noon', 'The Gate of P'],
      swamp: ['The Mist Gate', 'The J Gate', 'X’s Gate', 'The Drowned Arch of X', 'The Gate of P', 'The Fog Door of Y'],
      jungle: ['The Serpent Gate of X', 'The J Gate', 'X’s Gate', 'The Jade Door', 'The Gate of P', 'The Vine Gate of Y'],
      tundra: ['The Rune Gate of X', 'The J Gate', 'X’s Gate', 'The Winter Door', 'The Gate of P', 'The North Gate of Y'],
      glacier: ['The Ice Gate of X', 'The J Gate', 'X’s Frost Door', 'The Winter Gate', 'The Glass Gate', 'The Gate of P'],
      mushroom: ['The Fairy Ring of X', 'The J Ring', 'X’s Dance', 'The Ring of P', 'The Spore Circle', 'The Midnight Ring'],
      blessed: ['Heaven’s Gate', 'The Gate of Dawn', 'Saint X’s Gate', 'The J Gate', 'The Shining Door of X', 'The Gate of P'],
      cursed: ['The Dread Gate', 'The Gate of P', 'X’s Gate', 'The J Gate', 'The Bone Gate of X', 'The Door of the Dead'],
      ashlands: ['The Hellgate', 'The Gate of Fire', 'X’s Furnace Door', 'The J Gate', 'The Burning Gate of X', 'The Gate of P'],
      sea: ['The Sea Gate of X', 'The J Gate', 'X’s Tide Door', 'The Gate of Tides', 'The Drowned Gate', 'The Gate of P'],
      lake: ['The Lake Gate of X', 'The J Gate', 'X’s Door', 'The Still Gate', 'The Drowned Gate', 'The Gate of P'],
    },
    spring: {
      '': ['X Spring', 'The Y Pool', 'X’s Well', 'The J Spring', 'The Spring of P', 'The Mirror of X', 'X Wellspring'],
      forest: ['The Forest Pool of X', 'The Y Pool', 'X’s Mirror', 'The J Pool', 'The Pool of P', 'The Deer Pool', 'X Spring'],
      pines: ['X Tarn', 'The Y Tarn', 'X’s Mirror', 'The J Tarn', 'The Tarn of P', 'The Black Tarn of X'],
      hills: ['The Wishing Well of X', 'X’s Well', 'The J Well', 'The Well of P', 'The Old Well', 'Y Well'],
      mountains: ['The Falls of X', 'X Falls', 'The J Falls', 'X’s Leap', 'The Spring of X', 'The Y Cascade', 'The Falls of P'],
      desert: ['The Oasis of X', 'X Oasis', 'The J Oasis', 'X’s Wells', 'The Palms of X', 'The Oasis of P'],
      swamp: ['The Will-o’-wisp Mere', 'X’s Lanterns', 'The J Mere', 'The Wisp Pool of X', 'The Lights of Y', 'The Pool of P'],
      jungle: ['The Lagoon of X', 'The J Lagoon', 'X’s Bath', 'The Jade Pool', 'The Y Falls', 'The Pool of P'],
      tundra: ['The Hot Springs of X', 'X’s Bath', 'The J Springs', 'The Steaming Pools of X', 'The Warm Water', 'Y Springs'],
      glacier: ['The Geyser of X', 'Old X’s Spout', 'The J Geyser', 'X’s Breath', 'The Spout of Y', 'The Thunder Spring'],
      mushroom: ['The Glowing Pool of X', 'X’s Lamp', 'The J Pool', 'The Spore Spring', 'The Pool of P', 'The Shimmer of X'],
      blessed: ['The Sacred Fount of X', 'Saint X’s Well', 'The J Fountain', 'The Fountain of P', 'The Fount of Dawn', 'The Healing Spring of X'],
      cursed: ['The Black Pool', 'X’s Tar', 'The J Pool', 'The Pool of P', 'The Weeping Pit of X', 'The Tar Pit of X'],
      ashlands: ['The Fire Pit of X', 'X’s Cauldron', 'The J Cauldron', 'The Lava Pool of X', 'The Pool of P', 'The Boiling Pit'],
      sea: ['The Maelstrom', 'The X Maelstrom', 'X’s Maw', 'The J Whirl', 'The Swallower', 'The Eye of X', 'The Whirlpool of Y'],
      lake: ['The Whirlpool of Y', 'X’s Eye', 'The J Whirl', 'The Drain', 'The Eye of X', 'The Turning Water'],
    },
    rock: {
      '': ['X Rock', 'The Y Stone', 'X’s Seat', 'The J Rock', 'The Stone of P', 'The Lone Stone of X', 'The Giant’s Marble'],
      forest: ['The Mossy Stone of X', 'X’s Pillow', 'The J Boulder', 'The Green Stone', 'The Y Stone', 'The Old Stone of X'],
      pines: ['X Crag', 'The Y Crag', 'X’s Tooth', 'The J Crag', 'The Crag of P', 'The Raven Crag'],
      hills: ['X Tor', 'The Y Tor', 'X’s Seat', 'The J Tor', 'The Tor of P', 'The Piled Stones of X'],
      mountains: ['The Needle of X', 'X’s Finger', 'The J Spire', 'X Horn', 'The Spire of P', 'The Y Tooth'],
      desert: ['X Mesa', 'The J Table', 'X’s Anvil', 'The Table of X', 'The Y Butte', 'The Red Table'],
      swamp: ['The Sinking Stones', 'X’s Steps', 'The J Stones', 'The Stones of P', 'The Drowned Tor of X', 'The Mire Stones'],
      jungle: ['The Towers of X', 'The J Towers', 'X’s Teeth', 'The Jade Pillars', 'The Pillars of P', 'The Y Pinnacles'],
      tundra: ['The Giant’s Stone', 'X’s Marble', 'The J Stone', 'The Thrown Stone of X', 'The Balanced Rock', 'The Stone of P'],
      glacier: ['The Ice Spire of X', 'X’s Fang', 'The J Spire', 'The Blue Tooth', 'The Spire of P', 'The Glass Needle'],
      mushroom: ['The Stone Caps of X', 'The J Caps', 'X’s Hats', 'The Petrified Ring', 'The Stone Shrooms of Y', 'The Caps of P'],
      blessed: ['The Crystal Spires of X', 'The J Spires', 'X’s Crown', 'The Shining Stones', 'The Spires of P', 'The Singing Crystals of X'],
      cursed: ['Skull Rock', 'X’s Skull', 'The J Skull', 'The Skull of P', 'The Grinning Rock', 'The Dead Giant of Y'],
      ashlands: ['The Basalt Pillars of X', 'The Giant’s Organ', 'X’s Pipes', 'The J Columns', 'The Black Stairs of X', 'The Pillars of P'],
      sea: ['The X Stacks', 'The J Sisters', 'X’s Teeth', 'The Three Sisters', 'The Needles of X', 'Y Skerries'],
      lake: ['The X Rocks', 'The J Stones', 'X’s Steps', 'The Otter Rocks', 'The Rocks of P', 'Y Holm'],
    },
    tomb: {
      '': ['X Barrow', 'The Barrow of X', 'X’s Mound', 'The J Barrow', 'The Barrow of P', 'The Y Howe', 'The King’s Mound'],
      forest: ['The Dolmen of X', 'X’s Table', 'The J Dolmen', 'The Giant’s Table', 'The Y Quoit', 'The Stone Table of X'],
      pines: ['The Stone Ship of X', 'X’s Last Ship', 'The J Ship Grave', 'The Ship of Stones', 'The Keel of X', 'The Sea King’s Rest'],
      hills: ['X Cairn', 'X’s Cairn', 'The J Cairn', 'The Cairn of P', 'The Y Cairns', 'The High Cairn'],
      mountains: ['The Tomb of X', 'The Rock Tombs of Y', 'X’s Vault', 'The J Tomb', 'The Halls of the Dead', 'The Tomb of P', 'The Kings’ Door'],
      desert: ['The Pyramid of X', 'X’s Pyramid', 'The J Pyramid', 'The Tomb of X', 'The House of Eternity', 'The Pyramid of P'],
      swamp: ['The Sunken Crypt', 'X’s Sinking Tomb', 'The J Crypt', 'The Drowned Vault of X', 'The Crypt of P', 'The Bog Tomb of X'],
      jungle: ['The Step Tomb of X', 'X’s Stair', 'The J Pyramid', 'The Tomb of the Serpent King', 'The Stair of P', 'The Jade Tomb of X'],
      tundra: ['The Snow Barrow of X', 'X’s Howe', 'The J Barrow', 'The Winter Mound', 'The Barrow of P', 'Y Howe'],
      glacier: ['The Ice Tomb of X', 'X’s Sleep', 'The J Tomb', 'The Frozen King', 'The Glass Coffin', 'The Tomb of P'],
      mushroom: ['The Cap Crypt of X', 'X’s Bed', 'The J Crypt', 'The Mould Tomb', 'The Crypt of P', 'The Sleeping Cap'],
      blessed: ['Saint X’s Tomb', 'The Shrine of X', 'The J Tomb', 'The Tomb of the Blessed X', 'The Resting Place of X', 'The Reliquary of Y'],
      cursed: ['The Mausoleum of X', 'X’s Crypt', 'The J Crypt', 'The Crypt of P', 'The Restless Tomb', 'The Vault of X'],
      ashlands: ['The Ash Vault of X', 'X’s Urn', 'The J Vault', 'The Vault of P', 'The Cinder Tomb', 'The Obsidian Tomb of X'],
      sea: ['The Isle of the Dead', 'X’s Rest', 'The J Isle', 'The Isle of P', 'The Tomb Isle of X', 'The Last Shore'], lake: 'sea',
    },
  };
  // What each landmark is, in plain words: the thing drawn for a kind in a place (see Landmarks.VARIANTS). A lair has
  // the beast (b) and its dwelling (n). A people names a landmark with one of these, in its own words and its own
  // turn of phrase (MARK_OWN); keep them in step with the artwork.
  const MARK_N = {
    cave: {
      plains: ['Hollow', 'Cave', 'Burrow'], forest: ['Root Cave', 'Hollow', 'Sett'], pines: ['Bear Cave', 'Den', 'Winter Den'], hills: ['Hill Cave', 'Cave', 'Hole'],
      mountains: ['Cavern', 'Deeps', 'Halls'], desert: ['Rock Shelter', 'Painted Cave', 'Shade'], swamp: ['Sunken Grotto', 'Sink', 'Sump'], jungle: ['Vine Cave', 'Bat Cave', 'Green Mouth'],
      tundra: ['Frost Cave', 'Snowhole', 'Rime Cave'], glacier: ['Ice Cave', 'Icehall', 'Blue Cave'], mushroom: ['Spore Hollow', 'Glow Cave', 'Cellar'], blessed: ['Crystal Grotto', 'Shining Cave', 'Cell'],
      cursed: ['Maw', 'Gullet', 'Skull Cave'], ashlands: ['Lava Tube', 'Firemouth', 'Vent'], sea: ['Sea Arch', 'Arch', 'Eye'], lake: ['Lake Grotto', 'Grotto', 'Arch'],
    },
    lair: {
      plains: { b: ['Beast', 'Wolf'], n: ['Den', 'Lair'] }, forest: { b: ['Spider', 'Weaver', 'Spinner'], n: ['Web', 'Nest', 'Larder'] }, pines: { b: ['Troll'], n: ['Den', 'Hole'] },
      hills: { b: ['Wyvern'], n: ['Roost', 'Perch', 'Eyrie'] }, mountains: { b: ['Dragon', 'Wyrm'], n: ['Lair', 'Hoard', 'Roost'] }, desert: { b: ['Sandworm', 'Worm', 'Devourer'], n: ['Pit', 'Hole', 'Maw'] },
      swamp: { b: ['Hydra', 'Mire Wyrm'], n: ['Pool', 'Wallow'] }, jungle: { b: ['Great Serpent', 'Cobra', 'Serpent'], n: ['Coils', 'Nest'] }, tundra: { b: ['Yeti', 'Snow Beast'], n: ['Den', 'Hole'] },
      glacier: { b: ['Frost Wyrm', 'Rimewyrm', 'White Wyrm'], n: ['Ice Lair', 'Hoard'] }, mushroom: { b: ['Spore Beast', 'Lurker', 'Creeper'], n: ['Burrow', 'Cap'] },
      blessed: { b: ['Griffin'], n: ['Eyrie', 'Nest', 'Roost'] }, cursed: { b: ['Ghoul'], n: ['Warren', 'Larder', 'Bone Pits'] }, ashlands: { b: ['Fire Drake', 'Cinderwyrm', 'Drake'], n: ['Forge', 'Furnace', 'Ember Hoard'] },
      sea: { b: ['Sea Serpent', 'Leviathan', 'Sea Wyrm'], n: ['Deep', 'Waters', 'Coils'] }, lake: { b: ['Lake Monster', 'Lake Wyrm', 'Lurker'], n: ['Pool', 'Deep'] },
    },
    battle: {
      plains: ['Battlefield', 'Field'], forest: ['Ambush', 'Red Glade', 'Fallen Wood'], pines: ['Ambush', 'Red Wood'], hills: ['Last Stand', 'Fallen Hill', 'Stand'],
      mountains: ['Fallen Pass', 'Pass', 'Slaughter'], desert: ['Buried Host', 'Lost Legion', 'Thirsting Field'], swamp: ['Drowned Host', 'Red Fen', 'Sinking Field'], jungle: ['Overgrown Field', 'Vanished Host'],
      tundra: ['Frozen Field', 'White Field', 'Winter War'], glacier: ['Icebound Host', 'Frozen Legion'], mushroom: ['Mouldering Field', 'Spore War'], blessed: ['Honour Field', 'Triumph', 'Hallowed Field'],
      cursed: ['Bonefield', 'Crow Field', 'Slaughter'], ashlands: ['Scorched Field', 'Ashen Host', 'Burning'], sea: ['Sea Fight', 'Sunk Fleet', 'Fleet Grave'], lake: ['Lake Battle', 'Sunk Boats'],
    },
    wreck: {
      plains: ['Stranded Ship', 'Hull', 'Wreck'], forest: ['Overgrown Hull', 'Green Ship'], pines: ['Pinewood Hull', 'Lost Ship'], hills: ['Hill Ship', 'Stranded Hull'],
      mountains: ['Ark', 'Mountain Ship', 'Keel'], desert: ['Sand Ship', 'Ribs', 'Dry Keel'], swamp: ['Rotting Barge', 'Mired Hulk', 'Bog Ship'], jungle: ['Vine-bound Hull', 'Green Ship'],
      tundra: ['Snowbound Ship', 'Frozen Hull'], glacier: ['Icebound Ship', 'Frozen Hulk'], mushroom: ['Mouldering Hull', 'Soft Ship', 'Spore Ship'], blessed: ['Hallowed Ark', 'Pilgrim Ship', 'Ark'],
      cursed: ['Ghost Ship', 'Damned Hulk', 'Wraith Ship'], ashlands: ['Burnt Hulk', 'Cinder Ship', 'Charred Ribs'], sea: ['Wreck', 'Shipwreck', 'Drowned Ship'], lake: ['Sunken Barge', 'Drowned Ferry', 'Wreck'],
    },
    tree: {
      plains: ['Oak', 'Elder Oak', 'Moot Oak'], forest: ['Beech', 'Ancient Beech', 'Mother Beech'], pines: ['Fir', 'Great Fir', 'Watch Fir'], hills: ['Hawthorn', 'Windswept Thorn', 'Thorn'],
      mountains: ['Bristlecone', 'Twisted Pine', 'Sky Pine'], desert: ['Baobab', 'Water Tree'], swamp: ['Cypress', 'Drowned Cypress'], jungle: ['Banyan', 'Thousand Roots', 'Mother Tree'],
      tundra: ['Larch', 'Frost Larch', 'Last Larch'], glacier: ['Birch', 'Ice Birch', 'Glass Birch'], mushroom: ['Great Cap', 'Toadstool', 'Mother Shroom'], blessed: ['Ginkgo', 'Golden Ginkgo', 'Golden Bough'],
      cursed: ['Hanging Elm', 'Gallows Elm', 'Gibbet Elm'], ashlands: ['Charred Snag', 'Cinder Tree', 'Burnt Giant'], sea: ['Palm', 'Lone Palm', 'Isle Palm'], lake: ['Willow', 'Isle Willow', 'Weeper'],
    },
    monument: {
      plains: ['Colossus', 'Stone King', 'Statue'], forest: ['Carved Trunk', 'Green Man', 'Old Face'], pines: ['Totem', 'Ancestor Pole', 'Spirit Post'], hills: ['Standing King', 'Sentinel', 'Watcher'],
      mountains: ['Carved King', 'Stone Throne', 'Mountain King'], desert: ['Obelisk', 'Sun Pillar', 'Needle'], swamp: ['Sunken Idol', 'Drowned God', 'Sinking King'], jungle: ['Stone Head', 'Sleeping Giant', 'Old King'],
      tundra: ['Rune Stone', 'Saga Stone', 'Memorial'], glacier: ['Ice Statue', 'Frozen King', 'Ice Giant'], mushroom: ['Spore Idol', 'Mould Father', 'Great Morel'], blessed: ['Winged Statue', 'Angel', 'Herald'],
      cursed: ['Dread Idol', 'Horned God', 'Hungry God'], ashlands: ['Obsidian Needle', 'Black Pillar', 'Glass Spire'], sea: ['Sea Colossus', 'Beacon', 'Sea King'], lake: ['Lake Guardian', 'Warden', 'Lady'],
    },
    portal: {
      plains: ['Stone Gate', 'Gate', 'Standing Arch'], forest: ['Elder Gate', 'Green Gate', 'Root Gate'], pines: ['Timber Gate', 'Spirit Gate', 'Pine Gate'], hills: ['Stone Ring', 'Circle', 'Nine Stones'],
      mountains: ['Mountain Door', 'Hidden Door', 'Sealed Gate'], desert: ['Sun Gate', 'Noon Door'], swamp: ['Mist Gate', 'Fog Door', 'Drowned Arch'], jungle: ['Serpent Gate', 'Jade Door', 'Vine Gate'],
      tundra: ['Rune Gate', 'Winter Door'], glacier: ['Ice Gate', 'Glass Gate', 'Frost Door'], mushroom: ['Fairy Ring', 'Spore Circle', 'Midnight Ring'], blessed: ['Heaven Gate', 'Dawn Gate', 'Shining Door'],
      cursed: ['Dread Gate', 'Bone Gate', 'Dead Door'], ashlands: ['Hellgate', 'Fire Gate', 'Furnace Door'], sea: ['Sea Gate', 'Shell Gate', 'Tide Door'], lake: ['Lake Gate', 'Mirror Gate', 'Still Door'],
    },
    spring: {
      plains: ['Spring', 'Wellspring', 'Pool'], forest: ['Forest Pool', 'Deer Pool', 'Mirror'], pines: ['Tarn', 'Black Tarn'], hills: ['Wishing Well', 'Old Well', 'Well'],
      mountains: ['Falls', 'Mountain Spring', 'Cascade'], desert: ['Oasis', 'Palm Wells'], swamp: ['Wisp Mere', 'Lantern Pool', 'Wisp Pool'], jungle: ['Lagoon', 'Jade Pool', 'Falls'],
      tundra: ['Hot Spring', 'Steaming Pools', 'Warm Water'], glacier: ['Geyser', 'Spout', 'Thunder Spring'], mushroom: ['Glowing Pool', 'Spore Spring', 'Shimmer'], blessed: ['Sacred Fount', 'Fountain', 'Healing Spring'],
      cursed: ['Black Pool', 'Tar Pit', 'Weeping Pit'], ashlands: ['Fire Pit', 'Lava Pool', 'Cauldron'], sea: ['Maelstrom', 'Whirl', 'Swallower'], lake: ['Whirlpool', 'Turning Water', 'Drain'],
    },
    rock: {
      plains: ['Lone Rock', 'Stone', 'Seat'], forest: ['Mossy Boulder', 'Green Stone', 'Old Stone'], pines: ['Crag', 'Raven Crag', 'Tooth'], hills: ['Tor', 'Piled Stones'],
      mountains: ['Needle', 'Spire', 'Horn'], desert: ['Mesa', 'Table', 'Butte'], swamp: ['Sinking Stones', 'Mire Stones', 'Drowned Tor'], jungle: ['Karst Towers', 'Jade Pillars', 'Pinnacles'],
      tundra: ['Giant Stone', 'Thrown Stone', 'Balanced Rock'], glacier: ['Ice Spire', 'Blue Tooth', 'Glass Needle'], mushroom: ['Stone Caps', 'Petrified Ring', 'Stone Shrooms'],
      blessed: ['Crystal Spires', 'Shining Stones', 'Singing Crystals'], cursed: ['Skull Rock', 'Grinning Rock', 'Dead Giant'], ashlands: ['Basalt Pillars', 'Black Stairs', 'Columns'],
      sea: ['Sea Stacks', 'Sisters', 'Needles'], lake: ['Lake Rocks', 'Otter Rocks', 'Stones'],
    },
    tomb: {
      plains: ['Barrow', 'Mound', 'Howe'], forest: ['Dolmen', 'Stone Table', 'Quoit'], pines: ['Stone Ship', 'Ship Grave', 'Keel'], hills: ['Cairn', 'High Cairn'],
      mountains: ['Rock Tomb', 'Vault', 'Dead Halls'], desert: ['Pyramid', 'Tomb'], swamp: ['Sunken Crypt', 'Bog Tomb', 'Drowned Vault'], jungle: ['Step Tomb', 'Jade Tomb', 'Stair'],
      tundra: ['Snow Barrow', 'Winter Mound', 'Howe'], glacier: ['Ice Tomb', 'Glass Coffin', 'Frozen King'], mushroom: ['Cap Crypt', 'Mould Tomb', 'Sleeping Cap'], blessed: ['Shrine', 'Reliquary', 'Resting Place'],
      cursed: ['Mausoleum', 'Crypt', 'Restless Tomb'], ashlands: ['Ash Vault', 'Cinder Tomb', 'Obsidian Tomb'], sea: ['Dead Isle', 'Tomb Isle', 'Last Shore'], lake: ['Dead Isle', 'Tomb Isle', 'Last Shore'],
    },
  };
  // How each culture names a landmark. lex: its own words for the things (for the last word of what the landmark is:
  // a northern Ice Cave is an Ice Hellir, a desert Sun Gate a Sun Bab), used MARK_OWN.own of the time. Then, kind by
  // kind, its turns of phrase: N = what the landmark is, B = the beast of a lair, X, Y, J and P as in fill (a
  // conditional phrase as in every word list: 'good', 'evil', 'primitive', 'advanced', 'church').
  const MARK_OWN = {
    own: 0.6, // how often a people says the thing in its own word, where it has one
    common: 0.15, // how often a landmark bears one of the names every people may give it (MARK) instead
    area: 0.8, // how often a landmark in a named land or water is named for it
    heartland: {
      lex: { Hollow: ['Hollow', 'Dell'], Den: ['Den', 'Holt'], Tor: ['Tor', 'Knoll'], Mound: ['Mound', 'Tump'], Pool: ['Pool', 'Mere'], Gate: ['Gate', 'Lychgate'], Vault: ['Vault', 'Crypt'] },
      cave: ['X N', 'The N of X', 'X’s N', 'The J N', 'Old X’s N', ['Saint X’s N', 'good'], ['The Outlaw’s N', '!good'], ['The Hermit’s N of Y', 'primitive']],
      lair: ['The B of Y', 'X’s N', 'The J B', 'Old X’s N', 'The Y B', ['The B Sir X Slew', 'good'], ['The King’s B', 'advanced'], ['The B of the P', 'primitive']],
      battle: ['The Battle of Y', 'The N of Y', 'X’s Fall', 'The J N', 'X Field', ['The King’s N', 'advanced'], ['The Barons’ N of Y', '!primitive'], ['The Clan N of X', 'primitive']],
      wreck: ['The N of the X', 'The Lost X', 'X’s Folly', 'The J N', 'The Good Ship X', 'The N of Y'],
      tree: ['The X N', 'X’s N', 'The J N', 'The N of Y', 'Old X’s N', ['The Parish N', 'good|primitive'], ['The King’s N', 'advanced'], ['The Gallows N of Y', 'evil']],
      monument: ['The N of X', 'X’s N', 'The J N', 'King X’s N', 'The N of Y', ['Good King X’s N', 'good'], ['The Conqueror’s N', 'evil|advanced']],
      portal: ['The X N', 'The N of X', 'X’s N', 'The J N', 'The N of P', 'The Old N of Y'],
      spring: ['X N', 'The N of X', 'X’s N', 'The J N', 'Y N', ['Saint X’s N', 'church'], ['The Maiden’s N', 'good']],
      rock: ['X N', 'The N of X', 'X’s N', 'The J N', 'The Y N', 'The Devil’s N', ['The Giant’s N', 'primitive']],
      tomb: ['X N', 'The N of X', 'X’s N', 'The J N', 'King X’s N', 'The N of P', ['Sir X’s N', 'good'], ['The Tyrant’s N', 'evil']],
    },
    sylvan: {
      tie: ['N of W', 'The W N', 'W N'],
      lex: { Cave: ['Hollow', 'Bower'], Den: ['Bower'], Hole: ['Hollow'], Barrow: ['Green Mound'], Mound: ['Green Mound'], Crypt: ['Quiet House'], Vault: ['Quiet Hall'], Tomb: ['Sleeping Place'], Gate: ['Arch', 'Gate'],
        Door: ['Leaf Door'], Pool: ['Mirror'], Well: ['Moonwell'], Spring: ['Wellspring'], Rock: ['Standing Stone'], Field: ['Glade'], Battlefield: ['Glade of Sorrow'], Statue: ['Likeness'], King: ['Elder'],
        Idol: ['Carving'], Ship: ['Swan Ship'], Hull: ['Swan Hull'], Wreck: ['Lost Swan'], Dragon: ['Wyrm'], Lair: ['Haunt'], Beast: ['Wild One'], Wolf: ['Grey Hunter'] },
      cave: ['N of X', 'The N of the P', 'X’s N', 'The Y N', 'The Whispering N of X', 'N under X'],
      lair: ['The B of Y', 'B of the Y', 'X the B', 'The N of X', 'The J B', 'Where X Sleeps', ['The B the Stars Forgot', 'good'], ['The B of the Thorn', 'evil']],
      battle: ['The N of Y', 'The Sorrow of Y', 'X’s Lament', 'N of P', 'The J N', 'The Weeping of Y', ['The Kinslaying of Y', 'evil']],
      wreck: ['The N of X', 'The Lost X', 'X’s Last Sailing', 'The J N', 'The N of P', 'The Grey Ship X'],
      tree: ['N of X', 'The N of the P', 'X’s N', 'The Y N', 'Eldest N of X', 'The Singing N of X', ['The Starlit N', 'good'], ['The Strangling N', 'evil']],
      monument: ['N of X', 'The J N', 'X’s N', 'The N of the P', 'The Watching N of Y', 'The Likeness of X'],
      portal: ['N of X', 'The N of P', 'The Y N', 'X’s N', 'The Starlit N', 'The N Between', ['The Moonless N', 'evil']],
      spring: ['N of X', 'The Y N', 'X’s N', 'The N of P', 'The Moonlit N of X', 'The Singing N'],
      rock: ['N of X', 'The Y N', 'X’s N', 'The J N', 'The Listening N', 'The N of P'],
      tomb: ['N of X', 'The N of the P', 'X’s Rest', 'The J N', 'Where X Lies', 'The Long Sleep of X'],
    },
    mountain: {
      lex: { Cave: ['Delve', 'Delf'], Hollow: ['Delf'], Cavern: ['Deep'], Den: ['Hole'], Tomb: ['Vault', 'Tombhall'], Barrow: ['Tombhall'], Mound: ['Cairn'], Crypt: ['Vault'], Shrine: ['Ancestor Hall'], Well: ['Cistern'],
        Pool: ['Sump'], Statue: ['Graven King'], King: ['Thane'], Idol: ['Graven Stone'], Lair: ['Hole'], Rock: ['Anvil', 'Rock'], Stone: ['Oathstone', 'Stone'], Field: ['Grudge Field'], Gate: ['Gate'], Door: ['Door'],
        Ship: ['Ironship'], Giant: ['Stone Giant'] },
      cave: ['X N', 'The N of X', 'X’s N', 'The J N', 'N of the Y', 'The Deep N of X', ['The Thrall N of X', 'evil']],
      lair: ['The B of Y', 'X’s N', 'The B under Y', 'The J B', 'Old X’s N', 'The Bane of Y', ['The B Thane X Slew', 'good'], ['The Hoard-thief of Y', '!good']],
      battle: ['The N of Y', 'The Grudge of Y', 'X’s Stand', 'The J N', 'The Oathbreak of Y', 'N of P', 'The Shieldwall of Y'],
      wreck: ['The N of the X', 'X’s Folly', 'The J N', 'The Iron X', 'The N of Y', 'The Unsinkable X'],
      tree: ['The N of X', 'X’s N', 'The J N', 'The Lone N of Y', 'The N above Y', 'Old X’s N'],
      monument: ['The N of X', 'X’s N', 'The Graven N of Y', 'The J N', 'Forefather X', 'The N of P', ['The Engine Lord’s N', 'advanced']],
      portal: ['The N of X', 'X’s N', 'The J N', 'The Barred N', 'The N of Y', 'The Rune-locked N'],
      spring: ['X N', 'The N of X', 'X’s N', 'The J N', 'The Deep N of Y', 'The Brewer’s N'],
      rock: ['X N', 'X’s Anvil', 'The N of X', 'The J N', 'The Y N', 'The Forefathers’ N'],
      tomb: ['The N of X', 'X’s N', 'The J N', 'Thane X’s N', 'The N of the Forefathers', 'The Y N', ['King X’s N', 'advanced']],
    },
    northern: {
      tie: ['W N', 'The W N', 'N of W'],
      lex: { Cave: ['Hellir'], Hollow: ['Hola'], Den: ['Hi'], Cavern: ['Hellir'], Tomb: ['Haug'], Barrow: ['Haug'], Mound: ['Haug'], Cairn: ['Varde'], Gate: ['Gard'], Door: ['Dyr'], Spring: ['Kelda'], Well: ['Brunn'],
        Pool: ['Tjorn'], Falls: ['Foss'], Rock: ['Stein'], Stone: ['Stein'], Spire: ['Tind'], Needle: ['Nal'], Tor: ['Knaus'], Dragon: ['Orm', 'Dragon'], Wyrm: ['Orm'], Serpent: ['Orm'], Ship: ['Skip', 'Longship'],
        Wreck: ['Vrak'], Field: ['Voll'], Battlefield: ['Valvoll'], Statue: ['Stytta'], Isle: ['Holm'], Lair: ['Bol'], Giant: ['Jotun'], King: ['Kong'], Beast: ['Varg'], Wolf: ['Varg'], Ring: ['Thing Ring'] },
      cave: ['X N', 'N of X', 'X’s N', 'The J N', 'Y N', ['The Outlaw’s N', '!good']],
      lair: ['The B of Y', 'X’s N', 'B X', 'Old X’s N', 'The J B', 'X the B', ['The B the Skalds Sing Of', 'good|advanced']],
      battle: ['The N of Y', 'X’s Fall', 'The Slaying of Y', 'The J N', 'The Raven Feast of Y', 'N of P', ['The Kinstrife of Y', 'evil']],
      wreck: ['The N of the X', 'The Lost X', 'X’s Last Voyage', 'The J N', 'Longship X', 'The N of Y'],
      tree: ['The N of X', 'X’s N', 'The J N', 'The Thing N of Y', 'Old X’s N', 'The Oath N'],
      monument: ['The N of X', 'X’s N', 'The J N', 'Jarl X’s N', 'The N of P', ['Kong X’s N', 'advanced']],
      portal: ['The N of X', 'X’s N', 'The J N', 'The N of P', 'The Giant’s N', 'The N of the Old Gods'],
      spring: ['X N', 'The N of X', 'X’s N', 'The J N', 'Y N', 'The Seeress’s N'],
      rock: ['X N', 'X’s N', 'The J N', 'The N of Y', 'The Thunderer’s N', 'The Jotun’s N'],
      tomb: ['X N', 'X’s N', 'King X’s N', 'The J N', 'The N of P', 'Jarl X’s N', ['The Sea King’s N', 'advanced']],
    },
    desert: {
      tie: ['N W', 'N al-W', 'The W N'],
      lex: { Cave: ['Ghar'], Hollow: ['Ghar'], Cavern: ['Maghara'], Tomb: ['Turba'], Barrow: ['Tell'], Mound: ['Tell'], Crypt: ['Turba'], Vault: ['Khazna'], Pyramid: ['Haram', 'Pyramid'], Gate: ['Bab'], Door: ['Bab'],
        Spring: ['Ain'], Well: ['Bir'], Wells: ['Abar'], Oasis: ['Waha', 'Oasis'], Pool: ['Birka'], Rock: ['Hajar'], Stone: ['Hajar'], Mesa: ['Jebel', 'Mesa'], Spire: ['Qarn'], Needle: ['Misalla'], Obelisk: ['Misalla', 'Obelisk'],
        Dragon: ['Tannin'], Serpent: ['Thuban'], Ship: ['Safina'], Field: ['Maidan'], Statue: ['Timthal'], Isle: ['Jazira'], Ghoul: ['Ghul'], Giant: ['Marid'], King: ['Malik'], Idol: ['Sanam'], Lair: ['Wakr'] },
      cave: ['N X', 'N al-X', 'The N of X', 'X’s N', 'The J N', 'The Hermit’s N of Y'],
      lair: ['The B of Y', 'B X', 'X’s N', 'The J B', 'Old X’s N', 'The B of the P', ['The B the Caliph Bound', 'good'], ['The Khan’s B', 'evil']],
      battle: ['The Day of Y', 'The N of Y', 'X’s Fall', 'The J N', 'N of P', 'The Emir’s N', ['The Raid on Y', 'primitive']],
      wreck: ['The N of the X', 'The Lost X', 'X’s Folly', 'The J N', 'N X', 'The Dhow X'],
      tree: ['N X', 'The N of X', 'X’s N', 'The J N', 'The N of P', 'The Caravan N'],
      monument: ['N X', 'The N of X', 'X’s N', 'The J N', 'Sultan X’s N', ['The God-king’s N', 'evil&advanced']],
      portal: ['N X', 'N al-X', 'The N of X', 'The J N', 'The N of P', 'The Djinn’s N'],
      spring: ['N X', 'The N of X', 'X’s N', 'The J N', 'N al-X', 'The Caravan’s N'],
      rock: ['N X', 'The N of X', 'X’s N', 'The J N', 'N al-X', 'The Djinn’s N'],
      tomb: ['N X', 'The N of X', 'Sultan X’s N', 'The J N', 'The N of P', ['The Nomad’s N', 'primitive']],
    },
    tropical: {
      lex: { Cave: ['Mouth'], Cavern: ['Underworld'], Hollow: ['Mouth'], Gate: ['Jaws', 'Gate'], Door: ['Jaws'], Spring: ['Cenote'], Pool: ['Cenote'], Well: ['Cenote'], Stone: ['Stela'], Statue: ['Stela'], King: ['Serpent King'],
        Dragon: ['Feathered Serpent'], Wyrm: ['Feathered Serpent'], Beast: ['Jaguar'], Wolf: ['Jaguar'], Giant: ['Stone Jaguar'], Ship: ['Great Canoe'], Hull: ['Canoe'], Barge: ['Raft'], Mound: ['Platform'], Barrow: ['Platform Tomb'],
        Field: ['Field of Captives'], Lair: ['Den'], Idol: ['Idol'] },
      cave: ['The N of X', 'X’s N', 'The Jaguar’s N', 'The J N', 'N of the P', 'The N of the Serpent'],
      lair: ['The B of Y', 'X’s N', 'B X', 'The J B', 'The B God of Y', 'Old X’s N', ['The B that Demands Hearts', 'evil']],
      battle: ['The N of Y', 'The Flower War of Y', 'X’s Fall', 'The J N', 'The Harvest of Y', 'N of P'],
      wreck: ['The N of the X', 'The Lost X', 'The Strangers’ N', 'The J N', 'X’s Folly', 'The N from Beyond the Sea'],
      tree: ['The N of X', 'The Sky N of X', 'X’s N', 'The J N', 'The N of P', 'The First N'],
      monument: ['The N of X', 'X’s N', 'The J N', 'Serpent King X’s N', 'The N of the P', 'The Counting N of Y'],
      portal: ['The N of X', 'X’s N', 'The J N', 'The N of the Sun', 'The N of the Underworld', 'The Jade N'],
      spring: ['The N of X', 'X’s N', 'The J N', 'The Sacred N of X', 'N of P', 'The Rain God’s N'],
      rock: ['The N of X', 'X’s N', 'The J N', 'The Jaguar’s N', 'The N of P', 'The Sky N'],
      tomb: ['The N of X', 'X’s N', 'The J N', 'Serpent King X’s N', 'The N of the P', 'The Jade N of X'],
    },
    marsh: {
      lex: { Cave: ['Sink'], Hollow: ['Hole'], Cavern: ['Swallow'], Tomb: ['Howe'], Barrow: ['Howe'], Mound: ['Holm'], Gate: ['Sluice', 'Gate'], Door: ['Hatch'], Spring: ['Seep'], Pool: ['Mere'], Well: ['Dipwell'], Rock: ['Holm'],
        Stone: ['Mark Stone'], Ship: ['Barge'], Hull: ['Lighter'], Wreck: ['Hulk'], Field: ['Fen'], Battlefield: ['Red Fen'], Statue: ['Marker'], Dragon: ['Knucker'], Wyrm: ['Knucker'], Serpent: ['Great Eel'], Beast: ['Bogle'],
        Troll: ['Boggart'], Isle: ['Eyot'], Lair: ['Wallow'], Den: ['Wallow'] },
      cave: ['X N', 'The N of X', 'X’s N', 'The J N', 'Y N', 'Old Mother X’s N'],
      lair: ['The B of Y', 'X’s N', 'Old X’s N', 'The J B', 'Jenny X’s N', 'B X', ['The B the Hags Feed', 'evil']],
      battle: ['The N of Y', 'X’s Fall', 'The Drowning of Y', 'The J N', 'N of P', 'The Baron’s N', 'The Causeway Fight of Y'],
      wreck: ['The N of the X', 'The Lost X', 'X’s Folly', 'The J N', 'The Mired X', 'The N of Y'],
      tree: ['The X N', 'X’s N', 'The J N', 'The N of Y', 'Old X’s N', 'The Eel-catcher’s N'],
      monument: ['The N of X', 'X’s N', 'The J N', 'The Reeve’s N', 'The N of P', ['The Dike Warden’s N', 'good&advanced']],
      portal: ['The N of X', 'X’s N', 'The J N', 'The Lantern N', 'The N of P', 'The N in the Mist'],
      spring: ['X N', 'The N of X', 'X’s N', 'The J N', 'Y N', 'The Fen Wife’s N'],
      rock: ['X N', 'X’s N', 'The J N', 'The N of Y', 'The Bogle’s N', 'The Dry N'],
      tomb: ['X N', 'X’s N', 'The J N', 'The N of P', 'Baron X’s N', 'The N in the Reeds'],
    },
    maritime: {
      tie: ['N di W', 'N W', 'The W N'],
      lex: { Cave: ['Grotta'], Hollow: ['Grotta'], Cavern: ['Caverna'], Grotto: ['Grotta'], Tomb: ['Tomba'], Barrow: ['Tumulo'], Mound: ['Tumulo'], Crypt: ['Cripta'], Vault: ['Sepolcro'], Mausoleum: ['Mausoleo'], Gate: ['Porta'],
        Door: ['Porta'], Arch: ['Arco'], Spring: ['Fonte'], Well: ['Pozzo'], Pool: ['Laguna'], Fountain: ['Fontana'], Falls: ['Cascata'], Rock: ['Scoglio'], Stone: ['Sasso'], Spire: ['Guglia'], Needle: ['Ago'], Statue: ['Statua'],
        Colossus: ['Colosso'], King: ['Doge'], Dragon: ['Drago'], Ship: ['Nave'], Hull: ['Scafo'], Wreck: ['Relitto'], Field: ['Campo'], Isle: ['Isola'], Lair: ['Tana'], Hoard: ['Tesoro'], Giant: ['Gigante'],
        Beacon: ['Faro'], Idol: ['Idolo'], Pyramid: ['Piramide'] },
      cave: ['N di X', 'N X', 'The N of X', 'X’s N', 'The J N', 'The Smuggler’s N'],
      lair: ['The B of Y', 'B di X', 'X’s N', 'The J B', 'Old X’s N', 'The B of the P', ['The B the Corsairs Fear', 'evil']],
      battle: ['The Battle of Y', 'N di X', 'X’s Fall', 'The J N', 'The Day of Y', 'The Admiral’s N'],
      wreck: ['The N of the X', 'The Lost X', 'Santa X', 'X’s Folly', 'The J N', 'The Galleon X'],
      tree: ['N di X', 'The N of X', 'X’s N', 'The J N', 'The Captain’s N', 'The N of Y'],
      monument: ['N di X', 'The N of X', 'Doge X’s N', 'The J N', 'The N of P', 'The Navigator’s N'],
      portal: ['N di X', 'The N of X', 'X’s N', 'The J N', 'The Merchant’s N', 'The N of P'],
      spring: ['N di X', 'N X', 'X’s N', 'The J N', 'The N of P', 'The Sailors’ N'],
      rock: ['N X', 'N di X', 'X’s N', 'The J N', 'The Pilot’s N', 'The N of Y'],
      tomb: ['N di X', 'The N of X', 'Doge X’s N', 'The J N', 'The N of P', 'The Admiral’s N'],
    },
    holy: {
      lex: { Cave: ['Hermitage'], Hollow: ['Cell'], Den: ['Cell'], Cavern: ['Catacomb'], Tomb: ['Shrine'], Barrow: ['Resting Place'], Crypt: ['Reliquary'], Vault: ['Reliquary'], Mound: ['Calvary'], Cairn: ['Calvary'],
        Spring: ['Holy Well'], Well: ['Holy Well'], Pool: ['Font'], Fountain: ['Fount'], Statue: ['Icon'], King: ['Saint'], Idol: ['False Idol'], Serpent: ['Tempter'], Ship: ['Ark'], Hull: ['Ark'], Lair: ['Den'], Giant: ['Giant'] },
      cave: ['Saint X’s N', 'The N of Saint X', 'The N of X', 'The Hermit’s N', 'The J N', 'N of the P'],
      lair: ['The B of Y', 'The B Saint X Bound', 'X’s N', 'The J B', 'The Trial of Saint X', 'Old X’s N', ['The Inquisitor’s B', 'evil']],
      battle: ['The N of Y', 'The Martyrdom of Y', 'Saint X’s Victory', 'The J N', 'The Field of P', 'The Crusade of Y', ['The Purging of Y', 'evil']],
      wreck: ['The N of the X', 'The Pilgrim Ship X', 'Saint X’s N', 'The J N', 'The Lost X', 'The N of Y'],
      tree: ['Saint X’s N', 'The N of Saint X', 'The Blessed N of X', 'The J N', 'The N of P', 'The Pilgrim’s N'],
      monument: ['Saint X’s N', 'The N of Saint X', 'The J N', 'The N of P', 'Our Lady of Y', ['The Pontiff’s N', 'advanced']],
      portal: ['Saint X’s N', 'The N of X', 'The J N', 'The N of P', 'The Pilgrim’s N', 'The Narrow N'],
      spring: ['Saint X’s N', 'The N of Saint X', 'The J N', 'The N of P', 'Our Lady’s N', 'The Penitent’s N'],
      rock: ['Saint X’s N', 'The N of X', 'The Hermit’s N', 'The J N', 'The Devil’s N', 'The N of P'],
      tomb: ['Saint X’s N', 'The N of Saint X', 'The N of the Blessed X', 'The J N', 'The N of P', 'The Martyr’s N'],
    },
    dark: {
      lex: { Cave: ['Pit'], Hollow: ['Hole'], Den: ['Larder'], Cavern: ['Catacomb'], Tomb: ['Crypt'], Vault: ['Ossuary'], Shrine: ['Charnel'], Gate: ['Black Gate'], Door: ['Lich Door'], Spring: ['Seep'], Well: ['Dead Well'],
        Fountain: ['Weeping Fount'], Rock: ['Tooth'], Stone: ['Gravestone'], Statue: ['Effigy'], King: ['Lich King'], Dragon: ['Bone Dragon'], Wyrm: ['Bone Wyrm'], Field: ['Killing Field'], Battlefield: ['Killing Field'],
        Ship: ['Hulk'], Giant: ['Dead Giant'], Beast: ['Fiend'], Wolf: ['Barghest'], Angel: ['Fallen Angel'], Lair: ['Haunt'] },
      cave: ['The N of X', 'X’s N', 'The J N', 'The N of the Damned', 'N of P', 'The Wailing N'],
      lair: ['The B of Y', 'X’s N', 'The J B', 'The B that Hungers', 'Old X’s N', 'The Undying B of Y', ['The B the Wardens Chained', 'good']],
      battle: ['The N of Y', 'X’s Doom', 'The J N', 'The Reaping of Y', 'N of P', 'Where Y Fell', ['The Laying to Rest of Y', 'good']],
      wreck: ['The N of the X', 'The Damned X', 'X’s Curse', 'The J N', 'The Black X', 'The N of Y'],
      tree: ['The N of X', 'X’s N', 'The J N', 'The N of P', 'The Gallows N of Y', 'The Weeping N'],
      monument: ['The N of X', 'X’s N', 'The J N', 'Lord X’s N', 'The N of P', 'The Watcher of Y'],
      portal: ['The N of X', 'X’s N', 'The J N', 'The N of P', 'The N of No Return', 'The Mourners’ N'],
      spring: ['The N of X', 'X’s N', 'The J N', 'The N of P', 'The Widow’s N', 'The Embalmers’ N'],
      rock: ['The N of X', 'X’s N', 'The J N', 'The N of P', 'The Hangman’s N', 'The Gravedigger’s N'],
      tomb: ['The N of X', 'X’s N', 'Lord X’s N', 'The J N', 'The N of P', 'The Unquiet N', ['The Warded N of X', 'good']],
    },
    infernal: {
      lex: { Cave: ['Vent'], Hollow: ['Fumarole'], Cavern: ['Furnace'], Tomb: ['Urn Vault'], Barrow: ['Ash Mound'], Mound: ['Cinder Mound'], Crypt: ['Urnfield'], Gate: ['Brand Gate'], Door: ['Furnace Door'], Pool: ['Cauldron'],
        Well: ['Sulphur Well'], Rock: ['Slag'], Stone: ['Brimstone'], Spire: ['Horn'], Statue: ['Brazen Image'], King: ['Tyrant'], Dragon: ['Drake', 'Dragon'], Wyrm: ['Fire Wyrm'], Field: ['Pyre Field'], Battlefield: ['Pyre Field'],
        Ship: ['Fire Ship'], Idol: ['Brazen Idol'], Lair: ['Forge'], Giant: ['Fire Giant'], Beast: ['Hellhound'], Wolf: ['Hellhound'] },
      cave: ['The N of X', 'X’s N', 'The J N', 'N of P', 'The Smoking N', 'The N of the Flame'],
      lair: ['The B of Y', 'X’s N', 'The J B', 'X the Burning', 'Old X’s N', 'The B of the Flame', ['The B the Phoenix Tamed', 'good']],
      battle: ['The N of Y', 'The Burning of Y', 'X’s Pyre', 'The J N', 'N of P', 'The Tyrant’s N'],
      wreck: ['The N of the X', 'The Burnt X', 'X’s Pyre', 'The J N', 'The N of Y', 'The Fire Ship X'],
      tree: ['The N of X', 'X’s N', 'The J N', 'The Last N of Y', 'The N of P', 'The Unburnt N'],
      monument: ['The N of X', 'X’s N', 'Tyrant X’s N', 'The J N', 'The N of the Flame', 'The Forge Lord’s N'],
      portal: ['The N of X', 'X’s N', 'The J N', 'The N of P', 'The N of the Flame', 'The Smith’s N'],
      spring: ['The N of X', 'X’s N', 'The J N', 'N of P', 'The Seething N', 'The Quenching N of Y'],
      rock: ['X N', 'The N of X', 'X’s N', 'The J N', 'The Dragon’s N', 'The Anvil of Y'],
      tomb: ['The N of X', 'X’s N', 'Tyrant X’s N', 'The J N', 'The N of P', 'The Ashes of X'],
    },
    fungal: {
      lex: { Cave: ['Burrow'], Hollow: ['Nook'], Den: ['Snug'], Cavern: ['Cellar'], Tomb: ['Mulch Bed'], Barrow: ['Mulch Mound'], Mound: ['Tump'], Crypt: ['Cellar'], Vault: ['Larder'], Gate: ['Ring', 'Gate'], Door: ['Hatch'],
        Spring: ['Drip'], Pool: ['Puddle'], Well: ['Dew Well'], Fountain: ['Dribble'], Rock: ['Lump'], Stone: ['Pebble'], Spire: ['Stalk'], Statue: ['Carving'], King: ['Elder Cap'], Field: ['Patch'], Battlefield: ['Trampled Patch'],
        Ship: ['Boat'], Hull: ['Tub'], Giant: ['Big One'], Beast: ['Nibbler'], Wolf: ['Nibbler'], Idol: ['Old Cap'], Lair: ['Hidey-hole'], Hoard: ['Stash'], Isle: ['Tuft'] },
      cave: ['X’s N', 'The N of X', 'The J N', 'Y N', 'The Damp N', 'Old X’s N'],
      lair: ['The B of Y', 'X’s N', 'Old X’s N', 'The J B', 'Mind the B', 'The B under Y', ['The B the Rot Fed', 'evil']],
      battle: ['The N of Y', 'X’s Tumble', 'The Great Squabble of Y', 'The J N', 'The Trampling of Y', 'N of P'],
      wreck: ['The N of the X', 'The Soggy X', 'X’s Folly', 'The J N', 'The Tub of Y', 'The N of Y'],
      tree: ['The N of X', 'X’s N', 'The J N', 'Old X’s N', 'The Great N of Y', 'Grandmother X’s N'],
      monument: ['The N of X', 'X’s N', 'The J N', 'Old X’s N', 'The N of P', 'The Elder Cap’s N'],
      portal: ['The N of X', 'X’s N', 'The J N', 'The N of P', 'The Midnight N', 'The Dancing N of Y'],
      spring: ['X N', 'X’s N', 'The J N', 'The N of X', 'Y N', 'The Dewy N'],
      rock: ['X N', 'X’s N', 'The J N', 'The N of Y', 'Old X’s N', 'The Sitting N'],
      tomb: ['The N of X', 'X’s N', 'The J N', 'Old X’s N', 'Where X Went to Seed', 'The N of P'],
    },
  };
  // The names a landmark of a kind may bear in a place, whoever names it.
  function markTitles(kind, place) {
    const M = MARK[kind] || MARK.rock;
    let list = M[place];
    if (typeof list === 'string') list = M[list];
    return list || M[''];
  }
  // What a landmark of a kind is in a place ({ n: its names, b: the beast of a lair }), and that in a culture's words:
  // the last word of a name in the culture's own, where it has one (MARK_OWN.own of the time; always: every time).
  function markNouns(kind, place) {
    const M = MARK_N[kind] || MARK_N.rock, V = M[place] || M.plains;
    return Array.isArray(V) ? { n: V, b: null } : V;
  }
  function markSay(phrase, lex, always = false) {
    const w = phrase.split(' '), own = lex && lex[w[w.length - 1]];
    if (own && (always || R() < MARK_OWN.own)) { const o = pick(own); if (w.length > 1 && o.includes(' ')) return phrase; w[w.length - 1] = o; } // (a term of two words only where it stands alone)
    return w.join(' ');
  }
  // A name for a landmark. place: the place whose form it has (see Landmarks); env: what is about it (envAt); who:
  // the people who name it. A people with a culture of its own names the thing that stands there in its own words
  // and its own turn of phrase; now and then, and where no people is near, the landmark bears a common name.
  // area (optional): the name of the named land or water it stands in ("Grimbarrow Hills"). The landmark is then
  // named for it, most of the time, where its name has a place in it: The Grimbarrow Stone, The Tor of Grimbarrow.
  // A name is kept short: at most MARK_LEN.words words that carry meaning (the, of and the like don't count) and
  // MARK_LEN.chars letters. A phrase that has room for it takes the full name of the thing (X Ice Cave); one that says
  // more (whose it is, what it is like, where it stands) takes the thing's one-word name (The Whispering Icehall).
  function landmark(kind, place, env, who, area) {
    const K = kit(who), F = feats(Object.assign({}, env, { $: false }), K), own = K && MARK_OWN[K.culture], forms = own && own[kind] ? opts(own[kind], F) : [];
    const V = markNouns(kind, place), lex = own ? own.lex : null, plain = opts(ADJ, F).filter(a => !MARK_NOT_J.includes(a)), common = opts(markTitles(kind, place), F);
    const tie = area && R() < MARK_OWN.area ? areaTie(area) : null, ties = tie ? tieForms(kind, tie, own) : null;
    const brief = list => { const s = list.filter(w => !w.includes(' ')); return s.length ? s : list.map(w => w.split(' ').pop()); };
    const weight = s => s.replace(/’s\b/g, '').split(/\s+/).filter(w => !MARK_LEN.light.test(w)).length;
    const once = s => { const w = s.toLowerCase().replace(/’s\b/g, '').split(/[^a-z]+/).filter(x => x.length > 3); return new Set(w).size === w.length; }; // (no "Jotun's Dead Jotun")
    let best = null;
    for (let i = 0; i < 14; i++) {
      const t = ties ? pick(ties) : !forms.length || R() < MARK_OWN.common ? pick(common) : pick(forms);
      for (const short of ties ? [true] : [false, true]) {
        const say = list => markSay(pick(short ? brief(list) : list), lex), N = say(V.n), B = V.b ? say(V.b) : N;
        const s = fill(t.replace(/\bN\b/g, N).replace(/\bB\b/g, B).replace(/\bJ\b/g, pick(plain)), K, F);
        if (!once(s)) continue;
        if (weight(s) <= MARK_LEN.words && s.length <= MARK_LEN.chars) return s;
        if (!best || weight(s) < weight(best) || (weight(s) === weight(best) && s.length < best.length)) best = s;
      }
    }
    return best || fill(pick(common), K, F);
  }
  const MARK_LEN = { words: 3, chars: 26, light: /^(the|of|a|an|in|on|at|di|al|and|under|above)$/i };
  const MARK_NOT_J = ['Dragon', 'Storm', 'Shadow', 'Spirit', 'Ancestor', 'Totem']; // (adjectives that read as a second thing before a landmark's noun)
  // The word of an area's name that is its own ("Grimbarrow" in Grimbarrow Hills, "Morelglade" in Mount Morelglade),
  // or null where it is made of common words only (The Frozen Spine, Sands of Tears; see areaTie).
  const AREA_WORDS = new Set(('the of and sea lake mere water loch tarn pool pond mirror puddle mountains mountain peaks spine range crags downs hills heights barrows wood woods forest weald wastes desert sands expanse '
    + 'marshes marsh fen fens mire bog jungle rainforest canopy wilds tundra barrens steppe flats glacier icefield ice icesheet rime sporewood mushroom toadstools fungal groves mycelium shroomvale blessed vale fields '
    + 'sanctum lands garden cursed blight blighted withered mount caldera firepeak volcano smoking ashlands cinders ashfields burning lavafields bay gulf sound bight firth cove haven strait straits narrows channel '
    + 'passage cape head point ness horn isle isles island holm rock skerry river brook beck burn rill run flood great old deep main waters grace light dawn plenty highlands land saint holy black still boiling '
    + 'cenote oasis vatn lago bahr deepwater frostmere mirror').split(' ').concat([...ADJ, ...PLU, ...POS].map(e => (typeof e === 'string' ? e : e[0]).toLowerCase())));
  function areaWord(name) {
    const own = String(name).replace(/[’']s\b/g, '').split(/[^A-Za-zÀ-ɏ]+/).filter(w => w.length > 2 && !AREA_WORDS.has(w.toLowerCase()));
    return own.length ? own.sort((a, b) => b.length - a.length)[0] : null;
  }
  // What of an area's name a landmark in it is named by, in one word: its own word (Grimbarrow Hills: Grimbarrow), or
  // of a name made of common words its adjective (The Shadow Wood: Shadowed) or what it is "of" (Sands of Tears:
  // Tears). null where it has none of these: the landmark is then named freely.
  const AREA_ADJ = { Shadow: 'Shadowed', Storm: 'Stormy', Dragon: 'Dragon', Spirit: 'Haunted', Ancestor: 'Ancestral' };
  function areaTie(name) {
    const word = areaWord(name);
    if (word) return { word };
    const has = (list, w) => list.some(e => (typeof e === 'string' ? e : e[0]) === w), of = / of (?:the )?([A-Z][a-z]+)$/.exec(name);
    if (of && (has(PLU, of[1]) || ['Grace', 'Light', 'Dawn', 'Plenty', 'Blossoms'].includes(of[1]))) return { of: of[1] };
    const adj = String(name).split(/[^A-Za-z]+/).find(w => has(ADJ, w) || POS.includes(w));
    return adj ? { adj: AREA_ADJ[adj] || adj } : null;
  }
  // The short phrases that name a landmark for its area: The Grimbarrow Tor, The Shadowed Boulder, The Stone of Tears
  // (a culture may have shapes of its own for the first: Ghar Grimbarrow, Grotta di Grimbarrow).
  function tieForms(kind, tie, own) {
    const beast = kind === 'lair';
    const forms = tie.adj ? (beast ? ['The A B'] : ['The A N']) : tie.of ? (beast ? ['The B of Q'] : ['The N of Q', 'N of Q'])
      : beast ? ['The W B', 'The B of W', 'W N'] : kind === 'battle' ? ['The Battle of W', 'W N', 'The N of W'] : (own && own.tie) || ['The W N', 'W N', 'The N of W'];
    return forms.map(t => t.replace(/\bW\b/g, tie.word).replace(/\bA\b/g, tie.adj).replace(/\bQ\b/g, tie.of));
  }
  // One-word names for the forms that have none in MARK_N (a short name leaves room for whose it is, or where).
  const MARK_N1 = {
    cave: { forest: ['Roothole'], jungle: ['Vinehole'], ashlands: ['Smokehole'], glacier: ['Rimehole'] },
    battle: { desert: ['Sandgrave'], swamp: ['Drowning'], jungle: ['Overgrowth'], tundra: ['Snowfield'], glacier: ['Icefield'], mushroom: ['Rotfield'], sea: ['Wrecks'], lake: ['Wrecks'] },
    wreck: { forest: ['Hull'], pines: ['Hull'], hills: ['Hull'], swamp: ['Hulk'], jungle: ['Hull'], tundra: ['Hulk'], glacier: ['Icehulk'], mushroom: ['Hulk'], cursed: ['Ghostship'], ashlands: ['Hulk'] },
    tree: { cursed: ['Elm', 'Gallows'], ashlands: ['Snag'] },
    monument: { forest: ['Carving'], mountains: ['Throne'], swamp: ['Idol'], jungle: ['Head'], tundra: ['Runestone'], glacier: ['Statue'], mushroom: ['Idol'], cursed: ['Idol'], ashlands: ['Needle'] },
    portal: { forest: ['Bower'], pines: ['Gate'], hills: ['Ring'], mountains: ['Door'], desert: ['Sungate'], swamp: ['Mistgate'], jungle: ['Jaws'], tundra: ['Runegate'], glacier: ['Icegate'], mushroom: ['Ring'],
      blessed: ['Dawngate'], cursed: ['Bonegate'], sea: ['Tidegate'], lake: ['Mirror'] },
    spring: { swamp: ['Wispmere'], tundra: ['Springs'], cursed: ['Tarpit'] },
    rock: { forest: ['Boulder'], swamp: ['Stones'], tundra: ['Boulder'], glacier: ['Icespire'], mushroom: ['Stonecaps'], blessed: ['Crystals'], cursed: ['Skull'] },
    tomb: { swamp: ['Crypt'], glacier: ['Icetomb'], mushroom: ['Crypt'], ashlands: ['Vault'], sea: ['Isle'], lake: ['Isle'] },
  };
  for (const k in MARK_N1) for (const p in MARK_N1[k]) MARK_N[k][p] = MARK_N[k][p].concat(MARK_N1[k][p]);

  // No word said twice: "Ragmark Mark", "The Stonepeak Peaks" and "The Irondelve Delves" are made again.
  function doubled(s) {
    const w = s.toLowerCase().split(/\s+/);
    for (let i = 1; i < w.length; i++) for (const b of [w[i], w[i].replace(/s$/, ''), w[i].replace(/es$/, '')]) if (b.length >= 3 && w[i - 1].endsWith(b)) return true;
    return false;
  }
  const once = f => (...a) => { let s; for (let i = 0; i < 8; i++) { s = f(...a); if (!doubled(s)) break; } return s; };

  // ---------- the words of a name that are its own ----------
  // Every word the titles, customs, leads and tails above are made of. What a name has beside them is its own: Kelath
  // in "Kingdom of Kelath", in "The Kelath Highlands" and in "Kelath Regis".
  const TITLES = new Set();
  const learn = list => { for (const e of list || []) for (const w of (typeof e === 'string' ? e : e[0]).split(/[^A-Za-z]+/)) if (w.length > 1) TITLES.add(w.toLowerCase()); };
  const learnAll = C => {
    for (const k of ['nation', 'province', 'lake', 'lead', 'tail']) learn(C[k]);
    for (const k of ['good', 'neutral', 'evil', 'primitive', 'advanced']) if (C[k]) learnAll(C[k]);
  };
  for (const k in CULT) learnAll(CULT[k]);
  for (const k in LAND) learn(LAND[k]);
  for (const k in REALM) learn(REALM[k]);
  learn(HELD); learn(HEART_PROV);
  // (the titles of buildings: the shared ones, and every people's own)
  for (const level in BUILT) for (const k in BUILT[level]) BUILT[level][k].forEach(learn);
  const learnBuilt = o => { for (const k in o) if (Array.isArray(o[k])) learn(o[k]); else learnBuilt(o[k]); };
  learnBuilt(CUSTOM);
  learn(['Port', 'Saint', 'New']);
  const own = name => String(name).split(/\s+/).map(w => w.replace(/'s$/, '')).filter(w => !w.toLowerCase().split(/[^a-z]+/).every(p => !p || TITLES.has(p)));
  // The one a nation can be named after: the longest of them ("Port Marenza" -> "Marenza", "Al-Khazim" -> "Khazim").
  function core(name) {
    const w = own(name).map(s => s.split('-').filter(p => !TITLES.has(p.toLowerCase())).join('-') || s);
    return (w.length ? w : String(name).split(/\s+/)).sort((a, b) => b.length - a.length)[0];
  }

  return {
    city: once(city), region: once(region), forClass: once(forClass), nation: once(nation), province: once(province), landmark: once(landmark), markTitles,
    CULTURES, ALIGNS, ADVANCES, own, core,
    // What the people who are called (the plains folk, the rot courts...), and the land a place is in that is wholly
    // strange to them.
    folk: who => (kit(who) || {}).folk || '',
    strange: (who, env) => { const K = kit(who), k = strange(K, feats(env, K)); return k && k !== ownLand(K) ? k : null; },
    // The titles a building of a class and a stage may bear there (null for a city, a town or a village): see titles.
    titles: (cls, stage, env, who) => { const K = kit(who); return BUILDINGS[cls] ? titles(cls, builtFlags(cls, stage, env || {}, K), K) : null; },
  };
})();
