import { useEffect } from "preact/hooks";
import { PHRASES_APP } from "../audio/phrases-app";
import { dire } from "../audio/voix";
import { Cadenas } from "./dessins";
import { Renard } from "./renard";

/** Sur l'accueil de l'enfant : la rentrée est là, un grand doit choisir la nouvelle classe. */
export function CarteRentree({ onParents }: { onParents: () => void }) {
  useEffect(() => {
    dire(PHRASES_APP.rentree);
  }, []);
  return (
    <div class="contenu contenu-rentree">
      <button class="carte defi" onClick={onParents}>
        <Renard taille={56} humeur="content" />
        <span class="defi-texte">
          <strong>C'est la rentrée !</strong>
          <span>Demande à un grand de venir choisir ta nouvelle classe</span>
        </span>
        <span class="defi-go" aria-hidden="true">
          <Cadenas />
        </span>
      </button>
    </div>
  );
}
