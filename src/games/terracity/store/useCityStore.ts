import { create } from 'zustand';
import {
  adManager,
  evaluateSafeOfflineSeconds,
  getCooldownRemainingSec,
  isCooldownReady,
  readSignedStorage,
  useWalletStore,
  writeSignedStorage,
} from '@core/index';
import {
  BUILDING_ORDER,
  INITIAL_BUILDING_LEVELS,
  INITIAL_CYCLE_STATES,
  INITIAL_MODULES_STATE,
} from '../config/buildings';
import { MANAGERS } from '../config/managers';
import {
  BOOSTER_TOKENS,
  DAILY_REWARDS,
  MISSIONS,
} from '../config/missions';
import { BUILDING_MODULES, getModuleUpgradeCost } from '../config/modules';
import {
  calculateClaimableShares,
  getPrestigeMultiplier,
  PRESTIGE_UPGRADES,
} from '../config/prestige';
import { RESEARCH_BY_ID } from '../config/research';
import {
  getCashRecruitCost,
  getCopiesForNextRank,
  rollSpecialist,
} from '../config/specialists';
import { generateRandomCityEvent } from '../engine/events';
import { formatMoney } from '../engine/format';
import {
  calculateOfflineReport,
  getBuildingCycleBreakdown,
  getBulkUpgradeCost,
  getCityIncomeSummary,
  getDefensePercent,
  getEraById,
  getEraForPopulation,
  getMaxOfflineSeconds,
  getPopulation,
  getUnlockedSpecialistSlots,
  HUB_EPIC_CHEST_COST,
} from '../engine/formulas';
import { getMapDefinition, MAPS_REGISTRY, type MapId } from '../maps/mapsRegistry';
import type {
  BoosterTokenId,
  BoostMultiplierValue,
  BuildingBooleans,
  BuildingCategory,
  BuildingCycleState,
  BuildingId,
  BuildingLevels,
  BuildingModulesState,
  BuyMode,
  ChestRevealResult,
  CityEvent,
  CitySaveData,
  EraCelebration,
  EraId,
  FloatingGain,
  ManagerPowerRuntime,
  MapProgressSnapshot,
  NavTab,
  OfflineReport,
  OwnedSpecialist,
  ResearchNodeDefinition,
  SpecialistRarity,
  VipOffer,
} from '../types';

export const TERRACITY_SAVE_KEY = 'terracite_game_terracity_v5';
export const TERRACITY_BACKUP_KEY = 'terracite_game_terracity_v5_backup';
const SAVE_VERSION = 5;
const INITIAL_BUDGET = 60;
const AUTO_SAVE_INTERVAL_SEC = 5;

export const AD_GLOBAL_BOOST_ADD_SEC = 2 * 3600; // +2 heures par pub
export const AD_GLOBAL_BOOST_MAX_SEC = 12 * 3600; // cumulable jusqu'à 12 h max
export const AD_CHEST_COOLDOWN_MS = 30 * 60 * 1000; // 30 min anti-spam
export const SUPREME_CHEST_HUB_COST = 90;
export const TIME_WARP_AD_SEC = 30 * 60;

const INITIAL_MANAGERS: BuildingBooleans = {
  residential: false,
  commercial: false,
  business: false,
  defense: false,
  dam: false,
  energy: false,
  station: false,
  airport: false,
  port: false,
  hospital: false,
  research: false,
  cityhall: false,
};

const INITIAL_BOOSTER_INVENTORY: Record<BoosterTokenId, number> = {
  x2_1h: 0,
  x5_30m: 0,
  x10_15m: 0,
  x20_5m: 0,
};

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function nextEventDelay(): number {
  return 52 + Math.random() * 28;
}

function nextVipDelay(): number {
  return 180 + Math.random() * 60; // toutes les 3 à 4 min de jeu actif
}

function makeGainId(): string {
  return `g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function cloneInitialCycles(): Record<BuildingId, BuildingCycleState> {
  const out = {} as Record<BuildingId, BuildingCycleState>;
  for (const id of BUILDING_ORDER) out[id] = { ...INITIAL_CYCLE_STATES[id] };
  return out;
}

function cloneInitialModules(): BuildingModulesState {
  const out = {} as BuildingModulesState;
  for (const id of BUILDING_ORDER) out[id] = { ...INITIAL_MODULES_STATE[id] };
  return out;
}

function cloneInitialPowers(): Record<BuildingId, ManagerPowerRuntime> {
  const out = {} as Record<BuildingId, ManagerPowerRuntime>;
  for (const id of BUILDING_ORDER) out[id] = { activeUntil: 0, cooldownUntil: 0 };
  return out;
}

function createFreshMapSnapshot(
  mapId: MapId,
  prestigePerks: readonly string[] = []
): MapProgressSnapshot {
  const def = getMapDefinition(mapId);
  const headstart = prestigePerks.includes('headstart_cash') ? 50_000 : 0;
  const startBudget = Math.max(INITIAL_BUDGET, def.startingBudget, headstart);
  const managers: BuildingBooleans = { ...INITIAL_MANAGERS };
  if (prestigePerks.includes('keep_starter_managers')) {
    managers.residential = true;
    managers.commercial = true;
    managers.defense = true;
  }
  return {
    budget: startBudget,
    totalEarned: startBudget,
    runEarned: startBudget,
    researchPoints: 5,
    levels: { ...INITIAL_BUILDING_LEVELS },
    modules: cloneInitialModules(),
    managersHired: managers,
    managerPowers: cloneInitialPowers(),
    cycles: cloneInitialCycles(),
    highestEraUnlocked: 1,
    totalPlayTimeSec: 0,
    eventsHandled: 0,
    boostMultiplier: 1,
    boostRemainingSec: 0,
    boostTotalSec: AD_GLOBAL_BOOST_ADD_SEC,
    lastSavedAt: Date.now(),
    assignments: {},
  };
}

function createInitialMapsState(): Record<MapId, MapProgressSnapshot> {
  return {
    valley: createFreshMapSnapshot('valley'),
    bay: createFreshMapSnapshot('bay'),
    plateau: createFreshMapSnapshot('plateau'),
  };
}

function createStarterSpecialists(): Record<string, OwnedSpecialist> {
  return {
    foreman: { id: 'foreman', rank: 1, copies: 0, assignedBuildingId: null, slotIndex: null },
  };
}

function extractAssignments(
  specialists: Record<string, OwnedSpecialist>
): Record<string, { buildingId: BuildingId; slotIndex: 0 | 1 }> {
  const map: Record<string, { buildingId: BuildingId; slotIndex: 0 | 1 }> = {};
  for (const sp of Object.values(specialists)) {
    if (sp.assignedBuildingId && (sp.slotIndex === 0 || sp.slotIndex === 1)) {
      map[sp.id] = { buildingId: sp.assignedBuildingId, slotIndex: sp.slotIndex };
    }
  }
  return map;
}

function applyAssignments(
  specialists: Record<string, OwnedSpecialist>,
  assignments: Record<string, { buildingId: BuildingId; slotIndex: 0 | 1 }>
): Record<string, OwnedSpecialist> {
  const next: Record<string, OwnedSpecialist> = {};
  for (const [id, sp] of Object.entries(specialists)) {
    const a = assignments[id];
    next[id] = {
      ...sp,
      assignedBuildingId: a ? a.buildingId : null,
      slotIndex: a ? a.slotIndex : null,
    };
  }
  return next;
}

function sanitizeSnapshot(raw: Partial<MapProgressSnapshot> | undefined, mapId: MapId): MapProgressSnapshot {
  const base = createFreshMapSnapshot(mapId);
  if (!raw) return base;

  const levels: BuildingLevels = { ...INITIAL_BUILDING_LEVELS };
  const managersHired: BuildingBooleans = { ...INITIAL_MANAGERS };
  const cycles = cloneInitialCycles();
  const modules = cloneInitialModules();
  const managerPowers = cloneInitialPowers();

  for (const id of BUILDING_ORDER) {
    const lv = raw.levels?.[id];
    if (typeof lv === 'number' && Number.isFinite(lv) && lv >= 0) levels[id] = Math.floor(lv);
    if (raw.managersHired && typeof raw.managersHired[id] === 'boolean') managersHired[id] = raw.managersHired[id];
    const cy = raw.cycles?.[id];
    if (cy && typeof cy.progress === 'number') {
      cycles[id] = {
        progress: Math.min(1, Math.max(0, cy.progress)),
        isRunning: Boolean(cy.isRunning),
        readyToCollect: Boolean(cy.readyToCollect),
      };
    }
    if (raw.modules?.[id] && typeof raw.modules[id] === 'object') {
      modules[id] = { ...raw.modules[id] };
    }
    const pw = raw.managerPowers?.[id];
    if (pw && typeof pw.activeUntil === 'number' && typeof pw.cooldownUntil === 'number') {
      managerPowers[id] = { activeUntil: pw.activeUntil, cooldownUntil: pw.cooldownUntil };
    }
  }
  if (levels.dam < 1) levels.dam = 1;

  const boostMult: BoostMultiplierValue =
    raw.boostMultiplier === 2 ||
    raw.boostMultiplier === 5 ||
    raw.boostMultiplier === 10 ||
    raw.boostMultiplier === 20
      ? raw.boostMultiplier
      : 1;

  return {
    budget: Math.max(0, raw.budget ?? base.budget),
    totalEarned: Math.max(0, raw.totalEarned ?? base.totalEarned),
    runEarned: Math.max(0, raw.runEarned ?? raw.totalEarned ?? base.runEarned),
    researchPoints: Math.max(0, raw.researchPoints ?? base.researchPoints),
    levels,
    modules,
    managersHired,
    managerPowers,
    cycles,
    highestEraUnlocked:
      raw.highestEraUnlocked === 1 ||
      raw.highestEraUnlocked === 2 ||
      raw.highestEraUnlocked === 3 ||
      raw.highestEraUnlocked === 4
        ? raw.highestEraUnlocked
        : getEraForPopulation(getPopulation(levels, mapId, modules)).id,
    totalPlayTimeSec: Math.max(0, raw.totalPlayTimeSec ?? 0),
    eventsHandled: Math.max(0, raw.eventsHandled ?? 0),
    boostMultiplier: boostMult,
    boostRemainingSec: Math.min(AD_GLOBAL_BOOST_MAX_SEC, Math.max(0, raw.boostRemainingSec ?? 0)),
    boostTotalSec: Math.max(AD_GLOBAL_BOOST_ADD_SEC, raw.boostTotalSec ?? AD_GLOBAL_BOOST_ADD_SEC),
    lastSavedAt: typeof raw.lastSavedAt === 'number' ? raw.lastSavedAt : Date.now(),
    assignments: raw.assignments && typeof raw.assignments === 'object' ? raw.assignments : {},
  };
}

interface CityStoreState {
  activeMapId: MapId;
  unlockedMapIds: MapId[];
  mapsState: Record<MapId, MapProgressSnapshot>;

  // État actif
  budget: number;
  totalEarned: number;
  runEarned: number;
  researchPoints: number;
  levels: BuildingLevels;
  modules: BuildingModulesState;
  managersHired: BuildingBooleans;
  managerPowers: Record<BuildingId, ManagerPowerRuntime>;
  cycles: Record<BuildingId, BuildingCycleState>;
  highestEraUnlocked: EraId;
  totalPlayTimeSec: number;
  eventsHandled: number;
  boostMultiplier: BoostMultiplierValue;
  boostRemainingSec: number;
  boostTotalSec: number;

  // Données globales permanentes (conservées au Prestige & Multi-Maps)
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: ResearchNodeDefinition['id'][];
  claimedMissionIds: string[];
  dailyStreakDay: number;
  lastDailyClaimDate: string | null;
  lastDailyWarpDate: string | null;
  totalPulls: number;
  adBoostsUsed: number;
  totalShares: number;
  spentShares: number;
  prestigeCount: number;
  unlockedPrestigePerks: string[];
  boosterInventory: Record<BoosterTokenId, number>;
  adCooldowns: Record<string, number>;

  // État transitoire & sécurité
  hydrated: boolean;
  activeTab: NavTab;
  selectedBuildingId: BuildingId | null;
  activeCategory: BuildingCategory;
  buyMode: BuyMode;
  activeEvent: CityEvent | null;
  vipOffer: VipOffer | null;
  nextVipInSec: number;
  nextEventInSec: number;
  autoSaveAccumulatorSec: number;
  floatingGains: FloatingGain[];
  pendingOffline: OfflineReport | null;
  pendingEraCelebration: EraCelebration | null;
  pendingChestReveal: ChestRevealResult | null;
  showMissionsModal: boolean;
  showMapsModal: boolean;
  integrityWarning: string | null;
  lastUpgradedId: BuildingId | null;
  lastUpgradedAt: number;
  lastTappedId: BuildingId | null;
  lastTappedAt: number;
  isAdLoading: boolean;

  hydrate: () => void;
  persistNow: () => void;
  setActiveTab: (tab: NavTab) => void;
  selectBuilding: (id: BuildingId | null) => void;
  setCategory: (category: BuildingCategory) => void;
  setBuyMode: (mode: BuyMode) => void;
  setShowMissionsModal: (open: boolean) => void;
  setShowMapsModal: (open: boolean) => void;
  dismissIntegrityWarning: () => void;
  switchMap: (mapId: MapId) => boolean;
  unlockMapWithHub: (mapId: MapId) => boolean;
  unlockMapDev: (mapId: MapId) => void;
  canUnlockMap: (mapId: MapId) => boolean;
  dismissChestReveal: () => void;
  dismissEraCelebration: () => void;
  dismissActiveEvent: () => void;
  dismissVipOffer: () => void;
  pushFloatingGain: (text: string, x: number, y: number, tone: FloatingGain['tone']) => void;
  removeFloatingGain: (id: string) => void;

  tick: (dtSec: number) => void;
  interactBuilding: (id: BuildingId, screenX?: number, screenY?: number) => void;
  collectOrStartBuilding: (id: BuildingId, screenX?: number, screenY?: number) => boolean;
  upgradeBuilding: (id: BuildingId, screenX?: number, screenY?: number) => boolean;
  upgradeModule: (buildingId: BuildingId, moduleId: string) => boolean;
  hireManager: (buildingId: BuildingId) => boolean;
  activateManagerPower: (buildingId: BuildingId) => boolean;
  resetManagerPowerWithAd: (buildingId: BuildingId) => Promise<boolean>;

  recruitSpecialistWithCash: () => ChestRevealResult | null;
  recruitSpecialistWithAd: () => Promise<ChestRevealResult | null>;
  recruitSpecialistWithHubCoins: (tier?: 'epic' | 'supreme') => ChestRevealResult | null;
  assignSpecialist: (specialistId: string, buildingId: BuildingId, slotIndex: 0 | 1) => boolean;
  unassignSpecialist: (specialistId: string) => void;
  getAdChestCooldownSec: () => number;

  unlockResearch: (id: ResearchNodeDefinition['id']) => boolean;
  performPrestige: (withAdBonus: boolean) => Promise<boolean>;
  buyPrestigePerk: (perkId: string) => boolean;
  getAvailableShares: () => number;
  getActivePrestigeMult: () => number;

  buyBoosterToken: (id: BoosterTokenId) => boolean;
  activateBoosterToken: (id: BoosterTokenId) => boolean;
  buyTimeWarp: (seconds: number, hubCost: number) => boolean;
  claimDailyAdWarp: () => Promise<boolean>;
  acceptVipOffer: () => Promise<boolean>;

  getMissionProgress: (missionId: string) => number;
  claimMission: (missionId: string) => boolean;
  canClaimDaily: () => boolean;
  claimDailyReward: (doubleWithAd: boolean) => Promise<boolean>;
  activateAdBoost: () => Promise<boolean>;
  claimOffline: (doubleWithAd: boolean) => Promise<void>;
  resolveActiveEvent: () => boolean;
  resetCity: () => void;
}

function buildActiveSnapshot(state: CityStoreState): MapProgressSnapshot {
  return {
    budget: state.budget,
    totalEarned: state.totalEarned,
    runEarned: state.runEarned,
    researchPoints: state.researchPoints,
    levels: state.levels,
    modules: state.modules,
    managersHired: state.managersHired,
    managerPowers: state.managerPowers,
    cycles: state.cycles,
    highestEraUnlocked: state.highestEraUnlocked,
    totalPlayTimeSec: state.totalPlayTimeSec,
    eventsHandled: state.eventsHandled,
    boostMultiplier: state.boostRemainingSec > 0 ? state.boostMultiplier : 1,
    boostRemainingSec: state.boostRemainingSec,
    boostTotalSec: state.boostTotalSec,
    lastSavedAt: Date.now(),
    assignments: extractAssignments(state.specialists),
  };
}

function toSaveData(state: CityStoreState): CitySaveData {
  const activeSnap = buildActiveSnapshot(state);
  return {
    version: SAVE_VERSION,
    activeMapId: state.activeMapId,
    unlockedMapIds: state.unlockedMapIds,
    mapsState: { ...state.mapsState, [state.activeMapId]: activeSnap },
    specialists: state.specialists,
    unlockedResearch: state.unlockedResearch,
    claimedMissionIds: state.claimedMissionIds,
    dailyStreakDay: state.dailyStreakDay,
    lastDailyClaimDate: state.lastDailyClaimDate,
    lastDailyWarpDate: state.lastDailyWarpDate,
    totalPulls: state.totalPulls,
    adBoostsUsed: state.adBoostsUsed,
    totalShares: state.totalShares,
    spentShares: state.spentShares,
    prestigeCount: state.prestigeCount,
    unlockedPrestigePerks: state.unlockedPrestigePerks,
    boosterInventory: state.boosterInventory,
    adCooldowns: state.adCooldowns,
    ...activeSnap,
  };
}

function saveSigned(state: CityStoreState): void {
  writeSignedStorage(TERRACITY_SAVE_KEY, TERRACITY_BACKUP_KEY, SAVE_VERSION, toSaveData(state));
}

function getActiveCostDiscountFromManagers(
  managerPowers: Record<BuildingId, ManagerPowerRuntime>,
  nowMs: number
): number {
  let pct = 0;
  for (const id of BUILDING_ORDER) {
    if (managerPowers[id]?.activeUntil > nowMs) {
      pct += MANAGERS[id].power.costDiscountPct ?? 0;
    }
  }
  return Math.min(0.45, pct / 100);
}

function grantSpecialist(
  current: Record<string, OwnedSpecialist>,
  minRarity: SpecialistRarity,
  sourceLabel: string
): { next: Record<string, OwnedSpecialist>; reveal: ChestRevealResult } {
  const rolled = rollSpecialist(minRarity);
  const existing = current[rolled.id];
  if (!existing) {
    return {
      next: {
        ...current,
        [rolled.id]: { id: rolled.id, rank: 1, copies: 0, assignedBuildingId: null, slotIndex: null },
      },
      reveal: { specialistId: rolled.id, isDuplicate: false, newRank: 1, sourceLabel },
    };
  }
  let rank = existing.rank;
  let copies = existing.copies + 1;
  const needed = getCopiesForNextRank(rank);
  if (copies >= needed) {
    copies -= needed;
    rank += 1;
  }
  return {
    next: { ...current, [rolled.id]: { ...existing, rank, copies } },
    reveal: { specialistId: rolled.id, isDuplicate: true, newRank: rank, sourceLabel },
  };
}

const initialMaps = createInitialMapsState();

export const useCityStore = create<CityStoreState>((set, get) => ({
  activeMapId: 'valley',
  unlockedMapIds: ['valley'],
  mapsState: initialMaps,
  budget: INITIAL_BUDGET,
  totalEarned: INITIAL_BUDGET,
  runEarned: INITIAL_BUDGET,
  researchPoints: 5,
  levels: { ...INITIAL_BUILDING_LEVELS },
  modules: cloneInitialModules(),
  managersHired: { ...INITIAL_MANAGERS },
  managerPowers: cloneInitialPowers(),
  cycles: cloneInitialCycles(),
  highestEraUnlocked: 1,
  totalPlayTimeSec: 0,
  eventsHandled: 0,
  boostMultiplier: 1,
  boostRemainingSec: 0,
  boostTotalSec: AD_GLOBAL_BOOST_ADD_SEC,

  specialists: createStarterSpecialists(),
  unlockedResearch: [],
  claimedMissionIds: [],
  dailyStreakDay: 0,
  lastDailyClaimDate: null,
  lastDailyWarpDate: null,
  totalPulls: 0,
  adBoostsUsed: 0,
  totalShares: 0,
  spentShares: 0,
  prestigeCount: 0,
  unlockedPrestigePerks: [],
  boosterInventory: { ...INITIAL_BOOSTER_INVENTORY },
  adCooldowns: {},

  hydrated: false,
  activeTab: 'map',
  selectedBuildingId: null,
  activeCategory: 'all',
  buyMode: 'x1',
  activeEvent: null,
  vipOffer: null,
  nextVipInSec: nextVipDelay(),
  nextEventInSec: 42,
  autoSaveAccumulatorSec: 0,
  floatingGains: [],
  pendingOffline: null,
  pendingEraCelebration: null,
  pendingChestReveal: null,
  showMissionsModal: false,
  showMapsModal: false,
  integrityWarning: null,
  lastUpgradedId: null,
  lastUpgradedAt: 0,
  lastTappedId: null,
  lastTappedAt: 0,
  isAdLoading: false,

  hydrate: () => {
    if (get().hydrated) return;
    const loaded = readSignedStorage<CitySaveData>(TERRACITY_SAVE_KEY, TERRACITY_BACKUP_KEY);

    if (!loaded.payload) {
      set({
        hydrated: true,
        integrityWarning: loaded.tampered
          ? 'Sauvegarde corrompue détectée — partie réinitialisée proprement.'
          : null,
      });
      saveSigned(get());
      return;
    }

    const saved = loaded.payload;
    const activeMapId: MapId =
      saved.activeMapId && MAPS_REGISTRY[saved.activeMapId] ? saved.activeMapId : 'valley';
    const mapsState: Record<MapId, MapProgressSnapshot> = {
      valley: sanitizeSnapshot(saved.mapsState?.valley, 'valley'),
      bay: sanitizeSnapshot(saved.mapsState?.bay, 'bay'),
      plateau: sanitizeSnapshot(saved.mapsState?.plateau, 'plateau'),
    };
    const activeSnap = mapsState[activeMapId];
    const specialists =
      saved.specialists && Object.keys(saved.specialists).length > 0
        ? applyAssignments(saved.specialists, activeSnap.assignments)
        : createStarterSpecialists();

    const prestigePerks = Array.isArray(saved.unlockedPrestigePerks) ? saved.unlockedPrestigePerks : [];
    const baseMaxOffline = prestigePerks.includes('offline_6h') ? 6 * 3600 : getMaxOfflineSeconds(activeSnap.levels.research, saved.unlockedResearch ?? []);
    const { safeElapsedSec, clockTampered } = evaluateSafeOfflineSeconds(
      loaded.lastRealTimestamp,
      Date.now(),
      baseMaxOffline
    );

    const offlineReport = clockTampered
      ? null
      : calculateOfflineReport({
          levels: activeSnap.levels,
          modules: activeSnap.modules,
          managersHired: activeSnap.managersHired,
          specialists,
          unlockedResearch: saved.unlockedResearch ?? [],
          elapsedSec: safeElapsedSec,
        });

    const boostRemaining = Math.max(
      0,
      activeSnap.boostRemainingSec - Math.min(safeElapsedSec, activeSnap.boostRemainingSec)
    );

    const warnings: string[] = [];
    if (loaded.tampered) {
      warnings.push('Sauvegarde corrompue détectée — dernier instantané valide restauré.');
    }
    if (clockTampered) {
      warnings.push('Décalage d’horloge détecté — gains hors-ligne suspendus par sécurité.');
    }

    set({
      activeMapId,
      unlockedMapIds: Array.isArray(saved.unlockedMapIds) ? Array.from(new Set(['valley' as MapId, ...saved.unlockedMapIds])) : ['valley'],
      mapsState,
      budget: activeSnap.budget,
      totalEarned: activeSnap.totalEarned,
      runEarned: activeSnap.runEarned,
      researchPoints: activeSnap.researchPoints,
      levels: activeSnap.levels,
      modules: activeSnap.modules,
      managersHired: activeSnap.managersHired,
      managerPowers: activeSnap.managerPowers,
      cycles: activeSnap.cycles,
      highestEraUnlocked: activeSnap.highestEraUnlocked,
      totalPlayTimeSec: activeSnap.totalPlayTimeSec,
      eventsHandled: activeSnap.eventsHandled,
      boostMultiplier: boostRemaining > 0 ? activeSnap.boostMultiplier : 1,
      boostRemainingSec: boostRemaining,
      boostTotalSec: activeSnap.boostTotalSec,
      specialists,
      unlockedResearch: saved.unlockedResearch ?? [],
      claimedMissionIds: saved.claimedMissionIds ?? [],
      dailyStreakDay: saved.dailyStreakDay ?? 0,
      lastDailyClaimDate: saved.lastDailyClaimDate ?? null,
      lastDailyWarpDate: saved.lastDailyWarpDate ?? null,
      totalPulls: saved.totalPulls ?? 0,
      adBoostsUsed: saved.adBoostsUsed ?? 0,
      totalShares: saved.totalShares ?? 0,
      spentShares: saved.spentShares ?? 0,
      prestigeCount: saved.prestigeCount ?? 0,
      unlockedPrestigePerks: prestigePerks,
      boosterInventory: { ...INITIAL_BOOSTER_INVENTORY, ...(saved.boosterInventory ?? {}) },
      adCooldowns: saved.adCooldowns ?? {},
      pendingOffline: offlineReport,
      integrityWarning: warnings.length > 0 ? warnings.join(' ') : null,
      hydrated: true,
    });
  },

  persistNow: () => saveSigned(get()),
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectBuilding: (id) => set({ selectedBuildingId: id }),
  setCategory: (category) => set({ activeCategory: category }),
  setBuyMode: (mode) => set({ buyMode: mode }),
  setShowMissionsModal: (open) => set({ showMissionsModal: open }),
  setShowMapsModal: (open) => set({ showMapsModal: open }),
  dismissIntegrityWarning: () => set({ integrityWarning: null }),
  dismissChestReveal: () => set({ pendingChestReveal: null }),
  dismissEraCelebration: () => set({ pendingEraCelebration: null }),
  dismissActiveEvent: () => set({ activeEvent: null }),
  dismissVipOffer: () => set({ vipOffer: null }),

  getAvailableShares: () => Math.max(0, get().totalShares - get().spentShares),
  getActivePrestigeMult: () =>
    getPrestigeMultiplier(get().totalShares, get().unlockedPrestigePerks),
  getAdChestCooldownSec: () => getCooldownRemainingSec(get().adCooldowns.ad_chest),

  canUnlockMap: (mapId) => {
    const state = get();
    if (state.unlockedMapIds.includes(mapId)) return true;
    const def = getMapDefinition(mapId);
    if (def.comingSoon) return false;
    if (def.unlockEraRequired) {
      const reqMap =
        def.unlockEraRequired.mapId === state.activeMapId
          ? state.highestEraUnlocked
          : state.mapsState[def.unlockEraRequired.mapId].highestEraUnlocked;
      if (reqMap >= def.unlockEraRequired.eraId) return true;
    }
    return Boolean(def.unlockHubCost && useWalletStore.getState().canAfford(def.unlockHubCost));
  },

  unlockMapWithHub: (mapId) => {
    const state = get();
    if (state.unlockedMapIds.includes(mapId)) return true;
    const def = getMapDefinition(mapId);
    if (def.comingSoon || !def.unlockHubCost) return false;
    if (!useWalletStore.getState().spendCoins(def.unlockHubCost, `Déblocage : ${def.name}`)) return false;
    set({ unlockedMapIds: [...state.unlockedMapIds, mapId] });
    saveSigned(get());
    return true;
  },

  unlockMapDev: (mapId) => {
    if (import.meta.env.PROD || import.meta.env.VITE_ENABLE_DEV_TOOLS !== 'true') return;
    const state = get();
    if (state.unlockedMapIds.includes(mapId)) return;
    set({ unlockedMapIds: [...state.unlockedMapIds, mapId] });
    saveSigned(get());
  },

  switchMap: (mapId) => {
    const state = get();
    const def = getMapDefinition(mapId);
    if (def.comingSoon) return false;
    if (!state.unlockedMapIds.includes(mapId)) {
      const eraOk =
        def.unlockEraRequired &&
        (def.unlockEraRequired.mapId === state.activeMapId
          ? state.highestEraUnlocked
          : state.mapsState[def.unlockEraRequired.mapId].highestEraUnlocked) >=
          def.unlockEraRequired.eraId;
      if (eraOk) set({ unlockedMapIds: [...state.unlockedMapIds, mapId] });
      else return false;
    }
    if (mapId === state.activeMapId) {
      set({ showMapsModal: false });
      return true;
    }
    const savedCurrent = buildActiveSnapshot(state);
    const nextMapsState: Record<MapId, MapProgressSnapshot> = {
      ...state.mapsState,
      [state.activeMapId]: savedCurrent,
    };
    const targetSnap = nextMapsState[mapId] ?? createFreshMapSnapshot(mapId, state.unlockedPrestigePerks);
    set({
      activeMapId: mapId,
      mapsState: nextMapsState,
      budget: targetSnap.budget,
      totalEarned: targetSnap.totalEarned,
      runEarned: targetSnap.runEarned,
      researchPoints: targetSnap.researchPoints,
      levels: targetSnap.levels,
      modules: targetSnap.modules,
      managersHired: targetSnap.managersHired,
      managerPowers: targetSnap.managerPowers,
      cycles: targetSnap.cycles,
      highestEraUnlocked: targetSnap.highestEraUnlocked,
      totalPlayTimeSec: targetSnap.totalPlayTimeSec,
      eventsHandled: targetSnap.eventsHandled,
      boostMultiplier: targetSnap.boostRemainingSec > 0 ? targetSnap.boostMultiplier : 1,
      boostRemainingSec: targetSnap.boostRemainingSec,
      boostTotalSec: targetSnap.boostTotalSec,
      specialists: applyAssignments(state.specialists, targetSnap.assignments),
      selectedBuildingId: null,
      activeEvent: null,
      showMapsModal: false,
      activeTab: 'map',
    });
    saveSigned(get());
    return true;
  },

  pushFloatingGain: (text, x, y, tone) => {
    const id = makeGainId();
    set((state) => ({ floatingGains: [...state.floatingGains.slice(-12), { id, text, x, y, tone }] }));
  },
  removeFloatingGain: (id) =>
    set((state) => ({ floatingGains: state.floatingGains.filter((g) => g.id !== id) })),

  tick: (dtSec) => {
    const dt = Math.min(Math.max(0, dtSec), 5);
    if (dt <= 0) return;
    const now = Date.now();
    const state = get();
    const activeBoostMult: BoostMultiplierValue = state.boostRemainingSec > 0 ? state.boostMultiplier : 1;
    const eventMult = state.activeEvent?.incomeMultiplier ?? 1;
    const prestigeMult = state.getActivePrestigeMult();

    const summary = getCityIncomeSummary({
      levels: state.levels,
      modules: state.modules,
      managersHired: state.managersHired,
      specialists: state.specialists,
      unlockedResearch: state.unlockedResearch,
      boostMultiplier: activeBoostMult,
      prestigeMult,
      eventIncomeMultiplier: eventMult,
      mapId: state.activeMapId,
    });

    const damPowerActive = state.managerPowers.dam?.activeUntil > now;
    const surplusMult = damPowerActive ? MANAGERS.dam.power.surplusMult ?? 1 : 1;
    let cashGained = summary.power.surplusBonusPerSec * surplusMult * activeBoostMult * prestigeMult * dt;
    let rpGained = 0;
    let cyclesChanged = false;
    const nextCycles: Record<BuildingId, BuildingCycleState> = { ...state.cycles };

    for (const id of BUILDING_ORDER) {
      if (state.levels[id] <= 0) continue;
      const cur = nextCycles[id];
      const hasManager = state.managersHired[id];
      if (!hasManager && (cur.readyToCollect || !cur.isRunning)) continue;

      const pActive = state.managerPowers[id]?.activeUntil > now;
      const breakdown = getBuildingCycleBreakdown({
        buildingId: id,
        levels: state.levels,
        modules: state.modules,
        specialists: state.specialists,
        unlockedResearch: state.unlockedResearch,
        boostMultiplier: activeBoostMult,
        prestigeMult,
        managerIncomeMult: pActive ? MANAGERS[id].power.incomeMult ?? 1 : 1,
        managerSpeedMult: pActive ? MANAGERS[id].power.speedMult ?? 1 : 1,
        eventIncomeMultiplier: eventMult,
        mapId: state.activeMapId,
      });

      const totalProgress = cur.progress + dt / breakdown.effectiveCycleSec;
      cyclesChanged = true;

      if (hasManager) {
        const completed = Math.floor(totalProgress);
        if (completed > 0) {
          cashGained += breakdown.payoutPerCycle * completed;
          rpGained += breakdown.rpPerCycle * completed;
        }
        nextCycles[id] = { progress: totalProgress - completed, isRunning: true, readyToCollect: false };
      } else if (totalProgress >= 1) {
        nextCycles[id] = { progress: 1, isRunning: false, readyToCollect: true };
      } else {
        nextCycles[id] = { progress: totalProgress, isRunning: true, readyToCollect: false };
      }
    }

    const nextBoostRemaining = Math.max(0, state.boostRemainingSec - dt);
    const nextBoostMult: BoostMultiplierValue = nextBoostRemaining > 0 ? state.boostMultiplier : 1;

    let nextEvent = state.activeEvent;
    let nextEventCountdown = state.nextEventInSec - dt;
    let nextEventsHandled = state.eventsHandled;
    if (nextEvent) {
      const rem = nextEvent.remainingSec - dt;
      nextEvent = rem > 0 ? { ...nextEvent, remainingSec: rem } : null;
    }
    if (!nextEvent && nextEventCountdown <= 0) {
      const defPct = getDefensePercent(state.levels, state.modules);
      const generated = generateRandomCityEvent(defPct, Math.max(6, summary.totalPotentialPerSec));
      nextEvent = generated;
      nextEventCountdown = nextEventDelay();
      nextEventsHandled += 1;
      if (generated.cashDelta > 0) cashGained += generated.cashDelta;
    }

    // Investisseur VIP (Hélicoptère) toutes les 3-4 min pendant 45s : +15 min de revenus instantanés
    let nextVip = state.vipOffer;
    let nextVipCountdown = state.nextVipInSec - dt;
    if (nextVip) {
      const rem = nextVip.remainingSec - dt;
      nextVip = rem > 0 ? { ...nextVip, remainingSec: rem } : null;
    } else if (nextVipCountdown <= 0) {
      const payout15m = Math.max(500, Math.round(summary.totalPotentialPerSec * 900));
      nextVip = {
        id: `vip-${now}`,
        cashAmount: payout15m,
        expiresAt: now + 45_000,
        remainingSec: 45,
      };
      nextVipCountdown = nextVipDelay();
    }

    const nextSaveAcc = state.autoSaveAccumulatorSec + dt;
    const shouldSave = nextSaveAcc >= AUTO_SAVE_INTERVAL_SEC;

    set({
      budget: state.budget + cashGained,
      totalEarned: state.totalEarned + cashGained,
      runEarned: state.runEarned + cashGained,
      researchPoints: state.researchPoints + rpGained,
      cycles: cyclesChanged ? nextCycles : state.cycles,
      boostRemainingSec: nextBoostRemaining,
      boostMultiplier: nextBoostMult,
      activeEvent: nextEvent,
      nextEventInSec: nextEventCountdown,
      vipOffer: nextVip,
      nextVipInSec: nextVipCountdown,
      eventsHandled: nextEventsHandled,
      totalPlayTimeSec: state.totalPlayTimeSec + dt,
      autoSaveAccumulatorSec: shouldSave ? 0 : nextSaveAcc,
    });

    if (shouldSave) saveSigned(get());
  },

  interactBuilding: (id, screenX = 50, screenY = 44) => {
    const state = get();
    set({ selectedBuildingId: id, lastTappedId: id, lastTappedAt: Date.now() });
    if (state.levels[id] <= 0) return;
    if (!state.managersHired[id]) get().collectOrStartBuilding(id, screenX, screenY);
  },

  collectOrStartBuilding: (id, screenX = 50, screenY = 44) => {
    const state = get();
    if (state.levels[id] <= 0) return false;
    const cur = state.cycles[id];
    const now = Date.now();
    const pActive = state.managerPowers[id]?.activeUntil > now;

    if (cur.readyToCollect) {
      const breakdown = getBuildingCycleBreakdown({
        buildingId: id,
        levels: state.levels,
        modules: state.modules,
        specialists: state.specialists,
        unlockedResearch: state.unlockedResearch,
        boostMultiplier: state.boostRemainingSec > 0 ? state.boostMultiplier : 1,
        prestigeMult: state.getActivePrestigeMult(),
        managerIncomeMult: pActive ? MANAGERS[id].power.incomeMult ?? 1 : 1,
        managerSpeedMult: pActive ? MANAGERS[id].power.speedMult ?? 1 : 1,
        eventIncomeMultiplier: state.activeEvent?.incomeMultiplier ?? 1,
        mapId: state.activeMapId,
      });
      set({
        budget: state.budget + breakdown.payoutPerCycle,
        totalEarned: state.totalEarned + breakdown.payoutPerCycle,
        runEarned: state.runEarned + breakdown.payoutPerCycle,
        researchPoints: state.researchPoints + breakdown.rpPerCycle,
        cycles: { ...state.cycles, [id]: { progress: 0, isRunning: true, readyToCollect: false } },
        lastTappedId: id,
        lastTappedAt: now,
      });
      get().pushFloatingGain(`+${formatMoney(breakdown.payoutPerCycle)}`, screenX, screenY, 'cash');
      if (breakdown.rpPerCycle > 0) {
        get().pushFloatingGain(`+${breakdown.rpPerCycle} PR`, Math.min(86, screenX + 10), Math.max(20, screenY - 6), 'rp');
      }
      saveSigned(get());
      return true;
    }

    if (!cur.isRunning) {
      set({
        cycles: { ...state.cycles, [id]: { progress: 0, isRunning: true, readyToCollect: false } },
        lastTappedId: id,
        lastTappedAt: now,
      });
      return true;
    }

    const boosted = Math.min(1, cur.progress + 0.18);
    set({
      cycles: { ...state.cycles, [id]: { progress: boosted, isRunning: boosted < 1, readyToCollect: boosted >= 1 } },
      lastTappedId: id,
      lastTappedAt: now,
    });
    return true;
  },

  upgradeBuilding: (id, screenX = 50, screenY = 38) => {
    const state = get();
    const currentLevel = state.levels[id];
    const bulk = getBulkUpgradeCost(
      id,
      currentLevel,
      state.levels,
      state.unlockedResearch,
      state.budget,
      state.buyMode,
      state.modules
    );
    const mgrDiscount = getActiveCostDiscountFromManagers(state.managerPowers, Date.now());
    const discountedCost = Math.max(1, Math.floor(bulk.totalCost * (1 - mgrDiscount)));
    if (bulk.count <= 0 || state.budget < discountedCost) return false;

    const nextLevels: BuildingLevels = { ...state.levels, [id]: currentLevel + bulk.count };
    const nextCycles = { ...state.cycles };
    if (currentLevel === 0) nextCycles[id] = { progress: 0, isRunning: true, readyToCollect: false };

    const nextPop = getPopulation(nextLevels, state.activeMapId, state.modules);
    const nextEra = getEraForPopulation(nextPop);
    let highestEraUnlocked = state.highestEraUnlocked;
    let celebration: EraCelebration | null = state.pendingEraCelebration;

    if (nextEra.id > highestEraUnlocked) {
      let coinsAwarded = 0;
      for (let eId = highestEraUnlocked + 1; eId <= nextEra.id; eId += 1) {
        coinsAwarded += getEraById(eId as EraId).hubReward;
      }
      if (coinsAwarded > 0) {
        useWalletStore
          .getState()
          .addCoins(coinsAwarded, `${getMapDefinition(state.activeMapId).name} : ${nextEra.name}`);
      }
      highestEraUnlocked = nextEra.id;
      celebration = { era: nextEra, hubCoinsAwarded: coinsAwarded };
    }

    set({
      budget: Math.max(0, state.budget - discountedCost),
      levels: nextLevels,
      cycles: nextCycles,
      highestEraUnlocked,
      pendingEraCelebration: celebration,
      selectedBuildingId: id,
      lastUpgradedId: id,
      lastUpgradedAt: Date.now(),
    });
    get().pushFloatingGain(currentLevel === 0 ? 'Construit !' : `Niv. ${nextLevels[id]}`, screenX, screenY, 'hub');
    saveSigned(get());
    return true;
  },

  upgradeModule: (buildingId, moduleId) => {
    const state = get();
    if (state.levels[buildingId] <= 0) return false;
    const modDef = (BUILDING_MODULES[buildingId] ?? []).find((m) => m.id === moduleId);
    if (!modDef) return false;
    const curLv = state.modules[buildingId]?.[moduleId] ?? 0;
    if (curLv >= modDef.maxLevel) return false;
    const cost = getModuleUpgradeCost(modDef, curLv);
    if (state.budget < cost) return false;

    set({
      budget: state.budget - cost,
      modules: { ...state.modules, [buildingId]: { ...state.modules[buildingId], [moduleId]: curLv + 1 } },
    });
    get().pushFloatingGain(`${modDef.name} N${curLv + 1}`, 50, 38, 'defense');
    saveSigned(get());
    return true;
  },

  hireManager: (buildingId) => {
    const state = get();
    if (state.managersHired[buildingId] || state.levels[buildingId] <= 0) return false;
    const mgr = MANAGERS[buildingId];
    if (state.budget < mgr.hireCost) return false;
    set({
      budget: state.budget - mgr.hireCost,
      managersHired: { ...state.managersHired, [buildingId]: true },
      cycles: {
        ...state.cycles,
        [buildingId]: {
          progress: state.cycles[buildingId].readyToCollect ? 0 : state.cycles[buildingId].progress,
          isRunning: true,
          readyToCollect: false,
        },
      },
    });
    get().pushFloatingGain('Auto-collecte !', 50, 38, 'defense');
    saveSigned(get());
    return true;
  },

  activateManagerPower: (buildingId) => {
    const state = get();
    if (!state.managersHired[buildingId]) return false;
    const now = Date.now();
    const cur = state.managerPowers[buildingId] ?? { activeUntil: 0, cooldownUntil: 0 };
    if (now < cur.cooldownUntil || now < cur.activeUntil) return false;
    const power = MANAGERS[buildingId].power;
    set({
      managerPowers: {
        ...state.managerPowers,
        [buildingId]: {
          activeUntil: now + power.durationSec * 1000,
          cooldownUntil: now + (power.durationSec + power.cooldownSec) * 1000,
        },
      },
    });
    get().pushFloatingGain(`${power.name} !`, 50, 35, 'hub');
    saveSigned(get());
    return true;
  },

  resetManagerPowerWithAd: async (buildingId) => {
    if (get().isAdLoading) return false;
    set({ isAdLoading: true });
    try {
      const res = await adManager.showRewarded(
        'manager_reset',
        `Réinitialiser ${MANAGERS[buildingId].power.name}`
      );
      if (!res.rewarded) return false;
      set((state) => ({
        managerPowers: {
          ...state.managerPowers,
          [buildingId]: { ...state.managerPowers[buildingId], cooldownUntil: 0 },
        },
      }));
      get().pushFloatingGain('Pouvoir prêt !', 50, 36, 'defense');
      saveSigned(get());
      return true;
    } finally {
      set({ isAdLoading: false });
    }
  },

  recruitSpecialistWithCash: () => {
    const state = get();
    const cost = getCashRecruitCost(state.totalPulls);
    if (state.budget < cost) return null;
    const { next, reveal } = grantSpecialist(state.specialists, 'common', 'Coffre Standard ($)');
    set({ budget: state.budget - cost, specialists: next, totalPulls: state.totalPulls + 1, pendingChestReveal: reveal });
    saveSigned(get());
    return reveal;
  },

  recruitSpecialistWithAd: async () => {
    const state = get();
    if (state.isAdLoading) return null;
    if (!isCooldownReady(state.adCooldowns.ad_chest)) return null;
    set({ isAdLoading: true });
    try {
      const res = await adManager.showRewarded('terracity_specialist_chest', 'Coffre Spécialiste (Rare+)');
      if (!res.rewarded) return null;
      const cur = get();
      const { next, reveal } = grantSpecialist(cur.specialists, 'rare', 'Coffre Pub (Rare+)');
      set({
        specialists: next,
        totalPulls: cur.totalPulls + 1,
        pendingChestReveal: reveal,
        adCooldowns: { ...cur.adCooldowns, ad_chest: Date.now() + AD_CHEST_COOLDOWN_MS },
      });
      saveSigned(get());
      return reveal;
    } finally {
      set({ isAdLoading: false });
    }
  },

  recruitSpecialistWithHubCoins: (tier = 'epic') => {
    const cost = tier === 'supreme' ? SUPREME_CHEST_HUB_COST : HUB_EPIC_CHEST_COST;
    const label = tier === 'supreme' ? 'Coffre Suprême (Hub)' : 'Coffre Or Épique (Hub)';
    if (!useWalletStore.getState().spendCoins(cost, label)) return null;
    const minRarity: SpecialistRarity =
      tier === 'supreme' ? (Math.random() < 0.35 ? 'legendary' : 'epic') : 'epic';
    const state = get();
    const { next, reveal } = grantSpecialist(state.specialists, minRarity, label);
    set({ specialists: next, totalPulls: state.totalPulls + 1, pendingChestReveal: reveal });
    saveSigned(get());
    return reveal;
  },

  assignSpecialist: (specialistId, buildingId, slotIndex) => {
    const state = get();
    const owned = state.specialists[specialistId];
    if (!owned) return false;
    if (slotIndex >= getUnlockedSpecialistSlots(state.levels[buildingId], state.unlockedResearch)) return false;
    const next: Record<string, OwnedSpecialist> = { ...state.specialists };
    for (const [key, sp] of Object.entries(next)) {
      if (sp.assignedBuildingId === buildingId && sp.slotIndex === slotIndex && key !== specialistId) {
        next[key] = { ...sp, assignedBuildingId: null, slotIndex: null };
      }
    }
    next[specialistId] = { ...owned, assignedBuildingId: buildingId, slotIndex };
    set({ specialists: next });
    saveSigned(get());
    return true;
  },

  unassignSpecialist: (specialistId) => {
    const state = get();
    const owned = state.specialists[specialistId];
    if (!owned) return;
    set({
      specialists: { ...state.specialists, [specialistId]: { ...owned, assignedBuildingId: null, slotIndex: null } },
    });
    saveSigned(get());
  },

  unlockResearch: (id) => {
    const state = get();
    if (state.unlockedResearch.includes(id)) return false;
    const node = RESEARCH_BY_ID[id];
    if (!node || (node.requires && !state.unlockedResearch.includes(node.requires))) return false;
    if (state.researchPoints < node.costRp) return false;
    set({ researchPoints: state.researchPoints - node.costRp, unlockedResearch: [...state.unlockedResearch, id] });
    get().pushFloatingGain(`${node.effectLabel} !`, 50, 36, 'rp');
    saveSigned(get());
    return true;
  },

  performPrestige: async (withAdBonus) => {
    const state = get();
    const baseShares = calculateClaimableShares(state.runEarned);
    if (baseShares <= 0) return false;

    let bonusMult = 1;
    if (withAdBonus) {
      if (state.isAdLoading) return false;
      set({ isAdLoading: true });
      try {
        const res = await adManager.showRewarded(
          'terracity_prestige_bonus',
          'Bonus Prestige +25 % Actions d’État'
        );
        if (res.rewarded) bonusMult = 1.25;
      } finally {
        set({ isAdLoading: false });
      }
    }

    const awarded = Math.max(baseShares, Math.round(baseShares * bonusMult));
    const fresh = createFreshMapSnapshot(state.activeMapId, state.unlockedPrestigePerks);
    const clearedSpecialists: Record<string, OwnedSpecialist> = {};
    for (const [id, sp] of Object.entries(state.specialists)) {
      clearedSpecialists[id] = { ...sp, assignedBuildingId: null, slotIndex: null };
    }

    set({
      totalShares: state.totalShares + awarded,
      prestigeCount: state.prestigeCount + 1,
      budget: fresh.budget,
      runEarned: fresh.runEarned,
      levels: fresh.levels,
      modules: fresh.modules,
      managersHired: fresh.managersHired,
      managerPowers: fresh.managerPowers,
      cycles: fresh.cycles,
      highestEraUnlocked: 1,
      specialists: clearedSpecialists,
      selectedBuildingId: null,
      activeEvent: null,
      vipOffer: null,
      activeTab: 'map',
    });
    get().pushFloatingGain(`+${awarded} Actions d’État !`, 50, 32, 'hub');
    saveSigned(get());
    return true;
  },

  buyPrestigePerk: (perkId) => {
    const state = get();
    if (state.unlockedPrestigePerks.includes(perkId)) return false;
    const def = PRESTIGE_UPGRADES.find((p) => p.id === perkId);
    if (!def) return false;
    if (state.getAvailableShares() < def.costShares) return false;
    set({
      spentShares: state.spentShares + def.costShares,
      unlockedPrestigePerks: [...state.unlockedPrestigePerks, perkId],
    });
    get().pushFloatingGain(`${def.effectLabel} !`, 50, 35, 'hub');
    saveSigned(get());
    return true;
  },

  buyBoosterToken: (id) => {
    const def = BOOSTER_TOKENS[id];
    if (!useWalletStore.getState().spendCoins(def.hubCost, `Marché : ${def.name}`)) return false;
    set((state) => ({
      boosterInventory: { ...state.boosterInventory, [id]: (state.boosterInventory[id] ?? 0) + 1 },
    }));
    saveSigned(get());
    return true;
  },

  activateBoosterToken: (id) => {
    const state = get();
    const count = state.boosterInventory[id] ?? 0;
    if (count <= 0) return false;
    const def = BOOSTER_TOKENS[id];
    set({
      boosterInventory: { ...state.boosterInventory, [id]: count - 1 },
      boostMultiplier: def.multiplier,
      boostRemainingSec: Math.min(AD_GLOBAL_BOOST_MAX_SEC, state.boostRemainingSec + def.durationSec),
      boostTotalSec: Math.max(def.durationSec, state.boostRemainingSec + def.durationSec),
    });
    get().pushFloatingGain(`${def.name} actif !`, 50, 32, 'hub');
    saveSigned(get());
    return true;
  },

  buyTimeWarp: (seconds, hubCost) => {
    if (!useWalletStore.getState().spendCoins(hubCost, 'Marché : Saut dans le temps')) return false;
    const state = get();
    const rate = getCityIncomeSummary({
      levels: state.levels,
      modules: state.modules,
      managersHired: state.managersHired,
      specialists: state.specialists,
      unlockedResearch: state.unlockedResearch,
      boostMultiplier: 1,
      prestigeMult: state.getActivePrestigeMult(),
      mapId: state.activeMapId,
    }).totalPotentialPerSec;
    const gained = Math.max(500, Math.round(rate * seconds));
    set({
      budget: state.budget + gained,
      totalEarned: state.totalEarned + gained,
      runEarned: state.runEarned + gained,
    });
    get().pushFloatingGain(`+${formatMoney(gained)}`, 50, 32, 'cash');
    saveSigned(get());
    return true;
  },

  claimDailyAdWarp: async () => {
    const state = get();
    if (state.lastDailyWarpDate === todayIsoDate() || state.isAdLoading) return false;
    set({ isAdLoading: true });
    try {
      const res = await adManager.showRewarded('daily_warp', 'Saut dans le temps +30 min');
      if (!res.rewarded) return false;
      const cur = get();
      const rate = getCityIncomeSummary({
        levels: cur.levels,
        modules: cur.modules,
        managersHired: cur.managersHired,
        specialists: cur.specialists,
        unlockedResearch: cur.unlockedResearch,
        boostMultiplier: 1,
        prestigeMult: cur.getActivePrestigeMult(),
        mapId: cur.activeMapId,
      }).totalPotentialPerSec;
      const gained = Math.max(400, Math.round(rate * TIME_WARP_AD_SEC));
      set({
        budget: cur.budget + gained,
        totalEarned: cur.totalEarned + gained,
        runEarned: cur.runEarned + gained,
        lastDailyWarpDate: todayIsoDate(),
      });
      get().pushFloatingGain(`+${formatMoney(gained)}`, 50, 32, 'cash');
      saveSigned(get());
      return true;
    } finally {
      set({ isAdLoading: false });
    }
  },

  acceptVipOffer: async () => {
    const state = get();
    if (!state.vipOffer || state.isAdLoading) return false;
    const amount = state.vipOffer.cashAmount;
    set({ isAdLoading: true });
    try {
      const res = await adManager.showRewarded('vip_offer', `Offre Investisseur VIP (+${formatMoney(amount)})`);
      if (!res.rewarded) return false;
      set((cur) => ({
        budget: cur.budget + amount,
        totalEarned: cur.totalEarned + amount,
        runEarned: cur.runEarned + amount,
        vipOffer: null,
      }));
      get().pushFloatingGain(`VIP +${formatMoney(amount)}`, 50, 32, 'hub');
      saveSigned(get());
      return true;
    } finally {
      set({ isAdLoading: false });
    }
  },

  getMissionProgress: (missionId) => {
    const state = get();
    switch (missionId) {
      case 'build_commercial': return state.levels.commercial;
      case 'hire_first_manager': return BUILDING_ORDER.filter((id) => state.managersHired[id]).length;
      case 'assign_specialist': return Object.values(state.specialists).filter((s) => s.assignedBuildingId !== null).length;
      case 'build_defense': return state.levels.defense;
      case 'reach_era_2': return getPopulation(state.levels, state.activeMapId, state.modules);
      case 'build_station': return state.levels.station;
      case 'do_prestige': return state.prestigeCount;
      case 'build_port': return state.levels.port;
      case 'build_airport': return state.levels.airport;
      case 'build_cityhall': return state.levels.cityhall;
      default: return 0;
    }
  },

  claimMission: (missionId) => {
    const state = get();
    if (state.claimedMissionIds.includes(missionId)) return false;
    const mission = MISSIONS.find((m) => m.id === missionId);
    if (!mission || get().getMissionProgress(missionId) < mission.target) return false;

    let budget = state.budget;
    let totalEarned = state.totalEarned;
    let runEarned = state.runEarned;
    let rp = state.researchPoints;
    let specialists = state.specialists;
    let reveal: ChestRevealResult | null = state.pendingChestReveal;

    if (mission.rewardKind === 'cash') {
      budget += mission.rewardAmount;
      totalEarned += mission.rewardAmount;
      runEarned += mission.rewardAmount;
      get().pushFloatingGain(`+${formatMoney(mission.rewardAmount)}`, 50, 35, 'cash');
    } else if (mission.rewardKind === 'rp') {
      rp += mission.rewardAmount;
      get().pushFloatingGain(`+${mission.rewardAmount} PR`, 50, 35, 'rp');
    } else if (mission.rewardKind === 'hub') {
      useWalletStore.getState().addCoins(mission.rewardAmount, `Mission : ${mission.title}`);
      get().pushFloatingGain(`+${mission.rewardAmount} Hub`, 50, 35, 'hub');
    } else if (mission.rewardKind === 'chest') {
      const res = grantSpecialist(specialists, 'rare', `Mission : ${mission.title}`);
      specialists = res.next;
      reveal = res.reveal;
    }

    set({
      budget,
      totalEarned,
      runEarned,
      researchPoints: rp,
      specialists,
      pendingChestReveal: reveal,
      claimedMissionIds: [...state.claimedMissionIds, missionId],
    });
    saveSigned(get());
    return true;
  },

  canClaimDaily: () => get().lastDailyClaimDate !== todayIsoDate(),

  claimDailyReward: async (doubleWithAd) => {
    if (!get().canClaimDaily()) return false;
    let mult = 1;
    if (doubleWithAd) {
      set({ isAdLoading: true });
      try {
        const res = await adManager.showRewarded('terracity_daily_x2', 'Doubler la récompense quotidienne');
        if (res.rewarded) mult = 2;
      } finally {
        set({ isAdLoading: false });
      }
    }
    const state = get();
    const nextDay = (state.dailyStreakDay % DAILY_REWARDS.length) + 1;
    const reward = DAILY_REWARDS[nextDay - 1];
    const coins = reward.hubCoins * mult;
    useWalletStore.getState().addCoins(coins, `Récompense quotidienne (Jour ${nextDay})`);
    let specialists = state.specialists;
    let reveal: ChestRevealResult | null = state.pendingChestReveal;
    if (reward.freeChest) {
      const res = grantSpecialist(specialists, 'rare', `Cadeau Jour ${nextDay}`);
      specialists = res.next;
      reveal = res.reveal;
    }
    set({ dailyStreakDay: nextDay, lastDailyClaimDate: todayIsoDate(), specialists, pendingChestReveal: reveal });
    get().pushFloatingGain(`+${coins} pièces Hub`, 50, 35, 'hub');
    saveSigned(get());
    return true;
  },

  activateAdBoost: async () => {
    const state = get();
    if (state.isAdLoading) return false;
    set({ isAdLoading: true });
    try {
      const res = await adManager.showRewarded('terracity_boost_x2', 'Boost Global ×2 (+2 heures)');
      if (!res.rewarded) return false;
      set((cur) => ({
        boostMultiplier: cur.boostRemainingSec > 0 && cur.boostMultiplier > 2 ? cur.boostMultiplier : 2,
        boostRemainingSec: Math.min(AD_GLOBAL_BOOST_MAX_SEC, cur.boostRemainingSec + AD_GLOBAL_BOOST_ADD_SEC),
        boostTotalSec: AD_GLOBAL_BOOST_MAX_SEC,
        adBoostsUsed: cur.adBoostsUsed + 1,
      }));
      get().pushFloatingGain('Boost ×2 (+2 h) !', 50, 32, 'hub');
      saveSigned(get());
      return true;
    } finally {
      set({ isAdLoading: false });
    }
  },

  claimOffline: async (doubleWithAd) => {
    const report = get().pendingOffline;
    if (!report) return;
    let mult = 1;
    if (doubleWithAd) {
      set({ isAdLoading: true });
      try {
        const res = await adManager.showRewarded('terracity_offline_x2', 'Doubler les gains hors-ligne');
        if (res.rewarded) mult = 2;
      } finally {
        set({ isAdLoading: false });
      }
    }
    const total = report.baseEarned * mult;
    const rp = report.rpEarned * mult;
    set((state) => ({
      budget: state.budget + total,
      totalEarned: state.totalEarned + total,
      runEarned: state.runEarned + total,
      researchPoints: state.researchPoints + rp,
      pendingOffline: null,
    }));
    get().pushFloatingGain(`+${formatMoney(total)}`, 50, 34, 'cash');
    saveSigned(get());
  },

  resolveActiveEvent: () => {
    const state = get();
    const evt = state.activeEvent;
    if (!evt || !evt.canResolveEarly || state.budget < evt.resolveCost) return false;
    set({ budget: state.budget - evt.resolveCost, activeEvent: null, eventsHandled: state.eventsHandled + 1 });
    get().pushFloatingGain('Sécurité rétablie', 50, 30, 'defense');
    saveSigned(get());
    return true;
  },

  resetCity: () => {
    const freshMaps = createInitialMapsState();
    set({
      activeMapId: 'valley',
      unlockedMapIds: ['valley'],
      mapsState: freshMaps,
      ...freshMaps.valley,
      specialists: createStarterSpecialists(),
      unlockedResearch: [],
      claimedMissionIds: [],
      dailyStreakDay: 0,
      lastDailyClaimDate: null,
      lastDailyWarpDate: null,
      totalPulls: 0,
      adBoostsUsed: 0,
      totalShares: 0,
      spentShares: 0,
      prestigeCount: 0,
      unlockedPrestigePerks: [],
      boosterInventory: { ...INITIAL_BOOSTER_INVENTORY },
      adCooldowns: {},
      activeTab: 'map',
      selectedBuildingId: null,
      activeCategory: 'all',
      buyMode: 'x1',
      activeEvent: null,
      vipOffer: null,
      nextVipInSec: nextVipDelay(),
      nextEventInSec: 42,
      autoSaveAccumulatorSec: 0,
      floatingGains: [],
      pendingOffline: null,
      pendingEraCelebration: null,
      pendingChestReveal: null,
      showMissionsModal: false,
      showMapsModal: false,
      integrityWarning: null,
    });
    saveSigned(get());
  },
}));
