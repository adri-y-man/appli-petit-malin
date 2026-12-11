import { rangCouleur, type Couleur } from "../domain/types";
import { FENETRE, type EtatDomaine, type EtatProgression, type Essai } from "../domain/progression";
import type { Donnees, Profil } from "../storage/stockage";
import type { EtatPetits } from "../domain/petits";

// Fusion des données de deux appareils de la même famille (synchronisation).
// Principe : rien de ce que l'enfant a gagné ne se perd, et deux fusions dans
// n'importe quel ordre donnent le même résultat (fusion commutative et idempotente),
// pour que deux téléphones qui se synchronisent l'un après l'autre finissent d'accord.
//
// - Profils : réunis ; pour le prénom, la classe et l'avatar, la modification la plus récente gagne.
//   Un profil supprimé sur un appareil l'est partout (sauf s'il a été modifié après).
// - Chemin d'un enfant : si la classe a été changée (date « depuis » différente), le chemin
//   le plus récent gagne en entier. Sinon, domaine par domaine :
//   - la ceinture la plus haute gagne ; avec elle, ses essais d'entraînement ;
//   - à ceinture égale, les essais des deux appareils sont réunis (sans doublon, dans l'ordre du temps) ;
//   - les ceintures obtenues sont réunies (la date la plus ancienne est gardée) ;
//   - la dernière épreuve ratée est la plus récente des deux ;
//   - le test de départ compte comme fait s'il a été fait sur l'un des appareils.
// - Activité de la semaine : par jour, le plus grand des deux nombres.

const cleEssai = (e: Essai, k: number) => e.id ?? `ancien-${e.jour}-${e.reussi ? 1 : 0}-${k}`;

function fusionEssais(a: Essai[], b: Essai[]): Essai[] {
  const tous = new Map<string, Essai>();
  a.forEach((e, k) => tous.set(cleEssai(e, k), e));
  b.forEach((e, k) => tous.set(cleEssai(e, k), e));
  return [...tous.entries()]
    .sort(([ca, ea], [cb, eb]) => (ea.jour === eb.jour ? (ca < cb ? -1 : ca > cb ? 1 : 0) : ea.jour < eb.jour ? -1 : 1))
    .map(([, e]) => e)
    .slice(-FENETRE);
}

function fusionObtenues(a: EtatDomaine["obtenues"], b: EtatDomaine["obtenues"]): EtatDomaine["obtenues"] {
  if (!a && !b) return undefined;
  const par = new Map<Couleur, NonNullable<EtatDomaine["obtenues"]>[number]>();
  for (const o of [...(a ?? []), ...(b ?? [])]) {
    const deja = par.get(o.couleur);
    if (!deja || o.jour < deja.jour || (o.jour === deja.jour && !o.parTest && deja.parTest)) par.set(o.couleur, o);
  }
  return [...par.values()].sort((x, y) => rangCouleur(x.couleur) - rangCouleur(y.couleur));
}

const plusTard = (x?: string, y?: string) => (x === undefined ? y : y === undefined ? x : x > y ? x : y);

export function fusionDomaine(a: EtatDomaine | undefined, b: EtatDomaine | undefined): EtatDomaine {
  if (!a) return b!;
  if (!b) return a;
  const ra = rangCouleur(a.couleur);
  const rb = rangCouleur(b.couleur);
  const haut = ra >= rb ? a : b;
  const essais = ra === rb ? fusionEssais(a.essais, b.essais) : haut.essais;
  const res: EtatDomaine = { couleur: haut.couleur, essais };
  const obtenues = fusionObtenues(a.obtenues, b.obtenues);
  if (obtenues) res.obtenues = obtenues;
  const ratee = ra === rb ? plusTard(a.epreuveRateeLe, b.epreuveRateeLe) : haut.epreuveRateeLe;
  if (ratee) res.epreuveRateeLe = ratee;
  if (a.estime && b.estime) res.estime = true;
  return res;
}

export function fusionProgression(a: EtatProgression | undefined, b: EtatProgression | undefined): EtatProgression | undefined {
  if (!a) return b;
  if (!b) return a;
  const da = a.depuis ?? 0;
  const db = b.depuis ?? 0;
  if (da !== db) return da > db ? a : b; // la classe a changé : le chemin le plus récent gagne
  const domaines: EtatProgression["domaines"] = {};
  for (const id of new Set([...Object.keys(a.domaines), ...Object.keys(b.domaines)])) domaines[id] = fusionDomaine(a.domaines[id], b.domaines[id]);
  const activite: Record<string, number> = { ...a.activite };
  for (const [j, n] of Object.entries(b.activite ?? {})) activite[j] = Math.max(activite[j] ?? 0, n);
  const res: EtatProgression = { classe: a.classe, domaines, place: a.place || b.place };
  if (a.depuis !== undefined || b.depuis !== undefined) res.depuis = da;
  if (Object.keys(activite).length) res.activite = activite;
  return res;
}

/** Mode Petits : les autocollants et les séances des deux appareils sont réunis. */
export function fusionPetits(a: EtatPetits | undefined, b: EtatPetits | undefined): EtatPetits | undefined {
  if (!a) return b;
  if (!b) return a;
  const autocollants = [...a.autocollants, ...b.autocollants.filter((x) => !a.autocollants.includes(x))];
  const seances = new Map([...a.seances, ...b.seances].map((s) => [s.id, s]));
  const res: EtatPetits = { autocollants: [...new Set(autocollants)].sort(), seances: [...seances.values()].sort((x, y) => (x.id < y.id ? -1 : 1)).slice(-60) };
  const enPlus = plusTard(a.seanceEnPlusLe, b.seanceEnPlusLe);
  if (enPlus) res.seanceEnPlusLe = enPlus;
  return res;
}

function fusionProfil(a: Profil, b: Profil): Profil {
  return (a.modifieLe ?? 0) >= (b.modifieLe ?? 0) ? a : b;
}

/** Fusionne les données locales avec celles d'un autre appareil. Le profil actif reste celui de cet appareil. */
export function fusionner(local: Donnees, distant: Donnees): Donnees {
  const supprimes: Record<string, number> = { ...distant.supprimes };
  for (const [id, t] of Object.entries(local.supprimes ?? {})) supprimes[id] = Math.max(supprimes[id] ?? 0, t);
  const profils = new Map<string, Profil>();
  for (const p of [...local.profils, ...distant.profils]) {
    const deja = profils.get(p.id);
    profils.set(p.id, deja ? fusionProfil(deja, p) : p);
  }
  // Un profil supprimé reste supprimé, sauf s'il a été modifié après la suppression.
  for (const [id, t] of Object.entries(supprimes)) if ((profils.get(id)?.modifieLe ?? 0) <= t) profils.delete(id);
  const liste = [...profils.values()].sort((x, y) => (x.id < y.id ? -1 : 1));
  const progression: Donnees["progression"] = {};
  for (const p of liste) {
    const e = fusionProgression(local.progression[p.id], distant.progression[p.id]);
    if (e) progression[p.id] = e;
  }
  const profilActif = liste.some((p) => p.id === local.profilActif) ? local.profilActif : liste[0]?.id;
  const res: Donnees = { version: 1, profils: liste, progression, profilActif };
  if (local.abonnement) res.abonnement = local.abonnement; // propre à cet appareil
  const petits: Record<string, EtatPetits> = {};
  for (const p of liste) {
    const e = fusionPetits(local.petits?.[p.id], distant.petits?.[p.id]);
    if (e) petits[p.id] = e;
  }
  if (Object.keys(petits).length) res.petits = petits;
  const bilans: NonNullable<Donnees["bilans"]> = {};
  for (const p of liste) {
    const tous = [...(local.bilans?.[p.id] ?? []), ...(distant.bilans?.[p.id] ?? [])];
    // Même année et même classe sur deux appareils : on garde le bilan le plus complet.
    const par = new Map<string, (typeof tous)[number]>();
    for (const b of tous) {
      const k = `${b.annee}|${b.classe}`;
      const deja = par.get(k);
      if (!deja || b.jours > deja.jours || (b.jours === deja.jours && JSON.stringify(b) > JSON.stringify(deja))) par.set(k, b);
    }
    const uniques = [...par.values()].sort((x, y) => (x.annee < y.annee ? -1 : x.annee > y.annee ? 1 : 0));
    if (uniques.length) bilans[p.id] = uniques;
  }
  if (Object.keys(bilans).length) res.bilans = bilans;
  if (Object.keys(supprimes).length) res.supprimes = supprimes;
  return res;
}
