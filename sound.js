import { climate } from './climate.js'
import { air, gust } from './wind.js'
import { edge, lane, pier, west } from './plan.js'
// Procedural breeze, stream, birdsong and harp. Audio starts only on request.
export function ambience() {
  let ctx,
    master,
    brook,
    rustle,
    wind,
    tyre,
    lastTick = 0,
    lastStroke = -1,
    rain,
    crickets,
    foot,
    night = false,
    lastStep = 0,
    lastWater = 0,
    timer,
    playing = false,
    phrase = 0
  function noise(frequency, Q, gain) {
    const rate = ctx.sampleRate
    const buffer = ctx.createBuffer(1, rate * 7, rate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      level = ctx.createGain()
    source.buffer = buffer
    source.loop = true
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    filter.Q.value = Q
    level.gain.value = gain
    source.connect(filter).connect(level).connect(master)
    source.start()
    return level.gain
  }
  function note(from, to, volume, duration, delay = 0) {
    const n = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + delay
    n.frequency.setValueAtTime(from, t)
    n.frequency.exponentialRampToValueAtTime(to, t + duration * 0.52)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(volume, t + 0.025)
    g.gain.exponentialRampToValueAtTime(0.00001, t + duration)
    n.connect(g).connect(master)
    n.start(t)
    n.stop(t + duration + 0.01)
  }
  function birds() {
    const root = 1650 + Math.random() * 1290
    for (let n = 0; !night && n < 2 + Math.random() * 4; n++) {
      note(
        root * (n % 2 ? 1.25 : 0.85),
        root * (n % 2 ? 1 : 1.41),
        0.017,
        0.18,
        n * 0.157,
      )
    }
    if (phrase++ % 2 === 0) {
      const pitches = [293.66, 369.99, 440, 493.88, 587.33, 739.99, 880]
      const bar = [
        [0, 2, 4, 3],
        [1, 3, 5, 4],
        [0, 2, 3, 1],
        [2, 4, 6, 5],
      ][(phrase >> 1) % 4]
      bar.forEach((idx, j) =>
        note(pitches[idx], pitches[idx], 0.023, 3.5, 0.97 * j),
      )
    }
    timer = setTimeout(birds, 3600 + Math.random() * 4800)
  }
  function visit(n) {
    if (!playing) return
    brook.setTargetAtTime(
      [0.115, 0.064, 0.009, 0.083][n],
      ctx.currentTime,
      0.44,
    )
    const f = [440, 493.88, 587.33, 369.99][n]
    note(f, f, 0.053, 1.2)
    note(f * 1.5, f * 1.5, 0.032, 1.45, 0.13)
  }
  async function toggle(n) {
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.gain.value = 0
      master.connect(ctx.destination)
      rain = noise(2950, 0.47, 0)
      wind = noise(345, 0.62, 0.065)
      brook = noise(1900, 0.48, 0.095)
      tyre = noise(487, 0.87, 0)
      rustle = noise(660, 0.94, 0.02)
      crickets = noise(4940, 32, 0)
      const pulse = ctx.createOscillator(),
        pulseGain = ctx.createGain()
      pulse.frequency.value = 5.84
      pulseGain.gain.value = 0.006
      pulse.connect(pulseGain).connect(crickets)
      pulse.start()
      foot = ctx.createBuffer(
        1,
        Math.floor(ctx.sampleRate * 0.185),
        ctx.sampleRate,
      )
      const pcm = foot.getChannelData(0)
      for (let i = 0; i < pcm.length; i++) {
        const t = i / ctx.sampleRate
        pcm[i] =
          (2 * Math.random() - 1) *
          Math.min(1, t * 130) *
          Math.exp(-t * 22) *
          (0.49 + 0.24 * Math.cos(t * 93))
      }
    }
    await ctx.resume()
    playing = !playing
    master.gain.setTargetAtTime(playing ? 0.87 : 0, ctx.currentTime, 0.09)
    if (playing) {
      visit(n)
      birds()
    } else clearTimeout(timer)
    return playing
  }
  document.addEventListener('visibilitychange', () => {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume()
  })
  function touch(water, bell) {
    if (!playing) return
    if (water) {
      note(285, 680, 0.058, 0.125)
      note(355, 910, 0.025, 0.14, 0.056)
    }
    if (bell) {
      for (const [f, g] of [
        [293.66, 0.067],
        [587.33, 0.047],
        [880, 0.026],
        [1187, 0.016],
        [1587, 0.008],
      ]) {
        note(f, f, g, 5.1)
        note(f * 1.002, f * 1.002, g * 0.5, 4.7)
      }
    }
  }
  function ring() {
    if (!playing) return false
    for (const delay of [0, 0.129])
      for (const [freq, gain] of [
        [1174, 0.078],
        [2352, 0.029],
        [3385, 0.012],
        [4710, 0.009],
      ]) {
        note(freq, freq * 0.998, gain, 0.94, delay)
      }
    return true
  }
  function listener(x, z, eye, moved, hour, ride, indoors = false) {
    if (!playing) return
    const t = ctx.currentTime
    const velocity = ride?.v || 0
    rain.setTargetAtTime(climate.rain * (indoors ? 0.028 : 0.15), t, 0.25)
    if (indoors) {
      for (const param of [brook, rustle, wind, tyre, crickets])
        param.setTargetAtTime(0.001, t, 0.23)
      return
    }
    tyre.setTargetAtTime(
      ride?.airborne
        ? 0
        : Math.min(0.17, velocity * (lane(x, z) > 0 ? 0.022 : 0.009)),
      t,
      0.09,
    )
    if (ride?.landing > 0.38)
      note(108, 48, Math.min(0.087, 0.032 * ride.landing), 0.118)
    if (velocity > 0.42) {
      const stroke = Math.floor(ride.phase / Math.PI)
      if (ride.power > 0.08 && stroke !== lastStroke)
        note(207, 139, 0.012, 0.077)
      if (ride.power <= 0.08 && t >= lastTick) {
        note(1760, 970, 0.009, 0.041)
        lastTick = t + 0.132 / velocity
      }
      lastStroke = stroke
    }
    night = hour === 2
    if (t - lastWater > 0.18) {
      const near = Math.max(0, edge(x, z)),
        well = Math.hypot(x, z + 15)
      const volume = 1 / (1 + Math.max(eye - 2, 0) * 0.14)
      brook.setTargetAtTime(
        volume * (0.009 + 0.15 / (1 + near * 0.58) + 0.23 / (1 + well * 0.4)),
        t,
        0.35,
      )
      const pulse = gust(x, z)
      wind.setTargetAtTime(
        0.018 +
          0.043 * pulse +
          0.025 * air.strength +
          Math.min(0.1, 0.00039 * velocity * velocity),
        t,
        0.29,
      )
      rustle.setTargetAtTime(
        0.009 + (z > 39 ? 0.062 : 0.025) * pulse + 0.037 * (1 - volume),
        t,
        0.18,
      )
      crickets.setTargetAtTime(night ? 0.028 : 0.003, t, 0.26)
      lastWater = t
    }
    if (!moved || eye > 2.5 || t - lastStep < 0.175) return
    lastStep = t
    const timber =
      pier(x, z) || (Math.abs(x + 34) < 1.7 && Math.abs(z - west) < 7.5)
    const stone =
      (Math.abs(x) < 2.1 && Math.abs(z) < 7.35) || Math.hypot(x, z + 15) < 6.31
    const f = ctx.createBiquadFilter(),
      source = ctx.createBufferSource(),
      gain = ctx.createGain()
    source.buffer = foot
    source.playbackRate.value = 0.94 + Math.random() * 0.14
    f.type = 'lowpass'
    f.frequency.value = timber
      ? 630
      : stone
        ? 1460
        : lane(x, z) < 0
          ? 2290
          : 3550
    gain.gain.value = stone ? 0.43 : 0.31
    source.connect(f).connect(gain).connect(master)
    source.start()
    note(
      timber ? 188 : 119,
      timber ? 105 : 58,
      stone ? 0.048 : 0.037,
      timber ? 0.162 : 0.1,
    )
  }
  return { toggle, visit, touch, listener, ring }
}
