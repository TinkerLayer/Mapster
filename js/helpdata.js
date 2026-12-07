// The built-in help: its entries, keyed by the ids of the controls (js/helpids.js), its glossary and the patterns of the
// labels made at run time. Made by node tools/help/make-helpdata.cjs from tools/help/entries/*.json, tools/help/glossary.json
// and tools/help/controls.json (H002): never edit it by hand. Change those files and make it again.
(typeof window !== 'undefined' ? window : globalThis).HelpData = {
 "v": 1,
 "entries": {
  "btnExport": {
   "p": "P1",
   "tip": "Export an image, a PDF, a poster to print, a world file or a report",
   "what": "It opens the Export map dialog. There you choose what to make: a PNG image, a PDF document, a poster to print on sheets of paper, a world file or the politics and economy report. Mapster makes nothing until you press {see:expGo} there.",
   "changes": "Opening the dialog changes nothing: the map, the trade, Undo and the view stay as they are.",
   "good": "Ctrl+E does the same while no dialog is open and no slider, list, tick box or box you type in has the focus. Each time Mapster opens, the dialog first shows PNG image; after that, it opens at the kind you chose last. {see:btnSave} makes a file of the same world in one press.",
   "terms": [
    "world file"
   ],
   "see": [
    "expGo",
    "btnSave"
   ],
   "since": "H006",
   "sig": "4a3277e1eaa6",
   "d": {
    "label": "Export"
   }
  },
  "btnHelpMarks": {
   "p": "P2",
   "tip": "Show or hide the i marks that explain the controls",
   "since": "H002",
   "sig": "dec0a7e00ebb",
   "d": {
    "label": "Help marks"
   }
  },
  "btnImport": {
   "p": "P1",
   "tip": "Open a world file that you or someone else saved",
   "what": "It opens your files to choose a world file, whose name ends in .mapster.json. The Import world dialog then shows the map's title, or the file's name without .mapster.json where the map has none. It gives the map's size in kilometres, counts its settlements, landmarks, nations, roads and rivers, and gives the day it was saved. Nothing changes until you press {see:impGo}.",
   "changes": "{see:impCancel} leaves your map as it is. {see:impGo} replaces it, and Undo cannot bring it back: save it first if you want to keep it. A file Mapster cannot read leaves your map as it is, and a message says why, such as “it is not a Mapster world file”.",
   "good": "Ctrl+O does the same while no dialog is open and no slider, list, tick box or box you type in has the focus. So does dropping a world file onto the window while no dialog is open. A file from a newer version of Mapster opens without what this version does not know, and the dialog says so.",
   "terms": [
    "world file"
   ],
   "see": [
    "impGo",
    "impCancel",
    "btnSave"
   ],
   "since": "H006",
   "sig": "1c15a5a8589f",
   "d": {
    "label": "Import"
   }
  },
  "btnNew": {
   "p": "P1",
   "tip": "Start a new map, generated or blank",
   "what": "It opens the New map dialog with a seed chosen at random. Nothing changes until you press {see:newCreate}.",
   "changes": "{see:newCancel} leaves the map as it is. {see:newCreate} replaces it, and Undo cannot bring it back: save it first if you want to keep it.",
   "see": [
    "newCreate",
    "newCancel"
   ],
   "since": "H003",
   "sig": "c344b9530fa4",
   "d": {
    "label": "New"
   }
  },
  "btnPack": {
   "p": "P1",
   "tip": "Draw the map with pictures and colours of your own, from a resource pack",
   "what": "It opens the Resource pack dialog. The dialog names the resource pack in use and says what it holds. With no pack, it says “No resource pack” and that the map is drawn with Mapster’s own artwork.",
   "changes": "Opening the dialog changes nothing. A pack changes only how Mapster draws the map, on screen and in the PNG images, PDF documents and posters Export makes of it. The map, the trade, Undo and the world file you save stay as they are.",
   "good": "A pack belongs to this browser, not to a map: it stays in use for every map you open, also next time, until you remove it. Where the browser cannot keep it for next time, the dialog says so.",
   "terms": [
    "resource pack",
    "world file"
   ],
   "see": [
    "packZip",
    "packFolder",
    "packExample"
   ],
   "since": "H006",
   "sig": "a41982db223e",
   "d": {
    "label": "Pack"
   }
  },
  "btnRedo": {
   "p": "P1",
   "tip": "Bring back the last change you took back",
   "name": "Redo",
   "what": "It brings back the last change you took back with Undo, one step at a time.",
   "changes": "A new change to the map clears what Redo could bring back. The view and the tools' settings stay as they are.",
   "good": "Ctrl+Y or Ctrl+Shift+Z does the same. You cannot press it while there is nothing to redo.",
   "see": [
    "btnUndo"
   ],
   "since": "H003",
   "sig": "14982ebddd35",
   "d": {
    "label": "Redo (Ctrl+Y)"
   }
  },
  "btnSave": {
   "p": "P1",
   "tip": "Save the world to a file you can import again or share",
   "what": "It saves your map as a world file in your downloads, and a message says “World file saved to your downloads”. The file takes its name from the map's title, such as my-fine-map.mapster.json for My Fine Map. The name keeps only the letters a to z, figures, hyphens and underscores, so Ærøskøbing gives rskbing.mapster.json. Without a title, or where nothing of it remains, the file is fantasy-map.mapster.json.",
   "changes": "Nothing on the map changes, and Undo and the view stay as they are. The file holds the whole world: the land, its terrain and heights, the settlements, roads, rivers, borders, nations and provinces. It also holds the landmarks, the labels, a place's buildings set by hand, the riches and the map's settings. It does not hold Undo, the view, the selection or a resource pack.",
   "good": "Ctrl+S does the same while no dialog is open and no slider, list, tick box or box you type in has the focus. Mapster also keeps your map in this browser a moment after each change, and opens it again next time. It keeps only that one map: save a file to keep a map or to share it.",
   "terms": [
    "world file",
    "resource pack"
   ],
   "see": [
    "btnImport",
    "btnExport"
   ],
   "since": "H006",
   "sig": "2602e6953639",
   "d": {
    "label": "Save"
   }
  },
  "btnUndo": {
   "p": "P1",
   "tip": "Take back the last change to the map",
   "name": "Undo",
   "what": "It takes back the last change to the map, one step at a time. Each change you make on the map is one step, such as a stroke, a settlement placed or a road laid, and so is a run of changes to one setting.",
   "changes": "It brings back the map and its settings as they were before that step, and the trade with them. The view and the tools' settings stay as they are.",
   "good": "Ctrl+Z does the same, also while a slider, a list or a tick box of the side panel has the focus. Undo keeps only the most recent steps, and a new map starts with none. You cannot press it while there is nothing to undo.",
   "see": [
    "btnRedo"
   ],
   "since": "H003",
   "sig": "b0f193dd7c19",
   "d": {
    "label": "Undo (Ctrl+Z)"
   }
  },
  "dlg.export.report.advanced": {
   "p": "P2",
   "tip": "Show or hide the choice to name nowhere the entries left out",
   "since": "V016",
   "sig": "21354a08ea53",
   "d": {
    "label": "Advanced"
   }
  },
  "dlg.export.report.all": {
   "p": "P1",
   "tip": "Tick every nation, province, settlement and landmark in the list",
   "what": "Ticks every entry in the list below, so that each has a section of its own while its kind stays ticked.",
   "changes": "Only the list's ticks change: the kinds of entry and of information stay as they are, and nothing on the map changes.",
   "since": "V016",
   "sig": "f7cb1c39512d",
   "d": {
    "label": "Choose all"
   }
  },
  "dlg.export.report.branch": {
   "p": "P2",
   "tip": "Open or close this list of entries",
   "since": "V016",
   "sig": "81b213488d01",
   "d": {
    "label": "{name}"
   }
  },
  "dlg.export.report.cards-or-table": {
   "p": "P1",
   "tip": "Show each place's buildings as cards, or in a compact table",
   "what": "Cards show each kind of building with its symbol, its name, its level against its kind's cap, and its state. A place with more than {code:cards-page} kinds of building gets a compact table instead, so that its cards do not spill over a printed page. Always cards or Always a table treats every place alike.",
   "changes": "Only the layout of the buildings changes: the report holds the same buildings, levels and states either way. Nothing on the map changes.",
   "good": "In the table each kind of building has a row of its own, with its small symbol beside its name.",
   "terms": [
    "cap"
   ],
   "since": "V016",
   "sig": "f7ece91dc809",
   "d": {
    "options": [
     "Cards, or a table for more than 45 kinds",
     "Always cards",
     "Always a table"
    ],
    "default": "Cards, or a table for more than 45 kinds",
    "label": "Buildings"
   }
  },
  "dlg.export.report.cat.aptitudes": {
   "p": "P1",
   "tip": "Say what each nation's people are apt at, in a report of every detail",
   "what": "Ticked, each nation's section shows its people's aptitudes: how much of each good their hands make, against any people's hands. A report of every detail gives them; a summary does not.",
   "changes": "Only the nations' sections change: nothing on the map changes.",
   "terms": [
    "hands"
   ],
   "since": "V016",
   "sig": "20e39b82c82d",
   "d": {
    "default": "ticked",
    "label": "Aptitudes (in detail)"
   }
  },
  "dlg.export.report.cat.buildings": {
   "p": "P1",
   "tip": "Show each place's buildings, in a report of every detail",
   "what": "Ticked, each place's section shows its buildings: each kind with its level against its kind's cap, how many there are, the hands they want and their state. A report of every detail gives them; a summary does not.",
   "changes": "Only the places' sections change: nothing on the map changes.",
   "terms": [
    "cap",
    "hands"
   ],
   "see": [
    "dlg.export.report.cards-or-table"
   ],
   "since": "V016",
   "sig": "d8626e30df3c",
   "d": {
    "default": "ticked",
    "label": "Buildings (in detail)"
   }
  },
  "dlg.export.report.cat.chains": {
   "p": "P1",
   "tip": "Show each place's production chains, in a report of every detail",
   "what": "Ticked, each place's section shows its production chains: each good it wins, takes, makes or has, and each work that stands there. The graphic style draws each chain as a flowchart. Two boxes open a chain: the Made box (goods the place made or won) above the Imported box (goods it brought from other places, for the chain's works or for its own needs). Two close it: the Kept box (goods it used or left, dotted where no one took them) above the Exported box (goods it sent away). A report of every detail gives them; a summary does not.",
   "changes": "Only the places' sections change: nothing on the map changes.",
   "good": "Repairs, fuel and services, such as the market or the shipyard, have no such boxes. Nor has a chain drawn for its store alone, which wins and works nothing at the place. In the Imported box, what the place brought for its own needs says so. A good split between two boxes shows its share in each, and an empty box shows a dash.",
   "terms": [
    "made box",
    "imported box",
    "kept box",
    "exported box"
   ],
   "see": [
    "dlg.export.report.symbols"
   ],
   "since": "V016",
   "sig": "e294ee13bbf4",
   "d": {
    "default": "ticked",
    "label": "Production chains (in detail)"
   }
  },
  "dlg.export.report.cat.culture": {
   "p": "P1",
   "tip": "Say the culture, alignment and advancement of each nation, province and place",
   "what": "Ticked, the report gives each nation's culture, alignment and advancement. It gives a province's alignment and advancement, and a place's culture, its nation's, and its advancement.",
   "changes": "Only what the sections say changes: nothing on the map changes.",
   "good": "Alignment is good, neutral or evil, as a people is.",
   "terms": [
    "culture",
    "advancement"
   ],
   "since": "V016",
   "sig": "7ca42a25d4d1",
   "d": {
    "default": "ticked",
    "label": "Culture and advancement"
   }
  },
  "dlg.export.report.cat.geography": {
   "p": "P1",
   "tip": "Say where each entry lies: its position, its nation and its province",
   "what": "Ticked, each entry's section says where it lies: its position on the map, the nation and province it lies in, and a nation's capital. The graphic style also says how dangerous it is where each place stands.",
   "changes": "Only what the sections say changes: the report holds the same entries, and nothing on the map changes.",
   "good": "Unticked, a landmark's or a ruin's section also leaves out the danger it brings to the places near it.",
   "since": "V016",
   "sig": "f5924ef82250",
   "d": {
    "default": "ticked",
    "label": "Where each lies"
   }
  },
  "dlg.export.report.cat.identity": {
   "p": "P1",
   "tip": "Head each entry with its name, or with its kind and a number",
   "what": "Ticked, its name heads each entry, in its section and in the contents. Unticked, its kind and a number head it, such as Nation 2 or Settlement 12.",
   "changes": "Only the headings change: other sections still name an entry where they mention it, as a place's section names its nation. Nothing on the map changes.",
   "since": "V016",
   "sig": "813b6753c796",
   "d": {
    "default": "ticked",
    "label": "Names"
   }
  },
  "dlg.export.report.cat.kind": {
   "p": "P1",
   "tip": "Say each place's kind and stage, and whether it is a capital",
   "what": "Ticked, each place's section says its kind, such as a city or a farm, its stage, and whether it is a capital.",
   "changes": "Only the places' sections change: nothing on the map changes.",
   "good": "In the graphic style the map's drawing of a place needs its kind. Unticked, a place's head shows the line symbol of a settlement instead.",
   "terms": [
    "stage"
   ],
   "see": [
    "dlg.export.report.head-pictures"
   ],
   "since": "V016",
   "sig": "01684bda5369",
   "d": {
    "default": "ticked",
    "label": "Kind and stage"
   }
  },
  "dlg.export.report.cat.landmark": {
   "p": "P1",
   "tip": "Say each landmark's kind and the land around it",
   "what": "Ticked, each landmark's section says its kind, such as a battlefield, and the land around it.",
   "changes": "Only the landmarks' sections change: nothing on the map changes.",
   "good": "In the graphic style the map's drawing of a landmark needs its kind. Unticked, a landmark's head shows the line symbol of a landmark instead.",
   "see": [
    "dlg.export.report.head-pictures"
   ],
   "since": "V016",
   "sig": "c4caa4d64278",
   "d": {
    "default": "ticked",
    "label": "Landmarks: kind and surroundings"
   }
  },
  "dlg.export.report.cat.policies": {
   "p": "P1",
   "tip": "Say each nation's policy at home and abroad",
   "what": "Ticked, each nation's section says its domestic and its foreign policy, such as agrarian at home and guardians abroad.",
   "changes": "Only the nations' sections change: nothing on the map or in its trade changes.",
   "good": "Provinces, places and landmarks have no policies of their own. Ticked or not, a place's reserve ideals still name its people's policy at home, in a report of every detail.",
   "terms": [
    "policy"
   ],
   "since": "V016",
   "sig": "f3ea76b49191",
   "d": {
    "default": "ticked",
    "label": "Policies"
   }
  },
  "dlg.export.report.cat.population": {
   "p": "P1",
   "tip": "Say how many hands each nation, province and place has, and how many work",
   "what": "Ticked, each nation's, province's and place's section says how many hands it has and how many are at work. A place's also says how many are without work, and the share short of food. The graphic style draws them as rings and ranks the places by hands.",
   "changes": "Only what the sections say changes: the totals at the end keep their hands, and nothing on the map changes.",
   "terms": [
    "hands"
   ],
   "since": "V016",
   "sig": "db004fd8d231",
   "d": {
    "default": "ticked",
    "label": "Hands"
   }
  },
  "dlg.export.report.cat.production": {
   "p": "P1",
   "tip": "Say what each nation, province and place makes, needs and has",
   "what": "Ticked, each nation's, province's and place's section says what it makes, needs and has of each good, and what it goes short of. The graphic style draws them as bars.",
   "changes": "Only what the sections say changes: the totals at the end keep their goods, and nothing on the map or in its trade changes.",
   "since": "V016",
   "sig": "4d880c5f470c",
   "d": {
    "default": "ticked",
    "label": "Production and needs"
   }
  },
  "dlg.export.report.cat.relations": {
   "p": "P1",
   "tip": "Say how each nation stands with the others, in a report of every detail",
   "what": "Ticked, each nation's section says how it stands with each other nation, such as trading freely, plundering or keeping apart as strangers. A report of every detail gives them; a summary does not.",
   "changes": "Only the nations' sections change: nothing on the map or in its trade changes.",
   "since": "V016",
   "sig": "fd84ab19b931",
   "d": {
    "default": "ticked",
    "label": "Relations (in detail)"
   }
  },
  "dlg.export.report.cat.reserves": {
   "p": "P1",
   "tip": "Show each place's reserve ideals, in a report of every detail",
   "what": "Ticked, each place's section shows its reserve ideals: how much of each good its people's policy would keep, and the room its stores have. A report of every detail gives them; a summary does not.",
   "changes": "Only the places' sections change: nothing on the map changes.",
   "good": "They are an ideal, never a stock: no season passes, so nothing builds up.",
   "terms": [
    "policy"
   ],
   "since": "V016",
   "sig": "477d37ad1640",
   "d": {
    "default": "ticked",
    "label": "Reserve ideals (in detail)"
   }
  },
  "dlg.export.report.cat.terrain": {
   "p": "P1",
   "tip": "Show the land of each nation and province, and the land within each place's reach",
   "what": "Ticked, the graphic style shows each nation's and province's land, in a summary too. A pie gives its kinds of land by their shares of its area: the small ones stand together as other, named under the pie. Two bars set its ore richness and its fertility against the whole map's average, which is 100, and a word says how each compares. A report of every detail also shows the land within each place's reach, with its water and its ground.",
   "changes": "Only the sections change: nothing on the map or in its trade changes.",
   "good": "In the graphic style this box stays open while A summary is chosen, as its tick says whether a summary shows the land of the nations and provinces. In the plain style it turns grey in a summary and keeps its tick for Every detail. The plain style shows only the land within each place's reach, in every detail.",
   "terms": [
    "ore richness",
    "fertility"
   ],
   "since": "V016",
   "sig": "1b5828a8f6bb",
   "d": {
    "default": "ticked",
    "label": "Land and resources"
   }
  },
  "dlg.export.report.cat.trade": {
   "p": "P1",
   "tip": "Say whom each nation and place trades with, and in which goods",
   "what": "Ticked, each nation's and place's section says whom it trades with: what it has from each partner, and what it sends to each. The graphic style draws them as bars and ranks the places by what they trade.",
   "changes": "Only what the sections say changes: the trade itself stays as it is, and nothing on the map changes.",
   "since": "V016",
   "sig": "e3828ceee5e6",
   "d": {
    "default": "ticked",
    "label": "Trade and partners"
   }
  },
  "dlg.export.report.colours": {
   "p": "P1",
   "tip": "Print the report in colour, or in black and white",
   "what": "Colour keeps the colours of the Trade window, in inks chosen for print. Black and white draws the whole page in greys on a light page, on screen and in print.",
   "changes": "Only the report's inks change: its charts, symbols and words stay the same, and nothing on the map changes.",
   "good": "On a printer without colour, black and white prints the greys the report chose, not the printer's own.",
   "since": "V016",
   "sig": "ac744efac839",
   "d": {
    "options": [
     "Colour",
     "Black and white"
    ],
    "default": "Colour",
    "label": "Colours"
   }
  },
  "dlg.export.report.entry.nation": {
   "p": "P1",
   "tip": "Put this entry in the report, or leave it out",
   "what": "Ticked, the entry has a section of its own in the report, while its kind stays ticked above. A nation's or a province's box ticks or unticks all it holds. A box with a dash holds some entries left out.",
   "changes": "Only the report changes, and nothing on the map. An entry left out has no section, but other sections may still name it. A nation's or a province's figures count only its places in the report, unless Totals takes in the whole territory.",
   "good": "A nation's or a province's list opens by its arrow, to choose its entries one by one. A place may stay in the report while you leave its nation out.",
   "see": [
    "dlg.export.report.omit-all",
    "dlg.export.report.totals"
   ],
   "since": "V016",
   "sig": "417f2d842273",
   "d": {
    "label": "{name}"
   }
  },
  "dlg.export.report.export-as": {
   "p": "P1",
   "tip": "Export the report as a page (an HTML file), or as a PDF by your browser's print dialog",
   "what": "A page downloads the report as one HTML file, to open in any browser and print. A PDF opens the report in a window of its own, with your browser's print dialog on it. There, choose Save as PDF as the printer to save it as a PDF file.",
   "changes": "Only the way Export gives you the report changes. The window holds the very page A page writes, so the PDF prints as that page prints, and takes the file's name as its title. The map and its trade do not change.",
   "good": "The window stays open, to print the report again by Ctrl+P or by the graphic page's button Print or save as PDF. Reloading the window empties it, or, once you have followed a link of its contents, starts Mapster again in it: print from the window as it is, or export again. If your browser stops the window opening, Export downloads the page instead and says so. Mapster's checks print the window with Edge's own PDF writer, not the print dialog.",
   "since": "V015",
   "sig": "666d8070e37e",
   "d": {
    "options": [
     "A page (HTML file)",
     "A PDF, by your browser’s print dialog"
    ],
    "default": "A page (HTML file)",
    "label": "Export as"
   }
  },
  "dlg.export.report.head-pictures": {
   "p": "P1",
   "tip": "Head each sheet with the map's own drawing of it, or with a symbol of its kind",
   "what": "The map's drawing heads the sheet of each place and each landmark with the symbol the map draws for it. A symbol of its kind heads them with one line symbol for every place and one for every landmark.",
   "changes": "Only the pictures at the heads of the sheets of places and landmarks change. The heads of nations and provinces stay as they are, and nothing on the map changes.",
   "good": "A place's head shows the map's drawing only while Kind and stage stays ticked. A landmark's does so only while Landmarks: kind and surroundings stays ticked.",
   "terms": [
    "stage"
   ],
   "see": [
    "dlg.export.report.cat.kind",
    "dlg.export.report.cat.landmark"
   ],
   "since": "V016",
   "sig": "e5e52d46e243",
   "d": {
    "options": [
     "The map’s drawing",
     "A symbol of its kind"
    ],
    "default": "The map’s drawing",
    "label": "Head pictures"
   }
  },
  "dlg.export.report.new-pages": {
   "p": "P1",
   "tip": "Choose which sheets start on a new printed page",
   "what": "As the print length needs starts a new page for each nation, province and place in a full print, and for each nation and province in a shorter one. The other choices hold for every print; with Nothing, every sheet runs on under the one before.",
   "changes": "Only where the printed pages break changes: every sheet is in the report either way, in the same order. Nothing on the map changes.",
   "good": "Ruins and landmarks always run on under the sheet before them.",
   "see": [
    "dlg.export.report.print-length"
   ],
   "since": "V016",
   "sig": "291f2085cd32",
   "d": {
    "options": [
     "As the print length needs",
     "Each nation, province and place",
     "Each nation and province",
     "Each nation",
     "Nothing: every sheet runs on"
    ],
    "default": "As the print length needs",
    "label": "Start a new page for"
   }
  },
  "dlg.export.report.none": {
   "p": "P1",
   "tip": "Untick every entry in the list, to choose a few of them afresh",
   "what": "Unticks every entry in the list below. Export then stays greyed until you tick at least one again, and the preview says so.",
   "changes": "Only the list's ticks change: the kinds of entry and of information stay as they are, and nothing on the map changes.",
   "good": "To report on a few entries, choose none, then tick the ones you want.",
   "since": "V016",
   "sig": "06df114e6ecf",
   "d": {
    "label": "Choose none"
   }
  },
  "dlg.export.report.omit-all": {
   "p": "P1",
   "tip": "Name nowhere in the report the entries you leave out",
   "what": "Ticked, no section names an entry you left out. The report sums what the entries in it trade with such an entry, good by good, as partners outside report scope.",
   "changes": "Only the report changes: it gives no whole-territory totals, and a nation's or a province's figures count only its places in the report. Nothing on the map changes.",
   "good": "Unticked, an entry left out has no section, but others still name it in plain words, without a link. The preview says which way the report is.",
   "since": "V016",
   "sig": "3469cdb5a548",
   "d": {
    "default": "not ticked",
    "label": "Completely omit excluded entities"
   }
  },
  "dlg.export.report.paper": {
   "p": "P1",
   "tip": "Choose the paper the report prints on",
   "what": "As the printer is set leaves the paper to the print dialog. A4 or Letter writes that paper into the report, so that a browser which follows it prints on that paper, and a PDF saved from it comes out on it.",
   "changes": "Only the paper of the print changes: the layout holds on A4 and on Letter, and nothing on the map changes.",
   "good": "Edge's own PDF writer keeps to the paper the report asks for. Mapster's checks test that writer, not the print dialog: before you save, look at the paper the dialog shows.",
   "since": "V016",
   "sig": "89fb420026fe",
   "d": {
    "options": [
     "As the printer is set",
     "A4",
     "Letter"
    ],
    "default": "As the printer is set",
    "label": "Paper"
   }
  },
  "dlg.export.report.print-figures": {
   "p": "P1",
   "tip": "Print the tables of exact figures that stand under the charts",
   "what": "Under each chart the report keeps a table of the exact figures behind it, folded away. Ticked, the print shows these tables too; unticked, it prints the charts alone.",
   "changes": "On screen the tables are under each chart either way, behind Exact figures; ticked, they stand open at first. Nothing on the map changes.",
   "good": "The cover's note on how to read the report says whether it prints them.",
   "since": "V016",
   "sig": "985417a88dfb",
   "d": {
    "default": "not ticked",
    "label": "Print the tables of exact figures"
   }
  },
  "dlg.export.report.print-length": {
   "p": "P1",
   "tip": "Print the report in full, or shorter on less paper",
   "what": "Shorter prints each place's sheet on under the one before where more than a third of the page remains, and halves the gaps between its parts. It also prints side by side the parts that stand side by side on screen. As it needs prints shorter only where the report holds more than {code:reduced-at} places, ruins aside.",
   "changes": "Only the layout of the print changes: a shorter print leaves nothing out, and nothing on the map changes.",
   "good": "In a shorter print the places run on, unless you ask below for a new page for each place.",
   "see": [
    "dlg.export.report.new-pages"
   ],
   "since": "V016",
   "sig": "5e4ffc267f0c",
   "d": {
    "options": [
     "As it needs",
     "Full",
     "Shorter"
    ],
    "default": "As it needs",
    "label": "Print length"
   }
  },
  "dlg.export.report.style": {
   "p": "P1",
   "tip": "Write the report as a graphic page of charts and symbols, or as plain tables",
   "what": "Graphic writes the report with charts, symbols and cards, as the Trade window shows them, laid out for print. Plain writes it as tables of words and figures, for a screen reader, an archive or a cheap print.",
   "changes": "Only the report changes; the map and its trade stay as they are. With Plain the choices of how the graphic page looks and prints are hidden, and kept for when you choose Graphic again.",
   "good": "Graphic is the default. Either way the report holds the same entries, and it opens and prints in any browser without a connection.",
   "since": "V016",
   "sig": "d94fe7a72452",
   "d": {
    "options": [
     "Graphic",
     "Plain"
    ],
    "default": "Graphic",
    "label": "Style"
   }
  },
  "dlg.export.report.summary-or-every-detail": {
   "p": "P1",
   "tip": "Say a summary of each entry, or every detail of it",
   "what": "A summary gives the kinds of information ticked below, but for those marked (in detail). Every detail gives every kind ticked, those marked (in detail) too.",
   "changes": "Only how much the report says changes: it holds the same entries either way, and nothing on the map changes.",
   "good": "While A summary is chosen, the boxes marked (in detail) turn grey and keep their ticks for Every detail. In the graphic style Land and resources is not marked so: a graphic summary shows each nation's and province's land.",
   "since": "V016",
   "sig": "d97cb47b03cf",
   "d": {
    "options": [
     "A summary",
     "Every detail"
    ],
    "default": "A summary",
    "label": "Summary or every detail"
   }
  },
  "dlg.export.report.symbols": {
   "p": "P1",
   "tip": "Draw each building's symbol on its card and in the chains of making",
   "what": "Ticked, each building's card shows its symbol, and a chain of making shows the symbol of each good and each work in it. Unticked, the report names them in words alone, and each step of a chain is an empty box with its name and main figure.",
   "changes": "Only the report changes: every name stays where its symbol was. The pictures at the heads of the sheets, the charts and the marks in the contents stay as they are.",
   "good": "The cover's note on how to read the report says when the report has no symbols.",
   "since": "V016",
   "sig": "32b5bf224b2e",
   "d": {
    "default": "ticked",
    "label": "Symbols of buildings and chains"
   }
  },
  "dlg.export.report.totals": {
   "p": "P1",
   "tip": "Give totals of what is in the report, or also of the whole territory",
   "what": "Of what is in the report sums the places in the report. Also of the whole territory adds totals of every place of the nations in the report, those left out too. Where no nation is in the report, it takes every place on the map.",
   "changes": "Only the report changes: with the whole territory, a nation's and a province's own figures count all their places too. Nothing on the map changes.",
   "good": "With Completely omit excluded entities ticked, the report gives no whole-territory totals, and says so.",
   "see": [
    "dlg.export.report.omit-all"
   ],
   "since": "V016",
   "sig": "857659241363",
   "d": {
    "options": [
     "Of what is in the report",
     "Also of the whole territory"
    ],
    "default": "Of what is in the report",
    "label": "Totals"
   }
  },
  "dlg.export.report.type.landmark": {
   "p": "P1",
   "tip": "Give the landmarks ticked in the list below a section of their own",
   "what": "Ticked, each landmark ticked in the list below has a section of its own in the report. Unticked, no landmark has one, whatever the list says.",
   "changes": "Only the report changes: the list keeps its ticks, and nothing on the map changes. Other sections may still name a landmark where they mention it, as they name any entry left out.",
   "good": "A landmark makes, needs and trades nothing, so no figure of the report changes with it.",
   "see": [
    "dlg.export.report.omit-all"
   ],
   "since": "V016",
   "sig": "07c9df84ce45",
   "d": {
    "default": "ticked",
    "label": "Landmarks"
   }
  },
  "dlg.export.report.type.nation": {
   "p": "P1",
   "tip": "Give the nations ticked in the list below a section of their own",
   "what": "Ticked, each nation ticked in the list below has a section of its own in the report. Unticked, no nation has one, whatever the list says.",
   "changes": "Only the report changes: the list keeps its ticks, and nothing on the map changes. Other sections may still name a nation where they mention it, as they name any entry left out.",
   "good": "Its provinces, places and landmarks keep their own sections while their kinds stay ticked.",
   "see": [
    "dlg.export.report.omit-all"
   ],
   "since": "V016",
   "sig": "57643f0c346f",
   "d": {
    "default": "ticked",
    "label": "Nations"
   }
  },
  "dlg.export.report.type.province": {
   "p": "P1",
   "tip": "Give the provinces ticked in the list below a section of their own",
   "what": "Ticked, each province ticked in the list below has a section of its own in the report. Unticked, no province has one, whatever the list says.",
   "changes": "Only the report changes: the list keeps its ticks, and nothing on the map changes. Other sections may still name a province where they mention it, as they name any entry left out.",
   "good": "Its places and landmarks keep their own sections while their kinds stay ticked.",
   "see": [
    "dlg.export.report.omit-all"
   ],
   "since": "V016",
   "sig": "daf1a256662f",
   "d": {
    "default": "ticked",
    "label": "Provinces"
   }
  },
  "dlg.export.report.type.settlement": {
   "p": "P1",
   "tip": "Give the settlements ticked in the list below a section of their own",
   "what": "Ticked, each settlement ticked in the list below has a section of its own in the report. Unticked, no settlement has one, whatever the list says.",
   "changes": "Only the report changes: the list keeps its ticks, and nothing on the map changes. Other sections may still name a settlement where they mention it, as they name any entry left out.",
   "good": "A nation's or a province's figures count only the places in the report. With settlements unticked they count none, unless Totals takes in the whole territory.",
   "see": [
    "dlg.export.report.totals"
   ],
   "since": "V016",
   "sig": "247ce752b7ef",
   "d": {
    "default": "ticked",
    "label": "Settlements"
   }
  },
  "expCancel": {
   "p": "P2",
   "tip": "Close the dialog; it keeps your settings until you reload the page",
   "since": "H006",
   "sig": "05c79d1cf064",
   "d": {
    "label": "Cancel"
   }
  },
  "expDpi": {
   "p": "P1",
   "tip": "Choose how sharp the PDF's map prints: more dots per inch, a larger file",
   "what": "The map goes into the PDF as one picture, with this many pixels to each inch (2.54 cm) of paper. The more, the sharper it prints. The line under the settings shows its pixels. 150 dpi makes a smaller file, for a draft.",
   "changes": "It changes the picture's sharpness and the file's size: the paper, the margin and the map's size on the page stay as they are. Nothing on the map changes.",
   "good": "On a large paper Mapster may use fewer dots per inch than you chose, so that your browser can hold the picture. The line then shows the dpi it uses.",
   "terms": [
    "dpi"
   ],
   "see": [
    "expPaper"
   ],
   "since": "H006",
   "sig": "310f3a908b30",
   "d": {
    "options": [
     "150 dpi (draft)",
     "200 dpi",
     "300 dpi (print)"
    ],
    "default": "300 dpi (print)",
    "label": "Print quality"
   }
  },
  "expFmt": {
   "p": "P1",
   "tip": "Choose what Export makes: a picture, a PDF, a poster in sheets, the world or a report",
   "what": "Each choice shows its own settings under the buttons. PNG image is one picture of the whole map. PDF document puts the map on one page of the paper you choose. Print on A4 sheets splits the map over sheets for a home printer, to trim and glue into a poster. World file saves the whole world in one file, as Save does, to open again with Import. Politics and economy report shows the report's choices.",
   "changes": "Choosing makes nothing yet: Export does. The dialog keeps your choice and its settings when it closes, and shows them when you open it again, until you reload the page. After a new map or an import, the report's entries start again all chosen. The map, its trade, Undo and the autosave do not change.",
   "good": "Print on A4 sheets can print on US Letter too: choose it in {see:tileSheet}.",
   "terms": [
    "world file"
   ],
   "see": [
    "expGo",
    "tileSheet",
    "dlg.export.report.export-as",
    "btnSave"
   ],
   "since": "H006",
   "sig": "d0b64248a1f0",
   "d": {
    "options": [
     "PNG image",
     "PDF document",
     "Print on A4 sheets",
     "World file",
     "Politics and economy report"
    ],
    "default": "PNG image",
    "label": "PNG image / PDF document / Print on A4 sheets / World file / Politics and economy report"
   }
  },
  "expGo": {
   "p": "P1",
   "tip": "Make the chosen file, or open the report to print, with these settings",
   "what": "Export makes what the buttons at the top choose, with the settings under them. Your browser saves the file to your downloads, named after the map's title as {see:btnSave} names a world file, though the report's name keeps every letter. The dialog says “Done — check your downloads.” and closes itself.",
   "changes": "Export only reads the map: the map, its trade, Undo and the autosave stay as they are. For another copy, open the dialog again and press Export.",
   "good": "A large file can take a few seconds, and {see:expCancel} does not stop it: the dialog closes, but the file still comes. If Export cannot make it, the dialog stays open and says why, after “Export failed:”. With the report as a PDF, Export opens it in a window of its own instead, and the dialog stays open to say what to do.",
   "terms": [
    "world file"
   ],
   "see": [
    "expFmt",
    "dlg.export.report.export-as",
    "btnSave"
   ],
   "since": "H006",
   "sig": "6b19e1f07e43",
   "d": {
    "label": "Export"
   }
  },
  "expMargin": {
   "p": "P1",
   "tip": "Set the white border round the map on the PDF's page, in mm",
   "what": "Mapster fits the map inside this border, whole and in its own shape, so a wider margin gives a smaller map. At {min} the map reaches two edges of the page. The line under the settings shows the map's size on the page.",
   "changes": "It changes the map's size and place on the page, never the paper. Nothing on the map changes.",
   "good": "Mapster takes a margin wider than a third of the page's shorter side as a third, and an empty box as {min}.",
   "see": [
    "expPaper"
   ],
   "since": "H006",
   "sig": "60d2751fdb39",
   "d": {
    "min": "0",
    "max": "50",
    "default": "10",
    "label": "Margin (mm)"
   }
  },
  "expOrient": {
   "p": "P1",
   "tip": "Turn the PDF's page on its side or upright, or let the map's shape choose",
   "what": "Match map turns the page on its side when the map is wider than tall, and upright when it is not. Landscape always turns it on its side, and Portrait always upright. Either way Mapster fits the map inside the margin, whole and in its own shape.",
   "changes": "It turns the PDF's page. On a page that does not match the map's shape, the map comes out smaller, with more white round it. Nothing on the map changes.",
   "see": [
    "expPaper"
   ],
   "since": "H006",
   "sig": "8ee31fb9cc4b",
   "d": {
    "options": [
     "Match map",
     "Landscape",
     "Portrait"
    ],
    "default": "Match map",
    "label": "Orientation"
   }
  },
  "expPaper": {
   "p": "P1",
   "tip": "Choose the size of the PDF's page",
   "what": "The PDF is one page of this paper. Mapster fits the map inside the margin, whole and in its own shape, and centres it on the page. The line under the settings shows the map's size on the page in mm, the scale of the print and its pixels.",
   "changes": "It changes the PDF Export makes: its page, the map's size on the page and the file's size. Nothing on the map changes.",
   "good": "On a large paper Mapster may use fewer dots per inch than you chose, so that your browser can hold the picture. The line then shows the dpi it uses. The file's name ends with the paper, such as -A3.pdf or -Letter.pdf.",
   "terms": [
    "dpi"
   ],
   "see": [
    "expOrient",
    "expMargin",
    "expDpi"
   ],
   "since": "H006",
   "sig": "9ee1ac92190a",
   "d": {
    "options": [
     "A5",
     "A4",
     "A3",
     "A2",
     "A1",
     "A0",
     "US Letter",
     "US Legal",
     "Tabloid"
    ],
    "default": "A3",
    "label": "Paper"
   }
  },
  "expPresets": {
   "p": "P1",
   "tip": "Put a common width into the box above with one press",
   "what": "Each button writes its width into {see:expW}: {options} pixels. The line under them shows the new size at once. Export then makes the image at that width, unless the line says it is too large for the browser.",
   "changes": "The width in the box and the line under it change: you can still type any other width. Export alone makes the image, and nothing on the map changes.",
   "good": "3840 is as wide as a 4K screen. For a print, the line shows how large each width prints at 300 dpi.",
   "terms": [
    "dpi"
   ],
   "see": [
    "expW"
   ],
   "since": "H006",
   "sig": "3aea74e8f918",
   "d": {
    "options": [
     "1920",
     "3840 (4K)",
     "6000",
     "8000"
    ],
    "label": "1920 / 3840 (4K) / 6000 / 8000"
   }
  },
  "expW": {
   "p": "P1",
   "tip": "Set the PNG image's width in pixels; its height follows the map's shape",
   "what": "Export makes a PNG image this many pixels wide, with the whole map in it, as tall as the map's shape makes it. The line under the buttons shows its size in pixels. It also shows how large it prints at 300 dpi, and the scale of that print.",
   "changes": "It changes the PNG image Export makes: a wider image has more pixels and makes a larger file. Nothing on the map changes.",
   "good": "Mapster takes a width under {min} as {min}, and one over 16384 as 16384. When the image would be too large for your browser, the line says “too large for the browser” instead, and Export refuses it with a message.",
   "terms": [
    "dpi"
   ],
   "see": [
    "expPresets"
   ],
   "since": "H006",
   "sig": "b67e69ded3d5",
   "d": {
    "min": "256",
    "max": "16000",
    "step": "1",
    "default": "4000",
    "label": "Width in pixels"
   }
  },
  "impCancel": {
   "p": "P2",
   "tip": "Close without importing: your map stays as it is",
   "since": "H006",
   "sig": "05c79d1cf064",
   "d": {
    "label": "Cancel"
   }
  },
  "impGo": {
   "p": "P1",
   "tip": "Replace your map with the world in the file",
   "what": "The world in the file takes the place of your map, and the whole of it fits the window. A message says “World imported — it is your map now, to edit as you like”.",
   "changes": "The world in the file replaces all of your map: the land, its terrain and heights, the settlements, roads, nations, names, riches and settings. Mapster works out the trade again: for a file saved with this version, it comes out as it was then. Undo starts empty, so it cannot bring back the map you had. Nothing stays selected, and a resource pack in use stays in use.",
   "good": "A moment later Mapster keeps the imported world in this browser in place of your old map, so it is the map that opens next time. A world from an older version of Mapster, with no heights, gets land heights that are low at the coast and rise inland.",
   "terms": [
    "resource pack"
   ],
   "see": [
    "btnSave",
    "btnUndo"
   ],
   "since": "H006",
   "sig": "6bb90d5d3fdf",
   "d": {
    "label": "Import"
   }
  },
  "newCancel": {
   "p": "P2",
   "tip": "Close the dialog and keep the map you have",
   "since": "H003",
   "sig": "05c79d1cf064",
   "d": {
    "label": "Cancel"
   }
  },
  "newCreate": {
   "p": "P1",
   "tip": "Make the new map in place of the one you have",
   "what": "It closes the dialog and makes the new map from these choices, in place of the map you have.",
   "changes": "The map you had is gone, and Undo cannot bring it back: save it first if you want to keep it. The new map keeps the old one's look, but no other setting.",
   "good": "You cannot press it while the width or the height is empty.",
   "since": "H003",
   "sig": "359dbf2ec5e7",
   "d": {
    "label": "Create map"
   }
  },
  "newDice": {
   "p": "P1",
   "tip": "Choose a new seed at random",
   "name": "Choose a random seed",
   "what": "It puts a new seed, chosen at random, in {see:newSeed}.",
   "changes": "It changes only the seed of the map you make next.",
   "good": "{see:btnNew} also chooses one at random each time it opens the dialog.",
   "since": "H003",
   "sig": "0077b0f700c2",
   "d": {
    "label": "Seed › Random seed"
   }
  },
  "newEarth": {
   "p": "P1",
   "tip": "How rich the new map's earth is in ore and stone",
   "what": "It sets how rich the new map's earth is in ore and stone: {options}. The richer the earth, the more lodes of ore it holds, and the richer they are.",
   "changes": "It changes nothing of the map you have now. Once you have made the map, the choice stays: no control changes it later, and the Trade tab names it.",
   "good": "To make part of the land richer or poorer later, paint it with {see:tool.riches}.",
   "see": [
    "tool.riches",
    "newPlenty"
   ],
   "since": "H003",
   "sig": "257219905901",
   "d": {
    "options": [
     "Scarce",
     "Poor",
     "As usual",
     "Rich",
     "Abundant"
    ],
    "default": "As usual",
    "label": "Riches of the earth (ore, stone)"
   }
  },
  "newKmH": {
   "p": "P1",
   "tip": "How many kilometres the new map is from top to bottom",
   "what": "It sets how far it is from the top of the new map to the bottom, from {min} to {max} km. A height of your own sets {see:newSize} to Custom size.",
   "changes": "It changes only the map you make next.",
   "good": "The line under the boxes says the size the map will have: the app brings a size beyond the limits within them, and makes a map too narrow for its length broader.",
   "see": [
    "newKmW"
   ],
   "since": "H003",
   "sig": "6cffa1ca884e",
   "d": {
    "min": "10",
    "max": "100000",
    "step": "any",
    "default": "1500",
    "label": "Height (km)"
   }
  },
  "newKmW": {
   "p": "P1",
   "tip": "How many kilometres the new map is across",
   "what": "It sets how far it is across the new map, from {min} to {max} km. A width of your own sets {see:newSize} to Custom size.",
   "changes": "It changes only the map you make next.",
   "good": "The line under the boxes says the size the map will have: the app brings a size beyond the limits within them, and makes a map too narrow for its length broader.",
   "see": [
    "newKmH"
   ],
   "since": "H003",
   "sig": "310e0d8f61d0",
   "d": {
    "min": "10",
    "max": "100000",
    "step": "any",
    "default": "2200",
    "label": "Width (km)"
   }
  },
  "newPlenty": {
   "p": "P1",
   "tip": "How abundant the new map's land is in soil and forest",
   "what": "It sets how abundant the new map's land is in soil and forest: {options}. Abundant land has deeper soil, more forest and less desert, and scarce land the reverse.",
   "changes": "It changes nothing of the map you have now. Once you have made the map, the choice stays: no control changes it later, and the Trade tab names it.",
   "good": "To make part of the land richer or poorer later, paint it with {see:tool.riches}.",
   "see": [
    "tool.riches",
    "newEarth"
   ],
   "since": "H003",
   "sig": "7c28173c9bf8",
   "d": {
    "options": [
     "Scarce",
     "Poor",
     "As usual",
     "Rich",
     "Abundant"
    ],
    "default": "As usual",
    "label": "Abundance of the land (soil, forest)"
   }
  },
  "newPopulate": {
   "p": "P1",
   "tip": "Give the new map rivers, settlements, roads and names",
   "what": "Ticked, the new map comes with rivers, settlements, roads, borders, landmarks and nations, and with names for its nations, rivers, seas and lands. Unticked, it has the land alone, with a nation and its name for each large landmass.",
   "changes": "It changes only the map you make next.",
   "since": "H003",
   "sig": "e6628451ab99",
   "d": {
    "default": "ticked",
    "label": "Add settlements, roads & names"
   }
  },
  "newSeed": {
   "p": "P1",
   "tip": "The seed the new map grows from: the same seed gives the same map",
   "what": "The new map grows from this seed: the same seed and the same choices give the same land, rivers, settlements and roads again. A word works as a seed too.",
   "changes": "It changes only the map you make next. Names are chosen afresh each time, so they differ.",
   "good": "An empty seed gives the same map each time.",
   "see": [
    "newDice"
   ],
   "since": "H003",
   "sig": "ccf24f253891",
   "d": {
    "label": "Seed"
   }
  },
  "newSize": {
   "p": "P1",
   "tip": "A size for the new map, from a duchy to a whole world",
   "what": "It fills in {see:newKmW} and {see:newKmH} with a size: {options}. Custom size puts you in the width box to type a size of your own.",
   "changes": "It changes only the map you make next.",
   "good": "The new map's scale bar follows its size.",
   "since": "H003",
   "sig": "0cb5153417dc",
   "d": {
    "options": [
     "Duchy",
     "Kingdom",
     "Realm",
     "Continent",
     "Great continent",
     "World",
     "Square",
     "Tall",
     "Custom size"
    ],
    "default": "Continent",
    "label": "Map size"
   }
  },
  "newTpl": {
   "p": "P1",
   "tip": "What the new map starts from: a continent, islands, a coast, all land or an empty sea",
   "what": "It chooses what the new map starts from: {options}. A continent is one great landmass in the sea, and an archipelago many islands. A coastline has its land in the east and the sea in the west. All land fills the map with land, and an empty sea has none.",
   "changes": "It changes only the map you make next.",
   "good": "An empty sea gets no settlements, roads or names, even with {see:newPopulate} ticked.",
   "since": "H003",
   "sig": "2ecedd95cf35",
   "d": {
    "options": [
     "Continent",
     "Archipelago",
     "Coastline",
     "All land",
     "Empty sea"
    ],
    "default": "Continent",
    "label": "Starting point"
   }
  },
  "overlay": {
   "p": "P1",
   "tip": "The map: the tool in hand works on it",
   "what": "The tool in hand works on the map where you click or drag. Turn the mouse wheel to zoom in or out at the pointer. Drag with the middle button to move the map, or hold Space and drag while no button, slider, list, tick box or box you type in has the focus.",
   "changes": "Zooming and moving change only the view: the map, Undo and the trade stay as they are.",
   "good": "A right-click stops a road you are laying. The plus and minus keys zoom too, and the 0 key fits the whole map in the window. These keys work only while no slider, list, tick box or box you type in has the focus: press Esc to leave it first.",
   "since": "H003",
   "sig": "2ea66b135e41",
   "d": {
    "label": "The map"
   }
  },
  "packClose": {
   "p": "P2",
   "tip": "Close the dialog: the pack in use stays in use",
   "since": "H006",
   "sig": "ab7e50cc1882",
   "d": {
    "label": "Close"
   }
  },
  "packExample": {
   "p": "P1",
   "tip": "Save a pack of Mapster's own pictures to make a pack of your own from",
   "what": "It draws Mapster's own pictures of the terrain's symbols, the settlements, the landmarks and the compass rose, as the files of a resource pack. It saves them in your downloads as mapster-example-pack.zip. Mapster greys the button while it works, and the dialog says what it is drawing. Then it says how many pictures it saved and in which style, or why it could not make the pack.",
   "changes": "Nothing on the map changes, and the pack in use stays in use. The pictures are Mapster's own in the map's current style, also while a pack is in use. It draws the settlements in one building style, Temperate.",
   "good": "The .zip also holds a README.txt that says where each picture goes, and a pack.json with the colours of the map's style. Unzip it, paint over the pictures you want to change, delete the rest, and import the folder. In pack.json, keep only the colours you want to change: every style draws with the colours a pack holds.",
   "terms": [
    "resource pack"
   ],
   "see": [
    "packFolder",
    "packZip"
   ],
   "since": "H006",
   "sig": "cb8e108f1443",
   "d": {
    "label": "Save the example pack (.zip)"
   }
  },
  "packFolder": {
   "p": "P1",
   "tip": "Import a resource pack from a folder with its pack.json and pictures",
   "what": "It opens your files to choose a folder that holds a pack.json and the resource pack's pictures. If it is a pack, Mapster draws the map with it at once. The dialog says the pack “is in use” and what it holds, and a message says “Resource pack … imported”.",
   "changes": "Its pictures take the place of Mapster's own, and its colours those of the map's style. This shows on screen and in the PNG images, PDF documents and posters Export makes of the map. Mapster draws what the pack leaves out as before. It takes the place of a pack already in use. The map, the trade, Undo and the world file you save stay as they are.",
   "good": "The dialog counts as “files not used” the pictures it finds no place for, such as one outside the folders terrain, settlements, landmarks and decor, or one it cannot read. It does not check that a name is one Mapster draws: terrain/wrongname.png counts among the terrain pictures, and is never drawn. Check each name against the example pack, and import the folder again to try a change.",
   "terms": [
    "resource pack",
    "world file"
   ],
   "see": [
    "packZip",
    "packExample",
    "packRemove"
   ],
   "since": "H006",
   "sig": "dc460607fee8",
   "d": {
    "label": "Import a pack folder"
   }
  },
  "packRemove": {
   "p": "P1",
   "tip": "Stop using the resource pack and draw the map as Mapster does",
   "what": "Mapster draws the map with its own pictures and colours again, and the dialog says “The pack is removed: the map is drawn with Mapster’s own artwork again.”",
   "changes": "Only how Mapster draws the map changes back: the map, the trade, Undo and the world file you save stay as they are. This browser forgets the resource pack, so it is not used next time either. Import it again to use it.",
   "good": "You cannot press it while no pack is in use.",
   "terms": [
    "resource pack",
    "world file"
   ],
   "see": [
    "packZip",
    "packFolder"
   ],
   "since": "H006",
   "sig": "f692f9c10436",
   "d": {
    "label": "Remove the pack"
   }
  },
  "packZip": {
   "p": "P1",
   "tip": "Import a resource pack saved as a .zip file",
   "what": "It opens your files to choose a resource pack saved as a .zip. If it is a pack, Mapster draws the map with it at once. The dialog says the pack “is in use” and what it holds, and a message says “Resource pack … imported”.",
   "changes": "Its pictures take the place of Mapster's own, and its colours those of the map's style. This shows on screen and in the PNG images, PDF documents and posters Export makes of the map. Mapster draws what the pack leaves out as before. It takes the place of a pack already in use. The map, the trade, Undo and the world file you save stay as they are.",
   "good": "A file that is not a pack leaves the pack in use as it was, and the dialog says why, such as “it has no pack.json”. Dropping a .zip onto the window does the same while no other dialog is open.",
   "terms": [
    "resource pack",
    "world file"
   ],
   "see": [
    "packFolder",
    "packRemove",
    "packExample"
   ],
   "since": "H006",
   "sig": "40e3f0e58126",
   "d": {
    "label": "Import a pack (.zip)"
   }
  },
  "panel.map.compass-position": {
   "p": "P1",
   "tip": "Which corner of the map the compass rose stands in",
   "what": "It moves the compass rose to another corner of the map: {options}.",
   "changes": "It changes only how the map looks: the land, the names and the trade stay as they are. An image you export shows it too. Undo takes it back.",
   "good": "Where the scale bar stands in the same corner, it moves aside to make room for the rose.",
   "since": "H003",
   "sig": "8084b679cdde",
   "d": {
    "options": [
     "Bottom right",
     "Bottom left",
     "Top right",
     "Top left"
    ],
    "label": "Compass position"
   }
  },
  "panel.map.compass-rose": {
   "p": "P1",
   "tip": "Draw a compass rose in a corner of the map",
   "what": "Ticked, a compass rose stands in a corner of the map, and {see:panel.map.compass-position} chooses which. Unticked, the map has none.",
   "changes": "It changes only how the map looks: the land, the names and the trade stay as they are. An image you export shows it too. Undo takes it back.",
   "see": [
    "panel.map.compass-position"
   ],
   "since": "H003",
   "sig": "852447cc1d48",
   "d": {
    "label": "Compass rose"
   }
  },
  "panel.map.decorative-border": {
   "p": "P1",
   "tip": "Draw a decorative frame round the edge of the map",
   "what": "Ticked, a decorative frame runs round the edge of the map. Unticked, the map has none.",
   "changes": "It changes only how the map looks: the land, the names and the trade stay as they are. An image you export shows it too. Undo takes it back.",
   "good": "With the frame, the title, the compass rose and the scale bar stand a little further in from the edge.",
   "since": "H003",
   "sig": "a2d10ebcfded",
   "d": {
    "label": "Decorative border"
   }
  },
  "panel.map.grass-marks-on-plains": {
   "p": "P1",
   "tip": "Draw small tufts of grass over open plains",
   "what": "Ticked, the map draws small tufts of grass over open plains. Unticked, it leaves them bare.",
   "changes": "It changes only how the map looks: the land, the names and the trade stay as they are. Undo takes it back.",
   "good": "Plains inside a biome keep their own ground cover either way.",
   "terms": [
    "biome"
   ],
   "since": "H003",
   "sig": "791bdd03d7e3",
   "d": {
    "label": "Grass marks on plains"
   }
  },
  "panel.map.light-and-shade-on-slopes": {
   "p": "P1",
   "tip": "Shade the land's slopes, so that its heights stand out",
   "what": "Ticked, the map lays light and shade over the slopes of the land, so that its heights stand out. Unticked, it draws the land without them.",
   "changes": "It changes only how the map looks: the land, its heights, the names and the trade stay as they are. Undo takes it back.",
   "good": "The sea looks the same either way. The light and shade follow the heights of the ground, as the Elevation tool shapes them: hills and mountains drawn with their own tools add none.",
   "see": [
    "tool.elev"
   ],
   "since": "H003",
   "sig": "15e86610f2fe",
   "d": {
    "label": "Light and shade on slopes"
   }
  },
  "panel.map.resource-pack": {
   "p": "P2",
   "tip": "Open the Resource pack dialog, as Pack in the top bar does",
   "terms": [
    "resource pack"
   ],
   "since": "H003",
   "sig": "e7cd0839595c",
   "d": {
    "label": "Resource pack…"
   }
  },
  "panel.map.scale-bar": {
   "p": "P1",
   "tip": "Draw a scale bar that shows distances on the map",
   "what": "Ticked, a scale bar in a corner of the map shows how far things are, in kilometres or in metres. {see:panel.map.scale-bar-position} chooses the corner, and shows only with this ticked.",
   "changes": "It changes only how the map looks: the land, the names and the trade stay as they are. An image you export shows it too. Undo takes it back.",
   "good": "The bar follows the world's size, which the Sizes tab sets.",
   "see": [
    "panel.map.scale-bar-position",
    "panel.sizes.world-size.width-km"
   ],
   "since": "H003",
   "sig": "d6d03b41c282",
   "d": {
    "label": "Scale bar"
   }
  },
  "panel.map.scale-bar-position": {
   "p": "P1",
   "tip": "Which corner of the map the scale bar stands in",
   "what": "It moves the scale bar to another corner of the map: {options}. The list shows only with {see:panel.map.scale-bar} ticked.",
   "changes": "It changes only how the map looks: the land, the names and the trade stay as they are. An image you export shows it too. Undo takes it back.",
   "good": "Where the compass rose stands in the same corner, the scale bar moves aside to make room.",
   "since": "H003",
   "sig": "50e6f47e728a",
   "d": {
    "options": [
     "Bottom left",
     "Bottom right",
     "Top left",
     "Top right"
    ],
    "label": "Scale bar position"
   }
  },
  "panel.map.style": {
   "p": "P1",
   "tip": "The look of the whole map: its colours and its ink",
   "what": "It draws the whole map in another look: {options}.",
   "changes": "Only the look changes: the land, the names and the trade stay as they are. An image you export takes the look too. Undo takes it back.",
   "good": "A new map keeps the look you chose.",
   "since": "H003",
   "sig": "1a307466ac4f",
   "d": {
    "options": [
     "Parchment",
     "Watercolour",
     "Ink",
     "Fantasy atlas"
    ],
    "label": "Style"
   }
  },
  "panel.map.tidy-names": {
   "p": "P1",
   "tip": "Move settlements' names to a free side, and lay out nations' names afresh",
   "what": "It moves the name of each settlement and landmark to a free side of it, clear of other names and buildings. It lays the name of each nation and province out afresh in its land, clear of the other names where there is room.",
   "changes": "Only names move: their words stay, and the land, the settlements, the roads and the trade stay as they are. Undo takes it back in one step.",
   "good": "A name you hid stays hidden. It lays out afresh even a nation's or province's name that you dragged. The names of seas, mountains and other features stay where they are.",
   "since": "H003",
   "sig": "5158160f4576",
   "d": {
    "label": "⌖ Tidy names"
   }
  },
  "panel.map.title": {
   "p": "P1",
   "tip": "The map's title, in a banner at the top of the map",
   "what": "What you type here stands at the top of the map, in a banner in the middle. Left empty, the map has no title.",
   "changes": "Only the title changes: the land, the names and the trade stay as they are. The world file you save, and the images you export, take their names from it. A run of typing is one step of Undo.",
   "terms": [
    "world file"
   ],
   "see": [
    "panel.map.title-suggest-a-name"
   ],
   "since": "H003",
   "sig": "b0c257ff37af",
   "d": {
    "label": "Title"
   }
  },
  "panel.map.title-suggest-a-name": {
   "p": "P1",
   "tip": "Suggest a name for the map's title",
   "name": "Suggest a title",
   "what": "It writes a name the app makes up into the title, in place of what was there. Press it again for another.",
   "changes": "Only the title changes: the land, the names on the map and the trade stay as they are. Undo takes it back.",
   "since": "H003",
   "sig": "28aafcb6a35a",
   "d": {
    "label": "Title › Suggest a name"
   }
  },
  "panel.map.world-size-and-symbol-sizes": {
   "p": "P2",
   "tip": "Open the Sizes tab: the world's size, and how big the map draws things",
   "since": "H003",
   "sig": "7582f2fcbb37",
   "d": {
    "label": "World size and symbol sizes…"
   }
  },
  "panel.sel.border.chip.nation": {
   "p": "P2",
   "tip": "Select one of the two nations this border parts, and show it on the map",
   "since": "H003",
   "sig": "c17f736ad375",
   "d": {
    "label": "⚑ {name}"
   }
  },
  "panel.sel.border.chip.province": {
   "p": "P2",
   "tip": "Select one of the two provinces this border parts, and show it on the map",
   "since": "H003",
   "sig": "3556a0005a43",
   "d": {
    "label": "◇ {name}"
   }
  },
  "panel.sel.border.delete": {
   "p": "P1",
   "tip": "Delete this border; the land on both sides becomes one",
   "what": "Takes the border off the map, and the land on both sides joins where nothing else parts it. Where two nations become one, the one with more land keeps its name, label and capital, and the other's go. Where a nation's provinces become one, the nation has no provinces, and their names go.",
   "changes": "Settlements, roads and the land stay where they are, but settlements may change nation or province. The app works out the trade again, and each nation's people and policies, which may change too. A border that ended on this one may no longer close off land. Undo brings it all back.",
   "terms": [
    "policy"
   ],
   "since": "H003",
   "sig": "9f86cec130a1",
   "d": {
    "label": "Delete"
   }
  },
  "panel.sel.border.kind": {
   "p": "P1",
   "tip": "Whether the border parts two nations or two provinces of one nation",
   "what": "A realm border parts two nations; a province border divides a nation into provinces. Choose the other kind, and the app divides the land again at once. As a province border, it makes its two nations one, divided into provinces. The nation with more land keeps its name, label and capital; the other's go. As a realm border, it splits its nation where it closes off land. The part without the capital becomes a new nation, with a new name.",
   "changes": "Settlements, roads and the land stay where they are, but settlements may change nation or province. The app works out the trade again, and each nation's people and policies, which may change too. Undo takes it back in one step.",
   "terms": [
    "policy"
   ],
   "since": "H003",
   "sig": "d23e7b72efcc",
   "d": {
    "options": [
     "Realm border",
     "Province border"
    ],
    "label": "Kind"
   }
  },
  "panel.sel.border.redraw-naturally": {
   "p": "P1",
   "tip": "Lay the border anew, close to where it runs now",
   "what": "Lays the border anew, close to where it runs now. How far the new line may stray from it is the Border tool's {see:panel.tool.border.natural-wander} setting. Each press lays another line.",
   "changes": "Settlements stay where they are, but one may fall on the other side, and the app works out the trade again. A border that ended on this one may no longer meet it, and then divides nothing. Each press is one step of Undo.",
   "good": "Where it cannot lay a line, such as where the land under the border has gone, a message says why, and the border stays as it is.",
   "see": [
    "panel.tool.border.natural-wander"
   ],
   "since": "H003",
   "sig": "e0f9fa11aadd",
   "d": {
    "label": "🎲 Redraw naturally"
   }
  },
  "panel.sel.label.chip.nation": {
   "p": "P2",
   "tip": "Select the nation this label names, and show it on the map",
   "since": "H003",
   "sig": "c17f736ad375",
   "d": {
    "label": "⚑ {name}"
   }
  },
  "panel.sel.label.chip.province": {
   "p": "P2",
   "tip": "Select the province this label names, and show it on the map",
   "since": "H003",
   "sig": "3556a0005a43",
   "d": {
    "label": "◇ {name}"
   }
  },
  "panel.sel.label.chip.river": {
   "p": "P2",
   "tip": "Select the river this label names, and show it on the map",
   "since": "H003",
   "sig": "290b34b40e25",
   "d": {
    "label": "≈ this river"
   }
  },
  "panel.sel.label.curve": {
   "p": "P1",
   "tip": "Bend the label into an arch or a bowl",
   "what": "Drag to bend the line of letters, from {min} to {max}. Above 0 it arches, its ends lower than its middle; below 0 it sags like a bowl, and at 0 it runs straight.",
   "changes": "Only its bend changes: the words, size, place and turn stay as they are. One drag is one step of Undo.",
   "since": "H003",
   "sig": "a72f6dfb9656",
   "d": {
    "min": "-100",
    "max": "100",
    "step": "1",
    "label": "Curve"
   }
  },
  "panel.sel.label.delete": {
   "p": "P1",
   "tip": "Delete this label from the map",
   "what": "Takes the label off the map.",
   "changes": "Undo brings it back. A nation or province keeps its name, but its label stays off the map, even after {see:panel.map.tidy-names}. A river keeps its name, and its sheet offers to write it again. The land and the trade stay as they are.",
   "see": [
    "panel.map.tidy-names",
    "panel.sel.river.write-its-name-on-the-map"
   ],
   "since": "H003",
   "sig": "9f86cec130a1",
   "d": {
    "label": "Delete"
   }
  },
  "panel.sel.label.fit-in-place": {
   "p": "P1",
   "tip": "Lay the label anew where it belongs, clear of other names",
   "what": "Lays the label anew where it belongs, clear of other names. It lays a nation's or province's name in its land, wherever it stood before; a name too big for its land may run out over the water beside it. It lays a river's name along its river. It lays any other on the lake, the sea or the patch of land where it stands, such as a forest. A name made smaller than usual grows back to its usual size, where there is room.",
   "changes": "The words stay as they are, and so do the land and the trade. Each press is one step of Undo, which puts the label back where it was.",
   "since": "H003",
   "sig": "0f3e462817a2",
   "d": {
    "label": "⌖ Fit in place"
   }
  },
  "panel.sel.label.rotation": {
   "p": "P1",
   "tip": "Turn the label, in degrees",
   "what": "Drag to turn the label about its middle, from {min} to {max} degrees. At 0 it lies level; above 0 its right end dips, and below 0 it rises.",
   "changes": "Only its turn changes: the words, size and place stay as they are. One drag is one step of Undo.",
   "since": "H003",
   "sig": "7a12b1a3a23a",
   "d": {
    "min": "-90",
    "max": "90",
    "step": "1",
    "label": "Rotation"
   }
  },
  "panel.sel.label.size": {
   "p": "P1",
   "tip": "How big the label's letters are",
   "what": "Drag to make the letters smaller or larger, from {min} to {max}. The label grows and shrinks about its middle.",
   "changes": "Only the size changes: the words, style, place and turn stay as they are. One drag is one step of Undo.",
   "good": "With {see:panel.sel.label.soft-glow} on Auto, a Sea name gets its glow once it is large enough.",
   "see": [
    "panel.sel.label.soft-glow"
   ],
   "since": "H003",
   "sig": "b9d158d842ea",
   "d": {
    "min": "8",
    "max": "90",
    "step": "1",
    "label": "Size"
   }
  },
  "panel.sel.label.soft-glow": {
   "p": "P1",
   "tip": "Whether a soft light glow lies behind the letters",
   "what": "On lays a soft light glow behind the letters, and Off leaves it out. Auto gives the glow to Region names and to large Sea names.",
   "changes": "Only the glow changes: the words, the size and the place stay as they are. Choices in a row are one step of Undo.",
   "since": "H003",
   "sig": "d7a9743d94c7",
   "d": {
    "options": [
     "Auto",
     "On",
     "Off"
    ],
    "label": "Soft glow"
   }
  },
  "panel.sel.label.style": {
   "p": "P1",
   "tip": "How the letters look: as a nation's, a province's, a sea's or a feature's name",
   "what": "Region writes the words upright in bold, widely spaced capitals, and Province in thinner italic capitals. Sea writes them in italics as typed, in the colour of water names, and Feature in close-set italics as typed.",
   "changes": "Only the look of the letters changes: the words, size, place and turn stay as they are. With {see:panel.sel.label.soft-glow} on Auto, the glow follows the style. Choices in a row are one step of Undo.",
   "see": [
    "panel.sel.label.soft-glow"
   ],
   "since": "H003",
   "sig": "ab628ad58a27",
   "d": {
    "options": [
     "Region (spaced capitals)",
     "Province (small italic capitals)",
     "Sea (italic)",
     "Feature (italic)"
    ],
    "label": "Style"
   }
  },
  "panel.sel.label.text": {
   "p": "P1",
   "tip": "The label's words; for a nation, province or river, its name",
   "what": "Type, and the label shows the new words as you type. The label of a nation, a province or a river renames it. The app lays a nation's or province's label anew to fit its land, and a lake's name anew on its lake, as large as fits.",
   "changes": "Only the names and their labels change: the land, the borders and the trade stay as they are. Typing in a row is one step of Undo.",
   "since": "H003",
   "sig": "3c1dca3ce071",
   "d": {
    "label": "Text"
   }
  },
  "panel.sel.label.text-suggest-a-name": {
   "p": "P1",
   "tip": "Suggest a new name for what the label names",
   "what": "Gives the label a new name and puts it in the box. A nation or province gets one in the style of its people, and a river a river's name. Any other label gets a name for what lies there, in the style of the people there, if any. A label for a coastal feature, such as an island, takes the style of the nearest people, if any, when it stands on water.",
   "changes": "As with typing, the label of a nation, province or river renames it, and the app lays a lake's name anew on its lake. Only the names and their labels change: the land and the trade stay as they are. Presses in a row, with any typing, are one step of Undo.",
   "since": "H003",
   "sig": "dbb945f16183",
   "d": {
    "label": "Text › Suggest a name"
   }
  },
  "panel.sel.landmark.chip.nation": {
   "p": "P2",
   "tip": "Select the nation the landmark stands in, and show it on the map",
   "since": "H004",
   "sig": "c17f736ad375",
   "d": {
    "label": "⚑ {name}"
   }
  },
  "panel.sel.landmark.chip.province": {
   "p": "P2",
   "tip": "Select the province the landmark stands in, and show it on the map",
   "since": "H004",
   "sig": "3556a0005a43",
   "d": {
    "label": "◇ {name}"
   }
  },
  "panel.sel.landmark.delete": {
   "p": "P1",
   "tip": "Delete this landmark from the map",
   "what": "Takes the landmark off the map, with its name.",
   "changes": "Where it was a lair, the places near it grow less dangerous, unless another lair lies near them too. The land, the roads, the borders and the settlements stay as they are. Undo brings it back.",
   "since": "H004",
   "sig": "9f86cec130a1",
   "d": {
    "label": "Delete"
   }
  },
  "panel.sel.landmark.form": {
   "p": "P1",
   "tip": "The form the map draws it in: as where it stands, or as in another place",
   "what": "On Auto the map draws the landmark as it is in the place it stands in, and it follows the land if that changes. Choose another place to draw it as it is there: a lair drawn as on the sea is a sea serpent. The list names each form with its place.",
   "changes": "Only the drawing and the line that names it change: its kind, name, place and the trade stay as they are. Choices in a row are one step of Undo.",
   "good": "A name suggested afterwards fits the form chosen.",
   "see": [
    "panel.sel.landmark.kind"
   ],
   "since": "H004",
   "sig": "308bc1cc364b",
   "d": {
    "label": "Form"
   }
  },
  "panel.sel.landmark.kind": {
   "p": "P1",
   "tip": "What kind of landmark it is, such as a cave, a lair or a tomb",
   "what": "Choose what kind of landmark it is. It keeps its form, and the line above names it anew: a lair in the desert is a sandworm pit, a cave there a rock shelter. Only a lair makes the places near it more dangerous, and two lairs near one place count as one.",
   "changes": "It keeps its name, even where that no longer fits: press the dice beside its name for a new one. Its form, place and size stay as they are too. Choices in a row are one step of Undo.",
   "see": [
    "panel.sel.landmark.form",
    "panel.sel.landmark.name-suggest-a-name"
   ],
   "since": "H004",
   "sig": "362e3afd5023",
   "d": {
    "options": [
     "Cave",
     "Lair",
     "Battlefield",
     "Wreck",
     "Great tree",
     "Monument",
     "Portal",
     "Spring",
     "Rock",
     "Tomb"
    ],
    "label": "Kind"
   }
  },
  "panel.sel.landmark.name": {
   "p": "P1",
   "tip": "The landmark's name: type to change it",
   "what": "Type, and the landmark takes the new name as you type. Empty the box, and its name leaves the map.",
   "changes": "Only its name changes: its kind, its form, its place and the trade stay as they are. Typing in a row is one step of Undo.",
   "see": [
    "panel.sel.landmark.name-suggest-a-name"
   ],
   "since": "H004",
   "sig": "f16d88a05a03",
   "d": {
    "label": "Name"
   }
  },
  "panel.sel.landmark.name-suggest-a-name": {
   "p": "P1",
   "tip": "Give the landmark a new name that fits its kind and its form",
   "what": "Gives the landmark a new name made for its kind and form, in the style of the people there, and puts it in the box. Each press draws another name.",
   "changes": "Only its name changes: its kind, its form, its place and the trade stay as they are. Presses in a row, with any typing, are one step of Undo.",
   "since": "H004",
   "sig": "798c15efe128",
   "d": {
    "label": "Name › Suggest a name"
   }
  },
  "panel.sel.landmark.new-look": {
   "p": "P1",
   "tip": "Draw the landmark again, a little differently",
   "what": "Draws the landmark again, a little differently. Each press draws it anew.",
   "changes": "Only the drawing changes: its kind, form, name and the trade stay as they are. Each press is one step of Undo.",
   "since": "H004",
   "sig": "3b8248685962",
   "d": {
    "label": "🎲 New look"
   }
  },
  "panel.sel.landmark.size": {
   "p": "P1",
   "tip": "How big the map draws the landmark",
   "what": "Drag to draw the landmark smaller or larger, from {min} to {max} times its usual size. The figure beside the slider says how many times.",
   "changes": "Only its size on the map changes: its kind, form, name and the trade stay as they are. Drags in a row are one step of Undo.",
   "since": "H004",
   "sig": "e828502078c0",
   "d": {
    "min": "0.6",
    "max": "2",
    "step": "0.1",
    "label": "Size"
   }
  },
  "panel.sel.nation.abroad": {
   "p": "P1",
   "tip": "How the nation deals with other nations; on Auto, as its people do",
   "what": "Choose how the nation deals with other nations, such as Traders or Raiders, or Auto. On Auto it has a policy of its people, which the list names after Auto.",
   "changes": "The app works out the trade again with the new policy, which also sets how much the nation threatens its neighbours. So their places near its borders may grow more or less dangerous. Its culture, alignment, advancement and names stay as they are. Choices in a row are one step of Undo.",
   "good": "The line below the lists says in words what its two policies mean.",
   "terms": [
    "culture",
    "advancement",
    "policy"
   ],
   "see": [
    "panel.sel.nation.at-home"
   ],
   "since": "H004",
   "sig": "4e3a47b9c14f",
   "d": {
    "options": [
     "Auto",
     "Imperialists",
     "Raiders",
     "Corsairs",
     "Traders",
     "Isolationists",
     "Guardians",
     "Confederates",
     "Zealots",
     "Opportunists",
     "Tributaries"
    ],
    "label": "Abroad"
   }
  },
  "panel.sel.nation.advancement": {
   "p": "P1",
   "tip": "How advanced the nation's people are; on Auto, as its settlements make it",
   "what": "Choose Primitive, Civilized or Advanced, or Auto. On Auto, the outlined button shows what the app finds. The line below says what its settlements count for, and at what count land of its size becomes civilized or advanced. A choice made for a nation with provinces holds in each province that has none chosen for itself.",
   "changes": "The app works out the trade again, and on Auto its policies follow the advancement; another nation's may change too. Its culture, alignment and borders stay as they are, and so do the names already given. Choices in a row are one step of Undo.",
   "terms": [
    "advancement",
    "culture",
    "policy"
   ],
   "since": "H004",
   "sig": "794ecbc32d26",
   "d": {
    "options": [
     "Auto",
     "Primitive",
     "Civilized",
     "Advanced"
    ],
    "label": "Advancement"
   }
  },
  "panel.sel.nation.alignment": {
   "p": "P1",
   "tip": "Whether the nation's people are good, neutral or evil, or Auto",
   "what": "Choose Good, Neutral or Evil, or Auto. On Auto, the outlined button shows the alignment the app finds, and the line below says what decides it, such as its land or its capital province. A choice made for a nation with provinces holds in each province that has none chosen for itself.",
   "changes": "The app works out the trade again, and on Auto its policies follow the alignment; another nation's may change too. Its culture, advancement and borders stay as they are, and so do the names already given. Choices in a row are one step of Undo.",
   "terms": [
    "culture",
    "advancement",
    "policy"
   ],
   "since": "H004",
   "sig": "693747092ae8",
   "d": {
    "options": [
     "Auto",
     "Good",
     "Neutral",
     "Evil"
    ],
    "label": "Alignment"
   }
  },
  "panel.sel.nation.at-home": {
   "p": "P1",
   "tip": "The nation's policy at home; on Auto, one of its people's",
   "what": "Choose how the nation lives at home, such as Agrarian or Mercantile, or Auto. On Auto it has a policy of its people, which the list names after Auto. The first nation of a people on the map has the people's own pair of policies; a later one takes another leaning of theirs.",
   "changes": "The app works out the trade again with the new policy. Its culture, alignment, advancement and names stay as they are. Choices in a row are one step of Undo.",
   "good": "The line below the lists says in words what its two policies mean.",
   "terms": [
    "culture",
    "advancement",
    "policy"
   ],
   "see": [
    "panel.sel.nation.abroad"
   ],
   "since": "H004",
   "sig": "f2572b09bf2d",
   "d": {
    "options": [
     "Auto",
     "Agrarian",
     "Pastoral",
     "Woodland",
     "Delving",
     "Artisan",
     "Mercantile",
     "Militarist",
     "Devout",
     "Seafaring",
     "Courtly",
     "Communal",
     "Learned"
    ],
    "label": "At home"
   }
  },
  "panel.sel.nation.capital": {
   "p": "P1",
   "tip": "The nation's capital; on Auto, its most important settlement",
   "what": "Choose the nation's capital from its settlements, listed from the most important down, each with the name of its stage. Ruins are not in the list. On Auto, its most important settlement is the capital.",
   "changes": "The map writes the capital's name in bold after a star. Its province becomes the capital province: on Auto, the nation's culture follows it, and so may its policies. On Auto, its alignment follows it too, unless the nation's other provinces outweigh it. The app works out the trade again. The borders and the settlements' kinds, stages and names stay as they are. Choices in a row are one step of Undo.",
   "terms": [
    "stage",
    "culture",
    "policy"
   ],
   "since": "H004",
   "sig": "0160e2473155",
   "d": {
    "label": "Capital"
   }
  },
  "panel.sel.nation.chip.province": {
   "p": "P2",
   "tip": "Select this province of the nation, and show it on the map",
   "since": "H004",
   "sig": "3556a0005a43",
   "d": {
    "label": "◇ {name}"
   }
  },
  "panel.sel.nation.culture": {
   "p": "P1",
   "tip": "The nation's culture; on Auto, from its capital province or main landscape",
   "what": "Choose the nation's culture, such as Northern (frost jarls). On Auto, the land of its capital province gives it, or, in a nation without provinces, its main landscape: the list's label says which. The culture sets the style of the names given in the nation and its aptitude for every good, and on Auto its policies.",
   "changes": "The app works out the trade again. Its alignment, advancement and borders stay as they are, and so do the names already given. Another nation's policies may change too: two nations of one people take different leanings. Choices in a row are one step of Undo.",
   "good": "To give its places names in the new style, press {see:panel.sel.nation.rename-its-places}.",
   "terms": [
    "culture",
    "advancement",
    "policy"
   ],
   "see": [
    "panel.sel.nation.fix-the-culture-as-it-is",
    "panel.sel.nation.rename-its-places"
   ],
   "since": "H004",
   "sig": "7b3905069eca",
   "d": {
    "options": [
     "Auto",
     "Heartland (plains folk)",
     "Sylvan (elven woods)",
     "Mountain (dwarven holds)",
     "Northern (frost jarls)",
     "Desert (sand kingdoms)",
     "Jungle (serpent thrones)",
     "Fen folk (marsh barons)",
     "Seafarers (merchant ports)",
     "Holy (blessed lands)",
     "Dark (cursed dominions)",
     "Fire (ashland thrones)",
     "Fungal (mushroom folk)"
    ],
    "label": "Culture — from its main landscape"
   }
  },
  "panel.sel.nation.fix-the-culture-as-it-is": {
   "p": "P1",
   "tip": "Keep the nation's culture as it is, whatever its land or capital does",
   "what": "Tick it, and the nation keeps the culture it has now, whatever becomes of its capital or its land. While it stays ticked, the Culture list greys out and reads fixed as it is. With the culture fixed, {see:panel.sel.nation.rename-its-places} gives its places new names but keeps the nation's own.",
   "changes": "Ticking it changes nothing at once: the culture, the names and the trade stay as they are. Untick it, and the culture follows its land again, or the one chosen in the list. Clicks in a row are one step of Undo.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.sel.nation.culture",
    "panel.sel.nation.rename-its-places"
   ],
   "since": "H004",
   "sig": "337c0b440b66",
   "d": {
    "label": "Fix the culture as it is"
   }
  },
  "panel.sel.nation.its-goods-and-trade": {
   "p": "P2",
   "tip": "Open the Trade tab for this nation: what it makes, needs and trades",
   "since": "H004",
   "sig": "ab0baf7a5e8c",
   "d": {
    "label": "Its goods and trade…"
   }
  },
  "panel.sel.nation.name": {
   "p": "P1",
   "tip": "The nation's name: type to change it",
   "what": "Type, and the nation takes the new name as you type. Its label on the map shows the new name, fitted again into its land.",
   "changes": "Only names change: the borders, the settlements and the trade stay as they are. Typing in a row is one step of Undo.",
   "see": [
    "panel.sel.nation.name-suggest-a-name",
    "panel.sel.nation.rename-its-places"
   ],
   "since": "H004",
   "sig": "f16d88a05a03",
   "d": {
    "label": "Name"
   }
  },
  "panel.sel.nation.name-suggest-a-name": {
   "p": "P1",
   "tip": "Give the nation a new name in the style of its people",
   "what": "Gives the nation a new name in the style of its people, and puts it in the box. Its label on the map shows the new name. Each press draws another name.",
   "changes": "Only names change: the borders, the settlements and the trade stay as they are. Presses in a row, with any typing, are one step of Undo.",
   "since": "H004",
   "sig": "798c15efe128",
   "d": {
    "label": "Name › Suggest a name"
   }
  },
  "panel.sel.nation.rename-its-places": {
   "p": "P1",
   "tip": "New names for the nation's places, in the style of the people there",
   "what": "Gives new names, in the style of the people there, to the nation's provinces, its settlements and its landmarks that have names. The names on the map that lie in it get new ones too, such as those of rivers and forests. Unless you fixed its culture, the nation takes a new name too, in the culture it has now.",
   "changes": "Only names and their labels change: the borders, the land, the settlements' places and kinds, and the trade stay as they are. Each press is one step of Undo.",
   "good": "A landmark without a name stays without one.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.sel.nation.fix-the-culture-as-it-is"
   ],
   "since": "H004",
   "sig": "6d171c949fa6",
   "d": {
    "label": "🎲 Rename its places"
   }
  },
  "panel.sel.province.advancement": {
   "p": "P1",
   "tip": "How advanced the province's people are; on Auto, as its settlements make it",
   "what": "Choose Primitive, Civilized or Advanced, or Auto. On Auto, the outlined button shows what the app finds, and the line below says what decides it: what its own settlements count for, or a choice made for its nation. A province without settlements of its own is as its nation.",
   "changes": "Only the province's people change, and the style of the names given in it follows them. The nation's advancement and the trade stay as they are, and so do the names already given. Choices in a row are one step of Undo.",
   "terms": [
    "advancement"
   ],
   "since": "H004",
   "sig": "794ecbc32d26",
   "d": {
    "options": [
     "Auto",
     "Primitive",
     "Civilized",
     "Advanced"
    ],
    "label": "Advancement"
   }
  },
  "panel.sel.province.alignment": {
   "p": "P1",
   "tip": "Whether the province's people are good, neutral or evil, or Auto",
   "what": "Choose Good, Neutral or Evil, or Auto. On Auto, the outlined button shows the alignment the app finds, and the line below says what decides it: its own land, or a choice made for its nation.",
   "changes": "The style of the names given in the province follows its alignment. In its nation's capital province it weighs most in the nation's alignment on Auto: the nation's policies and the trade may change with it. Its culture, its advancement and the names already given stay as they are. Choices in a row are one step of Undo.",
   "terms": [
    "culture",
    "advancement",
    "policy"
   ],
   "since": "H004",
   "sig": "693747092ae8",
   "d": {
    "options": [
     "Auto",
     "Good",
     "Neutral",
     "Evil"
    ],
    "label": "Alignment"
   }
  },
  "panel.sel.province.chip.nation": {
   "p": "P2",
   "tip": "Select the nation this province belongs to, and show it on the map",
   "since": "H004",
   "sig": "c17f736ad375",
   "d": {
    "label": "⚑ {name}"
   }
  },
  "panel.sel.province.fix-the-culture-as-it-is": {
   "p": "P1",
   "tip": "Keep the province's culture as it is, whatever its nation's becomes",
   "what": "Unticked, a province has its nation's culture. Tick it, and the province keeps the culture it has now, which the label names, whatever becomes of its nation's. With the culture fixed, {see:panel.sel.province.rename-its-places} gives its places new names but keeps the province's own.",
   "changes": "Ticking it changes nothing at once: the names and the trade stay as they are. Untick it, and the province takes its nation's culture again. Clicks in a row are one step of Undo.",
   "good": "Its nation's {see:panel.sel.nation.rename-its-places} still gives it a new name.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.sel.province.rename-its-places"
   ],
   "since": "H004",
   "sig": "92e8d3814c07",
   "d": {
    "label": "Fix the culture as it is — Northern (frost jarls)"
   }
  },
  "panel.sel.province.name": {
   "p": "P1",
   "tip": "The province's name: type to change it",
   "what": "Type, and the province takes the new name as you type. Its label on the map shows the new name, fitted again into its land.",
   "changes": "Only names change: the borders, the settlements and the trade stay as they are. Typing in a row is one step of Undo.",
   "see": [
    "panel.sel.province.name-suggest-a-name",
    "panel.sel.province.rename-its-places"
   ],
   "since": "H004",
   "sig": "f16d88a05a03",
   "d": {
    "label": "Name"
   }
  },
  "panel.sel.province.name-suggest-a-name": {
   "p": "P1",
   "tip": "Give the province a new name in the style of its people",
   "what": "Gives the province a new name in the style of its people, and puts it in the box. Its label on the map shows the new name. Each press draws another name.",
   "changes": "Only names change: the borders, the settlements and the trade stay as they are. Presses in a row, with any typing, are one step of Undo.",
   "since": "H004",
   "sig": "798c15efe128",
   "d": {
    "label": "Name › Suggest a name"
   }
  },
  "panel.sel.province.rename-its-places": {
   "p": "P1",
   "tip": "New names for the province's places, in the style of the people there",
   "what": "Gives new names, in the style of the people there, to the province's settlements and its landmarks that have names. The names on the map that lie in it get new ones too, such as those of rivers and mountains. Unless you fixed its culture, the province takes a new name too, in the culture it has now.",
   "changes": "Only names and their labels change: the borders, the land, the settlements' places and kinds, and the trade stay as they are. Each press is one step of Undo.",
   "good": "A landmark without a name stays without one.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.sel.province.fix-the-culture-as-it-is"
   ],
   "since": "H004",
   "sig": "91143eb68174",
   "d": {
    "label": "🎲 Rename its places"
   }
  },
  "panel.sel.river.delete": {
   "p": "P1",
   "tip": "Delete this river, with its name",
   "what": "Takes the river off the map, with its name.",
   "changes": "The valley it cut stays in the land, and the other rivers, the roads and the settlements stay as they are. The app works out the trade again, as soil by a river is richer. Undo brings the river back with its name.",
   "since": "H003",
   "sig": "9f86cec130a1",
   "d": {
    "label": "Delete"
   }
  },
  "panel.sel.river.name": {
   "p": "P1",
   "tip": "The river's name: type to change it",
   "what": "Type, and the river takes the new name as you type. Where its name lies along the river, the map shows the new name there. Empty the box, and the river has no name, and its name leaves the map.",
   "changes": "Only names change: the river's course, the land and the trade stay as they are. A name typed where the map shows none is not written on the map. Typing in a row is one step of Undo.",
   "good": "To keep the name on the map, select the old name and type over it. To write a typed name on the map, click the river again and press {see:panel.sel.river.write-its-name-on-the-map}.",
   "see": [
    "panel.sel.river.name-suggest-a-name",
    "panel.sel.river.write-its-name-on-the-map"
   ],
   "since": "H003",
   "sig": "f16d88a05a03",
   "d": {
    "label": "Name"
   }
  },
  "panel.sel.river.name-suggest-a-name": {
   "p": "P1",
   "tip": "Give the river a new name in the style of the people it runs through",
   "what": "Gives the river a new name in the style of the people at the middle of its course, and puts it in the box. It writes the name along the river where there is room. Each press draws another name.",
   "changes": "Only names change: the river's course, the land and the trade stay as they are. Presses in a row, with any typing, are one step of Undo.",
   "since": "H003",
   "sig": "798c15efe128",
   "d": {
    "label": "Name › Suggest a name"
   }
  },
  "panel.sel.river.size": {
   "p": "P1",
   "tip": "How wide the river is, from a brook to a raging river",
   "what": "Drag to make the river narrower or wider, from {min} to {max}. The words beside the slider name its size: Brook, Stream, River, Great river or Raging river. Made wider than its valley, it cuts a broader valley a moment after you stop.",
   "changes": "A river made narrower keeps its valley. Its course, its name and the trade stay as they are. One drag, with the valley it cuts, is one step of Undo.",
   "since": "H003",
   "sig": "56b08daf6d21",
   "d": {
    "min": "0.8",
    "max": "14",
    "step": "0.2",
    "label": "Size"
   }
  },
  "panel.sel.river.write-its-name-on-the-map": {
   "p": "P1",
   "tip": "Write the river's name along it on the map, where there is room",
   "what": "Shown when the river has a name that the map does not show. It writes the name along the river, turned and bent as the river runs, clear of other names.",
   "changes": "It only adds a label: the river, its name and the trade stay as they are. Where there is no room for the name, a message says so, and it writes nothing.",
   "good": "The name is then a label of its own: select it to change its size, turn or bend.",
   "since": "H003",
   "sig": "6bb5588aeeff",
   "d": {
    "label": "⌖ Write its name on the map"
   }
  },
  "panel.sel.road.delete": {
   "p": "P1",
   "tip": "Delete this stretch of road",
   "what": "Takes this stretch of road off the map. Roads that meet it stay.",
   "changes": "The settlements at its ends, the land and all names stay as they are. The app works out the trade again without it. Undo brings it back.",
   "since": "H003",
   "sig": "9f86cec130a1",
   "d": {
    "label": "Delete"
   }
  },
  "panel.sel.road.re-route-smartly": {
   "p": "P1",
   "tip": "Lay the road anew between its two ends, by smart routing where it can",
   "what": "Lays the road anew between its two ends, along the way smart routing finds. The new road never runs up or down a cliff; it may tunnel through a mountain or cross water on a bridge. Where the new line runs along other roads, it joins them: the road may grow shorter, split into stretches or go altogether. It lays a sea route anew as a gently wavering line straight between its ends. It does the same with a road where water bars every way.",
   "changes": "The settlements and the land stay as they are, and the app works out the trade again. Where cliffs bar every way, the road stays as it is, and a message says how to open one. Each press is one step of Undo.",
   "see": [
    "panel.tool.road.smart-routing-avoid-mountains-cliffs-and"
   ],
   "since": "H003",
   "sig": "83ad79fa540d",
   "d": {
    "label": "Re-route smartly"
   }
  },
  "panel.sel.road.sea-route-dotted-across-water": {
   "p": "P1",
   "tip": "Make the road a sea route, by ship between the places at its ends",
   "what": "Tick it, and the road becomes a sea route: goods go by ship between the places at its two ends. Untick it, and it becomes a road over land along the same line.",
   "changes": "The line stays where it is, and so do the settlements. The app works out the trade again. Clicks in a row are one step of Undo.",
   "good": "Below it, the sheet says how long the road is and what goes along it each season.",
   "since": "H003",
   "sig": "c65b24667cf1",
   "d": {
    "label": "Sea route (dotted, across water)"
   }
  },
  "panel.sel.road.size": {
   "p": "P1",
   "tip": "How big the road is, from a footpath to a paved merchant route",
   "what": "Drag to choose the road's size, from a footpath at {min} to a paved merchant route at {max}. The map draws each size in its own way, and the words beside the slider name it. The bigger the road, the more cheaply goods travel along it.",
   "changes": "The app works out the trade again. The settlements and the land stay as they are. One drag is one step of Undo.",
   "good": "A sea route has no size: the slider shows only for a road over land.",
   "since": "H003",
   "sig": "9f89425935eb",
   "d": {
    "min": "1",
    "max": "5",
    "step": "1",
    "label": "Size"
   }
  },
  "panel.sel.settlement.architecture": {
   "p": "P1",
   "tip": "The style the map draws its houses in; on Auto, as the land around it suggests",
   "what": "Choose the style the map draws its houses in, such as Northern or Marsh (stilts). On Auto it takes the style of the land around it, which the list names after Auto. A biome there decides first, such as Blessed in blessed land, then the terrain, such as Woodland in a forest.",
   "changes": "Only the drawing changes: its kind, stage, name and the trade stay as they are. Choices in a row are one step of Undo.",
   "good": "On Auto it goes by the land, not by its nation's culture.",
   "terms": [
    "biome",
    "stage",
    "culture"
   ],
   "since": "H004",
   "sig": "30c1ef4c687b",
   "d": {
    "options": [
     "Auto",
     "Temperate",
     "Desert",
     "Northern",
     "Mountain stone",
     "Woodland",
     "Marsh (stilts)",
     "Jungle (stilts & pyramids)",
     "Polar (igloos & snow)",
     "Fungal (mushroom houses)",
     "Blessed (white & gold)",
     "Cursed (dark & crooked)"
    ],
    "label": "Architecture"
   }
  },
  "panel.sel.settlement.chip.nation": {
   "p": "P2",
   "tip": "Select the nation the settlement belongs to, and show it on the map",
   "since": "H004",
   "sig": "c17f736ad375",
   "d": {
    "label": "⚑ {name}"
   }
  },
  "panel.sel.settlement.chip.province": {
   "p": "P2",
   "tip": "Select the province the settlement lies in, and show it on the map",
   "since": "H004",
   "sig": "3556a0005a43",
   "d": {
    "label": "◇ {name}"
   }
  },
  "panel.sel.settlement.delete": {
   "p": "P1",
   "tip": "Delete this settlement from the map",
   "what": "Takes the settlement off the map. The roads that led to it stay, with a loose end where it stood.",
   "changes": "The app works out the trade again. Where it was its nation's capital, the most important settlement left takes its place, and the nation's culture, alignment and policies may change with it. The land and the other settlements' places, kinds and names stay as they are. Undo brings it back.",
   "terms": [
    "culture",
    "policy"
   ],
   "since": "H004",
   "sig": "9f86cec130a1",
   "d": {
    "label": "Delete"
   }
  },
  "panel.sel.settlement.harbour": {
   "p": "P1",
   "tip": "Whether the settlement has a harbour; on Auto, when it stands by the water",
   "what": "On Auto, a village, a town or a city by the water has a harbour, and a fishing harbour always has one. Choose Always, and it has a harbour, whatever its kind; choose Never, and it has none, even as a fishing harbour.",
   "changes": "The app works out the trade again: only a harbour on the water makes it a port. Its kind, stage and name stay as they are. Choices in a row are one step of Undo.",
   "good": "With Always, the map draws a harbour even far from the water, but that is no port.",
   "terms": [
    "stage"
   ],
   "since": "H004",
   "sig": "f18c68a71907",
   "d": {
    "options": [
     "Auto (when on the coast)",
     "Always",
     "Never"
    ],
    "label": "Harbour"
   }
  },
  "panel.sel.settlement.its-buildings-goods-and-trade": {
   "p": "P2",
   "tip": "Open the Trade tab for this settlement: its buildings, goods and trade",
   "since": "H004",
   "sig": "08a455e99142",
   "d": {
    "label": "Its buildings, goods and trade…"
   }
  },
  "panel.sel.settlement.kind": {
   "p": "P1",
   "tip": "What kind of place the settlement is, from a village to ruins",
   "what": "Choose the kind of place it is, such as a town, a mine or a fishing harbour. The kind decides what it makes and needs, and how much it counts for its nation's advancement. The name of its stage beside the slider changes with it.",
   "changes": "The app works out the trade again. Its nation's advancement and policies may change with it, and so may another nation's policies. Its stage, name and place stay as they are. A border too close to it bends around it. Choices in a row are one step of Undo.",
   "good": "Ruins take no part in the trade, and they make the places near them more dangerous.",
   "terms": [
    "stage",
    "advancement",
    "policy"
   ],
   "see": [
    "panel.sel.settlement.stage-of-development"
   ],
   "since": "H004",
   "sig": "f47e7aea6af8",
   "d": {
    "options": [
     "Village",
     "Town",
     "City",
     "Fortress",
     "Farm",
     "Fishing harbour",
     "Temple",
     "Mine",
     "Quarry",
     "Foresters",
     "Tower",
     "Ruins"
    ],
    "label": "Kind"
   }
  },
  "panel.sel.settlement.make-it-the-capital-of": {
   "p": "P1",
   "tip": "Make this settlement the capital of its nation",
   "what": "Makes this settlement its nation's capital in place of the old one, and chooses it in the nation's {see:panel.sel.nation.capital} list. The map writes its name in bold after a star, and its sheet shows ★ Capital. The button shows only for a settlement that is neither its nation's capital nor ruins.",
   "changes": "Its province becomes the capital province: on Auto, the nation's culture follows it, and so may its policies. On Auto, its alignment follows it too, unless the nation's other provinces outweigh it. The app works out the trade again. The settlements' kinds, stages and names stay as they are. Undo puts the old capital back.",
   "terms": [
    "culture",
    "stage",
    "policy"
   ],
   "see": [
    "panel.sel.nation.capital"
   ],
   "since": "H004",
   "sig": "1a5e58caa1d8",
   "d": {
    "label": "★ Make it the capital of {x}"
   }
  },
  "panel.sel.settlement.name": {
   "p": "P1",
   "tip": "The settlement's name: type to change it",
   "what": "Type, and the settlement takes the new name as you type. The map shows the new name beside it.",
   "changes": "Only its name changes: its kind, its place and the trade stay as they are. Typing in a row is one step of Undo.",
   "see": [
    "panel.sel.settlement.name-suggest-a-name",
    "panel.sel.settlement.name-position"
   ],
   "since": "H004",
   "sig": "f16d88a05a03",
   "d": {
    "label": "Name"
   }
  },
  "panel.sel.settlement.name-position": {
   "p": "P1",
   "tip": "Where its name stands on the map: below, above, beside it, or hidden",
   "what": "Choose where its name stands on the map: below it, above it, or to its left or right. Hidden leaves the name off the map, but it keeps its name.",
   "changes": "Only where the name stands changes: the name itself, the trade and the rest of the map stay as they are. Choices in a row are one step of Undo.",
   "since": "H004",
   "sig": "c4ab7f0544f7",
   "d": {
    "options": [
     "Below",
     "Above",
     "Left",
     "Right",
     "Hidden"
    ],
    "label": "Name position"
   }
  },
  "panel.sel.settlement.name-suggest-a-name": {
   "p": "P1",
   "tip": "Give the settlement a new name that fits its kind and its people",
   "what": "Gives the settlement a new name made for its kind, in the style of the people there, and puts it in the box. Each press draws another name.",
   "changes": "Only its name changes: its kind, its place and the trade stay as they are. Presses in a row, with any typing, are one step of Undo.",
   "since": "H004",
   "sig": "798c15efe128",
   "d": {
    "label": "Name › Suggest a name"
   }
  },
  "panel.sel.settlement.new-look": {
   "p": "P1",
   "tip": "Arrange the settlement's houses, boats and fields anew",
   "what": "Draws the settlement again, with its houses, boats and fields arranged anew. Each press draws another arrangement.",
   "changes": "Only the drawing changes: its kind, stage, name and the trade stay as they are. Each press is one step of Undo.",
   "terms": [
    "stage"
   ],
   "since": "H004",
   "sig": "7f577af17615",
   "d": {
    "label": "🎲 New look"
   }
  },
  "panel.sel.settlement.stage-of-development": {
   "p": "P1",
   "tip": "How far the settlement has grown within its kind",
   "what": "Drag to set how far it has grown within its kind, from {min} to {max}. The words beside the slider name the stage, such as Walled town. No building in it stands at a level above its stage.",
   "changes": "The app works out the trade again, and the higher its stage, the more it counts for its nation's advancement. Its nation's advancement and policies may change with it. Its kind, name and place stay as they are. Drags in a row are one step of Undo.",
   "terms": [
    "stage",
    "advancement",
    "policy"
   ],
   "since": "H004",
   "sig": "2078eb38b291",
   "d": {
    "min": "1",
    "max": "5",
    "step": "1",
    "label": "Stage of development"
   }
  },
  "panel.sizes.each-sort-by-itself.landmarks": {
   "p": "P1",
   "tip": "How big the map draws landmarks, against the settlements' size",
   "what": "It draws every landmark bigger or smaller, from {min} to {max} times the size it takes from {see:panel.sizes.each-sort-by-itself.settlements}.",
   "changes": "It changes only how the map looks: the land, the borders and the trade stay as they are. Undo takes back a run of moves in one step.",
   "since": "H003",
   "sig": "b3d9955bc0e7",
   "d": {
    "min": "0.4",
    "max": "2.5",
    "step": "0.1",
    "label": "Landmarks"
   }
  },
  "panel.sizes.each-sort-by-itself.mountains-hills-and-trees": {
   "p": "P1",
   "tip": "How big the map draws mountains, hills and trees, against the size above",
   "what": "It draws mountains, hills and trees bigger or smaller, from {min} to {max} times the size set above. Bigger, they stand further apart, so the map holds fewer of them.",
   "changes": "It changes only how the map looks: the land, the borders, the settlements and the trade stay as they are. Undo takes back a run of moves in one step.",
   "since": "H003",
   "sig": "2ce89066bf3d",
   "d": {
    "min": "0.4",
    "max": "2.5",
    "step": "0.1",
    "label": "Mountains, hills and trees"
   }
  },
  "panel.sizes.each-sort-by-itself.reset-these": {
   "p": "P1",
   "tip": "Put each sort back to its usual size; the size of everything stays",
   "what": "It sets every slider of this section back to its usual size: settlements to theirs, and the others to the size set above.",
   "changes": "{see:panel.sizes.sizes.everything} and {see:panel.sizes.sizes.sizes-follow-the-world-s-size} stay as they are, and so do the land and the places of things. Undo takes it back in one step.",
   "since": "H003",
   "sig": "51a6a51dddb4",
   "d": {
    "label": "Reset these"
   }
  },
  "panel.sizes.each-sort-by-itself.rivers": {
   "p": "P1",
   "tip": "How wide the map draws rivers, against the size above",
   "what": "It draws every river wider or narrower, from {min} to {max} times the width the size above gives it.",
   "changes": "It changes only how the map looks: the courses of the rivers, the land and the trade stay as they are. Undo takes back a run of moves in one step.",
   "since": "H003",
   "sig": "51dbe2163805",
   "d": {
    "min": "0.4",
    "max": "2.5",
    "step": "0.1",
    "label": "Rivers"
   }
  },
  "panel.sizes.each-sort-by-itself.roads": {
   "p": "P1",
   "tip": "How wide the map draws roads, against the size above",
   "what": "It draws every road wider or narrower, from {min} to {max} times the width the size above gives it.",
   "changes": "It changes only how the map looks: the courses of the roads, the land and the trade stay as they are. Undo takes back a run of moves in one step.",
   "since": "H003",
   "sig": "70ead17bae3e",
   "d": {
    "min": "0.4",
    "max": "2.5",
    "step": "0.1",
    "label": "Roads"
   }
  },
  "panel.sizes.each-sort-by-itself.settlements": {
   "p": "P1",
   "tip": "How big the map draws settlements, against the size above",
   "what": "It draws every settlement bigger or smaller, in step with the figure, from {min} to {max}. Landmarks grow and shrink with them.",
   "changes": "Settlements that grow can bend borders round them, and the trade can change. Their places, kinds and names stay as they are. Undo takes back a run of moves in one step.",
   "good": "{see:panel.sizes.each-sort-by-itself.reset-these} sets it back to its usual size.",
   "see": [
    "panel.sizes.each-sort-by-itself.reset-these",
    "panel.sizes.each-sort-by-itself.landmarks"
   ],
   "since": "H003",
   "sig": "13882b9b70dd",
   "d": {
    "min": "0.6",
    "max": "2.5",
    "step": "0.1",
    "label": "Settlements"
   }
  },
  "panel.sizes.sizes.everything": {
   "p": "P1",
   "tip": "How big the map draws everything, from mountains to settlements",
   "what": "It sets how big the map draws everything, from {min} to {max} times its usual size: mountains, hills, trees, settlements, landmarks, rivers and roads. Moving it unticks {see:panel.sizes.sizes.sizes-follow-the-world-s-size}.",
   "changes": "Settlements that grow can bend borders round them, and the trade can change. The land and the places of things stay as they are. Undo takes back a run of moves in one step.",
   "good": "Settlements, landmarks, rivers and roads grow and shrink less than mountains, hills and trees. Bigger, mountains and trees stand further apart, so the map holds fewer of them.",
   "see": [
    "panel.sizes.sizes.sizes-follow-the-world-s-size"
   ],
   "since": "H003",
   "sig": "669f8266e72b",
   "d": {
    "min": "0.5",
    "max": "4",
    "step": "0.1",
    "label": "Everything"
   }
  },
  "panel.sizes.sizes.sizes-follow-the-world-s-size": {
   "p": "P1",
   "tip": "Let the size of the symbols follow the size of the world",
   "what": "Ticked, the symbols follow the world's size: on a small world the map draws mountains, trees and settlements bigger, on a large one smaller. Unticked, they keep the size they have now, whatever the world's size.",
   "changes": "Ticking it can make settlements grow, and borders then bend round them, so the trade can change. The land and the places of things stay as they are. Undo takes it back.",
   "good": "Moving {see:panel.sizes.sizes.everything} unticks it.",
   "see": [
    "panel.sizes.sizes.everything",
    "panel.sizes.world-size.width-km"
   ],
   "since": "H003",
   "sig": "b7de22ef6b92",
   "d": {
    "label": "Sizes follow the world’s size"
   }
  },
  "panel.sizes.world-size.height-km": {
   "p": "P1",
   "tip": "How many kilometres the map is from top to bottom",
   "what": "It sets how far it is from the top of the map to the bottom. {see:panel.sizes.world-size.width-km} follows it, as the map keeps its shape, and so does the scale bar.",
   "changes": "The land, the settlements and their names stay as they are. With {see:panel.sizes.sizes.sizes-follow-the-world-s-size} ticked, the symbols grow on a smaller world and shrink on a larger one. Borders may then bend round settlements that grew, and the trade can change. Undo takes back a run of changes to the size in one step.",
   "good": "Its limits are those of the width, in the map's proportions. A value outside them does nothing.",
   "see": [
    "panel.sizes.world-size.width-km",
    "panel.sizes.sizes.sizes-follow-the-world-s-size"
   ],
   "since": "H003",
   "sig": "5fe6aad3d37c",
   "d": {
    "min": "6.818181818181818",
    "max": "68181.81818181818",
    "step": "any",
    "label": "Height (km)"
   }
  },
  "panel.sizes.world-size.width-km": {
   "p": "P1",
   "tip": "How many kilometres the map is across",
   "what": "It sets how far it is across the map, from {min} to {max} km. {see:panel.sizes.world-size.height-km} follows it, as the map keeps its shape, and so does the scale bar.",
   "changes": "The land, the settlements and their names stay as they are. With {see:panel.sizes.sizes.sizes-follow-the-world-s-size} ticked, the symbols grow on a smaller world and shrink on a larger one. Borders may then bend round settlements that grew, and the trade can change. Undo takes back a run of changes to the size in one step.",
   "good": "A value outside the limits does nothing.",
   "see": [
    "panel.sizes.world-size.height-km",
    "panel.sizes.sizes.sizes-follow-the-world-s-size"
   ],
   "since": "H003",
   "sig": "04fcc146e74b",
   "d": {
    "min": "10",
    "max": "100000",
    "step": "any",
    "label": "Width (km)"
   }
  },
  "panel.tab.sizes": {
   "p": "P2",
   "tip": "Show the world's size and how big the map draws things",
   "since": "H003",
   "sig": "19434413af23",
   "d": {
    "label": "Sizes"
   }
  },
  "panel.tab.tool-and-map": {
   "p": "P2",
   "tip": "Show the tool in hand, your selection, and the map's own settings",
   "since": "H003",
   "sig": "34c48d606d09",
   "d": {
    "label": "Tool & map"
   }
  },
  "panel.tab.trade": {
   "p": "P2",
   "tip": "Show the goods and the trade of your selection, or of the whole map",
   "since": "H003",
   "sig": "c2ced84db9e2",
   "d": {
    "label": "Trade"
   }
  },
  "panel.tool.border.kind": {
   "p": "P1",
   "tip": "Choose whether a new border divides nations or provinces",
   "what": "A realm border divides nations; a province border divides a nation into provinces. A realm border joins only realm borders, while a province border can join either kind.",
   "changes": "It changes only the borders you draw after it. Select a border to change its own kind.",
   "since": "H003",
   "sig": "7574036d46e6",
   "d": {
    "options": [
     "Realm border",
     "Province border"
    ],
    "default": "Realm border",
    "label": "Kind"
   }
  },
  "panel.tool.border.natural-wander": {
   "p": "P1",
   "tip": "How far a new border may stray from your line to follow the land",
   "what": "At {min} a border keeps close to the line you drag. The higher you set it, the further it may stray to follow rivers, ridges and the edges of terrain.",
   "changes": "It changes only the borders you draw after it, and those you lay anew with “Redraw naturally” on a selected border.",
   "since": "H003",
   "sig": "5c2bca178b84",
   "d": {
    "min": "0",
    "max": "100",
    "step": "1",
    "default": "55",
    "label": "Natural wander"
   }
  },
  "panel.tool.city.kind": {
   "p": "P1",
   "tip": "The kind of settlement each click founds; on Auto, one that suits the spot",
   "what": "Choose the kind of settlement each click founds, from a village to ruins. On Auto, the app picks a kind that suits the spot, partly by chance: on the coast, a fishing harbour, a village or a town.",
   "changes": "It changes only what the next clicks found: the settlements already on the map keep their kinds.",
   "good": "On Auto it never founds a city: choose City for one. A settlement's own sheet can change its kind later.",
   "see": [
    "panel.tool.city.stage-of-development"
   ],
   "since": "H004",
   "sig": "1712943c89a0",
   "d": {
    "options": [
     "Auto (fits the terrain)",
     "Village",
     "Town",
     "City",
     "Fortress",
     "Farm",
     "Fishing harbour",
     "Temple",
     "Mine",
     "Quarry",
     "Foresters",
     "Tower",
     "Ruins"
    ],
    "default": "Auto (fits the terrain)",
    "label": "Kind"
   }
  },
  "panel.tool.city.name-automatically": {
   "p": "P1",
   "tip": "Whether a new settlement or landmark gets a name of its own",
   "what": "Ticked, each new settlement or landmark gets a name in the style of the people there. Unticked, a new settlement gets a stand-in name such as New town, and a new landmark gets none.",
   "changes": "It changes only what the next clicks place: the names already on the map stay as they are. The Settlement and Landmark tools share this one setting: what you tick in one holds in the other.",
   "good": "To name one later, select it and press the dice beside its name.",
   "since": "H004",
   "sig": "4d140e1c9672",
   "d": {
    "default": "ticked",
    "label": "Name automatically"
   }
  },
  "panel.tool.city.stage-of-development": {
   "p": "P1",
   "tip": "The stage each new settlement starts at; on Auto, one that suits the spot",
   "what": "Choose the stage, from 1 to 5, that each new settlement starts at. On Auto, the app picks a stage from 1 to 3 by chance, and adds one beside a river and one on the coast, up to 5.",
   "changes": "It changes only what the next clicks found: the settlements already on the map keep their stages.",
   "good": "On Auto, a farm gains nothing for the coast, and a city starts at stage 2 at least.",
   "terms": [
    "stage"
   ],
   "see": [
    "panel.tool.city.kind"
   ],
   "since": "H004",
   "sig": "592025ca2e67",
   "d": {
    "options": [
     "Auto",
     "1",
     "2",
     "3",
     "4",
     "5"
    ],
    "default": "Auto",
    "label": "Stage of development"
   }
  },
  "panel.tool.elev.brush-size": {
   "p": "P1",
   "tip": "How big the brush is",
   "what": "Sets the radius of the brush, from {min} to {max} map units. A ring round the pointer shows it on the map.",
   "changes": "Nothing on the map changes until you paint: it decides only how much each stroke covers.",
   "good": "The [ and ] keys make the brush smaller and larger as you paint. Every brush shares this size.",
   "terms": [
    "map unit"
   ],
   "since": "H002",
   "sig": "30956e4699c1",
   "d": {
    "min": "5",
    "max": "250",
    "step": "1",
    "default": "50",
    "label": "Brush size"
   }
  },
  "panel.tool.elev.choice-raise-lower-level": {
   "p": "P1",
   "tip": "Choose what a stroke does: raise the land, lower it or level it",
   "what": "Raise lifts the land under a stroke, Lower sinks it, and Level brings it to one height. The slider below changes with your choice: how far to raise or lower, or the height to level to.",
   "changes": "It changes only the strokes you paint after it. Land you have shaped stays as it is.",
   "good": "With Raise or Lower, Shift does the opposite while you hold it. With Level, hold Shift and click the map to take the height of the ground there.",
   "since": "H002",
   "sig": "4c6d507f154f",
   "d": {
    "options": [
     "Raise",
     "Lower",
     "Level"
    ],
    "default": "Raise",
    "label": "Raise / Lower / Level"
   }
  },
  "panel.tool.elev.level-to": {
   "p": "P1",
   "tip": "The height a Level stroke brings the land to, in metres",
   "what": "Each stroke brings the land under it to this height, from {min} to {max} metres: higher land comes down and lower land comes up. At the stroke's sloping edge the land goes only part of the way.",
   "changes": "It changes only the strokes you paint after it. Land you have shaped stays as it is.",
   "good": "Hold Shift and click the map to take the height of the ground there, to the nearest {step} metres. Water has no height to take.",
   "since": "H002",
   "sig": "32ce426c2882",
   "d": {
    "min": "0",
    "max": "6000",
    "step": "10",
    "default": "500",
    "label": "Level to"
   }
  },
  "panel.tool.elev.lower-by": {
   "p": "P1",
   "tip": "How far a stroke lowers the land, in metres",
   "what": "Each stroke sinks the land under it by this much, from {min} to {max} metres. Where the stroke slopes away at its edge, it sinks the land less.",
   "changes": "It changes only the strokes you paint after it. Land you have shaped stays as it is.",
   "good": "Land never sinks below the sea: lowered to the sea's level, it stays land. Only the Water brush turns land into water.",
   "since": "H002",
   "sig": "32168cd2e96d",
   "d": {
    "min": "10",
    "max": "2000",
    "step": "10",
    "default": "300",
    "label": "Lower by"
   }
  },
  "panel.tool.elev.natural-edge": {
   "p": "P1",
   "tip": "How irregular the edge of a stroke is",
   "what": "At {min} a stroke has a smooth, round edge. The higher you set it, the more its outline wanders in and out, as a coast or the edge of a forest does.",
   "changes": "It changes only the strokes you paint after it. What you have painted stays as it is.",
   "good": "The map draws the wandering edge when you let go of the mouse. Every brush shares this setting.",
   "since": "H002",
   "sig": "10d4e24487d9",
   "d": {
    "min": "0",
    "max": "100",
    "step": "1",
    "default": "70",
    "label": "Natural edge"
   }
  },
  "panel.tool.elev.natural-heights-for-all-the-land": {
   "p": "P1",
   "tip": "Give all the land natural heights, low at the coast and rising inland",
   "what": "Gives the whole map a natural lie: low at the coasts, rising in broad swells to uplands far inland. The rivers then cut their valleys into the new ground.",
   "changes": "It replaces every height shaped so far, on all the land at once. The coast, the rivers' courses and the settlements stay where they are. Undo brings back the heights you had.",
   "good": "Hills and mountains painted with their own brushes rise above the new ground as before.",
   "since": "H002",
   "sig": "979e95c54858",
   "d": {
    "label": "Natural heights for all the land"
   }
  },
  "panel.tool.elev.raise-by": {
   "p": "P1",
   "tip": "How far a stroke raises the land, in metres",
   "what": "Each stroke lifts the land under it by this much, from {min} to {max} metres. Where the stroke slopes away at its edge, it lifts the land less.",
   "changes": "It changes only the strokes you paint after it. Land you have shaped stays as it is.",
   "good": "Strokes add up: paint over the same place again to raise it further.",
   "since": "H002",
   "sig": "a807a1bde7fe",
   "d": {
    "min": "10",
    "max": "2000",
    "step": "10",
    "default": "300",
    "label": "Raise by"
   }
  },
  "panel.tool.elev.show-the-heights-while-shaping-them": {
   "p": "P1",
   "tip": "Show the heights of the land in colour while you shape them",
   "what": "While the Elevation tool is in hand, a tint shows how high the land lies, from the shore to the peaks, with fine lines of equal height over it. A bar under the tick shows which colour is which height.",
   "changes": "It changes only what you see while you work. The map, its exports and the other tools show no tint.",
   "good": "Point at the land to read its height beside the pointer, ticked or not.",
   "since": "H002",
   "sig": "8edd8bce4ee9",
   "d": {
    "default": "ticked",
    "label": "Show the heights while shaping them"
   }
  },
  "panel.tool.elev.slope": {
   "p": "P1",
   "tip": "How the edge of a stroke meets the land around it",
   "what": "At {min} the stroke slopes away all the way from its middle to its edge: a steady slope. The higher you set it, the narrower the slope at the edge, until the stroke ends in a sheer cliff. The name beside the slider says which you have.",
   "changes": "It changes only the strokes you paint after it. Land you have shaped stays as it is.",
   "good": "The line under the slider says how wide the slope will be, and when it is narrow enough to show as a cliff. Rivers fall over a cliff, and no road climbs it. On the map, a stroke has its full effect inside the inner ring.",
   "since": "H002",
   "sig": "92eb402ea793",
   "d": {
    "min": "0",
    "max": "100",
    "step": "1",
    "default": "40",
    "label": "Slope"
   }
  },
  "panel.tool.label.choice-auto-region-sea": {
   "p": "P1",
   "tip": "Choose what kind of name a click gives, or leave it to Auto",
   "what": "On Auto a click names what lies there, in lettering that suits it, and knows rivers, islands, capes, bays and straits. Region, Sea and Feature set the lettering yourself: Region gives large spaced capitals, Sea italics, and Feature smaller italics. Sea also gives the name of a sea, or of a lake on a lake; the others give a name of the land.",
   "changes": "It changes only the labels you place after it. Select a label to change its own style.",
   "since": "H003",
   "sig": "6d3e94ef1b24",
   "d": {
    "options": [
     "Auto",
     "Region",
     "Sea",
     "Feature"
    ],
    "default": "Auto",
    "label": "Auto / Region / Sea / Feature"
   }
  },
  "panel.tool.land.new-land-lies-at": {
   "p": "P1",
   "tip": "The height above the sea of the land you paint, in metres",
   "what": "Land painted with the Land brush, or with Shift held and the Water brush, lies at this height, from {min} to {max} metres. High enough, it meets the sea in cliffs: the line under the slider says from what height.",
   "changes": "It changes only the land you paint after it. Land already there keeps its height.",
   "good": "The Elevation tool shapes the new land further.",
   "see": [
    "tool.elev"
   ],
   "since": "H003",
   "sig": "dc1236c0b2d6",
   "d": {
    "min": "0",
    "max": "2000",
    "step": "10",
    "default": "20",
    "label": "New land lies at"
   }
  },
  "panel.tool.landmark.kind": {
   "p": "P1",
   "tip": "The kind of landmark each click places; on Auto, one that suits the spot",
   "what": "Choose the kind of landmark each click places, such as a cave, a lair or a tomb. On Auto, the app picks one that suits the spot, partly by chance, and never the same kind twice in a row. Each kind takes the form of the place it stands in: a cave is an ice cave on a glacier and a sea arch on the sea.",
   "changes": "It changes only what the next clicks place: the landmarks already on the map keep their kinds.",
   "good": "Only a lair makes the places near it more dangerous, and two lairs near one place count as one. A landmark's own sheet can change its kind later.",
   "see": [
    "panel.sel.landmark.form"
   ],
   "since": "H004",
   "sig": "cd07d15f2ff4",
   "d": {
    "options": [
     "Auto (fits the place)",
     "Cave",
     "Lair",
     "Battlefield",
     "Wreck",
     "Great tree",
     "Monument",
     "Portal",
     "Spring",
     "Rock",
     "Tomb"
    ],
    "default": "Auto (fits the place)",
    "label": "Kind"
   }
  },
  "panel.tool.range.add-foothills": {
   "p": "P1",
   "tip": "Spread hills around a new mountain range",
   "what": "Ticked, hills spread in patches around a new range, over open land only. Unticked, the range rises with no foothills.",
   "changes": "It changes only the ranges you draw after it. Forests, deserts and the other kinds of terrain around a range keep their kind either way.",
   "since": "H003",
   "sig": "6bbf2a8c4b35",
   "d": {
    "default": "ticked",
    "label": "Add foothills"
   }
  },
  "panel.tool.range.range-width": {
   "p": "P1",
   "tip": "How wide a mountain range you drag will be, in map units",
   "what": "Sets how wide a range you drag will be across its middle, from {min} to {max} map units: it tapers towards its ends. While you drag, a band as wide as this follows your line.",
   "changes": "It changes only the ranges you draw after it. Ranges already there keep their width.",
   "good": "The [ and ] keys make it narrower or wider as you work.",
   "terms": [
    "map unit"
   ],
   "since": "H003",
   "sig": "9ad8f0263c76",
   "d": {
    "min": "30",
    "max": "250",
    "step": "1",
    "default": "90",
    "label": "Range width"
   }
  },
  "panel.tool.riches.how-rich-is-to-be-as": {
   "p": "P1",
   "tip": "Choose the share of the map's own riches that the brush paints towards",
   "what": "Chooses what a stroke paints towards, as a share of what the land had there when the map was new: {options}. It starts at {default}.",
   "changes": "At full strength, the middle of the brush takes that share at once. The share is of what the land had when the map was new, not of what you painted since, so painting again does not compound it. A stroke changes the riches under the brush alone, and the trade with them.",
   "good": "At full strength, None leaves the middle of the brush with none of it, and As the map was made gives the middle back what it had when the map was new. Lower, a click goes part of the way.",
   "see": [
    "panel.tool.riches.strength",
    "panel.tool.riches.paint-or-restore"
   ],
   "since": "H005",
   "sig": "d0a1fac6d6a4",
   "d": {
    "options": [
     "None (0×)",
     "Very poor (0.25×)",
     "Poor (0.5×)",
     "As the map was made (1×)",
     "Rich (1.6×)",
     "Very rich (2.5×)"
    ],
    "default": "Rich (1.6×)",
    "label": "How rich {x} is to be, as a share of what the map was made with there"
   }
  },
  "panel.tool.riches.paint-or-restore": {
   "p": "P1",
   "tip": "Paint new riches, or take back the painting",
   "what": "Paint makes the land under the brush richer or poorer. Restore takes away the painting under the stroke, and the land there has again what it had when the map was new. Hold Shift as you paint, and the stroke restores too.",
   "changes": "Restore hides the list of shares and Strength: it takes all the painting away under the brush, whatever the soft edge. A stroke changes the riches, and the trade with them. The coast, the terrain, the borders, the places and the names stay as they are. Each stroke that changes something is one step, which Undo takes back.",
   "good": "A message says how many cells a stroke painted or restored, and the line under the brush counts those painted on the map.",
   "see": [
    "panel.tool.riches.strength",
    "panel.tool.riches.soft-edge"
   ],
   "since": "H005",
   "sig": "839959c9be6d",
   "d": {
    "options": [
     "Paint",
     "Restore"
    ],
    "default": "Paint",
    "label": "Paint or restore"
   }
  },
  "panel.tool.riches.soft-edge": {
   "p": "P1",
   "tip": "How much the brush fades towards its rim",
   "what": "Sets how the brush fades towards its rim, from {min}% to {max}%. At {min}%, the rim paints as strongly as the middle. The higher it is, the less the brush paints towards its rim: at {max}%, next to nothing at the very rim.",
   "changes": "The middle of the brush paints at its full strength whatever the setting. Restore takes no notice of it. Only the strokes painted after it change.",
   "good": "It starts at {default}%.",
   "see": [
    "panel.tool.riches.strength",
    "panel.tool.riches.brush-size"
   ],
   "since": "H005",
   "sig": "fa4fad3c5fc9",
   "d": {
    "min": "0",
    "max": "100",
    "step": "5",
    "default": "50",
    "label": "Soft edge"
   }
  },
  "panel.tool.riches.strength": {
   "p": "P1",
   "tip": "How far one stroke goes towards the share chosen",
   "what": "Sets how far a stroke goes towards the share chosen, from {min}% to {max}%. At {max}%, one click gives the middle of the brush that share at once. Lower, a click goes part of the way, and a drag further, as it paints over the same land more than once.",
   "changes": "Paint the same land again to go further still. Only the strokes you paint after it change: the painting already there stays as it is.",
   "good": "It starts at {default}%, and shows only in Paint.",
   "see": [
    "panel.tool.riches.soft-edge",
    "panel.tool.riches.paint-or-restore"
   ],
   "since": "H005",
   "sig": "0ef4fbfa36bd",
   "d": {
    "min": "5",
    "max": "100",
    "step": "5",
    "default": "60",
    "label": "Strength"
   }
  },
  "panel.tool.riches.what-the-brush-paints": {
   "p": "P1",
   "tip": "Choose which riches of the land the brush paints",
   "what": "Chooses what a stroke makes richer or poorer: Soil, what a field gives; Woods, what foresters cut; Ore, what a mine digs; Stone, what a quarry cuts. While the tool is in hand, the map shows how rich the chosen one is.",
   "changes": "The note under the brush says where the chosen riches count. Only the strokes you paint after it change: the painting already there stays as it is.",
   "good": "You paint each of the four apart: a stroke of Soil leaves the woods, the ore and the stone as they were.",
   "see": [
    "panel.tool.riches.paint-or-restore",
    "panel.trade.all.on-the-map.the-riches-of-the-land"
   ],
   "since": "H005",
   "sig": "ef26caa243d7",
   "d": {
    "options": [
     "Soil",
     "Woods",
     "Ore",
     "Stone"
    ],
    "default": "Soil",
    "label": "What the brush paints"
   }
  },
  "panel.tool.river.meandering": {
   "p": "P1",
   "tip": "How much a new river winds",
   "what": "At {min} a new river keeps to your line. The higher you set it, the wider it winds, and a large river winds more widely than a small one.",
   "changes": "It changes only the rivers you draw after it.",
   "since": "H003",
   "sig": "d02b958b2401",
   "d": {
    "min": "0",
    "max": "100",
    "step": "1",
    "default": "55",
    "label": "Meandering"
   }
  },
  "panel.tool.river.name-it": {
   "p": "P1",
   "tip": "Give a new river a name",
   "what": "Ticked, a new river takes a name in the style of the people it runs through, written along it where there is room. Unticked, it has none: the Label tool can name it later.",
   "changes": "It changes only the rivers you draw after it. A fork takes no name either way: it goes by the name of its river.",
   "since": "H003",
   "sig": "6312b75bc69f",
   "d": {
    "default": "ticked",
    "label": "Name it"
   }
  },
  "panel.tool.river.size": {
   "p": "P1",
   "tip": "How wide a new river is, from a brook to a raging river",
   "what": "Sets how wide the rivers you draw will be. The name beside the slider says what that is: a brook, a stream, a river, a great river or a raging river.",
   "changes": "It changes only the rivers you draw after it. A river already there keeps its size: select it to change that.",
   "since": "H003",
   "sig": "c2104a444348",
   "d": {
    "min": "0.8",
    "max": "14",
    "step": "0.2",
    "default": "4",
    "label": "Size"
   }
  },
  "panel.tool.road.size": {
   "p": "P1",
   "tip": "How large a new road is, from a footpath to a paved merchant route",
   "what": "Sets the size of the roads you lay. The name beside the slider says what that is: a footpath, a trail, a road, a highway or a paved merchant route. The larger the road, the bolder the map draws it and the further goods go along it, as the Trade tab says.",
   "changes": "It changes only the roads you lay after it, but for one thing: a road laid along a smaller one for a good stretch makes it as large. Select a road to change its own size.",
   "since": "H003",
   "sig": "537a37fe3903",
   "d": {
    "min": "1",
    "max": "5",
    "step": "1",
    "default": "3",
    "label": "Size"
   }
  },
  "panel.tool.road.smart-routing-avoid-mountains-cliffs-and": {
   "p": "P1",
   "tip": "Let a new road find its own way around mountains, cliffs and water",
   "what": "Ticked, a road laid by clicks finds its own way around mountains, cliffs and water. Where going round is a long way, it may cross narrow water on a bridge or tunnel through a thin range. Where it can neither go round a range nor tunnel through it, it climbs over the range. Where wide water parts the two places, it goes by sea. Where cliffs bar every way, it lays no road, and a message says how to open one. Unticked, it runs nearly straight from one place to the other, over water too.",
   "changes": "It changes only the roads you lay after it. A road you drag by hand follows your line either way.",
   "good": "To lay a road already there anew by smart routing, select it and press “Re-route smartly”.",
   "since": "H003",
   "sig": "fc066ae339b2",
   "d": {
    "default": "ticked",
    "label": "Smart routing (avoid mountains, cliffs & water)"
   }
  },
  "panel.trade.all.carriage.how-dear-carriage-is": {
   "p": "P1",
   "tip": "Make carrying goods dearer or cheaper all over the map",
   "what": "Sets how dear it is to carry a load on this map, from {min} to {max} times as usual. The dearer it is, the shorter the way a load goes. The line below says how far an ordinary road carries ore, timber, stone, food and wool.",
   "changes": "The app reckons the trade again, and places may go short of what no longer reaches them. The places, the roads and the land stay as they are. Drags in a row are one step of Undo, and the map keeps the setting when saved.",
   "good": "Its figure reads “as usual” where carriage costs what it does on a new map, and otherwise how many times as dear it is.",
   "see": [
    "panel.trade.all.carriage.how-far-a-load-goes"
   ],
   "since": "H005",
   "sig": "e2ea20660446",
   "d": {
    "min": "0.5",
    "max": "2",
    "step": "0.1",
    "label": "How dear carriage is"
   }
  },
  "panel.trade.all.carriage.how-far-a-load-goes": {
   "p": "P2",
   "tip": "Open it to read how far a load goes by each kind of road and by sea",
   "since": "H005",
   "sig": "b2c04ac522fd",
   "d": {
    "label": "How far a load goes"
   }
  },
  "panel.trade.all.manage-map-let-the-trade-shape.build-where-the-prospect-is-worth": {
   "p": "P1",
   "tip": "Let each nation build up its places that could be bigger than they are",
   "what": "Each nation builds up its places that could be bigger than they are. It grows such a place, and may build out the roads its loads need, or found a camp to supply it. Where it cannot keep a place at its size, it may make the place smaller instead, to a size those roads or that camp can keep. A message says what it built.",
   "changes": "It builds only where nothing stands in the way, or where its nation finds that worth what it costs. Where nothing is worth it, a message says so and nothing changes. The places already there keep their names. One press that builds is one step, which Undo takes back.",
   "good": "Press it again for more, until the message says no prospect is worth what it would cost. Hold the pointer over the button for the whole rule, such as a neighbour that grows to supply a place.",
   "see": [
    "panel.trade.sel.settlement.overview.build-for-its-prospect",
    "panel.trade.all.manage-map-let-the-trade-shape.size-every-place-by-its-land"
   ],
   "since": "H005",
   "sig": "d05a09c90b95",
   "d": {
    "label": "Build where the prospect is worth it"
   }
  },
  "panel.trade.all.manage-map-let-the-trade-shape.found-what-is-wanted": {
   "p": "P1",
   "tip": "Found new places where the trade lacks them, such as farms",
   "what": "Founds new places where the trade lacks them, such as farms where places go hungry and herders where a nation goes short of cloth or wool. It may also grow a place already there, such as a mine. A message says how many places it founded or grew, and each new place has a name of its own.",
   "changes": "It lays no road: {see:panel.trade.all.manage-map-let-the-trade-shape.lay-the-roads-it-asks-for} then lays roads to them. The places already there keep their names, and the roads stay as they are. Where there is nothing to found or grow, a message says so and nothing changes. One press is one step, which Undo takes back.",
   "good": "A new place can trade at once, even before {see:panel.trade.all.manage-map-let-the-trade-shape.lay-the-roads-it-asks-for} gives it a road.",
   "see": [
    "panel.trade.all.manage-map-let-the-trade-shape.lay-the-roads-it-asks-for"
   ],
   "since": "H005",
   "sig": "05347d94d14c",
   "d": {
    "label": "Found what is wanted"
   }
  },
  "panel.trade.all.manage-map-let-the-trade-shape.lay-the-roads-it-asks-for": {
   "p": "P1",
   "tip": "Lay roads between places that would trade but have no road",
   "what": "Lays roads between the places that would trade with each other and have no road, or only a long way round. Where the way lies over water, it may lay a sea route. A message says how many it laid.",
   "changes": "The roads already there keep their courses, and no place changes. Where a new road would run along one already there, it lays only the rest of the way, so one road may show in two pieces. Where every place that trades has its road, a message says so and nothing changes. One press is one step, which Undo takes back.",
   "good": "The trade then goes over the new roads.",
   "see": [
    "panel.trade.all.manage-map-let-the-trade-shape.size-every-road-by-its-trade"
   ],
   "since": "H005",
   "sig": "875d38b88647",
   "d": {
    "label": "Lay the roads it asks for"
   }
  },
  "panel.trade.all.manage-map-let-the-trade-shape.size-every-place-by-its-land": {
   "p": "P1",
   "tip": "Give every place the size its land and its supply can carry",
   "what": "Gives every place the size its land and its supply carry. A place may grow where its land carries more, and shrinks where its food, or the timber and stone it builds with, do not reach it. A tower may grow into a fortress where the danger round it asks for one. A message says how many changed size.",
   "changes": "As it shrinks, a fortress may become a tower. A place that no road reaches does not shrink. It founds no place and takes none away, and the names and the roads stay as they are. Where every place has its size already, a message says so and nothing changes. One press is one step, which Undo takes back.",
   "good": "Press it again for more: one place's new size may change what another can keep. Hold the pointer over the button for the whole rule, with the workshops of towns and the arms of garrisons.",
   "see": [
    "panel.trade.all.manage-map-let-the-trade-shape.build-where-the-prospect-is-worth"
   ],
   "since": "H005",
   "sig": "08ffb824025a",
   "d": {
    "label": "Size every place by its land and supply"
   }
  },
  "panel.trade.all.manage-map-let-the-trade-shape.size-every-road-by-its-trade": {
   "p": "P1",
   "tip": "Give every road the size of the trade that goes over it",
   "what": "Gives every road the size of what it carries, from a footpath where little goes to a paved merchant route where much does. It makes a road bigger or smaller as its loads ask. A message says how many changed size.",
   "changes": "Each road keeps its course, and sea routes keep their size. No place changes, and it neither lays a road nor takes one away. Where every road has the size of its trade, a message says so and nothing changes. One press is one step, which Undo takes back.",
   "good": "Press it again for more: a road's new size may draw loads onto other roads.",
   "see": [
    "panel.trade.all.manage-map-let-the-trade-shape.lay-the-roads-it-asks-for"
   ],
   "since": "H005",
   "sig": "b2e16af3af6f",
   "d": {
    "label": "Size every road by its trade"
   }
  },
  "panel.trade.all.on-the-map.goods-shown-on-the-map": {
   "p": "P1",
   "tip": "Show the trade of all goods, or follow one good over the map",
   "what": "All goods shows the whole trade. Choose one good, and the map follows it alone: its routes in its colour, a dot on each place that makes it, the bigger the more, and a white dot on each that takes it. A red ring marks a place that goes short of it.",
   "changes": "The legend under it changes with the choice. The list holds only the goods this map makes or needs. Only the view changes: the trade, the map and Undo stay as they are.",
   "good": "It shows only while you keep {see:panel.trade.all.on-the-map.show-the-trade-on-the-map} ticked.",
   "see": [
    "panel.trade.all.on-the-map.show-the-trade-on-the-map"
   ],
   "since": "H005",
   "sig": "475fd87b71f2",
   "d": {
    "options": [
     "All goods",
     "Food",
     "Timber",
     "Stone",
     "Ore",
     "Wool",
     "Hides",
     "Iron",
     "Cloth",
     "Tools",
     "Arms",
     "Fine wares",
     "Engines"
    ],
    "label": "Goods shown on the map"
   }
  },
  "panel.trade.all.on-the-map.its-ore-lies-in-lodes-as": {
   "p": "P1",
   "tip": "Let the ore of an older map lie in lodes, thrown by its seed",
   "what": "Shows only on a map made before ore lay in lodes, where the ore lies in broad sweeps. Tick it, and the map's seed throws lodes over it. The app then reckons the trade with the ore of those lodes.",
   "changes": "The box then goes. The places, the roads, the land and the names stay as they are. Ticking it is one step, which Undo takes back, and the map keeps it when saved.",
   "good": "Before you tick it, the foldout {see:panel.trade.all.on-the-map.what-the-riches-of-the-land} says how to deal with the mines that then stand off the lodes.",
   "see": [
    "panel.trade.all.manage-map-let-the-trade-shape.found-what-is-wanted",
    "panel.trade.all.manage-map-let-the-trade-shape.size-every-place-by-its-land"
   ],
   "since": "H005",
   "sig": "f0e1347ceb88",
   "d": {
    "label": "Its ore lies in lodes, as on a new map"
   }
  },
  "panel.trade.all.on-the-map.show-the-trade-on-the-map": {
   "p": "P1",
   "tip": "Draw the trade over the map while the Trade tab is open",
   "what": "While the Trade tab is open, the map shows its trade. It draws a road the heavier, the more its loads are worth, and a sea route the same. It rings red a place bigger than what reaches it can keep.",
   "changes": "The legend under the box says what each mark means, and {see:panel.trade.all.on-the-map.goods-shown-on-the-map} shows below it. Untick it, and the map shows no trade. Only the view changes: the trade, the map and Undo stay as they are.",
   "good": "A settlement you select adds rings of its own: blue round the places it has goods from, gold round those it sends goods to.",
   "see": [
    "panel.trade.all.on-the-map.goods-shown-on-the-map",
    "panel.trade.all.on-the-map.when-a-place-is-ringed-red"
   ],
   "since": "H005",
   "sig": "0f1a27925536",
   "d": {
    "label": "Show the trade on the map"
   }
  },
  "panel.trade.all.on-the-map.the-riches-of-the-land": {
   "p": "P1",
   "tip": "Colour the map by its fertility or by its ore richness",
   "what": "Fertility washes the land green: the greener, the more a field gives there. Ore richness colours where ore can be dug: the stronger the colour, the richer. Hide shows neither.",
   "changes": "A line under it says how to read the colours. The wash shows on the Trade tab, with or without the trade. Only the view changes: the trade, the map and Undo stay as they are.",
   "good": "Painting with the Riches tool changes what this view shows.",
   "terms": [
    "fertility",
    "ore richness"
   ],
   "see": [
    "panel.tool.riches.what-the-brush-paints",
    "panel.trade.all.on-the-map.what-the-riches-of-the-land"
   ],
   "since": "H005",
   "sig": "4275e816ee53",
   "d": {
    "options": [
     "Hide",
     "Fertility",
     "Ore richness"
    ],
    "label": "The riches of the land"
   }
  },
  "panel.trade.all.on-the-map.what-the-riches-of-the-land": {
   "p": "P2",
   "tip": "Open it to read what the riches of the land change, and when they are chosen",
   "since": "H005",
   "sig": "82dae825812d",
   "d": {
    "label": "What the riches of the land change"
   }
  },
  "panel.trade.all.on-the-map.when-a-place-is-ringed-red": {
   "p": "P2",
   "tip": "Open it to read when the map rings a place red",
   "since": "H005",
   "sig": "50dacb9c0458",
   "d": {
    "label": "When a place is ringed red"
   }
  },
  "panel.trade.all.the-trade.how-the-trade-works": {
   "p": "P2",
   "tip": "Open it to read how places win, make, need and trade their goods",
   "since": "H005",
   "sig": "de6a6a2285ad",
   "d": {
    "label": "How the trade works"
   }
  },
  "panel.trade.all.the-trade.manage-map-let-the-trade-shape": {
   "p": "P2",
   "tip": "Open it for the five buttons that let the trade reshape the map",
   "since": "H005",
   "sig": "8fe64e4e760d",
   "d": {
    "label": "Manage map: let the trade shape it"
   }
  },
  "panel.trade.all.the-trade.the-goods-of-this-map-in": {
   "p": "P2",
   "tip": "Open it for what the whole map makes, needs and carries in a season",
   "since": "H005",
   "sig": "b2f0855f16c6",
   "d": {
    "label": "The goods of this map, in figures"
   }
  },
  "panel.trade.sel.nation.chip.nation": {
   "p": "P2",
   "tip": "Select this nation, and show it on the map",
   "since": "H005",
   "sig": "a21deae100e2",
   "d": {
    "label": "⚑ {name}"
   }
  },
  "panel.trade.sel.nation.its-people-and-their-ways": {
   "p": "P2",
   "tip": "Show or hide its people: their ways, their aptitude and their dealings with neighbours",
   "since": "H005",
   "sig": "ddfd16f590fd",
   "d": {
    "label": "Its people and their ways"
   }
  },
  "panel.trade.sel.road.make-it-a": {
   "p": "P1",
   "tip": "Give the road the size that suits what goes over it",
   "what": "Gives the road the size that suits what goes over it. Where it carries goods, the line above says which size would do. A road that carries nothing suits a footpath.",
   "changes": "Its heading then names the new size, and the map draws the road at that size. The trade may change, at the places it joins and further off. The places, the land and the names do not change.",
   "good": "One press is one step, which Undo takes back. What goes over the road may change with its size, so the button may then name another size. It is missing on a sea route, and where the road's size already suits what goes over it.",
   "see": [
    "panel.sel.road.size",
    "panel.trade.all.manage-map-let-the-trade-shape.size-every-road-by-its-trade"
   ],
   "since": "H005",
   "sig": "65a515dc83c1",
   "d": {
    "label": "Make it a {x}"
   }
  },
  "panel.trade.sel.settlement.buildings.add-a-building": {
   "p": "P1",
   "tip": "Choose a building to put on the place's list",
   "what": "Lists what this kind of place may have at its stage that is not on its list yet. Choose one, and it goes on the list.",
   "changes": "A message then says the place has it on its list. Its card shows; where it does not stand, a line names it and says why. Fields take the place of pasture, and pasture of fields. The trade may change, but the map and other places' own settings do not.",
   "good": "The menu offers a land building only where some of that land lies within its reach, and a shipyard only at a harbour. A small place's fine crafts come as woodwork, at level 1. Each choice is one step of Undo.",
   "terms": [
    "stage"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.pull-down",
    "panel.trade.sel.settlement.buildings.let-it-build-for-itself"
   ],
   "since": "H004",
   "sig": "53ac495e5791",
   "d": {
    "label": "Add a building"
   }
  },
  "panel.trade.sel.settlement.buildings.as-asked": {
   "p": "P1",
   "tip": "Leave its size to the place and its trade again",
   "what": "Leaves the building's size to the place again. A workshop, such as looms or a smithy, is then as big as the trade asks, and no bigger; a land building works the land of the place's stage.",
   "changes": "Every entry of that kind on the list becomes one left to the place, so whatever you set for it goes too, such as the specialty of fine crafts. Its card then offers size it myself again. The trade of the place, and of the places around it, may change. The map and other places' own settings do not change.",
   "good": "A small place's fine crafts keep their specialty, sized by hand, so there the chip is grey and does nothing. One press is one step of Undo.",
   "terms": [
    "stage",
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.size-it-myself"
   ],
   "since": "H004",
   "sig": "a8d2c441199c",
   "d": {
    "label": "as asked"
   }
  },
  "panel.trade.sel.settlement.buildings.as-its-land-suits": {
   "p": "P1",
   "tip": "Let the farm plough or keep herds as its land suits",
   "what": "Forgets whether you set the farm to plough or to keep herds. It then ploughs or keeps herds as its land suits.",
   "changes": "Its land building and its chips change to match. The trade of the farm, and of the places around it, may change. The map and other places' own settings do not change.",
   "good": "It shows on a farm that builds for itself with a setting to plough or to keep herds. A new map sets some of its farms to keep herds. One press is one step of Undo.",
   "terms": [
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.keep-herds-instead",
    "panel.trade.sel.settlement.buildings.plough-instead"
   ],
   "since": "H004",
   "sig": "27ceae2e3f19",
   "d": {
    "label": "as its land suits"
   }
  },
  "panel.trade.sel.settlement.buildings.clear-what-is-not-in-use": {
   "p": "P1",
   "tip": "Take off the list what this place may not have",
   "what": "Takes off the list every building that the line Not in use above names. That line says why each one may not stand here.",
   "changes": "That line and this button then go. The trade stays as it was, as those buildings stood unused. The map and other places' own settings do not change.",
   "good": "Until you clear them, they stay on the list, and stand again when the place may have them. One press is one step of Undo.",
   "see": [
    "panel.trade.sel.settlement.buildings.woodwork",
    "panel.trade.sel.settlement.buildings.scriptorium"
   ],
   "since": "H004",
   "sig": "0302680714f7",
   "d": {
    "label": "Clear what is not in use"
   }
  },
  "panel.trade.sel.settlement.buildings.details": {
   "p": "P2",
   "tip": "Show or hide this building's figures, its level, how it stands and how it looks",
   "since": "H005",
   "sig": "a90668b49f90",
   "d": {
    "label": "Details: {building}"
   }
  },
  "panel.trade.sel.settlement.buildings.fewer": {
   "p": "P1",
   "tip": "Pull one of this building down, or take a level off a guild",
   "name": "One fewer",
   "what": "Pulls one of this building down. On a guild it takes one level off, and at level 1 pulls the guild down.",
   "changes": "With the last one pulled down, it goes off the list, and its card goes. The trade may change, but the map and other places' own settings do not.",
   "good": "It is grey and does nothing on the last of what the place must have, such as a farm's only fields. One press is one step of Undo.",
   "see": [
    "panel.trade.sel.settlement.buildings.more",
    "panel.trade.sel.settlement.buildings.pull-down"
   ],
   "since": "H004",
   "sig": "f99ed164ade7",
   "d": {
    "label": "−"
   }
  },
  "panel.trade.sel.settlement.buildings.grow-dye-plants": {
   "p": "P1",
   "tip": "Grow dye plants on these fields instead of grain",
   "what": "These fields grow dye plants instead of grain. They then give dye, and no grain or food.",
   "changes": "Its card says how much dye they win, and the chip becomes grow grain, which sets them back. The trade of the place, and of the places around it, changes too. The map and other places' own settings do not change.",
   "good": "It shows on the fields of a list set by hand. One press is one step of Undo.",
   "terms": [
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.set-its-buildings-by-hand"
   ],
   "since": "H004",
   "sig": "2c17af7fec86",
   "d": {
    "label": "grow dye plants"
   }
  },
  "panel.trade.sel.settlement.buildings.how-it-lives": {
   "p": "P2",
   "tip": "Show or hide how its households live: their water, food and fuel",
   "since": "H005",
   "sig": "fa21a074521a",
   "d": {
    "label": "How it lives"
   }
  },
  "panel.trade.sel.settlement.buildings.it-keeps-to-itself-it-works": {
   "p": "P1",
   "tip": "Tick it, and the place works no land and makes nothing",
   "what": "Tick it, and the place works no land and makes nothing, so it sends nothing to other places. Its people stay, and still want food and goods from other places.",
   "changes": "The heading then says it keeps to itself. Its workshops go, and its land buildings go or stand idle. Take the tick off, and it builds as before: a farm keeps its plough or its herds, and a list by hand counts again. The trade of the places around it changes too, but the map and other places' own settings do not.",
   "good": "While the tick is on, the buttons that set its buildings by hand are missing. Each tick is one step of Undo.",
   "see": [
    "panel.trade.sel.settlement.buildings.set-its-buildings-by-hand"
   ],
   "since": "H004",
   "sig": "5ee3eb0ef078",
   "d": {
    "label": "It keeps to itself: it works no land and makes nothing"
   }
  },
  "panel.trade.sel.settlement.buildings.jewellery": {
   "p": "P1",
   "tip": "Give these fine crafts jewellery as their specialty",
   "what": "Gives these fine crafts jewellery as their specialty: they set the gems an ore yard sorts out of ore, with a little iron. Jewellery counts as fine wares.",
   "changes": "Their card then says how much jewellery they could make. Where nothing asks for it, they stand idle, and the card says so. If their size lay with the trade, they become one of the level shown, sized by hand from then on. The trade of the place, and of the places around it, changes too. The map and other places' own settings do not change.",
   "good": "The card keeps the other specialties, to choose again. One press is one step of Undo.",
   "see": [
    "panel.trade.sel.settlement.buildings.pottery",
    "panel.trade.sel.settlement.buildings.woodwork",
    "panel.trade.sel.settlement.buildings.scriptorium"
   ],
   "since": "H004",
   "sig": "10f8d72db174",
   "d": {
    "label": "jewellery"
   }
  },
  "panel.trade.sel.settlement.buildings.keep-herds-instead": {
   "p": "P1",
   "tip": "Make the farm keep herds, whatever its soil is like",
   "what": "The farm keeps herds, whatever its soil is like. It gives wool and hides, and some food.",
   "changes": "Pasture takes the place of its fields, and it gives less food. The chips then offer {see:panel.trade.sel.settlement.buildings.plough-instead} and {see:panel.trade.sel.settlement.buildings.as-its-land-suits}. The trade of the places around it changes too, but the map and other places' own settings do not.",
   "good": "It shows on a farm that builds for itself and ploughs. Set by hand, a farm changes its ground with {see:panel.trade.sel.settlement.buildings.add-a-building} instead. One press is one step of Undo.",
   "terms": [
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.plough-instead",
    "panel.trade.sel.settlement.buildings.as-its-land-suits"
   ],
   "since": "H004",
   "sig": "efc648256dc1",
   "d": {
    "label": "keep herds instead"
   }
  },
  "panel.trade.sel.settlement.buildings.let-it-build-for-itself": {
   "p": "P1",
   "tip": "Let the place build again what its land and its trade ask of it",
   "what": "Forgets your list, and the place builds again what its land and its trade ask of it. On a place set to one kind of work on an older map, it forgets that setting instead.",
   "changes": "The heading then says built by itself, and the chips of the list go. A farm then ploughs or keeps herds as its land suits, whatever its setting was before. The trade of the place, and of the places around it, may change. The map and other places' own settings do not change.",
   "good": "One press is one step, which Undo takes back. {see:panel.trade.sel.settlement.buildings.set-its-buildings-by-hand} then makes a new list of what it builds.",
   "terms": [
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.set-its-buildings-by-hand",
    "panel.trade.sel.settlement.buildings.as-its-land-suits"
   ],
   "since": "H004",
   "sig": "f79229c93d42",
   "d": {
    "label": "Let it build for itself"
   }
  },
  "panel.trade.sel.settlement.buildings.level-down": {
   "p": "P1",
   "tip": "Pull one down and build one a level lower in its place",
   "name": "A level down",
   "what": "Pulls one of this building down and builds one a level lower in its place. A land building then works the land a place of the stage below reaches.",
   "changes": "Its card then shows the new level, and the name of a building of that level. One the place had planned for itself becomes one of your own, kept at that level. The trade may change, but the map and other places' own settings do not.",
   "good": "It is grey and does nothing at level 1, as there is no lower level. One press is one step of Undo.",
   "terms": [
    "stage"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.level-up"
   ],
   "since": "H004",
   "sig": "a8819e1a3594",
   "d": {
    "label": "▼"
   }
  },
  "panel.trade.sel.settlement.buildings.level-up": {
   "p": "P1",
   "tip": "Pull one down and build one a level higher in its place",
   "name": "A level up",
   "what": "Pulls one of this building down and builds one a level higher in its place. A land building then works the land a place of the next stage reaches.",
   "changes": "Its card then shows the new level, and the name of a building of that level. One the place had planned for itself becomes one of your own, kept at that level. The trade may change, but the map and other places' own settings do not.",
   "good": "It is grey and does nothing where no higher level may stand: above its place's stage, or above its kind's cap. One press is one step of Undo.",
   "terms": [
    "stage",
    "cap"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.level-down"
   ],
   "since": "H004",
   "sig": "24fc5f16bbd5",
   "d": {
    "label": "▲"
   }
  },
  "panel.trade.sel.settlement.buildings.more": {
   "p": "P1",
   "tip": "Build one more of this building, or add a level to a guild",
   "name": "One more",
   "what": "Builds one more of this building, at the same level. On a guild it adds one level, so the place may keep one more kind of craft.",
   "changes": "The card then counts them, as ×2. Where a land building already works all the land within its reach, one more wins nothing more. The trade may change, but the map and other places' own settings do not.",
   "good": "It is grey and does nothing on a guild with the most levels its place's stage allows. One press is one step of Undo.",
   "terms": [
    "stage"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.fewer",
    "panel.trade.sel.settlement.buildings.level-up"
   ],
   "since": "H004",
   "sig": "c438fd7f2847",
   "d": {
    "label": "+"
   }
  },
  "panel.trade.sel.settlement.buildings.not-built-and-why": {
   "p": "P2",
   "tip": "Show or hide what the place does not build, and why not",
   "since": "H005",
   "sig": "57abe8dfb216",
   "d": {
    "label": "Not built, and why"
   }
  },
  "panel.trade.sel.settlement.buildings.plough-instead": {
   "p": "P1",
   "tip": "Make the farm plough, whatever its soil is like",
   "what": "The farm ploughs, whatever its soil is like. It grows food on fields, and gives no wool or hides.",
   "changes": "Its pasture gives way to fields. The chips then offer {see:panel.trade.sel.settlement.buildings.keep-herds-instead} and {see:panel.trade.sel.settlement.buildings.as-its-land-suits}. The trade of the places around it changes too, but the map and other places' own settings do not.",
   "good": "It shows on a farm that builds for itself and keeps herds. One press is one step of Undo.",
   "terms": [
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.keep-herds-instead",
    "panel.trade.sel.settlement.buildings.as-its-land-suits"
   ],
   "since": "H004",
   "sig": "90f8d78762e0",
   "d": {
    "label": "plough instead"
   }
  },
  "panel.trade.sel.settlement.buildings.pottery": {
   "p": "P1",
   "tip": "Give these fine crafts pottery as their specialty",
   "what": "Gives these fine crafts pottery as their specialty: they shape and fire raw stone into wares. Pottery counts as fine wares.",
   "changes": "Their card then says how much pottery they could make. Where they make some, it says how much, and of how much stone. Where nothing asks for it, they stand idle, and the card says so. If their size lay with the trade, they become one of the level shown, sized by hand from then on. The trade of the place, and of the places around it, changes too. The map and other places' own settings do not change.",
   "good": "The card keeps the other specialties, to choose again. One press is one step of Undo.",
   "see": [
    "panel.trade.sel.settlement.buildings.woodwork",
    "panel.trade.sel.settlement.buildings.scriptorium",
    "panel.trade.sel.settlement.buildings.jewellery"
   ],
   "since": "H004",
   "sig": "f2005c16b38f",
   "d": {
    "label": "pottery"
   }
  },
  "panel.trade.sel.settlement.buildings.pull-down": {
   "p": "P1",
   "tip": "Take this building off the place's list",
   "what": "Takes this building off the place's list, and the place pulls it down. On a building on your list but not built, it takes it off the list.",
   "changes": "Its card goes. The trade may change, but the map and other places' own settings do not.",
   "good": "A building the place must have has no such chip, such as a farm's only fields. One press is one step of Undo.",
   "terms": [
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.fewer"
   ],
   "since": "H004",
   "sig": "48621c70a4e8",
   "d": {
    "label": "pull down"
   }
  },
  "panel.trade.sel.settlement.buildings.scriptorium": {
   "p": "P1",
   "tip": "Give these fine crafts a scriptorium as their specialty",
   "what": "Gives these fine crafts a scriptorium as their specialty: they write and bind on parchment, of hides. Their work counts as fine wares.",
   "changes": "Their card then says how many loads of manuscripts they could make. Where they make some, it says how many, and of how many hides. If their size lay with the trade, they become one of the level shown, sized by hand from then on. The trade of the place, and of the places around it, changes too. The map and other places' own settings do not change.",
   "good": "A small place's workshops with no specialty are not in use. The scriptorium chip under the line Not in use gives them this one, at level 1. They then stand if the place may keep one more kind of craft; if not, the line says so.",
   "terms": [
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.woodwork",
    "panel.trade.sel.settlement.buildings.pottery",
    "panel.trade.sel.settlement.buildings.clear-what-is-not-in-use"
   ],
   "since": "H004",
   "sig": "92f3c3f75099",
   "d": {
    "label": "scriptorium"
   }
  },
  "panel.trade.sel.settlement.buildings.set-its-buildings-by-hand": {
   "p": "P1",
   "tip": "Keep the buildings it has now as your own list, to change by hand",
   "what": "Keeps the buildings the place has now, and makes its land buildings and workshops a list of your own. Then you can add to it, take from it and size each building yourself.",
   "changes": "The heading over its buildings then says set by hand. The cards of its land buildings and workshops gain chips in their Details. {see:panel.trade.sel.settlement.buildings.add-a-building} and {see:panel.trade.sel.settlement.buildings.let-it-build-for-itself} take this button's place. Most places keep their trade as it was. On a few, mostly cities and towns, the trade sizes some workshops anew at once, and at times the charcoal pits that feed them. The map and other places' own settings do not change.",
   "good": "One press is one step, which Undo takes back. The button is missing while the place keeps to itself, or while an older map set it to one kind of work.",
   "terms": [
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.let-it-build-for-itself",
    "panel.trade.sel.settlement.buildings.add-a-building",
    "panel.trade.sel.settlement.buildings.it-keeps-to-itself-it-works"
   ],
   "since": "H004",
   "sig": "9d25c295b990",
   "d": {
    "label": "Set its buildings by hand"
   }
  },
  "panel.trade.sel.settlement.buildings.size-it-myself": {
   "p": "P1",
   "tip": "Fix its size as it stands now, to change it by hand",
   "what": "Fixes the building's size as it stands now, so that you can change it from there. On a building that stands, the trade stays as it was.",
   "changes": "Its card then offers +, −, ▲, ▼ and as asked. A land building becomes one of the level of the place's stage, or several lower ones where its kind builds none so high. On a building on your list but not built, it builds one of level 1, asked for or not. The map and other places' own settings do not change.",
   "good": "One press is one step of Undo.",
   "terms": [
    "stage"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.as-asked",
    "panel.trade.sel.settlement.buildings.more",
    "panel.trade.sel.settlement.buildings.level-up"
   ],
   "since": "H004",
   "sig": "2771e99f399d",
   "d": {
    "label": "size it myself"
   }
  },
  "panel.trade.sel.settlement.buildings.what-its-kind-of-place-may": {
   "p": "P2",
   "tip": "Show or hide what its kind of place must have, may have and never has",
   "since": "H005",
   "sig": "34949edf210d",
   "d": {
    "label": "What its kind of place may build"
   }
  },
  "panel.trade.sel.settlement.buildings.woodwork": {
   "p": "P1",
   "tip": "Give these fine crafts woodwork as their specialty",
   "what": "Gives these fine crafts woodwork as their specialty: they carve, turn and join boards, and timber where boards fall short. Woodwork counts as fine wares.",
   "changes": "Their card then says how much woodwork they could make. Where they make some, it says how much, and of what. Where nothing asks for it, they stand idle, and the card says so. If their size lay with the trade, they become one of the level shown, sized by hand from then on. The trade of the place, and of the places around it, changes too. The map and other places' own settings do not change.",
   "good": "A small place's workshops with no specialty are not in use. The woodwork chip under the line Not in use gives them this one, at level 1. They then stand if the place may keep one more kind of craft; if not, the line says so.",
   "terms": [
    "chip"
   ],
   "see": [
    "panel.trade.sel.settlement.buildings.scriptorium",
    "panel.trade.sel.settlement.buildings.pottery",
    "panel.trade.sel.settlement.buildings.clear-what-is-not-in-use"
   ],
   "since": "H004",
   "sig": "1022e37458d2",
   "d": {
    "label": "woodwork"
   }
  },
  "panel.trade.sel.settlement.chains.chip.goto-buildings": {
   "p": "P2",
   "tip": "Show this building among its buildings, its details open",
   "since": "H005",
   "sig": "e219b33d4ac7",
   "d": {
    "label": "{building}"
   }
  },
  "panel.trade.sel.settlement.crumb": {
   "p": "P2",
   "tip": "Select the nation or province it lies in, and show it on the map",
   "since": "H005",
   "sig": "997022466d2b",
   "d": {
    "label": "{name}"
   }
  },
  "panel.trade.sel.settlement.ledger.exact-figures-a-season": {
   "p": "P2",
   "tip": "Show or hide the exact figures of a season, good by good",
   "since": "H005",
   "sig": "efafd57eda14",
   "d": {
    "label": "Exact figures, a season"
   }
  },
  "panel.trade.sel.settlement.overview.build-for-its-prospect": {
   "p": "P1",
   "tip": "Give the place the size it can keep, and build what that takes",
   "what": "Gives the place the size its prospect names: the size it can keep. It also builds what that takes. That size may be bigger or smaller than it is now, or the same: where the line begins To stay, it builds only what keeps it so.",
   "changes": "The place takes that size at once, and a message names it. A tower may become a fortress, as the line above names it. It builds out the roads that the line above names. The trade changes with it. It founds no place and lays no road anew.",
   "good": "It shows only where nothing stands in the way of the prospect, or where it is worth what it costs to its nation. One press is one step, which Undo takes back.",
   "since": "H004",
   "sig": "9f5d09d73fae",
   "d": {
    "label": "Build for its prospect"
   }
  },
  "panel.trade.sel.settlement.overview.chip.from": {
   "p": "P2",
   "tip": "Select a place it has goods from, and show it on the map",
   "since": "H005",
   "sig": "4685f78f2d8d",
   "d": {
    "label": "← {name}"
   }
  },
  "panel.trade.sel.settlement.overview.chip.to": {
   "p": "P2",
   "tip": "Select a place it sends goods to, and show it on the map",
   "since": "H005",
   "sig": "d88f1e064a16",
   "d": {
    "label": "→ {name}"
   }
  },
  "panel.trade.sel.settlement.overview.found-for-it": {
   "p": "P1",
   "tip": "Found a farm, foresters or a quarry near it, linked to it by trail or road",
   "what": "Founds a farm, foresters or a quarry near the place, for what it lacks. It lays a trail to it, or a road where a trail would not carry enough, and none where a road already runs there. The place then takes the size it can keep.",
   "changes": "A message names the new place, and the map shows it and any trail or road laid to it. It may also build out roads, grow a place near it, or found a second camp. Sometimes it founds nothing, and a message says why: no land near it would carry one, no trail could reach it, or the place or another would still go short. It also founds nothing where the new place would not bring twice what it and its roads cost to keep, or would cost more than its nation may spend.",
   "good": "It shows where no road and no neighbour would bring the place the food, timber or stone it lacks. The line above says why, such as the nearest that makes it lying too far, or having none to spare. One press that founds a place is one step, which Undo takes back.",
   "see": [
    "panel.trade.sel.settlement.overview.build-for-its-prospect"
   ],
   "since": "H004",
   "sig": "8b6ec3d487a2",
   "d": {
    "label": "Found {x} for it"
   }
  },
  "panel.trade.sel.settlement.overview.link.buildings": {
   "p": "P2",
   "tip": "Show all its buildings, in the Buildings view",
   "since": "H005",
   "sig": "15ff74c6239a",
   "d": {
    "label": "all buildings"
   }
  },
  "panel.trade.sel.settlement.overview.link.chains": {
   "p": "P2",
   "tip": "Show the chain of making behind what it goes short of",
   "since": "H005",
   "sig": "9ead89041740",
   "d": {
    "label": "follow its chain"
   }
  },
  "panel.trade.sel.settlement.overview.reserves-an-ideal": {
   "p": "P2",
   "tip": "Show or hide the reserves its people would like: an ideal, not a stock",
   "terms": [
    "reserves"
   ],
   "since": "H005",
   "sig": "7f06b0a22273",
   "d": {
    "label": "Reserves: an ideal"
   }
  },
  "panel.trade.sel.settlement.paint-its": {
   "p": "P1",
   "tip": "Take the Riches brush to this place's land, to paint its soil or ore",
   "what": "Puts the {see:tool.riches} brush in your hand, set to paint what the button names: soil where the place farms or keeps herds, else ore. The side panel turns to its {see:panel.tab.tool-and-map} tab, and the map moves until the place is in the middle, at the same zoom.",
   "changes": "The place stays selected. Nothing on the map changes until you paint: only the tool, the brush's settings and the view do. The press is no step of Undo.",
   "good": "It shows on a settlement that farms, keeps herds or mines.",
   "see": [
    "tool.riches",
    "panel.tool.riches.what-the-brush-paints",
    "panel.trade.sel.settlement.take-away-its-own-figure"
   ],
   "since": "H005",
   "sig": "db3e2993dc41",
   "d": {
    "label": "Paint its {x}"
   }
  },
  "panel.trade.sel.settlement.routes.each-good-and-whom-it-trades": {
   "p": "P2",
   "tip": "Show or hide each good: what it makes and needs, and whom it trades it with",
   "since": "H005",
   "sig": "fd1bfbdd791d",
   "d": {
    "label": "Each good, and whom it trades with"
   }
  },
  "panel.trade.sel.settlement.settlement-report": {
   "p": "P1",
   "tip": "Open Export with a report of this settlement alone",
   "what": "Opens {see:btnExport} at the Politics and economy report, with this settlement alone ticked in its list. It leaves out every other place, every nation and province and every landmark. From there, export it as a page or as a PDF.",
   "changes": "Nothing on the map changes, and nor does the trade. It ticks Settlements among the kinds of entry. The report's other choices stay as you last set them, such as how much it says.",
   "good": "Until you tick them again, a report you export later leaves out what this one left out. {see:dlg.export.report.all} ticks every entry again.",
   "see": [
    "btnExport",
    "dlg.export.report.all"
   ],
   "since": "H005",
   "sig": "8704fe4ec031",
   "d": {
    "label": "Settlement report"
   }
  },
  "panel.trade.sel.settlement.take-away-its-own-figure": {
   "p": "P1",
   "tip": "Take away the richness an older map set by hand for this place",
   "what": "Takes away the figure an older map set by hand for how rich this place's soil or ore is. Its land then counts as the land has it, painted or not, and the line above says so.",
   "changes": "What the place wins of its land changes, and so may the trade of other places. The map and the place's other settings do not change.",
   "good": "One press is one step, which Undo takes back, figure and all. The button shows only where an older map set such a figure: a new map sets none.",
   "see": [
    "tool.riches"
   ],
   "since": "H005",
   "sig": "935972db2e98",
   "d": {
    "label": "Take away its own figure"
   }
  },
  "skipPanel": {
   "p": "P2",
   "tip": "Skip the tool bar and go straight to the side panel",
   "since": "H003",
   "sig": "3be7f020d35f",
   "d": {
    "label": "Skip to the side panel"
   }
  },
  "tileCustom": {
   "p": "P1",
   "tip": "Type the finished poster's width in cm; its height follows the map's shape",
   "what": "Shows when you choose Custom width… in {see:tileSize}. The poster is this many cm wide, with the whole map in it, and as tall as the map's shape makes it. The line under the settings shows how many sheets it needs.",
   "changes": "It changes the poster's size, and with it how many sheets it needs. Nothing on the map changes.",
   "good": "It takes {min} to {max} cm. Mapster takes a width outside them as the nearer of the two, and an empty box or 0 as {default} cm.",
   "see": [
    "tileSize"
   ],
   "since": "H006",
   "sig": "4ac4d5a391d9",
   "d": {
    "min": "20",
    "max": "400",
    "default": "100",
    "label": "Poster width (cm)"
   }
  },
  "tileDpi": {
   "p": "P1",
   "tip": "Choose how sharp each sheet prints: more dots per inch, a larger file",
   "what": "Each sheet's part of the map goes into the PDF as a picture, with this many pixels to each inch (2.54 cm) of paper. The more, the sharper it prints and the larger the file.",
   "changes": "It changes the sheets' sharpness and the file's size: the number of sheets, the poster's size and the guide page stay as they are. Nothing on the map changes.",
   "good": "150 dpi makes the smallest file, and 300 dpi the sharpest print.",
   "terms": [
    "dpi"
   ],
   "see": [
    "tileGuide"
   ],
   "since": "H006",
   "sig": "18cf6f16c078",
   "d": {
    "options": [
     "150 dpi",
     "200 dpi",
     "300 dpi"
    ],
    "default": "200 dpi",
    "label": "Print quality"
   }
  },
  "tileGuide": {
   "p": "P1",
   "tip": "Begin the poster's PDF with a page that shows how the sheets fit together",
   "what": "The PDF then begins with a guide page: the whole map, with each sheet's part framed in red and named by its row's letter and its column's number, A1 at the top left. Under its title it says how many sheets there are, across and down, and the poster's size. It gives the steps: print at 100%, trim, lay out and glue.",
   "changes": "It adds the PDF's first page, and the line says “+ guide page” while it is ticked. Untick it, and the PDF holds the sheets alone. The sheets, the poster and the map do not change.",
   "good": "Each sheet's caption also gives its name, its row and its column, so you can lay the sheets out without the guide.",
   "see": [
    "tileOverlap"
   ],
   "since": "H006",
   "sig": "9771895080c7",
   "d": {
    "default": "ticked",
    "label": "Include an assembly guide page"
   }
  },
  "tileOverlap": {
   "p": "P1",
   "tip": "Set how far each sheet overlaps the next, to glue the poster together",
   "what": "Each sheet repeats a strip this wide of its neighbour's picture. A dashed line marks where to trim, and small ticks mark where the next sheet's picture begins. Trim along the dashed line, slide the trimmed edge over its neighbour until the picture lines up, and glue or tape it.",
   "changes": "It changes the sheets: the poster stays the same size, and the line shows how many sheets it needs. Nothing on the map changes.",
   "good": "It takes {min} to {max} mm. Mapster takes a larger figure as {max}, and a smaller one or an empty box as {min}. At {min} the sheets meet edge to edge, with no dashed lines or ticks, though their captions and the guide page still ask you to trim.",
   "see": [
    "tileSheet",
    "tileGuide"
   ],
   "since": "H006",
   "sig": "4f2225a9ad7e",
   "d": {
    "min": "0",
    "max": "30",
    "default": "10",
    "label": "Glue overlap (mm)"
   }
  },
  "tileSheet": {
   "p": "P1",
   "tip": "Choose the paper your printer takes, A4 or US Letter",
   "what": "Every sheet of the poster is a page of this paper, upright or on its side, whichever needs fewer sheets. A border at each edge leaves room for the printer, the ticks and the sheet's caption.",
   "changes": "It changes the sheets: the poster stays the same size, and the line shows how many sheets it needs. Nothing on the map changes.",
   "good": "The format keeps its name Print on A4 sheets whichever paper you choose here. The file's name ends with the paper, such as -A4.pdf or -Letter.pdf.",
   "see": [
    "tileSize"
   ],
   "since": "H006",
   "sig": "ea96ae7b86a3",
   "d": {
    "options": [
     "A4",
     "US Letter"
    ],
    "default": "A4",
    "label": "Printer paper"
   }
  },
  "tileSize": {
   "p": "P1",
   "tip": "Choose how large the finished poster is, or type its width",
   "what": "The poster is the whole map, fitted inside the size you choose, turned the same way as the map. Custom width… shows {see:tileCustom}. The line under the settings shows how many sheets the poster needs, its size in cm and its scale.",
   "changes": "It changes the poster's size, and with it how many sheets it needs. Nothing on the map changes.",
   "good": "The poster fits inside the paper the list names: one side as long as the paper's, the other shorter unless the map has the paper's shape. The line shows the poster's size.",
   "see": [
    "tileCustom",
    "tileSheet"
   ],
   "since": "H006",
   "sig": "1c14fc5f8e63",
   "d": {
    "options": [
     "A3 (42 × 30 cm)",
     "A2 (59 × 42 cm)",
     "A1 (84 × 59 cm)",
     "A0 (119 × 84 cm)",
     "Custom width…"
    ],
    "default": "A2 (59 × 42 cm)",
    "label": "Finished poster size"
   }
  },
  "tool.ashlands": {
   "p": "P1",
   "tip": "Paint volcanic ashlands over the land",
   "what": "Drag across the land to paint volcanic ashlands where the brush passes; the map draws them, with a natural edge, when you let go. Inside them the land lies under ash, and mountains become volcanoes; the side panel shows how each kind of terrain looks there, and sets the brush's size and how irregular its edge is.",
   "changes": "The biome changes where you paint, and with it the look of the land and what the land gives; the terrain beneath keeps its kind, and only land takes them. Ashlands pull their people towards evil, half as hard as cursed land, unless you have chosen Good, Neutral or Evil for them under Alignment. They also make the places near them more dangerous. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the heights, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the biome away instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "biome",
    "culture"
   ],
   "see": [
    "panel.tool.ashlands.brush-size",
    "panel.tool.ashlands.natural-edge"
   ],
   "since": "H003",
   "sig": "4d43f3fcaa9e",
   "d": {
    "label": "Ashlands"
   }
  },
  "tool.blessed": {
   "p": "P1",
   "tip": "Paint blessed lands over the land",
   "what": "Drag across the land to paint blessed lands where the brush passes; the map draws them, with a natural edge, when you let go. Inside them the terrain blooms and shines; the side panel shows how each kind of terrain looks there, and sets the brush's size and how irregular its edge is.",
   "changes": "The biome changes where you paint, and with it the look of the land and what the land gives; the terrain beneath keeps its kind, and only land takes it. Blessed land turns its people good once it covers enough of their land, as the side panel says, unless you have chosen Good, Neutral or Evil for them under Alignment. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the heights, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the biome away instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "biome",
    "culture"
   ],
   "see": [
    "panel.tool.blessed.brush-size",
    "panel.tool.blessed.natural-edge"
   ],
   "since": "H003",
   "sig": "d091eec7c3a7",
   "d": {
    "label": "Blessed"
   }
  },
  "tool.border": {
   "p": "P1",
   "tip": "Draw a border between nations or provinces",
   "what": "Drag a rough line where the border should run, from coast to coast or from another border. When you let go, it settles into a natural line near yours, following rivers, ridges and the edges of terrain where it can. Under “Kind”, a realm border divides nations and a province border divides a nation into provinces.",
   "changes": "Land the border closes off becomes a territory of its own, with a new name; a nation split in two keeps its name in the part with its capital. The app works out the trade again. The land, the rivers, the roads and the settlements stay where they are: the border bends around a settlement rather than cut through it. Undo takes back the border in one step.",
   "good": "Start or end near another border to join it; an end near the coast or the map's edge runs on to it. A realm border joins only realm borders. Where no border fits your line, a message says why, such as a line too short or one not across land. Press Esc before you let go to cancel the line.",
   "see": [
    "panel.tool.border.kind",
    "panel.tool.border.natural-wander"
   ],
   "since": "H003",
   "sig": "408a0687357d",
   "d": {
    "label": "Border"
   }
  },
  "tool.city": {
   "p": "P1",
   "tip": "Found a settlement on the land where you click",
   "what": "Click the land to found a settlement there. Its kind and stage follow the choices under this heading: on Auto they fit the land around it. With “Name automatically” ticked, it takes a name of its own; without, it takes a stand-in name, such as New village. The tool selects it at once, so that its settings show below.",
   "changes": "The app works out the trade again, and the new settlement takes part in it at once, unless it is ruins: ruins take no part, but make the places near them more dangerous. Where its nation's capital is on Auto, it becomes the capital if it is the most important settlement there. Its nation's advancement and policies can change with it, and so can another nation's policies. A border that runs through the spot bends around it. The tool lays no road to it. The land does not change, and the other settlements keep their places, kinds, stages and names. Undo takes it back in one step.",
   "good": "A click in the water founds nothing: a message asks for land. The Road tool lays its roads. “Name automatically” is one setting with the Landmark tool's: what you tick here holds there too.",
   "terms": [
    "stage",
    "advancement",
    "policy"
   ],
   "see": [
    "panel.tool.city.kind",
    "panel.tool.city.stage-of-development",
    "panel.tool.city.name-automatically"
   ],
   "since": "H003",
   "sig": "516312eff60f",
   "d": {
    "label": "Settlement"
   }
  },
  "tool.cursed": {
   "p": "P1",
   "tip": "Paint cursed lands over the land",
   "what": "Drag across the land to paint cursed lands where the brush passes; the map draws them, with a natural edge, when you let go. Inside them the terrain withers and dies; the side panel shows how each kind of terrain looks there, and sets the brush's size and how irregular its edge is.",
   "changes": "The biome changes where you paint, and with it the look of the land and what the land gives; the terrain beneath keeps its kind, and only land takes it. Cursed land turns its people evil once it covers enough of their land, as the side panel says, unless you have chosen Good, Neutral or Evil for them under Alignment. It also makes the places near it more dangerous. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the heights, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the biome away instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "biome",
    "culture"
   ],
   "see": [
    "panel.tool.cursed.brush-size",
    "panel.tool.cursed.natural-edge"
   ],
   "since": "H003",
   "sig": "2d2beed60975",
   "d": {
    "label": "Cursed"
   }
  },
  "tool.desert": {
   "p": "P1",
   "tip": "Paint desert dunes on the land",
   "what": "Drag across the land to paint desert dunes where the brush passes; the map draws them, with a natural edge, when you let go. The side panel shows how they look, and sets the brush's size and how irregular its edge is.",
   "changes": "Desert takes the place of whatever terrain was there; where hills or mountains stood, the land no longer rises above the ground. Only land takes it. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the ground's height, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the terrain back to open land instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.tool.desert.brush-size",
    "panel.tool.desert.natural-edge"
   ],
   "since": "H003",
   "sig": "2e8c54f87aaf",
   "d": {
    "label": "Desert"
   }
  },
  "tool.elev": {
   "p": "P1",
   "tip": "Raise, lower or level the land where you paint",
   "what": "Paint on the land: each stroke raises it, lowers it or levels it to one height, as the choice under this heading says. Hold Shift while you paint to lower where you would raise, or to raise where you would lower.",
   "changes": "The heights change where you paint. Rivers keep running downhill and cut through land raised in their way. A road laid by smart routing finds its way round a new cliff; one drawn by hand stays as drawn. The coast does not move, and no settlement moves.",
   "good": "The pointer shows how high the land lies under it. Tick “Show the heights while shaping them” to see all the heights in colour.",
   "see": [
    "panel.tool.elev.show-the-heights-while-shaping-them"
   ],
   "since": "H002",
   "sig": "0d30616b7b85",
   "d": {
    "label": "Elevation"
   }
  },
  "tool.forest": {
   "p": "P1",
   "tip": "Paint broadleaf forest on the land",
   "what": "Drag across the land to paint broadleaf forest where the brush passes; the map draws it, with a natural edge, when you let go. The side panel shows how it looks, and sets the brush's size and how irregular its edge is.",
   "changes": "Forest takes the place of whatever terrain was there; where hills or mountains stood, the land no longer rises above the ground. Only land takes it. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the ground's height, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the terrain back to open land instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.tool.forest.brush-size",
    "panel.tool.forest.natural-edge"
   ],
   "since": "H003",
   "sig": "52b4496c6e7e",
   "d": {
    "label": "Forest"
   }
  },
  "tool.glacier": {
   "p": "P1",
   "tip": "Paint a glacier biome over the land",
   "what": "Drag across the land to paint a glacier biome where the brush passes; the map draws it, with a natural edge, when you let go. Inside it ice and snow cover the terrain; the side panel shows how each kind of terrain looks there, and sets the brush's size and how irregular its edge is.",
   "changes": "The biome changes where you paint, and with it the look of the land and what the land gives; the terrain beneath keeps its kind, and only land takes it. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the heights, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the biome away instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "biome",
    "culture"
   ],
   "see": [
    "panel.tool.glacier.brush-size",
    "panel.tool.glacier.natural-edge"
   ],
   "since": "H003",
   "sig": "95105d842c04",
   "d": {
    "label": "Glacier"
   }
  },
  "tool.hills": {
   "p": "P1",
   "tip": "Paint rolling hills on the land",
   "what": "Drag across the land to paint rolling hills where the brush passes; the map draws them, with a natural edge, when you let go. The side panel shows how they look, and sets the brush's size and how irregular its edge is.",
   "changes": "Hills take the place of whatever terrain was there, and the land rises gently above the ground. Only land takes them. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the ground's height, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the terrain back to open land instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.tool.hills.brush-size",
    "panel.tool.hills.natural-edge"
   ],
   "since": "H003",
   "sig": "b016673c484c",
   "d": {
    "label": "Hills"
   }
  },
  "tool.jungle": {
   "p": "P1",
   "tip": "Paint a jungle biome over the land",
   "what": "Drag across the land to paint a jungle biome where the brush passes; the map draws it, with a natural edge, when you let go. Inside it the terrain turns tropical; the side panel shows how each kind of terrain looks there, and sets the brush's size and how irregular its edge is.",
   "changes": "The biome changes where you paint, and with it the look of the land and what the land gives; the terrain beneath keeps its kind, and only land takes it. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the heights, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the biome away instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "biome",
    "culture"
   ],
   "see": [
    "panel.tool.jungle.brush-size",
    "panel.tool.jungle.natural-edge"
   ],
   "since": "H003",
   "sig": "e9a26be770f8",
   "d": {
    "label": "Jungle"
   }
  },
  "tool.label": {
   "p": "P1",
   "tip": "Name what lies at a spot: a sea, an island, a river and more",
   "what": "Click what you want to name. On Auto a click names what lies there, such as the sea, a lake, a river, an island, a forest or mountains. The name settles on or beside what it names, clear of other names where it can. The tool selects it, or the river, at once, so that you can change it below.",
   "changes": "The tool adds a label with a new name. A river's name runs along the river where it fits, and the river keeps it. Nothing else on the map changes, and the trade does not. Undo takes a new label back in one step.",
   "good": "A river that bears its name already gets no second one: the click selects its name. A name does not fit along every river, such as one that runs nearly straight up and down the map or one too short for it. Such a river keeps the name all the same, and a message says that it cannot lie along the river.",
   "see": [
    "panel.tool.label.choice-auto-region-sea"
   ],
   "since": "H003",
   "sig": "9464c85697bd",
   "d": {
    "label": "Label"
   }
  },
  "tool.land": {
   "p": "P1",
   "tip": "Paint new land into the sea or a lake",
   "what": "Drag across the water to paint new land where the brush passes, with a natural coastline. The map draws the new coast when you let go. The side panel sets the brush's size, how irregular the coast is, and how high the new land lies.",
   "changes": "The coast changes where you paint, and the app works out the trade again. New land lies at the height set under “New land lies at”. It joins the nation it touches; a small island joins the nearest nation across the water, and a large one becomes a nation of its own. Land that joins two nations' land where no border parts them makes them one: the smaller nation and its name go. Land already there keeps its height and terrain. No settlement, road or river moves, and none takes a new name. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to paint water instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "see": [
    "panel.tool.land.new-land-lies-at",
    "panel.tool.land.brush-size",
    "panel.tool.land.natural-edge"
   ],
   "since": "H003",
   "sig": "4e6cc2508a5f",
   "d": {
    "label": "Land"
   }
  },
  "tool.landmark": {
   "p": "P1",
   "tip": "Place a landmark anywhere on the map",
   "what": "Click anywhere, on land or on water, to place a landmark there. On Auto its kind suits the spot. It takes the form of the place it stands in, and with “Name automatically” ticked it gets a name. The tool selects it at once, so that its settings show below.",
   "changes": "The tool adds only the landmark: the land, the borders, the roads and the settlements do not change. A lair makes the places near it more dangerous. A tower or fortress near it is then supplied sooner, so the trade may change there; other landmarks leave the trade as it is. Undo takes it back in one step.",
   "good": "On Auto, no two landmarks in a row are of the same kind. “Name automatically” is one setting with the Settlement tool's: what you tick here holds there too.",
   "see": [
    "panel.tool.landmark.kind",
    "panel.tool.landmark.name-automatically"
   ],
   "since": "H003",
   "sig": "29fe46f3a901",
   "d": {
    "label": "Landmark"
   }
  },
  "tool.mountains": {
   "p": "P1",
   "tip": "Paint mountains on the land",
   "what": "Drag across the land to paint mountains where the brush passes; the map draws them, with a natural edge, when you let go. The side panel shows how they look, and sets the brush's size and how irregular its edge is.",
   "changes": "Mountains take the place of whatever terrain was there, and the land rises above the ground, highest towards the middle of an area. Only land takes them. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the ground's height, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the terrain back to open land instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.tool.mountains.brush-size",
    "panel.tool.mountains.natural-edge"
   ],
   "since": "H003",
   "sig": "f8e6c2cc767b",
   "d": {
    "label": "Mountains"
   }
  },
  "tool.mushrooms": {
   "p": "P1",
   "tip": "Paint a mushroom biome over the land",
   "what": "Drag across the land to paint a mushroom biome where the brush passes; the map draws it, with a natural edge, when you let go. Inside it the terrain grows fungi; the side panel shows how each kind of terrain looks there, and sets the brush's size and how irregular its edge is.",
   "changes": "The biome changes where you paint, and with it the look of the land and what the land gives; the terrain beneath keeps its kind, and only land takes it. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the heights, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the biome away instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "biome",
    "culture"
   ],
   "see": [
    "panel.tool.mushrooms.brush-size",
    "panel.tool.mushrooms.natural-edge"
   ],
   "since": "H003",
   "sig": "c42e0accb3f5",
   "d": {
    "label": "Mushrooms"
   }
  },
  "tool.pan": {
   "p": "P1",
   "tip": "Move around the map by dragging it",
   "what": "Drag the map to move around it, and turn the mouse wheel to zoom in or out at the pointer. With any tool, hold the middle mouse button and drag to move the map. Holding Space and dragging does the same while no button, slider, list, tick box or box you type in has the focus.",
   "changes": "Only the view changes: the map, the trade and Undo stay as they are.",
   "good": "The plus and minus keys zoom in and out with any tool, and the 0 key shows the whole map. These keys work only while no slider, list, tick box or box you type in has the focus: press Esc to leave it first. Right after you use a tool's button or a control of the side panel, it keeps the focus. The next drag with Space held then uses the tool instead of moving the map; the drag after that moves it. Space also types spaces into a box you type in.",
   "since": "H003",
   "sig": "beebe3080c07",
   "d": {
    "label": "Pan"
   }
  },
  "tool.pines": {
   "p": "P1",
   "tip": "Paint pine forest on the land",
   "what": "Drag across the land to paint pine forest where the brush passes; the map draws it, with a natural edge, when you let go. The side panel shows how it looks, and sets the brush's size and how irregular its edge is.",
   "changes": "Pine forest takes the place of whatever terrain was there; where hills or mountains stood, the land no longer rises above the ground. Only land takes it. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the ground's height, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the terrain back to open land instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.tool.pines.brush-size",
    "panel.tool.pines.natural-edge"
   ],
   "since": "H003",
   "sig": "3cb63df96543",
   "d": {
    "label": "Pines"
   }
  },
  "tool.plains": {
   "p": "P1",
   "tip": "Clear the terrain back to open land",
   "what": "Drag across the land to clear the terrain where the brush passes: forests, hills, mountains, deserts and swamps give way to open land. The map draws the change when you let go. The side panel sets the brush's size and how irregular its edge is.",
   "changes": "The terrain changes where you paint; where hills or mountains stood, the land no longer rises above the ground. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. Biomes stay, and so do the coast, the ground's height, the rivers, the roads, the settlements and all names. Undo takes back the whole stroke in one step.",
   "good": "Shift makes no difference to this brush. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "biome",
    "culture"
   ],
   "see": [
    "panel.tool.plains.brush-size",
    "panel.tool.plains.natural-edge"
   ],
   "since": "H003",
   "sig": "23b8b742ede2",
   "d": {
    "label": "Clear"
   }
  },
  "tool.range": {
   "p": "P1",
   "tip": "Raise a mountain range along a line you drag",
   "what": "Drag a line across the land. When you let go, a natural mountain range rises along it, tapering at both ends. With “Add foothills” ticked, hills spread over the open land around it. The side panel sets the range's width and how irregular its edge is.",
   "changes": "The terrain changes: mountains along the line, and foothills when ticked. The land rises above the ground there, and the app works out the trade again. A range can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. Only land takes them: the sea and lakes stay as they are. The coast, the ground's height, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole range in one step.",
   "good": "Press [ or ] to make the range narrower or wider. A click without a drag raises one small patch of mountains. Press Esc before you let go to cancel the line.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.tool.range.range-width",
    "panel.tool.range.add-foothills",
    "panel.tool.range.natural-edge"
   ],
   "since": "H003",
   "sig": "0ad28bf79565",
   "d": {
    "label": "Range"
   }
  },
  "tool.riches": {
   "p": "P1",
   "tip": "Paint how rich the soil, the woods, the ore or the stone are",
   "what": "Drag across the land to paint how rich the soil, the woods, the ore or the stone are where the brush passes, as its section sets. While this tool is in hand, the map shows how rich the chosen one is. Hold Shift as you begin a stroke to restore the riches the map first had.",
   "changes": "Only what the land gives changes, and the app works out the trade again when the stroke ends. Nothing drawn changes: the terrain, the borders and the settlements stay as they are. Each stroke is one step of Undo; a stroke that changes nothing takes none.",
   "good": "A message after each stroke says what it painted or restored, or that nothing changed. This tool has no key of its own.",
   "since": "H003",
   "sig": "cf8687573182",
   "d": {
    "label": "Riches"
   }
  },
  "tool.river": {
   "p": "P1",
   "tip": "Draw a river from its source to its mouth",
   "what": "Drag from where the river rises towards where it ends. When you let go, it runs from your starting point to where you let go, or until it reaches the sea, a lake or another river. Start on a river to draw a fork of it, or in a lake to draw its outflow. The side panel sets its size, how much it meanders and whether it takes a name.",
   "changes": "A river appears. With “Name it” ticked, it takes a name, written along it where there is room; a fork has no name of its own. The river runs downhill all the way: where the land would have it climb, it cuts a valley, and the heights there change. The app works out the trade again. The coast, the terrain, the roads, the settlements and the other names do not change. Undo takes back the river, its name and its valley in one step.",
   "good": "If no river appears, a message says why, such as a line too short or a start too close to the sea. If you begin a line in the sea, the app turns it round, so that the sea becomes its mouth. Press Esc before you let go to cancel the line.",
   "see": [
    "panel.tool.river.size",
    "panel.tool.river.meandering",
    "panel.tool.river.name-it"
   ],
   "since": "H003",
   "sig": "54b2c173046d",
   "d": {
    "label": "River"
   }
  },
  "tool.road": {
   "p": "P1",
   "tip": "Lay a road between settlements",
   "what": "Click a settlement, then another, to lay a road between them; clicking a road or open land starts or ends one there too. With smart routing ticked, it finds its way around mountains, cliffs and water, and goes by sea where wide water parts the two places. Where it can neither go round a range nor tunnel through it, it climbs over the range. Where cliffs bar every way, it lays none, and a message says why. Keep clicking to lay the next stretch from where the last one ended. Drag instead to lay a road by hand along your line.",
   "changes": "Where the new road would run along another, it joins it instead of running beside it. The app works out the trade again, as goods travel by road. The land, the rivers, the settlements and all names do not change. Each stretch is one step of Undo.",
   "good": "Esc, a right-click or a second click at the same spot stops the chain. With smart routing unticked, a road runs nearly straight from one place to the other, over water too, and no message says so.",
   "see": [
    "panel.tool.road.size",
    "panel.tool.road.smart-routing-avoid-mountains-cliffs-and"
   ],
   "since": "H003",
   "sig": "55cf7cff5258",
   "d": {
    "label": "Road"
   }
  },
  "tool.select": {
   "p": "P1",
   "tip": "Select something on the map to see and change its settings",
   "what": "Click a settlement, a landmark, a label, a road, a river or a border to select it: its settings show in the side panel. Click open land to select its province, or its nation where it has none. Drag a settlement, a landmark or a label to move it.",
   "changes": "Selecting changes nothing on the map. A move is one step of Undo. The app lays anew the roads that end at a settlement you move. Smart routing finds a new way for those it laid over land; the app lays the rest nearly straight, such as a road you drew by hand or a sea route. So a road you drew loses its bends. A road you drew by hand from a settlement that already had a road does not follow it: it stays where it is. A border you move it onto bends round it, leaving it on the side where you put it. The app works out the trade again. Delete or Backspace removes what you have selected, but not a nation or a province: those come and go with their borders and the coast.",
   "good": "Esc clears the selection; while a slider, list, tick box or box of the side panel has the focus, the first Esc only leaves it. Delete does nothing while anything in the side panel has the focus.",
   "since": "H003",
   "sig": "b7332a4c8627",
   "d": {
    "label": "Select"
   }
  },
  "tool.swamp": {
   "p": "P1",
   "tip": "Paint marshland on the land",
   "what": "Drag across the land to paint marshland where the brush passes; the map draws it, with a natural edge, when you let go. The side panel shows how it looks, and sets the brush's size and how irregular its edge is.",
   "changes": "Marshland takes the place of whatever terrain was there; where hills or mountains stood, the land no longer rises above the ground. Only land takes it. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the ground's height, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the terrain back to open land instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "culture"
   ],
   "see": [
    "panel.tool.swamp.brush-size",
    "panel.tool.swamp.natural-edge"
   ],
   "since": "H003",
   "sig": "b69de86cdb71",
   "d": {
    "label": "Swamp"
   }
  },
  "tool.tundra": {
   "p": "P1",
   "tip": "Paint a tundra biome over the land",
   "what": "Drag across the land to paint a tundra biome where the brush passes; the map draws it, with a natural edge, when you let go. Inside it the terrain freezes over; the side panel shows how each kind of terrain looks there, and sets the brush's size and how irregular its edge is.",
   "changes": "The biome changes where you paint, and with it the look of the land and what the land gives; the terrain beneath keeps its kind, and only land takes it. The app works out the trade again, and a stroke can change the culture of the people whose land it covers, unless you have chosen or fixed their culture. The coast, the heights, the rivers, the roads, the settlements and all names do not change. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to clear the biome away instead. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke.",
   "terms": [
    "biome",
    "culture"
   ],
   "see": [
    "panel.tool.tundra.brush-size",
    "panel.tool.tundra.natural-edge"
   ],
   "since": "H003",
   "sig": "6f3b672e2b4a",
   "d": {
    "label": "Tundra"
   }
  },
  "tool.water": {
   "p": "P1",
   "tip": "Paint seas, bays and lakes into the land",
   "what": "Drag across the land to turn it into water where the brush passes, with a natural shore. Water that meets the sea becomes sea; water closed in by land is a lake. The map draws the new shore when you let go. The side panel sets the brush's size and how irregular the shore is.",
   "changes": "The coast changes where you paint, and the land the water takes loses its height. Where the water cuts land off, a large piece becomes a nation of its own, with a new name, and a small one joins the nearest nation across the water. The app works out the trade again. No settlement, road or river moves or goes: one the water covers stays where it stands. Undo takes back the whole stroke in one step.",
   "good": "Hold Shift as you begin a stroke to paint land instead, at the height set under “New land lies at”. Press [ or ] to make the brush smaller or larger. Press Esc before you let go to cancel the stroke. Select a settlement left in the water and press Delete to remove it.",
   "see": [
    "panel.tool.water.brush-size",
    "panel.tool.water.natural-edge",
    "panel.tool.water.new-land-lies-at"
   ],
   "since": "H003",
   "sig": "2349b2e1533c",
   "d": {
    "label": "Water"
   }
  },
  "ttab-buildings": {
   "p": "P2",
   "tip": "Show all its buildings, each with pips for its level against its cap",
   "terms": [
    "pips",
    "cap"
   ],
   "since": "H005",
   "sig": "332c7a162d47",
   "d": {
    "label": "Buildings"
   }
  },
  "ttab-chains": {
   "p": "P2",
   "tip": "Show its chains of making, step by step",
   "since": "H005",
   "sig": "df53813126d8",
   "d": {
    "label": "Chains"
   }
  },
  "ttab-ledger": {
   "p": "P2",
   "tip": "Show the exact figures of its season, in a table",
   "since": "H005",
   "sig": "2f12b5d08679",
   "d": {
    "label": "Ledger"
   }
  },
  "ttab-overview": {
   "p": "P2",
   "tip": "Show the season at a glance: gauges, pips, and bars hatched where goods go between places",
   "terms": [
    "gauge",
    "pips",
    "hatched"
   ],
   "since": "H005",
   "sig": "e5fe645ac247",
   "d": {
    "label": "Overview"
   }
  },
  "ttab-routes": {
   "p": "P2",
   "tip": "Show each good: what it makes and needs, whom it sends it to and has it from",
   "since": "H005",
   "sig": "9d42c993c0f4",
   "d": {
    "label": "Routes"
   }
  },
  "zoomFit": {
   "p": "P2",
   "tip": "Fit the whole map in the window",
   "since": "H003",
   "sig": "a5913c5d52e0",
   "d": {
    "label": "Fit"
   }
  },
  "zoomIn": {
   "p": "P1",
   "tip": "Zoom in on the middle of the map's window",
   "name": "Zoom in",
   "what": "It zooms in a step on the middle of the map's window, up to a limit.",
   "changes": "Only the view changes: the map, Undo and the trade stay as they are.",
   "good": "The plus key does the same.",
   "since": "H003",
   "sig": "61755962dfaf",
   "d": {
    "label": "+"
   }
  },
  "zoomOut": {
   "p": "P1",
   "tip": "Zoom out from the middle of the map's window",
   "name": "Zoom out",
   "what": "It zooms out a step from the middle of the map's window, until the map is half as big as when it fits the window.",
   "changes": "Only the view changes: the map, Undo and the trade stay as they are.",
   "good": "The minus key does the same.",
   "since": "H003",
   "sig": "668eab8eba4d",
   "d": {
    "label": "−"
   }
  }
 },
 "alias": {
  "dlg.export.report.entry.landmark": "dlg.export.report.entry.nation",
  "dlg.export.report.entry.province": "dlg.export.report.entry.nation",
  "dlg.export.report.entry.settlement": "dlg.export.report.entry.nation",
  "panel.sel.landmark.name-position": "panel.sel.settlement.name-position",
  "panel.tool.ashlands.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.ashlands.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.blessed.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.blessed.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.cursed.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.cursed.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.desert.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.desert.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.forest.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.forest.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.glacier.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.glacier.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.hills.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.hills.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.jungle.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.jungle.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.land.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.land.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.landmark.name-automatically": "panel.tool.city.name-automatically",
  "panel.tool.mountains.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.mountains.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.mushrooms.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.mushrooms.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.pines.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.pines.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.plains.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.plains.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.range.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.riches.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.swamp.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.swamp.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.tundra.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.tundra.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.water.brush-size": "panel.tool.elev.brush-size",
  "panel.tool.water.natural-edge": "panel.tool.elev.natural-edge",
  "panel.tool.water.new-land-lies-at": "panel.tool.land.new-land-lies-at",
  "panel.trade.sel.nation.each-good-and-whom-it-trades": "panel.trade.sel.settlement.routes.each-good-and-whom-it-trades",
  "panel.trade.sel.nation.exact-figures-a-season": "panel.trade.sel.settlement.ledger.exact-figures-a-season",
  "panel.trade.sel.none.exact-figures-a-season": "panel.trade.sel.settlement.ledger.exact-figures-a-season",
  "panel.trade.sel.province.chip.nation": "panel.trade.sel.nation.chip.nation",
  "panel.trade.sel.province.each-good-and-whom-it-trades": "panel.trade.sel.settlement.routes.each-good-and-whom-it-trades",
  "panel.trade.sel.province.exact-figures-a-season": "panel.trade.sel.settlement.ledger.exact-figures-a-season",
  "panel.trade.sel.province.its-people-and-their-ways": "panel.trade.sel.nation.its-people-and-their-ways",
  "panel.trade.sel.road.exact-figures-a-season": "panel.trade.sel.settlement.ledger.exact-figures-a-season",
  "panel.trade.sel.settlement.routes.chip.from": "panel.trade.sel.settlement.overview.chip.from",
  "panel.trade.sel.settlement.routes.chip.to": "panel.trade.sel.settlement.overview.chip.to"
 },
 "labels": {
  "btnExport": "Export",
  "btnImport": "Import",
  "btnNew": "New",
  "btnRedo": "Redo (Ctrl+Y)",
  "btnSave": "Save",
  "btnUndo": "Undo (Ctrl+Z)",
  "dlg.export.report.all": "Choose all",
  "dlg.export.report.cards-or-table": "Buildings",
  "dlg.export.report.cat.kind": "Kind and stage",
  "dlg.export.report.cat.landmark": "Landmarks: kind and surroundings",
  "dlg.export.report.export-as": "Export as",
  "dlg.export.report.head-pictures": "Head pictures",
  "dlg.export.report.new-pages": "Start a new page for",
  "dlg.export.report.omit-all": "Completely omit excluded entities",
  "dlg.export.report.print-length": "Print length",
  "dlg.export.report.symbols": "Symbols of buildings and chains",
  "dlg.export.report.totals": "Totals",
  "expCancel": "Cancel",
  "expDpi": "Print quality",
  "expFmt": "PNG image / PDF document / Print on A4 sheets / World file / Politics and economy report",
  "expGo": "Export",
  "expMargin": "Margin (mm)",
  "expOrient": "Orientation",
  "expPaper": "Paper",
  "expPresets": "1920 / 3840 (4K) / 6000 / 8000",
  "expW": "Width in pixels",
  "impCancel": "Cancel",
  "impGo": "Import",
  "newCancel": "Cancel",
  "newCreate": "Create map",
  "newDice": "Seed › Random seed",
  "newEarth": "Riches of the earth (ore, stone)",
  "newKmH": "Height (km)",
  "newKmW": "Width (km)",
  "newPlenty": "Abundance of the land (soil, forest)",
  "newPopulate": "Add settlements, roads & names",
  "newSeed": "Seed",
  "newSize": "Map size",
  "packExample": "Save the example pack (.zip)",
  "packFolder": "Import a pack folder",
  "packRemove": "Remove the pack",
  "packZip": "Import a pack (.zip)",
  "panel.map.compass-position": "Compass position",
  "panel.map.scale-bar": "Scale bar",
  "panel.map.scale-bar-position": "Scale bar position",
  "panel.map.tidy-names": "⌖ Tidy names",
  "panel.map.title-suggest-a-name": "Title › Suggest a name",
  "panel.sel.label.soft-glow": "Soft glow",
  "panel.sel.landmark.form": "Form",
  "panel.sel.landmark.kind": "Kind",
  "panel.sel.landmark.name-suggest-a-name": "Name › Suggest a name",
  "panel.sel.nation.abroad": "Abroad",
  "panel.sel.nation.at-home": "At home",
  "panel.sel.nation.capital": "Capital",
  "panel.sel.nation.culture": "Culture — from its main landscape",
  "panel.sel.nation.fix-the-culture-as-it-is": "Fix the culture as it is",
  "panel.sel.nation.name-suggest-a-name": "Name › Suggest a name",
  "panel.sel.nation.rename-its-places": "🎲 Rename its places",
  "panel.sel.province.fix-the-culture-as-it-is": "Fix the culture as it is — Northern (frost jarls)",
  "panel.sel.province.name-suggest-a-name": "Name › Suggest a name",
  "panel.sel.province.rename-its-places": "🎲 Rename its places",
  "panel.sel.river.name-suggest-a-name": "Name › Suggest a name",
  "panel.sel.river.write-its-name-on-the-map": "⌖ Write its name on the map",
  "panel.sel.road.size": "Size",
  "panel.sel.settlement.name-position": "Name position",
  "panel.sel.settlement.name-suggest-a-name": "Name › Suggest a name",
  "panel.sel.settlement.stage-of-development": "Stage of development",
  "panel.sizes.each-sort-by-itself.landmarks": "Landmarks",
  "panel.sizes.each-sort-by-itself.reset-these": "Reset these",
  "panel.sizes.each-sort-by-itself.settlements": "Settlements",
  "panel.sizes.sizes.everything": "Everything",
  "panel.sizes.sizes.sizes-follow-the-world-s-size": "Sizes follow the world’s size",
  "panel.sizes.world-size.height-km": "Height (km)",
  "panel.sizes.world-size.width-km": "Width (km)",
  "panel.tab.tool-and-map": "Tool & map",
  "panel.tool.ashlands.brush-size": "Brush size",
  "panel.tool.ashlands.natural-edge": "Natural edge",
  "panel.tool.blessed.brush-size": "Brush size",
  "panel.tool.blessed.natural-edge": "Natural edge",
  "panel.tool.border.kind": "Kind",
  "panel.tool.border.natural-wander": "Natural wander",
  "panel.tool.city.kind": "Kind",
  "panel.tool.city.name-automatically": "Name automatically",
  "panel.tool.city.stage-of-development": "Stage of development",
  "panel.tool.cursed.brush-size": "Brush size",
  "panel.tool.cursed.natural-edge": "Natural edge",
  "panel.tool.desert.brush-size": "Brush size",
  "panel.tool.desert.natural-edge": "Natural edge",
  "panel.tool.elev.show-the-heights-while-shaping-them": "Show the heights while shaping them",
  "panel.tool.forest.brush-size": "Brush size",
  "panel.tool.forest.natural-edge": "Natural edge",
  "panel.tool.glacier.brush-size": "Brush size",
  "panel.tool.glacier.natural-edge": "Natural edge",
  "panel.tool.hills.brush-size": "Brush size",
  "panel.tool.hills.natural-edge": "Natural edge",
  "panel.tool.jungle.brush-size": "Brush size",
  "panel.tool.jungle.natural-edge": "Natural edge",
  "panel.tool.label.choice-auto-region-sea": "Auto / Region / Sea / Feature",
  "panel.tool.land.brush-size": "Brush size",
  "panel.tool.land.natural-edge": "Natural edge",
  "panel.tool.land.new-land-lies-at": "New land lies at",
  "panel.tool.landmark.kind": "Kind",
  "panel.tool.landmark.name-automatically": "Name automatically",
  "panel.tool.mountains.brush-size": "Brush size",
  "panel.tool.mountains.natural-edge": "Natural edge",
  "panel.tool.mushrooms.brush-size": "Brush size",
  "panel.tool.mushrooms.natural-edge": "Natural edge",
  "panel.tool.pines.brush-size": "Brush size",
  "panel.tool.pines.natural-edge": "Natural edge",
  "panel.tool.plains.brush-size": "Brush size",
  "panel.tool.plains.natural-edge": "Natural edge",
  "panel.tool.range.add-foothills": "Add foothills",
  "panel.tool.range.natural-edge": "Natural edge",
  "panel.tool.range.range-width": "Range width",
  "panel.tool.riches.brush-size": "Brush size",
  "panel.tool.riches.paint-or-restore": "Paint or restore",
  "panel.tool.riches.soft-edge": "Soft edge",
  "panel.tool.riches.strength": "Strength",
  "panel.tool.riches.what-the-brush-paints": "What the brush paints",
  "panel.tool.river.meandering": "Meandering",
  "panel.tool.river.name-it": "Name it",
  "panel.tool.river.size": "Size",
  "panel.tool.road.size": "Size",
  "panel.tool.road.smart-routing-avoid-mountains-cliffs-and": "Smart routing (avoid mountains, cliffs & water)",
  "panel.tool.swamp.brush-size": "Brush size",
  "panel.tool.swamp.natural-edge": "Natural edge",
  "panel.tool.tundra.brush-size": "Brush size",
  "panel.tool.tundra.natural-edge": "Natural edge",
  "panel.tool.water.brush-size": "Brush size",
  "panel.tool.water.natural-edge": "Natural edge",
  "panel.tool.water.new-land-lies-at": "New land lies at",
  "panel.trade.all.carriage.how-far-a-load-goes": "How far a load goes",
  "panel.trade.all.manage-map-let-the-trade-shape.build-where-the-prospect-is-worth": "Build where the prospect is worth it",
  "panel.trade.all.manage-map-let-the-trade-shape.found-what-is-wanted": "Found what is wanted",
  "panel.trade.all.manage-map-let-the-trade-shape.lay-the-roads-it-asks-for": "Lay the roads it asks for",
  "panel.trade.all.manage-map-let-the-trade-shape.size-every-place-by-its-land": "Size every place by its land and supply",
  "panel.trade.all.manage-map-let-the-trade-shape.size-every-road-by-its-trade": "Size every road by its trade",
  "panel.trade.all.on-the-map.goods-shown-on-the-map": "Goods shown on the map",
  "panel.trade.all.on-the-map.show-the-trade-on-the-map": "Show the trade on the map",
  "panel.trade.all.on-the-map.the-riches-of-the-land": "The riches of the land",
  "panel.trade.all.on-the-map.what-the-riches-of-the-land": "What the riches of the land change",
  "panel.trade.all.on-the-map.when-a-place-is-ringed-red": "When a place is ringed red",
  "panel.trade.sel.settlement.buildings.add-a-building": "Add a building",
  "panel.trade.sel.settlement.buildings.as-asked": "as asked",
  "panel.trade.sel.settlement.buildings.as-its-land-suits": "as its land suits",
  "panel.trade.sel.settlement.buildings.clear-what-is-not-in-use": "Clear what is not in use",
  "panel.trade.sel.settlement.buildings.fewer": "−",
  "panel.trade.sel.settlement.buildings.it-keeps-to-itself-it-works": "It keeps to itself: it works no land and makes nothing",
  "panel.trade.sel.settlement.buildings.jewellery": "jewellery",
  "panel.trade.sel.settlement.buildings.keep-herds-instead": "keep herds instead",
  "panel.trade.sel.settlement.buildings.let-it-build-for-itself": "Let it build for itself",
  "panel.trade.sel.settlement.buildings.level-down": "▼",
  "panel.trade.sel.settlement.buildings.level-up": "▲",
  "panel.trade.sel.settlement.buildings.more": "+",
  "panel.trade.sel.settlement.buildings.plough-instead": "plough instead",
  "panel.trade.sel.settlement.buildings.pottery": "pottery",
  "panel.trade.sel.settlement.buildings.pull-down": "pull down",
  "panel.trade.sel.settlement.buildings.scriptorium": "scriptorium",
  "panel.trade.sel.settlement.buildings.set-its-buildings-by-hand": "Set its buildings by hand",
  "panel.trade.sel.settlement.buildings.size-it-myself": "size it myself",
  "panel.trade.sel.settlement.buildings.woodwork": "woodwork",
  "panel.trade.sel.settlement.overview.build-for-its-prospect": "Build for its prospect",
  "panel.trade.sel.settlement.take-away-its-own-figure": "Take away its own figure",
  "tileCustom": "Poster width (cm)",
  "tileGuide": "Include an assembly guide page",
  "tileOverlap": "Glue overlap (mm)",
  "tileSheet": "Printer paper",
  "tileSize": "Finished poster size",
  "tool.elev": "Elevation",
  "tool.riches": "Riches"
 },
 "glossary": {
  "advancement": {
   "say": "How advanced a nation's or a province's people are: primitive, civilized or advanced. On Auto it goes by what its settlements come to, for land of its size."
  },
  "biome": {
   "say": "A kind of land laid over the terrain: jungle, tundra, glacier, mushrooms, blessed land, cursed land or volcanic ashlands. Inside a biome the terrain keeps its kind but looks different. The land there gives more or less to the trade.",
   "forms": [
    "biomes"
   ]
  },
  "cap": {
   "say": "The highest level a kind of building may reach in a settlement of its kind, such as a village or a town. A building stands at most at the lower of its cap and its place's stage.",
   "forms": [
    "caps"
   ]
  },
  "chip": {
   "say": "A small button that sets a building by hand. It stands on the building's card or under the line Not in use, such as +, ▲, pull down or woodwork.",
   "forms": [
    "chips"
   ]
  },
  "culture": {
   "say": "The kind of people a nation is, such as Heartland (plains folk). Its capital province or its main landscape gives it, unless one is chosen for it.",
   "forms": [
    "cultures"
   ]
  },
  "dpi": {
   "say": "Dots per inch, the number of pixels of a picture in each inch (2.54 cm) of paper. The more, the sharper the print and the larger the file.",
   "forms": [
    "dots per inch"
   ]
  },
  "exported box": {
   "say": "The box under the Kept box at the end of a production chain in the graphic report. It holds what the place sent to other places of the goods the chain won or made."
  },
  "fertility": {
   "say": "How much a field gives on the land, as the Trade tab's view Fertility paints it. The graphic report rates a nation's or a province's soil against the whole map. The map's average over all its land is 100."
  },
  "gauge": {
   "say": "A ring in the overview of a settlement in the Trade window. It fills round from the top as far as the place's need is met: green when it has all it needs, red when it goes short. The ring of hands at work fills as far as its hands have work.",
   "forms": [
    "gauges"
   ]
  },
  "hands": {
   "say": "The people of a place, counted as the work they can do: a bigger place of its kind has more. Some are at work in its buildings, the rest without work."
  },
  "hatched": {
   "say": "Drawn with fine slanting lines of ink. In the bars of goods needed and made on the Trade tab, the hatched part is what goes between places: what a place has from others, or what it sends away. For a nation, it is what crosses its borders. The solid part is what stays at home. A part cross-hatched in red is what it goes short of, and a pale part with a dashed rim is what finds no taker."
  },
  "imported box": {
   "say": "The box under the Made box at the start of a production chain in the graphic report. It holds what enters the chain from other places: what its works took that the place brought in. It also holds what the place brought in of the chain's goods for its own needs, marked so."
  },
  "kept box": {
   "say": "The box that closes a production chain in the graphic report, above the Exported box. It holds what stayed in the place of the goods the chain won or made, beyond what the chain worked further. A dotted part found no taker."
  },
  "made box": {
   "say": "The box that opens a production chain in the graphic report. It holds what enters the chain from the place: the goods it won, and what its works took from the place's other chains."
  },
  "map unit": {
   "say": "The map's own measure of length: brushes and the sizes of things use it. The Sizes tab says how many kilometres one map unit is.",
   "forms": [
    "map units"
   ]
  },
  "ore richness": {
   "say": "How much ore the land holds for mines, as the Trade tab's view Ore richness paints it. The graphic report rates a nation's or a province's land against the whole map. The map's average over all its land is 100."
  },
  "pips": {
   "say": "Five small diamonds beside a building or a place in the Trade window. As many as the building's level or the place's stage are solid. The rest show as outlines up to a building's cap, and faint beyond it."
  },
  "policy": {
   "say": "How a nation lives at home, such as Agrarian, and deals with other nations, such as Traders. The At home and Abroad lists of its sheet set them. On Auto it has a pair of its people's.",
   "forms": [
    "policies"
   ]
  },
  "reserves": {
   "say": "The room a people would like its places to have for what they use, counted in seasons. It is an ideal, never a stock: nothing is stored and no season passes, so what a place goes short of now it still goes short of. A place's capacity is the room it has now."
  },
  "resource pack": {
   "say": "Pictures and colours, in a folder or a .zip with a pack.json, that change how Mapster draws the map. Mapster draws what a pack leaves out as before, and the map itself does not change.",
   "forms": [
    "resource packs"
   ]
  },
  "stage": {
   "say": "How far a settlement has grown within its kind, from 1 to 5. No building in it stands at a level above its stage.",
   "forms": [
    "stages"
   ]
  },
  "world file": {
   "say": "A file whose name ends in .mapster.json and that holds a whole map. Save and Export make it, and Import opens it. It does not hold Undo, the view or a resource pack.",
   "forms": [
    "world files"
   ]
  }
 },
 "patterns": [
  "Found {x} for it",
  "★ Make it the capital of {x}",
  "Paint its {x}",
  "Make it a {x}",
  "Outside any nation ({x} entr{x})",
  "How rich {x} is to be, as a share of what the map was made with there",
  "Culture — {x}`}"
 ]
};
