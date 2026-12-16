import {
  box,
  panel,
  blob,
  post,
  pole,
  solid,
  local,
  group,
  seeded,
  world,
  rnd,
  rect,
  blocks,
  PI,
  cos,
  sin,
} from './geometry.js'
import { lots, lane, edge, gates, homes, threshold } from './plan.js'
import { excursions } from './regions.js'
import { height, walkHeight } from './valley.js'
import { lightAt } from './radiance.js'
import { home } from './buildings.js'
import { gardensAt, farmBelts } from './gardens.js'
import { custom, civic, frontage, streets, villageHouse } from './towns.js'
import { landscape, outcrop } from './landscape.js'
import { harbour } from './harbour.js'
import {
  vergeTrees,
  ground,
  lantern,
  border,
  clump,
  flag,
  fence,
  tub,
} from './craft.js'
import { tree } from './woodland.js'
const wood = 0x693b28,
  trim = 0xb06937,
  stone = 0x978777,
  cream = 0xffedbe,
  brass = 0xd59139,
  iron = 0x293e42,
  water = 0x56c5c8
export const buildings = [],
  doors = [],
  restPoints = []
const motion = []
const design = (name, fn) => {
  const id = 'feature' + motion.length
  group(id, fn)
  motion.push({ id, name })
}
function lamp(x, z) {
  pole(x, 0, z, 2.8, 0.087, 0.055, iron)
  box(x, 2.8, z, 0.34, 0.46, 0.34, 0xffcf61)
  pole(x, 3.03, z, 0.29, 0.36, 0.02, iron, 4)
  lightAt(x, 2.81, z, 0.8)
}
function bench(x, z) {
  for (let k of [-1, 1]) box(x + k * 0.81, 0.17, z, 0.17, 0.65, 0.57, iron)
  for (let k = 0; k < 3; k++)
    box(x, 0.5, z - 0.2 + k * 0.2, 2.24, 0.09, 0.18, trim)
  for (let k = 0; k < 2; k++)
    box(x, 0.74 + 0.2 * k, z - 0.28, 2.24, 0.16, 0.09, wood)
  solid(x, z, 2.2, 0.6, 1.05)
  const [u, , v] = world(x, 0, z + 0.75)
  restPoints.push([u, v])
}
function gateway() {
  for (const [x, z, l, w, r] of gates.slice(2)) {
    for (let k = -20; k < 20; k++) {
      let a = z + k * 0.5,
        b = a + 0.5,
        y = walkHeight(x, a),
        h = walkHeight(x, b)
      box(
        x,
        (y + h) / 2 - 0.14,
        a + 0.25,
        4.26,
        0.27,
        0.509,
        k % 2 ? trim : wood,
        -Math.atan2(h - y, 0.5),
        0,
      )
      for (const s of [-1, 1]) {
        const u = x + s * 2
        if (k % 4 === 0) pole(u, -0.35, a, y + 1.5, 0.155, 0.112, wood)
        post([u, y + 1, a], [u, h + 1, b], 0.085, 0.085, wood, 5)
      }
    }
    for (const s of [-1, 1]) {
      solid(x + s * 2, z, 0.22, l * 2, 3.3)
      for (const t of [-1, 1])
        local(x + s * 2, 1.42, z + t * 9.9, 0, () => lamp(0, 0))
    }
  }
}
function tower(beacon, broken = false) {
  pole(0, -1.9, 0, 10, 2.42, 1.92, stone, 12)
  for (let k = 0; k < 5; k++)
    pole(
      0,
      k * 1.75,
      0,
      0.15,
      2.42 - k * 0.09,
      2.48 - k * 0.09,
      beacon ? 0xb4472a : cream,
      12,
    )
  pole(0, 7.95, 0, 0.46, 2.52, 2.47, iron, 12)
  for (let j = 0; j < 12; j++) {
    const a = (j * PI) / 6
    if (broken)
      box(2.18 * cos(a), 8.63, 2.18 * sin(a), 0.61, rnd(0.5, 1.38), 0.6, stone)
    else pole(2.29 * cos(a), 8.38, 2.29 * sin(a), 1, 0.045, 0.045, iron, 5)
    if (j % 3 === 0) local(0, 0, 0, a, () => rect(0, 4, 2.21, 0.56, 1.52, 13))
  }
  if (!broken) {
    pole(0, 8.39, 0, 1.88, 1.37, 1.37, 0xffcf61, 12)
    pole(0, 10.27, 0, 1.84, 2.17, 0, beacon ? 0xb4472a : 0x405473, 12)
    lightAt(0, 9, 0)
  }
  box(0, 1.22, 2.36, 1.34, 2.59, 0.21, wood)
  solid(0, 0, 4.9, 4.9, 12, false, true)
}
function arch(x, h, color) {
  for (const s of [-1, 1])
    box(x + s * 2.72, h * 0.28 - 1, 0, 1, h * 0.56 + 2.1, 2.8, color)
  for (let j = 0; j < 14; j++) {
    let a = ((j + 0.5) * PI) / 14
    box(
      x + 2.68 * cos(a),
      h * 0.55 + 2.68 * sin(a),
      0,
      1.08,
      0.65,
      2.98,
      j % 3 ? color : 0xb7a58a,
      a,
    )
  }
}
function sceneAt(p, i) {
  const { kind: k, region: r } = p
  const [x, z] = p.look,
    y = k === 'rope' ? p.grade : Math.max(0.56, height(x, z)),
    a = p.angle + PI
  if (custom[k]) {
    buildings.push(
      Object.assign([x, z, a, ...custom[k], 0], {
        openFrame: k === 'station' || k === 'glass',
      }),
    )
    local(x, y, z, a, () => civic(k))
  } else if (p.indoor && !['tower', 'beacon'].includes(k)) {
    const style = [1, 2, 4, 0, 3, 4, 1, 4][r - 1]
    let spec
    local(x, y, z, a, () => {
      spec = villageHouse(k)
    })
    const house = [x, z, a, ...(spec || [6.6, 6, 4.8]), style]
    if (!spec) home(...house)
    buildings.push(house)
    local(x, y, z, a, () => {
      frontage(k)
      if (k === 'mill') {
        local(-x * cos(a) + z * sin(a), -y, -x * sin(a) - z * cos(a), -a, () =>
          design('wheel', () => {
            for (let j = 0; j < 14; j++)
              local(0, 0, 0, (j * PI) / 7, () => {
                box(0, 0, 1.88, 1.27, 0.22, 0.8, wood)
                box(0, 0, 0.95, 0.19, 0.19, 2, trim)
              })
          }),
        )
        motion.at(-1).axis = [x + 4.34 * cos(a), y + 2.04, z - 4.34 * sin(a), a]
      }
    })
  }
  local(x, y, z, a, () => {
    landscape(k)
    harbour(k, y)
    streets(k, bench)
    gardensAt(k)
    if (k === 'beacon' || k === 'tower') {
      tower(k === 'beacon', k === 'tower')
      for (const s of [-1, 1]) {
        if (k === 'beacon') {
          for (let j = 0; j < 4; j++)
            outcrop(
              (4.46 + j * 1.61) * s,
              -1 + cos(j),
              1.73,
              1.23 + 0.77 * sin(j * 2),
              1.92,
            )
          fence(s * 2.78, 4.33, s * 8.3, 2.23, 4, cream)
        } else {
          box(s * 4.78, 0.9, 0, 5.21, 3.23, 1.68, stone)
          for (let j = 0; j < 4; j++)
            box(s * (3.26 + j * 1.24), 2.83, 0, 0.72, 1.03, 1.51, stone)
          flag(1.31 * s, 8.48, 1.3, 0xae3434)
        }
        border(s * 3, 3, s * 8, 3.76, 18, 75)
      }
    } else if (k === 'castle') {
      for (const s of [-1, 1]) local(s * 4.8, 0, 0, 0, () => tower(false, true))
      arch(0, 7, stone)
      for (let s of [-1, 1]) {
        flag(s * 4.63, 8.36, 0, 0xae3434)
        for (let j = 0; j < 7; j++) {
          box(
            s * (7 + j * 0.81),
            0.81,
            -j * 0.31,
            0.86,
            4.31 - j * 0.45,
            1.61,
            stone,
          )
          blob(
            s * (6 + j * 0.58),
            0.32,
            2 + 0.6 * sin(j),
            1.12,
            0.72,
            0.82,
            0x797975,
            1,
            0.22,
          )
        }
        border(s * 4, 2.44, s * 8, 2.98, 21, 33)
      }
    } else if (['tunnel', 'aqueduct'].includes(k)) {
      arch(0, 7, stone)
      if (k === 'aqueduct') {
        arch(-5.6, 7, stone)
        arch(5.6, 7, stone)
        box(0, 7, 0, 17.8, 1.2, 3, stone)
        for (let s of [-1, 1]) {
          box(0, 7.83, s * 1.28, 18, 0.74, 0.32, cream)
          border(s * 2.42, 2, s * 8.63, 2.54, 26, 33)
        }
      }
      if (k === 'tunnel') {
        for (let side of [-1, 1]) {
          for (let i = 0; i < 4; i++)
            outcrop(side * (5 + i * 1.52), -1 - i, 2.82, 8 - i, 3.96)
          box(0.74 * side, 0.113, 3, 0.103, 0.148, 11, iron)
          pole(2.63 * side, -0.46, 3.5, 3, 0.087, 0.087, iron)
          lantern(2.63 * side, 2.54, 3.5)
        }
        for (let i = -2; i < 14; i++)
          box(0, 0.021, i * 0.58, 2.31, 0.127, 0.24, wood)
        box(0, 2, -1.61, 5.5, 7.65, 0.14, 0x252630)
        solid(0, -1.6, 6, 0.16, 7)
      }
      for (const s of [-1, 1]) solid(s * 2.72, 0, 1, 3, 5)
    } else if (k === 'fountain') {
      pole(0, -0.91, 0, 1.54, 2.53, 2.53, stone, 18)
      pole(0, 0.63, 0, 0.09, 2.3, 2.31, water, 18)
      pole(0, 0.65, 0, 1.9, 0.49, 0.22, stone, 10)
      pole(0, 2.42, 0, 0.42, 0.56, 1.29, cream, 14)
      blob(0, 3.04, 0, 0.45, 0.45, 0.45, brass, 1)
      solid(0, 0, 5, 5, 3, false, true)
      for (const s of [-1, 1]) bench(s * 3.23, 2.25)
    }
    // Small framed wayfinding boards on the approach, clear of the vista.
    const sx = k === 'alley' ? -2.94 : k === 'cove' ? -7.12 : -5.19,
      sz = Math.min(8.81, p.depth - 4.1)
    local(sx, ground(sx, sz), sz, 0.33, () => {
      for (const side of [-1, 1]) {
        box(side * 1.14, 0.61, 0, 0.117, 1.83, 0.149, wood)
        box(side * 1.14, 1.55, 0, 0.16, 0.083, 0.192, trim)
      }
      group('fine', () => {
        for (let j = -4; j <= 4; j++)
          clump(
            j * 0.34,
            0.26 + 0.16 * sin(j),
            0.42 + 0.21 * cos(j),
            j % 3 ? 73 : 12,
            0xbca572,
          )
      })
      box(0, 1.19, 0, 2.68, 0.56, 0.147, wood)
      box(0, 1.51, 0, 2.9, 0.096, 0.27, trim)
      const u = (i % 2) * 0.5,
        v = Math.floor(i / 2) / 40
      panel(
        0x969696,
        [
          [-1.29, 0.959, 0.079],
          [1.29, 0.959, 0.079],
          [1.29, 1.421, 0.079],
          [-1.29, 1.421, 0.079],
        ],
        [
          [u + 0.002, v + 0.024, 26],
          [u + 0.498, v + 0.024, 26],
          [u + 0.498, v + 0.001, 26],
          [u + 0.002, v + 0.001, 26],
        ],
      )
    })
  })
  if (k === 'oak') tree(x, z, 1.75, 'oak')
  // Silhouette trees frame the view from the road, outside the entrance.
  if (
    [
      'rose',
      'ranger',
      'park',
      'lake',
      'deer',
      'creek',
      'cottage',
      'camp',
      'spring',
      'mill',
      'falls',
      'farm',
      'mushroom',
      'cafe',
      'garden',
      'wild',
      'rope',
      'firefly',
      'inn',
      'ranch',
    ].includes(k)
  ) {
    for (const side of [-1, 1]) {
      const u = x + p.c * side * 9.4 + p.s * 3.56,
        v = z - p.s * side * 9.4 + p.c * 3.56
      if (edge(u, v) < 2 || lane(u, v) < 2 || blocks(u, v)) continue
      tree(
        u,
        v,
        side > 0 ? 0.89 : 0.71,
        ['lake', 'creek', 'spring'].includes(k) && side === 1
          ? 'willow'
          : 'birch',
      )
    }
  }
  if (p.indoor) {
    const apron =
      k === 'stars'
        ? 5.89
        : k === 'station'
          ? 4.01
          : k === 'beacon' || k === 'tower'
            ? 3.52
            : 4.39
    doors.push({ ...p, entry: [x + sin(a) * apron, z + cos(a) * apron] })
  }
}
export function frontier() {
  seeded(97821, () => {
    gateway()
    for (const [j, name, kind] of [
      [0, 'Meadow Cottage', 'home'],
      [4, 'Willowbrook Stores', 'shop'],
      [8, 'Post Office', 'mail'],
      [11, 'Village Bakery', 'bread'],
    ]) {
      const entry = threshold(homes[j], 1.2)
      doors.push({
        name,
        kind,
        entry,
        goal: entry,
        region: 0,
        look: homes[j].slice(0, 2),
      })
    }
    for (let j = 0; j < excursions.length; j++) sceneAt(excursions[j], 16 + j)
    farmBelts()
    vergeTrees()
    for (const [i, h] of lots.entries()) {
      buildings.push(h)
      home(...h)
      const [x, z, a, w, d] = h
      local(x, height(x, z), z, a, () => {
        for (const side of [-1, 1]) {
          const u = side * (w * 0.5 - 0.68)
          if (i % 3 === 0)
            fence(side * 1.42, 5.41, side * 4.58, 5.41, 3, i % 2 ? cream : wood)
          group('fine', () =>
            border(
              u,
              d * 0.5 + 0.36,
              u * 0.63,
              d * 0.5 + 1.56,
              6,
              i % 2 ? 12 : 74,
            ),
          )
        }
        if (i % 4 === 1) tub(1.69, 0, 3.92, 0.73)
      })
    }
  })
}
export function animateFrontier(models, t) {
  for (const m of motion)
    if (m.axis) {
      const [x, y, z, a] = m.axis,
        o = models[m.id]
      o.position.set(x, y, z)
      o.rotation.set(t * 0.48, a, 0, 'YXZ')
    }
}
