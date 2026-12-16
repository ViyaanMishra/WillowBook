import assert from 'node:assert/strict'
import * as T from 'three'
import { makeBike } from './bicycle.js'
import {
  cycle,
  newRide,
  clearBike,
  radius,
  beside,
  parking,
  hop,
  pedal,
} from './cycling.js'
import { west, river } from './plan.js'
import { solid, local } from './geometry.js'
import {
  walkStep,
  againstBike,
  worldContact,
  clearTransfer,
} from './contacts.js'
import { simulate } from './population.js'
const forward = { throttle: 1, brake: 0, steer: 0 },
  coast = { ...forward, throttle: 0 }
function advance(b, seconds, controls = forward, fps = 60, people = []) {
  for (let i = 0; i < Math.round(fps * seconds); i++)
    cycle(b, 1 / fps, controls, people)
  return b
}
const start = () => newRide(-2, 63, Math.PI - 0.218)
const near = (a, b, tolerance = 1e-6) =>
  assert(Math.abs(a - b) < tolerance, `${a} != ${b}`)
for (const [x, z] of [
  [0, 0],
  [-34, west],
]) {
  const b = advance(newRide(x, z + 7.25, Math.PI), 8.5)
  assert(!b.obstructed && b.z < z - 7.25, 'failed bridge crossing')
  assert(b.v > 3.5 && b.hub > 0)
}
const b = advance(start(), 2)
assert(b.v > 2 && b.phase > 3)
near(b.spin * radius, b.distance)
near(b.frontSpin, b.spin)
const { phase, spin } = b
advance(b, 0.6, coast)
assert(b.phase === phase && b.spin > spin, 'freewheel')
advance(b, 1.2, { ...coast, brake: 1 })
assert.equal(b.v, 0)
assert(b.foot > 0.98)
const z = b.z
advance(b, 1, { ...coast, brake: 0.76, back: true })
assert(b.z > z + 0.2)
const accelerating = advance(start(), 2, { ...forward, sprint: true })
assert(accelerating.v > advance(start(), 2).v)
for (const fps of [30, 60, 120]) {
  const c = advance(start(), 2, forward, fps)
  near(c.z, advance(start(), 2).z, 0.025)
  advance(c, 0.35, { ...forward, steer: 1 }, fps)
  assert(c.lean < -0.1 && c.yaw > Math.PI && c.frontSpin > c.spin)
}
const p = advance(start(), 2, forward, 60, [{ x: -1.6, z: 61.25 }])
assert(p.obstructed && p.v === 0 && p.z > 62)
assert(!clearBike(15, river(15), 0))
assert(beside(-2, 63, Math.PI))
assert(parking({ x: -2, z: 63, yaw: 0 }))
const { show, parts } = makeBike(new T.Scene())
let faces = 0
for (const m of Object.values(parts)) {
  const g = m.geometry
  faces += g.index.count / 3
  for (const a of Object.values(g.attributes))
    assert(a.array.every(Number.isFinite))
  assert(g.index.array.every((n) => n < g.attributes.position.count))
}
for (const parked of [false, true]) {
  show(b, parked, true)
  assert.equal(parts.stand.visible, parked)
  for (const o of Object.values(parts))
    assert(o.matrix.elements.every(Number.isFinite))
}
const boot = new T.Vector3(...pedal(b.phase, 1)).applyMatrix4(
  parts.chassis.matrix,
)
near(
  boot.distanceTo(new T.Vector3().setFromMatrixPosition(parts.pedal1.matrix)),
  0,
)
show(null, false, false)
assert(Object.values(parts).every((o) => !o.visible))
// Use the long approach to the eastern bridge to test the complete drivetrain.
const runway = () => newRide(117, 78, Math.PI)
const cruising = advance(runway(), 10, forward)
const sprinting = advance(runway(), 10, { ...forward, sprint: true })
assert(cruising.v * 3.6 > 30 && sprinting.v * 3.6 > 45 && sprinting.hub === 4)
const brakingDistance = (rain) => {
  const bike = runway()
  bike.v = 9
  advance(bike, 4, { brake: 1, rain })
  assert.equal(bike.v, 0)
  return bike.distance
}
assert(brakingDistance(1) > brakingDistance(0))
assert(!hop(runway()))
for (const fps of [10, 30, 60, 120]) {
  const ride = newRide(117, 35, Math.PI)
  ride.v = 6
  let flight = 0,
    peak = 0,
    impact = 0,
    takeoffs = 0
  for (let i = 0; i < fps * 2; i++) {
    const flying = ride.airborne
    cycle(ride, 1 / fps, { hop: true })
    if (ride.airborne) {
      flight += 1 / fps
      if (!flying) takeoffs++
      assert(!hop(ride), 'no extra launch while airborne')
    }
    for (const w of [ride.frontWheel, ride.rearWheel])
      assert(w.y >= w.ground - 1e-7)
    peak = Math.max(peak, ride.clearance)
    impact = Math.max(impact, ride.landing)
  }
  assert.equal(takeoffs, 1)
  near(peak, 0.315, 0.015)
  near(flight, 0.5, 0.055)
  assert(impact > 1 && ride.frontWheel.loaded && ride.rearWheel.loaded)
  near(ride.compression, 0, 0.001)
  // At sufficient speed the arched bridge curves away faster than gravity.
  const crest = newRide(0, 5, Math.PI)
  crest.v = 17
  let high = 0,
    split = false
  for (let j = 0; j < fps * 2; j++) {
    cycle(crest, 1 / fps, coast)
    high = Math.max(high, crest.clearance)
    if (crest.frontWheel.loaded !== crest.rearWheel.loaded) split = true
  }
  assert(high > 0.15 && !crest.airborne)
  if (fps >= 30) assert(split, 'staggered wheel contact')
}
const jump = runway()
jump.v = 7
assert(hop(jump))
advance(jump, 0.23, coast)
assert(jump.airborne)
const same = structuredClone(jump)
advance(jump, 0.1, { throttle: 1, sprint: true, steer: 1 })
advance(same, 0.1, { brake: 1, steer: -1 })
assert(jump.airborne && same.airborne)
near(jump.v, same.v)
near(jump.yaw, same.yaw)
near(jump.phase, same.phase)
console.log(
  'Verified sprint, wet braking, crest lift, hops, mid-air momentum and landings at 10–120 FPS',
)
solid(-2, 60, 0.95, 3, 22)
const stopped = advance(start(), 2.5)
assert(stopped.obstructed && stopped.v === 0)
console.log(
  'Verified',
  faces,
  'bicycle triangles, drivetrain, both bridges, steering, braking, backup and clearance',
)

// A very thin solid wall, tangent passes in each direction and a turned
// approach at speeds well above normal. No step can cross the fence.
solid(5, 60, 0.044, 38, 10)
for (const fps of [10, 30, 120]) {
  for (const sign of [-1, 1]) {
    const glide = newRide(
      3.5,
      sign > 0 ? 55 : 65,
      sign > 0 ? 0.23 : Math.PI - 0.23,
    )
    glide.v = 5
    for (let i = 0; i < fps * 2; i++) {
      cycle(glide, 1 / fps, forward)
      assert(clearBike(glide.x, glide.z, glide.yaw))
      assert(glide.x < 5)
    }
    assert(
      glide.v > 2 && sign * (glide.z - (sign > 0 ? 55 : 65)) > 6,
      'glancing contact must slide',
    )
  }
  const direct = newRide(0.5, 57, Math.PI / 2)
  direct.v = 14
  advance(direct, 1.8, forward, fps)
  assert(
    direct.x > 3.8 && direct.x < 4.09 && direct.v === 0 && direct.foot > 0.99,
  )
  const x = direct.x
  advance(direct, 0.8, forward, fps)
  near(direct.x, x, 0.001)
  assert.equal(direct.power, 0)
  advance(direct, 1.4, { ...coast, brake: 0.76, back: true }, fps)
  assert(direct.x < x - 0.5, 'must be able to reverse clear')
}
local(12, 0, 62, Math.PI / 4, () => solid(0, 0, 0.055, 9, 7))
const player = { x: 11, z: 62 }
walkStep(player, 1.6, 0, [])
assert(
  !worldContact(player.x, player.z, 0.26) && player.z > 62.3 && player.x < 12.5,
)
assert(!clearTransfer(4.59, 58, 5.51, 58))
assert(!clearBike(4.68, 60, 0), 'bars overlap wall even if wheel clears')
assert.equal(beside(4.58, 58, 0, 1).x, 4.58 - 0.71)
const parked = newRide(17, 57, 0)
const walker = { x: 15, z: 57, parked }
walkStep(walker, 4, 0, [])
assert(walker.x < 16.45 && !againstBike(walker.x, walker.z, parked, 0.27))
for (const offset of [-0.94, 0.98]) {
  const npc = { i: 5, stand: [17, 57 + offset, 0], side: 0 }
  simulate([npc], { x: 17, z: 57, ride: parked }, 1, 0.04)
  assert(!againstBike(npc.x, npc.z, parked, 0.31), 'pedestrian in wheel')
}
console.log(
  'Verified glancing impacts, recovery, wheel clearance, dismounts and diagonal walls',
)
