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
    <svg viewBox="2 11 116 66" width={largeur} height={(largeur * 66) / 116} aria-label={`ceinture ${couleur}`} role="img" style={estompee ? { opacity: 0.55, filter: "grayscale(0.55)" } : undefined}>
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
    <svg viewBox="0 12 120 68" width={largeur} height={(largeur * 68) / 120} aria-label={`ceinture ${couleur}`} role="img" class="ceinture-portee">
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
