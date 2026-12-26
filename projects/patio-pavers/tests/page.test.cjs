// Drives the built index.html with a stub DOM: surface levels, stake mode, beam changes, reports and workspace.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const load = require('./load-page.cjs')

const file = path.join(__dirname, '..', 'index.html')

test('surface levels and string-line stakes', () => {
  const { el, labels, listeners } = load(file)
  const row = (id, x, y, z, reading) => {
    const found = '<tr><td>' + id + '</td><td>' + x + '</td><td>' + y + '</td><td>' + z + '</td><td>' + reading + '</td>'
    assert(el.aggRows.innerHTML.includes(found), found + ' actual ' + el.aggRows.innerHTML.slice(0, 250))
  }
  el.tabMeasure.onclick()
  el.kind.value = 'aggregate'
  el.kind.onchange()
  assert.equal(+el.beam.value, 140)
  assert(el.blockRow.hidden)
  row('Main', 0, 0, 135.2, '↓ 4.8 mm')

  el.surfaceReading.value = 'stakes'
  el.surfaceReading.onchange()
  assert(!el.seePaving.checked && !el.seeMortar.checked && !el.seeBase.checked)
  assert.equal(el.aggSurfaceTapeHead.hidden, false)
  assert.match(el.stakeGuide.textContent, /String line equals finished paving/)
  row('A1 · Main', 0, 0, 135.2, '↓ 4.8 mm')
  row('A4 · Main', 4890, 0, 37.4, '↓ 102.6 mm')
  assert(labels.includes('A1 · String ↓ 4.8'))
  assert(labels.includes('Surface ↓ 124.8'))

  el.stakeBlock.value = '150'; el.stakeBlock.onchange()
  row('A1 · Main', 0, 0, 165.2, '↑ 25.2 above mm')
  el.stakeBlock.value = '-1'; el.stakeBlock.onchange()
  assert.equal(+el.stakeBlock.value, 150)
  el.stakeBlock.value = '120'; el.stakeBlock.onchange()

  // Moving the beam changes tape readings, not levels.
  el.mount.value = 'manual'; el.mount.onchange()
  el.beam.value = '200'; el.beam.oninput()
  row('A1 · Main', 0, 0, 135.2, '↓ 64.8 mm')
  // Each layer with its matching block keeps the string at finished paving.
  for (const [id, block] of [['seeBase', '60'], ['seeMortar', '37'], ['seePaving', '0']]) {
    el[id].checked = true; el[id].onchange()
    el.stakeBlock.value = block; el.stakeBlock.onchange()
    row('A1 · Main', 0, 0, 135.2, '↓ 64.8 mm')
  }

  for (const type of ['pointerdown', 'pointerup']) listeners[type][0]({ isPrimary: true, clientX: 475, clientY: 330 })
  assert.match(el.aggSpot.textContent, /laser to string.*laser to surface/)

  el.aggX.value = '4'; el.aggX.onchange()
  row('A5 · Main', 4890, 0, 37.4, '↓ 162.6 mm')
  assert.match(el.aggRows.innerHTML, /L1 · Left/)
  assert.match(el.aggRows.innerHTML, /R1 · Landing/)

  el.reportDialog.showModal = () => { el.reportDialog.open = true }
  el.reportType.value = '3'; el.reports.onclick()
  assert.match(el.reportBody.innerHTML, /String-line stake marks/)
  el.surfaceReading.value = 'surface'; el.surfaceReading.onchange()
  assert(el.blockRow.hidden)
  el.reportType.onchange()
  assert(!el.reportBody.innerHTML.includes('String-line stake marks'))
})

test('sleeper stock, reports and reset', () => {
  const { el } = load(file)
  assert.equal(el.usage.textContent, '10 sleepers · 1 spare')
  assert.match(el.stockRows.innerHTML, /R 535/)
  assert.match(el.stockRows.innerHTML, /P1 whole · recut left end plumb at x 0/)
  el.reportDialog.showModal = () => { el.reportDialog.open = true }
  el.reportType.value = 'all'; el.reports.onclick()
  assert.equal((el.reportBody.innerHTML.match(/<section>/g) || []).length, 5)
  assert.match(el.reportBody.innerHTML, /P3   ·   WHOLE/)
  assert.match(el.reportBody.innerHTML, /PATIO V\d+ &nbsp; \/ &nbsp; 1 OF 5/)
  el.extra.checked = false; el.extra.onchange()
  assert.match(el.summary.innerHTML, /11 sleeper pieces/)
  el.reset.onclick()
  assert.match(el.summary.innerHTML, /15 sleeper pieces/)
})

test('workspace is saved on pagehide and restored on load', () => {
  const storage = {}
  const first = load(file, { storage })
  first.el.tabConfigure.onclick()
  first.el.flat.value = 'level'; first.el.flat.onchange()
  first.el.layerPreset.value = 'timber'; first.el.layerPreset.onchange()
  first.windowEvents.pagehide()
  const saved = JSON.parse(Object.values(storage)[0])
  assert.equal(saved.tab, 'Configure')
  assert.equal(saved.flat, true)
  const second = load(file, { storage })
  assert.equal(second.el.paneConfigure.hidden, false)
  assert.equal(second.el.flat.value, 'level')
  assert.equal(second.el.paving.checked, false)
  assert.equal(second.el.wood.checked, true)
})
