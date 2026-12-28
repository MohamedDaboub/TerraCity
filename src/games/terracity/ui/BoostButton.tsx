import { Play, Zap } from 'lucide-react';
import { formatTimer } from '../engine/format';
import { useCityStore } from '../store/useCityStore';

interface BoostButtonProps {
  bottomOffsetClass: string;
}

export function BoostButton({ bottomOffsetClass }: BoostButtonProps) {
  const boostRemainingSec = useCityStore((s) => s.boostRemainingSec);
  const boostTotalSec = useCityStore((s) => s.boostTotalSec);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const activateAdBoost = useCityStore((s) => s.activateAdBoost);

  const isActive = boostRemainingSec > 0;
  const pct = isActive ? Math.min(100, (boostRemainingSec / Math.max(1, boostTotalSec)) * 100) : 0;

  return (
    <button
      type="button"
      disabled={isAdLoading}
      onClick={() => {
        void activateAdBoost();
      }}
      className={`fixed-none absolute right-3 z-20 flex min-h-[46px] flex-col items-end overflow-hidden rounded-2xl border px-3 py-1.5 text-left shadow-float transition-all duration-300 ease-out active:scale-95 disabled:opacity-60 ${bottomOffsetClass} ${
        isActive
          ? 'border-emerald-300/60 bg-slate-950/85 text-emerald-200 shadow-glowEmerald backdrop-blur-md'
          : 'border-amber-300/70 bg-gradient-to-br from-amber-400 via-amber-500 to-orange-500 text-slate-950 shadow-glowGold hover:brightness-105'
      }`}
      aria-label={
        isActive
          ? `Boost x2 actif, ${formatTimer(boostRemainingSec)} restantes. Prolonger avec une pub.`
          : 'Activer le Boost x2 pendant 2 minutes avec une pub'
      }
    >
      <div className="flex items-center gap-1.5">
        {isActive ? (
          <Zap className="h-4 w-4 fill-emerald-300 text-emerald-300" />
        ) : (
          <Play className="h-3.5 w-3.5 fill-slate-950 text-slate-950" />
        )}
        <span className="font-display text-xs font-bold leading-none">
          {isActive ? `×2 · ${formatTimer(boostRemainingSec)}` : 'Boost ×2'}
        </span>
      </div>
      <span
        className={`mt-0.5 text-[10px] font-semibold leading-none ${
          isActive ? 'text-emerald-300/90' : 'text-slate-900/80'
        }`}
      >
        {isActive ? 'Pub : +2 min' : 'Pub • 2 min'}
      </span>
      {isActive && (
        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
    </button>
  );
}
