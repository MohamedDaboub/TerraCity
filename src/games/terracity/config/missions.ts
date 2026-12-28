import type { MissionDefinition } from '../types';

export const MISSIONS: readonly MissionDefinition[] = [
  {
    id: 'build_defense',
    title: 'Protéger la ville',
    description: 'Construisez le Ministère de la Défense (Niv. 1).',
    rewardKind: 'cash',
    rewardAmount: 180,
    target: 1,
  },
  {
    id: 'hire_first_manager',
    title: 'Première automatisation',
    description: 'Embauchez 1 Manager dans l’onglet Équipe.',
    rewardKind: 'hub',
    rewardAmount: 15,
    target: 1,
  },
  {
    id: 'assign_specialist',
    title: 'Combo Spécialiste',
    description: 'Affectez 1 Spécialiste à un bâtiment.',
    rewardKind: 'chest',
    rewardAmount: 1,
    target: 1,
  },
  {
    id: 'build_station',
    title: 'En voiture !',
    description: 'Construisez la Gare Ferroviaire pour lancer le train 3D.',
    rewardKind: 'hub',
    rewardAmount: 25,
    target: 1,
  },
  {
    id: 'reach_era_2',
    title: 'Cité en essor',
    description: 'Atteignez 100 habitants dans TerraCity.',
    rewardKind: 'rp',
    rewardAmount: 15,
    target: 100,
  },
  {
    id: 'build_port',
    title: 'Cap sur la rivière',
    description: 'Construisez le Port Fluvial pour lancer le bateau cargo.',
    rewardKind: 'hub',
    rewardAmount: 35,
    target: 1,
  },
  {
    id: 'build_airport',
    title: 'Ouverture internationale',
    description: 'Construisez l’Aéroport International et son avion 3D.',
    rewardKind: 'chest',
    rewardAmount: 1,
    target: 1,
  },
  {
    id: 'use_ad_boost',
    title: 'Turbo économique',
    description: 'Activez un Boost ×2 (Pub) depuis la carte.',
    rewardKind: 'cash',
    rewardAmount: 250,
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
