"use client";

import { useState } from "react";
import { MAX_PLAYERS, MIN_PLAYERS } from "@/engine/undercover/setup";
import { presentPlayers } from "@/lib/players";
import { useMusic } from "@/ui/motion/sound";
import { PlayersScreen } from "@/ui/shared/players/PlayersScreen";
import { usePlayers } from "@/ui/shared/players/usePlayers";
import { Resume } from "@/ui/shared/Resume";
import { Rules } from "@/ui/shared/Rules";
import { Screen } from "@/ui/shared/Screen";
import { Game } from "./Game";
import { OwnWords } from "./OwnWords";
import { Setup } from "./Setup";
import { useGame } from "./useGame";

type View = "resume" | "setup" | "players" | "words" | "game";

const rules = [
  "Chacun regarde sa carte en secret. Les Civils ont tous le même mot, l’Undercover un mot presque pareil. Personne ne sait dans quel camp il est.",
  "Chacun son tour, donnez un indice sur votre mot, sans le dire.",
  "Discutez, puis votez pour éliminer un joueur. Et on recommence.",
  "Les Civils gagnent quand tous les infiltrés sont éliminés. Les infiltrés gagnent s’il reste un seul Civil.",
];

export function UndercoverApp() {
  useMusic("undercover");
  const game = useGame();
  const roster = usePlayers();
  const [chosen, setView] = useState<View | null>(null);
  const [custom, setCustom] = useState(false);
  if (!game.loaded || !roster.players) return <Screen title="Undercover" world="undercover" cover>{null}</Screen>;

  const ongoing = game.state !== null && game.state.phase !== "end";
  const view = chosen ?? (ongoing ? "resume" : "setup");
  const present = presentPlayers(roster.players);
  const enough = present.length >= MIN_PLAYERS && present.length <= MAX_PLAYERS;
  const leave = () => {
    game.abandon();
    setView("setup");
  };
  const help = (
    <Rules steps={rules}>
      <p><strong>Mister White</strong> n’a pas de mot : il écoute et fait semblant. S’il est éliminé, il gagne quand même en devinant le mot des Civils.</p>
    </Rules>
  );

  // Sans assez de joueurs, les réglages ne servent à rien : on commence par les noms.
  if (view === "setup" && !enough) {
    setView("players");
    return null;
  }
  if (view === "game" && game.state) return <Game game={game} state={game.state} onSetup={leave} />;
  if (view === "players") {
    return (
      <Screen title="Joueurs" world="undercover" actions={help} onBack={enough ? () => setView("setup") : undefined}>
        <PlayersScreen roster={roster} game={{ min: MIN_PLAYERS, max: MAX_PLAYERS, onDone: () => setView("setup") }} />
      </Screen>
    );
  }
  if (view === "words") {
    return (
      <Screen title="Mes mots" world="undercover" onBack={() => setView("setup")}>
        <OwnWords />
      </Screen>
    );
  }
  if (view === "resume") {
    return (
      <Screen title="Undercover" world="undercover" cover>
        <Resume players={game.players} onResume={() => setView("game")} onAbandon={leave} />
      </Screen>
    );
  }
  return (
    <Screen title="Undercover" world="undercover" cover actions={help}>
      <Setup
        players={present}
        custom={custom}
        onCustom={setCustom}
        onPlayers={() => setView("players")}
        onWords={() => setView("words")}
        onStart={async (players, settings) => {
          await game.start(players, settings, settings.themes, settings.own);
          setView("game");
        }}
      />
    </Screen>
  );
}
