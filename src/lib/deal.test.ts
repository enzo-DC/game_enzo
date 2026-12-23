import { describe, expect, it } from "vitest";
import { currentPlayer, emptyDeal, markSeen, pickCard } from "./deal";

const players = [{ id: "a" }, { id: "b" }];

describe("distribution", () => {
  it("suit l'ordre de la table jusqu'au dernier", () => {
    let deal = emptyDeal;
    expect(currentPlayer(players, deal)?.id).toBe("a");
    deal = markSeen(pickCard(deal, "a", 1), "a");
    expect(currentPlayer(players, deal)?.id).toBe("b");
    deal = markSeen(pickCard(deal, "b", 0), "b");
    expect(currentPlayer(players, deal)).toBeUndefined();
    expect(deal.picks).toEqual({ a: 1, b: 0 });
  });
  it("refuse une carte déjà prise et un second choix", () => {
    const deal = pickCard(emptyDeal, "a", 0);
    expect(() => pickCard(deal, "b", 0)).toThrow();
    expect(() => pickCard(deal, "a", 1)).toThrow();
  });
  it("reste sur le joueur qui a choisi sans avoir regardé", () => {
    expect(currentPlayer(players, pickCard(emptyDeal, "a", 0))?.id).toBe("a");
    expect(() => markSeen(emptyDeal, "a")).toThrow();
  });
});
