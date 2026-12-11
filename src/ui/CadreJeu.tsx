import type { ComponentChildren } from "preact";
import type { Couleur } from "../domain/types";
import { dire } from "../audio/voix";
import { Ceinture } from "./dessins";

// Les éléments communs à tous les jeux : en-tête, progression, boutons d'écoute.
// Un seul endroit, pour que les 50 jeux se ressemblent.

export function FlecheRetour() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function EnteteJeu({ titre, sousTitre, couleur, onRetour }: { titre: string; sousTitre: string; couleur?: Couleur; onRetour: () => void }) {
  return (
    <header class="entete-jeu">
      <button class="retour" onClick={onRetour} aria-label="Quitter le jeu">
        <FlecheRetour />
      </button>
      <div class="entete-texte">
        <strong>{titre}</strong>
        <span>{sousTitre}</span>
      </div>
      {couleur && (
        <span class="ceinture-pastille">
          <Ceinture couleur={couleur} largeur={40} />
        </span>
      )}
    </header>
  );
}

/**
 * Une pastille par question : verte si juste, orange pâle si fausse (jamais en
 * test de départ), entourée pour la question en cours. En épreuve, un petit
 * repère marque le nombre de bonnes réponses à atteindre.
 */
export function Progression({ total, i, resultats, seuil, neutre, children }: { total: number; i: number; resultats: boolean[]; seuil?: number; neutre?: boolean; children?: ComponentChildren }) {
  return (
    <div class={`carte progres-jeu ${seuil !== undefined || children ? "avec-objectif" : ""}`}>
      <span class="points" role="img" aria-label={`Question ${Math.min(i + 1, total)} sur ${total}`}>
        {Array.from({ length: total }, (_, k) => {
          const r = resultats[k];
          const etat = k < resultats.length ? (neutre ? "fait" : r ? "fait juste" : "fait rate") : k === i ? "courant" : "";
          return <span key={k} class={`point ${etat} ${seuil !== undefined && k === seuil - 1 ? "seuil" : ""}`} />;
        })}
      </span>
      {seuil !== undefined && <span class="objectif">{seuil} bonnes réponses pour gagner</span>}
      {children}
    </div>
  );
}

export function HautParleur({ taille = 26 }: { taille?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={taille} height={taille} aria-hidden="true">
      <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" />
      <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  );
}

/** Le gros bouton « réécouter », pour les jeux où tout passe par l'oreille. */
export function GrandeEcoute({ phrase, libelle = "Réécouter" }: { phrase: string; libelle?: string }) {
  return (
    <button class="grande-ecoute" onClick={() => dire(phrase)} aria-label={libelle}>
      <HautParleur taille={56} />
    </button>
  );
}

/** « a-t-il » ne doit pas se couper en fin de ligne : traits d'union insécables. */
export function sansCoupure(texte: string): string {
  return texte.replace(/-(t|il|elle|on|ils|elles|vous|nous|je|tu)\b/g, "‑$1").replace(/ ([?!:;])/g, " $1");
}
