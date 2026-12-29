import { tr } from '@/i18n';
import { Coins, Sparkles } from 'lucide-react';
import { useCityStore } from '../store/useCityStore';

export function EraUpModal() {
  const celebration = useCityStore((s) => s.pendingEraCelebration);
  const dismiss = useCityStore((s) => s.dismissEraCelebration);

  if (!celebration) return null;

  const { era, hubCoinsAwarded } = celebration;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-pop-in max-h-full overflow-auto w-full max-w-xs rounded-[28px] border-2 border-[#E6DFCF] bg-[#FFFDF7] p-6 text-center shadow-2xl">
        <div
          className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg"
          style={{ background: `linear-gradient(135deg, ${era.accentHex}, #0EA5E9)` }}
        >
          <Sparkles className="h-8 w-8" />
        </div>
        <p className="text-[12px] font-extrabold uppercase tracking-[0.2em] text-amber-600">
          {tr("Nouvelle Ère débloquée !")}
        </p>
        <h2 className="font-display mt-1 text-2xl font-extrabold text-[#162235]">
          {era.shortName} · {era.name}
        </h2>
        <p className="mt-2 text-xs text-[#5B687D]">{era.description}</p>

        <div className="mt-3 rounded-2xl border border-sky-200 bg-sky-50 px-3 py-2 text-[12px] font-bold text-sky-800">
          {era.unlockSummary}
        </div>

        {hubCoinsAwarded > 0 && (
          <div className="mt-3 flex items-center justify-center gap-1.5 rounded-2xl border border-amber-300 bg-amber-100 px-3 py-2 text-amber-800">
            <Coins className="h-4 w-4" />
            <span className="tabular-nums text-sm font-extrabold">
              +{hubCoinsAwarded} {tr("pièces du Hub offertes")}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={dismiss}
          className="mt-5 min-h-[46px] w-full rounded-2xl border-b-[3px] border-amber-700 bg-amber-400 px-4 text-sm font-extrabold text-slate-950 active:translate-y-[2px]"
        >
          {tr("Découvrir la nouvelle cité")}
        </button>
      </div>
    </div>
  );
}
