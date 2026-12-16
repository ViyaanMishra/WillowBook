import { collider } from './geometry.js'
import { openLand } from './farmland.js'
import {
  sin,
  cos,
  PI,
  tau,
  rnd,
  pick,
  group,
  solid,
  blocks,
  plus,
  mul,
  sub,
  hypot,
  clamp,
  blend,
  tint,
  blob,
  pole,
  spray,
  rings,
} from './geometry.js'
import { height, edge, lane, shade } from './valley.js'
const unit = (p) => mul(p, 1 / (hypot(...p) || 1))
const cross = ([a, b, c], [x, y, z]) => [
  b * z - c * y,
  c * x - a * z,
  a * y - b * x,
]
const grow = (p, a, r, h) => [p[0] + cos(a) * r, p[1] + h, p[2] + sin(a) * r]
const greens = [0x697f39, 0x4e6c32, 0x426139, 0x5e722b, 0x78883d, 0x395837]
const timber = 0x947965
// Transport the cross section down a curved limb, keeping the grain parallel
// with the growth axis. Large roots have deep fluting at ground level.
export function limb(path, radius, n, paint = timber) {
  const p = [],
    normals = [],
    colors = [],
    uv = []
  let e,
    along = rnd(0, 4),
    angle = rnd(0, tau)
  const repeat = Math.max(1, Math.round(4.7 * radius[0]))
  for (let j = 0; j < path.length; j++) {
    let pt = path[j],
      dir = unit(sub(path[j + 1] || pt, path[j - 1] || pt))
    if (j) along += hypot(...sub(pt, path[j - 1]))
    if (!e) e = Math.abs(dir[0]) < 0.84 ? [1, 0, 0] : [0, 0, 1]
    const f = unit(cross(e, dir))
    e = unit(cross(dir, f))
    for (let k = 0; k <= n; k++) {
      let t = (k * tau) / n,
        a = angle + t + 0.091 * j
      const normal = plus(mul(e, cos(a)), mul(f, sin(a)))
      const rib = cos(5 * t + 0.34 * j) + 0.51 * sin(3 * t - 0.41 * j)
      const w = radius[j] * (1 + rib * (n > 9 ? 0.116 : 0.045))
      const q = plus(pt, mul(normal, w))
      p.push(q)
      normals.push(normal)
      const moss =
        clamp(1.21 - Math.abs(q[1] - path[0][1]) * 0.87) *
        clamp(0.26 + 0.5 * normal[2] + 0.16 * rib)
      colors.push(
        tint(
          blend(paint, 0x819343, moss),
          (0.87 + 0.108 * rib) * (0.7 + 0.3 * clamp(j)),
        ),
      )
      uv.push([(k * repeat) / n, along * 0.66, 28])
    }
  }
  rings(p, normals, colors, uv, n + 1)
}
function rosette(x, z, r) {
  let y = height(x, z)
  for (let j = 0; j < 9; j++) {
    const a = 2.4 * j + rnd(-0.24, 0.24),
      u = j / 9
    spray(
      x,
      y - 0.022,
      z,
      r * rnd(0.65, 1.05),
      r * (0.72 - u * 0.45),
      a,
      r * (0.38 + u * 0.55),
      33,
      tint(0x719a35, rnd(0.61, 1.16)),
      0.018,
      [0.37 * sin(a), 0.74, -0.37 * cos(a)],
    )
  }
}
function understory(x, z, r) {
  group('fine', () => {
    for (let j = 0; j < 18; j++) {
      const a = j * 2.4,
        d = r * rnd(0.71, 3.15),
        X = x + cos(a) * d,
        Z = z + sin(a) * d
      if (lane(X, Z) < 0.52 || edge(X, Z) < 0.33 || blocks(X, Z)) continue
      if (j % 4 !== 0) {
        rosette(X, Z, rnd(0.32, 0.91))
        continue
      }
      const y = height(X, Z)
      if (j % 8 === 0)
        blob(
          X,
          y,
          Z,
          0.43,
          0.24,
          0.36,
          pick([0x727448, 0x6b653f, 0x61723c]),
          1,
          0.23,
        )
      else
        for (let k = 0; k < 4; k++) {
          let u = X + rnd(-0.15, 0.15),
            v = Z + rnd(-0.15, 0.15),
            h = rnd(0.063, 0.178),
            b = height(u, v)
          pole(u, b - 0.025, v, h, h * 0.237, h * 0.15, 0xebd7ae, 7)
          blob(
            u,
            b + h,
            v,
            h * 0.61,
            h * 0.32,
            h * 0.58,
            pick([0xbb5428, 0xd68c43, 0xa9401d]),
            1,
            0.09,
          )
        }
    }
  })
}
function fork(p, a, r, h, w, white) {
  const q = grow(p, a - 0.27, r * 0.34, h * 0.43),
    v = grow(q, a + 0.18, r * 0.37, h * 0.18),
    t = grow(v, a - 0.18, r * 0.29, h * 0.39)
  limb(
    [p, q, v, t],
    [w, w * 0.74, w * 0.51, w * 0.17],
    w > 0.15 ? 9 : 6,
    white ? 0xe7e2d2 : timber,
  )
  return [v, t]
}
function crown(p, a, r, c, species, count) {
  const flowering = species === 'blossom'
  if (flowering) count = Math.ceil(count * 1.37)
  for (let k = 0; k < count; k++) {
    const b = a + 2.4 * k + rnd(-0.32, 0.32),
      tilt = rnd(flowering ? 0.27 : 0.11, 1.08),
      w = r * (flowering ? rnd(1.03, 1.59) : rnd(1.29, 2.03))
    const d = r * rnd(-0.22, 0.42),
      bark = species === 'birch'
    const q = grow(p, b, d, r * rnd(-0.41, 0.18))
    const bright = 0.79 + 0.37 * tilt + rnd(-0.13, 0.15)
    spray(
      ...q,
      w,
      w * tilt,
      b + PI / 2,
      w * (1.09 - tilt * 0.84),
      flowering ? 69 : bark ? 30 : 29,
      tint(c, bright),
      flowering ? 0.119 : 0.083,
      [cos(b) * 0.55, tilt, sin(b) * 0.55],
    )
  }
}
export function tree(x, z, scale = 1, species = 'oak') {
  const white = species === 'birch',
    fruit = species === 'apple',
    willow = species === 'willow'
  const c = willow
    ? 0x83a641
    : white
      ? pick([0x94ae47, 0xb1ae39, 0x80a83c])
      : fruit
        ? 0x628a2f
        : pick(greens)
  const h = scale * (white ? 8.45 : fruit ? 3.55 : willow ? 6.75 : 7.12)
  const y = height(x, z),
    r = h * (white ? 0.021 : fruit ? 0.053 : willow ? 0.076 : 0.054)
  const a = willow ? Math.atan2(22 - z, -40 - x) : rnd(0, tau)
  const p = [x, y, z],
    origin = grow(p, a, 0, -0.41)
  const mid = grow(p, a, h * (willow ? 0.118 : 0.031), h * 0.32)
  const top = grow(mid, a + 0.75, h * 0.04, h * 0.36)
  const trunk = [
    origin,
    p,
    grow(p, a, r * 0.19, h * 0.115),
    mid,
    grow(mid, a - 0.33, r * 0.63, h * 0.127),
    top,
  ]
  limb(
    trunk,
    [1.42 * r, 1.34 * r, r, 0.85 * r, 0.61 * r, 0.27 * r],
    white ? 11 : 16,
    white ? 0xfff9ef : timber,
  )
  solid(x, z, 1.74 * r, 1.74 * r, y + h * 0.62)
  collider(x, z, 2.62 * r, 2.62 * r, y + h * 0.62, true)
  shade(x, z, h * 0.46, h * 0.42, 0.52)
  if (!fruit) understory(x, z, scale)
  group('fine', () => {
    for (let j = 0; j < (white ? 4 : 8); j++) {
      let b = j * 2.4 + a,
        end = grow(p, b, r * rnd(2.83, 4.53), 0)
      end[1] = height(end[0], end[2]) - 0.08
      limb(
        [
          grow(p, b, r * 0.46, r * 1.71),
          grow(p, b + 0.1, r * 1.14, r * 0.34),
          grow(p, b - 0.13, r * 2.14, 0.051),
          end,
        ],
        [r * 0.56, r * 0.49, r * 0.28, r * 0.041],
        7,
      )
    }
  })
  const branches = white ? 14 : fruit ? 7 : 11
  for (let j = 0; j < branches; j++) {
    const u = j / branches,
      b = a + j * 2.399 + rnd(-0.14, 0.14)
    const base = trunk[j === branches - 1 ? 5 : j > branches * 0.52 ? 4 : 3]
    const span =
      h *
      (white ? 0.172 : willow ? 0.46 : 0.377) *
      rnd(0.78, 1.19) *
      (1 - 0.79 * u * u)
    const lift = h * (0.578 + 0.362 * u + rnd(-0.047, 0.047)) + y - base[1]
    const [v, t] = fork(base, b, span, lift, r * (0.49 - 0.24 * u), white)
    const size = h * (white ? 0.106 : 0.146) * rnd(0.81, 1.19)
    const col = tint(species === 'blossom' ? 0x887378 : c, 0.72 + 0.417 * u)
    crown(t, b, size, col, species, fruit ? 6 : 9)
    for (let s of [-1, 1]) {
      const angle = b + s * rnd(0.61, 1.41)
      const q = grow(v, angle, size * rnd(0.56, 1.31), size * rnd(0.01, 0.82))
      limb(
        [v, grow(v, angle - 0.15, size * 0.54, 0.12 * size), q],
        [r * 0.19, r * 0.108, r * 0.025],
        5,
      )
      crown(q, angle, size * 0.81, tint(col, 0.91), species, 5)
      if (fruit) {
        const apple = grow(q, angle, 0.096, -0.106)
        limb([q, apple], [0.008, 0.006], 4)
        blob(
          ...apple,
          0.068,
          0.072,
          0.068,
          pick([0xd94124, 0xebaa2e, 0xc53019]),
          1,
          0.046,
        )
      }
      if (willow) {
        for (let k = 0; k < 7; k++) {
          const w = angle + rnd(-1.51, 1.51),
            end = grow(q, w, rnd(0.17, 0.94), rnd(-0.11, 0.4))
          const len = Math.min(end[1] - 0.45, h * rnd(0.24, 0.67))
          spray(
            end[0],
            end[1] - len,
            end[2],
            rnd(0.72, 1.62),
            len,
            w,
            rnd(-0.37, 0.31),
            32,
            tint(c, rnd(0.67, 1.33)),
            0.058,
            [cos(w) * 0.7, 0.51, sin(w) * 0.7],
          )
        }
      }
    }
  }
}
export function willow(x, z, r) {
  tree(x, z, r, 'willow')
}
export function poplar(x, z, h) {
  tree(x, z, h / 8.45, 'birch')
}
export function woodland(x, z, h, far) {
  const y = height(x, z),
    fir = rnd() < 0.61
  const c = fir ? pick([0x30614c, 0x39653f, 0x487445, 0x30604a]) : pick(greens)
  const p = [x, y, z]
  if (far) collider(x, z, 0.46, 0.46, y + h * 0.56, true)
  if (!far) {
    solid(x, z, 0.43, 0.43, y + h * 0.56)
    shade(x, z, 2.52, 2.52, 0.46)
    limb(
      [
        [x, y - 0.56, z],
        [x, y + 0.22, z],
        [x + 0.048, y + h * 0.46, z],
        [x, y + h * 0.94, z],
      ],
      [0.29, 0.21, 0.14, 0.032],
      7,
    )
    if (rnd() < 0.46)
      group('fine', () => {
        for (let j = 0; j < 9; j++)
          rosette(x + rnd(-2.1, 2.1), z + rnd(-2.1, 2.1), rnd(0.38, 0.85))
      })
  } else pole(x, y - 0.83, z, h * 0.94, 0.2, 0.043, 0x523b29, 5)
  if (fir) {
    const n = far ? 21 : 49
    for (let j = 0; j < n; j++) {
      const u = j / n,
        a = 2.4 * j + rnd(-0.23, 0.23),
        w = h * (0.328 - 0.261 * u) * rnd(0.84, 1.26)
      const base =
        y + (far ? h * (0.149 + 0.781 * u) : 3.24 + (h * 0.94 - 3.24) * u)
      const reach = w * rnd(0.78, 1.25)
      const rise = w * rnd(0.06, 0.57) + u * 0.054 * h
      if (!far && j % 3 === 1) {
        const q = [x, base, z],
          end = grow(q, a, reach * 0.91, rise * 0.91)
        limb(
          [q, grow(q, a, reach * 0.44, -w * 0.063), end],
          [w * 0.021, w * 0.012, 0.004],
          4,
        )
      }
      spray(
        x,
        base,
        z,
        w * (far ? 1.53 : 1.19),
        rise,
        a + PI / 2,
        reach,
        31,
        tint(c, 0.71 + 0.59 * u),
        0.043,
        [cos(a) * 0.62, 0.68, sin(a) * 0.62],
      )
    }
    for (let j = 0; j < 4; j++)
      spray(
        x,
        y + h * 0.77,
        z,
        h * 0.15,
        0.27 * h,
        j * 1.61,
        h * 0.042,
        31,
        tint(c, 1.36),
        0.065,
      )
  } else {
    for (let j = 0; j < (far ? 5 : 9); j++) {
      const a = 2.4 * j,
        u = sin(j * 3.7),
        q = grow(
          p,
          a,
          h * 0.164,
          Math.max(far ? 0 : 3.65 + h * 0.098, h * (0.52 + 0.13 * u)),
        )
      if (!far)
        limb([[x, y + Math.max(2.76, h * 0.28), z], q], [0.119, 0.033], 5)
      crown(q, a, h * 0.22, tint(c, 1 + 0.23 * u), 'oak', far ? 3 : 5)
    }
  }
}

// Low growth follows the edge of the forest. Run after placing buildings
// and dressing the lanes so changes here cannot reposition village props.
export function forestFloor() {
  group('grass', () => {
    for (let j = 0; j < 9260; j++) {
      const a = j * 2.399963,
        r = rnd(51, 74),
        x = r * cos(a),
        z = r * sin(a)
      if (
        openLand(x, z) ||
        lane(x, z) < 0.16 ||
        edge(x, z) < 0.84 ||
        blocks(x, z)
      )
        continue
      const y = height(x, z),
        patch =
          sin(x * 0.71 + z * 0.21) * 0.41 +
          cos(z * 0.52 - x * 0.11) * 0.47 +
          0.28 * sin(x + z)
      const h = rnd(0.18, 0.57) * (0.94 + 0.46 * patch)
      const color = blend(0x628254, 0xb6ad4e, clamp(0.37 + patch * 0.38))
      for (let k = 0; k < 3; k++)
        spray(
          x,
          y - 0.043,
          z,
          0.43 + h,
          h,
          a + k * 1.092,
          rnd(-0.07, 0.08),
          10,
          tint(color, 0.93),
          0.021,
        )
      if (j % 17 === 0 && patch > 0.05) rosette(x, z, rnd(0.43, 0.92))
      if (j % 26 === 0 && patch < 0.31) {
        const b = rnd(0, tau),
          u = grow([x, y, z], b, 1.06, 0.041)
        u[1] = height(u[0], u[2]) + 0.023
        const m = [
          (x + u[0]) * 0.5,
          y * 0.55 + u[1] * 0.45 + 0.02,
          (z + u[2]) * 0.5,
        ]
        limb([[x, y + 0.064, z], m, u], [0.046, 0.034, 0.009], 5)
        limb([m, grow(m, b + 1, 0.36, 0.064)], [0.023, 0.008], 4)
      }
    }
  })
  group('fine', () => {
    for (let j = 0; j < 626; j++) {
      const a = j * 2.399963,
        r = rnd(54, 73),
        x = r * cos(a),
        z = r * sin(a)
      if (
        openLand(x, z) ||
        lane(x, z) < 1.6 ||
        edge(x, z) < 1.8 ||
        blocks(x, z)
      )
        continue
      const y = height(x, z),
        s = rnd(0.25, 0.82)
      if (j % 3 === 0) {
        const base = [x, y - 0.11, z],
          h = rnd(0.89, 2.31),
          c = pick(greens)
        limb(
          [base, [x + 0.053, y + 0.56 * h, z], [x, y + h, z + 0.056]],
          [0.049, 0.027, 0.007],
          6,
        )
        for (let k = 0; k < 11; k++) {
          let b = k * 2.4 + a
          const q = [x, y + (k * 0.062 + 0.25) * h, z]
          spray(
            ...q,
            h * 0.54,
            h * 0.27,
            b,
            h * (0.41 - 0.025 * k),
            j % 2 ? 31 : 30,
            tint(c, 0.68 + 0.047 * k),
            0.032,
            [sin(b), 0.75, -cos(b)],
          )
        }
        continue
      }
      blob(
        x,
        y - 0.05,
        z,
        s,
        s * 0.56,
        s * 0.81,
        pick([0x8f8c63, 0x6b6c51, 0x69684a]),
        1,
        0.264,
      )
      for (let k = 0; k < 3; k++) {
        const t = a + 2.39 * k,
          u = x + 0.68 * s * cos(t),
          v = z + 0.68 * s * sin(t)
        blob(
          u,
          height(u, v),
          v,
          s * 0.31,
          s * 0.29,
          s * 0.32,
          0x636d42,
          1,
          0.18,
        )
      }
    }
  })
}
