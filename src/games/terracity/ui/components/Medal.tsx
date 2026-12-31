import type { Trophy } from '../../engine/achievements';

// Stable sprite positions, independent of achievement sorting and translations.
const positions: Record<Trophy['id'] | 'cup', number> = {
  first: 0, village: 1, capital: 2, crew: 3,
  board: 4, sky: 5, growth: 6, metro: 7,
  grand: 8, legend: 9, island: 10, all: 11,
  rebirth: 12, dynasty: 13, cup: 14,
};

export function MedalArt({id}: {id: keyof typeof positions}) {
  const tile = positions[id];
  const backgroundPosition = `${(tile % 4) * 100 / 3}% ${Math.floor(tile / 4) * 100 / 3}%`;
  return <span aria-hidden="true" className="medal-art" style={{ backgroundPosition }} />;
}
