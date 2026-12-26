# Patio pavers · V24

![Courtyard in V22, before the wider stair garden](renders/Model22-courtyard.png)

Download [the interactive model](index.html) and open the saved file in a WebGL browser. The [published site](https://ktersius.github.io/home-designs/patio/) follows main, and earlier versions are published at `/patio/v19/` to `/patio/v23/`.

V24 lays the path in two whole sleepers with a cut piece between, staggers the H2 / S2 joint under H / S, drops F2, and moves T 300 mm towards the house so each landing column takes two whole pavers before the cut row.

## Using the model

- **View** controls the camera, construction layers and presets. Use Top to orient the house wall across the top of the screen.
- **Measure → Surface levels** opens the grid in top view. Tap anywhere on the paving for a spot reading. Untick pavers, mortar and GAP20 in succession to measure each underlying surface. *String line / stakes* gives laser-to-string marks for a measuring block. The inside house corner is (0, 0). X increases to the right and Y towards the path.
- **Configure** controls falls, depths and soil clearances. Original measurements are under Advanced. Changing the working beam preserves surveyed ground elevations.
- **Construction reports** opens five printable reports. Enter both front readings for cut and fill. Blank inputs mean unknown ground levels.

## Setting out

Concrete A is the vertical zero. With a 40 mm device on the 100 mm sleeper, the working beam is +140 mm. The default tape readings down to the tops of sleepers at A and D are 40 and 330 mm. The photographic survey has an inferred +130 mm beam. Verify actual levels before cutting.

The 4,890 × 3,060 mm main field of 8 × 5 pavers drops 97.8 mm right and 61.2 mm out. Allow 37 mm paving, 23 mm nominal mortar and 60 mm compacted GAP20. Joints and perimeter gaps are 10 mm. Default quantities are 44 whole and six cut pavers, ten 2,400 mm sleepers with one spare, and 1.084 m³ compacted base including entries.

## Site checks

The left entry rises 26 mm towards the path at the wall and is a twisted surface: each paver there is out of plane by 5–10 mm. Check the low point, drainage and bedding. Confirm stair clearances, timber restraint, foundation support and the downpipe outlet before building. The [survey](references/dimensions.yaml) records the original observations.

## Files

- `index.html` is the current model, generated from `src/` by `npm run build`. See [AGENTS.md](AGENTS.md) for the source layout and workflow.
- `versions/vNN/` holds each frozen release with its HTML and, where they exist, Blender scenes, scripts and notes. [V22](versions/v22/) has the validation notes and the sleeper cut sheet. [V19](versions/v19/) has its height sheet.
- `renders/` holds images across versions. `references/` holds site photos and survey data. `archive/` holds the earlier drop diagram.

To start a new version, run `npm run release` in this folder. It freezes the current model into `versions/v24/` and bumps the working copy to V25.
