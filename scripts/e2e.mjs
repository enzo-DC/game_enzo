// Construit la version de test puis lance Playwright. Les arguments lui sont transmis.
import { spawnSync } from "node:child_process";

const run = (args, env = {}) => {
  const { status } = spawnSync(process.execPath, args, { stdio: "inherit", env: { ...process.env, ...env } });
  if (status !== 0) process.exit(status ?? 1);
};
run(["node_modules/next/dist/bin/next", "build"], { E2E: "1" });
run(["scripts/build-sw.mjs", "out-e2e"]);
run(["node_modules/@playwright/test/cli.js", "test", ...process.argv.slice(2)]);
