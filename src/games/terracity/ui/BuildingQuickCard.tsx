import { tr } from '@/i18n';
import { useState } from 'react';
import { Lock, ChevronDown, Users, X } from 'lucide-react';
import { BUILDINGS } from '../config/buildings';
import { MANAGERS } from '../config/managers';
import { BUILDING_MODULES, getModuleUpgradeCost } from '../config/modules';
import { formatSpecialistIncome, getSpecialistMultiplier, SPECIALIST_BY_ID } from '../config/specialists';
import { formatMoney, formatMultiplier, formatRate } from '../engine/format';
import {
  phaseAt,
  evolutionLabel,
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
  { id: 'max', label: tr("Max") },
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
    managerPowers,
    managerIncomeMult: pActive ? (manager.power.incomeMult ?? 1) : 1,
    managerSpeedMult: pActive ? (manager.power.speedMult ?? 1) : 1,
    eventIncomeMultiplier: activeEvent?.incomeMultiplier ?? 1,
    mapId: activeMapId,
  });

  const bulk = getBulkUpgradeCost(
    selectedId,
    level,
    levels,
    unlockedResearch,
    budget,
    buyMode,
    modules,
    managerPowers,
    now
  );
  const { totalCost: finalCost, canAfford: canAffordFinal } = bulk;

  return (
    <div className="quick animate-slide-up panel" role="region" aria-label={def.name}>
      <div className="row">
        <BuildingThumbnail id={selectedId} />
        <div className="flex-1">
          <h3>{def.name}</h3>
          <p className="sub">{def.roleSummary}</p>
          {level > 0 && (
            <span className="positive">
              {tr("Niv.")} {level} · {formatMultiplier(breakdown.totalMultiplier)}
            </span>
          )}
          {level>0 && <p className="sub text-xs">{evolutionLabel(level)}</p>}
          {level>0&&<div className="building-stages" aria-hidden>{[0,1,2,3,4].map(i=><i key={i} className={i<phaseAt(level)?'done':''}/>)}</div>}
        </div>
        <button
          className="close-sheet self-start"
          onClick={() => selectBuilding(null)}
          aria-label={tr("Fermer la fiche")}
        >
          <X size={20} />
        </button>
      </div>
      {level > 0 && (
        <>
          <div className="row mt-3">
            <div className="flex-1">
              <div className="between flex-wrap text-[13px]">
                <span>{formatMoney(breakdown.payoutPerCycle)} {tr("/ cycle")}</span>
                <span className="positive">{formatRate(breakdown.equivalentPerSec)}</span>
              </div>
              <div className="meter">
                <i style={{ width: Math.min(100, cycle.progress * 100) + '%' }} />
              </div>
            </div>
            {!hasManager && (
              <button className="action" onClick={() => collectOrStartBuilding(selectedId, 50, 46)}>
                {cycle.readyToCollect ? tr("Récolter") : cycle.isRunning ? tr("Booster") : tr("Lancer")}
              </button>
            )}
          </div>
          <div className="row mt-3 flex-wrap text-[13px]">
            {hasManager ? (
              <span className="row flex-1">
                <CharacterPortrait id={manager.id} name={manager.name} frame="gold" size="xs" />
                {tr("Auto ·")} {manager.name}
              </span>
            ) : (
              <button
                className="action flex-1"
                disabled={budget < manager.hireCost}
                onClick={() => hireManager(selectedId)}
              >
                {tr("Auto ·")} {formatMoney(manager.hireCost)}
              </button>
            )}
            {([0, 1] as const).map((slotIdx) => {
              const sp = assigned.find((item) => item.slotIndex === slotIdx);
              const person = sp ? SPECIALIST_BY_ID[sp.id] : null;
              return (
                <button
                  key={slotIdx}
                  className="row min-h-[44px] px-2 rounded-xl bg-[#e8f0ed]"
                  onClick={() => setActiveTab('team')}
                >
                  {slotIdx >= unlockedSlots ? (
                    <>
                      <Lock size={14} />
                      {tr("N25")}
                    </>
                  ) : sp && person ? (
                    <>
                      <CharacterPortrait
                        id={person.id}
                        name={person.name}
                        size="xs"
                        frame={rarityToFrame(person.rarity)}
                      />
                      <bdi>{formatSpecialistIncome(getSpecialistMultiplier(sp.id, sp.rank))}</bdi>
                    </>
                  ) : (
                    <>
                      <Users size={15} />
                      {tr("Affecter")}
                    </>
                  )}
                </button>
              );
            })}
          </div>
          <button
            className="between w-full min-h-[44px] positive"
            aria-expanded={showModules}
            onClick={() => setShowModules((v) => !v)}
          >
            {tr("Modules (")}{modDefs.length})<ChevronDown className={showModules ? 'rotate-180' : ''} size={16} />
          </button>
          {showModules &&
            modDefs.map((mod) => {
              const curLv = modules[selectedId]?.[mod.id] ?? 0;
              const isMax = curLv >= mod.maxLevel;
              const cost = getModuleUpgradeCost(mod, curLv);
              return (
                <div className="between py-1" key={mod.id}>
                  <div>
                    <strong>
                      {mod.name} · {curLv}/{mod.maxLevel}
                    </strong>
                    <p className="sub">{mod.effectLabel}</p>
                  </div>
                  <button
                    disabled={isMax || budget < cost}
                    className="action gold"
                    onClick={() => upgradeModule(selectedId, mod.id)}
                  >
                    {isMax ? tr("Max") : formatMoney(cost)}
                  </button>
                </div>
              );
            })}
        </>
      )}
      <div className="row pt-2 border-t border-[#dbe4df] mt-1">
        <div className="switch" aria-label={tr("Niveaux par achat")} role="group">
          {BUY_MODES.map((m) => (
            <button key={m.id} aria-pressed={buyMode === m.id} onClick={() => setBuyMode(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <button
          className="buy flex-1"
          disabled={!canAffordFinal}
          onClick={() => upgradeBuilding(selectedId, 50, 44)}
        >
          {level === 0 ? tr("Construire") : tr("Améliorer +") + bulk.count}
          <strong>{formatMoney(finalCost)}</strong>
        </button>
      </div>
    </div>
  );
}
