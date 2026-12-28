export interface PrestigeUpgradeDefinition {
  id: 'keep_starter_managers' | 'headstart_cash' | 'offline_6h' | 'share_boost_12';
  name: string;
  description: string;
  costShares: number;
  effectLabel: string;
  accentHex: string;
}

export const PRESTIGE_UNLOCK_RUN_EARNED = 1_000_000; // 1,00 M $

export const PRESTIGE_UPGRADES: readonly PrestigeUpgradeDefinition[] = [
  {
    id: 'headstart_cash',
    name: 'Capital d’Amorçage',
    description: 'Démarrez chaque nouvelle partie après Prestige avec 50,0 K $ immédiatement.',
    costShares: 5,
    effectLabel: 'Départ 50 K $',
    accentHex: '#F59E0B',
  },
  {
    id: 'keep_starter_managers',
    name: 'Cadres Fidèles',
    description: 'Conservez automatiquement les Managers des 3 premiers bâtiments après chaque Prestige.',
    costShares: 12,
    effectLabel: '3 Managers gardés',
    accentHex: '#10B981',
  },
  {
    id: 'offline_6h',
    name: 'Direction Permanente',
    description: 'Fait passer le plafond de gains hors-ligne de 2 h à 6 h à vie.',
    costShares: 20,
    effectLabel: 'Hors-ligne 6 h',
    accentHex: '#0EA5E9',
  },
  {
    id: 'share_boost_12',
    name: 'Dividende Majoré',
    description: 'Augmente le bonus permanent de chaque Action d’État de +10 % à +12 %.',
    costShares: 35,
    effectLabel: '+12 % / Action',
    accentHex: '#8B5CF6',
  },
] as const;

export function calculateClaimableShares(runEarned: number): number {
  if (!Number.isFinite(runEarned) || runEarned < PRESTIGE_UNLOCK_RUN_EARNED) return 0;
  return Math.max(1, Math.floor(Math.sqrt(runEarned / PRESTIGE_UNLOCK_RUN_EARNED) * 5));
}

export function getPrestigeMultiplier(
  totalShares: number,
  unlockedPerks: readonly string[]
): number {
  const perShare = unlockedPerks.includes('share_boost_12') ? 0.12 : 0.1;
  return 1 + Math.max(0, totalShares) * perShare;
}
