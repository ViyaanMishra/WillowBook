import {
  box,
  pole,
  blob,
  post,
  panel,
  rect,
  face,
  solid,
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
  collider,
  blocks,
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
  stall,
  wheel,
} from './craft.js'
import { gable, doorway, windowAt, planter } from './buildings.js'
import { outcrop } from './landscape.js'
import { cutter } from './harbour.js'

function clock(x, y, z, r) {
  for (const [d, c, f] of [
    [0, metal, 1.14],
    [0.08, gold, 1.05],
    [0.14, pale, 1],
  ])
    post([x, y, z + d], [x, y, z + d + 0.09], r * f, r * f, c, 28)
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6
    box(
      x + 0.8 * r * sin(a),
      y + 0.8 * r * cos(a),
      z + 0.246,
      0.054,
      0.15 * r,
      0.036,
      metal,
      -a,
    )
  }
  post(
    [x, y, z + 0.25],
    [x - 0.45 * r, y + 0.19 * r, z + 0.25],
    0.057,
    0.032,
    metal,
  )
  post(
    [x, y, z + 0.26],
    [x + 0.43 * r, y + 0.54 * r, z + 0.26],
    0.045,
    0.02,
    metal,
  )
}
function wing(x, z, w, d, h, wall, roof, trim, shop = false) {
  local(x, 0, z, 0, () => {
    box(0, h * 0.5 - 0.51, 0, w, h + 1.02, d, wall)
    box(0, -0.21, 0, w + 0.23, 1.35, d + 0.18, stone)
    box(0, h - 0.13, 0, w + 0.24, 0.26, d + 0.32, ash)
    if (h > 4.5) box(0, 2.85, 0, w + 0.19, 0.16, d + 0.2, ash)
    gable(w, h, d, w * 0.29, roof, wall, false)
    for (let s of sides) {
      box(s * (w / 2 - 0.12), h * 0.5, d * 0.5, 0.29, h, 0.34, ash)
      if (!shop) windowAt(s * w * 0.23, 1.57, d * 0.5, trim, 0.94, false)
      if (h > 4.5) windowAt(s * w * 0.23, 4.04, d * 0.5, trim, 0.86, false)
      for (let i of sides)
        local((s * w) / 2, 0, i * d * 0.233, (s * PI) / 2, () =>
          windowAt(0, 1.66, 0, trim, 0.92, false),
        )
    }
    if (shop) {
      rect(0, 1.46, d * 0.5 + 0.04, w - 0.78, 1.92, 15)
      for (let j = -2; j <= 2; j++)
        box(((w - 0.8) * j) / 4, 1.5, d * 0.5 + 0.11, 0.081, 2.08, 0.13, wood)
      planter(0, 0.61, d * 0.5 + 0.28, w - 0.93)
    }
  })
}
function awning(x, z, w, c, h = 2.61) {
  for (let j = -5; j <= 5; j++) {
    const a = x + (j * w) / 11,
      b = j % 2 ? c : linen
    box(a, h + 0.29, z + 0.86, w / 11 + 0.007, 0.11, 1.95, b, 0.31, 0)
    box(a, h - 0.12, z + 1.76, w / 11 + 0.007, 0.26, 0.077, b)
    blob(a, h - 0.249, z + 1.75, w / 22, 0.112, 0.066, b, 0, 0.016)
  }
  for (let s of sides)
    post(
      [x + s * w * 0.466, h - 0.91, z],
      [x + s * w * 0.466, h, z + 1.69],
      0.034,
      0.034,
      metal,
    )
}
function columns(w, z, n, h = 4.36) {
  box(0, h, z - 0.65, w + 0.72, 0.42, 2.31, ash)
  box(0, h + 0.25, z - 0.65, w + 1.12, 0.18, 2.54, stone)
  for (let j = 0; j <= n; j++) {
    const x = -w / 2 + (w * j) / n
    pole(x, -0.21, z, h + 0.2, 0.226, 0.175, pale, 12)
    for (const i of [0, 0.31, h - 0.49, h - 0.34])
      box(x, i, z, 0.62, 0.22, 0.62, ash)
  }
}
function tracks(x, z, n) {
  for (let s of sides) box(x, 0.117, z + 0.72 * s, n, 0.125, 0.102, metal)
  for (let j = -n / 2; j < n / 2; j += 0.51)
    box(x + j, 0.01, z, 0.19, 0.12, 2.31, wood)
}
function locomotive() {
  local(-1.84, 0, 0, 0, () => {
    box(0, 1, 0, 6.78, 0.34, 1.99, red)
    post([-3.05, 1.87, 0], [1.41, 1.87, 0], 0.746, 0.746, 0x26464a, 18)
    for (let i = -3; i < 2; i++)
      post([i, 1.87, 0], [i + 0.097, 1.87, 0], 0.772, 0.772, gold, 18)
    for (let s of sides) {
      box(2.31, 1.87, s * 0.86, 2.08, 1.64, 0.12, 0x26464a)
      for (let j = 0; j < 2; j++)
        box(1.86 + j * 0.89, 2.39, s * 0.94, 0.69, 0.72, 0.07, 0x77a2ae)
      for (let k = -2; k <= 2; k++)
        wheel(1.21 * k, 0.727, s * 1.012, 0.548, red)
      post([-2.44, 0.65, s * 1.14], [2.44, 0.65, s * 1.14], 0.052, 0.052, ash)
    }
    box(2.32, 3.16, 0, 2.46, 0.2, 2.43, metal)
    pole(-2.42, 2.43, 0, 0.89, 0.21, 0.35, metal, 12)
    pole(-2.42, 3.32, 0, 0.105, 0.39, 0.39, gold, 12)
    pole(-0.35, 2.49, 0, 0.46, 0.33, 0.29, gold, 10)
  })
}
function station() {
  tracks(0, 1, 22)
  local(-2.17, 0, 1, 0, locomotive)
  box(0, 1.84, -2.23, 17.2, 4.24, 3.4, 0xad7053)
  box(0, 3.87, -2.18, 18.1, 0.26, 4.13, blue)
  for (let j = -4; j <= 4; j++)
    windowAt(j * 1.88, 1.96, -0.5, jade, 0.98, false)
  box(3.2, 3.3, -1.21, 3.81, 7.4, 4.86, 0xad7053)
  for (let s of sides) box(3.2 + 1.78 * s, 3.41, 1.24, 0.22, 6.93, 0.24, ash)
  gableAt(3.2, -1.2, 3.96, 6.87, 4.94, 1.76, 0x3b6077)
  clock(3.2, 5.26, 1.32, 1.05)
  doorway(3.2, 0, 1.32, dark)
  box(0, 3.42, 3.69, 17.44, 0.16, 2.9, blue, -0.1, 0)
  for (let j = -3; j <= 3; j++) {
    const x = j * 2.72
    pole(x, -0.36, 4.81, 3.94, 0.098, 0.073, metal, 8)
    for (let s of sides)
      post([x, 2.6, 4.81], [x + s * 0.69, 3.46, 4.81], 0.05, 0.05, metal)
    if (j % 2) lantern(x, 2.69, 4.91)
  }
  for (let i = -3; i <= 3; i++)
    box(i * 2.39, 0.026, 4.12, 2.38, 0.113, 3.41, 0xe4bf98)
  box(0, 0.1, 2.69, 16.61, 0.039, 0.134, 0xffc028)
  for (let s of sides) {
    box(7.23 * s, 0.45, 3.52, 1.62, 0.14, 0.55, wood)
    box(7.23 * s, 0.78, 3.28, 1.62, 0.66, 0.12, wood)
    for (let q of sides)
      box(7.23 * s + q * 0.61, 0.21, 3.52, 0.135, 0.48, 0.46, metal)
  }
  for (let j = 0; j < 3; j++) {
    box(
      5.2,
      0.33 + j * 0.42,
      4.42,
      1.04 - j * 0.17,
      0.4,
      0.59,
      j === 1 ? red : wood,
    )
    for (let s of sides)
      box(5.2 + s * 0.29, 0.33 + j * 0.42, 4.42, 0.061, 0.41, 0.62, gold)
  }
  solid(0, 0, 16, 4.4, 4)
}
function gableAt(x, z, w, h, d, r, c) {
  local(x, 0, z, 0, () => gable(w, h, d, r, c, pale, false))
}
function greenhouse() {
  for (let s of sides) {
    face(0x6d9990, [-4.41, 3, 3 * s], [4.41, 3, 3 * s], [0, 5.04, 3 * s])
    for (let j = -4; j <= 4; j++)
      box(
        j,
        3.98 - Math.abs(j) * 0.224,
        3.074 * s,
        0.066,
        2.06 - Math.abs(j) * 0.455,
        0.092,
        pale,
      )
    for (let t of sides) box(4.4 * s, 1.48, t * 3, 0.19, 3.46, 0.19, jade)
    for (let i = -3; i <= 3; i++) {
      const x = i * 1.21
      if (i !== 0 || s === -1) {
        panel(
          0x417775,
          [
            [x - 0.6, 0.26, 3 * s],
            [x + 0.6, 0.26, 3 * s],
            [x + 0.6, 2.98, 3 * s],
            [x - 0.6, 2.98, 3 * s],
          ],
          [
            [0, 4, 0],
            [1, 4, 0],
            [1, 6, 0],
            [0, 6, 0],
          ],
        )
      }
      box(x + 0.602, 1.61, 3 * s, 0.074, 2.81, 0.12, pale)
      if (i % 2) planter(x, 0.64, 3 * s + 0.17, 1.21)
    }
    for (let j = -4; j <= 4; j++)
      box(2.16 * s, 3.95, j * 0.76, 4.99, 0.145, 0.079, pale, s * -0.453)
    box(2.16 * s, 3.93, 0, 4.94, 0.071, 6.31, 0x539699, -0.453 * s)
    box(4.37 * s, 1.52, 0, 0.12, 3.1, 6.28, 0x407d79)
    for (let j = -3; j <= 3; j++) box(s * 4.48, 1.48, j, 0.1, 3.05, 0.086, pale)
    border(5.11 * s, -3, 5.11 * s, 3, 16, 12)
  }
  for (const h of [0.3, 1.95, 3.07]) box(0, h, 3.08, 8.87, 0.117, 0.169, pale)
  doorway(0, 0, 3.12, wood)
  for (let i = -2; i <= 2; i++) tub(i * 1.21, i % 2 ? 0.44 : 0.03, -0.24, 0.91)
}
function stars() {
  pole(0, -1, 0, 5.5, 4.31, 4.31, stone, 24)
  for (const y of [0.36, 3.92, 4.28]) pole(0, y, 0, 0.28, 4.48, 4.48, ash, 24)
  for (let j = 0; j < 16; j++)
    local(0, 0, 0, (j * PI) / 8, () => {
      box(0, 2.11, 4.29, 0.21, 3.6, 0.18, pale)
      if (j !== 0) windowAt(0, 2.28, 4.36, jade, 0.78, false)
    })
  box(0, 1.38, 4.5, 2.4, 3.22, 0.47, ash)
  doorway(0, 0, 4.79, wood)
  for (let j = 0; j < 10; j++) {
    const a = (j * PI) / 20,
      b = a + PI / 20
    pole(
      0,
      4.55 + 4.23 * sin(a),
      0,
      4.23 * (sin(b) - sin(a)),
      4.23 * cos(a),
      4.23 * cos(b),
      j % 3 ? blue : 0x334c58,
      32,
    )
    if (j % 2 === 0)
      pole(
        0,
        4.55 + 4.23 * sin(a),
        0,
        0.065,
        4.23 * cos(a) + 0.041,
        4.23 * cos(a) + 0.041,
        gold,
        32,
      )
  }
  for (let j = 0; j < 10; j++)
    for (let s of sides)
      post(
        [s * 0.96, 4.5 + 4.24 * sin((j * PI) / 20), 4.24 * cos((j * PI) / 20)],
        [
          s * 0.96,
          4.5 + 4.24 * sin(((j + 1) * PI) / 20),
          4.24 * cos(((j + 1) * PI) / 20),
        ],
        0.097,
        0.097,
        metal,
      )
  post([0, 6.78, 1], [5.56, 8.66, 2.47], 0.49, 0.72, metal, 22)
  post([5.56, 8.66, 2.47], [5.97, 8.8, 2.58], 0.81, 0.81, gold, 22)
  post([5.97, 8.8, 2.58], [6.08, 8.84, 2.61], 0.69, 0.69, 0x2c697d, 22)
  for (const s of sides) fence(s * 3, 5, s * 9, 1, 5)
}
function plazaBuilding(k) {
  const h = k === 'library' ? 5.45 : 6.4
  for (let s of sides)
    wing(
      s * 5.46,
      -1,
      5.3,
      5,
      h - 1.18,
      k === 'hall' ? 0xffe9c0 : 0xad7053,
      0x3b6077,
      jade,
    )
  box(0, h / 2 - 0.61, 0, 6.45, h + 1.23, 5.43, pale)
  gable(6.53, h, 5.52, 1.94, 0x3b6077, pale, false)
  doorway(0, 0, 2.79, dark)
  columns(6.47, 4.54, 3, h - 0.49)
  if (k === 'hall') {
    clock(0, 4.19, 2.82, 0.91)
    pole(0, h + 1.1, 0, 1.96, 1.44, 1.44, ash, 8)
    pole(0, h + 3, 0, 2.51, 1.77, 0.07, blue, 8)
    flag(0, h + 5.47, 0, red)
  } else {
    for (const s of sides) {
      box(s * 4.58, 0.81, 4.11, 2.25, 2.22, 0.78, wood)
      for (let j = 0; j < 4; j++) {
        box(s * 4.58, 0.24 + j * 0.46, 4.56, 2.46, 0.086, 0.97, honey)
        for (let n = -6; n <= 6; n++)
          box(
            s * 4.58 + n * 0.16,
            0.48 + j * 0.46,
            4.58,
            0.14,
            rnd(0.24, 0.41),
            0.51,
            pick([jade, red, pale, blue, wood]),
          )
      }
    }
  }
  for (const s of sides) {
    windowAt(s * 1.87, 1.97, 2.79, jade)
    tub(s * 3.23, 0, 5.32, 0.73)
  }
}
function chapel() {
  box(0, 2.17, 0, 8.36, 5.57, 6.44, ash)
  gable(8.36, 5, 6.44, 3.69, 0x3b6077, pale, false)
  box(-3.11, 3.87, 2.3, 2.82, 8.77, 3.6, stone)
  for (let s of sides) pole(-3.11 + s * 1.09, 8.17, 3.51, 2.2, 0.19, 0.19, ash)
  pole(-3.11, 8.61, 3.03, 1.05, 0.67, 0.28, gold, 12)
  pole(-3.11, 10.35, 2.52, 4.41, 2.23, 0.038, blue, 4)
  doorway(0, 0, 3.27, wood)
  for (let j = 0; j < 12; j++) {
    let a = (j * PI) / 6
    post(
      [0, 5.27, 3.33],
      [1.28 * cos(a), 5.27 + 1.28 * sin(a), 3.33],
      0.07,
      0.095,
      metal,
    )
  }
  post([0, 5.27, 3.23], [0, 5.27, 3.3], 1.22, 1.22, jade, 16)
  for (let j = 0; j < 5; j++) pole(3.06, 0, -4 + j * 1.86, 4, 0.29, 0.45, stone)
  border(-8, 5, -2, 5, 21, 12)
  border(2, 5, 8, 5, 21, 12)
}
export const custom = {
  station: [8, 4, 3],
  stars: [7, 7, 4.2],
  glass: [8.7, 6, 3],
  library: [6.3, 5.4, 5.4],
  hall: [6.3, 5.4, 6],
  chapel: [8.3, 6.4, 5],
  arcade: [6.4, 6, 5],
}
export function civic(k) {
  if (k === 'stars') stars()
  if (k === 'station') station()
  if (k === 'glass') greenhouse()
  if (k === 'hall' || k === 'library') plazaBuilding(k)
  if (k === 'chapel') chapel()
  if (k === 'arcade') {
    wing(0, 0, 6.4, 6, 5, pale, 0xb4472a, jade, true)
    for (let s of sides) {
      wing(
        s * 5.95,
        -0.51,
        5.33,
        5,
        5.27,
        s === 1 ? 0xf4ae65 : 0xffe9c0,
        0x3b6077,
        jade,
        true,
      )
      awning(s * 5.94, 2.18, 5.34, s > 0 ? jade : red)
      stall(5.64 * s, 5, -s * 0.3, s > 0 ? red : jade, [0xddaf40, 0xa03225])
    }
    columns(5.76, 4.68, 3, 3.39)
    doorway(0, 0, 3.26, wood)
    string(-7.78, 4.38, 3.32, 7.78, 4.38, 3.32, 21)
  }
  if (k !== 'station') solid(0, 0, custom[k][0], custom[k][1], custom[k][2])
  if (['arcade', 'library', 'hall'].includes(k))
    for (const s of sides) solid(s * 5.74, -1, 5.37, 5, 5)
}

function cafe(coast) {
  for (const s of sides) {
    const x = s * 4.93
    local(x, ground(x, 4), 4, 0, () => {
      pole(0, 0, 0, 0.83, 0.12, 0.06, metal)
      pole(0, 0.84, 0, 0.11, 0.78, 0.78, honey, 13)
      for (let i = -1; i < 2; i++) {
        const a = i * 1.96 + 0.53
        local(1.02 * sin(a), 0, 1.02 * cos(a), a, () => {
          for (let k of sides) {
            box(0.22 * k, 0.49, 0.24, 0.077, 1.01, 0.081, wood)
            box(0.22 * k, 0.23, -0.22, 0.077, 0.54, 0.081, wood)
          }
          box(0, 0.46, 0, 0.57, 0.093, 0.58, wood)
          box(0, 0.87, 0.23, 0.54, 0.17, 0.067, coast ? blue : red)
        })
      }
      pole(-0.3, 0.94, 0, 0.24, 0.092, 0.118, pale)
      pole(0.2, 0.94, 0.23, 0.27, 0.11, 0.14, pale)
      tub(0.14, 0.94, -0.21, 0.21)
    })
    border(s * 2.87, 6.36, s * 7.78, 6.36, 18, 12)
  }
  if (coast) {
    fence(-8.41, -3, -8.41, 4, 4, pale)
    string(-7.41, 3.24, 3.12, 7.41, 3.24, 3.12, 15, true)
    for (let s of sides) pole(s * 7.41, -0.26, 3.12, 3.57, 0.091, 0.091, wood)
  } else cart(-7.78, 0)
}
function cycleShop() {
  for (let j = 0; j < 3; j++)
    local(-6.92 + j * 2.52, 0, 4.57 - j * 0.31, -0.23, () => {
      const c = [jade, red, gold][j]
      for (let s of sides) wheel(s * 0.73, 0.44, 0, 0.423)
      for (let [x, y, u, v] of [
        [-0.72, 0.44, -0.23, 0.99],
        [-0.72, 0.44, 0, 0.42],
        [0, 0.42, -0.28, 1.11],
        [-0.23, 0.99, 0.49, 0.99],
        [0, 0.42, 0.49, 0.99],
        [0.73, 0.44, 0.44, 1.2],
      ])
        post([x, y, 0], [u, v, 0], 0.037, 0.037, c)
      box(-0.28, 1.1, 0, 0.29, 0.083, 0.161, wood)
      box(0.44, 1.21, 0, 0.08, 0.071, 0.57, metal)
    })
  for (let j = -1; j < 2; j++) wheel(1.85 * j, 3.26, 3.43, 0.43, gold)
  barrel(5.1, 0, 3.11)
  crate(4, 0, 4, 0x324f59)
}
// width, eaves, wall finish, roof, joinery, ridge direction
const vernacular = {
  cafe: [7.38, 3.36, 0xffdfa4, 0xb4472a, jade, true],
  cycle: [8.44, 4.41, 0xad7053, 0x3b6077, metal, false],
  bakery: [6.84, 5.38, 0xffe9c0, 0xb4472a, red, false],
  tearoom: [8.56, 4.89, pale, 0x3b6077, blue, true],
  fish: [7.4, 3.43, 0x88acb7, 0x3b6077, pale, false],
  bazaar: [8.72, 3.45, 0xe99169, 0xb4472a, jade, true],
  boat: [7.86, 3.45, 0x769896, 0x3b6077, pale, false],
  mill: [6.55, 6.03, stone, 0x3b6077, wood, true],
  ranch: [8.16, 3.68, 0xad7053, 0xb4472a, pale, true],
  dairy: [7.35, 3.73, pale, 0x3b6077, blue, false],
  cabin: [6.6, 3.56, wood, 0x3b6077, red, false],
  ranger: [6.42, 3.42, 0xa27d51, 0x3b6077, jade, true],
  cottage: [6.71, 3.48, 0xffe9c0, 0xb4472a, jade, false],
}
export function villageHouse(k) {
  const spec = vernacular[k]
  if (!spec) return null
  const [w, h, wall, roof, trim, cross] = spec
  box(0, h / 2 - 0.88, 0, w, h + 1.76, 6, wall)
  solid(0, 0, w, 6, h + 1.8)
  box(0, -0.38, 0, w + 0.22, 1.61, 6.18, stone)
  for (let y of [0.47, h]) box(0, y, 0, w + 0.19, 0.21, 6.23, trim)
  const slope =
    k === 'cabin' ? 3.31 : k === 'cottage' ? 2.86 : k === 'cycle' ? 1.14 : 2.06
  if (cross)
    local(0, 0, 0, PI / 2, () => gable(6, h, w, slope, roof, wall, false))
  else gable(w, h, 6, slope, roof, wall, false)
  doorway(0, 0, 3.067, trim)
  for (const s of sides) {
    for (const q of sides) {
      box(s * (w / 2 - 0.08), h / 2, q * 3, 0.23, h, 0.27, trim)
      local((s * w) / 2, 0, q * 1.52, (s * PI) / 2, () =>
        windowAt(0, 1.62, 0, trim, 0.86, false),
      )
    }
    windowAt(s * w * 0.255, 1.64, -3.02, trim, 0.91, false)
    if (k !== 'cabin')
      windowAt(s * w * 0.316, 1.57, 3.083, trim, k === 'cafe' ? 1.12 : 0.93)
    if (h > 4.78) {
      windowAt(s * w * 0.29, 3.87, 3.063, trim, 0.92, false)
      planter(s * w * 0.29, 3.21, 3.18, 1.72)
    }
  }
  if (['cafe', 'cottage', 'bakery', 'cabin', 'ranger'].includes(k)) {
    const x = w * 0.29
    box(x, h + 0.36, -0.91, 0.87, 4.13, 0.82, stone)
    for (let i = 0; i < 2; i++)
      box(x, h + 2.34 + i * 0.23, -0.91, 1, 0.17, 0.97, ash)
    for (const s of sides)
      pole(x + s * 0.21, h + 2.56, -0.91, 0.44, 0.132, 0.167, 0xb4472a)
  }
  if (k === 'cycle') {
    // Workshop skylights and tall steel bay doors
    for (const s of sides) {
      box(3.29 * s, 2.25, 3.06, 0.18, 4.47, 0.32, metal)
      box(2.23 * s, 3.83, 3.09, 3.67, 0.53, 0.14, metal)
      for (let j = 0; j < 7; j++)
        box(s * (0.71 + 0.51 * j), 3.83, 3.17, 0.42, 0.39, 0.036, 0xa4c2c5)
    }
    for (let j = 0; j < 2; j++) wheel((j - 0.5) * 1.08, 4.72, 3.36, 0.41, gold)
  } else if (k === 'mill') {
    box(0, 3.11, 3.23, 6.94, 0.31, 0.62, wood)
    box(0, 4.55, 3.09, 1.62, 2.89, 0.21, dark)
    for (let s of sides) box(0.39 * s, 4.61, 3.25, 0.72, 2.43, 0.15, honey)
    box(0, 5.87, 4.07, 0.24, 0.24, 2.76, wood)
    pole(0, 3.48, 5.12, 2.41, 0.038, 0.038, honey)
    crate(0, 3.13, 5.12, wood)
  } else if (['cabin', 'ranch', 'ranger', 'tearoom'].includes(k)) {
    const h = k === 'tearoom' ? 2.98 : 2.83
    box(0, h + 0.12, 4.02, w + 0.47, 0.18, 2.69, roof, 0.17, 0)
    for (const s of sides) {
      for (const x of [1.38, w / 2 - 0.21]) {
        box(x * s, 1.24, 5.09, 0.16, 3.04, 0.16, trim)
        post(
          [x * s, 2.14, 5.09],
          [(x + 0.62) * s, 2.78, 5.09],
          0.069,
          0.064,
          trim,
        )
      }
      if (k !== 'tearoom')
        for (let i = 0; i <= 6; i++)
          box(
            (1.47 + (i * (w / 2 - 1.82)) / 6) * s,
            0.53,
            5.09,
            0.082,
            0.96,
            0.091,
            trim,
          )
      box((w / 4 + 0.58) * s, 1.01, 5.09, w / 2 - 1.46, 0.13, 0.14, trim)
    }
    if (k === 'ranch') {
      box(0, 4.96, 0, 1.54, 2.15, 1.55, pale)
      for (let j = 0; j < 4; j++)
        box(0, 5.63 + 0.116 * j, 0.792, 1.11, 0.055, 0.051, dark)
      pole(0, 6, 0, 1.32, 1.58, 0.09, metal, 4)
      flag(0, 7.16, 0, red)
    }
  } else if (['boat', 'fish', 'dairy', 'bazaar'].includes(k)) {
    for (let s of sides)
      for (let i = 0; i < 8; i++) {
        const x = s * (0.93 + (i * (w / 2 - 1.19)) / 7)
        box(x, 1.92, 3.027, 0.052, 2.88, 0.053, trim)
      }
    if (k === 'boat' || k === 'fish')
      for (const s of sides) {
        post(
          [s * 0.24, h + 0.14, 3.21],
          [s * 1.41, h + 0.9, 3.21],
          0.066,
          0.063,
          honey,
        )
        box(s * 1.56, h + 0.98, 3.21, 0.63, 0.21, 0.081, honey, s * 0.51)
      }
    if (k === 'dairy')
      for (const s of sides) {
        box(1.91 * s, 1.4, 3.38, 1.98, 2.76, 0.136, blue)
        for (let q of sides)
          box(1.91 * s, 1.42, 3.48, 0.125, 3.18, 0.084, pale, q * 0.605)
      }
  } else if (k === 'cottage') {
    gableAt(0, 3.73, 2.37, 2.43, 1.51, 0.73, 0xb4472a)
    for (let s of sides) box(s * 1.12, 1.16, 4.38, 0.145, 2.56, 0.141, wood)
    windowAt(0, 4.52, 3.19, jade, 0.87, false)
  }
  return [w, 6, h]
}
export function frontage(k) {
  if (['bakery', 'cafe', 'fish', 'bazaar'].includes(k)) {
    awning(0, 3.1, 6.69, k === 'bakery' ? red : k === 'fish' ? blue : jade)
    for (let s of sides) tub(s * 2.92, 0, 4.54, 0.62)
  }
  switch (k) {
    case 'cafe':
    case 'tearoom':
      cafe(k === 'tearoom')
      break
    case 'cycle':
      cycleShop()
      break
    case 'bakery':
      for (let s of sides) {
        box(s * 2, 0.4, 4.06, 1.61, 0.86, 0.97, wood)
        crate(s * 2, 0.87, 4.1, s < 0 ? 0xd5964a : 0xe3ad69, true)
        wing(s * 5.64, -0.82, 4.58, 4.35, 3.16, 0xad7053, 0xb4472a, wood, true)
        solid(s * 5.64, -0.82, 4.58, 4.35, 3.16)
      }
      cart(6.31, 4.45)
      barrel(-4.73, 0.03, 4.57)
      barrel(-5.62, 0.04, 4.36)
      break
    case 'fish':
      cutter(5.82, 0.06, 1.54, 0.39, red, false)
      stall(-5.51, 3.43, 0.46, blue, [0x7894a1, 0xe6946e])
      barrel(3.4, 0.04, 4.93)
      for (let i = 0; i < 4; i++)
        crate(5 + (i % 2) * 1.24, 0.36 * Math.floor(i / 2), 5.54, 0xa4b6ba)
      break
    case 'bazaar':
      for (let s of sides) {
        stall(
          s * 5.74,
          1.51,
          -s * 0.38,
          s > 0 ? jade : red,
          [0xfac446, 0xc72b28],
        )
        stall(
          s * 5.84,
          5.14,
          -s * 0.8,
          s < 0 ? 0xcb7720 : blue,
          [0x98b441, 0xec7429],
        )
      }
      string(-7, 3.79, 3, 7, 3.79, 3, 17)
      for (let s of sides) pole(s * 7, -0.28, 3, 4.12, 0.085, 0.085, wood)
      break
    case 'farm':
      local(-6.44, 0, -0.74, 0, () => {
        wing(0, 0, 5.83, 6, 3.54, 0xad7053, 0xb4472a, wood)
        box(0, 1.54, 3.21, 4.6, 3.12, 0.33, red)
        for (let s of sides) {
          box(s * 1.04, 1.5, 3.42, 0.151, 3.61, 0.14, pale, s * 0.63)
          box(s * 2.17, 1.5, 3.46, 0.151, 3.17, 0.13, pale)
        }
        solid(0, 0, 5.83, 6, 4)
      })
      cart(4.91, 4.92, true)
      pole(5.8, -0.9, -2, 7.36, 1.76, 1.76, ash, 18)
      pole(5.8, 6.43, -2, 1.42, 1.93, 0.05, red, 18)
      for (let s of sides) border(s * 1.71, 5.74, s * 4.23, 6.29, 12, 74)
      break
    case 'dairy':
      for (let j = 0; j < 5; j++) {
        const x = 1.58 + j * 0.6
        pole(x, 0.01, 4.84, 0.76, 0.24, 0.25, 0x9cabb5, 12)
        pole(x, 0.77, 4.84, 0.18, 0.25, 0.16, metal, 12)
      }
      for (const x of [5.41, 8.49]) {
        pole(x, -1, -2, 6, 1.41, 1.41, stone, 16)
        pole(x, 5, -2, 0.96, 1.62, 0.06, blue, 16)
        for (let i = 0; i < 5; i++)
          pole(x, i + 0.5, -2, 0.084, 1.44, 1.44, metal, 16)
      }
      fence(-10, 6, -2, 6, 5, pale)
      fence(-10, -6, -10, 6, 7, pale)
      break
    case 'ranch':
      for (let s of sides) {
        fence(2 * s, 7, 10 * s, 7, 6, pale)
        fence(s * 10, 7, s * 10, -7, 6, pale)
      }
      for (let s of sides) barrel(s * 4.6, 0, 2.5)
      cart(6.1, 1, true)
      break
    case 'boat':
      for (let s of sides) {
        cutter(5.38 * s, 0.03, 0.12, s * 0.4, s > 0 ? jade : red, false)
        for (let q of sides) {
          post(
            [s * 2.11 + q * 0.57, 0.03, 3.49],
            [s * 2.11 - q * 0.57, 3, 3.51],
            0.049,
            0.049,
            honey,
          )
          box(
            s * 2.11 + q * 0.51,
            0.36,
            3.49,
            0.24,
            0.72,
            0.081,
            pale,
            q * 0.36,
          )
        }
        barrel(s * 6.81, 0.07, 3.32)
      }
      break
    case 'mill':
      for (let j = 0; j < 11; j++) {
        box(4.39, 0.02, j - 5, 3, 0.18, 1.03, 0x56c5c8)
        blob(6.03, 0.12, j - 5, 0.52, 0.31, 0.61, 0x797975, 1)
      }
      fence(-8, 3, -4, 3, 3)
      barrel(-4.2, 0.06, 3.66)
      cart(-6, 4.81)
      break
    case 'inn':
      for (let s of sides) {
        wing(s * 5.82, -0.54, 4.98, 5.14, 3.51, 0xffdfa4, 0x3b6077, wood)
        solid(s * 5.82, -0.54, 4.98, 5.14, 3.51)
        planter(s * 2, 3.39, 3.39, 1.8)
        flag(s * 4.14, 3.36, 2.3, red)
      }
      box(0, 3.12, 4, 7.34, 0.21, 2.55, wood)
      for (let j = -3; j <= 3; j++)
        if (j !== 0) pole(j * 1.18, -0.51, 5.04, 3.69, 0.15, 0.13, wood)
      for (let j = -15; j <= 15; j++)
        box(j * 0.24, 3.63, 5.07, 0.091, 0.85, 0.092, honey)
      box(0, 4.06, 5.07, 7.58, 0.114, 0.16, dark)
      break
    case 'ranger':
      flag(5.64, 0.33, 3.11, jade)
      for (let j = 0; j < 10; j++)
        post(
          [-7 + (j % 4) * 0.54, 0.24 + Math.floor(j / 4) * 0.47, 1.64],
          [-7 + (j % 4) * 0.54, 0.24 + Math.floor(j / 4) * 0.47, 3.92],
          0.252,
          0.25,
          wood,
        )
      for (let s of sides)
        box(4.51 + s * 1.3, 1.38, 4.2, 0.17, 3.14, 0.21, wood)
      box(4.51, 1.68, 4.24, 2.68, 1.65, 0.224, honey)
      for (let j = -1; j <= 1; j++)
        box(4.51 + j * 0.74, 1.73, 4.39, 0.58, 1.08, 0.032, linen, 0.13 * j)
      break
    case 'cabin':
      for (let s of sides) {
        for (let i = 0; i < 9; i++)
          post(
            [s * 3.33, 0.24 + i * 0.257, 3.12],
            [s * 0.83, 0.24 + i * 0.257, 3.12],
            0.136,
            0.136,
            i % 2 ? honey : wood,
          )
        windowAt(s * 2.14, 1.51, 3.28, red)
      }
      for (let j = 0; j < 5; j++)
        box(0, 0.05 + j * 0.072, 4.65 - j * 0.36, 3.11, 0.167, 0.41, wood)
      barrel(3.96, 0, 2.21)
      cart(-6.19, 1.74, true)
      break
    case 'cottage':
      for (let s of sides) {
        fence(1.62 * s, 6.2, 8 * s, 6.2, 5, pale)
        border(1.7 * s, 5.74, 7 * s, 4.98, 21, 12)
        planter(2.06 * s, 1.01, 3.34, 1.96)
      }
      pole(-5.32, -0.42, 2.01, 1.34, 1, 1, stone, 14)
      for (let s of sides)
        pole(-5.32 + s * 0.76, 0.8, 2.01, 1.55, 0.083, 0.083, wood)
      gableAt(-5.32, 2.01, 2.12, 2.32, 1.96, 0.63, 0xb4472a)
      break
  }
}
export function streets(k, bench) {
  if (k === 'street' || k === 'alley') {
    const alley = k === 'alley'
    for (let s of sides) {
      const x = (alley ? 4.27 : 5.61) * s
      for (let j = -1; j <= 1; j++)
        local(x, 0, j * 5.71, (-s * PI) / 2, () => {
          wing(
            0,
            0,
            5.45,
            5.1,
            j % 2 ? 5.39 : 6.78,
            alley ? stone : [0xffdfa4, 0xe99169, 0xffe7be][j + 1],
            j % 2 ? 0x3b6077 : 0xb4472a,
            jade,
            !alley,
          )
          if (!alley) awning(0, 2.68, 4.81, j % 2 ? jade : red)
          else {
            lantern(-1.41, 2.61, 2.84)
            planter(1, 3.45, 2.77, 1.87)
          }
          solid(0, 0, 5.45, 5.1, 6)
        })
    }
    for (let j = -1; j <= 1; j++)
      string(-3, 4.18, 4.11 * j, 3, 4.18, 4.11 * j, 11, alley)
    if (!alley)
      for (const s of sides) {
        awning(s * 5.61, 8.55, 5.18, s < 0 ? red : jade)
        for (let i of sides) {
          windowAt(5.61 * s + 1.14 * i, 4.12, 8.48, jade, 0.93)
          planter(5.61 * s + 1.14 * i, 3.43, 8.73, 1.71)
        }
        tub(s * 3.19, 0.05, 9.14, 0.88)
      }
  } else if (k === 'court') {
    for (let j = -2; j <= 2; j++) {
      wing(4.51 * j, -4.3, 4.41, 4.28, 4.72 + cos(j), stone, 0x3b6077, jade)
      solid(4.51 * j, -4.3, 4.41, 4.28, 5)
    }
    pole(0, 0, 1, 1.51, 1.29, 0.88, stone, 8)
    pole(0, 1.5, 1, 3.72, 0.45, 0.32, ash, 8)
    flag(0, 5.2, 1, red)
    for (const s of sides) {
      bench(s * 4.3, 3)
      tub(6 * s, 0, 3, 1)
    }
  } else if (k === 'plaza') {
    for (let s of sides) {
      stall(s * 5.66, 1.2, -s * 0.36, s > 0 ? jade : red, [0xe88938, 0x739239])
      bench(s * 4.12, 4.64)
    }
    for (let j = 0; j < 8; j++)
      pole(
        2.81 * cos((j * PI) / 4),
        -0.23,
        2.81 * sin((j * PI) / 4),
        3.51,
        0.125,
        0.112,
        pale,
      )
    pole(0, 3.21, 0, 1.85, 3.77, 0.38, blue, 8)
    flag(0, 4.93, 0, jade)
  } else if (k === 'park') {
    for (let s of sides) {
      bench(s * 4.28, 2.93)
      border(s * 2.14, 1.86, s * 7.42, 1.43, 22, 12)
      fence(s * 6.52, -4, s * 8.63, 4, 5)
    }
    for (let i = 0; i <= 9; i++)
      local(0, 0, -i * 0.51, 0, () => {
        for (let s of sides) pole(s * 2, -0.23, 0, 2.83, 0.093, 0.1, pale)
        box(0, 2.62, 0, 4.46, 0.15, 0.184, wood)
        for (let s of sides) clump(s * 2.29, 0, 2.75, 33)
      })
  } else if (k === 'fountain') {
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6
      for (let i = 0; i < 9; i++) {
        const p = (t) => [
          (0.51 + 1.57 * t) * cos(a),
          2.61 + 0.61 * t - 2.57 * t * t,
          (0.51 + 1.57 * t) * sin(a),
        ]
        post(p(i / 9), p((i + 1) / 9), 0.041, 0.035, 0x8ccec7, 4)
      }
    }
    for (let s of sides) {
      border(s * 4, -2, s * 6, 1, 22, 12)
      lantern(5.41 * s, 1.76, 2.41)
      pole(5.41 * s, 0, 2.41, 1.77, 0.11, 0.067, metal)
    }
  }
}
