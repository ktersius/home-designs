// Geometry and calculation checks against hand-verified values for the default design.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { defaultParams } from '../src/model/params.js'
import { buildModel } from '../src/model/geometry.js'
import { setout } from '../src/model/setout.js'
import { patioLevel, leftEntryLevel, entryLevel, landingHalfWidth } from '../src/model/site.js'
import { gridPoints, zoneAt, surfaceLevel, hitSurface, stakeGrid, stakeInstruction, finishedLevel } from '../src/calc/surfaces.js'
import { areaSummary, rearGround, earthTotals } from '../src/calc/earthworks.js'
import { cutPlan, cutList, blankLength } from '../src/calc/timber.js'
import { pathSleepers, pathExtent } from '../src/model/path.js'
import { leftCuts, landingCuts } from '../src/calc/cuts.js'
import { beamDown, tape } from '../src/calc/format.js'
import { versionHref } from '../src/ui/versions.js'

const p = defaultParams()
const close = (actual, expected, tolerance = 0.05) => assert(Math.abs(actual - expected) < tolerance, actual + ' ≉ ' + expected)
const round1 = v => Math.round(v * 10) / 10

test('main patio plane falls 2% right and 2% away from the house', () => {
  close(patioLevel(p, 0, 0), 135.2)
  close(patioLevel(p, 4890, 0), 37.4)
  close(patioLevel(p, 0, 3060), 74)
  close(patioLevel(p, 4890, 3060), -23.8)
})

test('entries meet the path sleeper tops', () => {
  close(leftEntryLevel(p, 0, 3060), 74)
  close(leftEntryLevel(p, 0, 4079.625), 100) // rises 26 mm towards the path at the wall
  close(entryLevel(p, 4965), -130.4)
  close(entryLevel(p, 6250), -190)
  close(entryLevel({ ...p, flat: true }, 6250), -130.4)
})

test('paver layout: 40 main, 4 left entry, 6 landing; 10 mm joints', () => {
  const pavers = buildModel(p).filter(s => s.kind === 'paver')
  assert.equal(pavers.length, 50)
  const plan = s => s.polygons[0].vertices.map(([x, y]) => [x + 3125, 2100 - y])
  const main = pavers.slice(0, 40).map(plan)
  for (const [i, [[x, y], , [r]]] of main.entries()) {
    assert.equal(x, 10 + 610 * Math.floor(i / 5))
    assert.equal(y, 10 + 610 * (i % 5))
    assert.equal(r - x, 600)
  }
  // Landing pieces are 600 and 580 mm along the slope.
  const half = landingHalfWidth(p)
  close(2 * half * Math.hypot(1, p.pathFall / 6250), 580, 1e-9)
})

test('timbers: 14 pieces with ids, 11 without the second course', () => {
  assert.deepEqual(Object.keys(setout(p).boards), ['S', 'F', 'S2', 'E', 'P1', 'P2', 'P3', 'G', 'L', 'R', 'H', 'H2', 'T', 'T2'])
  assert.equal(Object.keys(setout({ ...p, extra: false }).boards).length, 11)
  assert.equal(Object.keys(setout({ ...p, flat: true }).boards).length, 15)
})

test('side joints are staggered between the courses', () => {
  const { H, S, H2, S2 } = setout(p).boards
  assert.equal(H[2][1], 750) // H / S joint
  assert.equal(H2[2][1], 2310) // H2 / S2 joint, 1,560 mm away
  assert(H2[0][1] < H[2][1] && H2[2][1] > H[2][1])
  assert.deepEqual([blankLength('H2', H2), blankLength('S2', S2)], [2335, 775])
})

test('landing: T at the stair end, two whole rows then the cut row', () => {
  const { T, E } = setout(p).boards
  assert.deepEqual([T[0][1], T[2][1]], [1855, 1930])
  const landing = buildModel(p).filter(s => s.kind === 'paver').slice(44).map(s => s.polygons[0].vertices.map(([, y]) => 2100 - y))
  for (const ys of landing.slice(0, 4)) assert.equal(Math.max(...ys) - Math.min(...ys), 600)
  assert.equal(Math.min(...landing[4]), 3160) // cut row starts 10 mm after the second row
  assert.equal(blankLength('E', E), 1555) // 1,532.1 on plan from 1,930 to the path sleeper + 20 trim
})

test('set-out tapes from a 140 mm beam', () => {
  const tapes = Object.fromEntries(setout(p).points.map(([id, , , , z]) => [id, beamDown(z, 140)]))
  assert.equal(tapes.A, '40')
  assert.equal(tapes.D, '330')
  assert.equal(tapes.AC, '142.7') // S at T: 74 - 125 × 4965 / 6250 + 2% × (3060 - 1930) = -2.7
  assert.equal(tape(150, 140), '↑ 10 above mm')
})

test('surface zones, levels and tap hit-testing', () => {
  assert.equal(gridPoints(3, 2).length, 21)
  assert.equal(gridPoints(4, 3).length, 29)
  for (const [x, y, zone] of [[3000, 2500, 'Main'], [600, 3400, 'Left'], [5200, 3300, 'Landing'], [5600, 2500, 'Landing'], [5600, 1700, undefined], [2300, 3400, undefined], [4930, 2500, undefined]]) assert.equal(zoneAt(x, y), zone)
  for (const [paving, mortar, layers, depth] of [[true, true, true, 0], [false, true, true, 37], [false, false, true, 60], [false, false, false, 120]]) {
    const q = { ...p, paving, mortar, layers }
    for (const [x, y, zone] of gridPoints(3, 2)) close(surfaceLevel(q, x, y, zone), finishedLevel(p, x, y, zone) - depth, 1e-9)
    for (const [x, y] of [[1400, 1000], [500, 3300], [5900, 2500], [5200, 3300]]) {
      const level = surfaceLevel(q, x, y, zoneAt(x, y))
      const [hx, hy] = hitSurface(q, { x: x - 3125 - 100, y: 2100 - y - 100, z: level + 1000 }, { x: 0.1, y: 0.1, z: -1 })
      assert(Math.hypot(hx - x, hy - y) < 0.001)
    }
  }
})

test('string-line stakes', () => {
  const ids = stakeGrid(3, 2).map(s => s[3])
  assert(ids.includes('A1') && ids.includes('A4') && ids.includes('L1') && ids.includes('R1'))
  assert.match(stakeInstruction('Prepared ground', 120, 0), /string is at finished paving.*Prepared ground is 120 mm below the string/)
  assert.match(stakeInstruction('Compacted GAP20', 60, 30), /string is 30 mm above finished paving.*Compacted GAP20 is 90 mm below the string/)
  assert.match(stakeInstruction('Finished paving', 0, 0), /Finished paving is at the string/)
})

test('GAP20 areas', () => {
  const areas = areaSummary()
  close(areas.Main, 14.963, 0.0005)
  close(areas.Left, 1.178, 0.0005)
  close(areas.Landing, 1.927, 0.0005) // 1.564 before T moved, + 1.21 m × 0.3 m
  close(areas.Total * p.base / 1000, 1.084, 0.0005)
})

test('cut and fill match analytic volumes', () => {
  const formation = (x, y) => patioLevel(p, x, y) - 120
  const { left, right } = rearGround(p, 0)
  close(left, 0, 1e-9)
  close(right, -136.9)
  // Front ground on the formation: fill is the mean rear depth over half the area.
  const fill = earthTotals(p, left, right, formation(0, 3060), formation(4890, 3060), 0)[1]
  close(fill, 0.5 * (15.2 + 54.3196) / 2 * 14.9634 / 1000, 0.0005)
  const deeper = earthTotals(p, left, right, formation(0, 3060) - 30, formation(4890, 3060) - 30, 0)[1]
  close(deeper, ((15.2 + 54.3196) / 2 * 0.5 + 30 * 0.5) * 14.9634 / 1000, 0.0005)
})

test('paver cut depths', () => {
  assert.deepEqual(leftCuts(p).map(([a, b]) => [round1(a.depth), round1(b.depth)]), [[393.7, 333.6], [332.6, 272.6]])
  assert.deepEqual(landingCuts(p).map(c => [c.width, round1(c.depth0), round1(c.depth1)]), [[600, 412, 352.1], [580, 351, 293.1]])
})

test('path: whole boards at both ends, P2 cut to suit between them', () => {
  // Centreline length per mm of x: √(1 + 0.1² + (290 / 6250)²) = 1.006058; whole path 6,287.9.
  const [p1, p2, p3] = pathSleepers(p)
  // P1: centreline 2,371.9 × 1.006058 = 2,386.3, + 3.7 skew at the plumb wall end = 2,390.
  close(p1.x1, 2371.9)
  close(pathExtent(p, p1), 2390, 1e-6)
  // P3: centreline 2,362.7 × 1.006058 = 2,377.0, + 3.7 skew at the plumb end + 9.2 for the square end's foot.
  close(p3.x0, 3887.3)
  close(pathExtent(p, p3), 2390, 1e-6)
  close(pathExtent(p, p2), 1524.6) // square both ends: 1,515.4 × 1.006058
  assert.deepEqual(pathSleepers({ ...p, flat: true }).map(r => r.x1), [1230, 2980, 4965, 6250])
})

test('sleeper blanks include plumb end cuts and fit 11 boards', () => {
  const boards = setout(p).boards
  assert.equal(blankLength('R', boards.R), 535) // R falls 22% along its length
  assert.equal(blankLength('S', boards.S), 2335)
  const cuts = Object.fromEntries(cutList(p).map(c => [c.id, c]))
  assert.equal(cuts.P2.mm, 1545)
  assert(cuts.P1.whole && cuts.P3.whole)
  for (const q of [p, { ...p, extra: false }, { ...p, flat: true }]) {
    const list = cutList(q), bins = cutPlan(list)
    assert.deepEqual(bins.flatMap(b => b.cuts.map(c => c.id)).sort(), list.map(c => c.id).sort())
    assert(bins.length <= 11 && bins.every(b => b.cuts[0].whole ? b.left === 0 && b.cuts.length === 1 : b.left >= 0 && b.left + b.cuts.reduce((a, c) => a + c.mm + 4, 0) === 2400))
  }
  assert.equal(cutPlan(cutList(p)).length, 10) // one spare
})

test('version picker links work on the site and in the repository', () => {
  assert.equal(versionHref('v23', '/home-designs/patio/'), 'v23/index.html')
  assert.equal(versionHref('v22', '/home-designs/patio/v23/'), '../v22/index.html')
  assert.equal(versionHref('latest', '/home-designs/patio/v23/'), '../index.html')
  assert.equal(versionHref('v23', '/projects/patio-pavers/index.html'), 'versions/v23/index.html')
  assert.equal(versionHref('v22', '/projects/patio-pavers/versions/v23/index.html'), '../v22/index.html')
  assert.equal(versionHref('latest', '/projects/patio-pavers/versions/v23/index.html'), '../../index.html')
})
