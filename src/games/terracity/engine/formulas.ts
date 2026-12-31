import { tr } from '@/i18n';
import { OFFLINE_LIMIT_SEC } from '@core/security/antiCheat';
import { MANAGERS } from '../config/managers';
import type { ManagerPowerRuntime, BoostMultiplierValue } from '../types';
import { BUILDING_ORDER, BUILDINGS } from '../config/buildings';
import { BUILDING_MODULES } from '../config/modules';
import { getSpecialistMultiplier, specialistIncomeBonus } from '../config/specialists';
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
export const HUB_EPIC_CHEST_COST = 35;
export const MIN_OFFLINE_TRIGGER_SEC = 30;
export const OFFLINE_EFFICIENCY = 0.65;
export const MAX_BULK_BUY_COUNT = 100;

export const EVOLUTIONS: readonly number[] = [1, 100, 500, 1500, 3000, 5000];
const stages = EVOLUTIONS.slice(1).flatMap((end, i) => {
  const start = i === 0 ? 0 : EVOLUTIONS[i];
  return Array.from({ length: 5 }, (_, k) => start + ((end - start) * (k + 1)) / 5);
});
export function phaseAt(level: number) {
  return level >= 5000 ? 5 : stages.filter((n) => level >= n).length % 5;
}
// Five steps in each architectural era. Preserve historical income milestones.
const EVOLUTION_BONUSES = stages
  .filter((level) => level !== 100)
  .map((level) => ({ level, mult: EVOLUTIONS.includes(level) ? 2 : 1.1 }));
export const LEVEL_MILESTONES: readonly { level: number; mult: number }[] = [
  { level: 10, mult: 2 },
  { level: 25, mult: 2 },
  { level: 50, mult: 3 },
  { level: 100, mult: 4 },
  { level: 150, mult: 5 },
  { level: 200, mult: 10 },
  ...EVOLUTION_BONUSES,
].sort((a, b) => a.level - b.level);

export const ERA_DEFINITIONS: readonly EraDefinition[] = [
  {
    id: 1,
    name: tr('Avant-poste'),
    shortName: tr('Ère 1'),
    minPop: 0,
    nextThreshold: 100,
    hubReward: 0,
    description: tr('Une ville côtière naissante entre montagnes, barrage et océan.'),
    unlockSummary: tr('Maisons côtières, gorge fluviale & premières avenues'),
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
    name: tr('Cité en essor'),
    shortName: tr('Ère 2'),
    minPop: 100,
    nextThreshold: 500,
    hubReward: 50,
    description: tr('Immeubles haussmanniens et quartiers urbains bordent désormais les avenues.'),
    unlockSummary: tr('Densification urbaine, lampadaires & trafic accru'),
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
    name: tr('Métropole'),
    shortName: tr('Ère 3'),
    minPop: 500,
    nextThreshold: 2500,
    hubReward: 120,
    description: tr('Tours modernes, trafic dense sur le pont suspendu et essor de la ville en face.'),
    unlockSummary: tr('Skyline dense, avenues illuminées & ville en face'),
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
    name: tr('Capitale Stratégique'),
    shortName: tr('Ère 4'),
    minPop: 2500,
    nextThreshold: null,
    hubReward: 300,
    description: tr('Une métropole côtière rayonnante avec skyline monumentale des deux côtés de la baie.'),
    unlockSummary: tr('Gratte-ciel vitrés, illuminations & prestige maximal'),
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

export function getVisualTier(level: number): VisualTier {
  return EVOLUTIONS.filter((n) => level >= n).length as VisualTier;
}
export function evolutionLabel(level: number) {
  const tier = getVisualTier(level);
  return tier < 6
    ? tr('Évolution {}/6 · Prochaine au niv. {}', tier, EVOLUTIONS[tier])
    : tr('Évolution 6/6 · Métropole');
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
  if (level <= 0) return tr('Construire (Niv. 1)');
  const next = getNextMilestone(level);
  if (!next) return tr('Évolution 6/6 · Métropole');
  return tr('Niv. {} : ×{}', next.target, next.mult);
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
  id: ResearchNodeDefinition['id'],
): boolean {
  return unlockedResearch.includes(id);
}

/** Agrège les effets de tous les modules internes d'un bâtiment */
export function getBuildingModuleEffects(
  buildingId: BuildingId,
  modules?: BuildingModulesState,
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

export function getBuildingMW(
  id: BuildingId,
  level: number,
  modules?: BuildingModulesState,
  powers?: Powers,
  now = Date.now(),
) {
  if (level <= 0) return 0;
  const def = BUILDINGS[id];
  if (!def.mwProduced) return -Math.round(def.mwRequired + (level - 1) * 1.35);
  const bonus = getBuildingModuleEffects(id, modules).mwBonus;
  const multiplier =
    powers && powers[id].activeUntil > now ? 1 + (MANAGERS[id].power.mwBonusPct ?? 0) / 100 : 1;
  return Math.round((def.mwProduced * (1 + (level - 1) * 0.45) + bonus) * multiplier);
}

/** Calcule le réseau électrique global en Mégawatts (MW) */
export function getPowerGridStats(
  levels: BuildingLevels,
  modules?: BuildingModulesState,
  powers?: Powers,
  now = Date.now(),
): PowerGridStats {
  let producedMw = 15; // micro-groupe de secours
  let usedMw = 0;

  for (const id of BUILDING_ORDER) {
    const mw = getBuildingMW(id, levels[id], modules, powers, now);
    if (mw > 0) producedMw += mw;
    else usedMw -= mw;
  }

  const surplusMw = producedMw - usedMw;
  const deficit = surplusMw < 0;
  // Le groupe de secours ne produit aucun revenu commercial.
  const surplusBonusPerSec = Math.round(Math.max(0, surplusMw - 15) * 0.85);
  const efficiencyMult = deficit ? 0.5 : 1;

  return { producedMw, usedMw, surplusMw, deficit, surplusBonusPerSec, efficiencyMult };
}

export function getEnergyStats(
  levels: BuildingLevels,
  modules?: BuildingModulesState,
  powers?: Powers,
): {
  produced: number;
  used: number;
  deficit: boolean;
  reductionPct: number;
} {
  const power = getPowerGridStats(levels, modules, powers);
  const damFx = getBuildingModuleEffects('dam', modules);
  const energyFx = getBuildingModuleEffects('energy', modules);
  const cityFx = getBuildingModuleEffects('cityhall', modules);
  const reductionPct = Math.min(
    MAX_ENERGY_COST_REDUCTION,
    Math.max(0, levels.energy) * 0.02 +
      Math.max(0, levels.dam - 1) * 0.01 +
      (damFx.costReductionPct + energyFx.costReductionPct + cityFx.costReductionPct) / 100,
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
  modules?: BuildingModulesState,
): number {
  const energyDisc = getEnergyStats(levels, modules).reductionPct;
  const researchDisc = hasResearch(unlockedResearch, 'cost_reduction_1') ? 0.15 : 0;
  return Math.max(0.45, 1 - energyDisc - researchDisc - Math.min(0.12, levels.culture * 0.004));
}

// Individually tuned curves: premium at level 2, then long-term growth past 80.
const progression: Record<BuildingId, [number, number]> = {
  residential: [0, 3.8],
  commercial: [0.02, 3.84],
  defense: [0.04, 3.88],
  culture: [0.06, 3.91],
  dam: [0.08, 3.95],
  stadium: [0.1, 3.98],
  station: [0.12, 4.01],
  port: [0.14, 4.04],
  park: [0.16, 4.08],
  business: [0.18, 4.11],
  hospital: [0.2, 4.14],
  resort: [0.22, 4.17],
  energy: [0.24, 4.2],
  research: [0.26, 4.23],
  airport: [0.28, 4.26],
  cityhall: [1, 4.6],
};
export function getUpgradeCost(
  buildingId: BuildingId,
  currentLevel: number,
  levels: BuildingLevels,
  unlockedResearch: readonly ResearchNodeDefinition['id'][],
  modules?: BuildingModulesState,
): number {
  const def = BUILDINGS[buildingId];
  if (currentLevel === 0) return def.baseCost;
  const discountMult = getCostDiscountMultiplier(levels, unlockedResearch, modules);
  const n = Math.max(1, currentLevel);
  const [premium, exponent] = progression[buildingId];
  const ramp = Math.min(n, 80);
  const raw =
    buildingId === 'cityhall'
      ? def.baseCost * (1 + premium + discountMult * (n - 1) * (1 + (n - 1) / 5) ** (exponent - 1))
      : def.baseCost *
        (1 +
          discountMult *
            ((1 + premium) *
              def.growth ** ramp *
              (1 + Math.max(0, ramp - 5) * 0.012) *
              Math.max(1, n / 80) ** exponent -
              1));
  // Gradual surcharge after level 100, capped at 20% from level 5000.
  const lateCost = 1 + 0.2 * Math.min(1, Math.max(0, (n - 100) / 4900));
  return Math.max(1, Math.floor(raw * lateCost));
}

type Powers = Record<BuildingId, ManagerPowerRuntime>;

export function getBulkUpgradeCost(
  buildingId: BuildingId,
  currentLevel: number,
  levels: BuildingLevels,
  unlockedResearch: readonly ResearchNodeDefinition['id'][],
  budget: number,
  mode: BuyMode,
  modules?: BuildingModulesState,
  powers?: Powers,
  now = Date.now(),
): BulkCostResult {
  const discount = BUILDING_ORDER.reduce(
    (pct, id) =>
      pct + (powers && powers[id].activeUntil > now ? (MANAGERS[id].power.costDiscountPct ?? 0) : 0),
    0,
  );
  const factor = 1 - Math.min(45, discount) / 100;
  const limit = mode === 'x1' ? 1 : mode === 'x10' ? 10 : MAX_BULK_BUY_COUNT;
  let totalCost = 0;
  let count = 0;
  // Le même devis sert au bouton, au mode Max et au débit. Le foncier a un prix fixe.
  while (count < limit) {
    const level = currentLevel + count;
    const cost = getUpgradeCost(
      buildingId,
      level,
      { ...levels, [buildingId]: level },
      unlockedResearch,
      modules,
    );
    const fixed = level === 0 ? cost : BUILDINGS[buildingId].baseCost * (buildingId === 'cityhall' ? 2 : 1);
    const next = totalCost + (factor === 1 ? cost : fixed + Math.round((cost - fixed) * factor));
    if (mode === 'max' && next > budget && count > 0) break;
    totalCost = next;
    count++;
  }
  return { count, totalCost, canAfford: budget >= totalCost };
}

export function managerEffects(id: BuildingId, powers?: Powers, now = Date.now()) {
  const power = powers && powers[id].activeUntil > now ? MANAGERS[id].power : undefined;
  return {
    managerIncomeMult: power?.incomeMult ?? 1,
    managerSpeedMult: power?.speedMult ?? 1,
    surplusMult: power?.surplusMult ?? 1,
  };
}

// Cache exact increments for ordinary play and avoid an unbounded loop on imported levels.
const populationTotals = [0];
function populationAt(level: number) {
  const n = Math.max(0, Math.floor(level)),
    limit = Math.min(n, 20000);
  for (let i = populationTotals.length; i <= limit; i++) {
    populationTotals.push(populationTotals[i - 1] + 14 + Math.floor(4.2 * i ** 1.15));
  }
  return (
    populationTotals[limit] +
    Math.floor(13.5 * (n - limit) + (4.2 / 2.15) * ((n + 0.5) ** 2.15 - (limit + 0.5) ** 2.15))
  );
}
export function getPopulation(levels: BuildingLevels, mapId?: MapId, modules?: BuildingModulesState): number {
  const residentialPop = populationAt(levels.residential);
  const cityHallPop = Math.max(0, levels.cityhall) * 8;
  const resMod = getBuildingModuleEffects('residential', modules).popPct;
  const hospMod = getBuildingModuleEffects('hospital', modules).popPct;
  const hospitalMult = 1 + Math.max(0, levels.hospital) * 0.06 + (resMod + hospMod) / 100;
  const regionalMult = mapId === 'valley' ? 1.15 : 1;
  const attraction =
    1 +
    Math.min(0.4, levels.stadium * 0.012) +
    Math.min(0.2, levels.culture * 0.005) +
    (getBuildingModuleEffects('stadium', modules).popPct +
      getBuildingModuleEffects('culture', modules).popPct) /
      100;
  const multiplier = attraction * (1 + Math.max(0, levels.cityhall) * 0.04) * hospitalMult * regionalMult;
  return Math.floor((residentialPop + cityHallPop) * multiplier);
}

export function getDefensePercent(levels: BuildingLevels, modules?: BuildingModulesState): number {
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
  unlockedResearch: readonly ResearchNodeDefinition['id'][],
): 0 | 1 | 2 {
  if (level <= 0) return 0;
  if (level >= 25 || hasResearch(unlockedResearch, 'extra_specialist_slot')) return 2;
  return 1;
}

export function getAssignedSpecialists(
  specialists: Record<string, OwnedSpecialist>,
  buildingId: BuildingId,
): OwnedSpecialist[] {
  return Object.values(specialists)
    .filter((s) => s.assignedBuildingId === buildingId)
    .sort((a, b) => (a.slotIndex ?? 0) - (b.slotIndex ?? 0));
}

export function getBuildingSpecialistMultiplier(
  specialists: Record<string, OwnedSpecialist>,
  buildingId: BuildingId,
): number {
  const assigned = getAssignedSpecialists(specialists, buildingId);
  if (assigned.length === 0) return 1;
  return assigned.reduce((acc, s) => acc * getSpecialistMultiplier(s.id, s.rank), 1);
}

// Soften the three stacking city-wide bonuses past the first ten levels.
function cityBonus(level: number) {
  return 0.08 * Math.min(level, 10) + 0.8 * Math.log1p(Math.max(0, level - 10) / 10);
}
export function getBuildingCycleBreakdown(params: {
  buildingId: BuildingId;
  levels: BuildingLevels;
  modules?: BuildingModulesState;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: readonly ResearchNodeDefinition['id'][];
  boostMultiplier: 1 | 2 | 5 | 10 | 20;
  prestigeMult?: number;
  managerPowers?: Powers;
  now?: number;
  power?: PowerGridStats;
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
  const researchMult = (1 + cityBonus(levels.research)) * researchBoom * transportTech;

  const cityHallMult = buildingId === 'cityhall' ? 1 : 1 + cityBonus(levels.cityhall);
  const stationSyn = getBuildingModuleEffects('station', modules).commerceSynergyPct;
  const portSyn = getBuildingModuleEffects('port', modules).commerceSynergyPct;
  const transportMult =
    buildingId === 'commercial' || buildingId === 'business'
      ? 1 + cityBonus(levels.station) + (stationSyn + portSyn) / 100
      : 1;

  const power = params.power ?? getPowerGridStats(levels, modules, params.managerPowers, params.now);
  const powerMult = power.efficiencyMult;

  const regionalIncomeMult =
    mapId === 'bay' && (buildingId === 'port' || buildingId === 'commercial' || buildingId === 'business')
      ? 1.5
      : mapId === 'plateau' && (buildingId === 'energy' || buildingId === 'dam' || buildingId === 'research')
        ? 1.4
        : 1;

  const tourism = (n: number) => Math.min(0.5, n * 0.025);
  const visitors =
    buildingId === 'resort'
      ? 1 + tourism(levels.park) + tourism(levels.airport) + tourism(levels.port) / 2
      : buildingId === 'commercial' || buildingId === 'airport'
        ? 1 + tourism(levels.park)
        : buildingId === 'park'
          ? 1 + tourism(levels.business) / 2 + tourism(levels.port) / 2
          : 1;
  const teamBonus = prestigeMult + specialistIncomeBonus(specialistMult);
  const totalMultiplier =
    visitors *
    milestoneMult *
    moduleMult *
    teamBonus *
    defenseMult *
    researchMult *
    cityHallMult *
    transportMult *
    regionalIncomeMult *
    powerMult *
    managerIncomeMult *
    boostMultiplier *
    eventIncomeMultiplier;

  const payoutPerCycle = Math.max(1, Math.round((basePayout * totalMultiplier) / powerMult)) * powerMult;

  const speedTech = hasResearch(unlockedResearch, 'production_speed_1') ? 1.25 : 1;
  const effectiveCycleSec = Math.max(
    0.45,
    def.baseCycleSec / (speedTech * modFx.speedMult * managerSpeedMult),
  );
  const rpPerCycle =
    buildingId === 'research'
      ? Math.max(
          1,
          Math.round((0.9 + level * 0.55) * modFx.rpMult * specialistMult * (boostMultiplier > 1 ? 1.5 : 1)),
        ) * powerMult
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
  managerPowers?: Powers;
  now?: number;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: readonly ResearchNodeDefinition['id'][];
  boostMultiplier: 1 | 2 | 5 | 10 | 20;
  prestigeMult?: number;
  eventIncomeMultiplier?: number;
  mapId?: MapId;
}): CityIncomeSummary {
  const power = getPowerGridStats(params.levels, params.modules, params.managerPowers, params.now);
  const pMult = params.prestigeMult ?? 1;
  let totalAutomatedPerSec =
    power.surplusBonusPerSec *
    params.boostMultiplier *
    pMult *
    managerEffects('dam', params.managerPowers, params.now).surplusMult;
  let totalPotentialPerSec = totalAutomatedPerSec;
  let rpPerSec = 0;

  for (const id of BUILDING_ORDER) {
    if (params.levels[id] <= 0) continue;
    const b = getBuildingCycleBreakdown({
      buildingId: id,
      power,
      ...managerEffects(id, params.managerPowers, params.now),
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

export function calculateOfflineReport(params: {
  levels: BuildingLevels;
  modules?: BuildingModulesState;
  managersHired: BuildingBooleans;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: readonly ResearchNodeDefinition['id'][];
  elapsedSec: number;
  mapId?: MapId;
  prestigeMult?: number;
  perks?: readonly string[];
  boostMultiplier?: BoostMultiplierValue;
  boostRemainingSec?: number;
  managerPowers?: Powers;
  startMs?: number;
}): OfflineReport | null {
  if (!Number.isFinite(params.elapsedSec) || params.elapsedSec < MIN_OFFLINE_TRIGGER_SEC) return null;
  const automatedCount = BUILDING_ORDER.filter(
    (id) => params.levels[id] > 0 && params.managersHired[id],
  ).length;
  if (automatedCount === 0) return null;

  const maxOfflineSec = OFFLINE_LIMIT_SEC;
  const cappedSec = Math.min(Math.floor(params.elapsedSec), maxOfflineSec);
  const efficiency =
    OFFLINE_EFFICIENCY +
    (hasResearch(params.unlockedResearch, 'offline_extension') ? 0.15 : 0) +
    (params.perks?.includes('offline_6h') ? 0.2 : 0);

  // Intégrer chaque intervalle à son taux réel, sans prolonger les pouvoirs expirés.
  const start = params.startMs ?? Date.now() - params.elapsedSec * 1000;
  const boostEnd = params.boostRemainingSec ?? 0;
  const ends = [
    boostEnd,
    ...Object.values(params.managerPowers ?? {}).map((p) => (p.activeUntil - start) / 1000),
  ]
    .filter((t) => t > 0 && t < cappedSec)
    .sort((a, b) => a - b);
  let cash = 0,
    rp = 0,
    from = 0;
  for (const to of [...ends, cappedSec]) {
    const summary = getCityIncomeSummary({
      ...params,
      now: start + from * 1000,
      boostMultiplier: from < boostEnd ? (params.boostMultiplier ?? 1) : 1,
    });
    cash += summary.totalAutomatedPerSec * (to - from);
    rp += summary.rpPerSec * (to - from);
    from = to;
  }
  const baseEarned = Math.floor(cash * efficiency);
  const rpEarned = Math.floor(rp * efficiency);

  return {
    elapsedSec: Math.floor(params.elapsedSec),
    cappedSec,
    maxOfflineSec,
    baseEarned,
    rpEarned,
    automatedCount,
  };
}
