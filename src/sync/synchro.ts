import type { Donnees } from "../storage/stockage";
import { fusionner } from "./fusion";

// La synchronisation, indépendante du serveur choisi. L'appli reste « locale d'abord » :
// tout marche sans réseau, et la synchronisation réunit de temps en temps les données
// de l'appareil avec celles du foyer (les autres téléphones de la famille).
//
// Le serveur ne garde qu'un document par foyer, avec un numéro de version. Pour
// écrire, on dit sur quelle version on s'appuie ; si un autre téléphone a écrit
// entre-temps, le serveur refuse, on relit, on refusionne, et on recommence.
// Comme la fusion ne perd rien, aucune écriture d'un parent n'écrase celle de l'autre.

export interface DocumentFoyer {
  donnees: Donnees;
  version: number;
}

export interface ServeurFoyer {
  /** Le document du foyer, ou null s'il n'existe pas encore. */
  lire(foyerId: string): Promise<DocumentFoyer | null>;
  /** Écrit si la version du serveur est encore `versionLue` (0 : le document n'existe pas encore). */
  ecrire(foyerId: string, donnees: Donnees, versionLue: number): Promise<{ ok: true; version: number } | { ok: false }>;
}

/** Ce qui ne se partage pas entre appareils : le profil choisi sur ce téléphone, et l'abonnement (le store fait foi). */
const sansLocal = (d: Donnees): Donnees => {
  const { profilActif: _local, abonnement: _store, ...reste } = d;
  return reste as Donnees;
};

/**
 * Réunit les données de l'appareil et celles du foyer, puis enregistre le résultat
 * sur le serveur. Renvoie les données à garder sur l'appareil.
 */
export async function synchroniser(local: Donnees, serveur: ServeurFoyer, foyerId: string, essais = 5): Promise<Donnees> {
  for (let k = 0; k < essais; k++) {
    const doc = await serveur.lire(foyerId);
    const fusion = doc ? fusionner(local, doc.donnees) : local;
    const r = await serveur.ecrire(foyerId, sansLocal(fusion), doc?.version ?? 0);
    if (r.ok) return fusion;
  }
  throw new Error("Synchronisation impossible pour l'instant : trop d'écritures en même temps.");
}

/** Un serveur en mémoire, pour les tests et pour essayer l'appli sans serveur. */
export function serveurEnMemoire(): ServeurFoyer & { documents: Map<string, DocumentFoyer> } {
  const documents = new Map<string, DocumentFoyer>();
  return {
    documents,
    async lire(id) {
      const d = documents.get(id);
      return d ? structuredClone(d) : null;
    },
    async ecrire(id, donnees, versionLue) {
      const actuel = documents.get(id)?.version ?? 0;
      if (actuel !== versionLue) return { ok: false };
      documents.set(id, { donnees: structuredClone(donnees), version: actuel + 1 });
      return { ok: true, version: actuel + 1 };
    },
  };
}
