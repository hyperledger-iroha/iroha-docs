// Exercise the real static build. All Torii calls stay inside the browser fixture.
import assert from 'node:assert/strict'
import { chromium, type Page } from 'playwright-core'
import { preview } from 'vite'
import { ALL_LOCALES } from './locales'
import labels from '../.vitepress/theme/learn/labels.json'

async function checkLayout(page: Page, direction: string) {
  const layout = await page.evaluate(() => ({
    dir: getComputedStyle(document.documentElement).direction,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    panels: [...document.querySelectorAll('.learning-panel,.start-paths')].map(
      (panel) => panel.scrollWidth - panel.clientWidth,
    ),
  }))
  assert.equal(layout.dir, direction)
  assert(
    layout.overflow <= 1 && layout.panels.every((diff) => diff <= 1),
    `${page.url()} overflow ${JSON.stringify(layout)}`,
  )
}

async function checkSite(origin: string) {
  const browser = await chromium.launch()
  const hash = '91'.repeat(32)
  try {
    for (const key of ['root', 'ja', 'ar', 'he', 'ur'] as const) {
      const locale = ALL_LOCALES.find((candidate) => candidate.key === key)!
      const root = origin + (locale.path ? '/' + locale.path : '')
      const t = labels[key]
      const errors: string[] = []
      let requests = 0
      let offline = false
      const page = await browser.newPage({
        viewport: { width: key === 'root' ? 1200 : 375, height: 812 },
        reducedMotion: 'reduce',
        colorScheme: key === 'he' ? 'dark' : 'light',
      })
      page.setDefaultTimeout(60_000)
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (event) => {
        if (/hydration.+mismatch/iu.test(event.text())) errors.push(event.text())
      })
      await page.route('**/*', (route) => {
        const url = new URL(route.request().url())
        if (url.origin === origin) return route.continue()
        if (url.origin !== 'https://taira.sora.org') return route.abort()
        requests++
        if (offline) return route.abort()
        const tx = { block: 84, hash, status: 'Committed' }
        const payloads: Record<string, unknown> = {
          '/status': { blocks: 84, queue_size: 0, peers: 3 },
          '/v1/explorer/transactions': { items: [tx] },
          '/v1/explorer/blocks': { items: [{ height: 84, transactions_total: 1, transactions_rejected: 0, hash }] },
          ['/v1/explorer/transactions/' + hash]: tx,
        }
        return route.fulfill({
          json: payloads[url.pathname] ?? {},
          status: payloads[url.pathname] ? 200 : 404,
          headers: { 'Access-Control-Allow-Origin': '*' },
        })
      })
      await page.goto(root + '/', { waitUntil: 'networkidle' })
      assert.equal(await page.locator('.start-paths a').count(), 4)
      await checkLayout(page, locale.direction)
      await page.locator('.start-paths a').first().click()
      await page.waitForURL(root + '/get-started/explore.html')
      await page.waitForLoadState('networkidle')
      await page.locator('.learning-panel').waitFor()
      assert.equal(requests, 0)
      await page.getByRole('button', { name: t.load, exact: true }).click()
      await page.locator('.counts').getByText('84', { exact: true }).waitFor()
      await page.locator('#public-taira-hash').fill('invalid')
      await page.locator('.learning-panel form button').click()
      await page.getByText(t.invalid, { exact: true }).waitFor()
      assert.equal(requests, 3)
      await page.locator('#public-taira-hash').fill(hash)
      await page.locator('.learning-panel form button').click()
      await page.locator('.notice').getByText(hash, { exact: true }).waitFor()
      await checkLayout(page, locale.direction)
      await page.locator('#public-taira-hash').fill('a'.repeat(64))
      await page.locator('.learning-panel form button').click()
      await page.getByText(t.missing, { exact: true }).waitFor()
      offline = true
      await page.getByRole('button', { name: t.load, exact: true }).click()
      await page.getByText(t.error, { exact: true }).waitFor()
      await page.locator('.counts').getByText('42', { exact: true }).waitFor()
      await page.goto(root + '/get-started/using-iroha.html', { waitUntil: 'networkidle' })
      const wallet = page.locator('section.learning-panel')
      await wallet.getByRole('button', { name: t.reject, exact: true }).click()
      await wallet.getByText(t.declined, { exact: true }).waitFor()
      await wallet.locator('select').selectOption('Timeout')
      await wallet.locator('.action').click()
      await wallet.locator('.action').click()
      await wallet.getByRole('button', { name: t.resume, exact: true }).click()
      await wallet.getByText('4 → 5 XOR').waitFor()
      await checkLayout(page, locale.direction)
      await page.locator('.learning-panel textarea').fill('alias@example')
      await page.getByText(t.malformed, { exact: true }).waitFor()
      await page.goto(root + '/guide/configure/client-configuration.html', { waitUntil: 'networkidle' })
      await page.locator('.learning-panel select').selectOption('taira')
      await page.locator('.learning-panel pre').filter({ hasText: 'profile = "taira"' }).waitFor()
      await checkLayout(page, locale.direction)
      await page.keyboard.press('Control+k')
      await page.locator('#localsearch-input').fill('/readyz')
      await page.locator('#localsearch-list a[href*="cookbook/connect-to-taira"]').first().waitFor()
      assert.deepEqual(errors, [])
      await page.close()
      console.log(key, 'homepage, Taira, payment, address, template and search passed')
    }
    const page = await browser.newPage({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(60_000)
    await page.route('**/*', (route) =>
      new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
    )
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const locale of ALL_LOCALES) {
      const root = origin + (locale.path ? '/' + locale.path : '')
      await page.goto(root + '/help/overview.html', { waitUntil: 'domcontentloaded' })
      const panel = page.locator('.learning-panel')
      await panel.locator('select').waitFor()
      const options = await panel.locator('option').allTextContents()
      assert.equal(options.length, 7)
      assert(
        options.every((option) => option.trim()),
        locale.key,
      )
      await panel.locator('select').selectOption('faucet-failed')
      await panel.getByRole('button', { name: 'HTTP 502' }).click()
      assert.equal(await panel.locator('a').getAttribute('href'), '#faucet-failed')
      await panel.locator('select').selectOption('transaction-stuck')
      await panel.getByRole('button', { name: 'Rejected' }).click()
      await checkLayout(page, locale.direction)
      await panel.locator('a').click()
      await page.waitForURL(root + '/help/overview.html#transaction-rejected')
      await page.locator('#transaction-rejected ~ details').first().locator('pre').waitFor()
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log('Diagnostic choices and commands passed in all', ALL_LOCALES.length, 'languages')
  } finally {
    await browser.close()
  }
}

async function main() {
  const server = await preview({
    configFile: false,
    build: { outDir: '.vitepress/dist' },
    preview: { host: '127.0.0.1', port: 0 },
  })
  try {
    const address = server.httpServer.address()
    assert(address && typeof address === 'object')
    await checkSite('http://127.0.0.1:' + address.port)
  } finally {
    server.httpServer.close()
  }
}

void main()
