import type { Couleur } from "../domain/types";

export const COULEUR_HEX: Record<Couleur, string> = {
  blanche: "#f7f9fc",
  jaune: "#f2c94c",
  orange: "#f2994a",
  verte: "#2f9e6e",
  bleue: "#3f6fd1",
  noire: "#1f2a3c",
  rouge: "#d63a2f",
};

export type Humeur = "neutre" | "content" | "encourage" | "reflechit" | "dort";

/** Le renard. « coach » : version géométrique du cycle 3. « humeur » change les yeux et la bouche. */
export function Renard({ taille = 48, coach = false, humeur = "neutre" }: { taille?: number; coach?: boolean; humeur?: Humeur }) {
  if (coach) {
    return (
      <svg viewBox="0 0 100 100" width={taille} height={taille} aria-hidden="true">
        <path d="M18 14 L40 40 L22 52 Z M82 14 L60 40 L78 52 Z" fill="#E8743B" />
        <path d="M22 40 L50 30 L78 40 L72 70 L50 88 L28 70 Z" fill="#E8743B" />
        <path d="M28 70 L50 88 L72 70 L50 62 Z" fill="#FDFBF6" />
        <path d="M36 52 l8 2 M64 52 l-8 2" stroke="#1f2a3c" stroke-width="4" stroke-linecap="round" />
        <path d="M46 70 L54 70 L50 75 Z" fill="#1f2a3c" />
      </svg>
    );
  }
  const trait = { fill: "none", stroke: "#2C2C2A", "stroke-width": 4, "stroke-linecap": "round" as const };
  const yeux = {
    neutre: (
      <>
        <circle cx="38" cy="56" r="5" fill="#2C2C2A" />
        <circle cx="62" cy="56" r="5" fill="#2C2C2A" />
      </>
    ),
    content: <path d="M32 57 q6 -7 12 0 M56 57 q6 -7 12 0" {...trait} />,
    encourage: (
      <>
        <circle cx="38" cy="56" r="5.5" fill="#2C2C2A" />
        <circle cx="62" cy="56" r="5.5" fill="#2C2C2A" />
        <circle cx="40" cy="54" r="1.8" fill="#fff" />
        <circle cx="64" cy="54" r="1.8" fill="#fff" />
      </>
    ),
    reflechit: (
      <>
        <circle cx="40" cy="52" r="5" fill="#2C2C2A" />
        <circle cx="64" cy="52" r="5" fill="#2C2C2A" />
      </>
    ),
    dort: <path d="M32 57 q6 5 12 0 M56 57 q6 5 12 0" {...trait} />,
  }[humeur];
  const bouche = {
    neutre: null,
    content: <path d="M42 72 q8 8 16 0" {...trait} stroke-width="3.5" />,
    encourage: <path d="M44 72 q6 5 12 0" {...trait} stroke-width="3.5" />,
    reflechit: <path d="M45 74 h10" {...trait} stroke-width="3.5" />,
    dort: <circle cx="50" cy="74" r="3" fill="#2C2C2A" />,
  }[humeur];
  return (
    <svg viewBox="0 0 100 100" width={taille} height={taille} aria-hidden="true" class={`renard humeur-${humeur}`} overflow="visible">
      {/* Chaque partie est un groupe animé en CSS (respiration, oreilles, clignement, réactions). */}
      <g class="r-corps">
      <path class="r-oreille r-oreille-g" d="M14 14 L42 34 L20 50 Z" fill="#E8743B" />
      <path class="r-oreille r-oreille-d" d="M86 14 L58 34 L80 50 Z" fill="#E8743B" />
      <path d="M50 30 C24 30 14 48 14 60 C14 76 32 88 50 88 C68 88 86 76 86 60 C86 48 76 30 50 30 Z" fill="#E8743B" />
      <path d="M14 60 C22 74 36 80 50 88 C64 80 78 74 86 60 C76 66 62 66 50 76 C38 66 24 66 14 60 Z" fill="#FDFBF6" />
      <g class="r-yeux">{yeux}</g>
      {bouche}
      {(humeur === "content" || humeur === "encourage") && (
        <>
          <ellipse cx="28" cy="66" rx="5" ry="3" fill="#f2a6a0" opacity=".7" />
          <ellipse cx="72" cy="66" rx="5" ry="3" fill="#f2a6a0" opacity=".7" />
        </>
      )}
      {humeur === "dort" && (
        <text class="r-z" x="80" y="28" font-family="Grandstander, sans-serif" font-weight="900" font-size="18" fill="#3f7fe0">
          z
          <tspan font-size="13" dx="1" dy="-8">
            z
          </tspan>
        </text>
      )}
      </g>
    </svg>
  );
}

const ENCRE = "#2C2C2A";

function melange(h: string, c: string, t: number): string {
  const a = parseInt(h.slice(1), 16);
  const b = parseInt(c.slice(1), 16);
  const m = (x: number, y: number) => Math.round(x + (y - x) * t);
  return "#" + [m(a >> 16, b >> 16), m((a >> 8) & 255, (b >> 8) & 255), m(a & 255, b & 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
}

/** Teintes d'une ceinture : aplat, ombre, reflet, couture. La noire a ses propres reflets pour rester lisible. */
function teintes(couleur: Couleur) {
  const f = COULEUR_HEX[couleur];
  const noire = couleur === "noire";
  return {
    f,
    fonce: noire ? "#0f1520" : melange(f, "#000000", couleur === "blanche" ? 0.12 : 0.22),
    clair: noire ? "#56637c" : melange(f, "#ffffff", 0.45),
    couture: noire ? "#ffffff55" : couleur === "blanche" ? "#9aa6b855" : "#00000033",
  };
}

const traitCeinture = { stroke: ENCRE, "stroke-width": 2.4, "stroke-linejoin": "round" as const, "stroke-linecap": "round" as const };

/** Une ceinture de judo, nouée (modèle A : en-têtes, listes, cartes). */
export function Ceinture({ couleur, largeur = 48, estompee = false }: { couleur: Couleur; largeur?: number; estompee?: boolean }) {
  const p = teintes(couleur);
  return (
    <svg viewBox="2 11 116 66" width={largeur} height={(largeur * 66) / 116} aria-label={`ceinture ${couleur}`} role="img" opacity={estompee ? 0.3 : 1}>
      <path d="M54 40 L37 71 L50 74 L61 46 Z" fill={p.fonce} {...traitCeinture} />
      <path d="M66 40 L83 71 L70 74 L59 46 Z" fill={p.f} {...traitCeinture} />
      <rect x="5" y="20" width="110" height="20" rx="5" fill={p.f} {...traitCeinture} />
      <path d="M9 25.5 H45 M75 25.5 H111 M9 34.5 H45 M75 34.5 H111" stroke={p.couture} stroke-width="1.6" stroke-dasharray="3 3" />
      <path d="M10 23.5 H40" stroke={p.clair} stroke-width="2.6" stroke-linecap="round" opacity=".9" />
      <rect x="47" y="14" width="26" height="32" rx="7" fill={p.f} {...traitCeinture} />
      <path d="M50 19 L70 41" stroke={p.fonce} stroke-width="3" stroke-linecap="round" />
      <path d="M52 18 H60" stroke={p.clair} stroke-width="2.4" stroke-linecap="round" />
    </svg>
  );
}

/** La ceinture portée, vue autour de la taille (modèle B : écran de victoire). */
export function CeinturePortee({ couleur, largeur = 160 }: { couleur: Couleur; largeur?: number }) {
  const p = teintes(couleur);
  const haut = "M8 38 A52 15 0 0 1 112 38";
  const bas = "M8 38 A52 15 0 0 0 112 38";
  return (
    <svg viewBox="0 18 120 62" width={largeur} height={(largeur * 62) / 120} aria-label={`ceinture ${couleur}`} role="img" class="ceinture-portee">
      <ellipse cx="60" cy="77" rx="40" ry="3.2" fill={ENCRE} opacity=".12" />
      <path d={haut} fill="none" stroke={ENCRE} stroke-width="17" stroke-linecap="round" />
      <path d={haut} fill="none" stroke={p.fonce} stroke-width="12.2" stroke-linecap="round" />
      <path d={bas} fill="none" stroke={ENCRE} stroke-width="17" stroke-linecap="round" />
      <path d={bas} fill="none" stroke={p.f} stroke-width="12.2" stroke-linecap="round" />
      <path d="M20 45 A48 12 0 0 0 44 51.5" fill="none" stroke={p.clair} stroke-width="2.4" stroke-linecap="round" />
      <g class="ceinture-pans">
        <path d="M55 55 L44 75 L55 77 L61 60 Z" fill={p.fonce} {...traitCeinture} />
        <path d="M65 55 L76 75 L65 77 L59 60 Z" fill={p.f} {...traitCeinture} />
      </g>
      <rect x="50" y="42" width="20" height="20" rx="5.5" fill={p.f} {...traitCeinture} />
      <path d="M53 46 L67 58" stroke={p.fonce} stroke-width="2.6" stroke-linecap="round" />
    </svg>
  );
}

/** La ceinture pliée et rangée (modèle C : l'armoire). « vide » : la place d'une ceinture pas encore gagnée. */
export function CeinturePliee({ couleur, largeur = 72, vide = false }: { couleur: Couleur; largeur?: number; vide?: boolean }) {
  const h = (largeur * 62) / 96;
  if (vide) {
    return (
      <svg viewBox="12 12 96 62" width={largeur} height={h} aria-label={`ceinture ${couleur}, pas encore gagnée`} role="img">
        <rect x="18" y="18" width="80" height="48" rx="10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="5 5" opacity=".35" />
        <text x="58" y="50" text-anchor="middle" font-family="Grandstander, sans-serif" font-weight="900" font-size="22" fill="currentColor" opacity=".35">?</text>
      </svg>
    );
  }
  const p = teintes(couleur);
  return (
    <svg viewBox="12 12 96 62" width={largeur} height={h} aria-label={`ceinture ${couleur}`} role="img">
      <ellipse cx="60" cy="72" rx="38" ry="2.6" fill={ENCRE} opacity=".12" />
      <path d="M88 58 C100 60 106 66 104 72 L94 72 C95 68 92 65 86 64 Z" fill={p.fonce} {...traitCeinture} />
      <rect x="18" y="50" width="76" height="16" rx="8" fill={p.fonce} {...traitCeinture} />
      <rect x="18" y="34" width="80" height="16" rx="8" fill={p.f} {...traitCeinture} />
      <rect x="18" y="18" width="76" height="16" rx="8" fill={p.f} {...traitCeinture} />
      <path d="M26 22.5 H70" stroke={p.clair} stroke-width="2.4" stroke-linecap="round" />
      <path d="M26 42 H86 M26 58 H82" stroke={p.couture} stroke-width="1.6" stroke-dasharray="3 3" />
      <rect x="62" y="15" width="16" height="22" rx="3" fill="#ffffff" {...traitCeinture} />
      <path d="M66 22 H74 M66 27 H72" stroke={ENCRE} stroke-width="2" stroke-linecap="round" opacity=".5" />
    </svg>
  );
}

export function Cadenas() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
