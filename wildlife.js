import {
  group,
  blob,
  post,
  pole,
  box,
  rnd,
  seeded,
  sin,
  cos,
  PI,
} from './geometry.js'
import { places } from './plan.js'
import { height } from './valley.js'
import { game } from './progress.js'
const herds = []
const species = {
  deer: [0xa96638, 1.07],
  rabbit: [0xb8a58c, 0.28],
  horse: [0x703b24, 1.43],
  cow: [0xf4edd2, 1.38],
  squirrel: [0xb65d2e, 0.24],
  sheep: [0xeee3c9, 0.78],
}
const black = 0x271f1b
// Paddock coordinates relative to the building, in metres. Keep room for
// turning, the player path, feed racks, carts and the extent of each animal.
const pasture = {
  ranch: [
    [-7.05, 4.62],
    [-7.53, -0.47],
    [6.79, 4.71],
  ],
  dairy: [
    [-6.27, 3.6],
    [-7.74, -1.21],
    [-4.98, -4.27],
  ],
  cloud: [
    [-5.87, 0.41],
    [4.52, 1.03],
    [0.31, -1.17],
  ],
  deer: [
    [-4.41, 1.67],
    [3.68, 3.81],
    [-0.81, 5.07],
  ],
  wild: [
    [-4.61, 4.58],
    [4.04, 3.29],
    [6.69, -0.13],
  ],
  pass: [
    [-4.82, 8.04],
    [4.12, 6.61],
    [0.78, -1.72],
  ],
}
function animal(kind, id, j) {
  const coat =
      kind === 'horse' ? [0x89402a, 0x433432, 0xc49868][j] : species[kind][0],
    small = kind === 'rabbit' || kind === 'squirrel'
  const bull = kind === 'cow',
    horse = kind === 'horse',
    wool = kind === 'sheep'
  const y = small ? 0.51 : 0.84,
    d = small ? 0.35 : bull ? 0.57 : 0.52
  const head = small ? 0.92 : bull ? 1.12 : horse ? 1.49 : wool ? 1.18 : 1.45
  group(id, () => {
    blob(
      0,
      y,
      0,
      small ? 0.28 : bull ? 0.325 : 0.24,
      small ? 0.34 : 0.29,
      d,
      coat,
      2,
      0.023,
    )
    post([0, y - 0.03, d * 0.52], [0, head, d + 0.13], 0.21, 0.13, coat, 9)
    blob(0, head, d + 0.17, 0.149, 0.188, 0.208, wool ? black : coat, 2, 0.01)
    blob(
      0,
      head - 0.09,
      d + 0.346,
      small ? 0.08 : 0.123,
      0.094,
      horse ? 0.17 : 0.118,
      bull ? 0xe5ab91 : coat,
      1,
      0.007,
    )
    blob(
      0,
      head - 0.06,
      d + (horse ? 0.498 : 0.437),
      0.072,
      0.055,
      0.044,
      black,
      1,
    )
    for (const s of [-1, 1]) {
      blob(
        0.117 * s,
        head + 0.046,
        d + 0.282,
        0.035,
        0.036,
        0.035,
        black,
        1,
        0.004,
      )
      post(
        [s * 0.083, head + 0.12, d + 0.112],
        [s * 0.19, head + (small ? 0.53 : 0.267), d + 0.07],
        0.067,
        0.02,
        coat,
        7,
      )
      if (kind === 'deer') {
        post(
          [s * 0.083, 1.57, 0.67],
          [s * 0.26, 1.96, 0.47],
          0.028,
          0.011,
          0x52311e,
        )
        post(
          [s * 0.18, 1.79, 0.55],
          [s * 0.31, 1.92, 0.72],
          0.018,
          0.008,
          0x52311e,
        )
      }
      if (bull)
        for (let k = 0; k < 3; k++)
          blob(
            s * 0.255,
            y + 0.1 * cos(k),
            -0.3 + k * 0.28,
            0.084,
            0.15,
            0.121,
            black,
            1,
          )
    }
    if (wool)
      for (let k = 0; k < 23; k++)
        blob(
          0.15 * cos(k * 2.4),
          y + 0.13 + 0.1 * sin(k),
          0.38 * cos(k * 1.3),
          0.2,
          0.18,
          0.18,
          coat,
          1,
        )
    if (horse) {
      // Withers, hindquarters, forelock and a tapered tail.
      for (const s of [-1, 1]) {
        blob(s * 0.099, y + 0.016, -0.31, 0.182, 0.266, 0.262, coat, 2, 0.017)
        blob(s * 0.093, y + 0.012, 0.262, 0.174, 0.27, 0.237, coat, 2, 0.013)
        blob(s * 0.066, head - 0.051, d + 0.48, 0.023, 0.018, 0.021, black, 1)
        for (let i = 0; i < 3; i++) {
          const a = [s * 0.058, y + 0.109, -0.41]
          const b = [s * (0.047 + i * 0.016), y - 0.061, -0.641]
          post(a, b, 0.068, 0.059, black, 7)
          post(
            b,
            [
              s * (0.071 + i * 0.014),
              y - 0.592 + i * 0.071,
              -0.734 + i * 0.058,
            ],
            0.061,
            0.021,
            black,
            7,
          )
        }
      }
      if (j !== 1)
        blob(0, head + 0.026, d + 0.364, 0.05, 0.139, 0.026, 0xffe1bb, 1, 0.021)
      blob(0, head + 0.154, d + 0.17, 0.079, 0.095, 0.153, black, 1)
      for (let k = 0; k < 8; k++)
        blob(0, 1.02 + k * 0.075, 0.28 + k * 0.028, 0.095, 0.125, 0.12, black)
    }
    if (kind === 'squirrel') blob(0, 0.89, -0.39, 0.22, 0.54, 0.18, coat, 1)
    else if (kind === 'rabbit')
      blob(0, 0.54, -0.32, 0.15, 0.16, 0.15, 0xfff4d2, 1)
    else
      post(
        [0, y + 0.1, -d * 0.9],
        [0, y - 0.36, -d - 0.08],
        0.056,
        0.084,
        horse ? black : coat,
      )
  })
  for (let k = 0; k < 4; k++)
    group(id + 'leg' + k, () => {
      const z = k < 2 ? 0.07 : -0.04
      post([0, 0, 0], [0, -y * 0.52, z], small ? 0.093 : 0.079, 0.047, coat, 7)
      const sock = horse && (j + k) % 3 === 0
      blob(0, -y * 0.52, z, 0.059, 0.078, 0.056, coat, 1, 0.017)
      post([0, -y * 0.52, z], [0, -y * 0.81, z * 0.25], 0.052, 0.041, coat, 7)
      post(
        [0, -y * 0.81, z * 0.25],
        [0, -y, 0],
        0.042,
        0.039,
        sock ? 0xfce8d6 : coat,
        7,
      )
      blob(0, -y, 0.026, 0.057, 0.057, 0.086, black, 0)
    })
}
export function habitats() {
  seeded(467, () => {
    for (const [key, kind] of [
      ['ranch', 'horse'],
      ['dairy', 'cow'],
      ['deer', 'deer'],
      ['camp', 'rabbit'],
      ['oak', 'squirrel'],
      ['wild', 'sheep'],
      ['cloud', 'deer'],
      ['park', 'rabbit'],
      ['garden', 'squirrel'],
      ['pass', 'horse'],
    ]) {
      const site = places.find((p) => p.kind === key)
      for (let j = 0; j < 3; j++) {
        const id = 'animal' + herds.length
        const slot = pasture[key]?.[j]
        const [dx, dz] = slot || [-(j + 1) * 2.9, site.depth - 5]
        const u = site.look[0] + site.c * dx + site.s * dz
        const v = site.look[1] - site.s * dx + site.c * dz
        animal(kind, id, j)
        herds.push({
          u,
          v,
          id,
          kind,
          i: herds.length,
          range: slot ? 0.68 : 1.13,
        })
      }
    }
    for (let i = 0; i < 32; i++)
      group('flowerpot' + i, () => {
        for (let j = 0; j < 13; j++) {
          const x = rnd(-0.38, 0.38),
            z = rnd(-0.38, 0.38),
            h = rnd(0.34, 0.68)
          pole(x, -0.07, z, h, 0.014, 0.009, 0x4b7036, 4)
          blob(
            x,
            h - 0.05,
            z,
            0.079,
            0.062,
            0.09,
            j % 2 ? 0xffc343 : 0xd44738,
            0,
            0.06,
            0.056,
          )
        }
      })
  })
}
export function roam(models, s, t, dt) {
  for (const a of herds) {
    const { id, u, v, kind, i } = a,
      b = models[id],
      dist = (u - s.x) ** 2 + (v - s.z) ** 2
    const show = dist < 62 ** 2 && !s.room
    b.visible = show
    const small = kind === 'rabbit' || kind === 'squirrel'
    const scale = species[kind][1],
      h = small ? 0.51 : 0.84
    const phase = t * 0.29 + i * 3.2,
      walk = cos(phase) > 0.21 || dist < 16
    const dx = u - s.x,
      dz = v - s.z,
      d = Math.sqrt(dist) || 1
    const flee = Math.min(1, Math.max(0, (4 - d) * 0.5))
    const x = u + a.range * ((1 - flee) * sin(phase) + (flee * dx) / d),
      z = v + a.range * ((1 - flee) * cos(phase) + (flee * dz) / d)
    if (show) {
      const yaw = flee > 0 ? Math.atan2(dx, dz) : phase + PI / 2
      const y =
        height(x, z) + (small && walk ? 0.091 * Math.abs(sin(t * 6)) : 0)
      b.position.set(x, y, z)
      b.rotation.set(walk ? 0 : 0.061 * sin(t + i), yaw, 0, 'YXZ')
      b.scale.setScalar(scale)
    }
    for (let k = 0; k < 4; k++) {
      const leg = models[id + 'leg' + k]
      leg.visible = show
      if (!show) continue
      const l = k % 2 ? 1 : -1,
        m = k < 2 ? 1 : -1
      const angle = walk ? 0.42 * l * m * sin(t * (flee ? 10 : 6) + i) : 0
      leg.position
        .set(0.137 * l * scale, h * scale, (small ? 0.214 : 0.323) * m * scale)
        .applyAxisAngle(leg.up, b.rotation.y)
        .add(b.position)
      leg.rotation.set(angle, b.rotation.y, 0, 'YXZ')
      leg.scale.setScalar(scale)
    }
  }
  for (let i = 0; i < 32; i++) {
    const p = game.flowers?.[i],
      m = models['flowerpot' + i]
    m.visible = !!p && !s.room
    if (p) m.position.set(p[0], height(...p), p[1])
  }
}
