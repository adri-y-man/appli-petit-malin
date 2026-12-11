import { MOTEURS } from "./registre";
import { correctionDefaut } from "./types";
import { toutesLesPhrases } from "../audio/phrases";
import { CLASSES } from "../domain/types";
import { DIZAINES_ET_UNITES, leurresDizaines, plafondDizaines, QUELLE_FORME } from "./jeux-nombres";
import { COMPOSE_LE_MOT, leurresSyllabeEcrite, MOTS_SYLLABES, TAPE_LES_SYLLABES } from "./jeux-mots";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS = ["jaune", "orange", "verte", "bleue", "noire", "rouge"] as const;

describe("tous les jeux à choix", () => {
  const phrases = new Set(toutesLesPhrases());
  for (const [id, m] of Object.entries(MOTEURS)) {
    if (m.type !== "choix") continue;
    it(`${id} : 3 choix distincts, réponse incluse, tout ce qui est dit peut être généré`, () => {
      for (const classe of CLASSES)
        for (const c of COULEURS)
          for (const q of m.def.generer(classe, c, 12, graine(c.length * 31 + classe.length))) {
            expect(q.choix.length).toBeGreaterThanOrEqual(2);
            expect(new Set(q.choix).size).toBe(q.choix.length);
            expect(q.choix).toContain(q.reponse);
            expect(phrases.has(q.phrase)).toBe(true);
            const correction = m.def.correction ? m.def.correction(q) : correctionDefaut(q.reponse);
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

describe("comparer", () => {
  it("crocodile : le signe est juste, et les trois cas apparaissent", async () => {
    const { CROCODILE } = await import("./jeux-comparer");
    const qs = CROCODILE.generer("CP", "orange", 300, graine(5));
    for (const q of qs) expect(q.reponse).toBe(q.donnees.a < q.donnees.b ? "<" : q.donnees.a > q.donnees.b ? ">" : "=");
    expect(new Set(qs.map((q) => q.reponse)).size).toBe(3);
    expect(qs.some((q) => q.donnees.a === Number(String(q.donnees.b).split("").reverse().join("")) && q.donnees.a !== q.donnees.b)).toBe(true);
  });
  it("qui en a le plus : la réponse est le groupe le plus nombreux", async () => {
    const { QUI_EN_A_LE_PLUS } = await import("./jeux-comparer");
    for (const q of QUI_EN_A_LE_PLUS.generer("GS", "jaune", 100, graine(2))) {
      const g = q.donnees.gauche.length, d = q.donnees.droite.length;
      expect(q.reponse).toBe(g > d ? "gauche" : "droite");
      expect(Math.abs(g - d)).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("problèmes, énigmes, collier", () => {
  it("problèmes : la réponse suit l'histoire", async () => {
    const { banqueProblemes } = await import("./jeux-logique");
    for (const classe of ["GS", "CP"] as const)
      for (const c of COULEURS)
        for (const q of banqueProblemes(classe, c)) {
          const [a, b] = q.donnees.groupes;
          const attendu = q.donnees.sorte === "retrait" ? a - b : q.donnees.groupes.reduce((s, x) => s + x, 0);
          expect(q.reponse).toBe(attendu);
          expect(q.reponse).toBeLessThanOrEqual(100);
          expect(q.phrase).toMatch(/\?$/);
        }
  });
  it("énigmes : chaque réponse est entre 1 et 10", async () => {
    const { enigmes } = await import("./jeux-logique");
    for (const e of enigmes()) expect(e.reponse).toBeGreaterThanOrEqual(1), expect(e.reponse).toBeLessThanOrEqual(10);
  });
  it("collier : la perle attendue continue le motif", async () => {
    const { COLLIER_DE_PERLES } = await import("./jeux-logique");
    for (const c of COULEURS)
      for (const q of COLLIER_DE_PERLES.generer("GS", c, 40, graine(3))) {
        const p = q.donnees.perles;
        // on cherche la plus petite période qui explique toute la suite, réponse comprise
        const suite = [...p, q.reponse];
        const periode = [2, 3, 4].find((k) => suite.every((x, i) => i < k || x === suite[i - k]));
        expect(periode).toBeDefined();
      }
  });
});

describe("jeux de GS et de CP (suite)", () => {
  it("complète la suite : la réponse prolonge la suite", async () => {
    const { COMPLETE_LA_SUITE } = await import("./jeux-gs");
    for (const q of COMPLETE_LA_SUITE.generer("GS", "bleue", 100, graine(3))) {
      const s = q.donnees.suite.map((x) => (x === null ? q.reponse : x));
      const pas = s[1] - s[0];
      expect(s.every((x, i) => i === 0 || x - s[i - 1] === pas)).toBe(true);
      expect(Math.min(...s)).toBeGreaterThanOrEqual(0);
    }
  });
  it("grand, long : la réponse est bien le plus long ou le plus court", async () => {
    const { GRAND_LONG_LOURD } = await import("./jeux-gs");
    for (const q of GRAND_LONG_LOURD.generer("GS", "bleue", 50, graine(4))) {
      const l = q.donnees.crayons.map((c) => c.longueur);
      expect(l[q.reponse]).toBe(q.donnees.sens === "long" ? Math.max(...l) : Math.min(...l));
    }
  });
  it("articles, heures, conjugaison", async () => {
    const { TROUVE_LE_BON_ARTICLE, QUELLE_HEURE, CONJUGUE } = await import("./jeux-cp");
    for (const q of TROUVE_LE_BON_ARTICLE.generer("CP", "verte", 60, graine(5))) {
      const pluriel = q.donnees.nom.endsWith("s");
      expect(["les", "des"].includes(q.reponse)).toBe(pluriel);
    }
    for (const q of QUELLE_HEURE.generer("CP", "bleue", 60, graine(6))) expect(q.reponse).toBe(`${q.donnees.heure} h`);
    const attendu: Record<string, string[]> = { Je: ["suis"], "J'": ["ai"], Tu: ["es", "as"], Il: ["est", "a"], Elle: ["est", "a"], Nous: ["sommes", "avons"], Vous: ["êtes", "avez"], Ils: ["sont", "ont"], Elles: ["sont", "ont"] };
    for (const q of CONJUGUE.generer("CP", "bleue", 80, graine(7))) expect(attendu[q.donnees.sujet]).toContain(q.reponse);
  });
});

describe("français des consignes", () => {
  it("pas de « de » devant une voyelle", async () => {
    const { toutesLesPhrases } = await import("../audio/phrases");
    const fautes = toutesLesPhrases().filter((p) => /\bde [aeiouéèh]/i.test(p) && !/\bde (huit|onze)\b/i.test(p));
    expect(fautes).toEqual([]);
  });
});

describe("troisième série de jeux", () => {
  it("train, chapeau, partage, intrus", async () => {
    const m = await import("./jeux-gs2");
    for (const q of m.TRAIN_DES_ANIMAUX.generer("CP", "orange", 50, graine(1))) expect(q.donnees.passagers[q.donnees.rang]).toBe(q.reponse);
    for (const q of m.SOUS_LE_CHAPEAU.generer("GS", "verte", 50, graine(2))) expect(q.donnees.visibles + q.reponse).toBe(q.donnees.total);
    for (const q of m.PARTAGE_DU_GOUTER.generer("GS", "noire", 50, graine(3))) expect(q.reponse).toBe(Math.floor(q.donnees.total / q.donnees.enfants));
    for (const q of m.TROUVE_L_INTRUS.generer("GS", "jaune", 50, graine(4))) {
      const f = q.donnees.formes;
      expect(f.filter((x) => x === f[q.reponse])).toHaveLength(1);
    }
  });
  it("monnaie, règle, droite, diagramme", async () => {
    const m = await import("./jeux-cp2");
    for (const q of m.BOUTIQUE_DU_RENARD.generer("CP", "verte", 50, graine(5))) expect(q.reponse).toBe(q.donnees.argent.reduce((s, x) => s + x, 0));
    for (const q of m.REGLE_DU_RENARD.generer("CP", "noire", 50, graine(6))) {
      expect(q.reponse).toBe(q.donnees.longueur);
      expect(q.donnees.debut + q.donnees.longueur).toBeLessThanOrEqual(15);
    }
    for (const q of m.DROITE_GRADUEE.generer("CP", "verte", 50, graine(7))) expect(q.reponse % 10).toBe(0);
    for (const q of m.DIAGRAMME_DU_RENARD.generer("CP", "noire", 50, graine(8))) expect(q.donnees.barres.map((b) => b[1])).toContain(q.reponse);
  });
});

describe("quatrième série", () => {
  it("oie, comptine, opérations posées, somme", async () => {
    const m = await import("./jeux-serie4");
    for (const q of m.JEU_DE_L_OIE.generer("GS", "bleue", 80, graine(1))) {
      expect(q.reponse).toBe(q.donnees.avance ? q.donnees.depart + q.donnees.de : q.donnees.depart - q.donnees.de);
      expect(q.reponse).toBeGreaterThanOrEqual(0);
      expect(q.reponse).toBeLessThanOrEqual(12);
    }
    for (const q of m.OPERATIONS_POSEES.generer("CP", "bleue", 80, graine(2))) expect(q.reponse).toBe(q.donnees.a + q.donnees.b);
    for (const q of m.OPERATIONS_POSEES.generer("CP", "verte", 40, graine(3))) expect((q.donnees.a % 10) + (q.donnees.b % 10)).toBeLessThan(10);
    for (const q of m.SOMME_DE_FRUITS.generer("GS", "verte", 50, graine(4))) expect(q.reponse).toBe(q.donnees.a + q.donnees.b);
    expect(m.JEU_DE_L_OIE.phrases()).toContain("Le renard avance d'une case. Sur quelle case arrive-t-il ?");
  });
});

describe("cinquième série", () => {
  it("motif qui grandit et puzzle", async () => {
    const m = await import("./jeux-serie5");
    expect(m.suiteQuiGrandit(0, 12)).toEqual([0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 1]);
    expect(m.suiteQuiGrandit(1, 9)).toEqual([0, 1, 0, 1, 1, 0, 1, 1, 1]);
    for (const q of m.PUZZLES_TANGRAM.generer("GS", "bleue", 50, graine(3))) expect(q.donnees.cases[q.donnees.trou]).toBe(q.reponse);
    for (const h of m.HISTOIRES) expect(h.leurres).not.toContain(h.reponse);
  });
});

describe("pas deux fois la même question d'affilée", () => {
  it("eviterRepetitions", async () => {
    const { eviterRepetitions } = await import("../ui/JeuChoix");
    const q = (k: number) => ({ phrase: "p", reponse: k, choix: [k], donnees: null });
    const r = eviterRepetitions([q(1), q(1), q(2), q(3)]);
    for (let k = 1; k < r.length; k++) expect(r[k].reponse).not.toBe(r[k - 1].reponse);
  });
  it("dictée : aucun leurre n'est un vrai mot courant", async () => {
    const { DICTEE_DU_RENARD } = await import("./jeux-cp");
    const homophones = ["laid", "dans", "ri", "rit", "ni", "lis", "ras", "sourit", "vélos", "saluts", "chas"];
    for (const q of DICTEE_DU_RENARD.generer("CP", "orange", 80, graine(9))) for (const c of q.choix) expect(homophones).not.toContain(c);
  });
});

describe("trace la lettre", () => {
  it("progression : dans l'ordre, et pas en sens inverse", async () => {
    const { progression, ecartMax } = await import("./lettres-cursives");
    const reperes: Array<[number, number]> = Array.from({ length: 10 }, (_, k) => [k * 10, 50]);
    expect(progression(reperes, reperes, 5)).toBe(1);
    expect(progression(reperes, [...reperes].reverse(), 5)).toBeLessThan(0.2);
    expect(progression(reperes, reperes.slice(0, 5), 5)).toBe(0.5);
    expect(ecartMax(reperes, [[0, 50], [50, 80]])).toBeCloseTo(30);
  });
  it("chaque lettre a sa consigne dans la voix", async () => {
    const { LETTRES, phraseTrace } = await import("./lettres-cursives");
    const { toutesLesPhrases } = await import("../audio/phrases");
    for (const l of LETTRES) expect(toutesLesPhrases()).toContain(phraseTrace(l.lettre));
  });
});
