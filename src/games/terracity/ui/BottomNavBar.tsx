import { Building2, FlaskConical, Map, Store, Users } from 'lucide-react';
import { BUILDING_ORDER } from '../config/buildings';
import { MANAGERS } from '../config/managers';
import { calculateClaimableShares } from '../config/prestige';
import { RESEARCH_TREE } from '../config/research';
import { useCityStore } from '../store/useCityStore';
import type { NavTab } from '../types';

const TABS: readonly {
  id: NavTab;
  label: string;
  icon: typeof Map;
  activeBg: string;
}[] = [
  { id: 'map', label: 'Carte', icon: Map, activeBg: 'bg-sky-500 text-white shadow-[0_3px_0_#0369A1]' },
  { id: 'buildings', label: 'Ville', icon: Building2, activeBg: 'bg-amber-400 text-slate-950 shadow-[0_3px_0_#B45309]' },
  { id: 'team', label: 'Équipe', icon: Users, activeBg: 'bg-emerald-500 text-white shadow-[0_3px_0_#047857]' },
  { id: 'research', label: 'Tech', icon: FlaskConical, activeBg: 'bg-violet-500 text-white shadow-[0_3px_0_#5B21B6]' },
  { id: 'shop', label: 'Hub', icon: Store, activeBg: 'bg-orange-500 text-white shadow-[0_3px_0_#C2410C]' },
];

export function BottomNavBar() {
  const activeTab = useCityStore((s) => s.activeTab);
  const setActiveTab = useCityStore((s) => s.setActiveTab);
  const budget = useCityStore((s) => s.budget);
  const levels = useCityStore((s) => s.levels);
  const managersHired = useCityStore((s) => s.managersHired);
  const specialists = useCityStore((s) => s.specialists);
  const researchPoints = useCityStore((s) => s.researchPoints);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const runEarned = useCityStore((s) => s.runEarned);
  const canClaimDaily = useCityStore((s) => s.canClaimDaily);

  const canHireManager = BUILDING_ORDER.some(
    (id) => levels[id] > 0 && !managersHired[id] && budget >= MANAGERS[id].hireCost
  );
  const hasFreeSpecialist = Object.values(specialists).some(
    (s) => s.assignedBuildingId === null
  );
  const teamDot = canHireManager || hasFreeSpecialist;

  const techDot =
    calculateClaimableShares(runEarned) > 0 ||
    RESEARCH_TREE.some(
      (node) =>
        !unlockedResearch.includes(node.id) &&
        (!node.requires || unlockedResearch.includes(node.requires)) &&
        researchPoints >= node.costRp
    );

  const shopDot = canClaimDaily();

  return (
    <nav
      className="safe-bottom relative z-30 shrink-0 px-2 pb-2 pt-1"
      aria-label="Navigation principale"
    >
      <div className="mx-auto flex items-center justify-between gap-1 rounded-[24px] border-2 border-[#E6DFCF] bg-[#FFFDF7]/95 p-1.5 shadow-[0_10px_28px_-6px_rgba(15,23,42,0.32)] backdrop-blur-md">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const showDot =
            (tab.id === 'team' && teamDot) ||
            (tab.id === 'research' && techDot) ||
            (tab.id === 'shop' && shopDot);

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex min-h-[50px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] px-1 py-1 text-[10px] font-extrabold transition-all duration-150 active:translate-y-[1px] ${
                active ? tab.activeBg : 'text-[#4B5A70] hover:bg-[#F3EEE2]'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="h-5 w-5" />
              <span className="leading-none">{tab.label}</span>
              {showDot && !active && (
                <span className="absolute right-2 top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#FFFDF7] bg-rose-500" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
