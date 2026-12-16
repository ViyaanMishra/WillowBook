import { sample, height } from './valley.js'
import { edge, lane, yard } from './plan.js'
import { rnd, reseed, groundQuad, setTileSize, finish } from './geometry.js'
setTileSize(48)
onmessage = ({ data: [i, j] }) => {
  reseed((i * 2017 + j * 13331) ^ 90171)
  let row
  const x = i * 48,
    z = j * 48
  const meadow = []
  // Sample boundaries identically for adjacent terrain pages.
  for (let u = x; u <= x + 48; u++) {
    const next = []
    for (let v = z; v <= z + 48; v++) {
      reseed(((u * 1234307) ^ (v * 865399)) >>> 0)
      const p = sample(u, v)
      const k = v - z
      if (row && k) {
        const corners = [row[k - 1], row[k], p, next[k - 1]]
        groundQuad(
          corners,
          Math.round(corners.reduce((a, q) => a + q[3][2], 0) * 0.25),
        )
      }
      next.push(p)
    }
    row = next
  }
  for (let n = 0; n < 2820; n++) {
    const u = x + rnd(0, 48),
      v = z + rnd(0, 48)
    if (edge(u, v) < 0.68 || lane(u, v) < 0.22 || yard(u, v)) continue
    meadow.push(
      u,
      height(u, v) - 0.024,
      v,
      rnd(0, 6.28),
      rnd(0.61, 1.21) *
        (0.92 +
          0.26 * Math.cos(u * 0.42 + v * 0.39) +
          0.19 * Math.sin(v * 0.93 - u * 0.23)),
    )
  }
  const grass = new Float32Array(meadow)
  const meshes = [],
    buffers = [grass.buffer]
  finish(
    {
      add({ geometry: g }) {
        const a = Object.values(g.attributes).map((attr) => attr.array)
        a.push(g.index.array)
        buffers.push(...a.map((v) => v.buffer))
        meshes.push(a)
      },
    },
    {},
  )
  postMessage({ i, j, meshes, grass }, buffers)
}
