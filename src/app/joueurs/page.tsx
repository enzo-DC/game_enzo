import type { Metadata } from "next";
import { PlayersPage } from "@/ui/shared/players/PlayersPage";
import { Screen } from "@/ui/shared/Screen";

export const metadata: Metadata = { title: "Joueurs" };

export default function Page() {
  return (
    <Screen title="Joueurs">
      <PlayersPage />
    </Screen>
  );
}
