import { defineConfig, devices } from "@playwright/test";

/** Captures pour l'audit : `npm run audit`. */
export default defineConfig({
  testDir: ".",
  timeout: 180_000,
  workers: 3,
  fullyParallel: true,
  reporter: "list",
  outputDir: "../../../test-results/audit-brut",
  globalTeardown: "./planches.ts",
  use: { contextOptions: { reducedMotion: "reduce" }, ...devices["Pixel 7"], viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, baseURL: "http://127.0.0.1:4174", serviceWorkers: "block" },
});
