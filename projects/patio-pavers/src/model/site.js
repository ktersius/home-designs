// Fixed site dimensions and the level functions shared by the 3D model and the calculators.
//
// Plan coordinates, all in mm:
//   x  runs right along the house wall from the inside house corner (left wall face) to 6,250.
//   y  runs from the house wall towards the footpath.
// Levels (z) are mm above concrete point A, the path at the left end (x = 0).
// three.js world coordinates are (x - 3125, 2100 - y, z); see toWorld().
//
// `p` is the parameter object from params.js (pathFall, patio, cross, grade, bed, flat, base, ...).
// `cross` is stored as the mm drop over the full 6,250 mm width (the UI shows cross / 62.5 as %).

export const WIDTH = 6250 // house wall length used for the path and cross falls
export const PATH_EDGE_AT_WALL = 4155 // y of the path-side face of the path sleepers at x = 0
export const PATH_SLOPE = 1 / 10 // the path edge moves 1 mm towards the house per 10 mm in x

export const SLEEPER_WIDTH = 75
export const SLEEPER_HEIGHT = 200
export const STOCK_LENGTH = 2400
export const STOCK_BOARDS = 11

export const PAVER = 600
export const JOINT = 10
export const PAVER_THICKNESS = 37
export const MORTAR_THICKNESS = 23
export const ABOVE_BASE = PAVER_THICKNESS + MORTAR_THICKNESS // 60 mm from finished paving to the top of GAP20

export const MAIN = { right: 4890, depth: 3060 } // main paved field: 8 × 5 pavers from (0, 0)
export const LEFT_ENTRY = { right: 1230 } // paved strip between the main field and the path at the left
// Right entry beside the stair garden. T runs across the stair end from STAIR_END to LANDING.top. Two rows of
// whole 600 pavers fill LANDING.top + 10 to LANDING.joint; one angled cut row runs from joint + 10 to 10 mm short
// of the path sleepers.
export const STAIR_END = 1855
const LANDING_TOP = STAIR_END + SLEEPER_WIDTH
export const LANDING = { left: 4965, right: 6175, top: LANDING_TOP, joint: LANDING_TOP + JOINT + 2 * PAVER + JOINT }
export const TIMBER_ROW = 3135 // path-side face of sleepers G and F
// Joints along the H / S side (x 4,890-4,965), staggered so each top joint is screwed into a whole lower piece:
// H 0-750 and S 750-3,060 on top; H2 0-2,310 and S2 2,310-3,060 below.
export const SIDE_JOINT = { top: 750, lower: 2310 }

// Thickness of a 75 mm sleeper measured along y when it runs parallel to the slanted path edge.
export const SLANTED_SLEEPER = SLEEPER_WIDTH * Math.sqrt(1.01)

export const toWorld = (x, y, z) => [x - 3125, 2100 - y, z]

// Path-side face of the path sleepers.
export const pathEdge = x => PATH_EDGE_AT_WALL - x / 10
// House-side face of the path sleepers, where paving and the left and right entries stop.
export const innerPathEdge = x => pathEdge(x) - SLANTED_SLEEPER

// Footpath surface. Falls pathFall mm from A (x = 0) to D (x = 6,250).
export const pathLevel = (p, x) => -p.pathFall * x / WIDTH
// Top of the path sleepers: bed mm above the footpath.
export const edgingLevel = (p, x) => pathLevel(p, x) + p.bed
// Finished right-entry level. With p.flat the entry is level at the height of the edging at the landing's left side.
export const entryLevel = (p, x) => edgingLevel(p, p.flat ? LANDING.left : x)
// Top of the path sleepers including the level P4 run beside a flat entry.
export const pathTimberLevel = (p, x) => edgingLevel(p, p.flat && x > LANDING.left ? LANDING.left : x)
// Finished main patio plane: p.patio at the front left (0, 3060), falling right and away from the house.
export const patioLevel = (p, x, y) => p.patio - p.cross * x / WIDTH + (MAIN.depth - y) * p.grade / 100
// Finished left entry: a straight run in y from the patio front edge (y = 3060) to the path sleeper top.
export const leftEntryLevel = (p, x, y) => y <= MAIN.depth
  ? patioLevel(p, x, y)
  : patioLevel(p, x, MAIN.depth) + (edgingLevel(p, x) - patioLevel(p, x, MAIN.depth)) * (y - MAIN.depth) / (innerPathEdge(x) - MAIN.depth)
// Tops of the side sleepers L and R: from the F/G line (y = 3135) down to the path sleeper top.
export const sideSleeperLevel = (p, x, y) => {
  const start = patioLevel(p, x, TIMBER_ROW)
  return start + (edgingLevel(p, x) - start) * (y - TIMBER_ROW) / (innerPathEdge(x) - TIMBER_ROW)
}
// Half the plan width of a 580 mm landing paver. The paver is 580 mm along the sloping surface.
export const landingHalfWidth = p => 290 / Math.hypot(1, p.flat ? 0 : p.pathFall / WIDTH)
// The two landing columns. The inner column is 600 mm wide along the slope (30/29 of 580), the outer 580 mm.
// `half(h)` turns landingHalfWidth() into the column's plan half-width.
export const LANDING_COLUMNS = [
  { name: 'Beside bed', centre: 5275, width: 600, half: h => h * 30 / 29 },
  { name: 'Corner', centre: 5875, width: 580, half: h => h },
]
