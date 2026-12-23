import type { Metadata } from "next";
import { PlayersScreen } from "@/ui/shared/players/PlayersScreen";
import { Screen } from "@/ui/shared/Screen";

export const metadata: Metadata = { title: "Joueurs" };

export default function Page() {
  return (
    <Screen title="Joueurs">
      <PlayersScreen />
    </Screen>
  );
}
