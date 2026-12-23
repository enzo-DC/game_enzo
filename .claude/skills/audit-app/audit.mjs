// Construit la version de test, vide les anciennes captures, puis joue à l'app. `--sans-build` réutilise out-e2e/.
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

const run = (args, env = {}) => {
  const { status } = spawnSync(process.execPath, args, { stdio: "inherit", env: { ...process.env, ...env } });
  if (status !== 0) process.exit(status ?? 1);
};
if (!process.argv.includes("--sans-build")) {
  run(["node_modules/next/dist/bin/next", "build"], { E2E: "1" });
  run(["scripts/build-sw.mjs", "out-e2e"]);
}
rmSync("test-results/audit", { recursive: true, force: true });
run(["node_modules/@playwright/test/cli.js", "test", "-c", ".claude/skills/audit-app/playwright.config.ts"]);
