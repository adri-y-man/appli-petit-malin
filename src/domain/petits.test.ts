import { describe, expect, it } from "vitest";
import { activitesDeLaSeance, activitesPetits, etatPetitsVide, prochainAutocollant, seancePossible, terminerSeance } from "./petits";
import { ORDRE_AUTOCOLLANTS, PAGES_ALBUM } from "../ui/album";
import { OBJETS_SVG } from "../ui/objets-svg";
import { MOTEURS } from "../jeux/registre";
import { fusionPetits } from "../sync/fusion";
import { reparer } from "../storage/stockage";

describe("mode Petits", () => {
  it("chaque activité de PS et de MS existe et se joue en quelques questions", () => {
    for (const classe of ["PS", "MS"] as const)
      for (const a of activitesPetits(classe)) {
        const m = MOTEURS[a.jeuId];
        expect(m?.type).toBe("choix");
        if (m.type === "choix") expect(m.def.generer(classe, a.couleur, a.questions)).toHaveLength(a.questions);
      }
  });

  it("une séance par jour, plus une si le parent l'autorise", () => {
    let e = etatPetitsVide();
    expect(seancePossible(e, "2026-12-11")).toBe(true);
    e = terminerSeance(e, { id: "a", jour: "2026-12-11", activites: 5, minutes: 9 });
    expect(seancePossible(e, "2026-12-11")).toBe(false);
    expect(seancePossible(e, "2026-12-12")).toBe(true);
    e = { ...e, seanceEnPlusLe: "2026-12-11" };
    expect(seancePossible(e, "2026-12-11")).toBe(true);
    e = terminerSeance(e, { id: "b", jour: "2026-12-11", activites: 5, minutes: 9 });
    expect(seancePossible(e, "2026-12-11")).toBe(false);
  });

  it("les séances reprennent la liste des jeux là où la précédente s'est arrêtée", () => {
    const e = terminerSeance(etatPetitsVide(), { id: "a", jour: "2026-12-10", activites: 5, minutes: 8 });
    const toutes = activitesPetits("MS");
    expect(activitesDeLaSeance("MS", e)[0]).toEqual(toutes[5 % toutes.length]);
  });

  it("l'album contient chaque dessin une seule fois, et donne toujours un nouvel autocollant", () => {
    const ids = PAGES_ALBUM.flatMap((p) => p.ids);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.sort()).toEqual(Object.keys(OBJETS_SVG).filter((id) => id !== "momie").sort());
    let e = etatPetitsVide();
    for (let k = 0; k < ORDRE_AUTOCOLLANTS.length; k++) {
      const a = prochainAutocollant(e, ORDRE_AUTOCOLLANTS)!;
      expect(e.autocollants).not.toContain(a);
      e = { ...e, autocollants: [...e.autocollants, a] };
    }
    expect(prochainAutocollant(e, ORDRE_AUTOCOLLANTS)).toBeUndefined();
  });

  it("deux appareils réunissent leurs autocollants et leurs séances", () => {
    const a = { autocollants: ["chat", "pomme"], seances: [{ id: "1", jour: "2026-12-10", activites: 5, minutes: 9 }] };
    const b = { autocollants: ["pomme", "lune"], seances: [{ id: "2", jour: "2026-12-11", activites: 3, minutes: 6 }] };
    const f = fusionPetits(a, b)!;
    expect(f.autocollants.sort()).toEqual(["chat", "lune", "pomme"]);
    expect(f.seances).toHaveLength(2);
    expect(fusionPetits(b, a)).toEqual(f);
  });

  it("les données du mode Petits survivent à la réparation", () => {
    const d = reparer({ version: 1, profils: [{ id: "p", prenom: "Lou", classe: "PS" }], progression: {}, petits: { p: { autocollants: ["chat", 3], seances: [{ id: "x", jour: "2026-12-11", activites: 2, minutes: 4 }, "abîmé"] } } });
    expect(d.petits?.p.autocollants).toEqual(["chat"]);
    expect(d.petits?.p.seances).toHaveLength(1);
  });
});

describe("format des séances", () => {
  it("plus court en PS (3 jeux) qu'en MS (5 jeux)", () => {
    expect(activitesDeLaSeance("PS", etatPetitsVide())).toHaveLength(3);
    expect(activitesDeLaSeance("MS", etatPetitsVide())).toHaveLength(5);
  });
  it("la momie n'est pas dans l'album", () => {
    expect(ORDRE_AUTOCOLLANTS).not.toContain("momie");
  });
});

import { AUTANT_QUE } from "../jeux/autant-que";
import { COMPTINE_DU_RENARD } from "../jeux/jeux-serie4";
describe("jeux des petits", () => {
  const g = (k: number) => () => ((k = (k * 16807) % 2147483647) / 2147483647);
  it("Autant que : jamais plus de 4 en PS, 6 en MS ; trois groupes différents", () => {
    for (const [classe, max] of [["PS", 4], ["MS", 6]] as const)
      for (const q of AUTANT_QUE.generer(classe, "jaune", 100, g(3))) {
        expect(q.reponse).toBeLessThanOrEqual(max);
        expect(new Set(q.choix).size).toBe(3);
        expect(Math.max(...q.choix)).toBeLessThanOrEqual(max + 1);
      }
  });
  it("La comptine : jusqu'à 5 en PS, 10 en MS, toujours le nombre d'après", () => {
    for (const [classe, max] of [["PS", 5], ["MS", 10]] as const)
      for (const q of COMPTINE_DU_RENARD.generer(classe, "jaune", 100, g(5))) {
        expect(q.phrase).toMatch(/après/);
        expect(Math.max(...q.choix)).toBeLessThanOrEqual(max);
        expect(Math.min(...q.choix)).toBeGreaterThanOrEqual(1);
      }
  });
});
