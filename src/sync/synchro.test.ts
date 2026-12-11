import { describe, expect, it } from "vitest";
import { fusionner, fusionDomaine } from "./fusion";
import { serveurEnMemoire, synchroniser } from "./synchro";
import { enregistrerEssai, etatInitial, resultatEpreuve } from "../domain/progression";
import { PROGRAMME_CP } from "../data/programme-cp";
import type { Donnees } from "../storage/stockage";

const foyer = (): Donnees => ({ version: 1, profils: [{ id: "lea", prenom: "Léa", classe: "CP", avatar: "renard" }], progression: { lea: { ...etatInitial(PROGRAMME_CP), depuis: 1, place: true } } });
const copie = <T,>(x: T): T => structuredClone(x);

describe("fusion des données de deux appareils", () => {
  it("garde la ceinture la plus haute et réunit les ceintures obtenues", () => {
    const a = { couleur: "jaune" as const, essais: [], obtenues: [{ couleur: "jaune" as const, jour: "2026-10-01" }] };
    const b = { couleur: "orange" as const, essais: [], obtenues: [{ couleur: "jaune" as const, jour: "2026-10-03" }, { couleur: "orange" as const, jour: "2026-11-02" }] };
    const f = fusionDomaine(a, b);
    expect(f.couleur).toBe("orange");
    expect(f.obtenues).toEqual([{ couleur: "jaune", jour: "2026-10-01" }, { couleur: "orange", jour: "2026-11-02" }]);
  });

  it("garde l'abonnement de cet appareil, sans prendre celui de l'autre", () => {
    const abo = { formule: "annuel" as const, depuis: 1, expire: 2 };
    const avec = { ...foyer(), abonnement: abo };
    expect(fusionner(avec, foyer()).abonnement).toEqual(abo);
    expect(fusionner(foyer(), avec).abonnement).toBeUndefined();
  });

  it("réunit les essais des deux téléphones sans doublon", () => {
    const base = foyer();
    let a = copie(base);
    let b = copie(base);
    a.progression.lea = enregistrerEssai(enregistrerEssai(a.progression.lea, "calcul", true, "2026-12-10"), "calcul", true, "2026-12-10");
    b.progression.lea = enregistrerEssai(b.progression.lea, "calcul", false, "2026-12-11");
    const f = fusionner(a, b);
    expect(f.progression.lea.domaines.calcul.essais).toHaveLength(3);
    expect(fusionner(f, a).progression.lea.domaines.calcul.essais).toHaveLength(3); // idempotente
  });

  it("donne le même résultat dans les deux sens", () => {
    const a = copie(foyer());
    const b = copie(foyer());
    a.progression.lea = enregistrerEssai(a.progression.lea, "lecture", true, "2026-12-09");
    b.progression.lea = resultatEpreuve(PROGRAMME_CP, b.progression.lea, "calcul", 0, "2026-12-11").etat;
    b.profils[0] = { ...b.profils[0], prenom: "Léana", modifieLe: 5 };
    const ab = fusionner(a, b);
    const ba = fusionner(b, a);
    expect({ ...ab, profilActif: undefined }).toEqual({ ...ba, profilActif: undefined });
    expect(ab.profils[0].prenom).toBe("Léana");
  });

  it("propage une suppression, et un changement de classe l'emporte", () => {
    const a = copie(foyer());
    const b = copie(foyer());
    const sansLea = { ...a, profils: [], progression: {}, supprimes: { lea: 10 } };
    expect(fusionner(sansLea, b).profils).toHaveLength(0);
    const nouvelle = { ...copie(foyer()), progression: { lea: { ...etatInitial(PROGRAMME_CP), depuis: 99 } } };
    b.progression.lea.domaines.calcul.couleur = "verte";
    expect(fusionner(b, nouvelle).progression.lea.domaines.calcul.couleur).toBe("blanche");
  });
});

describe("synchronisation avec le serveur du foyer", () => {
  it("deux parents qui jouent sur deux téléphones finissent avec les mêmes données", async () => {
    const serveur = serveurEnMemoire();
    let papa = copie(foyer());
    let maman = copie(foyer());
    papa = await synchroniser(papa, serveur, "f1");
    maman = await synchroniser(maman, serveur, "f1");
    papa.progression.lea = enregistrerEssai(papa.progression.lea, "lecture", true, "2026-12-11");
    maman.progression.lea = enregistrerEssai(maman.progression.lea, "calcul", true, "2026-12-11");
    maman.profils.push({ id: "tom", prenom: "Tom", classe: "GS", avatar: "renard" });
    papa = await synchroniser(papa, serveur, "f1");
    maman = await synchroniser(maman, serveur, "f1");
    papa = await synchroniser(papa, serveur, "f1");
    expect(papa.profils.map((p) => p.prenom).sort()).toEqual(["Léa", "Tom"]);
    expect({ ...papa, profilActif: undefined }).toEqual({ ...maman, profilActif: undefined });
    expect(papa.progression.lea.domaines.lecture.essais).toHaveLength(1);
    expect(papa.progression.lea.domaines.calcul.essais).toHaveLength(1);
  });

  it("recommence quand un autre téléphone a écrit entre la lecture et l'écriture", async () => {
    const serveur = serveurEnMemoire();
    await synchroniser(copie(foyer()), serveur, "f1");
    const lire = serveur.lire.bind(serveur);
    let premiere = true;
    serveur.lire = async (id) => {
      const d = await lire(id);
      if (premiere) {
        premiere = false;
        const autre = copie(foyer());
        autre.profils.push({ id: "zoe", prenom: "Zoé", classe: "GS", avatar: "renard" });
        await serveur.ecrire(id, autre, d!.version); // l'autre parent écrit au même moment
      }
      return d;
    };
    const res = await synchroniser(copie(foyer()), serveur, "f1");
    expect(res.profils.map((p) => p.prenom).sort()).toEqual(["Léa", "Zoé"]);
  });
});
