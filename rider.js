import * as T from 'three'
import { steering, grip } from './bicycle.js'
import { pedal } from './cycling.js'
import { mix, smooth } from './geometry.js'
import { walkHeight } from './valley.js'
const V = (...args) => new T.Vector3(...args)
const { sin, cos, atan2, sqrt, max, min } = Math
const axis = V(1, 0, 0)
const rx = (a) => new T.Quaternion().setFromAxisAngle(axis, a)
const align = (a, b) =>
  new T.Quaternion().setFromUnitVectors(
    a.clone().normalize(),
    b.clone().normalize(),
  )
function joint(m, q, bind, destination) {
  m.makeRotationFromQuaternion(q)
  m.setPosition(destination.clone().sub(bind.clone().applyQuaternion(q)))
}
// Two-bone IK in the bicycle's local frame. Orient the final link separately
// so that flat pedals remain level and wrists turn with the handlebars.
function solve(matrices, P, i, root, end, pole, q) {
  const upper = P[i + 1].clone().sub(P[i]),
    lower = P[i + 2].clone().sub(P[i + 1])
  const u = upper.length(),
    v = lower.length()
  const dir = end.clone().sub(root)
  const length = min(
    u + v - 0.0001,
    max(Math.abs(u - v) + 0.0001, dir.length()),
  )
  dir.normalize()
  const along = (length * length + u * u - v * v) / (2 * length)
  const h = sqrt(max(0, u * u - along * along))
  pole.addScaledVector(dir, -pole.dot(dir)).normalize()
  const bend = root.clone().addScaledVector(dir, along).addScaledVector(pole, h)
  const target = root.clone().addScaledVector(dir, length)
  const qa = align(upper, bend.clone().sub(root))
  joint(matrices[i], qa, P[i], root)
  const qb = align(lower, target.clone().sub(bend))
  joint(matrices[i + 1], qb, P[i + 1], bend)
  joint(matrices[i + 2], q, P[i + 2], target)
}
// Curl the fingers around a 40 mm leather grip in the traveller's bind
// space. Keep the relaxed mesh for walking and leave the NPC data shared.
function grasp(rig) {
  if (rig.holding) return
  if (!rig.grasp) {
    const p = rig.position,
      n = rig.normal
    const posed = p.slice(),
      normals = n.slice()
    for (let i = 0; i < p.length; i += 3) {
      const bone = rig.bones[i]
      if (bone !== 5 && bone !== 8) continue
      const s = bone === 5 ? -1 : 1,
        [x, y, z] = rig.pivots[bone]
      const d = y - p[i + 1],
        t = Math.min(1, Math.max(0, (d - 0.041) / 0.044))
      const thumb = p[i] * s < 0.212 && p[i + 2] > 0.099 && d < 0.113
      const a = thumb ? 0 : Math.max(0, d - 0.075) * 30
      const thickness = Math.min(
        0.014,
        Math.max(-0.014, p[i] * s - (0.273 - d * 0.35)),
      )
      const R = 0.033 + thickness
      const len = thumb ? d * 0.67 : Math.min(d, 0.075) + R * sin(a)
      const rise = thumb ? (p[i] - x) * s * 0.83 : R * cos(a) - 0.042
      posed[i] += t * (x + s * rise - p[i])
      posed[i + 1] += t * (y - len - p[i + 1])
      posed[i + 2] -= t * (0.009 + (p[i + 2] - z) * 0.11)
      normals[i] = n[i] * cos(a) + n[i + 1] * s * sin(a)
      normals[i + 1] = n[i + 1] * cos(a) - n[i] * s * sin(a)
    }
    rig.grasp = { posed, normals, p, n }
  }
  rig.position = rig.grasp.posed
  rig.normal = rig.grasp.normals
  rig.holding = true
}
export function releaseGrip(rig) {
  if (!rig.holding) return
  rig.position = rig.grasp.p
  rig.normal = rig.grasp.n
  rig.holding = false
}
export function ridePose(mesh, b, t, scale) {
  const rig = mesh.userData.rig,
    m = rig.matrices
  grasp(rig)
  const P = (rig.bindPoints ??= rig.pivots.map((a) => V(...a)))
  mesh.position.set(b.x, b.floor, b.z)
  mesh.rotation.set(b.pitch, b.yaw, b.lean, 'YXZ')
  const impact = b.compression || 0
  const tuck = smooth(0.01, 0.32, b.clearance || 0)
  const rock = 0.022 * sin(b.phase) * b.power
  const support = b.support ?? 1,
    tr = b.transfer,
    progress = tr?.p ?? 1
  const swing = smooth(0.21, 0.95, progress),
    lift = sin(Math.PI * swing)
  const hip = V(
    rock + 0.044 * b.foot * support,
    1.033 -
      0.077 * b.foot -
      0.21 * impact +
      0.032 * tuck +
      0.005 * b.power * cos(2 * b.phase),
    -0.245 + 0.109 * b.foot - 0.39 * impact - 0.035 * b.brake,
  ).divideScalar(scale)
  if (tr) {
    const shift = smooth(0, 0.76, progress)
    hip.x = mix(tr.x / scale, hip.x, shift)
    hip.z = mix(tr.z / scale, hip.z, shift)
    hip.y += (0.084 * lift) / scale
  }
  const pelvis = P[9].clone().lerp(P[12], 0.5)
  joint(m[0], rx(0.03), pelvis, hip)
  const crouch =
    0.413 * smooth(0, 0.42, progress) +
    0.32 * lift +
    0.156 * b.power +
    1.47 * impact +
    0.097 * tuck +
    0.012 * sin(t * 2.36) -
    b.brake * 0.07
  const torso = new T.Quaternion().setFromEuler(
    new T.Euler(crouch, b.steer * 0.21, -rock * 1.65, 'YXZ'),
  )
  joint(m[1], torso, pelvis, hip)
  const neck = P[2].clone().applyMatrix4(m[1])
  joint(
    m[2],
    new T.Quaternion().setFromEuler(
      new T.Euler(
        0.043 - b.pitch * 0.44,
        b.steer * 0.61,
        -b.lean * 0.59,
        'YXZ',
      ),
    ),
    P[2],
    neck,
  )
  const bar = steering(b.steer)
  for (const s of [-1, 1]) {
    const a = s === -1 ? 3 : 6,
      l = a + 6
    const shoulder = P[a].clone().applyMatrix4(m[1])
    const wrist = V(...grip(s))
      .add(V(-0.056 * s, 0.044, -0.055))
      .applyMatrix4(bar)
      .divideScalar(scale)
    const palm = new T.Matrix4().makeBasis(
      V(0, s, 0),
      V(-s, 0, -1).normalize(),
      V(-s, 0, 1).normalize(),
    )
    const hand = new T.Quaternion().setFromRotationMatrix(
      bar.clone().multiply(palm),
    )
    if (tr) {
      const reach = smooth(
        s === support ? 0.25 : 0,
        s === support ? 0.72 : 0.42,
        progress,
      )
      wrist.lerp(shoulder.clone().add(V(s * 0.046, -0.572, 0.06)), 1 - reach)
      hand.slerp(new T.Quaternion(), 1 - reach)
    }
    solve(m, P, a, shoulder, wrist, V(s * 0.74, -0.7, -1), hand)
    const root = P[l].clone().applyMatrix4(m[0])
    const ankle = V(...pedal(b.phase, s))
    const angle = 0.065 + 0.125 * s * sin(b.phase - 0.36)
    ankle.add(V(0, 0.096, -0.088).applyQuaternion(rx(angle)))
    const legPole = V(0.14 * s, 0.03, 1)
    const footRotation = rx(angle * (s === support ? 1 - b.foot : 1))
    if (s === support) {
      let x = 0.255 * s,
        z = -0.14
      let step = 0
      if (tr) {
        const weight = smooth(0.03, 0.42, progress)
        x = mix(tr.x + s * 0.102, x, weight)
        z = mix(tr.z, z, weight)
        step = 0.083 * sin(Math.PI * weight)
      } else if (b.backTime > 0.45) {
        const stride = (b.backTime - 0.45) * 7
        z += 0.12 * sin(stride)
        step = 0.069 * max(0, -cos(stride))
      }
      const ground = walkHeight(
        b.x + x * cos(b.yaw) + z * sin(b.yaw),
        b.z - x * sin(b.yaw) + z * cos(b.yaw),
      )
      ankle.lerp(V(x, 0.091 + step + ground - b.floor + z * b.pitch, z), b.foot)
    }
    if (tr && s !== support) {
      // Sweep the free boot behind and above the saddle before finding the pedal.
      const from = V(tr.x + s * 0.106, 0.094, tr.z)
      const over = V(s * 0.052, 1.105, -0.891)
      const rest = ankle.clone()
      ankle.copy(from).lerp(rest, swing)
      ankle.x += support * 0.16 * sin(2 * Math.PI * swing)
      ankle.y += lift * (over.y - (from.y + rest.y) / 2)
      ankle.z += lift * (over.z - (from.z + rest.z) / 2)
      legPole.set(s * 0.4, 1.2 * lift, 1 - 0.61 * lift)
      footRotation.slerp(rx(0.78 * lift), 1 - smooth(0.8, 1, swing))
    }
    solve(m, P, l, root, ankle.divideScalar(scale), legPole, footRotation)
  }
}
