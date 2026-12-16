import { actorMaps } from './pages.js'
import * as T from 'three'
export const { cos, sin, sqrt, abs, min, max, hypot, PI, exp, floor, atan2 } =
    Math,
  tau = 2 * PI
let seed = 891731
export const rnd = (a = 0, b = 1) => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return a + ((b - a) * seed) / 4294967296
}
export const pick = (a) => a[floor(rnd(0, a.length))]
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v))
export const mix = (a, b, k) => a + (b - a) * k
export const smooth = (a, b, x) => {
  let f = clamp((x - a) / (b - a))
  return f * f * (3 - 2 * f)
}
export const plus = (a, b) => a.map((v, i) => v + b[i]),
  sub = (a, b) => a.map((v, i) => v - b[i]),
  mul = (a, k) => a.map((v) => v * k)
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const norm = (a) => mul(a, 1 / (hypot(...a) || 1))
export const rgb = (c) =>
  typeof c === 'number'
    ? [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]
    : c
export const tint = (c, v) => mul(rgb(c), v)
export const blend = (c, d, k) => rgb(c).map((n, i) => mix(n, rgb(d)[i], k))

let tx = 0,
  ty = 0,
  tz = 0,
  yaw = 0,
  C = 1,
  S = 0
export const world = (x, y, z) => [
  tx + C * x + S * z,
  ty + y,
  tz + C * z - S * x,
]
export function local(x, y, z, r, build) {
  const old = [tx, ty, tz, yaw, C, S]
  ;[tx, ty, tz] = world(x, y, z)
  yaw += r
  C = cos(yaw)
  S = sin(yaw)
  build()
  ;[tx, ty, tz, yaw, C, S] = old
}
// Grow in bounded typed pages. Emitting three million vertices into boxed
// arrays and copying them all at once caused a large transient heap spike.
class Stream {
  constructor(Type) {
    this.Type = Type
    this.length = 0
    this.pages = []
  }
  push(...values) {
    for (const value of values) this.put(value)
  }
  triple(x, y, z) {
    this.put(x)
    this.put(y)
    this.put(z)
  }
  put(value) {
    const at = this.length++ & 1023
    if (at === 0)
      this.tail = this.pages[this.pages.length] = new this.Type(1024)
    this.tail[at] = value
  }
  array(Type = this.Type) {
    const result = new Type(this.length)
    for (let i = 0; i < this.pages.length; i++)
      result.set(this.pages[i].subarray(0, this.length - 1024 * i), 1024 * i)
    this.pages.length = 0
    this.tail = null
    return result
  }
}
export function reseed(n) {
  seed = n >>> 0
}
export function seeded(n, fn) {
  const old = seed
  seed = n >>> 0
  try {
    return fn()
  } finally {
    seed = old
  }
}
const batches = new Map()
export const solids = []
const bins = new Map()
const emptyCell = []
export function nearbySolids(x, z) {
  return bins.get(floor(x / 6) * 256 + floor(z / 6)) ?? emptyCell
}
// Additional contact shapes must not change the seed-dependent plant layout.
export function collider(x, z, w, d, h, round = false) {
  solid(x, z, w, d, h, true, round)
}
export function solid(x, z, w, d, h = 0, contactOnly = false, round = false) {
  const [cx, cy, cz] = world(x, 0, z)
  const b = {
    x: cx,
    z: cz,
    c: C,
    s: S,
    w: w / 2,
    d: d / 2,
    h: cy + h,
    contactOnly,
    round,
  }
  if (!contactOnly) solids.push(b)
  const r = hypot(0.5 * w + 0.76, 0.5 * d + 0.76)
  for (let i = floor((cx - r) / 6); i <= floor((cx + r) / 6); i++)
    for (let j = floor((cz - r) / 6); j <= floor((cz + r) / 6); j++) {
      const k = i * 256 + j
      if (!bins.has(k)) bins.set(k, [])
      bins.get(k).push(b)
    }
}
export function blocks(x, z, y = 0) {
  const local = bins.get(floor(x / 6) * 256 + floor(z / 6))
  if (!local) return false
  for (const b of local) {
    let dx = x - b.x,
      dz = z - b.z
    if ((b.contactOnly && !y) || (b.h && b.h < y)) continue
    if (
      abs(dx * b.c - dz * b.s) < b.w + 0.26 &&
      abs(dz * b.c + dx * b.s) < b.d + 0.26
    )
      return true
  }
  return false
}
let layer = 'static'
export function group(name, fn) {
  let old = layer
  layer = name
  fn()
  layer = old
}
let tileSize = 12,
  keepDetail = false
export function preserveDetails(fn) {
  keepDetail = true
  fn()
  keepDetail = false
}
export function setTileSize(size) {
  tileSize = size
}
function batch(a) {
  let key =
    layer === 'static' ||
    layer === 'grass' ||
    layer === 'fine' ||
    layer === 'micro' ||
    layer === 'trim'
      ? layer + ':' + floor(a[0] / tileSize) + ':' + floor(a[2] / tileSize)
      : layer
  if (!batches.has(key))
    batches.set(key, {
      p: new Stream(Float32Array),
      c: new Stream(Float32Array),
      n: new Stream(Float32Array),
      f: new Stream(Float32Array),
      uv: new Stream(Float32Array),
      idx: new Stream(Uint32Array),
    })
  return batches.get(key)
}
function push(b, p, c, n, f, uv) {
  b.p.triple(p[0], p[1], p[2])
  const t = rgb(c)
  b.c.triple(t[0], t[1], t[2])
  b.n.triple(n[0], n[1], n[2])
  b.f.put(f)
  if (uv) b.uv.triple(uv[0], uv[1], uv[2])
  else b.uv.triple(0, 0, 0)
}
// Custom vertices carry ambient occlusion and a wind weight.
export function surface(points, colors, normals, flex, uv) {
  const b = batch(points[0]),
    k = b.p.length / 3
  for (let i = 0; i < points.length; i++)
    push(b, points[i], colors[i], normals[i], flex?.[i] || 0, uv?.[i])
  b.idx.push(k, k + 1, k + 2)
  if (points.length === 4) b.idx.push(k, k + 2, k + 3)
}

const masonry = new Set([
  0xafa190, 0x978777, 0xc2af91, 0xc9b296, 0xa49281, 0xc5ae87, 0xc2ac92,
  0xead4ab, 0xbba78c, 0xad7053, 0x85796f, 0xc9b48e, 0xc4a37e, 0xcbb394,
  0xb7a58a, 0xa6917d, 0xad9985,
])
const stucco = new Set([
  0xffe9c0, 0xffdfa4, 0xfff1d1, 0xf4ae65, 0xe99169, 0xf8e1ad, 0xffe7be,
  0xffedbe,
])
const paving = new Set([0xe4bf98, 0xd4af83, 0xcda577, 0xd9b790, 0xcfac8a])
const grain = new Set([
  0x693b28, 0x492930, 0xb06937, 0x68402b, 0x986339, 0x99552a, 0xb27441,
  0xb07a41, 0x986139, 0x904e26, 0x92552e, 0xca8546, 0x843726,
])
// A grid point is shared only within its batch and texture layer.
export function groundQuad(corners, tile) {
  const b = batch(corners[0][0])
  if (tileSize !== 6) tile = corners.some((v) => v[3][4]) ? 7 : 6
  let i = 0,
    j = 0
  for (let k = 0; k < 4; k++) {
    const v = corners[k]
    let index = v[6]
    if (v[4] !== b || v[5] !== tile) {
      v[4] = b
      v[5] = tile
      v[6] = index = b.p.length / 3
      push(b, v[0], v[1], v[2], tileSize === 6 ? 0 : v[3][3], [
        v[3][0],
        v[3][1],
        tile,
      ])
    }
    if (!k) i = index
    else if (k > 1) b.idx.push(i, j, index)
    j = index
  }
}
function mapFace(pts, c) {
  let [x, y, z] = pts[0],
    v = sub(pts[1], pts[0]),
    w = sub(pts[2], pts[1]),
    n = cross(v, w)
  const up = abs(n[1]) > max(abs(n[2]), abs(n[0])),
    side = abs(n[0]) > abs(n[2])
  if (grain.has(c)) {
    const e = hypot(...v) > hypot(...w) ? v : w
    let t = norm(e),
      q = norm(cross(e, n))
    return pts.map(([a, b, c]) => [
      (a * q[0] + b * q[1] + c * q[2]) / 0.98,
      (a * t[0] + b * t[1] + c * t[2]) / 1.92,
      1,
    ])
  }
  if (c === 0xffcc69 || c === 0xffcf61 || c === 0xffc657)
    return pts.map(() => [0, 0, 27])
  let id = stucco.has(c) ? 3 : masonry.has(c) ? 4 : paving.has(c) ? 7 : 0
  if (c === 0x405473 || c === 0x283956) id = 21
  if (
    [
      0xeee1bf, 0xae3434, 0xcb7720, 0x357676, 0xffeac3, 0x279aa8, 0xffefcc,
      0xffc028, 0xe04427,
    ].includes(c)
  )
    id = 24
  if (c === 0x303340 || c === 0x3d3640) id = 25
  if ([0xceb590, 0xc9b48e, 0xe7d4b2, 0xc2b5a1, 0xaea38d, 0x998b76].includes(c))
    id = 22
  if (c === 0xcd8737) id = 23
  if (!id) return
  let k =
    id === 4
      ? 2.42
      : id === 23
        ? 0.45
        : id === 22
          ? 1.43
          : id === 24
            ? 1.35
            : 3.34
  return pts.map(([a, b, c]) => [
    (up || !side ? a : c) / k,
    (up ? c : -b) / k,
    id,
  ])
}
export function panel(c, pts, uv) {
  let p = pts.map((a) => world(...a)),
    n = norm(cross(sub(p[1], p[0]), sub(p[2], p[0])))
  if ((uv[0][2] === 2 || uv[0][2] === 21) && n[1] < 0) n = mul(n, -1)
  surface(
    p,
    p.map(() => c),
    p.map(() => n),
    null,
    uv,
  )
}
export function rect(x, y, z, w, h, id, color = 0x8c8c8c, flip = false) {
  let l = flip ? 0.998 : 0.002,
    r = 1 - l
  panel(
    color,
    [
      [x - w / 2, y - h / 2, z],
      [x + w / 2, y - h / 2, z],
      [x + w / 2, y + h / 2, z],
      [x - w / 2, y + h / 2, z],
    ],
    [
      [l, 0.998, id],
      [r, 0.998, id],
      [r, 0.002, id],
      [l, 0.002, id],
    ],
  )
}
export function face(c, ...pts) {
  let p = pts.map((a) => world(...a))
  const n = norm(cross(sub(p[1], p[0]), sub(p[2], p[0])))
  surface(
    p,
    p.map(() => c),
    p.map(() => n),
    null,
    mapFace(pts, c),
  )
}
export function box(x, y, z, w, h, d, c, angle = 0, axis = 2) {
  const oldLayer = layer
  if (
    !keepDetail &&
    tileSize === 6 &&
    layer === 'static' &&
    w * h * d < 0.029 &&
    max(w, h, d) < 1.86
  )
    layer = 'trim'
  const corners = []
  let a = cos(angle),
    s = sin(angle)
  for (let j = 0; j < 8; j++) {
    let l = (j & 1 ? w : -w) * 0.5,
      m = (j & 2 ? h : -h) * 0.5,
      n = (j & 4 ? d : -d) * 0.5
    if (angle) {
      if (axis === 2) [l, m] = [l * a - m * s, l * s + m * a]
      if (axis === 1) [l, n] = [l * a + n * s, n * a - l * s]
      if (axis === 0) [m, n] = [m * a - n * s, m * s + n * a]
    }
    corners.push([x + l, y + m, z + n])
  }
  for (let indices of [
    [0, 2, 3, 1],
    [4, 5, 7, 6],
    [0, 4, 6, 2],
    [1, 3, 7, 5],
    [2, 6, 7, 3],
    [0, 1, 5, 4],
  ])
    face(c, ...indices.map((k) => corners[k]))
  layer = oldLayer
}
export function post(a, b, r, t, c, n = 7) {
  const oldLayer = layer
  if (
    !keepDetail &&
    tileSize === 6 &&
    layer === 'static' &&
    r < 0.066 &&
    t < 0.081 &&
    c !== 0xffcf61
  )
    layer = 'trim'
  let dir = norm(sub(b, a)),
    u = norm(cross(dir, abs(dir[1]) > 0.94 ? [0, 0, 1] : [0, 1, 0])),
    v = cross(dir, u)
  let u0 = plus(a, mul(u, r)),
    v0 = plus(b, mul(u, t))
  for (let j = 1; j <= n; j++) {
    let l = (j * tau) / n,
      offset = plus(mul(u, cos(l)), mul(v, sin(l)))
    let u1 = plus(a, mul(offset, r)),
      v1 = plus(b, mul(offset, t))
    if (t === 0) face(c, u0, u1, b)
    else {
      face(c, u0, u1, v1, v0)
      face(c, b, v0, v1)
    }
    u0 = u1
    v0 = v1
  }
  layer = oldLayer
}
export const pole = (x, y, z, h, r, t, c, n) =>
  post([x, y, z], [x, y + h, z], r, t, c, n)
// Share smooth vertices within each fruit, crown and rock. Keep separate
// vertices at texture projection seams to avoid interpolation across axes.
const templates = [0, 1, 2].map((i) => {
  const vertices = new T.IcosahedronGeometry(1, i).attributes.position.array
  const seen = new Map(),
    ids = []
  for (let j = 0; j < vertices.length; j += 3) {
    const key = vertices.subarray(j, j + 3).join(',')
    if (!seen.has(key)) seen.set(key, seen.size)
    ids.push(seen.get(key))
  }
  return { vertices, ids, lookup: new Int16Array(seen.size * 3) }
})
export function blob(x, y, z, w, h, d, color, res = 0, rough = 0.1, wind = 0) {
  const oldLayer = layer
  if (
    !keepDetail &&
    tileSize === 6 &&
    (layer === 'static' || layer === 'fine') &&
    max(w, h, d) < 0.39
  )
    layer = max(w, h, d) < 0.17 ? 'micro' : 'trim'
  const green = rgb(color),
    foliage =
      green[1] > green[0] * 1.02 && green[1] > green[2] * 1.4 && w > 0.13
  const rock = [0x93908a, 0x938674, 0xb7a58a, 0x797975, 0xaea38d].includes(
    color,
  )
  const { vertices, ids, lookup } = templates[res],
    b = batch(world(x, y, z)),
    offset = b.p.length / 3
  const ca = cos(yaw),
    sa = sin(yaw),
    color0 = rgb(color)
  let axis = 0
  lookup.fill(-1)
  for (let j = 0; j < vertices.length; j += 3) {
    if ((rock || foliage) && j % 9 === 0) {
      const a = Math.abs(
        ca * (vertices[j] + vertices[j + 3] + vertices[j + 6]) +
          sa * (vertices[j + 2] + vertices[j + 5] + vertices[j + 8]),
      )
      const b = Math.abs(vertices[j + 1] + vertices[j + 4] + vertices[j + 7])
      const c = Math.abs(
        ca * (vertices[j + 2] + vertices[j + 5] + vertices[j + 8]) -
          sa * (vertices[j] + vertices[j + 3] + vertices[j + 6]),
      )
      axis = a > b && a > c ? 0 : b > c ? 1 : 2
    }
    const index = ids[j / 3] * 3 + axis
    if (lookup[index] >= 0) {
      b.idx.put(offset + lookup[index])
      continue
    }
    lookup[index] = b.p.length / 3 - offset
    let a = vertices[j],
      m = vertices[j + 1],
      l = vertices[j + 2]
    let v = 1 + rough * sin(10 * a + 5 * l + 13 * m + x),
      P = world(x + w * a * v, y + h * m * v, z + d * l * v)
    const nx = a / max(0.001, w),
      nz = l / max(0.001, d)
    let normal = norm([nx * ca + nz * sa, m / max(0.001, h), nz * ca - nx * sa])
    push(
      b,
      P,
      mul(color0, 1 + 0.16 * m + rough * 0.38 * sin(a * 13 - m * 11)),
      normal,
      wind * (1 + 0.55 * m),
      foliage || rock
        ? [
            (axis === 0 ? P[2] : P[0]) * 0.59,
            (axis === 1 ? P[2] : -P[1]) * 0.59,
            rock ? 22 : 8,
          ]
        : null,
    )
    b.idx.put(offset + lookup[index])
  }
  layer = oldLayer
}
// Bounds and element counts survive upload. Context restoration rebuilds the
// world from its seed, so immutable WebGL batches need no second CPU copy.
function discardSource() {
  this.array = null
}
export function discardAfterUpload(geometry) {
  for (const attribute of Object.values(geometry.attributes))
    attribute.onUpload(discardSource)
  geometry.index.onUpload(discardSource)
}

export function finish(scene, materials) {
  const parts = {}
  for (const [key, b] of batches) {
    const g = new T.BufferGeometry()
    for (const [name, arr, k] of [
      ['position', b.p, 3],
      ['normal', b.n, 3],
      ['tint', b.c, 3],
      ['flex', b.f, 1],
      ['fabric', b.uv, 3],
    ])
      g.setAttribute(name, new T.BufferAttribute(arr.array(), k))
    g.setIndex(
      new T.BufferAttribute(
        b.idx.array(
          g.attributes.position.count >= 65535 ? Uint32Array : Uint16Array,
        ),
        1,
      ),
    )
    g.computeBoundingSphere()
    let type = key.split(':')[0]
    const mesh = new T.Mesh(g, materials[type] || materials.static)
    if (key.includes(':')) {
      g.computeBoundingBox()
      g.boundingBox.expandByScalar(0.92)
      discardAfterUpload(g)
      mesh.matrixAutoUpdate = false
      mesh.matrixWorldAutoUpdate = false
    }
    mesh.name = key
    mesh.userData.layer = type
    parts[key] = mesh
    scene.add(mesh)
    batches.delete(key)
  }
  return parts
}

// Branches and flowers are cut out on intersecting planes fixed to the plant.
// Vary their angles and normals around each canopy to keep its rounded lighting.
export function spray(
  x,
  y,
  z,
  w,
  h,
  rot,
  lean,
  id,
  col = 0x888888,
  wind = 0.024,
  normal = [0, 0.98, 0.15],
) {
  const l = w * cos(rot) * 0.5,
    u = w * sin(rot) * 0.5
  const a = lean * sin(rot),
    b = -lean * cos(rot)
  const p = [
    world(x - l, y, z - u),
    world(x + l, y, z + u),
    world(x + l + a, y + h, z + u + b),
    world(x - l + a, y + h, z - u + b),
  ]
  const n = [
    C * normal[0] + S * normal[2],
    normal[1],
    C * normal[2] - S * normal[0],
  ]
  const left = 0.005,
    right = 0.995
  const bottom = id === 10 || id === 11 ? 0.955 : 0.995
  const dark = tint(col, id === 10 || id >= 58 ? 0.45 : 0.76)
  surface(
    p,
    [dark, dark, col, col],
    [n, n, n, n],
    id === 32
      ? [wind * 3.1, wind * 3.1, wind * 0.4, wind * 0.4]
      : [0, 0, wind, wind],
    [
      [left, bottom, id],
      [right, bottom, id],
      [right, 0.004, id],
      [left, 0.004, id],
    ],
  )
}

// Instance position, normal and UV data directly into spatial batches.
export function rootedPlant(
  [vertices, indices],
  tile,
  x,
  y,
  z,
  angle,
  scale,
  hue,
) {
  const b = batch([x, y, z]),
    first = b.p.length / 3,
    c = cos(angle),
    s = sin(angle)
  for (const [u, h, v, nx, ny, nz, a, t] of vertices) {
    const pt = [
      x + scale * (u * c - v * s),
      y + scale * h,
      z + scale * (u * s + v * c),
    ]
    const n = [
      (nx * c - nz * s) * 0.55,
      0.85 + 0.41 * ny,
      (nx * s + nz * c) * 0.55,
    ]
    push(
      b,
      pt,
      tint(hue, 0.56 + 0.56 * clamp(h * scale * 5)),
      n,
      max(0, h * scale) * 0.25,
      [a, t, tile],
    )
  }
  for (const idx of indices) b.idx.push(first + idx)
}
// Append a connected surface without duplicating the shared ring vertices.
export function rings(points, normals, colors, uv, stride) {
  const b = batch(points[0]),
    first = b.p.length / 3
  for (let j = 0; j < points.length; j++) {
    push(b, points[j], colors[j], normals[j], 0, uv[j])
    if (j < stride || j % stride === 0) continue
    const k = first + j
    b.idx.push(k - stride - 1, k - stride, k, k - stride - 1, k, k - 1)
  }
}

// Lobed fruit, with a dimple around the stem and a folded, veined leaf.
export function apple(x, y, z, r, color, rotation) {
  const points = [],
    colors = [],
    normals = [],
    uv = []
  const xyz = (a, b, c) => world(x + a * r, y + b * r, z + c * r)
  const normal = (a, b, c) => norm([C * a + S * c, b, C * c - S * a])
  for (let j = 0; j <= 13; j++) {
    const p = (j / 13 - 0.5) * PI,
      m = sin(p),
      width = cos(p) * (1 + 0.11 * m)
    for (let k = 0; k <= 20; k++) {
      const a = rotation + (k * PI) / 10
      const lobe = cos(5 * a + rotation),
        v = width * (1 + 0.035 * lobe)
      const dx = cos(a),
        dz = sin(a)
      points.push(
        xyz(
          dx * v,
          m * 0.946 - 0.283 * exp(-v * v * 14) * m + 0.022 * lobe * width,
          dz * v,
        ),
      )
      normals.push(
        normal(
          dx * (v - 0.45 * exp(-v * v * 14)),
          m,
          dz * (v - 0.45 * exp(-v * v * 14)),
        ),
      )
      const blush =
        0.13 + 0.12 * sin(a * 2 + rotation) + 0.043 * sin(a * 8 + p * 3)
      colors.push(
        tint(
          blend(color, 0xffb83a, blush),
          0.88 +
            0.19 * m +
            0.044 * lobe +
            0.039 * cos(19 * a + p * 33) -
            0.29 * exp(-v * v * 12),
        ),
      )
      uv.push([k / 20, j / 13, 34 + actorMaps])
    }
  }
  rings(points, normals, colors, uv, 21)
  const stem = xyz(0.14, 1.19, 0)
  post(xyz(0, 0.635, 0), stem, r * 0.071, r * 0.046, 0x693b28, 7)
  if (cos(rotation) < -0.12) return
  const d = cos(rotation),
    s = sin(rotation)
  for (let h of [-1, 1]) {
    const pts = [],
      tints = [],
      ns = [],
      coords = []
    for (let j = 0; j <= 7; j++) {
      const t = j / 7,
        len = 1.31 * t,
        w = h * 0.325 * sin(PI * t)
      for (let e of [0, 1]) {
        pts.push(
          xyz(
            0.114 + d * len - e * w * s,
            1.062 + 0.14 * sin(t * PI) + 0.138 * t + 0.43 * e * w,
            s * len + e * w * d,
          ),
        )
        ns.push(normal(-0.56 * s, 0.82, d * 0.53))
        tints.push(e ? tint(0x518126, 1 + 0.17 * h) : 0x9bac49)
        coords.push([t * 0.4, e * 0.3, 34 + actorMaps])
      }
    }
    rings(pts, ns, tints, coords, 2)
  }
}
