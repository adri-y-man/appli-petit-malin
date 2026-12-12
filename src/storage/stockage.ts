import { CLASSES, COULEURS, ROUGE, type Classe } from "../domain/types";
import type { EtatProgression } from "../domain/progression";
import type { EtatPetits } from "../domain/petits";
import type { Bilan } from "../domain/annee";
import type { Abonnement } from "../domain/abonnement";

// Tout reste sur l'appareil (accès ouvert, sans compte). Les données ne
// contiennent que le prénom, la classe et l'avatar : ni nom ni date de naissance.

export interface Profil {
  id: string;
  prenom: string;
  classe: Classe;
  avatar: string;
  /** Dernière modification (ms) du prénom, de la classe ou de l'avatar : la plus récente gagne. */
  modifieLe?: number;
  /** Année scolaire de sa classe actuelle (« 2026-2027 ») : à la rentrée, la classe suivante est proposée. */
  annee?: string;
  /** Les saisons de son lieu de vie : les quatre saisons (par défaut) ou saison sèche et saison des pluies (outre-mer tropicaux). */
  saisons?: Saisons;
}

export type Saisons = "quatre" | "tropicales";

export interface Donnees {
  version: 1;
  profils: Profil[];
  progression: Record<string, EtatProgression>;
  profilActif?: string;
  /** Profils supprimés (id → moment, ms), pour que la suppression se propage aux autres appareils. */
  supprimes?: Record<string, number>;
  /** Mode Petits (PS, MS) : album et séances, par profil. */
  petits?: Record<string, EtatPetits>;
  /** Bilans des années passées, par profil. */
  bilans?: Record<string, Bilan[]>;
  /** Formule Famille de cet appareil (le store fait foi ; jamais synchronisée entre appareils). */
  abonnement?: Abonnement;
}

export const CLE = "nouvelle-appli:v1";

export function donneesVides(): Donnees {
  return { version: 1, profils: [], progression: {} };
}

/**
 * Lecture tolérante : stockage indisponible ou JSON illisible → données vides.
 * Données en partie abîmées → on garde ce qui est valide et on répare le reste,
 * pour ne jamais bloquer l'appli sur un écran blanc.
 */
export function charger(stockage?: Pick<Storage, "getItem">): Donnees {
  try {
    // Lire localStorage peut lever une erreur (cookies bloqués, certains modes privés) :
    // on le fait dans le try, et l'appli marche alors sans mémoire plutôt que de rester blanche.
    const brut = (stockage ?? globalThis.localStorage)?.getItem(CLE);
    if (!brut) return donneesVides();
    return reparer(JSON.parse(brut));
  } catch {
    return donneesVides();
  }
}

const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const COULEURS_CONNUES: readonly string[] = [...COULEURS, ROUGE];
const estCouleur = (c: unknown): c is string => typeof c === "string" && COULEURS_CONNUES.includes(c);

export function reparer(d: unknown): Donnees {
  if (!estObjet(d) || d.version !== 1) return donneesVides();
  const profils = (Array.isArray(d.profils) ? d.profils : []).filter(
    (p): p is Profil => estObjet(p) && typeof p.id === "string" && typeof p.prenom === "string" && (CLASSES as readonly string[]).includes(p.classe as string),
  );
  const brute = estObjet(d.progression) ? d.progression : {};
  const progression: Record<string, EtatProgression> = {};
  for (const p of profils) {
    const e = brute[p.id];
    if (!estObjet(e) || !estObjet(e.domaines)) continue; // l'appli recréera un état neuf
    const domaines: EtatProgression["domaines"] = {};
    for (const [id, dom] of Object.entries(e.domaines)) {
      if (!estObjet(dom) || !estCouleur(dom.couleur)) continue;
      const obtenues = Array.isArray(dom.obtenues) ? dom.obtenues.filter((o) => estObjet(o) && estCouleur(o.couleur) && typeof o.jour === "string") : undefined;
      domaines[id] = { ...(dom as object), couleur: dom.couleur, essais: Array.isArray(dom.essais) ? dom.essais.filter(estObjet).slice(-20) : [], obtenues } as unknown as EtatProgression["domaines"][string];
    }
    progression[p.id] = { ...(e as object), classe: p.classe, domaines, place: e.place === true, activite: estObjet(e.activite) ? (e.activite as Record<string, number>) : {} } as unknown as EtatProgression;
  }
  const profilActif = typeof d.profilActif === "string" && profils.some((p) => p.id === d.profilActif) ? d.profilActif : profils[0]?.id;
  const supprimes = estObjet(d.supprimes) ? Object.fromEntries(Object.entries(d.supprimes).filter(([, t]) => typeof t === "number")) : undefined;
  const petits: Record<string, EtatPetits> = {};
  const brutsPetits = estObjet(d.petits) ? d.petits : {};
  for (const p of profils) {
    const e = brutsPetits[p.id];
    if (!estObjet(e)) continue;
    petits[p.id] = {
      autocollants: Array.isArray(e.autocollants) ? e.autocollants.filter((x): x is string => typeof x === "string") : [],
      seances: Array.isArray(e.seances) ? (e.seances.filter((s) => estObjet(s) && typeof s.id === "string" && typeof s.jour === "string") as unknown as EtatPetits["seances"]) : [],
      ...(typeof e.seanceEnPlusLe === "string" ? { seanceEnPlusLe: e.seanceEnPlusLe } : {}),
    };
  }
  return {
    version: 1,
    profils: profils.map((p) => ({ ...p, avatar: typeof p.avatar === "string" ? p.avatar : "renard" })),
    progression,
    profilActif,
    ...(supprimes ? { supprimes: supprimes as Record<string, number> } : {}),
    ...(Object.keys(petits).length ? { petits } : {}),
    ...(estObjet(d.abonnement) && (d.abonnement.formule === "mensuel" || d.abonnement.formule === "annuel") && typeof d.abonnement.depuis === "number" && typeof d.abonnement.expire === "number"
      ? { abonnement: { formule: d.abonnement.formule, depuis: d.abonnement.depuis, expire: d.abonnement.expire, ...(d.abonnement.annule === true ? { annule: true } : {}) } }
      : {}),
    ...(estObjet(d.bilans) ? { bilans: Object.fromEntries(Object.entries(d.bilans).filter(([id, l]) => profils.some((p) => p.id === id) && Array.isArray(l)).map(([id, l]) => [id, (l as unknown[]).filter((b) => estObjet(b) && typeof b.annee === "string" && (CLASSES as readonly string[]).includes(b.classe as string)) as unknown as Bilan[]])) } : {}),
  };
}

export function sauver(d: Donnees, stockage?: Pick<Storage, "setItem">): boolean {
  try {
    (stockage ?? globalThis.localStorage)?.setItem(CLE, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}

export function nouvelId(): string {
  // Unique d'un appareil à l'autre : la synchronisation réunit les profils de toute la famille.
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
