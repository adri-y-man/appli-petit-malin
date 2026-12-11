import { MOTEURS } from "../jeux/registre";
import { PRESQUE_REGARDE } from "../jeux/types";
import { motsACorriger } from "../jeux/jeux-lecture";
import { phrasesApp } from "./phrases-app";
import { PHRASES_TRACE } from "../jeux/lettres-cursives";

/** Phrases de félicitation et de correction dites après chaque réponse. */
export function phrasesRetour(): string[] {
  return ["Bravo !", PRESQUE_REGARDE, ...[...Array.from({ length: 101 }, (_, n) => n), ...motsACorriger()].map((x) => `Presque ! C'était ${x}.`)];
}

/** Tout ce que le renard peut dire : c'est la liste à générer à l'avance. */
export function toutesLesPhrases(): string[] {
  const p = new Set([...phrasesRetour(), ...phrasesApp(), ...PHRASES_TRACE]);
  for (const m of Object.values(MOTEURS)) if (m.type === "choix") m.def.phrases().forEach((x: string) => p.add(x));
  return [...p];
}
