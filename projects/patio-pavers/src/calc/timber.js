// Sleeper blank lengths and packing them into 2,400 mm stock boards.
// A board is its four top corners [TL, TR, BL, BR] from setout.sleeperBoards().
import { SLEEPER_HEIGHT, SLEEPER_WIDTH, STOCK_LENGTH, PATH_SLOPE } from '../model/site.js'

export const SAW_KERF = 4
export const TRIM = 20 // added to every blank, then rounded up to 5 mm

const EDGES = [[0, 1], [2, 3], [0, 2], [1, 3]]
const edgeLength = (board, [i, j]) => Math.hypot(...board[i].map((v, k) => v - board[j][k]))

// Longest top edge in 3D.
export const sleeperLength = board => Math.max(...EDGES.map(edge => edgeLength(board, edge)))

// A board that falls along its length with plumb (vertical) end cuts needs 200 × tan(slope) extra.
export function plumbAllowance(board) {
  const [i, j] = EDGES.reduce((a, b) => edgeLength(board, b) > edgeLength(board, a) ? b : a)
  const run = Math.hypot(board[i][0] - board[j][0], board[i][1] - board[j][1])
  return SLEEPER_HEIGHT * Math.abs(board[i][2] - board[j][2]) / run
}

// Path sleepers (P1-P4) run along the 1:10 path edge but have ends square to x, so each end is skewed
// across the 75 mm width.
const skewAllowance = id => id.startsWith('P') ? SLEEPER_WIDTH * PATH_SLOPE : 0

export const blankLength = (id, board) => 5 * Math.ceil((sleeperLength(board) + skewAllowance(id) + plumbAllowance(board) + TRIM) / 5)

// First-fit decreasing. Returns [{ left, cuts: [{ id, mm }] }], one entry per stock board.
// Every blank reserves one saw kerf, so left + Σ(mm + 4) = 2,400.
export function cutPlan(boards) {
  const cuts = Object.entries(boards)
    .map(([id, board]) => ({ id, mm: blankLength(id, board) }))
    .sort((a, b) => b.mm - a.mm)
  const bins = []
  for (const cut of cuts) {
    let bin = bins.find(b => b.left >= cut.mm + SAW_KERF)
    if (!bin) {
      bin = { left: STOCK_LENGTH, cuts: [] }
      bins.push(bin)
    }
    bin.cuts.push(cut)
    bin.left -= cut.mm + SAW_KERF
  }
  return bins
}
