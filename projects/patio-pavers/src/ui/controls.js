// Sidebar controls: tabs, measure modes, parameter inputs, layer presets and reset buttons.
import { $, state } from './state.js'
import { PARAMETERS, LAYER_NAMES } from '../model/params.js'
import { view, render, setView, setProjection } from './viewer.js'
import { refresh } from './refresh.js'
import { updateEarthworks } from './panels.js'
import { measuringSurface } from './surface-panel.js'
import { LEGENDS } from './overlay.js'

// Which sidebar sections each Measure mode shows.
const MODE_PANELS = {
  beamPanel: ['setout', 'aggregate', 'levels'],
  woodPanel: ['timber', 'setout'],
  pathPanel: ['levels'],
  summary: ['risers'],
  cutPanel: ['cuts'],
}
// Camera view each Measure mode switches to.
const MODE_VIEWS = { aggregate: 'Plan', setout: 'Plan', timber: 'Plan', sizes: 'Overview', levels: 'Front', risers: 'Detail', cuts: 'Plan' }

function showModePanels(mode) {
  for (const [id, modes] of Object.entries(MODE_PANELS)) $(id).hidden = !modes.includes(mode)
}

export function setMeasureMode(mode) {
  $('measure').checked = true
  $('measure').onchange()
  $('kind').value = mode
  $('kind').onchange()
}

export function initMeasureControls() {
  const p = state.params
  $('measure').onchange = () => {
    if (!$('measure').checked) {
      $('kind').value = 'none'
      showModePanels('none')
      p.highlight = false
    }
    $('legend').hidden = !$('measure').checked
    render()
  }
  $('kind').onchange = () => {
    const mode = $('kind').value
    showModePanels(mode)
    $('measure').checked = mode !== 'none'
    $('legend').hidden = mode === 'none'
    // Sleeper IDs highlights continuous runs and returns in the model.
    if (p.highlight !== (mode === 'timber')) {
      p.highlight = mode === 'timber'
      refresh()
    }
    if (mode === 'none') {
      render()
      return
    }
    if (mode === 'aggregate') document.querySelector('aside').scrollTop = 0
    $('setpanel').hidden = mode !== 'setout'
    $('legend').textContent = mode === 'setout' ? $('readkey').textContent : LEGENDS[mode]
    setView(MODE_VIEWS[mode])
  }
  $('frame').onclick = () => setMeasureMode('timber')
  $('setbtn').onclick = () => setMeasureMode('setout')
}

// Ground readings for the cut / fill estimate. Blank means unknown.
export function initLevelInputs() {
  for (const caption of ['Front left', 'Front right', 'Centre (optional)', 'Strip depth (mm)']) {
    const label = document.createElement('label'), input = document.createElement('input')
    label.textContent = caption
    input.type = 'number'
    input.step = 'any'
    input.placeholder = '—'
    if (state.levelInputs.length === 3) input.value = 0
    state.levelInputs.push(input)
    label.append(input)
    $('levels').append(label)
    input.oninput = updateEarthworks
  }
}

// One input per parameter, placed in its panel. Invalid numbers revert to the current value.
export function initParameterInputs() {
  const p = state.params
  for (const def of PARAMETERS) {
    const label = document.createElement('label')
    const input = document.createElement(def.type === 'select' ? 'select' : 'input')
    const scale = def.scale ?? 1
    input.id = def.name
    label.textContent = def.caption
    label.append(input)
    label.hidden = !!def.hidden
    $(def.panel).append(label)
    p[def.name] = def.initial
    if (def.type === 'select') {
      input.add(new Option('Sloped (follow footpath)', 'sloped'))
      input.add(new Option('Level', 'level'))
      input.value = 'sloped'
    } else if (def.type === 'checkbox') {
      input.type = 'checkbox'
      input.checked = def.initial
    } else {
      input.type = 'number'
      input.step = 'any'
      input.value = def.initial / scale
    }
    input.onchange = () => {
      if (input.type === 'number' && (!String(input.value) || !Number.isFinite(+input.value) || (def.min !== undefined && +input.value < def.min))) {
        input.value = p[def.name] / scale
        return
      }
      if (def.layer) $('layerPreset').value = 'custom'
      p[def.name] = def.type === 'select' ? input.value === 'level' : input.type === 'checkbox' ? input.checked : Number(input.value) * scale
      refresh()
    }
  }
  // Survey readings are locked unless "Edit survey data" is ticked.
  const protectSurvey = () => {
    for (const def of PARAMETERS) if (def.survey) $(def.name).disabled = !$('editSurvey').checked
  }
  $('editSurvey').onchange = protectSurvey
  protectSurvey()
}

const PRESETS = {
  full: LAYER_NAMES,
  timber: ['wood'],
  base: ['layers', 'wood', 'concrete'],
  layout: ['paving', 'wood'],
  site: ['wall', 'leftWall', 'concrete'],
}

export function initLayerPresets() {
  const p = state.params
  $('layerPreset').onchange = () => {
    const show = PRESETS[$('layerPreset').value]
    for (const name of LAYER_NAMES) $(name).checked = p[name] = show.includes(name)
    p.only = false
    $('only').checked = false
    if (!measuringSurface()) {
      $('measure').checked = false
      $('measure').onchange()
    }
    refresh()
    setView($('layerPreset').value === 'layout' ? 'Plan' : 'Isometric')
  }
}

export function switchTab(tab) {
  state.activeTab = tab
  if (tab === 'View' && $('measure').checked && !measuringSurface()) {
    $('kind').value = 'none'
    $('kind').onchange()
  }
  for (const name of ['View', 'Measure', 'Configure']) {
    $('pane' + name).hidden = name !== tab
    $('tab' + name).setAttribute('aria-pressed', String(name === tab))
  }
  document.querySelector('aside').scrollTop = 0
}

export function initTabs() {
  for (const name of ['View', 'Measure', 'Configure']) $('tab' + name).onclick = () => switchTab(name)
  switchTab('View')
}

// Parameters that Reset design leaves alone: layers, survey readings and view toggles.
const KEEP_ON_RESET = ['datum', 'peg', 'pipe', 'stairTape', 'pathFall', 'survey', 'highlight', 'only']

export function initResetButtons() {
  const p = state.params
  $('resetCam').onclick = () => {
    view.fov = 38
    $('fov').value = '38'
    setProjection('Orthographic')
    setView('Isometric')
  }
  $('reset').onclick = () => {
    for (const def of PARAMETERS) {
      if (def.layer || KEEP_ON_RESET.includes(def.name)) continue
      p[def.name] = def.initial
      if (def.type === 'select') $(def.name).value = 'sloped'
      else $(def.name)[def.type === 'checkbox' ? 'checked' : 'value'] = def.initial / (def.scale ?? 1)
    }
    refresh()
  }
}
