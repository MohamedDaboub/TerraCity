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

  const toneClasses = isAlert
    ? 'border-rose-400/50 bg-rose-950/85'
    : isDefense
      ? 'border-emerald-400/50 bg-emerald-950/85'
      : isBoom
        ? 'border-sky-400/50 bg-sky-950/85'
        : 'border-amber-400/50 bg-amber-950/85';

  const Icon = isAlert
    ? AlertTriangle
    : isDefense
      ? ShieldCheck
      : isBoom
        ? TrendingUp
        : Gift;

  const iconColor = isAlert
    ? 'text-rose-300'
    : isDefense
      ? 'text-emerald-300'
      : isBoom
        ? 'text-sky-300'
        : 'text-amber-300';

  const canPay = budget >= activeEvent.resolveCost;

  return (
    <div className="animate-slide-up relative z-20 mx-3 mt-2">
      <div
        className={`flex items-start gap-2.5 rounded-2xl border p-2.5 shadow-float backdrop-blur-md ${toneClasses}`}
        role="status"
      >
        <div className={`mt-0.5 shrink-0 ${iconColor}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display truncate text-xs font-bold text-white">
              {activeEvent.title}
            </h4>
            <span className="tabular-nums shrink-0 text-[10px] font-semibold text-slate-300">
              {formatTimer(activeEvent.remainingSec)}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] leading-snug text-slate-200">{activeEvent.message}</p>

          <div className="mt-1.5 flex items-center gap-2">
            {activeEvent.cashDelta > 0 && (
              <span className="tabular-nums inline-flex rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                +{formatMoney(activeEvent.cashDelta)}
              </span>
            )}
            {activeEvent.canResolveEarly && (
              <button
                type="button"
                disabled={!canPay}
                onClick={() => resolveActiveEvent()}
                className="rounded-lg bg-rose-400 px-2.5 py-1 text-[10px] font-bold text-slate-950 transition hover:bg-rose-300 disabled:bg-white/15 disabled:text-slate-400"
              >
                Neutraliser ({formatMoney(activeEvent.resolveCost)})
              </button>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={dismissActiveEvent}
          aria-label="Fermer la notification"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
