// Cut depths for the angled entry pavers. Depths are measured from the straight house-side edge.
import { LANDING, LANDING_COLUMNS, landingHalfWidth, JOINT, SLEEPER_WIDTH, PATH_EDGE_AT_WALL, ABOVE_BASE } from '../model/site.js'
import { baseTop } from './surfaces.js'

// Left entry: two columns of cut pavers starting at y = 3,675. Each column is [leftEdge, rightEdge] with
// { x, start, end, z0, z1, depth }; depth is measured along the sloping surface.
export function leftCuts(p) {
  const start = 3675
  function edge(x) {
    const end = PATH_EDGE_AT_WALL - x / 10 - (SLEEPER_WIDTH + JOINT) * Math.hypot(1, 0.1)
    const z = y => baseTop(p, x, y, 'Left') + ABOVE_BASE
    return { x, end, start, z0: z(start), z1: z(end), depth: Math.hypot(end - start, z(end) - z(start)) }
  }
  return [10, 620].map(x => [edge(x), edge(x + 600)])
}

// Right entry: plan depth from the cut row's house edge (LANDING.joint + 10) to 10 mm short of the path sleeper at x.
export const landingCutDepth = x => PATH_EDGE_AT_WALL - x / 10 - (SLEEPER_WIDTH + JOINT) * Math.sqrt(1.01) - (LANDING.joint + JOINT)

// [{ name, width, x0, x1, depth0, depth1 }] for the two angled landing pieces.
export function landingCuts(p) {
  const half = landingHalfWidth(p)
  return LANDING_COLUMNS.map(column => {
    const x0 = column.centre - column.half(half), x1 = column.centre + column.half(half)
    return { name: column.name, width: column.width, x0, x1, depth0: landingCutDepth(x0), depth1: landingCutDepth(x1) }
  })
}
