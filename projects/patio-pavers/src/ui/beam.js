// Measure → Working laser: beam height from the mount and offset, or calibrated from a wall mark.
import { $, state, beamHeight } from './state.js'
import { render } from './viewer.js'
import { updateSetoutPanel, updateEarthworks } from './panels.js'

let previousBeam

export function initBeamControls(showSetout) {
  previousBeam = beamHeight()
  $('beam').oninput = () => {
    if ($('beam').value === '') return
    // Keep surveyed ground fixed: front readings are taken from the beam, so shift them with it.
    for (const input of state.levelInputs.slice(0, 3)) if (input.value !== '') input.value = +(Number(input.value) + beamHeight() - previousBeam).toFixed(4)
    previousBeam = beamHeight()
    updateSetoutPanel()
    updateEarthworks()
    render()
  }
  $('beam').onchange = () => { if (!$('beam').value) $('beam').value = previousBeam }
  $('calibrate').onclick = () => {
    const inputs = [$('markZ'), $('markDelta')]
    if (inputs.some(x => x.value === '')) {
      $('beamInfo').textContent = 'Enter both wall readings.'
      return
    }
    $('mount').value = 'manual'
    $('beam').readOnly = false
    $('offsetRow').hidden = true
    $('beam').value = +inputs[0].value + +inputs[1].value
    $('beam').oninput()
  }
  $('pieceId').onchange = () => {
    updateSetoutPanel()
    showSetout()
  }
  $('mount').onchange = $('offset').onchange = syncBeam
  $('elev').onchange = () => {
    updateSetoutPanel()
    render()
  }
}

// Sets the beam from the mount (on sleeper A or on concrete A) plus the device offset.
export function syncBeam() {
  const mode = $('mount').value, manual = mode === 'manual'
  $('beam').readOnly = !manual
  $('offsetRow').hidden = manual
  if (!manual) {
    const z = (mode === 'ground' ? 0 : state.params.bed) + Math.max(0, +$('offset').value)
    if (z !== beamHeight()) {
      $('beam').value = z
      $('beam').oninput()
    }
  }
  updateSetoutPanel()
}
