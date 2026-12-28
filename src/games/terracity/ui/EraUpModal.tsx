import { Coins, Sparkles } from 'lucide-react';
import { useCityStore } from '../store/useCityStore';

export function EraUpModal() {
  const celebration = useCityStore((s) => s.pendingEraCelebration);
  const dismiss = useCityStore((s) => s.dismissEraCelebration);

  if (!celebration) return null;

  const { era, hubCoinsAwarded } = celebration;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Nouvelle Ère atteinte : ${era.name}`}
    >
      <div className="glass-panel animate-pop-in relative w-full max-w-xs overflow-hidden rounded-[28px] p-6 text-center shadow-float">
        <div
          className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg"
          style={{
            background: `linear-gradient(135deg, ${era.accentHex}, #38BDF8)`,
          }}
        >
          <Sparkles className="h-8 w-8" />
        </div>

        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
          Nouvelle Ère débloquée !
        </p>
        <h2 className="font-display mt-1 text-2xl font-bold text-white">
          {era.shortName} · {era.name}
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">{era.description}</p>

        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-medium text-sky-200">
          {era.unlockSummary}
        </div>

        {hubCoinsAwarded > 0 && (
          <div className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-400/15 px-3 py-2 text-amber-300">
            <Coins className="h-4 w-4" />
            <span className="tabular-nums text-sm font-extrabold">
              +{hubCoinsAwarded} pièces du Hub offertes
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={dismiss}
          className="mt-5 min-h-[46px] w-full rounded-2xl bg-amber-400 px-4 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 active:scale-[0.98]"
        >
          Découvrir la nouvelle cité
        </button>
      </div>
    </div>
  );
}
