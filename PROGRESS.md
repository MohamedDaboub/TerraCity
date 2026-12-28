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
- [x] Terrain continu `640×640` (montagnes nord, retenue d'eau surélevée, vallée fluviale, grande mer ouverte au sud) (`CoastalWorld.tsx`)
- [x] Front de mer aménagé (promenade béton, quais fluviaux, marina & voiliers)
- [x] Ville en face / île métropole avec skyline évolutive, phare, quais + Grand Pont Suspendu + ferries animés

## Étape 3 — Réseau routier & ferroviaire 100 % continu
- [x] Quadrillage d'avenues continues + ronds-points + ponts sur fleuve + tunnels sous montagnes (0 route coupée) (`InfrastructureNetwork.tsx`)
- [x] Trafic `InstancedMesh` (voitures, bus, camions) roulant sur tout le réseau + pont suspendu
- [x] Double voie ferrée continue avec traverses, caténaires, viaduc rivière & tunnels + train articulé 5 wagons Régional → TGV avec arrêt en gare

## Étape 4 — 12 Bâtiments PBR × 6 paliers, Grand Aéroport & Densification urbaine
- [x] 12 bâtiments architecturaux PBR réalistes évoluant visuellement sur 6 paliers (`0..5`) (`MetropolisBuildings.tsx`)
- [x] Grand Aéroport International (piste longue + 2e piste, taxiways, terminal jetbridges, tour radar, avions parqués + cycle roulage/décollage/atterrissage)
- [x] Parc Éolien Offshore tournant en mer (`energy`) & Barrage hydroélectrique arqué (`dam`)
- [x] Densification urbaine automatique (`UrbanInfill.tsx` via `InstancedMesh`)

## Étape 5 — UI Modules internes & Compteur MW Électricité
- [x] Compteur **MW** (`used/produced MW` + badge surplus/alerte) dans `TopHud.tsx`
- [x] Section **Modules internes (0 → 10)** dans `BuildingQuickCard.tsx` et `BuildingsPage.tsx`

## Étape 6 — Vérification navigateur `390×844`
- [x] `0` route ni rivière coupée dans l'herbe (tunnels montagneux + fleuve continu vers la grande mer)
- [x] Barrage, mer, pont suspendu, ville en face, phare, éoliennes en mer, grand aéroport, train 5 wagons & trafic instancié tous visibles et animés
- [x] Compteur **MW** réagissant immédiatement aux améliorations (`178/505 MW` → `178/523 MW` via module *Turbines Haute Puissance* → `178/543 MW` via *Barrage Niv. 2*)
- [x] Finitions QA : fiche rapide crème opaque (`bg-[#FFFDF7]`), vrais toits béton sur tous les gratte-ciel (`OppositeShoreCity` & `UrbanInfill`), reflets océan plus doux (`normalScale 0.18`), rampes du pont suspendu prolongées
- [x] `0` erreur console, `0` erreur réseau & `npm run build` vert
