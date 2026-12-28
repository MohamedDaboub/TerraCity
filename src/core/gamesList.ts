import type { GameManifest } from './types';

/**
 * Registre central du Hub.
 * Pour ajouter un nouveau jeu dans `src/games/`, il suffit d'ajouter une entrée
 * ci-dessous sans modifier `walletStore.ts` ni `AdManager.ts`.
 *
 * TODO(CODEX): Passer `candivelle` à `status: 'available'` et `implemented: true`
 * dès que `src/games/candivelle/` est créé en Phase 2.
 */
export const GAMES_LIST: readonly GameManifest[] = [
  {
    id: 'terracity',
    title: 'TerraCity Idle',
    subtitle: 'City-Builder 3D évolutif',
    description:
      'Bâtissez une ville vivante en 3D sur une maquette terrestre, sécurisez vos quartiers et traversez 4 Ères.',
    category: 'Stratégie & Idle',
    accentHex: '#0EA5E9',
    status: 'available',
    implemented: true,
    badge: 'Jouable',
  },
  {
    id: 'candivelle',
    title: 'Candivelle',
    subtitle: 'Match-3 sucré & combos',
    description:
      'Enchaînez les puzzles Match-3 pour gagner des pièces communes utilisables dans tout le Hub.',
    category: 'Puzzle Match-3',
    accentHex: '#EC4899',
    status: 'coming_soon',
    implemented: false,
    badge: 'Phase 2',
  },
] as const;

export function getAvailableGames(): GameManifest[] {
  return GAMES_LIST.filter((game) => game.status === 'available' && game.implemented);
}
