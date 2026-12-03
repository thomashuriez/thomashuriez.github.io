# Éveil (ex-appli Tractions) : journal et règles d'amélioration

App web d'une seule page (`index.html`), publiée par GitHub Pages sur https://thomashuriez.github.io. Images et vidéos dans `assets/`, fonctionnement hors connexion par `sw.js`, fiche d'installation `manifest.json`.
Propriétaire : Thomas. Héros par défaut : Kael (nom modifiable dans l'app).

## Règles pour toute modification (humaine ou automatique)
1. **Ne jamais perdre les données des utilisateurs.** Elles sont dans `localStorage["tractions"]` (clé conservée malgré le nouveau nom) (objet `S`) et les photos dans IndexedDB (`tractions-photos`). Toute nouvelle donnée s'ajoute avec une valeur par défaut dans `load()`. Ne jamais renommer ni supprimer une clé existante.
2. **Prudence sur la charge :** ne jamais augmenter la charge, le volume ni la difficulté au-delà de ce que prévoit déjà le programme (plafond du lest, pauses automatiques, garde-fous de douleur). Squat barre, soulevé de terre, dips et développé militaire barre sont présents à la demande de Thomas, pour la performance : garder leurs garde-fous (technique, 2 reps en réserve, progression lente, sécurités du rack) et ne pas augmenter leurs charges ou volumes au-delà du programme. Pas de kipping.
3. **Petites modifications, testées.** Ouvrir l'app dans Chrome headless (Playwright), cliquer dans les 4 onglets, vérifier qu'il n'y a aucune erreur JavaScript, regarder des captures.
4. **Incrémenter `APP_VERSION`** (en bas du script) à chaque publication : c'est ce qui déclenche la mise à jour automatique chez les utilisateurs.
5. Textes en français, ton chaleureux, tutoiement, sans jargon inutile.
6. Pas de nouvelle dépendance externe ni de service payant. Un nouveau média va dans `assets/` et dans la liste MEDIA de `sw.js` ; si un média existant change, changer son nom de fichier.
7. Noter chaque changement ci-dessous (date, quoi, pourquoi).
8. **Accès privé :** l'app est verrouillée par un code (empreinte `LOCK_H` dans index.html). Ne jamais retirer, contourner ni affaiblir ce verrou, et ne jamais écrire le code en clair dans le dépôt. Pour tester, définir `localStorage["eveil-acces"]` à la valeur de `LOCK_H` avant de charger la page.

## Avis des utilisateurs
Le bouton « Ton avis » (Progrès > Programme) ouvre un mail vers huriez.thomas@gmail.com avec un objet qui commence par `[Avis Éveil]` (anciennement `[Avis Tractions]`).

## Historique
- 2026-12-02 : tractions en clusters, Dos A/B, personnage Kael, onglets Semaine / Progrès / Mouvements.
- 2026-12-02 : exercices complémentaires (pull-over, face pull, oiseau, farmer walk) et animations.
- 2026-12-03 : tractions scapulaires ; oiseau en vue de profil et de 3/4 ; cadrages des vidéos.
- 2026-12-03 : Phase 2 (tension, variantes et front lever, lest plafonné) ; onglet Comprendre ; photos de progression ; nom du héros modifiable ; mise à jour automatique.
- 2026-12-03 : Phase 3 « Maîtrise » (front lever complet, traction à un bras en option avec pause auto si douleur, cycles Force / Volume / Allègement, records) ; tempo affiché sur chaque séance et chaque exercice ; espace « Ton avis ».
- 2026-12-03 : son de fin de repos plus grave ; tous les groupes musculaires (pectoraux, jambes, épaules et trapèzes, bras) avec 3 phases chacun, sélection par groupe dans Semaine, Mouvements et Progrès, silhouettes musculaires ; fiche « Ta semaine type ». Règle : uniquement du matériel de maison (banc de développé couché, banc de tirage vertical/horizontal, haltères, barre et disques, élastiques).
- 2026-12-03 : orientation performance à la demande de Thomas : dips (assistés, poids du corps, lestés), squat barre, soulevé de terre roumain et classique, développé militaire barre debout, haussements barre, curl barre, développé prise serrée, barre au front. Matériel supposé : rack et barres à dips en plus du reste.
- 2026-12-03 : l'app devient « Éveil ». Fenêtre de statut (niveaux et XP par groupe, radar, quêtes du jour, volume de la semaine sur silhouette touchable), mode séance plein écran, « dernière fois » sur chaque exercice, historique et 1RM estimé, suivi du corps, semaine type planifiée avec bouton Lancer, calendrier de régularité, sauvegarde et restauration, onglets Bilan / Charges / Corps / Programme, barre compacte au défilement, nouveau style des panneaux.
- 2026-12-03 : groupe Avant-bras (préhension) avec 3 phases, séance Grip et finisher préhension automatique en fin de séance de dos ; fiche « Le matériel pour bien te lancer » dans Comprendre.
- 2026-12-03 : palette rouge et or. Rouge = ambiance, boutons, alertes ; or = progression et récompenses (XP, niveaux, quêtes réussies, séries au max, radar, célébrations, badges).
- 2026-12-03 : boss de la semaine (PV = séries prévues, trophée si vaincu), arbre d'éveil en constellation, aura vivante en particules autour du héros (couleur selon le niveau), moments manga (niveau, record, boss), story du mois avec image à partager, avant/après à glisser, ambiance selon l'heure, signature sonore (série, coup, niveau, boss).
- 2026-12-03 : calculateur de disques et échauffement automatique, ressenti par exercice (progression adaptée, semaine allégée conseillée), matériel et mode blessure avec remplacements automatiques, sommeil et protéines (quêtes et bilan), titres à débloquer, boss légendaire en fin de cycle, animations développé couché / squat / développé militaire, guide de démarrage.
- 2026-12-03 : section « Corps profond » : routines guidées (respiration, périnée, vacuum, étirements haut et bas, mobilité du matin, muscles profonds) avec minuteur, rythme et sons ; onglet Mouvements « Profond » ; fiches Comprendre (muscles profonds ; respiration, périnée et vacuum ; étirements) ; quête et XP associées.
- 2026-12-03 : app allégée (1,8 Mo → 270 Ko) : images et vidéos sorties dans assets/ ; mode hors connexion (sw.js) ; manifest.json.
- 2026-12-03 : mode Élastiques (Progrès > Programme et guide de démarrage) : programme complet aux bandes pour chaque groupe avec 3 phases, dos aux élastiques, consignes adaptées ; fiche « S'entraîner avec des élastiques » (types de bandes, kit de départ, bandes par groupe, sécurité).
- 2026-12-03 : profil au démarrage (sexe, âge, objectif parmi 5) qui adapte charges de départ, semaine conseillée, conseils, fiches recommandées et affichage simplifié ; carte « Mon profil » ; lecture à voix haute (fiches, consignes des exercices, routines, mode séance) et guidage vocal des routines.
- 2026-12-03 : contrôle qualité complet ; confirmation avant de changer une séance qui contient déjà des séries ; séance dos sans tractions quand il n'y a pas de barre de traction.
- 2026-12-03 : accès privé (écran de verrouillage par code à 6 chiffres, retenu par appareil, bouton pour reverrouiller), non référencé par les moteurs de recherche (balise noindex, robots.txt).
- 2026-12-03 : graphisme — image de bienvenue et récap du mois cadrées sur le haut (tête plus coupée sur petit écran), fond des célébrations rendu opaque (le texte derrière ne transparaît plus).
- 2026-12-03 : musique — thème orchestral (Tanner Helland, CC BY 4.0, crédit dans le panneau Musique ; 2e thème dès le stade 3), coupé pendant repos/routines/lecture vocale, renforcé pendant les célébrations ; mode « Ma musique » avec raccourcis Spotify, Deezer, Apple Music, Amazon Music, YouTube Music ; dans ce mode les bips baissent la musique un instant au lieu de la couper. Toute nouvelle musique doit être libre de droits et créditée.
- 2026-12-03 : profil — boutons « Refaire le questionnaire de départ » (garde l'historique) et « Tout remettre à zéro » (double confirmation, efface données et photos, garde le déverrouillage).
- 2026-12-03 : onglet Profil (5e onglet) — profil, nom du héros, musique, mode poids/élastiques, matériel, données, verrouillage, avis, questionnaire et remise à zéro ; retirés de Progrès > Programme.
- 2026-12-03 : âge saisissable au clavier (questionnaire et onglet Profil, garde-fou 14-95 ans) ; zoom au double appui désactivé.
- 2026-12-03 : questionnaire de départ — reste affiché tant qu'il n'est pas terminé (reprise à la bonne étape après fermeture), plus de bouton « Passer » au premier lancement, choix du sexe obligatoire (option « ne pas dire »). Corrige un bug : le simple premier affichage faisait considérer l'app comme déjà utilisée.
- 2026-12-03 : objectifs à choix multiple (questionnaire et Profil) ; fiches recommandées = union des objectifs, séances conseillées = le plus exigeant, affichage simplifié seulement si « tonifier » est le seul objectif. Ancien format (un seul objectif) toujours lu.
- 2026-12-03 : 8 totems (hommes : Kael loup, Darius aigle, Ryu dragon, Voran tigre ; femmes : Elya phénix, Soren cerf, Mira serpent, Lyra lionne). Étape « Ton totem » dans le questionnaire (filtrée par sexe), choix dans l'onglet Profil. Toute la couleur d'accent de l'app suit le totem (variables CSS --a, --ar…), images dans assets/t/. Nom et titre par défaut suivent le totem ; un nom personnalisé est gardé.
