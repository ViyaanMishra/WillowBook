// Survey in metres. Each stop sits on a lane, facing a feature set back from it.
export const regions = [
  ['Willowbrook', 0, 0, 0x86ad45],
  ['Pinecrest Mountains', 0, -177, 0x618644],
  ['Lakeside', -177, 0, 0x7dad60],
  ['Eastmere', 177, 0, 0x97ad5c],
  ['Whispering Woods', -177, -177, 0x537742],
  ['Rosewood Countryside', 177, 177, 0xa7bc49],
  ['Stonehaven', 177, -177, 0x919f61],
  ['Willow Coast', 0, 177, 0xbac572],
  ['Misty Highlands', -177, 177, 0x849c65],
]
export const radiusX = 272,
  radiusZ = 264
export const lake = [-177, -96, 33, 22]
export const lakeEdge = (x, z) =>
  (Math.hypot((x + 177) / 33, (z + 96) / 22) - 1) * 22
export const shore = (x) =>
  242 +
  4 * Math.sin(x * 0.075) +
  Math.min(55, Math.max(0, Math.abs(x) - 60) * 1.5)
export const outerEdge = (x, z) => Math.min(lakeEdge(x, z), shore(x) - z)
export const remoteGates = [-237, -117, 117, 237]
const contents = [
  'Pinecrest Summit:peak|Silverfall Waterfall:falls|Mountain Lodge:inn|Eagle’s Viewpoint:lookout|Pinecrest Campsite:camp|Crystal Spring:spring|Ranger Station:ranger|Mountain Railway Tunnel:tunnel',
  'Bluewater Lake:lake|Fisherman’s Wharf:wharf|Lakeside Café:cafe|Sunset Beach:beach|Lakeside Town Square:plaza|Wooden Boardwalk:deck|Boathouse:boat|Lighthouse Point:beacon',
  'Railway Station:station|Shopping Arcade:arcade|Bicycle Workshop:cycle|Eastmere Fountain:fountain|Eastmere High Street:street|Grand Bakery:bakery|Central Park:park|Town Hall:hall',
  'Ancient Oak:oak|Mushroom Grove:mushroom|Woodland Cottage:cottage|Deer Meadow:deer|Hidden Creek:creek|Forest Suspension Bridge:rope|Firefly Clearing:firefly|Abandoned Watermill:mill',
  'Rosewood Farm:farm|Horse Ranch:ranch|Strawberry Fields:berry|Pumpkin Patch:pumpkin|Dairy Farm:dairy|Rose Gardens:rose|Country Greenhouse:glass|Farmers’ Market:bazaar',
  'Castle Ruins:castle|Stonehaven Courtyard:court|Ancient Watchtower:tower|Bell Chapel:chapel|Cobblestone Alley:alley|Old Library:library|Historic Gardens:garden|Stone Aqueduct:aqueduct',
  'Seaside Promenade:promenade|Rocky Cliffs:cliff|Harbour Market:fish|Sea Arch:arch|Sandy Cove:cove|Fishing Harbour:dock|Coastal Trail:trail|Cliffside Café:tearoom',
  'Highland Pass:pass|Cloud Meadow:cloud|Observatory:stars|Wildflower Plateau:wild|Highland Cabin:cabin|Misty Ravine:ravine|Twin Waterfalls:twin|Valley Overlook:vista',
]
export const entrances = new Set(
  'inn ranger cafe boat station arcade cycle bakery hall cottage mill farm ranch dairy glass bazaar chapel library fish tearoom cabin stars beacon tower'.split(
    ' ',
  ),
)
export const excursions = [],
  trails = [],
  circuits = []
// Survey bends are measured perpendicular to each leg in metres.
const bends = [
  [],
  [6, -5, 4, -8, 5, 7, -5, 4],
  [-4, 6, 0, 6, -6, 0, 3, -3],
  [0, 0, 0, 0, 0, 0, 0, 0],
  [7, -4, 5, -7, 4, 5, -3, -5],
  [-6, 3, -5, 5, 3, -4, 4, 7],
  [-5, 4, -6, 2, 5, -8, 3, 4],
  [-4, 4, -6, 4, 3, -4, -5, 4],
  [7, -8, 6, -4, 4, -6, 7, -8],
]
const widths = [0, 1.42, 1.86, 2.48, 1.25, 1.67, 1.83, 1.58, 1.35]
function bend([x, z], [u, v], offset) {
  const d = Math.hypot(x - u, z - v)
  const n = Math.ceil(d / 6),
    pts = []
  if (offset)
    for (let i = 1; i < n; i++) {
      const f = i / n,
        b = (4 * f * (1 - f) * offset) / d
      pts.push([x + (u - x) * f - (v - z) * b, z + (v - z) * f + (u - x) * b])
    }
  return pts
}
function path(...pts) {
  const road = [1.92, pts[0]]
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i]
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 30)
      road.push(...bend(a, b, (i % 2 ? 1 : -1) * 4.1))
    road.push(b)
  }
  trails.push(road)
}
const anchors = []
for (let r = 1; r < regions.length; r++) {
  const [, x, z] = regions[r]
  // The two valley crossings use straight spans. Elsewhere the trail
  // follows each district's own ridge, beach or market street.
  const outlines = {
    1: [
      [0, -57],
      [39, -48],
      [61, -17],
      [55, 16],
      [4, 55],
      [-26, 36],
      [-63, -9],
      [-28, -39],
    ],
    2: [
      [0, -61],
      [32, -66],
      [60, -19],
      [60, 21],
      [-4, 62],
      [-60, 19],
      [-60, -24],
      [-44, -66],
    ],
    3: [
      [10, -56],
      [60, -56],
      [60, -23],
      [60, 40],
      [0, 40],
      [-60, 40],
      [-60, -19],
      [-60, -56],
    ],
    4: [
      [-6, -62],
      [49, -35],
      [56, -6],
      [27, 30],
      [-25, 42],
      [-48, 27],
      [-69, -9],
      [-50, -32],
    ],
    5: [
      [4, -55],
      [49, -29],
      [58, 9],
      [21, 51],
      [-25, 58],
      [-53, 39],
      [-59, 0],
      [-38, -41],
    ],
    6: [
      [-8, -55],
      [58, -48],
      [64, -14],
      [36, 35],
      [4, 61],
      [-42, 51],
      [-64, -12],
      [-42, -34],
    ],
    7: [
      [3, -40],
      [49, -16],
      [63, 22],
      [47, 51],
      [0, 56],
      [-42, 53],
      [-75, 1],
      [-30, -28],
    ],
    8: [
      [0, -55],
      [51, -38],
      [63, -10],
      [42, 53],
      [6, 45],
      [-34, 55],
      [-63, 9],
      [-49, -35],
    ],
  }
  const pts = outlines[r]
  const loop = pts.map(([a, b]) => [a + x, b + z])
  anchors[r] = loop
  circuits[r] = []
  const items = contents[r - 1].split('|')
  loop.forEach((goal, i) => {
    const [name, kind] = items[i].split(':')
    const [a, b] = pts[i],
      angle = Math.atan2(a, b)
    const look = [
      goal[0] + 10 * Math.sin(angle),
      goal[1] + 10 * Math.cos(angle),
    ]
    excursions.push({
      name,
      goal,
      look,
      angle,
      kind,
      region: r,
      label: goal,
      slug: kind,
      indoor: entrances.has(kind),
    })
    const next = loop[(i + 1) % 8]
    const mid = bend(goal, next, bends[r][i])
    circuits[r].push(goal, ...mid)
    trails.push([widths[r], goal, ...mid, next])
  })
}
const at = (r, i) => anchors[r][i]
// Long-distance roads are explicit graph edges, including shared junctions.
path(at(4, 2), [-92, -189], at(1, 6))
path(at(1, 2), [94, -207], at(6, 6))
path(at(6, 4), [195, -91], at(3, 0))
path(at(3, 4), [171, 68], [166, 90], at(5, 0))
path(at(5, 6), [96, 165], at(7, 2))
path(at(7, 6), [-91, 149], at(8, 2))
path(at(8, 0), [-190, 94], at(2, 4))
path(at(2, 7), [-225, -96], at(4, 5))
// Streets through town centres and bridle paths across the meadows.
path(at(1, 3), [9, -169], [-8, -186], at(1, 7))
path(at(2, 1), [-165, -36], [-196, -28], at(2, 6))
path(at(3, 0), [187, -33], at(3, 2))
path(at(3, 7), [145, -33], [187, -33])
path(at(3, 3), [191, 21], [150, 22], at(3, 5))
path(at(4, 0), [-196, -191], [-178, -171], at(4, 3))
path(at(5, 0), [174, 156], [184, 181], at(5, 3))
path(at(6, 0), [176, -191], [191, -161], at(6, 3))
path(at(6, 6), [142, -184], [176, -191], at(6, 2))
path(at(7, 2), [18, 193], [-20, 207], at(7, 5))
path(at(8, 1), [-166, 171], [-186, 198], at(8, 5))
path([-4, -45], [-6, -63], [1, -85], [-12, -104], at(1, 4))
path([39, -19], [41, -12], [48, -10], [57, -13], [67, -24], [92, -16], at(3, 6))
path([65, 40], [90, 43], at(3, 5))
path([-49, -26], [-71, -33], [-94, -24], at(2, 2))
path([-65, 46], [-70, 53], [-85, 52], [-90, 33], at(2, 3))
path([12, 101], [15, 112], at(7, 0))
path([76, 63], [95, 90], [111, 116], at(5, 7))
path([-54, 85], [-78, 112], at(8, 1))
const regionGrid = [4, 1, 6, 2, 0, 3, 8, 7, 5]
export function regionAt(x, z) {
  const i = x < -99 ? 0 : x > 99 ? 2 : 1,
    j = z < -93 ? 0 : z > 115 ? 2 : 1
  return regionGrid[j * 3 + i]
}
export const slugify = (s) =>
  s
    .toLowerCase()
    .replaceAll('’', '')
    .replace(/[^a-z0-9]+/g, '-')
