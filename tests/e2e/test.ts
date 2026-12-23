import { existsSync } from "node:fs";
import path from "node:path";
import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

/**
 * Sert les pages depuis `out-e2e/` sans passer par le réseau : sur certains PC Windows,
 * chaque connexion fermée fige le serveur de test plusieurs secondes.
 */
export const test = base.extend<{ fromDisk: boolean; disk: void }>({
  fromDisk: [true, { option: true }],
  serviceWorkers: "block",
  disk: [
    async ({ fromDisk, context, baseURL }, run) => {
      if (fromDisk) {
        await context.route(`${baseURL}/**`, async (route) => {
          const { pathname } = new URL(route.request().url());
          const file = path.join("out-e2e", decodeURIComponent(pathname), pathname.endsWith("/") ? "index.html" : "");
          await (existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404, body: "Introuvable" }));
        });
      }
      await run();
    },
    { auto: true },
  ],
});
