# Mapster

Experimental tool designed to build organic, natural looking fantasy maps.

**Mapster is a fantasy map maker that runs entirely in your web browser.** You do not need to install anything, create an account or be online. You open one file and start drawing.

You draw the shape of the world: land and sea, mountains, forests and roads. Mapster then draws it in the style of an old illustrated map and fills it with life. It works out who lives where, what their towns are like, what they produce and how goods travel between them. Whenever you change the map, it works all of this out again.

**You always have the last word.** Everything Mapster works out for you is a suggestion that you can change with a click or two (see [You stay in charge](#you-stay-in-charge)).

**Not keen on the look?** Taste in art differs, and Mapster's own drawings will not suit everyone. That is why Mapster can be modded: a **resource pack** replaces its pictures and colours with your own, from a single mountain to every symbol on the map (see [Make it look your way](#make-it-look-your-way)).

![The Mapster window: the map in the middle, the drawing tools on the left, and on the right the panel of a selected nation with one of its help texts open](docs/images/app-overview.png)

*The Mapster window. The drawing tools are on the left and the map is in the middle. On the right is the panel of the selected nation, with one of its help texts open.*

## Contents

- [Getting started](#getting-started)
- [Mapster at a glance](#mapster-at-a-glance)
- [You stay in charge](#you-stay-in-charge)
- [Make it look your way](#make-it-look-your-way)
- [The land](#the-land)
- [Peoples and nations](#peoples-and-nations)
- [Settlements and their buildings](#settlements-and-their-buildings)
- [Goods and trade](#goods-and-trade)
- [The world report](#the-world-report)
- [Saving, exporting and printing](#saving-exporting-and-printing)
- [What Mapster does not do](#what-mapster-does-not-do)
- [Project layout](#project-layout)
- [Changing Mapster](#changing-mapster)
- [Licence](#licence)

## Getting started

| How | What to do | Best for |
|---|---|---|
| **The single file** | Download [`Mapster.html`](Mapster.html) and double-click it. | Most people. That one file is the whole app. |
| **The source files** | Clone or download this repository and open `index.html`. Keep the folder together: opened from inside a .zip file, `index.html` cannot find its other files. | People who want to read or change the code. |

What you need:

- A web browser from 2022 or later: Chrome, Edge, Firefox or Safari.
- Windows, Mac or Linux.
- No internet connection, no server and no account.

Your maps stay in your own browser, on your own computer. To keep a map safe or give it to someone, save it as a **world file**: a small file that holds the whole map and can be opened again in Mapster.

| To | Press | Shortcut |
|---|---|---|
| Save the map as a world file | **Save** | Ctrl+S |
| Open a world file | **Import** | Ctrl+O |
| Make a picture, PDF, poster or report | **Export** | |

The **[user guide](docs/GUIDE.md)** explains every tool in detail. The **[changelog](CHANGELOG.md)** lists what changed in each version.

## Mapster at a glance

| Part | What you do | What Mapster does for you |
|---|---|---|
| **The land** | Draw land, water, hills, mountains, forests, deserts, swamps and biomes, and raise or lower the ground. | Draws coastlines, terrain and shading. Rivers run downhill and carve valleys, and roads follow the slopes. |
| **Peoples** | Draw borders to make nations and provinces. | Gives each nation a culture, an alignment (good, neutral or evil), a level of development, policies and a style of names, all based on its land. |
| **Settlements** | Place villages, towns, cities, farms, mines, harbours and more. | Chooses the kind of place that suits the spot, gives it buildings in its people's style, and names it. |
| **Trade** | Draw roads, and optionally set how costly it is to carry goods. | Works out what every place produces and needs, and which goods travel where along the roads and sea routes. |
| **Landmarks** | Place caves, lairs, ruins, great trees and other sights. | Draws each one in a form that fits the land around it, and names it in the local style. |
| **Output** | Choose what to export. | Makes a picture, a PDF, a poster to print on several sheets, or a full printable report of your world. |

## You stay in charge

Mapster works a lot out by itself, but **nothing it decides is fixed**. Almost every automatic choice has an **Auto** setting that you can switch off, and you can take any decision back with **Undo**.

| Mapster works out… | How you change it yourself |
|---|---|
| A nation's **culture** | Choose a different culture in the nation's panel. Tick **Fix the culture as it is** to keep the current culture, whatever happens to the land later. |
| A nation's or province's **alignment** (good, neutral or evil) | Press **Good**, **Neutral** or **Evil** in its panel. Press **Auto** to let the land decide again. |
| Its **development** (primitive, civilized or advanced) | Press **Primitive**, **Civilized** or **Advanced** in its panel. **Auto** gives the choice back to Mapster. |
| A nation's **policies** at home and abroad | Pick any policy from the two lists in the nation's panel. The nation keeps it, whatever becomes of its people. |
| The **kind and size** of a new settlement | Set the kind (village, town, mine…) and its stage in the Settlement tool instead of leaving them on **Auto**. |
| A settlement's **buildings** | Set its list of buildings by hand. Some buildings, such as a bakery, a tannery or a shipyard, only appear when you add them yourself. |
| **Names** of nations, places, rivers and landmarks | Type any name you like. The dice button draws a new name in the local style, and **Rename its places** renames a whole nation's places at once. |
| How rich the land is in **soil, timber, stone, ore and grazing** | Paint more or less of each with the **Riches** brush. |
| Changes the **trade** would like to make to the map | Nothing changes until you press one of the buttons that let the trade build, found or resize places and roads. Each press can be undone. |
| How costly it is to **carry goods** | Change the setting on the **Trade** tab. |
| A **map made for you** by *New map* | Everything on a generated map can be edited, moved, renamed or deleted, like anything you drew yourself. |

Your choices are saved with the map in its world file.

## Make it look your way

Mapster comes with its own pictures for mountains, forests, settlements, landmarks and the compass. **Not everyone will like them, and that is fine.** The modding feature was built for exactly this reason: if the pictures are not to your taste, you can replace them with your own.

**Two ways to change the look:**

| Way | What it changes | Effort |
|---|---|---|
| **Choose another map style** | Switch between the four built-in styles: Parchment, Watercolour, Ink and Fantasy atlas. Each has its own colours and line work. | One click |
| **Use a resource pack** | Replace any of Mapster's pictures with your own, and set your own colours. | As much or as little as you like |

**What a resource pack can replace:**

| Part of the map | What you can swap |
|---|---|
| Terrain | Mountains, hills, trees, pines, dunes, swamps, grass, volcanoes and 31 other kinds of terrain symbol, with separate versions for each biome if you want them |
| Settlements | All 12 kinds at all 5 stages, with separate versions for each style of architecture if you want them |
| Landmarks | Every form of all ten kinds of landmark, on land and at sea |
| Decoration | The compass rose |
| Colours | The colours of the sea, the land, rivers, roads, labels, borders and the frame |

**How it works:**

- **A pack can be as small as you like.** Anything it leaves out is still drawn by Mapster. You can replace just the mountains, just one landmark, or everything.
- **You do not start from nothing.** In Mapster, press **Pack**, then **Save the example pack**. You get Mapster's pictures in the map style you are using, already named and placed the way a pack needs them. Its settlements are in one style of architecture, the temperate one. A copy is in [resource-packs/example](resource-packs/example).
- **Making your own pack, step by step:**
  1. Save the example pack and unzip it.
  2. Paint over the pictures you want to change, in any drawing program.
  3. Delete the pictures you want to keep as they are. In `pack.json`, keep only the colours you want to change.
  4. In Mapster, press **Pack** and import the folder, or zip it and import the .zip file.
- **Removing a pack** brings Mapster's own artwork back at once.
- **A pack belongs to your copy of Mapster, not to one map.** Your browser keeps it between visits and uses it for every map, and exported pictures, PDFs and posters use it too. A world file does not include the pack, so send the pack along when you share a map.
- **Picture formats:** PNG with a clear background works best. WebP, JPEG, GIF and SVG work too.

The [user guide](docs/GUIDE.md#resource-packs-modding) gives the exact file names, picture sizes and colour names.

## The land

Mapster draws everything in the style of an illustrated map, in one of four map styles: Parchment, Watercolour, Ink or Fantasy atlas. While you drag a brush, you see a light preview. The full detail is drawn when you let go.

**Elevation shapes the map:**

- The ground has heights, shown with soft shading. A slope can be gentle, or it can end in a sheer cliff.
- **Rivers** always run downhill and carve their own valleys. Where a river drops over a cliff, Mapster draws a waterfall, and where it meets the sea, a river mouth.
- **Roads** follow the slopes and zigzag only up steep climbs. A road never runs over a cliff. It crosses a ravine only by a bridge.

![Roads crossing ravines on bridges, and a river running between cliffs](docs/images/ravine-bridges.png)

*Roads cross ravines only on bridges.*

**Biomes** are special landscapes that you paint on top of the ground. They change how the land looks, but forests stay forests and hills stay hills. Some of them also shape the people who live there:

| Biome | What it looks like | The culture it can give | Its pull on alignment |
|---|---|---|---|
| Jungle | Dense green canopy, palms and mangroves | Jungle | None |
| Tundra | Snow patches, frosted trees and frozen bogs | Northern | None |
| Glacier | Ice sheets, ice-clad peaks and frozen fens | Northern | None |
| Mushrooms | Giant toadstools and fungal bogs | Fungal | None |
| Blessed lands | Flower meadows, golden hills and white peaks | Holy | Towards **good** |
| Cursed lands | Dead forests, graves and bone-strewn sand | Dark | Towards **evil** |
| Ashlands | Ash fields, lava cracks and volcanoes | Fire | Towards evil, half as strongly as cursed land |

**More about the land:**

- **Resources.** Every map has its own spread of fertile soil, timber, stone, ore and grazing land. They are set when the map is made, and you can change them with the Riches brush.
- **Map size and scale.** A map can show anything from a 400 km duchy to a 9,000 km world. A scale bar shows the distance, and the symbols for places are sized to fit the scale.
- **Landmarks.** There are ten kinds of landmark: caves, lairs, battlefields, wrecks, great trees, monuments, portals, springs, rocks and tombs. Each one changes its form to fit where it stands, which gives 160 different landmarks. A lair is a dragon's lair in the mountains, a sandworm pit in the desert and a sea serpent at sea.

![Caves and lairs in their different forms: a hollow on open land, an ice cave on a glacier, a lava tube in the ashlands, a dragon's lair in the mountains, a sea serpent at sea](docs/images/landmark-forms.png)

*Two of the ten kinds of landmark, caves and lairs, in the form each takes on different land.*

## Peoples and nations

Mapster does not ask you to decide who lives where. **A people takes its character from the land it lives on.** Every people has three sides:

| Side | The choices | Where it comes from |
|---|---|---|
| **Culture** | 12 cultures, each tied to a landscape: Heartland (open plains), Sylvan (forest), Mountain, Northern (tundra, glacier and pine forest), Desert, Jungle, Fen folk (marshland), Seafarers (coast), Holy (blessed lands), Dark (cursed lands), Fire (ashlands) and Fungal (mushroom groves) | The most important landscape of the nation's capital province |
| **Alignment** | Good, neutral or evil | How much blessed or cursed land each province holds |
| **Development** | Primitive, civilized or advanced | How many settlements the land has, and how large, for its size |

Together these make **108 different peoples** (12 cultures × 3 alignments × 3 levels of development). Each people has:

- **Its own skills.** Every people is better or worse at producing each good. For example, mountain folk are good at mining ore and making iron, and sylvan (forest) folk at timber and wool.
- **A domestic policy:** what it values at home. There are 12, such as Agrarian (farming), Mercantile (trade), Militarist, Devout or Learned. It decides which goods the people want most, what they build first, how wide their roads are and how many garrisons they keep.
- **A foreign policy:** how it treats the nations around it. There are 10, such as Traders, Raiders, Imperialists, Isolationists or Guardians. It decides how dangerous the people are at their borders.
- **Its own style of names** for its places, rivers, coasts, landmarks and buildings. Names are kept short and natural.

You draw the borders. Mapster gives every **nation** and **province** a capital, and its labels follow the borders.

## Settlements and their buildings

There are **12 kinds of settlement**, and each grows through **5 stages**:

| Kind | Smallest stage | Largest stage |
|---|---|---|
| Village | Huts | Walled village |
| Town | Market hamlet | Fortified town |
| City | Small city | Capital |
| Fortress | Military camp | Great fortress |
| Farm | Homestead | Manor with an orchard |
| Fishing harbour | Fishing huts | Great port with a breakwater and ships |
| Temple | Shrine | Cathedral |
| Mine | Prospect | Dwarven hold |
| Quarry | Stone pit | Stone works |
| Foresters | Woodcutter's hut | Timber works |
| Tower | Watch post | Great spire |
| Ruins | Standing stones | Ruined city |

![Every kind of settlement at its five stages, followed by landmarks on land and at sea, as Mapster draws them](docs/images/places-and-landmarks.png)

*Every kind of settlement at each of its five stages, as Mapster draws them on the map.*

**Buildings:**

- Every settlement has **buildings**, each at a level from 1 to 5. Every people builds them its own way, so a desert people's workshops are named and described differently from a northern people's.
- Every building has its own **name and description**.
- Each kind of settlement has its own **rules**: buildings it must have, buildings it may have and buildings it never has, and how large it may grow.
- Places near a dangerous border keep a larger **garrison**.

## Goods and trade

This is the deepest part of Mapster. **You do not need to set anything up:** the trade is worked out from your settlements, the land around them, the peoples who live there and the roads you draw.

**How it works:**

1. **Each place works the land around it.** It can reach a circle of land, which grows as the place grows. It can only produce what that land holds: a farm on poor soil grows little, and a mine needs ore nearby.
2. **Its people's skills** raise or lower what it produces.
3. **Each place has needs:** food, fuel, cloth, tools and more.
4. **Surplus goes where it is lacking.** Goods travel along **roads and sea routes**, and only as far as they are worth carrying. Nothing travels where there is no road.
5. **Nations plan ahead.** Each nation's policy says how large a reserve it aims for, from one to four seasons' worth. A nation spends on a struggling place only where it pays off, and a capital that would go hungry is given a farm.

**The production chains** take goods from raw materials to finished products, step by step:

| Chain | Steps |
|---|---|
| Bread | grain → flour (mill) → bread (bakery) |
| Dairy | milk → cheese and butter (dairy) |
| Timber | logs → boards (sawmill) |
| Stone | raw stone → dressed stone (mason's yard) |
| Iron | ore → iron (smelter) → tools, arms and fittings |
| Clothing | wool → yarn (spinning house) → cloth (loom) → clothing and canvas (tailor) |
| Leather | hides → leather goods (tannery) |
| Fine wares | gems, dyes and pottery → jewellery, dyed clothing and fine pottery |

If a place has no workshop for one of the steps, it can still use the raw material directly, but it gets less out of it. So no chain ever comes to a dead end.

![Symbols of the production chains: grain to bread, fish, dairy, timber, stone, ore, wool, cloth and leather, each drawn in the style of every people](docs/images/chain-symbols.png)

*The production chains as the report draws them, with the symbols in the style of each people.*

**Seeing the trade:**

- The **Trade** tab and the **Trade window** show every place's full account: what it makes, what it keeps, what it brings in and what it sends out.
- The map can show the trade itself: every road drawn as heavy as the goods that travel on it, one good at a time, or the riches of the land.

![Six views of the same map: all goods, timber, stone and iron on the roads, and the soil and ore of the land](docs/images/trade-views.png)

*One map, six views: all goods on the roads, then timber, stone and iron alone, then the richness of the soil and the ore in the ground.*

- **The trade can shape the map, if you let it.** Five buttons on the Trade tab let it build what is missing, found new places, and resize settlements and roads. Nothing happens until you press one.

## The world report

The report describes your world in words, charts and pictures. It is laid out to print or save as a PDF.

- **Graphic or plain.** Choose a report full of charts and symbols, or a plain text version.
- **The whole world or a part of it.** Choose which nations, provinces, settlements and landmarks it covers.
- **What it holds:**
  - an overview of the whole world;
  - a sheet for every nation, province, settlement and landmark;
  - charts of goods, working people and trade partners;
  - flowcharts of every production chain;
  - totals for the whole report.
- **Symbols** for every kind of building, in the style of each people.

![The pages of a world report: the cover, the overview, the contents, a nation's sheet, a province's sheet, settlement sheets with their chains, a landmark and the totals](docs/images/report-pages.png)

*A short world report of 12 pages, from the cover to the totals.*

## Saving, exporting and printing

| Format | What you get | Good for |
|---|---|---|
| **World file** | The whole map in one small file, to open again in Mapster | Keeping your work and sharing it with other Mapster users |
| **PNG image** | A picture of the map at the width you choose | Websites, games and documents |
| **PDF** | The map on a page of the paper size you choose | Printing on one sheet |
| **Poster** | The map split over several sheets, with a guide page for gluing them together | Printing a large wall map on an ordinary printer |
| **World report** | The report described above, printed or saved as a PDF | Reading about your world, or sharing it |

**More options:**

- **Resource packs.** Replace Mapster's pictures and colours with your own (see [Make it look your way](#make-it-look-your-way)).
- **Built-in help.** The important controls have an **i** mark that opens a short explanation: what the control does, what it changes, and what is good to know. Every other control shows a tooltip when you point at it.

## What Mapster does not do

So that you know what to expect:

- **Time does not pass.** The economy is a balance, not a running simulation. Mapster works out who makes what and where it goes for the map as it stands now.
  - There are no seasons going by.
  - There are no stores filling up or running empty.
  - No wars or migrations take place.
- **The same map gives the same world.** If you make a new map with the same seed (the number it was made from), you get the same land, peoples and trade again. Only the names are drawn anew.
- **It runs in a browser.** There is no desktop program to install, and there is no online service.

## Project layout

| Path | What it is |
|---|---|
| `Mapster.html` | The whole app in one file, made from `index.html`, `css/` and `js/` by `tools/build.ps1`. Never edit it by hand. |
| `index.html`, `css/`, `js/` | The app's source: the page, its style sheet and its scripts. No build step is needed to run it. |
| `resource-packs/` | The example resource pack, as a folder and as a .zip file. |
| `tools/help/` | The built-in help's texts, glossary and checker. They make `js/helpdata.js`. |
| `tools/descriptions/` | The buildings' descriptions. They make `js/descriptions.js`. |
| `tools/names/` | The buildings' names for every culture. They make `js/buildnames.js`. |
| `tools/glyphs/` | The report's building symbols: their specification and drawings. They make `js/glyphdata.js` and `js/glyphdesigns.js`. |
| `docs/` | The user guide and its pictures. |

## Changing Mapster

1. Change `index.html`, `css/` or `js/`, then open `index.html` to try it. If you changed a script, raise its `?v=` number in `index.html`, so that browsers load the new version.
2. If you changed the data in `tools/`, run its script again with [Node.js](https://nodejs.org/) (any current version):

   ```
   node tools/help/check.cjs                     # checks the help texts
   node tools/help/make-helpdata.cjs             # makes js/helpdata.js
   node tools/descriptions/make-descriptions.cjs # makes js/descriptions.js
   node tools/names/make-buildnames.cjs          # makes js/buildnames.js
   node tools/glyphs/build-designs.cjs           # makes js/glyphdesigns.js
   node tools/glyphs/make-glyphdata.cjs          # makes js/glyphdata.js
   ```

3. Make `Mapster.html` again (on Windows): double-click `Make shareable copy.bat`, or run `powershell -NoProfile -ExecutionPolicy Bypass -File tools\build.ps1`.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request.

## Licence

Mapster is released under the [MIT License](LICENSE).
