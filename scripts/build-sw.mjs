// Génère sw.js après l'export : toutes les pages et ressources sont mises en cache à la première visite.
import { createHash } from "node:crypto";
import { readdir, readFile, rename, rmdir, writeFile } from "node:fs/promises";
import path from "node:path";

const dir = process.argv[2] ?? "out";
const hash = createHash("sha256");
const urls = [];

await fixWindowsExport();

const entries = await readdir(dir, { recursive: true, withFileTypes: true });
const files = entries
  .filter((e) => e.isFile())
  .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join("/"))
  // Les hébergeurs servent les pages d'erreur avec un statut 404, ce qui ferait échouer la mise en cache.
  .filter((f) => f !== "sw.js" && !f.endsWith(".map") && !/^(404|_not-found)/.test(f))
  .sort();

for (const file of files) {
  hash.update(file).update(await readFile(path.join(dir, file)));
  // On demande « /joueurs/ » et non « /joueurs/index.html », que certains hébergeurs redirigent.
  urls.push(encodeURI("/" + file.replace(/(^|\/)index\.html$/, "$1")));
}
if (!urls.includes("/")) throw new Error(`Aucune page d'accueil dans ${dir}/`);

const template = await readFile(new URL("sw.template.js", import.meta.url), "utf8");
const version = hash.update(template).digest("hex").slice(0, 12);
await writeFile(
  path.join(dir, "sw.js"),
  template.replace("__VERSION__", version).replace("__URLS__", () => JSON.stringify(urls)),
);
console.log(`sw.js : ${urls.length} fichiers, version ${version}`);

/**
 * Sous Windows, Next.js 16.5 écrit « __next.joueurs/__PAGE__.txt » alors que l'app demande
 * « __next.joueurs.__PAGE__.txt ». Sans effet là où l'export est déjà correct.
 */
async function fixWindowsExport() {
  const all = (await readdir(dir, { recursive: true, withFileTypes: true })).map((e) => ({
    isFile: e.isFile(),
    parts: path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep),
  }));
  const nested = all.filter(({ parts }) => parts.slice(0, -1).some((p) => p.startsWith("__next.")));
  for (const { isFile, parts } of nested) {
    if (!isFile) continue;
    const start = parts.findIndex((p) => p.startsWith("__next."));
    await rename(path.join(dir, ...parts), path.join(dir, ...parts.slice(0, start), parts.slice(start).join(".")));
  }
  const folders = all.filter(({ isFile, parts }) => !isFile && parts.some((p) => p.startsWith("__next.")));
  for (const { parts } of folders.sort((a, b) => b.parts.length - a.parts.length)) await rmdir(path.join(dir, ...parts));
}
