# Voix du renard : phrases à générer

Fichier écrit par `npm run voix:manquantes` (dernière mise à jour : 2026-12-11). **Ne pas modifier à la main.**

**Pour la session voix** : récupérer la branche `nouvelle-appli`, puis lancer `npm run voix`.
Le script génère toutes les phrases ci-dessous, et seulement elles (celles qui ont déjà
un fichier dans `public/voix/` sont ignorées), puis met à jour `public/voix/manifest.json`.
Relancer ensuite `npm run voix:manquantes` : la liste doit être vide.

- Phrases que l'appli peut dire : 1812
- **Phrases sans fichier audio : 25**
- Fichiers audio qui ne servent plus (phrases retirées ou réécrites) : 0

## Phrases sans fichier audio

- `b1d96994` Coucou ! Tu viens jouer avec moi ? Demande à un grand de rester à côté de toi.
- `fc329d4a` Chut… le renard dort. On rejouera demain !
- `09276959` Bravo ! Voici un autocollant pour ton album.
- `8a7c72ec` Bravo ! Le renard est fatigué, il va dormir. À demain !
- `21d8af1f` Voici ton album d'autocollants.
- `b6d1c016` Touche le ballon rouge.
- `bada9010` Presque ! Voici le ballon rouge.
- `aa6aebf8` Touche le ballon bleu.
- `3a1cd18e` Presque ! Voici le ballon bleu.
- `291d277b` Touche le ballon jaune.
- `bdb7a559` Presque ! Voici le ballon jaune.
- `17a025dd` Touche le ballon vert.
- `65981bcf` Presque ! Voici le ballon vert.
- `4f6977e2` Touche le ballon orange.
- `10a4a914` Presque ! Voici le ballon orange.
- `32989e05` Touche le ballon violet.
- `83036a2f` Presque ! Voici le ballon violet.
- `f2bf5835` Touche le ballon rose.
- `93579243` Presque ! Voici le ballon rose.
- `44383827` Où est écrit ton prénom ? Touche-le.
- `8206e497` Touche la première lettre de ton prénom.
- `2adc35e1` Quelle lettre manque dans ton prénom ?
- `00947529` Presque ! Voici ton prénom.
- `2ab9a8c6` Presque ! Ton prénom commence par cette lettre.
- `43a509d2` Presque ! Voici la lettre qui manque.

## Fichiers qui ne servent plus

Ils peuvent être supprimés de `public/voix/` (puis relancer `npm run voix` pour refaire le manifeste).

Aucun.
