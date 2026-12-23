"use client";

import { useEffect, useState } from "react";
import { emptyDeal, type DealState } from "@/lib/deal";
import { loadGame, saveGame } from "@/storage";
import { Deal } from "@/ui/shared/Deal";
import { KeepAwake } from "@/ui/shared/KeepAwake";
import { Screen } from "@/ui/shared/Screen";

const players = ["Léa", "Tom", "Inès"].map((name) => ({ id: name, name, present: true }));
const secrets = ["Café", "Thé", "Chocolat"];

/** Page de test : l'extension `.e2e.tsx` l'exclut de la version publiée. */
export default function Demo() {
  const [deal, setDeal] = useState<DealState | null>(null);
  useEffect(() => {
    void loadGame("undercover").then((saved) => setDeal((saved as DealState | undefined) ?? emptyDeal));
  }, []);
  if (!deal) return null;
  return (
    <Screen title="Démo" world="undercover">
      <KeepAwake />
      <Deal
        players={players}
        cardCount={3}
        deal={deal}
        onChange={(next) => { setDeal(next); void saveGame("undercover", next); }}
        renderCard={(card) => <strong>{secrets[card]}</strong>}
      />
      {deal.seen.length === players.length && <p>Tout le monde a vu sa carte.</p>}
    </Screen>
  );
}
