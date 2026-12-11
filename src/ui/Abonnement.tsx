import { useState } from "preact/hooks";
import { JOURS_ESSAI, MAX_PROFILS, OFFRE, SEANCES_DECOUVERTE, enEssai, estActif, type Abonnement, type Formule } from "../domain/abonnement";
import type { Boutique } from "../boutique/boutique";
import { FlecheRetour } from "./CadreJeu";
import { Cadenas } from "./dessins";
import { Renard } from "./renard";

const date = (t: number) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

const AVANTAGES = [
  "Tout le chemin de l'année, de la ceinture jaune à la rouge, dans tous les domaines",
  `Tous vos enfants, jusqu'à ${MAX_PROFILS} profils, de la petite section au CP`,
  "Le mode Petits sans limite, après les séances découverte",
  "Sans publicité ni collecte de données : tout reste sur cet appareil",
];

/** L'écran de la formule Famille, réservé au parent (on y arrive par le verrou parental). */
export function EcranAbonnement({ abonnement, boutique, onAbonne, onFermer }: { abonnement?: Abonnement; boutique: Boutique; onAbonne: (a: Abonnement) => void; onFermer: () => void }) {
  const [formule, setFormule] = useState<Formule>("annuel");
  const [etat, setEtat] = useState<"pret" | "en-cours" | "erreur" | "rien-a-restaurer">("pret");
  const actif = estActif(abonnement);

  async function acheter() {
    setEtat("en-cours");
    try {
      onAbonne(await boutique.acheter(formule));
      setEtat("pret");
    } catch {
      setEtat("erreur");
    }
  }
  async function restaurer() {
    setEtat("en-cours");
    try {
      const a = await boutique.restaurer();
      if (a) onAbonne(a);
      setEtat(a ? "pret" : "rien-a-restaurer");
    } catch {
      setEtat("erreur");
    }
  }

  return (
    <main class="ecran parent abonnement">
      <header class="entete-parent">
        <button class="retour" onClick={onFermer} aria-label="Retour">
          <FlecheRetour />
        </button>
        <div>
          <h1>La formule Famille</h1>
          <span class="doux">Un seul abonnement pour tous vos enfants</span>
        </div>
      </header>
      <div class="contenu">
        {boutique.nature === "demo" && <p class="bandeau-demo">Version de démonstration : aucun paiement n'est demandé.</p>}
        {actif ? (
          <section class="carte abonne">
            <Renard taille={110} humeur="content" />
            <h2>{enEssai(abonnement) ? "Votre essai gratuit est en cours" : "Vous avez la formule Famille"}</h2>
            <p>
              {enEssai(abonnement) ? `Essai gratuit jusqu'au ${date(abonnement!.expire)}, puis ${OFFRE[abonnement!.formule].prix} ${OFFRE[abonnement!.formule].detail}.` : `Formule ${abonnement!.formule === "annuel" ? "annuelle" : "mensuelle"}, ${abonnement!.annule ? "jusqu'au" : "renouvelée le"} ${date(abonnement!.expire)}.`}
            </p>
            <p class="doux petit">Pour changer de formule ou annuler : réglages de votre compte Apple ou Google, rubrique Abonnements.</p>
            <button class="bouton principal fonce large" onClick={onFermer}>
              Retour au chemin
            </button>
          </section>
        ) : (
          <>
            <section class="carte presentation">
              <Renard taille={84} humeur="content" />
              <ul class="avantages">
                {AVANTAGES.map((a) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
              <p class="doux petit">Toujours gratuits, sans abonnement : le test de départ, la première ceinture de chaque domaine, et {SEANCES_DECOUVERTE} séances découverte en petite et moyenne section.</p>
            </section>
            <fieldset class="carte formules">
              <legend>Choisissez votre formule</legend>
              {(["annuel", "mensuel"] as const).map((f) => (
                <label key={f} class={`formule ${formule === f ? "choisie" : ""}`}>
                  <input type="radio" name="formule" value={f} checked={formule === f} onChange={() => setFormule(f)} />
                  <span class="formule-nom">
                    {f === "annuel" ? "À l'année" : "Au mois"}
                    {f === "annuel" && <span class="economie">−37 %</span>}
                  </span>
                  <span class="formule-prix">
                    <strong>{OFFRE[f].prix}</strong> {OFFRE[f].detail}
                  </span>
                </label>
              ))}
            </fieldset>
            <button class="bouton principal fonce large" onClick={acheter} disabled={etat === "en-cours"}>
              {etat === "en-cours" ? "Un instant…" : `Essayer gratuitement ${JOURS_ESSAI} jours`}
            </button>
            <p class="mentions">
              Puis {OFFRE[formule].prix} {OFFRE[formule].detail}. Sans engagement : annulable à tout moment dans les réglages de votre compte Apple ou Google, au plus tard 24 heures avant la fin de l'essai pour ne rien payer.
            </p>
            {etat === "erreur" && <p class="erreur">L'achat n'a pas abouti. Rien n'a été payé : vous pouvez réessayer.</p>}
            {etat === "rien-a-restaurer" && <p class="erreur">Aucun abonnement trouvé sur ce compte.</p>}
            <button class="bouton discret" onClick={restaurer} disabled={etat === "en-cours"}>
              Restaurer mes achats
            </button>
          </>
        )}
      </div>
    </main>
  );
}

/** Dans l'espace parents : où en est l'abonnement. */
export function SectionAbonnement({ abonnement, onVoir }: { abonnement?: Abonnement; onVoir: () => void }) {
  const actif = estActif(abonnement);
  return (
    <section class="carte section-abonnement">
      <h2>Formule Famille</h2>
      <p class="doux">
        {actif
          ? enEssai(abonnement)
            ? `Essai gratuit jusqu'au ${date(abonnement!.expire)}.`
            : `Active jusqu'au ${date(abonnement!.expire)}.`
          : "Pas encore d'abonnement : le test de départ, la première ceinture de chaque domaine et les séances découverte restent gratuits."}
      </p>
      <button class="bouton secondaire" onClick={onVoir}>
        {actif ? "Voir mon abonnement" : `Essayer gratuitement ${JOURS_ESSAI} jours`}
      </button>
    </section>
  );
}

/** Côté enfant : la suite du chemin s'ouvre avec la formule. Il faut un grand (verrou parental). */
export function CarteVerrouillee({ titre, texte, onDemander }: { titre: string; texte: string; onDemander: () => void }) {
  return (
    <button class="carte defi verrouillee" onClick={onDemander}>
      <span class="verrou-rond" aria-hidden="true">
        <Cadenas />
      </span>
      <span class="defi-texte">
        <strong>{titre}</strong>
        <span>{texte}</span>
      </span>
    </button>
  );
}
