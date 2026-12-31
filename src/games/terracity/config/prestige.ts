import { tr } from '@/i18n';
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
    name: tr("Capital d’Amorçage"),
    description: tr("Démarrez chaque nouvelle partie après Prestige avec 50,0 K $ immédiatement."),
    costShares: 5,
    effectLabel: tr("Départ 50 K $"),
    accentHex: '#F59E0B',
  },
  {
    id: 'keep_starter_managers',
    name: tr("Cadres Fidèles"),
    description: tr("Conservez automatiquement les Managers des 3 premiers bâtiments après chaque Prestige."),
    costShares: 12,
    effectLabel: tr("3 Managers gardés"),
    accentHex: '#10B981',
  },
  {
    id: 'offline_6h',
    name: tr("Direction Permanente"),
    description: tr("Augmente à vie le rendement hors ligne de 20 points, jusqu’à 100 % avec la recherche."),
    costShares: 20,
    effectLabel: tr("Rendement hors ligne +20 pts"),
    accentHex: '#0EA5E9',
  },
  {
    id: 'share_boost_12',
    name: tr("Dividende Majoré"),
    description: tr("Le bonus initial par action passe de 10 % à 12 %."),
    costShares: 35,
    effectLabel: tr("+12 % par action au départ"),
    accentHex: '#8B5CF6',
  },
] as const;

export function calculateClaimableShares(runEarned: number): number {
  if (!Number.isFinite(runEarned) || runEarned < PRESTIGE_UNLOCK_RUN_EARNED) return 0;
  // Five shares at the first million, then five more per tenfold increase.
  return Math.floor(5 + 5 * Math.log10(runEarned / PRESTIGE_UNLOCK_RUN_EARNED));
}

export function getPrestigeMultiplier(
  totalShares: number,
  unlockedPerks: readonly string[]
): number {
  const perShare = unlockedPerks.includes('share_boost_12') ? 0.12 : 0.1;
  const bonus = Math.max(0,totalShares)*perShare;
  return bonus<=1 ? 1+bonus : 2+1.6*Math.log1p((bonus-1)/1.6);
}
