import { defineConfig, devices } from "@playwright/test";

// The legacy suite gets its own port so it never lands on a preview or dev
// server from another checkout (svelte5 uses 4173). The server is never
// reused: a stale or foreign server on this port fails the run loudly
// instead of silently testing the wrong build.
const port = Number(process.env.PLAYWRIGHT_PORT ?? "4183");
const origin = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  workers: 1,
  use: {
    ...devices["Desktop Chrome"],
    baseURL: origin,
    launchOptions: process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : undefined,
  },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: `${origin}/svelte-contain-css/favicon.png`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
