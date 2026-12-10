import { MOTEURS } from "./registre";
import { toutesLesPhrases } from "../audio/phrases";
import { CLASSES } from "../domain/types";
import { DIZAINES_ET_UNITES, leurresDizaines, plafondDizaines, QUELLE_FORME } from "./jeux-nombres";
import { COMPOSE_LE_MOT, leurresSyllabeEcrite, MOTS_SYLLABES, TAPE_LES_SYLLABES } from "./jeux-mots";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS = ["jaune", "orange", "verte", "bleue", "noire"] as const;

describe("tous les jeux à choix", () => {
  const phrases = new Set(toutesLesPhrases());
  for (const [id, m] of Object.entries(MOTEURS)) {
    if (m.type !== "choix") continue;
    it(`${id} : 3 choix distincts, réponse incluse, tout ce qui est dit peut être généré`, () => {
      for (const classe of CLASSES)
        for (const c of COULEURS)
          for (const q of m.def.generer(classe, c, 12, graine(c.length * 31 + classe.length))) {
            expect(q.choix).toHaveLength(3);
            expect(new Set(q.choix).size).toBe(3);
            expect(q.choix).toContain(q.reponse);
            expect(phrases.has(q.phrase)).toBe(true);
            const correction = m.def.correction ? m.def.correction(q) : `Presque ! C'était ${q.reponse}.`;
            expect(phrases.has(correction)).toBe(true);
          }
    });
  }
});

describe("dizaines et unités", () => {
  it("le dessin correspond au nombre, dans le plafond de la ceinture", () => {
    for (const c of COULEURS)
      for (const q of DIZAINES_ET_UNITES.generer("CP", c, 100, graine(4))) {
        expect(q.donnees.dizaines * 10 + q.donnees.unites).toBe(q.reponse);
        expect(q.reponse).toBeLessThanOrEqual(plafondDizaines(c));
      }
  });
  it("propose le piège des chiffres inversés", () => {
    expect(leurresDizaines(23, 59, graine(1))).toContain(32);
  });
});

describe("quelle forme", () => {
  it("le carré a souvent le rectangle pour leurre, et l'orientation varie à partir de l'orange", () => {
    const qs = QUELLE_FORME.generer("GS", "orange", 200, graine(8));
    for (const q of qs.filter((q) => q.reponse === "carre")) expect(q.choix).toContain("rectangle");
    expect(qs.some((q) => Object.values(q.donnees).some((a) => Math.abs(a.rot) > 20))).toBe(true);
    for (const q of QUELLE_FORME.generer("GS", "jaune", 100, graine(8))) for (const a of Object.values(q.donnees)) expect(Math.abs(a.rot)).toBeLessThanOrEqual(5);
  });
});

describe("mots", () => {
  it("tape les syllabes : la réponse est le nombre de syllabes du mot", () => {
    for (const q of TAPE_LES_SYLLABES.generer("GS", "orange", 30, graine(2))) expect(MOTS_SYLLABES[q.reponse as 1 | 2 | 3 | 4]).toContain(q.donnees.mot);
    expect(Object.values(MOTS_SYLLABES).flat().some((m) => m.endsWith("e"))).toBe(false);
  });
  it("compose le mot : la syllabe manquante complète bien le mot", () => {
    for (const q of COMPOSE_LE_MOT.generer("CP", "jaune", 60, graine(6))) {
      expect(q.donnees.syllabes[q.donnees.manque]).toBe(q.reponse);
      expect(q.affiche).toBeDefined();
    }
  });
  it("compose le mot : leurres = une consonne ou une voyelle changée", () => {
    expect(leurresSyllabeEcrite("pu", graine(1))).toContain("tu");
    expect(leurresSyllabeEcrite("rée", graine(1))).toContain("lée");
    for (const x of leurresSyllabeEcrite("a", graine(1))) expect(["i", "o", "u", "é"]).toContain(x);
    for (const x of ["pn", "qu"]) expect(leurresSyllabeEcrite("pu", graine(3))).not.toContain(x);
  });
});
