import type { BuildingId } from '../../types';

/**
 * Miniatures architecturales illustrées des 12 secteurs (remplace les pictogrammes plats).
 */
export function BuildingThumbnail({ id }: { id: BuildingId }) {
  const sky =
    id === 'airport'
      ? ['#38BDF8', '#1E3A8A']
      : id === 'dam' || id === 'port' || id === 'energy'
        ? ['#0EA5E9', '#075985']
        : id === 'defense'
          ? ['#10B981', '#065F46']
          : id === 'hospital'
            ? ['#FB7185', '#9F1239']
            : id === 'research'
              ? ['#A78BFA', '#4C1D95']
              : id === 'cityhall' || id === 'commercial'
                ? ['#FBBF24', '#92400E']
                : id === 'business'
                  ? ['#60A5FA', '#1E3A8A']
                  : id === 'station'
                    ? ['#F87171', '#7F1D1D']
                    : ['#38BDF8', '#0284C7'];

  return (
    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-2 border-white shadow-md">
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <defs>
          <linearGradient id={`tb-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={sky[0]} />
            <stop offset="100%" stopColor={sky[1]} />
          </linearGradient>
        </defs>
        <rect width="64" height="64" fill={`url(#tb-${id})`} />
        <rect y="48" width="64" height="16" fill="#334155" opacity="0.5" />

        {id === 'residential' && (
          <g>
            <rect x="10" y="24" width="19" height="28" rx="2" fill="#F1ECE1" />
            <rect x="33" y="16" width="21" height="36" rx="2" fill="#E2E8F0" />
            <rect x="14" y="28" width="4" height="5" fill="#38BDF8" />
            <rect x="21" y="28" width="4" height="5" fill="#FDE68A" />
            <rect x="38" y="22" width="4" height="5" fill="#38BDF8" />
            <rect x="46" y="22" width="4" height="5" fill="#FDE68A" />
            <rect x="38" y="32" width="4" height="5" fill="#FDE68A" />
            <rect x="46" y="32" width="4" height="5" fill="#38BDF8" />
          </g>
        )}
        {(id === 'commercial' || id === 'business') && (
          <g>
            <rect x="12" y="26" width="16" height="26" rx="2" fill="#CBD5E1" />
            <rect x="24" y="10" width="24" height="42" rx="2" fill="#1E293B" />
            <rect x="28" y="15" width="16" height="4" fill="#FBBF24" />
            <rect x="28" y="23" width="16" height="4" fill="#7DD3FC" />
            <rect x="28" y="31" width="16" height="4" fill="#FBBF24" />
          </g>
        )}
        {id === 'dam' && (
          <g>
            <path d="M8 22 Q32 32 56 22 L56 50 L8 50 Z" fill="#CBD5E1" />
            <rect x="20" y="28" width="6" height="22" fill="#7DD3FC" />
            <rect x="30" y="30" width="6" height="20" fill="#E0F7FF" />
            <rect x="40" y="28" width="6" height="22" fill="#7DD3FC" />
            <rect x="0" y="48" width="64" height="16" fill="#0284C7" />
          </g>
        )}
        {id === 'energy' && (
          <g>
            <rect x="0" y="46" width="64" height="18" fill="#0369A1" />
            <rect x="22" y="22" width="4" height="26" fill="#F8FAFC" />
            <path d="M24 22 L12 14 M24 22 L36 14 M24 22 L24 8" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <rect x="44" y="28" width="3" height="20" fill="#F8FAFC" />
            <path d="M45.5 28 L36 22 M45.5 28 L55 22 M45.5 28 L45.5 16" stroke="#E0F2FE" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
        {id === 'airport' && (
          <g>
            <rect x="4" y="44" width="56" height="8" rx="1" fill="#1E293B" />
            <path d="M10 48 H54" stroke="#F8FAFC" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M14 28 L50 18 L46 24 L20 32 Z" fill="#FFFFFF" />
            <rect x="40" y="26" width="8" height="18" fill="#CBD5E1" />
            <rect x="37" y="22" width="14" height="6" rx="1" fill="#38BDF8" />
          </g>
        )}
        {id === 'station' && (
          <g>
            <path d="M8 48 V28 Q32 14 56 28 V48 Z" fill="#F8FAFC" />
            <rect x="14" y="34" width="36" height="14" rx="2" fill="#DC2626" />
            <rect x="20" y="38" width="24" height="6" fill="#FEF08A" />
          </g>
        )}
        {id === 'port' && (
          <g>
            <rect x="0" y="46" width="64" height="18" fill="#0369A1" />
            <rect x="8" y="34" width="18" height="12" fill="#EF4444" />
            <rect x="28" y="34" width="18" height="12" fill="#F59E0B" />
            <path d="M46 46 V14 H18" fill="none" stroke="#FACC15" strokeWidth="4" />
          </g>
        )}
        {id === 'defense' && (
          <g>
            <polygon points="32,12 52,24 52,46 12,46 12,24" fill="#334155" />
            <circle cx="32" cy="30" r="9" fill="none" stroke="#34D399" strokeWidth="2.5" />
            <line x1="32" y1="30" x2="39" y2="23" stroke="#6EE7B7" strokeWidth="2.5" />
          </g>
        )}
        {id === 'hospital' && (
          <g>
            <rect x="12" y="18" width="40" height="34" rx="3" fill="#F8FAFC" />
            <rect x="28" y="24" width="8" height="22" rx="1" fill="#F43F5E" />
            <rect x="21" y="31" width="22" height="8" rx="1" fill="#F43F5E" />
          </g>
        )}
        {id === 'research' && (
          <g>
            <rect x="12" y="32" width="40" height="20" rx="2" fill="#F8FAFC" />
            <path d="M18 32 A14 14 0 0 1 46 32 Z" fill="#C4B5FD" />
            <circle cx="32" cy="14" r="4" fill="#FDE047" />
          </g>
        )}
        {id === 'cityhall' && (
          <g>
            <rect x="10" y="30" width="44" height="22" fill="#FFFDF7" />
            <path d="M18 30 A14 14 0 0 1 46 30 Z" fill="#F59E0B" />
            <rect x="30.5" y="10" width="3" height="8" fill="#FEF08A" />
            {[16, 26, 36, 46].map((x) => (
              <rect key={x} x={x} y="34" width="3" height="16" fill="#CBD5E1" />
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
