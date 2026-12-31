import { it, expect } from 'vitest';
import {
  specialistIncomeBonus,
  getCashRecruitCost,
  getSpecialistMultiplier,
} from '@games/terracity/config/specialists';
import { calculateClaimableShares, getPrestigeMultiplier } from '@games/terracity/config/prestige';
import {
  BUILDING_ORDER as order,
  BUILDINGS,
  INITIAL_BUILDING_LEVELS,
} from '@games/terracity/config/buildings';
import { MANAGERS } from '@games/terracity/config/managers';
import {
  calculateOfflineReport,
  getCityIncomeSummary,
  getUnlockedSpecialistSlots,
  getBulkUpgradeCost,
  getUpgradeCost,
  getBuildingCycleBreakdown,
} from '@games/terracity/engine/formulas';
import { grantSpecialist, useCityStore, AD_GLOBAL_BOOST_ADD_SEC } from '@games/terracity/store/useCityStore';
import type { BuildingId } from '@games/terracity/types';

function simulate(ads: boolean, sessions = 3, resets = 0, crew = false, seed = 83, doubleOffline = ads) {
  let randomState = seed;
  const random = () => (randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0) / 4294967296;
  const initial = useCityStore.getInitialState();
  let earned = 0,
    shares = 0,
    restarts = 0,
    pulls = 0;
  const earn = (money: number) => {
    cash += money;
    earned += money;
  };
  const levels = { ...INITIAL_BUILDING_LEVELS };
  const managersHired = { ...useCityStore.getInitialState().managersHired };
  const state = {
    levels,
    managersHired,
    specialists: crew ? structuredClone(initial.specialists) : ({} as typeof initial.specialists),
    unlockedResearch: [],
    mapId: 'valley' as const,
    prestigeMult: 1,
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
      earn((report?.baseEarned ?? 0) * (doubleOffline ? 2 : 1));
      if (doubleOffline && report?.baseEarned) views++;
    }
    if (ads) {
      boost = AD_GLOBAL_BOOST_ADD_SEC;
      views++;
    }
    for (let t = 0; t < duration; t += 15) {
      seconds = session * interval + t;
      // Reset at the first opportunity after one billion in gross receipts.
      if (restarts < resets && earned >= 1e9) {
        shares += calculateClaimableShares(earned) * (ads ? 1.25 : 1);
        if (ads) views++;
        restarts++;
        state.prestigeMult = getPrestigeMultiplier(shares, []);
        earned = 0;
        cash = initial.budget;
        Object.assign(levels, INITIAL_BUILDING_LEVELS);
        Object.assign(managersHired, initial.managersHired);
        for (const member of Object.values(state.specialists)) {
          member.assignedBuildingId = null;
          member.slotIndex = null;
        }
        for (const key of milestones) delete reached[key];
      }
      if (crew && t === 0 && ads) {
        state.specialists = grantSpecialist(state.specialists, 'rare', '', random).next;
        pulls++;
        views++;
      }
      if (crew && [60, 180, 360].includes(t) && getCashRecruitCost(pulls) <= cash * 0.1) {
        cash -= getCashRecruitCost(pulls++);
        state.specialists = grantSpecialist(state.specialists, 'common', '', random).next;
      }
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
      // Reassign in order of production every two minutes, respecting the level-25 second slot.
      if (crew && t % 120 === 0) {
        const members = Object.values(state.specialists).sort(
          (a, b) => getSpecialistMultiplier(b.id, b.rank) - getSpecialistMultiplier(a.id, a.rank),
        );
        for (const member of members) {
          member.assignedBuildingId = null;
          member.slotIndex = null;
        }
        const production = order
          .filter((id) => levels[id] > 0)
          .map((id) => {
            const cycle = getBuildingCycleBreakdown({ ...state, buildingId: id, boostMultiplier: 1 });
            return { id, rate: cycle.payoutPerCycle / (managersHired[id] ? cycle.effectiveCycleSec : 15) };
          })
          .sort((a, b) => b.rate - a.rate);
        let index = 0;
        for (const { id } of production) {
          for (
            let slot = 0;
            slot < getUnlockedSpecialistSlots(levels[id], []) && index < members.length;
            slot++
          ) {
            members[index].assignedBuildingId = id;
            members[index++].slotIndex = slot as 0 | 1;
          }
        }
      }
      check();
      if (Math.min(...Object.values(levels)) === 5000) break;
      const rate = getCityIncomeSummary({ ...state, boostMultiplier: ads ? 2 : 1 });
      earn(15 * rate.totalAutomatedPerSec);
      for (const id of order)
        if (levels[id] > 0 && !managersHired[id])
          earn(
            getBuildingCycleBreakdown({
              ...state,
              buildingId: id,
              boostMultiplier: ads ? 2 : 1,
            }).payoutPerCycle,
          );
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
    resets,
    restarts,
    crew,
    seed,
    pulls,
    shares,
    prestigeMult: state.prestigeMult,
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
    simulate(true, 3, 0, false, 83, false),
  ];
  for (const ads of [false, true]) {
    runs.push(simulate(ads, 3, 1), simulate(ads, 1, 1, true), simulate(ads, 3, 10, true));
    for (const seed of [83, 524, 2026, 16, 5, 241, 439, 879, 97, 35]) {
      for (const prestige of [0, 1, 3]) runs.push(simulate(ads, 3, prestige, true, seed));
    }
  }
  for (const result of runs) console.log(JSON.stringify(result));
  for (const run of runs) {
    expect(run.minimum).toBe(5000);
    expect(run.hours[5000]).toBeGreaterThan(run.hours[3000]);
  }
  for (const resets of [0, 1, 3]) {
    const mean = (ads: boolean) => {
      const group = runs.filter((r) => r.sessions === 3 && r.ads === ads && r.crew && r.resets === resets);
      return group.reduce((s, r) => s + r.days, 0) / group.length;
    };
    expect(mean(false)).toBeGreaterThan(mean(true));
    expect(mean(false)).toBeLessThan(runs[0].days);
  }
  for (const run of runs) expect(run.restarts).toBe(run.resets);
  expect(runs[0].days).toBeGreaterThan(runs[4].days);
  expect(runs[4].days).toBeGreaterThan(runs[1].days);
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

it('conserve des gains croissants sans multiplier entre eux les bonus de revenus', () => {
  expect(getPrestigeMultiplier(10, [])).toBe(2);
  expect(getPrestigeMultiplier(20, [])).toBeGreaterThan(2);
  expect(getPrestigeMultiplier(20, [])).toBeLessThan(3);
  expect(getPrestigeMultiplier(20, ['share_boost_12'])).toBeGreaterThan(getPrestigeMultiplier(20, []));
  expect(specialistIncomeBonus(20 * 20)).toBeCloseTo(2 * specialistIncomeBonus(20));
  const state = useCityStore.getInitialState();
  const specialists = {
    foreman: {
      ...state.specialists.foreman,
      assignedBuildingId: 'residential' as const,
      slotIndex: 0 as const,
    },
  };
  const params = {
    ...state,
    levels: { ...state.levels, residential: 25 },
    buildingId: 'residential' as const,
    mapId: 'valley' as const,
  };
  const base = getBuildingCycleBreakdown(params).totalMultiplier;
  const bonus = getBuildingCycleBreakdown({ ...params, specialists, prestigeMult: 2 }).totalMultiplier;
  expect(bonus / base).toBeCloseTo(2 + specialistIncomeBonus(1.5));
});
