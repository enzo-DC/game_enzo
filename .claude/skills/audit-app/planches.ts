import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const dir = path.join("test-results", "audit");
const PER_SHEET = 8;

/** Réunit les mesures et assemble les captures en planches. */
export default async function planches() {
  const files = readdirSync(dir);
  const parts = files.filter((f) => /^mesures-.+\.json$/.test(f)).sort();
  writeFileSync(path.join(dir, "mesures.json"), JSON.stringify(parts.flatMap((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8"))), null, 1));

  const shots = files.filter((f) => /^\d\d-.+\.png$/.test(f) && !f.endsWith("-entier.png")).sort();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1480, height: 1580 } });
  for (let i = 0; i < shots.length; i += PER_SHEET) {
    const cells = shots.slice(i, i + PER_SHEET).map((f) => {
      const data = readFileSync(path.join(dir, f)).toString("base64");
      return `<figure><figcaption>${f.replace(".png", "")}</figcaption><img src="data:image/png;base64,${data}"></figure>`;
    });
    await page.setContent(`<style>body{margin:10px;background:#fff;font:600 17px system-ui;display:grid;grid-template-columns:repeat(4,1fr);gap:10px}figure{margin:0}img{width:100%;display:block}</style>${cells.join("")}`);
    await page.screenshot({ path: path.join(dir, `planche-${i / PER_SHEET + 1}.png`), fullPage: true });
  }
  await browser.close();
}
