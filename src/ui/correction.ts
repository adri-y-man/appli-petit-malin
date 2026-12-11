import { useEffect, useState } from "preact/hooks";

/** « Réduire les animations » : la correction s'affiche d'un coup, sans étapes. */
const sansMouvement = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Compteur d'étapes d'une correction animée : 0 tant que « actif » est faux,
 * puis 1, 2… jusqu'à « total », une étape toutes les « pas » millisecondes
 * (après une petite attente, le temps que l'enfant voie sa réponse).
 */
export function useEtape(actif: boolean, total: number, pas = 380, attente = 350): number {
  const [etape, setEtape] = useState(0);
  useEffect(() => {
    if (!actif) {
      setEtape(0);
      return;
    }
    if (sansMouvement()) {
      setEtape(total);
      return;
    }
    let n = 0;
    let t: ReturnType<typeof setInterval> | undefined;
    const debut = setTimeout(() => {
      t = setInterval(() => {
        n += 1;
        setEtape(n);
        if (n >= total && t) clearInterval(t);
      }, pas);
    }, attente);
    return () => {
      clearTimeout(debut);
      if (t) clearInterval(t);
    };
  }, [actif, total, pas, attente]);
  return etape;
}

/** Durée totale d'une correction de « total » étapes. */
export const dureeEtapes = (total: number, pas = 380, attente = 350) => attente + total * pas;
