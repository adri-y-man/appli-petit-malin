import type { Couleur } from "../domain/types";

export const COULEUR_HEX: Record<Couleur, string> = {
  blanche: "#ffffff",
  jaune: "#f2c94c",
  orange: "#f2994a",
  verte: "#2f9e6e",
  bleue: "#3f6fd1",
  noire: "#1f2a3c",
  rouge: "#d63a2f",
};

/** Le renard. « coach » : version géométrique du cycle 3. */
export function Renard({ taille = 48, coach = false }: { taille?: number; coach?: boolean }) {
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
  return (
    <svg viewBox="0 0 100 100" width={taille} height={taille} aria-hidden="true">
      <path d="M14 14 L42 34 L20 50 Z M86 14 L58 34 L80 50 Z" fill="#E8743B" />
      <path d="M50 30 C24 30 14 48 14 60 C14 76 32 88 50 88 C68 88 86 76 86 60 C86 48 76 30 50 30 Z" fill="#E8743B" />
      <path d="M14 60 C22 74 36 80 50 88 C64 80 78 74 86 60 C76 66 62 66 50 76 C38 66 24 66 14 60 Z" fill="#FDFBF6" />
      <circle cx="38" cy="56" r="5" fill="#2C2C2A" />
      <circle cx="62" cy="56" r="5" fill="#2C2C2A" />
    </svg>
  );
}

/** Une ceinture de judo, nouée. */
export function Ceinture({ couleur, largeur = 48, estompee = false }: { couleur: Couleur; largeur?: number; estompee?: boolean }) {
  const f = COULEUR_HEX[couleur];
  const trait = { stroke: "#1f2a3c", "stroke-width": 1.6, "stroke-linejoin": "round" as const };
  return (
    <svg viewBox="0 0 64 40" width={largeur} height={(largeur * 40) / 64} aria-label={`ceinture ${couleur}`} role="img" opacity={estompee ? 0.3 : 1}>
      <rect x="2" y="11" width="60" height="11" rx="3" fill={f} {...trait} />
      <path d="M28 22 L19 37 L26 38 L32 26 Z" fill={f} {...trait} />
      <path d="M36 22 L45 37 L38 38 L32 26 Z" fill={f} {...trait} />
      <rect x="25" y="8" width="14" height="17" rx="3" fill={f} {...trait} />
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
