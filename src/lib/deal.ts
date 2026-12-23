/** Avancement d'une distribution. Se sauvegarde tel quel : ne contient aucun rôle, seulement des numéros de carte. */
export type DealState = {
  readonly picks: Readonly<Record<string, number>>;
  readonly seen: readonly string[];
};

export const emptyDeal: DealState = { picks: {}, seen: [] };

export const currentPlayer = <P extends { id: string }>(players: readonly P[], deal: DealState): P | undefined =>
  players.find((p) => !deal.seen.includes(p.id));

export function pickCard(deal: DealState, playerId: string, card: number): DealState {
  if (playerId in deal.picks) throw new Error("Ce joueur a déjà une carte");
  if (Object.values(deal.picks).includes(card)) throw new Error("Cette carte est déjà prise");
  return { ...deal, picks: { ...deal.picks, [playerId]: card } };
}

export function markSeen(deal: DealState, playerId: string): DealState {
  if (!(playerId in deal.picks)) throw new Error("Ce joueur n'a pas encore de carte");
  return deal.seen.includes(playerId) ? deal : { ...deal, seen: [...deal.seen, playerId] };
}
