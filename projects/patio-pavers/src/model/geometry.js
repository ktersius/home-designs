// Builds every solid in the patio model from the parameters.
// Returns [{ id?, kind, color: [r, g, b], polygons: [{ vertices: [[x, y, z] × 3] }] }] in three.js world
// coordinates. Timber solids carry the sleeper id (S, F, E, P1 ... T2) used by setout.js and the cut list.
import {
  WIDTH, MAIN, LEFT_ENTRY, LANDING, TIMBER_ROW, JOINT, PAVER, SLANTED_SLEEPER, SLEEPER_WIDTH, SLEEPER_HEIGHT,
  PAVER_THICKNESS, MORTAR_THICKNESS, ABOVE_BASE, LANDING_COLUMNS,
  toWorld, pathEdge, innerPathEdge, pathLevel, edgingLevel, entryLevel, patioLevel, leftEntryLevel, sideSleeperLevel,
  landingHalfWidth,
} from './site.js'
import { pathSleepers, pathCorners } from './path.js'

const COLORS = {
  paver: [0.62, 0.69, 0.73],
  paverAccent: [0.65, 0.72, 0.76],
  entryPaver: [0.71, 0.78, 0.8],
  mortar: [0.81, 0.72, 0.56],
  base: [0.39, 0.43, 0.44],
  timber: [0.62, 0.36, 0.19],
  lowerCourse: [0.51, 0.275, 0.14],
  soil: [0.34, 0.23, 0.16],
  concreteBase: [0.47, 0.41, 0.34],
  concrete: [0.73, 0.72, 0.68],
  wall: [0.86, 0.85, 0.8],
  surveyBeam: [0.16, 0.88, 0.3],
  surveyMark: [0.92, 0.38, 0.08],
  continuousRun: [0.02, 0.47, 0.43],
  returnRun: [0.94, 0.57, 0.13],
}

// Triangles of a prism with corners 0-3 on top and 4-7 directly below them.
const PRISM_FACES = [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6]]
for (let i = 0; i < 4; i++) {
  const next = (i + 1) % 4
  PRISM_FACES.push([i, i + 4, next + 4], [i, next + 4, next])
}

const asFunction = v => typeof v === 'function' ? v : () => v
const solid = (kind, color, triangles, id) => ({ ...(id ? { id } : {}), kind, color, polygons: triangles.map(vertices => ({ vertices })) })

export function buildModel(p) {
  const solids = []
  const runColor = p.highlight ? COLORS.continuousRun : COLORS.timber
  const returnColor = p.highlight ? COLORS.returnRun : COLORS.timber

  // A vertical prism between x0 and x1. yTop and yBottom (number or function of x) bound it in plan,
  // `level(x, y)` gives the top surface and `thickness` the vertical depth.
  // Top corners in order: (x0, yTop), (x0, yBottom), (x1, yBottom), (x1, yTop).
  function prism(kind, x0, x1, yTop, yBottom, level, thickness, color, id) {
    if (p.only && kind !== 'timber') return
    const top = asFunction(yTop), bottom = asFunction(yBottom), z = asFunction(level)
    const corners = [[x0, top(x0)], [x0, bottom(x0)], [x1, bottom(x1)], [x1, top(x1)]].map(([x, y]) => toWorld(x, y, z(x, y)))
    corners.push(...corners.map(([x, y, h]) => [x, y, h - thickness]))
    block(kind, corners, color, id)
  }
  // Any eight corners in prism order, in world coordinates.
  const block = (kind, corners, color, id) => solids.push(solid(kind, color, PRISM_FACES.map(face => face.map(i => corners[i])), id))

  // One paver with its mortar bed and GAP20 base below. `level` is the finished paving level.
  function paver(x0, x1, yTop, yBottom, level, color = COLORS.paver) {
    if (p.paving) prism('paver', x0, x1, yTop, yBottom, level, PAVER_THICKNESS, color)
    if (p.mortar !== false) prism('mortar', x0, x1, yTop, yBottom, (x, y) => level(x, y) - PAVER_THICKNESS, MORTAR_THICKNESS, COLORS.mortar)
    if (p.layers && p.base > 0) prism('base', x0, x1, yTop, yBottom, (x, y) => level(x, y) - ABOVE_BASE, p.base, COLORS.base)
  }

  // One 200 mm sleeper course. `level` is its top.
  function sleeper(id, x0, x1, yTop, yBottom, level, color = COLORS.timber) {
    if (p.only || p.wood) prism('timber', x0, x1, yTop, yBottom, level, SLEEPER_HEIGHT, color, id)
  }
  const lowered = level => (x, y) => asFunction(level)(x, y) - SLEEPER_HEIGHT

  const patio = (x, y) => patioLevel(p, x, y)
  const entry = x => entryLevel(p, x)

  // Existing site: path concrete (with its base), rear wall and left wall.
  if (p.concrete !== false) prism('site', 0, WIDTH, pathEdge, x => pathEdge(x) + 850, x => pathLevel(p, x) - 104, 890, COLORS.concreteBase)
  if (p.concrete !== false) prism('site', 0, WIDTH, pathEdge, x => pathEdge(x) + 850, x => pathLevel(p, x), 105, COLORS.concrete)
  if (p.wall) prism('site', 0, WIDTH, -95, 0, 650, 1050, COLORS.wall)
  if (p.leftWall) prism('site', -95, 0, -95, 4155, 650, 1050, COLORS.wall)

  // Main field: 8 columns × 5 rows of whole pavers, 10 mm joints and perimeter gaps.
  const pitch = PAVER + JOINT
  for (let col = 0; col < 8; col++) for (let row = 0; row < 5; row++) {
    paver(JOINT + col * pitch, pitch + col * pitch, JOINT + row * pitch, pitch + row * pitch, patio, (col + row) % 3 ? COLORS.paver : COLORS.paverAccent)
  }

  // Left entry: a whole paver then a cut paver in each of two columns, following leftEntryLevel.
  const leftEntry = (x, y) => leftEntryLevel(p, x, y)
  const pathGap = x => innerPathEdge(x) - JOINT * Math.sqrt(1.01) // paving stops 10 mm short of the path sleepers
  for (let col = 0; col < 2; col++) {
    paver(JOINT + col * pitch, pitch + col * pitch, 3065, 3665, leftEntry)
    paver(JOINT + col * pitch, pitch + col * pitch, 3675, pathGap, leftEntry)
  }

  // Right entry landing: two rows of 442.5 mm pieces, then cut pieces down to the path sleepers.
  const half = landingHalfWidth(p)
  const rowDepth = 885 / 2
  const span = column => [column.centre - column.half(half), column.centre + column.half(half)]
  for (let row = 0; row < 2; row++) {
    const y = 2240 + row * (rowDepth + JOINT)
    for (const column of LANDING_COLUMNS) paver(...span(column), y, y + rowDepth, entry, COLORS.entryPaver)
  }
  for (const column of LANDING_COLUMNS) paver(...span(column), 3145, pathGap, entry, COLORS.entryPaver)

  // Sleepers. S runs beside the stair garden, F and G along the patio front, P1-P3 along the path,
  // L and R down the sides of the entries, E at the far right, H at the house end of S and T across the stair end.
  // With p.extra a second course (S2, F2, H2, T2) sits directly below.
  sleeper('S', 4890, 4965, 750, MAIN.depth, patio, runColor)
  sleeper('F', 3265, 4965, MAIN.depth, TIMBER_ROW, patio, runColor)
  if (p.extra) {
    sleeper('S2', 4890, 4965, 750, MAIN.depth, lowered(patio), COLORS.lowerCourse)
    sleeper('F2', 4355, 4965, MAIN.depth, TIMBER_ROW, lowered(patio), COLORS.lowerCourse)
  }
  sleeper('E', LANDING.right, WIDTH, LANDING.top, innerPathEdge, entry)
  // Path sleepers: whole boards where the run allows, with square joints between them; see path.js.
  if (p.only || p.wood) for (const run of pathSleepers(p)) block('timber', pathCorners(p, run).map(c => toWorld(...c)), COLORS.timber, run.id)
  sleeper('G', LEFT_ENTRY.right, 3265, MAIN.depth, TIMBER_ROW, patio)
  const side = (x, y) => sideSleeperLevel(p, x, y)
  sleeper('L', LEFT_ENTRY.right, LEFT_ENTRY.right + SLEEPER_WIDTH, TIMBER_ROW, innerPathEdge, side)
  sleeper('R', MAIN.right, MAIN.right + SLEEPER_WIDTH, TIMBER_ROW, innerPathEdge, side, returnColor)

  // Garden bed soil between L and R, recessed below the timber tops.
  if (!p.only && p.fill) solids.push(gardenBed(p))

  sleeper('H', 4890, 4965, 0, 750, patio)
  if (p.extra) sleeper('H2', 4890, 4965, 0, 750, lowered(patio), COLORS.lowerCourse)
  sleeper('T', LANDING.left, WIDTH, 2155, LANDING.top, entry, returnColor)
  if (p.extra) sleeper('T2', LANDING.left, WIDTH, 2155, LANDING.top, lowered(entry), COLORS.lowerCourse)

  // Stair garden soil: from the downpipe ground level at the wall to clearBed below the stair concrete.
  if (p.fill) prism('soil', LANDING.left, WIDTH, 0, 2155, (x, y) => p.datum - p.pipe + (p.pipe - p.stairTape - p.clearBed) * y / 2155, 355, COLORS.soil)

  if (p.survey && !p.only) {
    prism('survey', 0, WIDTH, 0, 12, p.datum + 2, 4, COLORS.surveyBeam)
    for (const [x, z] of [[0, p.datum - p.peg], [WIDTH - 110, p.datum - p.pipe]]) prism('survey', x, x + 110, 0, 18, z, 9, COLORS.surveyMark)
  }
  return solids
}

// Soil surface of the front garden bed (x 1305-4890, y 3135 to the path sleepers): a 40 × 12 grid
// `recess` mm below the side sleeper tops, closed by a floor and four walls.
function gardenBed(p) {
  const triangles = []
  const recess = Math.max(0, p.recess)
  const quad = (a, b, c, d) => triangles.push([a, b, c], [a, c, d])
  const point = (i, j, floor = false) => {
    const x = 1305 + 3585 * i / 40
    const y = TIMBER_ROW + (innerPathEdge(x) - TIMBER_ROW) * j / 12
    const top = sideSleeperLevel(p, x, y) - recess
    const bottom = Math.min(patioLevel(p, x, TIMBER_ROW), edgingLevel(p, x)) - recess - 330
    return [x - 3125, 2100 - y, floor ? bottom : top]
  }
  const wall = (i, j, k, l) => quad(point(i, j), point(i, j, true), point(k, l, true), point(k, l))
  for (let i = 0; i < 40; i++) for (let j = 0; j < 12; j++) {
    quad(point(i, j), point(i, j + 1), point(i + 1, j + 1), point(i + 1, j))
    quad(point(i, j, true), point(i + 1, j, true), point(i + 1, j + 1, true), point(i, j + 1, true))
  }
  for (let i = 0; i < 40; i++) wall(i, 12, i + 1, 12), wall(i + 1, 0, i, 0)
  for (let j = 0; j < 12; j++) wall(0, j, 0, j + 1), wall(40, j + 1, 40, j)
  return solid('soil', COLORS.soil, triangles)
}
