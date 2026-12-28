# ARCHITECTURE.md — Architecture Technique Tycoon (TerraCity Hub)

## 1. Vue d'ensemble
- **React 18 + TypeScript strict + Vite 6 + Tailwind CSS 3 + Zustand 5 + Three.js 0.170 / R3F 8 / drei 9 + Lucide React**.
- Style visuel *Stylized Lush 3D* + UI mobile crème/azur/or tactile (`#FFFDF7`, relief `border-b-[3px]`, 5 onglets fixes).

## 2. Arborescence `src/`

```text
src/
├── core/                           # Couche Hub commune (aucun import vers src/games/)
│   ├── AdManager.ts                # Cooldown, simulation dev, TODO Capacitor AdMob + UMP
│   ├── walletStore.ts              # Pièces communes persistées (`terracite_hub_wallet_v1`)
│   ├── gamesList.ts                # Registre multi-jeux (TerraCity Idle, Candivelle)
│   └── components/AdSimulationModal.tsx
└── games/terracity/
    ├── types.ts                    # Types complets Tycoon (9 bâtiments, cycles, managers, spécialistes, tech)
    ├── config/
    │   ├── buildings.ts            # 9 infrastructures, coordonnées 3D, modelUrl / modelUrls
    │   ├── managers.ts             # 9 Managers d'automatisation
    │   ├── specialists.ts          # 12 Spécialistes (×1,5..×20), raretés & tirage pondéré
    │   ├── research.ts             # Arbre technologique à 6 nœuds (PR)
    │   └── missions.ts             # 8 Missions & Récompenses quotidiennes 7 jours
    ├── engine/
    │   ├── formulas.ts             # Fonctions pures (coûts, cycles, multiplicateurs, Ères, offline)
    │   ├── events.ts               # Événements aléatoires liés à la Défense
    │   └── format.ts               # Formatage français ($, $/s, ×mult, durées)
    ├── store/
    │   └── useCityStore.ts         # Store Zustand v2 + migration v1 + auto-save localStorage
    ├── scene/
    │   ├── TerraCityScene.tsx      # ACESFilmicToneMapping, PCFSoftShadowMap 2048x2048, OrbitControls
    │   ├── TerrainDiorama.tsx      # Cascade turquoise, écume, arbres en grappes, fleurs, 4 Ères
    │   ├── TransportSystems.tsx    # Train 3D (Gare), Bateau cargo (Port), Avion 3D (Aéroport)
    │   ├── BuildingMesh.tsx        # Support `.glb` + fallback procédural + pièce dorée rebondissante
    │   └── models/ProceduralBuildings.tsx # 9 bâtiments × 4 paliers visuels
    └── ui/
        ├── TerraCityGame.tsx       # Orchestrateur 5 onglets
        ├── TopHud.tsx              # HUD supérieur compact et aéré
        ├── BottomNavBar.tsx        # Barre fixe 5 onglets + pastilles notification
        ├── MapSideButtons.tsx      # Boost ×2, Coffre Pub, Missions
        ├── BuildingQuickCard.tsx   # Fiche flottante compacte au clic 3D
        ├── EventToast.tsx          # Bandeau événement
        ├── EraUpModal.tsx          # Célébration Ère
        ├── OfflineModal.tsx        # Gains hors-ligne (Managers)
        ├── FloatingTexts.tsx       # Textes flottants (+$, +PR, +Hub)
        ├── modals/                 # ChestRevealModal, MissionsModal
        └── pages/                  # BuildingsPage, TeamPage, ResearchPage, ShopHubPage
```

## 3. Brancher des modèles `.glb` externes
Dans `src/games/terracity/config/buildings.ts`, renseignez `modelUrl` ou `modelUrls` (paliers `1 | 2 | 3`) sur n'importe lequel des 9 bâtiments (`BuildingMesh.tsx` charge avec `useGLTF` sous `Suspense` + `ErrorBoundary` et bascule automatiquement sur le procédural en cas d'absence).

## 4. Ajouter un 2e jeu (ex. Match-3 « Candivelle »)
Suivre le contrat `src/core/gamesList.ts` : créer `src/games/candivelle/`, réutiliser `useWalletStore` et `adManager`, puis passer `status: 'available'` et `implemented: true` dans `gamesList.ts`.
