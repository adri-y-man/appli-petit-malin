import { describe, expect, it } from "vitest";
import { ANGLAIS_EMOTIONS, ANGLAIS_JOURS, ANGLAIS_LETTRES, ANGLAIS_NOMBRES, ANGLAIS_OU_BALLON, NOMBRES_ANGLAIS } from "./jeux-anglais";
import { SCIENCES_ANIMAUX_CE2, SCIENCES_CORPS_CE2, SCIENCES_GRANDIR, SCIENCES_MATIERE_CE2, SCIENCES_NUMERIQUE } from "./jeux-sciences-ce2";
import { HG_FRANCE, HG_PAYSAGES, HG_PREHISTOIRE, HG_ROME, HG_ROYAUME } from "./jeux-histoire-geo-ce2";
import { MOTEURS } from "./registre";
import type { CouleurVisee, JeuChoixDef } from "./types";
import { PROGRAMME_CE2 } from "../data/programme-ce2";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS: CouleurVisee[] = ["jaune", "orange", "verte", "bleue", "noire", "rouge"];
const JEUX = [ANGLAIS_LETTRES, ANGLAIS_JOURS, ANGLAIS_EMOTIONS, ANGLAIS_OU_BALLON, ANGLAIS_NOMBRES, SCIENCES_MATIERE_CE2, SCIENCES_GRANDIR, SCIENCES_ANIMAUX_CE2, SCIENCES_CORPS_CE2, SCIENCES_NUMERIQUE, HG_PREHISTOIRE, HG_ROME, HG_ROYAUME, HG_FRANCE, HG_PAYSAGES] as JeuChoixDef<unknown, string | number>[];

describe("CE2 : anglais, sciences, histoire-géographie", () => {
  it("chaque jeu pose des questions justes à toutes les ceintures, et ce qu'il dit est enregistrable", () => {
    for (const jeu of JEUX) {
      const phrases = new Set(jeu.phrases());
      for (const [k, c] of COULEURS.entries()) {
        const qs = jeu.generer("CE2", c, 30, graine(110 + k));
        expect(qs, `${jeu.id} ${c}`).toHaveLength(30);
        for (const q of qs) {
          expect(q.choix, `${jeu.id} ${q.phrase}`).toContain(q.reponse);
          expect(new Set(q.choix).size, `${jeu.id} ${q.phrase} ${q.choix}`).toBe(q.choix.length);
          expect(phrases.has(q.phrase), `${jeu.id} : phrase absente : ${q.phrase}`).toBe(true);
          expect(phrases.has(jeu.correction!(q)), `${jeu.id} : correction absente`).toBe(true);
        }
      }
      expect(MOTEURS[jeu.id]).toBeDefined();
    }
  });

  it("les nombres anglais jusqu'à 100, et jusqu'à 100 seulement à la ceinture noire du CE2", () => {
    expect(NOMBRES_ANGLAIS[21]).toBe("twenty-one");
    expect(NOMBRES_ANGLAIS[80]).toBe("eighty");
    expect(NOMBRES_ANGLAIS[100]).toBe("one hundred");
    expect(Math.max(...ANGLAIS_NOMBRES.generer("CE2", "jaune", 80, graine(1)).map((q) => q.reponse as number))).toBeLessThanOrEqual(20);
    expect(Math.max(...ANGLAIS_NOMBRES.generer("CE2", "noire", 200, graine(2)).map((q) => q.reponse as number))).toBeGreaterThan(50);
  });

  it("le CE2 a les sept domaines de la matrice", () => {
    expect(PROGRAMME_CE2.domaines.map((d) => d.id)).toEqual(["lecture", "langue", "calcul", "nombres-problemes", "anglais", "sciences", "histoire-geo"]);
  });
});
