// Petit serveur statique local : node scripts/serve.mjs [dossier] [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
const port = Number(process.argv[3] ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8", ".png": "image/png",
  ".ico": "image/x-icon", ".svg": "image/svg+xml", ".woff2": "font/woff2",
};

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  const file = path.join(root, decodeURIComponent(pathname), pathname.endsWith("/") ? "index.html" : "");
  if (file !== root && !file.startsWith(root + path.sep)) return void res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Introuvable");
  }
}).listen(port, "127.0.0.1", () => console.log(`http://127.0.0.1:${port}`));
