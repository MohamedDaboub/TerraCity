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
    name: 'Jeton ×2',
    multiplier: 2,
    durationSec: 3600,
    durationLabel: '1 h',
    hubCost: 15,
    accentHex: '#0EA5E9',
  },
  x5_30m: {
    id: 'x5_30m',
    name: 'Jeton ×5',
    multiplier: 5,
    durationSec: 1800,
    durationLabel: '30 min',
    hubCost: 30,
    accentHex: '#10B981',
  },
  x10_15m: {
    id: 'x10_15m',
    name: 'Jeton ×10',
    multiplier: 10,
    durationSec: 900,
    durationLabel: '15 min',
    hubCost: 55,
    accentHex: '#8B5CF6',
  },
  x20_5m: {
    id: 'x20_5m',
    name: 'Jeton ×20',
    multiplier: 20,
    durationSec: 300,
    durationLabel: '5 min',
    hubCost: 85,
    accentHex: '#F59E0B',
  },
};

export const BOOSTER_TOKEN_LIST = Object.values(BOOSTER_TOKENS);

export const TIME_WARPS = [
  { id: 'warp_1h', label: '+1 heure', seconds: 3600, hubCost: 20 },
  { id: 'warp_4h', label: '+4 heures', seconds: 4 * 3600, hubCost: 50 },
  { id: 'warp_24h', label: '+24 heures', seconds: 24 * 3600, hubCost: 140 },
] as const;

export const MISSIONS: readonly MissionDefinition[] = [
  {
    id: 'build_commercial',
    title: '1. Premier commerce',
    description: 'Construisez la Zone Commerciale (180 $).',
    rewardKind: 'cash',
    rewardAmount: 250,
    target: 1,
  },
  {
    id: 'hire_first_manager',
    title: '2. Automatiser un secteur',
    description: 'Embauchez 1 Manager dans l’onglet Équipe.',
    rewardKind: 'hub',
    rewardAmount: 15,
    target: 1,
  },
  {
    id: 'assign_specialist',
    title: '3. Équiper un Spécialiste',
    description: 'Affectez 1 Spécialiste (×1,5..×20) à un bâtiment.',
    rewardKind: 'chest',
    rewardAmount: 1,
    target: 1,
  },
  {
    id: 'build_defense',
    title: '4. Sécuriser la cité',
    description: 'Construisez le Ministère de la Défense (1,80 K $).',
    rewardKind: 'cash',
    rewardAmount: 3_500,
    target: 1,
  },
  {
    id: 'reach_era_2',
    title: '5. Cité en essor',
    description: 'Atteignez 100 habitants dans TerraCity.',
    rewardKind: 'rp',
    rewardAmount: 15,
    target: 100,
  },
  {
    id: 'build_station',
    title: '6. Ligne TGV',
    description: 'Construisez la Grande Gare Ferroviaire (250 K $).',
    rewardKind: 'hub',
    rewardAmount: 25,
    target: 1,
  },
  {
    id: 'do_prestige',
    title: '7. Cotation en Bourse',
    description: 'Effectuez votre 1er Prestige (1,00 M $ cumulés).',
    rewardKind: 'hub',
    rewardAmount: 50,
    target: 1,
  },
  {
    id: 'build_port',
    title: '8. Cap maritime',
    description: 'Construisez le Grand Port Maritime (4,50 M $).',
    rewardKind: 'chest',
    rewardAmount: 1,
    target: 1,
  },
  {
    id: 'build_airport',
    title: '9. Hub aérien',
    description: 'Construisez le Grand Aéroport International (450 Md $).',
    rewardKind: 'hub',
    rewardAmount: 80,
    target: 1,
  },
  {
    id: 'build_cityhall',
    title: '10. Trillionnaire !',
    description: 'Construisez le Capitole Ultime à 1,00 T $.',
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
  { day: 1, label: 'Jour 1', hubCoins: 10 },
  { day: 2, label: 'Jour 2', hubCoins: 15 },
  { day: 3, label: 'Jour 3', hubCoins: 20, freeChest: true },
  { day: 4, label: 'Jour 4', hubCoins: 25 },
  { day: 5, label: 'Jour 5', hubCoins: 35 },
  { day: 6, label: 'Jour 6', hubCoins: 45 },
  { day: 7, label: 'Jour 7', hubCoins: 80, freeChest: true },
] as const;
