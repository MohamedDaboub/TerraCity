import { Clock, FlaskConical, Play } from 'lucide-react';
import { formatDurationFr, formatMoney } from '../engine/format';
import { getMaxOfflineSeconds } from '../engine/formulas';
import { useCityStore } from '../store/useCityStore';

export function OfflineModal() {
  const report = useCityStore((s) => s.pendingOffline);
  const researchLv = useCityStore((s) => s.levels.research);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const unlockedPrestigePerks = useCityStore((s) => s.unlockedPrestigePerks);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const claimOffline = useCityStore((s) => s.claimOffline);

  if (!report) return null;

  const maxCapSec = unlockedPrestigePerks.includes('offline_6h')
    ? Math.max(6 * 3600, getMaxOfflineSeconds(researchLv, unlockedResearch))
    : getMaxOfflineSeconds(researchLv, unlockedResearch);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="animate-pop-in w-full max-w-xs rounded-[28px] border-2 border-[#E6DFCF] bg-[#FFFDF7] p-6 text-center shadow-2xl">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
          <Clock className="h-7 w-7" />
        </div>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-sky-600">
          Bon retour !
        </p>
        <h2 className="font-display mt-1 text-xl font-extrabold text-[#162235]">
          Gains hors-ligne
        </h2>
        <p className="mt-1 text-xs text-[#5B687D]">
          {report.automatedCount} secteur(s) géré(s) pendant{' '}
          <strong className="text-[#162235]">{formatDurationFr(report.cappedSec)}</strong>{' '}
          <span className="text-[10px] text-[#7D899C]">
            (max {formatDurationFr(maxCapSec)})
          </span>
          .
        </p>

        <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 py-3">
          <p className="font-display tabular-nums text-3xl font-extrabold text-emerald-700">
            +{formatMoney(report.baseEarned)}
          </p>
          {report.rpEarned > 0 && (
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-violet-700">
              <FlaskConical className="h-3.5 w-3.5" /> +{report.rpEarned} PR
            </p>
          )}
        </div>

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            disabled={isAdLoading}
            onClick={() => {
              void claimOffline(true);
            }}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border-b-[3px] border-amber-700 bg-amber-400 px-4 text-sm font-extrabold text-slate-950 active:translate-y-[2px] disabled:opacity-60"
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
            className="min-h-[42px] w-full rounded-2xl border border-[#DFD6C2] bg-[#F3EEE2] px-4 text-xs font-extrabold text-[#334155]"
          >
            Récupérer ({formatMoney(report.baseEarned)})
          </button>
        </div>
      </div>
    </div>
  );
}
