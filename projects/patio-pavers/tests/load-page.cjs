// Loads the built index.html in Node with a stub DOM and renderer, for UI tests. Returns { el, labels, made, listeners, storage, windowEvents }.
// el: elements by id · labels: canvas fillText calls · made: elements created by the page · listeners: canvas pointer handlers.
const fs = require('fs')
module.exports = function load(file, { storage = {} } = {}) {
  const html = fs.readFileSync(file, 'utf8')
  const el = {}, labels = [], made = []
  function element() {
    const context = new Proxy({ fillText: value => labels.push(value), measureText: t => ({ width: String(t).length * 7 }) }, { get: (o, k) => o[k] || (() => {}) })
    return { set id(k) { el[k] = this }, dataset: {}, style: {}, classList: { toggle() {}, add() {}, remove() {} }, children: [], clientWidth: 950, clientHeight: 660, append(...c) { this.children.push(...c) }, appendChild() {}, getContext: () => context, add(o) { (this.options ??= []).push(o) }, addEventListener() {}, removeEventListener() {}, setAttribute(k, v) { (this.attrs ??= {})[k] = v }, getRootNode() { return this }, value: '', getScreenCTM() { return { inverse() { return {} } } } }
  }
  for (const m of html.split('<script>')[0].matchAll(/<[^>]*?\bid="?([\w-]+)[^>]*>/g)) el[m[1]] = Object.assign(element(), { value: m[0].match(/value="([^"]*)"/)?.[1] || '' })
  const selected = { kind: 'none', surfaceReading: 'surface', fov: '38', mount: 'sleeper', reportType: 'all', layerPreset: 'full' }
  for (const [k, v] of Object.entries(selected)) el[k].value = v
  el.showGrid.checked = el.showValues.checked = el.gridCoords.checked = true
  global.document = { getElementById: id => el[id], createElement: () => { const e = element(); made.push(e); return e }, querySelector: element, addEventListener() {}, removeEventListener() {}, documentElement: element() }
  global.Option = class { constructor(text, value) { this.text = text; this.value = value } }
  global.window = global; global.self = global; global.devicePixelRatio = 1; global.ResizeObserver = class { observe() {} }
  const windowEvents = {}
  global.addEventListener = (type, fn) => { windowEvents[type] = fn }
  global.localStorage = { setItem: (k, v) => storage[k] = v, getItem: k => storage[k] || null }
  global.DOMPoint = class { constructor(x, y) { this.x = x; this.y = y } matrixTransform() { return this } }
  const renderer = { domElement: element(), setPixelRatio() {}, setClearColor() {}, setSize() {}, render() {} }
  renderer.domElement.ownerDocument = document
  const listeners = {}
  renderer.domElement.addEventListener = (type, fn) => { (listeners[type] ??= []).push(fn) }
  renderer.domElement.getBoundingClientRect = () => ({ left: 0, top: 0, width: 950, height: 660 })
  // src/ui/viewer.js uses globalThis.patioTestRenderer instead of WebGL when it is set.
  global.patioTestRenderer = renderer
  new Function(html.split('<script>')[1].split('</script>')[0])()
  delete global.patioTestRenderer
  return { el, labels, made, listeners, storage, windowEvents }
}
