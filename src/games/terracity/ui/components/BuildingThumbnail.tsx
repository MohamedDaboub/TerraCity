import { ORIGINAL_ORDER } from '../../config/buildings';
import type { BuildingId } from '../../types';

export function spritePosition(index: number) {
  return `${((index % 4) * 100) / 3}% ${Math.floor(index / 4) * 50}%`;
}

const districtPositions: Partial<Record<BuildingId, string>> = {
  stadium: '0% 0%',
  park: '100% 0%',
  resort: '0% 100%',
  culture: '100% 100%',
};

export function BuildingThumbnail({ id }: { id: BuildingId }) {
  const district = districtPositions[id];
  return (
    <span
      aria-hidden
      className="building-art"
      style={district ? {
        backgroundImage: "url('/terracity/districts.webp')",
        backgroundSize: '200% 200%',
        backgroundPosition: district,
      } : { backgroundPosition: spritePosition(ORIGINAL_ORDER.indexOf(id)) }}
    />
  );
}

const icons = [
  'map',
  'buildings',
  'team',
  'research',
  'shop',
  'boost',
  'chest',
  'missions',
  'coin',
  'world',
  'science',
  'gift',
] as const;
export function GameIcon({ name }: { name: (typeof icons)[number] }) {
  return (
    <span
      aria-hidden
      className="game-art"
      style={{ backgroundPosition: spritePosition(icons.indexOf(name)) }}
    />
  );
}
