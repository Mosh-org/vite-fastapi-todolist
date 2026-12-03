import { defineConfig } from "@playwright/test";

// Runs against the already-running target app (Vite on 5173, proxying /api to 8000).
// The pytest suite in test_todo_e2e.py remains the repo's own suite; this config
// drives the TypeScript specs (*.spec.ts) and emits the JSON report.
export default defineConfig({
  testDir: ".",
  testMatch: /.*\.spec\.ts/,
  timeout: 30000,
  retries: 1,
  workers: 1, // specs share one backend DB
  use: {
    baseURL: process.env.E2E_BASE_URL || "http://localhost:5173",
    headless: true,
    // Optional: point at a pre-installed Chromium when the bundled build is unavailable.
    launchOptions: process.env.E2E_CHROMIUM_PATH
      ? { executablePath: process.env.E2E_CHROMIUM_PATH, args: ["--no-sandbox"] }
      : undefined,
    screenshot: "on",
    video: "retain-on-failure",
    trace: "retain-on-failure",
  },
  reporter: [
    ["list"],
    ["json", { outputFile: `${process.env.MCODE_DIR}/fe_testing/playwright-results.json` }],
  ],
});
