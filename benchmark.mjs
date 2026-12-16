import { chromium } from 'playwright-core'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
const [
  source = '.',
  start = 'market',
  label = 'current',
  mode = 'auto',
  frames = '45',
] = process.argv.slice(2)
const root = path.resolve(source)
const server = http
  .createServer((req, res) => {
    const f = path.resolve(
      root,
      '.' + new URL(req.url, 'http://localhost').pathname,
    )
    if (
      !f.startsWith(root + path.sep) ||
      !fs.existsSync(f) ||
      !fs.statSync(f).isFile()
    ) {
      res.writeHead(404)
      res.end()
      return
    }
    res.setHeader(
      'content-type',
      {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.webp': 'image/webp',
        '.woff2': 'font/woff2',
      }[path.extname(f)] || 'application/octet-stream',
    )
    fs.createReadStream(f).pipe(res)
  })
  .listen(0, '127.0.0.1')
const browser = await chromium
  .launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    headless: true,
    args: ['--enable-precise-memory-info'],
  })
  .catch((e) => {
    server.close()
    throw e
  })
const out = path.resolve('../checks')
fs.mkdirSync(out, { recursive: true })
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e)
    console.error(e.stack)
  })
  page.on('console', (m) => {
    if (m.text().includes('THREE.WebGLProgram: Shader Error'))
      errors.push(new Error(m.text()))
    if (m.type() === 'error' || m.text().includes('Decoding textures'))
      console.error(m.text().slice(0, 1000))
  })
  page.setDefaultTimeout(120000)
  await page.addInitScript(() => {
    window.intervals = []
    let prev
    function tick(ms) {
      if (prev) intervals.push(ms - prev)
      prev = ms
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  const url = process.env.STANDALONE
    ? new URL('../Willowbrook.html?benchmark=1', import.meta.url).href
    : 'http://127.0.0.1:' +
      server.address().port +
      '/index.html?start=' +
      start +
      '&render=' +
      mode +
      '&benchmark=1'
  await page.goto(url)
  await page.waitForSelector('#loading', { state: 'detached' })
  const setup = await page.evaluate(() => {
    const g = document.querySelector('#view').getContext('webgl2')
    return {
      loadMs: Math.round(performance.now()),
      renderer: g
        ? g.getParameter(
            g.getExtension('WEBGL_debug_renderer_info')
              ?.UNMASKED_RENDERER_WEBGL || g.RENDERER,
          )
        : 'WASM',
      heapMiB: Math.round(performance.memory.usedJSHeapSize / 1048576),
    }
  })
  if (errors.length) throw errors[0]
  console.log(setup)
  await page.keyboard.press('h')
  await page.screenshot({ path: out + '/' + label + '.png' })
  await page.keyboard.press('h')
  await page.evaluate(() => (intervals.length = 0))
  await page.keyboard.down('w')
  await page.waitForFunction((n) => intervals.length >= n, Number(frames))
  await page.keyboard.up('w')
  const stats = await page.evaluate(() => {
    let q = intervals.slice(1).sort((a, b) => a - b)
    return {
      samples: q.length,
      medianMs: q[Math.floor(q.length * 0.5)],
      p95Ms: q[Math.floor(q.length * 0.95)],
      metrics: window.valleyMetrics,
    }
  })
  console.log(stats)
  fs.writeFileSync(
    out + '/' + label + '.json',
    JSON.stringify({ ...setup, ...stats }, null, 2),
  )
  if (process.env.SITES) {
    await page.keyboard.press('h')
    const ids =
      process.env.SITES === 'all'
        ? Array.from({ length: 64 }, (_, i) => 16 + i)
        : process.env.SITES.split(',')
    for (const id of ids) {
      await page.evaluate((i) => window.benchmarkVisit(i), Number(id))
      await page.waitForTimeout(490)
      await page.screenshot({ path: out + '/view-' + id + '.png' })
      console.log('View', id)
    }
    await page.keyboard.press('h')
  }
  if (process.env.TOUR)
    await (await import('./tour-test.mjs')).default(page, out)
  if (process.env.PLAY_TEST)
    await (await import('./play-test.mjs')).default(page, out, url, label)
  if (errors.length) throw errors[0]
} finally {
  await browser.close()
  server.close()
}
