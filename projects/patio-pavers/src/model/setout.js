// Sleeper corners and the named set-out points used by the Sleeper heights panel and reports.
import { buildModel } from './geometry.js'
import { patioLevel, LANDING } from './site.js'

// Top-face corners of every sleeper in plan coordinates: { S: [TL, TR, BL, BR], ... }, each [x, y, z].
// TL / TR are the house-side corners (smaller y), left to right; BL / BR the path-side corners.
export function sleeperBoards(p) {
  const boards = {}
  for (const timber of buildModel({ ...p, only: true })) {
    // Top corners in prism order are (x0,yTop) (x0,yBottom) (x1,yBottom) (x1,yTop); see geometry.js.
    const [c0, c1, c2] = timber.polygons[0].vertices
    const c3 = timber.polygons[1].vertices[2]
    boards[timber.id] = [c0, c3, c1, c2].map(([x, y, z]) => [x + 3125, 2100 - y, z])
  }
  return boards
}

export const CORNER_NAMES = ['TL', 'TR', 'BL', 'BR']

// [id, description, board, corner index]. Corner index follows CORNER_NAMES.
const POINTS = [
  ['A', 'P1 · left end', 'P1', 2],
  ['B', 'P1 / P2 / L', 'L', 2],
  ['J', 'P2 / P3', 'P2', 3],
  ['C', 'P3 / P4 / R', 'R', 3],
  ['D', 'P4 · right end', 'P4', 3],
  ['K', 'P4 / E', 'E', 3],
  ['U', 'L / G', 'L', 0],
  ['V', 'G / F', 'G', 1],
  ['W', 'F / R', 'R', 1],
  ['X', 'F / S', 'S', 3],
  ['Y', 'H · house end', 'H', 0],
  ['Z', 'H / S', 'S', 0],
  ['AA', 'T at S · low', 'T', 2],
  ['AB', 'T / E', 'T', 3],
  ['AC', 'S at T · high', 'S', 1], // replaced below: S's top at T's position
]

// { boards, points: [[id, description, x, y, z], ...] }
export function setout(p) {
  const boards = sleeperBoards(p)
  const points = POINTS.map(([id, description, board, corner]) => [
    id,
    description,
    ...(id === 'AC'
      ? [LANDING.left, LANDING.top, patioLevel(p, LANDING.left, LANDING.top)]
      : boards[board][corner]),
  ])
  return { boards, points }
}
