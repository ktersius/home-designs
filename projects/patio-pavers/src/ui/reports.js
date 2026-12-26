// Construction reports dialog: five printable reports built from the current model.
import { $, state, beamHeight } from './state.js'
import { VERSION } from '../version.js'
import { setout } from '../model/setout.js'
import { STOCK_BOARDS, STOCK_LENGTH, ABOVE_BASE } from '../model/site.js'
import { cutPlan, cutList, SAW_KERF } from '../calc/timber.js'
import { gridPoints, stakeGrid, visibleSurface, baseTop, surfaceLevel, stakeInstruction } from '../calc/surfaces.js'
import { tape, tenth } from '../calc/format.js'
import { isStakeMode, divisions, readingLevel } from './surface-panel.js'

const TITLES = ['Sleeper cutting list', 'Paver cutting list', 'Excavation and fill', 'Measurement schedule', 'Stair garden section']

// SVG cutting sheets: six stock boards per A4 page, blanks drawn to scale from the left end.
function sleeperLayout(p) {
  const plan = cutPlan(cutList(p)), n = Math.max(STOCK_BOARDS, plan.length), pages = Math.ceil(n / 6)
  if (plan.some(b => b.left < 0)) return '<p>Oversize blank. Review stock lengths before cutting.</p>'
  const ink = '#153e3c', red = '#ac391b', gray = '#4d6361'
  const text = (x, y, v, size = 15, color = ink, weight = 500, anchor = 'start') => '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="' + weight + '" fill="' + color + '" text-anchor="' + anchor + '">' + v + '</text>'
  const line = (x, y, u, v, c = ink, w = 1) => '<line x1="' + x + '" y1="' + y + '" x2="' + u + '" y2="' + v + '" stroke="' + c + '" stroke-width="' + w + '"/>'
  const X = mm => 40 + mm * 0.3 // 720 px for 2,400 mm
  let out = ''
  for (let page = 0; page < pages; page++) {
    const pattern = 'waste' + page
    out += '<svg class="cutSheet" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1100" width="210mm" height="288.75mm" font-family="DejaVu Sans, sans-serif" role="img" aria-label="Sleeper cutting plan, sheet ' + (page + 1) + '"><defs><pattern id="' + pattern + '" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="#849491" stroke-width="1.5"/></pattern></defs><rect width="800" height="1100" fill="white"/>'
    out += text(40, 36, 'PATIO   /   V' + VERSION + '     •     TIMBER', 14, gray, 700) + text(760, 36, 'SHEET  ' + (page + 1) + ' / ' + pages, 14, gray, 700, 'end')
    out += text(40, 80, 'Sleeper cutting plan', 34, ink, 700) + text(760, 78, '2,400 × 200 × 75 mm', 18, ink, 600, 'end')
    out += text(40, 110, plan.length + ' boards required   /   ' + (plan.length > STOCK_BOARDS ? (plan.length - STOCK_BOARDS) + ' short' : (STOCK_BOARDS - plan.length) + ' spare') + '     •     All dimensions in mm. Mark from the same left end.', 15)
    out += line(40, 135, 58, 135, red, 3) + text(67, 140, 'Saw mark from zero', 14, red, 700) + text(289, 140, '↔  Blank length', 14, ink, 700) + '<rect x="531" y="125" width="30" height="16" fill="url(#' + pattern + ')" stroke="#788580"/>' + text(572, 140, 'Offcut', 14, gray, 700)
    for (let i = page * 6; i < Math.min(n, page * 6 + 6); i++) {
      const { cuts, left } = plan[i] || { cuts: [], left: STOCK_LENGTH }
      const y = 164 + (i % 6) * 136
      if (cuts[0]?.whole) {
        out += '<g class="stockCard" transform="translate(0 ' + y + ')">' + line(40, 0, 760, 0, '#c4d0cd') + text(40, 24, 'SLEEPER  ' + String(i + 1).padStart(2, '0'), 15, ink, 700)
          + '<rect class="blank" x="40" y="42" width="720" height="42" fill="#b8ded3"/>' + text(400, 69, cuts[0].id + '   ·   WHOLE   ·   2,400', 20, ink, 700, 'middle')
          + '<rect x="40" y="42" width="720" height="42" stroke="' + ink + '" stroke-width="1.5" fill="none"/>' + text(400, 112, cuts[0].note, 14, gray, 600, 'middle') + '</g>'
        continue
      }
      out += '<g class="stockCard" transform="translate(0 ' + y + ')">' + line(40, 0, 760, 0, '#c4d0cd') + text(40, 24, 'SLEEPER  ' + String(i + 1).padStart(2, '0'), 15, ink, 700) + text(400, 124, cuts.length ? 'Offcut   ' + left + ' mm' : 'Spare · leave intact', 14, gray, 600, 'middle')
      let pos = 0
      for (const [j, { id, mm }] of cuts.entries()) {
        const end = pos + mm, x = X(pos), r = X(end), mid = (x + r) / 2
        out += '<rect class="blank" x="' + x + '" y="42" width="' + (r - x) + '" height="42" fill="' + ['#b8ded3', '#f5d5a2', '#cbd9ee'][j % 3] + '"/>'
        out += text(mid, 69, id, 22, ink, 700, 'middle')
        out += line(x, 88, x, 106) + line(r, 88, r, 106) + line(x, 98, mid - 28, 98) + line(mid + 28, 98, r, 98)
        out += '<path fill="' + ink + '" d="M' + x + ' 98l8 -4v8z M' + r + ' 98l-8 -4v8z"/>' + text(mid, 104, mm, 16, ink, 700, 'middle')
        // Saw mark, measured from the left end including earlier kerfs.
        out += '<g class="kerf" data-mark="' + end + '">' + line(r, 33, r, 85, red, 2.4) + '<path d="M' + r + ' 44l-6 -10h12z" fill="' + red + '"/>' + text(r, 27, end, 17, red, 700, 'middle') + '</g>'
        pos = end + SAW_KERF
      }
      if (cuts.length) out += '<rect x="' + X(pos) + '" y="42" width="' + left * 0.3 + '" height="42" fill="url(#' + pattern + ')"/>'
      else out += text(400, 69, 'UNCUT   ·   2,400', 18, gray, 700, 'middle')
      out += '<rect x="40" y="42" width="720" height="42" stroke="' + ink + '" stroke-width="1.5" fill="none"/>' + text(40, 124, '0', 13, gray, 600) + text(760, 124, '2,400', 13, gray, 600, 'end') + '</g>'
    }
    out += line(40, 985, 760, 985, ink, 2) + text(40, 1011, 'Mark first, then cut to the right of each red line.', 17, ink, 700)
      + text(40, 1036, 'Marks include 4 mm per previous saw cut. Check blade width and usable board length.', 14)
      + text(40, 1059, 'Blanks include plumb end cuts and 20 mm trim, rounded up to 5 mm. Fit final angles on site.', 14)
      + text(40, 1081, 'Use the written dimensions. Do not measure from the printout.', 13, gray) + '</svg>'
  }
  return out
}

// `type` is 'all' or the report index as a string ('0'-'4').
// Reports 1-4 reuse tables already rendered in the sidebar, so the panels must be up to date.
export function makeReport(type) {
  const p = state.params
  const beam = beamHeight()
  const table = (titles, rows) => '<table><thead><tr>' + titles.map(t => '<th>' + t + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table>'
  const row = values => '<tr>' + values.map(x => '<td>' + x + '</td>').join('') + '</tr>'
  const { points, boards } = setout(p)
  const origin = '<p>All dimensions in mm. X runs right along the house, Y towards the path from the inside corner. Heights use concrete A as zero. Beam ' + tenth(beam) + ' mm from A. ↓ Measure down. ↑ Raise the laser before setting out.</p>'
  function part(index, content) {
    if (type !== 'all' && type !== String(index)) return ''
    return '<section><small>PATIO V' + VERSION + ' &nbsp; / &nbsp; ' + (index + 1) + ' OF 5</small><h2>' + TITLES[index] + '</h2>' + content() + '</section>'
  }
  return part(0, () => sleeperLayout(p))
    + part(1, () => '<p>600 × 600 mm blanks · 10 mm joints and perimeter gaps. 44 whole + 6 cut = 50 blanks, allowing one blank per cut piece. A supply of 55 leaves five spare. Keep 40 whole pavers in the main field, two at the left entry and two in the inner landing column.</p>'
      + '<h3>Left entry</h3>' + table(['Position', 'Width', 'Depth L → R'], $('leftCuts').innerHTML)
      + '<h3>Right entry</h3>' + table(['Position', 'Width', 'Depth L → R'], $('cutdata').innerHTML + row(['Inner landing × 2', 600, 'whole']) + row(['Outer landing × 2', 580, 600]))
      + '<p>Face the path from the house. Measure depths along both sides from the straight house-side edge. Join the marks and retain the house side. Verify against the fitted sleepers before cutting.</p>')
    + part(2, () => $('volumes').innerHTML + '<h3>Main patio earthworks</h3>' + ($('estimate').innerHTML || $('estimate').textContent)
      + table(['Front left', 'Front right', 'Centre', 'Strip depth'], row(state.levelInputs.map(input => input.value === '' ? '—' : tenth(+input.value))))
      + '<p>Front and centre readings are measured down from the working beam at ' + tenth(beam) + ' mm above A. Rear heights use the photographic survey. Cut and fill interpolate the four corners of the main patio with optional centre correction. Strip volume is separate. Aggregate covers all paved footprints including joints. Volumes exclude waste, delivery bulking, beds, footings and existing concrete. Entry earthworks are excluded.</p>')
    + part(3, () => {
      const sleeperTops = points.map(([id, joint, x, y, z]) => row([id, joint, tenth(x), tenth(y), tenth(z), tape(z, beam)])).join('')
      // Tape readings to the top of each layer: paver, mortar, GAP20 and prepared ground.
      const grid = gridPoints(divisions('aggX'), divisions('aggY'))
        .map(([x, y, zone]) => row([zone, tenth(x), tenth(y), ...[0, 37, 60, 60 + p.base].map(depth => tape(baseTop(p, x, y, zone) + ABOVE_BASE - depth, beam))])).join('')
      const [surface, depth] = visibleSurface(p)
      const stakes = isStakeMode()
        ? '<h3>String-line stake marks · string ' + state.stringOffset + ' mm above finished paving</h3><p>Target: ' + surface + '. ' + stakeInstruction(surface, depth, state.stringOffset) + '</p>'
          + table(['Stake / area', 'X', 'Y', 'Line level', 'Laser to string', 'Laser to surface'], stakeGrid(divisions('aggX'), divisions('aggY')).map(([x, y, zone, id]) => row([id + ' · ' + zone, tenth(x), tenth(y), tenth(readingLevel(p, x, y, zone)), tape(readingLevel(p, x, y, zone), beam), tape(surfaceLevel(p, x, y, zone), beam)])).join(''))
        : ''
      return origin + '<h3>Sleeper tops</h3>' + table(['ID', 'Joint', 'X', 'Y', 'Height', 'Tape'], sleeperTops)
        + '<h3>Surface tape readings</h3><p>Prepared ground is ' + (60 + p.base) + ' mm below finished paving. Check the beam height against A before use.</p>'
        + table(['Area', 'X', 'Y', 'Paver', 'Mortar', 'GAP20', 'Ground'], grid) + stakes
    })
    + part(4, () => '<p>Section along sleeper S · height reference is the concrete at the stairs. Schematic only.</p>' + $('cutaway').innerHTML + '<p>' + $('checkBed').innerHTML + '</p>' + $('summary').innerHTML
      + '<p>Check the first tread, soil height, roof runoff outlet and support before construction. The section does not verify foundations or structural capacity.</p>')
}

export function initReports() {
  const refreshReport = () => { $('reportBody').innerHTML = makeReport($('reportType').value) }
  $('reports').onclick = () => {
    refreshReport()
    $('reportDialog').showModal()
  }
  $('reportType').onchange = refreshReport
  $('closeReport').onclick = () => $('reportDialog').close()
  $('printReport').onclick = () => window.print()
}
