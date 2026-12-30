# PROGRESS.md — Mise à niveau « Vrai Idle Tycoon Pro »

> Sauvegarde continue (`npm run build` + `git commit` après chaque étape).

## Étape 1 — Économie 1 Trillion, Prestige (+10 %) & Anti-triche
- [x] Formatage grands nombres (`K`, `M`, `Md`, `T`, `Qa`, `Qi`) dans `format.ts`
- [x] Échelle exponentielle des 12 secteurs (`20 $` → **Capitole `1,00 T $`**) + paliers `10/25/50/100/150/200`
- [x] Système de **Prestige / Cotation en Bourse** (`config/prestige.ts` : `+10 %`/Action, `+12 %` via Boutique Prestige, `+25 %` bonus Pub, 4 améliorations permanentes)
- [x] **Sécurité anti-triche** (`src/core/security/antiCheat.ts` : sauvegarde signée + backup, anti-clock-tampering, cooldowns anti-spam, `isDevToolsEnabled()` strict prod/dev)
- [x] Store Zustand `v5` + `npm run build` + commit Git

## Étape 2 — Portraits humains réalistes, Pouvoirs actifs Managers & Cartes riches
- [x] Composant `CharacterPortrait.tsx` (auto-chargement `public/portraits/{id}.png` + 24 portraits humains SVG illustrés avec cadres de rareté métalliques)
- [x] Pouvoirs actifs des 12 Managers (durée + cooldown + reset Pub)
- [x] Refonte riche des cartes `Infrastructures`, `Managers`, `Spécialistes` & `ChestRevealModal` (`BuildingThumbnail.tsx`, aperçu exact `+X $/s`, mini-portraits équipés)

## Étape 3 — Vrai Marché Tycoon & Écran Prestige / Bourse
- [x] `ShopHubPage.tsx` : Boost `×2` cumulable (`+2 h`, max `12 h`), Coffre Pub `Rare+` (CD `30 min`), Sauts dans le temps (`+30 min` Pub/j, `+1h/+4h/+24h`), Inventaire de Jetons (`×2/×5/×10/×20`), Coffres avec taux de drop transparents
- [x] Écran **Prestige / Bourse** (`PrestigeView.tsx` dans l'onglet `Tech / Prestige` + pastille `BottomNavBar`)

## Étape 4 — 6 leviers Pubs, Investisseur VIP, Missions en chaîne & Docs
- [x] Bouton flottant **Investisseur VIP (Hélicoptère)** toutes les 3–4 min (`+15 min` revenus contre 1 Pub)
- [x] Bannière discrète d'avertissement anti-triche (`integrityWarning`) + cooldown `30 min` & `+2 h` dans `MapSideButtons` + plafond hors-ligne dans `OfflineModal`
- [x] Missions guidées en chaîne (`10` étapes jusqu'à `1,00 T $` & Prestige)
- [x] Mise à jour `ASSETS_GUIDE.md` (nomenclature `public/portraits/{id}.png`) et `CODEX_HANDOFF.md`

## Étape 5 — Vérification finale `390×844`
- [x] Portraits humains + cadres rareté + badges pouvoirs actifs visibles avant & après embauche
- [x] Capitole exact à `1,00 T $` au Niv. 1 (`dam - 1` discount fix) et notation `K/M/Md/T`
- [x] Écran Prestige / Bourse (`+10 %` permanent par Action, boutique 4 perks, confirmation Pub `+25 %`)
- [x] Aucun bouton cheat visible & altération `localStorage` rejetée par signature (vérifié via Node harness + QA UI)

## TerraCity Idle v0.8.0 — Terre

- [x] Étape 1. Registre Terre, Lune et Mars, portefeuille et profil communs, version 0.8.0 (8). Transfert JSON et Base64 signé, schéma 1, validation, aperçu, restauration et reprise des sauvegardes locales v5. `npm run build` réussi, 20 tests réussis, dont le transfert entre deux installations. Le contrôle local ne remplace pas une autorité distante.

- [x] Étape 2. Accueil illustré, paramètres, accès au transfert et aux mondes, zoom et visite en six étapes avec Camille. Prime unique de 250 $ et 10 pièces, y compris après reprise. `npm run build` réussi, 21 tests réussis.

- [x] Étape 3. Cinq missions quotidiennes et six hebdomadaires, paliers, compteurs UTC, alertes et contrôle des sauts d’horloge en session. Les objectifs de carrière restent disponibles. `npm run build` réussi, 23 tests réussis, dont le lundi UTC et le paiement unique. Après fermeture complète, une absence plausible ne peut pas être distinguée avec certitude d’une avance de l’horloge sans heure de confiance.

- [x] Étape 4. Capacitor Android 9, AdMob 9.1.2, UMP avant initialisation, bannière dans le Hub, interstitiel lors des voyages et vidéos récompensées. Simulation web. `npm run build` réussi, 24 tests réussis, `node scripts/android.mjs` a synchronisé cinq extensions avec version 0.8.0 (8) et App ID de test. Vérification du SDK publicitaire sur appareil encore nécessaire.

- [x] Étape 5. Workflow GitHub Actions et guides en français, YAML lu par PyYAML (14 étapes). En copie propre, `npm ci` puis `npm run android:sync` ont généré Android sans SDK installé sur le PC. `npm run build` réussi, 24 tests réussis. Aucun dépôt distant configuré, exécution Gradle et récupération de l’APK à vérifier sur GitHub.

- [x] Carte côtière et 12 infrastructures. Géométries regroupées par parcelle, matérialisation des six paliers, vignettes de construction, cadrage adapté à la taille et recentrage. Contrôles en 390 × 844 sur le build de production sans erreur console. Accueil, planètes, tutoriel et relecture sans double prime, missions, vidéo simulée, refus de saisie corrompue et restauration par code et fichier JSON ont été testés sur une partie isolée.
- [x] Contrôle final. `npm run build` réussi, 26 tests réussis, YAML analysé et deux synchronisations Android successives validées (0.8.0, code 8). TerraClock compare le temps depuis le démarrage du téléphone, veille comprise, à une référence locale signée. Tant que le téléphone ne redémarre pas, le compteur reste comparable entre lancements. Validation native de Gradle, de la veille réelle, des annonces et du consentement à faire sur Android.

- [x] Internationalisation. Français par défaut, anglais et arabe avec mise en page RTL, police locale et choix mémorisé sur cet appareil. Catalogues dans src/i18n. Build Android sync, 31 tests et navigation entre les trois langues en 390 × 844 vérifiés sans erreur console.

- [x] Terre 0.8.0 · Quartiers · Étape 1. Départ vide sur les deux rives, sans logements, skyline, grues ni barrage préconstruits. Routes et pont conservés. Build TypeScript et Vite réussi.

- [x] Terre 0.8.0 · Quartiers · Étape 2. Quartiers groupés par secteur, progression 0/2/4/6/8 satellites, croissance animée, trafic local et centre des affaires déplacé hors de la chaussée. Build TypeScript et Vite réussi.

- [x] Terre 0.8.0 · Quartiers · Étape 3. 16 secteurs, modèles 3D, bonus, coût initial de 20 $ à 1 T et migration des cartes. Test de sauvegarde signée à 12 secteurs réussi. Reste à compléter les modules à l’étape 4. Build TypeScript et Vite réussi.

- [x] Terre 0.8.0 · Quartiers · Étape 4. 48 modules et 16 managers avec portraits et pouvoirs, 750 entrées EN et AR sur les libellés français. 35 tests passés. Contrôle Chrome 390 × 844 des deux rives, des paliers 10 à 100, des quatre nouveautés et des menus avec RTL. Fréquence d’images sur téléphone physique à mesurer. Build TypeScript et Vite réussi.
- Synchronisation Capacitor Android réussie après le build des quartiers.
- Miniatures isométriques du stade, du parc, de la marina et du musée. Planche WebP en quatre cases, vérifiée dans Ville et Prestige en 390 × 844. 35 tests réussis.
- Terre 0.8.0 · Modèles 3D du stade, du parc, de la marina et du musée harmonisés avec les miniatures. Pavillons, animations, cadrage et vérification des six paliers. Chrome 390 × 844, 36 tests et build local réussis.
- Signature permanente configurée pour TerraCity Stable. Installation parallèle aux anciens APK temporaires, contrôle du certificat et code de version automatique dans GitHub Actions.
- Terre 0.8.1 · Commande de version et publication automatique sur main, rive sud étendue à 16 nouveaux îlots, six évolutions par secteur, cinq étapes par tranche, 14 succès avec récompenses facultativement doublées et textes FR/EN/AR. 40 tests réussis, contrôle visuel Chrome 390 × 844.
