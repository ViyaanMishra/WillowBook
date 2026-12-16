import { ridePose, releaseGrip } from './rider.js'
import { populate, simulate } from './population.js'
import { smoothPose } from './portrait.js'
import * as T from 'three'
import { clamp, smooth, tau, cos, sin } from './geometry.js'
import { walkHeight } from './valley.js'
import { roads, stalls } from './plan.js'
const { max, min, hypot, atan2, abs, PI } = Math
export const people = []
function circuit(points, speed, offset) {
  const chain = [...points, points[0]]
  const distances = [0]
  for (let i = 1; i < chain.length; i++)
    distances.push(
      distances[i - 1] +
        hypot(chain[i][0] - chain[i - 1][0], chain[i][1] - chain[i - 1][1]),
    )
  const length = distances.at(-1)
  function at(d) {
    d = (d + length) % length
    const j = distances.findIndex((k) => k > d)
    const p = chain[j - 1],
      q = chain[j],
      f = (d - distances[j - 1]) / (distances[j] - distances[j - 1])
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]
  }
  return { speed, offset, at, length, distances }
}
export function residents(crowd = true) {
  people.length = 0
  const lanes = roads.map((r) => r.pts)
  const paths = [
    ...stalls.map(([x, z, a]) => ({
      stand: [
        x - 1.23 * sin(a) + 0.62 * cos(a),
        z - 1.23 * cos(a) - 0.62 * sin(a),
        a,
      ],
    })),
    circuit(
      [
        [-0.52, 5],
        [-0.52, -9],
        ...lanes[1].slice(1),
        ...lanes[2].slice(1, -1).reverse(),
        [0.56, -9],
        [0.56, 7],
        [-1, 10],
      ],
      1.17,
      1.8,
    ),
    circuit(
      [[-1, 10], ...lanes[11].slice(7), [-4.6, 18], [-3.45, 14]],
      1.04,
      9,
    ),
    circuit(
      [
        ...lanes[8],
        ...lanes[9].slice(7, 15),
        [19, -9],
        [18, -16],
        [12, -19.5],
        [5, -21.5],
      ],
      1.22,
      19,
    ),
    circuit(
      [
        [-34, 10],
        [-34, -17],
        [-31, -24],
        [-30, -34],
        [-26, -39],
        [-16, -37],
        [-16, -30],
        [-22, -21],
        [-27, -19],
        [-34, -17],
        [-34, 6],
      ],
      1.12,
      10,
    ),
    circuit(
      [
        [-26, 22],
        [-26, 28],
        [-31, 34],
        [-40, 35],
        [-48, 33],
        [-54, 27],
        [-54, 22],
        [-51, 13],
        [-44, 10],
        [-34, 10],
        [-26, 15],
      ],
      1.03,
      20,
    ),
    circuit(lanes[3].slice(2, -1), 1.24, 8),
  ]
  paths.forEach((path, i) => {
    people.push({
      ...path,
      style: i,
      i,
      skirt: [0, 2, 4, 7, 8].includes(i),
      side: 0,
    })
  })
  if (crowd) populate(people, lanes, circuit)
}
export const shadows = new Float32Array(36)
export function animatePeople(models, t, dt, player, hour) {
  const ensemble = models.ensemble
  if (ensemble) simulate(people, player, t, dt)
  const sorted = ensemble ? ensemble.cast(ensemble, people, player) : people
  let shadow = 0
  shadows.fill(0)
  const bike = player.ride || player.parked
  if (bike && hypot(player.x - bike.x, player.z - bike.z) < 28)
    for (const d of [-0.545, 0.545]) {
      const x = bike.x + d * sin(bike.yaw),
        z = bike.z + d * cos(bike.yaw)
      const wheel = d > 0 ? bike.frontWheel : bike.rearWheel
      const ground = walkHeight(x, z)
      const contact = wheel ? 1 - smooth(0.012, 0.43, wheel.y - ground) : 1
      shadows.set([x, ground, z, 0.23 + 0.6 * contact], shadow)
      shadow += 4
    }
  for (const p of sorted) {
    const { i, skirt, hero = false } = p
    const mesh = p.mesh || models['person' + i]
    if (ensemble && !mesh.visible) continue
    const rig = mesh.userData.rig
    let x = p.x,
      z = p.z,
      a = p.heading
    if (!ensemble) {
      if (p.stand) [x, z, a] = p.stand
      else {
        p.offset = (p.offset + p.speed * dt) % p.length
        ;[x, z] = p.at(p.offset)
        const next = p.at(p.offset + 0.25)
        a = atan2(next[0] - x, next[1] - z)
      }
    }
    const dx = player.x - x,
      dz = player.z - z,
      d = hypot(dx, dz),
      s = sin(a),
      c = cos(a)
    const weight = p.walk ?? (p.speed ? 1 : 0)
    const run = p.run || 0
    const speed = weight * (1 + 0.39 * run)
    const seated = hero && (player.boat || player.seat)
    const floor =
      hero && player.room ? 62 : hero && player.boat ? 0.04 : walkHeight(x, z)
    if (shadow < shadows.length) {
      shadows.set(
        [
          x,
          floor,
          z,
          hero && player.ride
            ? 1 - 0.66 * smooth(0.01, 0.45, player.ride.clearance)
            : 1,
        ],
        shadow,
      )
      shadow += 4
    }
    // Keep route simulation and ground shadows live. Skip CPU skinning for
    // residents outside both the main camera and its water reflection.
    if (
      !hero &&
      (player.room || (player.inView && !player.inView(x, floor + 1, z)))
    ) {
      mesh.visible = false
      p.hour = undefined
      continue
    }
    const { height, pivots, matrices: b } = rig
    const scale = height * (p.stature ?? (p.stand ? 1.067 : 1))
    const stride =
      p.phase ?? ((p.stride ?? p.offset ?? 0) * tau) / (1.28 * scale)
    const dip =
      0.008 +
      weight *
        (0.011 + 0.042 * sin(stride) ** 2 - 0.026 * run * cos(2 * stride))
    mesh.scale.set(scale * (p.build || 1), scale, scale)
    mesh.position.set(x, floor, z)
    mesh.rotation.set(0, a, 0, 'YXZ')
    // Sample full poses every frame nearby, less often beyond the square.
    if (
      p.hour === hour &&
      t - p.posed < (d > 36 ? 0.17 : d > 17 ? 0.078 : d > 10 ? 0.042 : 0)
    )
      continue
    p.posed = t
    p.hour = hour
    b[0].makeTranslation(
      0.014 * weight * cos(stride) + (1 - weight) * 0.007 * sin(t + i),
      -dip - (seated ? 0.45 : 0),
      0,
    )
    function turn(index, parent, flex, yaw = 0, roll = 0) {
      const [x, y, z] = pivots[index]
      const m = b[index]
      m.makeRotationFromEuler(angle.set(flex, yaw, roll, 'YXZ'))
      const e = m.elements
      m.setPosition(
        x - e[0] * x - e[4] * y - e[8] * z,
        y - e[1] * x - e[5] * y - e[9] * z,
        z - e[2] * x - e[6] * y - e[10] * z,
      )
      m.premultiply(b[parent])
    }
    const glance = atan2(dx * c - dz * s, dx * s + dz * c)
    const attention = hero
      ? 0
      : clamp((5 - d) * 0.51) * clamp(2.37 - abs(glance))
    if (d < 11 || rig.expressive) {
      const { face, position } = rig
      const phase = (t + i * 1.979) % (3.61 + 0.38 * sin(i))
      const blink =
        d < 11 ? Math.exp(-(((phase - 2.22) / 0.084) ** 2)) * 0.92 : 0
      const smile =
        attention * (speed ? 0.3 : 0.55) * (0.95 + 0.05 * sin(t * 2.37))
      for (let j = 0; j < face.length; j += 10) {
        const index = face[j]
        for (let h = 1; h < 4; h++)
          position[index + h - 1] =
            face[j + h] + blink * face[j + h + 3] + smile * face[j + h + 6]
      }
      rig.expressive = d < 11
    }
    turn(
      1,
      0,
      0.024 + 0.161 * run + 0.009 * sin(t * 2 + i),
      -sin(stride) * speed * 0.095 + (1 - weight) * sin(t * 1.28 + i) * 0.038,
      0.014 * cos(stride + i),
    )
    turn(
      2,
      1,
      0.028 * sin(t * 1.34 + i) -
        attention * 0.048 -
        0.123 * run +
        (p.role === 'listen'
          ? 0.073 * sin(t * 4) * Math.max(0, cos(t * 1.5))
          : 0),
      clamp(glance, -1, 1) * attention + 0.128 * sin(i + t * 0.6),
      0.032 * sin(i + t * 0.86),
    )
    for (let sign of [-1, 1]) {
      const u = sign < 0 ? 3 : 6,
        l = u + 6
      const swing = -weight * sign * sin(stride)
      const idle = sin(t * 1.38 + i + sign) * 0.049
      const talking = p.role === 'speak' || p.role === 'listen'
      const beat = t * 1.17 + Math.floor(i / 2)
      const gesturing = talking
        ? clamp(0.44 + (p.role === 'speak' ? 1 : -1) * cos(beat))
        : p.role === 'browse'
          ? 0.61
          : p.role === 'watch'
            ? 0.081
            : attention
      const gesture =
        p.stand && sign === (i % 2 ? 1 : -1)
          ? gesturing * (0.58 + 0.42 * sin(t * 1.76 + i))
          : 0
      turn(
        u,
        1,
        (0.32 + 0.29 * run) * swing +
          idle +
          0.073 +
          0.22 * run -
          0.24 * gesture,
        0,
        sign * ((skirt ? 0.092 : 0.036) + 0.21 * gesture),
      )
      turn(
        u + 1,
        u,
        -0.132 -
          0.93 * gesture -
          0.95 * run -
          0.19 * max(0, swing) -
          (1 - weight) *
            (hero
              ? 0.18 + sign * 0.063
              : !p.stand
                ? 0.055
                : 0.48 + 0.19 * sin(t * 1.55 + sign + i)),
        sign * 0.18,
        -sign * 0.049,
      )
      turn(
        u + 2,
        u + 1,
        0.057 + idle + 0.26 * gesture,
        sign * (0.12 - 0.55 * gesture),
      )
      const lift = weight * max(0, -sign * cos(stride)) * (0.12 + 0.205 * run)
      const reach =
        swing * (0.31 + 0.15 * run) +
        (1 - weight) * sign * (hero ? 0.093 : 0.053)
      const delta =
        walkHeight(
          x + scale * (sign * 0.097 * c + reach * s),
          z + scale * (reach * c - sign * 0.097 * s),
        ) - floor
      const leg = pivots[l][1] - pivots[l + 2][1]
      const drop = clamp(
        leg - dip - lift - clamp(delta / scale, -0.104, 0.104),
        0.46,
        leg,
      )
      const knee = Math.acos(min(1, hypot(drop, reach) / leg))
      const rot = -atan2(reach, drop)
      turn(l, 0, seated ? -1.54 : rot - knee)
      turn(l + 1, l, seated ? 1.54 : knee * 2)
      turn(l + 2, l + 1, seated ? 0 : -rot - knee + lift * 1.76)
    }
    if (hero) {
      if (player.ride) ridePose(mesh, player.ride, t, scale)
      else releaseGrip(rig)
    }
    // A sub-pixel midpoint on an already 35k–65k triangle model is invisible.
    // The photo lens and the portrait viewer always get the full surface.
    const projected = player.pixels
      ? (player.pixels * 1.68) /
        Math.max(0.1, hypot(x - player.cameraX, z - player.cameraZ))
      : Infinity
    rig.close =
      !rig.lightweight &&
      (hero || d < 6.8) &&
      projected > (rig.close ? 315 : 345)
    mesh.geometry.setDrawRange(
      rig.close ? rig.baseIndices : 0,
      rig.baseIndices * (rig.close ? 4 : 1),
    )
    deform(mesh, skirt, weight * sin(stride), hour, c, s)
  }
}
const angle = new T.Euler()
function deform(mesh, skirt, step, hour, c, s) {
  const {
    position: P,
    normal: N,
    bones: B,
    tint: C,
    matrices: M,
    buf,
    dir,
  } = mesh.userData.rig
  const attrs = mesh.geometry.attributes
  const out = buf || attrs.position.array,
    norm = buf ? mesh.userData.rig.posedNormals : attrs.normal.array
  const lx = buf ? dir.x * c - dir.z * s : 0,
    lz = buf ? dir.z * c + dir.x * s : 0
  for (let j = 0, k = 0; j < P.length; j += 3, k += buf ? 10 : 3) {
    let x = P[j],
      y = P[j + 1],
      z = P[j + 2]
    const A = M[B[j]].elements,
      D = M[B[j + 1]].elements
    const u = B[j + 2] / 255,
      v = 1 - u
    if (skirt && B[j] === 0 && y < 0.93) {
      const wave = (0.93 - y) * step
      z -= x * wave * 0.81
      y += wave * step * 0.056
    }
    const a = A[0] * v + D[0] * u,
      b = A[4] * v + D[4] * u,
      d = A[8] * v + D[8] * u,
      e = A[1] * v + D[1] * u,
      f = A[5] * v + D[5] * u,
      g = A[9] * v + D[9] * u,
      h = A[2] * v + D[2] * u,
      i = A[6] * v + D[6] * u,
      l = A[10] * v + D[10] * u
    out[k] = x * a + y * b + z * d + A[12] * v + D[12] * u
    out[k + 1] = x * e + y * f + z * g + A[13] * v + D[13] * u
    out[k + 2] = x * h + y * i + z * l + A[14] * v + D[14] * u
    const X = N[j],
      Y = N[j + 1],
      Z = N[j + 2]
    const nx = X * a + Y * b + Z * d,
      ny = X * e + Y * f + Z * g,
      nz = X * h + Y * i + Z * l
    norm[j] = nx
    norm[j + 1] = ny
    norm[j + 2] = nz
    if (buf) {
      const sun = max(0, nx * lx + ny * dir.y + nz * lz + 0.16)
      const light = 1.22 + 0.117 * ny + 0.11 * nz
      out[k + 3] =
        C[j] *
        255 *
        (hour === 0
          ? 0.57 * light + 0.52 * sun
          : hour === 1
            ? 0.49 * light + 0.79 * sun
            : 0.17 * light + 0.147 * sun)
      out[k + 4] =
        C[j + 1] *
        255 *
        (hour === 0
          ? 0.61 * light + 0.42 * sun
          : hour === 1
            ? 0.44 * light + 0.48 * sun
            : 0.246 * light + 0.21 * sun)
      out[k + 5] =
        C[j + 2] *
        255 *
        (hour === 0
          ? 0.72 * light + 0.31 * sun
          : hour === 1
            ? 0.54 * light + 0.25 * sun
            : 0.39 * light + 0.31 * sun)
    }
  }
  if (mesh.userData.rig.close) smoothPose(mesh.userData.rig, out, norm)
  if (!buf)
    for (const attr of [attrs.position, attrs.normal]) {
      attr.clearUpdateRanges()
      attr.addUpdateRange(0, mesh.userData.rig.close ? out.length : P.length)
      attr.needsUpdate = true
    }
}
