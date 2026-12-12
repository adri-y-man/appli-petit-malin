import { describe, expect, it } from "vitest";
import { PROGRAMME_CP } from "../data/programme-cp";
import { PROGRAMME_GS } from "../data/programme-gs";
import { PROGRAMMES } from "../data/programmes";
import { JEUX } from "../data/jeux";
import { fractionAnnee, jourLocal, positionScolaire } from "./calendrier";
import type { Couleur } from "./types";
import { programmeDe } from "../data/programmes";
import {
  avancement,
  enregistrerEssai,
  epreuvePrete,
  etatInitial,
  palierSuivant,
  palierDuTest,
  avancerTest,
  etatTestInitial,
  placer,
  prochaineCeinture,
  resultatEpreuve,
  rythmeDomaine,
  rythmeGlobal,
  phraseRythme,
  type EtatProgression,
} from "./progression";
import { questionVerrou, verifierVerrou } from "./verrou";
import { charger, CLE, donneesVides, reparer, sauver } from "../storage/stockage";

describe("programmes", () => {
  it("chaque domaine a 5 ceintures, de la jaune à la noire, une par période", () => {
    for (const p of Object.values(PROGRAMMES)) {
      for (const d of p!.domaines) {
        expect(d.ceintures.map((c) => c.couleur)).toEqual(["jaune", "orange", "verte", "bleue", "noire"]);
        expect(d.ceintures.map((c) => c.periode)).toEqual([1, 2, 3, 4, 5]);
      }
    }
  });

  it("chaque jeu cité existe dans le catalogue", () => {
    for (const p of Object.values(PROGRAMMES)) {
      for (const d of p!.domaines) for (const c of d.ceintures) for (const j of c.jeux) expect(JEUX[j], j).toBeDefined();
    }
  });

  it("GS : 3 domaines sans chrono ; CP : 4 domaines, l'anglais, les sciences et l'histoire-géo, épreuves de calcul chronométrées", () => {
    expect(PROGRAMME_GS.domaines).toHaveLength(3);
    expect(PROGRAMME_GS.domaines.flatMap((d) => d.ceintures).every((c) => c.epreuve.type === "questions")).toBe(true);
    expect(PROGRAMME_CP.domaines.map((d) => d.id)).toEqual(["lecture", "ecriture", "calcul", "nombres-problemes", "anglais", "sciences", "histoire-geo"]);
    const calcul = PROGRAMME_CP.domaines.find((d) => d.id === "calcul")!;
    expect(calcul.ceintures.every((c) => c.epreuve.type === "chrono")).toBe(true);
    // Cible officielle de fin de CP : 9 résultats en 3 minutes.
    expect(calcul.ceintures[4].epreuve).toEqual({ type: "chrono", secondes: 180, seuil: 9 });
  });

  it("les repères officiels sont distingués", () => {
    const lecture = PROGRAMME_CP.domaines.find((d) => d.id === "lecture")!;
    expect(lecture.ceintures[0].objectifs[0]).toEqual({ texte: "12 à 15 sons (fin P1)", officiel: true });
    expect(lecture.ceintures[0].objectifs[1].officiel).toBe(false);
  });
});

describe("calendrier", () => {
  it("donne la période scolaire et l'année", () => {
    expect(positionScolaire(new Date(2026, 8, 5))).toEqual({ periode: 1, vacancesEte: false, annee: "2026-2027" });
    expect(positionScolaire(new Date(2026, 11, 10)).periode).toBe(2);
    expect(positionScolaire(new Date(2027, 0, 15))).toEqual({ periode: 3, vacancesEte: false, annee: "2026-2027" });
    expect(positionScolaire(new Date(2027, 2, 10)).periode).toBe(4);
    expect(positionScolaire(new Date(2027, 5, 1)).periode).toBe(5);
    expect(positionScolaire(new Date(2027, 6, 20))).toEqual({ periode: 5, vacancesEte: true, annee: "2026-2027" });
  });

  it("écrit le jour en heure locale", () => {
    expect(jourLocal(new Date(2026, 11, 10, 23, 59))).toBe("2026-12-10");
  });
});

describe("ceintures", () => {
  const p = PROGRAMME_GS;
  const essais = (etat: EtatProgression, n: number, jour: string, reussi = true) => {
    let e = etat;
    for (let i = 0; i < n; i++) e = enregistrerEssai(e, "nombres", reussi, jour);
    return e;
  };

  it("commence à la ceinture blanche et prépare la jaune", () => {
    const e = etatInitial(p);
    expect(e.domaines.nombres.couleur).toBe("blanche");
    expect(prochaineCeinture(p, e, "nombres")?.couleur).toBe("jaune");
  });

  it("l'épreuve se débloque après 10 essais réussis à 85 % sur 2 jours", () => {
    let e = essais(etatInitial(p), 6, "2026-12-09");
    expect(epreuvePrete(e, "nombres", "2026-12-10")).toBe(false);
    e = essais(e, 4, "2026-12-10");
    expect(epreuvePrete(e, "nombres", "2026-12-10")).toBe(true);
    expect(avancement(e, "nombres", "2026-12-10")).toBe(100);
  });

  it("pas d'épreuve si tous les essais sont le même jour", () => {
    const e = essais(etatInitial(p), 12, "2026-12-10");
    expect(epreuvePrete(e, "nombres", "2026-12-10")).toBe(false);
  });

  it("pas d'épreuve sous 85 % de réussite", () => {
    let e = essais(etatInitial(p), 8, "2026-12-09");
    e = essais(e, 4, "2026-12-10", false);
    expect(epreuvePrete(e, "nombres", "2026-12-10")).toBe(false);
  });

  it("épreuve réussie : ceinture gagnée et entraînement remis à zéro", () => {
    let e = essais(essais(etatInitial(p), 5, "2026-12-09"), 5, "2026-12-10");
    const r = resultatEpreuve(p, e, "nombres", 7, "2026-12-10");
    expect(r.gagne).toBe(true);
    expect(r.couleur).toBe("jaune");
    e = r.etat;
    expect(e.domaines.nombres).toMatchObject({ couleur: "jaune", essais: [] });
    expect(e.domaines.nombres.obtenues).toHaveLength(1);
    expect(prochaineCeinture(p, e, "nombres")?.couleur).toBe("orange");
  });

  it("épreuve ratée : on réessaie le lendemain sans rien perdre", () => {
    const e0 = essais(essais(etatInitial(p), 5, "2026-12-09"), 5, "2026-12-10");
    const r = resultatEpreuve(p, e0, "nombres", 6, "2026-12-10");
    expect(r.gagne).toBe(false);
    expect(r.etat.domaines.nombres.couleur).toBe("blanche");
    expect(epreuvePrete(r.etat, "nombres", "2026-12-10")).toBe(false);
    expect(epreuvePrete(r.etat, "nombres", "2026-12-11")).toBe(true);
  });

  it("épreuve chronométrée : le seuil compte les bonnes réponses dans le temps", () => {
    const cp = PROGRAMME_CP;
    let e = etatInitial(cp);
    e = { ...e, domaines: { ...e.domaines, calcul: { couleur: "bleue", essais: [] } } };
    expect(resultatEpreuve(cp, e, "calcul", 8, "2027-06-01").gagne).toBe(false);
    expect(resultatEpreuve(cp, e, "calcul", 9, "2027-06-01").couleur).toBe("noire");
  });

  it("rythme par rapport au calendrier", () => {
    const e = etatInitial(p);
    const avec = (c: "blanche" | "jaune" | "orange") => ({ ...e, domaines: { ...e.domaines, nombres: { couleur: c, essais: [] } } });
    expect(rythmeDomaine(avec("jaune"), "nombres", 2)).toBe("dans le rythme");
    expect(rythmeDomaine(avec("orange"), "nombres", 2)).toBe("en avance");
    expect(rythmeDomaine(avec("blanche"), "nombres", 2)).toBe("à renforcer");
    expect(rythmeGlobal(p, e, 1)).toBe("dans le rythme");
    expect(phraseRythme("Léo", "à renforcer")).toBe("Léo a des points à renforcer");
    expect(e.place).toBe(false);
  });
});

describe("verrou parental", () => {
  it("pose une multiplication à deux chiffres et vérifie la réponse", () => {
    const q = questionVerrou(() => 0);
    expect(q.texte).toBe("Combien font 12 × 11 ?");
    expect(verifierVerrou(q, " 132 ")).toBe(true);
    expect(verifierVerrou(q, "131")).toBe(false);
    expect(verifierVerrou(q, "")).toBe(false);
  });
});

describe("stockage", () => {
  it("sauve et recharge, et tolère des données abîmées", () => {
    const m = new Map<string, string>();
    const s = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    const d = { ...donneesVides(), profils: [{ id: "a", prenom: "Léo", classe: "GS" as const, avatar: "renard" }] };
    expect(sauver(d, s)).toBe(true);
    expect(charger(s).profils[0].prenom).toBe("Léo");
    m.set(CLE, "{abîmé");
    expect(charger(s)).toEqual(donneesVides());
    expect(charger(undefined)).toEqual(donneesVides());
  });
});

describe("test de départ", () => {
  const cp = programmeDe("CP")!;
  const testable = (c: { jeux: string[] }) => c.jeux.includes("calcul-flash");

  it("monte ceinture par ceinture puis s'arrête au premier échec", () => {
    let valides: Record<string, Couleur> = {};
    const termines = new Set<string>();
    const p1 = palierSuivant(cp, valides, termines, testable)!;
    expect(p1).toEqual({ domaineId: "calcul", couleur: "jaune" });
    valides = { calcul: "jaune" };
    expect(palierSuivant(cp, valides, termines, testable)).toEqual({ domaineId: "calcul", couleur: "orange" });
    termines.add("calcul");
    expect(palierSuivant(cp, valides, termines, testable)).toBeUndefined();
  });

  it("place l'enfant : mesuré là où on a testé, estimé ailleurs, hors du rythme", () => {
    const e = placer(cp, etatInitial(cp), { calcul: "orange" }, new Set(["calcul"]), 3, "2026-12-10");
    expect(e.place).toBe(true);
    expect(e.domaines.calcul).toMatchObject({ couleur: "orange", essais: [], obtenues: [{ couleur: "orange", jour: "2026-12-10", parTest: true }] });
    expect(e.domaines.lecture).toMatchObject({ couleur: "orange", estime: true });
    // période 3 : la ceinture orange est attendue → dans le rythme
    expect(rythmeGlobal(cp, e, 3)).toBe("dans le rythme");
    // plus tard dans l'année, les domaines estimés (restés orange) ne comptent pas
    expect(rythmeGlobal(cp, placer(cp, etatInitial(cp), { calcul: "bleue" }, new Set(["calcul"]), 2, "2026-12-10"), 5)).toBe("dans le rythme");
  });
});

describe("fraction de l'année scolaire", () => {
  it("de septembre à juin", () => {
    expect(fractionAnnee("2026-09-01")).toBe(0);
    expect(fractionAnnee("2027-01-01")).toBeCloseTo(0.4);
    expect(fractionAnnee("2027-06-30")).toBeGreaterThan(0.99);
    expect(fractionAnnee("2027-07-14")).toBe(1);
  });
});

describe("ceinture rouge", () => {
  const cp = programmeDe("CP")!;
  it("chaque domaine de GS et de CP a une rouge avec au moins un jeu jouable", async () => {
    const { estJouable } = await import("../jeux/registre");
    for (const p of [programmeDe("GS")!, cp])
      for (const d of p.domaines) {
        expect(d.rouge?.couleur).toBe("rouge");
        expect(d.rouge!.jeux.some(estJouable)).toBe(true);
      }
  });
  it("vient après la noire, puis plus rien", () => {
    let e = etatInitial(cp);
    e = { ...e, domaines: { ...e.domaines, calcul: { couleur: "noire", essais: [] } } };
    expect(prochaineCeinture(cp, e, "calcul")?.couleur).toBe("rouge");
    const r = resultatEpreuve(cp, e, "calcul", 10, "2027-05-02");
    expect(r.couleur).toBe("rouge");
    expect(prochaineCeinture(cp, r.etat, "calcul")).toBeUndefined();
    let f = r.etat;
    for (let i = 0; i < 20; i++) f = enregistrerEssai(f, "calcul", true, i < 10 ? "2027-05-03" : "2027-05-04");
    expect(epreuvePrete(f, "calcul", "2027-05-04")).toBe(false);
  });
  it("ne compte pas dans le rythme : rouge = noire", () => {
    const base = etatInitial(cp);
    const tout = (c: "noire" | "rouge") => ({ ...base, place: true, domaines: Object.fromEntries(cp.domaines.map((d) => [d.id, { couleur: c, essais: [] }])) });
    expect(rythmeGlobal(cp, tout("rouge"), 5)).toBe(rythmeGlobal(cp, tout("noire"), 5));
  });
  it("le test de départ peut aller jusqu'à la rouge", () => {
    const toutTestable = () => true;
    expect(palierSuivant(cp, { calcul: "noire" }, new Set(), toutTestable)).toEqual({ domaineId: "lecture", couleur: "jaune" });
    const valides = Object.fromEntries(cp.domaines.map((d) => [d.id, "noire" as const]));
    expect(palierSuivant(cp, valides, new Set(), toutTestable)?.couleur).toBe("rouge");
  });
});

describe("test de départ adaptatif", () => {
  const cp = programmeDe("CP")!;
  const testable = () => true;
  const jouer = (reussite: (couleur: string) => number) => {
    let t = etatTestInitial();
    const vus: string[] = [];
    for (let k = 0; k < 100; k++) {
      const p = palierDuTest(cp, t, testable);
      if (!p) break;
      if (p.domaineId === "calcul") vus.push(p.couleur);
      t = avancerTest(cp, t, p, reussite(p.couleur), testable);
    }
    return { t, vus };
  };
  it("un sans-faute saute une ceinture sur deux", () => {
    const { t, vus } = jouer(() => 4);
    expect(vus).toEqual(["jaune", "verte", "noire", "rouge"]);
    expect(t.valides.calcul).toBe("rouge");
  });
  it("après un échec juste après un saut, on revient à la ceinture sautée", () => {
    const { t, vus } = jouer((c) => (c === "jaune" ? 4 : c === "orange" ? 3 : 1));
    expect(vus).toEqual(["jaune", "verte", "orange"]); // la verte, ratée juste avant, n'est pas repassée
    expect(t.valides.calcul).toBe("orange");
  });
  it("3 sur 4 : pas de saut", () => {
    const { vus } = jouer((c) => (c === "bleue" ? 2 : 3));
    expect(vus).toEqual(["jaune", "orange", "verte", "bleue"]);
  });
});

describe("corrections après la campagne de tests", () => {
  const cp = programmeDe("CP")!;
  it("épreuve ratée : proposée dès le lendemain, même si l'entraînement a eu lieu le même jour", () => {
    let e = etatInitial(cp);
    for (let i = 0; i < 12; i++) e = enregistrerEssai(e, "calcul", true, "2026-12-10");
    e = { ...e, domaines: { ...e.domaines, calcul: { ...e.domaines.calcul, epreuveRateeLe: "2026-12-10" } } };
    expect(epreuvePrete(e, "calcul", "2026-12-10")).toBe(false);
    expect(epreuvePrete(e, "calcul", "2026-12-11")).toBe(true);
  });
  it("toutes les ceintures gagnées : on révise la dernière", async () => {
    const { ceintureDeTravail } = await import("./progression");
    const e = { ...etatInitial(cp), domaines: Object.fromEntries(cp.domaines.map((d) => [d.id, { couleur: "rouge" as const, essais: [] }])) };
    for (const d of cp.domaines) {
      expect(prochaineCeinture(cp, e, d.id)).toBeUndefined();
      expect(ceintureDeTravail(cp, e, d.id)?.couleur).toBe("rouge");
    }
  });
  it("élision devant un prénom", async () => {
    const { de, phrasesApp } = await import("../audio/phrases-app");
    expect(de("Inès")).toBe("d'Inès");
    expect(de("Élise")).toBe("d'Élise");
    expect(de("Léo")).toBe("de Léo");
    const { toutesLesPhrases } = await import("../audio/phrases");
    for (const p of phrasesApp()) expect(toutesLesPhrases()).toContain(p);
  });
});

describe("campagne de test fonctionnel du 11 décembre", () => {
  it("rien de mesuré : « dans le rythme », pas « en avance »", () => {
    const cp = programmeDe("CP")!;
    const e = { ...etatInitial(cp), place: true, domaines: Object.fromEntries(cp.domaines.map((d) => [d.id, { couleur: "jaune" as const, essais: [], estime: true }])) };
    expect(rythmeGlobal(cp, e, 3)).toBe("dans le rythme");
  });
  it("élisions des prénoms", async () => {
    const { de } = await import("../audio/phrases-app");
    expect(de("Yanis")).toBe("de Yanis");
    expect(de("Yves")).toBe("d'Yves");
    expect(de("Œdipe")).toBe("d'Œdipe");
    expect(de("Hugo")).toBe("d'Hugo");
  });
  it("données abîmées : réparées sans planter", async () => {
    const { reparer } = await import("../storage/stockage");
    const p = { id: "a", prenom: "Lou", classe: "GS", avatar: "renard" };
    expect(reparer({ version: 1, profils: [p, null], progression: null }).profils).toHaveLength(1);
    const d = reparer({ version: 1, profils: [p], progression: { a: { domaines: { nombres: { couleur: "jaune" } } } } });
    expect(d.progression.a.domaines.nombres.essais).toEqual([]);
    expect(reparer({ version: 1, profils: [p], progression: { a: { place: true } } }).progression.a).toBeUndefined();
    expect(reparer("n'importe quoi").profils).toEqual([]);
  });
});

describe("robustesse du stockage (test fonctionnel du 11 décembre)", () => {
  it("un stockage qui refuse l'accès donne des données vides, pas une erreur", () => {
    const hostile = { getItem: () => { throw new Error("SecurityError"); } };
    expect(charger(hostile).profils).toEqual([]);
  });
  it("une couleur inconnue ou des ceintures obtenues abîmées sont écartées", () => {
    const d = reparer({
      version: 1,
      profils: [{ id: "a", prenom: "Léo", classe: "CP" }],
      progression: { a: { domaines: { lecture: { couleur: "violette", essais: [] }, calcul: { couleur: "jaune", essais: [], obtenues: "abîmé" }, ecriture: { couleur: "verte", essais: [], obtenues: [{ couleur: "jaune", jour: "2026-10-01" }, { couleur: 3 }] } } } },
    });
    const dom = d.progression.a.domaines;
    expect(dom.lecture).toBeUndefined();
    expect(dom.calcul.obtenues).toBeUndefined();
    expect(dom.ecriture.obtenues).toHaveLength(1);
  });
});
