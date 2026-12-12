import { describe, expect, it } from "vitest";
import { ANGLAIS_COULEURS, ANGLAIS_NOMBRES, ANGLAIS_OU_EST, MOTS_ANGLAIS, NOMBRES_ANGLAIS, THEMES_PAR_CEINTURE } from "./jeux-anglais";
import { TOUS_LES_OBJETS } from "../ui/noms-objets";
import { toutesLesPhrases } from "../audio/phrases";
import { EN, sansLangue } from "../audio/voix";
import { etatInitial, placer, rythmeGlobal } from "../domain/progression";
import { PROGRAMME_CP } from "../data/programme-cp";

const graine = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);

describe("anglais", () => {
  it("chaque mot anglais a son dessin, et le renard dit le mot de la bonne réponse", () => {
    for (const [objet] of Object.values(MOTS_ANGLAIS).flat()) expect(TOUS_LES_OBJETS).toContain(objet);
    for (const q of ANGLAIS_OU_EST.generer("CP", "noire", 80, graine(1))) {
      const mot = Object.values(MOTS_ANGLAIS).flat().find(([o]) => o === q.reponse)![1];
      expect(q.phrase).toBe(`${EN}Where is the ${mot}?`);
      expect(q.affiche).toBeDefined(); // le préfixe « en| » ne s'affiche jamais
    }
  });
  it("les thèmes suivent la ceinture : des animaux seulement à la jaune", () => {
    const animaux = MOTS_ANGLAIS.animaux.map(([o]) => o);
    for (const q of ANGLAIS_OU_EST.generer("CP", "jaune", 40, graine(2))) expect(animaux).toContain(q.reponse);
    expect(THEMES_PAR_CEINTURE.noire).toHaveLength(4);
  });
  it("couleurs et nombres : la phrase dit la bonne réponse", () => {
    for (const q of ANGLAIS_COULEURS.generer("CP", "noire", 40, graine(3))) expect(q.phrase).toBe(`${EN}Show me ${q.reponse}.`);
    for (const q of ANGLAIS_NOMBRES.generer("CE1", "noire", 60, graine(4))) {
      expect(q.phrase).toBe(`${EN}Touch number ${NOMBRES_ANGLAIS[q.reponse]}.`);
      expect(q.reponse).toBeLessThanOrEqual(20);
    }
    for (const q of ANGLAIS_NOMBRES.generer("CP", "jaune", 40, graine(5))) expect(q.reponse).toBeLessThanOrEqual(5);
  });
  it("toutes les phrases anglaises sont marquées, et aucune phrase française ne l'est", () => {
    const en = toutesLesPhrases().filter((p) => p.startsWith(EN));
    expect(en.length).toBeGreaterThan(100);
    for (const p of en) expect(sansLangue(p)).not.toMatch(/[éèàùç]/);
  });
  it("après le test de départ, l'anglais reste à la ceinture blanche (ni testé, ni estimé)", () => {
    const e = placer(PROGRAMME_CP, etatInitial(PROGRAMME_CP), { lecture: "verte" }, new Set(["lecture"]), 3, "2027-01-10");
    expect(e.domaines.anglais.couleur).toBe("blanche");
    expect(e.domaines.anglais.estime).toBeUndefined();
    expect(e.domaines.calcul.estime).toBe(true);
    // Et il ne fait pas passer l'enfant « à renforcer » : seule la lecture est mesurée ici.
    expect(rythmeGlobal(PROGRAMME_CP, e, 3)).toBe("en avance"); // la lecture verte en période 3, sans pénalité pour l'anglais
  });
});
