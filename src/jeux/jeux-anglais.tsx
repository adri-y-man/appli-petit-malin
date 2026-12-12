import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { EN } from "../audio/voix";
import { ScenePosition } from "./jeux-histoire-geo";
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

const UNITES_EN = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const DIZAINES_EN = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** Les nombres en anglais jusqu'à 100 (CE2 : « les nombres jusqu'à 100 environ »). */
export const NOMBRES_ANGLAIS = Array.from({ length: 101 }, (_, n) => (n < 20 ? UNITES_EN[n] : n === 100 ? "one hundred" : n % 10 ? `${DIZAINES_EN[Math.floor(n / 10)]}-${UNITES_EN[n % 10]}` : DIZAINES_EN[n / 10]));
export const phraseNombre = (n: number) => `${EN}Touch number ${NOMBRES_ANGLAIS[n]}.`;
export const correctionNombre = (n: number) => `${EN}This is ${NOMBRES_ANGLAIS[n]}.`;
/** Jusqu'à 5, puis 10 ; au CE1, jusqu'à 20 en fin d'année ; au CE2, de 20 à 100. */
const maxNombre = (classe: string, c: CouleurVisee) =>
  classe === "CE2" ? (c === "jaune" || c === "orange" ? 20 : c === "verte" || c === "bleue" ? 50 : 100) : c === "jaune" ? 5 : c === "orange" || c === "verte" ? 10 : classe === "CP" ? 12 : 20;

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
      // Au-delà de 20, le piège classique : thirteen et thirty, fourteen et forty…
      const teen = v >= 13 && v <= 19 ? (v - 10) * 10 : v >= 30 && v <= 90 && v % 10 === 0 ? v / 10 + 10 : v + 10;
      const pieges = [v + 1, v - 1, v > 12 ? v - 10 : v + 10, teen].filter((x) => x >= 1 && x <= Math.max(max, 12) && x !== v);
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

/* =====================================================================
 * CE2 : l'alphabet, les jours, les émotions, où est le ballon ?
 * ===================================================================== */

const tirerA = <T,>(t: readonly T[], rand: Rand) => t[Math.floor(rand() * t.length)];
function serieA<D, R extends string | number>(n: number, faire: () => QuestionChoix<D, R>) {
  const res: QuestionChoix<D, R>[] = [];
  while (res.length < n) {
    const q = faire();
    if (res.length && res[res.length - 1].reponse === q.reponse) continue;
    res.push(q);
  }
  return res;
}

export const LETTRES = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
/** Les lettres dont le nom anglais se confond facilement (E et I, G et J, B, D, P, T, V…). */
const LETTRES_PROCHES: Record<string, string[]> = { E: ["I", "A"], I: ["E", "Y"], A: ["E", "R"], G: ["J", "Z"], J: ["G", "A"], B: ["P", "V"], P: ["B", "T"], V: ["B", "W"], D: ["T", "B"], T: ["D", "P"], M: ["N", "W"], N: ["M", "L"], Y: ["I", "W"], W: ["V", "Y"], R: ["A", "H"], H: ["A", "R"], Q: ["K", "U"], K: ["Q", "C"], C: ["S", "K"], S: ["C", "X"], U: ["Q", "W"], X: ["S", "Z"], Z: ["G", "X"], F: ["S", "L"], L: ["F", "N"], O: ["Q", "U"] };
export const phraseLettre = (l: string) => `${EN}Touch the letter ${l}.`;
export const correctionLettre = (l: string) => `${EN}This is the letter ${l}.`;
export const ANGLAIS_LETTRES: JeuChoixDef<null, string> = {
  id: "anglais-lettres",
  titre: "The alphabet",
  ecoute: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const liste = couleur === "jaune" || couleur === "orange" ? LETTRES.slice(0, 13) : LETTRES;
    return serieA<null, string>(n, () => {
      const l = tirerA(liste, rand);
      const pieges = melanger(LETTRES_PROCHES[l], rand);
      return { phrase: phraseLettre(l), affiche: "Écoute la lettre en anglais et touche-la.", reponse: l, choix: melanger([l, ...pieges.slice(0, 2)], rand), donnees: null };
    });
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <span class="mot-choix">{x}</span>,
  correction: (q) => correctionLettre(q.reponse),
  phrases: () => LETTRES.flatMap((l) => [phraseLettre(l), correctionLettre(l)]),
};

export const JOURS_ANGLAIS: Array<[string, string]> = [
  ["Monday", "lundi"],
  ["Tuesday", "mardi"],
  ["Wednesday", "mercredi"],
  ["Thursday", "jeudi"],
  ["Friday", "vendredi"],
  ["Saturday", "samedi"],
  ["Sunday", "dimanche"],
];
export const phraseJour = (j: string) => `${EN}Today is ${j}.`;
export const correctionJour = (j: string) => `${EN}${j}!`;
export const ANGLAIS_JOURS: JeuChoixDef<{ jour: string }, string> = {
  id: "anglais-jours",
  titre: "The days of the week",
  ecoute: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    serieA<{ jour: string }, string>(n, () => {
      const k = Math.floor(rand() * 7);
      const [jour, fr] = JOURS_ANGLAIS[k];
      // Pièges : les jours voisins (Tuesday et Thursday se ressemblent).
      const voisins = [JOURS_ANGLAIS[(k + 1) % 7][1], JOURS_ANGLAIS[(k + 6) % 7][1], ...(jour === "Tuesday" ? ["jeudi"] : jour === "Thursday" ? ["mardi"] : [])];
      return { phrase: phraseJour(jour), affiche: "Quel jour sommes-nous ? Écoute le renard en anglais.", reponse: fr, choix: melanger([fr, ...melanger([...new Set(voisins)], rand).slice(0, 2)], rand), donnees: { jour } };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <span class="mot-choix">{x}</span>,
  correction: (q) => correctionJour(q.donnees.jour),
  phrases: () => JOURS_ANGLAIS.flatMap(([j]) => [phraseJour(j), correctionJour(j)]),
};

export type Emotion = "happy" | "sad" | "angry" | "surprised" | "scared" | "tired";
const EMOTIONS: Emotion[] = ["happy", "sad", "angry", "surprised", "scared", "tired"];
/** Un visage rond qui montre une émotion. */
export function Visage({ e }: { e: Emotion }) {
  const T2 = { stroke: "#1f2a3c", "stroke-width": 2.4, "stroke-linecap": "round" as const, "stroke-linejoin": "round" as const, fill: "none" };
  const yeux =
    e === "tired" ? (
      <path d="M22 30c3 3 7 3 10 0M36 30c3 3 7 3 10 0" {...T2} />
    ) : (
      <>
        <circle cx="25" cy="28" r={e === "surprised" || e === "scared" ? 4.6 : 3.4} fill="#1f2a3c" />
        <circle cx="43" cy="28" r={e === "surprised" || e === "scared" ? 4.6 : 3.4} fill="#1f2a3c" />
      </>
    );
  const sourcils = { angry: "M18 20l10 4M50 20l-10 4", sad: "M19 23l9-3M49 23l-9-3", surprised: "M19 18c3-3 8-3 11 0M38 18c3-3 8-3 11 0", scared: "M19 19l9-2M49 19l-9-2", happy: "", tired: "" }[e];
  const bouche = {
    happy: <path d="M22 42c6 9 18 9 24 0" {...T2} />,
    sad: <path d="M23 49c6-7 16-7 22 0" {...T2} />,
    angry: <path d="M24 47h20" {...T2} />,
    surprised: <ellipse cx="34" cy="46" rx="5" ry="7" fill="#1f2a3c" />,
    scared: <path d="M22 46c3-3 5 3 8 0s5 3 8 0 5 3 8 0" {...T2} />,
    tired: <path d="M27 46c4 2 10 2 14 0" {...T2} />,
  }[e];
  return (
    <svg class="objet" viewBox="0 0 68 64" aria-hidden="true">
      <circle cx="34" cy="34" r="27" fill={e === "angry" ? "#f29a8a" : e === "sad" ? "#bfe1f7" : e === "scared" ? "#e0e8f0" : "#f6d36b"} stroke="#1f2a3c" stroke-width="2" />
      {sourcils && <path d={sourcils} {...T2} />}
      {yeux}
      {bouche}
      {e === "sad" && <path d="M44 33c-2 4-2 6 0 7 2-1 2-3 0-7z" fill="#4a8be8" />}
      {e === "tired" && <text x="52" y="16" font-size="12" font-weight="800" fill="#1f2a3c">z z</text>}
    </svg>
  );
}
export const phraseEmotion = (e: Emotion) => `${EN}I feel ${e}.`;
export const correctionEmotion = (e: Emotion) => `${EN}Look: ${e}!`;
export const ANGLAIS_EMOTIONS: JeuChoixDef<null, string> = {
  id: "anglais-emotions",
  titre: "How do you feel?",
  ecoute: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const liste = couleur === "jaune" || couleur === "orange" || couleur === "verte" ? EMOTIONS.slice(0, 4) : EMOTIONS;
    return serieA<null, string>(n, () => {
      const e = tirerA(liste, rand);
      return { phrase: phraseEmotion(e), affiche: "Écoute le renard en anglais et touche le bon visage.", reponse: e, choix: melanger([e, ...melanger(liste.filter((x) => x !== e), rand).slice(0, 2)], rand), donnees: null };
    });
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <Visage e={x as Emotion} />,
  libelle: (x) => x,
  correction: (q) => correctionEmotion(q.reponse as Emotion),
  phrases: () => EMOTIONS.flatMap((e) => [phraseEmotion(e), correctionEmotion(e)]),
};

type Prep = "dessous" | "derriere" | "devant" | "dessus";
const PREPOSITIONS: Record<Prep, string> = { dessous: "under", derriere: "behind", devant: "in front of", dessus: "above" };
const PREPS_PROCHES: Array<[Prep, Prep]> = [["dessous", "devant"], ["dessus", "derriere"]];
export const phrasePreposition = (p: Prep) => `${EN}The ball is ${PREPOSITIONS[p]} the table.`;
export const correctionPreposition = (p: Prep) => `${EN}Look: the ball is ${PREPOSITIONS[p]} the table.`;
export const ANGLAIS_OU_BALLON: JeuChoixDef<null, string> = {
  id: "anglais-ou-ballon",
  titre: "Where is the ball?",
  ecoute: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    serieA<null, string>(n, () => {
      const p = tirerA(Object.keys(PREPOSITIONS) as Prep[], rand);
      const proche = (a: Prep, b: Prep) => PREPS_PROCHES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
      const autres = (Object.keys(PREPOSITIONS) as Prep[]).filter((x) => x !== p && !proche(x, p));
      return { phrase: phrasePreposition(p), affiche: "Écoute le renard en anglais et touche le bon dessin.", reponse: p, choix: melanger([p, ...autres], rand), donnees: null };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <ScenePosition p={x as Prep} />,
  libelle: (x) => PREPOSITIONS[x as Prep],
  correction: (q) => correctionPreposition(q.reponse as Prep),
  phrases: () => (Object.keys(PREPOSITIONS) as Prep[]).flatMap((p) => [phrasePreposition(p), correctionPreposition(p)]),
};
