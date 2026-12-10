import type { Periode } from "./types";

/** Date du jour au format AAAA-MM-JJ, en heure locale (jamais toISOString, qui passe en UTC). */
export function jourLocal(date: Date): string {
  const a = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const j = String(date.getDate()).padStart(2, "0");
  return `${a}-${m}-${j}`;
}

export interface PositionScolaire {
  periode: Periode;
  /** true en juillet et août : l'année est finie, on affiche la période 5. */
  vacancesEte: boolean;
  /** Par exemple « 2026-2027 ». */
  annee: string;
}

/**
 * Période scolaire d'une date. Découpage simplifié par mois :
 * P1 sept.-oct., P2 nov.-déc., P3 janv.-fév., P4 mars-avril, P5 mai-juin.
 */
export function positionScolaire(date: Date): PositionScolaire {
  const mois = date.getMonth(); // 0 = janvier
  const an = date.getFullYear();
  const debut = mois >= 8 ? an : an - 1; // l'année scolaire commence en septembre
  const annee = `${debut}-${debut + 1}`;
  if (mois === 6 || mois === 7) return { periode: 5, vacancesEte: true, annee: `${an - 1}-${an}` };
  const periode: Periode =
    mois === 8 || mois === 9 ? 1 : mois === 10 || mois === 11 ? 2 : mois <= 1 ? 3 : mois <= 3 ? 4 : 5;
  return { periode, vacancesEte: false, annee };
}

export const NOMS_PERIODES: Record<Periode, string> = {
  1: "sept. – oct.",
  2: "nov. – déc.",
  3: "janv. – fév.",
  4: "mars – avril",
  5: "mai – juin",
};

/**
 * Position d'un jour dans l'année scolaire, de 0 (1er septembre) à 1 (1er juillet).
 * Les vacances d'été sont ramenées à 1.
 */
export function fractionAnnee(jour: string): number {
  const [a, m, j] = jour.split("-").map(Number);
  const mois = m - 1; // 0 = janvier
  if (mois === 6 || mois === 7) return 1;
  const depuisSeptembre = mois >= 8 ? mois - 8 : mois + 4;
  const joursDansMois = new Date(a, m, 0).getDate();
  return Math.min(1, (depuisSeptembre + (j - 1) / joursDansMois) / 10);
}
