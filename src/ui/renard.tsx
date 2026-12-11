import { createContext } from "preact";
import { useContext } from "preact/hooks";
import type { ComponentChildren } from "preact";
import type { Couleur, Cycle } from "../domain/types";
import { COULEUR_HEX } from "./dessins";

// Le renard grandit avec l'enfant (choix du 11 décembre) :
// - maternelle : le renardeau (grosse tête, grands yeux, oreilles rondes) ;
// - CP, CE1, CE2 : le judoka, en kimono, avec la ceinture de l'enfant ;
// - CM1, CM2 : le grand frère, plus élancé, en tenue de sport.
// En petit (moins de 100 px), on ne montre que sa tête ; en grand, il est en pied.
// Chaque partie est un groupe animé en CSS (voir « Le renard vivant » dans styles.css).

export type Humeur = "neutre" | "content" | "encourage" | "reflechit" | "dort";

/** Le cycle de l'enfant et sa plus belle ceinture, pour habiller le renard partout sans les passer à la main. */
export const ContexteRenard = createContext<{ cycle: Cycle; ceinture: Couleur }>({ cycle: 2, ceinture: "blanche" });

export function FournisseurRenard({ cycle, ceinture, children }: { cycle: Cycle; ceinture: Couleur; children: ComponentChildren }) {
  return <ContexteRenard.Provider value={{ cycle, ceinture }}>{children}</ContexteRenard.Provider>;
}

const ENCRE = "#2C2C2A";
const ORANGE = "#E8743B";
const CREME = "#FDFBF6";
const OREILLE = "#F9CDB0";
const BRUN = "#5B3A2A";
const KIMONO = "#f7f9fc";
const trait = { stroke: ENCRE, "stroke-width": 2.6, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };

interface Forme {
  tete: string;
  masque: string;
  oreille: string;
  oreilleIn: string;
  /** Yeux : hauteur, rayon, demi-écart. */
  ey: number;
  er: number;
  ex: number;
  nez: number;
  bouche: number;
  amande?: boolean;
  /** Pivot des oreilles (oreille gauche ; la droite est symétrique). */
  pivot: [number, number];
}

const FORMES: Record<"bebe" | "ronde" | "pointue", Forme> = {
  ronde: {
    tete: "M50 26 C26 26 14 44 14 58 C14 76 32 88 50 88 C68 88 86 76 86 58 C86 44 74 26 50 26 Z",
    masque: "M16 63 C24 74 38 80 50 88 C62 80 76 74 84 63 C74 67 62 67 50 75 C38 67 26 67 16 63 Z",
    oreille: "M24 40 L16 9 L45 29 Z",
    oreilleIn: "M25 34 L21 16 L38 29 Z",
    ey: 56, er: 4.8, ex: 13, nez: 73, bouche: 78, pivot: [32, 36],
  },
  bebe: {
    tete: "M50 24 C22 24 9 44 9 61 C9 79 28 91 50 91 C72 91 91 79 91 61 C91 44 78 24 50 24 Z",
    masque: "M11 66 C20 78 36 84 50 91 C64 84 80 78 89 66 C78 70 64 70 50 79 C36 70 22 70 11 66 Z",
    oreille: "M22 42 C12 30 13 15 20 11 C29 12 38 21 43 30 Z",
    oreilleIn: "M23 35 C17 27 18 19 22 17 C28 19 33 24 36 30 Z",
    ey: 61, er: 6.8, ex: 15, nez: 77, bouche: 82, pivot: [32, 36],
  },
  pointue: {
    tete: "M50 24 C30 24 18 40 18 56 C18 70 34 84 50 93 C66 84 82 70 82 56 C82 40 70 24 50 24 Z",
    masque: "M20 61 C28 72 40 81 50 93 C60 81 72 72 80 61 C70 66 60 66 50 74 C40 66 30 66 20 61 Z",
    oreille: "M26 36 L20 2 L46 26 Z",
    oreilleIn: "M27 30 L24 10 L39 26 Z",
    ey: 54, er: 4.2, ex: 12, nez: 80, bouche: 85, amande: true, pivot: [34, 32],
  },
};

/** Le symétrique gauche-droite d'un chemin (coordonnées absolues seulement). */
const miroir = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${+(100 - parseFloat(x)).toFixed(1)} ${y}`);

function Visage({ f, humeur }: { f: Forme; humeur: Humeur }) {
  const g = 50 - f.ex;
  const d = 50 + f.ex;
  const { ey: y, er: r, bouche: b } = f;
  const oeil = (x: number, yy: number, rr: number) =>
    f.amande ? <ellipse cx={x} cy={yy} rx={rr * 0.85} ry={rr * 1.15} fill={ENCRE} /> : <circle cx={x} cy={yy} r={rr} fill={ENCRE} />;
  const reflet = (x: number, yy: number, rr: number) => <circle cx={x + rr * 0.35} cy={yy - rr * 0.4} r={rr * 0.32} fill="#fff" />;
  const ligne = { fill: "none", stroke: ENCRE, "stroke-linecap": "round" as const };
  const arc = (x: number, haut: boolean) => (
    <path d={`M${x - r * 1.3} ${y + (haut ? 1 : -1)} q${r * 1.3} ${haut ? -r * 1.5 : r * 1.2} ${r * 2.6} 0`} {...ligne} stroke-width="3.4" />
  );
  const joues = (
    <>
      <ellipse cx={g - 7} cy={y + 10} rx="5" ry="3" fill="#F2A6A0" opacity=".75" />
      <ellipse cx={d + 7} cy={y + 10} rx="5" ry="3" fill="#F2A6A0" opacity=".75" />
    </>
  );
  let yeux, reste;
  if (humeur === "content") {
    yeux = (
      <>
        {arc(g, true)}
        {arc(d, true)}
      </>
    );
    reste = (
      <>
        {joues}
        <path d={`M42.5 ${b - 1} Q50 ${b + 10} 57.5 ${b - 1} Z`} fill="#8E3B36" {...trait} stroke-width="2.4" />
        <path d={`M46 ${b + 3.6} q4 -2.6 8 0`} fill="#F28B82" />
      </>
    );
  } else if (humeur === "encourage") {
    const R = r * 1.12;
    yeux = (
      <>
        {oeil(g, y, R)}
        {oeil(d, y, R)}
        {reflet(g, y, R)}
        {reflet(d, y, R)}
      </>
    );
    reste = (
      <>
        <path d={`M${g - 5} ${y - r - 5} q5 -4 10 0 M${d - 5} ${y - r - 5} q5 -4 10 0`} {...ligne} stroke-width="2.6" />
        {joues}
        <path d={`M45 ${b} q5 4.5 10 0`} {...ligne} stroke-width="2.8" />
      </>
    );
  } else if (humeur === "reflechit") {
    yeux = (
      <>
        {oeil(g + 2, y - 2, r)}
        {oeil(d + 2, y - 2, r)}
        <circle cx={g + 3.4} cy={y - 3.8} r={r * 0.3} fill="#fff" />
        <circle cx={d + 3.4} cy={y - 3.8} r={r * 0.3} fill="#fff" />
      </>
    );
    reste = (
      <>
        <path d={`M${d - 5} ${y - r - 7} q5 -5 10 -1`} {...ligne} stroke-width="2.6" />
        <path d={`M46 ${b + 1} q5 -2 9 1`} {...ligne} stroke-width="2.8" />
      </>
    );
  } else if (humeur === "dort") {
    yeux = (
      <>
        {arc(g, false)}
        {arc(d, false)}
      </>
    );
    reste = (
      <>
        <ellipse cx="50" cy={b + 2} rx="2.6" ry="3" fill={ENCRE} />
        <text class="r-z" x="78" y="22" font-family="Grandstander, sans-serif" font-weight="900" font-size="17" fill="#3f7fe0">
          z
          <tspan font-size="12" dx="1" dy="-7">
            z
          </tspan>
        </text>
      </>
    );
  } else {
    yeux = (
      <>
        {oeil(g, y, r)}
        {oeil(d, y, r)}
        {reflet(g, y, r)}
        {reflet(d, y, r)}
      </>
    );
    reste = <path d={`M44 ${b} q3 3 6 0 q3 3 6 0`} {...ligne} stroke-width="2.6" />;
  }
  return (
    <>
      <g class="r-yeux" style={{ transformOrigin: `50px ${y}px` }}>
        {yeux}
      </g>
      {reste}
      <ellipse cx="50" cy={f.nez} rx="4.6" ry="3.3" fill={ENCRE} />
      <ellipse cx="48.6" cy={f.nez - 1.2} rx="1.4" ry=".9" fill="#fff" opacity=".7" />
    </>
  );
}

/** La tête, dans un repère 100 × 100. */
function Tete({ f, humeur }: { f: Forme; humeur: Humeur }) {
  const [px, py] = f.pivot;
  return (
    <g class="r-corps">
      <g class="r-oreille r-oreille-g" style={{ transformOrigin: `${px}px ${py}px` }}>
        <path d={f.oreille} fill={ORANGE} {...trait} />
        <path d={f.oreilleIn} fill={OREILLE} />
      </g>
      <g class="r-oreille r-oreille-d" style={{ transformOrigin: `${100 - px}px ${py}px` }}>
        <path d={miroir(f.oreille)} fill={ORANGE} {...trait} />
        <path d={miroir(f.oreilleIn)} fill={OREILLE} />
      </g>
      <path d={f.tete} fill={ORANGE} {...trait} />
      <path d={f.masque} fill={CREME} />
      <path d={f.tete} fill="none" {...trait} />
      <path d="M30 38 C36 32 44 30 50 30" fill="none" stroke="#F6A26B" stroke-width="3" stroke-linecap="round" />
      <Visage f={f} humeur={humeur} />
    </g>
  );
}

function Queue({ gauche = false, pied = 128 }: { gauche?: boolean; pied?: number }) {
  return (
    <g transform={gauche ? "translate(120 0) scale(-1 1)" : undefined}>
      <g class="r-queue" style={{ transformOrigin: `80px ${pied - 6}px` }}>
        <path d={`M80 ${pied} C104 ${pied + 4} 116 110 108 86 C104 74 92 76 94 88 C98 104 92 116 78 118 Z`} fill={ORANGE} {...trait} />
        <path d="M108 86 C104 74 92 76 94 88 C96 92 102 92 106 88 Z" fill={CREME} {...trait} />
      </g>
    </g>
  );
}

const ombre = (cx: number, cy: number, rx: number) => <ellipse cx={cx} cy={cy} rx={rx} ry="4" fill={ENCRE} opacity=".12" />;

/** Le corps en pied (repère 120 × 142) ; la tête est posée dessus dans son propre repère. */
/** Une ceinture nouée à la taille, centrée en (60, y) : pour la remise de la ceinture. */
function CeintureTaille({ couleur, y, largeur }: { couleur: Couleur; y: number; largeur: number }) {
  const c = COULEUR_HEX[couleur];
  const g = 60 - largeur / 2;
  return (
    <g class="r-ceinture">
      <rect x={g} y={y} width={largeur} height="8" rx="3" fill={c} {...trait} />
      <path d={`M57 ${y + 8} L52 ${y + 19} L57 ${y + 20} L61 ${y + 11} Z`} fill={c} {...trait} />
      <path d={`M63 ${y + 8} L68 ${y + 19} L63 ${y + 20} L59 ${y + 11} Z`} fill={c} {...trait} />
      <rect x="54.5" y={y - 3} width="11" height="13" rx="3.5" fill={c} {...trait} />
    </g>
  );
}

function Corps({ modele, ceinture, tete, nouee = false }: { modele: "renardeau" | "judoka" | "grand"; ceinture: Couleur; tete: preact.JSX.Element; nouee?: boolean }) {
  const poseTete = (x: number, y: number, k = 1) => (
    <svg x={x} y={y} width={100 * k} height={100 * k} viewBox="0 0 100 100" overflow="visible">
      {tete}
    </svg>
  );
  if (modele === "renardeau") {
    return (
      <>
        {ombre(60, 136, 32)}
        <g class="r-queue" style={{ transformOrigin: "80px 120px" }}>
          <path d="M78 126 C98 130 108 112 100 96 C96 88 88 90 90 98 C92 108 88 116 76 118 Z" fill={ORANGE} {...trait} />
          <path d="M100 96 C96 88 88 90 90 98 C93 100 97 100 100 96 Z" fill={CREME} {...trait} />
        </g>
        <path d="M40 96 C32 108 34 126 42 133 L78 133 C86 126 88 108 80 96 Z" fill={ORANGE} {...trait} />
        <path d="M50 100 C46 110 48 124 53 131 L67 131 C72 124 74 110 70 100 C64 103 56 103 50 100 Z" fill={CREME} />
        <path d="M40 96 C32 108 34 126 42 133 L78 133 C86 126 88 108 80 96" fill="none" {...trait} />
        <ellipse cx="50" cy="133" rx="8" ry="4.6" fill={BRUN} {...trait} />
        <ellipse cx="70" cy="133" rx="8" ry="4.6" fill={BRUN} {...trait} />
        {nouee && <CeintureTaille couleur={ceinture} y={112} largeur={50} />}
        {poseTete(3, -4, 1.14)}
      </>
    );
  }
  if (modele === "judoka") {
    const c = COULEUR_HEX[ceinture];
    return (
      <>
        {ombre(60, 138, 36)}
        <Queue gauche />
        <path d="M36 86 L22 110 L30 116 L42 98 Z" fill={KIMONO} {...trait} />
        <path d="M84 86 L98 110 L90 116 L78 98 Z" fill={KIMONO} {...trait} />
        <circle cx="25" cy="114" r="6" fill={BRUN} {...trait} />
        <circle cx="95" cy="114" r="6" fill={BRUN} {...trait} />
        <rect x="40" y="118" width="17" height="15" rx="3" fill="#eef1f6" {...trait} />
        <rect x="63" y="118" width="17" height="15" rx="3" fill="#eef1f6" {...trait} />
        <ellipse cx="48" cy="135" rx="9" ry="4.6" fill={BRUN} {...trait} />
        <ellipse cx="72" cy="135" rx="9" ry="4.6" fill={BRUN} {...trait} />
        <path d="M38 84 C46 80 74 80 82 84 L86 122 L34 122 Z" fill={KIMONO} {...trait} />
        <path d="M50 82 L60 104 L70 82" fill="none" {...trait} />
        <path d="M53 82 L60 98 L67 82 Z" fill={CREME} opacity=".9" />
        <path d="M44 88 L46 104" stroke="#d6dde8" stroke-width="2.4" stroke-linecap="round" />
        <g class="r-ceinture">
          <rect x="35" y="103" width="50" height="9" rx="3" fill={c} {...trait} />
          <path d="M57 112 L51 124 L57 125 L61 115 Z" fill={c} {...trait} />
          <path d="M63 112 L69 124 L63 125 L59 115 Z" fill={c} {...trait} />
          <rect x="54" y="100" width="12" height="14" rx="3.5" fill={c} {...trait} />
        </g>
        {poseTete(10, 0)}
      </>
    );
  }
  return (
    <>
      {ombre(60, 138, 34)}
      <Queue />
      <rect x="42" y="118" width="15" height="16" rx="3" fill="#2e3b55" {...trait} />
      <rect x="63" y="118" width="15" height="16" rx="3" fill="#2e3b55" {...trait} />
      <ellipse cx="49" cy="136" rx="9" ry="4.4" fill={KIMONO} {...trait} />
      <ellipse cx="71" cy="136" rx="9" ry="4.4" fill={KIMONO} {...trait} />
      <path d="M38 88 L28 114 L36 118 L44 100 Z" fill="#3f6fd1" {...trait} />
      <path d="M82 88 L92 114 L84 118 L76 100 Z" fill="#3f6fd1" {...trait} />
      <circle cx="31" cy="117" r="5.6" fill={BRUN} {...trait} />
      <circle cx="89" cy="117" r="5.6" fill={BRUN} {...trait} />
      <path d="M40 86 C48 82 72 82 80 86 L82 122 L38 122 Z" fill="#3f6fd1" {...trait} />
      <path d="M40 114 H80" stroke={KIMONO} stroke-width="3" />
      <path d="M50 86 C52 98 58 104 60 106 C62 104 68 98 70 86" fill="none" stroke="#f2c94c" stroke-width="2" />
      <rect x="55" y="104" width="11" height="7" rx="3.5" fill="#c9ced8" {...trait} stroke-width="2" />
      {nouee && <CeintureTaille couleur={ceinture} y={106} largeur={46} />}
      {poseTete(10, -4)}
    </>
  );
}

/**
 * Le renard. Son modèle suit le cycle de l'enfant (voir ContexteRenard) ; « ceinture »
 * force la couleur de la ceinture du judoka (écran de victoire). « enPied » vaut
 * vrai dès 100 px : en dessous, seule la tête reste lisible.
 */
export function Renard({
  taille = 48,
  humeur = "neutre",
  ceinture,
  enPied,
  cycle,
  ceintureNouee = false,
}: {
  taille?: number;
  humeur?: Humeur;
  ceinture?: Couleur;
  enPied?: boolean;
  cycle?: Cycle;
  /** Écran de victoire : le renardeau et le grand frère portent eux aussi la ceinture gagnée. */
  ceintureNouee?: boolean;
}) {
  const ctx = useContext(ContexteRenard);
  const c = cycle ?? ctx.cycle;
  const modele = c === 1 ? "renardeau" : c === 2 ? "judoka" : "grand";
  const forme = FORMES[modele === "renardeau" ? "bebe" : modele === "judoka" ? "ronde" : "pointue"];
  const pied = enPied ?? taille >= 100;
  const tete = <Tete f={forme} humeur={humeur} />;
  const classe = `renard humeur-${humeur} modele-${modele}${pied ? " en-pied" : ""}`;
  if (!pied) {
    return (
      <svg viewBox="0 0 100 100" width={taille} height={taille} aria-hidden="true" class={classe} overflow="visible">
        {/* En petit, le judoka se reconnaît à son col de kimono et à sa ceinture. */}
        {modele === "judoka" && (
          <g>
            <path d="M18 100c2-9 14-15 32-15s30 6 32 15z" fill={KIMONO} {...trait} />
            <path d="M40 85l10 13 10-13" fill="none" {...trait} />
            <rect x="26" y="95" width="48" height="7" rx="2.5" fill={COULEUR_HEX[ceinture ?? ctx.ceinture]} {...trait} />
          </g>
        )}
        {tete}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 142" width={taille} height={(taille * 142) / 120} aria-hidden="true" class={classe} overflow="visible">
      <g class="r-pied">
        <Corps modele={modele} ceinture={ceinture ?? ctx.ceinture} tete={tete} nouee={ceintureNouee} />
      </g>
    </svg>
  );
}
