import { describe, expect, it } from "vitest";
import { bilanDe, classeSuivante, nouvelleAnnee } from "./annee";
import { etatInitial } from "./progression";
import { PROGRAMME_GS } from "../data/programme-gs";

describe("passage à l'année suivante", () => {
  it("propose la classe suivante à partir de septembre, pas pendant l'été", () => {
    expect(nouvelleAnnee("2026-2027", new Date(2027, 5, 20))).toBe(false); // juin
    expect(nouvelleAnnee("2026-2027", new Date(2027, 7, 15))).toBe(false); // août
    expect(nouvelleAnnee("2026-2027", new Date(2027, 8, 2))).toBe(true); // septembre
    expect(nouvelleAnnee(undefined, new Date(2027, 8, 2))).toBe(false);
  });
  it("classe suivante, jusqu'au CM2", () => {
    expect(classeSuivante("MS")).toBe("GS");
    expect(classeSuivante("GS")).toBe("CP");
    expect(classeSuivante("CM2")).toBeUndefined();
  });
  it("garde les ceintures de l'année, et rien si l'enfant n'a pas joué", () => {
    const e = etatInitial(PROGRAMME_GS);
    expect(bilanDe("GS", "2026-2027", e)).toBeUndefined();
    e.domaines.nombres.couleur = "verte";
    e.activite = { "2026-10-01": 12, "2026-10-02": 5 };
    const b = bilanDe("GS", "2026-2027", e)!;
    expect(b.ceintures?.nombres).toBe("verte");
    expect(b.jours).toBe(2);
    expect(bilanDe("PS", "2026-2027", undefined, { autocollants: ["chat"], seances: [{ id: "a", jour: "2026-10-01", activites: 3, minutes: 5 }] })?.autocollants).toBe(1);
  });
});
