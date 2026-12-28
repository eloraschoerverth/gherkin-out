// Usage: node scripts/render-figure.mjs <out.png> [figureId,figureId]
// Draws each figure at several moments so its movement can be checked by eye.
import { webkit } from 'playwright'
import { createServer } from 'vite'

const [out, ids = ''] = process.argv.slice(2)
if (!out) {
  console.error('Usage: node scripts/render-figure.mjs <out.png> [figureId,figureId]')
  process.exit(1)
}

const server = await createServer({ logLevel: 'error', server: { port: 0, host: 'localhost' } })
await server.listen()
const browser = await webkit.launch()
let failed = false
try {
  const page = await browser.newPage({ viewport: { width: 1270, height: 260 } })
  page.on('pageerror', error => { failed = true; console.error(error.message) })
  await page.goto(`${server.resolvedUrls.local[0]}scripts/figure-preview.html?ids=${encodeURIComponent(ids)}`)
  await page.locator('svg.pickle, .missing').first().waitFor()
  for (const text of await page.locator('.missing').allTextContents()) { failed = true; console.error(text) }
  await page.screenshot({ path: out, fullPage: true })
} finally {
  await browser.close()
  await server.close()
}
if (!failed) console.log(`Saved ${out}`)
process.exit(failed ? 1 : 0)
