import { describe, expect, it } from "vitest";
import { BOITE, decomposer, executer, SCIENCES_DENTS, SCIENCES_ELECTRICITE, SCIENCES_ETATS, SCIENCES_PESER, SCIENCES_PLANTES, SCIENCES_REPAS, SCIENCES_ROBOT, SCIENCES_SENS, POUR_LE_REPAS, type Commande } from "./jeux-sciences-ce1";
import { MOTEURS } from "./registre";
import type { CouleurVisee, JeuChoixDef } from "./types";
import { PROGRAMME_CE1 } from "../data/programme-ce1";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS: CouleurVisee[] = ["jaune", "orange", "verte", "bleue", "noire", "rouge"];
const JEUX = [SCIENCES_PESER, SCIENCES_ETATS, SCIENCES_ELECTRICITE, SCIENCES_PLANTES, SCIENCES_SENS, SCIENCES_REPAS, SCIENCES_DENTS, SCIENCES_ROBOT] as JeuChoixDef<unknown, string>[];

describe("sciences et technologie du CE1", () => {
  it("chaque jeu pose des questions justes à toutes les ceintures, et tout ce qu'il dit est enregistrable", () => {
    for (const jeu of JEUX) {
      const phrases = new Set(jeu.phrases());
      for (const [k, c] of COULEURS.entries()) {
        const qs = jeu.generer("CE1", c, 30, graine(50 + k));
        expect(qs, `${jeu.id} ${c}`).toHaveLength(30);
        for (const q of qs) {
          expect(q.choix, `${jeu.id} ${q.phrase}`).toContain(q.reponse);
          expect(new Set(q.choix).size, `${jeu.id} ${q.phrase} ${q.choix}`).toBe(q.choix.length);
          expect(q.choix.length).toBeGreaterThanOrEqual(2);
          expect(phrases.has(q.phrase), `${jeu.id} : phrase absente : ${q.phrase}`).toBe(true);
          expect(phrases.has(jeu.correction!(q)), `${jeu.id} : correction absente : ${jeu.correction!(q)}`).toBe(true);
        }
      }
      expect(MOTEURS[jeu.id]).toBeDefined();
    }
  });

  it("les masses marquées : la balance en équilibre donne la bonne masse", () => {
    for (let m = 5; m <= 1000; m += 5) {
      const d = decomposer(m);
      if (d.length) expect(d.reduce((a, b) => a + b, 0)).toBe(m);
      for (const x of d) expect(BOITE).toContain(x);
    }
    for (const q of SCIENCES_PESER.generer("CE1", "noire", 100, graine(2))) {
      const d = q.donnees as { sorte: string; masses: number[] };
      if (d.sorte === "pesee") expect(q.reponse).toBe(`${d.masses.reduce((a, b) => a + b, 0)} g`);
    }
  });

  it("le robot : le bon programme mène au drapeau, les autres non ; la bonne lettre est la case d'arrivée", () => {
    for (const q of SCIENCES_ROBOT.generer("CE1", "noire", 120, graine(3))) {
      const d = q.donnees as { sorte: string; depart: { c: number; l: number; d: 0 | 1 | 2 | 3 }; arrivee: { c: number; l: number }; lettres: Array<{ c: number; l: number; t: string }> };
      if (d.sorte === "programme")
        for (const c of q.choix) {
          const f = executer(d.depart, c.split("") as Commande[]);
          const arrive = !!f && f.c === d.arrivee.c && f.l === d.arrivee.l;
          expect(arrive).toBe(c === q.reponse);
        }
      else {
        const l = d.lettres.find((x) => x.t === q.reponse)!;
        expect([l.c, l.l]).toEqual([d.arrivee.c, d.arrivee.l]);
        expect(d.lettres).toHaveLength(3);
      }
    }
  });

  it("le repas : l'aliment à ajouter vient de la famille qui manque", () => {
    for (const q of SCIENCES_REPAS.generer("CE1", "noire", 100, graine(4))) {
      const d = q.donnees as { sorte: string; manque: keyof typeof POUR_LE_REPAS };
      if (d.sorte !== "plateau") continue;
      expect(POUR_LE_REPAS[d.manque]).toContain(q.reponse);
      for (const c of q.choix) if (c !== q.reponse) expect(POUR_LE_REPAS[d.manque]).not.toContain(c);
    }
  });

  it("le CE1 a un domaine de sciences, hors du test de départ", () => {
    expect(PROGRAMME_CE1.domaines.map((d) => d.id)).toContain("sciences");
  });
});
