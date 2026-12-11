import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { INFOS, TOUS_LES_OBJETS } from "../ui/noms-objets";
import { melanger, type JeuChoixDef, type Rand } from "./types";

/* ---------- Les premières lettres (GS, sons et lettres) ---------- */
// Un dessin : par quelle lettre commence son nom ? Le programme de GS : le son des
// lettres (voyelles, f, l, m, s, r…), le son du début d'un mot, et ne pas confondre
// b / d, p / q. On ne garde que les mots dont la première lettre se lit comme le
// premier son (« fleur » oui, « cerise » non) ; les lettres sont montrées en capitale et en script.

/** Le nom des lettres, écrit pour être dit par la voix. */
const NOM_LETTRE: Record<string, string> = { a: "a", é: "é", e: "e", f: "èfe", l: "èle", m: "ème", s: "èsse", r: "èrre", v: "vé", n: "ène", t: "té", b: "bé", p: "pé", d: "dé", q: "ku", u: "u" };
/** Les leurres de chaque lettre : des lettres qui se confondent à l'œil ou à l'oreille. */
const PROCHES: Record<string, string[]> = { b: ["d", "p"], p: ["q", "b"], d: ["b", "q"], m: ["n"], n: ["m", "u"], f: ["t"], t: ["f", "l"], l: ["t"], s: ["r"], r: ["n"], v: ["f"], a: ["o"], é: ["e"] };
const SIMPLES = ["a", "é", "f", "l", "m", "s", "r", "v", "n", "t", "b", "p"];

const sansArticle = (o: ObjetDessin) => INFOS[o].nom.replace(/^(le |la |l')/, "");
const sansAccent = (l: string) => l.normalize("NFD").replace(/[̀-ͯ]/g, "");

/** Les mots retenus : premier son = première lettre. */
export const MOTS_PREMIERE_LETTRE: Array<{ objet: ObjetDessin; mot: string; lettre: string }> = TOUS_LES_OBJETS.filter((o) => o !== "momie")
  .map((o) => ({ objet: o, mot: sansArticle(o), lettre: INFOS[o].debut }))
  .filter(({ mot, lettre }) => SIMPLES.includes(lettre) && (lettre === "é" ? mot[0] === "é" : sansAccent(mot[0]) === lettre));

export const phraseLettre = (mot: string) => `Par quelle lettre commence le mot ${mot} ?`;
const correctionLettre = (mot: string, l: string) => `Presque ! ${mot[0].toUpperCase()}${mot.slice(1)} commence par la lettre ${NOM_LETTRE[l]}.`;

export const PREMIERES_LETTRES: JeuChoixDef<{ objet: ObjetDessin; mot: string }, string> = {
  id: "premieres-lettres",
  titre: "Les premières lettres",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    // Avant la ceinture verte : seulement les sons simples ; ensuite, b / d et p / q aussi.
    const avecMiroirs = !(couleur === "jaune" || couleur === "orange");
    const pool = MOTS_PREMIERE_LETTRE.filter((m) => avecMiroirs || !["b", "p"].includes(m.lettre));
    const res = [];
    let avant = "";
    while (res.length < n) {
      const m = pool[Math.floor(rand() * pool.length)];
      if (m.objet === avant) continue;
      avant = m.objet;
      const proches = (PROCHES[m.lettre] ?? []).filter((l) => l !== m.lettre);
      const autres = melanger(SIMPLES.filter((l) => l !== m.lettre && !proches.includes(l)), rand);
      const leurres = [...melanger(proches, rand), ...autres].slice(0, 2);
      res.push({ phrase: phraseLettre(m.mot), reponse: m.lettre, choix: melanger([m.lettre, ...leurres], rand), donnees: { objet: m.objet, mot: m.mot } });
    }
    return res;
  },
  dessin: (q) => <svg viewBox="0 0 64 64" class="illustration objet-lettre" aria-label={q.donnees.mot} role="img" dangerouslySetInnerHTML={{ __html: contenuObjet(q.donnees.objet) }} />,
  rendreChoix: (x) => (
    <span class="lettre-double">
      <span>{x === "é" ? "É" : x.toUpperCase()}</span>
      <span class="script">{x}</span>
    </span>
  ),
  libelle: (x) => `lettre ${NOM_LETTRE[x] ?? x}`,
  correction: (q) => correctionLettre(q.donnees.mot, q.reponse),
  phrases: () => MOTS_PREMIERE_LETTRE.flatMap((m) => [phraseLettre(m.mot), correctionLettre(m.mot, m.lettre)]),
};
