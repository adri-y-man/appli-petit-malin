import type { CouleurVisee, Rand } from "./types";
import { melanger } from "./types";

// Matériel de lecture du CP, aligné sur l'ordre des sons de
// data/progression-sons-cp.json : un mot n'apparaît qu'une fois tous ses sons étudiés.

/** Sons de la période 1 utilisables en syllabes simples (consonne + voyelle). */
export const CONSONNES_P1 = ["l", "r", "m", "s", "f", "ch", "n", "p", "t"];
export const VOYELLES_P1 = ["a", "i", "o", "u", "é"];

/** Mots décodables, par période où le dernier de leurs sons est étudié. */
export const MOTS: Record<1 | 2 | 3 | 4, string[]> = {
  1: ["ami", "lama", "moto", "mur", "lit", "mari", "tapis", "pile", "rame", "lune", "rue", "sur", "mot", "poli", "salut", "purée", "été", "épi", "fumé", "chat", "niche", "mule", "pomme", "tomate", "papa", "sirop", "rire", "lime", "râpe", "pâte"],
  2: ["vélo", "poule", "moulin", "bonbon", "maman", "lapin", "jardin", "roi", "bébé", "cave", "domino", "cabane", "judo", "robot", "lavabo", "gare", "zéro", "mouton", "ballon", "dindon", "sapin", "matin", "voiture", "fête", "bouton", "lavande", "canard", "jupe", "boa", "vague"],
  3: ["bateau", "chapeau", "cadeau", "requin", "enfant", "jeudi", "feu", "nez", "phoque", "rose", "maison", "guitare", "girafe", "garçon", "hibou", "chaussure", "dauphin", "téléphone", "gâteau", "dentiste", "cheveu", "vendredi", "aspirateur", "chemise"],
  4: ["pain", "main", "coin", "lundi", "montagne", "champignon", "fille", "papillon", "soleil", "chien", "abeille", "taxi", "wagon", "parapluie", "écureuil", "train", "peinture", "poisson", "grenouille", "araignée"],
};

/** Petits groupes de mots pour la ceinture noire. */
export const GROUPES = ["le chat", "un lapin", "la maison", "mon vélo", "le roi", "une poule", "un bateau", "la lune", "le jardin", "un chien", "ma fille", "le soleil", "un cadeau", "la voiture", "les poissons"];

export function motsJusqua(periode: 1 | 2 | 3 | 4): string[] {
  return ([1, 2, 3, 4] as const).filter((p) => p <= periode).flatMap((p) => MOTS[p]);
}

export const SYLLABES_P1: string[] = CONSONNES_P1.flatMap((c) => VOYELLES_P1.map((v) => c + v));

/** Lettres qui se confondent à l'œil ou à l'oreille au CP. */
const CONFUSIONS: Record<string, string[]> = {
  b: ["d", "p"],
  d: ["b", "p"],
  p: ["b", "q"],
  q: ["p"],
  m: ["n"],
  n: ["m", "u"],
  u: ["n", "o"],
  a: ["o", "e"],
  o: ["a", "u"],
  e: ["a", "é"],
  é: ["e", "è"],
  i: ["l", "u"],
  l: ["i", "t"],
  t: ["f", "l"],
  f: ["t"],
  r: ["n"],
  s: ["z", "c"],
  c: ["s", "e"],
  v: ["u", "f"],
  g: ["q", "j"],
  j: ["g", "i"],
  ch: ["j", "s"],
};

/**
 * Deux leurres pour un mot : on change une lettre par une lettre qui se
 * confond, ou on inverse deux lettres voisines. Ce sont souvent des
 * non-mots, ce qui oblige à vraiment regarder chaque lettre.
 */
export function leurres(mot: string, rand: Rand): string[] {
  const candidats = new Set<string>();
  const lettres = [...mot];
  lettres.forEach((l, i) => {
    for (const r of CONFUSIONS[l] ?? []) candidats.add(lettres.slice(0, i).join("") + r + lettres.slice(i + 1).join(""));
  });
  for (let i = 0; i + 1 < lettres.length; i++) {
    if (lettres[i] === " " || lettres[i + 1] === " ") continue;
    const t = [...lettres];
    [t[i], t[i + 1]] = [t[i + 1], t[i]];
    candidats.add(t.join(""));
  }
  candidats.delete(mot);
  return melanger([...candidats], rand).slice(0, 2);
}

/** Leurres d'une syllabe : même consonne ou même voyelle. */
export function leurresSyllabe(s: string, rand: Rand): string[] {
  const c = CONSONNES_P1.find((x) => s.startsWith(x))!;
  const v = s.slice(c.length);
  const memeConsonne = melanger(VOYELLES_P1.filter((x) => x !== v), rand)[0];
  const proches = CONFUSIONS[c]?.filter((x) => CONSONNES_P1.includes(x)) ?? [];
  const autreConsonne = melanger(proches.length ? proches : CONSONNES_P1.filter((x) => x !== c), rand)[0];
  return [c + memeConsonne, autreConsonne + v];
}

/** Durée de présentation du mot en lecture flash, par ceinture. */
export const DUREE_FLASH: Record<CouleurVisee, number> = { jaune: 2500, orange: 2000, verte: 1500, bleue: 1200, noire: 1000, rouge: 800 };

export function banquePour(couleur: CouleurVisee): string[] {
  if (couleur === "jaune") return MOTS[1];
  if (couleur === "orange") return motsJusqua(2);
  if (couleur === "verte") return motsJusqua(3);
  if (couleur === "bleue") return motsJusqua(4);
  if (couleur === "noire") return [...motsJusqua(4), ...GROUPES];
  // Rouge : les mots les plus longs et les groupes de mots, plus vite.
  return [...motsJusqua(4).filter((m) => m.length >= 7), ...GROUPES];
}
