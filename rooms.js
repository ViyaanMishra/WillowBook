import {
  group,
  box,
  pole,
  blob,
  rect,
  post,
  clamp,
  cos,
  sin,
  PI,
} from './geometry.js'
import { furnishSites, showSite } from './interiors.js'
import { game } from './progress.js'
import { canRow } from './plan.js'
const oak = 0x693b28,
  walnut = 0x492930,
  honey = 0xb06937,
  cream = 0xffedbe,
  brass = 0xd9a457
const shades = [0x27615a, 0x843e35, 0x274967, 0x70454f, 0x667137, 0x235756]
const variants = ['home', 'shop', 'library', 'cafe', 'lodge', 'hall']
const type = (k) =>
  ['station', 'chapel', 'glass', 'cycle', 'boat', 'mail'].includes(k)
    ? 5
    : k === 'home'
      ? 0
      : ['library', 'hall', 'stars', 'chapel', 'tower', 'beacon'].includes(k)
        ? 2
        : ['cafe', 'tearoom', 'bread', 'bakery', 'inn'].includes(k)
          ? 3
          : [
                'cabin',
                'cottage',
                'ranger',
                'farm',
                'ranch',
                'dairy',
                'mill',
              ].includes(k)
            ? 4
            : 1
function shelf(x, z, books) {
  box(x, 1.27, z, 2.46, 2.53, 0.34, walnut)
  for (let j = 0; j < 5; j++) {
    box(x, j * 0.48 + 0.19, z + 0.16, 2.57, 0.1, 0.57, honey)
    for (let k = -5; k <= 5; k++) {
      const c = shades[(j + k + 5) % 5],
        u = x + 0.197 * k,
        y = j * 0.48 + 0.25
      if (books) {
        box(u, y + 0.16, z + 0.29, 0.17, 0.32 + 0.061 * cos(k * j), 0.23, c)
        box(u, y + 0.09, z + 0.414, 0.14, 0.028, 0.02, brass)
      } else {
        pole(u, y, z + 0.28, 0.23, 0.083, 0.093, c, 7)
        pole(u, y + 0.23, z + 0.28, 0.057, 0.08, 0.072, brass, 7)
      }
    }
  }
}
function table(x, z, w = 2) {
  box(x, 0.88, z, w, 0.13, 1, honey)
  for (let a of [-1, 1])
    for (let b of [-1, 1])
      box(x + a * (w / 2 - 0.12), 0.44, z + 0.38 * b, 0.11, 0.88, 0.11, oak)
  pole(x, 1, z, 0.37, 0.12, 0.17, 0x34726b)
  for (let j = 0; j < 7; j++) {
    const u = x + cos(j * 2.4) * 0.18,
      v = z + sin(j * 2.4) * 0.18
    post([x, 1.24, z], [u, 1.66, v], 0.014, 0.009, 0x638342)
    blob(u, 1.65, v, 0.085, 0.09, 0.087, j % 2 ? 0xe98740 : cream)
  }
}
export function furnishings() {
  furnishSites()
  variants.forEach((name, i) =>
    group('room' + i, () => {
      for (let k = 0; k < 32; k++)
        box(k * 0.32 - 4.96, -0.086, 0, 0.318, 0.17, 9.6, k % 3 ? oak : honey)
      box(0, 4.35, 0, 10.36, 0.25, 9.7, cream)
      for (let s of [-1, 1]) {
        box(s * 5.14, 2.14, 0, 0.26, 4.36, 9.7, cream)
        box(0, 2.14, s * 4.85, 10.4, 4.36, 0.24, cream)
        box(0, 0.59, s * 4.68, 10, 1.18, 0.12, shades[i])
        box(s * 4.97, 0.59, 0, 0.12, 1.18, 9.5, shades[i])
        for (let j = -2; j <= 2; j++) {
          box(j * 2.26, 2.14, s * 4.61, 0.15, 4.29, 0.17, oak)
          box(s * 4.9, 2.14, j * 2.26, 0.15, 4.29, 0.17, oak)
          box(j * 2.26, 4.09, 0, 0.18, 0.21, 9.6, oak)
        }
        rect(s * 3.4, 2.34, -4.59, 1.92, 2.36, 13)
        for (let k of [-1, 1])
          box(s * 3.4 + k * 0.85, 2.39, -4.53, 0.36, 2.68, 0.18, shades[i])
        box(s * 3.4, 1.2, -4.4, 2.18, 0.12, 0.43, oak)
        box(s * 4.49, 1.67, -0.6, 0.75, 3.2, 2.22, walnut)
        for (let j = 0; j < 6; j++)
          box(s * 4.06, 0.39 + j * 0.51, -0.6, 0.21, 0.45, 1.98, honey)
        for (let j = -2; j <= 2; j++)
          pole(s * 3, 3.51, j * 1.34, 0.53, 0.043, 0.043, brass)
        pole(s * 3, 3.25, 0, 0.42, 0.41, 0.16, 0xffcf61, 12)
      }
      box(0, 1.42, 4.61, 2.02, 2.84, 0.16, oak)
      blob(0.68, 1.29, 4.49, 0.11, 0.11, 0.08, brass)
      if (i !== 5) shelf(0, -4.34, i === 0 || i === 2 || i === 4)
      table(0, -2.51, i === 1 || i === 5 ? 5.4 : 2.8)
      if (i === 0 || i === 4) {
        box(-3.37, 0.37, -2.45, 2.16, 0.69, 3.33, oak)
        box(-3.37, 0.78, -2.45, 2.13, 0.33, 3.33, cream)
        box(-3.37, 0.98, -1.92, 2.14, 0.19, 2.23, shades[i])
        blob(-3.37, 1.04, -3.61, 0.88, 0.23, 0.36, cream, 2, 0.01)
        box(3.57, 0.51, -3.77, 2.42, 1, 0.99, oak)
        box(3.57, 1.04, -3.77, 2.52, 0.12, 1.07, cream)
        pole(3.47, 1.1, -3.77, 0.26, 0.34, 0.42, walnut, 12)
      } else {
        for (let s of [-1, 1]) {
          if (i === 3) table(3.51 * s, 1.81)
          else if (i !== 5) shelf(s * 3.55, -4.29, i === 2)
        }
      }
      for (let s of [-1, 1]) {
        box(3.71 * s, 0.32, 3.32, 2.16, 0.57, 1, shades[i])
        box(3.71 * s, 0.88, 3.79, 2.16, 1.1, 0.28, shades[i])
        box(3.71 * s, 0.78, 3.33, 0.8, 0.36, 0.51, cream)
      }
    }),
  )
  group('rug', () => {
    box(0, 0.015, 0.54, 4.92, 0.025, 3.8, 0xae3434)
    for (let i = -8; i <= 8; i++)
      for (let j = -5; j <= 5; j++) {
        const d = Math.abs(i) + Math.abs(j)
        if (d !== 5 && d !== 3 && d % 4 !== 0) continue
        box(
          i * 0.255,
          0.031,
          0.54 + j * 0.255,
          0.159,
          0.006,
          0.159,
          d === 5 ? cream : d === 3 ? brass : 0x357676,
          PI / 4,
          1,
        )
      }
    for (let s of [-1, 1])
      box(0, 0.033, 0.54 + s * 1.62, 4.63, 0.01, 0.08, brass)
  })
  group('lamp', () => {
    pole(1.87, 0.04, -2.39, 1.86, 0.051, 0.051, brass)
    pole(1.87, 1.68, -2.39, 0.52, 0.43, 0.2, 0xffcf61, 10)
  })
  group('books', () => shelf(3.44, 4.1, true))
  group('skiff', () => {
    box(0, 0, 0, 1.35, 0.19, 3.32, oak)
    for (let s of [-1, 1]) {
      box(s * 0.71, 0.24, 0, 0.12, 0.56, 3.54, 0x185760, s * -0.23)
      box(s * 0.77, 0.54, 0, 0.14, 0.08, 3.61, cream)
      box(0, 0.24, s * 1.71, 1.46, 0.55, 0.16, woodColor())
      box(0, 0.38, s * 0.79, 1.42, 0.085, 0.34, honey)
    }
  })
  for (let s of [-1, 1])
    group('oar' + s, () => {
      post([0, 0, 0], [s * 1.92, -0.48, 0], 0.038, 0.048, honey)
      box(s * 1.8, -0.45, 0, 0.63, 0.089, 0.22, oak, -s * 0.24)
    })
}
function woodColor() {
  return 0x185760
}
export function animateRooms(models, s, t) {
  showSite(models, s)
  for (let i = 0; i < variants.length; i++) {
    const m = models['room' + i]
    m.visible = !!s.room && type(s.room.kind) === i
    if (m.visible) m.position.set(0, 62, 0)
  }
  for (const [id, item] of [
    ['lamp', 'Reading lamp'],
    ['rug', 'Woven rug'],
    ['books', 'Oak bookcase'],
  ]) {
    const o = models[id]
    o.visible = s.room?.kind === 'home' && !!game.bag[item]
    o.position.set(0, 62, 0)
  }
  const hull = models.skiff
  hull.visible = !!s.boat
  hull.position.set(s.x, 0.12 + 0.032 * sin(2 * t), s.z)
  hull.rotation.set(0.018 * sin(t), s.facing || 0, 0.027 * cos(t * 2), 'YXZ')
  for (let sign of [-1, 1]) {
    const o = models['oar' + sign]
    o.visible = hull.visible
    o.position.set(s.x, 0.71, s.z)
    o.rotation.y = (s.facing || 0) + sign * Math.sin(t * 3.5) * 0.53
  }
}
export function specialMove(s, dt, f, d, camera) {
  const room = s.room
  const speed = room ? 2.7 : 4.2
  let u = s.x,
    v = s.z
  if (room) {
    const x = s.x + dt * speed * (d * cos(s.yaw) - f * sin(s.yaw)),
      z = s.z - dt * speed * (d * sin(s.yaw) + f * cos(s.yaw))
    s.x = clamp(x, -3.45, 3.45)
    s.z = clamp(z, -1.48, Math.abs(s.x) > 2.04 ? 2.24 : 3.92)
    if (type(room.kind) === 3 && s.z > 0.93) s.x = clamp(s.x, -2, 2)
    if (game.bag['Reading lamp'] && room.kind === 'home' && s.x > 1.25)
      s.z = Math.max(s.z, -1.4)
    if (f || d) s.facing = Math.atan2(s.x - u, s.z - v)
    s.phase += Math.hypot(s.x - u, s.z - v) * 4.6
    s.walk = f || d ? 1 : 0
  } else {
    s.yaw -= d * dt * 1.26
    const x = s.x - f * speed * dt * sin(s.yaw),
      z = s.z - f * speed * dt * cos(s.yaw)
    if (canRow(x, z)) {
      s.x = x
      s.z = z
    }
    s.facing = s.yaw + PI
    s.walk = 0
  }
  const a = room ? 2.6 : 5.2
  let boom = a
  if (room)
    for (let k = 0.15; k < a; k += 0.07)
      if (
        Math.abs(s.x + k * sin(s.yaw)) > 4.37 ||
        Math.abs(s.z + k * cos(s.yaw)) > 4.26
      ) {
        boom = k
        break
      }
  s.pitch = clamp(s.pitch, -0.54, 0.2)
  s.obscured = boom < 0.85
  s.cameraX = s.x + sin(s.yaw) * boom
  s.cameraZ = s.z + cos(s.yaw) * boom
  camera.position.set(
    s.cameraX,
    (room ? 63.53 : 1.76) - sin(s.pitch) * boom,
    s.cameraZ,
  )
  camera.rotation.set(s.pitch, s.yaw, 0, 'YXZ')
}
