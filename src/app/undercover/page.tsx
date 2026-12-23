import type { Metadata } from "next";
import Link from "next/link";
import { Screen } from "@/ui/shared/Screen";

export const metadata: Metadata = { title: "Undercover" };

export default function Page() {
  return (
    <Screen title="Undercover" world="undercover">
      <p>Bientôt. En attendant, tu peux préparer la table.</p>
      <Link href="/joueurs" className="btn">Voir les joueurs</Link>
    </Screen>
  );
}
