# CODEX_HANDOFF.md — Relais Phase 2 pour Codex

Ce dépôt livre un **Tycoon Idle 3D complet et visuellement riche (*Stylized Lush 3D*)**, prêt pour les finitions Phase 2, les tests automatisés, l'ajout de **Candivelle** et le packaging **Capacitor Android + Google AdMob**.

> Cherchez toutes les balises `// TODO(CODEX):` dans `src/`.

## 1. État livré
- **Cœur Hub (`src/core/`)** : `walletStore.ts`, `AdManager.ts` (cooldown `180 s`, simu dev), `gamesList.ts`, `AdSimulationModal.tsx`.
- **Moteur Tycoon (`src/games/terracity/`)** : 9 infrastructures, cycles de production, 9 Managers auto, 12 Spécialistes (`×1,5`–`×20`, fusion doublons, 2 slots), paliers automatiques (`10/25/50/100`), arbre de Recherche (6 techs PR), 8 missions, récompenses quotidiennes 7 jours, migration sauvegarde `v1 → v2`.
- **Scène 3D** : `ACESFilmicToneMapping`, `PCFSoftShadowMap` `2048×2048`, cascade turquoise avec écume/remous, arbres en grappes arrondies (0 cône), fleurs, 9 bâtiments × 4 paliers (radar Défense dès Niv. 5), **train/bateau/avion 3D animés** dès construction de Gare/Port/Aéroport, badges discrets + pièce rebondissante, support `.glb` via `modelUrl`.
- **UI Mobile 5 pages** : `Carte`, `Ville`, `Équipe`, `Tech`, `Hub` (thème crème/azur/or tactile).

## 2. Tâches prioritaires pour Codex (Phase 2)
1. **Écran d'accueil du Hub multi-jeux & Jeu Match-3 « Candivelle »**
   - Créer `src/core/components/HubHome.tsx` et brancher la navigation dans `src/App.tsx`.
   - Créer `src/games/candivelle/` utilisant `useWalletStore` et `adManager`, puis activer son entrée dans `src/core/gamesList.ts`.
2. **Boutique Hub cross-jeux (skins & thèmes)**
   - Créer `src/core/shopStore.ts` pour des skins 3D `.glb` ou bonus permanents partageables entre jeux.
3. **Tests unitaires Vitest (`src/games/terracity/engine/__tests__/formulas.test.ts`)**
   - Tester `getBulkUpgradeCost` (`x1`, `x10`, `max`), paliers `10/25/50/100`, cumul des multiplicateurs Spécialistes (`×1,5`..`×20`), bonus Défense `>= 80 %`, déficit énergétique, calcul hors-ligne (uniquement bâtiments avec Manager !).
4. **Capacitor Android + `@capacitor-community/admob` + RGPD/UMP**
   - Installer `@capacitor/core`, `@capacitor/android`, `@capacitor-community/admob`, `@capacitor/app` et `@capacitor/cli`.
   - Remplacer les stubs dans `src/core/AdManager.ts` (`ADMOB_CONFIG`, `initialize`, `requestConsent`, `showBanner`, `hideBanner`, `showInterstitial`, `showRewarded`).
   - Vérifier les 4 placements déjà câblés : `terracity_boost_x2`, `terracity_specialist_chest`, `terracity_daily_x2`, `terracity_offline_x2`.
   - Gérer le bouton retour matériel Android dans `src/App.tsx`.
5. **Polish audio & assets `.glb`**
   - Ajouter `src/core/soundManager.ts` (sons pièces, construction, coffre épique, train/avion discrets, bouton muet).
   - Remplacer progressivement les bâtiments procéduraux via `modelUrl` / `modelUrls` dans `src/games/terracity/config/buildings.ts`.

## 3. Commandes
- `npm run dev` — serveur de développement
- `npm run typecheck` — vérification TypeScript strict
- `npm run build` — build de production (`dist/`)
