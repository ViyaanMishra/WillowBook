import {
  sin,
  cos,
  clamp,
  hypot,
  mix,
  smooth,
  PI,
  tau,
  blocks,
} from './geometry.js'
import { walkHeight } from './valley.js'
import { turnToward } from './population.js'

export function follow(camera, s, dx, dz, dt) {
  const { yaw } = s
  const tr = s.ride?.transfer
  const blend = tr ? smooth(0, 1, tr.p) : s.ride ? 1 : 0
  const x = tr ? mix(tr.spot.x, s.x, blend) : s.x,
    z = tr ? mix(tr.spot.z, s.z, blend) : s.z
  const flight = clamp((s.eye - 1.708) / (36 - 1.708))
  if (!s.aerial && flight < 0.01) s.pitch = clamp(s.pitch, -1.23, 0.28)
  const speed = s.aerial || !dt ? 0 : hypot(dx, dz) / dt
  const ease = 1 - Math.exp(-dt * 16)
  s.walk = mix(s.walk, clamp(speed / 0.95), ease)
  s.run = mix(s.run, clamp((speed - 2.45) / 2.8), ease)
  s.phase += (tau * speed * dt) / (1.38 + 1.31 * s.run)
  if (s.ride) {
    s.facing = s.ride.yaw
    s.walk = 0
    s.run = 0
  } else if (s.aerial || s.facing == null) s.facing = yaw + PI
  if (!s.ride && speed > 0.01)
    s.facing = turnToward(s.facing, Math.atan2(dx, dz), ease)
  // Sweep from the player's shoulders outwards. Pull in immediately at walls,
  // but ease back out so the camera doesn't pop past every post in a fence.
  // Keep the road in view while the rider rises over a crest.
  const pitch = s.pitch,
    h = mix(
      walkHeight(x, z) + 1.34,
      (s.ride?.floor ?? 0) +
        1.08 -
        Math.min(0.21, (s.ride?.clearance || 0) * 0.42),
      blend,
    )
  const distance = s.distance + (s.ride?.v ?? 0) * 0.115
  const shoulder = mix(0.123, 0.042, blend) * cos(pitch)
  const u = sin(yaw) * cos(pitch) + cos(yaw) * shoulder,
    v = cos(yaw) * cos(pitch) - sin(yaw) * shoulder,
    w = -sin(pitch)
  let limit = distance
  const desired = mix(s.boom ?? distance, distance, 1 - Math.exp(-dt * 8))
  if (flight < 0.94) {
    for (let d = 0.1; d < desired + 0.1; d += 0.1) {
      let px = x + d * u,
        pz = z + d * v,
        y = h + d * w
      if (y < walkHeight(px, pz) + 0.26 || blocks(px, pz, y - 0.17)) {
        limit = Math.max(0, d - 0.11)
        break
      }
    }
  }
  s.boom = Math.min(limit, desired)
  s.obscured = s.boom < 0.84
  const arm = s.boom * (1 - flight)
  s.cameraX = x + arm * u
  s.cameraZ = z + arm * v
  camera.position.set(
    s.cameraX,
    mix(h, 37.2, flight) + arm * w + 0.31 * clamp(1.38 - s.boom) * (1 - flight),
    s.cameraZ,
  )
  camera.rotation.set(pitch, yaw, 0, 'YXZ')
  return Math.floor(s.phase / PI)
}
