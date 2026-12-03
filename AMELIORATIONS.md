# Appli Tractions : journal et règles d'amélioration

App web d'une seule page (`index.html`), publiée par GitHub Pages sur https://thomashuriez.github.io.
Propriétaire : Thomas. Héros par défaut : Kael (nom modifiable dans l'app).

## Règles pour toute modification (humaine ou automatique)
1. **Ne jamais perdre les données des utilisateurs.** Elles sont dans `localStorage["tractions"]` (objet `S`) et les photos dans IndexedDB (`tractions-photos`). Toute nouvelle donnée s'ajoute avec une valeur par défaut dans `load()`. Ne jamais renommer ni supprimer une clé existante.
2. **Prudence sur la charge :** ne jamais augmenter la charge, le volume ni la difficulté au-delà de ce que prévoit déjà le programme (plafond du lest, pauses automatiques, garde-fous de douleur). Pas de soulevé de terre, pas d'hyperextensions, pas de kipping.
3. **Petites modifications, testées.** Ouvrir l'app dans Chrome headless (Playwright), cliquer dans les 4 onglets, vérifier qu'il n'y a aucune erreur JavaScript, regarder des captures.
4. **Incrémenter `APP_VERSION`** (en bas du script) à chaque publication : c'est ce qui déclenche la mise à jour automatique chez les utilisateurs.
5. Textes en français, ton chaleureux, tutoiement, sans jargon inutile.
6. Pas de nouvelle dépendance externe ni de service payant.
7. Noter chaque changement ci-dessous (date, quoi, pourquoi).

## Avis des utilisateurs
Le bouton « Ton avis » (onglet Progrès) ouvre un mail vers huriezthomas@gmail.com avec un objet qui commence par `[Avis Tractions]`.

## Historique
- 2026-12-02 : tractions en clusters, Dos A/B, personnage Kael, onglets Semaine / Progrès / Mouvements.
- 2026-12-02 : exercices complémentaires (pull-over, face pull, oiseau, farmer walk) et animations.
- 2026-12-03 : tractions scapulaires ; oiseau en vue de profil et de 3/4 ; cadrages des vidéos.
- 2026-12-03 : Phase 2 (tension, variantes et front lever, lest plafonné) ; onglet Comprendre ; photos de progression ; nom du héros modifiable ; mise à jour automatique.
- 2026-12-03 : Phase 3 « Maîtrise » (front lever complet, traction à un bras en option avec pause auto si douleur, cycles Force / Volume / Allègement, records) ; tempo affiché sur chaque séance et chaque exercice ; espace « Ton avis ».
- 2026-12-03 : son de fin de repos plus grave ; tous les groupes musculaires (pectoraux, jambes, épaules et trapèzes, bras) avec 3 phases chacun, sélection par groupe dans Semaine, Mouvements et Progrès, silhouettes musculaires ; fiche « Ta semaine type ». Règle : uniquement du matériel de maison (banc de développé couché, banc de tirage vertical/horizontal, haltères, barre et disques, élastiques).
