# PROJECT_SPEC.md — TerraCity Hub & TerraCity Idle (Tycoon Edition)

## 1. Vision produit
**TerraCity Hub** est une application mobile-first **100 % en français**, au format portrait `9:16` centrée sur desktop, prête pour compilation APK Android via **Capacitor**.

Deux couches strictement découplées :
1. **Cœur du Hub (`src/core/`)** : portefeuille commun (`useWalletStore`), service publicitaire centralisé (`adManager`), catalogue multi-jeux (`GAMES_LIST`).
2. **Jeux (`src/games/`)** :
   - **TerraCity Idle** (`src/games/terracity/`) — vrai **Tycoon Idle 3D** (*Stylized Lush 3D*) avec navigation mobile 5 onglets.
   - **Candivelle** (prévu Phase 2) — jeu Match-3 partageant les pièces communes du Hub.

---

## 2. Progression de la métropole

La première partie commence dans la Vallée avec 140 $, un quartier résidentiel de niveau 1 et 15 MW de secours. La retenue d’eau existe dès le départ. La centrale du barrage coûte 18 K $. Le groupe de secours ne vend pas de surplus.

| Secteur | Construction | Secteur | Construction |
| --- | ---: | --- | ---: |
| Résidentiel | 20 $ | Affaires | 85 M $ |
| Commerce | 180 $ | Hôpital | 1,5 Md $ |
| Défense | 1,8 K $ | Énergie | 25 Md $ |
| Barrage | 18 K $ | Recherche | 180 Md $ |
| Gare | 250 K $ | Aéroport | 450 Md $ |
| Port | 4,5 M $ | Capitole | 1,00 T $ |

Les remises concernent les niveaux suivants. Chaque bâtiment a trois modules et six paliers visuels aux niveaux 1, 10, 25, 50, 100 et 200. Les bonus de revenus se cumulent aux niveaux 10, 25, 50, 100, 150 et 200. En cas de déficit électrique, les cycles versent 50 % des dollars et points de recherche habituels.

## 3. Équipe, recherche et prestige

- Un tap accélère le cycle de 18 points ou récolte le gain disponible. Le manager du secteur automatise la collecte et débloque un pouvoir temporaire. Le HUD affiche le revenu automatique.
- Les spécialistes multiplient les gains entre eux. Le second emplacement se débloque au niveau 25 ou via Double affectation. Les doublons augmentent le rang.
- Les coffres Standard, Or et Légendaire donnent respectivement un spécialiste Commun ou mieux, Épique ou mieux, et Légendaire garanti. La vidéo donne Rare ou mieux.
- Dès 1 M $ de revenus sur la partie active, le prestige attribue la partie entière de `5 × √(revenus / 1 M)` Actions. Une vidéo ajoute exactement 25 %, fractions incluses. Chaque Action rapporte +10 % à vie, ou +12 % avec Dividende majoré. Les dépenses en Bourse préservent les dividendes.
- Le prestige réinitialise les constructions, les modules, les affectations et les managers de la région active, sous réserve de Cadres fidèles. Les autres régions, les accès, les Actions, les spécialistes, le portefeuille, la recherche et les avantages permanents sont conservés.
- Les régions partagent la topographie et les transports. La Vallée favorise la population, la Baie le commerce et le Plateau la production énergétique et la recherche.

## 4. Absences et vidéos

Les managers produisent hors ligne après 30 secondes d’absence. Le calcul intègre le prestige, les bonus régionaux et les durées restantes des pouvoirs et multiplicateurs. Le rendement initial de 65 % passe à 80 % avec Veille automatisée, à 85 % avec Direction permanente et à 100 % avec les deux. Le plafond reste fixé à deux heures. La vidéo double le montant obtenu.

Les autres vidéos offrent +2 h de revenus ×2 dans la limite de 12 h, un coffre Rare+ toutes les 30 minutes, une offre VIP de 15 minutes de revenus toutes les 3 à 4 minutes, la recharge d’un manager ou +25 % d’Actions. Les récompenses quotidiennes et le saut publicitaire de 30 minutes restent disponibles.
