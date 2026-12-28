export type BuildingId =
  | 'residential'
  | 'commercial'
  | 'defense'
  | 'energy'
  | 'research'
  | 'cityhall';

export type BuildingCategory =
  | 'all'
  | 'population'
  | 'economy'
  | 'defense'
  | 'infrastructure'
  | 'research';

export type BuyMode = 'x1' | 'x5' | 'max';

/** Palier visuel 3D : 0 (terrain vide), 1 (Niv. 1-4), 2 (Niv. 5-9), 3 (Niv. 10+) */
export type VisualTier = 0 | 1 | 2 | 3;

export type EraId = 1 | 2 | 3 | 4;

export type BuildingLevels = Record<BuildingId, number>;

export interface EraTheme {
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  groundColor: string;
  groundAccent: string;
  roadColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  waterColor: string;
  emissiveLevel: number;
}

export interface EraDefinition {
  id: EraId;
  name: string;
  shortName: string;
  minPop: number;
  nextThreshold: number | null;
  hubReward: number;
  description: string;
  unlockSummary: string;
  accentHex: string;
  theme: EraTheme;
}

export interface BuildingDefinition {
  id: BuildingId;
  name: string;
  shortName: string;
  category: Exclude<BuildingCategory, 'all'>;
  categoryLabel: string;
  description: string;
  roleSummary: string;
  accentHex: string;
  baseCost: number;
  growth: number;
  position: [number, number, number];
  rotationY: number;
  footprint: [number, number];
  /** Modèle `.glb` optionnel unique pour remplacer tout le bâtiment (voir ARCHITECTURE.md §5). */
  modelUrl?: string;
  /** Modèles `.glb` optionnels par palier visuel (prioritaires sur `modelUrl`). */
  modelUrls?: Partial<Record<Exclude<VisualTier, 0>, string>>;
}

export interface BulkCostResult {
  count: number;
  totalCost: number;
  canAfford: boolean;
}

export interface IncomeBreakdown {
  commercialBase: number;
  cityHallBase: number;
  populationBase: number;
  rawBase: number;
  energyMult: number;
  researchMult: number;
  cityHallMult: number;
  defenseMult: number;
  adBoostMult: number;
  eventMult: number;
  totalPerSec: number;
  passiveNoBoostPerSec: number;
}

export type CityEventKind =
  | 'defense_neutralized'
  | 'security_alert'
  | 'economic_boom'
  | 'civic_grant';

export interface CityEvent {
  id: string;
  kind: CityEventKind;
  title: string;
  message: string;
  cashDelta: number;
  incomeMultiplier: number;
  durationSec: number;
  remainingSec: number;
  resolvedByDefense: boolean;
  canResolveEarly: boolean;
  resolveCost: number;
}

export interface OfflineReport {
  elapsedSec: number;
  cappedSec: number;
  maxOfflineSec: number;
  baseEarned: number;
}

export interface FloatingGain {
  id: string;
  text: string;
  x: number;
  y: number;
  tone: 'cash' | 'hub' | 'defense' | 'alert';
}

export interface EraCelebration {
  era: EraDefinition;
  hubCoinsAwarded: number;
}

export interface CitySaveData {
  version: number;
  budget: number;
  totalEarned: number;
  levels: BuildingLevels;
  highestEraUnlocked: EraId;
  lastSavedAt: number;
  totalPlayTimeSec: number;
  eventsHandled: number;
  boostRemainingSec: number;
  boostTotalSec: number;
}
