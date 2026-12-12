import { describe, expect, it } from "vitest";
import { ECHELLES, HG_MILIEUX, HG_PASSE, HG_PERIODES, HG_TRACES, HG_VILLES, PERIODES } from "./jeux-histoire-geo-ce1";
import { MOTEURS } from "./registre";
import type { CouleurVisee, JeuChoixDef } from "./types";
import { PARALLELES } from "../ui/planisphere";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS: CouleurVisee[] = ["jaune", "orange", "verte", "bleue", "noire", "rouge"];
const JEUX = [HG_PASSE, HG_PERIODES, HG_TRACES, HG_VILLES, HG_MILIEUX] as JeuChoixDef<unknown, string>[];

describe("histoire-géographie du CE1", () => {
  it("chaque jeu pose des questions justes à toutes les ceintures, et tout ce qu'il dit est enregistrable", () => {
    for (const jeu of JEUX) {
      const phrases = new Set(jeu.phrases());
      for (const [k, c] of COULEURS.entries()) {
        const qs = jeu.generer("CE1", c, 30, graine(70 + k));
        expect(qs, `${jeu.id} ${c}`).toHaveLength(30);
        for (const q of qs) {
          expect(q.choix, `${jeu.id} ${q.phrase}`).toContain(q.reponse);
          expect(new Set(q.choix).size, `${jeu.id} ${q.phrase} ${q.choix}`).toBe(q.choix.length);
          expect(phrases.has(q.phrase), `${jeu.id} : phrase absente : ${q.phrase}`).toBe(true);
          expect(phrases.has(jeu.correction!(q)), `${jeu.id} : correction absente : ${jeu.correction!(q)}`).toBe(true);
        }
      }
      expect(MOTEURS[jeu.id]).toBeDefined();
    }
  });

  it("les périodes : la période d'après est la suivante sur la frise", () => {
    for (const q of HG_PERIODES.generer("CE1", "noire", 200, graine(2))) {
      const d = q.donnees as { sorte: string; periode: (typeof PERIODES)[number]; apres: boolean };
      if (d.sorte === "ordre") expect(PERIODES.indexOf(q.reponse as never)).toBe(PERIODES.indexOf(d.periode) + (d.apres ? 1 : -1));
    }
  });

  it("le passé : le plus loin est le dernier de l'échelle, le plus près le premier", () => {
    for (const q of HG_PASSE.generer("CE1", "noire", 200, graine(3))) {
      const d = q.donnees as { sorte: string; i: number; loin: boolean };
      if (d.sorte === "echelle") expect(q.reponse).toBe(ECHELLES[d.i][d.loin ? 2 : 0]);
    }
  });

  it("les zones climatiques : les tropiques encadrent l'équateur, les cercles polaires sont plus loin", () => {
    expect(PARALLELES["polaire-nord"]).toBeLessThan(PARALLELES["tropique-nord"]);
    expect(PARALLELES["tropique-sud"]).toBeLessThan(PARALLELES["polaire-sud"]);
    expect(Math.abs(PARALLELES["tropique-nord"] + PARALLELES["tropique-sud"] - 184)).toBeLessThan(1);
  });
});
