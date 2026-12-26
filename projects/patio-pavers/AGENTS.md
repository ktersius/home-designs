# Patio model

The current model is `index.html`, a generated single-file page. Edit `src/`, then run `npm run build` and commit `src/` and `index.html` together. CI runs `npm run check` and fails when `index.html` is stale.

`versions/vNN/` folders are frozen releases: their HTML, Blender files and scripts stay as they were released. `npm run release` freezes the working copy into the next folder and bumps `src/version.js`. Run it only when the user asks for a new version. The header's version picker lists the `versions/vNN/` folders at build time; `ui/versions.js` resolves its links for both the published site and the repository layout.

## Source map

- `src/model/site.js` holds the plan coordinates, dimensions and the level functions that every other module shares. Read its header before touching any geometry or level.
- `src/model/` contains the parameters, the 3D solids and the sleeper set-out. It is pure, with no DOM. `model/path.js` places the path sleepers: whole 2,400 boards at both ends with a cut piece and square joints between them, and the old four-piece layout when the entry is flat.
- `src/calc/` holds the surfaces, earthworks, timber, paver cuts and formatting. It is pure and imported directly by `tests/model.test.mjs`.
- `src/ui/` holds the DOM panels, the three.js viewer and the canvas overlay. The modules share `state.params` from `ui/state.js`. `ui/refresh.js` recalculates everything after a parameter changes.
- `src/page.html` and `src/styles.css` hold the markup and styles. UI code finds elements through `$('id')`.

## Changing behaviour

A level or dimension belongs in one place: `site.js` for the model, `calc/` for derived numbers. Panels, labels and reports call those modules rather than repeating formulas.

When a change alters a number the user builds from (a level, tape reading, cut depth, blank length or quantity), check the new value by hand. Then add or update the matching assertion in `tests/model.test.mjs`. Hand-verified values for the default design are recorded there.

UI tests load the built `index.html` in Node with a stub DOM (`tests/load-page.cjs`). The page uses `globalThis.patioTestRenderer` in place of WebGL when it is set. `npm test` builds and runs everything.
