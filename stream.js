import * as T from 'three'
import { height } from './valley.js'
import { limb } from './woodland.js'
import { yard, lane, edge } from './plan.js'
import {
  surface,
  tint,
  discardAfterUpload,
  blocks,
  collider,
  seeded,
  rnd,
  local,
  group,
  pole,
  spray,
  blob,
} from './geometry.js'
import { regionAt } from './regions.js'
const groves = new Map()
function pine() {
  limb(
    [
      [0, -0.75, 0],
      [0, 0.27, 0],
      [0.12, 3, 0],
      [0.04, 8, 0.12],
    ],
    [0.5, 0.24, 0.17, 0.03],
    8,
  )
  for (let j = 0; j < 13; j++) {
    const a = j * 2.4,
      h = 1.5 + j * 0.44,
      w = 2.34 - j * 0.147
    const x = Math.cos(a),
      z = Math.sin(a)
    postBranch(x, z, h, w)
    for (let n = -2; n <= 2; n++) {
      const t = a + n * 0.36
      spray(
        Math.cos(t) * w * 0.69,
        h - 0.5 + Math.abs(n) * 0.14,
        Math.sin(t) * w * 0.69,
        w * 1.35,
        1.95 - j * 0.046,
        Math.PI / 2 - t,
        -w * 0.55,
        31,
        n % 2 ? 0x325944 : 0x507443,
        0.086,
      )
    }
  }
}
function postBranch(x, z, h, w) {
  limb(
    [
      [0, h + 0.32, 0],
      [x * w * 0.77, h, z * w * 0.77],
    ],
    [0.068, 0.019],
    4,
  )
}
function oak() {
  limb(
    [
      [0, -0.73, 0],
      [0, 0.26, 0],
      [0.19, 2.6, 0.15],
      [-0.12, 4.5, 0],
    ],
    [0.58, 0.32, 0.23, 0.11],
    8,
  )
  for (let j = 0; j < 10; j++) {
    const a = j * 2.4,
      h = 2.62 + j * 0.25,
      w = 2.52 - j * 0.126,
      x = Math.cos(a) * w,
      z = Math.sin(a) * w
    limb(
      [
        [0.1, 2.08 + j * 0.16, 0.08],
        [x * 0.61, h + 0.4, z * 0.61],
        [x, h + 1.4, z],
      ],
      [0.134, 0.079, 0.018],
      5,
    )
    for (let k = 0; k < 5; k++)
      spray(
        x,
        h + Math.sin(k) * 0.46,
        z,
        3.2,
        2.78,
        a + k * 1.27,
        1.19,
        29,
        k % 2 ? 0x4e7034 : 0x809346,
        0.14,
      )
  }
}
function tuft() {
  // Small bent blades break up the silhouette of the scanned clumps.
  for (let i = 0; i < 7; i++) {
    const x = rnd(-0.41, 0.41),
      z = rnd(-0.41, 0.41),
      a = i * 2.4,
      h = rnd(0.11, 0.38),
      u = 0.019 * Math.cos(a),
      v = 0.019 * Math.sin(a)
    const n = [0.29 * Math.sin(a), 0.87, 0.29 * Math.cos(a)]
    surface(
      [
        [x - u, -0.067, z - v],
        [x + u, -0.067, z + v],
        [x + v * 6, h, z + u * 6],
      ],
      [0x425327, 0x455b2c, 0x9eaf54],
      [n, n, n],
      [0, 0, 0.071],
    )
  }
  for (let j = 0; j < 3; j++)
    spray(0, -0.045, 0, 0.83, 0.39, j * 1.06, 0.092, 71 + j, 0x9dab71, 0.087)
}
const templates = [
  pine,
  oak,
  tuft,
  () => blob(0, 0.07, 0, 0.52, 0.39, 0.67, 0x797975, 1),
  () => {
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4
      spray(
        0.54 * Math.cos(a),
        -0.14,
        0.54 * Math.sin(a),
        1.64,
        rnd(0.63, 1.58),
        a,
        0.49,
        j % 3 ? 33 : 74,
        j % 3 ? 0x689644 : 0xabb275,
        0.05,
      )
    }
  },
  () => {
    for (let j = 0; j < 6; j++) {
      const a = j * 2.39
      spray(
        0.31 * Math.cos(a),
        -0.05,
        0.31 * Math.sin(a),
        1.1,
        rnd(0.43, 0.84),
        a,
        0.21,
        j % 2 ? 12 : 75,
        j % 2 ? 0xeab998 : 0xc6c398,
        0.061,
      )
    }
  },
]
export function forestry(gpu) {
  seeded(7410, () => {
    if (gpu) templates.forEach((fn, k) => group('pattern' + k, fn))
    for (let i = -6; i < 6; i++)
      for (let j = -6; j < 6; j++) {
        const patches = templates.map(() => [])
        groves.set(i + ',' + j, patches)
        for (let t = 0; t < 106; t++) {
          const x = 48 * (i + rnd()),
            z = 48 * (j + rnd()),
            r = regionAt(x, z)
          if (
            !r ||
            edge(x, z) < 2 ||
            lane(x, z) < 2.35 ||
            blocks(x, z) ||
            yard(x, z, 2.3)
          )
            continue
          if (t > ([1, 4, 8].includes(r) ? 72 : r === 3 || r === 5 ? 19 : 32))
            continue
          const h = height(x, z),
            k =
              t % 5 === 1
                ? 3
                : rnd() < (r === 1 || r === 8 ? 0.91 : 0.34)
                  ? 0
                  : 1
          const a = rnd(0, 6.28),
            s = rnd(0.55, 1.58)
          if (gpu) {
            patches[k].push(x, h, z, a, s)
            if (k !== 3) {
              patches[4].push(x, h, z, a + 1.9, s * 1.12)
              const u = x + 1.92 * Math.cos(a),
                v = z + 1.92 * Math.sin(a)
              if (lane(u, v) > 0.5 && edge(u, v) > 1 && !yard(u, v))
                patches[t % 3 ? 4 : 5].push(u, height(u, v), v, a, s * 0.96)
            }
          } else if (k === 3) templates[k] && local(x, h, z, a, templates[k])
          else {
            pole(x, h - 0.4, z, 6 * s, 0.24, 0.08, 0x523b29, 5)
            for (let n = 0; n < 5; n++)
              spray(
                x,
                h + s * 1.2,
                z,
                s * 4,
                s * 5.7,
                n * 1.21,
                0.45,
                k ? 29 : 31,
                0x567747,
                0.08,
              )
          }
          if (k !== 3) collider(x, z, 0.51 * s, 0.51 * s, h + 5, true)
        }
      }
  })
}
export function startStreaming(scene, materials, models, renderer) {
  if (!renderer) return { ready() {}, step() {} }
  const patterns = templates.map((_, i) => models['pattern' + i])
  for (const p of patterns) scene.remove(p)
  const url = URL.createObjectURL(
    new Blob([SECTOR_SOURCE], { type: 'text/javascript' }),
  )
  const worker = new Worker(url)
  URL.revokeObjectURL(url)
  const loaded = new Map(),
    pending = new Set(),
    m = new T.Matrix4()
  let demanded = new Set(),
    queue = [],
    prev = '',
    resolveReady,
    rejectReady,
    initial = new Set()
  const metrics = (window.valleyMetrics = { chunks: 0, peakChunks: 0 })
  function scatter(bucket, k, arr) {
    if (!arr.length) return
    const mesh = new T.InstancedMesh(
      patterns[k].geometry,
      materials.static,
      arr.length / 5,
    )
    mesh.userData.layer = 'grove'
    mesh.userData.understory = k >= 4
    for (let n = 0; n < arr.length; n += 5) {
      m.makeRotationY(arr[n + 3])
      m.multiplyScalar(arr[n + 4])
      m.elements[15] = 1
      m.setPosition(arr[n], arr[n + 1], arr[n + 2])
      mesh.setMatrixAt(n / 5, m)
    }
    mesh.computeBoundingSphere()
    mesh.computeBoundingBox()
    mesh.boundingBox.expandByScalar(0.92)
    mesh.matrixAutoUpdate = false
    mesh.matrixWorldAutoUpdate = false
    scene.add(mesh)
    bucket.push(mesh)
  }
  function schedule() {
    while (pending.size < 3 && queue.length) {
      const { i, j, key } = queue.shift()
      if (loaded.has(key) || pending.has(key)) continue
      pending.add(key)
      worker.postMessage([i, j])
    }
  }
  // Defer grass matrices until the sector is near enough to see its
  // ground cover. Keep the seed data until then so approaching is seamless.
  function understory(bucket, d) {
    if (bucket.grass && d < 91) {
      scatter(bucket, 2, bucket.grass)
      bucket.grass = null
      bucket.at(-1).userData.understory = true
    }
  }
  let playerX = 0,
    playerZ = 0
  worker.onerror = (e) => {
    console.error(e.message)
    rejectReady?.(new Error(e.message))
  }
  worker.onmessage = ({ data: { i, j, meshes, grass } }) => {
    const key = i + ',' + j
    pending.delete(key)
    if (demanded.has(key)) {
      const bucket = []
      loaded.set(key, bucket)
      for (const data of meshes) {
        const g = new T.BufferGeometry()
        ;['position', 'normal', 'tint', 'flex', 'fabric'].forEach((name, k) =>
          g.setAttribute(name, new T.BufferAttribute(data[k], k === 3 ? 1 : 3)),
        )
        g.setIndex(new T.BufferAttribute(data[5], 1))
        g.computeBoundingSphere()
        g.computeBoundingBox()
        g.boundingBox.expandByScalar(0.92)
        discardAfterUpload(g)
        const tile = new T.Mesh(g, materials.static)
        tile.userData.layer = 'sector'
        tile.matrixAutoUpdate = false
        tile.matrixWorldAutoUpdate = false
        bucket.push(tile)
        scene.add(tile)
      }
      groves.get(key)?.forEach((list, k) => scatter(bucket, k, list))
      if (grass.length) {
        bucket.grass = grass
        understory(
          bucket,
          Math.hypot((i + 0.5) * 48 - playerX, (j + 0.5) * 48 - playerZ),
        )
      }
      metrics.chunks = loaded.size
      metrics.peakChunks = Math.max(metrics.peakChunks, loaded.size)
    }
    initial.delete(key)
    if (!initial.size) resolveReady?.()
    schedule()
  }
  function step(s) {
    const x = s.x,
      z = s.z
    playerX = x
    playerZ = z
    const stamp = Math.floor(x / 8) + ',' + Math.floor(z / 8) + ',' + s.aerial
    if (stamp === prev) return
    prev = stamp
    demanded = new Set()
    queue = []
    const lead = Math.min(22, (s.ride?.v || 0) * 2.4)
    const cx = x - Math.sin(s.yaw) * lead,
      cz = z - Math.cos(s.yaw) * lead
    for (let i = -7; i < 7; i++)
      for (let j = -7; j < 7; j++) {
        if (i >= -2 && i < 2 && j >= -2 && j < 2) continue
        const key = i + ',' + j,
          dx = (i + 0.5) * 48,
          dz = (j + 0.5) * 48
        const d = Math.hypot(dx - x, dz - z),
          adv = Math.hypot(dx - cx, dz - cz)
        if (Math.min(d, adv) > (loaded.has(key) ? 208 : 188)) continue
        demanded.add(key)
        if (loaded.has(key)) {
          understory(loaded.get(key), d)
          for (const mesh of loaded.get(key))
            mesh.visible = !mesh.userData.understory || d < 82
        } else queue.push({ key, i, j, d: adv })
      }
    for (const [key, list] of loaded)
      if (!demanded.has(key)) {
        for (const o of list) {
          scene.remove(o)
          if (o.isInstancedMesh) o.dispose()
          else o.geometry.dispose()
        }
        loaded.delete(key)
      }
    metrics.chunks = loaded.size
    queue.sort((a, b) => a.d - b.d)
    schedule()
  }
  function ready(s) {
    step(s)
    initial = new Set([
      ...pending,
      ...queue.filter((item) => item.d <= 124).map((item) => item.key),
    ])
    if (initial.size)
      return new Promise((resolve, reject) => {
        resolveReady = resolve
        rejectReady = reject
      })
  }
  return { ready, step }
}
