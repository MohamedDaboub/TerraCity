import { BUILDING_ORDER, BUILDINGS } from '../config/buildings';
import { BUILDING_MODULES } from '../config/modules';
import { getSpecialistMultiplier } from '../config/specialists';
import type {
  BuildingBooleans,
  BuildingId,
  BuildingLevels,
  BuildingModulesState,
  BulkCostResult,
  BuyMode,
  CityIncomeSummary,
  CycleBreakdown,
  EraDefinition,
  EraId,
  MapId,
  OfflineReport,
  OwnedSpecialist,
  PowerGridStats,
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
  { level: 100, mult: 4 },
  { level: 150, mult: 5 },
  { level: 200, mult: 10 },
] as const;

export const ERA_DEFINITIONS: readonly EraDefinition[] = [
  {
    id: 1,
    name: 'Avant-poste',
    shortName: 'Ère 1',
    minPop: 0,
    nextThreshold: 100,
    hubReward: 0,
    description: 'Une ville côtière naissante entre montagnes, barrage et océan.',
    unlockSummary: 'Maisons côtières, barrage actif & premières avenues',
    accentHex: '#22C55E',
    theme: {
      skyTop: '#3887D9',
      skyMid: '#7DC4F2',
      skyBottom: '#DDF2FA',
      fogColor: '#C7D9E8',
      groundColor: '#5C8244',
      groundAccent: '#4A6E38',
      groundHill: '#56645F',
      roadColor: '#363C45',
      waterColor: '#2A7C96',
      waterDeep: '#12465D',
      sunColor: '#FFF3DC',
      sunIntensity: 2.35,
      sunPosition: [70, 58, 45],
      hemiSky: '#CBE5FF',
      hemiGround: '#6C644C',
      hemiIntensity: 0.78,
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
    description: 'Immeubles haussmanniens et quartiers urbains bordent désormais les avenues.',
    unlockSummary: 'Densification urbaine, lampadaires & trafic accru',
    accentHex: '#F59E0B',
    theme: {
      skyTop: '#2E7AC9',
      skyMid: '#7EB9E8',
      skyBottom: '#FFECD1',
      fogColor: '#DCE3E6',
      groundColor: '#588244',
      groundAccent: '#466D36',
      groundHill: '#526058',
      roadColor: '#323842',
      waterColor: '#267A98',
      waterDeep: '#10405A',
      sunColor: '#FFE8BE',
      sunIntensity: 2.45,
      sunPosition: [72, 54, 48],
      hemiSky: '#D9EEFF',
      hemiGround: '#7C6E58',
      hemiIntensity: 0.8,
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
    description: 'Tours modernes, trafic dense sur le pont suspendu et essor de la ville en face.',
    unlockSummary: 'Skyline dense, avenues illuminées & ville en face',
    accentHex: '#0EA5E9',
    theme: {
      skyTop: '#2A589C',
      skyMid: '#6E99CC',
      skyBottom: '#F5C49E',
      fogColor: '#CFD4DC',
      groundColor: '#4E7A48',
      groundAccent: '#3F663C',
      groundHill: '#4A5754',
      roadColor: '#2B313B',
      waterColor: '#206E8F',
      waterDeep: '#0D3852',
      sunColor: '#FFD9AE',
      sunIntensity: 2.3,
      sunPosition: [-68, 48, 52],
      hemiSky: '#C7DCFF',
      hemiGround: '#6B6254',
      hemiIntensity: 0.78,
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
    description: 'Une métropole côtière rayonnante avec skyline monumentale des deux côtés de la baie.',
    unlockSummary: 'Gratte-ciel vitrés, illuminations & prestige maximal',
    accentHex: '#8B5CF6',
    theme: {
      skyTop: '#20458A',
      skyMid: '#5693D4',
      skyBottom: '#D3E5FA',
      fogColor: '#C2D0E3',
      groundColor: '#487A56',
      groundAccent: '#3B6849',
      groundHill: '#455459',
      roadColor: '#252B36',
      waterColor: '#1F7A9C',
      waterDeep: '#0E4261',
      sunColor: '#FFF5DD',
      sunIntensity: 2.4,
      sunPosition: [66, 62, 50],
      hemiSky: '#C9E5FF',
      hemiGround: '#5F6C65',
      hemiIntensity: 0.82,
      emissiveLevel: 1.0,
    },
  },
] as const;

export function getEraById(id: EraId): EraDefinition {
  return ERA_DEFINITIONS[id - 1];
}

/** 6 paliers visuels 3D : 0 (terrain), 1 (1-9), 2 (10-24), 3 (25-49), 4 (50-99), 5 (100+) */
export function getVisualTier(level: number): VisualTier {
  if (level <= 0) return 0;
  if (level < 10) return 1;
  if (level < 25) return 2;
  if (level < 50) return 3;
  if (level < 100) return 4;
  return 5;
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
  if (!next) return 'Méga-structure (Niv. 100+)';
  return `Niv. ${next.target} : ×${next.mult}`;
}

export function getEraForPopulation(population: number): EraDefinition {
  for (let i = ERA_DEFINITIONS.length - 1; i >= 0; i -= 1) {
    if (population >= ERA_DEFINITIONS[i].minPop) return ERA_DEFINITIONS[i];
  }
  return ERA_DEFINITIONS[0];
}

export function getEraProgress(population: number): {
  era: EraDefinition;
  percent: number;
  remainingPop: number;
} {
  const era = getEraForPopulation(population);
  if (era.nextThreshold === null) return { era, percent: 100, remainingPop: 0 };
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

/** Agrège les effets de tous les modules internes d'un bâtiment */
export function getBuildingModuleEffects(
  buildingId: BuildingId,
  modules?: BuildingModulesState
): {
  incomeMult: number;
  speedMult: number;
  mwBonus: number;
  costReductionPct: number;
  defenseBonus: number;
  popPct: number;
  rpMult: number;
  commerceSynergyPct: number;
} {
  const defs = BUILDING_MODULES[buildingId] ?? [];
  const state = modules?.[buildingId] ?? {};
  let incomePct = 0;
  let speedPct = 0;
  let mwBonus = 0;
  let costReductionPct = 0;
  let defenseBonus = 0;
  let popPct = 0;
  let rpPct = 0;
  let commerceSynergyPct = 0;

  for (const mod of defs) {
    const lv = Math.max(0, state[mod.id] ?? 0);
    if (lv === 0) continue;
    incomePct += (mod.incomePctPerLv ?? 0) * lv;
    speedPct += (mod.speedPctPerLv ?? 0) * lv;
    mwBonus += (mod.mwPerLv ?? 0) * lv;
    costReductionPct += (mod.costReductionPctPerLv ?? 0) * lv;
    defenseBonus += (mod.defensePctPerLv ?? 0) * lv;
    popPct += (mod.popPctPerLv ?? 0) * lv;
    rpPct += (mod.rpPctPerLv ?? 0) * lv;
    commerceSynergyPct += (mod.commerceSynergyPctPerLv ?? 0) * lv;
  }

  return {
    incomeMult: 1 + incomePct / 100,
    speedMult: 1 + speedPct / 100,
    mwBonus,
    costReductionPct,
    defenseBonus,
    popPct,
    rpMult: 1 + rpPct / 100,
    commerceSynergyPct,
  };
}

/** Calcule le réseau électrique global en Mégawatts (MW) */
export function getPowerGridStats(
  levels: BuildingLevels,
  modules?: BuildingModulesState
): PowerGridStats {
  let producedMw = 15; // micro-groupe de secours
  let usedMw = 0;

  for (const id of BUILDING_ORDER) {
    const lv = Math.max(0, levels[id]);
    if (lv === 0) continue;
    const def = BUILDINGS[id];
    const modFx = getBuildingModuleEffects(id, modules);

    if (def.mwProduced > 0) {
      producedMw += Math.round(def.mwProduced * (1 + (lv - 1) * 0.45) + modFx.mwBonus);
    }
    if (def.mwRequired > 0) {
      usedMw += Math.round(def.mwRequired + Math.max(0, lv - 1) * 1.35);
    }
  }

  const surplusMw = producedMw - usedMw;
  const deficit = surplusMw < 0;
  // Bonus vente de surplus électrique en $/s (max +2000 $/s scaled later)
  const surplusBonusPerSec = surplusMw > 0 ? Math.round(surplusMw * 0.85) : 0;
  const efficiencyMult = deficit ? Math.max(0.65, 1 - Math.abs(surplusMw) / Math.max(10, producedMw) * 0.35) : 1;

  return { producedMw, usedMw, surplusMw, deficit, surplusBonusPerSec, efficiencyMult };
}

export function getEnergyStats(
  levels: BuildingLevels,
  modules?: BuildingModulesState
): {
  produced: number;
  used: number;
  deficit: boolean;
  reductionPct: number;
} {
  const power = getPowerGridStats(levels, modules);
  const damFx = getBuildingModuleEffects('dam', modules);
  const energyFx = getBuildingModuleEffects('energy', modules);
  const cityFx = getBuildingModuleEffects('cityhall', modules);
  const reductionPct = Math.min(
    MAX_ENERGY_COST_REDUCTION,
    Math.max(0, levels.energy) * 0.02 +
      Math.max(0, levels.dam - 1) * 0.01 +
      (damFx.costReductionPct + energyFx.costReductionPct + cityFx.costReductionPct) / 100
  );
  return {
    produced: power.producedMw,
    used: power.usedMw,
    deficit: power.deficit,
    reductionPct,
  };
}

export function getCostDiscountMultiplier(
  levels: BuildingLevels,
  unlockedResearch: readonly ResearchNodeDefinition['id'][],
  modules?: BuildingModulesState
): number {
  const energyDisc = getEnergyStats(levels, modules).reductionPct;
  const researchDisc = hasResearch(unlockedResearch, 'cost_reduction_1') ? 0.15 : 0;
  return Math.max(0.45, 1 - energyDisc - researchDisc);
}

export function getUpgradeCost(
  buildingId: BuildingId,
  currentLevel: number,
  levels: BuildingLevels,
  unlockedResearch: readonly ResearchNodeDefinition['id'][],
  modules?: BuildingModulesState
): number {
  const def = BUILDINGS[buildingId];
  const discountMult = getCostDiscountMultiplier(levels, unlockedResearch, modules);
  const raw = def.baseCost * Math.pow(def.growth, Math.max(0, currentLevel)) * discountMult;
  return Math.max(1, Math.floor(raw));
}

export function getBulkUpgradeCost(
  buildingId: BuildingId,
  currentLevel: number,
  levels: BuildingLevels,
  unlockedResearch: readonly ResearchNodeDefinition['id'][],
  budget: number,
  mode: BuyMode,
  modules?: BuildingModulesState
): BulkCostResult {
  if (mode === 'x1') {
    const totalCost = getUpgradeCost(buildingId, currentLevel, levels, unlockedResearch, modules);
    return { count: 1, totalCost, canAfford: budget >= totalCost };
  }
  if (mode === 'x10') {
    let totalCost = 0;
    for (let i = 0; i < 10; i += 1) {
      totalCost += getUpgradeCost(buildingId, currentLevel + i, levels, unlockedResearch, modules);
    }
    return { count: 10, totalCost, canAfford: budget >= totalCost };
  }
  let totalCost = 0;
  let count = 0;
  while (count < MAX_BULK_BUY_COUNT) {
    const next = getUpgradeCost(buildingId, currentLevel + count, levels, unlockedResearch, modules);
    if (totalCost + next > budget) break;
    totalCost += next;
    count += 1;
  }
  if (count === 0) {
    return {
      count: 1,
      totalCost: getUpgradeCost(buildingId, currentLevel, levels, unlockedResearch, modules),
      canAfford: false,
    };
  }
  return { count, totalCost, canAfford: true };
}

export function getPopulation(
  levels: BuildingLevels,
  mapId?: MapId,
  modules?: BuildingModulesState
): number {
  let residentialPop = 0;
  for (let i = 1; i <= Math.max(0, levels.residential); i += 1) {
    residentialPop += 14 + Math.floor(4.2 * Math.pow(i, 1.15));
  }
  const cityHallPop = Math.max(0, levels.cityhall) * 8;
  const resMod = getBuildingModuleEffects('residential', modules).popPct;
  const hospMod = getBuildingModuleEffects('hospital', modules).popPct;
  const hospitalMult = 1 + Math.max(0, levels.hospital) * 0.06 + (resMod + hospMod) / 100;
  const regionalMult = mapId === 'valley' ? 1.15 : 1;
  const multiplier = (1 + Math.max(0, levels.cityhall) * 0.04) * hospitalMult * regionalMult;
  return Math.floor((residentialPop + cityHallPop) * multiplier);
}

export function getDefensePercent(
  levels: BuildingLevels,
  modules?: BuildingModulesState
): number {
  const defLevel = Math.max(0, levels.defense);
  const defMod = getBuildingModuleEffects('defense', modules).defenseBonus;
  const hospMod = getBuildingModuleEffects('hospital', modules).defenseBonus;
  const raw = 10 + 18 * Math.pow(defLevel, 0.85) + 3 * Math.max(0, levels.cityhall) + defMod + hospMod;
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
  modules?: BuildingModulesState;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: readonly ResearchNodeDefinition['id'][];
  boostMultiplier: 1 | 2 | 5 | 10 | 20;
  prestigeMult?: number;
  managerIncomeMult?: number;
  managerSpeedMult?: number;
  eventIncomeMultiplier?: number;
  mapId?: MapId;
}): CycleBreakdown {
  const {
    buildingId,
    levels,
    modules,
    specialists,
    unlockedResearch,
    boostMultiplier,
    prestigeMult = 1,
    managerIncomeMult = 1,
    managerSpeedMult = 1,
    eventIncomeMultiplier = 1,
    mapId,
  } = params;

  const def = BUILDINGS[buildingId];
  const level = Math.max(0, levels[buildingId]);

  if (level === 0) {
    return {
      basePayout: 0,
      milestoneMult: 1,
      moduleMult: 1,
      specialistMult: 1,
      defenseMult: 1,
      researchMult: 1,
      cityHallMult: 1,
      transportMult: 1,
      powerMult: 1,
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
  const modFx = getBuildingModuleEffects(buildingId, modules);
  const moduleMult = modFx.incomeMult;
  const specialistMult = getBuildingSpecialistMultiplier(specialists, buildingId);
  const defenseMult = getDefenseMultiplier(getDefensePercent(levels, modules));

  const isTransport = buildingId === 'station' || buildingId === 'port' || buildingId === 'airport';
  const researchBoom = hasResearch(unlockedResearch, 'global_boom') ? 1.6 : 1;
  const transportTech = isTransport && hasResearch(unlockedResearch, 'train_express') ? 1.5 : 1;
  const researchMult = (1 + Math.max(0, levels.research) * 0.08) * researchBoom * transportTech;

  const cityHallMult = buildingId === 'cityhall' ? 1 : 1 + Math.max(0, levels.cityhall) * 0.08;
  const stationSyn = getBuildingModuleEffects('station', modules).commerceSynergyPct;
  const portSyn = getBuildingModuleEffects('port', modules).commerceSynergyPct;
  const transportMult =
    buildingId === 'commercial' || buildingId === 'business'
      ? 1 + Math.max(0, levels.station) * 0.08 + (stationSyn + portSyn) / 100
      : 1;

  const power = getPowerGridStats(levels, modules);
  const powerMult = power.efficiencyMult;

  const regionalIncomeMult =
    mapId === 'bay' && (buildingId === 'port' || buildingId === 'commercial' || buildingId === 'business')
      ? 1.5
      : mapId === 'plateau' && (buildingId === 'energy' || buildingId === 'dam' || buildingId === 'research')
        ? 1.4
        : 1;

  const totalMultiplier =
    milestoneMult *
    moduleMult *
    specialistMult *
    defenseMult *
    researchMult *
    cityHallMult *
    transportMult *
    regionalIncomeMult *
    powerMult *
    prestigeMult *
    managerIncomeMult *
    boostMultiplier *
    eventIncomeMultiplier;

  const payoutPerCycle = Math.max(1, Math.round(basePayout * totalMultiplier));

  const speedTech = hasResearch(unlockedResearch, 'production_speed_1') ? 1.25 : 1;
  const effectiveCycleSec = Math.max(0.45, def.baseCycleSec / (speedTech * modFx.speedMult * managerSpeedMult));
  const rpPerCycle =
    buildingId === 'research'
      ? Math.max(1, Math.round((0.9 + level * 0.55) * modFx.rpMult * specialistMult * (boostMultiplier > 1 ? 1.5 : 1)))
      : 0;

  return {
    basePayout,
    milestoneMult,
    moduleMult,
    specialistMult,
    defenseMult,
    researchMult,
    cityHallMult,
    transportMult,
    powerMult,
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
  modules?: BuildingModulesState;
  managersHired: BuildingBooleans;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: readonly ResearchNodeDefinition['id'][];
  boostMultiplier: 1 | 2 | 5 | 10 | 20;
  prestigeMult?: number;
  eventIncomeMultiplier?: number;
  mapId?: MapId;
}): CityIncomeSummary {
  const power = getPowerGridStats(params.levels, params.modules);
  const pMult = params.prestigeMult ?? 1;
  let totalAutomatedPerSec = power.surplusBonusPerSec * params.boostMultiplier * pMult;
  let totalPotentialPerSec = power.surplusBonusPerSec * params.boostMultiplier * pMult;
  let rpPerSec = 0;

  for (const id of BUILDING_ORDER) {
    if (params.levels[id] <= 0) continue;
    const b = getBuildingCycleBreakdown({
      buildingId: id,
      levels: params.levels,
      modules: params.modules,
      specialists: params.specialists,
      unlockedResearch: params.unlockedResearch,
      boostMultiplier: params.boostMultiplier,
      prestigeMult: pMult,
      eventIncomeMultiplier: params.eventIncomeMultiplier,
      mapId: params.mapId,
    });
    totalPotentialPerSec += b.equivalentPerSec;
    if (params.managersHired[id]) {
      totalAutomatedPerSec += b.equivalentPerSec;
      rpPerSec += b.rpPerCycle / b.effectiveCycleSec;
    }
  }

  return {
    totalAutomatedPerSec,
    totalPotentialPerSec,
    rpPerSec,
    energyProduced: power.producedMw,
    energyUsed: power.usedMw,
    energyDeficit: power.deficit,
    power,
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
  modules?: BuildingModulesState;
  managersHired: BuildingBooleans;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: readonly ResearchNodeDefinition['id'][];
  elapsedSec: number;
}): OfflineReport | null {
  if (!Number.isFinite(params.elapsedSec) || params.elapsedSec < MIN_OFFLINE_TRIGGER_SEC) return null;
  const automatedCount = BUILDING_ORDER.filter(
    (id) => params.levels[id] > 0 && params.managersHired[id]
  ).length;
  if (automatedCount === 0) return null;

  const summary = getCityIncomeSummary({
    levels: params.levels,
    modules: params.modules,
    managersHired: params.managersHired,
    specialists: params.specialists,
    unlockedResearch: params.unlockedResearch,
    boostMultiplier: 1,
    eventIncomeMultiplier: 1,
  });

  const maxOfflineSec = getMaxOfflineSeconds(params.levels.research, params.unlockedResearch);
  const cappedSec = Math.min(Math.floor(params.elapsedSec), maxOfflineSec);
  const baseEarned = Math.max(10, Math.floor(summary.totalAutomatedPerSec * cappedSec * OFFLINE_EFFICIENCY));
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
