import { dire } from "../audio/voix";
import { contenuObjet, type ObjetDeBase } from "../ui/objets-svg";
import { DessinForme, type Forme } from "./jeux-nombres";
import { entre, melanger, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

const Objet = ({ id, taille = 72 }: { id: ObjetDeBase; taille?: number }) => (
  <svg viewBox="0 0 64 64" width={taille} height={taille} aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuObjet(id) }} />
);
const NOM: Record<ObjetDeBase, string> = { pomme: "la pomme", ballon: "le ballon", poisson: "le poisson", etoile: "l'étoile", fraise: "la fraise", carotte: "la carotte", coccinelle: "la coccinelle", papillon: "le papillon", champignon: "le champignon", nounours: "le nounours" };

/* ---------- Les histoires du renard (GS et CP, compréhension orale) ---------- */
// Le renard raconte une courte histoire, puis pose une question ; l'enfant
// répond en touchant un dessin.

export const HISTOIRES: Array<{ texte: string; reponse: ObjetDeBase; leurres: ObjetDeBase[] }> = [
  { texte: "Le renard va au marché. Il achète trois pommes et une carotte. En rentrant, il mange la carotte. Que reste-t-il dans son panier ?", reponse: "pomme", leurres: ["carotte", "fraise"] },
  { texte: "Lou cherche son ballon bleu. Il n'est pas sous le lit. Il est dans le jardin, à côté des fraises. Que cherche Lou ?", reponse: "ballon", leurres: ["fraise", "nounours"] },
  { texte: "Sam dort avec son nounours. Un papillon entre par la fenêtre et se pose sur son nez. Qui s'est posé sur le nez de Sam ?", reponse: "papillon", leurres: ["nounours", "coccinelle"] },
  { texte: "Dans la forêt, le renard trouve un gros champignon rouge. Il appelle ses amis pour le leur montrer. Qu'a trouvé le renard ?", reponse: "champignon", leurres: ["pomme", "etoile"] },
  { texte: "La nuit tombe. Inès regarde le ciel avec son papa et ils comptent ensemble. Que comptent-ils dans le ciel ?", reponse: "etoile", leurres: ["ballon", "papillon"] },
  { texte: "Une coccinelle se promène sur une fraise. Elle a faim, mais la fraise est bien trop grosse pour elle. Sur quoi se promène la coccinelle ?", reponse: "fraise", leurres: ["pomme", "carotte"] },
  { texte: "Le petit poisson rouge tourne dans son bocal. Le chat le regarde, mais il ne peut pas l'attraper. Qui tourne dans le bocal ?", reponse: "poisson", leurres: ["coccinelle", "nounours"] },
  { texte: "Pour le goûter, Noé coupe une pomme. Il voulait aussi des fraises, mais il n'y en a plus. Qu'a coupé Noé ?", reponse: "pomme", leurres: ["fraise", "champignon"] },
  { texte: "Le lapin a très faim. Il cherche dans le potager et trouve enfin ce qu'il préfère : une belle carotte orange. Qu'a trouvé le lapin ?", reponse: "carotte", leurres: ["fraise", "pomme"] },
  { texte: "Jade a perdu son nounours au parc. Le renard le retrouve sous un banc et le lui rapporte. Qu'avait perdu Jade ?", reponse: "nounours", leurres: ["ballon", "papillon"] },
];
export const CORRECTION_HISTOIRE = "Presque ! Réécoute bien l'histoire.";

function BoutonEcoute({ phrase }: { phrase: string }) {
  return (
    <button class="grande-ecoute" onClick={() => dire(phrase)} aria-label="Réécouter l'histoire">
      <svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
        <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
  );
}

export const HISTOIRES_DU_RENARD: JeuChoixDef<null, ObjetDeBase> = {
  id: "histoires-du-renard",
  titre: "Les histoires du renard",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) => {
    const b = melanger(HISTOIRES, rand);
    return Array.from({ length: n }, (_, k) => {
      const h = b[k % b.length];
      return { phrase: h.texte, affiche: "Écoute l'histoire, puis réponds.", reponse: h.reponse, choix: melanger([h.reponse, ...h.leurres], rand), donnees: null };
    });
  },
  dessin: (q) => <BoutonEcoute phrase={q.phrase} />,
  rendreChoix: (x) => <Objet id={x} />,
  libelle: (x) => NOM[x],
  correction: () => CORRECTION_HISTOIRE,
  phrases: () => [...HISTOIRES.map((h) => h.texte), CORRECTION_HISTOIRE],
};

/* ---------- Répète avec moi (GS, motifs qui grandissent) ---------- */
// A B A A B B A A A B B B… : le motif grandit ; quelle forme vient ensuite ?

export const PHRASE_GRANDIT = "Le motif grandit. Quelle forme vient ensuite ?";
const TEINTES = ["#e0453a", "#4a8be8", "#f6c343", "#5cbf60"];
type Piece = `${Forme}-${number}`;

/** La suite A B, A A B B, A A A B B B…, ou A B, A B B, A B B B… */
export function suiteQuiGrandit(sorte: 0 | 1, longueur: number): Array<0 | 1> {
  const s: Array<0 | 1> = [];
  for (let k = 1; s.length < longueur; k++) {
    if (sorte === 0) s.push(...(Array(k).fill(0) as 0[]), ...(Array(k).fill(1) as 1[]));
    else s.push(0, ...(Array(k).fill(1) as 1[]));
  }
  return s.slice(0, longueur);
}

export const REPETE_AVEC_MOI: JeuChoixDef<{ suite: Piece[] }, Piece> = {
  id: "repete-avec-moi",
  titre: "Répète avec moi",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) => {
    const res: QuestionChoix<{ suite: Piece[] }, Piece>[] = [];
    while (res.length < n) {
      const [fa, fb, fc] = melanger(["disque", "carre", "triangle", "rectangle"] as Forme[], rand);
      const [ta, tb, tc] = melanger([0, 1, 2, 3], rand);
      const A = `${fa}-${ta}` as Piece,
        B = `${fb}-${tb}` as Piece,
        C = `${fc}-${tc}` as Piece;
      const sorte = (rand() < 0.5 ? 0 : 1) as 0 | 1;
      const longueur = entre(rand, 7, 9);
      const s = suiteQuiGrandit(sorte, longueur + 1).map((x) => (x === 0 ? A : B));
      const reponse = s.pop()!;
      res.push({ phrase: PHRASE_GRANDIT, reponse, choix: melanger([A, B, C], rand), donnees: { suite: s } });
    }
    return res;
  },
  dessin: (q) => (
    <div class="suite-pieces" aria-label="Un motif qui grandit">
      {q.donnees.suite.map((p, i) => (
        <PieceDessin key={i} p={p} />
      ))}
      <span class="piece-trou">?</span>
    </div>
  ),
  rendreChoix: (x) => <PieceDessin p={x} />,
  libelle: (x) => x.split("-")[0],
  correction: () => "Presque ! Regarde comment le motif grandit.",
  phrases: () => [PHRASE_GRANDIT, "Presque ! Regarde comment le motif grandit."],
};

function PieceDessin({ p }: { p: Piece }) {
  const [f, t] = p.split("-");
  return <DessinForme forme={f as Forme} aspect={{ rot: 0, couleur: TEINTES[Number(t)], forme: 0.5 }} />;
}

/* ---------- Puzzles et tangram (GS, formes) ---------- */
// Un modèle fait de 4 cases (carrés et demi-carrés) ; dans la copie, une case
// manque : quelle pièce faut-il poser ?

const PIECES = ["plein", "no", "ne", "so", "se"] as const; // carré plein, ou triangle dont l'angle droit est au nord-ouest…
type PiecePuzzle = (typeof PIECES)[number];
const COULEURS_PUZZLE = ["#e0453a", "#4a8be8", "#f6c343", "#5cbf60"];
export const PHRASE_PUZZLE = "Quelle pièce manque pour refaire le modèle ?";

export const PUZZLES_TANGRAM: JeuChoixDef<{ cases: PiecePuzzle[]; couleurs: string[]; trou: number }, PiecePuzzle> = {
  id: "puzzles-tangram",
  titre: "Puzzles et tangram",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      // Bleue : 4 cases ; rouge : uniquement des triangles, plus difficiles à distinguer.
      const choixPieces = couleur === "rouge" ? PIECES.filter((p) => p !== "plein") : [...PIECES];
      const cases = Array.from({ length: 4 }, () => choixPieces[Math.floor(rand() * choixPieces.length)]);
      const couleurs = Array.from({ length: 4 }, () => COULEURS_PUZZLE[Math.floor(rand() * 4)]);
      const trou = entre(rand, 0, 3);
      const reponse = cases[trou];
      // Leurres : d'autres orientations du même triangle, ou le carré.
      const autres = melanger(PIECES.filter((p) => p !== reponse), rand).slice(0, 2);
      return { phrase: PHRASE_PUZZLE, reponse, choix: melanger([reponse, ...autres], rand), donnees: { cases, couleurs, trou } };
    }),
  dessin: (q) => (
    <div class="puzzle">
      <figure>
        <Grille cases={q.donnees.cases} couleurs={q.donnees.couleurs} />
        <figcaption class="doux petit">Le modèle</figcaption>
      </figure>
      <figure>
        <Grille cases={q.donnees.cases} couleurs={q.donnees.couleurs} trou={q.donnees.trou} />
        <figcaption class="doux petit">Ta copie</figcaption>
      </figure>
    </div>
  ),
  rendreChoix: (x, q) => (
    <svg viewBox="0 0 50 50" aria-hidden="true">
      <PieceCase p={x} couleur={q.donnees.couleurs[q.donnees.trou]} x={0} y={0} />
    </svg>
  ),
  libelle: (x) => (x === "plein" ? "un carré" : "un triangle"),
  correction: () => "Presque ! Regarde bien le modèle.",
  phrases: () => [PHRASE_PUZZLE, "Presque ! Regarde bien le modèle."],
};

function PieceCase({ p, couleur, x, y }: { p: PiecePuzzle; couleur: string; x: number; y: number }) {
  const c = 50;
  const pts: Record<PiecePuzzle, string> = {
    plein: `${x},${y} ${x + c},${y} ${x + c},${y + c} ${x},${y + c}`,
    no: `${x},${y} ${x + c},${y} ${x},${y + c}`,
    ne: `${x},${y} ${x + c},${y} ${x + c},${y + c}`,
    so: `${x},${y} ${x + c},${y + c} ${x},${y + c}`,
    se: `${x + c},${y} ${x + c},${y + c} ${x},${y + c}`,
  };
  return <polygon points={pts[p]} fill={couleur} stroke="#1f2a3c" stroke-width="2" stroke-linejoin="round" />;
}

function Grille({ cases, couleurs, trou }: { cases: PiecePuzzle[]; couleurs: string[]; trou?: number }) {
  return (
    <svg viewBox="-2 -2 104 104" width="120" height="120" aria-hidden="true">
      {cases.map((p, i) => {
        const x = (i % 2) * 50,
          y = Math.floor(i / 2) * 50;
        return (
          <g key={i}>
            <rect x={x} y={y} width="50" height="50" fill="#fff" stroke="#c9d6e2" stroke-width="1" />
            {i === trou ? <rect x={x + 3} y={y + 3} width="44" height="44" rx="4" fill="#fdf0e6" stroke="#e8743b" stroke-width="2" stroke-dasharray="5 4" /> : <PieceCase p={p} couleur={couleurs[i]} x={x} y={y} />}
          </g>
        );
      })}
    </svg>
  );
}
