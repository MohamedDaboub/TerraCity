import { Play, Sparkles, X } from 'lucide-react';
import { formatMoney, formatTimer } from '../engine/format';
import { useCityStore } from '../store/useCityStore';

/**
 * Bouton flottant « Investisseur VIP (Hélicoptère) » qui apparaît sur la carte
 * toutes les 3 à 4 min de jeu actif pendant 45 s (+15 min de revenus contre 1 pub).
 */
export function VipOfferButton() {
  const vipOffer = useCityStore((s) => s.vipOffer);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const acceptVipOffer = useCityStore((s) => s.acceptVipOffer);
  const dismissVipOffer = useCityStore((s) => s.dismissVipOffer);

  if (!vipOffer) return null;

  return (
    <div className="animate-pop-in pointer-events-auto absolute bottom-12 left-2.5 z-20 max-w-[208px]">
      <div className="relative rounded-[20px] border-2 border-amber-400 bg-gradient-to-br from-[#FFFDF7] via-[#FEF3C7] to-[#FDE68A] p-2.5 shadow-[0_10px_24px_-6px_rgba(180,83,9,0.5)]">
        <button
          type="button"
          onClick={dismissVipOffer}
          aria-label="Fermer l’offre VIP"
          className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-amber-300 bg-white text-[#475569] shadow-sm"
        >
          <X className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-sm">
            <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
              {/* Rotor supérieur */}
              <rect x="4" y="8" width="28" height="2.4" rx="1.2" fill="#FFFDF7" />
              <rect x="16.5" y="10" width="3" height="4" fill="#FFFDF7" />
              {/* Cabine hélicoptère */}
              <path
                d="M11 15 C11 13, 22 13, 25 16 L26 20 C26 22, 23 24, 18 24 L12 24 C10 24, 9 22, 9 20 Z"
                fill="#1E293B"
              />
              <path d="M18 15 L23 16.5 L24 20 L18 20 Z" fill="#38BDF8" />
              {/* Queue */}
              <path d="M9 19 L3 17 L3 20 L9 21 Z" fill="#1E293B" />
              <rect x="2" y="14" width="2" height="7" rx="1" fill="#FDE047" />
              {/* Patins */}
              <path d="M11 24 L11 27 M22 24 L22 27 M8 27 L26 27" stroke="#FFFDF7" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-amber-600" />
              <span className="font-display truncate text-[10.5px] font-extrabold text-amber-950">
                Investisseur VIP
              </span>
            </div>
            <p className="font-display tabular-nums text-xs font-extrabold text-emerald-700">
              +{formatMoney(vipOffer.cashAmount)}
            </p>
            <p className="tabular-nums text-[9px] font-bold text-amber-800">
              +15 min • {formatTimer(vipOffer.remainingSec)}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isAdLoading}
          onClick={() => {
            void acceptVipOffer();
          }}
          className="mt-2 flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border-b-[3px] border-emerald-700 bg-emerald-500 px-2.5 text-[11px] font-extrabold text-white active:translate-y-[1px] disabled:opacity-60"
        >
          <Play className="h-3 w-3 fill-white" />
          <span>Réclamer (Pub)</span>
        </button>
      </div>
    </div>
  );
}
