import { describe, expect, it } from "vitest";
import { CARDINAUX, HG_AVANT_APRES, HG_CALENDRIER, HG_MONDE, HG_SAISONS, HG_SE_REPERER, JOURS, MOIS } from "./jeux-histoire-geo";
import { MOTEURS } from "./registre";
import type { CouleurVisee, JeuChoixDef } from "./types";
import { PROGRAMME_CP } from "../data/programme-cp";
import { etatInitial, placer } from "../domain/progression";
import { jeuDeTest } from "../ui/TestDepart";
import { CONTINENTS_SVG, LIEUX } from "../ui/planisphere";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS: CouleurVisee[] = ["jaune", "orange", "verte", "bleue", "noire", "rouge"];
const JEUX = [HG_SAISONS, HG_CALENDRIER, HG_AVANT_APRES, HG_SE_REPERER, HG_MONDE] as JeuChoixDef<unknown, string>[];

describe("histoire-géographie du CP", () => {
  it("chaque jeu pose des questions justes à toutes les ceintures, et tout ce qu'il dit est enregistrable", () => {
    for (const jeu of JEUX) {
      const phrases = new Set(jeu.phrases());
      for (const [k, c] of COULEURS.entries()) {
        for (const q of jeu.generer("CP", c, 40, graine(30 + k))) {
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

  it("le calendrier : le jour d'après lundi est mardi, le mois d'avant janvier est décembre", () => {
    for (const q of HG_CALENDRIER.generer("CP", "noire", 200, graine(3))) {
      const d = q.donnees as { sorte: string; connu: number; cherche: number };
      if (d.sorte !== "jours" && d.sorte !== "mois") continue;
      const liste = d.sorte === "jours" ? JOURS : MOIS;
      const apres = q.phrase.includes("après");
      expect(q.reponse).toBe(liste[(d.connu + (apres ? 1 : -1) + liste.length) % liste.length]);
    }
    expect(HG_CALENDRIER.generer("CP", "orange", 40, graine(4)).every((q) => JOURS.includes(q.reponse))).toBe(true);
  });

  it("hier, demain : la réponse suit le jour d'aujourd'hui", () => {
    for (const q of HG_AVANT_APRES.generer("CP", "noire", 200, graine(5))) {
      const d = q.donnees as { sorte: string; jour: string };
      if (d.sorte !== "repere") continue;
      const k = JOURS.indexOf(d.jour);
      const decal = q.phrase.includes("avant-hier") ? -2 : q.phrase.includes("après-demain") ? 2 : q.phrase.includes("hier") ? -1 : 1;
      expect(q.reponse).toBe(JOURS[(k + decal + 7) % 7]);
    }
  });

  it("se repérer : jamais deux positions qui se confondent sur le dessin ; le plan désigne une seule case voisine", () => {
    for (const q of HG_SE_REPERER.generer("CP", "noire", 200, graine(6))) {
      const d = q.donnees as { sorte: string; cases: string[]; ref: string };
      if (d.sorte === "position") {
        expect(q.choix.includes("dessous") && q.choix.includes("devant")).toBe(false);
        expect(q.choix.includes("dessus") && q.choix.includes("derriere")).toBe(false);
      }
      if (d.sorte === "plan") {
        const k = d.cases.indexOf(d.ref),
          j = d.cases.indexOf(q.reponse);
        const attendu = q.phrase.includes("à gauche") ? k - 1 : q.phrase.includes("à droite") ? k + 1 : q.phrase.includes("au-dessus") ? k - 3 : k + 3;
        expect(j).toBe(attendu);
        expect(q.choix).not.toContain(d.ref);
      }
    }
  });

  it("le monde : six continents, trois océans, des lieux dans le cadre ; les points cardinaux sont justes", () => {
    expect(Object.keys(CONTINENTS_SVG).sort()).toEqual(["afrique", "amerique", "antarctique", "asie", "europe", "oceanie"]);
    for (const [x, y] of Object.values(LIEUX)) expect(x > 0 && x < 360 && y > 0 && y < 184).toBe(true);
    // L'Europe est au-dessus (au nord) de l'Afrique, l'Atlantique à gauche (à l'ouest) de l'Afrique, l'Indien à droite.
    expect(LIEUX.europe[1]).toBeLessThan(LIEUX.sahara[1]);
    expect(LIEUX.atlantique[0]).toBeLessThan(LIEUX.sahara[0]);
    expect(LIEUX.indien[0]).toBeGreaterThan(LIEUX.sahara[0]);
    expect(CARDINAUX.length).toBeGreaterThanOrEqual(7);
    const sortes = new Set(HG_MONDE.generer("CP", "noire", 200, graine(7)).map((q) => (q.donnees as { sorte: string }).sorte));
    expect(sortes).toEqual(new Set(["continent", "ocean", "france", "peuplement", "cardinal"]));
  });

  it("l'histoire-géo ne passe pas par le test de départ et reste à la ceinture blanche", () => {
    const hg = PROGRAMME_CP.domaines.find((d) => d.id === "histoire-geo")!;
    for (const c of hg.ceintures) expect(jeuDeTest(c)).toBeUndefined();
    const e = placer(PROGRAMME_CP, etatInitial(PROGRAMME_CP), { lecture: "verte" }, new Set(["lecture"]), 3, "2027-01-10");
    expect(e.domaines["histoire-geo"].couleur).toBe("blanche");
  });
});

describe("les saisons des outre-mer", () => {
  it("avec les saisons tropicales, seulement la saison sèche et la saison des pluies", () => {
    const phrases = new Set(HG_SAISONS.phrases());
    for (const q of HG_SAISONS.generer("CP", "noire", 80, graine(40), { saisons: "tropicales" })) {
      const d = q.donnees as { sorte: string };
      if (d.sorte === "jour-nuit") continue;
      expect(q.choix.sort()).toEqual(["saisonPluies", "saisonSeche"]);
      expect(phrases.has(q.phrase) && phrases.has(HG_SAISONS.correction!(q))).toBe(true);
    }
    for (const q of HG_SAISONS.generer("CP", "noire", 80, graine(41))) expect(q.choix.some((c) => c.startsWith("saison"))).toBe(false);
  });
});
