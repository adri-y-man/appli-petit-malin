import { describe, expect, it } from "vitest";
import { A_PESER, ALIMENTS, ARTICULATIONS, PARTIES, PARTIES_SIMPLES, SCIENCES_ALIMENTS, SCIENCES_BALANCE, SCIENCES_CORPS, SCIENCES_EAU, SCIENCES_GESTES, SCIENCES_OBJETS, SCIENCES_THERMOMETRE, SCIENCES_VIVANT, VIVANTS, type Partie } from "./jeux-sciences";
import { MOTEURS } from "./registre";
import type { CouleurVisee, JeuChoixDef } from "./types";
import { contenuSciences, DESSINS_SCIENCES } from "../ui/dessins-sciences";
import { etatInitial, placer, rythmeGlobal } from "../domain/progression";
import { PROGRAMME_CP } from "../data/programme-cp";
import { PROGRAMME_CE1 } from "../data/programme-ce1";
import { decouverteDuJour, estJeuDecouverte, parMatiere } from "../data/matieres";
import { jeuDeTest } from "../ui/TestDepart";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS: CouleurVisee[] = ["jaune", "orange", "verte", "bleue", "noire", "rouge"];
const JEUX = [SCIENCES_VIVANT, SCIENCES_CORPS, SCIENCES_ALIMENTS, SCIENCES_BALANCE, SCIENCES_EAU, SCIENCES_THERMOMETRE, SCIENCES_OBJETS, SCIENCES_GESTES] as JeuChoixDef<unknown, string | number>[];

describe("sciences et technologie du CP", () => {
  it("chaque jeu pose des questions justes à toutes les ceintures, et tout ce qu'il dit est enregistrable", () => {
    for (const jeu of JEUX) {
      const phrases = new Set(jeu.phrases());
      for (const [k, c] of COULEURS.entries()) {
        const qs = jeu.generer("CP", c, 30, graine(10 + k));
        expect(qs, `${jeu.id} ${c}`).toHaveLength(30);
        for (const q of qs) {
          expect(q.choix, `${jeu.id} ${q.phrase}`).toContain(q.reponse);
          expect(new Set(q.choix).size).toBe(q.choix.length);
          expect(q.choix.length).toBeGreaterThanOrEqual(2);
          expect(phrases.has(q.phrase), `${jeu.id} : phrase absente de phrases() : ${q.phrase}`).toBe(true);
          expect(phrases.has(jeu.correction!(q)), `${jeu.id} : correction absente : ${jeu.correction!(q)}`).toBe(true);
        }
        for (let i = 1; i < qs.length; i++) expect(qs[i].phrase === qs[i - 1].phrase && qs[i].reponse === qs[i - 1].reponse).toBe(false);
      }
      expect(MOTEURS[jeu.id]).toBeDefined();
    }
  });

  it("chaque dessin produit un SVG avec des identifiants uniques", () => {
    for (const id of DESSINS_SCIENCES) {
      const a = contenuSciences(id),
        b = contenuSciences(id);
      expect(a.length).toBeGreaterThan(40);
      if (a.includes("clipPath")) expect(a).not.toBe(b);
    }
  });

  it("la balance : la réponse est vraiment l'objet le plus lourd (ou le plus léger)", () => {
    const masse = (id: string) => A_PESER.find((p) => p.id === id)!.g;
    for (const q of SCIENCES_BALANCE.generer("CP", "noire", 200, graine(7))) {
      const masses = q.choix.map(masse);
      expect(masse(q.reponse)).toBe(q.donnees.lourd ? Math.max(...masses) : Math.min(...masses));
      expect(q.choix).toHaveLength(q.donnees.sorte === "deux" ? 2 : 3);
    }
  });

  it("le corps : des parties simples d'abord, puis les articulations ; deux points proposés ne se confondent pas", () => {
    for (const q of SCIENCES_CORPS.generer("CP", "jaune", 60, graine(8))) expect(PARTIES_SIMPLES).toContain(q.reponse);
    for (const q of SCIENCES_CORPS.generer("CP", "bleue", 60, graine(9))) {
      expect(ARTICULATIONS).toContain(q.reponse);
      const pts = q.choix.map((c) => PARTIES[c as Partie]);
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) expect(Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y)).toBeGreaterThan(16);
    }
  });

  it("vivant ou pas : deux réponses à la première ceinture, trois ensuite ; les pictogrammes ne sont jamais demandés", () => {
    for (const q of SCIENCES_VIVANT.generer("CP", "jaune", 40, graine(11))) expect(q.choix).toEqual(["vivant", "non-vivant"]);
    for (const q of SCIENCES_VIVANT.generer("CP", "noire", 80, graine(12))) expect(["pousse", "caillou", "nid"]).not.toContain(q.donnees.chose.id);
    expect(VIVANTS.length).toBeGreaterThan(10);
  });

  it("les aliments : la carte d'une famille ne montre jamais l'aliment demandé ; l'origine arrive à la ceinture noire", () => {
    for (const q of SCIENCES_ALIMENTS.generer("CP", "orange", 80, graine(13))) {
      expect(q.donnees.sorte).toBe("famille");
      for (const dessins of Object.values(q.donnees.cartes!)) expect(dessins).not.toContain(q.donnees.aliment.id);
      expect(q.reponse).toBe(q.donnees.aliment.famille);
    }
    expect(SCIENCES_ALIMENTS.generer("CP", "noire", 80, graine(14)).some((q) => q.donnees.sorte === "origine")).toBe(true);
    expect(ALIMENTS.filter((a) => a.origine === "mineral").map((a) => a.nom)).toEqual(["l'eau", "le sel"]);
  });

  it("le thermomètre : des dizaines d'abord, puis des multiples de 5, puis au degré près, entre 0 et 40", () => {
    const pas = (c: CouleurVisee) => SCIENCES_THERMOMETRE.generer("CP", c, 60, graine(15)).map((q) => q.reponse);
    expect(pas("verte").every((t) => t % 10 === 0)).toBe(true);
    expect(pas("bleue").every((t) => t % 5 === 0)).toBe(true);
    const fins = pas("noire");
    expect(fins.some((t) => t % 5 !== 0)).toBe(true);
    for (const q of SCIENCES_THERMOMETRE.generer("CP", "noire", 100, graine(16))) for (const c of q.choix) expect(c >= 0 && c <= 40).toBe(true);
  });
});

describe("les matières découverte", () => {
  it("les sciences ne passent pas par le test de départ et restent à la ceinture blanche", () => {
    const sciences = PROGRAMME_CP.domaines.find((d) => d.id === "sciences")!;
    for (const c of sciences.ceintures) expect(jeuDeTest(c)).toBeUndefined();
    expect(estJeuDecouverte("sciences-balance")).toBe(true);
    expect(estJeuDecouverte("calcul-flash")).toBe(false);
    const e = placer(PROGRAMME_CP, etatInitial(PROGRAMME_CP), { lecture: "verte" }, new Set(["lecture"]), 3, "2027-01-10");
    expect(e.domaines.sciences.couleur).toBe("blanche");
    expect(e.domaines.sciences.estime).toBeUndefined();
    expect(rythmeGlobal(PROGRAMME_CP, e, 3)).toBe("en avance");
  });

  it("une matière découverte par jour, à tour de rôle", () => {
    const jours = ["2027-01-10", "2027-01-11", "2027-01-12", "2027-01-13"].map((j) => decouverteDuJour(PROGRAMME_CP, j));
    expect(new Set(jours)).toEqual(new Set(["anglais", "sciences", "histoire-geo"]));
    expect(jours[0]).not.toBe(jours[1]);
    expect(["anglais", "sciences", "histoire-geo"]).toContain(decouverteDuJour(PROGRAMME_CE1, "2027-01-10"));
  });

  it("au CP, les ceintures se rangent par matière", () => {
    expect(parMatiere(PROGRAMME_CP).map((g) => [g.matiere, g.domaines.map((d) => d.id)])).toEqual([
      ["francais", ["lecture", "ecriture"]],
      ["maths", ["calcul", "nombres-problemes"]],
      ["anglais", ["anglais"]],
      ["sciences", ["sciences"]],
      ["histoire-geo", ["histoire-geo"]],
    ]);
  });
});

describe("les bons gestes", () => {
  it("une seule bonne réponse : jamais deux objets pour se laver dans la même question", () => {
    const laver = ["savon", "brosse", "baignoire", "robinet"];
    for (const q of SCIENCES_GESTES.generer("CP", "orange", 200, graine(21))) if (laver.includes(q.reponse)) expect(q.choix.filter((c) => laver.includes(c))).toHaveLength(1);
  });
});
