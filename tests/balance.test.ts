import { it, expect } from 'vitest';
import { calculateClaimableShares } from '@games/terracity/config/prestige';
import {
  BUILDING_ORDER as order,
  BUILDINGS,
  INITIAL_BUILDING_LEVELS,
} from '@games/terracity/config/buildings';
import { MANAGERS } from '@games/terracity/config/managers';
import {
  calculateOfflineReport,
  getCityIncomeSummary,
  getBulkUpgradeCost,
  getUpgradeCost,
  getBuildingCycleBreakdown,
} from '@games/terracity/engine/formulas';
import { useCityStore, AD_GLOBAL_BOOST_ADD_SEC } from '@games/terracity/store/useCityStore';
import type { BuildingId } from '@games/terracity/types';

function simulate(ads: boolean, sessions = 3, prestigeMult = 1, doubleOffline = ads) {
  const levels = { ...INITIAL_BUILDING_LEVELS };
  const managersHired = { ...useCityStore.getInitialState().managersHired };
  const state = {
    levels,
    managersHired,
    specialists: {},
    unlockedResearch: [],
    mapId: 'valley' as const,
    prestigeMult,
  };
  let cash = useCityStore.getInitialState().budget,
    boost = 0,
    views = 0,
    seconds = 0;
  const reached: Record<number, number> = {},
    samples: Record<number, number> = {};
  const milestones = [1, 2, 10, 100, 500, 1500, 3000, 5000];
  const price = (id: BuildingId) =>
    levels[id] === 5000
      ? Infinity
      : !managersHired[id] && levels[id] > 0
        ? MANAGERS[id].hireCost
        : getUpgradeCost(id, levels[id], levels, []);
  const check = () => {
    for (const n of milestones) if (levels.cityhall >= n && reached[n] === undefined) reached[n] = seconds;
  };
  const duration = 600,
    interval = 86400 / sessions;
  for (let session = 0; session < 180 * sessions; session++) {
    seconds = session * interval;
    if (session) {
      const report = calculateOfflineReport({
        ...state,
        elapsedSec: interval - duration,
        boostMultiplier: ads ? 2 : 1,
        boostRemainingSec: boost,
      });
      cash += (report?.baseEarned ?? 0) * (doubleOffline ? 2 : 1);
      if (doubleOffline && report?.baseEarned) views++;
    }
    if (ads) {
      boost = AD_GLOBAL_BOOST_ADD_SEC;
      views++;
    }
    for (let t = 0; t < duration; t += 15) {
      seconds = session * interval + t;
      for (let click = 0; click < 5; click++) {
        let id: BuildingId = 'residential',
          min = Infinity;
        for (const k of order) {
          const p = price(k);
          if (p < min) {
            id = k;
            min = p;
          }
        }
        if (cash < min || !Number.isFinite(min)) break;
        if (levels[id] && !managersHired[id]) {
          cash -= min;
          managersHired[id] = true;
        } else {
          const limit = levels[id] === 0 ? 1 : Math.min(100, 5000 - levels[id]);
          for (let i = 0; i < limit; i++) {
            const cost = price(id);
            if (cash < cost) break;
            levels[id]++;
            cash -= cost;
          }
        }
      }
      check();
      if (Math.min(...Object.values(levels)) === 5000) break;
      const rate = getCityIncomeSummary({ ...state, boostMultiplier: ads ? 2 : 1 });
      cash += 15 * rate.totalAutomatedPerSec;
      for (const id of order)
        if (levels[id] > 0 && !managersHired[id])
          cash += getBuildingCycleBreakdown({
            ...state,
            buildingId: id,
            boostMultiplier: ads ? 2 : 1,
          }).payoutPerCycle;
      boost = Math.max(0, boost - 15);
    }
    if (
      (session + 1) % sessions === 0 &&
      [1, 2, 3, 7, 14, 21, 30, 60, 90, 120, 180].includes((session + 1) / sessions)
    )
      samples[(session + 1) / sessions] = levels.cityhall;
    if (Math.min(...Object.values(levels)) === 5000) break;
  }
  return {
    ads,
    doubleOffline,
    sessions,
    prestigeMult,
    views,
    days: +(seconds / 86400).toFixed(3),
    hours: Object.fromEntries(Object.entries(reached).map(([k, t]) => [k, +(t / 3600).toFixed(3)])),
    samples,
    minimum: Math.min(...Object.values(levels)),
    capitol: levels.cityhall,
  };
}
it('compare la progression sur plusieurs jours', () => {
  const runs = [
    simulate(false),
    simulate(true),
    simulate(false, 1),
    simulate(true, 1),
    simulate(false, 3, 2),
    simulate(true, 3, 1, false),
  ];
  for (const result of runs) console.log(JSON.stringify(result));
  for (const run of runs) {
    expect(run.minimum).toBe(5000);
    expect(run.hours[5000]).toBeGreaterThan(run.hours[3000]);
  }
  expect(runs[0].days).toBeGreaterThan(runs[5].days);
  expect(runs[5].days).toBeGreaterThan(runs[1].days);
  expect(runs[2].days).toBeGreaterThan(runs[3].days);
}, 180000);

it('augmente chaque prix jusqu’au niveau 5000, avec et sans réductions', () => {
  for (const levels of [INITIAL_BUILDING_LEVELS, { ...INITIAL_BUILDING_LEVELS, energy: 100, culture: 100 }]) {
    for (const id of order) {
      let last = BUILDINGS[id].baseCost;
      for (let n = 1; n < 5000; n++) {
        const price = getUpgradeCost(id, n, levels, []);
        if (!Number.isFinite(price) || price <= last) throw Error(id + ' ' + n + ' ' + price);
        last = price;
      }
      if (id !== 'cityhall') expect(last).toBeLessThan(getUpgradeCost('cityhall', 4999, levels, []));
    }
    const powers = structuredClone(useCityStore.getInitialState().managerPowers);
    powers.residential.activeUntil = Date.now() + 60000;
    expect(getUpgradeCost('cityhall', 0, levels, [])).toBe(1e12);
    expect(getUpgradeCost('cityhall', 1, levels, [])).toBe(2e12);
    expect(getBulkUpgradeCost('cityhall', 0, levels, [], 3e12, 'max', undefined, powers)).toEqual({
      count: 2,
      totalCost: 3e12,
      canAfford: true,
    });
  }
  expect([1e5, 1e6, 1e7, 1e12].map(calculateClaimableShares)).toEqual([0, 5, 10, 35]);
});
