# Nouvelle appli (nom à venir)

Application d'apprentissage pour les enfants de la petite section au CM2,
**alignée sur les programmes officiels de l'Éducation nationale**
(maternelle et cycle 2 : Bulletin officiel du 31 octobre 2024 ;
cycle 3 : Bulletin officiel du 17 avril 2025).

Ce n'est pas une évolution de *Petit Malin* : c'est une nouvelle application,
développée sur cette branche (`nouvelle-appli`), sans historique commun avec
l'ancienne. L'appli *Petit Malin* actuelle reste intacte sur la branche `main`,
avec une copie de sauvegarde sur la branche `sauvegarde/petit-malin-v1`.

## Le principe

- **Pour l'enfant, des ceintures.** Par domaine et par période, de la blanche
  à la noire. La noire correspond aux cibles officielles de fin d'année
  (par exemple 9 calculs en 3 minutes et 30 mots lus par minute en fin de CP).
  En PS et MS, un album d'autocollants remplace les ceintures.
- **Pour le parent, le chemin de l'année.** 5 périodes calées sur le calendrier
  scolaire, avec les repères officiels, des bilans de période et des idées
  d'activités sans écran.
- **Un renard qui grandit avec l'enfant.** Compagnon au cycle 1, guide au
  cycle 2, coach au cycle 3 : une seule appli, un seul univers, trois âges
  visuels.

## Documents

- [Décisions déjà prises](docs/decisions.md)
- [Feuille de route : socle et trois vagues](docs/feuille-de-route.md)
- [Ordre d'étude des sons au CP](data/progression-sons-cp.json)

Maquettes et analyses (artefacts privés sur claude.ai) :

- Canevas des maquettes : https://claude.ai/artifact/Fp1yzVJYS6dPHKcQvoZvvR
- Comparaison avec le programme : https://claude.ai/artifact/JL4KpssmqFPPg591M2BYXH
- Feuille de route détaillée : https://claude.ai/artifact/DJZGcDbT8eQrvEBBpkCn66
- Planche des objets à compter (style v3 retenu) : https://claude.ai/artifact/J8HsZKLU6SucTBmYSsTE3a
- Pour reprendre le travail dans une nouvelle session : `docs/reprise.md`

## Lancer l'appli

Il faut [Node.js](https://nodejs.org) 22 ou plus récent.

```sh
npm install      # une seule fois
npm run dev      # appli de développement sur http://localhost:5173
npm test         # tests automatiques
npm run build    # version finale dans dist/
npm run voix     # génère la voix du renard (clé Google Cloud requise)
```

Sans fichiers de voix générés, l'appli utilise la voix du téléphone.

## Organisation du code

- `src/domain/` : les règles, sans interface (ceintures, épreuves, périodes,
  rythme, verrou parental). Testées dans `domaine.test.ts`.
- `src/data/` : les programmes par classe (GS et CP pour l'instant) et le
  catalogue des jeux.
- `src/storage/` : les profils et la progression, stockés sur l'appareil.
- `src/jeux/` : les jeux. `calcul-flash.ts` (saisie au clavier) et les jeux
  à choix (`maisons-du-nombre.tsx`, `compte-les-objets.tsx`), déclarés dans
  `registre.ts`.
- `src/audio/` : la voix du renard. Chaque phrase a une clé ; le fichier
  `public/voix/<clé>.mp3` est joué s'il existe, sinon la voix du téléphone.
  `scripts/generer-voix.ts` génère les fichiers manquants.
- `src/ui/` et `src/app.tsx` : l'interface (Preact), avec trois âges visuels
  selon le cycle.
