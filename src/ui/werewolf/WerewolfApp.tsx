"use client";

import { useState } from "react";
import { MAX_PLAYERS, MIN_PLAYERS } from "@/engine/werewolf/composition";
import { presentPlayers } from "@/lib/players";
import { useMusic } from "@/ui/motion/sound";
import { PlayersScreen } from "@/ui/shared/players/PlayersScreen";
import { usePlayers } from "@/ui/shared/players/usePlayers";
import { Resume } from "@/ui/shared/Resume";
import { Rules } from "@/ui/shared/Rules";
import { Screen } from "@/ui/shared/Screen";
import { Game } from "./Game";
import { rules, Setup } from "./Setup";
import { useWolfGame } from "./useWolfGame";

type View = "resume" | "setup" | "players" | "game";
const TITLE = "Loup-Garou";

export function WerewolfApp() {
  useMusic("loup-garou");
  const game = useWolfGame();
  const roster = usePlayers();
  const [chosen, setView] = useState<View | null>(null);
  if (!game.loaded || !roster.players) return <Screen title={TITLE} world="loup-garou" cover>{null}</Screen>;

  const ongoing = game.state !== null && game.state.stage !== "fin";
  const view = chosen ?? (ongoing ? "resume" : "setup");
  const present = presentPlayers(roster.players);
  const enough = present.length >= MIN_PLAYERS && present.length <= MAX_PLAYERS;
  const leave = () => {
    game.abandon();
    setView("setup");
  };

  // Sans assez de joueurs, les réglages ne servent à rien : on commence par les noms.
  if (view === "setup" && !enough) {
    setView("players");
    return null;
  }
  if (view === "game" && game.state) return <Game game={game} state={game.state} onSetup={leave} />;
  if (view === "players") {
    return (
      <Screen title="Joueurs" world="loup-garou" actions={<Rules steps={rules} />} onBack={enough ? () => setView("setup") : undefined}>
        <PlayersScreen
          roster={roster}
          game={{ min: MIN_PLAYERS, max: MAX_PLAYERS, note: "Le narrateur ne joue pas : ne l’ajoute pas.", onDone: () => setView("setup") }}
        />
      </Screen>
    );
  }
  if (view === "resume") {
    return (
      <Screen title={TITLE} world="loup-garou" cover>
        <Resume players={game.players} onResume={() => setView("game")} onAbandon={leave} />
      </Screen>
    );
  }
  return (
    <Setup
      players={present}
      onPlayers={() => setView("players")}
      onStart={(players, { captain, revealRoles }, composition) => {
        game.start(players, composition, { captain, revealRoles });
        setView("game");
      }}
    />
  );
}
