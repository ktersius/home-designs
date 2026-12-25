// Recalculates every panel and rebuilds the 3D model after a parameter change.
import { $, state } from './state.js'
import { render, showSolids } from './viewer.js'
import { buildModel } from '../model/geometry.js'
import { syncBeam } from './beam.js'
import { updateBedSection, updateSetoutPanel, updateStock, updateCutTables, updateStepSummary, updateEarthworks, updateEntryProfile } from './panels.js'

export function refresh() {
  const p = state.params
  $('buildDepth').textContent = 'Total depth ' + (60 + p.base) + ' mm'
  syncBeam()
  updateBedSection()
  updateSetoutPanel()
  updateStock()
  updateCutTables()
  showSolids(buildModel(p))
  updateStepSummary()
  updateEarthworks()
  updateEntryProfile()
  render()
}
