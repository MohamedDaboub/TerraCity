import { Coins, ShieldCheck, ShieldAlert, Users, Zap } from 'lucide-react';
import { useWalletStore } from '@core/index';
import { formatMoney, formatPopulation, formatRate } from '../engine/format';
import {
  getCityIncomeSummary,
  getDefensePercent,
  getEraProgress,
  getPopulation,
  isDefenseBonusActive,
} from '../engine/formulas';
import { useCityStore } from '../store/useCityStore';

export function TopHud() {
  const budget = useCityStore((s) => s.budget);
  const levels = useCityStore((s) => s.levels);
  const boostRemainingSec = useCityStore((s) => s.boostRemainingSec);
  const activeEvent = useCityStore((s) => s.activeEvent);
  const hubCoins = useWalletStore((s) => s.coins);

  const population = getPopulation(levels);
  const { era, percent, remainingPop } = getEraProgress(population);
  const defensePct = getDefensePercent(levels);
  const defenseActive = isDefenseBonusActive(defensePct);
  const managersHired = useCityStore((s) => s.managersHired);
  const specialists = useCityStore((s) => s.specialists);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const boostMultiplier = useCityStore((s) => s.boostMultiplier);
  const isBoostActive = boostRemainingSec > 0;
  const summary = getCityIncomeSummary({
    levels,
    managersHired,
    specialists,
    unlockedResearch,
    boostMultiplier: isBoostActive ? boostMultiplier : 1,
    eventIncomeMultiplier: activeEvent?.incomeMultiplier ?? 1,
  });

  return (
    <header className="safe-top pointer-events-none relative z-20 px-3 pt-2">
      <div className="glass-panel pointer-events-auto rounded-2xl p-2.5 shadow-float">
        {/* Ligne 1 : Ère + Barre de progression + Pièces communes du Hub */}
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full shadow-sm"
                style={{ backgroundColor: era.accentHex }}
              />
              <span className="font-display truncate text-xs font-bold tracking-wide text-white">
                {era.shortName} · {era.name}
              </span>
              {era.nextThreshold !== null && (
                <span className="tabular-nums ml-auto shrink-0 text-[10px] font-medium text-slate-300">
                  {formatPopulation(population)} / {formatPopulation(era.nextThreshold)}
                </span>
              )}
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${percent}%`,
                  background: `linear-gradient(90deg, ${era.accentHex}, #38BDF8)`,
                }}
              />
            </div>
            {era.nextThreshold !== null ? (
              <p className="mt-1 text-[10px] text-slate-300">
                Encore <span className="tabular-nums font-semibold text-white">{formatPopulation(remainingPop)} hab.</span> avant l&apos;Ère {era.id + 1}
              </p>
            ) : (
              <p className="mt-1 text-[10px] font-semibold text-violet-300">
                Palier maximal atteint • Capitale rayonnante
              </p>
            )}
          </div>

          {/* Monnaie commune du Hub */}
          <div
            className="flex shrink-0 flex-col items-end rounded-xl border border-amber-400/30 bg-amber-400/10 px-2.5 py-1.5"
            title="Pièces communes du Hub"
          >
            <div className="flex items-center gap-1 text-amber-300">
              <Coins className="h-3.5 w-3.5" />
              <span className="tabular-nums text-xs font-extrabold">{formatPopulation(hubCoins)}</span>
            </div>
            <span className="text-[9px] font-semibold uppercase tracking-wider text-amber-200/80">
              Hub
            </span>
          </div>
        </div>

        {/* Ligne 2 : KPIs principaux */}
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {/* Budget & $/s */}
          <div
            className={`rounded-xl border px-2 py-1.5 ${
              isBoostActive
                ? 'border-amber-400/50 bg-amber-500/15'
                : 'border-white/10 bg-white/5'
            }`}
          >
            <p className="tabular-nums truncate text-[13px] font-extrabold text-white">
              {formatMoney(budget)}
            </p>
            <p
              className={`tabular-nums flex items-center gap-0.5 text-[10px] font-semibold ${
                isBoostActive ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              {isBoostActive && <Zap className="h-2.5 w-2.5 fill-amber-300" />}
              +{formatRate(summary.totalPotentialPerSec)}
            </p>
          </div>

          {/* Population */}
          <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-1.5">
            <p className="tabular-nums flex items-center gap-1 text-[13px] font-extrabold text-sky-300">
              <Users className="h-3.5 w-3.5 shrink-0" />
              {formatPopulation(population)}
            </p>
            <p className="text-[10px] font-medium text-slate-300">Habitants</p>
          </div>

          {/* Indice de Défense (%) */}
          <div
            className={`rounded-xl border px-2 py-1.5 ${
              defenseActive
                ? 'border-emerald-400/45 bg-emerald-500/15'
                : 'border-white/10 bg-white/5'
            }`}
          >
            <p
              className={`tabular-nums flex items-center gap-1 text-[13px] font-extrabold ${
                defenseActive ? 'text-emerald-300' : defensePct < 45 ? 'text-rose-300' : 'text-slate-100'
              }`}
            >
              {defenseActive ? (
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              )}
              {defensePct} %
            </p>
            <p
              className={`text-[10px] font-semibold ${
                defenseActive ? 'text-emerald-200' : 'text-slate-300'
              }`}
            >
              {defenseActive ? 'Bonus ×1,5' : 'Défense'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
