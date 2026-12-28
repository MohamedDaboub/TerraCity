# ASSETS_GUIDE.md — Guide des modèles 3D `.glb` (TerraCity Idle)

Le pipeline `ModelAssetLoader` ([ModelLoader.tsx](src/games/terracity/scene/ModelLoader.tsx)) et le manifeste [modelsManifest.ts](src/games/terracity/assets/modelsManifest.ts) permettent de remplacer **n'importe quel bâtiment, véhicule ou arbre** par un modèle `.glb` réaliste (Meshy, Tripo3D, Blender) **sans casser le jeu**.

> Par défaut, tous les drapeaux `enabled` sont à `false` afin d'utiliser les modèles PBR procéduraux réalistes sans aucune erreur `404`. Dès que vous déposez un fichier `.glb`, passez `enabled: true` dans `src/games/terracity/assets/modelsManifest.ts`.

---

## 1. Dossier de dépôt
Placez vos fichiers dans :
```text
public/models/terracity/
```

---

## 2. Nomenclature exacte attendue & tailles cibles (`targetSize`)

### Bâtiments (9 infrastructures × 3 paliers construits)
| Fichier attendu | Rôle | Taille cible (`m`) | Budget triangles max |
| --- | --- | --- | --- |
| `residential_tier1.glb` / `residential_tier2.glb` / `residential_tier3.glb` | Quartier Résidentiel | `10` / `12` / `15` | `4 500` |
| `commercial_tier1.glb` / `commercial_tier2.glb` / `commercial_tier3.glb` | Zone Commerciale / Banque | `10` / `13` / `18` | `5 000` |
| `defense_hq.glb` / `defense_tier2.glb` / `defense_tier3.glb` | Ministère de la Défense | `11` / `13` / `15` | `5 000` |
| `station_tier1.glb` / `station_tier2.glb` / `station_tier3.glb` | Gare Ferroviaire | `14` / `16` / `18` | `5 500` |
| `port_tier1.glb` / `port_tier2.glb` / `port_tier3.glb` | Port Fluvial | `13` / `15` / `17` | `5 000` |
| `airport_tier1.glb` / `airport_tier2.glb` / `airport_tier3.glb` | Aéroport International | `28` / `30` / `32` | `6 500` |
| `energy_tier1.glb` / `energy_tier2.glb` / `energy_tier3.glb` | Centrale Énergétique | `11` / `13` / `15` | `4 500` |
| `research_tier1.glb` / `research_tier2.glb` / `research_tier3.glb` | Centre de Recherche | `11` / `13` / `16` | `5 000` |
| `cityhall_tier1.glb` / `cityhall_tier2.glb` / `cityhall_tier3.glb` | Capitole / Hôtel de Ville | `12` / `14` / `17` | `6 000` |

### Véhicules
| Fichier attendu | Rôle | Taille cible (`m`) | Budget triangles max |
| --- | --- | --- | --- |
| `train.glb` | Train express régional | `10` | `3 500` |
| `airplane.glb` | Avion de ligne | `8` | `3 000` |
| `cargo_ship.glb` | Cargo fluvial / maritime | `9` | `3 500` |
| `car_sedan.glb` | Voiture urbaine animée | `2,2` | `1 200` |

### Arbres (optionnel pour remplacer les couronnes instanciées)
| Fichier attendu | Biome | Taille cible (`m`) | Budget triangles max |
| --- | --- | --- | --- |
| `tree_temperate.glb` | Vallée tempérée | `5` | `800` |
| `tree_coastal.glb` | Baie côtière | `5` | `800` |
| `tree_arid.glb` | Plateau aride | `4` | `600` |

---

## 3. Recommandations d'export pour Mobile 60 FPS (APK Android)
- **Format** : `.glb` binaire (glTF 2.0) avec compression **Draco** (décodeur configuré dans `modelsManifest.ts`).
- **Poids max recommandé** : `< 1,2 Mo` par bâtiment principal (`< 400 Ko` par véhicule/arbre).
- **Textures** : intégrées en **WebP** ou **JPEG**, `512×512` (bâtiments standards) ou `1024×1024` (landmarks : Capitole, Aéroport, Défense).
- **Auto-normalisation** : `ModelAssetLoader` centre automatiquement `X/Z`, met à l'échelle selon `targetSize` et ancre la base exactement à **`y = 0`**. Vérifiez tout de même que la façade avant regarde vers `+Z` dans Blender.
- **Mode offline Android** : copier les fichiers du décodeur Draco dans `public/draco/` et changer `DRACO_DECODER_PATH = '/draco/'` dans `modelsManifest.ts`.

---

## 4. Portraits réalistes de personnages (`public/portraits/{id}.png`)

Le composant [CharacterPortrait.tsx](src/games/terracity/ui/components/CharacterPortrait.tsx) affiche par défaut **24 portraits humains illustrés en SVG** avec cadres de rareté métalliques (`bronze`, `silver`, `gold`, `epic`, `legendary`). Dès que vous ajoutez une image réelle (`256×256` PNG ou WebP, cadrage buste centré sur le visage), placez-la dans `public/portraits/` puis passez son entrée à `true` dans `PORTRAIT_PNG_ENABLED`.

### Managers (12 fichiers)
| Fichier attendu | Personnage | Secteur |
| --- | --- | --- |
| `mgr_residential.png` | Claire Moreau | Quartiers Résidentiels |
| `mgr_commercial.png` | Antoine Laurent | Zone Commerciale |
| `mgr_defense.png` | Général Marc Vidal | Ministère de la Défense |
| `mgr_dam.png` | Jean-Paul Fabre | Barrage Hydroélectrique |
| `mgr_station.png` | Henri Delacroix | Grande Gare TGV |
| `mgr_port.png` | Lucas Mercier | Grand Port Maritime |
| `mgr_business.png` | Karim Haddad | Quartier d'Affaires |
| `mgr_hospital.png` | Dr. Inès Maillard | Hôpital & Services Publics |
| `mgr_energy.png` | Sofia Benali | Parc Éolien Offshore |
| `mgr_research.png` | Dr. Élise Garnier | Université & Recherche |
| `mgr_airport.png` | Nadia Chevalier | Grand Aéroport International |
| `mgr_cityhall.png` | Camille Roche | Capitole Ultime |

### Spécialistes (12 fichiers)
| Fichier attendu | Spécialiste | Rareté & Multiplicateur |
| --- | --- | --- |
| `foreman.png` | Contremaître | Commun (×1,5) |
| `rail_inspector.png` | Contrôleur Ferroviaire | Commun (×1,5) |
| `analyst.png` | Analyste Junior | Commun (×1,5) |
| `chief_engineer.png` | Ingénieur en Chef | Rare (×2) |
| `elite_pilot.png` | Pilote d’Élite | Rare (×2,5) |
| `strategist.png` | Officier Stratège | Rare (×3) |
| `harbor_director.png` | Directeur Portuaire | Épique (×5) |
| `urban_architect.png` | Architecte Urbain | Épique (×7) |
| `defense_director.png` | Directeur de la Défense | Épique (×10) |
| `aviation_tycoon.png` | Magnat de l’Aviation | Légendaire (×20) |
| `finance_minister.png` | Ministre des Finances | Légendaire (×20) |
| `industrial_visionary.png` | Visionnaire Industriel | Légendaire (×20) |
