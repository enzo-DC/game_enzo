import type { Metadata } from "next";
import { UndercoverApp } from "@/ui/undercover/UndercoverApp";

export const metadata: Metadata = { title: "Undercover" };

export default function Page() {
  return <UndercoverApp />;
}
