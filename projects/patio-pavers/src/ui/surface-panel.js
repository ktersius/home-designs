// Measure → Surface levels: reading grid, string-line stake mode and tap-for-a-reading.
import { Vector3 } from 'three'
import { $, state, beamHeight } from './state.js'
import { renderer, view, render } from './viewer.js'
import { refresh } from './refresh.js'
import { zoneAt, visibleSurface, surfaceLevel, stringLevel, stakeGrid, stakeInstruction, hitSurface } from '../calc/surfaces.js'
import { tape, tenth, coordinates } from '../calc/format.js'

// The three layer checkboxes in this panel mirror the main layer toggles.
const MIRRORS = { seePaving: 'paving', seeMortar: 'mortar', seeBase: 'layers' }

export const measuringSurface = () => $('measure').checked && $('kind').value === 'aggregate'
export const isStakeMode = () => $('surfaceReading').value === 'stakes'
// String line height in stake mode (fixed above finished paving), otherwise the visible surface.
export const readingLevel = (p, x, y, zone) => isStakeMode() ? stringLevel(p, x, y, zone, state.stringOffset) : surfaceLevel(p, x, y, zone)
// Grid divisions from an input, clamped to 1-12.
export const divisions = id => Math.min(12, Math.max(1, Math.round(+$(id).value || 1)))

let lastTable = ''

export function renderSurfacePanel() {
  $('aggPanel').hidden = !measuringSurface()
  if (!measuringSurface()) return
  const p = state.params
  const beam = beamHeight()
  const [surface, depth] = visibleSurface(p)
  for (const [id, key] of Object.entries(MIRRORS)) $(id).checked = p[key]
  const stakes = isStakeMode()
  $('blockRow').hidden = !stakes
  $('stakeGuide').hidden = !stakes
  $('stakeGuide').textContent = stakeInstruction(surface, depth, state.stringOffset)
  $('aggAreaHead').textContent = stakes ? 'Stake / area' : 'Area'
  $('aggLevelHead').textContent = stakes ? 'Line level' : 'Level'
  $('aggTapeHead').textContent = stakes ? 'Laser to string' : 'Tape'
  $('aggSurfaceTapeHead').hidden = !stakes
  $('legend').textContent = (stakes ? 'Laser ↓ to string-line mark · ' + surface.toLowerCase() + ' ' + (state.stringOffset + depth) + ' mm below the string' : surface)
    + ' · Tap for a reading · (0, 0) at house corner · mm'
  $('aggTitle').textContent = surface + ' · ' + depth + ' mm below finished paving · beam ' + tenth(beam) + ' mm from A' + (stakes ? ' · string ' + state.stringOffset + ' mm above paving' : '')

  const field = $('aggSpot')
  field.textContent = 'Tap the model for a reading. Drag to rotate.'
  if (state.spot) {
    const [x, y] = state.spot, zone = zoneAt(x, y)
    if (!zone) field.textContent = 'Outside paving. Tap inside the patio or an entry.'
    else {
      const level = surfaceLevel(p, x, y, zone)
      field.textContent = zone + ' ' + coordinates(x, y) + ' · surface level ' + tenth(level) + ' mm from A · '
        + (stakes ? 'laser to string ' + tape(stringLevel(p, x, y, zone, state.stringOffset), beam) + ' · laser to surface ' + tape(level, beam) : 'tape ' + tape(level, beam))
    }
  }

  // The table only changes with these inputs.
  const key = JSON.stringify([p, beam, $('aggX').value, $('aggY').value, stakes, state.stringOffset])
  if (key === lastTable) return
  lastTable = key
  $('aggRows').innerHTML = stakeGrid(divisions('aggX'), divisions('aggY')).map(([x, y, zone, id]) => {
    const level = readingLevel(p, x, y, zone)
    return '<tr><td>' + (stakes ? id + ' · ' : '') + zone + '</td><td>' + tenth(x) + '</td><td>' + tenth(y) + '</td><td>' + tenth(level)
      + '</td><td>' + tape(level, beam) + '</td>' + (stakes ? '<td>' + tape(surfaceLevel(p, x, y, zone), beam) + '</td>' : '') + '</tr>'
  }).join('')
}

export function initSurfacePanel() {
  for (const [id, key] of Object.entries(MIRRORS)) $(id).onchange = () => {
    $(key).checked = $(id).checked
    $(key).onchange()
  }

  // A tap (pointer moved ≤ 5 px) picks the surface point under the pointer.
  let tapStart
  renderer.domElement.addEventListener('pointerdown', e => { tapStart = e.isPrimary ? [e.clientX, e.clientY] : null })
  renderer.domElement.addEventListener('pointerup', e => {
    if (!measuringSurface() || !tapStart || Math.hypot(e.clientX - tapStart[0], e.clientY - tapStart[1]) > 5) return
    tapStart = null
    const box = renderer.domElement.getBoundingClientRect()
    const x = 2 * (e.clientX - box.left) / box.width - 1, y = 1 - 2 * (e.clientY - box.top) / box.height
    const near = new Vector3(x, y, -1).unproject(view.camera)
    const dir = new Vector3(x, y, 1).unproject(view.camera).sub(near).normalize()
    state.spot = hitSurface(state.params, near, dir)
    render()
  })

  $('aggPrint').onclick = () => window.print()

  // Entering stake mode for the first time hides pavers, mortar and GAP20 so readings start at prepared ground.
  let stakeModeOpened = false
  $('surfaceReading').onchange = () => {
    if (isStakeMode() && !stakeModeOpened) {
      stakeModeOpened = true
      for (const key of ['paving', 'mortar', 'layers']) $(key).checked = state.params[key] = false
      $('layerPreset').value = 'custom'
      refresh()
    } else render()
  }
  $('stringOffset').onchange = () => {
    const raw = $('stringOffset').value, n = Number(raw)
    if (raw !== '' && Number.isFinite(n) && n >= 0) state.stringOffset = n
    $('stringOffset').value = state.stringOffset
    render()
  }
  for (const id of ['aggX', 'aggY', 'showGrid', 'showValues', 'gridCoords']) $(id).onchange = () => {
    if (['aggX', 'aggY'].includes(id)) $(id).value = divisions(id)
    render()
  }
}
