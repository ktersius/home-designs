# V22.4 verification

Run from projects/patio-pavers/versions/v22 with Node and Blender 4.3. The geometry test writes a temporary mesh.json for the Blender comparison.

```sh
node check.cjs 5
node phase.cjs
node smoke.cjs
blender -b Patio-Model22.blend --python-exit-code 1 --python verify22.py
```

The saved Blender file matched all 1,400 vertices of 53 pavers, 53 bedding pieces, 53 base pieces and 16 timbers within 0.002 mm. This compares design geometry before decorative bevels. The UI tests simulate the browser and renderer. Live WebGL and print pagination remain manual review items.

## Default set-out

| Main corner | Finished | Tape to paving | Tape to mortar | Tape to aggregate | Tape to ground |
|---|---:|---:|---:|---:|---:|
| House left | +135.2 | 4.8 | 41.8 | 64.8 | 124.8 |
| House right | +25.2 | 114.8 | 151.8 | 174.8 | 234.8 |
| Path side left | +74 | 66 | 103 | 126 | 186 |
| Path side right | −36 | 176 | 213 | 236 | 296 |

All dimensions in mm. The four targets use the 140 mm working beam. Aggregate footprint areas are 16.830 m² main, 1.178 m² left and 1.012 m² landing. Their sum before rounding gives 1.141 m³ at 60 mm. Order quantities depend on compaction, waste and site fill. No measured excavation total is available without front readings.

## Materials

47 whole pieces comprise 45 main pavers and two left entry pavers. Two angled pieces complete the left entry. The lower entry uses two side pieces and two angled pieces. Allow one blank per piece. A 55-paver supply leaves two spare before damage.

All 16 timber pieces fit 10 of 11 boards. The tightest remaining length is 61 mm with 20 mm trim allowance rounded up to 5 mm and 4 mm saw loss per cut. Check stock defects, angles and field dimensions before cutting. Use the model report for current lengths.

## Rendering

Run Blender with render.py from the models directory to export frames 1, 3 and 4 at 1280 × 880. These are illustrative. Do not scale dimensions from the images.
