import { describe, expect, it } from "vitest";
import { leurresP1, PREMIERES_LECTURES, PREMIERS_MOTS } from "./premieres-lectures";
import { OBJETS_SVG } from "../ui/objets-svg";

describe("Mes premières lectures", () => {
  it("n'utilise que des mots déchiffrables avec les sons de la période 1, découpés en syllabes", () => {
    for (const m of PREMIERS_MOTS) {
      expect(m.syllabes.join("")).toBe(m.mot);
      // l r m s f ch n p t, a i o u é (â et û se lisent comme a et u), et le e muet final.
      expect(m.mot).toMatch(/^(ch|[lrmsfnptaiouéâûe])+$/);
      expect(OBJETS_SVG[m.objet]).toBeTruthy();
    }
  });

  it("ne lit jamais le mot à l'enfant avant sa réponse, et alterne les deux sortes de questions", () => {
    let graine = 7;
    const rand = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
    const qs = PREMIERES_LECTURES.generer("CP", "jaune", 12, rand);
    expect(qs).toHaveLength(12);
    const sens = new Set(qs.map((q) => q.donnees.sens));
    expect(sens.size).toBe(2);
    qs.forEach((q, k) => {
      expect(q.phrase).not.toContain(q.reponse);
      expect(q.choix).toContain(q.reponse);
      expect(new Set(q.choix).size).toBe(3);
      if (k) expect(q.reponse).not.toBe(qs[k - 1].reponse);
    });
  });

  it("les mots-leurres n'utilisent que des lettres de la période 1 et ne coupent pas le « ch »", () => {
    let g = 13;
    const rand = () => ((g = (g * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 20; k++)
      for (const m of PREMIERS_MOTS) {
        const l = leurresP1(m.mot, rand);
        expect(l).toHaveLength(2);
        for (const x of l) {
          expect(x).toMatch(/^(ch|[lrmsfnptaiouéâe])+$/);
          expect(x).not.toMatch(/hc|c(?!h)/);
          expect(x).not.toBe(m.mot);
        }
      }
  });
});
