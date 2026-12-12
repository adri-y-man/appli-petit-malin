import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { EN } from "../audio/voix";
import { melanger, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

// Anglais au cycle 2 : d'abord l'oral. Le renard parle anglais (voix anglaise,
// phrases préfixées « en| ») ; l'enfant, qui ne lit pas encore l'anglais, répond
// en touchant une image, une couleur ou un chiffre. Après une erreur, le renard
// redit le bon mot en anglais.

const tirer = <T,>(t: T[], rand: Rand) => t[Math.floor(rand() * t.length)];

/* ---------- Le vocabulaire, rangé par thèmes ---------- */

export type Theme = "animaux" | "fruits" | "choses" | "nature";
export const MOTS_ANGLAIS: Record<Theme, Array<[ObjetDessin, string]>> = {
  animaux: [["chat", "cat"], ["chien", "dog"], ["lapin", "rabbit"], ["poule", "hen"], ["canard", "duck"], ["mouton", "sheep"], ["vache", "cow"], ["souris", "mouse"], ["oiseau", "bird"], ["poisson", "fish"], ["papillon", "butterfly"], ["escargot", "snail"], ["tortue", "tortoise"], ["coccinelle", "ladybird"]],
  fruits: [["pomme", "apple"], ["banane", "banana"], ["poire", "pear"], ["fraise", "strawberry"], ["cerise", "cherry"], ["tomate", "tomato"], ["citron", "lemon"], ["carotte", "carrot"], ["ananas", "pineapple"], ["champignon", "mushroom"]],
  choses: [["ballon", "ball"], ["nounours", "teddy bear"], ["livre", "book"], ["crayon", "pencil"], ["sac", "bag"], ["chapeau", "hat"], ["cle", "key"], ["cadeau", "present"], ["tasse", "cup"], ["voiture", "car"], ["velo", "bike"], ["bateau", "boat"], ["avion", "plane"], ["maison", "house"]],
  nature: [["soleil", "sun"], ["lune", "moon"], ["etoile", "star"], ["nuage", "cloud"], ["fleur", "flower"], ["arbre", "tree"], ["feuille", "leaf"]],
};
/** Les thèmes de chaque ceinture : les animaux d'abord, puis la nourriture, les objets, la nature, tout ensemble. */
export const THEMES_PAR_CEINTURE: Record<CouleurVisee, Theme[]> = {
  jaune: ["animaux"],
  orange: ["animaux", "fruits"],
  verte: ["fruits", "choses"],
  bleue: ["choses", "nature"],
  noire: ["animaux", "fruits", "choses", "nature"],
  rouge: ["animaux", "fruits", "choses", "nature"],
};
const article = (mot: string) => (/^[aeiou]/.test(mot) ? "an" : "a");
export const phraseOuEst = (mot: string) => `${EN}Where is the ${mot}?`;
export const correctionMot = (mot: string) => `${EN}This is ${article(mot)} ${mot}.`;

export const ANGLAIS_OU_EST: JeuChoixDef<{ mot: string }, ObjetDessin> = {
  id: "anglais-ou-est",
  titre: "Where is…?",
  ecoute: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const mots = THEMES_PAR_CEINTURE[couleur].flatMap((t) => MOTS_ANGLAIS[t]);
    const res: QuestionChoix<{ mot: string }, ObjetDessin>[] = [];
    while (res.length < n) {
      const [objet, mot] = tirer(mots, rand);
      if (res.length && res[res.length - 1].reponse === objet) continue;
      // Les leurres viennent du même thème quand c'est possible : un animal parmi des animaux.
      const theme = (Object.keys(MOTS_ANGLAIS) as Theme[]).find((t) => MOTS_ANGLAIS[t].some(([o]) => o === objet))!;
      const leurres = melanger(MOTS_ANGLAIS[theme].filter(([o]) => o !== objet), rand).slice(0, 2).map(([o]) => o);
      res.push({ phrase: phraseOuEst(mot), affiche: "Écoute le renard en anglais et touche le bon dessin.", reponse: objet, choix: melanger([objet, ...leurres], rand), donnees: { mot } });
    }
    return res;
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <svg viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuObjet(x) }} />,
  libelle: (x) => Object.values(MOTS_ANGLAIS).flat().find(([o]) => o === x)?.[1] ?? x,
  correction: (q) => correctionMot(q.donnees.mot),
  phrases: () => Object.values(MOTS_ANGLAIS).flat().flatMap(([, mot]) => [phraseOuEst(mot), correctionMot(mot)]),
};

/* ---------- Les couleurs en anglais ---------- */

export const COULEURS_ANGLAIS: Array<[string, string]> = [
  ["red", "#e0453a"], ["blue", "#3f7fe0"], ["yellow", "#f6c343"], ["green", "#2f9e6e"], ["orange", "#e8743b"],
  ["pink", "#f2a6c8"], ["purple", "#8a63d2"], ["black", "#1f2a3c"], ["white", "#ffffff"], ["brown", "#8a5a34"],
];
const couleursDe = (c: CouleurVisee) => (c === "jaune" ? COULEURS_ANGLAIS.slice(0, 4) : c === "orange" ? COULEURS_ANGLAIS.slice(0, 6) : COULEURS_ANGLAIS);
export const phraseCouleur = (nom: string) => `${EN}Show me ${nom}.`;
export const correctionCouleur = (nom: string) => `${EN}This is ${nom}.`;

export const ANGLAIS_COULEURS: JeuChoixDef<null, string> = {
  id: "anglais-couleurs",
  titre: "Les couleurs en anglais",
  ecoute: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const liste = couleursDe(couleur);
    const res: QuestionChoix<null, string>[] = [];
    while (res.length < n) {
      const [nom] = tirer(liste, rand);
      if (res.length && res[res.length - 1].reponse === nom) continue;
      const autres = melanger(liste.filter(([x]) => x !== nom), rand).slice(0, 2).map(([x]) => x);
      res.push({ phrase: phraseCouleur(nom), affiche: "Écoute le renard en anglais et touche la bonne couleur.", reponse: nom, choix: melanger([nom, ...autres], rand), donnees: null });
    }
    return res;
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => {
    const hex = COULEURS_ANGLAIS.find(([n]) => n === x)?.[1] ?? "#ccc";
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 8 C46 8 56 18 55 30 C54 40 58 46 52 52 C44 60 30 58 22 56 C12 53 6 44 8 32 C10 18 20 8 32 8 Z" fill={hex} stroke="#1f2a3c" stroke-width="2" />
        <ellipse cx="24" cy="22" rx="5" ry="3" fill="#fff" opacity={x === "white" ? 0 : 0.35} />
      </svg>
    );
  },
  libelle: (x) => x,
  correction: (q) => correctionCouleur(q.reponse),
  phrases: () => COULEURS_ANGLAIS.flatMap(([nom]) => [phraseCouleur(nom), correctionCouleur(nom)]),
};

/* ---------- Les nombres en anglais ---------- */

export const NOMBRES_ANGLAIS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
export const phraseNombre = (n: number) => `${EN}Touch number ${NOMBRES_ANGLAIS[n]}.`;
export const correctionNombre = (n: number) => `${EN}This is ${NOMBRES_ANGLAIS[n]}.`;
/** Jusqu'à 5, puis 10 ; au CE1, jusqu'à 20 en fin d'année. */
const maxNombre = (classe: string, c: CouleurVisee) => (c === "jaune" ? 5 : c === "orange" || c === "verte" ? 10 : classe === "CE1" ? 20 : 12);

export const ANGLAIS_NOMBRES: JeuChoixDef<null, number> = {
  id: "anglais-nombres",
  titre: "Les nombres en anglais",
  ecoute: true,
  generer: (classe, couleur, n, rand: Rand = Math.random) => {
    const max = maxNombre(classe, couleur);
    const res: QuestionChoix<null, number>[] = [];
    while (res.length < n) {
      const v = 1 + Math.floor(rand() * max);
      if (res.length && res[res.length - 1].reponse === v) continue;
      // Pièges : thirteen et thirty se ressemblent… ici, les nombres voisins et les « -teen » face aux dizaines.
      const pieges = [v + 1, v - 1, v > 12 ? v - 10 : v + 10].filter((x) => x >= 1 && x <= Math.max(max, 12) && x !== v);
      const autres = melanger([...new Set(pieges)], rand).slice(0, 2);
      while (autres.length < 2) {
        const x = 1 + Math.floor(rand() * max);
        if (x !== v && !autres.includes(x)) autres.push(x);
      }
      res.push({ phrase: phraseNombre(v), affiche: "Écoute le nombre en anglais et touche-le.", reponse: v, choix: melanger([v, ...autres], rand), donnees: null });
    }
    return res;
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  correction: (q) => correctionNombre(q.reponse),
  phrases: () => NOMBRES_ANGLAIS.slice(1).flatMap((_, k) => [phraseNombre(k + 1), correctionNombre(k + 1)]),
};
