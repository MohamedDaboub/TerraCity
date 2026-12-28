# ARCHITECTURE.md — Architecture Technique & Guides d'Extension

## 1. Stack technique
- **React 18** + **TypeScript strict** (`strict: true`, `noUnusedLocals`, `noUnusedParameters`)
- **Vite 6** (build rapide, chunks séparés `three` et `r3f`)
- **Three.js 0.170** + **`@react-three/fiber` 8** + **`@react-three/drei` 9**
- **Tailwind CSS 3.4** (mobile-first, glassmorphism spatial, design tokens `hub.*`)
- **Zustand 5** (gestion d'état découplée + persistance `localStorage`)
- **Lucide React** (icônes SVG nettes)

---

## 2. Arborescence du dépôt

```text
/
├── index.html                        # Langue fr, viewport mobile-first, polices Space Grotesk & Plus Jakarta Sans
├── package.json
├── tsconfig.json                     # Strict + alias @/, @core/, @games/
├── vite.config.ts
├── tailwind.config.js
├── PROJECT_SPEC.md                   # Règles, formules, économie Hub, stratégie AdMob
├── ARCHITECTURE.md                   # Architecture & guides d'extension (ce fichier)
├── PROGRESS.md                       # Checklist d'avancement anti-coupure
├── CODEX_HANDOFF.md                  # Plan d'action détaillé pour Codex (Phase 2)
└── src/
    ├── main.tsx                      # Point d'entrée React
    ├── index.css                     # Styles globaux, safe-areas mobile, scrollbars fines
    ├── App.tsx                       # Conteneur mobile 9:16 centré desktop + montage jeu actif + overlay pub
    ├── core/                         # COUCHES COMMUNES DU HUB (aucune dépendance vers un jeu)
    │   ├── types.ts                  # Interfaces partagées (GameManifest, AdFormat, WalletEntry…)
    │   ├── walletStore.ts            # Monnaie commune persistée (addCoins, spendCoins, canAfford)
    │   ├── AdManager.ts              # Singleton pub (cooldown, simu dev, hooks Capacitor AdMob + UMP)
    │   ├── gamesList.ts              # Registre central des jeux (TerraCity Idle, Candivelle à venir)
    │   ├── components/
    │   │   └── AdSimulationModal.tsx # Overlay dev simulant les pubs vidéo/interstitiel
    │   └── index.ts                  # Barrel export du cœur
    └── games/
        └── terracity/                # JEU PRINCIPAL : TerraCity Idle
            ├── index.ts              # Export principal du composant TerraCityGame
            ├── types.ts              # Types bâtiments, Ères, événements, sauvegarde, gains hors-ligne
            ├── config/
            │   └── buildings.ts      # Métadonnées des 6 bâtiments, positions 3D, URLs .glb optionnelles
            ├── engine/
            │   ├── formulas.ts       # Fonctions pures (coûts, population, défense, $/s, Ères, hors-ligne)
            │   ├── events.ts         # Générateur d'événements aléatoires liés à la Défense & l'économie
            │   └── format.ts         # Formatage nombres français (1,2 k$, 4,5 M$, minuteurs)
            ├── store/
            │   └── useCityStore.ts   # Store Zustand de la ville + boucle auto-save localStorage
            ├── scene/
            │   ├── TerraCityScene.tsx    # Canvas R3F, éclairage, ciel dynamique, caméra tactile OrbitControls
            │   ├── TerrainDiorama.tsx    # Île/maquette terrestre, rivière animée, routes & props selon les 4 Ères
            │   ├── BuildingMesh.tsx      # Composant universel avec fallback procédural OU chargement .glb
            │   └── models/
            │       └── ProceduralBuildings.tsx # Les 6 bâtiments × 4 paliers visuels + radar rotatif
            └── ui/
                ├── TerraCityGame.tsx      # Orchestrateur (loop tick 1s, auto-save, modals, layout)
                ├── TopHud.tsx             # Badge Ère + barre, Budget, Pop, Défense, Pièces Hub
                ├── BottomPanel.tsx        # Onglets catégories, x1/x5/Max, cartes bâtiments
                ├── FloatingTexts.tsx      # Popups +X $ animés lors des taps sur la 3D
                ├── BoostButton.tsx        # Bouton flottant Boost x2 (Pub) avec minuteur 2 min
                ├── EventToast.tsx         # Bandeau d'événement aléatoire (prime Défense / alerte)
                ├── EraUpModal.tsx         # Célébration passage d'Ère + récompense pièces du Hub
                └── OfflineModal.tsx       # Gains hors-ligne ("Récupérer" / "Doubler avec une pub")
```

---

## 3. Flux d'état Zustand & Sauvegarde

```text
  [Hub: useWalletStore]  <── addCoins() ── [EraUpModal / TerraCity]
   localStorage:                           (récompenses communes)
   "terracite_hub_wallet_v1"

  [TerraCity: useCityStore]
   localStorage: "terracite_game_terracity_v1"
     ├── tick(dt) chaque 1s :
     │     ├── budget += incomePerSec * dt
     │     ├── décrémente boostRemainingSec / activeEvent.remainingSec
     │     └── déclenche périodiquement un événement aléatoire
     ├── upgradeBuilding(id, mode) :
     │     ├── calcule coût exact via formulas.ts
     │     ├── met à jour le niveau
     │     └── détecte franchissement d'Ère → ouvre EraUpModal + crédit Hub
     ├── tapBuilding(id) : crédit manuel instantané + texte flottant
     └── loadSave() : calcule les gains hors-ligne si absence >= 30 s
```

> **Invariants clés** :
> - `src/core/` ne doit **jamais** importer depuis `src/games/*`.
> - Toutes les formules mathématiques de TerraCity vivent dans `src/games/terracity/engine/formulas.ts` (fonctions pures faciles à tester avec Vitest en Phase 2).
> - Tous les textes affichés au joueur sont en **français**.

---

## 4. Guide pas-à-pas : Ajouter un 2e jeu (ex. "Candivelle" Match-3)

1. Créer le dossier `src/games/candivelle/` avec un composant racine exporté `CandivelleGame.tsx`.
2. Utiliser `useWalletStore` depuis `@core/walletStore` pour lire/créditer/dépenser les pièces communes du Hub.
3. Utiliser `adManager` depuis `@core/AdManager` pour les pubs (récompensées pour vies/boosters, interstitiel entre niveaux dans le respect du cooldown).
4. Enregistrer le jeu dans `src/core/gamesList.ts` :
   - Passer `status: 'available'` et `implemented: true`.
   - Ajouter son composant au `GAME_REGISTRY` (lazy import recommandé) dans `src/App.tsx` (ou le futur routeur du Hub).
5. **Aucune modification** de `walletStore.ts`, `AdManager.ts` ni de `terracity/` n'est nécessaire.

---

## 5. Guide pas-à-pas : Remplacer un bâtiment procédural par un modèle `.glb`

Le composant `src/games/terracity/scene/BuildingMesh.tsx` supporte nativement le remplacement progressif bâtiment par bâtiment (Meshy, Tripo3D, Blender).

1. Placer le fichier optimisé (compressé Draco/Meshopt, `< 1 Mo`, pivot centré au sol `y = 0`) dans `public/models/terracity/`, par exemple :
   - `public/models/terracity/cityhall_tier3.glb`
2. Ouvrir `src/games/terracity/config/buildings.ts`.
3. Renseigner le champ `modelUrls` du bâtiment concerné (par palier visuel `tier1`, `tier2`, `tier3`) ou la prop `modelUrl?: string` sur `<BuildingMesh />`.
4. `BuildingMesh` charge automatiquement le `.glb` via `useGLTF` à l'intérieur d'un `<Suspense>` protégé par un `ErrorBoundary` : si le fichier est absent ou échoue, le modèle procédural 3D reste affiché sans crash !

```ts
// Exemple dans src/games/terracity/config/buildings.ts
cityhall: {
  // ...
  modelUrl: '/models/terracity/cityhall.glb',
  // ou par palier : modelUrls: { 1: '/models/terracity/cityhall_t1.glb' }
}
```
> **Astuce mobile 60 FPS** : viser `< 5 000` triangles par bâtiment `.glb`, textures `512×512` ou `1024×1024` WebP/JPEG intégrées.
