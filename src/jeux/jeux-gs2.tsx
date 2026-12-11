import type { Classe } from "../domain/types";
import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { DessinForme, FORMES, type Forme } from "./jeux-nombres";
import { entre, melanger, troisChoix, type CouleurVisee, type JeuChoixDef, type Rand } from "./types";

const Objet = ({ id, taille = 48 }: { id: ObjetDessin; taille?: number }) => (
  <svg viewBox="0 0 64 64" width={taille} height={taille} aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuObjet(id) }} />
);
const TOUS: ObjetDessin[] = ["pomme", "ballon", "poisson", "etoile", "fraise", "carotte", "coccinelle", "papillon", "champignon", "nounours"];
const NOM: Record<ObjetDessin, string> = { pomme: "la pomme", ballon: "le ballon", poisson: "le poisson", etoile: "l'étoile", fraise: "la fraise", carotte: "la carotte", coccinelle: "la coccinelle", papillon: "le papillon", champignon: "le champignon", nounours: "le nounours" };

/* ---------- Le train des animaux (GS et CP, rang) ---------- */
// Un train de wagons, chacun avec un passager : qui est dans le 3e wagon ?
// Le wagon « premier » est celui qui suit la locomotive.

export const ORDINAUX = ["premier", "deuxième", "troisième", "quatrième", "cinquième", "sixième", "septième", "huitième"];
export const phraseWagon = (k: number) => `Qu'y a-t-il dans le ${ORDINAUX[k]} wagon ?`;
const correctionWagon = (k: number, o: ObjetDessin) => `Presque ! Dans le ${ORDINAUX[k]} wagon, il y a ${NOM[o]}.`;

export const TRAIN_DES_ANIMAUX: JeuChoixDef<{ passagers: ObjetDessin[]; rang: number }, ObjetDessin> = {
  id: "train-des-animaux",
  titre: "Le train des animaux",
  generer: (classe: Classe, _couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const nb = classe === "CP" ? 8 : 5;
      const passagers = melanger(TOUS, rand).slice(0, nb);
      const rang = entre(rand, 0, nb - 1);
      const reponse = passagers[rang];
      // Pièges : les voisins (erreur d'un rang) quand ils existent.
      const voisins = [passagers[rang - 1], passagers[rang + 1]].filter(Boolean) as ObjetDessin[];
      const autres = melanger([...voisins, ...passagers.filter((p) => p !== reponse && !voisins.includes(p))], rand);
      return { phrase: phraseWagon(rang), reponse, choix: melanger([reponse, ...[...voisins, ...autres].filter((x, i, a) => a.indexOf(x) === i).slice(0, 2)], rand), donnees: { passagers, rang } };
    }),
  dessin: (q) => <Train passagers={q.donnees.passagers} />,
  rendreChoix: (x) => <Objet id={x} taille={64} />,
  libelle: (x) => NOM[x],
  correction: (q) => correctionWagon(q.donnees.rang, q.reponse),
  phrases: () => ORDINAUX.flatMap((_, k) => [phraseWagon(k), ...TOUS.map((o) => correctionWagon(k, o))]),
};

function Train({ passagers }: { passagers: ObjetDessin[] }) {
  const w = 46;
  const W = 70 + passagers.length * (w + 4);
  return (
    <svg viewBox={`0 0 ${W} 86`} width="100%" style={{ maxWidth: `${Math.min(W * 1.15, 380)}px` }} role="img" aria-label="Un train">
      <line x1="0" y1="76" x2={W} y2="76" stroke="#7a4a2a" stroke-width="3" />
      {/* locomotive à gauche */}
      <g transform="translate(4 22)">
        <rect x="0" y="16" width="60" height="34" rx="6" fill="#e0453a" stroke="#1f2a3c" stroke-width="1.6" />
        <rect x="30" y="0" width="26" height="24" rx="4" fill="#e0453a" stroke="#1f2a3c" stroke-width="1.6" />
        <rect x="35" y="5" width="16" height="12" rx="2" fill="#bfe3f7" />
        <rect x="8" y="4" width="10" height="14" fill="#1f2a3c" />
        <circle cx="16" cy="52" r="6" fill="#1f2a3c" />
        <circle cx="46" cy="52" r="6" fill="#1f2a3c" />
      </g>
      {passagers.map((p, i) => (
        <g key={i} transform={`translate(${68 + i * (w + 4)} 22)`}>
          <rect x="0" y="16" width={w} height="34" rx="5" fill={i % 2 ? "#4a8be8" : "#5cbf60"} stroke="#1f2a3c" stroke-width="1.6" />
          <svg x="5" y="0" width="36" height="36" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: contenuObjet(p) }} />
          <circle cx="11" cy="52" r="5" fill="#1f2a3c" />
          <circle cx={w - 11} cy="52" r="5" fill="#1f2a3c" />
        </g>
      ))}
    </svg>
  );
}

/* ---------- Sous le chapeau (GS, nombres) ---------- */
// « Il y en a 7 en tout. On en voit 4. Combien sont sous le chapeau ? »

export const phraseChapeau = (t: number) => `Il y en a ${t} en tout. Combien sont sous le chapeau ?`;

export const SOUS_LE_CHAPEAU: JeuChoixDef<{ total: number; visibles: number; objet: ObjetDessin }, number> = {
  id: "sous-le-chapeau",
  titre: "Sous le chapeau",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const total = entre(rand, couleur === "rouge" ? 8 : 4, 10);
      const visibles = entre(rand, 1, total - 1);
      const reponse = total - visibles;
      return { phrase: phraseChapeau(total), reponse, choix: troisChoix(reponse, 0, total, rand, [visibles, total]), donnees: { total, visibles, objet: (["pomme", "fraise", "etoile", "ballon"] as ObjetDessin[])[Math.floor(rand() * 4)] } };
    }),
  dessin: (q) => (
    <div class="chapeau-scene">
      <span class="etiquette-total">{q.donnees.total} en tout</span>
      <div class="objets-ligne">
        {Array.from({ length: q.donnees.visibles }, (_, i) => (
          <Objet key={i} id={q.donnees.objet} taille={36} />
        ))}
        <svg viewBox="0 0 80 60" width="86" height="64" aria-label="Un chapeau">
          <ellipse cx="40" cy="52" rx="38" ry="7" fill="#1f2a3c" />
          <path d="M18 52 V18 Q18 6 40 6 Q62 6 62 18 V52 Z" fill="#2c3858" stroke="#1f2a3c" stroke-width="1.6" />
          <rect x="18" y="36" width="44" height="7" fill="#e0453a" />
        </svg>
      </div>
    </div>
  ),
  phrases: () => Array.from({ length: 9 }, (_, k) => phraseChapeau(k + 2)),
};

/* ---------- Le partage du goûter (GS, nombres) ---------- */
// Partager équitablement entre 2 ou 3 enfants ; parfois il reste quelque chose.

export const phrasePartage = (n: number, k: number) => `On partage ${n} fraises entre ${k} enfants. Combien de fraises pour chacun ?`;

export const PARTAGE_DU_GOUTER: JeuChoixDef<{ total: number; enfants: number }, number> = {
  id: "partage-du-gouter",
  titre: "Le partage du goûter",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const enfants = couleur === "rouge" ? entre(rand, 2, 4) : entre(rand, 2, 3);
      const total = entre(rand, enfants * 2, Math.min(12, enfants * 4));
      const reponse = Math.floor(total / enfants);
      return { phrase: phrasePartage(total, enfants), reponse, choix: troisChoix(reponse, 1, total, rand, [total - enfants, reponse + 1]), donnees: { total, enfants } };
    }),
  dessin: (q) => (
    <div class="partage">
      <div class="objets-ligne">
        {Array.from({ length: q.donnees.total }, (_, i) => (
          <Objet key={i} id="fraise" taille={30} />
        ))}
      </div>
      <div class="assiettes">
        {Array.from({ length: q.donnees.enfants }, (_, i) => (
          <span key={i} class="assiette" aria-hidden="true" />
        ))}
      </div>
    </div>
  ),
  phrases: () => {
    const p: string[] = [];
    for (let k = 2; k <= 4; k++) for (let n = k * 2; n <= Math.min(12, k * 4); n++) p.push(phrasePartage(n, k));
    return p;
  },
};

/* ---------- Trouve l'intrus (GS, formes) ---------- */
// Deux formes pareilles (couleur et taille différentes), une autre : laquelle ?

export const PHRASE_INTRUS = "Touche la forme qui n'est pas comme les autres.";

export const TROUVE_L_INTRUS: JeuChoixDef<{ formes: Forme[]; rot: number[]; teintes: string[] }, number> = {
  id: "trouve-l-intrus",
  titre: "Trouve l'intrus",
  generer: (_classe, couleur: CouleurVisee, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const [a, b] = melanger([...FORMES], rand);
      const pos = entre(rand, 0, 2);
      const formes = [a, a, a].map((f, i) => (i === pos ? b : f)) as Forme[];
      const tourne = couleur !== "jaune";
      const teintes = melanger(["#e0453a", "#4a8be8", "#f6c343", "#5cbf60", "#9b6fe0"], rand).slice(0, 3);
      return { phrase: PHRASE_INTRUS, reponse: pos, choix: [0, 1, 2], donnees: { formes, rot: formes.map(() => (tourne ? Math.round(rand() * 70 - 35) : 0)), teintes } };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x, q) => <DessinForme forme={q.donnees.formes[x]} aspect={{ rot: q.donnees.rot[x], couleur: q.donnees.teintes[x], forme: 0.5 }} />,
  libelle: (x) => `forme ${x + 1}`,
  correction: () => "Presque ! L'intrus était celui-ci.",
  phrases: () => [PHRASE_INTRUS, "Presque ! L'intrus était celui-ci."],
};

/* ---------- Majuscule ou minuscule ? (GS, sons et lettres) ---------- */
// Une capitale : quelle est la même lettre en minuscule (script) ?

const PAIRES: Array<[string, string[]]> = [
  ["A", ["o", "e"]], ["B", ["d", "h"]], ["D", ["b", "p"]], ["E", ["a", "c"]], ["F", ["t", "l"]], ["G", ["q", "j"]], ["H", ["n", "k"]],
  ["L", ["i", "t"]], ["M", ["n", "w"]], ["N", ["m", "u"]], ["P", ["q", "b"]], ["Q", ["p", "g"]], ["R", ["n", "v"]], ["T", ["f", "l"]], ["U", ["n", "v"]],
];
export const PHRASE_MAJ = "Touche la même lettre, écrite en minuscule.";

export const MAJUSCULE_MINUSCULE: JeuChoixDef<{ capitale: string }, string> = {
  id: "majuscule-minuscule",
  titre: "Majuscule ou minuscule ?",
  texte: true,
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const [cap, leurres] = PAIRES[Math.floor(rand() * PAIRES.length)];
      return { phrase: PHRASE_MAJ, reponse: cap.toLowerCase(), choix: melanger([cap.toLowerCase(), ...leurres], rand), donnees: { capitale: cap } };
    }),
  dessin: (q) => <div class="mot-flash grande-lettre">{q.donnees.capitale}</div>,
  correction: () => "Presque ! C'était celle-ci.",
  phrases: () => [PHRASE_MAJ, "Presque ! C'était celle-ci."],
};

