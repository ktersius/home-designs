// Entry point. Bundled by scripts/build.mjs into ../index.html.
// Start-up order matters: handlers first, then parameter inputs (which fill state.params), then the first refresh.
import { $ } from './ui/state.js'
import { initViewer, initViewButtons, onRender, onViewChange, setProjection, setView, resize, view } from './ui/viewer.js'
import { drawOverlay, clearLabelCache } from './ui/overlay.js'
import { initSurfacePanel } from './ui/surface-panel.js'
import { initMeasureControls, initLevelInputs, initParameterInputs, initLayerPresets, initTabs, initResetButtons, setMeasureMode } from './ui/controls.js'
import { initBeamControls } from './ui/beam.js'
import { initReports } from './ui/reports.js'
import { initMenuAndFullScreen, restoreWorkspace, saveWorkspace } from './ui/workspace.js'
import { refresh } from './ui/refresh.js'
import { initVersionPicker } from './ui/versions.js'

initViewer()
onRender(drawOverlay)
onViewChange(clearLabelCache)
initSurfacePanel()
initMeasureControls()
initViewButtons()
setProjection(view.projection)
new ResizeObserver(() => view.preset ? setView(view.preset) : resize()).observe($('stage'))
initLevelInputs()
initBeamControls(() => setMeasureMode('setout'))
initParameterInputs()
initLayerPresets()
initTabs()
initReports()
initMenuAndFullScreen()
initResetButtons()
initVersionPicker()

refresh()
setView('Isometric')
restoreWorkspace()
window.addEventListener('pagehide', saveWorkspace)
document.addEventListener('visibilitychange', () => { if (document.hidden) saveWorkspace() })
