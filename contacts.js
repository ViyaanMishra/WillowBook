import { radiusX, radiusZ } from './regions.js'
import { nearbySolids } from './geometry.js'
import { walkHeight } from './valley.js'
import { edge, gates, deckGap } from './plan.js'
const { sin, cos, abs, min, max, hypot, ceil } = Math
export const within = (x, z) => abs(x) < radiusX && abs(z) < radiusZ

// A positive depth is penetration. The normal points towards free space.
function disk(dx, dz, r) {
  if (!(dx * dx + dz * dz < r * r)) return null
  const d = hypot(dx, dz)
  return d
    ? { depth: r - d, nx: dx / d, nz: dz / d }
    : { depth: r, nx: 1, nz: 0 }
}
function box(dx, dz, w, d, r) {
  const x = abs(dx) - w,
    z = abs(dz) - d
  if (x >= r || z >= r) return null
  if (x > 0 && z > 0) return disk(Math.sign(dx) * x, Math.sign(dz) * z, r)
  if (x > z) return { depth: r - x, nx: dx < 0 ? -1 : 1, nz: 0 }
  return { depth: r - z, nx: 0, nz: dz < 0 ? -1 : 1 }
}
function deeper(a, b) {
  return b && (!a || b.depth > a.depth) ? b : a
}

// Combine the deck and bank before eroding by the footprint radius. Treat
// the parapets and end pillars separately so diagonally entering a bridge
// cannot trip over an invisible rectangle at the end of the road.
function ground(x, z) {
  let dist = edge(x, z) - 0.5
  if (dist < 1.5) {
    for (const [a, b, l, w] of gates)
      dist = max(dist, min(w + 0.18 - abs(x - a), l + 0.65 - abs(z - b)))
    dist = max(dist, deckGap(x, z))
    dist = max(dist, min(1.23 - abs(z - 22), 4.65 - abs(x + 30.2)))
  }
  const end = min(radiusX - abs(x), radiusZ - abs(z))
  return min(end, dist)
}
export function worldContact(x, z, r) {
  let hit = null
  const gap = ground(x, z)
  if (gap < r) {
    const dx = ground(x + 0.003, z) - ground(x - 0.003, z),
      dz = ground(x, z + 0.003) - ground(x, z - 0.003)
    const n = hypot(dx, dz)
    hit = { depth: r - gap, nx: n ? dx / n : 0, nz: n ? dz / n : 1 }
  }
  let floor
  for (const b of nearbySolids(x, z)) {
    const dx = x - b.x,
      dz = z - b.z
    const u = dx * b.c - dz * b.s,
      v = dx * b.s + dz * b.c
    if (abs(u) >= b.w + r || abs(v) >= b.d + r) continue
    if (b.h && b.h < (floor ??= walkHeight(x, z)) + 0.16) continue
    const q = b.round ? disk(u, v, r + b.w) : box(u, v, b.w, b.d, r)
    if (q && (!hit || q.depth > hit.depth)) {
      hit = {
        depth: q.depth,
        nx: q.nx * b.c + q.nz * b.s,
        nz: q.nz * b.c - q.nx * b.s,
      }
    }
  }
  return hit
}

// Overlapping discs follow the two tyres, carrier, feet and swept bars.
// The smaller contact at each tip lets the wheels get close to a wall.
const profile = [
  [-0.785, 0.165],
  [-0.55, 0.21],
  [-0.3, 0.277],
  [0, 0.29],
  [0.29, 0.36],
  [0.575, 0.2],
  [0.786, 0.137],
]
export function bikeContact(x, z, yaw, traffic = [], pad = 0) {
  const s = sin(yaw),
    c = cos(yaw)
  let hit = null
  for (const [offset, r] of profile) {
    const X = x + s * offset,
      Z = z + c * offset
    let q = worldContact(X, Z, r + pad)
    for (const p of traffic) {
      const d = disk(X - p.x, Z - p.z, r + 0.31 + pad)
      if (d) {
        d.person = p
        q = deeper(q, d)
      }
    }
    if (q && (!hit || q.depth > hit.depth)) {
      hit = q
      hit.offset = offset
    }
  }
  return hit
}

// Same shape, queried in reverse by walking villagers and the player.
export function againstBike(x, z, b, r = 0.31) {
  if (!b || abs(b.x - x) > 1.6 || abs(b.z - z) > 1.6) return null
  const s = sin(b.yaw),
    c = cos(b.yaw)
  let hit = null
  for (const [k, w] of profile)
    hit = deeper(hit, disk(x - b.x - k * s, z - b.z - k * c, r + w))
  return hit
}
export function walkingContact(x, z, parked, people = []) {
  let hit = deeper(worldContact(x, z, 0.26), againstBike(x, z, parked, 0.27))
  for (const p of people) hit = deeper(hit, disk(x - p.x, z - p.z, 0.58))
  return hit
}
export function walkStep(state, dx, dz, people) {
  const n = ceil(hypot(dx, dz) / 0.075)
  for (let j = 0; j < n; j++) {
    const X = state.x,
      Z = state.z
    let x = X + dx / n,
      z = Z + dz / n
    for (let k = 0; k < 5; k++) {
      const hit = walkingContact(x, z, state.parked, people)
      if (!hit) {
        state.x = x
        state.z = z
        break
      }
      if (hit.depth > 0.09) {
        // A guided walk or a crowd update can end inside a moving obstacle.
        // Permit steps out of an existing overlap, never deeper into it.
        const prev = walkingContact(X, Z, state.parked, people)
        if (prev && hit.depth < prev.depth && !worldContact(x, z, 0.26)) {
          state.x = x
          state.z = z
        }
        break
      }
      x += (hit.depth + 0.0001) * hit.nx
      z += (hit.depth + 0.0001) * hit.nz
    }
  }
}
export function clearTransfer(x, z, u, v, people = []) {
  const n = max(1, ceil(hypot(u - x, v - z) / 0.07))
  for (let i = 0; i <= n; i++)
    if (
      walkingContact(x + ((u - x) * i) / n, z + ((v - z) * i) / n, null, people)
    )
      return false
  return abs(walkHeight(x, z) - walkHeight(u, v)) < 0.31
}
