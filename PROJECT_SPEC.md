# PROJECT_SPEC.md — TerraCity Hub & TerraCity Idle

## 1. Vision produit
**TerraCity Hub** est une application mobile-first **100 % en français**, pensée au format portrait `9:16` (centrée sur écran desktop) pour être compilée en **APK Android** via **Capacitor**.

Elle repose sur deux couches strictement découplées :
1. **Le Cœur du Hub (`src/core/`)** : portefeuille de pièces communes, service publicitaire centralisé (`AdManager`) et registre extensible des jeux (`gamesList`).
2. **Les Jeux (`src/games/`)** :
   - **TerraCity Idle** (`src/games/terracity/`) — jeu principal de la Phase 1 : *Idle City-Builder* en 3D interactive sur maquette terrestre.
   - **Candivelle** (prévu en Phase 2) — jeu *Match-3* qui partagera la même monnaie commune du Hub.

---

## 2. Économie commune du Hub
- **Monnaie** : Pièces du Hub (`hubCoins`), persistées dans `localStorage` sous la clé `terracite_hub_wallet_v1`.
- **Sources** :
  - Franchissement d'une Ère dans TerraCity Idle (`+50`, `+120`, `+300` pièces).
  - Récompenses de jeux futurs (ex. niveaux Candivelle).
  - Bonus publicitaires / boutique commune / récompenses quotidiennes 7 jours (Phase 2).
- **Usages prévus (Phase 2)** : boutique commune (skins de bâtiments, thèmes saisonniers, boosters temporaires), vies ou bonus dans Candivelle.
- **API unique** : `useWalletStore` expose `addCoins(amount, reason)`, `spendCoins(amount, reason)`, `canAfford(amount)`.

---

## 3. Règles du jeu — TerraCity Idle

### 3.1 Les 6 bâtiments évolutifs
Chaque bâtiment possède **4 apparences 3D distinctes** selon son niveau :
- **Niveau 0** : terrain aménagé vide avec pancarte de chantier.
- **Niveaux 1–4** : structure de base fonctionnelle.
- **Niveaux 5–9** : bâtiment agrandi avec détails avancés (ex. radar rotatif sur le Ministère de la Défense).
- **Niveau 10+** : version monumentale/futuriste avec effets lumineux.

| ID | Nom | Catégorie | Rôle principal | Coût de base (`baseCost`) | Multiplicateur (`growth`) |
| --- | --- | --- | --- | --- | --- |
| `residential` | Quartier Résidentiel | Population | Augmente la population (débloque les Ères) | `15 $` | `1.32` |
| `commercial` | Zone Commerciale | Économie | Génère des `$/s` directs | `25 $` | `1.34` |
| `defense` | Ministère de la Défense | Défense | Augmente l'indice de sécurité (0–100 %) ; bonus `×1,5` dès 80 % ; radar 3D dès Niv. 5 | `60 $` | `1.36` |
| `energy` | Centrale Énergétique | Infrastructures | Réduit les coûts d'amélioration (jusqu'à `-35 %`) et booste les revenus | `85 $` | `1.38` |
| `research` | Centre de Recherche | Recherche | Multiplicateur permanent de revenus et allonge la durée max hors-ligne | `120 $` | `1.40` |
| `cityhall` | Hôtel de Ville | Infrastructures | Bonus global multiplicatif (revenus + efficacité + population) | `200 $` | `1.44` |

> **État de départ** : `budget = 80 $`, `residential = 1`, `commercial = 1`, `cityhall = 1`, les autres à `0`. Cela offre immédiatement une ville vivante avec un flux positif (`$/s > 0`) et des emplacements vides à bâtir.

### 3.2 Les 4 Ères (Transformation visuelle de la carte 3D)
| Ère | Nom | Seuil Population | Transformation de la carte 3D | Récompense Hub |
| --- | --- | --- | --- | --- |
| **1** | Avant-poste | `0 – 99 hab.` | Terrain naturel vert, chemins en terre, pins épars, ciel matinal doux | Départ |
| **2** | Cité en essor | `100 – 499 hab.` | Routes pavées, parcs arborés, bancs/fontaines, ciel doré lumineux | `+50 pièces` |
| **3** | Métropole | `500 – 2 499 hab.` | Avenues asphaltées avec marquages, lampadaires urbains allumés, petits véhicules animés, ambiance crépuscule côtier | `+120 pièces` |
| **4** | Capitale Stratégique | `2 500+ hab.` | Architecture moderne, monument central rayonnant, halos lumineux, arche stratosphérique / ciel azur-or | `+300 pièces` |

---

## 4. Formules mathématiques (`src/games/terracity/engine/formulas.ts`)

### 4.1 Réduction des coûts (Centrale Énergétique)
$$\text{costReduction} = \min\left(0.35,\; \text{energyLevel} \times 0.03\right)$$
$$\text{costMultiplier} = 1 - \text{costReduction}$$

### 4.2 Coût d'amélioration unitaire & achats groupés (`x1`, `x5`, `Max`)
Pour passer du niveau $L$ au niveau $L + 1$ :
$$\text{cost}(L) = \max\left(1,\; \left\lfloor \text{baseCost} \times \text{growth}^L \times \text{costMultiplier} \right\rfloor\right)$$
Pour $n$ niveaux : $\sum_{k=0}^{n-1} \text{cost}(L + k)$. Pour `Max`, on boucle jusqu'à épuisement du budget (borné à 100 niveaux par achat pour la performance).

### 4.3 Population
$$\text{rawPop} = \sum_{i=1}^{L_{\text{res}}} \left(14 + \lfloor 4.5 \cdot i^{1.18} \rfloor\right) + L_{\text{cityhall}} \times 6$$
$$\text{population} = \left\lfloor \text{rawPop} \times \left(1 + L_{\text{cityhall}} \times 0.04\right) \right\rfloor$$
Exemples rapides (Hôtel de Ville Niv. 1) :
- Rés. Niv. 1 → `~25 hab.` (Ère 1)
- Rés. Niv. 4 → `~105 hab.` (Ère 2 !)
- Rés. Niv. 12 → `~520 hab.` (Ère 3 !)
- Rés. Niv. 32 → `~2 550 hab.` (Ère 4 !)

### 4.4 Indice de Défense (`0–100 %`)
$$\text{defensePct} = \min\left(100,\; \text{round}\left(10 + 18 \cdot L_{\text{def}}^{0.85} + 3 \cdot L_{\text{cityhall}}\right)\right)$$
- Si `defensePct >= 80 %` : **Bouclier Actif** → multiplicateur global `×1.50` sur tous les revenus.
- Sinon : multiplicateur `×1.00`.

### 4.5 Revenus passifs (`$/s`)
- Base commerciale : $L_{\text{com}} \times 4.2 \times (1 + 0.14 \cdot \max(0, L_{\text{com}} - 1))$
- Base Hôtel de Ville (taxes civiques) : $L_{\text{cityhall}} \times 1.8$
- Contribution population : $\text{population} \times 0.12$
- Multiplicateur Énergie : $1 + L_{\text{energy}} \times 0.08$
- Multiplicateur Recherche : $1 + L_{\text{research}} \times 0.14$
- Multiplicateur Hôtel de Ville : $1 + L_{\text{cityhall}} \times 0.07$
- Multiplicateur Défense : `1.5` si `defensePct >= 80`, sinon `1.0`
- Multiplicateur Boost Pub : `2.0` si actif (2 min), sinon `1.0`
- Multiplicateur Événement : `eventIncomeMultiplier` (ex. `0.75` lors d'une alerte sécurité non résolue, `1.25` lors d'un boom économique)

$$\text{incomePerSec} = \text{base} \times M_{\text{energy}} \times M_{\text{research}} \times M_{\text{cityhall}} \times M_{\text{defense}} \times M_{\text{ad}} \times M_{\text{event}}$$

### 4.6 Gain manuel (clic / tap sur un bâtiment 3D)
$$\text{tapIncome} = \max\left(2,\; \text{round}\left(\text{incomePerSec} \times 0.65 + 2 + L_{\text{bâtiment}} \times 1.2\right)\right)$$

### 4.7 Gains hors-ligne
- Durée maximale de base : `2 heures` (`7 200 s`), augmentée de `+30 min` par niveau du **Centre de Recherche** (plafond `12 heures`).
- Seuil minimum d'absence pour déclencher le modal : `30 secondes`.
- Rendement hors-ligne : `60 %` du `$/s` passif hors boost pub temporaire.
- Boutons du modal : **Récupérer** (`×1`) ou **Doubler avec une pub** (`×2` via `AdManager.showRewarded`).

### 4.8 Événements aléatoires
Déclenchés périodiquement (entre `45 s` et `75 s` de jeu actif) :
- **Incident de sécurité / Cyber-attaque / Trafic** :
  - Si `defensePct >= 60 %` : **Neutralisé** automatiquement par le Ministère de la Défense → prime en `$` (`+35 s` de revenus ou minimum `120 $`).
  - Sinon : **Alerte temporaire** (`25 s`, revenus `-20 %`, possibilité de résoudre immédiatement ou de renforcer la Défense).
- **Subvention civique / Marché florissant** : bonus instantané en `$` ou boost temporaire (`+25 %` pendant `30 s`).

---

## 5. Stratégie de placement AdMob (Capacitor + RGPD/UMP)
> En mode développement web, `AdManager` simule les formats avec un délai propre et un modal français. Les vrais IDs sont marqués `// TODO(CODEX):` dans `src/core/AdManager.ts`.

| Format | Emplacement | Règle / Cooldown |
| --- | --- | --- |
| **Bannière** (`BANNER`) | Bas d'écran sous le panneau (zone safe-area Android) | Désactivée par défaut pendant les modaux ; activée uniquement après consentement UMP |
| **Interstitiel** (`INTERSTITIAL`) | Transitions de jeux dans le Hub ou fermeture de session longue (jamais pendant un achat) | Cooldown strict de **180 secondes** (`3 min`) entre deux pubs plein écran |
| **Vidéo Récompensée** (`REWARDED`) | 1) Bouton **Boost x2 (2 min)**<br>2) **Doubler les gains hors-ligne**<br>3) Futur bonus quotidien Hub / Candivelle | Initiée exclusivement par le joueur ; pas de cooldown bloquant hors disponibilité SDK |

**Consentement RGPD (Google UMP)** : obligatoire avant d'initialiser les annonces personnalisées dans l'UE (cf. `requestConsent()` dans `src/core/AdManager.ts`).
