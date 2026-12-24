import type { Metadata, Viewport } from "next";
import { Londrina_Solid, Schibsted_Grotesk } from "next/font/google";
import { Motion } from "@/ui/motion/Motion";
import { ServiceWorker } from "@/ui/shared/ServiceWorker";
import { TurnPhone } from "@/ui/shared/TurnPhone";
import "./globals.css";

const body = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const title = Londrina_Solid({ subsets: ["latin"], weight: "900", variable: "--font-title" });

export const metadata: Metadata = {
  title: "Jeux de soirée",
  description: "Undercover et Loup-Garou sur un seul téléphone.",
  appleWebApp: { capable: true, title: "Soirée", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFB9C6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${body.variable} ${title.variable}`}>
      <body>
        <TurnPhone />
        {children}
        <Motion />
        <ServiceWorker />
      </body>
    </html>
  );
}
