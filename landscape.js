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
  tint,
  seeded,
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
import { lightAt } from './radiance.js'
import { limb } from './woodland.js'
const water = 0x56c5c8
// Split bedrock with bedding planes, chipped lips, moss and scree.
export function outcrop(x, z, w, h, d, base = ground(x, z), moss = true) {
  const a = rnd(-0.3, 0.3),
    n = 9
  let prev
  for (const [y, r] of [
    [-1.9, 1.15],
    [h * 0.36, 1],
    [h * 0.41, 1.07],
    [h * 0.86, 0.87],
    [h, 0.67],
  ]) {
    const row = []
    for (let k = 0; k < n; k++) {
      const q = (k * tau) / n + a,
        s = r * rnd(0.91, 1.1)
      row.push([
        x + w * (cos(q) * s + (0.14 * y) / h),
        base + y + rnd(-0.075, 0.075) * h,
        z + d * sin(q) * s,
      ])
    }
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n,
        p = row[k],
        u = row[j]
      if (prev) {
        const col = tint(0x887e70, rnd(0.73, 1.14) * (r > 1 ? 0.69 : 1)),
          l = k * 0.67,
          v = y * 0.37
        panel(
          col,
          [prev[k], p, u, prev[j]],
          [
            [l, -prev[k][1] * 0.39, 22],
            [l, -p[1] * 0.39, 22],
            [l + 0.67, -u[1] * 0.39, 22],
            [l + 0.67, -prev[j][1] * 0.39, 22],
          ],
        )
      }
      if (y === h) {
        panel(
          moss ? 0x728144 : 0xa8a298,
          [u, p, [x, base + h, z]],
          [
            [u[0] * 0.41, u[2] * 0.41, moss ? 5 : 22],
            [p[0] * 0.41, p[2] * 0.41, moss ? 5 : 22],
            [x * 0.41, z * 0.41, moss ? 5 : 22],
          ],
        )
        if (moss && k % 2)
          spray(
            p[0],
            p[1] - 0.11,
            p[2],
            1.38,
            0.78,
            k,
            0.32,
            73,
            0x8f9c61,
            0.046,
          )
      }
    }
    prev = row
  }
}
function cascade(x, z, width, h) {
  // Each strip shares its edge with the next. The stream curls out over a wet,
  // rounded shelf and widens into broken foam where it strikes the pool.
  const n = 22
  function edge(i, j) {
    const u = i / n - 0.5,
      t = j / 12
    const curl = t * (1.29 + 0.23 * sin(i * 0.76)) - 0.94 * (1 - t) ** 7
    return [
      x + width * u * (1 + 0.13 * t * t) + 0.04 * sin(i * 0.7 + t * 5),
      h - (h - 0.34) * t * t + 0.072 * cos(i * 0.69) * (1 - t),
      z + curl + 0.164 * sin(t * PI),
    ]
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 12; j++) {
      const pts = [
        edge(i, j),
        edge(i, j + 1),
        edge(i + 1, j + 1),
        edge(i + 1, j),
      ]
      panel(
        0x4abac9,
        pts,
        pts.map(([u, y]) => [u, 10 + y, 0]),
      )
    }
    const [u, y, v] = edge(i, 12)
    blob(
      u,
      0.37,
      v,
      rnd(0.2, 0.51),
      rnd(0.09, 0.24),
      0.46,
      pick([0xa4d5d1, 0xe6faf3, 0x7fbabd]),
      1,
      0.23,
    )
  }
  seeded(431 + Math.floor(h * 17), () => {
    for (let j = -3; j <= 3; j++) {
      const u = x + (j * width) / 6
      blob(
        u,
        h - 0.54,
        z - 0.86,
        0.48 + width * 0.12,
        0.53,
        0.94,
        0x797975,
        1,
        0.15,
      )
    }
    for (const s of sides) {
      const u = x + s * (width * 0.5 + 0.37)
      blob(u, h * 0.5 - 0.22, z - 0.9, 0.84, h * 0.53, 1.06, 0x797975, 2, 0.22)
      for (let j = 0; j < 6; j++) {
        const b = u + s * j * 0.154,
          v = z - 0.41 + rnd(-0.3, 0.36),
          y = h - 0.09 + rnd(-0.21, 0.16)
        blob(b, y - 0.29, v, 0.58, 0.52, 0.44, 0x938674, 1, 0.22)
        blob(b, y + 0.064, v, 0.51, 0.24, 0.51, 0x628138, 1, 0.21)
        for (let a = 0; a < 5; a++)
          spray(b, y, v + 0.1, 0.92, 0.84, j + a, 0.31, 73, 0xa6bc65, 0.054)
      }
    }
    for (let j = 0; j < 65; j++) {
      const r = rnd(0.02, 0.088)
      blob(
        x + rnd(-0.54, 0.54) * width,
        rnd(0.42, 0.91),
        z + rnd(1.04, 1.94),
        r,
        1.35 * r,
        r,
        0xc7e5df,
        0,
      )
    }
  })
}
function pool(x, z, w, d, h) {
  pole(x, h - 0.36, z, 0.34, Math.min(w, d), Math.min(w, d), 0x266f72, 19)
  for (let i = 0; i < 32; i++) {
    const p = (t) => [x + w * cos(t), h, z + d * sin(t)]
    face(water, p(((i + 1) * PI) / 16), p((i * PI) / 16), [x, h, z])
    const [u, , v] = p((i * PI) / 16)
    blob(
      u,
      h - 0.11,
      v,
      rnd(0.39, 0.95),
      rnd(0.21, 0.56),
      0.68,
      pick([0x797975, 0x938674, 0xaea38d]),
      1,
      0.19,
    )
    if (i % 2 === 0) clump(u, v, 0.74, 33, 0x8bb345)
  }
}
function falls(twin) {
  for (let j = -5; j <= 5; j++) {
    const h = (twin ? 5.44 : 7.63) + 1.7 * cos(j * 0.95) + rnd(-0.7, 0.7)
    outcrop(j * 2.12, -4.34, 2.7, h, 2.33, -0.62)
    outcrop(
      j * 2.12,
      -1.56,
      2.19,
      Math.min(h - 1, 3.25 + cos(j * 1.29)),
      1.58,
      -0.55,
    )
  }
  pool(0, 2.33, 6.56, 3.55, 0.31)
  if (twin) {
    cascade(-2.88, -0.26, 2.28, 5.9)
    cascade(2.31, -0.17, 1.82, 4.73)
    outcrop(0, 0.32, 1.46, 4.91, 1.5)
  } else {
    cascade(-0.57, -1.57, 3.47, 7.59)
    outcrop(-0.11, 0.064, 1.95, 3.38, 1.04)
    cascade(-1.26, 0.69, 1.89, 3.64)
    cascade(0.62, 0.75, 1.21, 3.09)
    cascade(3.63, 0.5, 0.74, 2.51)
  }
  for (const s of sides) {
    outcrop(5.66 * s, 1.42, 1.86, 2.88, 1.72)
    border(s * 4, 5.38, s * 9.55, 2, 18, 33)
  }
  solid(0, 0, 11.9, 10.23, 7)
  if (twin) fence(-5, 6.32, 4, 6.32, 6)
}
function footing(x, z, w, d, h) {
  const n = Math.ceil(d / 0.33)
  for (let j = 0; j < n; j++)
    box(
      x,
      h - 0.09,
      z - d / 2 + ((j + 0.5) * d) / n,
      w,
      0.18,
      d / n - 0.013,
      j % 4 === 1 ? honey : wood,
    )
  for (let s of sides)
    for (let t of sides)
      pole(
        x + s * w * 0.45,
        h - 3.18,
        z + t * d * 0.45,
        3.3,
        0.134,
        0.134,
        dark,
      )
}
function pass(k) {
  if (k === 'peak') {
    for (let i = 0; i < 8; i++)
      outcrop(-11 + i * 3, -6, 3.55, rnd(2.23, 6.82), 3.42, -0.58, false)
    for (let i = 0; i < 10; i++)
      blob(
        -2.7,
        0.22 + 0.273 * i,
        0.62,
        1.15 - i * 0.088,
        0.23,
        0.83 - i * 0.06,
        0x797975,
        1,
        0.16,
      )
    flag(-2.7, 2.71, 0.62)
    pole(2.96, -0.53, 2, 1.81, 0.51, 0.32, stone, 10)
    pole(2.96, 1.26, 2, 0.16, 0.81, 0.81, gold, 16)
    for (let s of sides) fence(s * 4.4, 4, s * 8, 2, 4)
  } else if (k === 'cliff' || k === 'pass' || k === 'ravine') {
    for (const s of sides)
      for (let j = 0; j < 5; j++)
        outcrop(
          s * (k === 'cliff' ? 3 + j * 1.58 : 5.9 + 1.5 * cos(j)),
          k === 'cliff' ? -j : 4 - j * 2.74,
          2.62,
          rnd(3, 8),
          2.64,
          undefined,
          k !== 'cliff',
        )
    if (k === 'ravine') {
      fence(-6, 8.32, 6, 8.32, 6)
      for (let n = 0; n < 6; n++)
        blob(n - 3, -2.28, 1, 0.87, 0.68, 1.5, 0x938674, 1)
    }
    if (k === 'pass') {
      flag(-2.45, 0, 2.43, jade)
      flag(2.45, 0, 2.43, red)
      string(-2.45, 3.1, 2.43, 2.45, 3.1, 2.43, 10)
    }
    if (k === 'cliff')
      for (let i = 0; i < 8; i++)
        outcrop(-10 + i * 3, -5, 2.7, rnd(1.31, 3.64), 2.54)
  } else {
    for (let s of sides) {
      fence(s * 2, 4, s * 7.5, 2, 4)
      border(s * 2.5, 4.6, s * 9, 1.78, 18, 74)
      outcrop(s * 7, -2, 2.65, 2.37, 2.91)
    }
    if (k === 'vista') {
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4
        pole(3 * cos(a), -1, 3 * sin(a), 4.32, 0.142, 0.12, wood)
      }
      pole(0, 3.24, 0, 1.93, 3.86, 0.18, blue, 8)
      pole(0, 5, 0, 1.1, 0.14, 0.03, gold)
      lantern(0, 2.51, 0)
    } else {
      pole(0, -0.16, 1, 1.65, 0.13, 0.09, metal)
      post([0, 1.4, 1.62], [0, 1.65, 0.21], 0.1, 0.21, gold, 12)
      post([0, 1.65, 0.21], [0, 1.67, 0.11], 0.22, 0.22, metal, 12)
      flag(-4.2, 0.2, 1.94, blue)
    }
  }
}
function suspended() {
  footing(0, 1, 2.94, 16, 0.08)
  for (const s of sides) {
    for (let z of [-6.68, 8.68]) {
      pole(s * 1.52, -3, z, 6.21, 0.2, 0.15, wood)
      lantern(s * 1.52, 3.2, z)
    }
    const at = (i) => [
      1.49 * s,
      1.35 + 1.58 * ((i - 10) / 10) ** 2,
      -6.68 + i * 0.768,
    ]
    for (let j = 0; j < 20; j++) {
      post(at(j), at(j + 1), 0.049, 0.049, honey)
      const [x, , z] = at(j)
      post(at(j), [x, 0.02, z], 0.032, 0.032, wood)
    }
    solid(s * 1.49, 1, 0.1, 15.6, 2)
    for (let j = 0; j < 6; j++)
      outcrop(s * (4 + j * 1.25), j % 2 ? 6 : -5, 1.85, 1.81, 1.62, -1.1)
  }
}
function clearing(k) {
  if (k === 'deer') {
    fence(-8, -3, 7, -3, 8)
    fence(7, -3, 8, 3, 3)
    for (let s of sides) box(s * 1.22, 1, 0, 0.17, 2, 0.17, wood)
    box(0, 1.21, 0, 2.76, 0.18, 1.12, honey)
    for (let s of sides)
      box(0, 2.21, s * 0.48, 3.16, 0.14, 1.16, blue, s * 0.51, 0)
    for (let j = -3; j <= 3; j++)
      blob(j * 0.34, 1.45, 0, 0.3, 0.24, 0.41, 0xe1ae59)
  } else if (k === 'firefly') {
    for (let i = 0; i < 90; i++) {
      const x = rnd(-7, 7),
        z = rnd(-4, 5),
        h = rnd(0.31, 3.66)
      spray(x, h, z, 0.12, 0.14, i, 0.087, 12, 0xffdf59, 0.42)
      blob(x, h, z, 0.042, 0.042, 0.042, 0xffff93, 0, 0.026, 0.25)
      if (i % 9 === 0) lightAt(x, h, z, 0.52)
    }
    for (let i = 0; i < 12; i++)
      outcrop(5 * cos(i * 0.524), 4 * sin(i * 0.524), 0.67, rnd(0.4, 1.73), 0.7)
  } else {
    for (let s of sides)
      limb(
        [
          [s * 7, 0.62, -3],
          [s * 4, 0.33, -0.5],
          [s * 2, 0.38, 2],
        ],
        [0.52, 0.45, 0.27],
        8,
      )
    for (let i = 0; i < 52; i++) {
      const x = rnd(-6, 6),
        z = rnd(-3, 4.5),
        h = rnd(0.21, 1.11)
      pole(x, 0, z, h, 0.09, 0.06, pale)
      blob(
        x,
        h,
        z,
        h * 0.49,
        h * 0.31,
        h * 0.49,
        i % 3 ? 0xb6311e : 0xe39b3c,
        1,
        0.032,
      )
      for (let j = 0; j < 5; j++)
        blob(
          x + 0.32 * h * cos(1.26 * j),
          h * 1.225,
          z + 0.32 * h * sin(1.26 * j),
          0.046,
          0.032,
          0.046,
          linen,
        )
    }
  }
  for (let s of sides) border(s * 6, -3, s * 7, 5, 29, 33)
}
function campsite() {
  for (const s of sides) {
    local(s * 4.75, 0, -1, -s * 0.45, () => {
      for (let t of sides) {
        box(
          t * 0.89,
          1.13,
          0,
          0.13,
          3.03,
          3.64,
          s === 1 ? jade : 0xcb7720,
          t * 0.68,
        )
        post([0, 2.35, t * 1.96], [0, -0.1, t * 1.96], 0.07, 0.07, wood)
        post([t * 1.73, 0, 1.81], [t * 2.45, -0.1, 2.61], 0.026, 0.026, pale)
      }
      face(linen, [-1.77, 0, -1.79], [1.77, 0, -1.79], [0, 2.25, -1.79])
      solid(0, 0, 3.54, 3.58, 2.3)
      lantern(1.1, 0.24, 2.05)
    })
    post([s * 2, 0.32, 1], [s * 2, 0.32, 4], 0.34, 0.31, wood)
  }
  for (let j = 0; j < 12; j++)
    blob(
      0.89 * cos(j * 0.524),
      0.19,
      2 + 0.89 * sin(j * 0.524),
      0.32,
      0.24,
      0.31,
      0x938674,
      1,
    )
  for (let j = 0; j < 7; j++)
    pole(
      0.33 * cos(j),
      0.21,
      2 + 0.33 * sin(j),
      rnd(0.39, 1.11),
      0.19,
      0,
      0xffcf61,
      7,
    )
  lightAt(0, 0.85, 2)
  for (let s of sides) post([s * 0.82, 0, 2], [0, 2.18, 2], 0.062, 0.04, wood)
  pole(0, 1.16, 2, 0.39, 0.31, 0.35, metal)
  string(-5, 2.32, -0.35, 5, 2.32, -0.35, 14, true)
}
export function landscape(k) {
  switch (k) {
    case 'falls':
    case 'twin':
      falls(k === 'twin')
      break
    case 'peak':
    case 'cliff':
    case 'pass':
    case 'ravine':
    case 'vista':
    case 'lookout':
      pass(k)
      break
    case 'rope':
      suspended()
      break
    case 'camp':
      campsite()
      break
    case 'firefly':
    case 'deer':
    case 'mushroom':
      clearing(k)
      break
    case 'spring':
      pool(0, 1, 5.6, 4, 0.29)
      for (let j = -3; j <= 3; j++)
        outcrop(j * 2, -2.39, 1.66, 2.24 + cos(j), 1.45)
      cascade(0, -0.73, 1.36, 2.41)
      solid(0, 1, 10, 7, 1)
      break
    case 'creek':
      for (let i = -6; i < 6; i++) {
        const x = i * 1.74,
          z = sin(i * 0.83) * 1.3,
          v = sin((i + 1) * 0.83) * 1.3
        face(
          water,
          [x, 0.13, z - 1.12],
          [x, 0.13, z + 1.12],
          [x + 1.75, 0.13, v + 1.12],
          [x + 1.75, 0.13, v - 1.12],
        )
        for (const s of sides) {
          blob(x, 0.11, z + s * 1.34, 1, 0.32, 0.57, 0x797975, 1)
          clump(x, z + s * 1.66, 1.32, 33)
        }
      }
      for (let i = 0; i < 5; i++)
        blob(0.27 * cos(i), 0.22, i * 0.67 - 1.4, 0.56, 0.15, 0.42, 0xaea38d, 1)
      break
    case 'oak':
      for (let j = 0; j < 16; j++) {
        const a = (j * PI) / 8
        post(
          [3.83 * cos(a), 0.47, 3.83 * sin(a)],
          [3.83 * cos(a + 0.39), 0.47, 3.83 * sin(a + 0.39)],
          0.18,
          0.18,
          honey,
        )
        if (j % 2 === 0)
          pole(3.83 * cos(a), -0.18, 3.83 * sin(a), 0.58, 0.16, 0.16, wood)
      }
      for (let s of sides) {
        string(s * 6, 4.33, 1, 0, 4.9, 0, 10, true)
        border(s, 2, s * 6, -1, 26, 33)
      }
      break
  }
}
