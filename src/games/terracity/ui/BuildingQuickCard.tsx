import { useState } from 'react';
import { Lock, Settings2, Sparkles, UserCheck, Users, X } from 'lucide-react';
import { BUILDING_ORDER, BUILDINGS } from '../config/buildings';
import { MANAGERS } from '../config/managers';
import { BUILDING_MODULES, getModuleUpgradeCost } from '../config/modules';
import { getSpecialistMultiplier, SPECIALIST_BY_ID } from '../config/specialists';
import { formatMoney, formatMultiplier, formatRate } from '../engine/format';
import {
  getAssignedSpecialists,
  getBuildingCycleBreakdown,
  getBulkUpgradeCost,
  getUnlockedSpecialistSlots,
} from '../engine/formulas';
import { useCityStore } from '../store/useCityStore';
import type { BuyMode } from '../types';
import { BuildingThumbnail } from './components/BuildingThumbnail';
import { CharacterPortrait, rarityToFrame } from './components/CharacterPortrait';

const BUY_MODES: readonly { id: BuyMode; label: string }[] = [
  { id: 'x1', label: '×1' },
  { id: 'x10', label: '×10' },
  { id: 'max', label: 'Max' },
];

export function BuildingQuickCard() {
  const [showModules, setShowModules] = useState(false);
  const selectedId = useCityStore((s) => s.selectedBuildingId);
  const selectBuilding = useCityStore((s) => s.selectBuilding);
  const levels = useCityStore((s) => s.levels);
  const modules = useCityStore((s) => s.modules);
  const cycles = useCityStore((s) => s.cycles);
  const managersHired = useCityStore((s) => s.managersHired);
  const managerPowers = useCityStore((s) => s.managerPowers);
  const specialists = useCityStore((s) => s.specialists);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const budget = useCityStore((s) => s.budget);
  const buyMode = useCityStore((s) => s.buyMode);
  const setBuyMode = useCityStore((s) => s.setBuyMode);
  const activeMapId = useCityStore((s) => s.activeMapId);
  const boostRemainingSec = useCityStore((s) => s.boostRemainingSec);
  const boostMultiplier = useCityStore((s) => s.boostMultiplier);
  const activeEvent = useCityStore((s) => s.activeEvent);
  const getActivePrestigeMult = useCityStore((s) => s.getActivePrestigeMult);
  const collectOrStartBuilding = useCityStore((s) => s.collectOrStartBuilding);
  const upgradeBuilding = useCityStore((s) => s.upgradeBuilding);
  const upgradeModule = useCityStore((s) => s.upgradeModule);
  const hireManager = useCityStore((s) => s.hireManager);
  const setActiveTab = useCityStore((s) => s.setActiveTab);

  if (!selectedId) return null;

  const def = BUILDINGS[selectedId];
  const level = levels[selectedId];
  const cycle = cycles[selectedId];
  const hasManager = managersHired[selectedId];
  const manager = MANAGERS[selectedId];
  const now = Date.now();
  const pActive = managerPowers[selectedId]?.activeUntil > now;
  const unlockedSlots = getUnlockedSpecialistSlots(level, unlockedResearch);
  const assigned = getAssignedSpecialists(specialists, selectedId);
  const modDefs = BUILDING_MODULES[selectedId] ?? [];

  const breakdown = getBuildingCycleBreakdown({
    buildingId: selectedId,
    levels,
    modules,
    specialists,
    unlockedResearch,
    boostMultiplier: boostRemainingSec > 0 ? boostMultiplier : 1,
    prestigeMult: getActivePrestigeMult(),
    managerIncomeMult: pActive ? manager.power.incomeMult ?? 1 : 1,
    managerSpeedMult: pActive ? manager.power.speedMult ?? 1 : 1,
    eventIncomeMultiplier: activeEvent?.incomeMultiplier ?? 1,
    mapId: activeMapId,
  });

  let mgrDiscountPct = 0;
  for (const bId of BUILDING_ORDER) {
    if (managerPowers[bId]?.activeUntil > now) {
      mgrDiscountPct += MANAGERS[bId].power.costDiscountPct ?? 0;
    }
  }
  const discountFactor = 1 - Math.min(0.45, mgrDiscountPct / 100);

  const bulk = getBulkUpgradeCost(
    selectedId,
    level,
    levels,
    unlockedResearch,
    budget,
    buyMode,
    modules
  );
  const finalCost = Math.max(1, Math.floor(bulk.totalCost * discountFactor));
  const canAffordFinal = bulk.count > 0 && budget >= finalCost;

  return (
    <div className="animate-slide-up pointer-events-auto absolute inset-x-2.5 bottom-2 z-20">
      <div className="rounded-[24px] border-2 border-[#E6DFCF] bg-[#FFFDF7] p-3 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.42)]">
        {/* En-tête */}
        <div className="flex items-start gap-2.5">
          <div className="shrink-0">
            <BuildingThumbnail id={selectedId} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display truncate text-sm font-extrabold text-[#162235]">
                {def.name}
              </h3>
              <span className="tabular-nums shrink-0 rounded-full bg-[#EFE9DA] px-2 py-0.5 text-[10px] font-extrabold text-[#334155]">
                {level === 0 ? 'Vide' : `Niv. ${level}`}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1">
              <span className="min-w-0 max-w-full truncate text-[10px] font-semibold text-[#5B687D]">
                {def.roleSummary}
              </span>
              {level > 0 && breakdown.totalMultiplier > 1 && (
                <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full bg-amber-100 px-1.5 py-0.5 text-[9.5px] font-extrabold text-amber-800">
                  <Sparkles className="h-2.5 w-2.5" />
                  {formatMultiplier(breakdown.totalMultiplier)} actif !
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => selectBuilding(null)}
            aria-label="Fermer la fiche"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFE9DA] text-[#334155] transition hover:bg-[#E4DCC7]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Barre de cycle + revenu */}
        {level > 0 && (
          <div className="mt-2.5 flex items-center gap-2">
            <div className="flex-1">
              <div className="flex items-center justify-between text-[10px] font-bold text-[#4B5A70]">
                <span>
                  {hasManager
                    ? 'Auto-collecte active'
                    : cycle.readyToCollect
                      ? 'Prêt à récolter !'
                      : 'Production en cours…'}
                </span>
                <span className="tabular-nums text-[#162235]">
                  +{formatMoney(breakdown.payoutPerCycle)} ({formatRate(breakdown.equivalentPerSec)})
                </span>
              </div>
              <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-[#EAE2D0]">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${Math.min(100, Math.round(cycle.progress * 100))}%`,
                    backgroundColor: hasManager ? '#10B981' : def.accentHex,
                  }}
                />
              </div>
            </div>

            {!hasManager && (
              <button
                type="button"
                onClick={() => collectOrStartBuilding(selectedId, 50, 46)}
                className={`min-h-[40px] shrink-0 rounded-xl border-b-[3px] px-3 text-[11px] font-extrabold text-white transition active:translate-y-[2px] active:border-b-0 ${
                  cycle.readyToCollect
                    ? 'border-emerald-700 bg-emerald-500'
                    : 'border-sky-700 bg-sky-500'
                }`}
              >
                {cycle.readyToCollect ? 'Récolter' : cycle.isRunning ? 'Booster' : 'Lancer'}
              </button>
            )}
          </div>
        )}

        {/* Équipe rapide : Manager + 2 slots Spécialistes */}
        {level > 0 && (
          <div className="mt-2 flex items-center gap-1.5">
            {hasManager ? (
              <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-1.5 py-1 text-[10px] font-bold text-emerald-800">
                <CharacterPortrait id={manager.id} name={manager.name} frame="gold" size="xs" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-0.5 truncate">
                    <UserCheck className="h-3 w-3 shrink-0" />
                    <span className="truncate">{manager.name}</span>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={budget < manager.hireCost}
                onClick={() => hireManager(selectedId)}
                className="flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl border-b-2 border-emerald-700 bg-emerald-500 px-2 py-1 text-[10px] font-extrabold text-white disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#64748B]"
              >
                <span>Auto : {formatMoney(manager.hireCost)}</span>
              </button>
            )}

            {([0, 1] as const).map((slotIdx) => {
              const unlocked = slotIdx < unlockedSlots;
              const sp = assigned.find((item) => item.slotIndex === slotIdx);
              const defSp = sp ? SPECIALIST_BY_ID[sp.id] : null;
              return (
                <button
                  key={slotIdx}
                  type="button"
                  onClick={() => setActiveTab('team')}
                  className={`flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border px-1.5 py-0.5 text-[10px] font-extrabold ${
                    !unlocked
                      ? 'border-[#DDD4BF] bg-[#F1ECE0] text-[#7D899C]'
                      : defSp
                        ? 'border-violet-300 bg-violet-50 text-violet-800'
                        : 'border-dashed border-amber-400 bg-amber-50 text-amber-800'
                  }`}
                >
                  {!unlocked ? (
                    <>
                      <Lock className="h-3 w-3" />
                      <span>N25</span>
                    </>
                  ) : defSp && sp ? (
                    <>
                      <CharacterPortrait
                        id={defSp.id}
                        name={defSp.name}
                        frame={rarityToFrame(defSp.rarity)}
                        size="xs"
                      />
                      <span>{formatMultiplier(getSpecialistMultiplier(sp.id, sp.rank))}</span>
                    </>
                  ) : (
                    <>
                      <Users className="h-3 w-3" />
                      <span>+Slot</span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Bouton Modules internes + Améliorer + Sélecteur ×1 / ×10 / Max */}
        {level > 0 && showModules && (
          <div className="no-scrollbar mt-2 max-h-[126px] space-y-1.5 overflow-y-auto rounded-2xl border border-[#E6DFCF] bg-[#F6F1E6] p-2">
            {modDefs.map((mod) => {
              const curLv = modules[selectedId]?.[mod.id] ?? 0;
              const isMax = curLv >= mod.maxLevel;
              const cost = getModuleUpgradeCost(mod, curLv);
              return (
                <div key={mod.id} className="flex items-center justify-between gap-2 rounded-xl bg-white px-2.5 py-1.5 shadow-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10.5px] font-extrabold text-[#162235]">
                      {mod.name} <span className="text-sky-700">{curLv}/{mod.maxLevel}</span>
                    </p>
                    <p className="truncate text-[9.5px] font-semibold text-[#5B687D]">{mod.effectLabel}</p>
                  </div>
                  <button
                    type="button"
                    disabled={isMax || budget < cost}
                    onClick={() => upgradeModule(selectedId, mod.id)}
                    className="min-h-[30px] shrink-0 rounded-lg border-b-2 border-sky-700 bg-sky-500 px-2 text-[10px] font-extrabold text-white disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
                  >
                    {isMax ? 'MAX' : formatMoney(cost)}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-2.5 flex items-center gap-1.5">
          {level > 0 && (
            <button
              type="button"
              onClick={() => setShowModules((p) => !p)}
              title="Modules internes"
              className={`flex min-h-[44px] w-[42px] shrink-0 items-center justify-center rounded-xl border-b-[3px] transition ${
                showModules
                  ? 'border-sky-700 bg-sky-500 text-white'
                  : 'border-[#CFC6B2] bg-[#F1ECE0] text-[#334155]'
              }`}
            >
              <Settings2 className="h-4 w-4" />
            </button>
          )}
          <div className="flex rounded-xl border border-[#DFD6C2] bg-[#F1ECE0] p-0.5">
            {BUY_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setBuyMode(m.id)}
                className={`min-h-[36px] min-w-[38px] rounded-lg px-2 text-[11px] font-extrabold transition ${
                  buyMode === m.id
                    ? 'bg-white text-[#162235] shadow-sm'
                    : 'text-[#5B687D]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!canAffordFinal}
            onClick={() => upgradeBuilding(selectedId, 50, 44)}
            className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border-b-[3px] px-3 text-xs font-extrabold transition active:translate-y-[2px] active:border-b-0 ${
              canAffordFinal
                ? 'border-amber-700 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950'
                : 'cursor-not-allowed border-[#D4CCB8] bg-[#EAE2D0] text-[#6E7A8D]'
            }`}
          >
            <span>{level === 0 ? 'Construire' : `Améliorer +${bulk.count}`}</span>
            <span className="tabular-nums rounded-lg bg-white/40 px-1.5 py-0.5 text-[11px]">
              {formatMoney(finalCost)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
