// Paved surface areas, their levels at each construction layer, the reading grid and string-line stakes.
import { MAIN, LEFT_ENTRY, LANDING, ABOVE_BASE, PAVER_THICKNESS, innerPathEdge, patioLevel, leftEntryLevel, entryLevel } from '../model/site.js'

// Paved footprints including joints: [name, left x, right x, top y, bottom y as a function of x].
// The landing is split at the joint row so each part has a straight lower edge.
export function zones() {
  return [
    ['Main', 0, MAIN.right, 0, () => MAIN.depth],
    ['Left', 0, LEFT_ENTRY.right, MAIN.depth, innerPathEdge],
    ['Landing', LANDING.left, LANDING.right, LANDING.top, () => LANDING.joint],
    ['Landing', LANDING.left, LANDING.right, LANDING.joint, innerPathEdge],
  ]
}

export function zoneAt(x, y) {
  return zones().find(([, left, right, top, bottom]) => x >= left && x <= right && y >= top && y <= bottom(x))?.[0]
}

// Finished paving level in a zone.
export function finishedLevel(p, x, y, zone) {
  if (zone === 'Landing') return entryLevel(p, x)
  if (zone === 'Left') return leftEntryLevel(p, x, y)
  return patioLevel(p, x, y)
}

// Top of the compacted GAP20 (60 mm below finished paving).
export const baseTop = (p, x, y, zone) => finishedLevel(p, x, y, zone) - ABOVE_BASE

// The top-most layer switched on in the 3D view: [name, depth below finished paving].
export function visibleSurface(p) {
  if (p.paving) return ['Finished paving', 0]
  if (p.mortar) return ['Top of mortar', PAVER_THICKNESS]
  if (p.layers && p.base > 0) return ['Compacted GAP20', ABOVE_BASE]
  return ['Prepared ground', ABOVE_BASE + p.base]
}

// Level of the visible surface.
export const surfaceLevel = (p, x, y, zone) => baseTop(p, x, y, zone) + ABOVE_BASE - visibleSurface(p)[1]

// Reading points: an nx × ny grid over the main patio plus the corners of each entry zone.
// Returns [[x, y, zone], ...]. A point shared by two zones is listed once, under the later zone.
export function gridPoints(nx, ny) {
  const points = new Map()
  for (const [zone, left, right, top, bottom] of zones()) {
    const cols = zone === 'Main' ? nx : 1, rows = zone === 'Main' ? ny : 1
    for (let i = 0; i <= cols; i++) for (let j = 0; j <= rows; j++) {
      const x = left + (right - left) * i / cols, y = top + (bottom(x) - top) * j / rows
      points.set(x + ',' + y, [x, y, zone])
    }
  }
  return [...points.values()]
}

// Grid points with stake ids: A1, A2 ... on the main grid (letter = row from the house, number = column
// from the left), L1 ... on the left entry and R1 ... on the right entry. Returns [[x, y, zone, id], ...].
export function stakeGrid(nx, ny) {
  let left = 0, landing = 0
  const onGrid = (v, size, n) => Math.abs(v / size * n - Math.round(v / size * n)) < 1e-8
  return gridPoints(nx, ny).map(([x, y, zone]) => {
    const main = x <= MAIN.right && y <= MAIN.depth && onGrid(x, MAIN.right, nx) && onGrid(y, MAIN.depth, ny)
    const id = main
      ? String.fromCharCode(65 + Math.round(y / MAIN.depth * ny)) + (1 + Math.round(x / MAIN.right * nx))
      : zone === 'Left' ? 'L' + ++left : 'R' + ++landing
    return [x, y, zone, id]
  })
}

// String-line height at a stake: a fixed `offset` mm above finished paving, whatever layers are shown,
// so the laser-to-string reading only changes with the beam, the design or the offset.
export const stringLevel = (p, x, y, zone, offset) => finishedLevel(p, x, y, zone) + offset

// Instructions for string-line stakes. `depth` is the visible surface's depth below finished paving.
export function stakeInstruction(surface, depth, offset) {
  const gap = offset + depth
  return 'Measure down vertically from the laser to the reading labelled String, and attach the string to that mark. '
    + (offset === 0 ? 'The string is at finished paving' : 'The string is ' + offset + ' mm above finished paving')
    + ' and stays there when layers are switched on or off. '
    + (gap === 0 ? surface + ' is at the string. ' : surface + ' is ' + gap + ' mm below the string: check it with a ' + gap + ' mm block or tape. ')
    + 'The separate Surface reading measures from the laser to ' + surface.toLowerCase() + '. '
    + 'Keep each string within its own surface area; do not bridge changes of slope or steps. '
    + '↑ means the mark is above the laser: raise and recalibrate the beam.'
}

// Intersects a world-space ray with the visible surface. Returns the plan point [x, y], or [-1, -1] for a miss.
export function hitSurface(p, origin, dir) {
  let best = Infinity, hit = null
  const planAt = k => [origin.x + k * dir.x + 3125, 2100 - origin.y - k * dir.y]
  for (const [zone, left, right, top, bottom] of zones()) {
    // The main and landing surfaces are planes, so the height difference is linear along the ray.
    const delta = k => origin.z + k * dir.z - surfaceLevel(p, ...planAt(k), zone === 'Left' ? 'Main' : zone)
    const rate = delta(1) - delta(0)
    if (Math.abs(rate) < 1e-8) continue
    let k = -delta(0) / rate
    if (zone === 'Left') {
      // The left entry is not planar: bisect along the part of the ray inside the strip's bounding box.
      let lo = 0, hi = 150000
      for (const [start, step, min, max] of [[origin.x + 3125, dir.x, left, right], [2100 - origin.y, -dir.y, top, bottom(0)]]) {
        if (Math.abs(step) < 1e-10) {
          if (start < min || start > max) hi = -1
          continue
        }
        const a = (min - start) / step, c = (max - start) / step
        lo = Math.max(lo, Math.min(a, c))
        hi = Math.min(hi, Math.max(a, c))
      }
      const f = v => origin.z + v * dir.z - surfaceLevel(p, ...planAt(v), zone)
      if (hi < lo || f(lo) * f(hi) > 0) continue
      for (let i = 0; i < 36; i++) {
        const mid = (lo + hi) / 2
        if (f(lo) * f(mid) <= 0) hi = mid
        else lo = mid
      }
      k = (lo + hi) / 2
    }
    const [x, y] = planAt(k)
    if (k >= 0 && k < best && x >= left && x <= right && y >= top && y <= bottom(x)) {
      best = k
      hit = [x, y]
    }
  }
  return hit || [-1, -1]
}
