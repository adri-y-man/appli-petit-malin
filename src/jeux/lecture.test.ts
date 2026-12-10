import progression from "../../data/progression-sons-cp.json";
import { JEU_DES_SYLLABES, LECTURE_FLASH } from "./jeux-lecture";
import { DUREE_FLASH, leurres, MOTS, SYLLABES_P1, CONSONNES_P1, VOYELLES_P1 } from "./lecture";
import { toutesLesPhrases } from "../audio/phrases";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS = ["jaune", "orange", "verte", "bleue", "noire"] as const;

describe("lecture", () => {
  it("les syllabes de période 1 n'utilisent que des sons de la période 1", () => {
    const sonsP1 = new Set(progression.semaines.filter((s: { periode: number }) => s.periode === 1).flatMap((s: { sons: string[] }) => s.sons));
    for (const x of [...CONSONNES_P1, ...VOYELLES_P1]) expect(sonsP1.has(x)).toBe(true);
    expect(SYLLABES_P1).toHaveLength(45);
  });

  it("pas de mot en double dans la banque", () => {
    const tous = Object.values(MOTS).flat();
    expect(new Set(tous).size).toBe(tous.length);
  });

  it("les leurres ressemblent au mot sans l'égaler", () => {
    for (const mot of Object.values(MOTS).flat()) {
      const l = leurres(mot, graine(5));
      expect(l.length).toBe(2);
      for (const x of l) {
        expect(x).not.toBe(mot);
        expect(x.length).toBe(mot.length);
      }
    }
  });

  for (const def of [JEU_DES_SYLLABES, LECTURE_FLASH]) {
    it(`${def.id} : trois choix distincts dont la réponse`, () => {
      for (const c of COULEURS)
        for (const q of def.generer("CP", c, 40, graine(9))) {
          expect(q.choix).toHaveLength(3);
          expect(new Set(q.choix).size).toBe(3);
          expect(q.choix).toContain(q.reponse);
        }
    });
  }

  it("jeu des syllabes : la consigne écrite ne donne pas la réponse", () => {
    for (const q of JEU_DES_SYLLABES.generer("CP", "jaune", 45, graine(1))) {
      expect(q.affiche).toBeDefined();
      expect(q.affiche!.split(/\s/)).not.toContain(q.reponse);
    }
  });

  it("lecture flash : le mot reste moins longtemps à chaque ceinture", () => {
    const d = COULEURS.map((c) => LECTURE_FLASH.generer("CP", c, 1, graine(2))[0].flash!);
    expect(d).toEqual(COULEURS.map((c) => DUREE_FLASH[c]));
    expect([...d].sort((a, b) => b - a)).toEqual(d);
    // ceinture orange : uniquement des mots des périodes 1 et 2
    const permis = new Set([...MOTS[1], ...MOTS[2]]);
    for (const q of LECTURE_FLASH.generer("CP", "orange", 100, graine(4))) expect(permis.has(q.reponse)).toBe(true);
  });

  it("toutes les corrections sont dans la liste des phrases à générer", () => {
    const p = new Set(toutesLesPhrases());
    for (const q of LECTURE_FLASH.generer("CP", "noire", 50, graine(3))) expect(p.has(`Presque ! C'était ${q.reponse}.`)).toBe(true);
    for (const q of JEU_DES_SYLLABES.generer("CP", "jaune", 20, graine(3))) expect(p.has(q.phrase)).toBe(true);
  });
});
