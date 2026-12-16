import assert from 'node:assert/strict'
export default async function test(page, out) {
  const snap = (name) => page.screenshot({ path: out + '/' + name + '.png' })
  const key = (k) => page.keyboard.press(k)
  const text = (s) =>
    page
      .locator('#entries button')
      .filter({ hasText: s })
      .first()
      .click({ timeout: 10000 })
  async function visit(i, name) {
    await page.evaluate((index) => window.benchmarkVisit(index), i)
    await page.waitForTimeout(390)
    if (name) await snap(name)
    const m = await page.evaluate(() => window.valleyMetrics)
    assert(m.chunks <= 70)
    console.log(i, m.chunks, m.geometries)
  }
  await visit(1)
  await key('q')
  await text('Market stalls')
  await text('Woven rug')
  assert.equal(await page.locator('#balance').textContent(), '30 coins')
  await key('Escape')
  await key('j')
  await text('Courier')
  await key('Escape')
  await visit(6)
  await key('q')
  await text('Collect letters')
  await visit(32, 'station')
  await key('q')
  await text('Deliver letters')
  await key('j')
  assert.equal(await page.locator('#balance').textContent(), '85 coins')
  await key('Escape')
  const stored = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('willowbrook.valley.v2')),
  )
  assert.equal(stored.bag['Woven rug'], 1)
  assert.equal(stored.coins, 85)
  assert.equal(stored.completed.Courier, 1)
  await page.waitForTimeout(350)
  await key('q')
  await text('Enter Railway Station')
  await page.waitForTimeout(640)
  await snap('inside-station')
  await key('q')
  await text('Return outside')
  for (const [i, name] of [
    [34, 'Bicycle Workshop'],
    [59, 'Bell Chapel'],
    [54, 'Country Greenhouse'],
  ]) {
    await visit(i)
    await key('q')
    await text('Enter ' + name)
    await page.waitForTimeout(550)
    await snap('interior-' + i)
    await key('q')
    await text('Return outside')
  }
  await visit(24, 'lake')
  await key('q')
  await text('Row on Bluewater')
  await page.waitForTimeout(600)
  await snap('rowing')
  await key('q')
  await visit(17, 'falls')
  await key('Escape')
  await page.locator('#folio[open]').waitFor({ timeout: 3000 })
  await text('Weather')
  await text('Weather')
  await key('Escape')
  await page.waitForTimeout(2600)
  await snap('weather')
  await key('t')
  await visit(40, 'oak')
  await visit(48, 'farm')
  await visit(56, 'ruins')
  await visit(68, 'cove')
  await visit(74, 'observatory')
  await visit(1, 'market-evening')
  await key('p')
  await key('Space')
  await page.locator('#print').waitFor({ state: 'visible' })
  assert.match(
    await page.locator('#postcard').getAttribute('href'),
    /^data:image\/png/,
  )
  console.log(
    'Confirmed purchases, job payment, rowing, 9 regions, weather and photo export',
  )
}
