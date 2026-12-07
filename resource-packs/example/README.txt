MAPSTER RESOURCE PACK

A pack is this folder: a pack.json and pictures. Import it with the Pack button (as a folder, or zipped).
Whatever a pack leaves out is drawn by Mapster as before, so delete every picture you do not want to change.

WHERE THE PICTURES GO
  terrain/<kind>-<n>.png            the symbols of the land. Any number of each (mountain-1, mountain-2, ...):
                                    Mapster uses them in turn, so that no two neighbours look alike.
  terrain/<kind>.<biome>-<n>.png    mountain, hill, tree and pine as they look inside a biome
                                    (jungle, tundra, glacier, mushroom, blessed, cursed, ash). Left out: the plain one is used.
  settlements/<class>-<stage>.png   village, town, city, fortress, farm, harbor, temple, mine, quarry, forester, tower, ruins;
                                    stages 1 to 5.
  settlements/<style>/<class>-<stage>.png
                                    the same in one building style (temperate, desert, northern, mountain, woodland,
                                    marsh, jungle, polar, fungal, blessed, cursed). Left out: the plain one is used.
  landmarks/<kind>-<place>.png      cave, lair, battle, wreck, tree, monument, portal, spring, rock, tomb, each in
                                    plains, forest, pines, hills, mountains, desert, swamp, jungle, tundra, glacier,
                                    mushroom, blessed, cursed, ashlands, sea, lake.
  decor/compass.png                 the compass rose.
PNG with a clear background is best; WebP, JPEG, GIF and SVG work too.

THE SHEETS
Every picture of a category is painted on the same sheet. Keep the sheet's proportions; a bigger picture
(twice or four times the size) is simply sharper.
  terrain      256 x 256, the symbol's foot at (128, 208), 96 pixels to the symbol's own size.
  settlements  512 x 512, the settlement's middle at (256, 352), 6 pixels to the map unit.
  landmarks    256 x 256, the landmark's foot at (128, 176), 6 pixels to its own unit.
  compass      512 x 512, its centre at (256, 256), 200 pixels to its radius.
The light falls from the upper left. "layout" in pack.json changes these numbers for a pack drawn differently.

PACK.JSON
  name, author, description   shown in Mapster.
  colors                      colours that take the place of the map style's: water, shallow, land, ink, echo (the
                              ripple lines), river, road, label, seaLabel, halo, glow, frame, borderInk and the others
                              a style has. Leave out what should stay.
  smooth                      false for pixel art (no smoothing when a picture is enlarged).
