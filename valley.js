import { regions, regionAt, outerEdge } from './regions.js'
import { barn, pavilion, plots, inPlot } from './farmland.js'
import {
  abs,
  min,
  max,
  hypot,
  sin,
  cos,
  exp,
  clamp,
  mix,
  smooth,
  tau,
  floor,
  rnd,
  pick,
  blend,
  tint,
  group,
  surface,
  groundQuad,
  blob,
} from './geometry.js'
import {
  river,
  width,
  edge,
  gates,
  pier,
  plotsAt,
  parcels,
  deckGap,
  homes,
  clock,
  mills,
  lane,
  plaza as inSquare,
  west,
} from './plan.js'
export { river, width, edge, lane } from './plan.js'
const mound = (x, z, r) => exp(-(x * x + z * z) / (r * r))
function natural(x, z) {
  const dist = max(abs(x) * 0.94, abs(z) * (z > 0 ? 0.78 : 1))
  const t = smooth(54, 92, dist)
  const hills =
    t === 0
      ? 1.1
      : 2.1 +
        0.7 * sin(x * 0.083 + z * 0.037) +
        0.59 * cos(z * 0.113) +
        13.5 * mound(x, z + 230, 54) +
        6 * mound(x + 12, z + 165, 63) +
        12 * mound(x + 182, z - 201, 61) +
        5 * mound(x - 163, z + 201, 64) +
        2.6 * mound(x + 170, z + 175, 75) +
        1.8 * sin(x * 0.041) * sin(z * 0.062)
  if (t === 1) return max(1.1, hills)
  return mix(
    1.37 +
      7.6 * mound(x, z - 110, 26) +
      4.5 * mound(x + 60, z - 74, 25) +
      3.8 * mound(x - 57, z - 41, 24) +
      2.3 * mound(x - 32, z - 85, 17) +
      0.17 * sin(x * 0.28 + z * 0.13) +
      0.14 * sin(z * 0.37 - x * 0.23) +
      7.05 *
        mound(x - 33, z + 31, 22) *
        smooth(-2, 25, x) *
        smooth(-12, 24, -z) +
      3.25 * mound(x + 5, z - 24, 12.4) +
      2.5 * mound(x + 10, z + 43, 16) +
      1.36 * mound(x - 19, z - 26, 10) +
      1.92 * mound(x + 41, z + 37, 15) +
      1.4 * smooth(60, 90, dist),
    max(1.1, hills),
    t,
  )
}
// Grade each rotated lot to the height at its centre. Level the apron too,
// then blend into the hillside outside the walls.
const pads = [...homes, clock, mills, barn, pavilion].map(
  ([x, z, a, w, d, , , , grading]) => ({
    x,
    z,
    c: cos(a),
    s: sin(a),
    w: w / 2 + 0.87,
    d: d / 2 + 0.87,
    y: natural(x, z) + (grading?.raise ?? 0),
    falloff: grading?.blend ?? 7,
  }),
)
for (const p of parcels) {
  const [x, z] = p.look
  p.grade = p.wet ? 0.99 : natural(x, z)
  p.half = p.kind === 'house' ? 3.9 : p.paved ? 9.9 : p.indoor ? 8.8 : 8
}
export function height(x, z) {
  const e = edge(x, z)
  if (e < -0.8) return -0.64
  let y = natural(x, z)
  const square = max(abs(x) * 0.83, abs(z + 15))
  y = mix(1.44, y, smooth(6.25, 11.4, square))
  if (abs(x) < 95 && z > -64 && z < 123)
    for (const pad of pads) {
      const dx = x - pad.x,
        dz = z - pad.z
      if (abs(dx) > 15 || abs(dz) > 15) continue
      const d = max(
        abs(dx * pad.c - dz * pad.s) - pad.w,
        abs(dx * pad.s + dz * pad.c) - pad.d,
      )
      if (d <= 0) return pad.y
      y = mix(y, pad.y, 1 - smooth(0, pad.falloff, d))
    }
  for (const p of plotsAt(x, z)) {
    const dx = x - p.look[0],
      dz = z - p.look[1]
    const u = abs(dx * p.c - dz * p.s),
      v = dx * p.s + dz * p.c
    const dist = max(u - p.half, abs(v) - (p.kind === 'house' ? 3.5 : 6.1))
    if (dist >= 12) continue
    const target =
      p.kind === 'rope' || p.kind === 'ravine'
        ? Math.max(
            0.36,
            p.grade -
              3.9 * (1 - smooth(3, 8, abs(v - 1))) * (1 - smooth(5, 11, u)),
          )
        : p.grade
    const grade = 1 - smooth(0, p.kind === 'house' ? 8 : 12, dist)
    y += clamp(target - y, -1.42, 1.42) * grade
  }
  y = mix(1.44, y, smooth(5.95, 8.15, square))
  if (abs(z) < 21)
    for (const [cx, cz, span] of gates) {
      const t = max(abs(x - cx) - 2.35, abs(z - cz) - span)
      y = mix(1.43, y, smooth(0, 2.8, t))
    }
  y = mix(0.84, y, smooth(0, 4.2, max(abs(z - 22) - 1.5, abs(x + 27) - 1.45)))
  y = mix(y, 1.43, smooth(88, 110, abs(x)) * (1 - smooth(6, 25, e)))
  for (const p of plotsAt(x, z))
    if (p.wet) {
      const dx = x - p.look[0],
        dz = z - p.look[1]
      const f =
        (1 - smooth(6, 15, abs(dx * p.c - dz * p.s))) *
        (1 - smooth(11, 16, hypot(dx, dz)))
      y = mix(
        y,
        p.kind === 'beach' || p.kind === 'cove'
          ? 0.32 + clamp(e, 0, 11) * 0.092
          : 0.86,
        f * (1 - smooth(9, 14, abs(dx * p.s + dz * p.c))),
      )
    }
  return mix(
    -0.64,
    y,
    smooth(-0.8, 1.64 + 0.54 * smooth(1.65, 4, abs(z - 22)), e),
  )
}
export const bridgeHeight = (z) => 1.43 + 1.05 * max(0, 1 - (z / 7.35) ** 2)
export const oakHeight = (z) =>
  1.43 + 0.81 * max(0, 1 - ((z - west) / 7.5) ** 2)
export const walkHeight = (x, z) => {
  const gap = deckGap(x, z)
  if (gap > -0.85) {
    const rope = plotsAt(x, z).find((p) => p.kind === 'rope')
    const deck = rope ? rope.grade + 0.08 : 0.94
    if (gap >= 0) return deck
    return mix(height(x, z), deck, smooth(-0.85, 0, gap))
  }
  if (abs(x) > 100 && abs(z) < 19) {
    for (let i = 2; i < gates.length; i++) {
      const [a, b, l, w, rise] = gates[i]
      if (abs(x - a) < w + 0.48 && abs(z - b) < l)
        return 1.43 + rise * (1 - ((z - b) / l) ** 2)
    }
  }
  return pier(x, z)
    ? 0.86
    : abs(x) < 2.36 && abs(z) < 7.35
      ? bridgeHeight(z)
      : abs(x + 34) < 1.64 && abs(z - west) < 7.5
        ? oakHeight(z)
        : height(x, z)
}
export const roadX = (z) =>
  z < 18 ? -4.6 * smooth(6.8, 18, z) : -4.6 + 1.25 * smooth(18, 23.5, z)

const occluders = new Map()
export function shade(x, z, w, d, v = 0.32) {
  const item = [x, z, w, d, v]
  for (let i = floor((x - w) / 8); i <= floor((x + w) / 8); i++)
    for (let j = floor((z - d) / 8); j <= floor((z + d) / 8); j++) {
      const key = i * 256 + j
      if (!occluders.has(key)) occluders.set(key, [])
      occluders.get(key).push(item)
    }
}
export function sample(x, z) {
  const y = height(x, z),
    e = edge(x, z),
    r = hypot(x, z)
  const a =
    0.5 +
    0.21 * sin(x * 0.64 + z * 0.44) +
    0.21 * cos(z * 0.89 - x * 0.08) +
    0.16 * sin(0.31 * x - z * 0.64)
  const base = blend(0x506b35, 0x969f4b, a)
  let col = blend(base, 0x446240, smooth(54, 84, r))
  const region = regionAt(x, z)
  if (region) {
    col = blend(
      col,
      blend(regions[region][3], 0xadc459, a * 0.41),
      smooth(84, 125, r),
    )
    if (region === 7 || region === 2)
      col = blend(col, 0xe0c28f, 1 - smooth(0, 11, outerEdge(x, z)))
  }
  if (z > 12) {
    for (const p of plots) {
      if (!inPlot(x, z, p, 1.5)) continue
      const gap = min(p[2] * 0.5 - abs(x - p[0]), p[3] * 0.5 - abs(z - p[1]))
      col = blend(
        col,
        tint(p[6], 0.63 + 0.18 * a),
        smooth(-1.3, 1.2, gap + 0.6 * sin(x * 0.63 + z * 0.41)) *
          (0.56 + 0.29 * a),
      )
    }
  }
  let l = lane(x, z) + rnd(-0.113, 0.113)
  let square = false
  for (const p of plotsAt(x, z))
    if (p.paved) {
      const dx = x - p.look[0],
        dz = z - p.look[1],
        u = dx * p.c - dz * p.s,
        v = dx * p.s + dz * p.c
      const dist =
        p.kind === 'fountain' || p.kind === 'court'
          ? hypot(u, v) - 8.25
          : max(abs(u) - 8, abs(v - 2.2) - 4.65)
      if (dist < 1) {
        l = min(l, dist)
        square = true
      }
    }
  const paved = square || inSquare(x, z) || region === 3 || region === 6
  if (region === 7 || region === 2)
    col = blend(col, 0xeacb92, 1 - smooth(1, 9, e))
  col = blend(
    col,
    blend(0x98724e, 0xd8b589, 0.17 + a * 0.72),
    smooth(0.52, -0.2, l),
  )
  col = blend(col, 0xb8a377, smooth(0.92, -0.42, e))
  let ao = 1
  if (r < 121)
    for (const [cx, cz, w, d, val] of occluders.get(
      floor(x / 8) * 256 + floor(z / 8),
    ) || []) {
      let dx = abs(x - cx) / w,
        dz = abs(z - cz) / d
      if (dx < 1 && dz < 1) ao *= 1 - val * (1 - dx * dx) * (1 - dz * dz)
    }
  const road = smooth(0.47, -0.24, l)
  const plaza = road > 0.5 && paved
  if (paved) col = blend(col, region === 6 ? 0xa59686 : 0xbda88c, road * 0.93)
  else if (road > 0 && z > 7) {
    // The wheel tracks follow the path and fade into the verge.
    const v =
      z > 39 || x > 34
        ? abs(lane(x, z) + 1.31 + 0.056 * sin(1.29 * z + x * 0.43))
        : abs(x - roadX(z) + 0.097 * sin(z * 0.81))
    const rut = smooth(0.46, 0, abs(v - 0.82))
    const shoulder = smooth(0.95, 1.96, v)
    const damp = ((z > 39 ? 0.34 : 0.13) * rut + 0.17 * shoulder) * road
    if (z > 39) col = blend(col, 0x818440, 0.58 * smooth(0.32, 0.02, v))
    col = tint(col, 1 - damp + 0.036 * cos(z * 1.3 + x * 3.1))
  }
  return [
    [x, y, z],
    tint(col, ao * rnd(0.955, 1.04)),
    [
      (height(x - 0.18, z) - height(x + 0.18, z)) / 0.36,
      1,
      (height(x, z - 0.18) - height(x, z + 0.18)) / 0.36,
    ],
    [
      x / 2.25,
      z / 2.25,
      plaza ? 7 : road > 0.5 ? 6 : 5,
      10 + clamp(l, -2, 2),
      paved,
    ],
  ]
}
export function terrain(outer = false) {
  let range = [0]
  for (
    let v = 0.5;
    v <= (outer ? 320 : 96);
    v += v < 58 ? 0.5 : v < 270 ? 1 : 2
  ) {
    range.push(v)
    range.unshift(-v)
  }
  let previous
  for (const x of range) {
    const row = range.map((z) => sample(x, z))
    if (previous)
      for (let j = 1; j < row.length; j++) {
        let corners = [previous[j - 1], previous[j], row[j], row[j - 1]]
        const tex = corners.reduce((v, p) => v + p[3][2], 0) / 4
        groundQuad(corners, Math.round(tex))
      }
    previous = row
  }
}
export function distant() {
  group('mountains', () => {
    for (let ring = 0; ring < 2; ring++) {
      const n = ring ? 1332 : 1196,
        base = ring ? 480 : 435
      let prev
      for (let i = 0; i <= n; i++) {
        const a = (tau * i) / n
        const peak =
          (ring ? 32 : 18) +
          6 * sin(8 * a) +
          4 * sin(13 * a) +
          4 * cos(17 * a) +
          3 * cos(23 * a) +
          1.26 * sin(48 * a) +
          1.64 * cos(67 * a) +
          0.82 * cos(154 * a) +
          0.45 * sin(a * 231) +
          0.36 * sin(431 * a) +
          0.25 * cos(508 * a)
        const row = []
        for (let j = 0; j <= 10; j++) {
          const f = j / 10,
            ridge = a + 0.038 * f
          const fold =
            cos(56 * ridge) + 0.61 * cos(103 * ridge) + 0.35 * sin(230 * ridge)
          const h = peak * (1 - f) + fold * 0.89 - 1.5 * f
          const r =
            base +
            smooth(-0.12, 0.45, cos(a)) * 65 -
            j * 4.6 +
            2.7 * fold +
            sin(17 * ridge) * 4
          const snow = smooth(31, 36, h + 3 * fold + 2 * sin(144 * a))
          const c = blend(
            ring ? 0x435780 : 0x274740,
            ring ? 0xb8c5ce : 0x627474,
            snow,
          )
          const side =
            sin(56 * ridge) + 0.6 * sin(103 * ridge) - 0.24 * cos(230 * ridge)
          row.push([
            [r * sin(a), h, r * cos(a)],
            tint(c, clamp(0.91 + side * 0.24, 0.58, 1.2)),
            [
              -sin(a) * 0.65 + cos(a) * side,
              0.77,
              -cos(a) * 0.65 - sin(a) * side,
            ],
            [i * 0.125, h * 0.092, 22],
          ])
          if (prev && j) {
            const corners = [prev[j - 1], prev[j], row[j], row[j - 1]]
            surface(
              ...[0, 1, 2].map((k) => corners.map((p) => p[k])),
              null,
              corners.map((p) => p[3]),
            )
          }
        }
        prev = row
      }
    }
  })
  group('sky', () => {
    // Sky vault with UVs continuous across the four panels of the panorama.
    const bands = 4,
      n = 192,
      rows = 28,
      white = [0.502, 0.502, 0.502],
      up = [0, 1, 0]
    function point(i, j) {
      let angle = (i * tau) / n + 0.536,
        el = -0.06 + (j * 1.62) / rows
      return [
        620 * sin(angle) * cos(el),
        620 * sin(el),
        -620 * cos(angle) * cos(el),
      ]
    }
    for (let i = 0; i < n; i++) {
      const f = (i * bands) / n,
        block = floor(f),
        tile = 17 + (block % 4)
      for (let j = 0; j < rows; j++) {
        let pts = [],
          uvs = []
        for (let [du, dv] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ]) {
          pts.push(point(i + du, j + dv))
          uvs.push([
            clamp(f + (bands * du) / n - block, 0.001, 0.999),
            clamp(1 - (((j + dv) * 1.62) / rows - 0.06) / 1.571, 0.003, 0.998),
            tile,
          ])
        }
        surface(pts, [white, white, white, white], [up, up, up, up], null, uvs)
      }
    }
  })
}
