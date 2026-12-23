import { expect, it } from "vitest";
import { squareCrop } from "./photo";

it("recadre au centre, en portrait comme en paysage", () => {
  expect(squareCrop(300, 400)).toEqual({ x: 0, y: 50, size: 300 });
  expect(squareCrop(400, 300)).toEqual({ x: 50, y: 0, size: 300 });
  expect(squareCrop(200, 200)).toEqual({ x: 0, y: 0, size: 200 });
});
