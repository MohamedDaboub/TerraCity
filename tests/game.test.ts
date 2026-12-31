import { getBuildingModuleEffects, getPopulation, phaseAt } from '@games/terracity/engine/formulas';
import { transferSignature } from '@core/security/antiCheat';
import { NEW_SECTORS } from '@games/terracity/config/buildings';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { BUILDING_ORDER, BUILDINGS, INITIAL_BUILDING_LEVELS } from '@games/terracity/config/buildings';
import { BUILDING_MODULES, getModuleUpgradeCost } from '@games/terracity/config/modules';
import { SPECIALIST_BY_ID } from '@games/terracity/config/specialists';
import { calculateClaimableShares } from '@games/terracity/config/prestige';
import {
  getBulkUpgradeCost,
  getVisualTier,
  getPowerGridStats,
  getBuildingCycleBreakdown,
  calculateOfflineReport,
  getBuildingSpecialistMultiplier,
} from '@games/terracity/engine/formulas';
import { formatMoney } from '@games/terracity/engine/format';
import {
  useCityStore as city,
  TERRACITY_SAVE_KEY,
  TERRACITY_BACKUP_KEY,
} from '@games/terracity/store/useCityStore';
import {
  adManager,
  evaluateSafeOfflineSeconds,
  readSignedStorage,
  useWalletStore,
  HUB_WALLET_STORAGE_KEY,
} from '@core/index';

const get = city.getState;
const epoch = Date.UTC(2026, 1, 1);
const video = (rewarded = true) =>
  vi.spyOn(adManager, 'showRewarded').mockResolvedValue({ shown: true, rewarded });
const memory = new Map<string, string>();
const localStorage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => memory.set(key, value),
  removeItem: (key: string) => memory.delete(key),
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(epoch);
  memory.clear();
  vi.stubGlobal('localStorage', localStorage);
  vi.stubGlobal('window', { localStorage });
  city.setState({ ...city.getInitialState(), clockFloor: epoch }, true);
  useWalletStore.getState().resetWallet();
  get().hydrate();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('garde les 16 prix de construction fixes malgré les réductions et propose 64 modules', () => {
  const prices = [
    20, 180, 1800, 6500, 18000, 70000, 250000, 4.5e6, 20e6, 85e6, 350e6, 1.5e9, 25e9, 180e9, 450e9, 1e12,
  ];
  const levels = { ...INITIAL_BUILDING_LEVELS, dam: 40, energy: 50 };
  expect(
    BUILDING_ORDER.map((id) => getBulkUpgradeCost(id, 0, levels, ['cost_reduction_1'], 1e12, 'x1').totalCost),
  ).toEqual(prices);
  for (const id of BUILDING_ORDER) expect(BUILDING_MODULES[id]).toHaveLength(4);
  expect([0, 1, 99, 100, 499, 500, 1499, 1500, 2999, 3000, 4999, 5000].map(getVisualTier)).toEqual([
    0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6,
  ]);
  expect([1e3, 1e6, 1e9, 1e12, 1e15, 1e18].map((v) => formatMoney(v))).toEqual(
    ['K', 'M', 'Md', 'T', 'Qa', 'Qi'].map((u) => '1,00 ' + u + ' $'),
  );
  expect(get().levels.dam).toBe(0);
  city.setState({ budget: 1e12 - 1, levels });
  expect(get().upgradeBuilding('cityhall')).toBe(false);
});

it('permet une partie du premier loyer au Capitole par achats et cycles, sans vidéo', () => {
  const tap = (id: (typeof BUILDING_ORDER)[number]) => {
    get().collectOrStartBuilding(id);
    get().tick(5);
    get().tick(5);
    get().tick(5);
    get().collectOrStartBuilding(id);
  };
  vi.spyOn(Math, 'random').mockReturnValue(0.35);
  for (const [i, id] of BUILDING_ORDER.entries()) {
    if (!i) {
      expect(get().upgradeBuilding(id)).toBe(true);
      continue;
    }
    const prev = BUILDING_ORDER[i - 1];
    let cycles = 0;
    while (get().budget < BUILDINGS[id].baseCost && cycles++ < 400) tap(prev);
    expect(get().upgradeBuilding(id), id).toBe(true);
  }
  expect(get().levels.cityhall).toBe(1);
  expect(get().runEarned).toBeGreaterThan(1e12);
  expect(get().adBoostsUsed).toBe(0);
});

it('divise par deux les revenus en déficit et rétablit les MW avec les pouvoirs et les modules', () => {
  const s = get();
  const levels = { ...s.levels, business: 1 };
  const b = getBuildingCycleBreakdown({ ...s, levels, buildingId: 'business' });
  expect(b.powerMult).toBe(0.5);
  expect(b.payoutPerCycle).toBe(BUILDINGS.business.basePayout / 2);
  const grid = { ...levels, dam: 1, energy: 1 };
  expect(getPowerGridStats(grid).producedMw).toBe(220);
  city.setState({ budget: 1e14, levels: grid });
  get().hireManager('dam');
  get().activateManagerPower('dam');
  expect(getPowerGridStats(grid, s.modules, get().managerPowers).producedMw).toBe(253);
  expect(get().upgradeModule('dam', 'high_turbines')).toBe(true);
  expect(getPowerGridStats(grid, get().modules).producedMw).toBe(238);
});

it('applique le tarif exact en mode Max et collecte le cycle prêt à l’embauche', () => {
  if (!get().levels.residential) get().upgradeBuilding('residential');
  get().hireManager('residential');
  const budget = get().budget;
  get().tick(2.5);
  expect(get().budget - budget).toBe(10);
  expect(get().activateManagerPower('residential')).toBe(true);
  city.setState({ buyMode: 'max', budget: 45 });
  expect(get().upgradeBuilding('residential')).toBe(true);
  expect(get().levels.residential).toBe(3);
  expect(get().budget).toBe(0);
});

it('affecte deux spécialistes au niveau 25 et multiplie leurs effets', () => {
  get().upgradeBuilding('residential');
  const s = get();
  city.setState({
    specialists: { ...s.specialists, strategist: { ...s.specialists.foreman, id: 'strategist' } },
  });
  expect(s.assignSpecialist('foreman', 'residential', 0)).toBe(true);
  expect(s.assignSpecialist('strategist', 'residential', 1)).toBe(false);
  city.setState({ levels: { ...s.levels, residential: 25 } });
  expect(s.assignSpecialist('strategist', 'residential', 1)).toBe(true);
  expect(getBuildingSpecialistMultiplier(get().specialists, 'residential')).toBe(4.5);
  useWalletStore.getState().addCoins(90, 'test');
  const result = s.recruitSpecialistWithHubCoins('supreme')!;
  expect(SPECIALIST_BY_ID[result.specialistId].rarity).toBe('legendary');
});

it('refuse la double récompense en cas de fermeture et conserve la ville', async () => {
  video(false);
  expect(calculateClaimableShares(999999)).toBe(0);
  city.setState({ runEarned: 1e6, budget: 4321 });
  expect(await get().performPrestige(true)).toBe(false);
  expect(get().budget).toBe(4321);
  expect(get().totalShares).toBe(0);
  expect(await get().activateAdBoost()).toBe(false);
  expect(get().boostRemainingSec).toBe(0);
});

it('conserve les avantages, les cartes, les spécialistes et le portefeuille après prestige', async () => {
  video();
  city.setState({
    runEarned: 1e6,
    unlockedMapIds: ['valley', 'bay'],
    unlockedPrestigePerks: ['headstart_cash'],
    levels: { ...get().levels, commercial: 30 },
    unlockedResearch: ['production_speed_1'],
  });
  get().assignSpecialist('foreman', 'commercial', 0);
  expect(await get().performPrestige(true)).toBe(true);
  expect(get().totalShares).toBe(6.25);
  expect(get().getActivePrestigeMult()).toBe(1.625);
  expect(get().budget).toBe(50000);
  expect(get().levels.commercial).toBe(0);
  expect(get().specialists.foreman.assignedBuildingId).toBeNull();
  expect(get().unlockedMapIds).toContain('bay');
  expect(useWalletStore.getState().coins).toBe(25);
  expect(await get().performPrestige(false)).toBe(false);
  expect(get().switchMap('bay')).toBe(true);
  expect(get().switchMap('valley')).toBe(true);
  expect(get().budget).toBe(50000);
});

it('limite les vidéos à 12 h, coffre Rare+ toutes les 30 min et surcharge après pouvoir', async () => {
  const ads = video();
  for (let i = 0; i < 6; i++) expect(await get().activateAdBoost()).toBe(true);
  expect(await get().activateAdBoost()).toBe(false);
  expect(get().boostRemainingSec).toBe(43200);
  expect(ads).toHaveBeenCalledTimes(6);
  const result = await get().recruitSpecialistWithAd();
  expect(SPECIALIST_BY_ID[result!.specialistId].rarity).not.toBe('common');
  expect(await get().recruitSpecialistWithAd()).toBeNull();
  if (!get().levels.residential) get().upgradeBuilding('residential');
  get().hireManager('residential');
  get().activateManagerPower('residential');
  expect(await get().resetManagerPowerWithAd('residential')).toBe(false);
  vi.advanceTimersByTime(61000);
  expect(await get().resetManagerPowerWithAd('residential')).toBe(true);
  expect(get().activateManagerPower('residential')).toBe(true);
  vi.advanceTimersByTime(1740000);
  expect(await get().recruitSpecialistWithAd()).toBeTruthy();
});

it('ne crédite l’offre VIP qu’une fois après 3 à 4 minutes', async () => {
  video();
  expect(get().nextVipInSec).toBeGreaterThanOrEqual(180);
  for (let i = 0; i < 48 && !get().vipOffer; i++) get().tick(5);
  const amount = get().vipOffer!.cashAmount,
    before = get().budget;
  expect(await get().acceptVipOffer()).toBe(true);
  expect(get().budget).toBe(before + amount);
  expect(await get().acceptVipOffer()).toBe(false);
});

it('intègre le prestige et la durée exacte du boost hors ligne sans dépasser 2 h', () => {
  if (!get().levels.residential) get().upgradeBuilding('residential');
  get().hireManager('residential');
  const s = get();
  const report = calculateOfflineReport({
    ...s,
    perks: ['offline_6h'],
    unlockedResearch: ['offline_extension'],
    boostRemainingSec: 600,
    boostMultiplier: 2,
    prestigeMult: 2,
    elapsedSec: 86400,
  });
  expect(report?.cappedSec).toBe(7200);
  expect(report?.baseEarned).toBe((7200 + 600) * 4 * 2);
  expect(evaluateSafeOfflineSeconds(epoch, epoch + 86400000, 999999).safeElapsedSec).toBe(7200);
});

it('persiste une absence non réclamée, puis la double une seule fois', async () => {
  if (!get().levels.residential) get().upgradeBuilding('residential');
  get().hireManager('residential');
  get().pause();
  const before = get().budget;
  vi.advanceTimersByTime(10800000);
  get().tick(5);
  get().resume();
  expect(get().budget).toBe(before);
  const report = get().pendingOffline!;
  expect(report.cappedSec).toBe(7200);
  city.setState({ hydrated: false, pendingOffline: null });
  get().hydrate();
  expect(get().pendingOffline).toEqual(report);
  const ad = video(false);
  await get().claimOffline(true);
  expect(get().pendingOffline).toEqual(report);
  ad.mockResolvedValue({ shown: true, rewarded: true });
  await Promise.all([get().claimOffline(true), get().claimOffline(false)]);
  expect(get().budget).toBe(before + 2 * report.baseEarned);
  expect(get().pendingOffline).toBeNull();
});

it('refuse une horloge reculée même après une nouvelle sauvegarde', () => {
  if (!get().levels.residential) get().upgradeBuilding('residential');
  get().hireManager('residential');
  vi.setSystemTime(epoch - 3600000);
  city.setState({ hydrated: false });
  get().hydrate();
  expect(get().integrityWarning).toMatch(/Horloge/);
  expect(get().pendingOffline).toBeNull();
  vi.setSystemTime(epoch);
  city.setState({ hydrated: false });
  get().hydrate();
  expect(get().pendingOffline).toBeNull();
});

it('rejette une modification du budget, de l’horodatage et du portefeuille Hub', () => {
  const env = JSON.parse(memory.get(TERRACITY_SAVE_KEY)!);
  env.payload.mapsState.valley.budget = 1e15;
  memory.set(TERRACITY_SAVE_KEY, JSON.stringify(env));
  expect(readSignedStorage(TERRACITY_SAVE_KEY, TERRACITY_BACKUP_KEY).restoredFromBackup).toBe(true);
  const original = JSON.parse(memory.get(TERRACITY_SAVE_KEY)!);
  original.lastRealTimestamp -= 30000;
  for (const key of [TERRACITY_SAVE_KEY, TERRACITY_BACKUP_KEY]) memory.set(key, JSON.stringify(original));
  expect(readSignedStorage(TERRACITY_SAVE_KEY, TERRACITY_BACKUP_KEY).payload).toBeNull();
  const wallet = JSON.parse(memory.get(HUB_WALLET_STORAGE_KEY)!);
  wallet.payload.state.coins = 9999;
  memory.set(HUB_WALLET_STORAGE_KEY, JSON.stringify(wallet));
  expect(
    readSignedStorage(HUB_WALLET_STORAGE_KEY, HUB_WALLET_STORAGE_KEY + '_backup').restoredFromBackup,
  ).toBe(true);
});

import { exportSave, previewSave, importSave } from '@games/terracity/engine/transfer';
it('transfère une ville et son portefeuille sur une autre installation', () => {
  city.setState({ budget: 5678, totalShares: 2.5, hasCompletedTutorial: true });
  useWalletStore.getState().addCoins(20, 'Été');
  const { code, json } = exportSave();
  expect(previewSave(json).wallet.coins).toBe(45);
  expect(previewSave(code).city.budget).toBe(5678);
  memory.clear();
  city.setState({ budget: 8 });
  useWalletStore.getState().resetWallet();
  expect(() => importSave(json.replace('5678', '9999'))).toThrow(/Signature/);
  expect(get().budget).toBe(8);
  expect(useWalletStore.getState().coins).toBe(25);
  importSave(code);
  expect(get().budget).toBe(5678);
  expect(get().totalShares).toBe(2.5);
  expect(useWalletStore.getState().coins).toBe(45);
  expect(get().hasCompletedTutorial).toBe(true);
});

it('ne paie le tutoriel terminé qu’une fois, même après un redémarrage', () => {
  const before = get().budget;
  get().finishTutorial(false);
  expect(get().budget).toBe(before);
  get().finishTutorial(true);
  get().persistNow();
  city.setState(city.getInitialState(), true);
  get().hydrate();
  get().finishTutorial(true);
  expect(get().budget).toBe(before + 250);
  expect(useWalletStore.getState().coins).toBe(35);
});

import { stepMissions, initMissions, completed, available } from '@games/terracity/engine/missionsEngine';
it('réinitialise le lundi UTC, compte chaque objectif une fois et bloque un saut d’horloge', () => {
  const now = Date.UTC(2026, 1, 1, 23, 59, 59);
  const m = stepMissions(initMissions(now), now, 0, {
    levels: 150,
    harvest: 20,
    boosts: 1,
    chests: 1,
    powers: 5,
  });
  expect(completed(m, 'day')).toBe(5);
  expect(m.week.counts.dailies).toBe(5);
  expect(available(m)).toBe(4);
  const skew = stepMissions(m, now + 86400000, 100);
  expect(skew.blocked).toBe(true);
  expect(available(skew)).toBe(0);
  expect(stepMissions(skew, now + 86400000, null).blocked).toBe(true);
  const monday = stepMissions(m, now + 1000, 1000);
  expect(available(monday)).toBe(0);
  expect(monday.week.counts.dailies).toBe(0);
  expect(monday.week.end).toBe(Date.UTC(2026, 1, 9));
});
it('suit les achats, les pouvoirs, les coffres et empêche le double paiement des paliers', () => {
  city.setState({ budget: 1e10, buyMode: 'x10' });
  get().upgradeBuilding('residential');
  get().upgradeBuilding('residential');
  if (!get().levels.residential) get().upgradeBuilding('residential');
  get().hireManager('residential');
  get().activateManagerPower('residential');
  expect(get().missions.day.counts.levels).toBe(20);
  expect(get().claimTier('day', 0)).toBe(true);
  get().recruitSpecialistWithCash();
  expect(get().missions.day.counts.chests).toBe(1);
  const file = exportSave();
  importSave(file.code);
  expect(get().claimTier('day', 0)).toBe(false);
  expect(get().missions.day.claimed).toEqual([0]);
});

import { estimateWall } from '@core/security/deviceClock';
it('accepte la veille Android et bloque une avance après relance du jeu sur le même démarrage', () => {
  const first = { boot: 11, uptime: 50000, wall: epoch };
  const after = { boot: 11, uptime: 50000 + 7200000, wall: epoch + 7200000 };
  const reference = estimateWall(first, after);
  const m = stepMissions(initMissions(epoch), after.wall, reference - epoch);
  expect(m.blocked).toBe(false);
  const manipulated = { ...after, wall: after.wall + 86400000 };
  const resumed = stepMissions(m, manipulated.wall, estimateWall(first, manipulated) - m.now);
  expect(resumed.blocked).toBe(true);
  expect(resumed.day.end).toBe(m.day.end);
  expect(stepMissions(resumed, after.wall, 0).blocked).toBe(false);
  expect(estimateWall(first, { ...after, boot: 12, uptime: 500 })).toBe(after.wall);
});

it('conserve une partie signée de la Terre à douze secteurs', () => {
  expect(Object.values(get().levels).every((level) => level === 0)).toBe(true);
  city.setState({ levels: { ...get().levels, residential: 37 }, budget: 777 });
  const { signature, ...old } = JSON.parse(exportSave().json);
  const earth = old.worlds.earth;
  for (const snap of [earth, ...Object.values(earth.mapsState)])
    for (const field of ['levels', 'cycles', 'modules', 'managerPowers', 'managersHired'])
      for (const id of NEW_SECTORS) delete snap[field][id];
  city.setState({ budget: 1 });
  importSave(JSON.stringify({ ...old, signature: transferSignature(old) }));
  expect(get().budget).toBe(777);
  expect(get().levels.residential).toBe(37);
  for (const id of NEW_SECTORS) {
    expect(get().levels[id]).toBe(0);
    expect(get().cycles[id].isRunning).toBe(false);
    expect(get().managersHired[id]).toBe(false);
  }
});

it('applique les bonus culturels, sportifs et touristiques', () => {
  const base = { ...get().levels, residential: 25, airport: 1, commercial: 2, resort: 1, dam: 100 };
  const improved = { ...base, culture: 15, stadium: 20, park: 15 };
  expect(getPopulation({ ...base, stadium: 20 })).toBeGreaterThan(getPopulation(base));
  const cost = (levels: typeof base) =>
    getBulkUpgradeCost('residential', 25, levels, [], 1e12, 'x1').totalCost;
  expect(cost(improved)).toBeLessThan(cost(base));
  for (const buildingId of ['commercial', 'airport', 'resort'] as const) {
    const payout = (levels: typeof base) =>
      getBuildingCycleBreakdown({ ...get(), levels, buildingId }).payoutPerCycle;
    expect(payout(improved)).toBeGreaterThan(payout(base));
  }
});

it('conserve les succès, refuse le double paiement et ne force pas de vidéo', async () => {
  expect(await get().claimAchievement('first', false)).toBe(false);
  get().upgradeBuilding('residential');
  const initial = useWalletStore.getState().coins;
  const ad = video(false);
  expect(await get().claimAchievement('first', true)).toBe(false);
  expect(await get().claimAchievement('first', false)).toBe(true);
  expect(useWalletStore.getState().coins).toBe(initial + 5);
  expect(ad).toHaveBeenCalledTimes(1);
  city.setState({ levels: { ...get().levels, residential: 5000 } });
  city.setState({ levels: { ...INITIAL_BUILDING_LEVELS } });
  importSave(exportSave().json);
  expect(get().records.best).toBe(5000);
  expect(await get().claimAchievement('first', false)).toBe(false);
  ad.mockResolvedValue({ shown: true, rewarded: true });
  expect(await get().claimAchievement('legend', true)).toBe(true);
  expect(useWalletStore.getState().coins).toBe(initial + 245);
});
it('garde des prix finis et croissants au-delà du dernier palier', () => {
  for (const id of BUILDING_ORDER) {
    let previous = 0;
    for (const n of [10, 79, 80, 81, 100, 500, 1500, 3000, 5000, 10000]) {
      const levels = { ...get().levels, [id]: n };
      const { totalCost } = getBulkUpgradeCost(id, n, levels, [], 0, 'x1');
      expect(Number.isFinite(totalCost)).toBe(true);
      expect(totalCost).toBeGreaterThan(previous);
      previous = totalCost;
    }
  }
});

it('répartit cinq étapes entre les transformations', () => {
  expect(
    [1, 20, 40, 60, 80, 100, 180, 260, 340, 420, 500, 1300, 1500, 3000, 4999, 5000].map(phaseAt),
  ).toEqual([0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0, 4, 0, 0, 4, 5]);
});

it('applique le quatrième module des 16 secteurs et respecte les dix rangs', () => {
  const ids = new Set<string>();
  for (const id of BUILDING_ORDER) {
    const mod = BUILDING_MODULES[id][3];
    ids.add(mod.id);
    const lv = { ...INITIAL_BUILDING_LEVELS, [id]: 1 };
    const cost = getModuleUpgradeCost(mod, 0);
    city.setState({ levels: lv, budget: cost - 1 });
    expect(get().upgradeModule(id,mod.id)).toBe(false);
    for(let i=0;i<10;i++){
      const price=getModuleUpgradeCost(mod,i);
      if(i)expect(price).toBeGreaterThan(getModuleUpgradeCost(mod,i-1));
      city.setState({budget:price});
      expect(get().upgradeModule(id,mod.id)).toBe(true);
      expect(get().budget).toBe(0);
      expect(get().modules[id][mod.id]).toBe(i+1);
    }
    expect(getBuildingModuleEffects(id,get().modules)).not.toEqual(getBuildingModuleEffects(id));
    city.setState({budget:1e25});
    expect(get().upgradeModule(id,mod.id)).toBe(false);
  }
  expect(ids.size).toBe(16);
});
