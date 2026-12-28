# PROGRESS.md — Grande Métropole Côtière Réaliste (TerraCity Idle)

> Sauvegarde continue après chaque étape (`npm run build` + `git commit`).

## Étape 1 — Moteur 12 secteurs, 6 paliers visuels, Modules & Électricité (MW)
- [x] Catalogue élargi à **12 secteurs jouables** (`residential`, `commercial`, `business`, `defense`, `dam`, `energy`, `station`, `airport`, `port`, `hospital`, `research`, `cityhall`)
- [x] 12 Managers dédiés (`config/managers.ts`)
- [x] **6 paliers visuels** (`0`, `1–9`, `10–24`, `25–49`, `50–99`, `100+` Méga-structure)
- [x] **Sous-améliorations internes (Modules 0→10)** par bâtiment (`config/modules.ts`)
- [x] Ressource **Électricité (MW)** (`getPowerGridStats` + bonus vente surplus + pénalité déficit)
- [x] Store Zustand `v4` avec migration douce `v3/v2/v1` et `upgradeModule`
- [x] `npm run build` + commit Git

## Étape 2 — Géographie continue `640×640` (Montagnes → Barrage → Mer → Ville en Face → Pont suspendu)
- [ ] Terrain continu `640×640` (montagnes nord, retenue d'eau surélevée, vallée fluviale, grande mer ouverte au sud)
- [ ] Barrage hydroélectrique arqué avec déversoirs animés & pylônes haute tension
- [ ] Front de mer aménagé (promenade, plage/digue rocheuse, lampadaires côtiers, marina)
- [ ] Ville en face / île métropole avec skyline évolutive, phare, quais + Grand Pont Suspendu + ferries animés

## Étape 3 — Réseau routier & ferroviaire 100 % continu
- [ ] Quadrillage d'avenues continues + ronds-points + passages piétons + tunnels sous montagnes (0 route coupée)
- [ ] Trafic `InstancedMesh` (voitures, bus, camions) roulant sur tout le réseau + pont suspendu
- [ ] Double voie ferrée continue avec traverses, caténaires, viaduc rivière & tunnels + train articulé 5 wagons Régional → TGV avec arrêt en gare

## Étape 4 — 12 Bâtiments PBR × 6 paliers, Grand Aéroport & Densification urbaine
- [ ] 12 bâtiments architecturaux PBR réalistes évoluant visuellement sur 6 paliers (`0..5`)
- [ ] Grand Aéroport International (piste longue + 2e piste, taxiways, terminal jetbridges, tour radar, avions parqués + cycle roulage/décollage/atterrissage)
- [ ] Parc Éolien Offshore tournant en mer (`energy`)
- [ ] Densification urbaine automatique (`InstancedMesh` : maisons → immeubles haussmanniens → tours vitrées)

## Étape 5 — UI Modules internes & Compteur MW Électricité
- [ ] Compteur **MW** (production/conso + badge surplus/alerte) dans `TopHud.tsx`
- [ ] Section **Modules internes (0 → 10)** dans `BuildingQuickCard.tsx` et `BuildingsPage.tsx`

## Étape 6 — Vérification navigateur `390×844`
- [ ] 0 route ni rivière coupée dans l'herbe
- [ ] Barrage, mer, pont suspendu, ville en face, grand aéroport, train & trafic visibles et animés
- [ ] Compteur MW réagissant aux améliorations & `0` erreur console
