import { useEffect, useMemo, useState } from "preact/hooks";
import { CLASSES, COULEURS, cycleDe, type Classe, type ProgrammeClasse } from "./domain/types";
import { NOMS_PERIODES, jourLocal, positionScolaire } from "./domain/calendrier";
import { avancement, epreuvePrete, etatInitial, phraseRythme, prochaineCeinture, rythmeDomaine, rythmeGlobal, type EtatProgression, type Rythme } from "./domain/progression";
import { questionVerrou, verifierVerrou } from "./domain/verrou";
import { programmeDe } from "./data/programmes";
import { JEUX } from "./data/jeux";
import { charger, nouvelId, sauver, type Donnees, type Profil } from "./storage/stockage";
import { Cadenas, Ceinture, Renard } from "./ui/dessins";

type Ecran = "enfant" | "verrou" | "parent" | "nouveau-profil";

export function App() {
  const [donnees, setDonnees] = useState<Donnees>(() => charger());
  const [ecran, setEcran] = useState<Ecran>("enfant");
  useEffect(() => void sauver(donnees), [donnees]);

  const profil = donnees.profils.find((p) => p.id === donnees.profilActif) ?? donnees.profils[0];

  function ajouterProfil(prenom: string, classe: Classe) {
    const p: Profil = { id: nouvelId(), prenom, classe, avatar: "renard" };
    const prog = programmeDe(classe);
    setDonnees((d) => ({
      ...d,
      profils: [...d.profils, p],
      profilActif: p.id,
      progression: prog ? { ...d.progression, [p.id]: etatInitial(prog) } : d.progression,
    }));
    setEcran("enfant");
  }

  if (!profil || ecran === "nouveau-profil") {
    return <NouveauProfil premier={!profil} onValider={ajouterProfil} onAnnuler={profil ? () => setEcran("parent") : undefined} />;
  }
  if (ecran === "verrou") return <Verrou onOuvert={() => setEcran("parent")} onAnnuler={() => setEcran("enfant")} />;
  if (ecran === "parent") {
    return (
      <EspaceParent
        donnees={donnees}
        profil={profil}
        onChoisir={(id) => setDonnees((d) => ({ ...d, profilActif: id }))}
        onAjouter={() => setEcran("nouveau-profil")}
        onFermer={() => setEcran("enfant")}
      />
    );
  }
  return <AccueilEnfant profil={profil} etat={donnees.progression[profil.id]} onParents={() => setEcran("verrou")} />;
}

/* ---------- création d'un profil ---------- */

function NouveauProfil({ premier, onValider, onAnnuler }: { premier: boolean; onValider: (p: string, c: Classe) => void; onAnnuler?: () => void }) {
  const [prenom, setPrenom] = useState("");
  const [classe, setClasse] = useState<Classe>("GS");
  const ok = prenom.trim().length > 0;
  return (
    <main class="ecran" data-cycle="2">
      <div class="bienvenue">
        <Renard taille={120} />
        <h1>{premier ? "Bienvenue !" : "Un nouvel enfant"}</h1>
        <p class="doux">{premier ? "Créons le profil de votre enfant. Il reste sur cet appareil : pas de compte, pas d'e-mail." : "Ajoutez un profil pour un autre enfant."}</p>
        <form
          class="carte formulaire"
          onSubmit={(e) => {
            e.preventDefault();
            if (ok) onValider(prenom.trim(), classe);
          }}
        >
          <label for="prenom">Prénom de l'enfant</label>
          <input id="prenom" value={prenom} maxLength={20} autoComplete="off" onInput={(e) => setPrenom((e.target as HTMLInputElement).value)} />
          <span class="etiquette">Sa classe</span>
          <div class="choix-classes" role="group" aria-label="Classe">
            {CLASSES.map((c) => (
              <button type="button" key={c} class="puce" aria-pressed={c === classe} onClick={() => setClasse(c)}>
                {c}
              </button>
            ))}
          </div>
          <button class="bouton principal" type="submit" disabled={!ok}>
            C'est parti
          </button>
          {onAnnuler && (
            <button class="bouton discret" type="button" onClick={onAnnuler}>
              Annuler
            </button>
          )}
        </form>
      </div>
    </main>
  );
}

/* ---------- accueil de l'enfant ---------- */

const MOTS_CYCLE = { 1: "Coucou", 2: "Salut", 3: "" } as const;

function AccueilEnfant({ profil, etat, onParents }: { profil: Profil; etat?: EtatProgression; onParents: () => void }) {
  const cycle = cycleDe(profil.classe);
  const prog = programmeDe(profil.classe);
  const pos = positionScolaire(new Date());
  const jour = jourLocal(new Date());
  return (
    <main class="ecran" data-cycle={cycle}>
      <header class="entete">
        <div class="pastille">
          <Renard taille={cycle === 1 ? 52 : 40} coach={cycle === 3} />
        </div>
        <div class="entete-texte">
          <h1>{MOTS_CYCLE[cycle] ? `${MOTS_CYCLE[cycle]} ${profil.prenom} !` : profil.prenom}</h1>
          <span>
            {profil.classe} · période {pos.periode}
          </span>
        </div>
        <button class="bouton-parents" onClick={onParents} aria-label="Espace parents, protégé">
          <Cadenas /> Parents
        </button>
      </header>
      {prog && etat ? <Ceintures prog={prog} etat={etat} jour={jour} /> : <BientotDisponible classe={profil.classe} />}
    </main>
  );
}

function Ceintures({ prog, etat, jour }: { prog: ProgrammeClasse; etat: EtatProgression; jour: string }) {
  const prets = prog.domaines.filter((d) => epreuvePrete(etat, d.id, jour));
  const jeuxDuJour = useMemo(() => {
    const ids: string[] = [];
    for (const d of prog.domaines) {
      const c = prochaineCeinture(prog, etat, d.id);
      if (c && c.jeux[0] && !ids.includes(c.jeux[0])) ids.push(c.jeux[0]);
    }
    return ids.slice(0, 3);
  }, [prog, etat]);
  return (
    <div class="contenu">
      {prets.length > 0 && (
        <section class="carte defi">
          <h2>Tu es prêt !</h2>
          <p>Épreuve de la ceinture {prochaineCeinture(prog, etat, prets[0].id)?.couleur} : {prets[0].nom}</p>
        </section>
      )}
      <section class="carte">
        <h2>Le chemin du jour</h2>
        <div class="tuiles">
          {jeuxDuJour.map((id) => (
            <div class="tuile" key={id}>
              <span class="tuile-nom">{insecable(JEUX[id]?.nom ?? id)}</span>
              {!JEUX[id]?.disponible && <span class="badge">bientôt</span>}
            </div>
          ))}
        </div>
      </section>
      <section class="carte">
        <h2>Mes ceintures</h2>
        <ul class="ceintures">
          {prog.domaines.map((d) => {
            const actuelle = etat.domaines[d.id]?.couleur ?? "blanche";
            const prochaine = prochaineCeinture(prog, etat, d.id);
            const pct = avancement(etat, d.id, jour);
            return (
              <li key={d.id}>
                <Ceinture couleur={actuelle} />
                <div class="ceinture-texte">
                  <span class="ceinture-nom">{d.nom}</span>
                  <div class="barre" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                    <i style={{ width: `${pct}%` }} />
                  </div>
                  <span class="doux petit">{prochaine ? `Vers la ceinture ${prochaine.couleur}` : "Ceinture noire !"}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function BientotDisponible({ classe }: { classe: Classe }) {
  return (
    <div class="contenu">
      <section class="carte">
        <h2>Les ceintures de {classe} arrivent bientôt</h2>
        <p class="doux">Pour l'instant, les ceintures existent en grande section et au CP. Les autres classes arriveront avec les prochaines versions.</p>
      </section>
    </div>
  );
}

/** Espace insécable avant « ? », « ! », « : » (typographie française). */
function insecable(t: string): string {
  return t.replace(/ ([?!:;])/g, "\u00a0$1");
}

/* ---------- verrou parental ---------- */

function Verrou({ onOuvert, onAnnuler }: { onOuvert: () => void; onAnnuler: () => void }) {
  const [q, setQ] = useState(() => questionVerrou());
  const [saisie, setSaisie] = useState("");
  const [erreur, setErreur] = useState(false);
  return (
    <main class="ecran parent">
      <form
        class="carte formulaire verrou"
        onSubmit={(e) => {
          e.preventDefault();
          if (verifierVerrou(q, saisie)) onOuvert();
          else {
            setErreur(true);
            setSaisie("");
            setQ(questionVerrou());
          }
        }}
      >
        <h1>Espace parents</h1>
        <label for="verrou">{q.texte}</label>
        <input id="verrou" inputMode="numeric" value={saisie} autoComplete="off" onInput={(e) => setSaisie((e.target as HTMLInputElement).value)} />
        {erreur && <p class="erreur">Ce n'est pas la bonne réponse. Voici une autre question.</p>}
        <button class="bouton principal" type="submit">
          Ouvrir
        </button>
        <button class="bouton discret" type="button" onClick={onAnnuler}>
          Retour
        </button>
      </form>
    </main>
  );
}

/* ---------- espace parent ---------- */

const CLASSE_RYTHME: Record<Rythme, string> = { "en avance": "ok", "dans le rythme": "ok", "à renforcer": "attention" };

function EspaceParent({
  donnees,
  profil,
  onChoisir,
  onAjouter,
  onFermer,
}: {
  donnees: Donnees;
  profil: Profil;
  onChoisir: (id: string) => void;
  onAjouter: () => void;
  onFermer: () => void;
}) {
  const prog = programmeDe(profil.classe);
  const etat = donnees.progression[profil.id];
  const pos = positionScolaire(new Date());
  return (
    <main class="ecran parent">
      <header class="entete-parent">
        <button class="retour" onClick={onFermer} aria-label="Retour à l'accueil de l'enfant">
          ‹
        </button>
        <div>
          <h1>Le chemin de {profil.prenom}</h1>
          <span class="doux">
            {profil.classe} · année {pos.annee}
          </span>
        </div>
      </header>
      <div class="contenu">
        <section class="carte">
          <h2>Profils</h2>
          <div class="choix-classes">
            {donnees.profils.map((p) => (
              <button key={p.id} class="puce" aria-pressed={p.id === profil.id} onClick={() => onChoisir(p.id)}>
                {p.prenom} · {p.classe}
              </button>
            ))}
            <button class="puce" onClick={onAjouter}>
              + Ajouter
            </button>
          </div>
        </section>
        {prog && etat ? (
          <>
            <section class="carte">
              {etat.place ? (
                <>
                  <h2>{phraseRythme(profil.prenom, rythmeGlobal(prog, etat, pos.periode))}</h2>
                  <ul class="rythmes">
                    {prog.domaines.map((d) => {
                      const r = rythmeDomaine(etat, d.id, pos.periode);
                      return (
                        <li key={d.id}>
                          <Ceinture couleur={etat.domaines[d.id]?.couleur ?? "blanche"} largeur={36} />
                          <span>{d.nom}</span>
                          <span class={`pilule ${CLASSE_RYTHME[r]}`}>{r}</span>
                        </li>
                      );
                    })}
                  </ul>
                </>
              ) : (
                <>
                  <h2>Prochaine étape : le test de départ</h2>
                  <p class="doux">Quelques minutes de jeu placeront {profil.prenom} au bon endroit du chemin. En attendant, aucun retard n'est compté.</p>
                </>
              )}
            </section>
            <section class="carte">
              <h2>Les 5 périodes</h2>
              <ol class="periodes">
                {([1, 2, 3, 4, 5] as const).map((p) => (
                  <li key={p} class={p === pos.periode ? "en-cours" : ""}>
                    <div class="periode-titre">
                      <strong>Période {p}</strong> <span class="doux">{NOMS_PERIODES[p]}</span>
                      {p === pos.periode && <span class="pilule">en cours</span>}
                    </div>
                    {p === pos.periode && (
                      <ul class="objectifs">
                        {prog.domaines.flatMap((d) =>
                          d.ceintures[p - 1].objectifs.map((o) => (
                            <li key={d.id + o.texte}>
                              {o.texte}
                              {o.officiel && <span class="officiel">repère officiel</span>}
                            </li>
                          )),
                        )}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
              <p class="doux petit">{prog.source}</p>
            </section>
          </>
        ) : (
          <section class="carte">
            <p class="doux">Le chemin de l'année sera disponible pour la classe de {profil.classe} dans une prochaine version.</p>
          </section>
        )}
        <p class="doux petit centre">Ceintures de l'année : {COULEURS.join(", ")}.</p>
      </div>
    </main>
  );
}
