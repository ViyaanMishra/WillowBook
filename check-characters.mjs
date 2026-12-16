// Run the exact bundled mesh decoder and animation system without a browser.
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { actorMaps } from './pages.js'
const { outputFiles } = await build({
  stdin: {
    contents: `export {figures} from './figures.js'
 export {animatePeople,people,residents} from './people.js'
 export {assemble} from './ensemble.js'
 export {follow} from './follow.js'
 export {solid} from './geometry.js'
 export {Scene,PerspectiveCamera} from 'three'`,
    resolveDir: process.cwd(),
  },
  platform: 'node',
  target: 'es2022',
  bundle: true,
  loader: { '.gz': 'binary' },
  format: 'esm',
  write: false,
})
const {
  figures,
  animatePeople,
  people,
  residents,
  Scene,
  assemble,
  follow,
  solid,
  PerspectiveCamera,
} = await import(
  'data:text/javascript;base64,' +
    Buffer.from(outputFiles[0].contents).toString('base64')
)
const scene = new Scene(),
  models = {}
residents(false)
await figures(scene, {}, models)
assert.equal(scene.children.length, 9)
assert.equal(people.length, 9)
let time = 1
for (const p of people) {
  const obj = models['person' + p.i],
    g = obj.geometry,
    r = obj.userData.rig
  assert.equal(r.pivots.length, 15)
  assert(r.face.length > 0 && r.face.every(Number.isFinite))
  assert(g.index.array.every((i) => i < r.size))
  const f = g.attributes.fabric
  for (let j = 0; j < f.count; j++)
    assert(f.getZ(j) >= 34 && f.getZ(j) < 34 + actorMaps)
  const [x, z] = p.stand || p.at(p.offset)
  animatePeople(models, (time += 0.2), 0.02, { x: x + 1.8, z }, 0)
  assert(r.close)
  assert.equal(g.drawRange.count, 4 * r.baseIndices)
  assert(g.attributes.position.array.every(Number.isFinite))
  assert(g.attributes.normal.array.every(Number.isFinite))
  assert(g.drawRange.count > 300000)
  const baseline = r.position.slice()
  animatePeople(
    models,
    2.22 + (3.61 + 0.38 * Math.sin(p.i)) * 10 - p.i * 1.979,
    0.02,
    { x: x + 1.8, z },
    1,
  )
  assert(baseline.some((v, j) => Math.abs(v - r.position[j]) > 0.0002))
  animatePeople(models, 90 + p.i, 0.02, { x: 100, z: 100 }, 2)
  assert(!r.close)
  assert.equal(g.drawRange.count, r.baseIndices)
  console.log(
    'Resident',
    p.i + 1,
    r.baseIndices / 3,
    'base triangles,',
    (r.baseIndices * 4) / 3,
    'close-up triangles',
  )
}

residents()
assert.equal(people.length, 151)
await assemble(scene, models, people)
const camera = new PerspectiveCamera()
const player = {
  x: 0,
  z: -8.4,
  yaw: 0,
  pitch: -0.17,
  distance: 4.25,
  walk: 0,
  run: 0,
  phase: 0,
  eye: 1.708,
}
const hero = models.ensemble.hero.mesh
for (const [x, z] of [
  [0, -8.4],
  [0, -14],
  [-30, 22],
  [25, -17],
  [34, 55.2],
  [-28, 78],
  [0, 99.5],
  [-3.35, 23.5],
]) {
  Object.assign(player, { x, z })
  follow(camera, player, 0, -0.51, 0.1)
  animatePeople(models, (time += 0.1), 0.1, player, 0)
  assert.equal(new Set(people.map((p) => p.mesh)).size, 151)
  assert(hero.visible && hero.userData.rig.close)
  assert(hero.geometry.attributes.position.array.every(Number.isFinite))
  for (const p of people) {
    assert(Number.isFinite(p.range))
    if (!p.mesh.visible) continue
    assert.equal(p.mesh.userData.rig.colorway, p.dye ?? 0)
    const g = p.mesh.geometry
    assert(g.drawRange.start + g.drawRange.count <= g.index.count)
    assert(g.attributes.position.array.every(Number.isFinite))
  }
}
const facing = player.facing
player.yaw = Math.PI / 2
follow(camera, player, 0, 0, 0.1)
assert.equal(player.facing, facing)
assert(player.run < 0.25)
solid(player.x + 2, player.z, 0.5, 3, 22)
follow(camera, player, 0, 0, 0.1)
assert(player.boom > 1 && player.boom < 1.5)
player.yaw = 0
follow(camera, player, 0, 0, 0.1)
assert(player.boom > 1.5 && player.boom < 4.25)
console.log(
  'Verified player, crowd poses, outfit assignments, orbit and camera clearance',
)

import { newRide, pedal } from './cycling.js'
import { steering, grip } from './bicycle.js'
import { Vector3, Quaternion } from 'three'
const rider = hero.userData.rig
const relaxed = rider.position
const b = (player.ride = newRide(player.x, player.z, 0))
b.foot = 0
let maxGrip = 0,
  maxPedal = 0
for (let i = 0; i < 24; i++) {
  b.phase = (i * Math.PI) / 12
  b.steer = 0.57 * Math.sin(b.phase)
  b.power = 0.5 + 0.5 * Math.cos(b.phase)
  b.clearance = i % 4 === 0 ? 0.33 : 0
  b.compression = i % 4 === 1 ? 0.09 : 0
  b.brake = i % 4 === 2 ? 1 : 0
  follow(camera, player, 0, 0, 0.033)
  animatePeople(models, (time += 0.033), 0.033, player, 0)
  assert(hero.geometry.attributes.position.array.every(Number.isFinite))
  for (const sign of [-1, 1]) {
    const wristIndex = sign === 1 ? 8 : 5,
      ankleIndex = wristIndex + 6
    const joint = (i) =>
      new Vector3(...rider.pivots[i])
        .applyMatrix4(rider.matrices[i])
        .multiplyScalar(hero.scale.y)
    const target = new Vector3(...grip(sign))
      .add(new Vector3(-0.056 * sign, 0.044, -0.055))
      .applyMatrix4(steering(b.steer))
    maxGrip = Math.max(maxGrip, joint(wristIndex).distanceTo(target))
    const q = new Quaternion().setFromRotationMatrix(rider.matrices[ankleIndex])
    const sole = joint(ankleIndex).add(
      new Vector3(0, -0.096, 0.088).applyQuaternion(q),
    )
    maxPedal = Math.max(
      maxPedal,
      sole.distanceTo(new Vector3(...pedal(b.phase, sign))),
    )
  }
}
assert.notEqual(rider.position, relaxed)
player.ride = null
animatePeople(models, (time += 0.1), 0.1, player, 0)
assert.equal(rider.position, relaxed)
console.log(
  'Maximum grip and pedal tracking error in metres',
  maxGrip,
  maxPedal,
)
assert(maxGrip < 0.012 && maxPedal < 0.012)
