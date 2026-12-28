import { Clock, Play } from 'lucide-react';
import { formatDurationFr, formatMoney } from '../engine/format';
import { useCityStore } from '../store/useCityStore';

export function OfflineModal() {
  const report = useCityStore((s) => s.pendingOffline);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const claimOffline = useCityStore((s) => s.claimOffline);

  if (!report) return null;

  const isCapped = report.elapsedSec > report.maxOfflineSec;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Gains hors-ligne"
    >
      <div className="glass-panel animate-pop-in w-full max-w-xs rounded-[28px] p-6 text-center shadow-float">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/35">
          <Clock className="h-7 w-7" />
        </div>

        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
          Bon retour !
        </p>
        <h2 className="font-display mt-1 text-xl font-bold text-white">Gains hors-ligne</h2>
        <p className="mt-1.5 text-xs text-slate-300">
          Absence comptabilisée :{' '}
          <strong className="text-white">{formatDurationFr(report.cappedSec)}</strong>
          {isCapped && (
            <span className="block text-[10px] text-violet-300">
              Plafond max atteint ({formatDurationFr(report.maxOfflineSec)}). Améliorez la Recherche !
            </span>
          )}
        </p>

        <div className="mt-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 py-3">
          <p className="font-display tabular-nums text-3xl font-extrabold text-emerald-300">
            +{formatMoney(report.baseEarned)}
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            disabled={isAdLoading}
            onClick={() => {
              void claimOffline(true);
            }}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-glowGold transition hover:brightness-105 active:scale-[0.98] disabled:opacity-60"
          >
            <Play className="h-4 w-4 fill-slate-950" />
            <span>Doubler ({formatMoney(report.baseEarned * 2)})</span>
          </button>

          <button
            type="button"
            disabled={isAdLoading}
            onClick={() => {
              void claimOffline(false);
            }}
            className="min-h-[44px] w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-slate-100 transition hover:bg-white/15 active:scale-[0.98] disabled:opacity-60"
          >
            Récupérer ({formatMoney(report.baseEarned)})
          </button>
        </div>
      </div>
    </div>
  );
}
