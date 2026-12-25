import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.env.BASE_URL || 'http://localhost:4321'
async function waitForCachedGuide(page) {
  const deadline = Date.now() + 10000
  while (Date.now() < deadline) {
    if (
      await page.evaluate(
        async () =>
          !!navigator.serviceWorker.controller &&
          !!(await caches.match(location.pathname)),
      )
    )
      return
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  assert.fail('Guide was not cached: ' + page.url())
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
})
try {
  const ctx = await browser.newContext({
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const p = await ctx.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(6000)
  await p.goto(base + '/', { waitUntil: 'networkidle' })
  for (const width of [320, 390, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 850 })
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      'overflow at ' + width,
    )
  }
  await p.keyboard.press('/')
  await p.keyboard.type('Clue')
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  await p.waitForURL('**/games/cluedo/')
  await p.locator('summary').first().click()
  assert.ok(await p.locator('details[open] ol').isVisible())
  await p.locator('#share').click()
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), p.url())
  await p.goto(base + '/')
  await p.locator('#recent a').first().waitFor()
  await p.fill('#query', 'zzzzzzzz')
  assert.match(await p.getAttribute('#web', 'href'), /zzzzzzzz/)
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('.dropdown').isHidden())
  await p.click('[data-filter="strategy"]')
  assert.ok((await p.locator('#results a').count()) >= 20)
  await p.click('[data-filter="all"]')
  assert.ok((await p.locator('#results a').count()) >= 100)
  const cards = await p.locator('#results a.game').evaluateAll((links) =>
    links.map((link) => ({
      url: link.getAttribute('href'),
      title: link.querySelector('h3')?.textContent?.trim(),
    })),
  )
  for (let offset = 0; offset < cards.length; offset += 6) {
    const batch = cards.slice(offset, offset + 6)
    const responses = await Promise.all(
      batch.map(({ url }) => ctx.request.get(new URL(url, base).href)),
    )
    for (let i = 0; i < responses.length; i++) {
      assert.equal(
        responses[i].status(),
        200,
        `HTML status for ${batch[i].url}`,
      )
      const html = await responses[i].text()
      const title = await p.evaluate((source) => {
        const doc = new DOMParser().parseFromString(source, 'text/html')
        return doc.querySelector('h1')?.textContent?.trim()
      }, html)
      assert.equal(title, batch[i].title, `h1 for ${batch[i].url}`)
    }
  }
  await p.click('#random')
  await p.waitForURL('**/games/*/')
  await p.setViewportSize({ width: 360, height: 780 })
  await p.goto(base + '/games/uno/', { waitUntil: 'networkidle' })
  await waitForCachedGuide(p)
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  )
  await ctx.setOffline(true)
  await p.reload()
  assert.equal(await p.locator('h1').textContent(), 'UNO')
  assert.ok((await p.locator('details').count()) === 5)

  const shareCtx = await browser.newContext({ reducedMotion: 'reduce' })
  await shareCtx.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async (payload) => {
        window.__sharePayload = payload
      },
    })
  })
  const sharePage = await shareCtx.newPage()
  await sharePage.goto(base + '/games/catan/', { waitUntil: 'networkidle' })
  await sharePage.locator('#share').click()
  assert.deepEqual(await sharePage.evaluate(() => window.__sharePayload), {
    title: await sharePage.title(),
    url: new URL('/games/catan/', base).href,
  })
  await shareCtx.close()

  const freshCtx = await browser.newContext({ reducedMotion: 'reduce' })
  const freshPage = await freshCtx.newPage()
  await freshPage.goto(base + '/games/catan/', { waitUntil: 'networkidle' })
  await waitForCachedGuide(freshPage)
  const cachedStyles = await freshPage.evaluate(async () => {
    const cacheNames = await caches.keys()
    for (const name of cacheNames) {
      const cache = await caches.open(name)
      const keys = await cache.keys()
      if (
        keys.some((request) => new URL(request.url).pathname.endsWith('.woff2'))
      )
        return true
    }
    return false
  })
  assert.ok(cachedStyles, 'first visit cached local fonts')
  await freshCtx.setOffline(true)
  await freshPage.reload()
  assert.equal(await freshPage.locator('h1').textContent(), 'Catan')
  assert.ok(
    await freshPage
      .locator('h1')
      .evaluate((el) => getComputedStyle(el).fontFamily.includes('Caprasimo')),
  )
  assert.ok(
    await freshPage.evaluate(async () => {
      await document.fonts.ready
      return document.fonts.check('36px Caprasimo')
    }),
  )
  assert.ok((await freshPage.locator('details').count()) > 0)
  await freshCtx.close()
  assert.deepEqual(errors, [])
  console.log(
    'PASS responsive layout, reduced motion, keyboard, clipboard and native sharing, guide HTML, recent, missing game, filters, random, first-visit offline guide',
  )
} finally {
  await browser.close()
}
