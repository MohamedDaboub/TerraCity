import { useState } from 'react';
import { Settings2, Sparkles, UserCheck, Zap } from 'lucide-react';
import { BUILDING_LIST, CATEGORY_TABS } from '../../config/buildings';
import { BUILDING_MODULES, getModuleUpgradeCost } from '../../config/modules';
import { SPECIALIST_BY_ID } from '../../config/specialists';
import { formatMoney, formatMultiplier, formatRate } from '../../engine/format';
import {
  getAssignedSpecialists,
  getBuildingCycleBreakdown,
  getBulkUpgradeCost,
  getEnergyStats,
  getNextMilestone,
  getNextTierLabel,
} from '../../engine/formulas';
import { useCityStore } from '../../store/useCityStore';
import type { BuyMode } from '../../types';
import { BuildingThumbnail } from '../components/BuildingThumbnail';
import { CharacterPortrait, rarityToFrame } from '../components/CharacterPortrait';

const BUY_MODES: readonly { id: BuyMode; label: string }[] = [
  { id: 'x1', label: '×1' },
  { id: 'x10', label: '×10' },
  { id: 'max', label: 'Max' },
];

export function BuildingsPage() {
  const [expandedModulesId, setExpandedModulesId] = useState<string | null>(null);
  const budget = useCityStore((s) => s.budget);
  const levels = useCityStore((s) => s.levels);
  const modules = useCityStore((s) => s.modules);
  const cycles = useCityStore((s) => s.cycles);
  const managersHired = useCityStore((s) => s.managersHired);
  const specialists = useCityStore((s) => s.specialists);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const activeCategory = useCityStore((s) => s.activeCategory);
  const buyMode = useCityStore((s) => s.buyMode);
  const activeMapId = useCityStore((s) => s.activeMapId);
  const boostRemainingSec = useCityStore((s) => s.boostRemainingSec);
  const boostMultiplier = useCityStore((s) => s.boostMultiplier);
  const activeEvent = useCityStore((s) => s.activeEvent);
  const getActivePrestigeMult = useCityStore((s) => s.getActivePrestigeMult);
  const setCategory = useCityStore((s) => s.setCategory);
  const setBuyMode = useCityStore((s) => s.setBuyMode);
  const upgradeBuilding = useCityStore((s) => s.upgradeBuilding);
  const upgradeModule = useCityStore((s) => s.upgradeModule);
  const collectOrStartBuilding = useCityStore((s) => s.collectOrStartBuilding);
  const selectBuilding = useCityStore((s) => s.selectBuilding);
  const setActiveTab = useCityStore((s) => s.setActiveTab);

  const energy = getEnergyStats(levels, modules);
  const prestigeMult = getActivePrestigeMult();
  const list = BUILDING_LIST.filter((b) =>
    activeCategory === 'all' ? true : b.category === activeCategory
  );

  return (
    <div className="flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#EAF5FC] to-[#F7F1E3]">
      <div className="shrink-0 px-3 pt-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-lg font-extrabold text-[#162235]">
              Infrastructures
            </h1>
            <p className="text-[11px] font-semibold text-[#5B687D]">
              Réseau {energy.used}/{energy.produced} MW • Prestige {formatMultiplier(prestigeMult)}
            </p>
          </div>
          <div className="flex rounded-xl border border-[#DDD3BE] bg-[#EFE9DA] p-0.5">
            {BUY_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setBuyMode(m.id)}
                className={`min-h-[32px] min-w-[38px] rounded-lg px-2 text-[11px] font-extrabold transition ${
                  buyMode === m.id ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-[#5B687D]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-2">
          {CATEGORY_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`min-h-[32px] shrink-0 rounded-full border-b-2 px-3 text-[11px] font-extrabold transition ${
                  active
                    ? 'border-sky-700 bg-sky-500 text-white'
                    : 'border-[#DDD3BE] bg-[#FFFDF7] text-[#4B5A70]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-3 pb-3">
        {list.map((b) => {
          const level = levels[b.id];
          const cycle = cycles[b.id];
          const hasManager = managersHired[b.id];
          const nextMilestone = getNextMilestone(level);
          const assigned = getAssignedSpecialists(specialists, b.id);
          const bulk = getBulkUpgradeCost(b.id, level, levels, unlockedResearch, budget, buyMode, modules);
          const breakdown = getBuildingCycleBreakdown({
            buildingId: b.id,
            levels,
            modules,
            specialists,
            unlockedResearch,
            boostMultiplier: boostRemainingSec > 0 ? boostMultiplier : 1,
            prestigeMult,
            eventIncomeMultiplier: activeEvent?.incomeMultiplier ?? 1,
            mapId: activeMapId,
          });
          // Aperçu exact du gain +X $/s avant achat
          const afterBreakdown = getBuildingCycleBreakdown({
            buildingId: b.id,
            levels: { ...levels, [b.id]: level + bulk.count },
            modules,
            specialists,
            unlockedResearch,
            boostMultiplier: boostRemainingSec > 0 ? boostMultiplier : 1,
            prestigeMult,
            eventIncomeMultiplier: activeEvent?.incomeMultiplier ?? 1,
            mapId: activeMapId,
          });
          const deltaPerSec = Math.max(0, afterBreakdown.equivalentPerSec - breakdown.equivalentPerSec);
          const modDefs = BUILDING_MODULES[b.id] ?? [];
          const showMods = expandedModulesId === b.id;

          return (
            <article
              key={b.id}
              className="rounded-[22px] border-2 border-[#E6DFCF] border-b-[4px] border-b-[#DDD3BE] bg-[#FFFDF7] p-3 shadow-sm"
            >
              <div className="flex items-start gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    selectBuilding(b.id);
                    setActiveTab('map');
                  }}
                  title="Centrer sur la carte 3D"
                  className="active:scale-95"
                >
                  <BuildingThumbnail id={b.id} />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-1.5">
                    <h2 className="font-display text-xs font-extrabold leading-tight text-[#162235]">
                      {b.name}
                    </h2>
                    <span className="tabular-nums mt-0.5 shrink-0 rounded-full bg-[#EFE9DA] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#334155]">
                      {level === 0 ? 'Niv. 0' : `N${level}`}
                    </span>
                  </div>

                  {/* Badges multiplicateur cumulé, MW & Spécialistes équipés */}
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    {level > 0 && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[9.5px] font-extrabold text-amber-800">
                        <Sparkles className="h-2.5 w-2.5" />
                        {formatMultiplier(breakdown.totalMultiplier)} ACTIF
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${
                        b.mwProduced > 0 ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Zap className="h-2.5 w-2.5" />
                      {b.mwProduced > 0 ? `+${b.mwProduced} MW` : `-${b.mwRequired} MW`}
                    </span>
                    {hasManager && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-800">
                        <UserCheck className="h-2.5 w-2.5" /> Auto
                      </span>
                    )}
                  </div>

                  {assigned.length > 0 && (
                    <div className="mt-1 flex items-center gap-1">
                      {assigned.map((sp) => {
                        const def = SPECIALIST_BY_ID[sp.id];
                        if (!def) return null;
                        return (
                          <CharacterPortrait
                            key={sp.id}
                            id={sp.id}
                            name={def.name}
                            frame={rarityToFrame(def.rarity)}
                            size="xs"
                          />
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Bouton achat avec aperçu exact +X $/s */}
                <button
                  type="button"
                  disabled={!bulk.canAfford}
                  onClick={() => upgradeBuilding(b.id, 50, 42)}
                  className={`flex min-h-[54px] min-w-[92px] shrink-0 flex-col items-center justify-center rounded-2xl border-b-[3px] px-2 py-1 text-center transition active:translate-y-[2px] active:border-b-0 ${
                    bulk.canAfford
                      ? 'border-amber-700 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950'
                      : 'cursor-not-allowed border-[#D4CCB8] bg-[#EAE2D0] text-[#6E7A8D]'
                  }`}
                >
                  <span className="text-[10px] font-extrabold leading-none">
                    {level === 0 ? 'Bâtir' : `+${bulk.count}`}
                  </span>
                  <span className="tabular-nums mt-0.5 text-[11px] font-extrabold leading-none">
                    {formatMoney(bulk.totalCost)}
                  </span>
                  <span className="tabular-nums mt-0.5 text-[8.5px] font-bold opacity-80">
                    +{formatRate(deltaPerSec)}
                  </span>
                </button>
              </div>

              {level > 0 && (
                <div className="mt-2.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <div className="flex justify-between text-[10px] font-bold text-[#4B5A70]">
                        <span>
                          Cycle : +{formatMoney(breakdown.payoutPerCycle)}
                          {breakdown.rpPerCycle > 0 ? ` • +${breakdown.rpPerCycle} PR` : ''}
                        </span>
                        <span className="tabular-nums text-emerald-700">
                          {formatRate(breakdown.equivalentPerSec)}
                        </span>
                      </div>
                      <div className="mt-0.5 h-2 w-full overflow-hidden rounded-full bg-[#EAE2D0]">
                        <div
                          className="h-full rounded-full transition-all duration-150"
                          style={{
                            width: `${Math.min(100, Math.round(cycle.progress * 100))}%`,
                            backgroundColor: hasManager ? '#10B981' : b.accentHex,
                          }}
                        />
                      </div>
                    </div>
                    {!hasManager && (
                      <button
                        type="button"
                        onClick={() => collectOrStartBuilding(b.id, 50, 42)}
                        className={`min-h-[34px] shrink-0 rounded-xl border-b-2 px-2.5 text-[10.5px] font-extrabold text-white active:translate-y-[1px] ${
                          cycle.readyToCollect ? 'border-emerald-700 bg-emerald-500' : 'border-sky-700 bg-sky-500'
                        }`}
                      >
                        {cycle.readyToCollect ? 'Récolter' : cycle.isRunning ? 'Booster' : 'Lancer'}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[9.5px] font-bold text-[#64748B]">
                    <span>{getNextTierLabel(level) ?? 'Méga-structure'}</span>
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#EAE2D0]">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${nextMilestone ? nextMilestone.pct : 100}%`, backgroundColor: b.accentHex }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedModulesId(showMods ? null : b.id)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-0.5 text-[9.5px] font-extrabold ${
                        showMods ? 'bg-sky-500 text-white' : 'bg-[#EFE9DA] text-[#334155]'
                      }`}
                    >
                      <Settings2 className="h-3 w-3" /> Modules ({modDefs.length})
                    </button>
                  </div>

                  {showMods && (
                    <div className="mt-2 space-y-1.5 rounded-2xl border border-[#E6DFCF] bg-[#F6F1E6] p-2">
                      {modDefs.map((mod) => {
                        const curLv = modules[b.id]?.[mod.id] ?? 0;
                        const isMax = curLv >= mod.maxLevel;
                        const cost = getModuleUpgradeCost(mod, curLv);
                        return (
                          <div key={mod.id} className="flex items-center justify-between gap-2 rounded-xl bg-white px-2.5 py-1.5 shadow-sm">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[10.5px] font-extrabold text-[#162235]">
                                {mod.name} <span className="text-sky-700">{curLv}/{mod.maxLevel}</span>
                              </p>
                              <p className="truncate text-[9.5px] text-[#5B687D]">{mod.effectLabel}</p>
                            </div>
                            <button
                              type="button"
                              disabled={isMax || budget < cost}
                              onClick={() => upgradeModule(b.id, mod.id)}
                              className="min-h-[30px] shrink-0 rounded-lg border-b-2 border-sky-700 bg-sky-500 px-2.5 text-[10px] font-extrabold text-white disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
                            >
                              {isMax ? 'MAX' : formatMoney(cost)}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
