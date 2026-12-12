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

## Repères officiels du CE1

Réglé le 11 décembre 2026 : programme relu avec les annexes 3 et 4 du BO n°41
(voir `decisions.md`). Les sites education.gouv.fr, eduscol et Légifrance
refusent les accès automatisés (protection Cloudflare) : pour les prochaines
classes, déposer les PDF des programmes dans le Drive.

## Programme d'anglais (à fournir)

Les jeux d'anglais du CP et du CE1 suivent pour l'instant un découpage proposé.
Pour l'aligner sur le texte officiel, déposer dans le Drive le programme de
langues vivantes du cycle 2 (et ses repères annuels, s'il y en a).

## Durée du test de départ

Réglé le 10 décembre 2026 : après un sans-faute, le test saute une ceinture
(retour en arrière en cas d'échec juste après). Un enfant qui réussit tout
répond à 48 questions en GS et 64 au CP, au lieu de 72 et 96. À surveiller en
test réel : c'est encore long pour un enfant de GS très à l'aise.

## Hébergeur du compte parent (à trancher)

Il faut : une authentification par e-mail sans mot de passe et avec Apple, une petite base de données, un hébergement en Europe et des règles d'accès par foyer.

- **Supabase, région Paris (recommandé)** : Postgres, authentification par lien magique et Apple intégrée, règles d'accès par ligne. Offre gratuite suffisante au lancement, puis environ 25 $/mois. Le code reste portable, car c'est du Postgres standard.
- **Firebase, région Paris** : très simple, mais propriétaire (Google) et moins portable.
- **Hébergement maison chez Scaleway ou OVH** : maîtrise totale, mais beaucoup plus de travail (envoi des e-mails, sécurité, sauvegardes).

Il faudra aussi un nom de domaine (pour les liens de connexion envoyés par e-mail) et un expéditeur d'e-mails.

## Saisons dans les outre-mer (12 décembre 2026)

Le programme d'histoire-géographie du CP demande les saisons « en fonction du lieu de vie de l'élève ». L'appli décrit les quatre saisons de France métropolitaine. Pour un enfant des Antilles, de Guyane, de La Réunion ou de Mayotte, il faudrait une variante (saison sèche, saison des pluies), réglée dans le profil. À décider.
