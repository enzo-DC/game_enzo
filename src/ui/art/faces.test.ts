import { expect, it } from "vitest";
import { FACE_COUNT } from "@/lib/players";
import { faceNames, faces } from "./faces";
import { features, withMood } from "./moods";

it("il y a autant de têtes dessinées que de têtes distribuées", () => expect(faces).toHaveLength(FACE_COUNT));

it("chaque tête a un nom, des yeux et une bouche à changer", () => {
  expect(new Set(faceNames).size).toBe(FACE_COUNT);
  expect(features).toHaveLength(FACE_COUNT);
  features.forEach(({ hide, inside }, i) => {
    const root = faces[i].shapes;
    const shapes = inside === undefined ? root : (root[inside] as { of: typeof root }).of;
    expect(hide.every((k) => k < shapes.length), faceNames[i]).toBe(true);
    expect(withMood(i, "ko")).not.toEqual(root);
  });
});
