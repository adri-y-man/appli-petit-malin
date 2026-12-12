// Une couleur par domaine, reprise partout : tuiles du chemin du jour, en-tête
// des jeux, barres de « Mes ceintures ». Elle sert de repère aux enfants qui ne
// lisent pas encore. « fonce » porte du texte blanc (contraste ≥ 4,5:1).

export interface Teinte {
  base: string;
  fonce: string;
  clair: string;
}

const BLEU: Teinte = { base: "#3f7fe0", fonce: "#2c62bd", clair: "#e6efff" };
const TURQUOISE: Teinte = { base: "#1f9aa8", fonce: "#137480", clair: "#dcf3f5" };
const VIOLET: Teinte = { base: "#8a63d2", fonce: "#6a45b3", clair: "#efe8fb" };
const FRAMBOISE: Teinte = { base: "#d1497c", fonce: "#ad2f5f", clair: "#fbe5ee" };
const VERT: Teinte = { base: "#2f9e6e", fonce: "#21805a", clair: "#ddf3e8" };
const OCRE: Teinte = { base: "#c98a1e", fonce: "#93600f", clair: "#fbefd9" };
const CORAIL: Teinte = { base: "#e0614a", fonce: "#b8432f", clair: "#fde6e1" };

const PAR_DOMAINE: Record<string, Teinte> = {
  nombres: BLEU,
  calcul: BLEU,
  "nombres-problemes": TURQUOISE,
  "sons-lettres": VIOLET,
  lecture: VIOLET,
  ecriture: FRAMBOISE,
  langue: FRAMBOISE,
  anglais: CORAIL,
  sciences: VERT,
  "histoire-geo": OCRE,
  "formes-motifs": VERT,
};

export function teinteDe(domaineId?: string): Teinte {
  return (domaineId && PAR_DOMAINE[domaineId]) || VERT;
}

/** Variables CSS d'un domaine, à poser en style sur un conteneur. */
export function varsDomaine(domaineId?: string): Record<string, string> {
  const t = teinteDe(domaineId);
  return { "--domaine": t.base, "--domaine-fonce": t.fonce, "--domaine-clair": t.clair };
}
