import {
  excursions,
  regionAt,
  outerEdge,
  lakeEdge,
  trails,
  remoteGates,
  slugify,
} from './regions.js'
import { countryPlaces, southRoads, barn } from './farmland.js'
// Single survey for terrain, paths, buildings, the travel map and navigation.
// Coordinates are metres [east, south], with the stone bridge at the origin.
const { abs, min, max, hypot, sin, cos, sqrt, floor } = Math
export const river = (x) => 6 * sin(x * 0.078) + 1.25 * sin(x * 0.129)
export const width = (x) => 4.23 + 0.46 * sin(x * 0.33) + 0.64 * cos(x * 0.185)
export const pond = { x: -40, z: 22, rx: 11.6, rz: 8.6 }
export const pondEdge = (x, z) =>
  (hypot((x - pond.x) / pond.rx, (z - pond.z) / pond.rz) - 1) * 9
export const edge = (x, z) =>
  min(abs(z - river(x)) - width(x), pondEdge(x, z), outerEdge(x, z))
export const west = river(-34)
export const gates = [
  // x, z, span, clear half-width, crown rise
  [0, 0, 7.35, 1.51, 1.05],
  [-34, west, 7.5, 1.19, 0.81],
  ...remoteGates.map((x) => [x, river(x), 10, 1.8, 0.56]),
]
export const pier = (x, z) => x >= -34.66 && x <= -26 && abs(z - 22) < 1.08
export const mills = [33, -31, -0.61, 6.4, 6.4, 14]
export const clock = [-8.4, -33, 0.18, 4.15, 4.15, 18]
export const stalls = [
  [-5.9, -13, 1.32, 0xae3434],
  [6.3, -15.6, -1.45, 0xcb7720],
  [-5.9, -18, 1.64, 0x357676],
]
// x,z, front bearing, width, depth, eave height, roof, public lane connection, optional grading
export const homes = [
  [-12.9, 11.4, 1.3, 6.1, 6.7, 5.4, 0, [-5, 14]],
  [-15.5, 28.6, 2.61, 5.6, 6.4, 3.3, 4, [-11, 22]],
  [14.5, 32.3, -2.98, 5.6, 7, 3.33, 1, [13, 25]],
  [30, 20.6, -1.76, 6, 6, 4.94, 4, [23, 19]],
  [-13.2, -21, 1.42, 6, 6, 5.15, 2, [-7, -20.5]],
  [-24.7, -29, 0.34, 5.6, 5.9, 3.31, 1, [-22, -21]],
  [-41.4, -20, 1.23, 5.6, 6, 3.5, 4, [-34, -17]],
  [-21, -45, 1.65, 5.5, 5.8, 3.27, 0, [-13, -45]],
  [12.4, -8.4, -0.88, 5.78, 5.96, 5.1, 1, [6, -6]],
  [26, -7.6, -1.91, 5.7, 5.28, 3.47, 2, [19, -9], { blend: 3.7 }],
  [49, -17, -1.94, 6.2, 6, 3.4, 4, [39, -19], { raise: 0.56 }],
  [8, -28.7, -0.37, 5.7, 5.55, 3.6, 0, [5, -21.5]],
  [6, -47, -0.62, 5.8, 6, 4.9, 3, [2, -41]],
  [23, -43, -0.47, 5, 6, 3.4, 1, [19, -36]],
  [-58, 15, 1.87, 5.8, 6, 3.54, 1, [-51, 13]],
  [-70, 39, 0.49, 6, 6, 3.6, 1, [-65, 46]],
  [72, 52, -2, 6, 6, 4.7, 4, [66, 49]],
  [19, 86, 3.06, 5.5, 6, 3.3, 0, [24, 74]],
  [-33, 41, 2.88, 6, 6, 3.17, 2, [-31, 34]],
]
export const orchard = []
for (let i = 0; i < 4; i++)
  for (let j = 0; j < 3; j++)
    orchard.push([-46 + i * 3.82 + j * 0.4, -37 + j * 4.05])
export const fields = [
  [19, -23, 8, 8],
  [33, -14, 9, 6],
  [41, -28, 6, 12],
  [30, -40, 11, 5],
  [24, -12.93, 6, 1.74],
]
export const pasture = [
  [4, 17, 13, 5],
  [21, -30, 6, 5],
]
export const roads = []
function road(w, ...pts) {
  roads.push({ w, pts })
}
// Two connected banks. The market street splits around the fountain.
road(
  1.84,
  [-5, 40],
  [-4, 32],
  [-3.35, 23.5],
  [-4.6, 18],
  [-3.45, 14],
  [-1, 10],
  [0, 7.35],
  [0, -7.35],
  [0, -10],
)
for (let s of [-1, 1])
  road(1.54, [0, -10], [2.7 * s, -12], [3 * s, -15], [2.8 * s, -18], [0, -21])
road(
  1.46,
  [0, -21],
  [-7, -20.5],
  [-8, -25],
  [-7.6, -29],
  [-3, -33],
  [2, -41],
  [-4, -45],
  [-13, -45],
  [-16, -37],
  [-16, -30],
  [-8, -25],
)
road(
  1.3,
  [-16, -30],
  [-22, -21],
  [-27, -19],
  [-34, -17],
  [-34, west - 7.5],
  [-34, west + 7.5],
  [-34, 10],
)
road(1.22, [-34, -17], [-31, -24], [-30, -34], [-26, -39], [-16, -37])
road(
  1.16,
  [-30, -34],
  [-36, -35],
  [-43, -35],
  [-49, -35],
  [-49, -26],
  [-46, -23],
)
road(
  1.33,
  [-34, west - 7.5],
  [-27, -12],
  [-20, -15],
  [-13, -14],
  [-8, -10],
  [0, -9],
)
road(
  1.58,
  [0, -21],
  [5, -21.5],
  [12, -19.5],
  [18, -16],
  [24, -16],
  [29, -21],
  [30, -26],
)
road(
  1.26,
  [2, -41],
  [10, -37],
  [19, -36],
  [25, -32],
  [27, -28],
  [30, -26],
  [36, -24],
  [39, -19],
  [32, -8],
  [29, -3],
  [22, -2],
  [20, -1],
  [19, -9],
  [18, -16],
)
road(1.28, [0, -9], [3.24, -7.99], [6, -6], [8, -2.7], [14, -1.4], [20, -1])
// South loop and a walking circuit around the pond.
road(
  1.42,
  [-34, 10],
  [-28, 8],
  [-22, 5],
  [-15, 4],
  [-9, 5],
  [-4, 8],
  [-1, 10],
  [5, 13],
  [12, 15],
  [20, 16],
  [23, 19],
  [19, 25],
  [13, 25],
  [6, 26],
  [-3.35, 23.5],
)
road(1.3, [-4.6, 18], [-5, 14], [-3.45, 14])
road(
  1.31,
  [-3.35, 23.5],
  [-11, 22],
  [-20, 19],
  [-25, 20],
  [-26, 22],
  [-26, 28],
  [-31, 34],
  [-40, 35],
  [-48, 33],
  [-54, 27],
  [-54, 22],
  [-51, 13],
  [-44, 10],
  [-34, 10],
  [-26, 15],
  [-26, 22],
  [-34.5, 22],
)
road(1.18, [-20, 19], [-21, 12], [-22, 5])
road(1.17, [-31, 34], [-22, 35], [-13, 37], [-5, 40], [4, 38], [6, 26])
export const threshold = ([x, z, a, w, d], extra = 1.9) => [
  x + sin(a) * (d / 2 + extra),
  z + cos(a) * (d / 2 + extra),
]
for (const [w, ...pts] of southRoads) road(w, ...pts)
for (const home of [...homes, barn])
  road(0.87, threshold(home, 0.18), threshold(home, 1.54), home[7])
road(1, threshold(clock, 0.44), [-7.6, -29])
road(1.22, threshold(mills, 0.49), [30, -26])
// Spatial buckets avoid searching the entire road network for every grass blade.
for (const [w, ...pts] of trails) road(w, ...pts)
const cells = new Map()
function indexRoad({ w, pts }) {
  for (let i = 1; i < pts.length; i++) {
    const [x, z] = pts[i - 1],
      [u, v] = pts[i],
      a = u - x,
      b = v - z
    const segment = { x, z, a, b, w, inv: 1 / (a * a + b * b) }
    for (
      let k = floor((min(x, u) - 5) / 8);
      k <= floor((max(x, u) + 5) / 8);
      k++
    )
      for (
        let j = floor((min(z, v) - 5) / 8);
        j <= floor((max(z, v) + 5) / 8);
        j++
      ) {
        const key = k * 256 + j
        if (!cells.has(key)) cells.set(key, [])
        cells.get(key).push(segment)
      }
  }
}
for (const road of roads) indexRoad(road)
export const plaza = (x, z) => hypot(x * 0.81, z + 15) < 6.46
export function lane(x, z) {
  let dist = hypot(x * 0.81, z + 15) - 6.26
  const strips = cells.get(floor(x / 8) * 256 + floor(z / 8))
  if (strips)
    for (const { x: u, z: v, a, b, w, inv } of strips) {
      const p = x - u,
        q = z - v,
        t = max(0, min(1, (p * a + q * b) * inv))
      const dx = p - t * a,
        dz = q - t * b
      dist = min(dist, sqrt(dx * dx + dz * dz) - w)
    }
  return dist
}
// Keep buildings and visitor aprons clear of connecting roads.
for (const p of excursions) {
  const [x, z] = p.goal,
    base = p.angle
  if (p.kind === 'street') {
    p.angle = -0.213
    p.look = [x + 17 * sin(p.angle), z + 17 * cos(p.angle)]
    continue
  }
  const wet = {
    lake: [-177, -74],
    wharf: [-154, -80],
    beach: [-132, 9],
    deck: [-222, 6],
    dock: [-42, 242],
    cove: [0, 244],
    arch: [47, 244],
  }
  if (wet[p.kind]) {
    p.look = wet[p.kind]
    p.angle = Math.atan2(p.look[0] - x, p.look[1] - z)
    continue
  }
  let score = -Infinity
  for (const offset of [
    0,
    0.53,
    -0.53,
    1,
    -1,
    1.54,
    -1.54,
    2,
    -2,
    2.54,
    -2.54,
    Math.PI,
  ]) {
    const a = base + offset,
      u = x + 13 * sin(a),
      v = z + 13 * cos(a)
    let q = min(lane(u, v), edge(u, v), 10) - abs(offset) * 0.76
    for (const d of [-8, 8]) {
      const X = u + cos(a) * d,
        Z = v - sin(a) * d
      q += min(lane(X, Z), edge(X, Z), 6) * 0.45
    }
    if (q > score) {
      score = q
      p.angle = a
      p.look = [u, v]
    }
  }
}
// Add footpaths only after establishing the main roads and sightlines.
export const lots = []
function approach(w, ...pts) {
  road(w, ...pts)
  indexRoad(roads.at(-1))
}
for (const p of excursions) {
  const [x, z] = p.look,
    dx = sin(p.angle),
    dz = cos(p.angle)
  p.depth = hypot(p.goal[0] - x, p.goal[1] - z)
  if (
    p.indoor ||
    [
      'court',
      'park',
      'plaza',
      'fountain',
      'garden',
      'castle',
      'alley',
      'street',
      'camp',
      'promenade',
      'tunnel',
      'rose',
      'rope',
      'falls',
      'twin',
      'lake',
      'deck',
      'wharf',
      'dock',
      'oak',
      'lookout',
      'vista',
      'pass',
      'spring',
      'peak',
      'creek',
      'deer',
      'wild',
      'cloud',
      'berry',
      'pumpkin',
      'trail',
      'mushroom',
      'firefly',
    ].includes(p.kind)
  )
    approach(p.region === 3 || p.region === 6 ? 1.95 : 1.05, p.goal, [
      x - (p.indoor ? 4.1 : 6.8) * dx,
      z - (p.indoor ? 4.1 : 6.8) * dz,
    ])
}
// Each auxiliary house faces a street and has its own connected entrance.
for (const r of [3, 6, 2, 5, 7, 4, 1, 8]) {
  let count = 0
  const target = [0, 4, 9, 16, 4, 9, 12, 6, 4][r]
  for (const [w, ...pts] of trails) {
    if (count >= target) break
    const a = pts[0],
      b = pts.at(-1)
    if (regionAt(...a) !== r || regionAt(...b) !== r) continue
    for (const f of [0.5, 0.25, 0.75])
      for (const side of [1, -1]) {
        if (count >= target) break
        const j = Math.min(pts.length - 2, Math.floor(f * (pts.length - 1))),
          l = f * (pts.length - 1) - j
        const [u, v] = pts[j],
          dx = pts[j + 1][0] - u,
          dz = pts[j + 1][1] - v
        const angle = Math.atan2(dz, -dx) + (side > 0 ? 0 : Math.PI)
        const pin = [u + dx * l, v + dz * l],
          x = pin[0] - 9 * sin(angle),
          z = pin[1] - 9 * cos(angle)
        if (
          edge(x, z) < 7 ||
          lane(x, z) < 5.2 ||
          Math.abs(z) < 13 ||
          Math.abs(x) > 263 ||
          Math.abs(z) > 254 ||
          excursions.some(
            (p) =>
              hypot(x - p.look[0], z - p.look[1]) < 18 ||
              hypot(x - p.goal[0], z - p.goal[1]) < 10,
          ) ||
          lots.some((h) => hypot(x - h[0], z - h[1]) < 12)
        )
          continue
        const h = [
          x,
          z,
          angle,
          5.7 + (count % 3) * 0.55,
          5.8,
          r === 3 || r === 6 || count % 3 === 1 ? 5.2 : 3.3,
          (r + count) % 6,
          pin,
        ]
        lots.push(h)
        count++
        approach(0.89, threshold(h, 0.3), pin)
      }
  }
}
// Local survey for lots, plazas, shoreline ramps and vegetation exclusions.
// Used unchanged by both the terrain worker and the collision model.
const plotsByCell = new Map()
const paving = new Set([
  'station',
  'hall',
  'plaza',
  'court',
  'garden',
  'park',
  'street',
  'fountain',
  'alley',
  'promenade',
  'arcade',
  'bazaar',
  'castle',
])
const marsh = new Set([
  'lake',
  'wharf',
  'deck',
  'dock',
  'arch',
  'beach',
  'cove',
])
for (const p of excursions) {
  p.pitch =
    {
      stars: 0.088,
      beacon: 0.173,
      chapel: 0.184,
      alley: 0.037,
      bakery: 0.009,
      bazaar: -0.032,
      dairy: -0.024,
      ranch: 0.04,
      plaza: 0.021,
      fish: -0.016,
      cottage: -0.045,
      cabin: -0.041,
      cycle: -0.062,
      tearoom: -0.045,
      boat: -0.074,
      mill: 0.023,
      hall: 0.027,
      tower: 0.084,
      castle: 0.088,
      station: -0.024,
      falls: -0.087,
      arch: -0.045,
      oak: 0.057,
      inn: -0.025,
      farm: -0.055,
      tunnel: -0.062,
      aqueduct: 0.137,
    }[p.kind] ?? -0.134
  p.c = cos(p.angle + Math.PI)
  p.s = sin(p.angle + Math.PI)
  p.wet = marsh.has(p.kind)
  p.paved = paving.has(p.kind)
}
export const parcels = [
  ...excursions,
  ...lots.map(([x, z, a]) => ({
    look: [x, z],
    c: cos(a),
    s: sin(a),
    kind: 'house',
  })),
]
for (const p of parcels) {
  const [x, z] = p.look
  for (let u = floor((x - 24) / 16); u <= floor((x + 24) / 16); u++)
    for (let v = floor((z - 24) / 16); v <= floor((z + 24) / 16); v++) {
      const key = u * 128 + v
      if (!plotsByCell.has(key)) plotsByCell.set(key, [])
      plotsByCell.get(key).push(p)
    }
}
const empty = []
export const plotsAt = (x, z) =>
  plotsByCell.get(floor(x / 16) * 128 + floor(z / 16)) || empty
export function yard(x, z, extra = 0) {
  for (const p of plotsAt(x, z)) {
    const dx = x - p.look[0],
      dz = z - p.look[1],
      house = p.kind === 'house'
    if (
      abs(dx * p.c - dz * p.s) < (house ? 4.5 : 11) + extra &&
      abs(dx * p.s + dz * p.c - 1) < (house ? 5 : 8.5) + extra
    )
      return true
  }
  return false
}
export function deckGap(x, z) {
  let gap = -Infinity
  for (const p of plotsAt(x, z)) {
    if (!['lake', 'wharf', 'deck', 'dock', 'rope'].includes(p.kind)) continue
    const dx = x - p.look[0],
      dz = z - p.look[1]
    gap = max(
      gap,
      min(1.48 - abs(dx * p.c - dz * p.s), 8 - abs(dx * p.s + dz * p.c - 1)),
    )
  }
  return gap
}
export const launchPoint = [-177, -86]
// Keep the bow clear of the decking, fish shed and moored boats.
export function canRow(x, z) {
  if (lakeEdge(x, z) >= -1.85 || deckGap(x, z) > -1.98) return false
  for (const p of plotsAt(x, z)) {
    if (p.kind !== 'lake' && p.kind !== 'wharf') continue
    const dx = x - p.look[0],
      dz = z - p.look[1],
      u = dx * p.c - dz * p.s,
      v = dx * p.s + dz * p.c
    if (p.kind === 'wharf') {
      if (
        (abs(u + 4) < 4.36 && abs(v - 1) < 5) ||
        hypot(u + 7, v + 8.9) < 4.65 ||
        hypot(u - 3.34, v + 3.79) < 4.65
      )
        return false
    } else if (
      hypot(u - 3.2, v + 3.91) < 4.65 ||
      hypot(u + 9.1, v + 10.27) < 4.65 ||
      hypot(u - 12, v + 5) < 5.7
    )
      return false
  }
  return true
}
export const places = [
  { name: 'Stone Bridge', goal: [0, 4], look: [0, -13], icon: 'river' },
  { name: 'Market Square', goal: [0, -9.8], look: [0, -15], icon: 'market' },
  { name: 'Windmill Hill', goal: [24, -16], look: [33, -31], icon: 'mill' },
  { name: 'Willow Pond', goal: [-31, 22], look: [-53, 16], icon: 'pond' },
  { name: 'Clock Tower', goal: [-8, -22.7], look: [-8.4, -33] },
  { name: 'Apple Orchard', goal: [-39, -35], look: [-46, -35] },
  { name: 'Meadow Lane', goal: [-3.35, 23.5], look: [0, 0] },
  { name: 'Oak Footbridge', goal: [-34, west + 4], look: [-34, west - 9] },
  ...countryPlaces,
  ...excursions,
]
places.forEach((p, i) => {
  p.region ??= 0
  p.id = slugify(p.name)
  p.slug ??= [
    'bridge',
    'market',
    'windmill',
    'pond',
    'clock',
    'orchard',
    'meadow',
    'footbridge',
  ][i]
})
export function nearestStop(x, z, r) {
  let best = 16 + (r - 1) * 8,
    d = Infinity
  for (let k = 16 + (r - 1) * 8; k < 16 + r * 8; k++) {
    const [a, b] = places[k].goal,
      q = (x - a) ** 2 + (z - b) ** 2
    if (q < d) {
      d = q
      best = k
    }
  }
  return best
}
export function district(x, z) {
  const r = regionAt(x, z)
  if (r) return nearestStop(x, z, r)
  if (z > 42 || (x > 35 && z > 8) || (x < -56 && z > 26)) {
    if (x > 33 && z < 40) return 10
    if (x > 22 && z < 69) return 9
    if (x > 13 && z >= 69) return 13
    if (x < -55 && z < 54) return 12
    if (x < -24) return z > 78 ? 15 : 11
    return z > 80 ? 14 : 8
  }
  if (x < -25 && z > 7) return 3
  if (x < -26 && z < -23) return 5
  if (x < -25) return 7
  if (z > 11) return 6
  if (z < -22 && x < 10) return 4
  if (z < -10 && x > 14) return 2
  if (z < -8) return 1
  return 0
}
