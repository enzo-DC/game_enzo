"use client";

import { useEffect, useState } from "react";
import { currentPlayer, type DealState } from "@/lib/deal";
import type { Player } from "@/lib/players";
import { Cut } from "@/ui/art/Cut";
import { at, enter } from "@/ui/motion/enter";
import { CardBack } from "./CardBack";
import styles from "./Deal.module.css";
import { PassPhone } from "./PassPhone";
import { SecretCard, type Look } from "./SecretCard";

type Props = {
  players: readonly Player[];
  /** Nombre de cartes sur la table, déjà mélangées par le jeu. */
  cardCount: number;
  deal: DealState;
  onPick: (playerId: string, card: number) => void;
  onSeen: (playerId: string) => void;
  renderCard: (card: number, player: Player) => React.ReactNode;
  look?: Look;
};

/** Fait tourner le téléphone jusqu'à ce que chacun ait vu sa carte. */
export function Deal({ players, cardCount, deal, onPick, onSeen, renderCard, look }: Props) {
  const player = currentPlayer(players, deal);
  if (!player) return null;
  return (
    <Turn
      key={player.id}
      player={player}
      turn={deal.seen.length + 1}
      count={players.length}
      cardCount={cardCount}
      deal={deal}
      onPick={onPick}
      onSeen={onSeen}
      renderCard={renderCard}
      look={look}
    />
  );
}

type TurnProps = Omit<Props, "players"> & { player: Player; turn: number; count: number };

function Turn({ player, turn, count, cardCount, deal, onPick, onSeen, renderCard, look }: TurnProps) {
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(false);
  const card = deal.picks[player.id];

  // Page restaurée par le bouton retour : on repasse par « Passe le téléphone ».
  useEffect(() => {
    const reset = () => setReady(false);
    window.addEventListener("pagehide", reset);
    return () => window.removeEventListener("pagehide", reset);
  }, []);

  if (!ready) return <PassPhone player={player} turn={`${turn} sur ${count}`} onReady={() => setReady(true)} />;

  if (card === undefined) {
    const taken = new Set(Object.values(deal.picks));
    return (
      <section className={styles.turn}>
        <Cut size={2.4} className={styles.title}>{`${player.name}, choisis une carte`}</Cut>
        <div className={styles.table}>
          {Array.from({ length: cardCount }, (_, index) => (
            <button
              key={index}
              type="button"
              className={`${styles.pick} ${enter.thrown}`}
              style={at(index * Math.min(55, 440 / cardCount))}
              disabled={taken.has(index)}
              aria-label={`Carte ${index + 1}`}
              onClick={() => onPick(player.id, index)}
            >
              <CardBack />
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className={styles.turn}>
      <SecretCard title={`La carte de ${player.name}`} look={look} onSeen={() => setSeen(true)}>{renderCard(card, player)}</SecretCard>
      <div className={styles.next}>
        {seen && (
          <button type="button" className="btn btn-wide" onClick={() => onSeen(player.id)}>
            {turn === count ? "J’ai vu, on commence" : "J’ai vu, au suivant"}
          </button>
        )}
      </div>
    </section>
  );
}
