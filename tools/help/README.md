# Mapster's built-in help: the data and the contract

This folder holds the built-in help's data and its checker. The app reads the help from `js/helpdata.js`, which `make-helpdata.cjs` makes from the files here; `js/help.js` shows it (the **i** marks, their fields, the tooltips and the *Help marks* switch). Never edit `js/helpdata.js` by hand.

| File | What it is |
|---|---|
| `entries/*.json`, `glossary.json` | The help itself: the entries by area of the app, and the glossary. |
| `controls.json` | The inventory: every control of the app with its id, kind, label, place, priority, signature and the states it was seen in. It is made by walking both editions of the app in a browser, with a crawler kept with the development tools. |
| `schema.json` | The contract: the fields of an entry and of a glossary term, and the tokens. |
| `check.cjs` | The checker: the contract and the writing rules, over every entry and term. |
| `samples/` | Good and bad sample entries, and sample terms, for the checker's own test. |
| `make-helpdata.cjs` | Makes `js/helpdata.js` from the entries, the glossary and `controls.json`, once the checker passes. |
| `../../js/helpids.js` | The rules for ids, kinds and places, which the app's help and the inventory both use. |

## Running it

```
node tools/help/check.cjs              # every entry and term
node tools/help/check.cjs --test       # the samples: the good pass, each bad one fails for its reason
node tools/help/make-helpdata.cjs      # js/helpdata.js from the entries (--check: is it as made?)
```

After making `js/helpdata.js`, build `Mapster.html` again (`tools/build.ps1`).

## Ids

Every control has a stable id, by these rules in order (`js/helpids.js`); the first that applies gives the id:

1. **focus:** a focus target is `focus.<its id>` or `<place>.focus.<what>`.
2. **choice:** a row of choices is one control, and its buttons are its options: `<its id>` or `<place>.<its label>`.
3. **dom:** an element with an id of its own keeps it: `btnNew`, `expW`, `ttab-routes`.
4. **tool:** a tool is `tool.<its key>`: `tool.elev`.
5. **tab:** a tab of the side panel is `panel.tab.<its name>`.
6. **report key, report branch:** the report's picker names its own controls with `data-key`, as in `dlg.export.report.cat.trade`.
7. **chip:** a chip that shows or selects another thing is `<place>.chip.<what>`.
8. **crumb, details, link:** the Trade window's crumbs, a building card's foldout and a link to another view are each one control, as many times as they show.
9. **sign:** a button that bears a sign, not a word, is named by its sign: + `more`, − `fewer`, ▲ `level-up`, ▼ `level-down`, × `remove`, 🎲 `dice`, ⌖ `fit`.
10. **pattern:** a label the code writes with a part made at run time takes the words the code writes: *Make it a paved merchant route* is `panel.trade.sel.road.make-it-a`, whatever the size.
11. **label:** any other control is `<place>.<the first six words of its label>`, with the world's names left out.

The **place** in an id says where the control is:

| Place | Where it is |
|---|---|
| `top` | the top bar |
| `tools` | the tool bar |
| `map` | the map |
| `page` | the page itself |
| `panel.tool.<tool>` | the section of the tool in hand |
| `panel.sel.<kind>` | the section of what is selected |
| `panel.map` | the map's own settings |
| `panel.sizes.<part>` | a part of the Sizes tab |
| `panel.trade.sel.<kind>[.<view>]` | the Trade tab's sheet of what is selected |
| `panel.trade.all.<part>` | the Trade tab's parts for the whole map |
| `dlg.<dialog>[.<part>]` | a dialog |

## Priority

The first rule that applies gives a control its priority. **P1** gets an i mark with its field of help; **P2** a tooltip and an accessible name; **P3** needs no help.

1. P3: no control. It takes the focus only to be read or moved to.
2. P1: a tool, a slider, or the map, which the tools act on.
3. P1: a button whose label alone does not say what it does: a sign, not a word.
4. P2: a tab, a foldout, a link, a chip or a crumb, or a dialog's way out (Cancel, Close).
5. P1: a dialog's option or action, and a setting: a list, a menu, a number, a text, a tick box or a row of choices.
6. P2: a button that only opens another part of the app (its label ends in "…"), or changes the view only.
7. P1: any other button. It does something: it changes the map, the economy or an export.
8. P2: any other control with a clear label.

## Signatures

A control's signature is what its help depends on: its kind, label and title, its range (`min`, `max`, `step`), its options, and its default where it has one of its own. `sig` is a short hash of it. An entry keeps the `sig` it was written for. When a control's label, range, default or options change, its sig changes and the checker reports the entry as stale until it is read again.

## The contract and the writing

`schema.json` is the source. In short:

- An entry has `id`, `tip`, `since` and `sig`.
- A P1 control's entry also has `what` (what you will see happen) and `changes` (what changes, and what does not).
- It may have `good` (good to know), `name` (for a screen reader, where the label is a sign), `terms` (glossary terms), `see` (other controls) and `same` (controls that take this entry).
- Figures the program knows are tokens, never typed by hand: `{min}`, `{max}`, `{step}`, `{default}`, `{options}`, `{label}`, `{see:<id>}`, and `{code:<name>}` for a figure the code holds that no control shows.

What `check.cjs` checks:

| Rule | What it checks |
|---|---|
| `schema.*` | every field the contract asks for is there; no field it does not know; types and patterns; a tip of one line and one sentence, under 90 characters |
| `id.exists`, `id.p3`, `id.twice` | the control is there, it is a control, and it has one entry |
| `sig.stale` | the entry's sig is the control's |
| `see.exists`, `same.sig` | the controls it points to are there; those that take the same entry are alike |
| `spell.british` | no American spelling, and -ise rather than -ize, but for the app's own term *civilized* |
| `words.sentence` | sentences under 20 words on average, none over 35 |
| `words.terms` | every glossary term the entry uses is named in its `terms`, and every term named is in the glossary |
| `words.not` | a P1 entry says what is not affected |
| `words.avoid` | none of the words a plain help does without, such as "pop-up" or "e.g." |
| `tokens.unknown`, `tokens.byhand` | every token resolves for its control, and no figure the program knows is typed by hand |
| `voice.passive` | a warning only: a sentence that may be in the passive voice |

What no script can check is left to the writer and the reviewer: that the words are true of the app as it is, that they say what you will see happen, and that a thing has the same name everywhere. Try every sentence in the app before you write it, at the control's defaults first.

## The help in the app

`js/help.js` is the one helper every control takes its help through. The app calls `Help.attach` on what it has drawn: the side panel each time it is drawn, the report's picker, and at the start the top bar, the tool bar and the dialogs.

- **A P1 control with an entry** gets a small round *i* mark. Pressed, the mark opens a field under the control, never over the map: *What it does*, *What changes*, *Good to know* and *See also*. A glossary word in it opens its meaning inside the field. A second press, Esc or another mark closes it.
- **Tokens** are filled as the field opens, from the control as it stands and from the inventory.
- **Any control with an entry** and no tooltip of its own takes the entry's tip as its tooltip, and its `name` for a screen reader where it has none.
- **The *Help marks* switch** in the top bar hides the marks. The browser keeps the choice where it can. A hidden mark keeps its room, so nothing moves as the marks are shown or hidden. In print there is no mark and no field.
