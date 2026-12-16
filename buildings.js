import { collider } from './geometry.js'
import { lightAt } from './radiance.js'
import { homes, clock, mills, stalls } from './plan.js'
import {
  cos,
  sin,
  PI,
  tau,
  abs,
  sqrt,
  hypot,
  max,
  min,
  clamp,
  mix,
  rnd,
  pick,
  blend,
  tint,
  world,
  local,
  box,
  blob,
  post,
  pole,
  solid,
  face,
  group,
  preserveDetails,
  panel,
  rect,
  spray,
  surface,
  apple,
} from './geometry.js'
import { height, shade, bridgeHeight } from './valley.js'
const wood = 0x693b28,
  dark = 0x492930,
  honey = 0xb06937,
  iron = 0x303340,
  slate = 0x405473,
  cream = 0xffedbe
const roofs = [0xb4472a, 0xd45624, 0xa53928, 0xd06c32, 0x3b6077, 0xcc4830]
const stones = [0xafa190, 0x978777, 0xc2af91, 0xc9b296, 0xa49281]
const plasters = [0xffe9c0, 0xffdfa4, 0xfff1d1, 0xf4ae65, 0xe99169, 0xf8e1ad]
const trims = [0x267776, 0x397c87, 0x697b49, 0x99372c, 0x3b6277]
export const smoke = []
export function planter(x, y, z, w) {
  box(x, y, z, w, 0.22, 0.33, wood)
  box(x, y + 0.095, z, w + 0.04, 0.05, 0.37, honey)
  const flower = pick([0xe93241, 0xfc607d, 0xfff1cf, 0xffaf20])
  for (let i = 0; i < 8; i++) {
    let p = x + (w * (i - 3.5)) / 9
    blob(
      p,
      y + 0.21,
      z,
      0.16,
      rnd(0.13, 0.23),
      0.15,
      pick([0x45672a, 0x729535, 0x9bb337]),
    )
    const h = rnd(0.24, 0.41)
    if (i % 2 === 0)
      spray(
        p + 0.08,
        y + 0.01,
        z + 0.145,
        0.53,
        h + 0.22,
        0.19 * cos(i),
        0.047,
        12,
        0xb49995,
      )
  }
}
export function windowAt(x, y, z, shutter, w = 0.88, detail = true) {
  local(x, y, z, 0, () => {
    const h = 1.19
    box(0, 0, 0.02, w + 0.21, h + 0.2, 0.12, wood)
    lightAt(0, 0, 0.32, 0.27)
    let windowKind = rnd() > 0.74 ? 15 : 13
    rect(0, 0, 0.105, w, h, windowKind, windowKind === 15 ? 0x8e847e : 0xabaeb1)
    box(0, h / 2 + 0.105, 0.117, w + 0.4, 0.105, 0.23, honey)
    box(0, 0, 0.114, 0.046, h, 0.047, wood)
    box(0, -0.69, 0.12, w + 0.36, 0.12, 0.3, honey)
    if (detail) {
      for (let s of [-1, 1]) {
        let sx = s * (w * 0.5 + 0.28)
        box(sx, 0, 0.065, 0.34, h + 0.04, 0.11, shutter)
        rect(
          sx,
          0,
          0.127,
          0.332,
          h + 0.015,
          16,
          shutter === 0x697b49 ? 0xcb9c59 : 0x9097a3,
          s < 0,
        )
      }
      if (rnd() < 0.64) planter(0, -0.68, 0.32, w + 0.32)
    }
  })
}
export function doorway(x, y, z, trim) {
  local(x, y, z, 0, () => {
    box(0, 1.13, 0.02, 1.56, 2.36, 0.22, dark)
    for (let i = -2; i <= 2; i++)
      box(
        i * 0.242,
        1.03,
        0.155,
        0.225,
        2.12,
        0.12,
        tint(trim, rnd(0.88, 1.13)),
      )
    rect(0, 1.136, 0.226, 1.235, 2.09, 14, 0xa0a09a)
    box(0, 2.33, 0.18, 1.79, 0.14, 0.22, honey)
    blob(0.378, 0.95, 0.27, 0.052, 0.055, 0.046, 0xffbd53)
    // A stone plinth carries the stoop on downhill sides of a cottage.
    box(0, -0.88, 0.55, 1.77, 1.5, 1.03, 0xc2ac92)
    const [X, Y, Z] = world(0, 0, 1.5)
    const drop = Y - height(X, Z)
    for (let i = 0; i < Math.min(5, Math.floor((drop - 0.16) / 0.196)); i++) {
      const top = -0.234 - i * 0.196
      box(0, top - 0.66, 1.27 + i * 0.34, 1.97, 1.28, 0.37, 0xc9b296)
      box(0, top, 1.27 + i * 0.34, 2.056, 0.077, 0.389, 0xcbb394)
    }
    box(0, 0.01, 0.4, 1.78, 0.28, 0.89, 0xcbb394)
    box(0, -0.14, 0.78, 2, 0.21, 0.76, 0xa6917d)
    box(1.01, 1.94, 0.17, 0.09, 0.09, 0.42, iron)
    lightAt(1.01, 1.65, 0.36, 0.89)
    box(1.01, 1.65, 0.36, 0.235, 0.35, 0.23, 0xffcc69)
    for (let x of [-0.12, 0.12])
      for (let z of [-0.12, 0.12])
        box(1.01 + x, 1.65, 0.36 + z, 0.022, 0.38, 0.022, iron)
    for (let h of [1.473, 1.817]) box(1.01, h, 0.36, 0.286, 0.038, 0.286, iron)
    blob(1.01, 1.398, 0.36, 0.041, 0.068, 0.041, 0xb58446)
    pole(1.01, 1.82, 0.36, 0.16, 0.25, 0.05, iron, 4)
    pole(1.01, 1.41, 0.36, 0.07, 0.13, 0.18, iron, 4)
  })
}
export function gable(w, h, d, rise, c, wall, tiled = true) {
  for (let s of [-1, 1]) {
    let z = (s * d) / 2
    face(wall, [-w / 2, h - 0.04, z], [w / 2, h - 0.04, z], [0, h + rise, z])
    box(0, h + rise * 0.46, z, 0.13, rise, 0.16, wood)
    if (w > 4)
      for (let k of [-1, 1])
        box(k * w * 0.223, h + rise * 0.26, z, 0.13, rise * 0.52, 0.16, wood)
  }
  let pitch = Math.atan2(rise, w / 2),
    L = hypot(rise, w / 2) + 0.53,
    D = d + 0.99
  for (let s of [-1, 1]) {
    const plank = (l, z, len, depth, y, thick, col) =>
      box(
        s * l * cos(pitch),
        h + rise - l * sin(pitch) + y,
        z,
        len,
        thick,
        depth,
        col,
        -s * pitch,
      )
    plank(L / 2, 0, L, D, 0, 0.22, c)
    for (let side of [-1, 1])
      plank(L / 2, (side * D) / 2, L + 0.1, 0.17, -0.03, 0.32, wood)
    box(
      s * L * cos(pitch),
      h + rise - L * sin(pitch) - 0.04,
      0,
      0.17,
      0.26,
      D + 0.13,
      dark,
    )
    // Overhanging runs with staggered clay crests on each slope.
    const rows = Math.ceil(L / 0.36),
      step = L / rows
    const tile = c === 0x3b6077 ? 21 : 2
    const p = (l, z, y) => [
      s * l * cos(pitch),
      h + rise - l * sin(pitch) + y,
      z,
    ]
    for (let j = 0; j < rows; j++) {
      let a = j * step,
        b = a + step + 0.016,
        v = j / 8,
        k = D / 3.62
      let pts = [
        p(a, -D / 2, 0.21),
        p(b, -D / 2, 0.265),
        p(b, D / 2, 0.265),
        p(a, D / 2, 0.21),
      ]
      panel(tint(c, 1.06), pts, [
        [0, v, tile],
        [0, v + 0.124, tile],
        [k, v + 0.124, tile],
        [k, v, tile],
      ])
      face(
        tint(c, 0.61),
        pts[1],
        pts[2],
        p(b, D / 2, 0.128),
        p(b, -D / 2, 0.128),
      )
    }
    if (tiled)
      for (let i = 0; i < Math.ceil(L / 0.41) * (1 + Math.ceil(D / 0.55)); i++)
        rnd()
  }
  post(
    [0, h + rise + 0.18, -D * 0.52],
    [0, h + rise + 0.18, D * 0.52],
    0.129,
    0.129,
    tint(c, 0.67),
    8,
  )
  const n = Math.ceil(D / 0.51)
  for (let j = 0; j < n; j++) {
    const z = D * 1.04 * (j / n - 0.5)
    post(
      [0, h + rise + 0.185, z],
      [0, h + rise + 0.185, z + (D * 1.04) / n - 0.011],
      0.178,
      0.154,
      tint(c, 1.11 + 0.09 * sin(j * 73)),
      9,
    )
  }
}
function chimney(x, y, z) {
  box(x, y - 0.3, z, 0.72, 2.32, 0.79, 0xad7053)
  for (let j = 0; j < 5; j++)
    box(
      x + rnd(-0.19, 0.19),
      y - j * 0.26 + 0.47,
      z + 0.402,
      0.31,
      0.14,
      0.022,
      0xe0aa82,
    )
  box(x, y + 0.77, z, 0.91, 0.21, 0.97, cream)
  for (let s of [-1, 1])
    pole(x + s * 0.19, y + 0.86, z, 0.37, 0.16, 0.2, 0x843726)
  smoke.push(world(x, y + 1.2, z))
}
export function home(x, z, rot, w, d, h, style) {
  const y = height(x, z) - 0.04
  const roof = roofs[style % 6],
    trim = pick(trims),
    wall = pick(plasters),
    rise = w * rnd(0.42, 0.56)
  const near = hypot(x, z) < 62 || (z > 37 && hypot(x, z) < 114)
  shade(x, z, w * 0.91, d * 0.97, 0.61)
  local(x, y, z, rot, () => {
    solid(0, 0, w, d, h + rise)
    box(0, (h - 0.65) / 2, 0, w, h + 0.65, d, wall)
    box(0, -0.45, 0, w + 0.15, 1.96, d + 0.14, pick(stones))
    for (let a of [-1, 1])
      for (let b of [-1, 1])
        box((a * w) / 2, h / 2, (b * d) / 2, 0.24, h + 0.18, 0.24, wood)
    for (let e of [0.57, h, ...(h > 4 ? [2.87] : [])])
      box(0, e, 0, w + 0.23, 0.19, d + 0.23, wood)
    gable(w, h, d, rise, roof, wall, near)
    for (let a = 0; a < 4; a++)
      local(0, 0, 0, (a * PI) / 2, () => {
        const W = a % 2 ? d : w,
          Z = (a % 2 ? w : d) * 0.5
        if (a === 0) doorway(0, 0, Z, trim)
        if (a % 2 === 0 && w > 4.6)
          windowAt(0, h + 0.91, Z + 0.06, trim, 0.74, false)
        for (let s of [-1, 1]) {
          const j = s * W * 0.31
          if (near || a < 2) windowAt(j, 1.59, Z, trim, 0.83, near && a !== 2)
          if (h > 4) {
            box(s * W * 0.19, (h + 2.87) / 2, Z, 0.14, h - 2.87, 0.14, wood)
            windowAt(j, 3.97, Z, trim, 0.85, near && a !== 2)
            if (a % 2 === 0)
              box(s * W * 0.09, 3.97, Z, 0.14, 2.38, 0.13, wood, -s * 0.45)
          }
        }
        if (near) {
          for (let j = 0; j < 9; j++)
            box(
              rnd(-W * 0.46, W * 0.46),
              rnd(-0.1, 0.38),
              Z + 0.077,
              rnd(0.28, 0.62),
              0.185,
              0.07,
              pick(stones),
            )
        }
      })
    if (h > 4 && near) {
      local(0, 0, d * 0.5 + 0.48, 0, () => {
        gable(1.95, 2.43, 1.09, 0.75, roof, wall, false)
        for (const s of [-1, 1]) {
          collider(0.94 * s, 0.61, 0.14, 0.14, 2.44)
          box(0.94 * s, 1.16, 0.61, 0.14, 2.56, 0.14, wood)
        }
      })
    }
    if (near && w > 5) {
      const s = x < 0 ? 1 : -1
      local(s * w * 0.3, 0, -0.32, (s * PI) / 2, () => {
        box(0, h + 0.58, 0, 1.55, 1.12, 1.62, wall)
        gable(1.55, h + 1.14, 1.69, 0.83, roof, wall, false)
        windowAt(0, h + 0.51, 0.82, trim, 0.65, false)
      })
    }
    chimney(w * -0.22, h + rise * 0.84, -d * 0.31)
  })
}
export function houses() {
  for (const args of homes) home(...args)
}
export function bridge() {
  for (const side of [-1, 1]) {
    collider(2 * side, 0, 0.48, 14.7, 3.26)
    for (const end of [-1, 1]) collider(2 * side, 7.26 * end, 0.78, 0.76, 4.9)
  }
  let n = 30
  for (let i = 0; i < n; i++) {
    let z = -7.35 + i * 0.49,
      u = z + 0.49,
      y = bridgeHeight(z),
      h = bridgeHeight(u),
      mid = (z + u) / 2
    const arch = (v) => -0.8 + 2.83 * sqrt(max(0, 1 - (v / 5.84) ** 2))
    let a = arch(z),
      b = arch(u)
    // Continuous coursing across arch segments, darker beside each parapet.
    const course = (x) => [x, bridgeHeight(z), z]
    for (let col = 0; col < 6; col++) {
      const x = -2 + (col * 2) / 3,
        t = x + 2 / 3
      const pts = [course(x), [x, h, u], [t, h, u], course(t)]
      const colors = pts.map(([dx, , dz]) =>
        tint(
          0xc5ad92,
          (1 - 0.3 * (abs(dx) / 2) ** 5) *
            (0.96 + 0.045 * cos(dx * 4 + dz * 0.85)),
        ),
      )
      const normals = pts.map(() => [0, 0.997, (y - h) / 0.49])
      surface(
        pts,
        colors,
        normals,
        null,
        pts.map(([x, , z]) => [x / 2.77, z / 2.77, 7]),
      )
    }
    face(0x85796f, [-2, a, z], [2, a, z], [2, b, u], [-2, b, u])
    for (let s of [-1, 1]) {
      let X = 2 * s
      face(pick(stones), [X, a, z], [X, b, u], [X, h, u], [X, y, z])
      let pitch = -Math.atan2(h - y, 0.49)
      box(
        X,
        (y + h) * 0.5 + 0.235,
        mid,
        0.39,
        0.54,
        0.482,
        pick(stones),
        pitch,
        0,
      )
      box(
        X,
        (y + h) * 0.5 + 0.544,
        mid,
        0.48,
        0.13,
        0.487,
        (pick(stones), 0xe7d4b2),
        pitch,
        0,
      )
      if (i % 5 === 0) box(X, y + 0.38, z, 0.48, 0.8, 0.48, 0xc5ae87)
    }
    // Preserve the landscape seed previously consumed by six paving blocks.
    for (let j = 0; j < 6; j++) rnd()
  }
  for (let s of [-1, 1])
    for (let t of [-1, 1]) {
      let x = s * 2,
        z = t * 7.26,
        y = bridgeHeight(z)
      box(x, y + 0.18, z, 0.66, 1.72, 0.65, 0xc2ac92)
      box(x, y + 1, z, 0.79, 0.18, 0.76, 0xead4ab)
      pole(x, y + 1, z, 1.68, 0.076, 0.065, iron)
      pole(x, y + 2.56, z, 0.15, 0.14, 0.29, iron, 4)
      for (let h of [2.689, 3.19]) box(x, y + h, z, 0.495, 0.065, 0.495, iron)
      for (let k of [-0.21, 0.21]) {
        box(x + k, y + 2.96, z, 0.036, 0.026, 0.436, iron)
        box(x, y + 2.96, z + k, 0.436, 0.026, 0.036, iron)
      }
      lightAt(x, y + 2.93, z, 1.32)
      box(x, y + 2.93, z, 0.38, 0.49, 0.38, 0xffcf61)
      for (let a of [-1, 1])
        for (let b of [-1, 1])
          box(x + a * 0.21, y + 2.93, z + b * 0.21, 0.044, 0.55, 0.045, iron)
      pole(x, y + 3.19, z, 0.34, 0.49, 0.048, iron, 4)
      blob(x, y + 3.56, z, 0.09, 0.13, 0.09, 0xf3b849)
    }
}
function clockTower() {
  local(clock[0], height(clock[0], clock[1]), clock[1], clock[2], () => {
    solid(0, 0, 4.15, 4.15, 18)
    box(0, 5, 0, 4.1, 12, 4.1, 0xffe7be)
    for (let i = 0; i < 4; i++)
      local(0, 0, 0, (i * PI) / 2, () => {
        box(0, 8.85, 2.06, 1.38, 2.83, 0.1, wood)
        box(0, 8.85, 2.15, 1.1, 2.59, 0.11, dark)
        for (let k = 0; k < 7; k++)
          box(0, 7.87 + k * 0.33, 2.23, 1.23, 0.13, 0.14, honey)
        for (let s of [-1, 1]) box(s * 1.91, 5.5, 2, 0.32, 11.2, 0.28, 0xc8a880)
        post([0, 5.53, 2.04], [0, 5.53, 2.22], 1.28, 1.28, wood, 18)
        post([0, 5.53, 2.21], [0, 5.53, 2.27], 1.1, 1.1, cream, 20)
        for (let j = 0; j < 12; j++)
          box(
            0.93 * sin((j * PI) / 6),
            5.53 + 0.93 * cos((j * PI) / 6),
            2.3,
            0.064,
            0.175,
            0.08,
            dark,
            (-j * PI) / 6,
          )
        box(-0.226, 5.69, 2.35, 0.68, 0.094, 0.06, dark, -0.61)
        box(0.182, 5.91, 2.35, 0.08, 0.91, 0.06, dark, -0.44)
        doorway(0, 0, 2.09, trims[0])
      })
    for (let h of [1, 7, 10.51, 11]) box(0, h, 0, 4.62, 0.29, 4.62, 0xc4a37e)
    local(0, 11, 0, PI / 4, () => {
      pole(0, 0, 0, 1.6, 3.79, 2.3, slate, 4)
      pole(0, 1.56, 0, 5.73, 2.46, 0.1, slate, 4)
      for (let i = 0; i < 6; i++)
        pole(
          0,
          1.6 + i * 0.85,
          0,
          0.13,
          2.56 - 0.35 * i,
          2.5 - 0.35 * i,
          0x283956,
          4,
        )
      pole(0, 7.1, 0, 1.5, 0.072, 0.058, 0x92552e)
      blob(0, 7.36, 0, 0.29, 0.29, 0.29, 0xffb42c)
      face(0xdf4328, [0, 8.51, 0], [1.8, 8.25, 0], [0, 7.91, 0])
    })
  })
}
export function tower() {
  preserveDetails(clockTower)
}
export const hub = [mills[0], 0, mills[1]]
export function windmill() {
  let y = height(mills[0], mills[1])
  local(mills[0], y, mills[1], mills[2], () => {
    solid(0, 0, 5.2, 5.2, 13)
    pole(0, -1, 0, 10.62, 3.06, 2.04, cream, 18)
    pole(0, -1.56, 0, 2.51, 3.14, 2.96, 0xbba78c, 18)
    for (let j = 0; j < 9; j++) {
      let h = 9.55 + j * 0.36
      pole(
        0,
        h,
        0,
        0.43,
        2.79 - 0.29 * j,
        Math.max(0.11, 2.38 - 0.29 * j),
        j % 2 ? 0xb33721 : 0xd35227,
        18,
      )
    }
    pole(0, 9.4, 0, 0.28, 2.85, 2.75, wood, 18)
    pole(0, 12.64, 0, 1.2, 0.066, 0.044, wood)
    blob(0, 12.91, 0, 0.24, 0.25, 0.24, 0xfbb139)
    pole(0, 4.09, 0, 0.34, 3.6, 3.62, wood, 20)
    pole(0, 5.25, 0, 0.1, 3.59, 3.59, honey, 20)
    pole(0, 5.21, 0, 0.13, 3.34, 3.34, cream, 20)
    for (let i = 0; i < 20; i++)
      local(0, 0, 0, (i * PI) / 10, () => {
        box(0, 4.86, 3.51, 0.13, 1.07, 0.14, wood)
        box(0, 3.56, 3.06, 0.19, 1.7, 0.19, wood, 0.64, 0)
        if (i % 5 === 0) windowAt(0, 6.64, 2.42, trims[0], 0.8, false)
        if (i % 5 === 2) windowAt(0, 2, 2.87, trims[1], 0.77, false)
      })
    doorway(0, 0, 2.95, trims[2])
    post([0, 9.39, 1.9], [0, 9.39, 3.86], 0.29, 0.29, wood, 10)
    Object.assign(hub, world(0, 9.39, 3.85))
  })
  group('sails', () => {
    for (let i = 0; i < 4; i++) {
      let a = (i * PI) / 2
      const spar = (x, y, w, h, d, z, c) =>
        box(x * cos(a) - y * sin(a), y * cos(a) + x * sin(a), z, w, h, d, c, a)
      spar(0, 3.75, 0.19, 7.6, 0.18, 0, wood)
      spar(1.29, 4.75, 0.085, 5.47, 0.11, 0.01, honey)
      spar(0.64, 5.41, 1.22, 4.1, 0.066, 0, 0xffeac3)
      for (let j = 0; j <= 10; j++)
        spar(0.6, 2.05 + j * 0.54, 1.62, 0.074, 0.105, 0.077, wood)
      spar(0.66, 4.75, 0.063, 5.47, 0.093, 0.075, honey)
      spar(0.65, 7.19, 1.14, 0.18, 0.1, 0.05, 0xcc3f26)
    }
    post([0, 0, -0.22], [0, 0, 0.27], 0.53, 0.43, wood, 12)
    post([0, 0, 0.27], [0, 0, 0.4], 0.29, 0.23, 0xe79935, 10)
  })
}
function stall(x, z, a, red) {
  local(x, height(x, z), z, a, () => {
    solid(0, 0, 3.84, 1.6, 3.2)
    box(0, 0.4, 0, 3.9, 0.8, 1.45, wood)
    for (let i = 0; i < 6; i++)
      box(0, 0.055 + i * 0.129, 0.745, 3.87, 0.117, 0.08, honey)
    for (let s of [-1, 1]) {
      for (let j of [0.6, 1.8]) box(s * j, 0.49, 0.83, 0.12, 1, 0.11, wood)
      box(s * 1.65, 2.19, 0.725, 0.09, 0.82, 0.11, wood, -s * 0.61)
      post(
        [s * 1.76, 2.37, 0.86],
        [s * 1.76, 1.96, 0.86],
        0.018,
        0.016,
        iron,
        5,
      )
      pole(1.76 * s, 1.91, 0.86, 0.064, 0.126, 0.086, iron, 8)
      lightAt(1.76 * s, 1.81, 0.86, 0.87)
      pole(1.76 * s, 1.72, 0.86, 0.19, 0.102, 0.102, 0xffc657, 8)
      pole(1.76 * s, 1.666, 0.86, 0.055, 0.075, 0.122, iron, 8)
    }
    for (let k of [-1, 1])
      for (let t of [-1, 1])
        box(k * 1.85, 1.28, t * 0.69, 0.12, 2.94, 0.12, wood)
    for (let j = 0; j < 10; j++) {
      const c = j % 2 ? 0xeee1bf : red
      box((j - 4.5) * 0.426, 2.72, 0, 0.43, 0.094, 2.53, c, 0.21, 0)
      // A scalloped hem joins the stripes to the forward rail.
      const X = (j - 4.5) * 0.426
      const hem = (i) => [
        X + 0.213 * cos((i * PI) / 10),
        2.274 - 0.124 * sin((i * PI) / 10),
        1.24 + 0.022 * sin((i * PI) / 10),
      ]
      box(X, 2.38, 1.19, 0.428, 0.212, 0.095, c)
      for (let i = 0; i < 10; i++) {
        const a = hem(i),
          b = hem(i + 1)
        face(c, [a[0], 2.279, 1.237], [b[0], 2.279, 1.237], b, a)
        post(a, b, 0.009, 0.009, 0xe9cf91, 4)
      }
      blob(X, 2.436, 1.248, 0.014, 0.014, 0.014, 0x865231)
      box(X, 2.433, 1.245, 0.426, 0.011, 0.009, 0xf3d898)
    }
    local(0, -0.196, 0, 0, () => {
      box(0, 1.02, 0, 4, 0.16, 1.73, wood)
      for (let j = -1; j <= 1; j++) {
        const x = j * 1.23
        pole(x, 1.07, 0, 0.28, 0.425, 0.579, 0xcd8737, 16)
        pole(x, 1.32, 0, 0.052, 0.599, 0.599, 0xcd8737, 16)
        for (let l = 0; l < 3; l++)
          pole(
            x,
            1.32 + 0.021 * l,
            0,
            0.014,
            0.602,
            0.602,
            l === 1 ? 0xad6f3a : 0xe6b360,
            24,
          )
        for (let i = 0; i < 15; i++) {
          let angle = i * 2.4,
            r = 0.12 * Math.sqrt(i),
            p = x + r * cos(angle),
            q = r * sin(angle)
          let k = rnd(0.101, 0.121),
            c = tint([0x9db833, 0xda3521, 0xffa329][j + 1], rnd(0.81, 1.15))
          const y = 1.574 - r * 0.401 + rnd(-0.022, 0.02)
          group('trim', () => apple(p, y, q, k, c, angle + j))
        }
      }
    })
  })
}
export function square() {
  for (const args of stalls) stall(...args)
  local(0, height(0, -15), -15, 0, () => {
    pole(0, -0.33, 0, 0.7, 1.58, 1.58, 0xad9985, 14)
    pole(0, 0.37, 0, 0.1, 1.57, 1.57, 0x56c5c8, 14)
    for (let i = 0; i < 14; i++)
      local(0, 0, 0, (i * tau) / 14, () =>
        box(0, 0.52, 1.52, 0.686, 0.33, 0.39, pick(stones)),
      )
    pole(0, 0.44, 0, 1.76, 0.31, 0.19, 0xc9b48e, 12)
    pole(0, 1.62, 0, 0.53, 0.21, 0.86, 0xceb590, 12)
    pole(0, 2.117, 0, 0.094, 0.877, 0.877, 0xe7d4b2, 24)
    pole(0, 2.2, 0, 0.04, 0.77, 0.77, 0x4eb7bc, 24)
    for (let h of [0.54, 0.71, 1.44, 1.55])
      pole(0, h, 0, 0.085, 0.36, 0.36, 0xaea38d, 20)
    pole(0, 2.22, 0, 0.31, 0.23, 0.137, 0x998b76, 16)
    blob(0, 2.59, 0, 0.168, 0.18, 0.168, 0xbc8640, 1, 0.02)
    solid(0, 0, 3, 3, 2, false, true)
    collider(0, 0, 3.44, 3.44, 2, true)
  })
  for (let z of [-8, -19]) {
    const point = (i) => [
      i * 0.41,
      5.43 + 0.013 * i * i,
      z + 0.28 * cos(i * 0.24),
    ]
    for (const sign of [-1, 1]) {
      const [u, y, v] = point(sign * 11)
      post([sign * 5.9, 1.21, v], [u, y + 0.14, v], 0.079, 0.068, wood, 7)
      blob(u, y + 0.19, v, 0.113, 0.135, 0.114, 0xde9942)
    }
    for (let i = -11; i < 11; i++) {
      const a = point(i),
        b = point(i + 1)
      post(a, b, 0.027, 0.027, wood, 4)
      face(pick([0xe04427, 0xffc028, 0x279aa8, 0xffefcc]), a, b, [
        a[0] + 0.25,
        a[1] - 0.55,
        a[2] + 0.15,
      ])
    }
  }
}
