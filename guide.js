import { route, canWalk } from './routes.js'
import { places } from './plan.js'
import { chart } from './chart.js'
const { hypot, atan2, sin, cos, min, exp } = Math
const pitch = [
  -0.14, -0.15, 0.045, -0.15, 0.04, -0.1, -0.14, -0.13, -0.14, -0.14, -0.13,
  -0.15, -0.11, 0.12, -0.24, -0.15,
]

export function guideWalk(readState, land, resetInput) {
  let reroute = 0
  let path = null,
    destination,
    custom,
    arrival = 0,
    cycling = false
  const status = document.querySelector('#walking')
  function stop() {
    path = null
    cycling = false
    arrival = 0
    status.hidden = true
  }
  status.onclick = stop
  function go(i, entry) {
    readState().seat = null
    custom = entry
      ? { goal: entry, look: [-12.9, 11.4], name: 'Meadow Cottage' }
      : null
    if (readState().aerial) land()
    const { x, z } = readState()
    const steps = route([x, z], (custom || places[i]).goal)
    if (!steps) return false
    cycling = !!readState().ride
    if (!cycling) resetInput()
    destination = i
    path = steps
    arrival = 0
    status.textContent =
      (cycling ? 'Ride to ' : 'Walking to ') + (custom || places[i]).name
    status.hidden = false
    return true
  }
  const { dialog, toggle } = chart(go)
  function open() {
    if (readState().returnSpot) return
    toggle(readState(), path)
  }
  document.querySelector('#map').onclick = open
  function advance(dt) {
    if (!path) return
    const s = readState()
    const { goal, look } = custom || places[destination]
    if (cycling) {
      if (!s.ride) return stop()
      const distance = ([x, z]) => hypot(x - s.x, z - s.z)
      while (path.length > 1 && distance(path[0]) < 3.6) path.shift()
      if (distance(goal) < 3) return stop()
      reroute -= dt
      if (!path.length || (distance(path[0]) > 48 && reroute <= 0)) {
        path = route([s.x, s.z], goal)
        reroute = 2
      }
      if (!path?.length) return stop()
      const [x, z] = path[0],
        diff = atan2(x - s.x, z - s.z) - s.ride.yaw
      const a = atan2(sin(diff), cos(diff))
      status.textContent =
        (Math.abs(a) < 0.29
          ? '↑'
          : Math.abs(a) > 2.38
            ? '↶'
            : a > 0
              ? '←'
              : '→') +
        '  ' +
        (custom || places[destination]).name +
        ' · ' +
        Math.round(distance(goal)) +
        ' m'
      return
    }
    let amount = s.eye > 3 ? 0 : dt * 2.52
    while (amount > 0 && path.length) {
      const dx = path[0][0] - s.x,
        dz = path[0][1] - s.z,
        d = hypot(dx, dz)
      const step = min(d, amount),
        r = d === 0 ? 1 : step / d
      const x = s.x + dx * r,
        z = s.z + dz * r
      if (!canWalk(x, z)) {
        stop()
        return
      }
      s.x = x
      s.z = z
      amount -= step
      if (step === d) path.shift()
    }
    const distance = hypot(goal[0] - s.x, goal[1] - s.z)
    let [x, z] = look
    if (distance > 2.2) {
      for (const p of path) {
        x = p[0]
        z = p[1]
        if (hypot(x - s.x, z - s.z) > 2.25) break
      }
    }
    const turn = atan2(s.x - x, s.z - z) - s.yaw
    s.yaw += atan2(sin(turn), cos(turn)) * (1 - exp(-5 * dt))
    s.target =
      distance < 5
        ? (places[destination]?.pitch ?? pitch[destination] ?? -0.15)
        : -0.17
    if (!path.length) {
      arrival += dt
      if (arrival > 1.12) stop()
    }
  }
  return {
    go,
    home: (entry) => go(6, entry),
    advance,
    manual: () => {
      if (!cycling) stop()
    },
    stop,
    open,
    dialog,
    active: () => !!path,
  }
}
