import {achievements,descriptions} from './achievements';
import { tr } from '@/i18n';
import { missionsSchema } from './missionsEngine';
import { z } from 'zod';
import { transferSignature, readSignedStorage, writeSignedStorage } from '@core/security/antiCheat';
import { useWalletStore, HUB_WALLET_STORAGE_KEY as walletKey } from '@core/walletStore';
import {
  TERRACITY_SAVE_KEY as cityKey,
  TERRACITY_BACKUP_KEY as backup,
  toSaveData,
  useCityStore,
} from '../store/useCityStore';
import { APP_VERSION, type SharedProgress, type WorldSaves } from '../worlds/worldsRegistry';
import { BUILDING_ORDER, NEW_SECTORS } from '../config/buildings';
import { SPECIALISTS } from '../config/specialists';
import { RESEARCH_TREE } from '../config/research';
import { PRESTIGE_UPGRADES } from '../config/prestige';
import { MISSIONS } from '../config/missions';
import type { CitySaveData } from '../types';

const amount = z.number().nonnegative(),
  count = z.int().nonnegative();
const building = z.enum(BUILDING_ORDER),
  map = z.enum(['valley', 'bay', 'plateau']);
const slot = z.literal([0, 1]),
  specialist = z.string().refine((id) => SPECIALISTS.some((s) => s.id === id));
const date = z.iso.date().nullable();
const snapshot = z.strictObject({
  budget: amount,
  totalEarned: amount,
  runEarned: amount,
  researchPoints: amount,
  levels: z.record(building, count),
  managersHired: z.record(building, z.boolean()),
  modules: z.record(building, z.record(z.string().regex(/^[a-z][a-z0-9_]*$/), count)),
  managerPowers: z.record(building, z.strictObject({ activeUntil: amount, cooldownUntil: amount })),
  cycles: z.record(
    building,
    z.strictObject({ progress: amount.max(1), isRunning: z.boolean(), readyToCollect: z.boolean() }),
  ),
  highestEraUnlocked: z.literal([1, 2, 3, 4]),
  totalPlayTimeSec: amount,
  eventsHandled: count,
  boostMultiplier: z.literal([1, 2, 5, 10, 20]),
  boostRemainingSec: amount.max(43200),
  boostTotalSec: amount,
  lastSavedAt: count,
  assignments: z.record(specialist, z.strictObject({ buildingId: building, slotIndex: slot })),
});
const earth = snapshot.extend({
  missions: missionsSchema.optional(),
  version: z.literal(5),
  activeMapId: map,
  unlockedMapIds: z.array(map),
  mapsState: z.record(map, snapshot),
  pendingOffline: z
    .strictObject({
      elapsedSec: amount,
      cappedSec: amount.max(7200),
      maxOfflineSec: amount,
      baseEarned: amount,
      rpEarned: amount,
      automatedCount: count,
    })
    .nullable(),
  unlockedResearch: z.array(z.enum(RESEARCH_TREE.map((r) => r.id))),
  records:z.record(z.string().refine(k=>Object.hasOwn(descriptions,k)),count).optional(),
  claimedAchievements:z.array(z.enum(achievements.map(a=>a.id))).refine(ids=>new Set(ids).size===ids.length).optional(),
  claimedMissionIds: z.array(z.enum(MISSIONS.map((m) => m.id))),
  dailyStreakDay: count.max(7),
  lastDailyClaimDate: date,
  lastDailyWarpDate: date,
  totalPulls: count,
  adBoostsUsed: count,
  boosterInventory: z.record(z.enum(['x2_1h', 'x5_30m', 'x10_15m', 'x20_5m']), count),
  adCooldowns: z.record(z.string().regex(/^[a-z][a-z0-9_]*$/), amount),
});
const walletSchema = z
  .strictObject({
    coins: count,
    lifetimeEarned: count,
    transactions: z
      .array(z.strictObject({ id: z.string(), timestamp: count, reason: z.string(), delta: z.int() }))
      .max(25),
  })
  .refine((w) => w.lifetimeEarned >= w.coins);
const v1 = z.strictObject({
  schemaVersion: z.literal(1),
  appVersion: z.string().regex(/^\d+\.\d+\.\d+(?:\.[1-9]\d*)?$/),
  activeWorld: z.literal('earth'),
  worlds: z.strictObject({ earth }),
  shared: z
    .strictObject({
      wallet: walletSchema,
      isVip: z.boolean(),
      tutorialRewardClaimed: z.boolean(),
      hasCompletedTutorial: z.boolean(),
      specialists: z.record(
        specialist,
        z.strictObject({
          id: specialist,
          rank: z.int().positive(),
          copies: count,
          assignedBuildingId: building.nullable(),
          slotIndex: slot.nullable(),
        }),
      ),
      totalShares: amount,
      spentShares: amount,
      prestigeCount: count,
      unlockedPrestigePerks: z.array(z.enum(PRESTIGE_UPGRADES.map((p) => p.id))),
    })
    .refine(
      (s) =>
        s.totalShares >= s.spentShares && Object.entries(s.specialists).every(([id, item]) => id === item.id),
    ),
});
export function migrateSave(data: unknown) {
  // Valider chaque version avant d'appliquer les migrations successives.
  // Un transfert signé des 12 secteurs doit rester valide, y compris les régions inactives.
  const source = z
    .object({
      worlds: z.object({ earth: z.looseObject({ mapsState: z.record(z.string(), z.looseObject({})) }) }),
    })
    .safeParse(data);
  if (source.success) {
    const earth = source.data.worlds.earth;
    for (const snap of [earth, ...Object.values(earth.mapsState)]) {
      const defaults = {
        levels: 0,
        managersHired: false,
        modules: {},
        cycles: { progress: 0, isRunning: false, readyToCollect: false },
        managerPowers: { activeUntil: 0, cooldownUntil: 0 },
      };
      for (const [field, initial] of Object.entries(defaults)) {
        const record = snap[field];
        if (record && typeof record === 'object' && !Array.isArray(record))
          snap[field] = { ...Object.fromEntries(NEW_SECTORS.map((id) => [id, initial])), ...record };
      }
    }
    const original = data as { worlds: Record<string, unknown> };
    data = { ...original, worlds: { ...original.worlds, earth } };
  }
  const parsed = v1.safeParse(data);
  if (!parsed.success) throw new Error(tr('Données de partie invalides ou version incompatible.'));
  const { wallet, ...shared } = parsed.data.shared;
  const city: CitySaveData = { ...parsed.data.worlds.earth, ...shared };
  const active = city.mapsState[city.activeMapId];
  if (active.budget !== city.budget || active.lastSavedAt !== city.lastSavedAt)
    throw new Error(tr('Montants de la ville incohérents.'));
  return { city, wallet };
}

export function exportSave() {
  const { coins, lifetimeEarned, transactions } = useWalletStore.getState();
  const {
    specialists,
    totalShares,
    spentShares,
    prestigeCount,
    unlockedPrestigePerks,
    isVip,
    tutorialRewardClaimed,
    hasCompletedTutorial,
    ...earth
  } = toSaveData(useCityStore.getState());
  const shared: SharedProgress = {
    specialists,
    totalShares,
    spentShares,
    prestigeCount,
    unlockedPrestigePerks,
    isVip,
    tutorialRewardClaimed,
    hasCompletedTutorial,
  };
  const worlds: WorldSaves = { earth };
  const data = {
    schemaVersion: 1,
    appVersion: APP_VERSION,
    activeWorld: 'earth',
    worlds,
    shared: { ...shared, wallet: { coins, lifetimeEarned, transactions } },
  };
  migrateSave(data);
  const json = JSON.stringify({ ...data, signature: transferSignature(data) });
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return { json, code: btoa(binary) };
}
export const MAX_TRANSFER_SIZE = 1000000;
export function previewSave(input: string) {
  if (!input.trim() || input.length > MAX_TRANSFER_SIZE)
    throw new Error(tr('Code vide ou fichier trop volumineux.'));
  const text = input.trim();
  let file: unknown;
  try {
    const json = text.startsWith('{')
      ? text
      : new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(text), (c) => c.charCodeAt(0)));
    file = JSON.parse(json);
  } catch {
    throw new Error(tr('Code Base64 ou fichier JSON illisible.'));
  }
  if (!file || typeof file !== 'object' || !('signature' in file)) throw new Error(tr('Signature absente.'));
  const { signature, ...data } = file;
  if (!('schemaVersion' in data) || data.schemaVersion !== 1)
    throw new Error(tr('Version de sauvegarde non prise en charge.'));
  if (signature !== transferSignature(data))
    throw new Error(tr('Signature invalide. Sauvegarde modifiée ou corrompue.'));
  return migrateSave(data);
}

export function importSave(input: string) {
  const { city, wallet } = previewSave(input);
  if (useCityStore.getState().isAdLoading) throw new Error(tr('Attendez la fin de la publicité.'));
  const walletBackup = walletKey + '_backup';
  const previous = [cityKey, backup, walletKey, walletBackup].map((key) => ({
    key,
    value: localStorage.getItem(key),
  }));
  try {
    const snapshot = { state: wallet, version: 1 };
    writeSignedStorage(cityKey, backup, 5, city);
    writeSignedStorage(walletKey, walletBackup, 1, snapshot);
    for (const [key, copy, expected] of [
      [cityKey, backup, city],
      [walletKey, walletBackup, snapshot],
    ] as const) {
      const read = readSignedStorage(key, copy);
      if (
        read.tampered ||
        JSON.stringify(read.payload) !== JSON.stringify(expected) ||
        localStorage.getItem(key) !== localStorage.getItem(copy)
      )
        throw Error();
    }
  } catch {
    for (const { key, value } of previous)
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    throw new Error(tr('Stockage indisponible. Import annulé.'));
  }
  useWalletStore.setState(wallet);
  useCityStore.setState(useCityStore.getInitialState(), true);
  useCityStore.getState().hydrate();
}
