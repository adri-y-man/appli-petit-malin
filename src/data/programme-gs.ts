import type { ProgrammeClasse } from "../domain/types";
import { ceintureRouge, ceintures } from "./construire";

// Grande section : objectifs « à partir de 5 ans » du programme de maternelle.
// Le programme fixe des objectifs par âge, pas par période : le découpage en
// 5 périodes est une proposition. Pas de chrono en maternelle.

export const PROGRAMME_GS: ProgrammeClasse = {
  classe: "GS",
  source: "Programme du cycle 1, Bulletin officiel n°41 du 31 octobre 2024",
  domaines: [
    {
      id: "nombres",
      nom: "Nombres",
      ceintures: ceintures([
        { objectifs: ["Compter jusqu'à 10", "Lire et écrire 1 à 6", "Comparer deux collections"], jeux: ["compte-les-objets", "qui-en-a-le-plus", "autant-que"] },
        { objectifs: ["Faire 6 de plein de façons", "Comptine jusqu'à 30", "Rang jusqu'à 10"], jeux: ["maisons-du-nombre", "train-des-animaux", "comptine-du-renard"] },
        { objectifs: ["Faire 10, les doubles", "Écrire 1 à 10", "Surcompter"], jeux: ["maisons-du-nombre", "somme-de-fruits", "sous-le-chapeau"] },
        { objectifs: ["Bande des nombres jusqu'à 10", "Avancer, reculer", "Comptine à rebours, de 2 en 2"], jeux: ["jeu-de-l-oie", "complete-la-suite"] },
        { objectifs: ["Problèmes d'ajout et de retrait", "Écart : « 3 de plus que »", "Partage avec un reste"], jeux: ["problemes-du-renard", "partage-du-gouter"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Faire 10 sans voir les objets", "Grands groupes presque égaux", "Énigmes de nombres jusqu'à 10"], jeux: ["maisons-du-nombre", "qui-en-a-le-plus", "enigmes-du-renard"] }),
    },
    {
      id: "sons-lettres",
      nom: "Sons et lettres",
      ceintures: ceintures([
        { objectifs: ["Scander et compter les syllabes", "Trouver des rimes", "Lettres du prénom"], jeux: ["tape-les-syllabes", "mots-qui-riment", "mon-prenom"] },
        { objectifs: ["Enlever, inverser une syllabe", "Nom des 26 lettres", "Capitale, script, cursive"], jeux: ["tape-les-syllabes", "majuscule-minuscule"] },
        { objectifs: ["Son des lettres (voyelles, f, l, m, s, r…)", "Son du début d'un mot", "b / d, p / q"], jeux: ["premieres-lettres", "lettres-jumelles"] },
        { objectifs: ["Trouver un son : début, milieu, fin", "Mots proches (poisson / poison)", "Tracer en cursive"], jeux: ["son-cache", "trace-la-lettre"] },
        { objectifs: ["Écrire des mots simples", "Fusionner des syllabes", "Comprendre une histoire"], jeux: ["reforme-le-mot", "lettre-manquante", "histoires-du-renard"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Compter les syllabes des mots longs", "Trouver l'intrus qui ne rime pas", "Encoder un mot de deux syllabes"], jeux: ["tape-les-syllabes", "mots-qui-riment"] }),
    },
    {
      id: "formes-motifs",
      nom: "Formes et motifs",
      ceintures: ceintures([
        { objectifs: ["Carré, rectangle, triangle, disque", "Les reconnaître tournés"], jeux: ["quelle-forme", "trouve-l-intrus"] },
        { objectifs: ["Continuer un collier (AB, AAB)", "Décrire cube, boule, pyramide"], jeux: ["collier-de-perles", "quelle-forme"] },
        { objectifs: ["Ranger 5 longueurs", "Comparer sans mettre côte à côte"], jeux: ["grand-long-lourd"] },
        { objectifs: ["Refaire un modèle de 8 pièces", "Ranger 3 masses"], jeux: ["puzzles-tangram", "grand-long-lourd"] },
        { objectifs: ["Motifs qui grandissent (ABAABB…)", "Inventer un motif"], jeux: ["collier-de-perles", "repete-avec-moi"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Distinguer un rectangle presque carré", "Formes très tournées", "Algorithmes à trois éléments (ABC)"], jeux: ["quelle-forme", "collier-de-perles"] }),
    },
  ],
};
