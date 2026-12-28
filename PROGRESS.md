# PROGRESS.md — Suivi d'avancement (Sauvegarde Continue)

> Mis à jour à la fin de chaque étape, après `npm run build` et commit Git.

## Étape 1 — Initialisation, Documentation & Cœur du Hub (`src/core/`)
- [x] Initialisation Vite + React 18 + TypeScript strict + Tailwind CSS + R3F + Zustand
- [x] Création de `PROJECT_SPEC.md`
- [x] Création de `ARCHITECTURE.md`
- [x] Création de `PROGRESS.md`
- [x] Création de `CODEX_HANDOFF.md`
- [x] Création de `src/core/types.ts`
- [x] Création de `src/core/walletStore.ts` (monnaie commune persistée `localStorage`)
- [x] Création de `src/core/AdManager.ts` (cooldown, Bannière/Interstitiel/Récompensée, hooks AdMob & UMP)
- [x] Création de `src/core/gamesList.ts` (catalogue extensible Hub)
- [x] Création de `src/core/components/AdSimulationModal.tsx`
- [x] Build `npm run build` validé (zéro erreur TypeScript)
- [x] Commit Git Étape 1

## Étape 2 — Moteur logique TerraCity Idle (`src/games/terracity/engine/` & `store/`)
- [x] Types de domaine `src/games/terracity/types.ts`
- [x] Configuration des 6 bâtiments `src/games/terracity/config/buildings.ts`
- [x] Formules pures `src/games/terracity/engine/formulas.ts`
- [x] Générateur d'événements `src/games/terracity/engine/events.ts`
- [x] Utilitaire de formatage français `src/games/terracity/engine/format.ts`
- [x] Store Zustand `src/games/terracity/store/useCityStore.ts` (auto-save, offline, événements, boost x2)
- [x] Build `npm run build` + Commit Git Étape 2

## Étape 3 — Scène 3D interactive & Évolution aux 4 Ères
- [x] Diorama terrestre + rivière animée + routes/végétation/lumières aux 4 Ères (`TerrainDiorama.tsx`)
- [x] 6 bâtiments procéduraux × 4 apparences distinctes + radar rotatif (`ProceduralBuildings.tsx`)
- [x] Composant universel `BuildingMesh.tsx` prêt pour `.glb` avec ErrorBoundary/fallback
- [x] Caméra tactile fluide format portrait (`OrbitControls` borné) et éclairages (`TerraCityScene.tsx`)
- [x] Build `npm run build` + Commit Git Étape 3

## Étape 4 — Interface tactile mobile-first (100 % français)
- [x] HUD supérieur complet (`TopHud.tsx`)
- [x] Panneau inférieur à onglets + sélecteur `x1` / `x5` / `Max` (`BottomPanel.tsx`)
- [x] Retour visuel des taps 3D (`FloatingTexts.tsx`)
- [x] Bouton `Boost x2 (Pub)` avec minuteur 2 min (`BoostButton.tsx`)
- [x] Bandeau d'événements aléatoires (`EventToast.tsx`)
- [x] Modal célébration d'Ère + récompense pièces Hub (`EraUpModal.tsx`)
- [x] Modal gains hors-ligne (`OfflineModal.tsx`)
- [x] Build `npm run build` + Commit Git Étape 4

## Étape 5 — Vérification finale navigateur (390×844)
- [x] Vérification visuelle mobile portrait `390×844` sans erreur console (0 erreur)
- [x] Test des améliorations, changement de palier visuel bâtiment & passage d'Ère 1 → 2 (`25 → 75` pièces Hub)
- [x] Test du modal Boost ×2 pub simulé et du minuteur actif (`×2 · 01:57` → `01:08`)
- [x] Ajustements visuels : cadrage caméra portrait, nuages abaissés sous le HUD, bulle d'astuce décalée sans chevauchement, contraste badge sélectionné (`bg-slate-950/95`)
- [x] Vérification finale `npm run build` + Commit Git final

## Problèmes éventuels / Notes de reprise
- Aucun problème bloquant. Le projet est prêt pour le relais Codex (voir `CODEX_HANDOFF.md` et les balises `// TODO(CODEX):`).
