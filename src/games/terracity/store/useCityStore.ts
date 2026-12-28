import { create } from 'zustand';
import { adManager, useWalletStore } from '@core/index';
import { BUILDING_ORDER, INITIAL_BUILDING_LEVELS } from '../config/buildings';
import { generateRandomCityEvent } from '../engine/events';
import { formatMoney } from '../engine/format';
import {
  AD_BOOST_DURATION_SEC,
  calculateOfflineReport,
  getBulkUpgradeCost,
  getDefensePercent,
  getEraById,
  getEraForPopulation,
  getIncomePerSecond,
  getPopulation,
  getTapIncome,
} from '../engine/formulas';
import type {
  BuildingCategory,
  BuildingId,
  BuildingLevels,
  BuyMode,
  CityEvent,
  CitySaveData,
  EraCelebration,
  EraId,
  FloatingGain,
  OfflineReport,
} from '../types';

export const TERRACITY_SAVE_KEY = 'terracite_game_terracity_v1';
const SAVE_VERSION = 1;
const INITIAL_BUDGET = 60;
const AUTO_SAVE_INTERVAL_SEC = 5;

function nextEventDelay(): number {
  return 42 + Math.random() * 26;
}

function readSave(): CitySaveData | null {
  try {
    const raw = window.localStorage.getItem(TERRACITY_SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CitySaveData>;
    if (!parsed || typeof parsed.budget !== 'number' || !parsed.levels) return null;

    const levels: BuildingLevels = { ...INITIAL_BUILDING_LEVELS };
    for (const id of BUILDING_ORDER) {
      const value = parsed.levels[id];
      if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
        levels[id] = Math.floor(value);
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
      levels,
      highestEraUnlocked: highestEra,
      lastSavedAt: typeof parsed.lastSavedAt === 'number' ? parsed.lastSavedAt : Date.now(),
      totalPlayTimeSec: Math.max(0, parsed.totalPlayTimeSec ?? 0),
      eventsHandled: Math.max(0, parsed.eventsHandled ?? 0),
      boostRemainingSec: Math.max(0, parsed.boostRemainingSec ?? 0),
      boostTotalSec: Math.max(AD_BOOST_DURATION_SEC, parsed.boostTotalSec ?? AD_BOOST_DURATION_SEC),
    };
  } catch {
    return null;
  }
}

function writeSave(state: CitySaveData): void {
  try {
    window.localStorage.setItem(TERRACITY_SAVE_KEY, JSON.stringify(state));
  } catch {
    // Quota plein ou stockage désactivé : ne pas bloquer la boucle de jeu
  }
}

function makeGainId(): string {
  return `g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

interface CityStoreState {
  // État durable sauvegardé
  budget: number;
  totalEarned: number;
  levels: BuildingLevels;
  highestEraUnlocked: EraId;
  totalPlayTimeSec: number;
  eventsHandled: number;
  boostRemainingSec: number;
  boostTotalSec: number;

  // État transitoire UI
  hydrated: boolean;
  selectedBuildingId: BuildingId;
  activeCategory: BuildingCategory;
  buyMode: BuyMode;
  activeEvent: CityEvent | null;
  nextEventInSec: number;
  autoSaveAccumulatorSec: number;
  floatingGains: FloatingGain[];
  pendingOffline: OfflineReport | null;
  pendingEraCelebration: EraCelebration | null;
  lastUpgradedId: BuildingId | null;
  lastUpgradedAt: number;
  lastTappedId: BuildingId | null;
  lastTappedAt: number;
  isAdLoading: boolean;

  // Actions
  hydrate: () => void;
  persistNow: () => void;
  tick: (dtSec: number) => void;
  selectBuilding: (id: BuildingId) => void;
  setCategory: (category: BuildingCategory) => void;
  setBuyMode: (mode: BuyMode) => void;
  tapBuilding: (id: BuildingId, screenX?: number, screenY?: number) => void;
  upgradeBuilding: (id: BuildingId, screenX?: number, screenY?: number) => boolean;
  activateAdBoost: () => Promise<boolean>;
  claimOffline: (doubleWithAd: boolean) => Promise<void>;
  dismissEraCelebration: () => void;
  resolveActiveEvent: () => boolean;
  dismissActiveEvent: () => void;
  pushFloatingGain: (text: string, x: number, y: number, tone: FloatingGain['tone']) => void;
  removeFloatingGain: (id: string) => void;
  resetCity: () => void;
}

function toSaveData(state: CityStoreState): CitySaveData {
  return {
    version: SAVE_VERSION,
    budget: state.budget,
    totalEarned: state.totalEarned,
    levels: state.levels,
    highestEraUnlocked: state.highestEraUnlocked,
    lastSavedAt: Date.now(),
    totalPlayTimeSec: state.totalPlayTimeSec,
    eventsHandled: state.eventsHandled,
    boostRemainingSec: state.boostRemainingSec,
    boostTotalSec: state.boostTotalSec,
  };
}

/**
 * Store Zustand principal de TerraCity Idle.
 * TODO(CODEX): Relier ici les bonus permanents issus de la boutique commune du Hub
 * (ex. `shopStore.getPermanentIncomeMultiplier()`) lors de la Phase 2.
 */
export const useCityStore = create<CityStoreState>((set, get) => ({
  budget: INITIAL_BUDGET,
  totalEarned: INITIAL_BUDGET,
  levels: { ...INITIAL_BUILDING_LEVELS },
  highestEraUnlocked: 1,
  totalPlayTimeSec: 0,
  eventsHandled: 0,
  boostRemainingSec: 0,
  boostTotalSec: AD_BOOST_DURATION_SEC,

  hydrated: false,
  selectedBuildingId: 'residential',
  activeCategory: 'all',
  buyMode: 'x1',
  activeEvent: null,
  nextEventInSec: 32,
  autoSaveAccumulatorSec: 0,
  floatingGains: [],
  pendingOffline: null,
  pendingEraCelebration: null,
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
    const offlineReport = calculateOfflineReport(saved.levels, elapsedSec);

    set({
      budget: saved.budget,
      totalEarned: saved.totalEarned,
      levels: saved.levels,
      highestEraUnlocked: saved.highestEraUnlocked,
      totalPlayTimeSec: saved.totalPlayTimeSec,
      eventsHandled: saved.eventsHandled,
      boostRemainingSec: Math.max(0, saved.boostRemainingSec - Math.min(elapsedSec, saved.boostRemainingSec)),
      boostTotalSec: saved.boostTotalSec,
      pendingOffline: offlineReport,
      hydrated: true,
    });
  },

  persistNow: () => {
    writeSave(toSaveData(get()));
  },

  tick: (dtSec) => {
    const dt = Math.min(Math.max(0, dtSec), 5);
    if (dt <= 0) return;

    const state = get();
    const isBoostActive = state.boostRemainingSec > 0;
    const eventMult = state.activeEvent?.incomeMultiplier ?? 1;
    const rate = getIncomePerSecond(state.levels, isBoostActive, eventMult);
    const earned = rate * dt;

    let nextBoost = Math.max(0, state.boostRemainingSec - dt);
    let nextEvent = state.activeEvent;
    let nextEventCountdown = state.nextEventInSec - dt;
    let nextBudget = state.budget + earned;
    let nextTotalEarned = state.totalEarned + earned;
    let nextEventsHandled = state.eventsHandled;

    if (nextEvent) {
      const remaining = nextEvent.remainingSec - dt;
      nextEvent = remaining > 0 ? { ...nextEvent, remainingSec: remaining } : null;
    }

    if (!nextEvent && nextEventCountdown <= 0) {
      const defPct = getDefensePercent(state.levels);
      const generated = generateRandomCityEvent(defPct, Math.max(rate, 5));
      nextEvent = generated;
      nextEventCountdown = nextEventDelay();
      nextEventsHandled += 1;

      if (generated.cashDelta > 0) {
        nextBudget += generated.cashDelta;
        nextTotalEarned += generated.cashDelta;
      }
    }

    const nextSaveAcc = state.autoSaveAccumulatorSec + dt;
    const shouldSave = nextSaveAcc >= AUTO_SAVE_INTERVAL_SEC;

    set({
      budget: nextBudget,
      totalEarned: nextTotalEarned,
      boostRemainingSec: nextBoost,
      activeEvent: nextEvent,
      nextEventInSec: nextEventCountdown,
      totalPlayTimeSec: state.totalPlayTimeSec + dt,
      eventsHandled: nextEventsHandled,
      autoSaveAccumulatorSec: shouldSave ? 0 : nextSaveAcc,
    });

    if (shouldSave) {
      writeSave(toSaveData(get()));
    }
  },

  selectBuilding: (id) => set({ selectedBuildingId: id }),

  setCategory: (category) => set({ activeCategory: category }),

  setBuyMode: (mode) => set({ buyMode: mode }),

  tapBuilding: (id, screenX = 50, screenY = 42) => {
    const state = get();
    const gain = getTapIncome(
      state.levels,
      id,
      state.boostRemainingSec > 0,
      state.activeEvent?.incomeMultiplier ?? 1
    );

    set({
      budget: state.budget + gain,
      totalEarned: state.totalEarned + gain,
      selectedBuildingId: id,
      lastTappedId: id,
      lastTappedAt: Date.now(),
    });

    state.pushFloatingGain(`+${formatMoney(gain)}`, screenX, screenY, 'cash');
  },

  upgradeBuilding: (id, screenX = 50, screenY = 38) => {
    const state = get();
    const currentLevel = state.levels[id];
    const bulk = getBulkUpgradeCost(
      id,
      currentLevel,
      state.levels.energy,
      state.budget,
      state.buyMode
    );

    if (!bulk.canAfford || bulk.count <= 0) {
      return false;
    }

    const nextLevels: BuildingLevels = {
      ...state.levels,
      [id]: currentLevel + bulk.count,
    };

    const nextPop = getPopulation(nextLevels);
    const nextEra = getEraForPopulation(nextPop);
    let highestEraUnlocked = state.highestEraUnlocked;
    let celebration: EraCelebration | null = state.pendingEraCelebration;

    if (nextEra.id > highestEraUnlocked) {
      let coinsAwarded = 0;
      for (let eraId = highestEraUnlocked + 1; eraId <= nextEra.id; eraId += 1) {
        const unlockedEra = getEraById(eraId as EraId);
        coinsAwarded += unlockedEra.hubReward;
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
      highestEraUnlocked,
      pendingEraCelebration: celebration,
      selectedBuildingId: id,
      lastUpgradedId: id,
      lastUpgradedAt: Date.now(),
    });

    state.pushFloatingGain(`Niv. ${nextLevels[id]}`, screenX, screenY, 'hub');
    writeSave(toSaveData(get()));
    return true;
  },

  activateAdBoost: async () => {
    if (get().isAdLoading) return false;
    set({ isAdLoading: true });
    try {
      const result = await adManager.showRewarded(
        'terracity_boost_x2',
        'Boost revenus ×2 pendant 2 min'
      );
      if (result.rewarded) {
        set((state) => ({
          boostRemainingSec: Math.min(600, state.boostRemainingSec + AD_BOOST_DURATION_SEC),
          boostTotalSec: AD_BOOST_DURATION_SEC,
        }));
        writeSave(toSaveData(get()));
        return true;
      }
      return false;
    } finally {
      set({ isAdLoading: false });
    }
  },

  claimOffline: async (doubleWithAd) => {
    const report = get().pendingOffline;
    if (!report) return;

    let multiplier = 1;
    if (doubleWithAd) {
      set({ isAdLoading: true });
      try {
        const res = await adManager.showRewarded(
          'terracity_offline_x2',
          'Doubler les gains hors-ligne'
        );
        if (res.rewarded) multiplier = 2;
      } finally {
        set({ isAdLoading: false });
      }
    }

    const total = report.baseEarned * multiplier;
    set((state) => ({
      budget: state.budget + total,
      totalEarned: state.totalEarned + total,
      pendingOffline: null,
    }));
    get().pushFloatingGain(`+${formatMoney(total)}`, 50, 34, 'cash');
    writeSave(toSaveData(get()));
  },

  dismissEraCelebration: () => set({ pendingEraCelebration: null }),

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
    state.pushFloatingGain('Sécurité rétablie', 50, 30, 'defense');
    writeSave(toSaveData(get()));
    return true;
  },

  dismissActiveEvent: () => set({ activeEvent: null }),

  pushFloatingGain: (text, x, y, tone) => {
    const id = makeGainId();
    set((state) => ({
      floatingGains: [...state.floatingGains.slice(-10), { id, text, x, y, tone }],
    }));
  },

  removeFloatingGain: (id) =>
    set((state) => ({
      floatingGains: state.floatingGains.filter((item) => item.id !== id),
    })),

  resetCity: () => {
    set({
      budget: INITIAL_BUDGET,
      totalEarned: INITIAL_BUDGET,
      levels: { ...INITIAL_BUILDING_LEVELS },
      highestEraUnlocked: 1,
      totalPlayTimeSec: 0,
      eventsHandled: 0,
      boostRemainingSec: 0,
      boostTotalSec: AD_BOOST_DURATION_SEC,
      selectedBuildingId: 'residential',
      activeCategory: 'all',
      buyMode: 'x1',
      activeEvent: null,
      nextEventInSec: 32,
      autoSaveAccumulatorSec: 0,
      floatingGains: [],
      pendingOffline: null,
      pendingEraCelebration: null,
    });
    writeSave(toSaveData(get()));
  },
}));
