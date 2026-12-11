import type { ObjetDessin } from "./objets-svg";

// Les pages de l'album d'autocollants du mode Petits : tous les dessins de l'appli, par thème.
export const PAGES_ALBUM: Array<{ titre: string; ids: ObjetDessin[] }> = [
  { titre: "Les animaux", ids: ["chat", "chien", "lapin", "poule", "canard", "mouton", "vache", "souris", "escargot", "oiseau", "poisson", "coccinelle", "papillon", "tortue", "lama", "rat", "mule"] },
  { titre: "Les fruits et les légumes", ids: ["pomme", "fraise", "banane", "poire", "cerise", "tomate", "citron", "ananas", "carotte", "champignon", "epi"] },
  { titre: "À la maison", ids: ["nounours", "ballon", "livre", "crayon", "chapeau", "cle", "cadeau", "sac", "tasse", "pile", "pull", "piano", "marmite", "rape", "tapis", "tutu", "maison", "niche", "mur"] },
  { titre: "En promenade", ids: ["moto", "velo", "voiture", "bateau", "avion", "tipi", "lasso", "ruche", "fleur", "tulipe", "arbre", "feuille"] },
  { titre: "Dans le ciel", ids: ["soleil", "lune", "etoile", "nuage"] },
  // Pas de momie : elle pourrait faire peur aux plus petits (choix du 11 décembre).
  { titre: "Les amis du renard", ids: ["fee", "pirate", "mamie", "papi"] },
];

/** L'ordre des autocollants à gagner : une page après l'autre en alternance, pour varier dès le début. */
export const ORDRE_AUTOCOLLANTS: ObjetDessin[] = (() => {
  const res: ObjetDessin[] = [];
  const max = Math.max(...PAGES_ALBUM.map((p) => p.ids.length));
  for (let k = 0; k < max; k++) for (const p of PAGES_ALBUM) if (p.ids[k]) res.push(p.ids[k]);
  return res;
})();
