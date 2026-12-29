# ARCHITECTURE.md — Architecture Technique Tycoon (TerraCity Hub)

## 1. Vue d'ensemble
- **React 18 + TypeScript strict + Vite 6 + Tailwind CSS 3 + Zustand 5 + Three.js 0.170 / R3F 8 / drei 9 + Lucide React**.
- Style visuel *Stylized Lush 3D* + UI mobile crème/azur/or tactile (`#FFFDF7`, relief `border-b-[3px]`, 5 onglets fixes).

## 2. Composants actifs

| Source | Responsabilité |
| --- | --- |
| `src/core/security/antiCheat.ts` | HMAC-SHA-256 local, double copie, lecture des villes v5, validation de l’horloge et des délais |
| `src/core/walletStore.ts` | Portefeuille Hub signé et reprise du portefeuille v1 |
| `src/core/AdManager.ts` | UMP, Android AdMob, attente de la récompense, simulation en développement web |
| `src/games/terracity/config/` | Douze secteurs, 36 modules, managers, spécialistes, technologies, prestige et missions |
| `engine/formulas.ts` | Coûts par lot, puissance, cycles, population, paliers et calcul des absences |
| `store/useCityStore.ts` | État Zustand, snapshots régionaux, sauvegarde automatique, actions, pause et reprise |
| `scene/layout.ts` | Graphe routier, profil du pont, trajectoires des voitures et du train |
| `scene/CoastalWorld.tsx` | Relief, réservoir, fleuve, quais, baie, câbles et rive sud |
| `scene/StreetGrid.tsx`, `scene/InfrastructureNetwork.tsx` | Chaussées, trottoirs, tablier, ponts, circulation, train articulé et cargo |
| `scene/models/MetropolisBuildings.tsx` | Modèles procéduraux, turbines, éoliennes, radar et vol en boucle |
| `scene/TerraCityScene.tsx` | Caméra MapControls, éclairage, brouillard et rendu de la région |
| `ui/TerraCityGame.tsx` | Boucle de jeu et cinq onglets. La recherche se trouve dans Prestige et le recrutement dans Équipe. |

## 3. Vérifications et Android

Exécuter `npm ci`, `npm test` puis `npm run build`. Les suites de `tests/` vérifient la progression sans publicité, les protections locales, les récompenses, le contrat natif simulé et la continuité des tracés.

`npm run android:sync` compile le jeu, crée le projet Android local si nécessaire, configure son manifeste et synchronise Capacitor. Le dossier `android/` est régénérable et ignoré par Git. L’identifiant proposé est `com.terracity.idle`. Le projet utilise les annonces de test Google par défaut. Pour la diffusion, renseigner dans `.env.production.local` les deux variables AdMob de `.env.example` et relancer la synchronisation. Configurer les messages de consentement du compte puis tester le refus, l’annulation, la récompense et la reprise sur un appareil Android.

Les huit placements volontaires passent par le même bloc vidéo. Le Web de production refuse les simulations. Seul le développement Web affiche la fenêtre de test. L’accès aux outils de débogage dépend aussi de `VITE_ENABLE_DEV_TOOLS=true`.

## 4. Limites de confiance

La signature locale couvre la clé de stockage, la version, la date et les données. Le jeu et le portefeuille ont chacun leur clé locale et leur copie de secours. Un client contrôlé par son propriétaire peut remplacer ces données ensemble. Les sauvegardes locales ne fournissent ni heure de référence distante ni validation serveur des récompenses. Une absence plausible reste plafonnée à deux heures et une date incohérente suspend les nouveaux gains.

## 5. Modèles et futurs jeux

Les modèles de bâtiments sont optionnels et déclarés dans `assets/modelsManifest.ts`. Voir [le guide des ressources](ASSETS_GUIDE.md). Les futurs jeux peuvent utiliser `useWalletStore` et `adManager`, puis être enregistrés dans `src/core/gamesList.ts`.
