import { useEtape, dureeEtapes } from "../ui/correction";
import { contenuObjet, type ObjetDessin } from "../ui/objets-svg";
import { entre, melanger, troisChoix, type JeuChoixDef, type QuestionChoix, type Rand } from "./types";

const Objet = ({ id, taille = 48 }: { id: ObjetDessin; taille?: number }) => (
  <svg viewBox="0 0 64 64" width={taille} height={taille} aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuObjet(id) }} />
);
const NOM: Record<ObjetDessin, string> = { pomme: "la pomme", ballon: "le ballon", poisson: "le poisson", etoile: "l'étoile", fraise: "la fraise", carotte: "la carotte", coccinelle: "la coccinelle", papillon: "le papillon", champignon: "le champignon", nounours: "le nounours" };

/* ---------- Somme de fruits (GS, nombres) ---------- */

export const PHRASE_SOMME = "Combien de fruits en tout ?";

export const SOMME_DE_FRUITS: JeuChoixDef<{ a: number; b: number; fruit: ObjetDessin }, number> = {
  id: "somme-de-fruits",
  titre: "Somme de fruits",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const max = couleur === "rouge" ? 10 : couleur === "verte" ? 10 : 6;
      const a = entre(rand, 1, max - 1),
        b = entre(rand, 1, max - a);
      const fruit = (["pomme", "fraise", "carotte"] as ObjetDessin[])[Math.floor(rand() * 3)];
      return { phrase: PHRASE_SOMME, reponse: a + b, choix: troisChoix(a + b, 1, 10, rand, [a, b, a + b + 1]), donnees: { a, b, fruit } };
    }),
  dessin: (q) => (
    <div class="somme">
      <div class="objets-ligne paquet">{Array.from({ length: q.donnees.a }, (_, i) => <Objet key={i} id={q.donnees.fruit} taille={32} />)}</div>
      <span class="signe">+</span>
      <div class="objets-ligne paquet">{Array.from({ length: q.donnees.b }, (_, i) => <Objet key={i} id={q.donnees.fruit} taille={32} />)}</div>
    </div>
  ),
  phrases: () => [PHRASE_SOMME],
};

/* ---------- Le jeu de l'oie du renard (GS, nombres) ---------- */
// Le pion est sur une case ; le dé dit d'avancer (ou de reculer) : où arrive-t-il ?

export const phraseOie = (d: number, avance: boolean) => `Le renard ${avance ? "avance" : "recule"} ${d === 1 ? "d'une case" : `de ${d} cases`}. Sur quelle case arrive-t-il ?`;

export const JEU_DE_L_OIE: JeuChoixDef<{ depart: number; de: number; avance: boolean }, number> = {
  id: "jeu-de-l-oie",
  titre: "Le jeu de l'oie du renard",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const avance = couleur === "jaune" || couleur === "orange" || rand() < 0.6;
      const de = entre(rand, 1, 6);
      const depart = avance ? entre(rand, 0, 12 - de) : entre(rand, de, 12);
      const reponse = avance ? depart + de : depart - de;
      // Pièges : compter la case de départ (un de moins), ou partir dans le mauvais sens.
      const pieges = [avance ? reponse - 1 : reponse + 1, avance ? depart - de : depart + de].filter((x) => x >= 0 && x <= 12);
      return { phrase: phraseOie(de, avance), reponse, choix: troisChoix(reponse, 0, 12, rand, pieges), donnees: { depart, de, avance } };
    }),
  dessin: (q, _cache, apres) => <Piste depart={q.donnees.depart} de={q.donnees.de} avance={q.donnees.avance} corrige={apres === "faux"} />,
  // Après une erreur, le pion avance (ou recule) case par case.
  dureeCorrection: (q) => dureeEtapes(q.donnees.de),
  phrases: () => [1, 2, 3, 4, 5, 6].flatMap((d) => [phraseOie(d, true), phraseOie(d, false)]),
};

/** Piste en serpentin : 0 à 6 de gauche à droite, puis 7 à 12 de droite à gauche. */
function Piste({ depart, de, avance = true, corrige = false }: { depart: number; de: number; avance?: boolean; corrige?: boolean }) {
  const c = 48;
  const pos = (k: number) => (k <= 6 ? { x: 4 + k * c, y: 4 } : { x: 4 + (12 - k) * c, y: 4 + c + 14 });
  const etape = useEtape(corrige, de);
  const sens = avance ? 1 : -1;
  const ici = depart + sens * etape;
  const p = pos(ici);
  // Cases déjà parcourues pendant la correction, et leur numéro de pas (1, 2, 3…).
  const pas = (k: number) => (etape > 0 && (k - depart) * sens > 0 && (k - depart) * sens <= etape ? (k - depart) * sens : 0);
  return (
    <div class="oie">
      <svg viewBox={`0 0 ${7 * c + 8} ${2 * c + 22}`} width="100%" style={{ maxWidth: "420px" }} role="img" aria-label={`Le pion est sur la case ${depart}`}>
        <path d={`M${4 + 6 * c + c / 2} ${4 + c} v14`} stroke="#9bb6cc" stroke-width="4" stroke-linecap="round" />
        {Array.from({ length: 13 }, (_, k) => {
          const { x, y } = pos(k);
          return (
            <g key={k}>
              <rect x={x} y={y} width={c - 4} height={c - 4} rx="8" fill={k === depart ? "#fdf0e6" : pas(k) ? (etape === de && k === ici ? "#dff3e8" : "#fff4e8") : k % 2 ? "#e3f3fc" : "#fff"} stroke={etape === de && k === ici ? "#2f9e6e" : k === depart ? "#e8743b" : "#1f2a3c"} stroke-width={k === depart || (etape === de && k === ici) ? 3 : 1.6} />
              {pas(k) > 0 && (
                <text x={x + c - 9} y={y + 13} text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="11" fill="#e8743b">
                  {pas(k)}
                </text>
              )}
              <text x={x + (c - 4) / 2} y={y + (c - 4) / 2 + 7} text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="20" fill="#1f2a3c" opacity={k === depart ? 0.25 : 1}>
                {k}
              </text>
            </g>
          );
        })}
        {/* le pion : une tête de renard */}
        <g class="pion" style={{ transform: `translate(${p.x + 4}px, ${p.y + 2}px) scale(0.36)` }}>
          <path d="M14 14 L42 34 L20 50 Z M86 14 L58 34 L80 50 Z" fill="#E8743B" stroke="#1f2a3c" stroke-width="3" />
          <path d="M50 30 C24 30 14 48 14 60 C14 76 32 88 50 88 C68 88 86 76 86 60 C86 48 76 30 50 30 Z" fill="#E8743B" stroke="#1f2a3c" stroke-width="3" />
          <path d="M14 60 C22 74 36 80 50 88 C64 80 78 74 86 60 C76 66 62 66 50 76 C38 66 24 66 14 60 Z" fill="#FDFBF6" />
          <circle cx="38" cy="56" r="6" fill="#2C2C2A" />
          <circle cx="62" cy="56" r="6" fill="#2C2C2A" />
        </g>
      </svg>
      <De valeur={de} />
    </div>
  );
}

const POINTS: Record<number, Array<[number, number]>> = {
  1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [3, 1], [1, 3], [3, 3]], 5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], 6: [[1, 1], [3, 1], [1, 2], [3, 2], [1, 3], [3, 3]],
};
const De = ({ valeur }: { valeur: number }) => (
  <svg viewBox="0 0 40 40" width="64" height="64" role="img" aria-label={`Dé : ${valeur}`}>
    <rect x="2" y="2" width="36" height="36" rx="8" fill="#fff" stroke="#1f2a3c" stroke-width="2" />
    {POINTS[valeur].map(([x, y], i) => (
      <circle key={i} cx={x * 9 + 2} cy={y * 9 + 2} r="3.4" fill="#1f2a3c" />
    ))}
  </svg>
);

/* ---------- La comptine du renard (GS, nombres) ---------- */
// La suite orale des nombres jusqu'à 30 : quel nombre vient juste après (ou juste avant) ?

export const phraseComptine = (n: number, apres: boolean) => `Quel nombre vient juste ${apres ? "après" : "avant"} ${n} ?`;

export const COMPTINE_DU_RENARD: JeuChoixDef<null, number> = {
  id: "comptine-du-renard",
  ecoute: true,
  titre: "La comptine du renard",
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const res: QuestionChoix<null, number>[] = [];
    while (res.length < n) {
      const apres = couleur === "jaune" || couleur === "orange" ? rand() < 0.8 : rand() < 0.5;
      const v = apres ? entre(rand, 1, 29) : entre(rand, 2, 30);
      const reponse = apres ? v + 1 : v - 1;
      // Pièges : le nombre dit, l'autre voisin, et l'inversion (12 / 21) quand elle existe.
      const inverse = reponse >= 10 ? (reponse % 10) * 10 + Math.floor(reponse / 10) : -1;
      res.push({ phrase: phraseComptine(v, apres), reponse, choix: troisChoix(reponse, 0, 31, rand, [v, apres ? v - 1 : v + 1, inverse].filter((x) => x >= 0 && x <= 31 && x !== reponse)), donnees: null });
    }
    return res;
  },
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  phrases: () => Array.from({ length: 30 }, (_, k) => k + 1).flatMap((v) => [...(v < 30 ? [phraseComptine(v, true)] : []), ...(v > 1 ? [phraseComptine(v, false)] : [])]),
};

/* ---------- Les mots qui riment (GS, sons et lettres) ---------- */
// « Touche le dessin qui rime avec mouton » : trois dessins, un seul qui rime.

const RIMES: Array<{ modele: string; avec: ObjetDessin[] }> = [
  { modele: "mouton", avec: ["ballon", "poisson", "champignon", "papillon"] },
  { modele: "camion", avec: ["ballon", "poisson", "champignon", "papillon"] },
  { modele: "botte", avec: ["carotte"] },
  { modele: "échelle", avec: ["coccinelle"] },
  { modele: "ours", avec: ["nounours"] },
  { modele: "homme", avec: ["pomme"] },
  { modele: "chaise", avec: ["fraise"] },
  { modele: "voile", avec: ["etoile"] },
];
const TOUS: ObjetDessin[] = ["pomme", "ballon", "poisson", "etoile", "fraise", "carotte", "coccinelle", "papillon", "champignon", "nounours"];
export const phraseRime = (m: string) => `Touche le dessin qui rime avec ${m}.`;
export const CORRECTION_INTRUS = "Presque ! Celui-ci ne rime pas.";
export const phraseIntrus = (m: string) => `Touche le dessin qui ne rime pas avec ${m}.`;
const correctionRime = (o: ObjetDessin, m: string) => `Presque ! ${NOM[o][0].toUpperCase()}${NOM[o].slice(1)} rime avec ${m}.`;

export const MOTS_QUI_RIMENT: JeuChoixDef<{ modele: string; intrus?: boolean }, ObjetDessin> = {
  id: "mots-qui-riment",
  ecoute: true,
  titre: "Les mots qui riment",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      // Ceinture rouge : deux dessins riment, il faut trouver celui qui ne rime pas.
      if (couleur === "rouge") {
        const r = RIMES[Math.floor(rand() * 2)]; // mouton ou camion : 4 dessins en « on »
        const deux = melanger(r.avec, rand).slice(0, 2);
        const intrus = melanger(TOUS.filter((o) => !r.avec.includes(o)), rand)[0];
        return { phrase: phraseIntrus(r.modele), reponse: intrus, choix: melanger([intrus, ...deux], rand), donnees: { modele: r.modele, intrus: true } };
      }
      const r = RIMES[Math.floor(rand() * RIMES.length)];
      const reponse = r.avec[Math.floor(rand() * r.avec.length)];
      const autres = melanger(TOUS.filter((o) => !r.avec.includes(o)), rand).slice(0, 2);
      return { phrase: phraseRime(r.modele), reponse, choix: melanger([reponse, ...autres], rand), donnees: { modele: r.modele } };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <Objet id={x} taille={72} />,
  libelle: (x) => NOM[x],
  correction: (q) => (q.donnees.intrus ? CORRECTION_INTRUS : correctionRime(q.reponse, q.donnees.modele)),
  phrases: () => [...RIMES.flatMap((r) => [phraseRime(r.modele), ...r.avec.map((o) => correctionRime(o, r.modele))]), ...RIMES.slice(0, 2).map((r) => phraseIntrus(r.modele)), CORRECTION_INTRUS],
};

/* ---------- Reforme le mot (GS, sons et lettres) ---------- */
// Le renard dit un mot syllabe par syllabe ; l'enfant touche le dessin.

const SYLLABES: Record<ObjetDessin, string[]> = {
  pomme: ["po", "mme"], ballon: ["ba", "llon"], poisson: ["poi", "sson"], etoile: ["é", "toile"], fraise: ["frai", "se"],
  carotte: ["ca", "ro", "tte"], coccinelle: ["co", "cci", "ne", "lle"], papillon: ["pa", "pi", "llon"], champignon: ["cham", "pi", "gnon"], nounours: ["nou", "nours"],
};
/** Écrit pour être dit : des points de suspension marquent les pauses entre syllabes. */
const DITES: Record<ObjetDessin, string> = {
  pomme: "po… me", ballon: "ba… lon", poisson: "poi… son", etoile: "é… toile", fraise: "frè… ze", carotte: "ka… ro… te", coccinelle: "ko… ksi… nè… le", papillon: "pa… pi… yon", champignon: "chan… pi… gnon", nounours: "nou… nourse",
};
export const phraseReforme = (o: ObjetDessin) => `Écoute bien : ${DITES[o]}. Quel mot as-tu entendu ?`;

export const REFORME_LE_MOT: JeuChoixDef<null, ObjetDessin> = {
  id: "reforme-le-mot",
  ecoute: true,
  titre: "Reforme le mot",
  generer: (_classe, _couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const reponse = TOUS[Math.floor(rand() * TOUS.length)];
      // Leurres : des mots qui ont le même nombre de syllabes, si possible.
      const memes = TOUS.filter((o) => o !== reponse && SYLLABES[o].length === SYLLABES[reponse].length);
      const autres = melanger([...melanger(memes, rand), ...melanger(TOUS.filter((o) => o !== reponse && !memes.includes(o)), rand)], rand).slice(0, 2);
      return { phrase: phraseReforme(reponse), affiche: "Écoute le renard et touche le mot qu'il dit en morceaux.", reponse, choix: melanger([reponse, ...autres], rand), donnees: null };
    }),
  dessin: () => <div class="consigne-seule" aria-hidden="true" />,
  rendreChoix: (x) => <Objet id={x} taille={72} />,
  libelle: (x) => NOM[x],
  correction: (q) => `Presque ! C'était ${NOM[q.reponse]}.`,
  phrases: () => TOUS.flatMap((o) => [phraseReforme(o), `Presque ! C'était ${NOM[o]}.`]),
};

/* ---------- Accorde ! (CP, écriture) ---------- */
// Choisir la forme du mot qui s'accorde : singulier, pluriel, masculin, féminin.

const ACCORDS: Array<{ avant: string; apres: string; reponse: string; leurres: string[] }> = [
  { avant: "Les", apres: "aboient.", reponse: "chiens", leurres: ["chien", "chienne"] },
  { avant: "Une", apres: "chante.", reponse: "amie", leurres: ["ami", "amis"] },
  { avant: "Des", apres: "volent.", reponse: "oiseaux", leurres: ["oiseau", "oiseaus"] },
  { avant: "Mes", apres: "sont gentilles.", reponse: "amies", leurres: ["amie", "ami"] },
  { avant: "La", apres: "arrose ses fleurs.", reponse: "voisine", leurres: ["voisin", "voisines"] },
  { avant: "Les poules", apres: "dans la cour.", reponse: "picorent", leurres: ["picore", "picores"] },
  { avant: "Le chat", apres: "sur le lit.", reponse: "dort", leurres: ["dorment", "dors"] },
  { avant: "Deux", apres: "courent.", reponse: "lapins", leurres: ["lapin", "lapine"] },
  { avant: "Ma sœur est très", apres: ".", reponse: "grande", leurres: ["grand", "grands"] },
  { avant: "Les fleurs sont", apres: ".", reponse: "jolies", leurres: ["joli", "jolie"] },
  { avant: "Mon frère est", apres: ".", reponse: "content", leurres: ["contente", "contents"] },
  { avant: "Les enfants", apres: "au ballon.", reponse: "jouent", leurres: ["joue", "joues"] },
];
/** Ceinture rouge : l'accord porte sur plusieurs mots à la fois, ou loin du nom. */
const ACCORDS_ROUGE: typeof ACCORDS = [
  { avant: "Les petites filles", apres: "dans la cour.", reponse: "chantent", leurres: ["chante", "chantes"] },
  { avant: "Mes deux chattes sont", apres: ".", reponse: "noires", leurres: ["noir", "noire"] },
  { avant: "Ces pommes sont", apres: ".", reponse: "mûres", leurres: ["mûr", "mûre"] },
  { avant: "Le chien et le chat", apres: "ensemble.", reponse: "jouent", leurres: ["joue", "joues"] },
  { avant: "Les vieilles maisons sont", apres: ".", reponse: "grandes", leurres: ["grande", "grands"] },
  { avant: "Ma tante et ma cousine sont", apres: ".", reponse: "contentes", leurres: ["content", "contents"] },
  { avant: "Des oiseaux bleus", apres: "dans le ciel.", reponse: "volent", leurres: ["vole", "voles"] },
  { avant: "Toutes les", apres: "sont ouvertes.", reponse: "fenêtres", leurres: ["fenêtre", "fenêtrent"] },
];
export const PHRASE_ACCORDE = "Choisis le mot bien accordé.";

export const ACCORDE: JeuChoixDef<{ avant: string; apres: string }, string> = {
  id: "accorde",
  titre: "Accorde !",
  texte: true,
  generer: (_classe, couleur, n, rand: Rand = Math.random) => {
    const b = melanger(couleur === "rouge" ? ACCORDS_ROUGE : ACCORDS, rand);
    return Array.from({ length: n }, (_, k) => {
      const a = b[k % b.length];
      return { phrase: PHRASE_ACCORDE, reponse: a.reponse, choix: melanger([a.reponse, ...a.leurres], rand), donnees: { avant: a.avant, apres: a.apres } };
    });
  },
  dessin: (q) => (
    <div class="mot-flash phrase">
      <span>{q.donnees.avant.replace(/ (\S+)$/, "\u00a0$1")}&nbsp;</span>
      <span class="trou-mot" />
      <span>{q.donnees.apres.startsWith(".") ? "" : " "}{q.donnees.apres}</span>
    </div>
  ),
  correction: () => "Presque ! Regarde avec quel mot il s'accorde.",
  phrases: () => [PHRASE_ACCORDE, "Presque ! Regarde avec quel mot il s'accorde."],
};

/* ---------- Les opérations posées (CP, calcul) ---------- */
// Additions posées en colonnes, avec ou sans retenue (repère officiel : P4 ou P5).

export const PHRASE_POSEE = "Calcule l'addition posée.";

export const OPERATIONS_POSEES: JeuChoixDef<{ a: number; b: number }, number> = {
  id: "operations-posees",
  titre: "Les opérations posées",
  generer: (_classe, couleur, n, rand: Rand = Math.random) =>
    Array.from({ length: n }, () => {
      const retenue = couleur !== "verte" && rand() < 0.6;
      let a: number, b: number;
      do {
        a = entre(rand, 11, 69);
        b = entre(rand, 11, 99 - a);
      } while ((a % 10) + (b % 10) >= 10 !== retenue);
      const reponse = a + b;
      // Piège : oublier la retenue (10 de moins).
      return { phrase: PHRASE_POSEE, reponse, choix: troisChoix(reponse, 0, 100, rand, [retenue ? reponse - 10 : reponse + 10, reponse + 1].filter((x) => x <= 100)), donnees: { a, b } };
    }),
  dessin: (q) => (
    <div class="posee" aria-label={`${q.donnees.a} plus ${q.donnees.b}`}>
      <span />
      <span>{Math.floor(q.donnees.a / 10)}</span>
      <span>{q.donnees.a % 10}</span>
      <span>+</span>
      <span>{Math.floor(q.donnees.b / 10)}</span>
      <span>{q.donnees.b % 10}</span>
      <span class="barre-posee" />
      <span />
      <span class="trou-case">?</span>
      <span class="trou-case">?</span>
    </div>
  ),
  phrases: () => [PHRASE_POSEE],
};
