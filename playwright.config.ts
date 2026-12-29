import { defineConfig, devices } from "@playwright/test";

const port = 4601;

export default defineConfig({
  testDir: "e2e",
  outputDir: "dist-e2e/results",
  use: {
    ...devices["iPhone 15"],
    // The Chrome installed on the server, at iPhone size. Not Safari's engine.
    browserName: "chromium",
    channel: "chrome",
    baseURL: `http://127.0.0.1:${port}`,
  },
  webServer: {
    // Its own port and build folder, so a test run never touches the live service.
    command:
      "pnpm exec vite build --outDir ../dist-e2e/page && node e2e/seed.ts && node server/index.ts",
    env: {
      GLOB_PORT: String(port),
      GLOB_DIST: "dist-e2e/page",
      GLOB_DB: "dist-e2e/test.sqlite",
      GLOB_COLLECT: "off",
    },
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
  },
});
