// Catalogue des jeux. « disponible: false » : prévu dans la feuille de route,
// pas encore construit (affiché « bientôt » dans l'appli).

export interface JeuDef {
  id: string;
  nom: string;
  disponible: boolean;
}

const liste: JeuDef[] = [
  // Repris et adaptés de Petit Malin
  { id: "compte-les-objets", nom: "Compte les objets", disponible: true },
  { id: "calculs-2-termes", nom: "Calculs à 2 termes", disponible: true },
  { id: "premieres-equations", nom: "Mes premières équations", disponible: true },
  { id: "somme-de-fruits", nom: "Somme de fruits", disponible: true },
  { id: "complete-la-suite", nom: "Complète la suite", disponible: true },
  { id: "quelle-forme", nom: "Quelle forme ?", disponible: true },
  { id: "trouve-l-intrus", nom: "Trouve l'intrus", disponible: true },
  { id: "repete-avec-moi", nom: "Répète avec moi", disponible: true },
  { id: "mots-qui-riment", nom: "Les mots qui riment", disponible: true },
  { id: "majuscule-minuscule", nom: "Majuscule ou minuscule ?", disponible: true },
  { id: "premieres-lettres", nom: "Les premières lettres", disponible: true },
  { id: "trace-la-lettre", nom: "Trace la lettre", disponible: true },
  { id: "reforme-le-mot", nom: "Reforme le mot", disponible: true },
  { id: "lettre-manquante", nom: "La lettre manquante", disponible: true },
  { id: "premieres-lectures", nom: "Mes premières lectures", disponible: true },
  { id: "les-couleurs", nom: "Les couleurs", disponible: true },
  { id: "autant-que", nom: "Autant que", disponible: true },
  { id: "jeu-des-syllabes", nom: "Le jeu des syllabes", disponible: true },
  { id: "trouve-le-bon-son", nom: "Trouve le bon son", disponible: true },
  { id: "compose-le-mot", nom: "Compose le mot", disponible: true },
  { id: "trouve-le-bon-article", nom: "Trouve le bon article", disponible: true },
  // Nouveaux jeux
  { id: "calcul-flash", nom: "Calcul flash", disponible: true },
  { id: "defi-chrono", nom: "Défi chrono", disponible: true },
  { id: "lecture-flash", nom: "Lecture flash", disponible: true },
  { id: "problemes-du-renard", nom: "Les problèmes du renard", disponible: true },
  { id: "enigmes-du-renard", nom: "Les énigmes du renard", disponible: true },
  { id: "maisons-du-nombre", nom: "Les maisons du nombre", disponible: true },
  { id: "dizaines-et-unites", nom: "Dizaines et unités", disponible: true },
  { id: "son-cache", nom: "Le son caché", disponible: true },
  { id: "tape-les-syllabes", nom: "Tape les syllabes", disponible: true },
  { id: "dictee-du-renard", nom: "La dictée du renard", disponible: true },
  { id: "lis-et-comprends", nom: "Lis et comprends", disponible: true },
  { id: "jeu-de-l-oie", nom: "Le jeu de l'oie du renard", disponible: true },
  { id: "boutique-du-renard", nom: "La boutique du renard", disponible: true },
  { id: "quelle-heure", nom: "Quelle heure est-il ?", disponible: true },
  { id: "operations-posees", nom: "Les opérations posées", disponible: true },
  { id: "conjugue", nom: "Conjugue avec le renard", disponible: true },
  { id: "remets-la-phrase", nom: "Remets la phrase en ordre", disponible: true },
  { id: "histoires-du-renard", nom: "Les histoires du renard", disponible: true },
  { id: "qui-en-a-le-plus", nom: "Qui en a le plus ?", disponible: true },
  { id: "train-des-animaux", nom: "Le train des animaux", disponible: true },
  { id: "comptine-du-renard", nom: "La comptine du renard", disponible: true },
  { id: "sous-le-chapeau", nom: "Sous le chapeau", disponible: true },
  { id: "partage-du-gouter", nom: "Le partage du goûter", disponible: true },
  { id: "mon-prenom", nom: "Mon prénom", disponible: true },
  { id: "lettres-jumelles", nom: "Les lettres jumelles", disponible: true },
  { id: "collier-de-perles", nom: "Le collier de perles", disponible: true },
  { id: "grand-long-lourd", nom: "Grand, long, lourd", disponible: true },
  { id: "puzzles-tangram", nom: "Puzzles et tangram", disponible: true },
  { id: "crocodile", nom: "Le crocodile < > =", disponible: true },
  { id: "droite-graduee", nom: "La droite graduée", disponible: true },
  { id: "regle-du-renard", nom: "La règle du renard", disponible: true },
  { id: "dictee-de-nombres", nom: "La dictée de nombres", disponible: true },
  { id: "diagramme-du-renard", nom: "Le diagramme du renard", disponible: true },
  { id: "accorde", nom: "Accorde !", disponible: true },
];

export const JEUX: Record<string, JeuDef> = Object.fromEntries(liste.map((j) => [j.id, j]));
