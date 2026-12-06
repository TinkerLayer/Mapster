# Mapster

Experimental tool designed to build organic, natural looking fantasy maps.

**A hand-drawn fantasy map maker that runs entirely in your browser.** No install, no server, no account and no internet connection: open one file and draw.

Sketch land and water, raise mountains and carve valleys, and Mapster draws the coastline, the terrain, the rivers and the roads in a pen-and-wash style. Peoples settle the land with their own cultures and names, nations and provinces form, and every town, village, farm and mine trades goods along the roads you draw. A world report describes it all, ready to print.

![Six views of the trade of one map](docs/images/trade-views.png)

## Start

- **Download [`Mapster.html`](Mapster.html) and double-click it.** That one file is the whole app. It opens in Chrome, Edge, Firefox or Safari from 2022 or later, on Windows, Mac or Linux, with or without internet.
- Or clone the repository and open `index.html`, which runs the separate source files. Keep the folder together: opened from inside a .zip, `index.html` cannot find its files.

Your maps stay in your own browser. To keep a map, or to give it to someone, save it as a world file (**Save**, Ctrl+S) and import it again (**Import**, Ctrl+O).

## What it does

- **Drawing tools** for land, water, elevation, mountains and ranges, hills, forests, deserts, swamps and seven biomes, with rivers, roads, borders, settlements, landmarks and labels. Brushes show a light preview while you drag; the details are drawn when you let go.
- **Elevation** that shapes the map: heights with soft shading, cliffs, waterfalls, rivers that run downhill and carve their valleys, and roads that follow the contours and bridge ravines.
- **Peoples and politics:** twelve cultures with their own names and building styles, alignment and advancement, nations and provinces with capitals, and each people's own aptitudes and home and foreign policy.
- **Settlements and their buildings:** from camps and farms to cities and fortresses, each with buildings at five levels that its people build its own way, with a name and a description for every building.
- **Goods and trade:** what the land yields, what each place makes and needs, and the loads that travel between places along roads and sea routes, through full production chains from raw goods to fine wares. The Trade tab and the Trade window show every place's account; let the trade shape the map by building, founding and sizing what it asks for.
- **Landmarks** in ten kinds for every biome, with names that fit their culture.
- **Map size and scale** from a 400 km duchy to a 9,000 km world, with a scale bar and symbols sized to the scale.
- **World report:** a graphic or plain report of the whole world or the parts you choose, with charts, nation, province and settlement sheets and the chains of making, laid out for print and PDF.
- **Export** as a PNG image, a PDF, a poster on A4 sheets to glue together, or a world file.
- **Resource packs:** replace Mapster's pictures and colours with your own (see [the guide](docs/GUIDE.md#resource-packs-modding) and the [example pack](resource-packs/example)).
- **Built-in help:** the important controls carry an **i** mark that opens a short explanation of what they do and what they change; every other control has a tooltip.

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
