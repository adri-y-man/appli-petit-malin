import type { ProgrammeClasse } from "../domain/types";
import { ceintureRouge, ceintures, chrono } from "./construire";
import { domaineAnglais } from "./programme-anglais";
import { domaineSciencesCP } from "./programme-sciences";
import { domaineHistoireGeoCP } from "./programme-histoire-geo";

// CP : programme du cycle 2. Les objectifs marqués « ! » sont datés ou chiffrés
// par le programme lui-même ; le reste du découpage est une proposition.

export const PROGRAMME_CP: ProgrammeClasse = {
  classe: "CP",
  source: "Programmes de français et de mathématiques du cycle 2, Bulletin officiel n°41 du 31 octobre 2024",
  domaines: [
    {
      id: "lecture",
      nom: "Lecture",
      ceintures: ceintures([
        { objectifs: ["!12 à 15 sons (fin P1)", "Lire syllabes et mots courts", "Écouter une histoire et répondre"], jeux: ["premieres-lectures", "jeu-des-syllabes", "histoires-du-renard"] },
        { objectifs: ["Une vingtaine de sons (on, ou, an…)", "Mots fréquents (et, est, les…)", "Repérer les lettres muettes"], jeux: ["trouve-le-bon-son", "lecture-flash"] },
        { objectifs: ["!25 à 30 sons (mi-année)", "!15 à 30 mots par minute", "Comprendre une phrase lue seul"], jeux: ["lecture-flash", "lis-et-comprends"] },
        { objectifs: ["Sons complexes (ill, gn, oin…)", "Lire en tenant compte des points", "Comprendre un petit texte"], jeux: ["trouve-le-bon-son", "lis-et-comprends"] },
        { objectifs: ["!30 mots/min sans préparation, 50 après", "Comprendre un texte d'une dizaine de lignes"], jeux: ["lecture-flash", "lis-et-comprends"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Lire des mots longs et des groupes de mots très vite", "Lire à voix haute avec expression", "Comprendre ce qui n'est pas écrit (implicite)"], jeux: ["lecture-flash", "lis-et-comprends"] }),
    },
    {
      id: "ecriture",
      nom: "Écriture",
      ceintures: ceintures([
        { objectifs: ["Tracer les lettres en cursive", "Encoder des syllabes simples", "Écrire des mots connus"], jeux: ["trace-la-lettre", "compose-le-mot"] },
        { objectifs: ["!Mots dictés avec lettres muettes (fin P2)", "La phrase : majuscule et point"], jeux: ["dictee-du-renard", "remets-la-phrase"] },
        { objectifs: ["Masculin et féminin", "Singulier et pluriel", "Mots fréquents sans erreur"], jeux: ["accorde", "trouve-le-bon-article"] },
        { objectifs: ["Être et avoir au présent", "Phrases . ? !", "Remettre une phrase en ordre"], jeux: ["conjugue", "remets-la-phrase"] },
        { objectifs: ["!Écrire sous la dictée mots et phrases", "Écrire seul une phrase courte"], jeux: ["dictee-du-renard"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Encoder des mots de trois syllabes et plus", "Accorder le pluriel dans le groupe nominal"], jeux: ["compose-le-mot", "accorde"] }),
    },
    {
      id: "calcul",
      nom: "Calcul mental",
      ceintures: ceintures([
        { objectifs: ["Compléments à 10", "+1, +2, −1, −2", "Tables d'addition jusqu'à 5 + 5"], jeux: ["maisons-du-nombre", "calcul-flash"], epreuve: chrono(60, 4) },
        { objectifs: ["!Tables d'addition avec + et = (P1-P2)", "Doubles et moitiés jusqu'à 20", "Ajouter 10"], jeux: ["calculs-2-termes", "calcul-flash"], epreuve: chrono(60, 6) },
        { objectifs: ["Tables d'addition dans les deux sens", "± 20, 30… 90", "Complément à la dizaine supérieure"], jeux: ["premieres-equations", "calcul-flash"], epreuve: chrono(60, 6) },
        { objectifs: ["47 + 8 : passer la dizaine", "Ajouter 9", "!Addition posée (P4 ou P5)"], jeux: ["calcul-flash", "operations-posees"], epreuve: chrono(180, 7) },
        { objectifs: ["!9 résultats en 3 min", "!Tables d'addition : 8 en 1 min", "!Doubles et moitiés : 8 en 1 min"], jeux: ["defi-chrono"], epreuve: chrono(180, 9) },
      ]),
      rouge: ceintureRouge({ objectifs: ["Retirer en passant la dizaine (43 − 8)", "Doubles et moitiés jusqu'à 100", "Compléments à 100 par dizaines"], jeux: ["calcul-flash"], epreuve: chrono(180, 10) }),
    },
    {
      id: "nombres-problemes",
      nom: "Nombres et problèmes",
      ceintures: ceintures([
        { objectifs: ["!Grouper par dizaines (dès P1)", "Nombres jusqu'à 30", "Problèmes : réunir, ajouter"], jeux: ["dizaines-et-unites", "problemes-du-renard"] },
        { objectifs: ["!Nombres jusqu'à 59 (au plus tard P2)", "Comparer avec < > =", "Ordinaux jusqu'au 20e"], jeux: ["dizaines-et-unites", "crocodile", "train-des-animaux"] },
        { objectifs: ["!Nombres jusqu'à 100 (au plus tard P3)", "!Monnaie (P2 ou P3)", "!Soustraire en cassant une dizaine (P3)"], jeux: ["boutique-du-renard", "droite-graduee", "problemes-du-renard"] },
        { objectifs: ["Heures entières", "Mesurer en cm avec une règle", "Problèmes en 2 étapes"], jeux: ["quelle-heure", "regle-du-renard"] },
        { objectifs: ["Problèmes « 3 fois 20 »", "!Nombres en lettres jusqu'à 50 (fin CP)", "Lire un tableau, un diagramme"], jeux: ["problemes-du-renard", "dictee-de-nombres", "diagramme-du-renard"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Plus de 9 unités : regrouper soi-même une dizaine", "Comparer des nombres très proches jusqu'à 100", "Problèmes avec une donnée inutile"], jeux: ["dizaines-et-unites", "crocodile", "problemes-du-renard"] }),
    },
    domaineAnglais("CP"),
    domaineSciencesCP(),
    domaineHistoireGeoCP(),
  ],
};
