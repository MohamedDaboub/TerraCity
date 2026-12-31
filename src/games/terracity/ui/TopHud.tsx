import { tr } from '@/i18n';
import { CircleUserRound } from 'lucide-react';
import { GameIcon } from './components/BuildingThumbnail';
import {
  ChevronDown,
  FlaskConical,
  Globe2,
  ShieldCheck,
  ShieldAlert,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { useWalletStore } from '@core/index';
import { formatMoney, formatMultiplier, formatPopulation, formatRate, formatTimer } from '../engine/format';
import {
  getCityIncomeSummary,
  getDefensePercent,
  getEraProgress,
  getPopulation,
  isDefenseBonusActive,
} from '../engine/formulas';
import { getMapDefinition } from '../maps/mapsRegistry';
import { AD_GLOBAL_BOOST_MAX_SEC, useCityStore } from '../store/useCityStore';

export function TopHud({ profile }: { profile: () => void }) {
  const budget = useCityStore((s) => s.budget);
  const researchPoints = useCityStore((s) => s.researchPoints);
  const levels = useCityStore((s) => s.levels);
  const modules = useCityStore((s) => s.modules);
  const managersHired = useCityStore((s) => s.managersHired);
  const specialists = useCityStore((s) => s.specialists);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const boostRemainingSec = useCityStore((s) => s.boostRemainingSec);
  const boostMultiplier = useCityStore((s) => s.boostMultiplier);
  const totalShares = useCityStore((s) => s.totalShares);
  const getActivePrestigeMult = useCityStore((s) => s.getActivePrestigeMult);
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
  const prestigeMult = getActivePrestigeMult();

  const managerPowers = useCityStore((s) => s.managerPowers);
  const setCategory = useCityStore((s) => s.setCategory);
  const summary = getCityIncomeSummary({
    managerPowers,
    levels,
    modules,
    managersHired,
    specialists,
    unlockedResearch,
    boostMultiplier: isBoostActive ? boostMultiplier : 1,
    prestigeMult,
    eventIncomeMultiplier: activeEvent?.incomeMultiplier ?? 1,
    mapId: activeMapId,
  });

  const boostPct = Math.min(100, Math.round((boostRemainingSec / AD_GLOBAL_BOOST_MAX_SEC) * 100));

  return (
    <header className="city-hud safe-top">
      <div className="hud-main">
        <button className="home-key" aria-label={tr("Mon profil")} onClick={profile}>
          <CircleUserRound size={27} />
        </button>
        <button className="era" onClick={() => setActiveTab('research')}>
          <strong>{era.shortName}</strong>
          <span>{era.name}</span>
          <div className="meter">
            <i style={{ width: percent + '%' }} />
          </div>
        </button>
        <div className="funds" title={tr("Budget et revenus automatiques")}>
          <strong>{formatMoney(budget)}</strong>
          <span>
            <TrendingUp size={14} /> +{formatRate(summary.totalAutomatedPerSec)}
          </span>
        </div>
        <button className="wallet" onClick={() => setActiveTab('shop')} title={tr("Pièces du Hub")}>
          <GameIcon name="coin" />
          {formatPopulation(hubCoins)}
          <b>+</b>
        </button>
      </div>
      <div className="stats">
        <button onClick={() => setShowMapsModal(true)} title={currentMap.name}>
          <Globe2 size={16} />
          {tr("Monde")}
          <ChevronDown size={12} />
        </button>
        <span title={tr("Population")}>
          <Users size={15} />
          {formatPopulation(population)}
        </span>
        <span title={tr("Défense")}>
          {defenseActive ? <ShieldCheck size={15} /> : <ShieldAlert size={15} />}
          {defensePct}%{defenseActive && ' ×1,5'}
        </span>
        <span title={tr("Recherche")}>
          <FlaskConical size={15} />
          {formatPopulation(Math.floor(researchPoints))} {tr("PR")}
        </span>
        <span
          title={
            summary.power.deficit
              ? tr("Manque d’électricité")
              : tr("Surplus électrique +") + formatRate(summary.power.surplusBonusPerSec)
          }
        >
          <Zap size={14} fill="#ffbf48" />
          {summary.power.usedMw}/{summary.power.producedMw} {tr("MW")}
        </span>
        {totalShares > 0 && (
          <button onClick={() => setActiveTab('research')} title={totalShares + (' ' + tr("actions"))}>
            <TrendingUp size={14} />
            {formatMultiplier(prestigeMult)}
          </button>
        )}
      </div>
      {summary.power.deficit && (
        <button
          className="outage"
          onClick={() => {
            setCategory('energy_tech');
            setActiveTab('buildings');
          }}
        >
          {tr("Production −50 % · Renforcer le réseau →")}
        </button>
      )}
      {isBoostActive && (
        <div className="boost-bar">
          {tr("Boost ×")}{boostMultiplier}
          <div className="meter">
            <i style={{ width: boostPct + '%' }} />
          </div>
          {formatTimer(boostRemainingSec)}
        </div>
      )}
    </header>
  );
}
