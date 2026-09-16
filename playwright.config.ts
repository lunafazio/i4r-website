import { defineConfig, devices } from "@playwright/test"

/**
 * Layout regression tests. Target a running site with BASE_URL, otherwise
 * Playwright starts `next dev` on :3000 for you.
 */
const baseURL = process.env.BASE_URL || "http://localhost:3000"
const isLocal = baseURL.includes("localhost")

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 5"] } },
  ],
  ...(isLocal
    ? {
        webServer: {
          command: "npm run dev",
          url: baseURL,
          reuseExistingServer: !process.env.CI,
          timeout: 180_000,
        },
      }
    : {}),
})
