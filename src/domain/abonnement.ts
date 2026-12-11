import type { Couleur } from "./types";

// L'offre commerciale (validée le 11 décembre 2026, voir docs/decisions.md) :
// une seule formule « Famille » pour tous les enfants du foyer, 7,99 €/mois ou
// 59,99 €/an, avec 7 jours d'essai gratuit.
// Toujours gratuit : le test de départ et la première ceinture (jaune) de chaque
// domaine ; en petite et moyenne section, les premières séances (« découverte »).
// Le paiement passe par le compte Apple ou Google (voir src/boutique) : l'appli
// ne voit jamais de moyen de paiement.

export type Formule = "mensuel" | "annuel";

export const OFFRE: Record<Formule, { prix: string; detail: string; idProduit: string }> = {
  mensuel: { prix: "7,99 €", detail: "par mois", idProduit: "famille.mensuel" },
  annuel: { prix: "59,99 €", detail: "par an, soit 5 € par mois", idProduit: "famille.annuel" },
};
export const JOURS_ESSAI = 7;
/** Profils d'enfants par famille (une formule pour tout le foyer). */
export const MAX_PROFILS = 6;
/** Séances gratuites en mode Petits, avant de proposer la formule. */
export const SEANCES_DECOUVERTE = 3;

export interface Abonnement {
  formule: Formule;
  /** Début de l'abonnement (ms) ; les JOURS_ESSAI premiers jours sont l'essai gratuit. */
  depuis: number;
  /** Fin de la période payée ou de l'essai (ms). Le store la prolonge à chaque renouvellement. */
  expire: number;
  /** Renouvellement automatique coupé par le parent (l'accès reste jusqu'à « expire »). */
  annule?: boolean;
}

export function estActif(a: Abonnement | undefined, maintenant = Date.now()): boolean {
  return !!a && a.expire > maintenant;
}

export function enEssai(a: Abonnement | undefined, maintenant = Date.now()): boolean {
  return !!a && estActif(a, maintenant) && maintenant < a.depuis + JOURS_ESSAI * 864e5;
}

/** Une ceinture est-elle accessible ? La première (jaune) l'est toujours, les autres avec la formule. */
export function ceintureAccessible(couleur: Couleur | undefined, a: Abonnement | undefined, maintenant = Date.now()): boolean {
  return couleur === undefined || couleur === "jaune" || estActif(a, maintenant);
}

/** Mode Petits : les premières séances sont offertes. */
export function seanceAccessible(seancesFaites: number, a: Abonnement | undefined, maintenant = Date.now()): boolean {
  return seancesFaites < SEANCES_DECOUVERTE || estActif(a, maintenant);
}

/** Les tests de bout en bout jouent tout le chemin : ils sont abonnés d'office, sauf demande contraire. */
export function abonnementDeTest(): Abonnement | undefined {
  const g = globalThis as { __TEST_BOUT_EN_BOUT__?: boolean; __TEST_SANS_ABONNEMENT__?: boolean };
  return g.__TEST_BOUT_EN_BOUT__ && !g.__TEST_SANS_ABONNEMENT__ ? { formule: "annuel", depuis: 0, expire: Number.MAX_SAFE_INTEGER } : undefined;
}
