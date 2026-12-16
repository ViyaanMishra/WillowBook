import {
  game,
  save,
  catalogue,
  buy,
  jobs,
  target,
  complete,
} from './progress.js'
import { places, district, launchPoint } from './plan.js'
import { regions } from './regions.js'
import { doors, restPoints } from './frontier.js'
import { canWalk } from './routes.js'
import { people } from './people.js'

const $ = (id) => document.getElementById(id)
const weather = ['Clear', 'Cloudy', 'Rain', 'Mist']
const faces = [
  'Maris',
  'Oswin',
  'Sorrel',
  'Elias',
  'Lin',
  'Rowan',
  'Bram',
  'Pippa',
  'Alden',
]
const chats = [
  'The north road climbs behind the clock tower. Look for the falls past the summit.',
  'Take the western road for Bluewater Lake. The rowing boats are free.',
  'There’s a lookout above the highland road. It’s a lovely spot at sunset.',
  'You can pick up work in the journal. A good photograph pays handsomely.',
  'The bakery is across the eastern bridge. Follow the smell of warm bread.',
  'My favourite ride runs from Stonehaven all the way to the coast.',
]
export function life(read, stop, announce, setHour, walker) {
  const modal = $('folio'),
    body = $('entries'),
    action = $('interact'),
    bar = $('fieldbar')
  let screen,
    focus,
    lastSave = 0,
    airTime = 0,
    weatherTime = 0,
    lastMinute = -1
  const dist = ([x, z]) => Math.hypot(read().x - x, read().z - z)
  const safeSpot = (p) =>
    Array.isArray(p) &&
    p.length === 2 &&
    p.every(Number.isFinite) &&
    canWalk(...p)
  function persist() {
    const s = read()
    const pos = s.returnSpot?.pos || [s.x, s.z]
    if (!s.aerial && safeSpot(pos)) game.position = pos
    game.yaw = s.returnSpot?.yaw ?? s.yaw
    if (!save()) $('balance').title = 'Storage unavailable · session only'
  }
  function leave() {
    const s = read(),
      b = s.returnSpot
    if (!b) return
    s.room = s.boat = s.returnSpot = null
    ;[s.x, s.z] = b.pos
    s.yaw = b.yaw
    s.facing = b.yaw + Math.PI
    s.pitch = -0.17
    s.obscured = false
    s.boom = 2.1
    document.body.classList.remove('inside')
    modal.close()
    persist()
  }
  function enter(place, boat = false) {
    const s = read()
    if (s.ride || s.aerial || s.returnSpot) return
    stop()
    s.seat = null
    s.returnSpot = { pos: [s.x, s.z], yaw: s.yaw }
    s.boat = boat
    s.room = boat ? null : place
    s.x = boat ? launchPoint[0] : 0
    s.z = boat ? launchPoint[1] : 2.08
    s.facing = Math.PI
    s.yaw = 0
    s.pitch = -0.15
    s.run = s.walk = 0
    document.body.classList.add('inside')
    modal.close()
    announce(
      boat
        ? 'W / S to row · A / D to steer · Q to dock'
        : place.name + ' · Q for actions',
    )
  }
  function page(title, description) {
    $('folioTitle').textContent = title
    $('balance').textContent = game.coins + ' coins'
    body.replaceChildren()
    if (description) {
      const p = document.createElement('p')
      p.textContent = description
      body.append(p)
    }
  }
  function item(label, note, fn, disabled = false) {
    const el = document.createElement(fn ? 'button' : 'div')
    el.className = 'entry'
    const span = document.createElement('span')
    span.textContent = label
    el.append(span)
    const detail = document.createElement('small')
    detail.textContent = note
    el.append(detail)
    if (fn) el.onclick = fn
    el.disabled = disabled
    body.append(el)
  }
  function refresh() {
    persist()
    render(screen)
  }
  function order() {
    const task = target()
    if (task) {
      item(
        task.verb,
        task.place.name + ' · ' + task.step + '/' + task.total,
        () => {
          if (read().room) leave()
          modal.close()
          walker.go(places.indexOf(task.place))
        },
      )
      item('Cancel job', 'No penalty', () => {
        game.job = null
        refresh()
      })
    } else
      jobs.forEach(([name, pay, ...steps], i) =>
        item(name, pay + ' coins · ' + steps.length + ' stops', () => {
          game.job = { id: i, step: 0 }
          refresh()
        }),
      )
  }
  function shop(kind) {
    page(
      'Village shop',
      'Purchased furnishings appear at home. Clothing and bicycle finishes are available in your bag.',
    )
    catalogue.forEach(([name, price, act], i) => {
      if (
        ['bread', 'bakery', 'cafe', 'tearoom'].includes(kind) &&
        act !== 'Eat'
      )
        return
      if (kind === 'cycle' && act !== 'Fit') return
      const owned = !!game.bag[name] && !['Eat', 'Plant'].includes(act)
      item(
        name,
        owned ? 'Owned' : price + ' coins',
        () => {
          if (buy(i)) shop(kind)
        },
        owned || price > game.coins,
      )
    })
  }
  function inventory() {
    const s = read()
    page(
      'Travel bag',
      'Use your purchases or visit Meadow Cottage to store supplies.',
    )
    catalogue.forEach(([name, , act], i) => {
      if (!game.bag[name]) return
      item(
        name + ' × ' + game.bag[name],
        act === 'Furnish' ? 'At home' : act,
        () => {
          if (act === 'Wear') game.outfit = [4, 5][i]
          if (act === 'Fit') game.frame = i === 2 ? 'gold' : 'sage'
          if (act === 'Eat') {
            game.bag[name]--
            game.energy = 90
          }
          if (act === 'Plant') {
            if (
              ![4, 5, 7, 8].includes(places[district(s.x, s.z)].region) ||
              s.returnSpot ||
              s.ride ||
              s.aerial
            ) {
              body.querySelector('p').textContent =
                'Plant these on foot in the woods, countryside, highlands or coast.'
              return
            }
            ;(game.flowers ??= []).push([s.x, s.z])
            game.flowers = game.flowers.slice(-32)
            game.bag[name]--
          }
          refresh()
        },
        act === 'Furnish',
      )
    })
    item('Original colours', 'Restore outfit and bike', () => {
      game.outfit = 9
      game.frame = 'teal'
      refresh()
    })
    if (s.room?.kind === 'home')
      for (const [name, , act] of catalogue) {
        if (!['Plant', 'Eat'].includes(act)) continue
        for (const [src, dst, label] of [
          [game.bag, game.chest, 'Store'],
          [game.chest, game.bag, 'Take'],
        ]) {
          if (src[name])
            item(label + ' ' + name, '× ' + src[name], () => {
              src[name]--
              dst[name] = (dst[name] || 0) + 1
              refresh()
            })
        }
      }
  }
  function render(id) {
    screen = id
    const s = read(),
      d = s.room
    if (id === 'bag') inventory()
    if (id === 'trade') shop(d?.kind)
    if (id === 'journal') {
      const count = Object.values(game.completed).reduce((a, b) => a + b, 0)
      page(
        'Field journal',
        game.visits.length +
          ' of 80 places · ' +
          count +
          ' jobs finished · ' +
          game.stamps.length +
          ' postcard stamps',
      )
      if (!d && !s.boat)
        item('Valley atlas', 'Search and navigate', () => {
          modal.close()
          walker.open()
        })
      if (!d && !s.boat)
        item('Meadow Cottage', 'Walk home', () => {
          modal.close()
          walker.home(doors[0].entry)
        })
      if (!d && !s.boat) order()
      for (let i = 0; i < regions.length; i++) {
        const stops = places.filter((p) => p.region === i)
        item(
          regions[i][0],
          stops.filter((p) => game.visits.includes(p.id)).length +
            ' / ' +
            stops.length +
            (game.stamps.includes(i) ? '  ✦' : ''),
        )
      }
    }
    if (id === 'pause') {
      page(
        'Willowbrook',
        'Your progress is saved on this device. Quality changes take effect when you reload.',
      )
      item('Resume', 'Esc', () => modal.close())
      item('Graphics', game.quality, () => {
        const values = ['Ultra', 'High', 'Balanced', 'Low']
        game.quality = values[(values.indexOf(game.quality) + 1) % 4]
        refresh()
      })
      item('Time', game.auto ? '48-minute day' : 'Hold current time', () => {
        game.auto = !game.auto
        refresh()
      })
      item('Weather', game.weather, () => {
        game.weather = weather[(weather.indexOf(game.weather) + 1) % 4]
        weatherTime = 0
        refresh()
      })
      item('Weather changes', game.fixed ? 'Manual' : 'Automatic', () => {
        game.fixed = !game.fixed
        refresh()
      })
      item('Performance display', game.stats ? 'On' : 'Off', () => {
        game.stats = !game.stats
        refresh()
      })
      item('Save and reload', 'Apply graphics', () => {
        persist()
        location.reload()
      })
    }
    if (id === 'room') {
      page(
        d.name,
        d.kind === 'home'
          ? 'Your home on Meadow Lane.'
          : 'Welcome to ' + regions[d.region][0] + '.',
      )
      if (d.kind === 'home' || ['inn', 'cabin', 'cottage'].includes(d.kind)) {
        item('Sleep until morning', '08:00', () => {
          game.clock = 8
          setHour(0)
          modal.close()
          persist()
        })
      }
      if (d.kind === 'home')
        item('Open storage', 'Travel bag', () => render('bag'))
      else {
        item('Browse goods', 'Shop', () => render('trade'))
        item('Ask about local work', 'Jobs', () => {
          page('Noticeboard')
          order()
        })
      }
      item('Return outside', d.name, leave)
    }
    if (id === 'near') {
      page(focus.label, focus.chat)
      for (const row of focus.items) item(...row)
    }
  }
  function open(id) {
    if (walker.dialog.open || document.body.classList.contains('shooting'))
      return
    if (modal.open && screen === id) {
      modal.close()
      return
    }
    stop()
    render(id)
    if (!modal.open) modal.showModal()
  }
  function interact() {
    const s = read()
    if (s.boat || s.seat) {
      if (s.seat) {
        s.seat = null
        return
      }
      leave()
      return
    }
    if (s.room) {
      open('room')
      return
    }
    if (focus) open('near')
  }
  const handle = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey || walker.dialog.open) return
    if (
      read().returnSpot &&
      ['KeyE', 'KeyV', 'KeyG', 'KeyN', 'KeyR'].includes(e.code)
    ) {
      e.stopImmediatePropagation()
      return
    }
    if (document.body.classList.contains('shooting')) return
    if (modal.open) {
      if (e.code === 'Escape') {
        e.preventDefault()
        modal.close()
      }
      e.stopImmediatePropagation()
      return
    }
    const id = { KeyI: 'bag', KeyJ: 'journal', Escape: 'pause' }[e.code]
    if (e.code === 'Escape' && walker.active()) return
    if (!id && e.code !== 'KeyQ') return
    e.preventDefault()
    e.stopImmediatePropagation()
    if (!e.repeat) id ? open(id) : interact()
  }
  window.addEventListener('keydown', handle, true)
  window.addEventListener('pagehide', persist)
  window.addEventListener('valley-photo', () => {
    const s = read(),
      p = places[district(s.x, s.z)]
    if (s.returnSpot) return
    if (!game.stamps.includes(p.region)) game.stamps.push(p.region)
    const q = target()
    if (q?.name === 'Photographer' && dist(q.place.goal) < 12 && !s.aerial)
      announce(complete(game.job.id, game.job.step))
    persist()
  })
  $('closeFolio').onclick = () => modal.close()
  action.onclick = interact
  bar
    .querySelectorAll('button')
    .forEach((b) => (b.onclick = () => open(b.dataset.screen)))
  function prompts(s) {
    focus = null
    if (s.boat || s.seat || s.room)
      focus = {
        label: s.boat ? 'Dock boat' : s.seat ? 'Stand up' : s.room.name,
      }
    else if (!s.ride && !s.aerial && s.eye < 2.3) {
      const items = [],
        q = target(),
        d = doors.find(
          (o) =>
            dist(o.entry) < (o.kind === 'home' ? 3 : 3.8) ||
            (o.region > 0 && dist(o.goal) < 4.25) ||
            (o.look && dist(o.look) < 6.75),
        )
      const local = places[district(s.x, s.z)]
      const npc = people.find((p) => Math.hypot(s.x - p.x, s.z - p.z) < 2.35)
      const seat = restPoints.find((p) => dist(p) < 1.9)
      if (q && dist(q.place.goal) < 6) {
        if (q.name === 'Photographer')
          items.push([
            'Open camera',
            'Take a photograph',
            () => {
              modal.close()
              $('photo').click()
            },
          ])
        else {
          const { id, step } = game.job
          items.push([
            q.verb,
            'Job · ' + q.step + '/' + q.total,
            () => {
              modal.close()
              const result = complete(id, step)
              if (result) announce(result)
            },
          ])
        }
      }
      if (d) items.push(['Enter ' + d.name, 'Visit', () => enter(d)])
      if (
        (local.kind === 'lake' && dist(local.goal) < 6) ||
        (local.kind === 'boat' && dist(local.goal) < 6)
      )
        items.push(['Row on Bluewater Lake', 'Free', () => enter(null, true)])
      if (local.name === 'Market Square' && dist([0, -15]) < 7)
        items.push(['Market stalls', 'Shop', () => render('trade')])
      if (seat)
        items.push([
          'Sit on bench',
          'Rest',
          () => {
            s.seat = seat
            modal.close()
          },
        ])
      if (npc)
        items.push([
          'Speak with ' + faces[npc.style],
          'Talk',
          () => {
            page(faces[npc.style], chats[npc.i % chats.length])
            item('Ask about work', 'Jobs', () => {
              page('Village jobs')
              order()
            })
          },
        ])
      if (items.length) focus = { label: items[0][0], items, chat: local.name }
    }
    action.hidden = !focus
    if (focus && action.firstElementChild.textContent !== focus.label)
      action.firstElementChild.textContent = focus.label
  }
  let total = 0,
    elapsed = 0
  function tick(s, dt) {
    if (game.auto) game.clock = (game.clock + dt / 120) % 24
    const h = game.clock
    const period = h < 5 || h >= 20 ? 2 : h < 8 || h >= 17 ? 1 : 0
    setHour(period)
    if (!game.fixed && (weatherTime += dt) > 285) {
      weatherTime = 0
      game.weather =
        weather[
          (weather.indexOf(game.weather) + 1 + Math.floor(Math.random() * 3)) %
            4
        ]
    }
    if (game.energy) game.energy = Math.max(0, game.energy - dt)
    const minute = Math.floor(h * 60)
    if (
      minute !== lastMinute ||
      $('clockface').dataset.weather !== game.weather
    ) {
      lastMinute = minute
      $('clockface').dataset.weather = game.weather
      $('clockface').textContent =
        String(Math.floor(h)).padStart(2, '0') +
        ':' +
        String(minute % 60).padStart(2, '0') +
        ' · ' +
        game.weather
    }
    if ((lastSave += dt) > 6) {
      lastSave = 0
      persist()
    }
    if ((airTime += dt) > 0.11) {
      airTime = 0
      prompts(s)
    }
    elapsed += dt
    total++
    if (elapsed > 1) {
      $('perf').hidden = !game.stats
      if (game.stats)
        $('perf').textContent =
          Math.round(total / elapsed) +
          ' fps · ' +
          (window.valleyMetrics?.chunks || 0) +
          ' sectors'
      elapsed = total = 0
    }
  }
  return {
    tick,
    modal,
    persist,
    restore(s) {
      if (safeSpot(game.position)) {
        ;[s.x, s.z] = game.position
        s.yaw = game.yaw ?? 0
      }
    },
  }
}
