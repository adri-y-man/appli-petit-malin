import { estDomaineDecouverte } from "../data/matieres";
import { describe, expect, it } from "vitest";
import { PROGRAMME_CE1 } from "../data/programme-ce1";
import { ceinturesDe } from "../domain/types";
import { MOTEURS, estJouable } from "./registre";
import { jeuDeTest } from "../ui/TestDepart";
import { CENTAINES_DIZAINES_UNITES, FRACTIONS_EN_PARTS, SYMETRIE, TABLES_DU_RENARD, avecPlusDeNeuf, leurresCentaines, plafondCentaines, tablesDe } from "./jeux-ce1-nombres";
import { DETECTIVE_DE_LA_PHRASE, LE_BON_PETIT_MOT, LE_MOT_JUSTE, LE_TYPE_DE_PHRASE, LES_VERBES_DU_RENARD, conjuguer, MOTS_PAR_NATURE, ORDRE_ALPHABETIQUE, TRI_DES_MOTS, communAlpha, type Nature } from "./jeux-ce1-langue";
import { CROCODILE } from "./jeux-comparer";
import { QUELLE_HEURE } from "./jeux-cp";
import { DROITE_GRADUEE } from "./jeux-cp2";
import { OPERATIONS_POSEES, soustractionColonnes } from "./jeux-serie4";
import { BOUTIQUE_DU_RENARD, ecrirePrix } from "./jeux-cp2";
import { PROCEDURES_CE1, serie } from "./calcul-flash";
import { PROBLEMES_DU_RENARD } from "./jeux-logique";
import { LECTURE_FLASH } from "./jeux-lecture";
import { LES_SOLIDES, MESURER_ET_PESER, RANGS_ET_SUITES, enMots } from "./jeux-ce1-mesures";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const COULEURS = ["jaune", "orange", "verte", "bleue", "noire", "rouge"] as const;
const sansAccents = (m: string) => m.normalize("NFD").replace(/[̀-ͯ]/g, "");

describe("programme du CE1", () => {
  it("4 domaines et les matières découverte ; chaque ceinture a un jeu jouable et (sauf les découvertes) un jeu pour le test de départ", () => {
    expect(PROGRAMME_CE1.domaines.map((d) => d.id)).toEqual(["lecture", "langue", "calcul", "nombres-problemes", "anglais", "sciences", "histoire-geo"]);
    for (const d of PROGRAMME_CE1.domaines)
      for (const c of ceinturesDe(d)) {
        expect(c.jeux.some(estJouable), `${d.id} ${c.couleur}`).toBe(true);
        if (estDomaineDecouverte(d.id)) expect(jeuDeTest(c)).toBeUndefined();
        else expect(jeuDeTest(c), `${d.id} ${c.couleur}`).toBeDefined();
      }
  });
  it("au plus 6 jeux par ceinture : le chemin du jour les montre tous", () => {
    for (const d of PROGRAMME_CE1.domaines) for (const c of ceinturesDe(d)) expect(c.jeux.length, `${d.id} ${c.couleur}`).toBeLessThanOrEqual(6);
  });
  it("les épreuves de calcul sont chronométrées ; la noire suit le programme (12 résultats en 3 minutes)", () => {
    const calcul = PROGRAMME_CE1.domaines.find((d) => d.id === "calcul")!;
    expect(ceinturesDe(calcul).every((c) => c.epreuve.type === "chrono")).toBe(true);
    expect(calcul.ceintures[4].epreuve).toEqual({ type: "chrono", secondes: 180, seuil: 12 });
  });
  it("les repères officiels du BO sont marqués", () => {
    const officiels = PROGRAMME_CE1.domaines.flatMap((d) => ceinturesDe(d)).flatMap((c) => c.objectifs.filter((o) => o.officiel).map((o) => o.texte));
    expect(officiels).toContain("Lire 70 mots par minute (fin d'année)");
    expect(officiels).toContain("Nombres jusqu'à 1 000 (au plus tard en période 2)");
    expect(officiels).toContain("Soustraction posée (au plus tard en période 3)");
  });
});

describe("nombres du CE1", () => {
  it("centaines, dizaines, unités : le dessin correspond au nombre, dans le plafond", () => {
    for (const c of COULEURS)
      for (const q of CENTAINES_DIZAINES_UNITES.generer("CE1", c, 80, graine(3))) {
        expect(q.donnees.centaines * 100 + q.donnees.dizaines * 10 + q.donnees.unites).toBe(q.reponse);
        expect(q.reponse).toBeLessThanOrEqual(plafondCentaines(c));
      }
  });
  it("centaines : le piège du zéro oublié (305 → 35) et des chiffres inversés", () => {
    const l = new Set<number>();
    for (let s = 1; s < 30; s++) leurresCentaines(305, graine(s)).forEach((x) => l.add(x));
    expect(l.has(35)).toBe(true);
    expect(l.has(350)).toBe(true);
  });
  it("tables du renard : rangées × jetons, avec les tables de la ceinture", () => {
    for (const c of COULEURS)
      for (const q of TABLES_DU_RENARD.generer("CE1", c, 60, graine(5))) {
        expect(q.donnees.rangees * q.donnees.parRangee).toBe(q.reponse);
        const t = tablesDe(c);
        expect(t.includes(q.donnees.rangees) || t.includes(q.donnees.parRangee)).toBe(true);
      }
  });
  it("fractions (programme) : dénominateurs 2 à 10, unitaires en période 2, comparaisons ensuite", () => {
    const DEN = [2, 3, 4, 5, 6, 8, 10];
    for (const c of COULEURS)
      for (const q of FRACTIONS_EN_PARTS.generer("CE1", c, 80, graine(6))) {
        for (const x of q.choix) {
          const [a, b] = x.split("/").map(Number);
          expect(a > 0 && a < b, x).toBe(true);
        }
        if (q.donnees.sorte === "lire") {
          expect(q.reponse).toBe(`${q.donnees.k}/${q.donnees.n}`);
          expect(DEN).toContain(q.donnees.n);
        }
        if (q.donnees.sorte === "reste") expect(q.reponse).toBe(`${q.donnees.n - q.donnees.k}/${q.donnees.n}`);
        if (q.donnees.sorte === "comparer") {
          const v = (f: string) => Number(f.split("/")[0]) / Number(f.split("/")[1]);
          expect(Math.max(...q.choix.map(v))).toBe(v(q.reponse));
        }
        if (c === "orange") expect(q.reponse.startsWith("1/")).toBe(true);
      }
  });
  it("symétrie : la bonne moitié est le reflet de la gauche, et la copie non retournée est proposée", () => {
    for (const q of SYMETRIE.generer("CE1", "noire", 60, graine(7))) {
      const g = q.donnees.gauche;
      const reflet = Array.from({ length: 5 }, (_, l) => g.slice(l * 3, l * 3 + 3).split("").reverse().join("")).join("");
      expect(q.reponse).toBe(reflet);
      expect(q.choix).toContain(g);
      expect(q.reponse.split("1").length).toBe(g.split("1").length);
    }
  });
  it("crocodile au CE1 : nombres à trois chiffres, signe juste, les trois cas", () => {
    const qs = CROCODILE.generer("CE1", "verte", 300, graine(8));
    for (const q of qs) {
      expect(q.donnees.a).toBeGreaterThanOrEqual(100);
      expect(q.donnees.b).toBeLessThanOrEqual(999);
      expect(q.reponse).toBe(q.donnees.a < q.donnees.b ? "<" : q.donnees.a > q.donnees.b ? ">" : "=");
    }
    expect(new Set(qs.map((q) => q.reponse)).size).toBe(3);
  });
  it("droite graduée au CE1 : de 0 à 1 000, sur les centaines (ou les cinquantaines en rouge)", () => {
    for (const q of DROITE_GRADUEE.generer("CE1", "noire", 50, graine(9))) {
      expect(q.donnees.max).toBe(1000);
      expect(q.reponse % 100).toBe(0);
    }
    for (const q of DROITE_GRADUEE.generer("CE1", "rouge", 50, graine(9))) expect(q.reponse % 50).toBe(0);
    for (const q of DROITE_GRADUEE.generer("CP", "noire", 50, graine(9))) expect(q.donnees.max).toBe(100);
  });
  it("l'heure au CE1 : demi-heures puis quarts d'heure, sans réponse en double", () => {
    const vertes = QUELLE_HEURE.generer("CE1", "verte", 100, graine(10));
    expect(vertes.some((q) => q.donnees.minutes === 30)).toBe(true);
    expect(vertes.every((q) => [0, 30].includes(q.donnees.minutes ?? 0))).toBe(true);
    const noires = QUELLE_HEURE.generer("CE1", "noire", 200, graine(10));
    expect(new Set(noires.map((q) => q.donnees.minutes)).size).toBe(4);
    for (const q of noires) {
      const h = q.donnees.heure + (q.donnees.apresMidi ? 12 : 0);
      expect(q.reponse).toBe(q.donnees.minutes ? `${h} h ${q.donnees.minutes}` : `${h} h`);
    }
    // L'après-midi (programme : 14 h 15) ; le piège est l'heure du matin.
    const apresMidi = noires.filter((q) => q.donnees.apresMidi);
    expect(apresMidi.length).toBeGreaterThan(20);
    for (const q of apresMidi) expect(q.choix).toContain(q.donnees.minutes ? `${q.donnees.heure} h ${q.donnees.minutes}` : `${q.donnees.heure} h`);
    expect(QUELLE_HEURE.generer("CP", "noire", 50, graine(10)).every((q) => !q.donnees.minutes)).toBe(true);
  });
  it("opérations posées au CE1 : additions dès le début, soustraction à partir de la période 3", () => {
    expect(soustractionColonnes(72, 35)).toBe(43);
    for (const couleur of COULEURS)
      for (const q of OPERATIONS_POSEES.generer("CE1", couleur, 40, graine(11))) {
        const { a, b, c, op } = q.donnees;
        expect(q.reponse).toBe(op === "−" ? a - b : a + b + (c ?? 0));
        expect(q.reponse).toBeLessThanOrEqual(999);
        if (couleur === "jaune" || couleur === "orange") expect(op).toBe("+");
      }
    expect(OPERATIONS_POSEES.generer("CE1", "verte", 40, graine(11)).some((q) => q.donnees.op === "−")).toBe(true);
  });
  it("boutique au CE1 : centimes en période 2, virgule ensuite (2,05 € et 2,50 €)", () => {
    expect(ecrirePrix(205, true)).toBe("2,05\u00a0€");
    expect(ecrirePrix(250, true)).toBe("2,50\u00a0€");
    for (const q of BOUTIQUE_DU_RENARD.generer("CE1", "orange", 40, graine(20))) {
      const total = q.donnees.argent.reduce((x, y) => x + y, 0);
      expect(q.reponse).toBe(`${total}\u00a0c`);
      expect(total).toBeLessThan(100);
    }
    for (const q of BOUTIQUE_DU_RENARD.generer("CE1", "noire", 40, graine(20))) expect(q.reponse).toBe(ecrirePrix(q.donnees.argent.reduce((x, y) => x + y, 0), true));
  });
  it("centaines : la collection défaite (17 unités, 8 dizaines…) garde la même valeur", () => {
    for (let s = 1; s < 50; s++) {
      const d = avecPlusDeNeuf(347, graine(s));
      if (d) expect(d.centaines * 100 + d.dizaines * 10 + d.unites).toBe(347);
    }
    const qs = CENTAINES_DIZAINES_UNITES.generer("CE1", "noire", 80, graine(21));
    expect(qs.some((q) => q.donnees.dizaines > 9 || q.donnees.unites > 9)).toBe(true);
  });
  it("calcul mental du CE1 : jamais au-delà de 1 000", () => {
    for (const c of COULEURS) for (const q of serie(c, 80, graine(22), undefined, "CE1")) expect(q.reponse).toBeLessThanOrEqual(1000);
    expect(PROCEDURES_CE1.noire).toContain("produit-11-19");
  });
  it("problèmes au CE1 : partages exacts, deux étapes, nombres jusqu'à 1 000", () => {
    for (const c of COULEURS)
      for (const q of PROBLEMES_DU_RENARD.generer("CE1", c, 30, graine(12))) {
        const n = (q.phrase.match(/\d+/g) ?? []).map(Number);
        if (q.donnees.sorte === "partage") expect(n[0]).toBe(n[1] * q.reponse);
        if (q.donnees.sorte === "etapes") expect(q.reponse).toBe(n[0] + n[1] - n[2]);
        if (q.donnees.sorte === "partie") expect(q.reponse).toBe(n[0] - n[1]);
        if (q.donnees.sorte === "initial") expect(q.reponse).toBe(n[0] + n[1]);
        if (q.donnees.sorte === "ecart") expect(q.reponse).toBe(n[1] - n[0]);
        if (q.donnees.sorte === "parts") expect(q.reponse * n[1]).toBe(n[0]);
        expect(q.reponse).toBeGreaterThanOrEqual(0);
        expect(q.reponse).toBeLessThanOrEqual(999);
      }
  });
});

describe("langue du CE1", () => {
  it("ordre alphabétique : la réponse vient bien en premier, avec les lettres communes de la ceinture", () => {
    for (const c of COULEURS)
      for (const q of ORDRE_ALPHABETIQUE.generer("CE1", c, 40, graine(13))) {
        const tries = [...q.choix].sort((a, b) => (sansAccents(a) < sansAccents(b) ? -1 : 1));
        expect(q.reponse).toBe(tries[0]);
        const k = communAlpha(c);
        const debuts = new Set(q.choix.map((m) => sansAccents(m).slice(0, k)));
        expect(debuts.size).toBe(1);
        expect(new Set(q.choix.map((m) => sansAccents(m)[k])).size).toBe(3);
      }
  });
  it("tri des mots : un seul mot de la nature demandée", () => {
    for (const q of TRI_DES_MOTS.generer("CE1", "noire", 80, graine(14))) {
      const nature = q.donnees.nature as Nature;
      expect(MOTS_PAR_NATURE[nature]).toContain(q.reponse);
      expect(q.choix.filter((x) => MOTS_PAR_NATURE[nature].includes(x))).toHaveLength(1);
    }
  });
  it("détective : la réponse est bien dans la phrase", () => {
    for (const q of DETECTIVE_DE_LA_PHRASE.generer("CE1", "bleue", 60, graine(15))) {
      expect(q.donnees.texte).toContain(q.reponse);
      for (const x of q.choix) expect(q.donnees.texte).toContain(x);
    }
  });
  it("le bon petit mot : deux choix, ceux de la paire", () => {
    for (const q of LE_BON_PETIT_MOT.generer("CE1", "noire", 60, graine(16))) {
      expect(q.choix).toHaveLength(2);
      expect(q.choix).toContain(q.reponse);
    }
  });
  it("les verbes du renard : être, avoir et -er aux quatre temps du programme", () => {
    expect(conjuguer("chanter", "imparfait")[5]).toBe("chantaient");
    expect(conjuguer("jouer", "futur")[3]).toBe("jouerons");
    expect(conjuguer("aimer", "passe")[0]).toBe("ai aimé");
    expect(conjuguer("etre", "passe")[2]).toBe("a été");
    for (const c of COULEURS)
      for (const q of LES_VERBES_DU_RENARD.generer("CE1", c, 60, graine(17))) {
        expect(new Set(q.choix).size).toBe(3);
        if (q.donnees.elision) expect(q.reponse).toMatch(/^[aeiouyéèêh]/);
        // Jamais l'imparfait et le passé composé ensemble : les deux pourraient convenir.
        if (c === "rouge") {
          const tous = (t: "imparfait" | "passe") => new Set(["etre", "avoir", "chanter", "jouer", "danser", "regarder", "aimer", "parler", "dessiner"].flatMap((v) => conjuguer(v, t)));
          const imparfaits = tous("imparfait"),
            passes = tous("passe");
          expect(q.choix.some((x) => imparfaits.has(x)) && q.choix.some((x) => passes.has(x))).toBe(false);
        }
      }
  });
  it("le type de phrase : la ponctuation va avec le type", () => {
    for (const q of LE_TYPE_DE_PHRASE.generer("CE1", "verte", 40, graine(23))) {
      if (q.donnees.texte.endsWith("?")) expect(q.reponse).toBe("interrogative");
      if (q.reponse === "déclarative") expect(q.donnees.texte.endsWith(".")).toBe(true);
    }
  });
  it("le mot juste : contraires d'abord, synonymes en ceinture bleue", () => {
    expect(LE_MOT_JUSTE.generer("CE1", "orange", 30, graine(18)).every((q) => q.donnees.sorte === "contraire")).toBe(true);
    expect(LE_MOT_JUSTE.generer("CE1", "bleue", 30, graine(18)).every((q) => q.donnees.sorte === "synonyme")).toBe(true);
  });
  it("lecture flash au CE1 : mots longs, puis phrases, affichées plus longtemps quand elles sont longues", () => {
    const orange = LECTURE_FLASH.generer("CE1", "orange", 30, graine(19));
    expect(orange.every((q) => q.reponse.length >= 5)).toBe(true);
    const noire = LECTURE_FLASH.generer("CE1", "noire", 40, graine(19));
    const phrase = noire.find((q) => q.reponse.endsWith("."))!;
    expect(phrase.flash!).toBeGreaterThan(1000);
    expect(MOTEURS["lecture-flash"]).toBeDefined();
  });
});

describe("grandeurs, solides et rangs du CE1", () => {
  const n = (x: string) => Number(x.replace(/[^\d]/g, ""));
  it("mesurer et peser : conversions justes (1 m 46 cm = 146 cm, 1 kg 300 g = 1 300 g)", () => {
    expect(enMots("20 cm")).toBe("20 centimètres");
    expect(enMots("1 kg")).toBe("1 kilo");
    for (const c of COULEURS)
      for (const q of MESURER_ET_PESER.generer("CE1", c, 60, graine(30))) {
        expect(new Set(q.choix).size).toBe(3);
        const e = q.donnees.ecrit;
        let m;
        if ((m = e.match(/^(\d) m (\d+) cm = \? cm$/))) expect(n(q.reponse)).toBe(Number(m[1]) * 100 + Number(m[2]));
        if ((m = e.match(/^(\d) kg(?: (\d+) g)? = \? g$/))) expect(n(q.reponse)).toBe(Number(m[1]) * 1000 + Number(m[2] ?? 0));
        if (q.donnees.sorte === "plusLourd") {
          const g = (x: string) => (/kg/.test(x) ? Number(x.match(/(\d+) kg/)![1]) * 1000 + Number(x.match(/kg (\d+) g/)?.[1] ?? 0) : n(x));
          expect(Math.max(...q.choix.map(g))).toBe(g(q.reponse));
        }
      }
  });
  it("les solides : objets du quotidien et nombre de faces, d'arêtes, de sommets", () => {
    const attendu: Record<string, string> = { "Combien de faces a ce cube ?": "6", "Combien de sommets a ce cube ?": "8", "Combien d'arêtes a ce cube ?": "12", "Combien de faces a cette pyramide ?": "5" };
    for (const q of LES_SOLIDES.generer("CE1", "noire", 120, graine(31))) {
      if (attendu[q.phrase]) expect(q.reponse).toBe(attendu[q.phrase]);
      if (q.phrase === "Quelle forme a une boîte de conserve ?") expect(q.reponse).toBe("cylindre");
      expect(new Set(q.choix).size).toBe(q.choix.length);
    }
  });
  it("rangs et suites : la bonne lettre de la suite, et le nombre de coureurs avant", () => {
    for (const c of ["jaune", "rouge"] as const)
      for (const q of RANGS_ET_SUITES.generer("CE1", c, 30, graine(32))) {
        if (q.donnees.motif) {
          const k = Number(q.phrase.match(/la (\d+)e lettre/)![1]);
          expect(q.reponse).toBe(q.donnees.motif[(k - 1) % q.donnees.motif.length]);
        } else expect(Number(q.reponse)).toBe(q.donnees.course!.rang - 1);
      }
  });
});
