import type { BuildingId, VisualTier } from '../types';

export interface ModelAssetSpec {
  /** Chemin relatif sous `public/`, ex: `/models/terracity/airport_tier1.glb` */
  url: string;
  /** Taille cible maximale (mètres dans le monde 440×440) pour l'auto-normalisation. */
  targetSize: number;
  /**
   * Passer à `true` uniquement une fois le fichier `.glb` déposé dans `public/models/`.
   * Évite toute erreur réseau 404 dans la console tant que les modèles PBR procéduraux sont actifs.
   */
  enabled: boolean;
}

export const DRACO_DECODER_PATH =
  'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

/**
 * Manifeste central de tous les modèles 3D `.glb` optionnels (Meshy, Tripo3D, Blender).
 * Voir `ASSETS_GUIDE.md` à la racine pour la nomenclature exacte et les budgets mobiles.
 *
 * TODO(CODEX): Pour embarquer Draco hors-ligne dans l'APK Android, copier les décodeurs
 * dans `public/draco/` et remplacer `DRACO_DECODER_PATH` par `'/draco/'`.
 */
export const BUILDING_MODELS_MANIFEST: Record<
  BuildingId,
  Record<Exclude<VisualTier, 0>, ModelAssetSpec>
> = {
  residential: {
    1: { url: '/models/terracity/residential_tier1.glb', targetSize: 10, enabled: false },
    2: { url: '/models/terracity/residential_tier2.glb', targetSize: 12, enabled: false },
    3: { url: '/models/terracity/residential_tier3.glb', targetSize: 15, enabled: false },
  },
  commercial: {
    1: { url: '/models/terracity/commercial_tier1.glb', targetSize: 10, enabled: false },
    2: { url: '/models/terracity/commercial_tier2.glb', targetSize: 13, enabled: false },
    3: { url: '/models/terracity/commercial_tier3.glb', targetSize: 18, enabled: false },
  },
  defense: {
    1: { url: '/models/terracity/defense_hq.glb', targetSize: 11, enabled: false },
    2: { url: '/models/terracity/defense_tier2.glb', targetSize: 13, enabled: false },
    3: { url: '/models/terracity/defense_tier3.glb', targetSize: 15, enabled: false },
  },
  station: {
    1: { url: '/models/terracity/station_tier1.glb', targetSize: 14, enabled: false },
    2: { url: '/models/terracity/station_tier2.glb', targetSize: 16, enabled: false },
    3: { url: '/models/terracity/station_tier3.glb', targetSize: 18, enabled: false },
  },
  port: {
    1: { url: '/models/terracity/port_tier1.glb', targetSize: 13, enabled: false },
    2: { url: '/models/terracity/port_tier2.glb', targetSize: 15, enabled: false },
    3: { url: '/models/terracity/port_tier3.glb', targetSize: 17, enabled: false },
  },
  airport: {
    1: { url: '/models/terracity/airport_tier1.glb', targetSize: 28, enabled: false },
    2: { url: '/models/terracity/airport_tier2.glb', targetSize: 30, enabled: false },
    3: { url: '/models/terracity/airport_tier3.glb', targetSize: 32, enabled: false },
  },
  energy: {
    1: { url: '/models/terracity/energy_tier1.glb', targetSize: 11, enabled: false },
    2: { url: '/models/terracity/energy_tier2.glb', targetSize: 13, enabled: false },
    3: { url: '/models/terracity/energy_tier3.glb', targetSize: 15, enabled: false },
  },
  research: {
    1: { url: '/models/terracity/research_tier1.glb', targetSize: 11, enabled: false },
    2: { url: '/models/terracity/research_tier2.glb', targetSize: 13, enabled: false },
    3: { url: '/models/terracity/research_tier3.glb', targetSize: 16, enabled: false },
  },
  cityhall: {
    1: { url: '/models/terracity/cityhall_tier1.glb', targetSize: 12, enabled: false },
    2: { url: '/models/terracity/cityhall_tier2.glb', targetSize: 14, enabled: false },
    3: { url: '/models/terracity/cityhall_tier3.glb', targetSize: 17, enabled: false },
  },
};

export const VEHICLE_MODELS_MANIFEST = {
  train: { url: '/models/terracity/train.glb', targetSize: 10, enabled: false },
  airplane: { url: '/models/terracity/airplane.glb', targetSize: 8, enabled: false },
  cargoShip: { url: '/models/terracity/cargo_ship.glb', targetSize: 9, enabled: false },
  carSedan: { url: '/models/terracity/car_sedan.glb', targetSize: 2.2, enabled: false },
} as const satisfies Record<string, ModelAssetSpec>;

export const TREE_MODELS_MANIFEST = {
  temperate: { url: '/models/terracity/tree_temperate.glb', targetSize: 5, enabled: false },
  coastal: { url: '/models/terracity/tree_coastal.glb', targetSize: 5, enabled: false },
  arid: { url: '/models/terracity/tree_arid.glb', targetSize: 4, enabled: false },
} as const satisfies Record<string, ModelAssetSpec>;

export function resolveBuildingModelSpec(
  buildingId: BuildingId,
  tier: VisualTier,
  overrideUrl?: string
): ModelAssetSpec | null {
  if (tier === 0) return null;
  const manifestSpec = BUILDING_MODELS_MANIFEST[buildingId][tier];
  if (overrideUrl) {
    return { url: overrideUrl, targetSize: manifestSpec.targetSize, enabled: true };
  }
  return manifestSpec.enabled ? manifestSpec : null;
}
