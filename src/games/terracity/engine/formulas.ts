import { BUILDINGS } from '../config/buildings';
import type {
  BuildingId,
  BuildingLevels,
  BulkCostResult,
  BuyMode,
  EraDefinition,
  EraId,
  IncomeBreakdown,
  OfflineReport,
  VisualTier,
} from '../types';

export const DEFENSE_BONUS_THRESHOLD = 80;
export const DEFENSE_BONUS_MULTIPLIER = 1.5;
export const DEFENSE_EVENT_SHIELD_THRESHOLD = 60;
export const MAX_ENERGY_COST_REDUCTION = 0.35;
export const AD_BOOST_DURATION_SEC = 120;
export const BASE_MAX_OFFLINE_SEC = 2 * 3600;
export const RESEARCH_OFFLINE_BONUS_SEC = 30 * 60;
export const HARD_MAX_OFFLINE_SEC = 12 * 3600;
export const MIN_OFFLINE_TRIGGER_SEC = 30;
export const OFFLINE_EFFICIENCY = 0.6;
export const MAX_BULK_BUY_COUNT = 100;

export const ERA_DEFINITIONS: readonly EraDefinition[] = [
  {
    id: 1,
    name: 'Avant-poste',
    shortName: 'Ère 1',
    minPop: 0,
    nextThreshold: 100,
    hubReward: 0,
    description: 'Un plateau verdoyant traversé par des chemins en terre. Tout reste à bâtir.',
    unlockSummary: 'Départ — Ambiance rurale naturelle',
    accentHex: '#22C55E',
    theme: {
      skyTop: '#56A3D9',
      skyBottom: '#CBEAF7',
      fogColor: '#C9E7F4',
      groundColor: '#76B852',
      groundAccent: '#5E9D41',
      roadColor: '#BFA07A',
      ambientIntensity: 0.72,
      sunColor: '#FFF5DC',
      sunIntensity: 1.55,
      sunPosition: [11, 16, 9],
      waterColor: '#3BAAD9',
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
    description: 'Des routes pavées relient les quartiers tandis que parcs et fontaines fleurissent.',
    unlockSummary: 'Routes pavées, parcs arborés & ciel doré',
    accentHex: '#F59E0B',
    theme: {
      skyTop: '#3E87C9',
      skyBottom: '#FFE6C2',
      fogColor: '#F3DFC4',
      groundColor: '#67B34B',
      groundAccent: '#4C9136',
      roadColor: '#9E9A90',
      ambientIntensity: 0.74,
      sunColor: '#FFE5B4',
      sunIntensity: 1.72,
      sunPosition: [13, 14, 10],
      waterColor: '#2E9FD4',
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
    description:
      'Des avenues asphaltées s’illuminent au crépuscule avec circulation et tours élancées.',
    unlockSummary: 'Avenues asphaltées, lampadaires & trafic',
    accentHex: '#0EA5E9',
    theme: {
      skyTop: '#243F6B',
      skyBottom: '#E09A7B',
      fogColor: '#B38982',
      groundColor: '#4E8C54',
      groundAccent: '#3C7041',
      roadColor: '#3C4654',
      ambientIntensity: 0.62,
      sunColor: '#FFD1A1',
      sunIntensity: 1.45,
      sunPosition: [-11, 10, 11],
      waterColor: '#226FA3',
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
    description:
      'Une métropole monumentale rayonnante, protégée par son arche lumineuse et ses monuments.',
    unlockSummary: 'Monument central, arche lumineuse & prestige',
    accentHex: '#8B5CF6',
    theme: {
      skyTop: '#16284F',
      skyBottom: '#5D8ED6',
      fogColor: '#4C76B8',
      groundColor: '#46966C',
      groundAccent: '#357756',
      roadColor: '#2B3547',
      ambientIntensity: 0.72,
      sunColor: '#E0F2FE',
      sunIntensity: 1.65,
      sunPosition: [10, 16, 12],
      waterColor: '#1E88C9',
      emissiveLevel: 1.0,
    },
  },
] as const;

export function getEraById(id: EraId): EraDefinition {
  return ERA_DEFINITIONS[id - 1];
}

export function getVisualTier(level: number): VisualTier {
  if (level <= 0) return 0;
  if (level <= 4) return 1;
  if (level <= 9) return 2;
  return 3;
}

export function getNextTierLabel(level: number): string | null {
  if (level <= 0) return 'Construction Niv. 1';
  if (level < 5) return 'Palier visuel Niv. 5';
  if (level < 10) return 'Palier monumental Niv. 10';
  return null;
}

export function getNextTierTarget(level: number): number | null {
  if (level <= 0) return 1;
  if (level < 5) return 5;
  if (level < 10) return 10;
  return null;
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

export function getEnergyCostReduction(energyLevel: number): number {
  return Math.min(MAX_ENERGY_COST_REDUCTION, Math.max(0, energyLevel) * 0.03);
}

export function getUpgradeCost(
  buildingId: BuildingId,
  currentLevel: number,
  energyLevel: number
): number {
  const def = BUILDINGS[buildingId];
  const discountMult = 1 - getEnergyCostReduction(energyLevel);
  const raw = def.baseCost * Math.pow(def.growth, Math.max(0, currentLevel)) * discountMult;
  return Math.max(1, Math.floor(raw));
}

export function getBulkUpgradeCost(
  buildingId: BuildingId,
  currentLevel: number,
  energyLevel: number,
  budget: number,
  mode: BuyMode
): BulkCostResult {
  if (mode === 'x1') {
    const totalCost = getUpgradeCost(buildingId, currentLevel, energyLevel);
    return { count: 1, totalCost, canAfford: budget >= totalCost };
  }

  if (mode === 'x5') {
    let totalCost = 0;
    for (let i = 0; i < 5; i += 1) {
      totalCost += getUpgradeCost(buildingId, currentLevel + i, energyLevel);
    }
    return { count: 5, totalCost, canAfford: budget >= totalCost };
  }

  // Mode 'max' : achète le maximum possible avec le budget actuel (au moins 1 affiché si trop cher)
  let totalCost = 0;
  let count = 0;
  while (count < MAX_BULK_BUY_COUNT) {
    const next = getUpgradeCost(buildingId, currentLevel + count, energyLevel);
    if (totalCost + next > budget) break;
    totalCost += next;
    count += 1;
  }

  if (count === 0) {
    const singleCost = getUpgradeCost(buildingId, currentLevel, energyLevel);
    return { count: 1, totalCost: singleCost, canAfford: false };
  }

  return { count, totalCost, canAfford: true };
}

export function getPopulation(levels: BuildingLevels): number {
  let residentialPop = 0;
  for (let i = 1; i <= Math.max(0, levels.residential); i += 1) {
    residentialPop += 14 + Math.floor(4.5 * Math.pow(i, 1.18));
  }
  const cityHallPop = Math.max(0, levels.cityhall) * 6;
  const multiplier = 1 + Math.max(0, levels.cityhall) * 0.04;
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

export function getIncomeBreakdown(
  levels: BuildingLevels,
  isAdBoostActive: boolean,
  eventIncomeMultiplier = 1
): IncomeBreakdown {
  const pop = getPopulation(levels);
  const defensePct = getDefensePercent(levels);
  const comLevel = Math.max(0, levels.commercial);
  const commercialBase = comLevel * 4.2 * (1 + 0.14 * Math.max(0, comLevel - 1));
  const cityHallBase = Math.max(0, levels.cityhall) * 1.8;
  const populationBase = pop * 0.12;
  const rawBase = commercialBase + cityHallBase + populationBase;

  const energyMult = 1 + Math.max(0, levels.energy) * 0.08;
  const researchMult = 1 + Math.max(0, levels.research) * 0.14;
  const cityHallMult = 1 + Math.max(0, levels.cityhall) * 0.07;
  const defenseMult = getDefenseMultiplier(defensePct);
  const adBoostMult = isAdBoostActive ? 2 : 1;

  const passiveNoBoostPerSec =
    rawBase * energyMult * researchMult * cityHallMult * defenseMult;
  const totalPerSec = passiveNoBoostPerSec * adBoostMult * eventIncomeMultiplier;

  return {
    commercialBase,
    cityHallBase,
    populationBase,
    rawBase,
    energyMult,
    researchMult,
    cityHallMult,
    defenseMult,
    adBoostMult,
    eventMult: eventIncomeMultiplier,
    totalPerSec,
    passiveNoBoostPerSec,
  };
}

export function getIncomePerSecond(
  levels: BuildingLevels,
  isAdBoostActive: boolean,
  eventIncomeMultiplier = 1
): number {
  return getIncomeBreakdown(levels, isAdBoostActive, eventIncomeMultiplier).totalPerSec;
}

export function getTapIncome(
  levels: BuildingLevels,
  buildingId: BuildingId,
  isAdBoostActive: boolean,
  eventIncomeMultiplier = 1
): number {
  const incomePerSec = getIncomePerSecond(levels, isAdBoostActive, eventIncomeMultiplier);
  const buildingLevel = Math.max(0, levels[buildingId]);
  return Math.max(2, Math.round(incomePerSec * 0.65 + 2 + buildingLevel * 1.2));
}

export function getMaxOfflineSeconds(researchLevel: number): number {
  return Math.min(
    HARD_MAX_OFFLINE_SEC,
    BASE_MAX_OFFLINE_SEC + Math.max(0, researchLevel) * RESEARCH_OFFLINE_BONUS_SEC
  );
}

export function calculateOfflineReport(
  levels: BuildingLevels,
  elapsedSec: number
): OfflineReport | null {
  if (!Number.isFinite(elapsedSec) || elapsedSec < MIN_OFFLINE_TRIGGER_SEC) {
    return null;
  }
  const maxOfflineSec = getMaxOfflineSeconds(levels.research);
  const cappedSec = Math.min(Math.floor(elapsedSec), maxOfflineSec);
  const passiveRate = getIncomeBreakdown(levels, false, 1).passiveNoBoostPerSec;
  const baseEarned = Math.max(5, Math.floor(passiveRate * cappedSec * OFFLINE_EFFICIENCY));

  return {
    elapsedSec: Math.floor(elapsedSec),
    cappedSec,
    maxOfflineSec,
    baseEarned,
  };
}
