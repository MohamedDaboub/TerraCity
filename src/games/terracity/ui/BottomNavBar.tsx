import { tr } from '@/i18n';
import { GameIcon } from './components/BuildingThumbnail';
import { BUILDING_ORDER } from '../config/buildings';
import { MANAGERS } from '../config/managers';
import { calculateClaimableShares } from '../config/prestige';
import { RESEARCH_TREE } from '../config/research';
import { useCityStore } from '../store/useCityStore';
import type { NavTab } from '../types';

const TABS: readonly {
  id: NavTab;
  label: string;
}[] = [
  { id: 'map', label: tr("Carte") },
  { id: 'buildings', label: tr("Ville") },
  { id: 'team', label: tr("Équipe") },
  { id: 'research', label: tr("Prestige") },
  { id: 'shop', label: tr("Boutique") },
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
  const hasFreeSpecialist = Object.values(specialists).some((s) => s.assignedBuildingId === null);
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
    <nav className="city-nav safe-bottom" aria-label={tr("Navigation principale")}>
      {TABS.map((tab) => {
        const active = activeTab === tab.id;
        const showDot =
          (tab.id === 'team' && teamDot) ||
          (tab.id === 'research' && techDot) ||
          (tab.id === 'shop' && shopDot);

        return (
          <button
            key={tab.id}
            data-nav={tab.id}
            type="button"
            onClick={() => {
              if (tab.id !== 'map') useCityStore.getState().selectBuilding(null);
              setActiveTab(tab.id);
            }}
            aria-current={active ? 'page' : undefined}
          >
            <GameIcon name={tab.id} />
            <span className="leading-none">{tab.label}</span>
            {showDot && !active && <span className="notify-dot" />}
          </button>
        );
      })}
    </nav>
  );
}
