import {
  Anchor,
  Building2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Home,
  Landmark,
  Plane,
  Shield,
  TrainFront,
  Zap,
} from 'lucide-react';
import { BUILDING_LIST, CATEGORY_TABS } from '../config/buildings';
import { formatMoney } from '../engine/format';
import {
  getBulkUpgradeCost,
  getEnergyStats,
  getNextMilestone,
  getNextTierLabel,
} from '../engine/formulas';
import { useCityStore } from '../store/useCityStore';
import type { BuildingId, BuyMode } from '../types';

const BUILDING_ICONS: Record<BuildingId, typeof Home> = {
  residential: Home,
  commercial: Building2,
  defense: Shield,
  station: TrainFront,
  port: Anchor,
  airport: Plane,
  energy: Zap,
  research: FlaskConical,
  cityhall: Landmark,
};

const BUY_MODES: readonly { id: BuyMode; label: string }[] = [
  { id: 'x1', label: '×1' },
  { id: 'x10', label: '×10' },
  { id: 'max', label: 'Max' },
];

interface BottomPanelProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function BottomPanel({ collapsed, onToggleCollapse }: BottomPanelProps) {
  const budget = useCityStore((s) => s.budget);
  const levels = useCityStore((s) => s.levels);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const activeCategory = useCityStore((s) => s.activeCategory);
  const buyMode = useCityStore((s) => s.buyMode);
  const selectBuilding = useCityStore((s) => s.selectBuilding);
  const setCategory = useCityStore((s) => s.setCategory);
  const setBuyMode = useCityStore((s) => s.setBuyMode);
  const upgradeBuilding = useCityStore((s) => s.upgradeBuilding);

  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const energyDiscountPct = Math.round(getEnergyStats(levels).reductionPct * 100);

  const filteredBuildings = BUILDING_LIST.filter((b) =>
    activeCategory === 'all' ? true : b.category === activeCategory
  );

  // Place le bâtiment sélectionné en haut quand l'onglet "Tous" est actif
  const orderedBuildings = [...filteredBuildings].sort((a, b) => {
    if (a.id === selectedBuildingId) return -1;
    if (b.id === selectedBuildingId) return 1;
    return 0;
  });

  return (
    <section
      className="safe-bottom absolute inset-x-0 bottom-0 z-20 px-2 pb-2"
      aria-label="Panneau d'amélioration des bâtiments"
    >
      <div className="glass-panel flex flex-col overflow-hidden rounded-[24px] shadow-float transition-all duration-300 ease-out">
        {/* Barre supérieure : Poignée rétractable + Sélecteur x1 / x5 / Max */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex min-h-[36px] items-center gap-1.5 rounded-xl pr-2 text-left text-xs font-bold text-white transition hover:text-amber-300"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/10">
              {collapsed ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </span>
            <span className="font-display">
              {collapsed ? 'Bâtiments' : 'Gestion de la cité'}
            </span>
            {energyDiscountPct > 0 && !collapsed && (
              <span className="rounded-full bg-cyan-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                -{energyDiscountPct} % coûts
              </span>
            )}
          </button>

          {/* Sélecteur x1 / x5 / Max */}
          <div className="flex rounded-xl border border-white/10 bg-slate-950/60 p-0.5">
            {BUY_MODES.map((mode) => {
              const active = buyMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setBuyMode(mode.id)}
                  className={`min-h-[30px] min-w-[38px] rounded-lg px-2 text-[11px] font-bold transition ${
                    active
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {!collapsed && (
          <>
            {/* Onglets par catégorie */}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 py-2">
              {CATEGORY_TABS.map((tab) => {
                const active = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setCategory(tab.id)}
                    className={`min-h-[32px] shrink-0 rounded-full border px-3 text-[11px] font-semibold transition ${
                      active
                        ? 'border-sky-400/60 bg-sky-400/20 text-sky-200'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Liste scrollable compacte des bâtiments */}
            <div className="no-scrollbar max-h-[205px] space-y-2 overflow-y-auto px-3 pb-3">
              {orderedBuildings.map((b) => {
                const level = levels[b.id];
                const isSelected = selectedBuildingId === b.id;
                const bulk = getBulkUpgradeCost(b.id, level, levels, unlockedResearch, budget, buyMode);
                const nextTierLabel = getNextTierLabel(level);
                const nextMilestone = getNextMilestone(level);
                const tierProgress =
                  nextMilestone === null ? 100 : level <= 0 ? 0 : nextMilestone.pct;
                const Icon = BUILDING_ICONS[b.id];

                return (
                  <div
                    key={b.id}
                    onClick={() => selectBuilding(b.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectBuilding(b.id);
                      }
                    }}
                    className={`flex items-center gap-2.5 rounded-2xl border p-2.5 transition-all duration-200 ${
                      isSelected
                        ? 'border-white/40 bg-white/12 shadow-md'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    {/* Icône colorée */}
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15"
                      style={{
                        backgroundColor: `${b.accentHex}22`,
                        color: b.accentHex,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    {/* Détails bâtiment */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display truncate text-xs font-bold text-white">
                          {b.name}
                        </h3>
                        <span className="tabular-nums shrink-0 rounded-md bg-slate-950/60 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                          {level === 0 ? 'Vide' : `Niv. ${level}`}
                        </span>
                      </div>
                      <p className="truncate text-[10px] text-slate-300">{b.roleSummary}</p>

                      {/* Barre prochain palier visuel */}
                      <div className="mt-1 flex items-center gap-1.5">
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${tierProgress}%`,
                              backgroundColor: b.accentHex,
                            }}
                          />
                        </div>
                        <span className="shrink-0 text-[9px] font-medium text-slate-400">
                          {nextTierLabel ?? 'Palier max'}
                        </span>
                      </div>
                    </div>

                    {/* Bouton d'achat (>= 44px de hauteur tactile) */}
                    <button
                      type="button"
                      disabled={!bulk.canAfford}
                      onClick={(e) => {
                        e.stopPropagation();
                        upgradeBuilding(b.id, 50, 48);
                      }}
                      className={`flex min-h-[44px] min-w-[82px] shrink-0 flex-col items-center justify-center rounded-xl px-2.5 py-1.5 text-center transition active:scale-95 ${
                        bulk.canAfford
                          ? 'bg-amber-400 text-slate-950 shadow-sm hover:bg-amber-300'
                          : 'cursor-not-allowed border border-white/10 bg-white/5 text-slate-400'
                      }`}
                    >
                      <span className="text-[10px] font-extrabold leading-none">
                        {level === 0 ? 'Bâtir' : `+${bulk.count}`}
                      </span>
                      <span className="tabular-nums mt-0.5 text-[11px] font-bold leading-none">
                        {formatMoney(bulk.totalCost)}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
