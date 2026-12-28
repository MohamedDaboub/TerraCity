# PROJECT_SPEC.md — TerraCity Hub & TerraCity Idle (Tycoon Edition)

## 1. Vision produit
**TerraCity Hub** est une application mobile-first **100 % en français**, au format portrait `9:16` centrée sur desktop, prête pour compilation APK Android via **Capacitor**.

Deux couches strictement découplées :
1. **Cœur du Hub (`src/core/`)** : portefeuille commun (`useWalletStore`), service publicitaire centralisé (`adManager`), catalogue multi-jeux (`GAMES_LIST`).
2. **Jeux (`src/games/`)** :
   - **TerraCity Idle** (`src/games/terracity/`) — vrai **Tycoon Idle 3D** (*Stylized Lush 3D*) avec navigation mobile 5 onglets.
   - **Candivelle** (prévu Phase 2) — jeu Match-3 partageant les pièces communes du Hub.

---

## 2. Les 9 infrastructures (`src/games/terracity/config/buildings.ts`)

| ID | Nom | Catégorie | Coût base | Cycle | Effet / Transport 3D |
| --- | --- | --- | --- | --- | --- |
| `residential` | Quartier Résidentiel | Ville | `18 $` | `4,0 s` | Population → débloque les 4 Ères |
| `commercial` | Zone Commerciale | Ville | `26 $` | `2,5 s` | Trésorerie rapide |
| `defense` | Ministère de la Défense | État & Défense | `65 $` | `5,5 s` | Bonus global `×1,5` dès `80 %` + radar dès Niv. 5 |
| `station` | Gare Ferroviaire | Transports | `140 $` | `6,5 s` | Débloque **rails + train 3D** + bonus commerce (`+8 %/niv.`) |
| `port` | Port Fluvial | Transports | `420 $` | `8,0 s` | Débloque **quai + bateau cargo 3D** |
| `airport` | Aéroport International | Transports | `1 200 $` | `9,5 s` | Débloque **piste + tour + avion 3D** |
| `energy` | Centrale Énergétique | Énergie & Tech | `55 $` | `5,0 s` | Alimente les bâtiments + réduit les coûts (max `-35 %`) |
| `research` | Centre de Recherche | Énergie & Tech | `110 $` | `6,0 s` | Produit des **Points de Recherche (PR)** |
| `cityhall` | Capitole / Mairie | État & Défense | `180 $` | `4,8 s` | Multiplicateur global + population |

> **Paliers visuels 3D** : Niv. `0` (terrain vide), Niv. `1–9`, Niv. `10–24`, Niv. `25+`.
> **Paliers automatiques de revenus** : Niv. `10` = `×2`, Niv. `25` = `×2`, Niv. `50` = `×3`, Niv. `100` = `×5` (cumulatifs multiplicatifs).

---

## 3. Cycles de production, Managers & Spécialistes

### 3.1 Cycles manuels vs automatisés
- **Sans Manager** : lorsque la barre de cycle atteint `100 %`, une pièce dorée rebondit au-dessus du bâtiment 3D et il attend un clic/tap pour récolter (et relancer). Un clic en cours de cycle accélère la barre de `+18 %`.
- **Avec Manager dédié** (9 Managers dans `config/managers.ts`) : auto-collecte continue à `100 %` et **gains hors-ligne activés** pour ce secteur.

### 3.2 Spécialistes (`×1,5` à `×20`) — `config/specialists.ts`
- **Commun** (`×1,5`) : *Contremaître*, *Contrôleur Ferroviaire*, *Analyste Junior*
- **Rare** (`×2` / `×2,5` / `×3`) : *Ingénieur en Chef*, *Pilote d'Élite*, *Officier Stratège*
- **Épique** (`×5` / `×7` / `×10`) : *Directeur Portuaire*, *Architecte Urbain*, *Directeur de la Défense*
- **Légendaire** (`×20`) : *Magnat de l'Aviation*, *Ministre des Finances*, *Visionnaire Industriel*
- **2 emplacements** par bâtiment (Slot 1 dès Niv. 1 ; Slot 2 dès Niv. 25 ou immédiatement via la recherche *Double affectation*).
- **Doublons** : fusion automatique vers le Rang supérieur (`+25 %` de multiplicateur par rang).

### 3.3 Formule de revenus transparente (`engine/formulas.ts`)
$$\text{Revenu/cycle} = \text{Base}(\text{niv.}) \times M_{\text{paliers}} \times M_{\text{spécialistes}} \times M_{\text{défense}} \times M_{\text{recherche}} \times M_{\text{capitole}} \times M_{\text{transports}} \times M_{\text{énergie}} \times M_{\text{boost}} \times M_{\text{événement}}$$

---

## 4. Arbre de Recherche, 4 Ères & Placements AdMob
- **4 Ères** : Avant-poste (`0`), Cité en essor (`100` → `+50 Hub`), Métropole (`500` → `+120 Hub`), Capitale Stratégique (`2 500+` → `+300 Hub`).
- **6 Technologies (PR)** : *Cadences optimisées* (`+25 %` vitesse), *Achats groupés* (`-15 %` coûts), *Logistique Express* (`+50 %` transports + vitesse train), *Veille automatisée* (`+4 h` hors-ligne), *Double affectation* (`+1` slot spécialiste), *Économie de Capitale* (`+60 %` global).
- **Placements `AdManager` (Vidéos Récompensées)** :
  1. `terracity_boost_x2` — Boost revenus `×2` (`2 min`)
  2. `terracity_specialist_chest` — Coffre Spécialiste `Rare+`
  3. `terracity_daily_x2` — Doubler la récompense quotidienne
  4. `terracity_offline_x2` — Doubler les gains hors-ligne
- **Pièces Hub** : Boost `×5` (`20 Hub`, `3 min`), Coffre Épique (`35 Hub`).
