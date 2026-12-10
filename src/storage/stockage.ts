import type { Classe } from "../domain/types";
import type { EtatProgression } from "../domain/progression";

// Tout reste sur l'appareil (accès ouvert, sans compte). Les données ne
// contiennent que le prénom, la classe et l'avatar : ni nom ni date de naissance.

export interface Profil {
  id: string;
  prenom: string;
  classe: Classe;
  avatar: string;
}

export interface Donnees {
  version: 1;
  profils: Profil[];
  progression: Record<string, EtatProgression>;
  profilActif?: string;
}

export const CLE = "nouvelle-appli:v1";

export function donneesVides(): Donnees {
  return { version: 1, profils: [], progression: {} };
}

/** Lecture tolérante : stockage indisponible ou données abîmées → données vides. */
export function charger(stockage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): Donnees {
  try {
    const brut = stockage?.getItem(CLE);
    if (!brut) return donneesVides();
    const d = JSON.parse(brut) as Donnees;
    if (d.version !== 1 || !Array.isArray(d.profils)) return donneesVides();
    return { ...donneesVides(), ...d };
  } catch {
    return donneesVides();
  }
}

export function sauver(d: Donnees, stockage: Pick<Storage, "setItem"> | undefined = globalThis.localStorage): boolean {
  try {
    stockage?.setItem(CLE, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}

export function nouvelId(): string {
  return Math.random().toString(36).slice(2, 10);
}
