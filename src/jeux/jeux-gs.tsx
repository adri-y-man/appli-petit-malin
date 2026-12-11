import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { INFOS, NomObjet, nomObjet, TOUS_LES_OBJETS } from "../ui/noms-objets";
import { entre, melanger, troisChoix, type CouleurVisee, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

const Objet = ({ id, taille = 64 }: { id: ObjetDessin; taille?: number }) => (
  <svg viewBox="0 0 64 64" width={taille} height={taille} aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuObjet(id) }} />
);

/* ---------- Complète la suite (GS, nombres) ---------- */
// La bande des nombres jusqu'à 10 : avancer, reculer, de 2 en 2.

export const PHRASE_SUITE = "Quel nombre manque dans la suite ?";

export const COMPLETE_LA_SUITE: JeuChoixDef<{ suite: Array<number | null> }, number> = {
  id: "complete-la-suite",
  titre: "Complète la suite",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const res: QuestionChoix<{ suite: Array<number | null> }, number>[] = [];
    const max = couleur === "rouge" ? 20 : 10;
    while (res.length < n) {
      // Sens et pas : en avant de 1, à rebours, puis de 2 en 2.
      const pas = [1, -1, 2, -2][Math.floor(rand() * (couleur === "jaune" || couleur === "orange" ? 1 : 4))];
      const longueur = 5;
      const debut = pas > 0 ? entre(rand, 0, max - pas * (longueur - 1)) : entre(rand, -pas * (longueur - 1), max);
      const suite = Array.from({ length: longueur }, (_, k) => debut + pas * k);
      const trou = entre(rand, 1, longueur - 1);
      const reponse = suite[trou];
      const pieges = [suite[trou - 1], reponse + (pas > 0 ? 1 : -1), reponse - pas];
      res.push({ phrase: PHRASE_SUITE, reponse, choix: troisChoix(reponse, 0, max, rand, pieges.filter((x) => x !== reponse)), donnees: { suite: suite.map((x, k) => (k === trou ? null : x)) } });
    }
    return res;
  },
  dessin: (q) => (
    <div class="bande-nombres" aria-label="Suite de nombres avec un trou">
      {q.donnees.suite.map((x, k) => (
        <span key={k} class={x === null ? "trou-case" : ""}>
          {x ?? "?"}
        </span>
      ))}
    </div>
  ),
  phrases: () => [PHRASE_SUITE],
};

/* ---------- Lettres jumelles (GS, sons et lettres) ---------- */
// Les lettres qui se ressemblent en miroir : b / d / p / q, m / n, u / n.

const JUMELLES: string[][] = [["b", "d", "p"], ["d", "b", "q"], ["p", "q", "b"], ["q", "p", "d"], ["m", "n", "w"], ["n", "u", "m"], ["u", "n", "v"]];
export const phraseLettre = (l: string) => `Touche la lettre ${l}.`;

export const LETTRES_JUMELLES: JeuChoixDef<null, string> = {
  id: "lettres-jumelles",
  ecoute: true,
  titre: "Lettres jumelles",
  texte: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const [l, ...autres] = JUMELLES[Math.floor(rand() * JUMELLES.length)];
      return { phrase: phraseLettre(l), affiche: "Écoute et touche la lettre que dit le renard.", reponse: l, choix: melanger([l, ...autres], rand), donnees: null };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  correction: (q) => `Presque ! La lettre ${q.reponse} était ici.`,
  phrases: () => [...new Set(JUMELLES.map(([l]) => l))].flatMap((l) => [phraseLettre(l), `Presque ! La lettre ${l} était ici.`]),
};

/* ---------- Le son caché (GS, sons et lettres) ---------- */
// « Touche le dessin qui commence comme bateau » : entendre le son du début d'un mot.

// Un mot modèle par son de début ; il n'est jamais dessiné, pour ne pas donner la réponse.
// Les dessins qui commencent par ce son sont pris dans INFOS (premier son entendu).
const MODELES_DEBUT: Record<string, string> = {
  p: "pyjama", b: "bébé", f: "fusée", k: "camion", ch: "chocolat", n: "nez", é: "éléphant",
  m: "maman", l: "lion", t: "tambour", s: "serpent", v: "valise", r: "robot", a: "abeille",
};
const DEBUTS: Array<{ son: string; modele: string; dessins: ObjetDessin[] }> = Object.entries(MODELES_DEBUT).map(([son, modele]) => ({
  son,
  modele,
  dessins: TOUS_LES_OBJETS.filter((o) => INFOS[o].debut === son),
}));
export const phraseDebut = (modele: string) => `Touche le dessin qui commence comme ${modele}.`;
const correctionDebut = (d: ObjetDessin, modele: string) => `Presque ! ${NomObjet(d)} commence comme ${modele}.`;

export const SON_CACHE: JeuChoixDef<{ modele: string }, ObjetDessin> = {
  id: "son-cache",
  ecoute: true,
  titre: "Le son caché",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const d = DEBUTS[Math.floor(rand() * DEBUTS.length)];
      const reponse = d.dessins[Math.floor(rand() * d.dessins.length)];
      const autres = melanger(DEBUTS.filter((x) => x !== d), rand)
        .slice(0, 2)
        .map((x) => x.dessins[Math.floor(rand() * x.dessins.length)]);
      return { phrase: phraseDebut(d.modele), reponse, choix: melanger([reponse, ...autres], rand), donnees: { modele: d.modele } };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <Objet id={x} taille={72} />,
  libelle: (x) => nomObjet(x),
  correction: (q) => correctionDebut(q.reponse, q.donnees.modele),
  phrases: () => DEBUTS.flatMap((d) => [phraseDebut(d.modele), ...d.dessins.map((x) => correctionDebut(x, d.modele))]),
};

/* ---------- Grand, long, lourd (GS, formes et grandeurs) ---------- */
// Trois crayons : lequel est le plus long (ou le plus court) ? Ils ne sont pas
// alignés : il faut comparer sans les mettre côte à côte.

const TEINTES_CRAYON = ["#e0453a", "#4a8be8", "#5cbf60", "#9b6fe0", "#f6c343"];
export const PHRASES_LONGUEUR = { long: "Touche le crayon le plus long.", court: "Touche le crayon le plus court." };

interface Crayon {
  longueur: number;
  decalage: number;
  teinte: string;
}

export const GRAND_LONG_LOURD: JeuChoixDef<{ crayons: Crayon[]; sens: "long" | "court" }, number> = {
  id: "grand-long-lourd",
  titre: "Grand, long, lourd",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      // Écart entre les longueurs : net en verte, fin à partir de la bleue.
      const ecart = couleur === "verte" || couleur === "jaune" || couleur === "orange" ? 18 : 8;
      const base = entre(rand, 30, 50);
      const longueurs = melanger([base, base + ecart, base + 2 * ecart], rand);
      const teintes = melanger(TEINTES_CRAYON, rand);
      const crayons = longueurs.map((l, i) => ({ longueur: l, decalage: couleur === "verte" ? 0 : entre(rand, 0, 80 - l), teinte: teintes[i] }));
      const sens = rand() < 0.6 ? "long" : "court";
      const cible = sens === "long" ? Math.max(...longueurs) : Math.min(...longueurs);
      return { phrase: PHRASES_LONGUEUR[sens], reponse: longueurs.indexOf(cible), choix: [0, 1, 2], donnees: { crayons, sens } };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x, q) => <DessinCrayon c={q.donnees.crayons[x]} />,
  libelle: (x) => `crayon ${x + 1}`,
  correction: (q) => (q.donnees.sens === "long" ? "Presque ! Le plus long était celui-ci." : "Presque ! Le plus court était celui-ci."),
  phrases: () => [...Object.values(PHRASES_LONGUEUR), "Presque ! Le plus long était celui-ci.", "Presque ! Le plus court était celui-ci."],
};

function DessinCrayon({ c }: { c: Crayon }) {
  // Crayon vertical dans une case de 100 de haut : longueur 30 à 86.
  const haut = 7 + c.decalage * 0.2;
  return (
    <svg viewBox="0 0 30 100" aria-hidden="true" style={{ maxWidth: "40px" }}>
      <g transform={`translate(8 ${haut})`}>
        <polygon points={`7,0 14,10 0,10`} fill="#f2d3a8" stroke="#1f2a3c" stroke-width="1.2" stroke-linejoin="round" />
        <polygon points="7,0 9.5,3.5 4.5,3.5" fill="#1f2a3c" />
        <rect y="10" width="14" height={c.longueur} fill={c.teinte} stroke="#1f2a3c" stroke-width="1.2" />
        <rect y={10 + c.longueur} width="14" height="5" rx="1.5" fill="#f2a6c8" stroke="#1f2a3c" stroke-width="1.2" />
      </g>
    </svg>
  );
}

/* ---------- Lettre manquante (GS, sons et lettres) ---------- */
// Un dessin, son nom écrit avec la première lettre manquante : laquelle ?

// Des mots dont la première lettre s'entend bien, et deux lettres qui se confondent avec elle.
const MOTS_DESSINS: Array<{ id: ObjetDessin; mot: string; leurres: string[] }> = [
  { id: "pomme", mot: "pomme", leurres: ["b", "q"] },
  { id: "ballon", mot: "ballon", leurres: ["d", "p"] },
  { id: "poisson", mot: "poisson", leurres: ["b", "d"] },
  { id: "fraise", mot: "fraise", leurres: ["t", "v"] },
  { id: "carotte", mot: "carotte", leurres: ["o", "g"] },
  { id: "nounours", mot: "nounours", leurres: ["m", "u"] },
  { id: "papillon", mot: "papillon", leurres: ["q", "b"] },
  { id: "coccinelle", mot: "coccinelle", leurres: ["o", "s"] },
  { id: "moto", mot: "moto", leurres: ["n", "u"] },
  { id: "lune", mot: "lune", leurres: ["i", "t"] },
  { id: "tomate", mot: "tomate", leurres: ["f", "l"] },
  { id: "sac", mot: "sac", leurres: ["z", "c"] },
  { id: "lapin", mot: "lapin", leurres: ["i", "t"] },
  { id: "vache", mot: "vache", leurres: ["u", "f"] },
  { id: "bateau", mot: "bateau", leurres: ["d", "p"] },
  { id: "tortue", mot: "tortue", leurres: ["f", "l"] },
  { id: "niche", mot: "niche", leurres: ["m", "u"] },
  { id: "mouton", mot: "mouton", leurres: ["n", "u"] },
  { id: "rat", mot: "rat", leurres: ["n", "v"] },
];
export const phraseLettreManquante = (mot: string) => `Quelle lettre manque au début du mot ${mot} ?`;

export const LETTRE_MANQUANTE: JeuChoixDef<{ id: ObjetDessin; mot: string }, string> = {
  id: "lettre-manquante",
  titre: "Lettre manquante",
  texte: true,
  generer: (_classe, _couleur: CouleurVisee, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const m = MOTS_DESSINS[Math.floor(rand() * MOTS_DESSINS.length)];
      return { phrase: phraseLettreManquante(m.mot), affiche: "Quelle lettre manque au début du mot ?", reponse: m.mot[0], choix: melanger([m.mot[0], ...m.leurres], rand), donnees: { id: m.id, mot: m.mot } };
    }),
  dessin: (q) => (
    <div class="mot-et-dessin">
      <Objet id={q.donnees.id} taille={84} />
      <div class="mot-flash">
        <span class="trou-mot court" />
        <span>{q.donnees.mot.slice(1)}</span>
      </div>
    </div>
  ),
  correction: (q) => `Presque ! ${q.donnees.mot} commence par ${q.reponse}.`,
  phrases: () => MOTS_DESSINS.flatMap((m) => [phraseLettreManquante(m.mot), `Presque ! ${m.mot} commence par ${m.mot[0]}.`]),
};
