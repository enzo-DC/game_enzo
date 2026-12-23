import type { Metadata, Viewport } from "next";
import { UndercoverApp } from "@/ui/undercover/UndercoverApp";

export const metadata: Metadata = { title: "Undercover" };
export const viewport: Viewport = { themeColor: "#F0371A" };

export default function Page() {
  return <UndercoverApp />;
}
