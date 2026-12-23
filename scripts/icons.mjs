// Régénère les icônes depuis le logo de src/ui/art/scenes.ts : node scripts/icons.mjs
import { registerHooks } from "node:module";
import { chromium } from "@playwright/test";

// Les dessins s'importent entre eux sans extension.
registerHooks({
  resolve: (name, context, next) => next(context.parentURL?.includes("/src/ui/art/") && /^\.\/\w+$/.test(name) ? `${name}.ts` : name, context),
});
const { inks } = await import("../src/ui/art/paper.ts");
const { symbol } = await import("../src/ui/art/scenes.ts");

// Le ruban rouge du chapeau se perdrait sur le fond : blanc ici.
const logo = symbol.map((shape) => (shape[0] === "vermillon" ? ["blanc", shape[1]] : shape));
const draw = (shape) => (Array.isArray(shape) ? `<path fill="${inks[shape[0]]}" d="${shape[1]}"/>` : `<g transform="${shape.at}">${shape.of.map(draw).join("")}</g>`);
/** `scale` : taille du logo. Une icône « maskable » peut perdre ses bords, le logo reste au centre. */
const icon = (size, scale) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 200 200">
  <path fill="${inks.vermillon}" d="M0,0H200V200H0Z"/><path fill="${inks.ombre}" d="M0,146L200,112V200H0Z"/><path fill="${inks.rose}" d="M0,152L200,118V200H0Z"/>
  <g transform="translate(${100 - 100 * scale} ${100 - 100 * scale}) scale(${scale})">${logo.map(draw).join("")}</g></svg>`;

const browser = await chromium.launch();
for (const [name, size, scale] of [["icon-192", 192, 0.9], ["icon-512", 512, 0.9], ["icon-maskable", 512, 0.68], ["apple-touch-icon", 180, 0.84]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>body{margin:0}svg{display:block}</style>${icon(size, scale)}`);
  await page.screenshot({ path: `public/icons/${name}.png` });
}
await browser.close();
