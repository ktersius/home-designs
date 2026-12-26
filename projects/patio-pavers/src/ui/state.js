// Mutable state shared by the UI modules. Every module reads and writes these objects directly.
import { VERSION } from '../version.js'

export const $ = id => document.getElementById(id)

export const state = {
  // Design parameters, keyed by PARAMETERS[].name (model/params.js). Filled by controls.js.
  params: { flat: false },
  // Ground-level inputs in the Excavation panel: front left, front right, centre (optional), strip depth.
  levelInputs: [],
  // Stake mode: string-line height above finished paving (mm).
  stringOffset: 0,
  // Plan point [x, y] last tapped in Surface levels, or null.
  spot: null,
  activeTab: 'View',
}

export const STORAGE_KEY = 'home-designs.patio.v' + VERSION + '.workspace'

// Working laser beam height above concrete A (mm).
export const beamHeight = () => Number($('beam').value)
