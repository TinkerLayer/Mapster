# Mapster

Experimental tool designed to build organic, natural looking fantasy maps.

**A hand-drawn fantasy map maker that runs entirely in your browser.** No install, no server, no account and no internet connection: open one file and draw.

Sketch land and water, raise mountains and carve valleys, and Mapster draws the coastline, the terrain, the rivers and the roads in a pen-and-wash style. Peoples settle the land with their own cultures and names, nations and provinces form, and every town, village, farm and mine trades goods along the roads you draw. A world report describes it all, ready to print.

![Six views of the trade of one map](docs/images/trade-views.png)

## Start

- **Download [`Mapster.html`](Mapster.html) and double-click it.** That one file is the whole app. It opens in Chrome, Edge, Firefox or Safari from 2022 or later, on Windows, Mac or Linux, with or without internet.
- Or clone the repository and open `index.html`, which runs the separate source files. Keep the folder together: opened from inside a .zip, `index.html` cannot find its files.

Your maps stay in your own browser. To keep a map, or to give it to someone, save it as a world file (**Save**, Ctrl+S) and import it again (**Import**, Ctrl+O).

## What you get

Mapster is more than a drawing program. You draw the geography: land and water, heights, forests and biomes, borders, roads and settlements. From that, Mapster works out a world that fits it: who lives where and what they are like, what every place makes and needs, and how goods travel between places. It works this out again whenever you change the map. There is nothing to set up and no tables to fill in.

### The land

- **Drawing tools** for land, water, elevation, mountains and ranges, hills, forests, deserts and swamps, with rivers, roads, borders, settlements, landmarks and labels. Brushes show a light preview while you drag, and the details are drawn when you let go.
- **Elevation shapes the map.** Heights are shaded softly and can fall from a gentle slope to a sheer cliff. Rivers run downhill, carve their own valleys, fall over cliffs as waterfalls and meet the sea in river mouths. Roads follow the contours, zigzag only up steep climbs and cross a ravine only by a bridge.
- **Seven biomes** paint over the terrain and change how it looks without changing what it is: jungle, tundra, glacier, mushrooms, blessed lands, cursed lands and ashlands. Mountains in the ashlands become volcanoes, a forest under mushrooms becomes giant toadstools, and a cursed forest is dead.
- **The riches of the land.** Every map has its soil, timber, stone, ore and grazing, spread over the land when the map is made. The Riches brush paints more or less of them where you want.
- **Landmarks** in ten kinds (caves, lairs, battlefields, wrecks, great trees, monuments, portals, springs, rocks and tombs). Each takes a different form in each of the 16 places it can stand, 160 in all: a lair is a dragon's lair in the mountains, a sandworm pit in the desert and a sea serpent at sea.
- **Map size and scale** from a 400 km duchy to a 9,000 km world, with a scale bar and symbols sized to the scale.

### Peoples and politics

Nobody is assigned by hand: a people grows out of the land it lives on.

- **Culture** comes from the landscape of a nation's capital province. There are twelve cultures, among them Heartland, Sylvan, Mountain, Northern, Desert and Jungle peoples.
- **Alignment** (good, neutral or evil) is set province by province by the blessed and cursed land in it. The nation follows its capital province unless the other provinces clearly outweigh it.
- **Advancement** (primitive, civilized or advanced) follows how many settlements a land has, and how large, for its size.
- That makes **108 peoples** (12 cultures × 3 alignments × 3 advancements). Each has its own aptitude for every good (a mountain people is better at ore and iron, a sylvan people at timber and wool), a **domestic policy** and a **foreign policy**, and its own style of names for places, rivers, coasts and buildings.
- **Nations and provinces** have capitals, borders and labels that follow them.

### Settlements and their buildings

- **Twelve kinds of settlement, each in five stages:** village, town, city, fortress, farm, fishing harbour, temple, mine, quarry, foresters, tower and ruins. A fortress grows from a military camp to a great fortress, a fishing harbour from fishing huts to a great port with a breakwater, and a mine from a prospect to a dwarven hold.
- **Buildings at five levels**, built each people's own way. Every building has a name and a description that fit its culture.
- **Rules for each kind:** what a place must have, may have and never has, how large it may grow, and garrisons that match the danger around it.

### Goods and trade

This is the deepest part of Mapster.

- **Every place works the land within its reach,** a circle that widens as the place grows. It wins only what that land holds, multiplied by its people's aptitude.
- **Every place has needs**: food, fuel, cloth, tools and more. What one place has to spare goes to the places that lack it, along roads and sea routes and only as far as it is worth carrying. Nothing travels off the road, and you set how dear carriage is.
- **Full production chains from raw goods to fine wares.** Wool is spun into yarn, woven into cloth and sewn into clothing and canvas. Ore is smelted into iron and made into tools, arms and fittings. Food is prepared, and gems, dyes and pottery become fine wares. Every made input also has a raw way at a loss, so a place without a weaver still gets by.
- **Nations plan.** Each nation's policy names the reserves it aims for, from one to four seasons' worth. A nation spends on a struggling place only where it pays, and a capital that would starve gets a farm.
- **The trade can shape the map:** five buttons build, found and size the settlements and roads the trade asks for.
- **See every account.** The Trade tab and the Trade window show what each place makes, keeps, brings in and sends out, with gauges, flows drawn on the map and links to follow.

### The world report and export

- **World report:** a graphic or plain report of the whole world or the parts you choose. It holds charts, sheets for every nation, province and settlement, and flowcharts of the chains of making. It has its own drawn symbols for buildings and goods, and it is laid out for print and PDF.
- **Export** as a PNG image, a PDF, a poster on A4 sheets to glue together, or a world file to open again later.
- **Resource packs:** replace Mapster's pictures and colours with your own (see [the guide](docs/GUIDE.md#resource-packs-modding) and the [example pack](resource-packs/example)).
- **Built-in help:** the important controls carry an **i** mark that opens a short explanation of what they do and what they change, and every other control has a tooltip.

### What it does not do

The economy is a **balance, not a running simulation.** For the map as it stands, Mapster works out who makes what and where it goes. Time does not pass: there are no seasons ticking by, no stores filling and emptying, and no wars or migrations. The same map and seed give the same world again; only the names are drawn anew.

The **[user guide](docs/GUIDE.md)** explains every tool and every part of the app. The **[changelog](CHANGELOG.md)** lists what changed in each version.

## Project layout

| Path | What it is |
|---|---|
| `index.html`, `css/`, `js/` | The app's source: the page, its style sheet and its scripts. No build step is needed to run it. |
| `Mapster.html` | The whole app in one file, made from `index.html`, `css/` and `js/` by `tools/build.ps1`. Never edit it by hand. |
| `resource-packs/` | The example resource pack, as a folder and as a .zip. |
| `tools/help/` | The built-in help's entries, glossary and checker; they make `js/helpdata.js`. |
| `tools/descriptions/` | The buildings' descriptions; they make `js/descriptions.js`. |
| `tools/names/` | The buildings' names for every culture; they make `js/buildnames.js`. |
| `tools/glyphs/` | The building symbols of the report: their specification and vector designs; they make `js/glyphdata.js` and `js/glyphdesigns.js`. |
| `docs/` | The user guide and its pictures. |

## Changing Mapster

1. Change `index.html`, `css/` or `js/`, and open `index.html` to try it. If you changed a script, raise its `?v=` number in `index.html` so browsers load the new one.
2. If you changed the data in `tools/`, make its script again with [Node.js](https://nodejs.org/) (any current version):

   ```
   node tools/help/check.cjs                     # the help's checker
   node tools/help/make-helpdata.cjs             # js/helpdata.js
   node tools/descriptions/make-descriptions.cjs # js/descriptions.js
   node tools/names/make-buildnames.cjs          # js/buildnames.js
   node tools/glyphs/build-designs.cjs           # js/glyphdesigns.js
   node tools/glyphs/make-glyphdata.cjs          # js/glyphdata.js
   ```

3. Make `Mapster.html` again on Windows: double-click `Make shareable copy.bat`, or run `powershell -NoProfile -ExecutionPolicy Bypass -File tools\build.ps1`.

See [CONTRIBUTING.md](CONTRIBUTING.md) before you open a pull request.

## Licence

Mapster is released under the [MIT License](LICENSE).
