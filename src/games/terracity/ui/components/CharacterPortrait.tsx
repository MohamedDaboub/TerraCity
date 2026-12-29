import { SPECIALISTS } from '../../config/specialists';
import { ORIGINAL_ORDER } from '../../config/buildings';
import { spritePosition } from './BuildingThumbnail';
import { useState } from 'react';
import type { SpecialistRarity } from '../../types';

export type PortraitFrame = 'bronze' | 'silver' | 'gold' | 'epic' | 'legendary';

interface CharacterTraits {
  bg1: string;
  bg2: string;
  skin: string;
  skinShade: string;
  hair: string;
  hairStyle: 'short' | 'bob' | 'bun' | 'wave' | 'fade' | 'silver';
  outfit: string;
  accent: string;
  hat?: 'general' | 'hardhat' | 'pilot' | 'conductor' | 'captain';
  glasses?: boolean;
  beard?: boolean;
  stethoscope?: boolean;
  sash?: boolean;
}

const PORTRAIT_TRAITS: Record<string, CharacterTraits> = {
    mgr_culture: { bg1: '#8264cc', bg2: '#0369A1', skin: '#F1C6A6', skinShade: '#DFAA87', hair: '#4A2C2A', hairStyle: 'wave', outfit: '#1E3A5F', accent: '#38BDF8' },
  mgr_stadium: { bg1: '#18a675', bg2: '#1E3A8A', skin: '#925236', skinShade: '#793a2d', hair: '#1C1917', hairStyle: 'fade', outfit: '#0F172A', accent: '#38BDF8', glasses: true },
  mgr_park: { bg1: '#e95777', bg2: '#9F1239', skin: '#D49A74', skinShade: '#BC815C', hair: '#231A16', hairStyle: 'bun', outfit: '#B53068', accent: '#e95777', glasses: true },
  mgr_resort: { bg1: '#039fad', bg2: '#1E3A8A', skin: '#DFAC88', skinShade: '#C8916D', hair: '#2E2522', hairStyle: 'fade', outfit: '#0F172A', accent: '#FBBF24', beard: true },
  mgr_residential: { bg1: '#0EA5E9', bg2: '#0369A1', skin: '#F1C6A6', skinShade: '#DFAA87', hair: '#4A2C2A', hairStyle: 'bob', outfit: '#1E3A5F', accent: '#38BDF8' },
  mgr_commercial: { bg1: '#F59E0B', bg2: '#B45309', skin: '#E9B996', skinShade: '#D49E79', hair: '#2C221E', hairStyle: 'short', outfit: '#1F2937', accent: '#FBBF24', glasses: true },
  mgr_defense: { bg1: '#10B981', bg2: '#065F46', skin: '#E2AF8C', skinShade: '#CA936F', hair: '#3B3734', hairStyle: 'silver', outfit: '#365314', accent: '#F59E0B', hat: 'general', beard: true },
  mgr_dam: { bg1: '#0284C7', bg2: '#0C4A6E', skin: '#E5B492', skinShade: '#CE9874', hair: '#3B2F2F', hairStyle: 'short', outfit: '#0F4C81', accent: '#FACC15', hat: 'hardhat' },
  mgr_station: { bg1: '#EF4444', bg2: '#991B1B', skin: '#F0C4A2', skinShade: '#DBA681', hair: '#5A4636', hairStyle: 'silver', outfit: '#1E293B', accent: '#EF4444', hat: 'conductor' },
  mgr_port: { bg1: '#0EA5E9', bg2: '#1E3A8A', skin: '#DFAC88', skinShade: '#C8916D', hair: '#2E2522', hairStyle: 'fade', outfit: '#0F172A', accent: '#FBBF24', hat: 'captain', beard: true },
  mgr_business: { bg1: '#3B82F6', bg2: '#1E3A8A', skin: '#C88D68', skinShade: '#B07452', hair: '#1C1917', hairStyle: 'fade', outfit: '#0F172A', accent: '#38BDF8', glasses: true },
  mgr_hospital: { bg1: '#F43F5E', bg2: '#9F1239', skin: '#D49A74', skinShade: '#BC815C', hair: '#231A16', hairStyle: 'bun', outfit: '#F8FAFC', accent: '#F43F5E', stethoscope: true },
  mgr_energy: { bg1: '#06B6D4', bg2: '#155E75', skin: '#C98F68', skinShade: '#B17752', hair: '#1E1B18', hairStyle: 'wave', outfit: '#1E3A5F', accent: '#22D3EE', hat: 'hardhat' },
  mgr_research: { bg1: '#8B5CF6', bg2: '#4C1D95', skin: '#F2C9AD', skinShade: '#DCAE8F', hair: '#6D3D2C', hairStyle: 'bun', outfit: '#F1F5F9', accent: '#8B5CF6', glasses: true },
  mgr_airport: { bg1: '#6366F1', bg2: '#312E81', skin: '#E6B796', skinShade: '#CE9C7A', hair: '#2C1F1A', hairStyle: 'bob', outfit: '#1E293B', accent: '#FBBF24', hat: 'pilot' },
  mgr_cityhall: { bg1: '#D97706', bg2: '#78350F', skin: '#F0C5A7', skinShade: '#DBA888', hair: '#8D5B4C', hairStyle: 'wave', outfit: '#1E293B', accent: '#F59E0B', sash: true },

  // === 12 SPECIALISTS ===
  foreman: { bg1: '#64748B', bg2: '#334155', skin: '#E3B08E', skinShade: '#CB9673', hair: '#3B2F2F', hairStyle: 'short', outfit: '#EA580C', accent: '#FACC15', hat: 'hardhat', beard: true },
  rail_inspector: { bg1: '#475569', bg2: '#1E293B', skin: '#EDC2A2', skinShade: '#D4A584', hair: '#2A211E', hairStyle: 'short', outfit: '#1E3A8A', accent: '#E2E8F0', hat: 'conductor' },
  analyst: { bg1: '#64748B', bg2: '#334155', skin: '#D79E78', skinShade: '#BD845E', hair: '#1C1917', hairStyle: 'bob', outfit: '#334155', accent: '#38BDF8', glasses: true },
  chief_engineer: { bg1: '#0284C7', bg2: '#075985', skin: '#E6B593', skinShade: '#CC9A77', hair: '#4B3621', hairStyle: 'fade', outfit: '#0F172A', accent: '#38BDF8', hat: 'hardhat', glasses: true },
  elite_pilot: { bg1: '#0EA5E9', bg2: '#1E40AF', skin: '#F2C7A8', skinShade: '#DCAC8A', hair: '#3B2820', hairStyle: 'short', outfit: '#0F172A', accent: '#FBBF24', hat: 'pilot' },
  strategist: { bg1: '#0284C7', bg2: '#115E59', skin: '#B97E58', skinShade: '#9F6642', hair: '#1C1917', hairStyle: 'fade', outfit: '#3F6212', accent: '#F59E0B', hat: 'general' },
  harbor_director: { bg1: '#7C3AED', bg2: '#4C1D95', skin: '#E3B08E', skinShade: '#CA9572', hair: '#5A4636', hairStyle: 'silver', outfit: '#1E3A8A', accent: '#FBBF24', hat: 'captain' },
  urban_architect: { bg1: '#8B5CF6', bg2: '#5B21B6', skin: '#F0C5A7', skinShade: '#D7A88A', hair: '#1F1B18', hairStyle: 'wave', outfit: '#111827', accent: '#C4B5FD', glasses: true },
  defense_director: { bg1: '#6D28D9', bg2: '#064E3B', skin: '#C88D68', skinShade: '#B07452', hair: '#27272A', hairStyle: 'silver', outfit: '#1E293B', accent: '#10B981', hat: 'general', beard: true },
  aviation_tycoon: { bg1: '#F59E0B', bg2: '#92400E', skin: '#EEBF9C', skinShade: '#D6A480', hair: '#2B211C', hairStyle: 'wave', outfit: '#0F172A', accent: '#FDE047', hat: 'pilot', glasses: true },
  finance_minister: { bg1: '#D97706', bg2: '#78350F', skin: '#E9BA98', skinShade: '#D19F7C', hair: '#A1A1AA', hairStyle: 'silver', outfit: '#18181B', accent: '#FBBF24', sash: true, glasses: true },
  industrial_visionary: { bg1: '#F59E0B', bg2: '#7C3AED', skin: '#C78A63', skinShade: '#AD714B', hair: '#18181B', hairStyle: 'fade', outfit: '#111827', accent: '#FDE047', beard: true },
};

const FRAME_CLASSES: Record<PortraitFrame, string> = {
  bronze: 'border-[#B87333] ring-1 ring-[#F3C9A0]/50 shadow-[0_2px_8px_rgba(184,115,51,0.3)]',
  silver: 'border-sky-400 ring-1 ring-sky-100 shadow-[0_2px_8px_rgba(14,165,233,0.35)]',
  gold: 'border-amber-400 ring-2 ring-amber-200 shadow-[0_2px_10px_rgba(245,158,11,0.45)]',
  epic: 'border-violet-400 ring-2 ring-violet-200 shadow-[0_2px_10px_rgba(139,92,246,0.45)]',
  legendary: 'border-amber-300 ring-2 ring-yellow-200 shadow-[0_0_16px_rgba(245,158,11,0.65)]',
};

/**
 * Passer à `true` lorsqu'un fichier `public/portraits/{id}.png` est ajouté.
 * Voir `ASSETS_GUIDE.md` pour la liste complète des fichiers PNG attendus.
 */
export const PORTRAIT_PNG_ENABLED: Record<string, boolean> = {};

export function rarityToFrame(rarity: SpecialistRarity): PortraitFrame {
  if (rarity === 'rare') return 'silver';
  if (rarity === 'epic') return 'epic';
  if (rarity === 'legendary') return 'legendary';
  return 'bronze';
}

interface CharacterPortraitProps {
  id: string;
  name: string;
  frame?: PortraitFrame;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  xs: 'h-7 w-7 rounded-lg border-[1.5px]',
  sm: 'h-10 w-10 rounded-xl border-2',
  md: 'h-14 w-14 rounded-2xl border-2',
  lg: 'h-24 w-24 rounded-3xl border-[3px]',
};

/**
 * Portrait humain illustré réaliste (fallback vectoriel haute qualité)
 * avec support automatique des fichiers externes `public/portraits/{id}.png`.
 */
export function CharacterPortrait({
  id,
  name,
  frame = 'bronze',
  size = 'md',
}: CharacterPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const manager = id.startsWith('mgr_');
  const index = manager
    ? ORIGINAL_ORDER.findIndex((building) => id === 'mgr_' + building)
    : SPECIALISTS.findIndex((person) => person.id === id);
  if (index >= 0 && (!PORTRAIT_PNG_ENABLED[id] || imgFailed)) {
    return (
      <span
        title={name}
        role="img"
        aria-label={name}
        className={`person-art ${SIZE_CLASSES[size]} ${manager ? 'border-transparent' : FRAME_CLASSES[frame]}`}
        style={{
          backgroundPosition: spritePosition(index),
          backgroundImage: manager ? undefined : "url('/terracity/specialists.webp')",
        }}
      />
    );
  }
  const t = PORTRAIT_TRAITS[id] ?? PORTRAIT_TRAITS.foreman;
  const pngUrl = PORTRAIT_PNG_ENABLED[id] && !imgFailed ? `/portraits/${id}.png` : null;

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-slate-900 ${SIZE_CLASSES[size]} ${FRAME_CLASSES[frame]}`}
      title={name}
    >
      {pngUrl ? (
        <img
          src={pngUrl}
          alt={name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-label={name}>
          <defs>
            <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={t.bg1} />
              <stop offset="100%" stopColor={t.bg2} />
            </linearGradient>
            <radialGradient id={`glow-${id}`} cx="50%" cy="35%" r="55%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Arrière-plan thématique */}
          <rect width="100" height="100" fill={`url(#bg-${id})`} />
          <circle cx="50" cy="36" r="46" fill={`url(#glow-${id})`} />

          {/* Épaules / costume */}
          <path
            d="M12 102 C14 75 28 66 50 66 C72 66 86 75 88 102 Z"
            fill={t.outfit}
          />
          {/* Chemise / col */}
          <path d="M40 66 L50 86 L60 66 Z" fill="#F8FAFC" />
          {/* Cravate ou écharpe */}
          <path d="M47 71 L53 71 L55 96 L50 101 L45 96 Z" fill={t.accent} />
          {t.sash && <path d="M26 70 L70 100 L60 100 L18 76 Z" fill={t.accent} opacity="0.92" />}
          {t.stethoscope && (
            <path d="M36 69 C32 82 40 89 48 87" fill="none" stroke="#334155" strokeWidth="3" strokeLinecap="round" />
          )}

          {/* Cou */}
          <rect x="42" y="54" width="16" height="16" rx="6" fill={t.skinShade} />

          {/* Cheveux arrière */}
          {(t.hairStyle === 'bob' || t.hairStyle === 'wave') && (
            <path
              d="M24 38 C24 18 76 18 76 38 L79 65 C70 68 30 68 21 65 Z"
              fill={t.hair}
            />
          )}
          {t.hairStyle === 'bun' && (
            <circle cx="50" cy="14" r="11" fill={t.hair} />
          )}

          {/* Oreilles */}
          <ellipse cx="29" cy="43" rx="4.2" ry="6" fill={t.skinShade} />
          <ellipse cx="71" cy="43" rx="4.2" ry="6" fill={t.skinShade} />

          {/* Visage */}
          <ellipse cx="50" cy="42" rx="20" ry="22.5" fill={t.skin} />
          {/* Ombre douce joue */}
          <ellipse cx="50" cy="54" rx="14" ry="7" fill={t.skinShade} opacity="0.22" />

          {/* Barbe soignée */}
          {t.beard && (
            <path
              d="M32 45 C32 61 41 66 50 66 C59 66 68 61 68 45 C65 55 58 58 50 58 C42 58 35 55 32 45 Z"
              fill={t.hair}
              opacity="0.88"
            />
          )}

          {/* Sourcils & Yeux */}
          <path d="M37 36 Q42 33 46 36" fill="none" stroke={t.hair} strokeWidth="2.3" strokeLinecap="round" />
          <path d="M54 36 Q58 33 63 36" fill="none" stroke={t.hair} strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="42" cy="41" r="2.7" fill="#1E293B" />
          <circle cx="58" cy="41" r="2.7" fill="#1E293B" />
          <circle cx="42.9" cy="40.1" r="0.9" fill="#FFFFFF" />
          <circle cx="58.9" cy="40.1" r="0.9" fill="#FFFFFF" />

          {/* Nez & sourire */}
          <path d="M50 42 L48.5 48.5 L51.5 48.5" fill="none" stroke={t.skinShade} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M43 53 Q50 57.5 57 53" fill="none" stroke="#8C4A3A" strokeWidth="2" strokeLinecap="round" />

          {/* Lunettes */}
          {t.glasses && (
            <g fill="none" stroke="#0F172A" strokeWidth="2">
              <rect x="35.5" y="37" width="12.5" height="8.5" rx="2.5" />
              <rect x="52" y="37" width="12.5" height="8.5" rx="2.5" />
              <line x1="48" y1="41" x2="52" y2="41" />
            </g>
          )}

          {/* Cheveux frontaux */}
          {!t.hat && (
            <path
              d="M28 38 C28 19 72 18 72 38 C66 26 36 25 28 38 Z"
              fill={t.hair}
            />
          )}

          {/* Coiffes métiers */}
          {t.hat === 'hardhat' && (
            <g>
              <path d="M27 33 C27 16 73 16 73 33 Z" fill="#FACC15" />
              <rect x="24" y="31" width="52" height="5" rx="2.5" fill="#EAB308" />
              <rect x="46" y="18" width="8" height="12" rx="2" fill="#FEF08A" />
            </g>
          )}
          {(t.hat === 'general' || t.hat === 'pilot' || t.hat === 'captain' || t.hat === 'conductor') && (
            <g>
              <path
                d="M26 27 L50 16 L74 27 L70 34 L30 34 Z"
                fill={t.hat === 'general' ? '#365314' : t.hat === 'conductor' ? '#1E3A8A' : '#0F172A'}
              />
              <rect x="29" y="30" width="42" height="5" rx="2" fill="#090D14" />
              <rect x="30" y="28" width="40" height="2.6" fill={t.accent} />
              <circle cx="50" cy="23.5" r="3" fill="#FBBF24" />
            </g>
          )}

          {/* Reflet supérieur léger cadre */}
          <rect width="100" height="100" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="4" />
        </svg>
      )}
    </div>
  );
}
