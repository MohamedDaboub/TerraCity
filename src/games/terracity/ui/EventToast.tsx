import { tr } from '@/i18n';
import { AlertTriangle, Gift, ShieldCheck, TrendingUp, X } from 'lucide-react';
import { formatMoney, formatTimer } from '../engine/format';
import { useCityStore } from '../store/useCityStore';

export function EventToast() {
  const activeEvent = useCityStore((s) => s.activeEvent);
  const budget = useCityStore((s) => s.budget);
  const resolveActiveEvent = useCityStore((s) => s.resolveActiveEvent);
  const dismissActiveEvent = useCityStore((s) => s.dismissActiveEvent);

  if (!activeEvent) return null;

  const isAlert = activeEvent.kind === 'security_alert';
  const isDefense = activeEvent.kind === 'defense_neutralized';
  const isBoom = activeEvent.kind === 'economic_boom';

  const tone = isAlert
    ? 'border-rose-300 bg-rose-50/95 text-rose-950'
    : isDefense
      ? 'border-emerald-300 bg-emerald-50/95 text-emerald-950'
      : isBoom
        ? 'border-sky-300 bg-sky-50/95 text-sky-950'
        : 'border-amber-300 bg-amber-50/95 text-amber-950';

  const Icon = isAlert ? AlertTriangle : isDefense ? ShieldCheck : isBoom ? TrendingUp : Gift;

  return (
    <div className="animate-slide-up pointer-events-auto relative z-20 ml-2.5 mr-[82px] mt-2">
      <div className={`flex items-start gap-2 rounded-2xl border-2 p-2.5 shadow-md ${tone}`}>
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <h4 className="font-display text-sm font-extrabold">{activeEvent.title}</h4>
            <span className="tabular-nums shrink-0 text-[12px] font-bold opacity-75">
              {formatTimer(activeEvent.remainingSec)}
            </span>
          </div>
          <p className="text-[12px] leading-snug opacity-90">{activeEvent.message}</p>
          <div className="mt-1 flex items-center gap-2">
            {activeEvent.cashDelta > 0 && (
              <span className="tabular-nums rounded-full bg-amber-200 px-2 py-0.5 text-[12px] font-extrabold text-amber-900">
                +{formatMoney(activeEvent.cashDelta)}
              </span>
            )}
            {activeEvent.canResolveEarly && (
              <button
                type="button"
                disabled={budget < activeEvent.resolveCost}
                onClick={() => resolveActiveEvent()}
                className="rounded-lg min-h-[42px] border-b-2 border-rose-700 bg-rose-500 px-2.5 py-0.5 text-[12px] font-extrabold text-white disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
              >
                {tr("Neutraliser (")}{formatMoney(activeEvent.resolveCost)})
              </button>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={dismissActiveEvent}
          aria-label={tr("Fermer")}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/5"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
