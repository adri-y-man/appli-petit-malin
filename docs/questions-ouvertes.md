# Questions ouvertes

## Site de test en ligne

GitHub Pages ne publie qu'un site par dépôt, et c'est aujourd'hui Petit Malin
(branche `main`) qui l'occupe. Deux pistes pour publier la nouvelle appli à côté :

- un service comme Vercel, qui publie automatiquement la branche `nouvelle-appli`
  à une autre adresse ;
- un dépôt GitHub séparé pour la nouvelle appli.

Décision reportée (10 décembre 2026).

## Service de voix

Conseil : Google Cloud Text-to-Speech (voix françaises naturelles, prononciation
des sons isolés réglable en SSML, gratuit au volume de l'appli). Alternative :
Azure. ElevenLabs plus tard, pour les histoires. En attente de la décision et
d'une clé d'API. Le code fonctionne déjà sans : voix du téléphone en secours.

## Nom de l'appli

Piste principale : « Malino ». À vérifier : INPI (classes 9, 41, 28), noms de
domaine, stores, réseaux sociaux.

## À faire relire par un enseignant

- L'ordre des sons au CP (`data/progression-sons-cp.json`) et les mots de
  lecture par période (`src/jeux/lecture.ts`).
- Le découpage des ceintures par période (`src/data/programme-*.ts`).

## Durée du test de départ

Un enfant qui réussit tout répond à 72 questions en GS et 96 au CP (4 par
ceinture et par domaine). Piste : sauter une ceinture après un sans-faute, puis
revenir en arrière en cas d'échec.
