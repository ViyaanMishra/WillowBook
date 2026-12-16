// Shared construction details. Scenery is built in a site's own coordinates,
// with +z looking back towards the road and +x to the visitor's right.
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
import { lightAt } from './radiance.js'
import { height } from './valley.js'
import { lane, edge, yard } from './plan.js'
import { trails, excursions } from './regions.js'
import { limb } from './woodland.js'
export const wood = 0x693b28,
  dark = 0x492930,
  honey = 0xb06937,
  pale = 0xffedbe,
  stone = 0x978777,
  ash = 0xc2af91,
  metal = 0x303340,
  gold = 0xcd8737,
  red = 0xae3434,
  blue = 0x405473,
  jade = 0x357676,
  linen = 0xffeac3
export const sides = [-1, 1]
export function ground(u, v) {
  const [x, y, z] = world(u, 0, v)
  return height(x, z) - y
}
export function fence(x, z, u, v, n = 5, paint = wood, rails = 2) {
  let prev
  for (let j = 0; j <= n; j++) {
    const a = x + ((u - x) * j) / n,
      b = z + ((v - z) * j) / n,
      y = ground(a, b)
    box(a, y + 0.47, b, 0.14, 1.31, 0.14, paint)
    box(a, y + 1.13, b, 0.17, 0.062, 0.17, honey)
    if (prev)
      for (let i = 0; i < rails; i++)
        post(
          [prev[0], prev[1] + 0.5 + i * 0.47, prev[2]],
          [a, y + 0.5 + i * 0.47, b],
          0.067,
          0.067,
          paint,
          5,
        )
    prev = [a, y, b]
  }
}
export function lantern(x, y, z) {
  pole(x, y, z, 0.48, 0.157, 0.19, 0xffcf61, 6)
  pole(x, y + 0.47, z, 0.16, 0.265, 0.085, metal, 6)
  for (const s of sides) box(x + s * 0.15, y + 0.25, z, 0.038, 0.5, 0.04, metal)
  pole(x, y - 0.06, z, 0.08, 0.13, 0.2, metal, 6)
  lightAt(x, y + 0.18, z, 0.74)
}
export function string(x, y, z, u, h, v, count, lights = false) {
  let last = [x, y, z]
  for (let j = 1; j <= count; j++) {
    const f = j / count,
      a = x + (u - x) * f,
      b = z + (v - z) * f,
      c = y + (h - y) * f - 2.95 * f * (1 - f)
    post(last, [a, c, b], 0.019, 0.019, dark, 4)
    if (lights && j % 3 === 0)
      blob(a, c - 0.086, b, 0.093, 0.134, 0.093, 0xffdd79)
    else if (!lights)
      face(
        [red, linen, jade, 0xcb7720, blue][j % 5],
        last,
        [a, c, b],
        [(last[0] + a) / 2, c - 0.48, (last[2] + b) / 2 + 0.06],
      )
    last = [a, c, b]
  }
}
export function clump(x, z, size = 1, id = 73, hue = 0x9ea274) {
  const y = ground(x, z)
  for (let n = 0; n < 4; n++)
    spray(
      x,
      y - 0.048,
      z,
      size * rnd(0.79, 1.22),
      size * rnd(0.59, 0.95),
      n * 2.41,
      size * 0.15,
      id,
      hue,
      0.055,
    )
}
export function border(x, z, u, v, n, id = 73) {
  for (let k = 0; k < n; k++) {
    const f = k / n,
      a = x + f * (u - x) + rnd(-0.22, 0.22),
      b = z + f * (v - z) + rnd(-0.28, 0.28)
    clump(a, b, rnd(0.54, 1.08), k % 4 ? id : 12, k % 4 ? 0x9cac76 : 0xd2a894)
  }
}
export function tub(x, y, z, size = 0.5) {
  pole(x, y, z, size, size * 0.56, size * 0.78, 0xad7053, 9)
  pole(x, y + size * 0.85, z, 0.1, size * 0.87, size * 0.88, 0xc9b296, 9)
  for (let j = 0; j < 4; j++)
    spray(
      x,
      y + size * 0.93,
      z,
      size * 2.35,
      size * 1.57,
      j * 1.74,
      size * 0.36,
      j % 2 ? 12 : 33,
      j % 2 ? 0xda9891 : 0x709449,
      0.04,
    )
}
export function barrel(x, y, z, r = 0.38) {
  pole(x, y, z, r * 1.27, r * 0.89, r, honey, 11)
  pole(x, y + 1.27 * r, z, r * 1.27, r, 0.89 * r, wood, 11)
  for (const h of [0.22, 1.07, 1.54, 2.28])
    pole(
      x,
      y + h * r,
      z,
      0.056,
      r * (h < 0.5 || h > 2 ? 0.947 : 1.03),
      r * (h < 0.5 || h > 2 ? 0.947 : 1.03),
      metal,
      11,
    )
}
export function crate(x, y, z, c, loaves = false) {
  box(x, y + 0.127, z, 1.17, 0.24, 0.81, wood)
  for (const s of sides) {
    box(x, y + 0.27, z + s * 0.38, 1.23, 0.13, 0.065, honey)
    box(x + s * 0.58, y + 0.27, z, 0.08, 0.13, 0.77, honey)
  }
  for (let j = -2; j <= 2; j++)
    for (const k of sides) {
      const u = x + j * 0.213,
        v = z + k * 0.16
      blob(
        u,
        y + 0.34 + rnd(0, 0.06),
        v,
        0.116,
        0.107,
        loaves ? 0.174 : 0.119,
        c,
        0,
        0.034,
      )
      if (loaves)
        for (let q = -1; q <= 1; q++)
          box(u, y + 0.445, v + q * 0.063, 0.112, 0.013, 0.025, pale, 0.2, 1)
    }
}
export function stall(x, z, a, c, fruit) {
  local(x, ground(x, z), z, a, () => {
    for (const s of sides) {
      for (const t of sides)
        pole(
          s * 1.44,
          -0.4,
          t * 0.79,
          t === -1 ? 3.6 : 3.04,
          0.071,
          0.071,
          wood,
        )
      post([s * 1.44, 3.15, -0.85], [s * 1.44, 2.56, 0.98], 0.092, 0.086, honey)
    }
    for (let n = -4; n <= 4; n++) {
      const shade = n % 2 ? linen : c
      box(n * 0.37, 2.87, 0, 0.377, 0.122, 2.35, shade, 0.31, 0)
      box(n * 0.37, 2.405, 1.09, 0.375, 0.249, 0.077, shade)
      blob(n * 0.37, 2.27, 1.09, 0.19, 0.115, 0.055, shade, 0, 0.01)
    }
    box(0, 0.36, 0.32, 3.08, 0.93, 0.9, wood)
    box(0, 0.858, 0.32, 3.28, 0.108, 1.04, honey)
    for (let j = 0; j < 8; j++)
      box(-1.36 + j * 0.383, 0.44, 0.792, 0.324, 0.64, 0.055, j % 2 ? c : linen)
    for (const s of sides) crate(0.67 * s, 0.922, 0.31, fruit[s > 0 ? 1 : 0])
    solid(0, 0.28, 3.13, 1, 1.2)
  })
}
export function wheel(x, y, z, r, colour = metal) {
  for (let j = 0; j < 20; j++) {
    const a = (j * PI) / 10,
      b = a + PI / 10
    post(
      [x + r * cos(a), y + r * sin(a), z],
      [x + r * cos(b), y + r * sin(b), z],
      r * 0.095,
      r * 0.095,
      colour,
      5,
    )
    if (!(j % 2))
      post(
        [x, y, z],
        [x + r * cos(a), y + r * sin(a), z],
        0.017,
        0.017,
        honey,
        4,
      )
  }
  post([x, y, z - 0.08], [x, y, z + 0.08], r * 0.17, r * 0.17, gold, 8)
}
export function cart(x, z, hay = false) {
  const y = ground(x, z)
  box(x, y + 0.62, z, 2.28, 0.15, 1.13, wood)
  for (const s of sides) {
    wheel(x, y + 0.49, z + s * 0.68, 0.49)
    for (let k = 0; k < 3; k++)
      box(x, y + 0.76 + k * 0.18, z + s * 0.56, 2.4, 0.132, 0.08, honey)
    box(x + 1.64, y + 0.48, z + s * 0.43, 2.5, 0.087, 0.092, wood, -0.16)
  }
  if (hay)
    for (let j = -1; j <= 1; j++)
      blob(x + j * 0.61, y + 1.16, z, 0.61, 0.54, 0.57, 0xe7b963, 1, 0.11)
  else {
    barrel(x - 0.61, y + 0.68, z)
    crate(x + 0.36, y + 0.72, z, 0xc64727)
  }
}
export function flag(x, y, z, c = red) {
  pole(x, y, z, 3.9, 0.064, 0.039, honey)
  blob(x, y + 3.92, z, 0.106, 0.106, 0.106, gold)
  for (let j = 0; j < 6; j++) {
    const u = x + j * 0.263,
      d = z + sin(j * 1.13) * 0.16,
      v = z + sin((j + 1) * 1.13) * 0.16
    face(
      j === 2 ? linen : c,
      [u, y + 2.67, d],
      [u + 0.265, y + 2.68, v],
      [u + 0.265, y + 3.64, v],
      [u, y + 3.64, d],
    )
  }
}
export function vergeTrees() {
  // Continuous roadside details, with open gaps at intersections and doors.
  const used = new Set()
  const avoidGoal = (x, z) =>
    excursions.some((p) => Math.hypot(x - p.goal[0], z - p.goal[1]) < 8.5)
  for (const [w, ...pts] of trails) {
    let dist = rnd(0, 3)
    const urban = pts[0][0] > 100 && pts[0][1] < 70
    for (let j = 1; j < pts.length; j++) {
      const [x, z] = pts[j - 1],
        dx = pts[j][0] - x,
        dz = pts[j][1] - z,
        l = Math.hypot(dx, dz),
        a = Math.atan2(dx, dz)
      for (; dist < l; dist += rnd(2.1, 4.4)) {
        const side = rnd() < 0.5 ? 1 : -1,
          r = (w + rnd(0.39, 1.19)) * side
        const u = x + (dx * dist) / l + cos(a) * r,
          v = z + (dz * dist) / l - sin(a) * r
        if (
          (Math.abs(u) < 75 && v > -52 && v < 106) ||
          Math.abs(v) < 13 ||
          lane(u, v) < 0.31 ||
          edge(u, v) < 1 ||
          yard(u, v, 0.7) ||
          avoidGoal(u, v) ||
          blocks(u, v)
        )
          continue
        const h = height(u, v)
        group('fine', () => {
          for (let q = 0; q < 4; q++) {
            const f = rnd(-0.98, 0.98),
              b = u + f * sin(a),
              c = v + f * cos(a)
            if (lane(b, c) < 0.23) continue
            const y = height(b, c)
            spray(
              b,
              y - 0.04,
              c,
              0.95,
              rnd(0.41, 0.91),
              a + rnd(-1, 1),
              0.19,
              pick([71, 72, 73, 74, 75, 76]),
              0xa3a67d,
              0.062,
            )
            if (q === 2) blob(b, y - 0.016, c, 0.14, 0.095, 0.105, 0xaea38d, 0)
          }
        })
        const key = Math.floor(u / 12) * 100 + Math.floor(v / 12)
        if (used.has(key)) continue
        used.add(key)
        if (urban) {
          pole(u, h - 0.18, v, 3.6, 0.11, 0.054, metal)
          pole(u, h - 0.12, v, 0.64, 0.23, 0.14, metal)
          lantern(u, h + 3.39, v)
        } else if (rnd() < 0.22) {
          box(u, h + 0.31, v, 0.36, 1.1, 0.37, ash)
          pole(u, h + 0.86, v, 0.18, 0.27, 0.06, blue, 4)
        } else if (
          lane(u + sin(a) * 3, v + cos(a) * 3) > 0.41 &&
          lane(u - sin(a) * 3, v - cos(a) * 3) > 0.41
        ) {
          local(u, h, v, a, () => fence(0, -3, 0, 3, 3))
        }
      }
      dist -= l
    }
  }
}
