import { defineConfig, devices } from "@playwright/test";

const port = 4174;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  timeout: 45_000,
  workers: 4,
  reporter: "list",
  use: { baseURL: `http://127.0.0.1:${port}`, trace: "retain-on-failure" },
  webServer: { command: `node scripts/serve.mjs out-e2e ${port}`, url: `http://127.0.0.1:${port}`, reuseExistingServer: true },
  projects: [
    { name: "android", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 740 } } },
    { name: "iphone", use: { ...devices["iPhone 14"] } },
  ],
});
