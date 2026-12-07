# Contributing to Mapster

Thank you for helping. Mapster is a map maker people draw with, so a change is judged first by whether the app still does what it says, and only then by what it adds.

## Reporting a problem

Open an issue with:

- the Mapster version (the latest entry of [CHANGELOG.md](CHANGELOG.md) when you downloaded it) and your browser and its version;
- what you did, step by step, and what you expected to happen;
- what happened instead, with a screenshot if it helps;
- if you can share it, the world file (**Save**) of the map where it happens.

## Changing Mapster

- **Keep the app offline and in one file.** Mapster loads nothing from the internet and needs no server. Do not add a dependency that must be downloaded; a script goes into `js/` and is named in `index.html`, and `tools/build.ps1` writes it into `Mapster.html`.
- **Keep saved worlds working.** A world file saved with an earlier version must still open. If you add something to the world file, give older files a sensible value for it.
- **Generated files are never edited by hand:** `Mapster.html`, `js/helpdata.js`, `js/descriptions.js`, `js/buildnames.js`, `js/glyphdata.js` and `js/glyphdesigns.js`. Change their sources in `tools/` and make them again (see the README, *Changing Mapster*).
- **Every control has its help.** A change that adds, changes or removes a button, slider, tick box, list or tool updates its help in the same pull request: an entry in `tools/help/entries/` (an **i** mark and its field for an important control, a tooltip for the others) and, where a word needs it, a glossary term. Run `node tools/help/check.cjs` and `node tools/help/make-helpdata.cjs`. [tools/help/README.md](tools/help/README.md) explains the contract and the writing rules. Every sentence of help must be true of the app as it is: try it before you write it.
- **Words:** British spelling (-ise), plain words a newcomer understands, short sentences in the active voice.
- **Try both editions.** Open `index.html` and the `Mapster.html` you built, and check that both behave the same.

## Pull requests

- Keep one change to a pull request, and describe what it changes for someone drawing a map.
- Add an entry under *[Unreleased]* in [CHANGELOG.md](CHANGELOG.md).
- Build `Mapster.html` again and include it, so that the file people download matches the source.
