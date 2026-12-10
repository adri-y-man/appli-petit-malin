import { MAISONS_DU_NOMBRE, totaux } from "./maisons-du-nombre";
import { COMPTE_LES_OBJETS, maximum } from "./compte-les-objets";
import { MOTEURS } from "./registre";
import { JEUX } from "../data/jeux";
import { cleVoix } from "../audio/voix";
import { CLASSES } from "../domain/types";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS = ["jaune", "orange", "verte", "bleue", "noire"] as const;

describe("jeux à choix", () => {
  for (const def of [MAISONS_DU_NOMBRE, COMPTE_LES_OBJETS]) {
    it(`${def.id} : la bonne réponse est parmi 3 choix distincts`, () => {
      for (const classe of CLASSES)
        for (const c of COULEURS) {
          const qs = def.generer(classe, c, 30, graine(7));
          expect(qs).toHaveLength(30);
          for (const q of qs) {
            expect(q.choix).toHaveLength(3);
            expect(new Set(q.choix).size).toBe(3);
            expect(q.choix).toContain(q.reponse);
            expect(q.choix.every((x) => x >= 0)).toBe(true);
            expect(def.phrases()).toContain(q.phrase);
          }
        }
    });
  }

  it("maisons du nombre : décompositions justes et adaptées au niveau", () => {
    for (const q of MAISONS_DU_NOMBRE.generer("GS", "orange", 200, graine(3))) {
      expect(q.donnees.bas + q.reponse).toBe(q.donnees.total);
      expect(q.donnees.total).toBeLessThanOrEqual(6);
      expect(q.choix.every((x) => x <= q.donnees.total)).toBe(true);
    }
    expect(totaux("CP", "jaune")).toEqual([10]);
    expect(Math.max(...totaux("PS", "jaune"))).toBe(4);
  });

  it("compte les objets : autant d'objets dessinés que la réponse, sans dépasser le plafond", () => {
    for (const classe of ["PS", "MS", "GS"] as const)
      for (const q of COMPTE_LES_OBJETS.generer(classe, "jaune", 100, graine(11))) {
        expect(q.donnees.places).toHaveLength(q.reponse);
        expect(q.reponse).toBeLessThanOrEqual(maximum(classe));
        const cases = new Set(q.donnees.places.map((p) => `${p.c},${p.l}`));
        expect(cases.size).toBe(q.reponse);
      }
  });

  it("chaque jeu jouable est au catalogue et marqué disponible", () => {
    for (const id of Object.keys(MOTEURS)) expect(JEUX[id]?.disponible).toBe(true);
  });
});

describe("voix", () => {
  it("la clé dépend du texte, pas des espaces superflus", () => {
    expect(cleVoix("Bravo !")).toBe(cleVoix("  Bravo   ! "));
    expect(cleVoix("Bravo !")).not.toBe(cleVoix("Presque !"));
    expect(cleVoix("x")).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe("français", () => {
  it("élision devant une voyelle", () => {
    expect(COMPTE_LES_OBJETS.phrases()).toContain("Combien y a-t-il d'étoiles ?");
    expect(COMPTE_LES_OBJETS.phrases()).toContain("Combien y a-t-il de pommes ?");
  });
});
