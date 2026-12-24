"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { currentStep, pendingSleep } from "@/engine/werewolf/game";
import type { State } from "@/engine/werewolf/types";
import type { Player } from "@/lib/players";
import { Art, Shapes } from "@/ui/art/Art";
import { Cut } from "@/ui/art/Cut";
import { disc, type Drawing } from "@/ui/art/paper";
import { symbol } from "@/ui/art/scenes";
import { useMusic } from "@/ui/motion/sound";
import { SoundToggle } from "@/ui/motion/SoundToggle";
import { Deal } from "@/ui/shared/Deal";
import { KeepAwake } from "@/ui/shared/KeepAwake";
import { Modal } from "@/ui/shared/Modal";
import { PassPhone } from "@/ui/shared/PassPhone";
import { Screen } from "@/ui/shared/Screen";
import { SecretCard } from "@/ui/shared/SecretCard";
import { useBackGesture } from "@/ui/shared/useBackGesture";
import { mannerOf } from "@/ui/scenes/manners";
import { Scenes, useScenes } from "@/ui/scenes/Scenes";
import { End } from "./End";
import { Ready } from "./Ready";
import { RoleCard } from "./RoleCard";
import { phasesOf, StepView } from "./StepView";
import { TableView } from "./TableView";
import type { WolfGame } from "./useWolfGame";
import styles from "./werewolf.module.css";

const moon: Drawing = [["paille", disc(100, 100, 98, 44, 6)]];

type Props = { game: WolfGame; state: State; onSetup: () => void };

/** Où en est le narrateur dans l'étape en cours. Oublié dès que l'étape change. */
type Flow = { key: string; index: number; picked: readonly string[] };

export function Game({ game, state, onSetup }: Props) {
  useMusic(null);
  const [narrator, setNarrator] = useState(false);
  const [table, setTable] = useState(false);
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [quitting, setQuitting] = useState(false);
  const scenes = useScenes();
  const [saved, setFlow] = useState<Flow | null>(null);

  const player = (id: string): Player => game.players.find((p) => p.id === id)!;
  const step = currentStep(state);
  const before = useMemo(() => pendingSleep(game.events), [game.events]);
  const key = `${game.events.length}-${step?.id}`;
  const flow = saved?.key === key ? saved : { key, index: 0, picked: [] };
  const { stage } = state;
  const shown = `${key}-${flow.index}`;
  // Le narrateur lit la nuit avant de réveiller le village : l'écran reste sombre.
  const asleep = stage === "nuit" || (step?.key === "matin" && flow.index === 0);
  const playing = (stage === "nuit" || stage === "jour") && narrator && !reviewing;

  // La nuit reste sans image ni bruit : ce qui s'y est passé se voit seulement au réveil.
  if (playing && !table && step) {
    if (stage === "nuit" && !Object.keys(state.night.answers).length) scenes.cue(`nuit-${state.night.number}`, [{ name: "crepuscule" }]);
    if (step.deaths && !asleep) {
      const morning = step.key === "matin";
      const fallen = step.deaths.map((id) => ({ id, cause: state.deaths.find((d) => d.id === id)!.cause }));
      scenes.cue(`${step.id}-${fallen.map(({ id, cause }) => id + cause)}`, [
        ...(morning ? [{ name: "aube" } as const] : []),
        ...fallen.map(({ id, cause }) => ({ name: "mort", player: player(id), manner: mannerOf[cause], hushed: morning }) as const),
      ]);
    }
  }

  function next(picked: readonly string[]) {
    if (!step) return;
    if (flow.index < phasesOf(step).length - 1) setFlow({ key, index: flow.index + 1, picked });
    else {
      setFlow(null);
      game.send({ type: "answer", step: step.id, picked });
    }
  }
  function judge() {
    if (!step) return;
    // On reste sur l'écran du vote.
    setFlow({ key: `${game.events.length + 1}-${step.id}`, index: flow.index, picked: [] });
    game.send({ type: "judge" });
  }
  function undo() {
    if (step && game.events.at(-1)?.type === "judge") {
      setFlow({ key: `${game.events.length - 1}-${step.id}`, index: flow.index, picked: [] });
      game.undo();
    } else if (flow.index > 0) setFlow({ ...flow, index: flow.index - 1 });
    else game.undo();
  }
  function back() {
    if (table && playing) setTable(false);
    else if (reviewing) {
      setReviewing(null);
      setNarrator(false);
    } else setQuitting(!quitting);
  }
  useBackGesture(back);

  function content() {
    if (stage === "cartes") {
      return (
        <Deal
          players={state.turns.map(player)}
          cardCount={state.deck.length}
          deal={state.deal}
          onPick={(id, card) => game.send({ type: "pick", id, card })}
          onSeen={(id) => game.send({ type: "seen", id })}
          renderCard={(card, p) => <RoleCard role={state.deck[card]} name={p.name} />}
        />
      );
    }
    if (stage === "fin") {
      return <End state={state} player={player} onReplay={() => { setNarrator(false); game.start(game.players, state.deck, state.options); }} onSetup={onSetup} />;
    }
    if (reviewing) {
      return <Review player={player(reviewing)} state={state} onDone={() => { setReviewing(null); setNarrator(false); }} />;
    }
    if (!narrator) {
      return (
        <>
          <section className={styles.center}>
            <Art box="200 200" className={styles.moon}><Shapes of={moon} /><Shapes of={symbol} at="translate(40 34) scale(.6)" /></Art>
            <Cut size={3}>Rends le téléphone au narrateur</Cut>
            <p>La suite montre le rôle de tout le monde.</p>
          </section>
          <Ready dock key="narrateur">
            <button type="button" className="btn btn-wide" onClick={() => setNarrator(true)}>Je suis le narrateur</button>
          </Ready>
        </>
      );
    }
    if (table) {
      return (
        <TableView
          state={state}
          events={game.events}
          player={player}
          onSend={game.send}
          onReview={(id) => { setTable(false); setReviewing(id); }}
          onClose={() => setTable(false)}
        />
      );
    }
    return (
      <StepView
        key={shown}
        state={state}
        step={step!}
        phase={phasesOf(step!)[flow.index]}
        picked={flow.picked}
        before={flow.index === 0 ? before : undefined}
        player={player}
        onNext={next}
        onJudge={judge}
        onReview={setReviewing}
      />
    );
  }

  const title = table && playing ? "La table" : stage === "cartes" ? "Les cartes" : stage === "fin" ? "Fin" : `${asleep ? "Nuit" : "Jour"} ${state.night.number}`;
  const actions = (playing && !table) || stage === "fin" ? (
    <>
      {(game.canUndo || flow.index > 0) && <button type="button" className="paper" onClick={undo}>Annuler</button>}
      {stage !== "fin" && <button type="button" className="paper" onClick={() => setTable(true)}>Table</button>}
    </>
  ) : undefined;

  return (
    <Screen
      title={title}
      world="loup-garou"
      day={stage === "jour" && !asleep}
      actions={actions}
      onBack={back}
    >
      {game.unsaved && <p role="alert" className={styles.problem}>Le téléphone n’arrive pas à sauvegarder. Ne ferme pas l’app avant la fin.</p>}
      {content()}
      <Scenes scenes={scenes} />
      {stage !== "fin" && <KeepAwake quiet={stage !== "cartes" || state.deal.seen.length > 0} />}
      {quitting && (
        <Modal title="Quitter la partie ?" onClose={() => setQuitting(false)}>
          {stage !== "fin" && <p>Si tu reviens à l’accueil, tu pourras la reprendre plus tard.</p>}
          <button type="button" className="btn btn-wide" onClick={() => setQuitting(false)}>Continuer à jouer</button>
          <Link href="/" replace className="btn btn-wide btn-quiet">Revenir à l’accueil</Link>
          <SoundToggle />
          <button type="button" className="btn btn-wide btn-danger" onClick={onSetup}>Abandonner la partie</button>
        </Modal>
      )}
    </Screen>
  );
}

function Review({ player, state, onDone }: { player: Player; state: State; onDone: () => void }) {
  const [ready, setReady] = useState(false);
  if (!ready) return <PassPhone player={player} onReady={() => setReady(true)} />;
  return (
    <>
      <SecretCard title={`La carte de ${player.name}`} onSeen={() => {}}><RoleCard role={state.roles[player.id]} camp={state.camps[player.id]} name={player.name} /></SecretCard>
      <button type="button" className="btn btn-wide" onClick={onDone}>C’est bon</button>
    </>
  );
}
