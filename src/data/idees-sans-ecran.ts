// Une activité sans écran proposée à l'adulte à la fin de chaque séance du mode Petits.
// Courtes, sans matériel particulier, en lien avec ce qu'on vient de jouer.
export const IDEES_SANS_ECRAN: Array<{ id: string; jeu: string; texte: string }> = [
  { id: "table", jeu: "compte-les-objets", texte: "En mettant la table, comptez ensemble les assiettes, puis les fourchettes. Y en a-t-il autant ?" },
  { id: "escalier", jeu: "compte-les-objets", texte: "Comptez les marches à voix haute en montant l'escalier, une marche par nombre." },
  { id: "doigts", jeu: "maisons-du-nombre", texte: "Montrez 5 doigts, cachez-en 2 : combien en reste-t-il ? Inversez les rôles." },
  { id: "formes", jeu: "quelle-forme", texte: "Chasse aux formes dans la maison : trouvez un rond, un carré et un triangle." },
  { id: "pate", jeu: "quelle-forme", texte: "Avec de la pâte à modeler, faites un rond, puis un boudin, puis une boule." },
  { id: "tas", jeu: "qui-en-a-le-plus", texte: "Faites deux tas de pâtes ou de boutons : lequel en a le plus ? Comptez pour vérifier." },
  { id: "chaussures", jeu: "grand-long-lourd", texte: "Rangez les chaussures de la famille de la plus petite à la plus grande." },
  { id: "collier", jeu: "collier-de-perles", texte: "Enfilez des pâtes ou des perles en alternant deux couleurs : rouge, bleu, rouge, bleu…" },
  { id: "rimes", jeu: "mots-qui-riment", texte: "Dans le bain, cherchez des mots qui finissent pareil : bateau, gâteau, chapeau…" },
  { id: "couleurs", jeu: "les-couleurs", texte: "En promenade, cherchez ensemble quelque chose de rouge, puis de bleu, puis de jaune." },
  { id: "chanson", jeu: "", texte: "Chantez une comptine à gestes, comme « Une poule sur un mur »." },
  { id: "histoire", jeu: "", texte: "Lisez une histoire, puis demandez-lui de la raconter avec ses mots." },
  { id: "dessin", jeu: "", texte: "Dessinez ensemble le renard, puis inventez où il va se promener demain." },
];

/** L'idée de fin de séance : liée à la dernière activité jouée si possible, sinon une idée générale. */
export function ideeSansEcran(dernierJeu: string | undefined, dejaProposees: string[]): (typeof IDEES_SANS_ECRAN)[number] {
  const liees = IDEES_SANS_ECRAN.filter((i) => i.jeu === dernierJeu);
  const candidates = [...liees, ...IDEES_SANS_ECRAN.filter((i) => !liees.includes(i))];
  return candidates.find((i) => !dejaProposees.slice(-5).includes(i.id)) ?? candidates[0];
}
