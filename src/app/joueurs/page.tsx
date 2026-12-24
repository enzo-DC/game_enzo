import type { Metadata } from "next";
import { Music } from "@/ui/motion/sound";
import { PlayersPage } from "@/ui/shared/players/PlayersPage";
import { Screen } from "@/ui/shared/Screen";

export const metadata: Metadata = { title: "Joueurs" };

export default function Page() {
  return (
    <Screen title="Joueurs">
      <Music name="accueil" />
      <PlayersPage />
    </Screen>
  );
}
