# CODEX_HANDOFF.md — Relais Phase 2 pour Codex

Ce dépôt livre un **Tycoon Idle 3D complet et visuellement riche (*Stylized Lush 3D*)**, prêt pour les finitions Phase 2, les tests automatisés, l'ajout de **Candivelle** et le packaging **Capacitor Android + Google AdMob**.

> Cherchez toutes les balises `// TODO(CODEX):` dans `src/`.

## 1. État livré — Grande Métropole Côtière Réaliste (`v4`)
- **Cœur Hub (`src/core/`)** : `walletStore.ts`, `AdManager.ts` (cooldown `180 s`, simu dev), `gamesList.ts`, `AdSimulationModal.tsx`.
- **Moteur Tycoon `v4` (`src/games/terracity/`)** : **12 secteurs jouables**, **6 paliers visuels (`0..5`)**, **modules internes (`0→10`)** par bâtiment, ressource **Électricité (`MW`)** avec vente de surplus & alerte déficit, 12 Managers auto, 12 Spécialistes (`×1,5`–`×20`, fusion doublons, 2 slots), arbre de Recherche (6 techs PR), 8 missions, récompenses quotidiennes 7 jours, Multi-Maps (`Vallée de TerraCity`, `Baie Industrielle`, `Plateau Stratégique`), migration douce `v1/v2/v3 → v4`.
- **Monde 3D `640×640`** : montagnes nord → retenue d'eau → **Barrage Hydroélectrique** (cascades animées + pylônes HT) → fleuve → embouchure → **grande mer** + **Parc Éolien Offshore** + **Grand Pont Suspendu** + **Ville en Face** (skyline évolutive + phare + ferries), quadrillage routier continu + ronds-points + tunnels montagneux + trafic `InstancedMesh` (voitures/bus/camions), double voie ferrée continue + viaduc + caténaires + **train articulé 5 wagons Régional → TGV** avec arrêt en gare, **Grand Aéroport International** (2 pistes haut niveau, passerelles, avions parqués + décollage/atterrissage), **densification urbaine automatique `InstancedMesh`**, `ModelLoader`/`modelsManifest.ts` Draco prêts pour `.glb`.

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
