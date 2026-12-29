import { tr } from '@/i18n';
import type { BoosterTokenId, MissionDefinition } from '../types';

export const BOOSTER_TOKENS: Record<
  BoosterTokenId,
  {
    id: BoosterTokenId;
    name: string;
    multiplier: 2 | 5 | 10 | 20;
    durationSec: number;
    durationLabel: string;
    hubCost: number;
    accentHex: string;
  }
> = {
  x2_1h: {
    id: 'x2_1h',
    name: tr("Jeton ×2"),
    multiplier: 2,
    durationSec: 3600,
    durationLabel: tr("1 h"),
    hubCost: 15,
    accentHex: '#0EA5E9',
  },
  x5_30m: {
    id: 'x5_30m',
    name: tr("Jeton ×5"),
    multiplier: 5,
    durationSec: 1800,
    durationLabel: tr("30 min"),
    hubCost: 30,
    accentHex: '#10B981',
  },
  x10_15m: {
    id: 'x10_15m',
    name: tr("Jeton ×10"),
    multiplier: 10,
    durationSec: 900,
    durationLabel: tr("15 min"),
    hubCost: 55,
    accentHex: '#8B5CF6',
  },
  x20_5m: {
    id: 'x20_5m',
    name: tr("Jeton ×20"),
    multiplier: 20,
    durationSec: 300,
    durationLabel: tr("5 min"),
    hubCost: 85,
    accentHex: '#F59E0B',
  },
};

export const BOOSTER_TOKEN_LIST = Object.values(BOOSTER_TOKENS);

export const TIME_WARPS = [
  { id: 'warp_1h', label: tr("+1 heure"), seconds: 3600, hubCost: 20 },
  { id: 'warp_4h', label: tr("+4 heures"), seconds: 4 * 3600, hubCost: 50 },
  { id: 'warp_24h', label: tr("+24 heures"), seconds: 24 * 3600, hubCost: 140 },
] as const;

export const MISSIONS: readonly MissionDefinition[] = [
  {
    id: 'build_commercial',
    title: tr("1. Premier commerce"),
    description: tr("Construisez la Zone Commerciale (180 $)."),
    rewardKind: 'cash',
    rewardAmount: 250,
    target: 1,
  },
  {
    id: 'hire_first_manager',
    title: tr("2. Automatiser un secteur"),
    description: tr("Embauchez 1 Manager dans l’onglet Équipe."),
    rewardKind: 'hub',
    rewardAmount: 15,
    target: 1,
  },
  {
    id: 'assign_specialist',
    title: tr("3. Équiper un Spécialiste"),
    description: tr("Affectez 1 Spécialiste (×1,5..×20) à un bâtiment."),
    rewardKind: 'chest',
    rewardAmount: 1,
    target: 1,
  },
  {
    id: 'build_defense',
    title: tr("4. Sécuriser la cité"),
    description: tr("Construisez le Ministère de la Défense (1,80 K $)."),
    rewardKind: 'cash',
    rewardAmount: 3_500,
    target: 1,
  },
  {
    id: 'reach_era_2',
    title: tr("5. Cité en essor"),
    description: tr("Atteignez 100 habitants dans TerraCity."),
    rewardKind: 'rp',
    rewardAmount: 15,
    target: 100,
  },
  {
    id: 'build_station',
    title: tr("6. Ligne TGV"),
    description: tr("Construisez la Grande Gare Ferroviaire (250 K $)."),
    rewardKind: 'hub',
    rewardAmount: 25,
    target: 1,
  },
  {
    id: 'do_prestige',
    title: tr("7. Cotation en Bourse"),
    description: tr("Effectuez votre 1er Prestige (1,00 M $ cumulés)."),
    rewardKind: 'hub',
    rewardAmount: 50,
    target: 1,
  },
  {
    id: 'build_port',
    title: tr("8. Cap maritime"),
    description: tr("Construisez le Grand Port Maritime (4,50 M $)."),
    rewardKind: 'chest',
    rewardAmount: 1,
    target: 1,
  },
  {
    id: 'build_airport',
    title: tr("9. Hub aérien"),
    description: tr("Construisez le Grand Aéroport International (450 Md $)."),
    rewardKind: 'hub',
    rewardAmount: 80,
    target: 1,
  },
  {
    id: 'build_cityhall',
    title: tr("10. Trillionnaire !"),
    description: tr("Construisez le Capitole Ultime à 1,00 T $."),
    rewardKind: 'hub',
    rewardAmount: 200,
    target: 1,
  },
] as const;

export const DAILY_REWARDS: readonly {
  day: number;
  label: string;
  hubCoins: number;
  freeChest?: boolean;
}[] = [
  { day: 1, label: tr("Jour 1"), hubCoins: 10 },
  { day: 2, label: tr("Jour 2"), hubCoins: 15 },
  { day: 3, label: tr("Jour 3"), hubCoins: 20, freeChest: true },
  { day: 4, label: tr("Jour 4"), hubCoins: 25 },
  { day: 5, label: tr("Jour 5"), hubCoins: 35 },
  { day: 6, label: tr("Jour 6"), hubCoins: 45 },
  { day: 7, label: tr("Jour 7"), hubCoins: 80, freeChest: true },
] as const;
