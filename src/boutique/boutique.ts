import { JOURS_ESSAI, OFFRE, type Abonnement, type Formule } from "../domain/abonnement";

// La boutique : le seul endroit qui parle au store. L'appli publiée passera par
// l'App Store (StoreKit) et Google Play (Play Billing), via l'enveloppe native de
// l'appli : ils gèrent le paiement, l'essai gratuit (offre de lancement), le
// renouvellement, l'annulation et le partage familial. Ici, seulement l'interface,
// et une boutique de démonstration qui ne prend aucun paiement.

export interface Boutique {
  /** « demo » : aucun paiement réel (version web et tests). */
  nature: "demo" | "store";
  /** Commence l'abonnement choisi (avec l'essai gratuit s'il n'a jamais été utilisé). */
  acheter(formule: Formule): Promise<Abonnement>;
  /** Retrouve un abonnement déjà payé sur ce compte Apple ou Google (nouvel appareil, réinstallation). */
  restaurer(): Promise<Abonnement | null>;
  /** Où le parent gère ou annule son abonnement. */
  lienGestion: string | null;
}

/** Boutique de démonstration : l'essai démarre tout de suite, sans paiement. Rien n'est envoyé nulle part. */
export function boutiqueDemo(maintenant = () => Date.now()): Boutique {
  let dernier: Abonnement | null = null;
  return {
    nature: "demo",
    async acheter(formule) {
      const t = maintenant();
      dernier = { formule, depuis: t, expire: t + JOURS_ESSAI * 864e5 };
      return dernier;
    },
    async restaurer() {
      return dernier;
    },
    lienGestion: null,
  };
}

export const identifiantProduit = (f: Formule) => OFFRE[f].idProduit;

/** La boutique de l'appli : celle du store quand l'enveloppe native la fournit, sinon la démonstration. */
export function boutiqueParDefaut(): Boutique {
  const native = (globalThis as { __BOUTIQUE_NATIVE__?: Boutique }).__BOUTIQUE_NATIVE__;
  return native ?? boutiqueDemo();
}
