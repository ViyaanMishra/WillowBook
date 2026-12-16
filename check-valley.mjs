import assert from 'node:assert/strict'
import { places, roads, gates, deckGap, launchPoint, canRow } from './plan.js'
import {
  jobs,
  game,
  saveKey,
  loadGame,
  buy,
  complete,
  target,
} from './progress.js'
import { radiusX, radiusZ } from './regions.js'
import { canWalk, route } from './routes.js'
import { newRide, cycle } from './cycling.js'
import { skyStep, climate } from './climate.js'
import { sample } from './valley.js'
import { frontier, doors, buildings } from './frontier.js'
assert.equal(places.length, 80)
for (const key of ['id', 'slug', 'name'])
  assert.equal(new Set(places.map((p) => p[key])).size, 80, key)
assert(radiusX * radiusZ * 4 >= 265000)
const distance = roads.reduce(
  (a, { pts }) =>
    a +
    pts
      .slice(1)
      .reduce(
        (b, [x, z], i) => b + Math.hypot(x - pts[i][0], z - pts[i][1]),
        0,
      ),
  0,
)
assert(distance > 8000)
assert(canRow(...launchPoint))
assert(!canRow(-177, -79))
for (const p of places.filter((p) =>
  ['lake', 'wharf', 'deck', 'dock'].includes(p.kind),
)) {
  for (let i = -6; i < 9; i++) {
    const x = p.look[0] + i * p.s,
      z = p.look[1] + i * p.c
    assert(deckGap(x, z) > 0 && canWalk(x, z), p.name + ' pier ' + i)
    assert(!canRow(x, z))
  }
}
frontier()
assert(doors.length >= 25 && buildings.length + 19 >= 100)
for (const door of doors) {
  assert(canWalk(...door.entry), door.name)
  assert(route(places[6].goal, door.entry), door.name)
}
for (const [x, z] of gates.slice(2)) {
  const b = newRide(x, z + 11, Math.PI)
  for (let i = 0; i < 660; i++)
    cycle(b, 1 / 60, { throttle: 1, brake: 0, steer: 0 }, [])
  assert(b.z < z - 11, 'bridge ' + x)
}
const old = loadGame({ getItem: (key) => (key === saveKey ? null : '32833') })
assert.deepEqual(
  old.visits,
  [places[0], places[6], places[15]].map((p) => p.id),
)
assert.equal(loadGame({ getItem: () => '{' }).coins, 100)
assert.equal(loadGame(null).coins, 100)
const restored = loadGame({
  getItem: () => JSON.stringify({ ...game, visits: places.map((p) => p.id) }),
})
assert.equal(restored.visits.length, 80)
const shopping = loadGame({
  getItem: () =>
    JSON.stringify({
      ...game,
      coins: 30,
      bag: { 'Woven rug': 1 },
      chest: { 'Warm bread': 1 },
    }),
})
assert.equal(shopping.coins, 30)
assert.equal(shopping.bag['Woven rug'], 1)
assert.equal(shopping.chest['Warm bread'], 1)
let balance = game.coins
for (const [id, [name, reward, ...steps]] of jobs.entries()) {
  game.job = { id, step: 0 }
  for (let i = 0; i < steps.length; i++) {
    assert(target().place, name)
    assert(complete(id, i))
    assert.equal(complete(id, i), undefined)
  }
  assert.equal(game.job, null)
  balance += reward
  assert.equal(game.coins, balance)
}
game.coins = 70
assert(buy(4))
assert.equal(game.coins, 0)
assert(!buy(0))
game.coins = 100
assert(!buy(4))
assert(buy(7) && buy(7))
for (const weather of ['Rain', 'Clear', 'Cloudy', 'Mist']) {
  game.weather = weather
  skyStep(30)
  if (weather === 'Rain') assert(climate.rain > 0.98)
  if (weather === 'Mist') assert(climate.fog > 0.98)
  if (weather === 'Clear') assert(climate.rain < 0.01)
}
for (let i = -6; i <= 6; i++)
  for (let j = -6; j <= 6; j++) {
    const [p, col, n] = sample(i * 48, j * 48)
    assert([...p, ...col, ...n].every(Number.isFinite))
  }
console.log(
  'Verified',
  doors.length,
  'doors,',
  distance.toFixed(0),
  'm of roads, all new crossings, 80 location IDs, migration, job payments, purchases and weather',
)
