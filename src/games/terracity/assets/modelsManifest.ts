import type { BuildingId, VisualTier } from '../types';

export interface ModelAssetSpec {
  url: string;
  targetSize: number;
  enabled: boolean;
}

export const DRACO_DECODER_PATH =
  'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';

/**
 * Manifeste des modèles `.glb` optionnels pour les 12 secteurs × 6 paliers construits.
 * Voir `ASSETS_GUIDE.md` pour la nomenclature exacte.
 */
function makeBuildingTiers(prefix: string, sizes: [number, number, number, number, number]): Record<Exclude<VisualTier, 0>, ModelAssetSpec> {
  return {
    1: { url: `/models/terracity/${prefix}_tier1.glb`, targetSize: sizes[0], enabled: false },
    2: { url: `/models/terracity/${prefix}_tier2.glb`, targetSize: sizes[1], enabled: false },
    3: { url: `/models/terracity/${prefix}_tier3.glb`, targetSize: sizes[2], enabled: false },
    4: { url: `/models/terracity/${prefix}_tier4.glb`, targetSize: sizes[3], enabled: false },
    5: { url: `/models/terracity/${prefix}_tier5.glb`, targetSize: sizes[4], enabled: false },
    6: { url: `/models/terracity/${prefix}_tier6.glb`, targetSize: sizes[4] * 1.15, enabled: false },
  };
}

export const BUILDING_MODELS_MANIFEST: Record<
  BuildingId,
  Record<Exclude<VisualTier, 0>, ModelAssetSpec>
> = {
  residential: makeBuildingTiers('residential', [14, 16, 18, 20, 22]),
  commercial: makeBuildingTiers('commercial', [14, 16, 18, 21, 24]),
  business: makeBuildingTiers('business', [20, 24, 28, 32, 36]),
  defense: makeBuildingTiers('defense', [15, 17, 19, 21, 23]),
  dam: makeBuildingTiers('dam', [28, 28, 28, 30, 32]),
  energy: makeBuildingTiers('energy', [18, 20, 22, 24, 26]),
  station: makeBuildingTiers('station', [20, 22, 24, 26, 28]),
  airport: makeBuildingTiers('airport', [42, 44, 46, 48, 52]),
  port: makeBuildingTiers('port', [22, 24, 26, 28, 30]),
  hospital: makeBuildingTiers('hospital', [15, 17, 19, 21, 23]),
  research: makeBuildingTiers('research', [15, 17, 19, 21, 24]),
  culture: makeBuildingTiers('culture',[14,15,16,17,18]),
  stadium: makeBuildingTiers('stadium',[14,15,16,17,18]),
  park: makeBuildingTiers('park',[14,15,16,17,18]),
  resort: makeBuildingTiers('resort',[14,15,16,17,18]),
  cityhall: makeBuildingTiers('cityhall', [16, 18, 20, 22, 25]),
};

export const VEHICLE_MODELS_MANIFEST = {
  train: { url: '/models/terracity/train.glb', targetSize: 16, enabled: false },
  airplane: { url: '/models/terracity/airplane.glb', targetSize: 11, enabled: false },
  cargoShip: { url: '/models/terracity/cargo_ship.glb', targetSize: 14, enabled: false },
  ferry: { url: '/models/terracity/ferry.glb', targetSize: 10, enabled: false },
  carSedan: { url: '/models/terracity/car_sedan.glb', targetSize: 2.6, enabled: false },
} as const satisfies Record<string, ModelAssetSpec>;

export function resolveBuildingModelSpec(
  buildingId: BuildingId,
  tier: VisualTier,
  overrideUrl?: string
): ModelAssetSpec | null {
  if (tier === 0) return null;
  const spec = BUILDING_MODELS_MANIFEST[buildingId][tier];
  if (overrideUrl) return { url: overrideUrl, targetSize: spec.targetSize, enabled: true };
  return spec.enabled ? spec : null;
}
