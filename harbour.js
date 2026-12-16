import {
  box,
  pole,
  blob,
  post,
  face,
  solid,
  local,
  rnd,
  PI,
  cos,
  sin,
  spray,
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
import { outcrop } from './landscape.js'
import { gable } from './buildings.js'

// Planked strakes meet at the keel and taper towards both stems.
export function cutter(x, y, z, a, c, sail = true) {
  local(x, y, z, a, () => {
    for (const s of sides) {
      const p = (i, h) => [
        s * (1 - 0.87 * i * i) * (0.58 + 0.54 * h),
        0.06 + h * 0.83 + 0.29 * i * i,
        i * 2.81,
      ]
      for (let i = -5; i < 5; i++) {
        const u = i / 5,
          v = u + 0.2
        for (let k = 0; k < 5; k++) {
          const l = k * 0.2,
            h = l + 0.2
          face(
            k === 3 ? linen : k === 4 ? wood : c,
            p(u, l),
            p(v, l),
            p(v, h),
            p(u, h),
          )
        }
        post(p(u, 1), p(v, 1), 0.051, 0.051, honey, 5)
        face(
          wood,
          p(u, 0.22),
          [0, 0.18, u * 2.81],
          [0, 0.18, v * 2.81],
          p(v, 0.22),
        )
      }
      box(0, 0.63, s * 0.96, 1.58, 0.08, 0.39, honey)
    }
    if (!sail) return
    pole(0, 0.24, 0.64, 6.1, 0.08, 0.044, wood)
    post([0, 1.41, 0.7], [0, 1.41, -2.33], 0.051, 0.051, wood)
    for (let i = 0; i < 7; i++) {
      const p = (t, f) => [
        0.55 * sin(PI * t) * (1 - f),
        1.53 + 4.32 * f,
        0.51 - 2.78 * t * (1 - f),
      ]
      face(i === 0 ? c : linen, p(i / 7, 0), p((i + 1) / 7, 0), p(0, 1))
    }
    face(linen, [0, 1.22, 0.79], [0, 1.22, 2.69], [0, 5.61, 0.79])
    face(red, [0, 6.25, 0.64], [0, 5.93, 0.64], [0, 6.06, -0.3])
    for (const s of sides)
      post([0, 6.14, 0.64], [0, 1.12, 2.72 * s], 0.017, 0.017, dark, 4)
  })
}
function sunshade(x, z, c) {
  const y = ground(x, z)
  pole(x, y - 0.24, z, 2.71, 0.05, 0.05, wood)
  for (let j = 0; j < 16; j++) {
    const a = (j * PI) / 8,
      b = a + PI / 8
    const p = (t) => [x + 1.87 * cos(t), y + 1.91, z + 1.87 * sin(t)]
    face(j % 2 ? linen : c, p(b), p(a), [x, y + 2.59, z])
    post(p(a), [x, y + 2.59, z], 0.024, 0.024, wood, 4)
    const low = (t) => [p(t)[0], y + 1.74, p(t)[2]]
    face(j % 2 ? linen : c, p(a), low(a), low(b), p(b))
  }
  for (let s of sides)
    local(x + s * 0.94, y, z + 1, s * 0.26, () => {
      for (const q of sides) {
        post([q * 0.41, 0, -0.75], [q * 0.41, 0.73, 0.45], 0.04, 0.04, honey)
        post([q * 0.41, 0, 0.7], [q * 0.41, 1.14, -0.67], 0.04, 0.04, honey)
      }
      for (let k = -2; k < 3; k++)
        box(k * 0.15, 0.78, -0.3, 0.15, 0.037, 1.28, k % 2 ? linen : c, 0.75, 0)
    })
}
function pier(k, y) {
  const h = 0.94 - y
  for (let i = -18; i < 23; i++)
    box(0, h - 0.093, i * 0.39, 3.02, 0.17, 0.38, i % 4 ? honey : wood)
  for (const s of sides) {
    for (let j = -7; j <= 9; j += 2) {
      pole(s * 1.48, -y - 0.9, j, 2.69, 0.134, 0.128, wood, 8)
      for (let i = 0; i < 3; i++)
        pole(s * 1.48, h + 0.58 + i * 0.06, j, 0.063, 0.151, 0.155, 0xc9b48e)
      if (j < 8)
        for (const t of [0, 1]) {
          post(
            [s * 1.48, h + 0.74 - t * 0.19, j + t],
            [s * 1.48, h + 0.55 + t * 0.19, j + 1 + t],
            0.037,
            0.037,
            0xc2af91,
            6,
          )
        }
      if (j === -7 || j === 7) lantern(s * 1.48, h + 0.89, j)
    }
  }
  if (k === 'dock' || k === 'wharf') {
    const s = k === 'dock' ? 1 : -1
    local(s * 4, h, 1, 0, () => {
      for (let j = -8; j <= 8; j++)
        box(0, -0.12, j * 0.38, 4.98, 0.2, 0.37, j % 2 ? wood : honey)
      for (let a of sides)
        for (let b of sides)
          pole(a * 2.31, -1.91, b * 2.92, 4.67, 0.12, 0.11, dark)
      gable(
        4.86,
        2.58,
        5.8,
        1.22,
        k === 'dock' ? 0x3b6077 : 0xb4472a,
        pale,
        false,
      )
      for (let j = -1; j <= 1; j++) barrel(1.38 * j, 0, 0.14)
      crate(0, 0.01, 1.58, 0x6796ac)
    })
    cutter(-s * 3.34, -y, -3.79, 0.13, red)
    cutter(7 * s, -y, -8.9, -0.88, jade)
    if (k === 'dock') cutter(13, -y, -14, -0.84, blue)
  } else if (k === 'deck') {
    for (const s of sides)
      for (let n = 0; n < 13; n++)
        clump(s * rnd(1.9, 5.5), rnd(2, 5), rnd(0.95, 1.84), 71)
    string(-1.48, h + 3.5, -5, 1.48, h + 3.5, -5, 9, true)
    for (const s of sides) pole(s * 1.48, h, -5, 3.61, 0.084, 0.06, wood)
  } else {
    cutter(3.2, -y, -3.91, -0.1, jade, false)
    cutter(-9.1, -y, -10.27, -1.03, red)
    for (let j = 0; j < 5; j++)
      outcrop(10 + j * 1.42, -3 - j, 2.3, rnd(1.2, 3.86), 2, -y - 0.5)
    for (let s of sides)
      for (let i = 0; i < 19; i++)
        clump(s * rnd(2.45, 8.7), rnd(0.8, 4.42), rnd(0.55, 1.67), 72)
  }
}
export function harbour(k, y) {
  switch (k) {
    case 'wharf':
    case 'dock':
    case 'deck':
    case 'lake':
      pier(k, y)
      break
    case 'arch':
      for (let s of sides)
        for (let j = 0; j < 4; j++)
          outcrop(
            s * (4 + j * 2.21),
            -3 - j * 0.61,
            2.26,
            7 - j * 1.01,
            3.24,
            -y - 1,
            false,
          )
      for (let j = -3; j <= 3; j++)
        outcrop(j * 1.31, -3, 1.72, 2.49, 2.62, 5.96 - y - 0.13 * j * j, false)
      cutter(-3.94, -y, -12, 0.76, blue)
      break
    case 'beach':
    case 'cove':
      for (let s of sides) {
        for (let i = 0; i < 6; i++)
          outcrop(
            s * (9.8 + i * 1.11),
            1 - i * 1.26,
            2.06,
            rnd(1.65, 4.3),
            2.22,
            -y - 0.52,
          )
        sunshade(s * 4.67, k === 'cove' ? 5.2 : 6.48, s < 0 ? red : jade)
        border(s * 7.12, 5.8, s * 10, 2.32, 17, 72)
      }
      if (k === 'cove') {
        cutter(5, -y, -11, -0.94, red)
        cutter(-8, -y, -17, 1.23, jade)
      } else cutter(-4.23, -y, -0.53, 1.44, blue, false)
      break
    case 'promenade':
      for (let j = -2; j <= 2; j++) {
        local(j * 3.55, 0, -0.44, 0, () => {
          const c = [jade, red, blue, 0xcb7720, 0x279aa8][j + 2]
          box(0, 0.94, 0, 2.92, 2.65, 3, wood)
          for (let q = -6; q <= 6; q++)
            box(q * 0.22, 1.14, 1.515, 0.218, 2.24, 0.073, q % 2 ? linen : c)
          box(0, 1.11, 1.61, 1.04, 2.17, 0.14, c)
          blob(0.32, 1, 1.71, 0.062, 0.062, 0.062, gold)
          gable(3, 2.26, 3, 1, c, pale, false)
          solid(0, 0, 3, 3, 3)
        })
      }
      string(-7.1, 3.16, 1.9, 7.1, 3.16, 1.9, 19)
      for (const s of sides) {
        pole(7.1 * s, -0.29, 1.91, 3.6, 0.08, 0.08, wood)
        tub(5.22 * s, 0.06, 2.51, 0.7)
      }
      break
    case 'trail':
      fence(-10, -1, 0, -3, 7)
      fence(0, -3, 9, -1, 7)
      for (let s of sides) {
        border(s * 2, 0, s * 9, 2, 27, 75)
        outcrop(6 * s, -4, 3, 2.1, 2.1)
      }
      flag(-3, 0.08, -1.69, jade)
      break
  }
}
