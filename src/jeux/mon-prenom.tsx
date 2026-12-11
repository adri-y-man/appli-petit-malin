import { melanger, type JeuChoixDef, type Rand } from "./types";

/* ---------- Mon prénom (PS, MS, GS) ---------- */
// Reconnaître son prénom écrit, en capitales d'imprimerie comme à l'école maternelle.
// - PS (réglage « jaune ») : trouver son prénom parmi trois, qui commencent par d'autres lettres.
// - MS (« orange ») : trouver son prénom parmi des prénoms proches (même première lettre si possible),
//   ou toucher la première lettre de son prénom.
// - GS (autres réglages) : quelle lettre manque dans son prénom ?
// La voix ne dit jamais le prénom (les phrases sont enregistrées à l'avance).

const AUTRES = ["LÉO", "INÈS", "JADE", "LOU", "NOÉ", "TOM", "EMMA", "HUGO", "ZOÉ", "ADAM", "LINA", "NINA", "SACHA", "MILA", "GABIN", "ROSE", "LÉNA", "MAÉ", "ARTHUR", "LOUISE", "PAUL", "ALICE", "JULES", "AMBRE", "NOAH", "CHLOÉ", "RAPHAËL", "MANON", "SAMY", "YASMINE", "MALO", "ÉLISE"];
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export const PHRASE_TROUVE = "Où est écrit ton prénom ? Touche-le.";
export const PHRASE_PREMIERE = "Touche la première lettre de ton prénom.";
export const PHRASE_MANQUE = "Quelle lettre manque dans ton prénom ?";
const CORRECTIONS = {
  trouve: "Presque ! Voici ton prénom.",
  premiere: "Presque ! Ton prénom commence par cette lettre.",
  manque: "Presque ! Voici la lettre qui manque.",
};

type Sorte = keyof typeof CORRECTIONS;
interface Donnees {
  sorte: Sorte;
  prenom: string;
  /** Position de la lettre cachée (sorte « manque »). */
  trou?: number;
}

const enCapitales = (p: string) => p.trim().toLocaleUpperCase("fr");
const sansAccent = (l: string) => l.normalize("NFD").replace(/[̀-ͯ]/g, "");

export const MON_PRENOM: JeuChoixDef<Donnees, string> = {
  id: "mon-prenom",
  titre: "Mon prénom",
  texte: true,
  generer: (classe, couleur, n, rand: Rand = Math.random, contexte) => {
    const prenom = enCapitales(contexte?.prenom || "Léo");
    const lettres = [...prenom].map((l, i) => ({ l, i })).filter(({ l }) => /\p{L}/u.test(l));
    const sortes: Sorte[] = classe === "PS" || couleur === "jaune" ? ["trouve"] : classe === "MS" || couleur === "orange" ? ["trouve", "premiere"] : ["manque", "premiere"];
    const autres = AUTRES.filter((a) => sansAccent(a) !== sansAccent(prenom));
    return Array.from({ length: n }, (_, k) => {
      const sorte = sortes[k % sortes.length];
      if (sorte === "trouve") {
        // PS : des prénoms qui commencent autrement ; MS : si possible la même première lettre.
        const memes = autres.filter((a) => sansAccent(a[0]) === sansAccent(prenom[0]));
        const differents = autres.filter((a) => sansAccent(a[0]) !== sansAccent(prenom[0]));
        const pool = classe === "PS" || couleur === "jaune" ? differents : [...melanger(memes, rand), ...melanger(differents, rand)];
        const leurres = (classe === "PS" || couleur === "jaune" ? melanger(pool, rand) : pool).slice(0, 2);
        return { phrase: PHRASE_TROUVE, reponse: prenom, choix: melanger([prenom, ...leurres], rand), donnees: { sorte, prenom } };
      }
      if (sorte === "premiere") {
        const p = sansAccent(prenom[0]);
        const leurres = melanger(ALPHABET.filter((l) => l !== p && !sansAccent(prenom).includes(l)), rand).slice(0, 2);
        return { phrase: PHRASE_PREMIERE, reponse: p, choix: melanger([p, ...leurres], rand), donnees: { sorte, prenom } };
      }
      const t = lettres[Math.floor(rand() * lettres.length)];
      const bonne = sansAccent(t.l);
      const leurres = melanger(ALPHABET.filter((l) => l !== bonne), rand).slice(0, 2);
      return { phrase: PHRASE_MANQUE, reponse: bonne, choix: melanger([bonne, ...leurres], rand), donnees: { sorte, prenom, trou: t.i } };
    });
  },
  dessin: (q, _cache, apres) =>
    q.donnees.sorte === "manque" ? (
      <p class="mot-flash prenom-a-trou" aria-label="Ton prénom, avec une lettre cachée">
        {[...q.donnees.prenom].map((l, i) => (i === q.donnees.trou ? <span key={i} class={`trou-lettre ${apres === "faux" ? "revele" : ""}`}>{apres === "faux" ? l : ""}</span> : <span key={i}>{l}</span>))}
      </p>
    ) : (
      <div class="consigne-seule" aria-hidden="true" />
    ),
  correction: (q) => CORRECTIONS[q.donnees.sorte],
  phrases: () => [PHRASE_TROUVE, PHRASE_PREMIERE, PHRASE_MANQUE, ...Object.values(CORRECTIONS)],
};
