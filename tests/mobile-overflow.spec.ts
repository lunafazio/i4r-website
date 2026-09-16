import { test, expect, type Page } from "@playwright/test"

/**
 * Guards against horizontal overflow on mobile.
 *
 * Background: the mobile menu is an off-screen `fixed inset-0 translate-x-full`
 * panel. If it ever ends up inside an element with backdrop-filter / filter /
 * transform (the header applies `backdrop-blur-md` once scrolled), that element
 * becomes its containing block, the panel joins the document flow, and the page
 * becomes twice as wide. Samsung Internet then shrink-to-fits the whole site.
 * See header.tsx — the panel must stay outside <header>.
 *
 * This fails quietly in the browser, so it is checked here instead.
 */

const PAGES = [
  "/",
  "/about",
  "/blog",
  "/games",
  "/reports",
  "/papers",
  "/projects",
  "/tools",
  "/contact",
  "/newsletter",
]

// A couple of px of slack for sub-pixel rounding and scrollbar quirks.
const SLACK = 2

async function overflow(page: Page) {
  return page.evaluate(() => {
    const el = document.documentElement
    const viewport = el.clientWidth
    const widest = [...document.querySelectorAll<HTMLElement>("body *")]
      .map((node) => {
        const rect = node.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0) return null
        return { node, right: rect.right }
      })
      .filter((x): x is { node: HTMLElement; right: number } => x !== null)
      .sort((a, b) => b.right - a.right)[0]

    return {
      scrollWidth: el.scrollWidth,
      viewport,
      culprit: widest && widest.right > viewport + 2
        ? `<${widest.node.tagName.toLowerCase()} class="${widest.node.className}">`
        : null,
    }
  })
}

for (const path of PAGES) {
  test(`no horizontal overflow on ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: "networkidle" })

    // At the top of the page.
    let result = await overflow(page)
    expect(
      result.scrollWidth,
      `${path} overflows at scroll top. Widest element: ${result.culprit ?? "unknown"}`,
    ).toBeLessThanOrEqual(result.viewport + SLACK)

    // And after scrolling — the header swaps to its blurred/compact state here,
    // which is exactly where the containing-block bug shows up.
    await page.evaluate(() => window.scrollTo(0, 400))
    await page.waitForTimeout(500) // header transition is 300ms

    result = await overflow(page)
    expect(
      result.scrollWidth,
      `${path} overflows after scrolling. Widest element: ${result.culprit ?? "unknown"}`,
    ).toBeLessThanOrEqual(result.viewport + SLACK)
  })
}

test("mobile menu opens full-screen while scrolled", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" })
  await page.evaluate(() => window.scrollTo(0, 400))
  await page.waitForTimeout(500)

  await page.getByRole("button", { name: /toggle menu/i }).click()
  await page.waitForTimeout(600) // panel slide is 500ms

  const panel = page.getByRole("link", { name: "Papers" }).last()
  await expect(panel).toBeVisible()

  // The panel must cover the viewport, not just the header strip.
  const box = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>(".fixed.inset-0")
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { height: Math.round(r.height), viewport: window.innerHeight }
  })
  expect(box).not.toBeNull()
  expect(box!.height).toBeGreaterThan(box!.viewport * 0.9)
})
