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
  { id: "calculs-2-termes", nom: "Calculs à 2 termes", disponible: false },
  { id: "premieres-equations", nom: "Mes premières équations", disponible: false },
  { id: "somme-de-fruits", nom: "Somme de fruits", disponible: false },
  { id: "complete-la-suite", nom: "Complète la suite", disponible: false },
  { id: "quelle-forme", nom: "Quelle forme ?", disponible: true },
  { id: "trouve-l-intrus", nom: "Trouve l'intrus", disponible: false },
  { id: "repete-avec-moi", nom: "Répète avec moi", disponible: false },
  { id: "mots-qui-riment", nom: "Les mots qui riment", disponible: false },
  { id: "majuscule-minuscule", nom: "Majuscule ou minuscule ?", disponible: false },
  { id: "premieres-lettres", nom: "Les premières lettres", disponible: false },
  { id: "trace-la-lettre", nom: "Trace la lettre", disponible: false },
  { id: "reforme-le-mot", nom: "Reforme le mot", disponible: false },
  { id: "lettre-manquante", nom: "La lettre manquante", disponible: false },
  { id: "premieres-lectures", nom: "Mes premières lectures", disponible: false },
  { id: "jeu-des-syllabes", nom: "Le jeu des syllabes", disponible: true },
  { id: "trouve-le-bon-son", nom: "Trouve le bon son", disponible: false },
  { id: "compose-le-mot", nom: "Compose le mot", disponible: true },
  { id: "trouve-le-bon-article", nom: "Trouve le bon article", disponible: false },
  // Nouveaux jeux
  { id: "calcul-flash", nom: "Calcul flash", disponible: true },
  { id: "defi-chrono", nom: "Défi chrono", disponible: true },
  { id: "lecture-flash", nom: "Lecture flash", disponible: true },
  { id: "problemes-du-renard", nom: "Les problèmes du renard", disponible: false },
  { id: "enigmes-du-renard", nom: "Les énigmes du renard", disponible: false },
  { id: "maisons-du-nombre", nom: "Les maisons du nombre", disponible: true },
  { id: "dizaines-et-unites", nom: "Dizaines et unités", disponible: true },
  { id: "son-cache", nom: "Le son caché", disponible: false },
  { id: "tape-les-syllabes", nom: "Tape les syllabes", disponible: true },
  { id: "dictee-du-renard", nom: "La dictée du renard", disponible: false },
  { id: "lis-et-comprends", nom: "Lis et comprends", disponible: false },
  { id: "jeu-de-l-oie", nom: "Le jeu de l'oie du renard", disponible: false },
  { id: "boutique-du-renard", nom: "La boutique du renard", disponible: false },
  { id: "quelle-heure", nom: "Quelle heure est-il ?", disponible: false },
  { id: "operations-posees", nom: "Les opérations posées", disponible: false },
  { id: "conjugue", nom: "Conjugue avec le renard", disponible: false },
  { id: "remets-la-phrase", nom: "Remets la phrase en ordre", disponible: false },
  { id: "histoires-du-renard", nom: "Les histoires du renard", disponible: false },
  { id: "qui-en-a-le-plus", nom: "Qui en a le plus ?", disponible: true },
  { id: "train-des-animaux", nom: "Le train des animaux", disponible: false },
  { id: "comptine-du-renard", nom: "La comptine du renard", disponible: false },
  { id: "sous-le-chapeau", nom: "Sous le chapeau", disponible: false },
  { id: "partage-du-gouter", nom: "Le partage du goûter", disponible: false },
  { id: "mon-prenom", nom: "Mon prénom", disponible: false },
  { id: "lettres-jumelles", nom: "Les lettres jumelles", disponible: false },
  { id: "collier-de-perles", nom: "Le collier de perles", disponible: false },
  { id: "grand-long-lourd", nom: "Grand, long, lourd", disponible: false },
  { id: "puzzles-tangram", nom: "Puzzles et tangram", disponible: false },
  { id: "crocodile", nom: "Le crocodile < > =", disponible: true },
  { id: "droite-graduee", nom: "La droite graduée", disponible: false },
  { id: "regle-du-renard", nom: "La règle du renard", disponible: false },
  { id: "dictee-de-nombres", nom: "La dictée de nombres", disponible: false },
  { id: "diagramme-du-renard", nom: "Le diagramme du renard", disponible: false },
  { id: "accorde", nom: "Accorde !", disponible: false },
];

export const JEUX: Record<string, JeuDef> = Object.fromEntries(liste.map((j) => [j.id, j]));
