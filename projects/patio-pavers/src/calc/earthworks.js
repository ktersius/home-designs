// GAP20 quantities and cut / fill for the main patio.
import { MAIN, WIDTH } from '../model/site.js'
import { zones, baseTop } from './surfaces.js'

// Paved footprint areas in m², including joints: { Main, Left, Landing, Total }.
export function areaSummary() {
  const areas = { Main: 0, Left: 0, Landing: 0 }
  for (const [name, left, right, top, bottom] of zones()) areas[name] += (right - left) * ((bottom(left) + bottom(right)) / 2 - top) / 1e6
  areas.Total = areas.Main + areas.Left + areas.Landing
  return areas
}

// Existing ground along the rear wall from the photo survey, after stripping `strip` mm.
// The white peg is taken at x = 0 and the downpipe at x = 6,250. Returns { left, right } at x = 0 and x = 4,890.
export function rearGround(p, strip) {
  const left = p.datum - p.peg - strip
  return { left, right: left - (p.pipe - p.peg) * MAIN.right / WIDTH }
}

// Cut and fill in m³ between existing ground and the formation (underside of GAP20) over the main patio.
// Ground corners (mm from A): rearLeft, rearRight at the house, frontLeft, frontRight at y = 3,060,
// interpolated bilinearly. `centre` adds a pyramid-shaped correction that is zero on the edges.
// Returns [cut, fill, cut + fill].
export function earthTotals(p, rearLeft, rearRight, frontLeft, frontRight, centre) {
  let cut = 0, fill = 0
  const n = 100
  for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
    const x = (col + 0.5) / n, y = (row + 0.5) / n
    const ground = (1 - y) * (rearLeft * (1 - x) + rearRight * x) + y * (frontLeft * (1 - x) + frontRight * x)
      + centre * (1 - Math.abs(2 * x - 1)) * (1 - Math.abs(2 * y - 1))
    const diff = baseTop(p, x * MAIN.right, y * MAIN.depth, 'Main') - p.base - ground
    cut += Math.max(0, -diff)
    fill += Math.max(0, diff)
  }
  return [cut, fill, cut + fill].map(v => v * (MAIN.right / 1000) * (MAIN.depth / 1000) / (1e3 * n * n))
}
