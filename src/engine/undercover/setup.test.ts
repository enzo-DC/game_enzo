import { describe, expect, it } from "vitest";
import { configProblem, recommended } from "./setup";

describe("répartition", () => {
  it("suit le tableau du cahier des charges", () => {
    const table = [[3, 1, 0], [4, 1, 0], [5, 1, 1], [6, 1, 1], [7, 2, 1], [8, 2, 1], [9, 3, 1], [10, 3, 1], [11, 3, 1], [12, 4, 1], [14, 4, 2], [18, 6, 2], [20, 6, 2]];
    for (const [n, undercovers, whites] of table) expect(recommended(n), `${n} joueurs`).toEqual({ undercovers, whites });
  });
  it("conseille toujours une répartition valable de 3 à 20", () => {
    for (let n = 3; n <= 20; n++) expect(configProblem(n, recommended(n))).toBeNull();
  });
  it("refuse les répartitions impossibles", () => {
    expect(configProblem(2, { undercovers: 1, whites: 0 })).toBe("few-players");
    expect(configProblem(21, { undercovers: 1, whites: 0 })).toBe("many-players");
    expect(configProblem(5, { undercovers: 0, whites: 0 })).toBe("no-infiltrator");
    expect(configProblem(6, { undercovers: 2, whites: 1 })).toBe("few-civilians");
    expect(configProblem(5, { undercovers: 0, whites: 1 })).toBeNull();
  });
});
