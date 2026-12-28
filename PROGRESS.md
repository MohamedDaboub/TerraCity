# PROGRESS.md — Refonte Monde Continu PBR/GLB & Multi-Maps

> Sauvegarde continue après chaque étape (`npm run build` + `git commit`).

## Phases précédentes (livrées)
- [x] Socle Hub `src/core/` (`walletStore.ts`, `AdManager.ts`, `gamesList.ts`)
- [x] Moteur Tycoon complet (9 infrastructures, cycles, Managers, Spécialistes ×1,5–×20, Recherche, Missions, Daily 7 j)
- [x] UI mobile tactile 5 onglets (`Carte`, `Ville`, `Équipe`, `Tech`, `Hub`)

## Mise à jour 3D Réaliste — Étape 1 : Architecture Multi-Maps
- [x] Registre `src/games/terracity/maps/mapsRegistry.ts` (3 cartes : Vallée, Baie Industrielle, Plateau Stratégique)
- [x] Refactor store Zustand `useCityStore.ts` (`v3` : sauvegarde indépendante par map, migration v2/v1, Spécialistes/Hub/Recherches partagés)
- [x] Bonus régionaux branchés dans `formulas.ts`, `TopHud.tsx`, `BuildingsPage.tsx`, `BuildingQuickCard.tsx`, `ResearchPage.tsx`
- [x] Modal sélecteur **Monde / Cartes** (`MapsModal.tsx`) + bouton dans `TopHud.tsx`

## Mise à jour 3D Réaliste — Étape 2 : Terrain continu 440×440, PBR, Ciel & Eau
- [x] Terrain continu 440×440 sans bord visible + montagnes/collines d'horizon (`TerrainWorld.tsx`)
- [x] Forêts denses instanciées (`InstancedMesh`, 60 FPS mobile)
- [x] Textures PBR procédurales HD (`pbrTextures.ts` : herbe, asphalte marqué, béton, façades vitrées, piste aéroport, normal map eau)
- [x] `<Sky />` physique, `<Environment>` procédural HDRI Lightformers (0 réseau externe), `fogExp2` exponentiel

## Mise à jour 3D Réaliste — Étape 3 : Caméra tactile `MapControls`
- [x] `MapControls` fluide (pan 1 doigt, zoom/rotation 2 doigts, zoom large `18..116`, recentrage auto au changement de map)
- [x] Limites strictes anti-bord (`target ±38/±34`, `camera ±126` sur terrain `±220` + `fogExp2`)

## Mise à jour 3D Réaliste — Étape 4 : Pipeline `.glb`/Draco & Bâtiments PBR réalistes
- [x] `src/games/terracity/assets/modelsManifest.ts` + `src/games/terracity/scene/ModelLoader.tsx` (Draco + auto-normalisation `targetSize` / `y = 0`)
- [x] 9 bâtiments architecturaux PBR réalistes par défaut (`RealisticBuildings.tsx`) + voitures/train/avion/cargo à l'échelle du monde
- [x] `ASSETS_GUIDE.md` à la racine

## Mise à jour 3D Réaliste — Étape 5 : Vérification finale `390×844`
- [x] Test zoom proche, dézoom complet & pan extrême (zéro bord de monde visible)
- [x] Rendu réaliste eau/ciel/routes/bâtiments & bascule de map via **Monde / Cartes** (*Vallée de TerraCity* ↔ *Baie Industrielle*, progression isolée et Hub/Spécialistes/PR partagés)
- [x] Correctif QA critique : rotation Euler des routes Nord-Sud et du tablier de pont (`[-Math.PI / 2, 0, Math.PI / 2]`), routes prolongées à `WORLD_SIZE`, recul caméra portrait (`N14` et `N18` bien cadrés)
- [x] `0` erreur console, `0` erreur réseau & `npm run build` vert
