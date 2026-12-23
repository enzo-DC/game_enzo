import type { Metadata, Viewport } from "next";
import { WerewolfApp } from "@/ui/werewolf/WerewolfApp";

export const metadata: Metadata = { title: "Loup-Garou" };
export const viewport: Viewport = { themeColor: "#260F2B" };

export default function Page() {
  return <WerewolfApp />;
}
