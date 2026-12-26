// Sidebar panels and tables that are recalculated from the parameters.
import { $, state, beamHeight } from './state.js'
import { CROSS_SCALE } from '../model/params.js'
import { setout, CORNER_NAMES } from '../model/setout.js'
import { MAIN, WIDTH, STOCK_BOARDS, ABOVE_BASE, STAIR_END, LANDING } from '../model/site.js'
import { areaSummary, rearGround, earthTotals } from '../calc/earthworks.js'
import { cutPlan, cutList } from '../calc/timber.js'
import { leftCuts, landingCuts } from '../calc/cuts.js'
import { beamDown, tape, signed } from '../calc/format.js'

const STATIONS = [[0, 'A'], [1230, 'B*'], [4965, 'C*'], [6250, 'D']] // path points: x and label

// Measure → Sleeper heights: beam summary, point list and point locations.
export function updateSetoutPanel() {
  const p = state.params
  const beam = beamHeight()
  $('elevHead').hidden = !$('elev').checked
  $('beamInfo').textContent = $('mount').value === 'sleeper'
    ? 'Sleeper ' + p.bed + ' + device ' + $('offset').value + ' = ' + beam + ' mm above concrete A.'
    : 'Beam ' + beam + ' mm from concrete A.'
  const { boards, points } = setout(p)
  const select = $('pieceId'), selected = select.value
  select.innerHTML = '<option value="">All joints</option>' + Object.keys(boards).sort().map(id => '<option>' + id + '</option>').join('')
  select.value = boards[selected] ? selected : ''
  const piece = select.value
  const rows = piece ? boards[piece].map((corner, i) => [CORNER_NAMES[i], piece, ...corner]) : points
  $('marks').innerHTML = rows.map(([id, joint, , , z]) => '<tr><td>' + id + '</td><td>' + joint + '</td>' + ($('elev').checked ? '<td>' + signed(z) + '</td>' : '') + '<td>' + tape(z, beam) + '</td></tr>').join('')
  $('coord').innerHTML = rows.map(([id, , x, y]) => '<tr><td>' + id + '</td><td>' + Math.round(x) + '</td><td>' + Math.round(y) + '</td></tr>').join('')
  $('which').textContent = piece
    ? 'Top face in plan, house at top. TL / TR = top left / right. BL / BR = bottom left / right.'
    : 'B, C and K use the inner face of the path timber. Points AA and AC share the same location at different heights.'
  $('readkey').textContent = '↓ Measure down from the beam. ↑ Target above beam — raise the laser.'
  if ($('kind').value === 'setout') $('legend').textContent = $('readkey').textContent
}

// Configure → gradients, path levels, survey readout, GAP20 quantities and cut / fill.
export function updateEarthworks() {
  const p = state.params
  const beam = beamHeight()
  const crossPercent = p.cross / CROSS_SCALE
  $('slope').textContent = 'Patio falls ' + crossPercent.toFixed(2) + '% to the right and ' + p.grade + '% away from the house. Steepest slope ' + Math.hypot(crossPercent, p.grade).toFixed(2) + '%.'
  $('stations').innerHTML = '<tr><th>Point</th><th>Path</th><th>Timber</th><th>Tape</th></tr>' + STATIONS.map(([x, label], i) => {
    const path = -x * p.pathFall / WIDTH
    const timber = (p.flat && i === 3 ? -4965 * p.pathFall / WIDTH : path) + p.bed
    return '<tr><td>' + label + '</td><td>' + Math.round(path) + '</td><td>' + Math.round(timber) + '</td><td>' + beamDown(path, beam) + '</td></tr>'
  }).join('')
  // 380 mm is the earlier tape reading to soil near the bottom left.
  $('observed').textContent = 'Earlier setup · concrete by stairs ' + Math.round(p.datum - p.stairTape) + ' mm and soil near bottom left ' + Math.round(p.datum - 380) + ' mm. The stair photo sets the bed reference. Both readings are excluded from patio earthworks.'

  const inputs = state.levelInputs
  const strip = Math.max(0, Number(inputs[3].value))
  const { left: rearLeft, right: rearRight } = rearGround(p, strip)
  const pavingAtHouse = p.patio + p.grade * 30.6 // finished level at (0, 0)
  const pavingAtRight = pavingAtHouse - p.cross * MAIN.right / WIDTH
  const level = v => Math.abs(v) < 0.05 ? '0' : (v > 0 ? '+' : '') + Number(v.toFixed(1))
  const cutOrFill = v => Math.abs(v) < 0.05 ? '0' : (v > 0 ? 'Fill ' : 'Cut ') + Math.abs(v).toFixed(1)
  $('volumes').innerHTML = baseTable(p, strip)
  $('readout').innerHTML = '<b>Wall drop ≈ ' + (p.pipe - p.peg) + ' mm</b><table><tr><th>Point</th><th>Ground</th><th>Paving</th></tr>'
    + '<tr><td>White peg</td><td>' + level(rearLeft + strip) + '</td><td>' + level(pavingAtHouse) + '</td></tr>'
    + '<tr><td>Paving end*</td><td>' + level(rearRight + strip) + '</td><td>' + level(pavingAtRight) + '</td></tr>'
    + '<tr><td>Downpipe</td><td>' + level(p.datum - p.pipe) + '</td><td>Garden</td></tr></table>'
    + '<p>*Interpolated at 4,890 mm. Below the base, left / right (mm) · '
    + cutOrFill(pavingAtHouse - ABOVE_BASE - p.base - rearLeft) + ' / ' + cutOrFill(pavingAtRight - ABOVE_BASE - p.base - rearRight) + '.</p>'
  if (inputs.slice(0, 2).some(input => input.value === '')) {
    $('estimate').textContent = 'Volume pending both front readings. No example ground substituted.'
    return
  }
  // Front and centre readings are tape readings down from the beam.
  const [frontLeft, frontRight, centreGround] = inputs.map(input => beam - Number(input.value) - strip)
  const centre = inputs[2].value === '' ? 0 : centreGround - (rearLeft + rearRight + frontLeft + frontRight) / 4
  const totals = earthTotals(p, rearLeft, rearRight, frontLeft, frontRight, centre)
  $('estimate').innerHTML = '<b>Main patio after stripping · m³</b><table><tr><th>Cut</th><th>Fill</th><th>Moved</th></tr><tr>' + totals.map(v => '<td>' + v.toFixed(3) + '</td>').join('') + '</tr></table>'
}

function baseTable(p, strip) {
  const areas = areaSummary()
  return '<b>Compacted GAP20 · ' + p.base + ' mm</b><table><tr><th>Area</th><th>m²</th><th>m³</th></tr>'
    + Object.entries(areas).map(([name, area]) => '<tr><td>' + name + '</td><td>' + area.toFixed(3) + '</td><td>' + (area * p.base / 1e3).toFixed(3) + '</td></tr>').join('')
    + '</table><p>Main patio strip volume ' + (areas.Main * strip / 1e3).toFixed(3) + ' m³. Prepared ground is ' + (60 + p.base) + ' mm below the finished paving.</p>'
}

// Configure → Sleepers and gardens: schematic section along S from the house to the stair end.
// Levels here are relative to the stair concrete (`ref`), not A.
export function updateBedSection() {
  const p = state.params
  const ref = p.datum - p.stairTape
  const wall = p.datum - p.pipe - ref // soil at the house wall
  const end = -p.clearBed // soil at the stair end
  const top = p.patio - 4965 * p.cross / 6250 + 30.6 * p.grade - ref // S top at the house end
  const far = top - STAIR_END / 100 * p.grade // S top at T, STAIR_END mm out
  const low = p.bed - p.pathFall * (p.flat ? 4965 : 6250) / 6250 - ref // T at the concrete side
  const inner = p.bed - p.pathFall * 4965 / 6250 - ref // T at S
  const deep = Math.max(top - wall, far - end, inner - end, low - end)
  const depth = p.extra ? 400 : 200
  const y = z => 78 - z * 0.19
  const bar = (a, c, k, color) => `<path fill="${color}" stroke="#fff" d="M16 ${y(a - k)} L247 ${y(c - k)} v38 L16 ${y(a - k) + 38}Z"/>`
  $('cutaway').innerHTML = `<svg viewBox="0 0 320 188" fill="#183e3b" font-family="system-ui" font-size="11"><text x="15" y="17">House</text><text x="302" y="17" text-anchor="end">Stair end · mm</text>
${bar(top, far, 0, '#087a71')}${p.extra ? bar(top, far, 200, '#78442d') : ''}
<path stroke="white" d="M${16 + 750 * 231 / STAIR_END} ${y(top - 7.5 * p.grade)}v38"/>
<g fill="white" font-weight="bold"><text x="43" y="47">H</text><text x="152" y="52">S</text>${p.extra ? '<text x="110" y="84">H2 · joint with S2 at 2,310 is past T</text>' : ''}</g>
<path d="M16 ${y(wall)}L247 ${y(end)}V140H16Z" fill="#c5a475" fill-opacity=".68" stroke="#84623b"/>
<path d="M247 78h63v12h-63" fill="#acbabd"/><path stroke="#184c4b" stroke-dasharray="3 3" d="M10 78H310"/><text x="253" y="71">0 slab</text>
<text x="21" y="134">Soil ${signed(wall)}</text><text x="235" y="134" text-anchor="end">Soil ${signed(end)}</text>
<text x="16" y="158">750 + ${(STAIR_END - 750).toLocaleString('en-NZ')} mm along the garden</text><text x="16" y="176">Vertical scale enlarged · concrete = 0</text></svg>`
  $('checkBed').innerHTML = `<b>${p.extra ? 'Two courses · 400 mm' : 'One course · 200 mm'}</b><br>At the bed end, S stands ${Math.round(far - end)} mm above soil. T follows the entry, ${signed(low)} mm at the concrete side and ${signed(inner)} mm at S.<br>${depth < deep ? 'Timber falls short by ' : 'Minimum depth below soil is '}${Math.round(Math.abs(depth - deep))} mm along the bed.${end >= 0 ? ' Check soil height against concrete.' : ''} <br>Check the step between entry and concrete. This model leaves it in place.`
}

// Measure → Sleeper IDs: stock usage and blanks per board.
export function updateStock() {
  const rows = cutPlan(cutList(state.params))
  $('usage').textContent = rows.some(r => r.left < 0) ? 'Oversize blank — review lengths' : rows.length + ' sleepers · ' + (STOCK_BOARDS - rows.length) + ' spare'
  const blank = c => c.whole ? c.id + ' ' + c.note : c.id + ' ' + c.mm
  $('stockRows').innerHTML = rows.map((board, i) => '<tr><td>' + (i + 1) + '</td><td>' + board.cuts.map(blank).join(' + ') + '</td><td>' + board.left + '</td></tr>').join('')
}

// Measure → Paver cuts tables.
export function updateCutTables() {
  const p = state.params
  $('leftCuts').innerHTML = leftCuts(p).map(([a, b], i) => '<tr><td>' + (i ? 'Garden side' : 'Wall side') + '</td><td>600</td><td>' + a.depth.toFixed(1) + ' → ' + b.depth.toFixed(1) + '</td></tr>').join('')
  $('cutdata').innerHTML = landingCuts(p).map(c => '<tr><td>' + c.name + '</td><td>' + c.width + '</td><td>' + c.depth0.toFixed(1) + ' → ' + c.depth1.toFixed(1) + '</td></tr>').join('')
}

// Measure → Step heights summary.
export function updateStepSummary() {
  const p = state.params
  // Height of the patio surface above the entry surface at (x, y).
  const rise = (x, y) => p.patio - p.bed + (p.pathFall * (p.flat ? 4965 : x) - p.cross * x) / 6250 + (3060 - y) * p.grade / 100
  const range = (a, b) => Math.min(a, b).toFixed(1) + '–' + Math.max(a, b).toFixed(1)
  const edges = [['Side riser', rise(4965, 3135), rise(4965, LANDING.top)], ['T to entry paving', 0, 0]]
  const highest = Math.max(...edges.flatMap(edge => edge.slice(1)))
  $('summary').innerHTML = '<p><b>' + (Object.keys(setout(p).boards).length + ' sleeper pieces · ' + (p.extra ? '3 doubled runs' : 'all single')) + '</b></p><table><tr><th>Step edge</th><th>Drop (mm)</th></tr>'
    + edges.map(([name, a, b]) => '<tr><td>' + name + '</td><td>' + range(a, b) + '</td></tr>').join('')
    + '</table><p>Across the entry risers, a single sleeper ' + (highest > 200 ? 'falls short by ' + (highest - 200).toFixed(1) + ' mm' : 'extends ' + (200 - highest).toFixed(1) + ' mm below the lower surface')
    + '. This is geometric overlap only. ' + (p.base + 60) + ' mm paving build-up.</p>'
}

// Configure → Entry profile: front elevation of the right entry.
export function updateEntryProfile() {
  const p = state.params
  const drop = p.pathFall * 1285 / 6250 // path fall across the 1,285 mm entry
  const rightEnd = p.bed + (p.flat ? drop : 0) // entry edge above the path at the right
  const y = v => 65 - v * 0.45
  const leftTop = y(p.bed), rightTop = y(rightEnd - drop)
  $('profile').innerHTML = '<p><b>Right entry · front elevation</b><br>1,285 mm wide · vertical scale enlarged</p><svg viewBox="0 0 320 160" style="width:100%;font:13px system-ui" fill="currentColor"><path fill="#ba8657" d="M42 ' + leftTop + ' L278 ' + rightTop + ' V' + y(-drop) + ' L42 65Z"/><path d="M30 63 L290 ' + y(-drop - 4) + '" stroke="#889797" stroke-width="5"/><text x="4" y="50">' + p.bed + '</text><text x="284" y="' + (rightTop + y(-drop)) / 2 + '">' + rightEnd.toFixed(0) + '</text><text x="160" y="147" text-anchor="middle">Height above path (mm)</text></svg>'
  $('note').textContent = p.flat
    ? 'All six pieces and both outer boards are horizontal. The edge meets the garden at ' + p.bed + ' mm above the path and ends at ' + rightEnd.toFixed(1) + ' mm above it. This changes the rise across the entrance.'
    : 'The six pavers and both outer sleepers share one plane, ' + p.bed + ' mm above the path. The entrance ' + (drop < 0 ? 'rises' : 'drops') + ' ' + Math.abs(drop).toFixed(1) + ' mm from left to right (' + Math.abs(p.pathFall / CROSS_SCALE).toFixed(2) + '%). The right sleeper stays level along its length.'
}
