import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Grenze_Gotisch, Tilt_Neon } from "next/font/google";
import { ServiceWorker } from "@/ui/shared/ServiceWorker";
import "./globals.css";

const body = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-body" });
const neon = Tilt_Neon({ subsets: ["latin"], variable: "--font-neon" });
const gothic = Grenze_Gotisch({ subsets: ["latin"], variable: "--font-gothic" });

export const metadata: Metadata = {
  title: "Jeux de soirée",
  description: "Undercover et Loup-Garou sur un seul téléphone.",
  appleWebApp: { capable: true, title: "Soirée", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#17121f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${body.variable} ${neon.variable} ${gothic.variable}`}>
      <body>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
