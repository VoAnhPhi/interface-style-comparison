import { defineConfig, devices } from "@playwright/test";

const PORT = 4174;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const isCI = Boolean(process.env.CI);

/**
 * Browser end-to-end suite (docs/product/spec-3/PROPOSED_TESTS.md, groups J and K).
 * It runs against the production build served by `vite preview`, the same bundle
 * that ships. Chromium runs every spec; Firefox and WebKit run the specs tagged
 * @smoke, so an engine difference surfaces without tripling the suite.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // Each worker holds a browser; a quarter of the cores keeps memory in check on a shared machine.
  workers: isCI ? 2 : "25%",
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  expect: {
    timeout: 7_000,
  },
  use: {
    baseURL: BASE_URL,
    // Specs about motion opt back in with test.use({ contextOptions: { reducedMotion: "no-preference" } }).
    contextOptions: { reducedMotion: "reduce" },
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      grep: /@smoke/,
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      grep: /@smoke/,
    },
  ],
  webServer: {
    command: `npm run build && npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !isCI,
    timeout: 240_000,
  },
});
