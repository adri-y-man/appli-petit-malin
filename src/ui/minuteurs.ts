import { useEffect, useRef } from "preact/hooks";

/**
 * Des setTimeout annulés quand le composant disparaît : un jeu quitté pendant
 * sa dernière correction ne doit plus rien faire (ni finir la partie, ni
 * accorder une ceinture) une fois l'enfant revenu à l'accueil.
 */
export function useMinuteurs(): (fn: () => void, ms: number) => void {
  const actifs = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => () => actifs.current.forEach(clearTimeout), []);
  return (fn, ms) => {
    const t = setTimeout(() => {
      actifs.current.delete(t);
      fn();
    }, ms);
    actifs.current.add(t);
  };
}
