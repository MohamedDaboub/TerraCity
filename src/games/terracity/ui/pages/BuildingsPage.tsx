import { tr } from '@/i18n';
import { useState } from 'react';
import { ChevronDown, Zap } from 'lucide-react';
import { BUILDING_LIST, CATEGORY_TABS } from '../../config/buildings';
import { BUILDING_MODULES, getModuleUpgradeCost } from '../../config/modules';
import { SPECIALIST_BY_ID } from '../../config/specialists';
import { formatMoney, formatMultiplier, formatRate } from '../../engine/format';
import {
  getAssignedSpecialists,
  getBuildingCycleBreakdown,
  getBulkUpgradeCost,
  managerEffects,
  getBuildingMW,
  evolutionLabel,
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
  { id: 'max', label: tr("Max") },
];

export function BuildingsPage() {
  const [expandedModulesId, setExpandedModulesId] = useState<string | null>(null);
  const managerPowers = useCityStore((s) => s.managerPowers);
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

  const prestigeMult = getActivePrestigeMult();
  const list = BUILDING_LIST.filter((b) => (activeCategory === 'all' ? true : b.category === activeCategory));

  const categories = {
    leisure:tr("Loisirs"),
    all: tr("Tout"),
    city: tr("Urbain"),
    transport: tr("Transport"),
    state: tr("État"),
    energy_tech: tr("Énergie"),
  };
  return (
    <div className="page">
      <div className="page-title">
        <div>
          <h1>{tr("Bâtiments")}</h1>
          <p>
            {BUILDING_LIST.filter((b) => levels[b.id] > 0).length} {tr('sur')} {BUILDING_LIST.length} {tr('construits')}
          </p>
        </div>
        <div className="switch" role="group" aria-label={tr("Niveaux par achat")}>
          {BUY_MODES.map((m) => (
            <button key={m.id} aria-pressed={buyMode === m.id} onClick={() => setBuyMode(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div className="sections">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            title={tab.label}
            aria-pressed={activeCategory === tab.id}
            onClick={() => setCategory(tab.id)}
          >
            {categories[tab.id]}
          </button>
        ))}
      </div>
      <div className="listing" key={activeCategory}>
        {list.map((b) => {
          const level = levels[b.id];
          const cycle = cycles[b.id];
          const mw = getBuildingMW(b.id, Math.max(level, 1), modules, managerPowers);
          const hasManager = managersHired[b.id];
          const nextMilestone = getNextMilestone(level);
          const assigned = getAssignedSpecialists(specialists, b.id);
          const bulk = getBulkUpgradeCost(
            b.id,
            level,
            levels,
            unlockedResearch,
            budget,
            buyMode,
            modules,
            managerPowers
          );
          const breakdown = getBuildingCycleBreakdown({
            buildingId: b.id,
            managerPowers,
            ...managerEffects(b.id, managerPowers),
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
            managerPowers,
            ...managerEffects(b.id, managerPowers),
            levels: { ...levels, [b.id]: level + bulk.count },
            modules,
            specialists,
            unlockedResearch,
            boostMultiplier: boostRemainingSec > 0 ? boostMultiplier : 1,
            prestigeMult,
            eventIncomeMultiplier: activeEvent?.incomeMultiplier ?? 1,
            mapId: activeMapId,
          });
          const deltaPerSec = afterBreakdown.equivalentPerSec - breakdown.equivalentPerSec;
          const modDefs = BUILDING_MODULES[b.id] ?? [];
          const showMods = expandedModulesId === b.id;

          return (
            <article key={b.id} className="panel">
              <div className="row">
                <button
                  aria-label={(tr("Voir sur la carte ·") + ' ') + b.name}
                  onClick={() => {
                    selectBuilding(b.id);
                    setActiveTab('map');
                  }}
                >
                  <BuildingThumbnail id={b.id} />
                </button>
                <div className="flex-1">
                  <h2>{b.shortName}</h2>
                  <p className="sub mt-1 flex items-center flex-wrap gap-1">
                    {level > 0 && <>{tr("Niv.")} {level} · </>}
                    <Zap size={13} fill="#ffca50" />
                    {mw > 0 ? '+' : ''}
                    {mw} {tr("MW")}
                  </p>
                  <p className="positive text-[13px] mt-1">
                    {deltaPerSec < 0 ? '−' : '+'}
                    {formatRate(Math.abs(deltaPerSec))}
                  </p>
                  {assigned.length > 0 && (
                    <div className="flex gap-1 mt-1">
                      {assigned.map((sp) => {
                        const def = SPECIALIST_BY_ID[sp.id];
                        return (
                          def && (
                            <CharacterPortrait
                              key={sp.id}
                              id={sp.id}
                              name={def.name}
                              frame={rarityToFrame(def.rarity)}
                              size="xs"
                            />
                          )
                        );
                      })}
                    </div>
                  )}
                </div>
                <button
                  className="buy"
                  disabled={!bulk.canAfford}
                  onClick={() => upgradeBuilding(b.id, 50, 42)}
                >
                  {level === 0 ? tr("Bâtir") : tr("Niv. +") + bulk.count}
                  <strong>{formatMoney(bulk.totalCost)}</strong>
                </button>
              </div>
              {level > 0 && (
                <>
                  <div className="row pt-2">
                    <div className="flex-1">
                      <div className="between flex-wrap text-[13px]">
                        <span>
                          {formatMoney(breakdown.payoutPerCycle)} {tr("/ cycle")}{' '}
                          {breakdown.rpPerCycle > 0 && '+' + breakdown.rpPerCycle + (' ' + tr("PR"))}
                        </span>
                        <span className="positive">{formatRate(breakdown.equivalentPerSec)}</span>
                      </div>
                      <div className="meter">
                        <i style={{ width: Math.min(100, cycle.progress * 100) + '%' }} />
                      </div>
                    </div>
                    {hasManager ? (
                      <span className="positive">{tr("Auto")}</span>
                    ) : (
                      <button
                        className="action w-[94px]"
                        onClick={() => collectOrStartBuilding(b.id, 50, 42)}
                      >
                        {cycle.readyToCollect ? tr("Récolter") : cycle.isRunning ? tr("Booster") : tr("Lancer")}
                      </button>
                    )}
                  </div>
                  <div className="between mt-3 border-t border-[#dbe4df] -mb-2">
                    <span className="sub">
                      {evolutionLabel(level)}<br/>
                      {formatMultiplier(breakdown.totalMultiplier)} → {getNextTierLabel(level)}
                    </span>
                    <button
                      className="row min-h-[44px] positive text-[13px]"
                      aria-expanded={showMods}
                      onClick={() => setExpandedModulesId(showMods ? null : b.id)}
                    >
                      {tr("Modules (")}{modDefs.length})
                      <ChevronDown className={showMods ? 'rotate-180' : ''} size={16} />
                    </button>
                  </div>
                  {showMods && (
                    <>
                      <div className="meter mb-3">
                        <i style={{ width: (nextMilestone?.pct ?? 100) + '%' }} />
                      </div>
                      {modDefs.map((mod) => {
                        const curLv = modules[b.id]?.[mod.id] ?? 0;
                        const isMax = curLv >= mod.maxLevel;
                        const cost = getModuleUpgradeCost(mod, curLv);
                        return (
                          <div key={mod.id} className="between py-1">
                            <div>
                              <strong>
                                {mod.name} · {curLv}/{mod.maxLevel}
                              </strong>
                              <p className="sub">{mod.effectLabel}</p>
                            </div>
                            <button
                              className="action gold shrink-0"
                              disabled={isMax || budget < cost}
                              onClick={() => upgradeModule(b.id, mod.id)}
                            >
                              {isMax ? tr("Max") : formatMoney(cost)}
                            </button>
                          </div>
                        );
                      })}
                    </>
                  )}
                </>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
