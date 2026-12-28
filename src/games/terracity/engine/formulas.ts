import { BUILDING_ORDER, BUILDINGS } from '../config/buildings';
import { getSpecialistMultiplier } from '../config/specialists';
import type {
  BuildingBooleans,
  BuildingId,
  BuildingLevels,
  BulkCostResult,
  BuyMode,
  CityIncomeSummary,
  CycleBreakdown,
  EraDefinition,
  EraId,
  MapId,
  OfflineReport,
  OwnedSpecialist,
  ResearchNodeDefinition,
  VisualTier,
} from '../types';

export const DEFENSE_BONUS_THRESHOLD = 80;
export const DEFENSE_BONUS_MULTIPLIER = 1.5;
export const DEFENSE_EVENT_SHIELD_THRESHOLD = 60;
export const MAX_ENERGY_COST_REDUCTION = 0.35;
export const AD_BOOST_DURATION_SEC = 120;
export const HUB_X5_BOOST_DURATION_SEC = 180;
export const HUB_X5_BOOST_COST = 20;
export const HUB_EPIC_CHEST_COST = 35;
export const BASE_MAX_OFFLINE_SEC = 2 * 3600;
export const RESEARCH_OFFLINE_BONUS_SEC = 30 * 60;
export const HARD_MAX_OFFLINE_SEC = 16 * 3600;
export const MIN_OFFLINE_TRIGGER_SEC = 30;
export const OFFLINE_EFFICIENCY = 0.65;
export const MAX_BULK_BUY_COUNT = 100;

export const LEVEL_MILESTONES: readonly { level: number; mult: number }[] = [
  { level: 10, mult: 2 },
  { level: 25, mult: 2 },
  { level: 50, mult: 3 },
  { level: 100, mult: 5 },
] as const;

export const ERA_DEFINITIONS: readonly EraDefinition[] = [
  {
    id: 1,
    name: 'Avant-poste',
    shortName: 'Ère 1',
    minPop: 0,
    nextThreshold: 100,
    hubReward: 0,
    description: 'Un vallon verdoyant baigné de soleil, prêt à accueillir vos premiers quartiers.',
    unlockSummary: 'Chemins en terre, cascade turquoise & nature sauvage',
    accentHex: '#22C55E',
    theme: {
      skyTop: '#3887D9',
      skyMid: '#7DC4F2',
      skyBottom: '#DDF2FA',
      fogColor: '#D4ECF7',
      groundColor: '#76C14F',
      groundAccent: '#61AD3E',
      groundHill: '#5A9E3B',
      roadColor: '#C9A77C',
      waterColor: '#1CC6D6',
      waterDeep: '#0B8CA8',
      sunColor: '#FFF1D0',
      sunIntensity: 2.35,
      sunPosition: [14, 19, 12],
      hemiSky: '#BBE6FF',
      hemiGround: '#8D7A58',
      hemiIntensity: 1.05,
      emissiveLevel: 0,
    },
  },
  {
    id: 2,
    name: 'Cité en essor',
    shortName: 'Ère 2',
    minPop: 100,
    nextThreshold: 500,
    hubReward: 50,
    description: 'Les routes pavées remplacent la terre, la fontaine s’anime et la vie urbaine s’installe.',
    unlockSummary: 'Routes pavées, fontaine centrale & ciel doré',
    accentHex: '#F59E0B',
    theme: {
      skyTop: '#2E7AC9',
      skyMid: '#7EB9E8',
      skyBottom: '#FFECD1',
      fogColor: '#F3DFC4',
      groundColor: '#69B849',
      groundAccent: '#529E37',
      groundHill: '#4A8E34',
      roadColor: '#ABA59B',
      waterColor: '#18BDD1',
      waterDeep: '#0D7F9C',
      sunColor: '#FFE8BE',
      sunIntensity: 2.45,
      sunPosition: [15, 17, 13],
      hemiSky: '#D9EEFF',
      hemiGround: '#99805B',
      hemiIntensity: 1.05,
      emissiveLevel: 0.15,
    },
  },
  {
    id: 3,
    name: 'Métropole',
    shortName: 'Ère 3',
    minPop: 500,
    nextThreshold: 2500,
    hubReward: 120,
    description: 'Avenues asphaltées, lampadaires lumineux et essor logistique transforment la vallée.',
    unlockSummary: 'Avenues asphaltées, lampadaires & circulation',
    accentHex: '#0EA5E9',
    theme: {
      skyTop: '#2A589C',
      skyMid: '#6E99CC',
      skyBottom: '#F5C49E',
      fogColor: '#DFBFA5',
      groundColor: '#5BA951',
      groundAccent: '#489042',
      groundHill: '#3F7E3E',
      roadColor: '#3E4858',
      waterColor: '#1BA8C7',
      waterDeep: '#0D6A8F',
      sunColor: '#FFD9AE',
      sunIntensity: 2.25,
      sunPosition: [-14, 15, 14],
      hemiSky: '#C7DCFF',
      hemiGround: '#7C6C54',
      hemiIntensity: 0.98,
      emissiveLevel: 0.65,
    },
  },
  {
    id: 4,
    name: 'Capitale Stratégique',
    shortName: 'Ère 4',
    minPop: 2500,
    nextThreshold: null,
    hubReward: 300,
    description: 'Une capitale radieuse, couronnée de son arche lumineuse et de ses monuments de prestige.',
    unlockSummary: 'Monument lumineux, arche dorée & avenues éclairées',
    accentHex: '#8B5CF6',
    theme: {
      skyTop: '#20458A',
      skyMid: '#5693D4',
      skyBottom: '#D3E5FA',
      fogColor: '#B5D0ED',
      groundColor: '#4BA871',
      groundAccent: '#3C8F5F',
      groundHill: '#337A53',
      roadColor: '#2F3B4F',
      waterColor: '#1EC9E0',
      waterDeep: '#0F7FA8',
      sunColor: '#FFF5DD',
      sunIntensity: 2.4,
      sunPosition: [13, 19, 14],
      hemiSky: '#C9E5FF',
      hemiGround: '#6B7E74',
      hemiIntensity: 1.05,
      emissiveLevel: 1.0,
    },
  },
] as const;

export function getEraById(id: EraId): EraDefinition {
  return ERA_DEFINITIONS[id - 1];
}

export function getVisualTier(level: number): VisualTier {
  if (level <= 0) return 0;
  if (level < 10) return 1;
  if (level < 25) return 2;
  return 3;
}

export function getMilestoneMultiplier(level: number): number {
  let mult = 1;
  for (const m of LEVEL_MILESTONES) {
    if (level >= m.level) mult *= m.mult;
  }
  return mult;
}

export function getNextMilestone(level: number): {
  target: number;
  mult: number;
  prev: number;
  pct: number;
} | null {
  let prev = 0;
  for (const m of LEVEL_MILESTONES) {
    if (level < m.level) {
      const span = Math.max(1, m.level - prev);
      const pct = Math.min(100, Math.round(((level - prev) / span) * 100));
      return { target: m.level, mult: m.mult, prev, pct };
    }
    prev = m.level;
  }
  return null;
}

export function getNextTierLabel(level: number): string | null {
  if (level <= 0) return 'Construire (Niv. 1)';
  const next = getNextMilestone(level);
  if (!next) return 'Palier maximal';
  return `Niv. ${next.target} : ×${next.mult}`;
}

export function getEraForPopulation(population: number): EraDefinition {
  for (let i = ERA_DEFINITIONS.length - 1; i >= 0; i -= 1) {
    if (population >= ERA_DEFINITIONS[i].minPop) {
      return ERA_DEFINITIONS[i];
    }
  }
  return ERA_DEFINITIONS[0];
}

export function getEraProgress(population: number): {
  era: EraDefinition;
  percent: number;
  remainingPop: number;
} {
  const era = getEraForPopulation(population);
  if (era.nextThreshold === null) {
    return { era, percent: 100, remainingPop: 0 };
  }
  const span = Math.max(1, era.nextThreshold - era.minPop);
  const done = Math.max(0, population - era.minPop);
  const percent = Math.min(100, Math.round((done / span) * 100));
  return { era, percent, remainingPop: Math.max(0, era.nextThreshold - population) };
}

export function hasResearch(
  unlockedResearch: readonly ResearchNodeDefinition['id'][],
  id: ResearchNodeDefinition['id']
): boolean {
  return unlockedResearch.includes(id);
}

export function getEnergyStats(levels: BuildingLevels): {
  produced: number;
  used: number;
  deficit: boolean;
  reductionPct: number;
} {
  const produced = Math.max(0, levels.energy) * BUILDINGS.energy.energyProvided + 10;
  let used = 0;
  for (const id of BUILDING_ORDER) {
    if (levels[id] > 0) {
      used += BUILDINGS[id].energyRequired + Math.floor(Math.max(0, levels[id] - 1) * 0.45);
    }
  }
  const reductionPct = Math.min(MAX_ENERGY_COST_REDUCTION, Math.max(0, levels.energy) * 0.025);
  return { produced, used, deficit: used > produced, reductionPct };
}

export function getCostDiscountMultiplier(
  levels: BuildingLevels,
  unlockedResearch: readonly ResearchNodeDefinition['id'][]
): number {
  const energyDisc = getEnergyStats(levels).reductionPct;
  const researchDisc = hasResearch(unlockedResearch, 'cost_reduction_1') ? 0.15 : 0;
  return Math.max(0.5, 1 - energyDisc - researchDisc);
}

export function getUpgradeCost(
  buildingId: BuildingId,
  currentLevel: number,
  levels: BuildingLevels,
  unlockedResearch: readonly ResearchNodeDefinition['id'][]
): number {
  const def = BUILDINGS[buildingId];
  const discountMult = getCostDiscountMultiplier(levels, unlockedResearch);
  const raw = def.baseCost * Math.pow(def.growth, Math.max(0, currentLevel)) * discountMult;
  return Math.max(1, Math.floor(raw));
}

export function getBulkUpgradeCost(
  buildingId: BuildingId,
  currentLevel: number,
  levels: BuildingLevels,
  unlockedResearch: readonly ResearchNodeDefinition['id'][],
  budget: number,
  mode: BuyMode
): BulkCostResult {
  if (mode === 'x1') {
    const totalCost = getUpgradeCost(buildingId, currentLevel, levels, unlockedResearch);
    return { count: 1, totalCost, canAfford: budget >= totalCost };
  }

  if (mode === 'x10') {
    let totalCost = 0;
    for (let i = 0; i < 10; i += 1) {
      totalCost += getUpgradeCost(buildingId, currentLevel + i, levels, unlockedResearch);
    }
    return { count: 10, totalCost, canAfford: budget >= totalCost };
  }

  let totalCost = 0;
  let count = 0;
  while (count < MAX_BULK_BUY_COUNT) {
    const next = getUpgradeCost(buildingId, currentLevel + count, levels, unlockedResearch);
    if (totalCost + next > budget) break;
    totalCost += next;
    count += 1;
  }

  if (count === 0) {
    const singleCost = getUpgradeCost(buildingId, currentLevel, levels, unlockedResearch);
    return { count: 1, totalCost: singleCost, canAfford: false };
  }

  return { count, totalCost, canAfford: true };
}

export function getPopulation(levels: BuildingLevels, mapId?: MapId): number {
  let residentialPop = 0;
  for (let i = 1; i <= Math.max(0, levels.residential); i += 1) {
    residentialPop += 14 + Math.floor(4.2 * Math.pow(i, 1.15));
  }
  const cityHallPop = Math.max(0, levels.cityhall) * 8;
  const regionalMult = mapId === 'valley' ? 1.15 : 1;
  const multiplier = (1 + Math.max(0, levels.cityhall) * 0.04) * regionalMult;
  return Math.floor((residentialPop + cityHallPop) * multiplier);
}

export function getDefensePercent(levels: BuildingLevels): number {
  const defLevel = Math.max(0, levels.defense);
  const raw = 10 + 18 * Math.pow(defLevel, 0.85) + 3 * Math.max(0, levels.cityhall);
  return Math.min(100, Math.round(raw));
}

export function isDefenseBonusActive(defensePct: number): boolean {
  return defensePct >= DEFENSE_BONUS_THRESHOLD;
}

export function getDefenseMultiplier(defensePct: number): number {
  return isDefenseBonusActive(defensePct) ? DEFENSE_BONUS_MULTIPLIER : 1;
}

export function getUnlockedSpecialistSlots(
  level: number,
  unlockedResearch: readonly ResearchNodeDefinition['id'][]
): 0 | 1 | 2 {
  if (level <= 0) return 0;
  if (level >= 25 || hasResearch(unlockedResearch, 'extra_specialist_slot')) return 2;
  return 1;
}

export function getAssignedSpecialists(
  specialists: Record<string, OwnedSpecialist>,
  buildingId: BuildingId
): OwnedSpecialist[] {
  return Object.values(specialists)
    .filter((s) => s.assignedBuildingId === buildingId)
    .sort((a, b) => (a.slotIndex ?? 0) - (b.slotIndex ?? 0));
}

export function getBuildingSpecialistMultiplier(
  specialists: Record<string, OwnedSpecialist>,
  buildingId: BuildingId
): number {
  const assigned = getAssignedSpecialists(specialists, buildingId);
  if (assigned.length === 0) return 1;
  return assigned.reduce((acc, s) => acc * getSpecialistMultiplier(s.id, s.rank), 1);
}

export function getBuildingCycleBreakdown(params: {
  buildingId: BuildingId;
  levels: BuildingLevels;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: readonly ResearchNodeDefinition['id'][];
  boostMultiplier: 1 | 2 | 5;
  eventIncomeMultiplier?: number;
  mapId?: MapId;
}): CycleBreakdown {
  const {
    buildingId,
    levels,
    specialists,
    unlockedResearch,
    boostMultiplier,
    eventIncomeMultiplier = 1,
    mapId,
  } = params;

  const def = BUILDINGS[buildingId];
  const level = Math.max(0, levels[buildingId]);

  if (level === 0) {
    return {
      basePayout: 0,
      milestoneMult: 1,
      specialistMult: 1,
      defenseMult: 1,
      researchMult: 1,
      cityHallMult: 1,
      transportMult: 1,
      energyPenaltyMult: 1,
      adBoostMult: boostMultiplier,
      eventMult: eventIncomeMultiplier,
      totalMultiplier: 1,
      payoutPerCycle: 0,
      rpPerCycle: 0,
      effectiveCycleSec: def.baseCycleSec,
      equivalentPerSec: 0,
    };
  }

  const basePayout = def.basePayout * level * (1 + 0.08 * Math.max(0, level - 1));
  const milestoneMult = getMilestoneMultiplier(level);
  const specialistMult = getBuildingSpecialistMultiplier(specialists, buildingId);
  const defenseMult = getDefenseMultiplier(getDefensePercent(levels));

  const isTransport = buildingId === 'station' || buildingId === 'port' || buildingId === 'airport';
  const researchBoom = hasResearch(unlockedResearch, 'global_boom') ? 1.6 : 1;
  const transportTech =
    isTransport && hasResearch(unlockedResearch, 'train_express') ? 1.5 : 1;
  const researchMult = (1 + Math.max(0, levels.research) * 0.08) * researchBoom * transportTech;

  const cityHallMult =
    buildingId === 'cityhall' ? 1 : 1 + Math.max(0, levels.cityhall) * 0.08;
  const transportMult =
    buildingId === 'commercial' ? 1 + Math.max(0, levels.station) * 0.08 : 1;

  const energy = getEnergyStats(levels);
  const energyPenaltyMult = energy.deficit ? 0.78 : 1;

  // Bonus régional Multi-Maps
  const regionalIncomeMult =
    mapId === 'bay' && (buildingId === 'port' || buildingId === 'commercial')
      ? 1.5
      : mapId === 'plateau' && (buildingId === 'energy' || buildingId === 'research')
        ? 1.4
        : 1;

  const totalMultiplier =
    milestoneMult *
    specialistMult *
    defenseMult *
    researchMult *
    cityHallMult *
    transportMult *
    regionalIncomeMult *
    energyPenaltyMult *
    boostMultiplier *
    eventIncomeMultiplier;

  const payoutPerCycle = Math.max(1, Math.round(basePayout * totalMultiplier));

  const speedBonus = hasResearch(unlockedResearch, 'production_speed_1') ? 1.25 : 1;
  const effectiveCycleSec = Math.max(0.8, def.baseCycleSec / speedBonus);
  const rpPerCycle =
    buildingId === 'research'
      ? Math.max(1, Math.round((0.8 + level * 0.55) * specialistMult * (boostMultiplier > 1 ? 1.5 : 1)))
      : 0;

  return {
    basePayout,
    milestoneMult,
    specialistMult,
    defenseMult,
    researchMult,
    cityHallMult,
    transportMult,
    energyPenaltyMult,
    adBoostMult: boostMultiplier,
    eventMult: eventIncomeMultiplier,
    totalMultiplier,
    payoutPerCycle,
    rpPerCycle,
    effectiveCycleSec,
    equivalentPerSec: payoutPerCycle / effectiveCycleSec,
  };
}

export function getCityIncomeSummary(params: {
  levels: BuildingLevels;
  managersHired: BuildingBooleans;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: readonly ResearchNodeDefinition['id'][];
  boostMultiplier: 1 | 2 | 5;
  eventIncomeMultiplier?: number;
  mapId?: MapId;
}): CityIncomeSummary {
  let totalAutomatedPerSec = 0;
  let totalPotentialPerSec = 0;
  let rpPerSec = 0;

  for (const id of BUILDING_ORDER) {
    if (params.levels[id] <= 0) continue;
    const b = getBuildingCycleBreakdown({
      buildingId: id,
      levels: params.levels,
      specialists: params.specialists,
      unlockedResearch: params.unlockedResearch,
      boostMultiplier: params.boostMultiplier,
      eventIncomeMultiplier: params.eventIncomeMultiplier,
      mapId: params.mapId,
    });
    totalPotentialPerSec += b.equivalentPerSec;
    if (params.managersHired[id]) {
      totalAutomatedPerSec += b.equivalentPerSec;
      rpPerSec += b.rpPerCycle / b.effectiveCycleSec;
    }
  }

  const energy = getEnergyStats(params.levels);
  return {
    totalAutomatedPerSec,
    totalPotentialPerSec,
    rpPerSec,
    energyProduced: energy.produced,
    energyUsed: energy.used,
    energyDeficit: energy.deficit,
  };
}

export function getMaxOfflineSeconds(
  researchLevel: number,
  unlockedResearch: readonly ResearchNodeDefinition['id'][]
): number {
  const techBonus = hasResearch(unlockedResearch, 'offline_extension') ? 4 * 3600 : 0;
  return Math.min(
    HARD_MAX_OFFLINE_SEC,
    BASE_MAX_OFFLINE_SEC + Math.max(0, researchLevel) * RESEARCH_OFFLINE_BONUS_SEC + techBonus
  );
}

export function calculateOfflineReport(params: {
  levels: BuildingLevels;
  managersHired: BuildingBooleans;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: readonly ResearchNodeDefinition['id'][];
  elapsedSec: number;
}): OfflineReport | null {
  if (!Number.isFinite(params.elapsedSec) || params.elapsedSec < MIN_OFFLINE_TRIGGER_SEC) {
    return null;
  }
  const automatedCount = BUILDING_ORDER.filter(
    (id) => params.levels[id] > 0 && params.managersHired[id]
  ).length;
  if (automatedCount === 0) return null;

  const summary = getCityIncomeSummary({
    levels: params.levels,
    managersHired: params.managersHired,
    specialists: params.specialists,
    unlockedResearch: params.unlockedResearch,
    boostMultiplier: 1,
    eventIncomeMultiplier: 1,
  });

  const maxOfflineSec = getMaxOfflineSeconds(params.levels.research, params.unlockedResearch);
  const cappedSec = Math.min(Math.floor(params.elapsedSec), maxOfflineSec);
  const baseEarned = Math.max(
    10,
    Math.floor(summary.totalAutomatedPerSec * cappedSec * OFFLINE_EFFICIENCY)
  );
  const rpEarned = Math.floor(summary.rpPerSec * cappedSec * OFFLINE_EFFICIENCY);

  return {
    elapsedSec: Math.floor(params.elapsedSec),
    cappedSec,
    maxOfflineSec,
    baseEarned,
    rpEarned,
    automatedCount,
  };
}
