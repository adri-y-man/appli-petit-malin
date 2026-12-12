import type { ProgrammeClasse } from "../domain/types";
import { ceintureRouge, ceintures, chrono } from "./construire";
import { domaineAnglais } from "./programme-anglais";
import { domaineSciencesCE1 } from "./programme-sciences";
import { domaineHistoireGeoCE1 } from "./programme-histoire-geo";

// CE1 : programmes de français et de mathématiques du cycle 2 (annexes 3 et 4 du
// BO n°41 du 31 octobre 2024), relus le 11 décembre 2026.
// Les objectifs marqués « ! » sont datés ou chiffrés par le programme lui-même
// (« dès la période 2 », « en fin d'année », « 12 résultats en 3 minutes ») ;
// le reste du découpage en ceintures est une proposition.

export const PROGRAMME_CE1: ProgrammeClasse = {
  classe: "CE1",
  source: "Programmes de français et de mathématiques du cycle 2, Bulletin officiel n°41 du 31 octobre 2024",
  domaines: [
    {
      id: "lecture",
      nom: "Lecture",
      ceintures: ceintures([
        { objectifs: ["Décoder toutes les correspondances, même complexes", "Comprendre un texte court lu seul"], jeux: ["lecture-flash", "lis-et-comprends"] },
        { objectifs: ["Lire des mots longs d'un coup d'œil", "Les contraires, aussi avec in- et dé- (visible, invisible)"], jeux: ["lecture-flash", "le-mot-juste"] },
        { objectifs: ["Consulter un dictionnaire : l'ordre alphabétique", "Retrouver une information dans un texte"], jeux: ["ordre-alphabetique", "lis-et-comprends"] },
        { objectifs: ["Lire des groupes de mots ensemble", "Les familles de mots et les synonymes", "Savoir qui est « il » ou « elle » dans un texte"], jeux: ["lecture-flash", "familles-de-mots", "le-mot-juste", "lis-et-comprends"] },
        { objectifs: ["!Lire 70 mots par minute (fin d'année)", "!Comprendre seul un texte d'une quinzaine de lignes (fin d'année)", "Comprendre ce qui n'est pas écrit, dans des cas simples"], jeux: ["lis-et-comprends", "lecture-flash"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Chercher dans le dictionnaire (deuxième et troisième lettres)", "Comprendre un texte documentaire"], jeux: ["ordre-alphabetique", "lis-et-comprends"] }),
    },
    {
      id: "langue",
      nom: "Langue",
      ceintures: ceintures([
        { objectifs: ["Être et avoir au présent", "Mots invariables (toujours, beaucoup, ici…)", "La phrase : majuscule et point"], jeux: ["les-verbes-du-renard", "dictee-du-renard", "remets-la-phrase"] },
        { objectifs: ["Le nom, le verbe, le déterminant, l'adjectif", "Présent des verbes en -er", "!Reconnaître les lettres dans les quatre écritures (à partir de la période 2)"], jeux: ["tri-des-mots", "les-verbes-du-renard", "majuscule-minuscule"] },
        { objectifs: ["Trouver le verbe et son sujet", "L'imparfait", "Phrase déclarative, interrogative, impérative"], jeux: ["detective-de-la-phrase", "les-verbes-du-renard", "le-type-de-phrase"] },
        { objectifs: ["Le futur", "Les accords dans le groupe du nom", "a ou à, et ou est"], jeux: ["les-verbes-du-renard", "accorde", "le-bon-petit-mot"] },
        { objectifs: ["Le passé composé", "Le nom propre et le pronom", "Le pluriel des verbes : ils chantent"], jeux: ["les-verbes-du-renard", "tri-des-mots", "dictee-du-renard"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Tous les temps de l'année, sans se tromper", "son ou sont, on ou ont"], jeux: ["les-verbes-du-renard", "le-bon-petit-mot"] }),
    },
    {
      id: "calcul",
      nom: "Calcul mental",
      ceintures: ceintures([
        { objectifs: ["Tables d'addition dans les deux sens", "Les procédures du CP", "Ajouter ou retirer des dizaines (234 + 60)"], jeux: ["calcul-flash", "calculs-2-termes", "operations-posees"], epreuve: chrono(60, 8) },
        { objectifs: ["Tables de multiplication de 2, de 5 et de 10", "Doubles et moitiés à connaitre", "Ajouter 9, 19 ou 29"], jeux: ["tables-du-renard", "calcul-flash"], epreuve: chrono(60, 6) },
        { objectifs: ["Tables de 3 et de 4", "523 − 7 : passer par la dizaine", "Ajouter ou retirer des centaines"], jeux: ["tables-du-renard", "calcul-flash", "premieres-equations"], epreuve: chrono(90, 7) },
        { objectifs: ["Tables de 6 et de 7", "Multiplier par 10", "La moitié d'un nombre pair (470)"], jeux: ["tables-du-renard", "calcul-flash", "operations-posees"], epreuve: chrono(120, 9) },
        { objectifs: ["!12 résultats en 3 minutes (fin d'année)", "!Tables d'addition : 12 égalités en 1 minute (fin d'année)", "!Tables de multiplication, doubles et moitiés : 8 égalités en 1 minute (fin d'année)", "Tables de 8 et de 9, 13 × 7"], jeux: ["defi-chrono", "tables-du-renard"], epreuve: chrono(180, 12) },
      ]),
      rouge: ceintureRouge({ objectifs: ["Toutes les tables dans les deux sens (? × 7 = 56)", "Calculs à deux chiffres plus longs"], jeux: ["calcul-flash", "premieres-equations"], epreuve: chrono(180, 13) }),
    },
    {
      id: "nombres-problemes",
      nom: "Nombres et problèmes",
      ceintures: ceintures([
        { objectifs: ["!Les centaines, dès la période 1", "Problèmes : parties d'un tout, ajouter, retirer", "Les nombres ordinaux et les rangs"], jeux: ["centaines-dizaines-unites", "problemes-du-renard", "rangs-et-suites"] },
        { objectifs: ["!Nombres jusqu'à 1 000 (au plus tard en période 2)", "!Fractions d'un tout : un demi, un tiers, un quart… (dès la période 2)", "!Les centimes d'euro (au plus tard en période 2)"], jeux: ["centaines-dizaines-unites", "fractions-en-parts", "boutique-du-renard", "crocodile"] },
        { objectifs: ["!Soustraction posée (au plus tard en période 3)", "!Écrire les prix avec une virgule (dès la période 3)", "Problèmes de groupes égaux et de partage", "Mètres et centimètres : estimer, convertir"], jeux: ["operations-posees", "boutique-du-renard", "problemes-du-renard", "mesurer-et-peser"] },
        { objectifs: ["!Comparer des fractions (dès la période 4)", "Fractions comme deux tiers, trois huitièmes", "Lire l'heure : heures et demi-heures", "Problèmes en deux étapes", "Grammes et kilogrammes", "Cube, pavé, cylindre, cône, pyramide, boule"], jeux: ["fractions-en-parts", "quelle-heure", "problemes-du-renard", "mesurer-et-peser", "les-solides"] },
        { objectifs: ["Se repérer sur une demi-droite graduée", "Compléter une figure par symétrie", "Lire l'heure : les quarts d'heure, et l'après-midi (14 h 15)", "Collections avec plus de 9 unités, dizaines ou centaines", "Faces, arêtes et sommets ; comparer des masses"], jeux: ["droite-graduee", "symetrie", "quelle-heure", "centaines-dizaines-unites", "les-solides", "mesurer-et-peser"] },
      ]),
      rouge: ceintureRouge({ objectifs: ["Comparer des nombres très proches jusqu'à 1 000", "Problèmes avec une donnée inutile", "Ce qui reste d'un tout (3/10 en bleu, le reste en rouge)", "Rangs jusqu'à 100 (la 89e lettre de ABAB…)"], jeux: ["crocodile", "problemes-du-renard", "fractions-en-parts", "rangs-et-suites"] }),
    },
    domaineAnglais("CE1"),
    domaineSciencesCE1(),
    domaineHistoireGeoCE1(),
  ],
};
