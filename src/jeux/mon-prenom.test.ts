import { describe, expect, it } from "vitest";
import { MON_PRENOM } from "./mon-prenom";

const graine = (g: number) => () => ((g = (g * 16807) % 2147483647) / 2147483647);
const sansAccent = (l: string) => l.normalize("NFD").replace(/[̀-ͯ]/g, "");

describe("Mon prénom", () => {
  for (const prenom of ["Léa", "Inès", "Marie-Lou", "Al", "Élise"]) {
    it(`PS : ${prenom} est parmi trois prénoms qui commencent autrement`, () => {
      for (const q of MON_PRENOM.generer("PS", "jaune", 30, graine(3), { prenom })) {
        const p = prenom.toLocaleUpperCase("fr");
        expect(q.choix.filter((c) => c === p)).toHaveLength(1);
        expect(new Set(q.choix).size).toBe(3);
        q.choix.filter((c) => c !== p).forEach((c) => expect(sansAccent(c[0])).not.toBe(sansAccent(p[0])));
      }
    });
    it(`GS : la lettre qui manque dans ${prenom} est la bonne, jamais un tiret`, () => {
      for (const q of MON_PRENOM.generer("GS", "verte", 30, graine(5), { prenom })) {
        expect(new Set(q.choix).size).toBe(3);
        const p = prenom.toLocaleUpperCase("fr");
        if (q.donnees.sorte === "manque") expect(q.reponse).toBe(sansAccent(p[q.donnees.trou!]));
        else expect(q.reponse).toBe(sansAccent(p[0]));
        expect(q.reponse).toMatch(/^[A-Z]$/);
      }
    });
  }
  it("la voix ne dit jamais le prénom", () => {
    for (const q of MON_PRENOM.generer("MS", "orange", 20, graine(7), { prenom: "Nour" })) expect(q.phrase).not.toMatch(/nour/i);
  });
});
