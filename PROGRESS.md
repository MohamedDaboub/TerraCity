# PROGRESS.md — Refonte Majeure Tycoon (TerraCity Idle)

> Sauvegarde continue après chaque étape (`npm run build` + `git commit`).

## Phase 1 (socle livré)
- [x] Architecture Hub `src/core/` (`walletStore.ts`, `AdManager.ts`, `gamesList.ts`)
- [x] Prototype 3D initial & documentation racine

## Refonte Phase 1.5 — Étape 1 : Nouveau moteur Tycoon
- [x] 9 infrastructures (`residential`, `commercial`, `defense`, `station`, `port`, `airport`, `energy`, `research`, `cityhall`)
- [x] Cycles de production manuels vs automatisés par 9 Managers dédiés (`config/managers.ts`)
- [x] 12 Spécialistes/Recrues (`×1,5` à `×20`, doublons & montée de rang, 2 slots/bâtiment) (`config/specialists.ts`)
- [x] Paliers automatiques (`Niv. 10 ×2`, `Niv. 25 ×2`, `Niv. 50 ×3`, `Niv. 100 ×5`)
- [x] Arbre de Recherche à 6 technologies en Points de Recherche (`config/research.ts`)
- [x] Missions & Récompenses quotidiennes 7 jours (`config/missions.ts`)
- [x] Formule transparente `getBuildingCycleBreakdown` + migration sauvegarde `v1 → v2`
- [x] Compatibilité temporaire & `npm run build` (en validation)

## Refonte Phase 1.5 — Étape 2 : Direction artistique 3D *Stylized Lush 3D*
- [x] `ACESFilmicToneMapping`, `PCFSoftShadowMap`, shadow map `2048×2048`, soleil doré `#fff1d0`
- [x] Terrain organique multi-niveaux, berges terre/sable chaud, chemins évolutifs
- [x] Arbres sculptés en grappes arrondies (3 nuances vert, 0 cône), rochers, troncs, fleurs
- [x] Rivière turquoise semi-transparente avec cascade en amont, écume blanche & remous
- [x] Train 3D sur boucle ferrée (Gare), Avion 3D + piste/tour (Aéroport), Bateau cargo (Port)
- [x] 9 bâtiments détaillés avec `modelUrl?: string` et badges discrets + pièce rebondissante

## Refonte Phase 1.5 — Étape 3 : UI mobile multi-pages (5 onglets)
- [x] Barre de navigation fixe 5 onglets (`Carte`, `Ville`, `Équipe`, `Tech`, `Hub`)
- [x] Page 1 Carte plein écran + fiche flottante compacte + boutons rapides (`Boost`, `Coffre`, `Missions`)
- [x] Page 2 Infrastructures (onglets Ville / Transports / État & Défense / Énergie & Tech)
- [x] Page 3 Managers & Spécialistes (recrutement, tirage animé, affectation 2 slots)
- [x] Page 4 Recherche & 4 Ères
- [x] Page 5 Boutique & Hub (packs coffres, boosts ×2/×5, récompenses 7 jours, Candivelle)

## Refonte Phase 1.5 — Étape 4 : Équilibrage, intégration pub & documentation relais
- [x] Vérification des placements `AdManager` (Boost ×2, Coffre pub, Daily ×2, Offline ×2)
- [x] Mise à jour `PROJECT_SPEC.md`, `ARCHITECTURE.md` et `CODEX_HANDOFF.md`
- [x] Polish bouton embauche Manager (`TeamPage.tsx`)

## Refonte Phase 1.5 — Étape 5 : Vérification navigateur `390×844`
- [x] Rendu 3D lumineux + cascade/rivière + arbres en grappes + train/avion/bateau
- [x] Test cycle manuel sans manager vs auto avec manager (`Directeur de Banque`)
- [x] Test affectation spécialiste (`Ingénieur en Chef ×2` : `×19,4` → `×38,8` → `×41,9` avec Gare)
- [x] Navigation fluide entre les 5 pages (`Carte`, `Ville`, `Équipe`, `Tech`, `Hub`) & `0` erreur console
- [x] Correctifs QA : `pointer-events-none` sur l'overlay `Carte` (clics & rotation 3D directs), recul caméra portrait (cascade + gare + port + aéroport cadrés), wrap propre du badge fiche rapide
- [x] `npm run build` final & commit Git
