// Sleeper blank lengths and packing them into 2,400 mm stock boards.
// A board is its four top corners [TL, TR, BL, BR] from setout.sleeperBoards().
// Path sleepers have their own corners and ends; see model/path.js.
import { SLEEPER_HEIGHT, STOCK_LENGTH } from '../model/site.js'
import { pathSleepers, pathExtent } from '../model/path.js'
import { setout } from '../model/setout.js'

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

export const blankLength = (id, board) => 5 * Math.ceil((sleeperLength(board) + plumbAllowance(board) + TRIM) / 5)

// Every timber as a blank: [{ id, mm, whole?, note? }]. Path sleepers come from path.js: whole boards
// take a full 2,400 board, cut path pieces their extent along the sleeper plus TRIM.
export function cutList(p) {
  const runs = Object.fromEntries(pathSleepers(p).map(run => [run.id, run]))
  return Object.entries(setout(p).boards).map(([id, board]) => {
    const run = runs[id]
    if (!run) return { id, mm: blankLength(id, board) }
    if (run.whole) return { id, mm: STOCK_LENGTH, whole: true, note: run.square[0] ? 'whole · recut right end plumb at x 6,250' : 'whole · recut left end plumb at x 0' }
    return { id, mm: 5 * Math.ceil((pathExtent(p, run) + TRIM) / 5) }
  })
}

// Whole boards first, one each with no saw cut. The cut blanks then go on the fewest boards, and among
// those layouts the one whose smallest offcut is largest (exhaustive search; first-fit decreasing as the
// starting bound). Returns [{ left, cuts: [{ id, mm, whole?, note? }] }], one entry per stock board.
// Every cut blank reserves one saw kerf, so left + Σ(mm + 4) = 2,400.
export function cutPlan(cuts) {
  const whole = cuts.filter(c => c.whole).map(cut => ({ left: 0, cuts: [cut] }))
  const sorted = cuts.filter(c => !c.whole).sort((a, b) => b.mm - a.mm)
  const copy = bins => bins.map(b => ({ left: b.left, cuts: [...b.cuts] }))
  const smallest = bins => Math.min(...bins.map(b => b.left))
  let best = firstFit(sorted), bestMin = smallest(best)
  if (best.some(b => b.left < 0)) return [...whole, ...best]
  const place = (i, bins) => {
    if (bins.length > best.length) return
    if (i === sorted.length) {
      if (bins.length < best.length || smallest(bins) > bestMin) { best = copy(bins); bestMin = smallest(bins) }
      return
    }
    const cut = sorted[i], need = cut.mm + SAW_KERF, tried = new Set()
    for (const bin of bins) {
      if (bin.left < need || tried.has(bin.left)) continue
      tried.add(bin.left)
      bin.left -= need; bin.cuts.push(cut)
      if (bin.left > bestMin || bins.length < best.length) place(i + 1, bins)
      bin.cuts.pop(); bin.left += need
    }
    bins.push({ left: STOCK_LENGTH - need, cuts: [cut] })
    place(i + 1, bins)
    bins.pop()
  }
  place(0, [])
  return [...whole, ...best]
}

function firstFit(cuts) {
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
