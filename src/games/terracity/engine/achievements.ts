import { tr } from '@/i18n';
import type { BuildingLevels } from '../types';

export const achievements = [
  { id: 'first', key: 'built', target: 1, coins: 5, title: tr('Première pierre') },
  { id: 'village', key: 'built', target: 6, coins: 12, title: tr('Village animé') },
  { id: 'capital', key: 'built', target: 16, coins: 50, title: tr('Capitale complète') },
  { id: 'crew', key: 'team', target: 4, coins: 15, title: tr('Équipe en place') },
  { id: 'board', key: 'team', target: 16, coins: 60, title: tr('Conseil municipal') },
  { id: 'sky', key: 'best', target: 100, coins: 15, title: tr('Nouvelle rive') },
  { id: 'growth', key: 'best', target: 500, coins: 25, title: tr('En pleine expansion') },
  { id: 'metro', key: 'best', target: 1500, coins: 50, title: tr('Métropole') },
  { id: 'grand', key: 'best', target: 3000, coins: 80, title: tr('Cité du futur') },
  { id: 'legend', key: 'best', target: 5000, coins: 120, title: tr('Bâtisseur légendaire') },
  { id: 'island', key: 'south', target: 16, coins: 100, title: tr('Les deux rives') },
  { id: 'all', key: 'masters', target: 16, coins: 500, title: tr('Terre accomplie') },
  { id: 'rebirth', key: 'prestige', target: 1, coins: 20, title: tr('Renaissance') },
  { id: 'dynasty', key: 'prestige', target: 10, coins: 90, title: tr('Dynastie') },
] as const;
export type Trophy = (typeof achievements)[number];
export const descriptions = {
  built: tr('Secteurs construits dans une ville'),
  team: tr('Managers dans une ville'),
  best: tr('Niveau record d’un bâtiment'),
  south: tr('Secteurs au niveau 100 dans une ville'),
  masters: tr('Secteurs au niveau 5 000 dans une ville'),
  prestige: tr('Prestiges réalisés'),
};
export function records(s: {
  levels: BuildingLevels;
  managersHired: Record<string, boolean>;
  prestigeCount: number;
}) {
  const levels = Object.values(s.levels);
  return {
    built: levels.filter((n) => n > 0).length,
    team: Object.values(s.managersHired).filter(Boolean).length,
    best: Math.max(...levels),
    south: levels.filter((n) => n >= 100).length,
    masters: levels.filter((n) => n >= 5000).length,
    prestige: s.prestigeCount,
  };
}
export function readyAchievements(best: Record<string, number>, claimed: string[]) {
  return achievements.filter((a) => !claimed.includes(a.id) && (best[a.key] ?? 0) >= a.target).length;
}
