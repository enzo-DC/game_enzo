import { expect, it } from "vitest";
import { FACE_COUNT } from "@/lib/players";
import { faces } from "./faces";

it("il y a autant de têtes dessinées que de têtes distribuées", () => expect(faces).toHaveLength(FACE_COUNT));
