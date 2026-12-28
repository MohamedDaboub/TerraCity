# CODEX_HANDOFF.md — Relais Phase 2 pour Codex

Ce document liste exactement ce qui est prêt en sortie de **Phase 1** et ce qu'il reste à implémenter en **Phase 2**. Recherchez aussi toutes les balises `// TODO(CODEX):` dans `src/` pour accéder directement aux points d'ancrage.

---

## 1. État livré en Phase 1
- Architecture modulaire Hub (`src/core/`) + jeu principal **TerraCity Idle** (`src/games/terracity/`).
- Portefeuille commun persisté (`localStorage`), service `AdManager` avec cooldown & simulation dev, registre `gamesList` extensible.
- Moteur Idle équilibré (formules pures, sauvegarde auto, calcul hors-ligne, événements aléatoires liés à la Défense, Boost x2).
- Scène 3D interactive R3F (diorama sur terre, rivière animée, évolution visuelle sur **4 Ères**, **6 bâtiments × 4 paliers**, radar rotatif dès Niv. 5, support `.glb` via prop `modelUrl`).
- Interface tactile mobile portrait `9:16` 100 % en français.

---

## 2. Tâches prioritaires Phase 2

### A. Écran d'accueil du Hub multi-jeux
- **Objectif** : afficher un écran d'accueil sélectionnant TerraCity Idle ou d'autres jeux (dont le futur Match-3 **Candivelle**) avec bouton de retour vers le Hub dans chaque jeu.
- **Fichiers exacts** :
  - Créer `src/core/components/HubHome.tsx`
  - Modifier `src/App.tsx` (navigation `hub` ↔ jeu actif via `activeGameId`)
  - Mettre à jour `src/core/gamesList.ts` (`status: 'available'` lors de l'ajout d'un jeu)

### B. Jeu Match-3 « Candivelle »
- **Objectif** : implémenter le second jeu partageant `useWalletStore` et `adManager`.
- **Fichiers exacts** :
  - Créer `src/games/candivelle/` (suivre le guide de `ARCHITECTURE.md` §4)
  - Modifier `src/core/gamesList.ts` et le registre d'affichage dans `src/App.tsx`

### C. Boutique commune du Hub
- **Objectif** : dépenser les `hubCoins` gagnés dans les jeux (thèmes de maquette, skins `.glb`, boosters permanents ou consommables, vies Candivelle).
- **Fichiers exacts** :
  - Créer `src/core/shopStore.ts` (inventaire persisté + `purchaseItem` utilisant `useWalletStore.getState().spendCoins`)
  - Créer `src/core/components/HubShopModal.tsx`
  - Relier à `src/games/terracity/store/useCityStore.ts` pour appliquer d'éventuels bonus permanents

### D. Récompenses quotidiennes 7 jours
- **Objectif** : calendrier de connexion quotidienne offrant des `hubCoins` croissants (Jour 1 → Jour 7) avec possibilité de doubler la récompense via vidéo récompensée.
- **Fichiers exacts** :
  - Créer `src/core/dailyRewardsStore.ts`
  - Créer `src/core/components/DailyRewardsModal.tsx`
  - Brancher `adManager.showRewarded('daily_reward_x2')`

### E. Tests unitaires du moteur Idle
- **Objectif** : sécuriser l'équilibrage et la non-régression des formules mathématiques.
- **Fichiers exacts** :
  - Installer `vitest` (`npm i -D vitest`)
  - Ajouter script `"test": "vitest run"` dans `package.json`
  - Créer `src/games/terracity/engine/__tests__/formulas.test.ts` testant :
    - `getUpgradeCost` / `getBulkUpgradeCost` (`x1`, `x5`, `Max`)
    - Réduction de coût énergie plafonnée à `35 %`
    - Seuil Défense `>= 80 %` activant le multiplicateur `×1.5`
    - Transitions d'Ères (`0`, `100`, `500`, `2 500` hab.)
    - Calcul des gains hors-ligne (seuil `30 s`, plafond `2 h` + bonus Recherche)

### F. Intégration Capacitor Android + `@capacitor-community/admob` + RGPD/UMP
- **Objectif** : compiler l'application en APK Android signé avec vraies annonces AdMob et recueil du consentement européen (UMP).
- **Commandes & fichiers exacts** :
  1. Installer :
     - `npm i @capacitor/core @capacitor/android @capacitor-community/admob`
     - `npm i -D @capacitor/cli`
  2. Initialiser : `npx cap init "TerraCity Hub" "com.votreentreprise.terracitehub" --web-dir dist`
  3. Ajouter Android : `npx cap add android`
  4. Renseigner les **App ID AdMob** dans `android/app/src/main/AndroidManifest.xml`
  5. Remplacer les stubs dans `src/core/AdManager.ts` :
     - Constantes `ADMOB_AD_UNIT_IDS` (utiliser les IDs de test Google en debug !)
     - Méthode `requestConsent()` avec `AdMob.requestConsentInfo()` / `AdMob.showConsentForm()`
     - Méthodes `showBanner()`, `hideBanner()`, `showInterstitial()`, `showRewarded()`
  6. Configurer les safe-areas / bouton retour matériel Android (`@capacitor/app`) dans `src/App.tsx`.
  7. Build APK : `npm run build && npx cap sync android && npx cap open android`.

### G. Assets 3D externes `.glb` & Audio
- Brancher les modèles `.glb` (Meshy/Tripo3D) dans `src/games/terracity/config/buildings.ts` (voir `ARCHITECTURE.md` §5).
- Ajouter un petit gestionnaire audio (`src/core/soundManager.ts`) avec toggle muet dans le HUD (clic construction, passage d'Ère, alerte défense).

---

## 3. Commandes rapides utiles
- `npm run dev` — serveur local Vite (`http://localhost:5173`)
- `npm run typecheck` — contrôle TypeScript strict
- `npm run build` — vérification TypeScript + build de production `dist/`
- `npm run preview` — prévisualisation du build de production
