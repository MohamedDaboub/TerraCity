# ASSETS_GUIDE.md — Guide des modèles 3D `.glb` (TerraCity Idle)

Le composant [ModelAssetLoader](src/games/terracity/scene/ModelLoader.tsx) affiche les bâtiments procéduraux tant qu’aucun modèle externe n’est activé.

## 1. Emplacement

Déposer les fichiers dans `public/models/terracity/` sous la forme `{id}_tier{n}.glb`. Par exemple, `station_tier6.glb` remplace la gare de niveau 200 ou plus. Régler la taille et l’activation dans [le manifeste](src/games/terracity/assets/modelsManifest.ts).

## 2. Identifiants et paliers

Les douze identifiants sont `residential`, `commercial`, `defense`, `dam`, `station`, `port`, `business`, `hospital`, `energy`, `research`, `airport` et `cityhall`. Les paliers 1 à 6 commencent aux niveaux 1, 10, 25, 50, 100 et 200. Le niveau 0 conserve le terrain ou l’ouvrage de retenue.

Les véhicules et les arbres de la scène côtière utilisent des maillages procéduraux. Un remplacement doit conserver le trajet, le pivot et l’échelle de chaque véhicule.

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
