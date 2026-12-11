import { useEffect } from "preact/hooks";
import { cycleDe, rangCouleur, type Classe, type Couleur, type ProgrammeClasse } from "../domain/types";
import type { EtatProgression } from "../domain/progression";
import { PHRASES_APP } from "../audio/phrases-app";
import { dire } from "../audio/voix";
import { CeinturePliee } from "./dessins";
import { FlecheRetour } from "./CadreJeu";
import { Renard } from "./renard";
import { varsDomaine } from "./domaines";

/** Toutes les ceintures d'un domaine, de la blanche (donnée au départ) à la rouge s'il y en a une. */
function ceinturesDuDomaine(prog: ProgrammeClasse, domaineId: string): Couleur[] {
  const d = prog.domaines.find((x) => x.id === domaineId);
  if (!d) return [];
  return ["blanche", ...d.ceintures.map((c) => c.couleur), ...(d.rouge ? [d.rouge.couleur] : [])];
}

/**
 * L'armoire à ceintures : une étagère par domaine, les ceintures gagnées pliées
 * et rangées, la place des suivantes en pointillé. Celle qu'on vient de gagner
 * arrive en dernier, avec une petite animation.
 */
export function Armoire({
  prog,
  etat,
  classe,
  nouvelle,
  onRetour,
}: {
  prog: ProgrammeClasse;
  etat: EtatProgression;
  classe: Classe;
  nouvelle?: { domaineId: string; couleur: Couleur };
  onRetour: () => void;
}) {
  let gagnees = 0;
  const etageres = prog.domaines.map((d) => {
    const actuelle = etat.domaines[d.id]?.couleur ?? "blanche";
    const liste = ceinturesDuDomaine(prog, d.id).map((c) => ({ c, gagnee: rangCouleur(c) <= rangCouleur(actuelle) }));
    // La blanche est donnée au départ : elle n'est pas « gagnée ».
    gagnees += liste.filter((x) => x.gagnee && x.c !== "blanche").length;
    return { d, liste };
  });
  useEffect(() => {
    dire(nouvelle ? PHRASES_APP.armoireNouvelle : PHRASES_APP.armoire);
  }, []);
  return (
    <main class="ecran armoire-ecran" data-cycle={cycleDe(classe)}>
      <header class="entete-jeu entete-armoire">
        <button class="retour" onClick={onRetour} aria-label="Retour à l'accueil">
          <FlecheRetour />
        </button>
        <div class="entete-texte">
          <strong>Mon armoire</strong>
          <span>
            {gagnees === 0 ? "Gagne ta première ceinture !" : `${gagnees} ceinture${gagnees > 1 ? "s" : ""} gagnée${gagnees > 1 ? "s" : ""}`}
          </span>
        </div>
      </header>
      <div class="armoire">
        {etageres.map(({ d, liste }) => (
          <section class="etagere" key={d.id} style={varsDomaine(d.id)} aria-label={d.nom}>
            <h2>
              <i aria-hidden="true" />
              {d.nom}
            </h2>
            <ul style={{ gridTemplateColumns: `repeat(${liste.length}, minmax(0, 1fr))` }}>
              {liste.map(({ c, gagnee }, k) => {
                // Les places libres montrent la couleur à venir, en transparence ; la prochaine un peu plus.
                const prochaine = !gagnee && (k === 0 || liste[k - 1].gagnee);
                const classe = nouvelle && nouvelle.domaineId === d.id && nouvelle.couleur === c ? "nouvelle" : !gagnee ? (prochaine ? "a-venir prochaine" : "a-venir") : "";
                return (
                  <li key={c} class={classe}>
                    <CeinturePliee couleur={c} largeur={64} />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <div class="pied-armoire">
        <Renard taille={110} humeur={nouvelle ? "content" : "neutre"} />
        <button class="bouton principal fonce large" onClick={onRetour}>
          Continuer
        </button>
      </div>
    </main>
  );
}
