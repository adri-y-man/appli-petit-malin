import { describe, expect, it } from "vitest";
import { enLettres, FIGURES_CE2, FRACTIONS_CE2, LES_MILLIERS, MESURES_CE2, nb, OPERATIONS_CE2 } from "./jeux-ce2-maths";
import { ACCORDS_CE2, CONJUGAISON_CE2, conjugue, GRAMMAIRE_CE2, negative, VERBES_3E, VOCABULAIRE_CE2 } from "./jeux-ce2-francais";
import { PROCEDURES, PROCEDURES_CE2, serie } from "./calcul-flash";
import { MOTEURS, estJouable } from "./registre";
import type { CouleurVisee, JeuChoixDef } from "./types";
import { PROGRAMME_CE2 } from "../data/programme-ce2";
import { programmeDe } from "../data/programmes";
import { ceinturesDe } from "../domain/types";
import { jeuDeTest } from "../ui/TestDepart";
import { estDomaineDecouverte } from "../data/matieres";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS: CouleurVisee[] = ["jaune", "orange", "verte", "bleue", "noire", "rouge"];
const JEUX = [LES_MILLIERS, FRACTIONS_CE2, OPERATIONS_CE2, MESURES_CE2, FIGURES_CE2, CONJUGAISON_CE2, GRAMMAIRE_CE2, ACCORDS_CE2, VOCABULAIRE_CE2] as JeuChoixDef<unknown, string | number>[];

describe("CE2 : les nouveaux jeux", () => {
  it("chaque jeu pose des questions justes à toutes les ceintures, et ce qu'il dit est enregistrable", () => {
    for (const jeu of JEUX) {
      const phrases = new Set(jeu.phrases());
      for (const [k, c] of COULEURS.entries()) {
        const qs = jeu.generer("CE2", c, 30, graine(90 + k));
        expect(qs, `${jeu.id} ${c}`).toHaveLength(30);
        for (const q of qs) {
          expect(q.choix, `${jeu.id} ${q.affiche}`).toContain(q.reponse);
          expect(new Set(q.choix).size, `${jeu.id} ${q.affiche} ${q.choix}`).toBe(q.choix.length);
          expect(q.choix.length).toBeGreaterThanOrEqual(2);
          expect(phrases.has(q.phrase), `${jeu.id} : phrase absente : ${q.phrase}`).toBe(true);
          expect(phrases.has(jeu.correction!(q)), `${jeu.id} : correction absente`).toBe(true);
        }
      }
      expect(MOTEURS[jeu.id]).toBeDefined();
    }
  });

  it("les nombres en lettres suivent l'orthographe rectifiée", () => {
    expect(enLettres(4635)).toBe("quatre-mille-six-cent-trente-cinq");
    expect(enLettres(1000)).toBe("mille");
    expect(enLettres(2080)).toBe("deux-mille-quatre-vingts");
    expect(enLettres(300)).toBe("trois-cents");
    expect(enLettres(301)).toBe("trois-cent-un");
    expect(enLettres(71)).toBe("soixante-et-onze");
    expect(enLettres(91)).toBe("quatre-vingt-onze");
    expect(enLettres(9999)).toBe("neuf-mille-neuf-cent-quatre-vingt-dix-neuf");
    expect(nb(4635)).toBe("4 635");
    expect(nb(1005)).toBe("1 005");
  });

  it("les milliers : la réponse est le nombre écrit ou représenté", () => {
    for (const q of LES_MILLIERS.generer("CE2", "noire", 200, graine(3))) {
      const d = q.donnees as { sorte: string; n: number; blocs?: { m: number; c: number; d: number; u: number } };
      if (d.sorte === "blocs") expect(q.reponse).toBe(d.blocs!.m * 1000 + d.blocs!.c * 100 + d.blocs!.d * 10 + d.blocs!.u);
      if (d.sorte === "ecriture") expect(q.reponse).toBe(d.n);
    }
  });

  it("calcul mental du CE2 : tous les résultats et les nombres restent entre 0 et 10 000", () => {
    for (const procs of Object.values(PROCEDURES_CE2)) for (const p of procs) expect(PROCEDURES[p], p).toBeDefined();
    for (const c of ["jaune", "orange", "verte", "bleue", "noire", "rouge"] as const)
      for (const q of serie(c, 60, graine(7), undefined, "CE2")) {
        expect(q.reponse).toBeGreaterThanOrEqual(0);
        expect(q.reponse).toBeLessThanOrEqual(10000);
      }
  });

  it("conjugaison : quelques formes du programme", () => {
    const v = (inf: string) => VERBES_3E.find((x) => x.inf === inf)!;
    expect(conjugue(v("prendre"), "present", "ils")).toBe("prennent");
    expect(conjugue(v("faire"), "imparfait", "nous")).toBe("faisions");
    expect(conjugue(v("venir"), "futur", "je")).toBe("viendrai");
    expect(conjugue(v("aller"), "passe-compose", "elles")).toBe("sont allées");
    expect(conjugue(v("voir"), "passe-compose", "tu")).toBe("as vu");
    expect(negative(["Tu ", "écoutes", "la radio ?"])[0]).toBe("Tu n'écoutes pas la radio ?");
    expect(negative(["", "mange", "ta soupe !"])[0]).toBe("Ne mange pas ta soupe !");
  });

  it("le programme du CE2 : chaque ceinture a un jeu jouable, un jeu de test (sauf les découvertes) et au plus 6 jeux", () => {
    expect(programmeDe("CE2")).toBe(PROGRAMME_CE2);
    for (const d of PROGRAMME_CE2.domaines)
      for (const c of ceinturesDe(d)) {
        expect(c.jeux.every((j) => j in MOTEURS), `${d.id} ${c.couleur} ${c.jeux}`).toBe(true);
        expect(c.jeux.some(estJouable)).toBe(true);
        expect(c.jeux.length).toBeLessThanOrEqual(6);
        if (estDomaineDecouverte(d.id)) expect(jeuDeTest(c)).toBeUndefined();
        else expect(jeuDeTest(c), `${d.id} ${c.couleur}`).toBeDefined();
      }
  });

  it("les jeux repris du CE1 passent à l'échelle du CE2", () => {
    for (const q of MOTEURS.crocodile.type === "choix" ? (MOTEURS.crocodile.def.generer("CE2", "noire", 50, graine(9)) as Array<{ donnees: { a: number; b: number } }>) : [])
      for (const x of [q.donnees.a, q.donnees.b]) expect(x >= 1000 && x <= 9999).toBe(true);
  });
});
