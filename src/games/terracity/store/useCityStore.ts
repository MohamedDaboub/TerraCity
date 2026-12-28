import { create } from 'zustand';
import { adManager, useWalletStore } from '@core/index';
import {
  BUILDING_ORDER,
  INITIAL_BUILDING_LEVELS,
  INITIAL_CYCLE_STATES,
} from '../config/buildings';
import { MANAGERS } from '../config/managers';
import { DAILY_REWARDS, MISSIONS } from '../config/missions';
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
import type {
  BuildingBooleans,
  BuildingCategory,
  BuildingCycleState,
  BuildingId,
  BuildingLevels,
  BuyMode,
  ChestRevealResult,
  CityEvent,
  CitySaveData,
  EraCelebration,
  EraId,
  FloatingGain,
  NavTab,
  OfflineReport,
  OwnedSpecialist,
  ResearchNodeDefinition,
  SpecialistRarity,
} from '../types';

export const TERRACITY_SAVE_KEY = 'terracite_game_terracity_v2';
const LEGACY_V1_KEY = 'terracite_game_terracity_v1';
const SAVE_VERSION = 2;
const INITIAL_BUDGET = 120;
const AUTO_SAVE_INTERVAL_SEC = 5;

const INITIAL_MANAGERS: BuildingBooleans = {
  residential: false,
  commercial: false,
  defense: false,
  station: false,
  port: false,
  airport: false,
  energy: false,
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
  return {
    residential: { ...INITIAL_CYCLE_STATES.residential },
    commercial: { ...INITIAL_CYCLE_STATES.commercial },
    defense: { ...INITIAL_CYCLE_STATES.defense },
    station: { ...INITIAL_CYCLE_STATES.station },
    port: { ...INITIAL_CYCLE_STATES.port },
    airport: { ...INITIAL_CYCLE_STATES.airport },
    energy: { ...INITIAL_CYCLE_STATES.energy },
    research: { ...INITIAL_CYCLE_STATES.research },
    cityhall: { ...INITIAL_CYCLE_STATES.cityhall },
  };
}

function readSave(): CitySaveData | null {
  try {
    const raw = window.localStorage.getItem(TERRACITY_SAVE_KEY);
    if (!raw) {
      // Migration douce depuis la sauvegarde v1
      const legacy = window.localStorage.getItem(LEGACY_V1_KEY);
      if (!legacy) return null;
      const parsed = JSON.parse(legacy) as {
        budget?: number;
        levels?: Partial<BuildingLevels>;
        highestEraUnlocked?: EraId;
      };
      const levels: BuildingLevels = { ...INITIAL_BUILDING_LEVELS };
      for (const id of BUILDING_ORDER) {
        const val = parsed.levels?.[id];
        if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
          levels[id] = Math.floor(val);
        }
      }
      return {
        version: SAVE_VERSION,
        budget: Math.max(INITIAL_BUDGET, parsed.budget ?? INITIAL_BUDGET),
        totalEarned: Math.max(INITIAL_BUDGET, parsed.budget ?? INITIAL_BUDGET),
        researchPoints: 5,
        levels,
        managersHired: { ...INITIAL_MANAGERS },
        cycles: cloneInitialCycles(),
        specialists: {
          foreman: {
            id: 'foreman',
            rank: 1,
            copies: 0,
            assignedBuildingId: null,
            slotIndex: null,
          },
        },
        unlockedResearch: [],
        claimedMissionIds: [],
        dailyStreakDay: 0,
        lastDailyClaimDate: null,
        totalPulls: 0,
        highestEraUnlocked: parsed.highestEraUnlocked ?? 1,
        lastSavedAt: Date.now(),
        totalPlayTimeSec: 0,
        eventsHandled: 0,
        boostMultiplier: 1,
        boostRemainingSec: 0,
        boostTotalSec: AD_BOOST_DURATION_SEC,
        adBoostsUsed: 0,
      };
    }

    const parsed = JSON.parse(raw) as Partial<CitySaveData>;
    if (!parsed || typeof parsed.budget !== 'number' || !parsed.levels) return null;

    const levels: BuildingLevels = { ...INITIAL_BUILDING_LEVELS };
    const managersHired: BuildingBooleans = { ...INITIAL_MANAGERS };
    const cycles = cloneInitialCycles();

    for (const id of BUILDING_ORDER) {
      const lv = parsed.levels[id];
      if (typeof lv === 'number' && Number.isFinite(lv) && lv >= 0) {
        levels[id] = Math.floor(lv);
      }
      if (parsed.managersHired && typeof parsed.managersHired[id] === 'boolean') {
        managersHired[id] = parsed.managersHired[id];
      }
      const cy = parsed.cycles?.[id];
      if (cy && typeof cy.progress === 'number') {
        cycles[id] = {
          progress: Math.min(1, Math.max(0, cy.progress)),
          isRunning: Boolean(cy.isRunning),
          readyToCollect: Boolean(cy.readyToCollect),
        };
      }
    }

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

    const highestEra: EraId =
      parsed.highestEraUnlocked === 1 ||
      parsed.highestEraUnlocked === 2 ||
      parsed.highestEraUnlocked === 3 ||
      parsed.highestEraUnlocked === 4
        ? parsed.highestEraUnlocked
        : getEraForPopulation(getPopulation(levels)).id;

    return {
      version: SAVE_VERSION,
      budget: Math.max(0, parsed.budget),
      totalEarned: Math.max(0, parsed.totalEarned ?? parsed.budget),
      researchPoints: Math.max(0, parsed.researchPoints ?? 0),
      levels,
      managersHired,
      cycles,
      specialists,
      unlockedResearch: Array.isArray(parsed.unlockedResearch)
        ? parsed.unlockedResearch.filter((id) => Boolean(RESEARCH_BY_ID[id]))
        : [],
      claimedMissionIds: Array.isArray(parsed.claimedMissionIds) ? parsed.claimedMissionIds : [],
      dailyStreakDay: Math.max(0, parsed.dailyStreakDay ?? 0),
      lastDailyClaimDate: parsed.lastDailyClaimDate ?? null,
      totalPulls: Math.max(0, parsed.totalPulls ?? 0),
      highestEraUnlocked: highestEra,
      lastSavedAt: typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : Date.now(),
      totalPlayTimeSec: Math.max(0, parsed.totalPlayTimeSec ?? 0),
      eventsHandled: Math.max(0, parsed.eventsHandled ?? 0),
      boostMultiplier:
        parsed.boostMultiplier === 2 || parsed.boostMultiplier === 5
          ? parsed.boostMultiplier
          : 1,
      boostRemainingSec: Math.max(0, parsed.boostRemainingSec ?? 0),
      boostTotalSec: Math.max(AD_BOOST_DURATION_SEC, parsed.boostTotalSec ?? AD_BOOST_DURATION_SEC),
      adBoostsUsed: Math.max(0, parsed.adBoostsUsed ?? 0),
    };
  } catch {
    return null;
  }
}

function writeSave(state: CitySaveData): void {
  try {
    window.localStorage.setItem(TERRACITY_SAVE_KEY, JSON.stringify(state));
  } catch {
    // Stockage saturé : ne pas bloquer la boucle de jeu
  }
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

interface CityStoreState {
  // État durable sauvegardé
  budget: number;
  totalEarned: number;
  researchPoints: number;
  levels: BuildingLevels;
  managersHired: BuildingBooleans;
  cycles: Record<BuildingId, BuildingCycleState>;
  specialists: Record<string, OwnedSpecialist>;
  unlockedResearch: ResearchNodeDefinition['id'][];
  claimedMissionIds: string[];
  dailyStreakDay: number;
  lastDailyClaimDate: string | null;
  totalPulls: number;
  highestEraUnlocked: EraId;
  totalPlayTimeSec: number;
  eventsHandled: number;
  boostMultiplier: 1 | 2 | 5;
  boostRemainingSec: number;
  boostTotalSec: number;
  adBoostsUsed: number;

  // État UI transitoire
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
  lastUpgradedId: BuildingId | null;
  lastUpgradedAt: number;
  lastTappedId: BuildingId | null;
  lastTappedAt: number;
  isAdLoading: boolean;

  // Actions navigation & UI
  hydrate: () => void;
  persistNow: () => void;
  setActiveTab: (tab: NavTab) => void;
  selectBuilding: (id: BuildingId | null) => void;
  setCategory: (category: BuildingCategory) => void;
  setBuyMode: (mode: BuyMode) => void;
  setShowMissionsModal: (open: boolean) => void;
  dismissChestReveal: () => void;
  dismissEraCelebration: () => void;
  dismissActiveEvent: () => void;
  pushFloatingGain: (
    text: string,
    x: number,
    y: number,
    tone: FloatingGain['tone']
  ) => void;
  removeFloatingGain: (id: string) => void;

  // Boucle de jeu
  tick: (dtSec: number) => void;
  interactBuilding: (id: BuildingId, screenX?: number, screenY?: number) => void;
  collectOrStartBuilding: (id: BuildingId, screenX?: number, screenY?: number) => boolean;
  upgradeBuilding: (id: BuildingId, screenX?: number, screenY?: number) => boolean;

  // Managers & Spécialistes
  hireManager: (buildingId: BuildingId) => boolean;
  recruitSpecialistWithCash: () => ChestRevealResult | null;
  recruitSpecialistWithAd: () => Promise<ChestRevealResult | null>;
  recruitSpecialistWithHubCoins: () => ChestRevealResult | null;
  assignSpecialist: (specialistId: string, buildingId: BuildingId, slotIndex: 0 | 1) => boolean;
  unassignSpecialist: (specialistId: string) => void;

  // Recherche, Missions, Daily & Boosts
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

function toSaveData(state: CityStoreState): CitySaveData {
  return {
    version: SAVE_VERSION,
    budget: state.budget,
    totalEarned: state.totalEarned,
    researchPoints: state.researchPoints,
    levels: state.levels,
    managersHired: state.managersHired,
    cycles: state.cycles,
    specialists: state.specialists,
    unlockedResearch: state.unlockedResearch,
    claimedMissionIds: state.claimedMissionIds,
    dailyStreakDay: state.dailyStreakDay,
    lastDailyClaimDate: state.lastDailyClaimDate,
    totalPulls: state.totalPulls,
    highestEraUnlocked: state.highestEraUnlocked,
    lastSavedAt: Date.now(),
    totalPlayTimeSec: state.totalPlayTimeSec,
    eventsHandled: state.eventsHandled,
    boostMultiplier: state.boostRemainingSec > 0 ? state.boostMultiplier : 1,
    boostRemainingSec: state.boostRemainingSec,
    boostTotalSec: state.boostTotalSec,
    adBoostsUsed: state.adBoostsUsed,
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
        [rolled.id]: {
          id: rolled.id,
          rank: 1,
          copies: 0,
          assignedBuildingId: null,
          slotIndex: null,
        },
      },
      reveal: {
        specialistId: rolled.id,
        isDuplicate: false,
        newRank: 1,
        sourceLabel,
      },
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
    next: {
      ...current,
      [rolled.id]: {
        ...existing,
        rank,
        copies,
      },
    },
    reveal: {
      specialistId: rolled.id,
      isDuplicate: true,
      newRank: rank,
      sourceLabel,
    },
  };
}

/**
 * Store Zustand complet de TerraCity Idle (Tycoon).
 * Gère les 9 infrastructures, cycles manuels/auto, Managers, Spécialistes (×1,5..×20),
 * arbre de Recherche, missions, récompenses quotidiennes et Boosts Pub/Hub.
 *
 * TODO(CODEX): Connecter les achats premium / sauvegarde cloud en Phase 2.
 */
export const useCityStore = create<CityStoreState>((set, get) => ({
  budget: INITIAL_BUDGET,
  totalEarned: INITIAL_BUDGET,
  researchPoints: 5,
  levels: { ...INITIAL_BUILDING_LEVELS },
  managersHired: { ...INITIAL_MANAGERS },
  cycles: cloneInitialCycles(),
  specialists: createStarterSpecialists(),
  unlockedResearch: [],
  claimedMissionIds: [],
  dailyStreakDay: 0,
  lastDailyClaimDate: null,
  totalPulls: 0,
  highestEraUnlocked: 1,
  totalPlayTimeSec: 0,
  eventsHandled: 0,
  boostMultiplier: 1,
  boostRemainingSec: 0,
  boostTotalSec: AD_BOOST_DURATION_SEC,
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

    const elapsedSec = Math.max(0, (Date.now() - saved.lastSavedAt) / 1000);
    const offlineReport = calculateOfflineReport({
      levels: saved.levels,
      managersHired: saved.managersHired,
      specialists: saved.specialists,
      unlockedResearch: saved.unlockedResearch,
      elapsedSec,
    });

    const boostRemaining = Math.max(
      0,
      saved.boostRemainingSec - Math.min(elapsedSec, saved.boostRemainingSec)
    );

    set({
      budget: saved.budget,
      totalEarned: saved.totalEarned,
      researchPoints: saved.researchPoints,
      levels: saved.levels,
      managersHired: saved.managersHired,
      cycles: saved.cycles,
      specialists: saved.specialists,
      unlockedResearch: saved.unlockedResearch,
      claimedMissionIds: saved.claimedMissionIds,
      dailyStreakDay: saved.dailyStreakDay,
      lastDailyClaimDate: saved.lastDailyClaimDate,
      totalPulls: saved.totalPulls,
      highestEraUnlocked: saved.highestEraUnlocked,
      totalPlayTimeSec: saved.totalPlayTimeSec,
      eventsHandled: saved.eventsHandled,
      boostMultiplier: boostRemaining > 0 ? saved.boostMultiplier : 1,
      boostRemainingSec: boostRemaining,
      boostTotalSec: saved.boostTotalSec,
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
  dismissChestReveal: () => set({ pendingChestReveal: null }),
  dismissEraCelebration: () => set({ pendingEraCelebration: null }),
  dismissActiveEvent: () => set({ activeEvent: null }),

  pushFloatingGain: (text, x, y, tone) => {
    const id = makeGainId();
    set((state) => ({
      floatingGains: [...state.floatingGains.slice(-12), { id, text, x, y, tone }],
    }));
  },

  removeFloatingGain: (id) =>
    set((state) => ({
      floatingGains: state.floatingGains.filter((g) => g.id !== id),
    })),

  tick: (dtSec) => {
    const dt = Math.min(Math.max(0, dtSec), 5);
    if (dt <= 0) return;

    const state = get();
    const activeBoostMult: 1 | 2 | 5 =
      state.boostRemainingSec > 0 ? state.boostMultiplier : 1;
    const eventMult = state.activeEvent?.incomeMultiplier ?? 1;

    let cashGained = 0;
    let rpGained = 0;
    let cyclesChanged = false;
    const nextCycles: Record<BuildingId, BuildingCycleState> = { ...state.cycles };

    for (const id of BUILDING_ORDER) {
      if (state.levels[id] <= 0) continue;
      const cur = nextCycles[id];
      const hasManager = state.managersHired[id];

      // Si pas de manager et déjà prêt à récolter, on attend le clic joueur
      if (!hasManager && (cur.readyToCollect || !cur.isRunning)) {
        continue;
      }

      const breakdown = getBuildingCycleBreakdown({
        buildingId: id,
        levels: state.levels,
        specialists: state.specialists,
        unlockedResearch: state.unlockedResearch,
        boostMultiplier: activeBoostMult,
        eventIncomeMultiplier: eventMult,
      });

      const deltaProgress = dt / breakdown.effectiveCycleSec;
      const totalProgress = cur.progress + deltaProgress;
      cyclesChanged = true;

      if (hasManager) {
        const completedCycles = Math.floor(totalProgress);
        if (completedCycles > 0) {
          cashGained += breakdown.payoutPerCycle * completedCycles;
          rpGained += breakdown.rpPerCycle * completedCycles;
        }
        nextCycles[id] = {
          progress: totalProgress - completedCycles,
          isRunning: true,
          readyToCollect: false,
        };
      } else if (totalProgress >= 1) {
        nextCycles[id] = {
          progress: 1,
          isRunning: false,
          readyToCollect: true,
        };
      } else {
        nextCycles[id] = {
          progress: totalProgress,
          isRunning: true,
          readyToCollect: false,
        };
      }
    }

    let nextBoostRemaining = Math.max(0, state.boostRemainingSec - dt);
    let nextBoostMult: 1 | 2 | 5 = nextBoostRemaining > 0 ? state.boostMultiplier : 1;

    let nextEvent = state.activeEvent;
    let nextEventCountdown = state.nextEventInSec - dt;
    let nextEventsHandled = state.eventsHandled;

    if (nextEvent) {
      const remaining = nextEvent.remainingSec - dt;
      nextEvent = remaining > 0 ? { ...nextEvent, remainingSec: remaining } : null;
    }

    if (!nextEvent && nextEventCountdown <= 0) {
      const defPct = getDefensePercent(state.levels);
      const refRate = getCityIncomeSummary({
        levels: state.levels,
        managersHired: state.managersHired,
        specialists: state.specialists,
        unlockedResearch: state.unlockedResearch,
        boostMultiplier: nextBoostMult,
      }).totalPotentialPerSec;
      const generated = generateRandomCityEvent(defPct, Math.max(6, refRate));
      nextEvent = generated;
      nextEventCountdown = nextEventDelay();
      nextEventsHandled += 1;
      if (generated.cashDelta > 0) {
        cashGained += generated.cashDelta;
      }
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

    if (shouldSave) {
      writeSave(toSaveData(get()));
    }
  },

  interactBuilding: (id, screenX = 50, screenY = 44) => {
    const state = get();
    set({ selectedBuildingId: id, lastTappedId: id, lastTappedAt: Date.now() });

    if (state.levels[id] <= 0) return;

    // Si pas de manager et prêt ou à l'arrêt : récolte ou démarre le cycle !
    if (!state.managersHired[id]) {
      get().collectOrStartBuilding(id, screenX, screenY);
    }
  },

  collectOrStartBuilding: (id, screenX = 50, screenY = 44) => {
    const state = get();
    if (state.levels[id] <= 0) return false;
    const cur = state.cycles[id];

    // Si prêt à récolter : verse la récompense ET relance immédiatement le cycle suivant
    if (cur.readyToCollect) {
      const breakdown = getBuildingCycleBreakdown({
        buildingId: id,
        levels: state.levels,
        specialists: state.specialists,
        unlockedResearch: state.unlockedResearch,
        boostMultiplier: state.boostRemainingSec > 0 ? state.boostMultiplier : 1,
        eventIncomeMultiplier: state.activeEvent?.incomeMultiplier ?? 1,
      });

      set({
        budget: state.budget + breakdown.payoutPerCycle,
        totalEarned: state.totalEarned + breakdown.payoutPerCycle,
        researchPoints: state.researchPoints + breakdown.rpPerCycle,
        cycles: {
          ...state.cycles,
          [id]: { progress: 0, isRunning: true, readyToCollect: false },
        },
        lastTappedId: id,
        lastTappedAt: Date.now(),
      });

      get().pushFloatingGain(
        `+${formatMoney(breakdown.payoutPerCycle)}`,
        screenX,
        screenY,
        'cash'
      );
      if (breakdown.rpPerCycle > 0) {
        get().pushFloatingGain(
          `+${breakdown.rpPerCycle} PR`,
          Math.min(86, screenX + 10),
          Math.max(20, screenY - 6),
          'rp'
        );
      }
      writeSave(toSaveData(get()));
      return true;
    }

    // Sinon si arrêté : démarre le cycle
    if (!cur.isRunning) {
      set({
        cycles: {
          ...state.cycles,
          [id]: { progress: 0, isRunning: true, readyToCollect: false },
        },
        lastTappedId: id,
        lastTappedAt: Date.now(),
      });
      return true;
    }

    // Déjà en cours sans manager : un tap accélère le cycle de +18 % !
    const boostedProgress = Math.min(1, cur.progress + 0.18);
    set({
      cycles: {
        ...state.cycles,
        [id]: {
          progress: boostedProgress,
          isRunning: boostedProgress < 1,
          readyToCollect: boostedProgress >= 1,
        },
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
      state.buyMode
    );

    if (!bulk.canAfford || bulk.count <= 0) return false;

    const nextLevels: BuildingLevels = {
      ...state.levels,
      [id]: currentLevel + bulk.count,
    };

    const nextCycles = { ...state.cycles };
    if (currentLevel === 0) {
      nextCycles[id] = { progress: 0, isRunning: true, readyToCollect: false };
    }

    const nextPop = getPopulation(nextLevels);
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
          .addCoins(coinsAwarded, `TerraCity : ${nextEra.name} atteinte`);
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

    get().pushFloatingGain(
      currentLevel === 0 ? `Construit !` : `Niv. ${nextLevels[id]}`,
      screenX,
      screenY,
      'hub'
    );
    writeSave(toSaveData(get()));
    return true;
  },

  hireManager: (buildingId) => {
    const state = get();
    if (state.managersHired[buildingId]) return false;
    if (state.levels[buildingId] <= 0) return false;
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
    get().pushFloatingGain(`Auto-collecte !`, 50, 38, 'defense');
    writeSave(toSaveData(get()));
    return true;
  },

  recruitSpecialistWithCash: () => {
    const state = get();
    const cost = getCashRecruitCost(state.totalPulls);
    if (state.budget < cost) return null;

    const { next, reveal } = grantSpecialist(
      state.specialists,
      'common',
      'Recrutement Standard ($)'
    );
    set({
      budget: state.budget - cost,
      specialists: next,
      totalPulls: state.totalPulls + 1,
      pendingChestReveal: reveal,
    });
    writeSave(toSaveData(get()));
    return reveal;
  },

  recruitSpecialistWithAd: async () => {
    if (get().isAdLoading) return null;
    set({ isAdLoading: true });
    try {
      const res = await adManager.showRewarded(
        'terracity_specialist_chest',
        'Coffre Spécialiste (Rare garanti possible)'
      );
      if (!res.rewarded) return null;
      const state = get();
      const { next, reveal } = grantSpecialist(
        state.specialists,
        'rare',
        'Coffre Sponsorisé (Pub)'
      );
      set({
        specialists: next,
        totalPulls: state.totalPulls + 1,
        pendingChestReveal: reveal,
      });
      writeSave(toSaveData(get()));
      return reveal;
    } finally {
      set({ isAdLoading: false });
    }
  },

  recruitSpecialistWithHubCoins: () => {
    const spent = useWalletStore
      .getState()
      .spendCoins(HUB_EPIC_CHEST_COST, 'TerraCity : Coffre Épique');
    if (!spent) return null;

    const state = get();
    const { next, reveal } = grantSpecialist(
      state.specialists,
      'epic',
      'Coffre Épique (Hub)'
    );
    set({
      specialists: next,
      totalPulls: state.totalPulls + 1,
      pendingChestReveal: reveal,
    });
    writeSave(toSaveData(get()));
    return reveal;
  },

  assignSpecialist: (specialistId, buildingId, slotIndex) => {
    const state = get();
    const owned = state.specialists[specialistId];
    if (!owned) return false;
    const unlockedSlots = getUnlockedSpecialistSlots(
      state.levels[buildingId],
      state.unlockedResearch
    );
    if (slotIndex >= unlockedSlots) return false;

    const next: Record<string, OwnedSpecialist> = { ...state.specialists };

    // Libère l'occupant éventuel de l'emplacement cible
    for (const [key, sp] of Object.entries(next)) {
      if (
        sp.assignedBuildingId === buildingId &&
        sp.slotIndex === slotIndex &&
        key !== specialistId
      ) {
        next[key] = { ...sp, assignedBuildingId: null, slotIndex: null };
      }
    }

    next[specialistId] = {
      ...owned,
      assignedBuildingId: buildingId,
      slotIndex,
    };

    set({ specialists: next });
    writeSave(toSaveData(get()));
    return true;
  },

  unassignSpecialist: (specialistId) => {
    const state = get();
    const owned = state.specialists[specialistId];
    if (!owned) return;
    set({
      specialists: {
        ...state.specialists,
        [specialistId]: { ...owned, assignedBuildingId: null, slotIndex: null },
      },
    });
    writeSave(toSaveData(get()));
  },

  unlockResearch: (id) => {
    const state = get();
    if (state.unlockedResearch.includes(id)) return false;
    const node = RESEARCH_BY_ID[id];
    if (!node) return false;
    if (node.requires && !state.unlockedResearch.includes(node.requires)) return false;
    if (state.researchPoints < node.costRp) return false;

    set({
      researchPoints: state.researchPoints - node.costRp,
      unlockedResearch: [...state.unlockedResearch, id],
    });
    get().pushFloatingGain(`${node.effectLabel} !`, 50, 36, 'rp');
    writeSave(toSaveData(get()));
    return true;
  },

  getMissionProgress: (missionId) => {
    const state = get();
    switch (missionId) {
      case 'build_defense':
        return state.levels.defense;
      case 'hire_first_manager':
        return BUILDING_ORDER.filter((id) => state.managersHired[id]).length;
      case 'assign_specialist':
        return Object.values(state.specialists).filter((s) => s.assignedBuildingId !== null)
          .length;
      case 'build_station':
        return state.levels.station;
      case 'reach_era_2':
        return getPopulation(state.levels);
      case 'build_port':
        return state.levels.port;
      case 'build_airport':
        return state.levels.airport;
      case 'use_ad_boost':
        return state.adBoostsUsed;
      default:
        return 0;
    }
  },

  claimMission: (missionId) => {
    const state = get();
    if (state.claimedMissionIds.includes(missionId)) return false;
    const mission = MISSIONS.find((m) => m.id === missionId);
    if (!mission) return false;
    if (get().getMissionProgress(missionId) < mission.target) return false;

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
      useWalletStore
        .getState()
        .addCoins(mission.rewardAmount, `Mission : ${mission.title}`);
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
        const res = await adManager.showRewarded(
          'terracity_daily_x2',
          'Doubler la récompense quotidienne'
        );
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

    set({
      dailyStreakDay: nextDay,
      lastDailyClaimDate: todayIsoDate(),
      specialists,
      pendingChestReveal: reveal,
    });
    get().pushFloatingGain(`+${coins} pièces Hub`, 50, 35, 'hub');
    writeSave(toSaveData(get()));
    return true;
  },

  activateAdBoost: async () => {
    if (get().isAdLoading) return false;
    set({ isAdLoading: true });
    try {
      const res = await adManager.showRewarded(
        'terracity_boost_x2',
        'Boost revenus ×2 (2 min)'
      );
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
    const ok = useWalletStore
      .getState()
      .spendCoins(HUB_X5_BOOST_COST, 'TerraCity : Boost ×5 (3 min)');
    if (!ok) return false;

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
        const res = await adManager.showRewarded(
          'terracity_offline_x2',
          'Doubler les gains hors-ligne'
        );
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
    if (!evt || !evt.canResolveEarly) return false;
    if (state.budget < evt.resolveCost) return false;

    set({
      budget: state.budget - evt.resolveCost,
      activeEvent: null,
      eventsHandled: state.eventsHandled + 1,
    });
    get().pushFloatingGain('Sécurité rétablie', 50, 30, 'defense');
    writeSave(toSaveData(get()));
    return true;
  },

  resetCity: () => {
    set({
      budget: INITIAL_BUDGET,
      totalEarned: INITIAL_BUDGET,
      researchPoints: 5,
      levels: { ...INITIAL_BUILDING_LEVELS },
      managersHired: { ...INITIAL_MANAGERS },
      cycles: cloneInitialCycles(),
      specialists: createStarterSpecialists(),
      unlockedResearch: [],
      claimedMissionIds: [],
      dailyStreakDay: 0,
      lastDailyClaimDate: null,
      totalPulls: 0,
      highestEraUnlocked: 1,
      totalPlayTimeSec: 0,
      eventsHandled: 0,
      boostMultiplier: 1,
      boostRemainingSec: 0,
      boostTotalSec: AD_BOOST_DURATION_SEC,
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
    });
    writeSave(toSaveData(get()));
  },
}));
