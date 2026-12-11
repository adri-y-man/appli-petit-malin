import { dire } from "../audio/voix";
import { CONSONNES_P1, VOYELLES_P1 } from "./lecture";
import { entre, melanger, troisChoix, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

function BoutonEcoute({ phrase }: { phrase: string }) {
  return (
    <button class="grande-ecoute" onClick={() => dire(phrase)} aria-label="Réécouter">
      <svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
  );
}

/* ---------- Tape les syllabes (GS, sons et lettres) ---------- */
// Le renard dit un mot ; l'enfant compte les syllabes qu'il entend.
// Uniquement des mots sans « e » muet final, pour que le compte à l'oral ne
// dépende pas de l'accent (« lu-ne » ou « lune »).

export const MOTS_SYLLABES: Record<1 | 2 | 3 | 4, string[]> = {
  1: ["chat", "pain", "lit", "loup", "bus", "nez", "main", "train", "sac", "four"],
  2: ["lapin", "vélo", "bateau", "ballon", "gâteau", "mouton", "jardin", "maison", "chapeau", "cadeau", "renard"],
  3: ["éléphant", "ananas", "kangourou", "pyjama", "chocolat", "domino", "escargot", "papillon", "toboggan"],
  4: ["caméléon", "télévision", "alligator", "ordinateur"],
};

export const phraseSyllabes = (mot: string) => `Combien de syllabes dans le mot : ${mot} ?`;

export const TAPE_LES_SYLLABES: JeuChoixDef<{ mot: string }, number> = {
  id: "tape-les-syllabes",
  titre: "Tape les syllabes",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    // Ceinture jaune : mots de 1 à 3 syllabes ; ensuite jusqu'à 4.
    const max = couleur === "jaune" ? 3 : 4;
    const min = couleur === "rouge" ? 3 : 1; // rouge : seulement les mots longs
    const res: QuestionChoix<{ mot: string }, number>[] = [];
    while (res.length < n) {
      const k = entre(rand, min, max) as 1 | 2 | 3 | 4;
      const liste = MOTS_SYLLABES[k];
      const mot = liste[Math.floor(rand() * liste.length)];
      if (res.some((q) => q.donnees.mot === mot)) continue;
      res.push({ phrase: phraseSyllabes(mot), affiche: "Écoute le mot et compte les syllabes.", reponse: k, choix: troisChoix(k, 1, 4, rand), donnees: { mot } });
    }
    return res;
  },
  dessin: (q) => <BoutonEcoute phrase={q.phrase} />,
  correction: (q) => `Presque ! ${q.donnees.mot} : ${q.reponse} syllabe${q.reponse > 1 ? "s" : ""}.`,
  phrases: () => {
    const tous = Object.entries(MOTS_SYLLABES).flatMap(([k, mots]) => mots.map((m) => [m, Number(k)] as const));
    return [...tous.map(([m]) => phraseSyllabes(m)), ...tous.map(([m, k]) => `Presque ! ${m} : ${k} syllabe${k > 1 ? "s" : ""}.`)];
  },
};

/* ---------- Compose le mot (CP, écriture) ---------- */

const PROCHES: Record<string, string[]> = { m: ["n"], n: ["m"], p: ["t"], t: ["p", "f"], f: ["t", "s"], s: ["ch", "f"], ch: ["s"], l: ["r"], r: ["l"] };

/**
 * Leurres d'une syllabe écrite, avec les seuls sons de la période 1 : on change
 * la consonne (de préférence par une consonne qui se confond) ou la voyelle.
 */
export function leurresSyllabeEcrite(s: string, rand: Rand): string[] {
  const c = ["ch", ...CONSONNES_P1].find((x) => s.startsWith(x)) ?? "";
  const reste = s.slice(c.length);
  const v = VOYELLES_P1.concat("e").find((x) => reste.startsWith(x)) ?? "";
  const fin = reste.slice(v.length);
  const parConsonne = c ? [...(PROCHES[c] ?? []), ...melanger(CONSONNES_P1.filter((x) => x !== c), rand)].map((x) => x + reste) : [];
  // « rée » → « rie », « rue » (et pas « rae ») : un e final ne suit que é, i ou u.
  const voyelles = fin === "e" ? ["é", "i", "u"] : VOYELLES_P1;
  const parVoyelle = melanger(voyelles.filter((x) => x !== v), rand).map((x) => c + x + fin);
  const res: string[] = [];
  for (const x of [parConsonne[0], parVoyelle[0], ...parConsonne.slice(1), ...parVoyelle.slice(1)]) if (x && x !== s && !res.includes(x)) res.push(x);
  return res.slice(0, 2);
}
// Le renard dit un mot ; il manque une syllabe à l'écrit : l'enfant choisit
// celle qui complète le mot (encodage). Mots des sons de la période 1.

export const MOTS_DECOUPES: string[][] = [
  ["a", "mi"], ["la", "ma"], ["mo", "to"], ["ma", "ri"], ["ta", "pis"], ["ra", "me"], ["lu", "ne"], ["po", "li"], ["sa", "lut"], ["pu", "rée"],
  ["fu", "mé"], ["mu", "le"], ["to", "ma", "te"], ["pa", "pa"], ["si", "rop"], ["li", "me"], ["pi", "le"], ["ni", "che"], ["é", "té"], ["é", "pi"],
  ["a", "ni", "mal"], ["pa", "ra", "chu", "te"], ["sa", "la", "mi"], ["tu", "li", "pe"], ["a", "na", "nas"], ["mi", "mo", "sa"], ["pi", "ra", "te"], ["fa", "ri", "ne"],
];

export const phraseMot = (mot: string) => `Écoute : ${mot}. Trouve le morceau qui manque.`;

interface Trou {
  syllabes: string[];
  manque: number;
}

export const COMPOSE_LE_MOT: JeuChoixDef<Trou, string> = {
  id: "compose-le-mot",
  titre: "Compose le mot",
  texte: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) => {
    // Rouge : les mots de trois syllabes et plus.
    const tirage = melanger(_couleur === "rouge" ? MOTS_DECOUPES.filter((m) => m.length >= 3) : MOTS_DECOUPES, rand);
    const res: QuestionChoix<Trou, string>[] = [];
    for (let k = 0; res.length < n; k++) {
      const syllabes = tirage[k % tirage.length];
      const manque = Math.floor(rand() * syllabes.length);
      const s = syllabes[manque];
      const pieges = leurresSyllabeEcrite(s, rand);
      const mot = syllabes.join("");
      res.push({ phrase: phraseMot(mot), affiche: "Écoute le mot et trouve le morceau qui manque.", reponse: s, choix: melanger([s, ...pieges], rand), donnees: { syllabes, manque } });
    }
    return res;
  },
  dessin: (q) => (
    <div class="mot-flash" aria-label="Mot à compléter">
      {q.donnees.syllabes.map((s, i) => (i === q.donnees.manque ? <span key={i} class="trou-mot" /> : <span key={i}>{s}</span>))}
    </div>
  ),
  correction: (q) => `Presque ! On écrit ${q.donnees.syllabes.join("")} avec ${q.reponse}.`,
  phrases: () => MOTS_DECOUPES.flatMap((s) => [phraseMot(s.join("")), ...s.map((x) => `Presque ! On écrit ${s.join("")} avec ${x}.`)]),
};
