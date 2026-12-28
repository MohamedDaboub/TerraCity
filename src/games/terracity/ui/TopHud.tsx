import { Coins, FlaskConical, Globe2, ShieldCheck, ShieldAlert, Users, Zap } from 'lucide-react';
import { useWalletStore } from '@core/index';
import { formatMoney, formatPopulation, formatRate } from '../engine/format';
import {
  getCityIncomeSummary,
  getDefensePercent,
  getEraProgress,
  getPopulation,
  isDefenseBonusActive,
} from '../engine/formulas';
import { getMapDefinition } from '../maps/mapsRegistry';
import { useCityStore } from '../store/useCityStore';

export function TopHud() {
  const budget = useCityStore((s) => s.budget);
  const researchPoints = useCityStore((s) => s.researchPoints);
  const levels = useCityStore((s) => s.levels);
  const modules = useCityStore((s) => s.modules);
  const managersHired = useCityStore((s) => s.managersHired);
  const specialists = useCityStore((s) => s.specialists);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const boostRemainingSec = useCityStore((s) => s.boostRemainingSec);
  const boostMultiplier = useCityStore((s) => s.boostMultiplier);
  const activeEvent = useCityStore((s) => s.activeEvent);
  const activeMapId = useCityStore((s) => s.activeMapId);
  const setShowMapsModal = useCityStore((s) => s.setShowMapsModal);
  const setActiveTab = useCityStore((s) => s.setActiveTab);
  const hubCoins = useWalletStore((s) => s.coins);

  const currentMap = getMapDefinition(activeMapId);
  const population = getPopulation(levels, activeMapId, modules);
  const { era, percent } = getEraProgress(population);
  const defensePct = getDefensePercent(levels, modules);
  const defenseActive = isDefenseBonusActive(defensePct);
  const isBoostActive = boostRemainingSec > 0;

  const summary = getCityIncomeSummary({
    levels,
    modules,
    managersHired,
    specialists,
    unlockedResearch,
    boostMultiplier: isBoostActive ? boostMultiplier : 1,
    eventIncomeMultiplier: activeEvent?.incomeMultiplier ?? 1,
    mapId: activeMapId,
  });

  return (
    <header className="safe-top pointer-events-none relative z-20 shrink-0 px-2.5 pt-2">
      {/* Barre principale crème tactile */}
      <div className="pointer-events-auto flex items-center justify-between gap-2 rounded-[20px] border-2 border-[#E6DFCF] bg-[#FFFDF7]/95 px-2.5 py-2 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.28)] backdrop-blur-md">
        {/* Ère & progression compacte */}
        <button
          type="button"
          onClick={() => setActiveTab('research')}
          className="flex min-w-0 flex-1 flex-col items-start text-left"
        >
          <div className="flex w-full items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white"
              style={{ backgroundColor: era.accentHex }}
            />
            <span className="font-display truncate text-[11px] font-extrabold text-[#162235]">
              {era.shortName} · {era.name}
            </span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#E5DEC9]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${percent}%`,
                background: `linear-gradient(90deg, ${era.accentHex}, #0EA5E9)`,
              }}
            />
          </div>
        </button>

        {/* Argent & $/s */}
        <div
          className={`flex shrink-0 flex-col items-end rounded-xl border px-2.5 py-1 ${
            isBoostActive
              ? 'border-amber-400 bg-amber-100'
              : 'border-[#E6DFCF] bg-[#F8F3E8]'
          }`}
        >
          <span className="font-display tabular-nums text-[13px] font-extrabold leading-none text-[#162235]">
            {formatMoney(budget)}
          </span>
          <span
            className={`tabular-nums mt-0.5 flex items-center gap-0.5 text-[9.5px] font-extrabold leading-none ${
              isBoostActive ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {isBoostActive && <Zap className="h-2.5 w-2.5 fill-amber-500 text-amber-600" />}
            +{formatRate(summary.totalPotentialPerSec)}
          </span>
        </div>

        {/* Pièces communes du Hub */}
        <button
          type="button"
          onClick={() => setActiveTab('shop')}
          className="flex shrink-0 items-center gap-1 rounded-xl border-b-2 border-amber-600 bg-gradient-to-b from-amber-300 to-amber-400 px-2 py-1.5 text-slate-950 shadow-sm active:translate-y-[1px]"
          title="Pièces communes du Hub"
        >
          <Coins className="h-3.5 w-3.5" />
          <span className="tabular-nums text-[11px] font-extrabold">{formatPopulation(hubCoins)}</span>
        </button>
      </div>

      {/* Bandeau mini-stats aéré + sélecteur Monde / Cartes */}
      <div className="pointer-events-auto mt-1.5 flex flex-wrap items-center justify-center gap-1">
        <button
          type="button"
          onClick={() => setShowMapsModal(true)}
          className="flex items-center gap-1 rounded-full border border-sky-300 bg-sky-50 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-900 shadow-sm active:scale-95"
          title={`Région : ${currentMap.name}`}
        >
          <Globe2 className="h-3 w-3 text-sky-600" />
          <span>Monde</span>
        </button>
        <div className="flex items-center gap-1 rounded-full border border-white/80 bg-[#FFFDF7]/90 px-2 py-0.5 text-[10px] font-extrabold text-[#162235] shadow-sm">
          <Users className="h-3 w-3 text-sky-600" />
          <span className="tabular-nums">{formatPopulation(population)}</span>
        </div>
        <div
          className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold shadow-sm ${
            defenseActive
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-white/80 bg-[#FFFDF7]/90 text-[#162235]'
          }`}
        >
          {defenseActive ? (
            <ShieldCheck className="h-3 w-3 text-emerald-600" />
          ) : (
            <ShieldAlert className="h-3 w-3 text-rose-500" />
          )}
          <span className="tabular-nums">{defensePct} %</span>
          {defenseActive && <span className="text-[9px] text-emerald-700">×1,5</span>}
        </div>
        <div className="flex items-center gap-1 rounded-full border border-white/80 bg-[#FFFDF7]/90 px-2 py-0.5 text-[10px] font-extrabold text-[#162235] shadow-sm">
          <FlaskConical className="h-3 w-3 text-violet-600" />
          <span className="tabular-nums">{formatPopulation(Math.floor(researchPoints))} PR</span>
        </div>
        <div
          className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-extrabold shadow-sm ${
            summary.power.deficit
              ? 'border-rose-300 bg-rose-50 text-rose-700'
              : 'border-cyan-300 bg-cyan-50 text-cyan-800'
          }`}
          title={
            summary.power.deficit
              ? 'Manque d’électricité ! Améliorez le Barrage ou les Éoliennes.'
              : `Surplus électrique : +${formatMoney(summary.power.surplusBonusPerSec)}/s`
          }
        >
          <Zap className="h-3 w-3" />
          <span className="tabular-nums">
            {summary.power.usedMw}/{summary.power.producedMw} MW
          </span>
        </div>
      </div>
    </header>
  );
}
