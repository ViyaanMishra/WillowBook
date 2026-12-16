import {
  box,
  panel,
  pole,
  post,
  blob,
  rect,
  group,
  local,
  PI,
  cos,
  sin,
} from './geometry.js'
import {
  wood,
  dark,
  honey,
  pale,
  stone,
  ash,
  metal,
  gold,
  red,
  blue,
  jade,
  linen,
  sides,
  barrel,
  wheel,
  crate,
  tub,
} from './craft.js'
import { entrances } from './regions.js'
const rooms = ['home', 'mail', 'bread', 'shop', ...entrances]
function folios(x, y, z, colour) {
  for (let i = 0; i < 3; i++)
    local(x, y + i * 0.073, z, i * 0.13, () => {
      box(0, 0.021, 0, 0.48, 0.054, 0.31, pale)
      box(0, 0.057, 0, 0.51, 0.019, 0.34, i % 2 ? red : colour)
      box(-0.241, 0.026, 0, 0.032, 0.082, 0.34, colour)
    })
}
function painting(x, y, z, w, h, kind) {
  box(x, y, z, w + 0.174, h + 0.17, 0.117, wood)
  box(x, y, z + 0.056, w + 0.085, h + 0.079, 0.068, gold)
  rect(x, y, z + 0.098, w, h, kind, 0x76797c)
}
function kettle(x, z) {
  pole(x, 0.964, z, 0.29, 0.21, 0.161, gold, 12)
  post([x + 0.14, 1.1, z], [x + 0.35, 1.28, z], 0.078, 0.046, gold)
  blob(x, 1.29, z, 0.071, 0.066, 0.061, wood)
  for (let s of sides) {
    pole(x + s * 0.46, 0.965, z + 0.162, 0.034, 0.152, 0.145, pale, 12)
    pole(x + s * 0.46, 1, z + 0.162, 0.14, 0.078, 0.104, pale, 12)
    pole(x + s * 0.46, 1.142, z + 0.162, 0.006, 0.091, 0.091, dark, 12)
  }
}
function starChart() {
  for (let j = 0; j < 14; j++) {
    const a = j * 2.399
    post([0, 3.8, 0], [3 * cos(a), 3.48, 3 * sin(a)], 0.012, 0.012, gold, 4)
    post(
      [3 * cos(a), 3.48, 3 * sin(a)],
      [3 * cos(a), 2.71 + j * 0.06, 3 * sin(a)],
      0.009,
      0.01,
      metal,
      4,
    )
    blob(
      3 * cos(a),
      2.66 + j * 0.06,
      3 * sin(a),
      0.172,
      0.172,
      0.172,
      [gold, jade, blue, red][j % 4],
      1,
      0.03,
    )
  }
  for (let j = 0; j < 3; j++)
    post(
      [0.61, 1.54, -2.42],
      [0.61 + 0.33 * cos(j * 2.1), 0.951, -2.42 + 0.32 * sin(j * 2.1)],
      0.044,
      0.029,
      wood,
    )
  post([0.34, 1.36, -2.47], [1.2, 1.91, -2.31], 0.071, 0.154, gold, 12)
  post([1.2, 1.91, -2.31], [1.27, 1.956, -2.3], 0.159, 0.159, metal, 12)
}
function concourse() {
  box(0, 0.47, -2.1, 5.31, 0.94, 0.16, jade)
  for (let j = -3; j <= 3; j++) {
    box(j * 0.75, 0.43, -1.99, 0.65, 0.67, 0.073, wood)
    box(j * 0.75, 0.43, -1.945, 0.55, 0.59, 0.048, honey)
  }
  // Brass ticket grilles above the counter with a central opening.
  box(0, 2.61, -2.26, 5.56, 0.19, 0.26, dark)
  box(0, 2.76, -2.27, 5.72, 0.1, 0.31, gold)
  for (let s of sides) {
    for (let i = 0; i < 2; i++)
      pole(s * (0.76 + i * 1.79), 0.94, -2.24, 1.74, 0.077, 0.077, wood)
    for (let j = 0; j <= 10; j++) {
      const x = 0.85 + j * 0.16
      const y = j < 3 || j > 7 ? 0.96 : 1.43
      pole(s * x, y, -2.23, 2.55 - y, 0.024, 0.024, gold, 6)
    }
    box(1.65 * s, 1.43, -2.21, 0.8, 0.059, 0.067, gold)
    box(1.65 * s, 2.25, -2.17, 1.63, 0.37, 0.09, jade)
    // The sign atlas shares its region names with the outdoor wayfinding boards.
    const i = s > 0 ? 32 : 25,
      u = (i % 2) * 0.5,
      v = Math.floor(i / 2) / 40,
      x = 1.65 * s
    panel(
      0xb4b4b4,
      [
        [x - 0.77, 2.104, -2.115],
        [x + 0.77, 2.104, -2.115],
        [x + 0.77, 2.395, -2.115],
        [x - 0.77, 2.395, -2.115],
      ],
      [
        [u + 0.002, v + 0.024, 26],
        [u + 0.498, v + 0.024, 26],
        [u + 0.498, v + 0.001, 26],
        [u + 0.002, v + 0.001, 26],
      ],
    )
    for (let j = 0; j < 3; j++) {
      const x = s * 3.68,
        y = 0.29 + j * 0.51
      box(x, y, -2.66, 1.32 - j * 0.14, 0.49, 0.69, [dark, red, wood][j])
      for (let a of sides) box(x + a * 0.38, y, -2.66, 0.062, 0.51, 0.72, gold)
      box(x, y + 0.26, -2.66, 0.31, 0.079, 0.21, metal)
    }
  }
  box(0, 1.73, -4.34, 3.9, 1.67, 0.25, wood)
  box(0, 1.73, -4.19, 3.78, 1.53, 0.071, metal)
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 7; i++) {
      const x = -1.56 + i * 0.51
      box(x, 1.18 + 0.278 * j, -4.12, 0.39, 0.16, 0.055, i < 2 ? gold : linen)
      for (let a of sides)
        box(x + a * 0.083, 1.18 + 0.278 * j, -4.09, 0.022, 0.16, 0.01, dark)
    }
}
function details(k) {
  if (k === 'station') concourse()
  if (k === 'glass') {
    for (let s of sides) {
      box(3.52 * s, 0.44, -3, 1.89, 0.89, 1.43, jade)
      for (let j = -1; j <= 1; j++) tub(s * 3.52 + j * 0.56, 0.9, -2.83, 0.36)
      for (let j = 1; j < 4; j++) tub(s * (0.29 + j * 0.64), 0.95, -2.39, 0.39)
    }
    for (let j = -2; j <= 2; j++) rect(j * 0.85, 2.39, -4.43, 0.76, 3.31, 13)
  }
  if (k === 'cycle' || k === 'boat' || k === 'mail') {
    for (let s of sides) {
      barrel(s * 3.68, 0.02, -2.68, 0.48)
      crate(s * 3.68, 1.01, -2.68, k === 'mail' ? pale : jade)
    }
    for (let j = -2; j <= 2; j++)
      for (let i = 0; i < 4; i++) {
        const x = j * 0.81,
          y = 0.89 + i * 0.45
        box(x, y, -4.24, 0.79, 0.43, 0.52, wood)
        box(x, y, -3.96, 0.69, 0.34, 0.08, i % 2 ? honey : dark)
        box(x, y, -3.89, 0.19, 0.098, 0.04, gold)
      }
  }
  if (k === 'chapel') {
    for (let s of sides) {
      for (let j = 0; j < 3; j++)
        pole(
          s * (3.34 + j * 0.42),
          0,
          -3.91,
          3.74 - j * 0.45,
          0.167,
          0.167,
          gold,
          12,
        )
      box(s * 3.77, 0.68, -3.92, 1.62, 1.36, 0.77, wood)
    }
    for (let j = 0; j < 12; j++)
      local(0, 2.73, -4.36, 0, () => {
        const a = (j * PI) / 6
        post(
          [0.24 * cos(a), 0.24 * sin(a), 0],
          [1.24 * cos(a), 1.24 * sin(a), 0],
          0.064,
          0.292,
          j % 2 ? blue : red,
          8,
        )
      })
    post([0, 2.73, -4.46], [0, 2.73, -4.16], 0.31, 0.31, gold, 18)
  }
  const civic = [
    'station',
    'mail',
    'hall',
    'library',
    'stars',
    'chapel',
    'tower',
    'beacon',
  ].includes(k)
  if (k === 'home' || k === 'cottage' || k === 'cabin') {
    painting(
      0,
      3.31,
      -4.46,
      2.52,
      1.12,
      k === 'cabin' ? 20 : k === 'home' ? 19 : 17,
    )
    for (let j = 0; j < 7; j++)
      box(
        -3.37,
        1.09,
        -1.28 - j * 0.117,
        2.14,
        0.03,
        0.053,
        j % 2 ? linen : 0xcb7720,
      )
    folios(-0.82, 0.961, -2.31, jade)
    kettle(0.61, -2.53)
  } else if (k === 'stars') {
    starChart()
    folios(-0.83, 0.95, -2.35, blue)
  } else if (k === 'cycle') {
    for (let j = -1; j <= 1; j++) wheel(j * 1.16, 3.23, -4.29, 0.492)
    for (let j = 0; j < 3; j++)
      box(-1.7 + j * 0.4, 1.12, -2.3, 0.26, 0.29, 0.44, j === 1 ? red : blue)
    wheel(1.35, 1.44, -2.27, 0.46)
  } else if (['bakery', 'bread', 'cafe', 'tearoom', 'inn'].includes(k)) {
    if (k === 'bread' || k === 'bakery') {
      for (let s of sides) crate(s * 0.79, 0.961, -2.37, 0xc8823d, true)
    } else {
      kettle(-0.72, -2.49)
      for (let s of sides) kettle(3.51 * s, 1.81)
    }
    painting(0, 3.32, -4.45, 2.57, 1.19, k === 'tearoom' ? 18 : 20)
  } else if (civic) {
    folios(0.8, 0.958, -2.51, blue)
    folios(-0.62, 0.955, -2.29, jade)
    if (k === 'station' || k === 'hall') {
      post([0, 3.34, -4.52], [0, 3.34, -4.31], 0.629, 0.629, wood, 22)
      post([0, 3.34, -4.31], [0, 3.34, -4.25], 0.55, 0.55, pale, 24)
      post([0, 3.34, -4.24], [0.29, 3.58, -4.24], 0.032, 0.024, metal)
      post([0, 3.34, -4.24], [-0.25, 3.5, -4.24], 0.029, 0.025, metal)
    } else if (k === 'library') {
      for (let s of sides)
        for (let j = 0; j < 5; j++)
          folios(s * (0.53 + j * 0.34), 2.54, -4.31, j % 2 ? blue : jade)
    } else if (k === 'chapel') {
      for (let s of sides)
        for (let j = 0; j < 4; j++)
          pole(
            s * (0.4 + j * 0.24),
            0.965,
            -2.76,
            0.38 - j * 0.038,
            0.052,
            0.052,
            0xffcf61,
          )
    } else if (k === 'mail') {
      for (let j = 0; j < 4; j++) {
        box(1.8, 1.02 + j * 0.113, -2.46, 0.81, 0.099, 0.5, pale)
        box(1.8, 1.04 + j * 0.113, -2.46, 0.092, 0.096, 0.52, red)
      }
    } else wheel(0, 3.36, -4.18, 0.54, honey)
  } else if (['farm', 'dairy', 'mill', 'ranch', 'ranger'].includes(k)) {
    barrel(2.42, 0, -2.81)
    barrel(3.3, 0, -2.53)
    if (k === 'mill' || k === 'ranch') wheel(0, 3.34, -4.24, 0.62, honey)
    else painting(0, 3.31, -4.36, 2.16, 1.1, k === 'ranger' ? 19 : 20)
    crate(-0.79, 0.966, -2.49, k === 'farm' ? 0xc23420 : 0xdfbb5c)
  } else if (k === 'glass') {
    for (let s of sides)
      for (let j = -2; j <= 2; j++) {
        post(
          [s * 2.73, 4.22, j * 1.39],
          [s * 2.73, 3.08, j * 1.39],
          0.019,
          0.019,
          metal,
        )
        pole(2.73 * s, 2.91, j * 1.39, 0.26, 0.2, 0.29, 0xad7053)
        for (let t = 0; t < 6; t++)
          blob(
            s * 2.73 + cos(t) * 0.31,
            3.16,
            j * 1.39 + sin(t) * 0.31,
            0.17,
            0.32,
            0.16,
            0x4f7731,
          )
      }
  } else {
    for (let s of sides)
      crate(
        s * 1.51,
        0.957,
        -2.46,
        k === 'fish' ? 0x7394ad : k === 'bazaar' ? 0xca3932 : 0xd89c44,
      )
    if (k === 'boat' || k === 'fish') wheel(0, 3.24, -4.29, 0.54, wood)
    else painting(0, 3.27, -4.38, 1.91, 1.03, 18)
  }
}
export function furnishSites() {
  for (const key of rooms) group('roomDetails-' + key, () => details(key))
}
export function showSite(models, s) {
  for (const k of rooms) {
    const mesh = models['roomDetails-' + k]
    mesh.visible = s.room?.kind === k
    if (mesh.visible) mesh.position.set(0, 62, 0)
  }
}
