import { create } from 'zustand';
import { adManager, useWalletStore } from '@core/index';
import {
  BUILDING_ORDER,
  INITIAL_BUILDING_LEVELS,
  INITIAL_CYCLE_STATES,
  INITIAL_MODULES_STATE,
} from '../config/buildings';
import { MANAGERS } from '../config/managers';
import { DAILY_REWARDS, MISSIONS } from '../config/missions';
import { BUILDING_MODULES, getModuleUpgradeCost } from '../config/modules';
import { RESEARCH_BY_ID } from '../config/research';
import {
  getCashRecruitCost,
  getCopiesForNextRank,
  rollSpecialist,
  SPECIALIST_BY_ID,
} from '../config/specialists';
import { generateRandomCityEvent } from '../engine/events';
import { formatMoney } from '../engine/format';
import {
  AD_BOOST_DURATION_SEC,
  calculateOfflineReport,
  getBuildingCycleBreakdown,
  getBulkUpgradeCost,
  getCityIncomeSummary,
  getDefensePercent,
  getEraById,
  getEraForPopulation,
  getPopulation,
  getUnlockedSpecialistSlots,
  HUB_EPIC_CHEST_COST,
  HUB_X5_BOOST_COST,
  HUB_X5_BOOST_DURATION_SEC,
} from '../engine/formulas';
import { getMapDefinition, MAPS_REGISTRY, type MapId } from '../maps/mapsRegistry';
import type {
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
  MapProgressSnapshot,
  NavTab,
  OfflineReport,
  OwnedSpecialist,
  ResearchNodeDefinition,
  SpecialistRarity,
} from '../types';

export const TERRACITY_SAVE_KEY = 'terracite_game_terracity_v4';
const LEGACY_KEYS = [
  'terracite_game_terracity_v3',
  'terracite_game_terracity_v2',
  'terracite_game_terracity_v1',
];
const SAVE_VERSION = 4;
const INITIAL_BUDGET = 160;
const AUTO_SAVE_INTERVAL_SEC = 5;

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

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function nextEventDelay(): number {
  return 48 + Math.random() * 28;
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

function createFreshMapSnapshot(mapId: MapId): MapProgressSnapshot {
  const def = getMapDefinition(mapId);
  return {
    budget: Math.max(INITIAL_BUDGET, def.startingBudget),
    totalEarned: Math.max(INITIAL_BUDGET, def.startingBudget),
    researchPoints: 5,
    levels: { ...INITIAL_BUILDING_LEVELS },
    modules: cloneInitialModules(),
    managersHired: { ...INITIAL_MANAGERS },
    cycles: cloneInitialCycles(),
    highestEraUnlocked: 1,
    totalPlayTimeSec: 0,
    eventsHandled: 0,
    boostMultiplier: 1,
    boostRemainingSec: 0,
    boostTotalSec: AD_BOOST_DURATION_SEC,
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
    foreman: {
      id: 'foreman',
      rank: 1,
      copies: 0,
      assignedBuildingId: null,
      slotIndex: null,
    },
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

  for (const id of BUILDING_ORDER) {
    const lv = raw.levels?.[id];
    if (typeof lv === 'number' && Number.isFinite(lv) && lv >= 0) levels[id] = Math.floor(lv);
    if (raw.managersHired && typeof raw.managersHired[id] === 'boolean') {
      managersHired[id] = raw.managersHired[id];
    }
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
  }

  // S'assurer que le barrage est au moins Niv. 1 sur les saves migrées pour éviter un blackout immédiat
  if (levels.dam < 1) levels.dam = 1;

  return {
    budget: Math.max(0, raw.budget ?? base.budget),
    totalEarned: Math.max(0, raw.totalEarned ?? base.totalEarned),
    researchPoints: Math.max(0, raw.researchPoints ?? base.researchPoints),
    levels,
    modules,
    managersHired,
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
    boostMultiplier: raw.boostMultiplier === 2 || raw.boostMultiplier === 5 ? raw.boostMultiplier : 1,
    boostRemainingSec: Math.max(0, raw.boostRemainingSec ?? 0),
    boostTotalSec: Math.max(AD_BOOST_DURATION_SEC, raw.boostTotalSec ?? AD_BOOST_DURATION_SEC),
    lastSavedAt: typeof raw.lastSavedAt === 'number' ? raw.lastSavedAt : Date.now(),
    assignments: raw.assignments && typeof raw.assignments === 'object' ? raw.assignments : {},
  };
}

function readSave(): CitySaveData | null {
  try {
    const rawV4 = window.localStorage.getItem(TERRACITY_SAVE_KEY);
    const legacyRaw = !rawV4
      ? LEGACY_KEYS.map((k) => window.localStorage.getItem(k)).find(Boolean) ?? null
      : null;
    const raw = rawV4 ?? legacyRaw;
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<CitySaveData>;
    const activeMapId: MapId =
      parsed.activeMapId && MAPS_REGISTRY[parsed.activeMapId] ? parsed.activeMapId : 'valley';
    const unlockedMapIds: MapId[] = Array.isArray(parsed.unlockedMapIds)
      ? Array.from(new Set(['valley' as MapId, ...parsed.unlockedMapIds.filter((id) => Boolean(MAPS_REGISTRY[id]))]))
      : ['valley'];

    const specialists: Record<string, OwnedSpecialist> = {};
    if (parsed.specialists && typeof parsed.specialists === 'object') {
      for (const [id, entry] of Object.entries(parsed.specialists)) {
        if (entry && SPECIALIST_BY_ID[id]) {
          specialists[id] = {
            id,
            rank: Math.max(1, Math.floor(entry.rank ?? 1)),
            copies: Math.max(0, Math.floor(entry.copies ?? 0)),
            assignedBuildingId: entry.assignedBuildingId ?? null,
            slotIndex: entry.slotIndex === 0 || entry.slotIndex === 1 ? entry.slotIndex : null,
          };
        }
      }
    }

    const mapsState: Record<MapId, MapProgressSnapshot> = parsed.mapsState
      ? {
          valley: sanitizeSnapshot(parsed.mapsState.valley, 'valley'),
          bay: sanitizeSnapshot(parsed.mapsState.bay, 'bay'),
          plateau: sanitizeSnapshot(parsed.mapsState.plateau, 'plateau'),
        }
      : {
          valley: sanitizeSnapshot(
            {
              budget: parsed.budget,
              totalEarned: parsed.totalEarned,
              researchPoints: parsed.researchPoints,
              levels: parsed.levels,
              managersHired: parsed.managersHired,
              cycles: parsed.cycles,
              highestEraUnlocked: parsed.highestEraUnlocked,
              lastSavedAt: parsed.lastSavedAt,
              assignments: extractAssignments(specialists),
            },
            'valley'
          ),
          bay: createFreshMapSnapshot('bay'),
          plateau: createFreshMapSnapshot('plateau'),
        };

    const activeSnap = mapsState[activeMapId];
    return {
      version: SAVE_VERSION,
      activeMapId,
      unlockedMapIds,
      mapsState,
      specialists: Object.keys(specialists).length > 0 ? specialists : createStarterSpecialists(),
      unlockedResearch: Array.isArray(parsed.unlockedResearch)
        ? parsed.unlockedResearch.filter((id) => Boolean(RESEARCH_BY_ID[id]))
        : [],
      claimedMissionIds: Array.isArray(parsed.claimedMissionIds) ? parsed.claimedMissionIds : [],
      dailyStreakDay: Math.max(0, parsed.dailyStreakDay ?? 0),
      lastDailyClaimDate: parsed.lastDailyClaimDate ?? null,
      totalPulls: Math.max(0, parsed.totalPulls ?? 0),
      adBoostsUsed: Math.max(0, parsed.adBoostsUsed ?? 0),
      ...activeSnap,
    };
  } catch {
    return null;
  }
}

function writeSave(state: CitySaveData): void {
  try {
    window.localStorage.setItem(TERRACITY_SAVE_KEY, JSON.stringify(state));
  } catch {
    // Stockage plein
  }
}

interface CityStoreState {
  activeMapId: MapId;
  unlockedMapIds: MapId[];
  mapsState: Record<MapId, MapProgressSnapshot>;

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

  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: ResearchNodeDefinition['id'][];
  claimedMissionIds: string[];
  dailyStreakDay: number;
  lastDailyClaimDate: string | null;
  totalPulls: number;
  adBoostsUsed: number;

  hydrated: boolean;
  activeTab: NavTab;
  selectedBuildingId: BuildingId | null;
  activeCategory: BuildingCategory;
  buyMode: BuyMode;
  activeEvent: CityEvent | null;
  nextEventInSec: number;
  autoSaveAccumulatorSec: number;
  floatingGains: FloatingGain[];
  pendingOffline: OfflineReport | null;
  pendingEraCelebration: EraCelebration | null;
  pendingChestReveal: ChestRevealResult | null;
  showMissionsModal: boolean;
  showMapsModal: boolean;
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
  switchMap: (mapId: MapId) => boolean;
  unlockMapWithHub: (mapId: MapId) => boolean;
  unlockMapDev: (mapId: MapId) => void;
  canUnlockMap: (mapId: MapId) => boolean;
  dismissChestReveal: () => void;
  dismissEraCelebration: () => void;
  dismissActiveEvent: () => void;
  pushFloatingGain: (text: string, x: number, y: number, tone: FloatingGain['tone']) => void;
  removeFloatingGain: (id: string) => void;

  tick: (dtSec: number) => void;
  interactBuilding: (id: BuildingId, screenX?: number, screenY?: number) => void;
  collectOrStartBuilding: (id: BuildingId, screenX?: number, screenY?: number) => boolean;
  upgradeBuilding: (id: BuildingId, screenX?: number, screenY?: number) => boolean;
  upgradeModule: (buildingId: BuildingId, moduleId: string) => boolean;
  hireManager: (buildingId: BuildingId) => boolean;
  recruitSpecialistWithCash: () => ChestRevealResult | null;
  recruitSpecialistWithAd: () => Promise<ChestRevealResult | null>;
  recruitSpecialistWithHubCoins: () => ChestRevealResult | null;
  assignSpecialist: (specialistId: string, buildingId: BuildingId, slotIndex: 0 | 1) => boolean;
  unassignSpecialist: (specialistId: string) => void;
  unlockResearch: (id: ResearchNodeDefinition['id']) => boolean;
  getMissionProgress: (missionId: string) => number;
  claimMission: (missionId: string) => boolean;
  canClaimDaily: () => boolean;
  claimDailyReward: (doubleWithAd: boolean) => Promise<boolean>;
  activateAdBoost: () => Promise<boolean>;
  activateHubX5Boost: () => boolean;
  claimOffline: (doubleWithAd: boolean) => Promise<void>;
  resolveActiveEvent: () => boolean;
  resetCity: () => void;
}

function buildActiveSnapshot(state: CityStoreState): MapProgressSnapshot {
  return {
    budget: state.budget,
    totalEarned: state.totalEarned,
    researchPoints: state.researchPoints,
    levels: state.levels,
    modules: state.modules,
    managersHired: state.managersHired,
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
    totalPulls: state.totalPulls,
    adBoostsUsed: state.adBoostsUsed,
    ...activeSnap,
  };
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
  researchPoints: 5,
  levels: { ...INITIAL_BUILDING_LEVELS },
  modules: cloneInitialModules(),
  managersHired: { ...INITIAL_MANAGERS },
  cycles: cloneInitialCycles(),
  highestEraUnlocked: 1,
  totalPlayTimeSec: 0,
  eventsHandled: 0,
  boostMultiplier: 1,
  boostRemainingSec: 0,
  boostTotalSec: AD_BOOST_DURATION_SEC,

  specialists: createStarterSpecialists(),
  unlockedResearch: [],
  claimedMissionIds: [],
  dailyStreakDay: 0,
  lastDailyClaimDate: null,
  totalPulls: 0,
  adBoostsUsed: 0,

  hydrated: false,
  activeTab: 'map',
  selectedBuildingId: null,
  activeCategory: 'all',
  buyMode: 'x1',
  activeEvent: null,
  nextEventInSec: 38,
  autoSaveAccumulatorSec: 0,
  floatingGains: [],
  pendingOffline: null,
  pendingEraCelebration: null,
  pendingChestReveal: null,
  showMissionsModal: false,
  showMapsModal: false,
  lastUpgradedId: null,
  lastUpgradedAt: 0,
  lastTappedId: null,
  lastTappedAt: 0,
  isAdLoading: false,

  hydrate: () => {
    if (get().hydrated) return;
    const saved = readSave();
    if (!saved) {
      set({ hydrated: true });
      writeSave(toSaveData(get()));
      return;
    }

    const activeSnap = saved.mapsState[saved.activeMapId];
    const elapsedSec = Math.max(0, (Date.now() - activeSnap.lastSavedAt) / 1000);
    const hydratedSpecialists = applyAssignments(saved.specialists, activeSnap.assignments);
    const offlineReport = calculateOfflineReport({
      levels: activeSnap.levels,
      modules: activeSnap.modules,
      managersHired: activeSnap.managersHired,
      specialists: hydratedSpecialists,
      unlockedResearch: saved.unlockedResearch,
      elapsedSec,
    });
    const boostRemaining = Math.max(
      0,
      activeSnap.boostRemainingSec - Math.min(elapsedSec, activeSnap.boostRemainingSec)
    );

    set({
      activeMapId: saved.activeMapId,
      unlockedMapIds: saved.unlockedMapIds,
      mapsState: saved.mapsState,
      budget: activeSnap.budget,
      totalEarned: activeSnap.totalEarned,
      researchPoints: activeSnap.researchPoints,
      levels: activeSnap.levels,
      modules: activeSnap.modules,
      managersHired: activeSnap.managersHired,
      cycles: activeSnap.cycles,
      highestEraUnlocked: activeSnap.highestEraUnlocked,
      totalPlayTimeSec: activeSnap.totalPlayTimeSec,
      eventsHandled: activeSnap.eventsHandled,
      boostMultiplier: boostRemaining > 0 ? activeSnap.boostMultiplier : 1,
      boostRemainingSec: boostRemaining,
      boostTotalSec: activeSnap.boostTotalSec,
      specialists: hydratedSpecialists,
      unlockedResearch: saved.unlockedResearch,
      claimedMissionIds: saved.claimedMissionIds,
      dailyStreakDay: saved.dailyStreakDay,
      lastDailyClaimDate: saved.lastDailyClaimDate,
      totalPulls: saved.totalPulls,
      adBoostsUsed: saved.adBoostsUsed,
      pendingOffline: offlineReport,
      hydrated: true,
    });
  },

  persistNow: () => writeSave(toSaveData(get())),
  setActiveTab: (tab) => set({ activeTab: tab }),
  selectBuilding: (id) => set({ selectedBuildingId: id }),
  setCategory: (category) => set({ activeCategory: category }),
  setBuyMode: (mode) => set({ buyMode: mode }),
  setShowMissionsModal: (open) => set({ showMissionsModal: open }),
  setShowMapsModal: (open) => set({ showMapsModal: open }),
  dismissChestReveal: () => set({ pendingChestReveal: null }),
  dismissEraCelebration: () => set({ pendingEraCelebration: null }),
  dismissActiveEvent: () => set({ activeEvent: null }),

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
    writeSave(toSaveData(get()));
    return true;
  },

  unlockMapDev: (mapId) => {
    const state = get();
    if (state.unlockedMapIds.includes(mapId)) return;
    set({ unlockedMapIds: [...state.unlockedMapIds, mapId] });
    writeSave(toSaveData(get()));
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
      if (eraOk) {
        set({ unlockedMapIds: [...state.unlockedMapIds, mapId] });
      } else {
        return false;
      }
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
    const targetSnap = nextMapsState[mapId] ?? createFreshMapSnapshot(mapId);
    const syncedSpecialists = applyAssignments(state.specialists, targetSnap.assignments);

    set({
      activeMapId: mapId,
      mapsState: nextMapsState,
      budget: targetSnap.budget,
      totalEarned: targetSnap.totalEarned,
      researchPoints: targetSnap.researchPoints,
      levels: targetSnap.levels,
      modules: targetSnap.modules,
      managersHired: targetSnap.managersHired,
      cycles: targetSnap.cycles,
      highestEraUnlocked: targetSnap.highestEraUnlocked,
      totalPlayTimeSec: targetSnap.totalPlayTimeSec,
      eventsHandled: targetSnap.eventsHandled,
      boostMultiplier: targetSnap.boostRemainingSec > 0 ? targetSnap.boostMultiplier : 1,
      boostRemainingSec: targetSnap.boostRemainingSec,
      boostTotalSec: targetSnap.boostTotalSec,
      specialists: syncedSpecialists,
      selectedBuildingId: null,
      activeEvent: null,
      showMapsModal: false,
      activeTab: 'map',
    });
    writeSave(toSaveData(get()));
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
    const state = get();
    const activeBoostMult: 1 | 2 | 5 = state.boostRemainingSec > 0 ? state.boostMultiplier : 1;
    const eventMult = state.activeEvent?.incomeMultiplier ?? 1;

    const summary = getCityIncomeSummary({
      levels: state.levels,
      modules: state.modules,
      managersHired: state.managersHired,
      specialists: state.specialists,
      unlockedResearch: state.unlockedResearch,
      boostMultiplier: activeBoostMult,
      eventIncomeMultiplier: eventMult,
      mapId: state.activeMapId,
    });

    // Vente continue du surplus électrique (MW > 0)
    let cashGained = summary.power.surplusBonusPerSec * activeBoostMult * dt;
    let rpGained = 0;
    let cyclesChanged = false;
    const nextCycles: Record<BuildingId, BuildingCycleState> = { ...state.cycles };

    for (const id of BUILDING_ORDER) {
      if (state.levels[id] <= 0) continue;
      const cur = nextCycles[id];
      const hasManager = state.managersHired[id];
      if (!hasManager && (cur.readyToCollect || !cur.isRunning)) continue;

      const breakdown = getBuildingCycleBreakdown({
        buildingId: id,
        levels: state.levels,
        modules: state.modules,
        specialists: state.specialists,
        unlockedResearch: state.unlockedResearch,
        boostMultiplier: activeBoostMult,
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
    const nextBoostMult: 1 | 2 | 5 = nextBoostRemaining > 0 ? state.boostMultiplier : 1;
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

    const nextSaveAcc = state.autoSaveAccumulatorSec + dt;
    const shouldSave = nextSaveAcc >= AUTO_SAVE_INTERVAL_SEC;

    set({
      budget: state.budget + cashGained,
      totalEarned: state.totalEarned + cashGained,
      researchPoints: state.researchPoints + rpGained,
      cycles: cyclesChanged ? nextCycles : state.cycles,
      boostRemainingSec: nextBoostRemaining,
      boostMultiplier: nextBoostMult,
      activeEvent: nextEvent,
      nextEventInSec: nextEventCountdown,
      eventsHandled: nextEventsHandled,
      totalPlayTimeSec: state.totalPlayTimeSec + dt,
      autoSaveAccumulatorSec: shouldSave ? 0 : nextSaveAcc,
    });

    if (shouldSave) writeSave(toSaveData(get()));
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

    if (cur.readyToCollect) {
      const breakdown = getBuildingCycleBreakdown({
        buildingId: id,
        levels: state.levels,
        modules: state.modules,
        specialists: state.specialists,
        unlockedResearch: state.unlockedResearch,
        boostMultiplier: state.boostRemainingSec > 0 ? state.boostMultiplier : 1,
        eventIncomeMultiplier: state.activeEvent?.incomeMultiplier ?? 1,
        mapId: state.activeMapId,
      });
      set({
        budget: state.budget + breakdown.payoutPerCycle,
        totalEarned: state.totalEarned + breakdown.payoutPerCycle,
        researchPoints: state.researchPoints + breakdown.rpPerCycle,
        cycles: { ...state.cycles, [id]: { progress: 0, isRunning: true, readyToCollect: false } },
        lastTappedId: id,
        lastTappedAt: Date.now(),
      });
      get().pushFloatingGain(`+${formatMoney(breakdown.payoutPerCycle)}`, screenX, screenY, 'cash');
      if (breakdown.rpPerCycle > 0) {
        get().pushFloatingGain(`+${breakdown.rpPerCycle} PR`, Math.min(86, screenX + 10), Math.max(20, screenY - 6), 'rp');
      }
      writeSave(toSaveData(get()));
      return true;
    }

    if (!cur.isRunning) {
      set({
        cycles: { ...state.cycles, [id]: { progress: 0, isRunning: true, readyToCollect: false } },
        lastTappedId: id,
        lastTappedAt: Date.now(),
      });
      return true;
    }

    const boosted = Math.min(1, cur.progress + 0.18);
    set({
      cycles: {
        ...state.cycles,
        [id]: { progress: boosted, isRunning: boosted < 1, readyToCollect: boosted >= 1 },
      },
      lastTappedId: id,
      lastTappedAt: Date.now(),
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
    if (!bulk.canAfford || bulk.count <= 0) return false;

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
      budget: Math.max(0, state.budget - bulk.totalCost),
      levels: nextLevels,
      cycles: nextCycles,
      highestEraUnlocked,
      pendingEraCelebration: celebration,
      selectedBuildingId: id,
      lastUpgradedId: id,
      lastUpgradedAt: Date.now(),
    });
    get().pushFloatingGain(currentLevel === 0 ? 'Construit !' : `Niv. ${nextLevels[id]}`, screenX, screenY, 'hub');
    writeSave(toSaveData(get()));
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

    const nextModules: BuildingModulesState = {
      ...state.modules,
      [buildingId]: { ...state.modules[buildingId], [moduleId]: curLv + 1 },
    };

    set({
      budget: state.budget - cost,
      modules: nextModules,
    });
    get().pushFloatingGain(`${modDef.name} N${curLv + 1}`, 50, 38, 'defense');
    writeSave(toSaveData(get()));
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
    writeSave(toSaveData(get()));
    return true;
  },

  recruitSpecialistWithCash: () => {
    const state = get();
    const cost = getCashRecruitCost(state.totalPulls);
    if (state.budget < cost) return null;
    const { next, reveal } = grantSpecialist(state.specialists, 'common', 'Recrutement Standard ($)');
    set({ budget: state.budget - cost, specialists: next, totalPulls: state.totalPulls + 1, pendingChestReveal: reveal });
    writeSave(toSaveData(get()));
    return reveal;
  },

  recruitSpecialistWithAd: async () => {
    if (get().isAdLoading) return null;
    set({ isAdLoading: true });
    try {
      const res = await adManager.showRewarded('terracity_specialist_chest', 'Coffre Spécialiste (Rare+ garanti)');
      if (!res.rewarded) return null;
      const state = get();
      const { next, reveal } = grantSpecialist(state.specialists, 'rare', 'Coffre Sponsorisé (Pub)');
      set({ specialists: next, totalPulls: state.totalPulls + 1, pendingChestReveal: reveal });
      writeSave(toSaveData(get()));
      return reveal;
    } finally {
      set({ isAdLoading: false });
    }
  },

  recruitSpecialistWithHubCoins: () => {
    if (!useWalletStore.getState().spendCoins(HUB_EPIC_CHEST_COST, 'TerraCity : Coffre Épique')) return null;
    const state = get();
    const { next, reveal } = grantSpecialist(state.specialists, 'epic', 'Coffre Épique (Hub)');
    set({ specialists: next, totalPulls: state.totalPulls + 1, pendingChestReveal: reveal });
    writeSave(toSaveData(get()));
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
    writeSave(toSaveData(get()));
    return true;
  },

  unassignSpecialist: (specialistId) => {
    const state = get();
    const owned = state.specialists[specialistId];
    if (!owned) return;
    set({
      specialists: { ...state.specialists, [specialistId]: { ...owned, assignedBuildingId: null, slotIndex: null } },
    });
    writeSave(toSaveData(get()));
  },

  unlockResearch: (id) => {
    const state = get();
    if (state.unlockedResearch.includes(id)) return false;
    const node = RESEARCH_BY_ID[id];
    if (!node || (node.requires && !state.unlockedResearch.includes(node.requires))) return false;
    if (state.researchPoints < node.costRp) return false;
    set({ researchPoints: state.researchPoints - node.costRp, unlockedResearch: [...state.unlockedResearch, id] });
    get().pushFloatingGain(`${node.effectLabel} !`, 50, 36, 'rp');
    writeSave(toSaveData(get()));
    return true;
  },

  getMissionProgress: (missionId) => {
    const state = get();
    switch (missionId) {
      case 'build_defense': return state.levels.defense;
      case 'hire_first_manager': return BUILDING_ORDER.filter((id) => state.managersHired[id]).length;
      case 'assign_specialist': return Object.values(state.specialists).filter((s) => s.assignedBuildingId !== null).length;
      case 'build_station': return state.levels.station;
      case 'reach_era_2': return getPopulation(state.levels, state.activeMapId, state.modules);
      case 'build_port': return state.levels.port;
      case 'build_airport': return state.levels.airport;
      case 'use_ad_boost': return state.adBoostsUsed;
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
    let rp = state.researchPoints;
    let specialists = state.specialists;
    let reveal: ChestRevealResult | null = state.pendingChestReveal;

    if (mission.rewardKind === 'cash') {
      budget += mission.rewardAmount;
      totalEarned += mission.rewardAmount;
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
      researchPoints: rp,
      specialists,
      pendingChestReveal: reveal,
      claimedMissionIds: [...state.claimedMissionIds, missionId],
    });
    writeSave(toSaveData(get()));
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
    writeSave(toSaveData(get()));
    return true;
  },

  activateAdBoost: async () => {
    if (get().isAdLoading) return false;
    set({ isAdLoading: true });
    try {
      const res = await adManager.showRewarded('terracity_boost_x2', 'Boost revenus ×2 (2 min)');
      if (!res.rewarded) return false;
      set((state) => ({
        boostMultiplier: state.boostRemainingSec > 0 && state.boostMultiplier === 5 ? 5 : 2,
        boostRemainingSec: Math.min(600, state.boostRemainingSec + AD_BOOST_DURATION_SEC),
        boostTotalSec:
          state.boostRemainingSec > 0 && state.boostMultiplier === 5
            ? HUB_X5_BOOST_DURATION_SEC
            : AD_BOOST_DURATION_SEC,
        adBoostsUsed: state.adBoostsUsed + 1,
      }));
      writeSave(toSaveData(get()));
      return true;
    } finally {
      set({ isAdLoading: false });
    }
  },

  activateHubX5Boost: () => {
    if (!useWalletStore.getState().spendCoins(HUB_X5_BOOST_COST, 'TerraCity : Boost ×5 (3 min)')) return false;
    set({
      boostMultiplier: 5,
      boostRemainingSec: HUB_X5_BOOST_DURATION_SEC,
      boostTotalSec: HUB_X5_BOOST_DURATION_SEC,
    });
    get().pushFloatingGain('BOOST ×5 ACTIF !', 50, 32, 'hub');
    writeSave(toSaveData(get()));
    return true;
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
      researchPoints: state.researchPoints + rp,
      pendingOffline: null,
    }));
    get().pushFloatingGain(`+${formatMoney(total)}`, 50, 34, 'cash');
    writeSave(toSaveData(get()));
  },

  resolveActiveEvent: () => {
    const state = get();
    const evt = state.activeEvent;
    if (!evt || !evt.canResolveEarly || state.budget < evt.resolveCost) return false;
    set({ budget: state.budget - evt.resolveCost, activeEvent: null, eventsHandled: state.eventsHandled + 1 });
    get().pushFloatingGain('Sécurité rétablie', 50, 30, 'defense');
    writeSave(toSaveData(get()));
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
      totalPulls: 0,
      adBoostsUsed: 0,
      activeTab: 'map',
      selectedBuildingId: null,
      activeCategory: 'all',
      buyMode: 'x1',
      activeEvent: null,
      nextEventInSec: 38,
      autoSaveAccumulatorSec: 0,
      floatingGains: [],
      pendingOffline: null,
      pendingEraCelebration: null,
      pendingChestReveal: null,
      showMissionsModal: false,
      showMapsModal: false,
    });
    writeSave(toSaveData(get()));
  },
}));
