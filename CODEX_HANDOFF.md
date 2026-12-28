# CODEX_HANDOFF.md — Relais Phase 2 pour Codex

Ce dépôt livre un **Tycoon Idle 3D complet de niveau production (« Vrai Idle Tycoon Pro » `v5`)** sur une **Grande Métropole Côtière Réaliste (`640×640`)**, prêt pour les finitions Phase 2, les tests automatisés, l'ajout de **Candivelle** et le packaging **Capacitor Android + Google AdMob**.

> Cherchez toutes les balises `// TODO(CODEX):` dans `src/`.

## 1. État livré — TerraCity Idle Pro (`v5`)
- **Cœur Hub & Sécurité (`src/core/`)** :
  - `walletStore.ts` (monnaie commune persistée), `AdManager.ts` (cooldown `180 s`, simu dev), `gamesList.ts`, `AdSimulationModal.tsx`.
  - `src/core/security/antiCheat.ts` : séparation stricte Dev/Prod (`isDevToolsEnabled()` exige `!PROD && VITE_ENABLE_DEV_TOOLS=true`), sauvegarde signée FNV-1a double-mix avec backup auto (`terracite_game_terracity_v5` / `_backup`), protection anti-clock-tampering (`evaluateSafeOfflineSeconds`), cooldowns anti-spam (`isCooldownReady`).
- **Économie 1 Trillion & Prestige (`src/games/terracity/`)** :
  - `engine/format.ts` : notation `K`, `M`, `Md`, `T`, `Qa`, `Qi`.
  - `config/buildings.ts` : 12 secteurs calibrés de `20 $` (`residential`) jusqu'au **Capitole Ultime à `1,00 T $` (`cityhall`)** + paliers `10=×2`, `25=×2`, `50=×3`, `100=×4`, `150=×5`, `200=×10`.
  - `config/prestige.ts` & `ui/pages/PrestigeView.tsx` : **Cotation en Bourse / Actions d'État** (déblocage à `1,00 M $`, `+10 %` permanent par Action, `+12 %` via Boutique de Prestige, option Pub `+25 %`, 4 perks permanents).
  - **Portraits & Pouvoirs actifs** : `CharacterPortrait.tsx` (24 portraits humains SVG illustrés + cadres métalliques + support `public/portraits/{id}.png`), `BuildingThumbnail.tsx` (12 miniatures architecturales), 12 Managers avec pouvoirs actifs (durée + cooldown + reset Pub).
  - **Vrai Marché Tycoon (`ShopHubPage.tsx`)** : Boost Global `×2` cumulable (`+2 h`, barre jusqu'à `12 h`), Coffre Pub `Rare+` (CD strict `30 min`), Sauts dans le temps (`+30 min` Pub/j, `+1 h/+4 h/+24 h` Hub), Inventaire de Jetons (`×2/×5/×10/×20`), Coffres Standard / Or / Suprême avec taux de drop transparents, récompenses quotidiennes 7 jours.
  - **Investisseur VIP (`VipOfferButton.tsx`)** : offre hélicoptère flottante toutes les 3–4 min (45 s, `+15 min` revenus contre 1 Pub).
  - **10 Missions guidées en chaîne** (`config/missions.ts`) allant de la Zone Commerciale au Capitole `1,00 T $` + Prestige.
  - **Monde 3D `640×640` conservé intact** : montagnes nord → barrage hydroélectrique → fleuve → grande mer → parc éolien offshore → grand pont suspendu → ville en face + phare, routes continues + trafic `InstancedMesh`, double voie ferrée TGV, grand aéroport 2 pistes, densification urbaine `InstancedMesh`, `ModelLoader`/Draco prêt pour `.glb`.

## 2. Les 8 placements Publicités Récompensées câblés dans `AdManager`
1. `terracity_boost_x2` — Boost Global `×2` cumulable (`+2 h` / pub, max `12 h`).
2. `terracity_specialist_chest` — Coffre Spécialiste `Rare+` (CD strict `30 min`).
3. `manager_reset` — Réinitialiser le cooldown d'un pouvoir actif Manager.
4. `daily_warp` — Saut dans le temps `+30 min` (1×/jour).
5. `vip_offer` — Offre Investisseur VIP Hélicoptère (`+15 min` revenus).
6. `terracity_offline_x2` — Doubler les gains hors-ligne (plafond `2 h`, extensible à `6 h` / `12 h`).
7. `terracity_daily_x2` — Doubler la récompense quotidienne 7 jours.
8. `terracity_prestige_bonus` — `+25 %` d'Actions d'État bonus lors d'une Cotation en Bourse.

## 3. Tâches prioritaires pour Codex (Phase 2)
1. **Écran d'accueil du Hub multi-jeux & Jeu Match-3 « Candivelle »**
   - Créer `src/core/components/HubHome.tsx` et brancher la navigation dans `src/App.tsx`.
   - Créer `src/games/candivelle/` utilisant `useWalletStore` et `adManager`, puis activer son entrée dans `src/core/gamesList.ts`.
2. **Boutique Hub cross-jeux (skins & thèmes)**
   - Créer `src/core/shopStore.ts` pour des skins 3D `.glb` ou bonus permanents partageables entre jeux.
3. **Tests unitaires Vitest (`src/games/terracity/engine/__tests__/`)**
   - Tester `formatMoney` (`K/M/Md/T/Qa/Qi`), `calculateClaimableShares` & `getPrestigeMultiplier`, `readSignedStorage` (rejet signature altérée + restauration backup), `evaluateSafeOfflineSeconds` (clock tampering), `getBulkUpgradeCost`, paliers `10/25/50/100/150/200`.
4. **Capacitor Android + `@capacitor-community/admob` + RGPD/UMP**
   - Installer `@capacitor/core`, `@capacitor/android`, `@capacitor-community/admob`, `@capacitor/app` et `@capacitor/cli`.
   - Remplacer les stubs dans `src/core/AdManager.ts` (`ADMOB_CONFIG`, `initialize`, `requestConsent`, `showBanner`, `hideBanner`, `showInterstitial`, `showRewarded`) avec les vrais IDs AdMob pour les 8 placements ci-dessus.
   - Vérifier la signature serveur (optionnelle) et la désactivation stricte des outils dev en build release (`import.meta.env.PROD === true`).
   - Gérer le bouton retour matériel Android dans `src/App.tsx`.
5. **Polish audio & assets `.glb` / `.png`**
   - Ajouter `src/core/soundManager.ts` (sons pièces, construction, coffre épique, Prestige, train/avion discrets).
   - Remplacer progressivement les modèles procéduraux (`src/games/terracity/assets/modelsManifest.ts`) et les portraits SVG (`PORTRAIT_PNG_ENABLED` dans `CharacterPortrait.tsx`) selon [ASSETS_GUIDE.md](ASSETS_GUIDE.md).

## 4. Commandes
- `npm run dev` — serveur de développement (`VITE_ENABLE_DEV_TOOLS=false` par défaut)
- `npm run typecheck` — vérification TypeScript strict
- `npm run build` — build de production (`dist/`)
