import type { MapId } from './maps/mapsRegistry';

export type { MapId };

export type BuildingId =
  | 'residential'
  | 'business'
  | 'commercial'
  | 'defense'
  | 'dam'
  | 'energy'
  | 'station'
  | 'airport'
  | 'port'
  | 'hospital'
  | 'research'
  | 'cityhall';

export type BuildingCategory =
  | 'all'
  | 'city'
  | 'transport'
  | 'state'
  | 'energy_tech';

export type BuyMode = 'x1' | 'x10' | 'max';

/** 6 Paliers visuels 3D : 0 (vide), 1 (1-9), 2 (10-24), 3 (25-49), 4 (50-99), 5 (100+ Méga-structure) */
export type VisualTier = 0 | 1 | 2 | 3 | 4 | 5;

export type EraId = 1 | 2 | 3 | 4;

export type NavTab = 'map' | 'buildings' | 'team' | 'research' | 'shop';

export type SpecialistRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type BuildingLevels = Record<BuildingId, number>;
export type BuildingBooleans = Record<BuildingId, boolean>;
export type BuildingModulesState = Record<BuildingId, Record<string, number>>;

export interface EraTheme {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  fogColor: string;
  groundColor: string;
  groundAccent: string;
  groundHill: string;
  roadColor: string;
  waterColor: string;
  waterDeep: string;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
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

export interface BuildingModuleDefinition {
  id: string;
  name: string;
  description: string;
  effectLabel: string;
  baseCost: number;
  growth: number;
  maxLevel: number;
  /** Effet par niveau */
  incomePctPerLv?: number;
  speedPctPerLv?: number;
  mwPerLv?: number;
  costReductionPctPerLv?: number;
  defensePctPerLv?: number;
  popPctPerLv?: number;
  rpPctPerLv?: number;
  commerceSynergyPctPerLv?: number;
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
  basePayout: number;
  baseCycleSec: number;
  /** Consommation de base en MW (0 si producteur) */
  mwRequired: number;
  /** Production de base en MW (0 si consommateur) */
  mwProduced: number;
  position: [number, number, number];
  rotationY: number;
  footprint: [number, number];
  modelUrl?: string;
  modelUrls?: Partial<Record<Exclude<VisualTier, 0>, string>>;
}

export interface ManagerDefinition {
  id: string;
  buildingId: BuildingId;
  name: string;
  title: string;
  description: string;
  hireCost: number;
  accentHex: string;
}

export interface SpecialistDefinition {
  id: string;
  name: string;
  role: string;
  rarity: SpecialistRarity;
  baseMultiplier: number;
  flavor: string;
  accentHex: string;
}

export interface OwnedSpecialist {
  id: string;
  rank: number;
  copies: number;
  assignedBuildingId: BuildingId | null;
  slotIndex: 0 | 1 | null;
}

export interface ResearchNodeDefinition {
  id:
    | 'production_speed_1'
    | 'cost_reduction_1'
    | 'train_express'
    | 'offline_extension'
    | 'extra_specialist_slot'
    | 'global_boom';
  name: string;
  description: string;
  costRp: number;
  accentHex: string;
  effectLabel: string;
  requires?: ResearchNodeDefinition['id'];
}

export type MissionRewardKind = 'cash' | 'hub' | 'rp' | 'chest';

export interface MissionDefinition {
  id: string;
  title: string;
  description: string;
  rewardKind: MissionRewardKind;
  rewardAmount: number;
  target: number;
}

export interface BulkCostResult {
  count: number;
  totalCost: number;
  canAfford: boolean;
}

export interface CycleBreakdown {
  basePayout: number;
  milestoneMult: number;
  moduleMult: number;
  specialistMult: number;
  defenseMult: number;
  researchMult: number;
  cityHallMult: number;
  transportMult: number;
  powerMult: number;
  adBoostMult: number;
  eventMult: number;
  totalMultiplier: number;
  payoutPerCycle: number;
  rpPerCycle: number;
  effectiveCycleSec: number;
  equivalentPerSec: number;
}

export interface PowerGridStats {
  producedMw: number;
  usedMw: number;
  surplusMw: number;
  deficit: boolean;
  surplusBonusPerSec: number;
  efficiencyMult: number;
}

export interface CityIncomeSummary {
  totalAutomatedPerSec: number;
  totalPotentialPerSec: number;
  rpPerSec: number;
  energyProduced: number;
  energyUsed: number;
  energyDeficit: boolean;
  power: PowerGridStats;
}

export interface BuildingCycleState {
  progress: number;
  isRunning: boolean;
  readyToCollect: boolean;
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
  rpEarned: number;
  automatedCount: number;
}

export interface FloatingGain {
  id: string;
  text: string;
  x: number;
  y: number;
  tone: 'cash' | 'hub' | 'defense' | 'rp' | 'alert';
}

export interface EraCelebration {
  era: EraDefinition;
  hubCoinsAwarded: number;
}

export interface ChestRevealResult {
  specialistId: string;
  isDuplicate: boolean;
  newRank: number;
  sourceLabel: string;
}

export interface MapProgressSnapshot {
  budget: number;
  totalEarned: number;
  researchPoints: number;
  levels: BuildingLevels;
  modules: BuildingModulesState;
  managersHired: BuildingBooleans;
  cycles: Record<BuildingId, BuildingCycleState>;
  highestEraUnlocked: EraId;
  totalPlayTimeSec: number;
  eventsHandled: number;
  boostMultiplier: 1 | 2 | 5;
  boostRemainingSec: number;
  boostTotalSec: number;
  lastSavedAt: number;
  assignments: Record<string, { buildingId: BuildingId; slotIndex: 0 | 1 }>;
}

export interface CitySaveData {
  version: number;
  activeMapId: MapId;
  unlockedMapIds: MapId[];
  mapsState: Record<MapId, MapProgressSnapshot>;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: ResearchNodeDefinition['id'][];
  claimedMissionIds: string[];
  dailyStreakDay: number;
  lastDailyClaimDate: string | null;
  totalPulls: number;
  adBoostsUsed: number;
  // Champs miroir de la map active
  budget: number;
  totalEarned: number;
  researchPoints: number;
  levels: BuildingLevels;
  modules: BuildingModulesState;
  managersHired: BuildingBooleans;
  cycles: Record<BuildingId, BuildingCycleState>;
  highestEraUnlocked: EraId;
  lastSavedAt: number;
  totalPlayTimeSec: number;
  eventsHandled: number;
  boostMultiplier: 1 | 2 | 5;
  boostRemainingSec: number;
  boostTotalSec: number;
}
