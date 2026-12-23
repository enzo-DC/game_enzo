import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Un dossier par page : fonctionne sur n'importe quel hébergement statique.
  trailingSlash: true,
};

export default nextConfig;
