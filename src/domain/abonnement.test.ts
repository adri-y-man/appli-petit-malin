import { describe, expect, it } from "vitest";
import { JOURS_ESSAI, SEANCES_DECOUVERTE, ceintureAccessible, enEssai, estActif, seanceAccessible, type Abonnement } from "./abonnement";
import { boutiqueDemo } from "../boutique/boutique";
import { COULEURS } from "./types";

const JOUR = 864e5;
const t0 = Date.UTC(2026, 11, 1);
const essai: Abonnement = { formule: "annuel", depuis: t0, expire: t0 + JOURS_ESSAI * JOUR };

describe("abonnement", () => {
  it("est actif jusqu'à sa date de fin, pas après", () => {
    expect(estActif(undefined, t0)).toBe(false);
    expect(estActif(essai, t0 + JOUR)).toBe(true);
    expect(estActif(essai, essai.expire)).toBe(false);
  });

  it("reconnaît l'essai gratuit, puis la période payée", () => {
    expect(enEssai(essai, t0 + 3 * JOUR)).toBe(true);
    const renouvele = { ...essai, expire: t0 + 372 * JOUR };
    expect(enEssai(renouvele, t0 + 10 * JOUR)).toBe(false);
    expect(estActif(renouvele, t0 + 10 * JOUR)).toBe(true);
  });

  it("reste actif jusqu'à la fin de la période après une annulation", () => {
    const annule = { ...essai, annule: true };
    expect(estActif(annule, t0 + 6 * JOUR)).toBe(true);
    expect(estActif(annule, t0 + 8 * JOUR)).toBe(false);
  });

  it("ouvre toujours la ceinture jaune, les autres seulement avec la formule", () => {
    expect(ceintureAccessible("jaune", undefined, t0)).toBe(true);
    expect(ceintureAccessible(undefined, undefined, t0)).toBe(true);
    for (const c of [...COULEURS.filter((c) => c !== "blanche" && c !== "jaune"), "rouge" as const]) {
      expect(ceintureAccessible(c, undefined, t0)).toBe(false);
      expect(ceintureAccessible(c, essai, t0 + JOUR)).toBe(true);
      expect(ceintureAccessible(c, essai, t0 + 30 * JOUR)).toBe(false);
    }
  });

  it("offre les premières séances aux petits", () => {
    for (let n = 0; n < SEANCES_DECOUVERTE; n++) expect(seanceAccessible(n, undefined, t0)).toBe(true);
    expect(seanceAccessible(SEANCES_DECOUVERTE, undefined, t0)).toBe(false);
    expect(seanceAccessible(40, essai, t0 + JOUR)).toBe(true);
  });
});

describe("boutique de démonstration", () => {
  it("démarre un essai de 7 jours sans paiement, que l'on peut restaurer", async () => {
    const b = boutiqueDemo(() => t0);
    expect(b.nature).toBe("demo");
    expect(await b.restaurer()).toBeNull();
    const a = await b.acheter("mensuel");
    expect(a).toEqual({ formule: "mensuel", depuis: t0, expire: t0 + JOURS_ESSAI * JOUR });
    expect(await b.restaurer()).toEqual(a);
  });
});
