import type { NextConfig } from "next";

const e2e = process.env.E2E === "1";

const nextConfig: NextConfig = {
  output: "export",
  // Un dossier par page : fonctionne sur n'importe quel hébergement statique.
  trailingSlash: true,
  // Les pages `*.e2e.tsx` n'existent que dans la version de test, construite à part.
  distDir: e2e ? "out-e2e" : undefined,
  pageExtensions: e2e ? ["e2e.tsx", "tsx", "ts"] : ["tsx", "ts"],
};

export default nextConfig;
