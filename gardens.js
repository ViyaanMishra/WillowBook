import {
  box,
  pole,
  blob,
  post,
  face,
  local,
  world,
  rnd,
  PI,
  tau,
  sin,
  cos,
  spray,
  group,
  pick,
  tint,
} from './geometry.js'
import {
  wood,
  dark,
  honey,
  pale,
  stone,
  ash,
  metal,
  gold,
  red,
  blue,
  jade,
  linen,
  sides,
  ground,
  fence,
  lantern,
  string,
  clump,
  border,
  tub,
  barrel,
  crate,
  cart,
  flag,
} from './craft.js'
import { lane, edge, yard } from './plan.js'
import { height } from './valley.js'
import { trails } from './regions.js'
function fruit(x, y, z, r, pumpkin) {
  if (!pumpkin) {
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57
      blob(
        x + 0.222 * cos(a),
        y + 0.238,
        z + 0.222 * sin(a),
        0.073,
        0.103,
        0.075,
        i % 2 ? 0xb5221c : 0xe73724,
        0,
        0.03,
      )
      blob(
        x + 0.222 * cos(a),
        y + 0.323,
        z + 0.222 * sin(a),
        0.075,
        0.037,
        0.075,
        0x45662a,
      )
    }
    return
  }
  const shade = pick([0xe78b1b, 0xe27012, 0xc54b11, 0xeaa835])
  for (let j = 0; j < 8; j++) {
    const f = j * 0.785
    blob(
      x + r * 0.48 * cos(f),
      y + r * 0.57,
      z + r * 0.48 * sin(f),
      r * 0.54,
      r * 0.68,
      r * 0.54,
      shade,
      0,
      0.027,
    )
  }
  post([x, y + r, z], [x + 0.068, y + 1.52 * r, z], 0.044, 0.032, 0x707231)
}
function rows(berry) {
  const n = berry ? 7 : 5
  for (let j = -n; j <= n; j++)
    if (j) {
      const x = j * (berry ? 1.11 : 1.47)
      for (let i = -6; i <= 6; i++) {
        const z = i * 0.81,
          h = ground(x, z)
        box(x, h - 0.17, z, berry ? 0.81 : 1.21, 0.39, 0.83, 0x68402b)
        const u = x + rnd(-0.132, 0.132)
        clump(u, z, berry ? 0.61 : 0.89, 33, 0x638738)
        if (i % 2 === 0 || berry)
          fruit(u, h + 0.064, z, rnd(0.26, 0.51), !berry)
      }
      if (berry)
        for (let s of sides)
          box(x + s * 0.4, 0.083, 0.04, 0.044, 0.182, 10.56, honey)
    }
  fence(-8.28, -5.77, 8.28, -5.77, 9)
  if (berry) {
    for (let s of sides) pole(2 * s, -0.23, 4.47, 3.11, 0.093, 0.086, wood)
    string(-2, 2.78, 4.47, 2, 2.78, 4.47, 9)
    for (let j = 0; j < 3; j++) crate(1.88 + j * 1.29, 0.04, 6.53, 0xd92e25)
  } else {
    cart(4.33, 6.26, true)
    pole(-3.48, 0, 3.52, 2.94, 0.08, 0.065, wood)
    box(-3.48, 1.64, 3.52, 0.76, 0.96, 0.35, blue)
    box(-3.48, 2, 3.52, 2.45, 0.28, 0.26, red)
    blob(-3.48, 2.59, 3.52, 0.42, 0.46, 0.402, 0xefad59, 1)
    pole(-3.48, 2.92, 3.52, 0.078, 0.64, 0.64, honey, 14)
    pole(-3.48, 3, 3.52, 0.4, 0.42, 0.25, wood)
  }
}
function arch(z, span, c) {
  for (const s of sides) {
    for (let j of sides)
      pole(span * s, -0.18, z + j * 0.34, 2.53, 0.058, 0.058, c)
    for (let j = 0; j < 8; j++)
      post(
        [span * s, j * 0.31, z - 0.34],
        [span * s, j * 0.31 + 0.46, z + 0.34],
        0.035,
        0.035,
        c,
      )
  }
  for (let j = 0; j < 16; j++) {
    const p = (i, e) => [
      span * cos((i * PI) / 16),
      2.34 + span * sin((i * PI) / 16),
      z + e,
    ]
    for (let s of sides)
      post(p(j, 0.34 * s), p(j + 1, 0.34 * s), 0.057, 0.057, c)
    post(p(j, -0.34), p(j, 0.34), 0.055, 0.055, c)
    const [x, y, v] = p(j, 0.41)
    blob(x, y, v, 0.32, 0.27, 0.41, 0x486625, 0, 0.16)
    spray(x, y - 0.19, v + 0.18, 0.76, 0.81, j, 0.18, 12, 0xe27184, 0.035)
  }
}
function roses() {
  for (let i = 0; i < 3; i++) arch(5 - i * 4, 1.64, wood)
  for (let s of sides)
    for (let j = 0; j < 3; j++) {
      const x = (2.54 + j * 2.25) * s
      for (let n = -6; n <= 6; n++) {
        const z = n * 0.83,
          y = ground(x, z)
        blob(x, y + 0.56, z, 0.82, 0.73, 0.77, 0x466931, 1, 0.19)
        for (let q = 0; q < 4; q++) {
          const f = q * 1.57,
            u = x + 0.5 * cos(f),
            v = z + 0.49 * sin(f)
          spray(
            u,
            y + 0.61,
            v,
            1.28,
            1.04,
            f,
            0.24,
            12,
            [0xf36977, 0xffca9e, 0xf084aa][j],
            0.066,
          )
          blob(
            u,
            y + 1.096,
            v,
            0.129,
            0.11,
            0.13,
            [0xc32a44, 0xffd990, 0xd55b84][j],
            1,
            0.19,
          )
        }
      }
    }
}
function garden() {
  const c = 0x4d6b36
  for (let s of sides) {
    for (let j = -1; j <= 1; j++) {
      const x = s * 4.82,
        z = j * 4.16
      for (let t of sides) {
        box(x + t * 2.61, 0.23, z, 0.66, 0.81, 3.6, c)
        box(x, 0.23, z + t * 1.56, 5.24, 0.81, 0.55, c)
      }
      for (let n = 0; n < 14; n++)
        clump(
          x + rnd(-2, 2),
          z + rnd(-1, 1),
          1.18,
          12,
          j === 0 ? 0xf2ba7f : 0xd47792,
        )
      pole(x, 0, z, 1.84, 0.1, 0.064, wood)
      for (let h = 0; h < 3; h++)
        blob(x, 1 + h * 0.61, z, 0.86 - 0.14 * h, 0.69, 0.86 - 0.14 * h, c, 1)
    }
    tub(1.85 * s, 0.12, 6.81, 1)
  }
  arch(-5, 1.7, metal)
}
function meadow(k) {
  for (let j = 0; j < 1024; j++) {
    const u = rnd(-14, 14),
      v = rnd(-10, 8.55),
      [x, , z] = world(u, 0, v)
    if (lane(x, z) < 0.3 || Math.abs(u) < 1.13 + 0.42 * cos(v)) continue
    const f = cos(u * 0.82 + v * 0.27) + sin(v * 1.61 - u * 0.36),
      wild = k === 'wild'
    const shade = wild
      ? f < -0.44
        ? 0xbaaee6
        : f < 0.65
          ? 0xffbc64
          : 0xe8887d
      : 0xe3e3cb
    const h = rnd(0.52, 0.98)
    spray(
      u,
      ground(u, v) - 0.06,
      v,
      1.21,
      h,
      j * 2.4,
      0.15,
      j % 3 ? (wild ? 12 : 75) : 73,
      j % 3 ? shade : 0x829655,
      0.112,
    )
  }
  if (k === 'cloud') {
    for (let s of sides) fence(s * 2.81, 5, s * 9.62, 2, 5, pale)
    for (let j = 0; j < 6; j++)
      post(
        [j * 2 - 6, ground(j * 2 - 6, -5) + 0.42, -5],
        [j * 2 - 4, ground(j * 2 - 4, -5) + 0.37, -5],
        0.34,
        0.29,
        stone,
        7,
      )
  } else {
    for (let j = 0; j < 3; j++) {
      const x = 3.22 + j * 1.51
      for (let i = 0; i < 4; i++)
        box(x, i * 0.246 + 0.31, 3, 0.95, 0.226, 0.81, i % 2 ? linen : 0xcb7720)
      box(x, 1.22, 3, 1.13, 0.18, 1.01, blue)
    }
  }
}
export function gardensAt(k) {
  if (k === 'berry' || k === 'pumpkin') rows(k === 'berry')
  if (k === 'garden') garden()
  if (k === 'rose') roses()
  if (k === 'wild' || k === 'cloud') meadow(k)
}
// Crops follow the contour of the farm roads, leaving the lanes and doors open.
export function farmBelts() {
  for (const [w, ...pts] of trails) {
    if (pts[0][0] < 95 || pts[0][1] < 100) continue
    for (let j = 1; j < pts.length; j++) {
      const [x, z] = pts[j - 1],
        dx = pts[j][0] - x,
        dz = pts[j][1] - z,
        d = Math.hypot(dx, dz)
      for (let k = 0; k < d; k += 0.89)
        for (let i = 0; i < 8; i++) {
          const r = w + 1.9 + i * 0.96,
            u = x + (dx * k + dz * r) / d,
            v = z + (dz * k - dx * r) / d
          if (lane(u, v) < 0.59 || yard(u, v, 1) || edge(u, v) < 2) continue
          const y = height(u, v),
            h = 0.94 + rnd(-0.14, 0.23)
          for (let t = 0; t < 2; t++)
            spray(
              u,
              y - 0.06,
              v,
              1.38,
              h,
              k + t * 1.54,
              0.27,
              73,
              0xc5a443,
              0.14,
            )
        }
    }
  }
}
