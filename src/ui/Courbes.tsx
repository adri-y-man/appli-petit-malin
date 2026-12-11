import { COULEURS, ROUGE, rangCouleur } from "../domain/types";
import { fractionAnnee } from "../domain/calendrier";
import type { EtatDomaine } from "../domain/progression";
import { COULEUR_HEX } from "./dessins";

const W = 320,
  H = 128,
  G = 26, // marge gauche (pastilles des ceintures)
  B = 18, // marge basse (périodes)
  T = 8;
const x = (f: number) => G + f * (W - G - 6);
const y = (rang: number) => H - B - (rang / 6) * (H - B - T);
const rang = rangCouleur;

/**
 * L'année d'un domaine : en pointillés, le chemin attendu (une ceinture par
 * période) ; en trait plein, les ceintures obtenues par l'enfant, jusqu'à aujourd'hui.
 */
export function CourbeAnnee({ domaine, nom, jour }: { domaine: EtatDomaine; nom: string; jour: string }) {
  let attendu = `M${x(0)} ${y(0)}`;
  for (let k = 1; k <= 5; k++) attendu += ` H${x(k / 5)} V${y(k)}`;

  const points = (domaine.obtenues ?? []).map((o) => ({ f: fractionAnnee(o.jour), r: rang(o.couleur) }));
  const aujourdhui = fractionAnnee(jour);
  let reel = "";
  if (points.length) {
    reel = `M${x(points[0].f)} ${y(points[0].r)}`;
    for (const p of points.slice(1)) reel += ` H${x(p.f)} V${y(p.r)}`;
    reel += ` H${x(aujourdhui)}`;
  }
  const dernier = points.at(-1);
  return (
    <figure class="courbe">
      <figcaption>
        <strong>{nom}</strong>
        <span class="doux petit">ceinture {domaine.couleur}</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${nom} : ceinture ${domaine.couleur} ; chemin attendu en pointillés`}>
        {[1, 2, 3, 4].map((p) => (
          <line key={p} x1={x(p / 5)} x2={x(p / 5)} y1={T} y2={H - B} class="grille" />
        ))}
        {[...COULEURS, ROUGE].map((c, k) => (
          <rect key={c} x="4" y={y(k) - 4} width="16" height="8" rx="2" fill={COULEUR_HEX[c]} stroke="#1f2a3c" stroke-width=".8" />
        ))}
        {[1, 2, 3, 4, 5].map((p) => (
          <text key={p} x={x((p - 0.5) / 5)} y={H - 4} text-anchor="middle" class="axe">
            P{p}
          </text>
        ))}
        <rect x={G} y={y(6) - 5} width={W - G - 6} height="10" rx="5" class="bande-rouge" />
        <path d={attendu} class="attendu" />
        {reel && <path d={reel} class="reel" />}
        {dernier && <circle cx={x(aujourdhui)} cy={y(dernier.r)} r="4.5" class="point" />}
      </svg>
    </figure>
  );
}

/** Les 7 derniers jours : une barre par jour, hauteur = nombre de réponses. */
export function ActiviteSemaine({ activite, jour }: { activite: Record<string, number>; jour: string }) {
  const jours = Array.from({ length: 7 }, (_, k) => {
    const d = new Date(`${jour}T12:00:00`);
    d.setDate(d.getDate() - (6 - k));
    const cle = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { cle, n: activite[cle] ?? 0, lettre: ["Di", "Lu", "Ma", "Me", "Je", "Ve", "Sa"][d.getDay()] };
  });
  const max = Math.max(10, ...jours.map((j) => j.n));
  const joues = jours.filter((j) => j.n > 0).length;
  const total = jours.reduce((s, j) => s + j.n, 0);
  return (
    <div class="activite">
      <p>
        <strong>
          {joues} jour{joues > 1 ? "s" : ""} sur 7
        </strong>{" "}
        <span class="doux">
          · {total} réponse{total > 1 ? "s" : ""} cette semaine
        </span>
      </p>
      <div class="barres-semaine">
        {jours.map((j) => (
          <div key={j.cle} class="jour" title={`${j.n} réponses`}>
            <i style={{ height: `${Math.round((j.n / max) * 100)}%` }} class={j.n ? "" : "vide"} />
            <span>{j.lettre}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
