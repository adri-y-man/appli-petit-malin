# Petit Malin

Jeu web pour enfants (de la PS au CE2 environ) : 75 activités en 12 catégories — calcul,
anglais, lecture, écriture, peinture, musique, animaux, mémoire, formes, jeux de société,
codage, chiffres romains. Une page autonome, installable sur téléphone (PWA), sans
dépendance ni étape de construction.

## Les consignes permanentes de l'utilisateur

- « L'application doit être réalisée avec les plus hauts standards de l'industrie. Elle doit
  être soignée et d'une grande qualité, tant sur le plan fonctionnel, UX que UI. »
- **Échanges et commits en français**, phrases simples, termes que l'utilisateur reconnaît.
- **Jamais de clé ni de mot de passe demandés dans la conversation.**
- **Quand un site est bloqué** (proxy, Cloudflare…), le lui dire : il l'ajoutera à la liste
  blanche de l'environnement, ou déposera le document dans son Google Drive.
- Avant une décision de produit qui n'est pas évidente, lui proposer une recommandation
  argumentée ; quand il dit « ne code rien », ne rien coder.

## Où est quoi

- `index.html` : toute l'appli (environ 16 000 lignes, 4 Mo : images et sons intégrés en
  data URI). Le style d'abord, puis un seul `<script>` (vers la ligne 5 760) :
  - les réglages communs en tête : `MIN_LEVEL`, `MAX_LEVEL` (5 niveaux ; 7 pour « Trouve le
    bug »), `STARS_TO_LEVEL_UP` (5 étoiles pour monter), `MISTAKES_TO_LEVEL_DOWN` (3 erreurs
    d'affilée pour redescendre) ;
  - les données de chaque jeu : `XXX_DEFS` (le contenu) et `XXX_LEVEL_POOL` (ce qui est
    proposé à chaque niveau) ;
  - chaque jeu est un « mode » (`data-mode="romanread"`…), avec sa tuile dans le menu.
- `liste-des-jeux-petit-malin.html` : la liste filtrable de toutes les activités (tableau
  `DATA` dans son script). **À mettre à jour à chaque jeu ajouté, renommé ou retiré.**
- `sw.js` : le service worker (hors connexion). **Changer `CACHE_NAME`** dès qu'un fichier
  de `APP_SHELL` change, sinon les téléphones gardent l'ancienne version.
- `manifest.webmanifest`, `icons/` : l'installation sur l'écran d'accueil.
- `audio/` : musique de menu (Pixabay, licence libre) et son de passage de niveau.
- `TODO.md` : les prochaines demandes de l'utilisateur, pas encore faites.
- `README.md` : présentation (attention : il parle encore de 3 bonnes réponses pour monter
  de niveau ; le code en demande 5 étoiles).

## Vérifier chaque changement

- Ouvrir la page dans un navigateur réel. Dans une session Claude Code cloud, Chromium et
  Playwright sont préinstallés : `NODE_PATH=/opt/node-tools/node_modules node script.cjs`,
  et la page s'ouvre en `file://` ou via `python3 -m http.server`.
- Regarder le jeu modifié **sur téléphone (portrait et paysage), tablette et ordinateur** :
  textes coupés, boutons trop petits, éléments décentrés, réponses en double.
- Jouer une partie entière : monter de niveau, redescendre, revenir au menu.
- Vérifier qu'aucune erreur n'apparaît dans la console.

## Livrer

- Branche `main` (publiée par GitHub Pages) ; ne jamais pousser ailleurs sans accord.
- Avant de pousser : `git fetch` puis fusion de `origin/main`.
- Message de commit en français : un titre, puis ce qui change et pourquoi.
- Mettre à jour dans le même lot : `liste-des-jeux-petit-malin.html`, `TODO.md` (retirer ce
  qui est fait), `CACHE_NAME` dans `sw.js` si besoin.

## L'autre projet : la nouvelle appli

L'utilisateur développe une nouvelle appli, alignée sur les programmes officiels, avec des
ceintures de judo et un renard qui grandit avec l'enfant : dépôt
`adri-y-man/appli-petit-malin-b` (branche `main`). Ce n'est pas une évolution de Petit Malin :
elle a été écrite à part, sans code commun. Elle dit, dans son `docs/petit-malin.md`, ce
qu'elle a repris de Petit Malin et ce qu'elle a changé.

Règle : on peut lire la nouvelle appli pour s'en inspirer (l'ajouter à la session en lecture
seule quand c'est utile), **jamais la modifier depuis une session de Petit Malin**, et ne
rien y porter sans que l'utilisateur le demande. Tout ce qui passe d'un projet à l'autre se
note dans le `docs/petit-malin.md` de la nouvelle appli.

La branche `nouvelle-appli` de ce dépôt est l'ancien emplacement de la nouvelle appli : elle
ne sert plus (copiée dans `appli-petit-malin-b` le 14 décembre 2026).
