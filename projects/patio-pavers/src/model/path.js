// Path sleepers along the footpath edge: where the joints fall and the 3D corners of each piece.
//
// With a sloping entry the path sleeper tops fall evenly from x 0 to 6,250 and the path edge is straight,
// so the run is laid in as many whole 2,400 boards as fit, one at each end:
//   P1  whole board, its left end recut plumb and parallel to the wall at x 0
//   P2  cut to suit between them, both ends square
//   P3  whole board, its right end recut plumb and parallel to the wall at x 6,250
// Joints are square to the sleeper (in plan and elevation), matching the factory ends of the whole boards.
// A flat entry levels the run beside the landing, so the joints return to L, x 2,980 and the landing,
// with every end plumb and parallel to the wall.
import { WIDTH, LEFT_ENTRY, LANDING, STOCK_LENGTH, SLEEPER_HEIGHT, SLANTED_SLEEPER, pathEdge, innerPathEdge, pathTimberLevel } from './site.js'

export const RECUT = 10 // board length lost recutting one factory end

const sub = (a, b) => a.map((v, i) => v - b[i])
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0)
const unit = v => v.map(c => c / Math.hypot(...v))

// Top centreline of the path sleepers at x, in plan coordinates [x, y, z].
const centre = (p, x) => [x, pathEdge(x) - SLANTED_SLEEPER / 2, pathTimberLevel(p, x)]

// Unit vector along a piece's top centreline, left to right.
export const pathAxis = (p, run) => unit(sub(centre(p, run.x1), centre(p, run.x0)))

// The four corners of one end at x: [house side top, path side top, house side bottom, path side bottom].
function endCorners(p, run, x, square) {
  if (!square) {
    const z = pathTimberLevel(p, x)
    return [[x, innerPathEdge(x), z], [x, pathEdge(x), z], [x, innerPathEdge(x), z - SLEEPER_HEIGHT], [x, pathEdge(x), z - SLEEPER_HEIGHT]]
  }
  const u = pathAxis(p, run)
  const across = unit([-u[1], u[0], 0]).map(v => v * 37.5) // half the 75 mm width, towards the path
  const down = unit([u[1] * across[2] - u[2] * across[1], u[2] * across[0] - u[0] * across[2], u[0] * across[1] - u[1] * across[0]])
  const n = down[2] > 0 ? down.map(v => -v) : down
  const c = centre(p, x)
  const top = [sub(c, across), c.map((v, i) => v + across[i])]
  // Along the square end face until the bottom face, 200 mm vertically below the top face.
  const fall = (pathTimberLevel(p, run.x0) - pathTimberLevel(p, run.x1)) / (run.x1 - run.x0)
  const t = -SLEEPER_HEIGHT / (n[2] + fall * n[0])
  return [...top, ...top.map(corner => corner.map((v, i) => v + n[i] * t))]
}

// Top corners in prism order (x0 house, x0 path, x1 path, x1 house) followed by the four below them.
export function pathCorners(p, run) {
  const [a, b, c, d] = endCorners(p, run, run.x0, run.square[0])
  const [e, f, g, h] = endCorners(p, run, run.x1, run.square[1])
  return [a, b, f, e, c, d, h, g]
}

// Length of board a piece takes up: its extent along the sleeper.
export function pathExtent(p, run) {
  const u = pathAxis(p, run), along = pathCorners(p, run).map(corner => dot(corner, u))
  return Math.max(...along) - Math.min(...along)
}

// [{ id, x0, x1, whole, square: [left, right] }] from left to right.
export function pathSleepers(p) {
  if (p.flat) {
    const joints = [0, LEFT_ENTRY.right, 2980, LANDING.left, WIDTH]
    return joints.slice(1).map((x1, i) => ({ id: 'P' + (i + 1), x0: joints[i], x1, whole: false, square: [false, false] }))
  }
  const perX = Math.hypot(...sub(centre(p, 1), centre(p, 0))) // centreline length per mm of x
  // Each whole board fills STOCK_LENGTH - RECUT along the sleeper. Its extent grows exactly with the run
  // length, so one correction from the centreline estimate lands it.
  const target = STOCK_LENGTH - RECUT
  const first = { id: 'P1', x0: 0, x1: target / perX, whole: true, square: [false, true] }
  first.x1 -= (pathExtent(p, first) - target) / perX
  const last = { id: 'P3', x0: WIDTH - target / perX, x1: WIDTH, whole: true, square: [true, false] }
  last.x0 += (pathExtent(p, last) - target) / perX
  return [first, { id: 'P2', x0: first.x1, x1: last.x0, whole: false, square: [true, true] }, last]
}
