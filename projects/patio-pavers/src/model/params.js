// Design and survey parameters. src/ui/controls.js builds one input per entry.
//   name     key on the shared params object (state.params)
//   type     'float' (number input) or 'checkbox'
//   panel    id of the sidebar element the input is placed in
//   scale    the input shows value / scale (cross is stored in mm over 6,250 mm, shown as %)
//   hidden   created but not shown
//   layer    toggles a construction layer (see LAYER_NAMES)
// All lengths are mm. Levels are relative to concrete A unless the caption says otherwise.

export const CROSS_SCALE = 62.5 // 6,250 mm / 100: converts a mm drop across the width to %

const layer = (name, caption) => ({ name, caption, type: 'checkbox', initial: true, panel: 'layersPanel', layer: true })

export const PARAMETERS = [
  { name: 'extra', type: 'checkbox', caption: 'Stack H, S, T and front F end', initial: true, panel: 'bedControls' },
  { name: 'stairTape', type: 'float', caption: 'Stair concrete tape (mm)', initial: 415, panel: 'surveyInputs', survey: true },
  { name: 'clearBed', type: 'float', caption: 'Soil below concrete (mm)', initial: 40, panel: 'bedControls' },
  { name: 'highlight', type: 'checkbox', caption: 'Highlight continuous runs and returns', initial: false, panel: 'layersPanel', hidden: true },
  { name: 'only', type: 'checkbox', caption: 'Show timber only', initial: false, panel: 'layersPanel', hidden: true },
  // Shown as a select: "Sloped (follow footpath)" = false, "Level" = true.
  { name: 'flat', type: 'select', caption: 'Entry profile', initial: false, panel: 'entryProfileControls' },
  { name: 'pathFall', type: 'float', caption: 'Path drop L to R (mm)', initial: 290, panel: 'surveyInputs', survey: true },
  { name: 'patio', type: 'float', caption: 'Patio at front left (mm)', initial: 74, panel: 'params' },
  { name: 'cross', type: 'float', caption: 'Left to right (%)', initial: 125, panel: 'params', scale: CROSS_SCALE },
  { name: 'grade', type: 'float', caption: 'Fall away from house (%)', initial: 2, panel: 'params' },
  { name: 'bed', type: 'float', caption: 'Path edging height (mm)', initial: 100, panel: 'bedControls' },
  { name: 'recess', type: 'float', caption: 'Front soil below rim (mm)', initial: 50, panel: 'bedControls' },
  { name: 'base', type: 'float', caption: 'Aggregate depth (mm)', initial: 60, panel: 'baseInputs', min: 0 },
  { name: 'survey', type: 'checkbox', caption: 'Show photo survey marks', initial: false, panel: 'surveyInputs' },
  { name: 'datum', type: 'float', caption: 'Photo beam above A (mm)', initial: 130, panel: 'surveyInputs', survey: true },
  { name: 'peg', type: 'float', caption: 'White peg reading (mm)', initial: 130, panel: 'surveyInputs', survey: true },
  { name: 'pipe', type: 'float', caption: 'Downpipe reading (mm)', initial: 305, panel: 'surveyInputs', survey: true },
  layer('paving', 'Pavers'),
  layer('wood', 'Sleepers'),
  layer('fill', 'Soil'),
  layer('mortar', 'Mortar'),
  layer('layers', 'Compacted GAP20'),
  layer('concrete', 'Existing concrete'),
  layer('wall', 'Rear wall'),
  layer('leftWall', 'Left wall'),
]

// Order used by the layer presets and the saved workspace.
export const LAYER_NAMES = ['paving', 'wood', 'mortar', 'layers', 'fill', 'wall', 'leftWall', 'concrete']

export const defaultParams = () => Object.fromEntries(PARAMETERS.map(d => [d.name, d.initial]))
