import type { ObjetDessin } from "./objets-svg";

// Ce que l'on dit de chaque dessin, pour les jeux de sons et de mots :
// - nom : avec son article (« la pomme », « l'étoile ») ;
// - debut : le premier son entendu (pas la première lettre) : « k » pour carotte et crayon ;
// - rime : le son de la fin, noté simplement (« on », « o », « i », « ot »…) ;
// - dites : le mot découpé en syllabes orales, écrit pour être prononcé par la voix
//   (des points de suspension marquent les pauses). Absent pour les mots d'une syllabe.
// Un oubli ici casse la compilation : chaque dessin doit être décrit.

export interface InfoObjet {
  nom: string;
  debut: string;
  rime: string;
  dites?: string;
  animal?: boolean;
}

export const INFOS: Record<ObjetDessin, InfoObjet> = {
  pomme: { nom: "la pomme", debut: "p", rime: "om", dites: "po… me" },
  ballon: { nom: "le ballon", debut: "b", rime: "on", dites: "ba… lon" },
  poisson: { nom: "le poisson", debut: "p", rime: "on", dites: "poi… son", animal: true },
  etoile: { nom: "l'étoile", debut: "é", rime: "oil", dites: "é… toile" },
  fraise: { nom: "la fraise", debut: "f", rime: "èz", dites: "frè… ze" },
  carotte: { nom: "la carotte", debut: "k", rime: "ot", dites: "ka… ro… te" },
  coccinelle: { nom: "la coccinelle", debut: "k", rime: "èl", dites: "ko… ksi… nè… le", animal: true },
  papillon: { nom: "le papillon", debut: "p", rime: "on", dites: "pa… pi… yon", animal: true },
  champignon: { nom: "le champignon", debut: "ch", rime: "on", dites: "chan… pi… gnon" },
  nounours: { nom: "le nounours", debut: "n", rime: "ours", dites: "nou… nourse" },
  chat: { nom: "le chat", debut: "ch", rime: "a", animal: true },
  chien: { nom: "le chien", debut: "ch", rime: "in", animal: true },
  lapin: { nom: "le lapin", debut: "l", rime: "in", dites: "la… pin", animal: true },
  poule: { nom: "la poule", debut: "p", rime: "oul", animal: true },
  canard: { nom: "le canard", debut: "k", rime: "ar", dites: "ka… nar", animal: true },
  mouton: { nom: "le mouton", debut: "m", rime: "on", dites: "mou… ton", animal: true },
  vache: { nom: "la vache", debut: "v", rime: "ach", animal: true },
  souris: { nom: "la souris", debut: "s", rime: "i", dites: "sou… ri", animal: true },
  escargot: { nom: "l'escargot", debut: "è", rime: "o", dites: "ès… kar… go", animal: true },
  oiseau: { nom: "l'oiseau", debut: "oi", rime: "o", dites: "oi… zo", animal: true },
  banane: { nom: "la banane", debut: "b", rime: "an", dites: "ba… na… ne" },
  poire: { nom: "la poire", debut: "p", rime: "oir" },
  cerise: { nom: "la cerise", debut: "s", rime: "iz", dites: "se… ri… ze" },
  tomate: { nom: "la tomate", debut: "t", rime: "at", dites: "to… ma… te" },
  citron: { nom: "le citron", debut: "s", rime: "on", dites: "si… tron" },
  moto: { nom: "la moto", debut: "m", rime: "o", dites: "mo… to" },
  velo: { nom: "le vélo", debut: "v", rime: "o", dites: "vé… lo" },
  voiture: { nom: "la voiture", debut: "v", rime: "ur", dites: "voi… tu… re" },
  bateau: { nom: "le bateau", debut: "b", rime: "o", dites: "ba… to" },
  avion: { nom: "l'avion", debut: "a", rime: "on", dites: "a… vi… on" },
  maison: { nom: "la maison", debut: "m", rime: "on", dites: "mè… zon" },
  livre: { nom: "le livre", debut: "l", rime: "ivr" },
  crayon: { nom: "le crayon", debut: "k", rime: "on", dites: "krè… yon" },
  chapeau: { nom: "le chapeau", debut: "ch", rime: "o", dites: "cha… po" },
  cle: { nom: "la clé", debut: "k", rime: "é" },
  cadeau: { nom: "le cadeau", debut: "k", rime: "o", dites: "ka… do" },
  sac: { nom: "le sac", debut: "s", rime: "ak" },
  lune: { nom: "la lune", debut: "l", rime: "un" },
  soleil: { nom: "le soleil", debut: "s", rime: "eil", dites: "so… leil" },
  nuage: { nom: "le nuage", debut: "n", rime: "aj", dites: "nu… a… je" },
  fleur: { nom: "la fleur", debut: "f", rime: "eur" },
  arbre: { nom: "l'arbre", debut: "a", rime: "arbr" },
  feuille: { nom: "la feuille", debut: "f", rime: "euil" },
  tortue: { nom: "la tortue", debut: "t", rime: "u", dites: "tor… tu", animal: true },
  ruche: { nom: "la ruche", debut: "r", rime: "uch" },
  tulipe: { nom: "la tulipe", debut: "t", rime: "ip", dites: "tu… li… pe" },
  ananas: { nom: "l'ananas", debut: "a", rime: "a", dites: "a… na… nas" },
  piano: { nom: "le piano", debut: "p", rime: "o", dites: "pi… a… no" },
  lama: { nom: "le lama", debut: "l", rime: "a", dites: "la… ma", animal: true },
  niche: { nom: "la niche", debut: "n", rime: "ich" },
  pirate: { nom: "le pirate", debut: "p", rime: "at", dites: "pi… ra… te" },
  mur: { nom: "le mur", debut: "m", rime: "ur" },
  tipi: { nom: "le tipi", debut: "t", rime: "i", dites: "ti… pi" },
  fee: { nom: "la fée", debut: "f", rime: "é" },
  tasse: { nom: "la tasse", debut: "t", rime: "as" },
  pile: { nom: "la pile", debut: "p", rime: "il" },
  pull: { nom: "le pull", debut: "p", rime: "ul" },
  momie: { nom: "la momie", debut: "m", rime: "i", dites: "mo… mi" },
  mamie: { nom: "la mamie", debut: "m", rime: "i", dites: "ma… mi" },
  papi: { nom: "le papi", debut: "p", rime: "i", dites: "pa… pi" },
  marmite: { nom: "la marmite", debut: "m", rime: "it", dites: "mar… mi… te" },
  epi: { nom: "l'épi", debut: "é", rime: "i", dites: "é… pi" },
  rape: { nom: "la râpe", debut: "r", rime: "ap" },
  tutu: { nom: "le tutu", debut: "t", rime: "u", dites: "tu… tu" },
  lasso: { nom: "le lasso", debut: "l", rime: "o", dites: "la… so" },
  tapis: { nom: "le tapis", debut: "t", rime: "i", dites: "ta… pi" },
  rat: { nom: "le rat", debut: "r", rime: "a", animal: true },
  mule: { nom: "la mule", debut: "m", rime: "ul", animal: true },
};

export const TOUS_LES_OBJETS = Object.keys(INFOS) as ObjetDessin[];
export const nomObjet = (o: ObjetDessin) => INFOS[o].nom;
/** « La pomme », avec une majuscule, pour commencer une phrase. */
export const NomObjet = (o: ObjetDessin) => INFOS[o].nom[0].toUpperCase() + INFOS[o].nom.slice(1);
/** Le nombre de syllabes orales (1 quand le mot n'est pas découpé). */
export const nbSyllabes = (o: ObjetDessin) => (INFOS[o].dites ? INFOS[o].dites!.split("…").length : 1);

/** Des dessins qu'un enfant peut confondre en petit : jamais proposés ensemble comme réponses. */
const SOSIES: Array<[ObjetDessin, ObjetDessin]> = [
  ["rat", "souris"],
  ["mule", "lama"],
];
export const sontSosies = (a: unknown, b: unknown) => SOSIES.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
export const choixSansSosies = (choix: unknown[]) => choix.every((a, i) => choix.every((b, j) => i === j || !sontSosies(a, b)));
