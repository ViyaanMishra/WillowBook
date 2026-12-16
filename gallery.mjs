// Rebuild after SITES=all. All images are unedited captures of the game.
import { places } from './plan.js'
import { regions } from './regions.js'
import { writeFileSync, accessSync } from 'node:fs'
import { chromium } from 'playwright-core'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const out = path.resolve('../checks')
const sections = regions.slice(1).map(([name], r) => {
  const links = places
    .map((p, i) => {
      if (p.region !== r + 1) return ''
      accessSync(out + '/view-' + i + '.png')
      return `<a href="view-${i}.png"><img alt="" width="960" height="540" src="view-${i}.png"><span>${p.name}</span></a>`
    })
    .join('')
  return `<section><h2>${name}</h2><div>${links}</div></section>`
})
const pairs = [
  ['station', 32],
  ['falls', 17],
  ['lake', 24],
  ['farm', 48],
  ['ruins', 56],
  ['cove', 68],
]
const comparisons = pairs
  .map(([file, id]) => {
    const name = places[id].name
    return (
      '<h3>' +
      name +
      '</h3><div class="pair">' +
      [
        ['before-detail/' + file, 'Earlier expansion'],
        ['view-' + id, 'Current build'],
      ]
        .map(
          ([url, caption]) =>
            '<a href="' +
            url +
            '.png"><img width="960" height="540" src="' +
            url +
            '.png" alt="' +
            name +
            '"><span>' +
            caption +
            '</span></a>',
        )
        .join('') +
      '</div>'
    )
  })
  .join('')
const interiors = [
  ['home', 'Meadow Cottage'],
  ['inside-station', 'Railway Station'],
  ['interior-34', 'Bicycle Workshop'],
  ['interior-54', 'Country Greenhouse'],
  ['interior-59', 'Bell Chapel'],
  ['rowing', 'Rowing on Bluewater Lake'],
  ['cycling', 'Touring bicycle'],
  ['weather', 'Weather at Silverfall'],
]
  .map(
    ([file, name]) =>
      '<a href="' +
      file +
      '.png"><img alt="" width="960" height="540" src="' +
      file +
      '.png"><span>' +
      name +
      '</span></a>',
  )
  .join('')
const filename = out + '/Gallery.html'
writeFileSync(
  filename,
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Willowbrook · Field notes</title>
<style>
body{background:#102421;color:#fff6dc;max-width:1640px;margin:auto;font:16px system-ui;padding:2vw}
header{padding:32px 1%}h1,h2{font:normal clamp(24px,4vw,54px) Georgia;margin:0}h2{font-size:24px;margin-bottom:12px}
section{background:#102421;padding:12px 1% 20px} div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,285px),1fr));gap:14px}
img{display:block;width:100%;height:auto}a{color:inherit;text-decoration:none;display:block;border-radius:5px;overflow:hidden;background:#203a32}a:hover,a:focus{color:#ffda91;outline:2px solid #ffda91}span{display:block;padding:9px 12px;font-size:14px}p{color:#c4d0bb;line-height:1.55}header a{display:inline-block;padding:12px 16px;color:#ffda91}
@media(min-width:1280px){div{grid-template-columns:repeat(4,1fr)}}
details{margin:0 1% 2em;border-block:1px solid #63816f;padding:1em 0}
summary{color:#ffda91;cursor:pointer}h3{font:normal 21px Georgia;margin:1.3em 0 .6em}
@media(min-width:660px){div.pair{grid-template-columns:repeat(2,1fr)}}
</style><header><h1>Willowbrook</h1><p>64 stops across eight regions &nbsp;·&nbsp; Captured in game at 960 × 540 with the interface hidden. Select a scene to see it at full size.</p><a href="../Willowbrook.html">Play Willowbrook ↗</a></header><details><summary>Compare six locations before and after the rebuild</summary><p>Both sets are game screenshots. The earlier captures show the interface. Weather, time of day and camera framing vary.</p>${comparisons}</details>${sections.join('')}<section><h2>Inside and on the road</h2><div>${interiors}</div></section></html>`,
)
if (process.argv.includes('--sheets')) {
  const b = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } })
    await p.goto(pathToFileURL(filename).href)
    for (let i = 0; i < 8; i++)
      await p
        .locator('section')
        .nth(i)
        .screenshot({ path: out + '/region-' + (i + 1) + '.png' })
  } finally {
    await b.close()
  }
}
