import type { Metadata } from "next";
import { WerewolfApp } from "@/ui/werewolf/WerewolfApp";

export const metadata: Metadata = { title: "Loup-Garou" };

export default function Page() {
  return <WerewolfApp />;
}
