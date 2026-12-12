import type { JSX } from "preact";
import { contenuObjet, type ObjetDessin } from "./objets-svg";
import { contenuSciences, type DessinSciences } from "./dessins-sciences";

// Une vignette par jeu, pour que le chemin du jour se lise sans savoir lire.
// Trois sortes : un objet dessiné, un petit pictogramme, ou quelques caractères
// sur une pastille de la couleur du domaine.

const E = "#1f2a3c";
const t = { stroke: E, "stroke-width": 2, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };

const PICTOS: Record<string, JSX.Element> = {
  globe: (
    <g>
      <circle cx="24" cy="24" r="18" fill="#6fb3ee" {...t} />
      <path d="M14 14c5-2 9 0 10 4s-3 6-6 9-6 2-7-2 0-9 3-11zM28 26c4-1 8 1 8 5s-4 7-7 6-4-10-1-11zM30 10c3 0 6 2 5 4s-5 1-6-1 0-3 1-3z" fill="#8fd16a" stroke="#1f2a3c" stroke-width="1.2" stroke-linejoin="round" />
      <circle cx="24" cy="24" r="18" fill="none" {...t} />
    </g>
  ),
  cube: (
    <g>
      <path d="M8 40 h24 v-24 h-24 z" fill="#7cc6ee" {...t} />
      <path d="M8 16 l10 -9 h24 l-10 9 z" fill="#b9e2f7" {...t} />
      <path d="M32 40 l10 -9 v-24 l-10 9 z" fill="#4fa3d6" {...t} />
    </g>
  ),
  fraction: (
    <g>
      <circle cx="24" cy="24" r="18" fill="#fff" {...t} />
      <path d="M24 24 V6 A18 18 0 0 1 42 24 Z" fill="#e8743b" {...t} />
      <path d="M6 24 H42 M24 6 V42" {...t} />
    </g>
  ),
  symetrie: (
    <g>
      <path d="M24 10 C14 4 4 10 8 20 C10 26 18 26 24 24 Z" fill="#4a8be8" {...t} />
      <path d="M24 24 C18 26 10 30 12 38 C14 44 22 40 24 34 Z" fill="#4a8be8" {...t} />
      <path d="M24 10 C34 4 44 10 40 20 C38 26 30 26 24 24 Z" fill="#7cc6ee" {...t} />
      <path d="M24 24 C30 26 38 30 36 38 C34 44 26 40 24 34 Z" fill="#7cc6ee" {...t} />
      <path d="M24 3 V45" stroke="#e0453a" stroke-width="2.4" stroke-dasharray="4 3" />
    </g>
  ),
  jetons: (
    <g>
      {[0, 1, 2].map((l) => [0, 1, 2, 3].map((c) => <circle key={`${l}${c}`} cx={9 + c * 10} cy={14 + l * 10} r="4" fill="#e8743b" {...t} stroke-width="1.5" />))}
    </g>
  ),
  chrono: (
    <g>
      <rect x="20" y="4" width="8" height="6" rx="2" fill="#e8743b" {...t} />
      <circle cx="24" cy="27" r="17" fill="#fff" {...t} />
      <path d="M24 27 V16 M24 27 L32 31" {...t} stroke-width="2.6" />
    </g>
  ),
  maison: (
    <g>
      <path d="M4 22 L24 6 L44 22 Z" fill="#e8743b" {...t} />
      <rect x="9" y="22" width="30" height="20" fill="#fff8ee" {...t} />
      <text x="24" y="20" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="11" fill="#fff">
        10
      </text>
      <path d="M9 32 H39" stroke="#c9d6e2" stroke-width="2" stroke-dasharray="3 2" />
    </g>
  ),
  barres: (
    <g>
      <rect x="8" y="6" width="8" height="36" rx="2" fill="#4a8be8" {...t} />
      <rect x="20" y="6" width="8" height="36" rx="2" fill="#4a8be8" {...t} />
      <rect x="32" y="34" width="8" height="8" rx="2" fill="#f6c343" {...t} />
      <rect x="32" y="24" width="8" height="8" rx="2" fill="#f6c343" {...t} />
    </g>
  ),
  intrus: (
    <g>
      <circle cx="12" cy="14" r="7" fill="#4a8be8" {...t} />
      <circle cx="34" cy="14" r="7" fill="#4a8be8" {...t} />
      <circle cx="12" cy="34" r="7" fill="#4a8be8" {...t} />
      <path d="M34 26 L42 41 H26 Z" fill="#e0453a" {...t} />
    </g>
  ),
  formes: (
    <g>
      <rect x="4" y="24" width="18" height="18" rx="2" fill="#4a8be8" {...t} />
      <circle cx="35" cy="33" r="9" fill="#f6c343" {...t} />
      <path d="M24 4 L34 22 H14 Z" fill="#e0453a" {...t} />
    </g>
  ),
  perles: (
    <g>
      <path d="M2 24 H46" {...t} />
      {[["#4a8be8", 8], ["#e0453a", 19], ["#4a8be8", 30]].map(([c, x]) => (
        <circle cx={x as number} cy="24" r="6" fill={c as string} {...t} />
      ))}
      <rect x="35" y="17" width="12" height="14" rx="4" fill="#fdf0e6" stroke="#e8743b" stroke-width="1.8" stroke-dasharray="3 2" />
    </g>
  ),
  ecoute: (
    <g>
      <path d="M8 18 h8 l10 -9 v30 l-10 -9 h-8 z" fill="#e8743b" {...t} />
      <path d="M32 16 a10 10 0 0 1 0 16 M36 10 a17 17 0 0 1 0 28" fill="none" {...t} />
    </g>
  ),
  crayons: (
    <g>
      <rect x="8" y="14" width="8" height="30" fill="#e0453a" {...t} />
      <path d="M8 14 L12 4 L16 14 Z" fill="#f2d3a8" {...t} />
      <rect x="22" y="22" width="8" height="22" fill="#4a8be8" {...t} />
      <path d="M22 22 L26 12 L30 22 Z" fill="#f2d3a8" {...t} />
      <rect x="36" y="30" width="8" height="14" fill="#5cbf60" {...t} />
      <path d="M36 30 L40 20 L44 30 Z" fill="#f2d3a8" {...t} />
    </g>
  ),
  livre: (
    <g>
      <path d="M24 12 C18 8 9 8 4 10 V40 C9 38 18 38 24 42 C30 38 39 38 44 40 V10 C39 8 30 8 24 12 Z" fill="#fff" {...t} />
      <path d="M24 12 V42 M9 18 h10 M9 24 h10 M29 18 h10 M29 24 h10" {...t} stroke-width="1.6" />
    </g>
  ),
  horloge: (
    <g>
      <circle cx="24" cy="24" r="19" fill="#fff" {...t} />
      <path d="M24 24 V10 M24 24 L33 24" {...t} stroke-width="2.8" />
      <circle cx="24" cy="24" r="2" fill={E} />
    </g>
  ),
  train: (
    <g>
      <rect x="2" y="16" width="16" height="16" rx="3" fill="#e0453a" {...t} />
      <rect x="20" y="20" width="12" height="12" rx="2" fill="#5cbf60" {...t} />
      <rect x="34" y="20" width="12" height="12" rx="2" fill="#4a8be8" {...t} />
      {[8, 26, 40].map((x) => (
        <circle cx={x} cy="36" r="3.5" fill={E} />
      ))}
    </g>
  ),
  chapeau: (
    <g>
      <ellipse cx="24" cy="38" rx="21" ry="5" fill="#3d4b60" {...t} />
      <path d="M12 38 V14 C12 8 36 8 36 14 V38 Z" fill="#3d4b60" {...t} />
      <rect x="12" y="28" width="24" height="5" fill="#e0453a" />
    </g>
  ),
  de: (
    <g>
      <rect x="6" y="6" width="36" height="36" rx="8" fill="#fff" {...t} />
      {[[15, 15], [24, 24], [33, 33], [33, 15], [15, 33]].map(([x, y]) => (
        <circle cx={x} cy={y} r="3.4" fill={E} />
      ))}
    </g>
  ),
  regle: (
    <g>
      <rect x="2" y="26" width="44" height="14" rx="2" fill="#fbe9b7" {...t} />
      {[6, 12, 18, 24, 30, 36, 42].map((x, k) => (
        <path d={`M${x} 26 v${k % 2 ? 4 : 7}`} {...t} stroke-width="1.4" />
      ))}
      <rect x="6" y="12" width="26" height="8" fill="#4a8be8" {...t} />
      <path d="M32 12 L40 16 L32 20 Z" fill="#f2d3a8" {...t} />
    </g>
  ),
  droite: (
    <g>
      <path d="M4 30 H44" {...t} />
      {[4, 12, 20, 28, 36, 44].map((x) => (
        <path d={`M${x} 25 V35`} {...t} />
      ))}
      <path d="M28 20 l-5 -9 h10 z" fill="#e8743b" {...t} />
    </g>
  ),
  diagramme: (
    <g>
      <path d="M6 42 H44 M6 42 V6" {...t} />
      <rect x="11" y="20" width="8" height="22" fill="#e0453a" {...t} />
      <rect x="23" y="10" width="8" height="32" fill="#4a8be8" {...t} />
      <rect x="35" y="28" width="8" height="14" fill="#f6c343" {...t} />
    </g>
  ),
  piece: (
    <g>
      <circle cx="18" cy="28" r="14" fill="#f6c343" {...t} />
      <circle cx="18" cy="28" r="8" fill="#d9dde3" />
      <rect x="24" y="8" width="22" height="14" rx="3" fill="#f2a6a0" {...t} />
      <text x="18" y="32" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="11" fill={E}>
        €
      </text>
    </g>
  ),
  tangram: (
    <g>
      <rect x="4" y="4" width="40" height="40" fill="#fff" {...t} />
      <path d="M4 4 L44 4 L4 44 Z" fill="#4a8be8" {...t} />
      <path d="M44 44 L24 24 L44 4 Z" fill="#f6c343" {...t} />
    </g>
  ),
  assiettes: (
    <g>
      <ellipse cx="14" cy="32" rx="11" ry="7" fill="#fff" {...t} />
      <ellipse cx="34" cy="32" rx="11" ry="7" fill="#fff" {...t} />
      <circle cx="14" cy="30" r="3.5" fill="#e0453a" />
      <circle cx="34" cy="30" r="3.5" fill="#e0453a" />
      <circle cx="24" cy="14" r="4" fill="#e0453a" {...t} stroke-width="1.4" />
    </g>
  ),
  motif: (
    <g>
      <circle cx="8" cy="24" r="5" fill="#e0453a" {...t} />
      <rect x="15" y="19" width="10" height="10" rx="2" fill="#4a8be8" {...t} />
      <circle cx="32" cy="24" r="5" fill="#e0453a" {...t} />
      <circle cx="43" cy="24" r="5" fill="#e0453a" {...t} />
    </g>
  ),
  cursive: (
    <g>
      <path d="M6 40 H44" stroke="#9bb6cc" stroke-width="1.4" />
      <path d="M6 36 C14 32 24 20 25 12 C26 4 18 4 18 14 C18 26 18 36 25 39 C31 41 37 37 42 33" fill="none" stroke="#e8743b" stroke-width="3.4" stroke-linecap="round" />
      <circle cx="6" cy="36" r="3" fill="#2f9e6e" />
    </g>
  ),
};

type Def = { objet: ObjetDessin } | { sciences: DessinSciences } | { picto: keyof typeof PICTOS } | { texte: string };

const VIGNETTES: Record<string, Def> = {
  "calcul-flash": { texte: "3+4" },
  "defi-chrono": { picto: "chrono" },
  "calculs-2-termes": { texte: "8+5" },
  "premieres-equations": { texte: "?=7" },
  "operations-posees": { texte: "+12" },
  "compte-les-objets": { objet: "pomme" },
  "qui-en-a-le-plus": { objet: "fraise" },
  "maisons-du-nombre": { picto: "maison" },
  "enigmes-du-renard": { texte: "?" },
  "problemes-du-renard": { objet: "carotte" },
  "dizaines-et-unites": { picto: "barres" },
  crocodile: { texte: "<>" },
  "quelle-forme": { picto: "formes" },
  "collier-de-perles": { picto: "perles" },
  "tape-les-syllabes": { picto: "ecoute" },
  "jeu-des-syllabes": { texte: "ma" },
  "premieres-lectures": { objet: "lune" },
  "les-couleurs": { objet: "ballon" },
  "mon-prenom": { texte: "LÉA" },
  "premieres-lettres": { texte: "Ff" },
  "autant-que": { texte: "3=3" },
  "lecture-flash": { texte: "lit" },
  "compose-le-mot": { texte: "_le" },
  "complete-la-suite": { texte: "1 2 _" },
  "lettres-jumelles": { texte: "b d" },
  "son-cache": { objet: "ballon" },
  "grand-long-lourd": { picto: "crayons" },
  "lettre-manquante": { texte: "_a" },
  "dictee-du-renard": { texte: "chat" },
  "remets-la-phrase": { texte: "Aa." },
  "trouve-le-bon-article": { texte: "le la" },
  conjugue: { texte: "suis" },
  "lis-et-comprends": { picto: "livre" },
  "quelle-heure": { picto: "horloge" },
  "train-des-animaux": { picto: "train" },
  "sous-le-chapeau": { picto: "chapeau" },
  "partage-du-gouter": { picto: "assiettes" },
  "trouve-l-intrus": { picto: "intrus" },
  "majuscule-minuscule": { texte: "Aa" },
  "trouve-le-bon-son": { texte: "on" },
  "dictee-de-nombres": { texte: "47" },
  "droite-graduee": { picto: "droite" },
  "boutique-du-renard": { picto: "piece" },
  "regle-du-renard": { picto: "regle" },
  "diagramme-du-renard": { picto: "diagramme" },
  "somme-de-fruits": { objet: "pomme" },
  "jeu-de-l-oie": { picto: "de" },
  "comptine-du-renard": { texte: "1 2 3" },
  "mots-qui-riment": { objet: "poisson" },
  "reforme-le-mot": { objet: "papillon" },
  accorde: { texte: "-s" },
  "histoires-du-renard": { picto: "livre" },
  "repete-avec-moi": { picto: "motif" },
  "puzzles-tangram": { picto: "tangram" },
  "trace-la-lettre": { picto: "cursive" },
  "le-mot-juste": { texte: "≠" },
  "ordre-alphabetique": { texte: "abc" },
  "familles-de-mots": { texte: "-ier" },
  "tri-des-mots": { texte: "nom" },
  "detective-de-la-phrase": { texte: "Qui ?" },
  "le-bon-petit-mot": { texte: "a à" },
  "les-verbes-du-renard": { texte: "-ent" },
  "le-type-de-phrase": { texte: ". ? !" },
  "centaines-dizaines-unites": { texte: "347" },
  "tables-du-renard": { picto: "jetons" },
  "fractions-en-parts": { picto: "fraction" },
  symetrie: { picto: "symetrie" },
  "mesurer-et-peser": { picto: "regle" },
  "les-solides": { picto: "cube" },
  "rangs-et-suites": { texte: "17e" },
  "les-milliers": { texte: "4 635" },
  "fractions-ce2": { texte: "¾" },
  "operations-ce2": { texte: "÷ ×" },
  "mesures-ce2": { picto: "regle" },
  "figures-ce2": { texte: "◇ △" },
  "conjugaison-ce2": { texte: "-ons" },
  "grammaire-ce2": { texte: "ne pas" },
  "accords-ce2": { texte: "-aux" },
  "vocabulaire-ce2": { texte: "Aa" },
  "anglais-ou-est": { objet: "chat" },
  "anglais-couleurs": { texte: "red" },
  "anglais-nombres": { texte: "one" },
  "anglais-lettres": { texte: "ABC" },
  "anglais-jours": { texte: "Mon" },
  "anglais-emotions": { texte: "☺" },
  "anglais-ou-ballon": { objet: "ballon" },
  "sciences-vivant": { sciences: "pousse" },
  "sciences-corps": { sciences: "plie" },
  "sciences-aliments": { sciences: "fromage" },
  "sciences-balance": { sciences: "plume" },
  "sciences-eau": { sciences: "glacons" },
  "sciences-thermometre": { texte: "°C" },
  "sciences-objets": { sciences: "ciseaux" },
  "sciences-gestes": { sciences: "savon" },
  "sciences-peser": { sciences: "piece" },
  "sciences-matiere-ce2": { sciences: "sablier" },
  "sciences-grandir": { sciences: "chenille" },
  "sciences-animaux-ce2": { sciences: "oiseau" },
  "sciences-corps-ce2": { sciences: "plie" },
  "sciences-numerique": { sciences: "ordinateur" },
  "sciences-etats": { sciences: "glacons" },
  "sciences-electricite": { sciences: "ampouleAllumee" },
  "sciences-plantes": { sciences: "pousse" },
  "sciences-sens": { sciences: "oeil" },
  "sciences-repas": { sciences: "yaourt" },
  "sciences-dents": { sciences: "molaire" },
  "sciences-robot": { texte: "↑↻" },
  "histoire-geo-saisons": { sciences: "automne" },
  "histoire-geo-calendrier": { sciences: "reveil" },
  "histoire-geo-avant-apres": { sciences: "sablier" },
  "histoire-geo-se-reperer": { sciences: "maisonDessus" },
  "histoire-geo-monde": { picto: "globe" },
  "histoire-geo-passe": { sciences: "photo" },
  "histoire-geo-prehistoire": { sciences: "mammouth" },
  "histoire-geo-rome": { sciences: "temple" },
  "histoire-geo-royaume": { sciences: "chateauFort" },
  "histoire-geo-france": { sciences: "tourEiffel" },
  "histoire-geo-paysages": { sciences: "lotissement" },
  "histoire-geo-periodes": { sciences: "heaume" },
  "histoire-geo-traces": { sciences: "fossile" },
  "histoire-geo-villes": { sciences: "ville" },
  "histoire-geo-milieux": { sciences: "montagne" },
};

export function Vignette({ jeuId, taille = 48 }: { jeuId: string; taille?: number }) {
  const v = VIGNETTES[jeuId] ?? { texte: "?" };
  if ("objet" in v) return <svg class="vignette" viewBox="0 0 64 64" width={taille} height={taille} aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuObjet(v.objet) }} />;
  if ("sciences" in v) return <svg class="vignette" viewBox="0 0 64 64" width={taille} height={taille} aria-hidden="true" dangerouslySetInnerHTML={{ __html: contenuSciences(v.sciences) }} />;
  if ("picto" in v)
    return (
      <svg class="vignette" viewBox="0 0 48 48" width={taille} height={taille} aria-hidden="true">
        {PICTOS[v.picto]}
      </svg>
    );
  const n = v.texte.length;
  return (
    <svg class="vignette" viewBox="0 0 48 48" width={taille} height={taille} aria-hidden="true">
      <rect x="2" y="6" width="44" height="36" rx="12" fill="var(--domaine, #3f7fe0)" />
      <text x="24" y="31" text-anchor="middle" font-family="Grandstander, Nunito, sans-serif" font-weight="900" font-size={n <= 2 ? 22 : n <= 3 ? 17 : 13} fill="#fff">
        {v.texte}
      </text>
    </svg>
  );
}

export const JEUX_AVEC_VIGNETTE = Object.keys(VIGNETTES);
