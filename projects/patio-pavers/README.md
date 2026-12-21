# Patio pavers

![Patio with mixed acid-stained pavers, timber edging and two planted beds](renders/Model19-site-photorealistic.png)

**Preferred design preview.** This AI-enhanced view combines the [Model 19 Blender render](renders/Model19-site.png) with the [paver stain sample](references/paver-stain-sample.webp). Use Model 21 for the stair and sleeper details, particularly the corner beside the landing.

## Model 21 · Balanced 2% falls

Download [Patio-v21.html](models/Patio-v21.html) and open it locally to inspect levels and cuts. Open [Patio-Model21.blend](models/Patio-Model21.blend) to edit the scene.

The main patio falls 125 mm over the 6,250 mm wall span, or 109.8 mm across the 5,490 mm paving width. It falls 61 mm away from the house over 3,050 mm. Compared with the original V20 HTML defaults, the left edge is 22 mm lower and the right paving edge is 21.92 mm higher.

## Before setting out

- The front-left paving plane is 74 mm above concrete A. The sleeper at A stays at +100 mm. The HTML beam input is relative to concrete A. For a beam 40 mm above the sleeper, enter 140 mm in the sleeper set-out panel.
- Check the left entry transition on site. At the left wall the edge is 26 mm above the main paving plane, so the entry rises towards the path. Check drainage at the junction.
- Check stair clearance, the garden soil level by the first tread and the downpipe outlet on site. Drainage remains open.

## Blender renders

![Existing wall-mounted downpipe above the lowered stair garden](renders/Model21-downpipe.png)

Frame 1 opens on the courtyard. Frame 3 shows the landing and frame 4 shows the downpipe.

[Courtyard overview](renders/Model21-courtyard.png) · [Stair detail](renders/Model21-stairs.png)

![Lowered garden beside the stair landing](renders/Model21-stairs.png)

The 685 × 2,155 mm bed falls 150 mm from the house to the stairs. Relative to path concrete A, the model uses −175 mm at the house and −325 mm at the stairs. The latter is a design target 40 mm below the estimated stair concrete level of −285 mm. Verify the [site readings](references/dimensions.yaml) and first tread before building.

The revised model stacks H, S, T and the last 610 mm of F. The [proposed low return pipe](renders/Model20-cutaway.png) conflicts with the full-width end sleeper and is hidden in the revised model. The outlet is unresolved.

### Model 19 overview

The [courtyard](renders/Model19-courtyard.png) and [site view](renders/Model19-site.png) show the earlier layout. Use Model 21 for the revised stair detail.

![Model 19 courtyard from above](renders/Model19-courtyard.png)

The remaining diagrams and colour studies in [renders](renders/) are earlier planning references. The text prompts document image experiments.

## Earlier work

V20 remains available as [interactive HTML](models/Patio-v20.html), [original Blender](models/Patio-Model20.blend) and [2% Blender before balancing](models/Patio-Model20-2pct.blend).

[Model 19](archive/v19/Patio-v19.html) and its [height sheet](archive/v19/Patio-v19-heights.pdf) predate the stair garden revision. The [earlier drop diagram](archive/Patio-drop-points.svg) is retained for comparison.
