// Remembers the tab, entry profile, layers and camera between visits (localStorage), and the menu / full-screen buttons.
import { $, state, STORAGE_KEY } from './state.js'
import { LAYER_NAMES } from '../model/params.js'
import { view, resize, setProjection, markView } from './viewer.js'
import { refresh } from './refresh.js'
import { switchTab } from './controls.js'

export function saveWorkspace() {
  try {
    const { camera, controls } = view
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      tab: state.activeTab,
      flat: state.params.flat,
      layers: Object.fromEntries(LAYER_NAMES.map(k => [k, state.params[k]])),
      preset: $('layerPreset').value,
      position: camera.position.toArray(),
      target: controls.target.toArray(),
      zoom: camera.zoom,
      projection: view.projection,
      fov: view.fov,
    }))
  } catch {}
}

export function restoreWorkspace() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!saved) return
    if (['View', 'Measure', 'Configure'].includes(saved.tab)) switchTab(saved.tab)
    if (typeof saved.flat === 'boolean') {
      state.params.flat = saved.flat
      $('flat').value = saved.flat ? 'level' : 'sloped'
    }
    for (const k of LAYER_NAMES) if (typeof saved.layers?.[k] === 'boolean') $(k).checked = state.params[k] = saved.layers[k]
    $('layerPreset').value = saved.preset || 'custom'
    refresh()
    if (![saved.position, saved.target].every(v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite))) return
    if ([24, 38, 55].includes(saved.fov)) view.fov = $('fov').value = saved.fov
    markView('')
    setProjection(saved.projection === 'Perspective' ? 'Perspective' : 'Orthographic')
    view.controls.target.fromArray(saved.target)
    view.camera.position.fromArray(saved.position)
    if (saved.zoom > 0 && Number.isFinite(saved.zoom)) view.camera.zoom = saved.zoom
    view.controls.update()
    resize()
  } catch {}
}

function setMenuHidden(hidden) {
  $('sidebar').hidden = hidden
  $('collapse').textContent = hidden ? 'Show menu' : 'Hide menu'
  $('collapse').setAttribute('aria-expanded', String(!hidden))
  resize()
}

// Full screen hides the menu and asks the browser for native full screen. Where that is unavailable
// or denied, the page still switches to the expanded layout.
export function initMenuAndFullScreen() {
  $('collapse').onclick = () => setMenuHidden(!$('sidebar').hidden)
  const root = document.documentElement, button = $('fullScreen')
  let expanded = false, previousHidden = false
  function display(active) {
    expanded = active
    $('view').dataset.expanded = active ? 'yes' : 'no'
    const label = active ? 'Exit full screen' : 'Full screen'
    button.title = label
    button.setAttribute('aria-label', label)
    $('screenIcon').setAttribute('d', active ? 'M3 9h6V3M15 3v6h6M3 15h6v6M15 21v-6h6' : 'M9 3H3v6M15 3h6v6M3 15v6h6M21 15v6h-6')
    setMenuHidden(active || previousHidden)
  }
  button.onclick = async () => {
    if (expanded) {
      if (document.fullscreenElement === root) {
        try { await document.exitFullscreen() } catch { return }
      }
      if (expanded) display(false)
      return
    }
    previousHidden = $('sidebar').hidden
    display(true)
    if (root.requestFullscreen) {
      try { await root.requestFullscreen() } catch {}
    }
  }
  document.addEventListener('fullscreenchange', () => {
    if (expanded && !document.fullscreenElement) display(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && expanded && !document.fullscreenElement && !$('reportDialog').open) display(false)
  })
}
