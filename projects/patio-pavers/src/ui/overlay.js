// 2D canvas overlay with labels and dimension lines for the selected Measure mode.
import { Vector4 } from 'three'
import { $, state, beamHeight } from './state.js'
import { view, viewport } from './viewer.js'
import { setout, CORNER_NAMES } from '../model/setout.js'
import { pathSleepers } from '../model/path.js'
import { LANDING, pathEdge, pathLevel, pathTimberLevel, patioLevel, sideSleeperLevel, LANDING_COLUMNS, landingHalfWidth } from '../model/site.js'
import { zones, zoneAt, surfaceLevel, visibleSurface, stakeGrid } from '../calc/surfaces.js'
import { sleeperLength } from '../calc/timber.js'
import { leftCuts, landingCutDepth } from '../calc/cuts.js'
import { tape, signed, signedTenth, coordinates } from '../calc/format.js'
import { renderSurfacePanel, measuringSurface, isStakeMode, divisions, readingLevel } from './surface-panel.js'

const BLUE = '#064663', GREEN = '#00665b', BROWN = '#88431b', GRID = '#087364'

// Label offsets from the previous frame, keyed by "mode:label index", so labels do not jump while orbiting.
const labelCache = new Map()
export const clearLabelCache = () => labelCache.clear()

// Readable position for each set-out point label: [dx, dy] in px.
const SETOUT_OFFSETS = {
  A: [0, 20], B: [0, 22], C: [-30, 32], D: [0, 44], J1: [0, 21], J2: [0, 21], J3: [0, 21], K: [-25, 14], U: [0, -22], V: [0, -23], W: [-75, -21],
  X: [-116, -52], Y: [-58, 0], Z: [-58, 0], AA: [-55, -14], AB: [0, -36], AC: [0, 24],
  TL: [-36, -25], TR: [36, -25], BL: [-36, 25], BR: [36, 25],
}

// Legend text shown under the model for each mode.
export const LEGENDS = {
  aggregate: 'Tape from working beam · ↑ above · mm',
  timber: 'Sleeper IDs · Longest edge × height × thickness (mm) · Rounded, no cutting allowance',
  sizes: 'Plan dimensions · mm',
  levels: 'Path (green) and timber (brown) · mm from A · * estimated',
  risers: 'Rise from path (green) and upper edge above entry (brown) · mm',
  cuts: 'Both entries · widths and cut depths in mm',
}

export function drawOverlay() {
  renderSurfacePanel()
  const canvas = $('overlay')
  const on = $('measure').checked
  canvas.hidden = !on
  if (!on) return

  const { w: W, h: H } = viewport()
  const dpr = Math.min(2, devicePixelRatio)
  const small = W < 520
  const ctx = canvas.getContext('2d')
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
    canvas.width = Math.round(W * dpr)
    canvas.height = Math.round(H * dpr)
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)
  const mode = $('kind').value
  const p = state.params
  const camera = view.camera
  const placed = [] // label boxes already placed: [x, y, halfWidth, halfHeight]
  const drawLater = [] // label boxes are painted last so leader lines stay underneath
  let labelIndex = 0
  ctx.font = 'bold ' + (small ? 12 : 14) + 'px system-ui'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Clip-space vector to [screenX, screenY, depth, clip].
  const toScreen = v => [(1 + v.x / v.w) * W / 2, (1 - v.y / v.w) * H / 2, v.z / v.w, v]
  // Plan point and level (mm) to screen.
  const project = (x, y, z) => toScreen(new Vector4(x - 3125, 2100 - y, z, 1).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix))
  const onScreen = ([x, y, depth]) => Math.abs(depth) <= 1 && x >= -2 && x <= W + 2 && y >= -2 && y <= H + 2

  function strokeLine(x1, y1, x2, y2, color) {
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.lineWidth = 3.6
    ctx.strokeStyle = '#ffffffd9'
    ctx.stroke()
    ctx.lineWidth = 1.6
    ctx.strokeStyle = color
    ctx.stroke()
  }
  function dot(x, y, color) {
    ctx.beginPath()
    ctx.arc(x, y, 3.3, 0, 7)
    ctx.fillStyle = color
    ctx.fill()
    ctx.lineWidth = 1.3
    ctx.strokeStyle = 'white'
    ctx.stroke()
  }

  // A rounded label near (x, y). "|" separates extra lines in a smaller font. The label moves to the nearest
  // free spot that does not overlap earlier labels, with a leader line if it ends up away from its point.
  function placeLabel(x, y, text, color, dx = 0, dy = 0) {
    const lines = text.split('|'), reading = lines[0], secondary = lines.slice(1)
    const halfW = Math.max(...lines.map(line => ctx.measureText(line).width)) / 2 + 6
    const halfH = secondary.length ? (small ? 17 : 19) + (secondary.length - 1) * 7 : small ? 10 : 12
    const key = mode + ':' + labelIndex
    const previous = labelCache.get(key)
    const wantX = x + dx, wantY = y + dy
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
    const preferX = previous ? wantX + previous[0] * 0.72 : wantX
    const preferY = previous ? wantY + previous[1] * 0.72 : wantY
    const xs = [preferX], ys = [preferY]
    for (const [px, py, pw, ph] of placed) xs.push(px - pw - halfW - 4, px + pw + halfW + 4), ys.push(py - ph - halfH - 4, py + ph + halfH + 4)
    let bestX, bestY, bestDistance = Infinity
    for (const cx of xs) for (const cy of ys) {
      const lx = clamp(cx, halfW + 2, W - halfW - 2), ly = clamp(cy, halfH + 2, H - halfH - 2)
      const distance = (lx - preferX) ** 2 + (ly - preferY) ** 2
      if (distance >= bestDistance) continue
      if (placed.some(([px, py, pw, ph]) => Math.abs(px - lx) < halfW + pw + 3 && Math.abs(py - ly) < halfH + ph + 3)) continue
      bestDistance = distance
      bestX = lx
      bestY = ly
    }
    if (bestX === undefined) {
      bestX = clamp(wantX, halfW + 2, W - halfW - 2)
      bestY = clamp(wantY, halfH + 2, H - halfH - 2)
    }
    labelCache.set(key, [bestX - wantX, bestY - wantY])
    placed.push([bestX, bestY, halfW, halfH])
    if (Math.abs(bestX - x) > halfW || Math.abs(bestY - y) > halfH) strokeLine(x, y, bestX, bestY, color)
    drawLater.push(() => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.roundRect(bestX - halfW, bestY - halfH, halfW * 2, halfH * 2, 5)
      ctx.fill()
      ctx.lineWidth = 1
      ctx.strokeStyle = 'white'
      ctx.stroke()
      ctx.fillStyle = 'white'
      ctx.fillText(reading, bestX, bestY + (secondary.length ? -7 - (secondary.length - 1) * 7 : 0.5))
      if (secondary.length) {
        const font = ctx.font
        ctx.font = (small ? 11 : 12) + 'px system-ui'
        secondary.forEach((line, index) => ctx.fillText(line, bestX, bestY + 8 - (secondary.length - 1) * 7 + index * 14))
        ctx.font = font
      }
    })
  }

  // Clips the segment a-b (projected points) to the view volume.
  // Returns [screenStart, screenEnd, startUnclipped, endUnclipped] or undefined when fully outside.
  function clip(a, b) {
    const from = a[3], to = b[3]
    let t0 = 0, t1 = 1
    for (const axis of ['x', 'y', 'z']) for (const sign of [-1, 1]) {
      const da = from.w + sign * from[axis], db = to.w + sign * to[axis]
      if (da < 0 && db < 0) return
      if (da < 0) t0 = Math.max(t0, da / (da - db))
      if (db < 0) t1 = Math.min(t1, da / (da - db))
    }
    if (!(t0 > t1)) return [toScreen(from.clone().lerp(to, t0)), toScreen(from.clone().lerp(to, t1)), t0 === 0, t1 === 1]
  }

  // Dimension line from a to b, drawn `offset` px to one side, with extension lines and a centred label.
  function dimension(a, b, text, offset = 0, color = BLUE) {
    labelIndex++
    const clipped = clip(a, b)
    if (!clipped) return
    const [[x1, y1], [x2, y2], startShown, endShown] = clipped
    const length = Math.hypot(x2 - x1, y2 - y1)
    const nx = (y1 - y2) / Math.max(18, length), ny = (x2 - x1) / Math.max(18, length)
    const sx = x1 + offset * nx, sy = y1 + offset * ny, ex = x2 + offset * nx, ey = y2 + offset * ny
    strokeLine(sx, sy, ex, ey, color)
    const side = Math.sign(offset || 1)
    for (const [px, py, shown] of [[sx, sy, startShown], [ex, ey, endShown]]) {
      if (shown) strokeLine(px - nx * (offset + side * 4), py - ny * (offset + side * 4), px + nx * side * 5, py + ny * side * 5, color)
    }
    if (length < 8) dot((sx + ex) / 2, (sy + ey) / 2, color)
    placeLabel((sx + ex) / 2, (sy + ey) / 2, text, color, 0, -Math.min(20, Math.max(0, ctx.measureText(text).width + 15 - length)))
  }

  // A dot and label at a projected point.
  function marker(point, text, color, dx, dy) {
    labelIndex++
    if (onScreen(point)) {
      dot(point[0], point[1], color)
      placeLabel(point[0], point[1], text, color, dx, dy)
    }
  }

  const path = x => pathLevel(p, x)
  const pathTimber = x => pathTimberLevel(p, x)
  const patio = (x, y) => patioLevel(p, x, y)
  const onPathEdge = x => project(x, pathEdge(x), pathTimber(x))
  const onPatio = (x, y) => project(x, y, patio(x, y))
  const gap = small ? 13 : 21 // dimension offset in px

  if (measuringSurface()) {
    const nx = divisions('aggX'), ny = divisions('aggY')
    const stakes = isStakeMode()
    const onSurface = (x, y, zone) => project(x, y, surfaceLevel(p, x, y, zone))
    const gridLine = (a, b) => {
      const clipped = clip(a, b)
      if (clipped) strokeLine(...clipped[0].slice(0, 2), ...clipped[1].slice(0, 2), GRID)
    }
    for (const [zone, left, right, top, bottom] of zones()) {
      const corners = [[left, top], [right, top], [right, bottom(right)], [left, bottom(left)]].map(([x, y]) => onSurface(x, y, zone))
      if (visibleSurface(p)[0] === 'Prepared ground' && corners.every(c => c[3].w > 0)) {
        ctx.beginPath()
        corners.forEach(([x, y], j) => j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))
        ctx.closePath()
        ctx.fillStyle = 'rgba(151,110,65,.55)'
        ctx.fill()
      }
      if ($('showGrid').checked) corners.forEach((c, j) => gridLine(c, corners[(j + 1) % 4]))
    }
    if ($('showGrid').checked) {
      for (let j = 1; j < nx; j++) gridLine(onSurface(4890 * j / nx, 0, 'Main'), onSurface(4890 * j / nx, 3060, 'Main'))
      for (let j = 1; j < ny; j++) gridLine(onSurface(0, 3060 * j / ny, 'Main'), onSurface(4890, 3060 * j / ny, 'Main'))
    }
    const beam = beamHeight()
    if (state.spot && zoneAt(...state.spot)) {
      const zone = zoneAt(...state.spot)
      marker(
        onSurface(...state.spot, zone),
        (stakes ? 'String ' : '') + tape(readingLevel(p, ...state.spot, zone), beam)
          + (stakes ? '|Surface ' + tape(surfaceLevel(p, ...state.spot, zone), beam) : '')
          + '|' + coordinates(...state.spot),
        BROWN, 0, -26,
      )
    }
    if ($('showValues').checked) for (const [x, y, zone, id] of stakeGrid(nx, ny)) {
      const height = readingLevel(p, x, y, zone)
      marker(
        onSurface(x, y, zone),
        (stakes ? id + ' · String ' : '') + tape(height, beam).replace(' mm', '')
          + (stakes ? '|Surface ' + tape(surfaceLevel(p, x, y, zone), beam).replace(' mm', '') : '')
          + ($('gridCoords').checked ? '|' + coordinates(x, y) : ''),
        height > beam ? BROWN : BLUE, 0, $('gridCoords').checked ? 24 : 15,
      )
    }
  } else if (mode === 'setout') {
    const { boards, points } = setout(p)
    const piece = $('pieceId').value
    const rows = piece ? boards[piece].map((corner, i) => [CORNER_NAMES[i], piece, ...corner]) : points
    for (const [id, , x, y, z] of rows) {
      marker(project(x, y, z), id + '  ' + tape(z, beamHeight()) + ($('elev').checked ? ' · A ' + signed(z) : ''), id === 'AB' || id === 'AC' ? BROWN : BLUE, ...SETOUT_OFFSETS[id])
    }
  } else if (mode === 'timber') {
    const boards = setout(p).boards
    const dimensionText = id => id + ' · ' + Math.round(sleeperLength(boards[id])) + ' × 200 × 75'
    const label = id => dimensionText(id) + (boards[id + '2'] ? '|' + dimensionText(id + '2') : '')
    // [x, y, id]: where each sleeper's label is anchored.
    for (const [x, y, id] of [[2242, 3088, 'G'], [4115, 3088, 'F'], [4927, 1900, 'S'], [4927, 375, 'H'], [5607, 2192, 'T'], [1257, 3530, 'L'], [4917, 3335, 'R'], [6212, 2800, 'E']]) {
      const z = ['E', 'T'].includes(id) ? pathTimber(x) : ['R', 'L'].includes(id) ? sideSleeperLevel(p, x, y) : patio(x, y)
      marker(project(x, y, z), label(id), 'FS'.includes(id) ? GREEN : 'RT'.includes(id) ? BROWN : BLUE, 0, 0)
    }
    for (const { id, x0, x1 } of pathSleepers(p)) { const x = (x0 + x1) / 2; marker(project(x, pathEdge(x) - 38, pathTimber(x)), dimensionText(id), BLUE, 0, 15) }
  } else if (mode === 'sizes') {
    dimension(project(0, 0, 650), project(6250, 0, 650), '6,250', -gap)
    for (const [a, b, text] of [[4965, 6250, '1,285'], [1230, 4965, '3,735'], [0, 1230, '1,230']]) dimension(onPathEdge(a), onPathEdge(b), text, gap, GREEN)
    dimension(project(0, 0, 650), project(0, 4155, 650), '4,155', gap)
    dimension(onPatio(6250, 0), onPathEdge(6250), '3,530', -gap)
    dimension(onPatio(0, 1530), onPatio(4890, 1530), '4,890')
    dimension(onPatio(1790, 0), onPatio(1790, 3060), '3,060')
    dimension(onPatio(4890, 0), onPatio(4890, LANDING.top), LANDING.top.toLocaleString('en-NZ'), gap)
    // Sleeper spans in plan, without grade or cutting allowances.
    const { H, G, F, S, E } = setout(p).boards
    const span = (start, end, axis, offset) => dimension(project(...start), project(...end), Math.round(Math.abs(end[axis] - start[axis])).toLocaleString('en-NZ'), offset, GREEN)
    span([0, 0, patio(0, 0)], H[0], 0, -gap)
    span(G[0], F[1], 0, gap)
    span(H[1], S[3], 1, -gap)
    span(E[0], E[2], 1, gap)
  } else if (mode === 'levels') {
    for (const [i, x] of [0, 1230, 4965, 6250].entries()) {
      marker(project(x, pathEdge(x), path(x)), ['A', 'B*', 'C*', 'D'][i] + ' ' + signedTenth(path(x)), GREEN, 0, 25)
      marker(onPathEdge(x), signedTenth(pathTimber(x)), BROWN, 0, -24)
    }
  } else if (mode === 'risers') {
    for (const [x, y] of [[4965, 3135], [4965, LANDING.top]]) {
      const upper = onPatio(x, y), lower = project(x, y, pathTimber(x)), clipped = clip(upper, lower)
      if (clipped) strokeLine(...clipped[0].slice(0, 2), ...clipped[1].slice(0, 2), BROWN)
      marker(clipped ? clipped[0] : upper, signedTenth(patio(x, y) - pathTimber(x)), BROWN, 0, -22)
    }
    for (const x of [4965, 6250]) marker(onPathEdge(x), signedTenth(pathTimber(x) - path(x)), GREEN, 0, 26)
  } else {
    // Paver cuts.
    for (const [left, right] of leftCuts(p)) {
      const start = edge => project(edge.x, edge.start, edge.z0)
      dimension(start(left), start(right), '600', -gap)
      for (const edge of [left, right]) dimension(start(edge), project(edge.x, edge.end, edge.z1), edge.depth.toFixed(1), edge === left ? gap : -gap)
    }
    const onEntry = (x, y) => project(x, y, pathTimber(x))
    const half = landingHalfWidth(p)
    const [inner, outer] = LANDING_COLUMNS.map(c => [c.centre - c.half(half), c.centre + c.half(half)])
    const first = LANDING.top + 10, cutRow = LANDING.joint + 10
    for (const [i, [x0, x1]] of [inner, outer].entries()) dimension(onEntry(x0, cutRow), onEntry(x1, cutRow), i ? '580' : '600', -gap)
    dimension(onEntry(inner[0], first), onEntry(inner[1], first), '600', -gap)
    dimension(onEntry(outer[0], first), onEntry(outer[1], first), '580', -gap)
    for (const y of [first, first + 610]) dimension(onEntry(outer[1], y), onEntry(outer[1], y + 600), '600', -gap)
    for (const x of [inner[0], inner[1], outer[1]]) dimension(onEntry(x, cutRow), onEntry(x, cutRow + landingCutDepth(x)), signedTenth(landingCutDepth(x)), x < 5000 ? gap : -gap)
    dimension(onPathEdge(4965), onPathEdge(6250), '1,285', gap, GREEN)
  }
  drawLater.forEach(draw => draw())
}
