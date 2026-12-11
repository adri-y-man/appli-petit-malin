import { describe, expect, it } from "vitest";
import { MOTS_PREMIERE_LETTRE, PREMIERES_LETTRES } from "./premieres-lettres";

const graine = (g: number) => () => ((g = (g * 16807) % 2147483647) / 2147483647);

describe("Les premières lettres", () => {
  it("ne garde que des mots dont la première lettre se lit comme le premier son", () => {
    const mots = MOTS_PREMIERE_LETTRE.map((m) => m.mot);
    expect(mots).toEqual(expect.arrayContaining(["fleur", "lune", "moto", "soleil", "ruche", "vache", "étoile"]));
    expect(mots).not.toContain("cerise");
    expect(mots).not.toContain("chat");
    expect(MOTS_PREMIERE_LETTRE.length).toBeGreaterThan(30);
  });
  it("trois lettres différentes, la bonne étant la première du mot ; b / d et p / q à partir de la verte", () => {
    for (const couleur of ["jaune", "verte"] as const)
      for (const q of PREMIERES_LETTRES.generer("GS", couleur, 200, graine(3))) {
        expect(new Set(q.choix).size).toBe(3);
        expect(q.donnees.mot.normalize("NFD")[0]).toBe(q.reponse.normalize("NFD")[0]);
        if (couleur === "jaune") expect(["b", "p"]).not.toContain(q.reponse);
        if (q.reponse === "b") expect(q.choix.some((c) => c === "d" || c === "p")).toBe(true);
      }
  });
});
