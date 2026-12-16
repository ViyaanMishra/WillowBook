import { webgl } from './scans-runtime.js'
import { setTileSize } from './geometry.js'
import { habitats, roam } from './wildlife.js'
import { skyStep, climate } from './climate.js'
import { life } from './life.js'
import { game } from './progress.js'
import { furnishings, animateRooms, specialMove } from './rooms.js'
import { startStreaming, forestry } from './stream.js'
import { frontier, animateFrontier, buildings } from './frontier.js'
import { walkStep, clearTransfer } from './contacts.js'
import { makeBike } from './bicycle.js'
import { cycle, newRide, clearBike, beside, parking, hop } from './cycling.js'
import { turnToward } from './population.js'
import { hedgerows } from './hedgerows.js'
import { verges, borderFlowers } from './verges.js'
import { air, winds, stepWind, gust } from './wind.js'
import { farmBuildings, crops, hatch, flutter } from './farms.js'
import { luggage, carry } from './traveler.js'
import { assemble } from './ensemble.js'
import { follow } from './follow.js'
import { forestFloor } from './woodland.js'
import { figures } from './figures.js'
import { notices, photography, visit } from './journal.js'
import { residents, animatePeople, people } from './people.js'
import { handcraft } from './handcraft.js'
import { hours } from './radiance.js'
import { guideWalk } from './guide.js'
import { waterside, swim } from './waterside.js'
import { canWalk, within } from './routes.js'
import { homes, mills, places, district } from './plan.js'
import { loadTextures } from './textures.js'
import { details, flight } from './details.js'
import { studio } from './light.js'
import {
  finish,
  sin,
  cos,
  hypot,
  abs,
  min,
  max,
  clamp,
  mix,
  PI,
} from './geometry.js'
import { terrain, distant } from './valley.js'
import { houses, bridge, windmill, tower, square, hub } from './buildings.js'
import { plants, meadow, gardens } from './grove.js'
import { ambience } from './sound.js'
const $ = (q) => document.querySelector(q)
const canvas = $('#view'),
  audio = ambience()
let maps = 0,
  geometry = 0
function progress(n) {
  if (n < 26) maps = n
  else geometry = n - 25
  $('#loading progress').value = 0.64 * maps + 3 * geometry
  const label = $('#loading small')
  label.textContent =
    maps === 25 && geometry === 4
      ? 'Lighting the village'
      : geometry === 4
        ? 'Finishing the textures'
        : geometry >= 2
          ? 'Planting the gardens'
          : 'Building the village'
}
const paint = () => new Promise((resolve) => setTimeout(resolve, 32))
async function run() {
  const textures = loadTextures(progress)
  if (!webgl) setTileSize(6)
  houses()
  bridge()
  tower()
  windmill()
  square()
  progress(26)
  await paint()
  plants()
  farmBuildings()
  verges()
  terrain(!webgl)
  progress(27)
  await paint()
  meadow()
  crops()
  distant()
  details()
  waterside()
  gardens()
  handcraft()
  forestFloor()
  residents()
  luggage()
  hatch()
  borderFlowers()
  hedgerows()
  frontier()
  furnishings()
  habitats()
  forestry(webgl)
  progress(28)
  await paint()
  await textures
  const {
    scene,
    camera,
    bake,
    materials,
    draw,
    relight,
    renderer,
    prepareView,
  } = studio(canvas, [...homes, ...buildings])
  const models = finish(scene, materials)
  const stream = startStreaming(scene, materials, models, renderer)
  const bike = makeBike(scene, materials.static)
  await figures(scene, materials, models)
  await assemble(scene, models, people)
  const sails = models.sails
  sails.position.set(...hub)
  sails.rotation.order = 'YXZ'
  sails.rotation.y = mills[2]
  sails.rotation.z = 0.69
  progress(29)
  await paint()
  const announce = notices()
  let hour = 0
  function changeTime() {
    const next = (hour + 1) % hours.length
    game.clock = [11, 18, 22][next]
    setHour(next)
  }
  function setHour(next) {
    if (next === hour) return
    hour = next
    announce(hours[hour].name)
    relight(hour)
    document.body.dataset.hour = hour
    $('#time').setAttribute(
      'aria-label',
      hours[hour].name + ' · Change time (T)',
    )
  }
  $('#time').onclick = changeTime
  function changeWind() {
    air.mode = (air.mode + 1) % winds.length
    const name = winds[air.mode][0]
    $('#wind').dataset.force = air.mode
    $('#wind').setAttribute('aria-label', name + ' · Change wind (B)')
    announce(name)
  }
  $('#wind').onclick = changeWind
  const input = new Set()
  const start = () => ({
    x: -3.35,
    z: 23.5,
    yaw: -0.158,
    pitch: -0.173,
    eye: 1.708,
    walk: 0,
    run: 0,
    phase: 0,
    distance: 4.25,
    aerial: false,
  })
  let state = start(),
    drag,
    axis = [0, 0],
    loc = -1
  const guide = $('#guide'),
    fly = $('#fly'),
    sound = $('#sound'),
    expand = $('#expand')
  function updateButton(button, active, on, off) {
    button.setAttribute('aria-pressed', String(active))
    button.setAttribute('aria-label', active ? off : on)
  }
  const rideButton = $('#cycle'),
    instruments = $('#instruments'),
    speedometer = $('#speed strong')
  const gears = ['I', 'II', 'III', 'IV', 'V'],
    gearDisplay = $('#hub')
  function rideUI() {
    const b = state.ride
    document.body.classList.toggle('riding', !!b)
    document.body.classList.toggle('flying', state.aerial)
    instruments.hidden = !b
    rideButton.setAttribute('aria-pressed', String(!!b))
    const label = b
      ? b.transfer?.out
        ? 'Ride'
        : b.stopping
          ? 'Stopping'
          : 'Dismount'
      : 'Ride'
    rideButton.querySelector('span').textContent = label
    rideButton.title = label + ' bicycle (E)'
    if (b) gearDisplay.textContent = gears[b.hub]
    if (b) speedometer.textContent = String(Math.round(b.v * 3.6))
  }
  function transfer(b, spot, out) {
    const dx = spot.x - b.x,
      dz = spot.z - b.z
    const x = dx * cos(b.yaw) - dz * sin(b.yaw)
    const z = dx * sin(b.yaw) + dz * cos(b.yaw)
    b.support = x < 0 ? -1 : 1
    b.transfer = { p: out ? 1 : 0, x, z, spot, out }
    b.backTime = 0
    b.stopping = false
    b.v = 0
    b.power = 0
    b.brake = 0
    b.foot = 1
    rideUI()
  }
  function dismount(automated = false, finish = false) {
    const b = state.ride
    if (!b) return
    const spot = b.transfer?.spot ?? beside(b.x, b.z, b.yaw, b.support, people)
    if (!spot && !automated) {
      b.stopping = false
      rideUI()
      announce('Move to a wider spot to dismount')
      return
    }
    if (!automated && !finish) {
      transfer(b, spot, true)
      return
    }
    b.v = 0
    b.lean = 0
    b.stopping = false
    b.transfer = null
    b.steer = 0
    state.parked = spot ? b : null
    state.ride = null
    if (spot && !automated) Object.assign(state, spot)
    if (automated) state.parked = parking(state, people)
    state.walk = state.run = 0
    rideUI()
  }
  function mount(center = false) {
    if (
      state.returnSpot ||
      state.aerial ||
      photo.active() ||
      walker.dialog.open
    )
      return
    walker.stop()
    state.seat = null
    const b = state.ride
    if (b) {
      if (b.transfer) {
        b.transfer.out = !b.transfer.out
        rideUI()
        return
      }
      if (b.v > 0.12 || !b.frontWheel.loaded || !b.rearWheel.loaded) {
        b.stopping = !b.stopping
        rideUI()
      } else dismount()
      return
    }
    const parked = state.parked
    const a = state.facing ?? state.yaw + PI
    let bike =
      !center &&
      parked &&
      hypot(parked.x - state.x, parked.z - state.z) < 1.42 &&
      clearTransfer(parked.x, parked.z, state.x, state.z, people) &&
      clearBike(parked.x, parked.z, parked.yaw, people)
        ? parked
        : null
    if (!center && !bike) bike = parking(state, people)
    if (!bike) {
      for (const offset of [0, 0.34, -0.34, 0.77, -0.77, 1.55]) {
        if (clearBike(state.x, state.z, a + offset, people)) {
          bike = newRide(state.x, state.z, a + offset)
          break
        }
      }
    }
    if (!bike) {
      announce('Move to a clear stretch of road')
      return
    }
    bike.backTime = 0
    bike.rollRate = 0
    bike.foot = 1
    bike.orbit = 0
    bike.brake = 0
    state.parked = null
    state.ride = bike
    if (!center && hypot(bike.x - state.x, bike.z - state.z) > 0.42)
      transfer(bike, { x: state.x, z: state.z }, false)
    state.x = bike.x
    state.z = bike.z
    state.facing = bike.yaw
    state.target = null
    rideUI()
    if (!center)
      announce(
        matchMedia('(pointer:coarse)').matches
          ? 'Push up to pedal · Pull back to brake'
          : 'Shift to sprint · X to hop · Space to brake',
      )
  }
  rideButton.onclick = () => mount()
  $('#hop').onclick = () => hop(state.ride)
  $('#bell').onclick = () => {
    if (!audio.ring()) announce('Enable sound to hear the bell')
  }
  function aerial() {
    if (state.returnSpot) return
    state.seat = null
    dismount(true)
    walker.stop()
    state.aerial = !state.aerial
    rideUI()
    magnification = 1
    if (!state.aerial) land()
    updateButton(fly, state.aerial, 'Aerial view', 'Walk')
    state.target = state.aerial ? -0.93 : -0.173
    guide.style.opacity = 0
  }

  const walker = guideWalk(
    () => state,
    aerial,
    () => {
      dismount(true)
      input.clear()
      axis = [0, 0]
      drag = null
      magnification = 1
      guide.style.opacity = 0
    },
  )
  const photo = photography(
    canvas,
    () => hour,
    changeTime,
    walker.stop,
    (factor) => {
      magnification = factor ? clamp(magnification * factor, 0.84, 2.75) : 1
    },
  )
  const book = life(
    () => state,
    () => {
      walker.stop()
      input.clear()
      axis = [0, 0]
      drag = null
      guide.style.opacity = 0
    },
    announce,
    setHour,
    walker,
  )
  fly.onclick = aerial
  sound.onclick = async () =>
    updateButton(
      sound,
      await audio.toggle(loc % 4),
      'Turn sound on',
      'Mute sound',
    )
  expand.onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else
      try {
        await document.documentElement.requestFullscreen()
      } catch {
        document.body.classList.toggle('focus')
        updateButton(
          expand,
          document.body.classList.contains('focus'),
          'Hide interface',
          'Show interface',
        )
      }
  }
  document.onfullscreenchange = () =>
    updateButton(
      expand,
      !!document.fullscreenElement,
      'Enter fullscreen',
      'Exit fullscreen',
    )
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (photo.gallery.open) return
    if (!walker.dialog.open && !e.repeat && e.code === 'KeyP') {
      photo.toggle()
      return
    }
    if (photo.active()) {
      if (e.code === 'KeyN' || e.code === 'KeyV') return
      if (e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) photo.snap()
        return
      }
      if (e.code === 'Escape') {
        photo.toggle()
        return
      }
      if (e.code === 'KeyG' || e.code === 'KeyH') return
      if (e.code === 'KeyR') photo.toggle()
    }
    if (walker.dialog.open && e.target.matches('select,input')) return
    if (e.code === 'KeyG' || e.code === 'KeyN') {
      if (!e.repeat) walker.open()
      return
    }
    if (walker.dialog.open) return
    if (/^(Key[WASD]|Arrow.*)$/.test(e.code)) walker.manual()
    if (['Escape', 'KeyR', 'KeyV'].includes(e.code)) walker.stop()
    if (state.ride && e.code === 'Space') e.preventDefault()
    input.add(e.code)
    if (e.repeat) return
    if (e.code === 'KeyE') mount()
    if (state.ride && e.code === 'KeyX') hop(state.ride)
    if (state.ride && e.code === 'KeyC') $('#bell').click()

    if (e.code === 'KeyB') changeWind()
    if (e.code === 'KeyT') changeTime()
    if (e.code === 'KeyH') document.body.classList.toggle('clean')
    if (e.code === 'KeyV') aerial()
    if (e.code === 'KeyF') expand.click()
    if (e.code === 'KeyM') sound.click()
    if (e.code === 'KeyR') {
      magnification = 1
      document.body.classList.remove('clean')
      state = start()
      state.parked = parking(state)
      rideUI()
      updateButton(fly, false, 'Aerial view', 'Walk')
      guide.style.opacity = 1
    }
  })
  window.onkeyup = (e) => input.delete(e.code)
  window.onblur = () => {
    input.clear()
    axis = [0, 0]
    drag = null
  }
  canvas.onpointerdown = (e) => {
    walker.manual()
    canvas.setPointerCapture(e.pointerId)
    drag = [e.clientX, e.clientY, e.pointerId]
  }
  canvas.onpointermove = (e) => {
    if (drag?.[2] !== e.pointerId) return
    if (state.ride) state.ride.orbit = 1.75
    state.yaw -= (e.clientX - drag[0]) * 0.004
    state.pitch = clamp(
      state.pitch - (e.clientY - drag[1]) * 0.0036,
      -1.4,
      1.26,
    )
    state.target = null
    drag = [e.clientX, e.clientY, e.pointerId]
    guide.style.opacity = 0
  }
  canvas.onlostpointercapture = () => (drag = null)
  const stick = $('#joystick')
  function joystick(e) {
    const r = stick.getBoundingClientRect(),
      x = e.clientX - r.left - 55,
      y = e.clientY - r.top - 55
    const d = max(37, hypot(x, y))
    axis = [x / d, -y / d]
    stick.firstElementChild.style.transform =
      'translate(' + axis[0] * 37 + 'px,' + -axis[1] * 37 + 'px)'
  }
  stick.onpointerdown = (e) => {
    walker.manual()
    stick.setPointerCapture(e.pointerId)
    joystick(e)
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) joystick(e)
  }
  stick.onlostpointercapture = () => {
    axis = [0, 0]
    stick.firstElementChild.style.transform = ''
  }

  // Orbit distance on foot, optical zoom in photo mode and from above.
  let magnification = 1
  const arrival = new URLSearchParams(location.search).get('start')
  const destination = places.find(
    (p) =>
      (p.slug === arrival || p.id === arrival) &&
      arrival &&
      !['market', 'pond'].includes(arrival),
  )
  if (!arrival) book.restore(state)
  if (destination) {
    const {
      goal: [x, z],
      look: [u, v],
    } = destination
    Object.assign(state, {
      x,
      z,
      yaw: Math.atan2(x - u, z - v),
      pitch:
        destination.pitch ??
        (arrival === 'hill' ? -0.24 : arrival === 'barn' ? 0.12 : -0.14),
    })
  } else if (arrival === 'wildflowers') {
    // A closer look at the western verge of Poppy Common.
    Object.assign(state, {
      x: -11,
      z: 61,
      yaw: Math.atan2(10, 8),
      pitch: -0.11,
    })
  } else if (arrival === 'market') {
    Object.assign(state, {
      x: 0,
      z: -8.4,
      yaw: 0,
      pitch: -0.175,
      eye: 1.708,
    })
  } else if (arrival === 'pond') {
    Object.assign(state, {
      x: -30,
      z: 22,
      yaw: 1.642,
      pitch: -0.145,
      eye: 1.708,
    })
  }
  if (new URLSearchParams(location.search).get('ride') === '1') {
    if (arrival === 'flowers') state.yaw = -0.218
    mount(true)
    if (state.ride)
      Object.assign(state, {
        yaw: state.ride.yaw - PI + 1.52,
        pitch: -0.09,
        distance: 2.82,
      })
  } else state.parked = parking(state)
  rideUI()
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) return
      e.preventDefault()
      if (!state.aerial && !photo.active()) {
        state.distance = clamp(
          state.distance * Math.exp(e.deltaY * (e.deltaMode ? 0.035 : 0.0011)),
          1.85,
          7,
        )
        guide.style.opacity = 0
        return
      }
      magnification = clamp(
        magnification * Math.exp(-e.deltaY * (e.deltaMode ? 0.035 : 0.0011)),
        0.84,
        2.75,
      )
      guide.style.opacity = 0
    },
    { passive: false },
  )
  const down = (k) => Number(input.has(k))
  function can(x, z) {
    return state.aerial ? within(x, z) : canWalk(x, z)
  }
  // A descending camera needs more space than a walker. Find an open patch
  // nearby so the player won't land against a wall or inside the river.
  function land() {
    for (let radius = 0; radius <= 13; radius += 0.55) {
      const count = 1 + Math.ceil(radius * 7)
      for (let i = 0; i < count; i++) {
        const a = (2 * PI * i) / count - state.yaw
        const x = state.x + radius * sin(a),
          z = state.z + radius * cos(a)
        if (!can(x, z)) continue
        let clear = true
        for (let k = 0; k < 8; k++) {
          if (
            !can(x + 1.28 * cos((k * PI) / 4), z + 1.28 * sin((k * PI) / 4))
          ) {
            clear = false
            break
          }
        }
        if (clear) {
          state.x = x
          state.z = z
          return
        }
      }
    }
  }
  let prevStep = 0
  const traffic = []
  function move(dt) {
    traffic.length = 0
    for (const p of people) if (p.range < 17) traffic.push(p)
    const wasRiding = !!state.ride
    const startX = state.x,
      startZ = state.z
    walker.advance(dt)
    let forward =
      axis[1] +
      down('KeyW') -
      down('KeyS') +
      down('ArrowUp') -
      down('ArrowDown')
    let side = axis[0] + down('KeyD') - down('KeyA')
    if (state.returnSpot) {
      specialMove(
        state,
        dt,
        forward,
        side + down('ArrowRight') - down('ArrowLeft'),
        camera,
      )
      audio.listener(
        state.x,
        state.z,
        state.eye,
        false,
        hour,
        null,
        !!state.room,
      )
      $('#place').textContent = state.room?.name || 'Bluewater Lake'
      loc = -1
      return
    }
    if (forward || side) state.seat = null
    if (state.ride) {
      if (forward || side) guide.style.opacity = 0
      const b = state.ride
      if (!photo.active()) {
        if (b.transfer) {
          const tr = b.transfer
          tr.p = clamp(tr.p + ((tr.out ? -1 : 1) * dt) / 0.91)
          b.lean *= Math.exp(-dt * 14)
          b.steer *= Math.exp(-dt * 11)
          if (tr.out && tr.p === 0) dismount(false, true)
          else if (!tr.out && tr.p === 1) b.transfer = null
        } else {
          cycle(
            b,
            dt,
            {
              throttle: forward,
              rain: climate.rain,
              back: forward < -0.45 && !down('Space'),
              brake: down('Space') || max(0, -forward) * 0.76,
              steer: down('ArrowLeft') - down('ArrowRight') - side,
              sprint: down('ShiftLeft') || down('ShiftRight'),
            },
            traffic,
          )
          state.x = b.x
          state.z = b.z
          b.orbit = max(0, b.orbit - dt)
          if (!drag && !b.orbit && b.v > 0.06)
            state.yaw = turnToward(
              state.yaw,
              b.yaw - PI + 0.088 * b.steer,
              1 - Math.exp(-dt * (b.v < 2 ? 2.9 : 5.6)),
            )
          if (gearDisplay.textContent !== gears[b.hub])
            gearDisplay.textContent = gears[b.hub]
          const v = String(Math.round(3.6 * b.v))
          if (speedometer.textContent !== v) speedometer.textContent = v
          if (
            b.stopping &&
            b.v < 0.12 &&
            b.frontWheel.loaded &&
            b.rearWheel.loaded
          )
            dismount()
        }
      }
      forward = side = 0
    } else state.yaw += dt * 1.64 * (down('ArrowLeft') - down('ArrowRight'))
    let length = hypot(forward, side)
    if (length > 0.01) {
      guide.style.opacity = 0
      const step =
        (dt *
          (state.aerial
            ? 11
            : down('ShiftLeft') || down('ShiftRight')
              ? game.energy
                ? 6.1
                : 5.4
              : 2.16)) /
        max(1, length)
      const xx = step * (side * cos(state.yaw) - forward * sin(state.yaw)),
        zz = step * (-forward * cos(state.yaw) - side * sin(state.yaw))
      if (!state.aerial) walkStep(state, xx, zz, traffic)
      else
        for (let i = 0; i < 5; i++) {
          if (can(state.x + xx * 0.2, state.z)) state.x += xx * 0.2
          if (can(state.x, state.z + zz * 0.2)) state.z += zz * 0.2
        }
    }
    let { x, z } = state
    if (!state.aerial && !state.ride && !can(x, z)) {
      for (let r = 0.3; r < 12; r += 0.35) {
        for (let a = 0; a < 6.28; a += 0.35) {
          const px = x + r * sin(a),
            pz = z + r * cos(a)
          if (can(px, pz)) {
            state.x = px
            state.z = pz
            return move(0)
          }
        }
      }
    }
    const ease = 1 - Math.exp(-5 * dt)
    state.eye = mix(state.eye, state.aerial ? 36 : 1.708, ease)
    if (state.target != null) state.pitch = mix(state.pitch, state.target, ease)
    const parkedThisFrame = wasRiding && !state.ride
    const footfall = follow(
      camera,
      state,
      parkedThisFrame ? 0 : x - startX,
      parkedThisFrame ? 0 : z - startZ,
      dt,
    )
    audio.listener(
      x,
      z,
      state.eye,
      !state.ride && footfall !== prevStep,
      hour,
      state.ride,
    )
    prevStep = footfall
    if (!state.aerial && state.eye < 2.2) {
      const site = visit(x, z)
      if (site) {
        announce('✦  ' + site + ' visited')
        audio.touch(site === 'Willow Pond', site === 'Clock Tower')
      }
    }
    const n = district(x, z)
    if (loc !== n) {
      loc = n
      $('#place').textContent = places[n].name
      audio.visit(loc % 4)
    }
  }
  let last = 0,
    t = 0
  function frame(ms) {
    const elapsed = clamp((ms - last) / 1000, 0.001, 0.35)
    const dt = min(elapsed, 0.16)
    last = ms
    if (book.modal.open || walker.dialog.open || photo.gallery.open) {
      requestAnimationFrame(frame)
      return
    }
    book.tick(state, elapsed)
    skyStep(elapsed)
    stepWind(elapsed)
    t += dt
    move(dt)
    if (camera.zoom !== magnification) {
      camera.zoom = mix(camera.zoom, magnification, 1 - Math.exp(-15 * dt))
      if (abs(camera.zoom - magnification) < 0.001) camera.zoom = magnification
      camera.updateProjectionMatrix()
    }
    if (!state.room) stream.step(state)
    animateRooms(models, state, t)
    roam(models, state, t, dt)
    state.period = hour
    state.inView = prepareView?.(state.room)
    state.pixels = renderer && !photo.active() ? canvas.height * camera.zoom : 0
    animatePeople(models, t, dt, state, hour)
    carry(models)
    const cycleModel = !state.room && (state.ride || state.parked)
    bike.show(
      cycleModel,
      !state.ride,
      !!cycleModel && (!state.ride || !state.obscured),
    )
    flight(models, t)
    flutter(models, t, state, hour)
    swim(models, t)
    animateFrontier(models, t)
    sails.rotation.z -= elapsed * (0.132 + 0.196 * gust(mills[0], mills[1]))
    camera.userData.indoors = !!state.room
    draw(
      t,
      !photo.pending() &&
        !!(
          camera.zoom !== magnification ||
          walker.active() ||
          ((state.ride?.v > 0.03 || state.ride?.airborne) && !photo.active()) ||
          drag ||
          input.size ||
          axis[0] ||
          axis[1] ||
          (state.eye > 2.05 && state.eye < 35.9)
        ),
    )
    photo.capture()
    requestAnimationFrame(frame)
  }
  // Deterministic camera stops for the local rendering regression suite.
  if (new URLSearchParams(location.search).get('benchmark') === '1') {
    window.benchmarkVisit = async (index) => {
      const p = places[index]
      if (!p || state.returnSpot) return
      walker.stop()
      const [x, z] = p.goal
      state = {
        ...start(),
        x,
        z,
        yaw: Math.atan2(x - p.look[0], z - p.look[1]),
        pitch: p.pitch ?? -0.173,
      }
      rideUI()
      await stream.ready(state)
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      )
    }
  }
  // Build the first terrain sectors in parallel with texture upload.
  const arrivalReady = stream.ready(state)
  bake()
  await arrivalReady
  frame(performance.now())
  $('#loading').remove()
}
run().catch((err) => {
  $('#loading').textContent =
    'Unable to load the village. Please reload in a modern browser.'
  throw err
})
