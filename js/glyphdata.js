// The data of the building symbols (js/glyphs.js): each family's frame and the materials of its levels, the twelve
// dresses, the advancements, the ways a people builds its own. Made by node tools/glyphs/make-glyphdata.cjs from
// tools/glyphs/spec and js/catalogue.js
// (V004): never edit it by hand. Change those and make it again.
(function (root, D) { if (typeof module === 'object' && module.exports) module.exports = D; else root.GlyphData = D; })(typeof window !== 'undefined' ? window : globalThis, {
 "v": 1,
 "families": [
  {
   "id": "H01",
   "frame": "house"
  },
  {
   "id": "H02",
   "frame": "house"
  },
  {
   "id": "H03",
   "frame": "house",
   "form": [
    "cloth",
    "timber",
    "timber",
    "stone",
    "stone"
   ]
  },
  {
   "id": "H04",
   "frame": "house"
  },
  {
   "id": "H05",
   "frame": "house"
  },
  {
   "id": "H06",
   "frame": "house"
  },
  {
   "id": "F01",
   "frame": "yard"
  },
  {
   "id": "F02",
   "frame": "yard"
  },
  {
   "id": "F03",
   "frame": "yard"
  },
  {
   "id": "F04",
   "frame": "house"
  },
  {
   "id": "F05",
   "frame": "house",
   "form": [
    "timber",
    "timber",
    "timber",
    "stone",
    "stone"
   ]
  },
  {
   "id": "F06",
   "frame": "mill"
  },
  {
   "id": "F07",
   "frame": "house"
  },
  {
   "id": "F08",
   "frame": "house"
  },
  {
   "id": "F09",
   "frame": "house"
  },
  {
   "id": "F10",
   "frame": "house"
  },
  {
   "id": "F11",
   "frame": "house"
  },
  {
   "id": "R01",
   "frame": "yard"
  },
  {
   "id": "R02",
   "frame": "house"
  },
  {
   "id": "R03",
   "frame": "yard"
  },
  {
   "id": "R04",
   "frame": "yard"
  },
  {
   "id": "R05",
   "frame": "yard"
  },
  {
   "id": "R06",
   "frame": "yard"
  },
  {
   "id": "R07",
   "frame": "house"
  },
  {
   "id": "R08",
   "frame": "yard"
  },
  {
   "id": "R09",
   "frame": "yard"
  },
  {
   "id": "R10",
   "frame": "furnace"
  },
  {
   "id": "M01",
   "frame": "house"
  },
  {
   "id": "M02",
   "frame": "yard"
  },
  {
   "id": "M03",
   "frame": "house"
  },
  {
   "id": "M04",
   "frame": "house"
  },
  {
   "id": "M05",
   "frame": "house"
  },
  {
   "id": "M06",
   "frame": "house"
  },
  {
   "id": "M07",
   "frame": "house"
  },
  {
   "id": "M08",
   "frame": "house"
  },
  {
   "id": "M09",
   "frame": "house"
  },
  {
   "id": "M10",
   "frame": "yard"
  },
  {
   "id": "C01",
   "frame": "yard"
  },
  {
   "id": "C02",
   "frame": "house"
  },
  {
   "id": "C03",
   "frame": "house"
  },
  {
   "id": "C04",
   "frame": "house"
  },
  {
   "id": "C05",
   "frame": "house"
  },
  {
   "id": "C06",
   "frame": "yard"
  },
  {
   "id": "C07",
   "frame": "yard"
  },
  {
   "id": "C08",
   "frame": "house"
  },
  {
   "id": "C09",
   "frame": "house"
  },
  {
   "id": "U01",
   "frame": "yard"
  },
  {
   "id": "U02",
   "frame": "yard"
  },
  {
   "id": "U03",
   "frame": "yard"
  },
  {
   "id": "U04",
   "frame": "house"
  },
  {
   "id": "D01",
   "frame": "wall",
   "form": [
    "timber",
    "timber",
    "timber",
    "stone",
    "stone"
   ]
  },
  {
   "id": "D02",
   "frame": "wall"
  },
  {
   "id": "D03",
   "frame": "wall"
  },
  {
   "id": "D04",
   "frame": "tower"
  },
  {
   "id": "D05",
   "frame": "yard"
  },
  {
   "id": "D06",
   "frame": "house"
  },
  {
   "id": "D07",
   "frame": "house"
  },
  {
   "id": "D08",
   "frame": "house"
  },
  {
   "id": "D09",
   "frame": "yard"
  }
 ],
 "dresses": [
  {
   "key": "heartland",
   "profile": "gable",
   "base": "ground",
   "material": "timber",
   "yard": "hedge",
   "wallTop": "hoarding",
   "towerTop": "gable",
   "ornament": "vane",
   "crop": "wheat",
   "furnace": "bloomery",
   "accent": "#9a6a12",
   "accentDark": "#9a6a12"
  },
  {
   "key": "sylvan",
   "profile": "bough",
   "base": "ground",
   "material": "growth",
   "yard": "roots",
   "wallTop": "leaf",
   "towerTop": "bough",
   "ornament": "leaf",
   "crop": "berries",
   "furnace": "rootbellows",
   "accent": "#3f7a2c",
   "accentDark": "#3f7a2c"
  },
  {
   "key": "mountain",
   "profile": "flat",
   "base": "ground",
   "material": "ashlar",
   "yard": "stones",
   "wallTop": "coping",
   "towerTop": "flat",
   "ornament": "rune",
   "crop": "barley",
   "furnace": "shaft",
   "accent": "#50607a",
   "accentDark": "#5e6d85"
  },
  {
   "key": "northern",
   "profile": "low",
   "base": "ground",
   "material": "plank",
   "yard": "stakes",
   "wallTop": "forked",
   "towerTop": "low",
   "ornament": "crossed",
   "crop": "oats",
   "furnace": "hearth",
   "accent": "#2f6f8f",
   "accentDark": "#337291"
  },
  {
   "key": "desert",
   "profile": "windtower",
   "base": "ground",
   "material": "adobe",
   "yard": "dunes",
   "wallTop": "round",
   "towerTop": "dome",
   "ornament": "finial",
   "crop": "dates",
   "furnace": "winddraught",
   "accent": "#b0532b",
   "accentDark": "#b0532b"
  },
  {
   "key": "tropical",
   "profile": "steep",
   "base": "stilts",
   "material": "reed",
   "yard": "palms",
   "wallTop": "pointed",
   "towerTop": "steep",
   "ornament": "sun",
   "crop": "maize",
   "furnace": "claytower",
   "accent": "#1f7f73",
   "accentDark": "#1f7f73"
  },
  {
   "key": "marsh",
   "profile": "hip",
   "base": "piles",
   "material": "reed",
   "yard": "reeds",
   "wallTop": "wattle",
   "towerTop": "hip",
   "ornament": "bundle",
   "crop": "flax",
   "furnace": "raised",
   "accent": "#6d7a2a",
   "accentDark": "#6d7a2a"
  },
  {
   "key": "maritime",
   "profile": "hull",
   "base": "ground",
   "material": "plank",
   "yard": "rope",
   "wallTop": "rope",
   "towerTop": "crow",
   "ornament": "pennant",
   "crop": "cabbage",
   "furnace": "quay",
   "accent": "#234f7d",
   "accentDark": "#4b6f94"
  },
  {
   "key": "holy",
   "profile": "spire",
   "base": "ground",
   "material": "stone",
   "yard": "shrine",
   "wallTop": "lancet",
   "towerTop": "spire",
   "ornament": "halo",
   "crop": "sheaf",
   "furnace": "chapter",
   "accent": "#a07f12",
   "accentDark": "#a07f12"
  },
  {
   "key": "dark",
   "profile": "spiked",
   "base": "ground",
   "material": "stone",
   "yard": "lantern",
   "wallTop": "spikes",
   "towerTop": "spiked",
   "ornament": "lantern",
   "crop": "turnip",
   "furnace": "vaultflue",
   "accent": "#5b3a7a",
   "accentDark": "#7c6195"
  },
  {
   "key": "infernal",
   "profile": "stepped",
   "base": "ground",
   "material": "obsidian",
   "yard": "cinders",
   "wallTop": "stepped",
   "towerTop": "stepped",
   "ornament": "ember",
   "crop": "vine",
   "furnace": "refractory",
   "accent": "#b2321e",
   "accentDark": "#ba4735"
  },
  {
   "key": "fungal",
   "profile": "cap",
   "base": "ground",
   "material": "growth",
   "yard": "caps",
   "wallTop": "caps",
   "towerTop": "cap",
   "ornament": "spores",
   "crop": "mushrooms",
   "furnace": "ceramicgill",
   "accent": "#8a4a7a",
   "accentDark": "#935885"
  }
 ],
 "advancements": [
  "primitive",
  "civilized",
  "advanced"
 ],
 "ways": [
  {
   "culture": "heartland",
   "part": "bread",
   "families": [
    "F07"
   ],
   "from": 1
  },
  {
   "culture": "heartland",
   "part": "homes",
   "families": [
    "H01"
   ],
   "from": 4
  },
  {
   "culture": "sylvan",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "sylvan",
   "part": "perimeter",
   "families": [
    "D01"
   ],
   "from": 1
  },
  {
   "culture": "sylvan",
   "part": "homes",
   "families": [
    "H01"
   ],
   "from": 1
  },
  {
   "culture": "mountain",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "mountain",
   "part": "perimeter",
   "families": [
    "D01"
   ],
   "from": 1
  },
  {
   "culture": "mountain",
   "part": "homes",
   "families": [
    "H01"
   ],
   "from": 1
  },
  {
   "culture": "northern",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "northern",
   "part": "homes",
   "families": [
    "H01"
   ],
   "from": 1
  },
  {
   "culture": "northern",
   "part": "stores",
   "families": [
    "F05",
    "F10",
    "U03"
   ],
   "from": 1
  },
  {
   "culture": "desert",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "desert",
   "part": "homes",
   "families": [
    "H01"
   ],
   "from": 1
  },
  {
   "culture": "desert",
   "part": "perimeter",
   "families": [
    "D01"
   ],
   "from": 1
  },
  {
   "culture": "tropical",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "tropical",
   "part": "homes",
   "families": [
    "H01"
   ],
   "from": 1
  },
  {
   "culture": "marsh",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "marsh",
   "part": "homes",
   "families": [
    "H01"
   ],
   "from": 1
  },
  {
   "culture": "maritime",
   "part": "wear",
   "families": [
    "F03",
    "C07"
   ],
   "from": 1
  },
  {
   "culture": "holy",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "holy",
   "part": "rich",
   "families": [
    "C03"
   ],
   "from": 1
  },
  {
   "culture": "dark",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "infernal",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "infernal",
   "part": "homes",
   "families": [
    "H01"
   ],
   "from": 1
  },
  {
   "culture": "fungal",
   "part": "iron",
   "families": [
    "R10"
   ],
   "from": 1
  },
  {
   "culture": "fungal",
   "part": "homes",
   "families": [
    "H01"
   ],
   "from": 1
  },
  {
   "culture": "fungal",
   "part": "perimeter",
   "families": [
    "D01"
   ],
   "from": 1
  }
 ],
 "chains": [
  {
   "key": "grain",
   "steps": [
    {
     "won": "grain"
    },
    {
     "work": "mill",
     "family": "F06",
     "from": "grain",
     "makes": "flour"
    },
    {
     "work": "bakery",
     "family": "F07",
     "from": "flour",
     "makes": "bread",
     "fuel": [
      "timber"
     ]
    },
    {
     "use": "food"
    }
   ],
   "rows": [
    [
     {
      "won": "grain"
     },
     {
      "work": "mill",
      "family": "F06",
      "from": "grain",
      "makes": "flour"
     },
     {
      "work": "bakery",
      "family": "F07",
      "from": "flour",
      "makes": "bread",
      "fuel": [
       "timber"
      ]
     },
     {
      "use": "food"
     }
    ]
   ],
   "store": {
    "key": "granary",
    "family": "F05"
   },
   "serves": []
  },
  {
   "key": "preserve",
   "steps": [
    {
     "won": "fish"
    },
    {
     "won": "meat"
    },
    {
     "work": "smokehouse",
     "family": "F09",
     "from": "catch",
     "makes": "provisions",
     "fuel": [
      "timber"
     ]
    },
    {
     "use": "food"
    }
   ],
   "rows": [
    [
     {
      "won": "fish"
     },
     {
      "won": "meat"
     },
     {
      "work": "smokehouse",
      "family": "F09",
      "from": "catch",
      "makes": "provisions",
      "fuel": [
       "timber"
      ]
     },
     {
      "use": "food"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "dairy",
   "steps": [
    {
     "won": "milk"
    },
    {
     "work": "dairy",
     "family": "F11",
     "from": "milk",
     "makes": "cheese",
     "fuel": [
      "timber"
     ]
    },
    {
     "use": "food"
    }
   ],
   "rows": [
    [
     {
      "won": "milk"
     },
     {
      "work": "dairy",
      "family": "F11",
      "from": "milk",
      "makes": "cheese",
      "fuel": [
       "timber"
      ]
     },
     {
      "use": "food"
     }
    ]
   ],
   "store": {
    "key": "barn",
    "family": "F10"
   },
   "serves": []
  },
  {
   "key": "saw",
   "steps": [
    {
     "won": "timber"
    },
    {
     "work": "sawmill",
     "family": "R02",
     "from": "timber",
     "makes": "boards"
    },
    {
     "use": "timber"
    }
   ],
   "rows": [
    [
     {
      "won": "timber"
     },
     {
      "work": "sawmill",
      "family": "R02",
      "from": "timber",
      "makes": "boards"
     },
     {
      "use": "timber"
     }
    ]
   ],
   "store": {
    "key": "timberyard",
    "family": "R03"
   },
   "serves": []
  },
  {
   "key": "mason",
   "steps": [
    {
     "won": "stone"
    },
    {
     "work": "masonry",
     "family": "R06",
     "from": "stone",
     "makes": "blocks"
    },
    {
     "use": "stone"
    }
   ],
   "rows": [
    [
     {
      "won": "stone"
     },
     {
      "work": "masonry",
      "family": "R06",
      "from": "stone",
      "makes": "blocks"
     },
     {
      "use": "stone"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "iron",
   "steps": [
    {
     "won": "ore"
    },
    {
     "work": "oreyard",
     "family": "R09",
     "from": "ore",
     "makes": "prepared"
    },
    {
     "work": "bloomery",
     "family": "R10",
     "from": "prepared",
     "makes": "iron",
     "fuel": [
      "timber"
     ]
    },
    {
     "use": "iron"
    }
   ],
   "rows": [
    [
     {
      "won": "ore"
     },
     {
      "work": "oreyard",
      "family": "R09",
      "from": "ore",
      "makes": "prepared"
     },
     {
      "work": "bloomery",
      "family": "R10",
      "from": "prepared",
      "makes": "iron",
      "fuel": [
       "timber"
      ]
     },
     {
      "use": "iron"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "forge",
   "adv": "advanced",
   "steps": [
    {
     "work": "smithy",
     "family": "M04",
     "from": "iron",
     "makes": "tools",
     "fuel": [
      "timber"
     ]
    },
    {
     "use": "tools"
    },
    {
     "work": "armoury",
     "family": "M05",
     "from": "iron",
     "makes": "arms",
     "also": [
      "leather"
     ],
     "fuel": [
      "timber"
     ]
    },
    {
     "use": "arms"
    },
    {
     "work": "engineworks",
     "family": "M07",
     "from": "iron",
     "makes": "engines",
     "also": [
      "tools",
      "boards"
     ]
    },
    {
     "use": "engines"
    }
   ],
   "rows": [
    [
     {
      "work": "smithy",
      "family": "M04",
      "from": "iron",
      "makes": "tools",
      "fuel": [
       "timber"
      ]
     },
     {
      "use": "tools"
     }
    ],
    [
     {
      "work": "armoury",
      "family": "M05",
      "from": "iron",
      "makes": "arms",
      "also": [
       "leather"
      ],
      "fuel": [
       "timber"
      ]
     },
     {
      "use": "arms"
     }
    ],
    [
     {
      "work": "engineworks",
      "family": "M07",
      "from": "iron",
      "makes": "engines",
      "also": [
       "tools",
       "boards"
      ]
     },
     {
      "use": "engines"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "spin",
   "steps": [
    {
     "won": "wool"
    },
    {
     "work": "spinning",
     "family": "M01",
     "from": "wool",
     "makes": "yarn"
    },
    {
     "work": "looms",
     "family": "M03",
     "from": "yarn",
     "makes": "cloth"
    },
    {
     "work": "tailoring",
     "family": "M09",
     "from": "cloth",
     "makes": "clothing"
    },
    {
     "use": "cloth"
    }
   ],
   "rows": [
    [
     {
      "won": "wool"
     },
     {
      "work": "spinning",
      "family": "M01",
      "from": "wool",
      "makes": "yarn"
     },
     {
      "work": "looms",
      "family": "M03",
      "from": "yarn",
      "makes": "cloth"
     },
     {
      "work": "tailoring",
      "family": "M09",
      "from": "cloth",
      "makes": "clothing"
     },
     {
      "use": "cloth"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "tan",
   "steps": [
    {
     "won": "hides"
    },
    {
     "work": "tannery",
     "family": "M02",
     "from": "hides",
     "makes": "leather",
     "fuel": [
      "timber"
     ]
    },
    {
     "use": "wares"
    },
    {
     "won": "hides"
    },
    {
     "work": "workshops",
     "family": "M06",
     "from": "hides",
     "makes": "manuscripts",
     "name": "scriptorium"
    },
    {
     "use": "wares"
    }
   ],
   "rows": [
    [
     {
      "won": "hides"
     },
     {
      "work": "tannery",
      "family": "M02",
      "from": "hides",
      "makes": "leather",
      "fuel": [
       "timber"
      ]
     },
     {
      "use": "wares"
     }
    ],
    [
     {
      "won": "hides"
     },
     {
      "work": "workshops",
      "family": "M06",
      "from": "hides",
      "makes": "manuscripts",
      "name": "scriptorium"
     },
     {
      "use": "wares"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "wares",
   "steps": [
    {
     "work": "workshops",
     "family": "M06",
     "from": "cloth",
     "makes": "wares",
     "also": [
      "iron"
     ]
    },
    {
     "use": "wares"
    },
    {
     "work": "workshops",
     "family": "M06",
     "from": "boards",
     "makes": "woodwork",
     "name": "joiners and carvers"
    },
    {
     "use": "wares"
    }
   ],
   "rows": [
    [
     {
      "work": "workshops",
      "family": "M06",
      "from": "cloth",
      "makes": "wares",
      "also": [
       "iron"
      ]
     },
     {
      "use": "wares"
     }
    ],
    [
     {
      "work": "workshops",
      "family": "M06",
      "from": "boards",
      "makes": "woodwork",
      "name": "joiners and carvers"
     },
     {
      "use": "wares"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "gems",
   "steps": [
    {
     "won": "ore"
    },
    {
     "work": "oreyard",
     "family": "R09",
     "from": "ore",
     "makes": "gems"
    },
    {
     "work": "workshops",
     "family": "M06",
     "from": "gems",
     "makes": "jewellery",
     "also": [
      "iron"
     ],
     "fuel": [
      "timber"
     ],
     "name": "jewellers"
    },
    {
     "use": "wares"
    }
   ],
   "rows": [
    [
     {
      "won": "ore"
     },
     {
      "work": "oreyard",
      "family": "R09",
      "from": "ore",
      "makes": "gems"
     },
     {
      "work": "workshops",
      "family": "M06",
      "from": "gems",
      "makes": "jewellery",
      "also": [
       "iron"
      ],
      "fuel": [
       "timber"
      ],
      "name": "jewellers"
     },
     {
      "use": "wares"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "dyes",
   "steps": [
    {
     "won": "dyestuff"
    },
    {
     "work": "dyeworks",
     "family": "M10",
     "from": "dyestuff",
     "makes": "fineclothing",
     "also": [
      "clothing"
     ],
     "fuel": [
      "timber"
     ]
    },
    {
     "use": "wares"
    }
   ],
   "rows": [
    [
     {
      "won": "dyestuff"
     },
     {
      "work": "dyeworks",
      "family": "M10",
      "from": "dyestuff",
      "makes": "fineclothing",
      "also": [
       "clothing"
      ],
      "fuel": [
       "timber"
      ]
     },
     {
      "use": "wares"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "pottery",
   "steps": [
    {
     "won": "stone"
    },
    {
     "work": "workshops",
     "family": "M06",
     "from": "stone",
     "makes": "pottery",
     "fuel": [
      "timber"
     ],
     "name": "potters"
    },
    {
     "use": "wares"
    }
   ],
   "rows": [
    [
     {
      "won": "stone"
     },
     {
      "work": "workshops",
      "family": "M06",
      "from": "stone",
      "makes": "pottery",
      "fuel": [
       "timber"
      ],
      "name": "potters"
     },
     {
      "use": "wares"
     }
    ]
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "repair",
   "steps": [
    {
     "work": "repairs",
     "family": "M08",
     "from": "parts",
     "makes": "tools",
     "or": [
      "arms",
      "engines"
     ]
    },
    {
     "use": "tools",
     "or": [
      "arms",
      "engines"
     ]
    }
   ],
   "store": null,
   "serves": []
  },
  {
   "key": "fuel",
   "steps": [
    {
     "use": "timber"
    }
   ],
   "store": {
    "key": "fuelstore",
    "family": "U03"
   },
   "serves": []
  },
  {
   "key": "services",
   "steps": [],
   "store": null,
   "serves": [
    {
     "key": "market",
     "family": "C01"
    },
    {
     "key": "warehouse",
     "family": "C05"
    },
    {
     "key": "freight",
     "family": "C06"
    },
    {
     "key": "court",
     "family": "C02"
    }
   ]
  },
  {
   "key": "ships",
   "steps": [],
   "store": null,
   "serves": [
    {
     "key": "shipyard",
     "family": "C07"
    }
   ]
  },
  {
   "key": "care",
   "steps": [],
   "store": null,
   "serves": [
    {
     "key": "cells",
     "family": "H05"
    },
    {
     "key": "sanctuary",
     "family": "C03"
    },
    {
     "key": "archive",
     "family": "C08"
    },
    {
     "key": "infirmary",
     "family": "C09"
    },
    {
     "key": "drains",
     "family": "U02"
    },
    {
     "key": "firewatch",
     "family": "U04"
    }
   ]
  }
 ],
 "goods": [
  "food",
  "timber",
  "stone",
  "ore",
  "gems",
  "wool",
  "hides",
  "dyestuff",
  "iron",
  "cloth",
  "tools",
  "arms",
  "wares",
  "engines",
  "grain",
  "flour",
  "catch",
  "milk",
  "bread",
  "provisions",
  "cheese",
  "boards",
  "blocks",
  "prepared",
  "yarn",
  "clothing",
  "leather",
  "woodwork",
  "manuscripts",
  "mended",
  "refitted",
  "serviced",
  "meat"
 ],
 "goodParts": {
  "grain": "food",
  "flour": "food",
  "catch": "food",
  "milk": "food",
  "bread": "food",
  "provisions": "food",
  "cheese": "food",
  "boards": "timber",
  "blocks": "stone",
  "prepared": "ore",
  "yarn": "wool",
  "clothing": "cloth",
  "leather": "wares",
  "woodwork": "wares",
  "manuscripts": "wares",
  "mended": "tools",
  "refitted": "arms",
  "serviced": "engines",
  "meat": "catch"
 },
 "goodAliases": {
  "parts": "iron",
  "fish": "catch",
  "logs": "timber",
  "rough": "stone",
  "unsorted": "ore",
  "fleece": "wool",
  "bolts": "cloth",
  "pottery": "wares",
  "jewellery": "wares",
  "fineclothing": "wares"
 }
});
