import {
  bikeContact,
  clearTransfer,
  worldContact,
  againstBike,
} from './contacts.js'
import { walkHeight, lane } from './valley.js'
import { gust } from './wind.js'
import { clamp, mix, smooth } from './geometry.js'
const { sin, cos, atan, atan2, tan, abs, hypot, exp, max, min, PI } = Math

// SI units. The state position is the midpoint between the two wheel contacts.
// Steering is positive to the rider's left. Wheel spin is positive about X.
export const radius = 0.352,
  wheelbase = 1.09,
  axle = wheelbase / 2,
  crank = 0.17
export const bb = [0, 0.294, -0.103],
  gear = 44 / 18,
  pedalX = 0.155
export const pedal = (phase, side) => [
  side * pedalX,
  bb[1] + side * crank * cos(phase),
  bb[2] + side * crank * sin(phase),
]
export function stance(x, z, yaw) {
  const dx = axle * sin(yaw),
    dz = axle * cos(yaw)
  const rear = walkHeight(x - dx, z - dz),
    front = walkHeight(x + dx, z + dz)
  return {
    floor: (front + rear) * 0.5,
    pitch: -atan2(front - rear, wheelbase),
    rear,
    front,
  }
}
export function clearBike(x, z, yaw, traffic = []) {
  return !bikeContact(x, z, yaw, traffic)
}
export function newRide(x, z, yaw) {
  const pose = stance(x, z, yaw)
  const contact = (y) => ({ y, ground: y, vy: 0, loaded: true })
  return {
    x,
    z,
    rearWheel: contact(pose.rear),
    frontWheel: contact(pose.front),
    airborne: false,
    airTime: 0,
    clearance: 0,
    compression: 0,
    rebound: 0,
    landing: 0,
    hopHeld: false,
    hopDelay: 0,
    hopCooldown: 0,
    wheelSpeed: 0,
    frontSpeed: 0,
    yaw,
    v: 0,
    steer: 0,
    lean: 0,
    rollRate: 0,
    spin: 0,
    frontSpin: 0,
    phase: 0.67,
    hub: 0,
    backTime: 0,
    power: 0,
    brake: 0,
    distance: 0,
    foot: 1,
    obstructed: false,
    stopping: false,
    orbit: 0,
    floor: pose.floor,
    pitch: pose.pitch,
  }
}
export function beside(x, z, yaw, side = 1, traffic = []) {
  for (const f of [side, -side])
    for (const dz of [0, -0.46, 0.46]) {
      const X = x + f * 0.71 * cos(yaw) + dz * sin(yaw),
        Z = z - f * 0.71 * sin(yaw) + dz * cos(yaw)
      if (clearTransfer(x, z, X, Z, traffic)) return { x: X, z: Z }
    }
}
export function parking(s, traffic = []) {
  const a = s.facing ?? s.yaw + PI
  for (const offset of [0, -0.71, 0.71, -0.34, 0.34]) {
    const yaw = a + offset
    for (const side of [-1, 1]) {
      const x = s.x + side * 0.93 * cos(a),
        z = s.z - side * 0.93 * sin(a)
      if (
        clearBike(x, z, yaw, traffic) &&
        clearTransfer(s.x, s.z, x, z, traffic) &&
        !againstBike(s.x, s.z, { x, z, yaw }, 0.28)
      )
        return newRide(x, z, yaw)
    }
  }
}
const ratios = [0.54, 0.84, 1.14, 1.47, 1.8]
const shifts = [3.55, 6.25, 9.25, 12.22]
const mass = 87,
  g = 9.81
// Project only the inward component out of a glancing contact. Limited
// steering correction brings the front back parallel with the surface.
// Commit only a fully cleared pose, including at fence joints and corners.
function travel(b, h, angle, dt, traffic) {
  const yaw = b.yaw + angle
  const x = b.x + h * sin(b.yaw + angle / 2) + axle * (sin(yaw) - sin(b.yaw))
  const z = b.z + h * cos(b.yaw + angle / 2) + axle * (cos(yaw) - cos(b.yaw))
  const first = bikeContact(x, z, yaw, traffic)
  if (!first) return { x, z, yaw, scale: 1 }
  const dir = Math.sign(h)
  const inward = -dir * (first.nx * sin(yaw) + first.nz * cos(yaw))
  if (!first.person && inward < 0.67) {
    const side = dir * (first.nx * cos(yaw) - first.nz * sin(yaw))
    const align =
      Math.sign(side) * min(Math.asin(max(0, inward)), dt * 2.8, abs(h) * 0.88)
    const heading = yaw + align
    const pivot = dir * axle
    let u = x + pivot * (sin(heading) - sin(yaw)),
      v = z + pivot * (cos(heading) - cos(yaw))
    for (let i = 0; i < 5; i++) {
      const hit = bikeContact(u, v, heading, traffic)
      if (!hit) {
        // A scrub along a wall costs speed, but never adds energy.
        return {
          x: u,
          z: v,
          yaw: heading,
          scale: clamp(hypot(u - b.x, v - b.z) / abs(h), 0.1, 1),
          scrub: true,
        }
      }
      if (hit.person || hit.depth > abs(h) * 2.2 + 0.0005) break
      u += hit.nx * (hit.depth + 0.0001)
      v += hit.nz * (hit.depth + 0.0001)
    }
  }
  // Turning the bars can sweep the rear into a post. Always allow a
  // straight escape if that moves the whole bike out of contact.
  if (abs(angle) > 1e-9) {
    const u = b.x + h * sin(b.yaw),
      v = b.z + h * cos(b.yaw)
    if (!bikeContact(u, v, b.yaw, traffic))
      return { x: u, z: v, yaw: b.yaw, scale: 1, scrub: true }
  }
  // Find the first impact within the substep. Leave the vehicle at rest
  // on the free side, without snapping it back to the previous frame.
  let lo = 0,
    hi = 1
  for (let i = 0; i < 8 && abs(h) * (hi - lo) > 0.00015; i++) {
    const t = (lo + hi) / 2
    if (bikeContact(mix(b.x, x, t), mix(b.z, z, t), b.yaw + angle * t, traffic))
      hi = t
    else lo = t
  }
  return {
    x: mix(b.x, x, lo),
    z: mix(b.z, z, lo),
    yaw: b.yaw + angle * lo,
    scale: lo,
    stop: true,
  }
}

// Estimate closing distance on the current steering arc. Ease off the
// pedals and brake before a solid frontal impact or a pedestrian.
function approach(b, traffic) {
  if (b.v < 0.65) return 0
  const curve = tan(b.steer) / wheelbase
  const limit = min(14, 0.33 + b.v * 0.09 + (b.v * b.v) / 9.6)
  for (let h = 0.14; h < limit; h += h < 3 ? 0.22 : 0.38) {
    const angle = h * curve,
      a = b.yaw + angle
    const d = abs(angle) < 0.001 ? h : (2 * sin(angle * 0.5)) / curve
    const x = b.x + d * sin(b.yaw + angle / 2) + axle * (sin(a) - sin(b.yaw))
    const z = b.z + d * cos(b.yaw + angle / 2) + axle * (cos(a) - cos(b.yaw))
    const hit = bikeContact(x, z, a, traffic)
    if (hit && (hit.person || hit.nx * sin(a) + hit.nz * cos(a) < -0.66))
      return clamp((b.v * b.v) / (10 * max(0.1, h - 0.1)))
  }
  return 0
}

// Tyres can push up against the road but cannot pull the bike down.
// Carry each contact's departure velocity across crests. A landing absorbs
// the velocity relative to the slope, not relative to sea level.
function wheelStep(w, ground, dt, limit) {
  const roadSpeed = clamp((ground - w.ground) / dt, -limit, limit)
  w.ground = ground
  const predicted = w.y + dt * (w.vy - 0.5 * g * dt)
  w.vy -= g * dt
  const landing = !w.loaded
  w.loaded = predicted <= ground + 1e-7
  if (!w.loaded) {
    w.y = predicted
    return 0
  }
  const hit = landing ? max(0, roadSpeed - w.vy) : 0
  w.vy = roadSpeed
  w.y = ground
  return hit
}

function settle(b, dt) {
  const front = b.frontWheel,
    rear = b.rearWheel
  const dx = axle * sin(b.yaw),
    dz = axle * cos(b.yaw)
  const limit = min(5.4, b.v * 0.55 + 0.55)
  // Move the rider's weight to level the frame in flight. Opposite impulses
  // change pitch without adding vertical energy to the centre of mass.
  if (b.airborne) {
    const response = (15 * (front.y - rear.y) + 3.6 * (front.vy - rear.vy)) * dt
    front.vy -= response
    rear.vy += response
  }
  const frontHit = wheelStep(front, walkHeight(b.x + dx, b.z + dz), dt, limit)
  const rearHit = wheelStep(rear, walkHeight(b.x - dx, b.z - dz), dt, limit)
  const impact = (frontHit + rearHit) * 0.5
  b.airborne = !front.loaded && !rear.loaded
  b.airTime = b.airborne ? b.airTime + dt : 0
  b.clearance = (front.y - front.ground + rear.y - rear.ground) * 0.5
  b.floor = (front.y + rear.y) * 0.5
  b.pitch = -atan2(front.y - rear.y, wheelbase)
  // Knees and elbows take the impact. The tyres stay on the surface.
  if (impact > 0.18) {
    b.rebound += min(2.5, impact * 0.88)
    b.landing = max(b.landing, impact)
    b.v *= exp(-0.008 * impact * impact)
  }
  const preload = b.hopDelay > 0 ? 0.084 : 0
  b.rebound += dt * (310 * (preload - b.compression) - 23 * b.rebound)
  b.compression = clamp(b.compression + b.rebound * dt, -0.023, 0.116)
}
export function hop(b) {
  if (
    !b ||
    b.transfer ||
    b.stopping ||
    b.hopCooldown > 0 ||
    b.v < 0.9 ||
    !b.frontWheel.loaded ||
    !b.rearWheel.loaded
  )
    return false
  b.hopDelay = 0.115
  b.hopCooldown = 0.82
  return true
}
function step(b, dt, push, turn, brake, effort, rough, wind, wet, traffic) {
  b.hopCooldown = max(0, b.hopCooldown - dt)
  if (b.stopping || brake > 0.5) b.hopDelay = 0
  if (b.hopDelay > 0) {
    b.hopDelay = max(0, b.hopDelay - dt)
    if (!b.hopDelay && b.frontWheel.loaded && b.rearWheel.loaded && b.v > 0.7) {
      b.frontWheel.vy += 2.96
      b.rearWheel.vy += 2.02
      b.frontWheel.loaded = b.rearWheel.loaded = false
      b.airborne = true
      b.rebound = -1.29
      b.foot = 0
    }
  }
  const front = b.frontWheel.loaded,
    rear = b.rearWheel.loaded
  const grip = (front ? 0.62 : 0) + (rear ? 0.38 : 0)
  if (!rear) push = 0
  brake *= grip
  const v = b.v
  const corner = clamp((abs(tan(b.steer)) * v * v) / (wheelbase * 6.65))
  const resistance =
    mass *
    g *
    (0.0065 + 0.021 * rough + 0.003 * wet + 0.014 * corner * corner) *
    grip
  const slope = sin(b.pitch) * grip
  // A force limit sets starting torque, then the rider is power limited.
  // A freewheel decouples the pedals when the road drives the rear hub.
  // The automatic hub has hysteresis to avoid hunting near a shift point.
  if (rear && b.hub < shifts.length && v > shifts[b.hub]) b.hub++
  else if (rear && b.hub > 0 && v < shifts[b.hub - 1] - 0.95) b.hub--
  const ratio = ratios[b.hub]
  const thrust =
    push *
    min(
      405 - rough * 98,
      (effort ? 263 : 182) / ratio,
      (effort ? 1100 : 395) / max(0.35, v),
    ) *
    (1 - smooth(effort ? 15.9 : 10.2, effort ? 18.3 : 12.7, v))
  const windSpeed = 1.03 * wind * (sin(b.yaw) + 0.47 * cos(b.yaw))
  const relative = v - windSpeed
  const load =
    mass * g * slope -
    resistance -
    (effort && push ? 0.212 : 0.292) * relative * abs(relative) -
    grip * rough * 2.45 * v
  const stopForce = mass * brake * (6.65 - rough * 2.05) * (1 - 0.22 * wet)
  const next = max(0, v + (dt * (thrust + load - stopForce)) / mass)
  // Hold with the planted foot at a stop, even at the top of the bridge.
  const speed = v < 0.035 && !push ? 0 : next
  const ds =
    b.backTime > 0.45
      ? -dt * 0.88 * smooth(0.45, 0.82, b.backTime)
      : (v + speed) * 0.5 * dt
  const traction =
    (6.65 - rough * 1.95) *
    (1 - 0.25 * wet) *
    Math.sqrt(1 - 0.72 * brake * brake)
  const lock = min(0.64, atan((wheelbase * traction) / max(1, v * v)))
  b.steer = mix(b.steer, turn * lock, 1 - exp(-dt * 10))
  const curvature = !front
    ? 0
    : clamp(
        tan(b.steer) / wheelbase,
        -traction / max(1, v * v),
        traction / max(1, v * v),
      )
  let target = -atan((v * v * curvature) / g) * smooth(0.35, 2, v)
  // Fade the bank near a post so the rider's shoulder clears it.
  if (abs(target) > 0.025) {
    const lean = -sin(target) * 1.32
    if (worldContact(b.x + cos(b.yaw) * lean, b.z - sin(b.yaw) * lean, 0.32))
      target = 0
  }
  b.rollRate += dt * (121 * (target - b.lean) - 20.8 * b.rollRate)
  b.lean += dt * b.rollRate
  b.power = mix(
    b.power,
    thrust > 0 ? push * (effort ? 1 : 0.63) : 0,
    1 - exp(-dt * 6),
  )
  b.brake = brake
  if (ds !== 0) {
    // Integrate the rear contact along a circular arc. Reconstruct the centre
    // from its new heading so the rear tyre never slides sideways in a turn.
    const h = ds * (b.airborne ? 1 : cos(b.pitch))
    const moved = travel(b, h, h * curvature, dt, traffic)
    b.x = moved.x
    b.z = moved.z
    b.yaw = moved.yaw
    const rolled = ds * moved.scale
    b.distance += abs(rolled)
    if (rear) b.wheelSpeed = rolled / dt
    if (front) b.frontSpeed = (rolled * hypot(1, wheelbase * curvature)) / dt
    if (thrust > 0 || ds < 0) b.phase += rolled / (radius * gear * ratio)
    b.v = speed
    if (moved.stop) {
      b.v = 0
      b.obstructed = true
      b.brake = 1
      b.power = 0
    } else if (moved.scrub) {
      b.v *= exp(-dt * 2.1)
      b.steer *= exp(-dt * 15)
    }
  } else b.v = 0
  if (!ds) {
    if (rear) b.wheelSpeed = 0
    if (front) b.frontSpeed = 0
  }
  b.spin += (b.wheelSpeed * dt) / radius
  b.frontSpin += (b.frontSpeed * dt) / radius
  settle(b, dt)
  b.foot = mix(
    b.foot,
    b.airborne ? 0 : 1 - smooth(0.05, 0.94, b.v),
    1 - exp(-dt * 10),
  )
}
export function cycle(b, dt, controls, people = []) {
  b.landing = 0
  if (controls.hop && !b.hopHeld) hop(b)
  b.hopHeld = !!controls.hop
  const traffic = people.filter((p) => hypot(p.x - b.x, p.z - b.z) < 16)
  const brake = b.stopping
    ? 1
    : max(clamp(controls.brake ?? 0), approach(b, traffic))
  const push = brake > 0 ? 0 : clamp(controls.throttle ?? 0)
  const turn = clamp(controls.steer ?? 0, -1, 1)
  const rough = smooth(-0.14, 0.62, lane(b.x, b.z)),
    wind = gust(b.x, b.z)
  const steps = Math.ceil(dt * max(120, (b.v + 1) / 0.06))
  b.obstructed = false
  for (let i = 0; i < steps; i++) {
    b.backTime =
      controls.back && !b.airborne && !b.stopping && b.v === 0
        ? b.backTime + dt / steps
        : 0
    step(
      b,
      dt / steps,
      push,
      turn,
      brake,
      controls.sprint,
      rough,
      wind,
      clamp(controls.rain ?? 0),
      traffic,
    )
  }
  return b
}
