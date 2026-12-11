import { describe, expect, it } from "vitest";
import { INFOS } from "../ui/noms-objets";
import { SON_CACHE, LETTRE_MANQUANTE } from "./jeux-gs";
import { TRAIN_DES_ANIMAUX } from "./jeux-gs2";
import { MOTS_QUI_RIMENT, REFORME_LE_MOT } from "./jeux-serie4";
import type { ObjetDessin } from "../ui/objets-svg";

const graine = (g: number) => () => ((g = (g * 16807) % 2147483647) / 2147483647);

describe("jeux de sons et de mots, élargis à tous les dessins", () => {
  it("Le son caché : un seul dessin commence par le son du modèle", () => {
    for (const q of SON_CACHE.generer("GS", "jaune", 200, graine(3))) {
      expect(new Set(q.choix).size).toBe(3);
      const debut = INFOS[q.reponse as ObjetDessin].debut;
      expect(q.choix.filter((c) => INFOS[c as ObjetDessin].debut === debut)).toHaveLength(1);
    }
  });

  it("Les mots qui riment : un seul dessin rime (ou un seul intrus en rouge)", () => {
    for (const couleur of ["jaune", "rouge"] as const)
      for (const q of MOTS_QUI_RIMENT.generer("GS", couleur, 200, graine(5))) {
        expect(new Set(q.choix).size).toBe(3);
        const rimes = q.choix.map((c) => INFOS[c as ObjetDessin].rime);
        const rep = INFOS[q.reponse as ObjetDessin].rime;
        if (couleur === "rouge") expect(rimes.filter((r) => r !== rep)).toHaveLength(2);
        else expect(rimes.filter((r) => r === rep)).toHaveLength(1);
      }
  });

  it("Reforme le mot : toujours trois mots différents, tous dits en morceaux", () => {
    for (const q of REFORME_LE_MOT.generer("GS", "jaune", 200, graine(7))) {
      expect(new Set(q.choix).size).toBe(3);
      q.choix.forEach((c) => expect(INFOS[c as ObjetDessin].dites).toBeTruthy());
    }
  });

  it("Le train des animaux : seulement des animaux", () => {
    for (const q of TRAIN_DES_ANIMAUX.generer("CP", "jaune", 50, graine(9))) q.donnees.passagers.forEach((p) => expect(INFOS[p].animal).toBe(true));
  });

  it("Lettre manquante : la bonne lettre est bien la première du mot, et les leurres en diffèrent", () => {
    for (const q of LETTRE_MANQUANTE.generer("GS", "jaune", 100, graine(11))) {
      expect(q.reponse).toBe(q.donnees.mot[0]);
      expect(new Set(q.choix).size).toBe(3);
    }
  });
});

import { MOTEURS } from "./registre";
import { choixSansSosies } from "../ui/noms-objets";
describe("dessins qui se ressemblent", () => {
  it("rat et souris, mule et lama ne sont jamais proposés ensemble", () => {
    for (const id of ["son-cache", "train-des-animaux", "mots-qui-riment", "reforme-le-mot", "premieres-lectures"]) {
      const m = MOTEURS[id];
      if (m.type !== "choix") throw new Error(id);
      for (const couleur of ["jaune", "rouge"] as const) for (const q of m.def.generer(id === "premieres-lectures" ? "CP" : "GS", couleur, 300, graine(17))) expect(choixSansSosies(q.choix)).toBe(true);
    }
  });
});
