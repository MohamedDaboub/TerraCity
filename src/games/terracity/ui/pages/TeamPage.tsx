import { tr } from '@/i18n';
import { GameIcon, BuildingThumbnail } from '../components/BuildingThumbnail';
import { useEffect, useRef, useState } from 'react';
import { Coins, Lock, Play, RotateCcw, Star, UserCheck, X, Zap } from 'lucide-react';
import { useWalletStore } from '@core/index';
import { BUILDING_LIST, BUILDINGS } from '../../config/buildings';
import { MANAGER_LIST } from '../../config/managers';
import {
  getCashRecruitCost,
  getCopiesForNextRank,
  getDropRateBreakdown,
  formatSpecialistIncome, getSpecialistMultiplier,
  RARITY_META,
  SPECIALIST_BY_ID,
} from '../../config/specialists';
import { formatMoney, formatTimer } from '../../engine/format';
import { getUnlockedSpecialistSlots, HUB_EPIC_CHEST_COST } from '../../engine/formulas';
import { SUPREME_CHEST_HUB_COST, useCityStore } from '../../store/useCityStore';

import { CharacterPortrait, rarityToFrame } from '../components/CharacterPortrait';

export function TeamPage() {
  const [subTab, setSubTab] = useState<'managers' | 'specialists'>(() =>
    useCityStore.getState().selectedBuildingId ? 'specialists' : 'managers'
  );
  const [assigningId, setAssigningId] = useState<string | null>(null);

  const assignmentDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (assigningId) assignmentDialog.current?.showModal();
  }, [assigningId]);

  const budget = useCityStore((s) => s.budget);
  const levels = useCityStore((s) => s.levels);
  const managersHired = useCityStore((s) => s.managersHired);
  const managerPowers = useCityStore((s) => s.managerPowers);
  const specialists = useCityStore((s) => s.specialists);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const totalPulls = useCityStore((s) => s.totalPulls);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const hireManager = useCityStore((s) => s.hireManager);
  const activateManagerPower = useCityStore((s) => s.activateManagerPower);
  const resetManagerPowerWithAd = useCityStore((s) => s.resetManagerPowerWithAd);
  const recruitSpecialistWithCash = useCityStore((s) => s.recruitSpecialistWithCash);
  const recruitSpecialistWithAd = useCityStore((s) => s.recruitSpecialistWithAd);
  const recruitSpecialistWithHubCoins = useCityStore((s) => s.recruitSpecialistWithHubCoins);
  const adChestSeconds = useCityStore((s) => s.getAdChestCooldownSec());
  const assignSpecialist = useCityStore((s) => s.assignSpecialist);
  const unassignSpecialist = useCityStore((s) => s.unassignSpecialist);
  const hubCoins = useWalletStore((s) => s.coins);

  useCityStore((s) => Math.floor(s.totalPlayTimeSec));
  const now = Date.now();
  const cashCost = getCashRecruitCost(totalPulls);
  const adChestCd = adChestSeconds;
  const rareRates = getDropRateBreakdown('rare');

  const ownedList = Object.values(specialists).sort((a, b) => {
    const multA = getSpecialistMultiplier(a.id, a.rank);
    const multB = getSpecialistMultiplier(b.id, b.rank);
    return multB - multA;
  });

  const assigningDef = assigningId ? SPECIALIST_BY_ID[assigningId] : null;

  return (
    <div className="page">
      <div className="page-title">
        <div>
          <h1>{tr("Mon équipe")}</h1>
          <p>
            {subTab === 'managers'
              ? tr("Les managers récoltent les revenus en continu.")
              : tr("Les bonus de revenus s’ajoutent au prestige.")}
          </p>
        </div>
      </div>
      <div className="sections">
        <button aria-pressed={subTab === 'managers'} onClick={() => setSubTab('managers')}>
          {tr("Managers ·")} {Object.values(managersHired).filter(Boolean).length}/{MANAGER_LIST.length}
        </button>
        <button aria-pressed={subTab === 'specialists'} onClick={() => setSubTab('specialists')}>
          {tr("Spécialistes ·")} {ownedList.length}
        </button>
      </div>
      <div className="listing" key={subTab}>
        {subTab === 'managers' ? (
          MANAGER_LIST.map((mgr) => {
            const building = BUILDINGS[mgr.buildingId];
            const built = levels[mgr.buildingId] > 0;
            const hired = managersHired[mgr.buildingId];
            const canAfford = built && !hired && budget >= mgr.hireCost;
            const pw = managerPowers[mgr.buildingId] ?? { activeUntil: 0, cooldownUntil: 0 };
            const isActive = pw.activeUntil > now;
            const onCooldown = !isActive && pw.cooldownUntil > now;
            const activeRemSec = isActive ? Math.ceil((pw.activeUntil - now) / 1000) : 0;
            const cdRemSec = onCooldown ? Math.ceil((pw.cooldownUntil - now) / 1000) : 0;

            return (
              <article className="panel" key={mgr.id}>
                <div className="row">
                  <CharacterPortrait id={mgr.id} name={mgr.name} size="md" />
                  <div className="flex-1">
                    <p className="positive text-[12px] mb-1">{building.shortName}</p>
                    <h2>{mgr.name}</h2>
                    <p className="sub mt-1">{mgr.title}</p>
                  </div>
                  {hired ? (
                    <span className="row positive">
                      <UserCheck size={17} />
                      {tr("Auto")}
                    </span>
                  ) : (
                    <button className="buy" disabled={!canAfford} onClick={() => hireManager(mgr.buildingId)}>
                      {built ? (
                        tr("Embaucher")
                      ) : (
                        <>
                          <Lock size={14} />{tr("À construire")}
                        </>
                      )}
                      {built && <strong>{formatMoney(mgr.hireCost)}</strong>}
                    </button>
                  )}
                </div>
                <div className="power">
                  <Zap size={16} />
                  <div className="flex-1">
                    <strong>{mgr.power.name}</strong>
                    <p className="sub">{mgr.power.effectLabel}</p>
                  </div>
                  {hired &&
                    (isActive ? (
                      <span className="positive">{tr("Actif ·")} {formatTimer(activeRemSec)}</span>
                    ) : onCooldown ? (
                      <div className="text-center">
                        <span>{formatTimer(cdRemSec)}</span>
                        <button
                          className="action gold"
                          title={tr("Réinitialiser la recharge avec une publicité")}
                          disabled={isAdLoading}
                          onClick={() => void resetManagerPowerWithAd(mgr.buildingId)}
                        >
                          <RotateCcw size={14} /> {tr("Pub")}
                        </button>
                      </div>
                    ) : (
                      <button className="action" onClick={() => activateManagerPower(mgr.buildingId)}>
                        {tr("Activer")}
                      </button>
                    ))}
                </div>
              </article>
            );
          })
        ) : (
          <>
            <div className="feature">
              <div className="row">
                <GameIcon name="chest" />
                <div>
                  <h2>{tr("Recruter un spécialiste")}</h2>
                  <p>{tr("Coffre vidéo ·")} {rareRates.map((r) => r.label + ' ' + r.pct + ' %').join(' · ')}</p>
                </div>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  disabled={budget < cashCost}
                  onClick={() => recruitSpecialistWithCash()}
                  className="action gold flex-col"
                >
                  <span className="text-[12px] font-extrabold">{tr("Standard")}</span>
                  <span className="tabular-nums text-[12px] font-bold">{formatMoney(cashCost)}</span>
                </button>
                <button
                  type="button"
                  disabled={isAdLoading || adChestCd > 0}
                  onClick={() => {
                    void recruitSpecialistWithAd();
                  }}
                  className="action gold flex-col"
                  title={tr("Une publicité toutes les 30 minutes")}
                >
                  <span className="flex items-center gap-0.5 text-[12px] font-extrabold">
                    <Play className="h-2.5 w-2.5 fill-slate-950" /> {tr("Rare+")}
                  </span>
                  <span className="tabular-nums text-[12px] font-bold">
                    {adChestCd > 0 ? formatTimer(adChestCd) : tr("Pub")}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={hubCoins < HUB_EPIC_CHEST_COST}
                  onClick={() => recruitSpecialistWithHubCoins('epic')}
                  className="action gold flex-col"
                >
                  <span className="text-[12px] font-extrabold">{tr("Épique")}</span>
                  <span className="inline-flex items-center gap-0.5 text-[12px] font-bold">
                    <Coins className="h-2.5 w-2.5" /> {HUB_EPIC_CHEST_COST} {tr("Hub")}
                  </span>
                </button>
              </div>
              <button
                type="button"
                disabled={hubCoins < SUPREME_CHEST_HUB_COST}
                onClick={() => recruitSpecialistWithHubCoins('supreme')}
                className="action gold mt-2 w-full"
              >
                <Star className="h-3.5 w-3.5 fill-slate-950" />
                {tr("Légendaire ·")} {SUPREME_CHEST_HUB_COST} {tr("Hub")}
              </button>
            </div>

            {ownedList.length > 0 && <h2 className="section-heading pt-2">{tr("Mes spécialistes")}</h2>}
            <div className="space-y-3">
              {ownedList.map((owned) => {
                const def = SPECIALIST_BY_ID[owned.id];
                if (!def) return null;
                const meta = RARITY_META[def.rarity];
                const mult = getSpecialistMultiplier(owned.id, owned.rank);
                const needed = getCopiesForNextRank(owned.rank);
                const assignedBuilding = owned.assignedBuildingId
                  ? BUILDINGS[owned.assignedBuildingId]
                  : null;

                return (
                  <article key={owned.id} className="panel">
                    <div className="row">
                      <CharacterPortrait
                        id={owned.id}
                        name={def.name}
                        frame={rarityToFrame(def.rarity)}
                        size="md"
                      />
                      <div className="flex-1">
                        <p className="sub">
                          {meta.label} {tr("· Rang")} {owned.rank}
                        </p>
                        <h3>{def.name}</h3>
                        <div className="row">
                          <div className="meter flex-1">
                            <i style={{ width: Math.min(100, (owned.copies / needed) * 100) + '%' }} />
                          </div>
                          <span className="sub">
                            {owned.copies}/{needed}
                          </span>
                        </div>
                      </div>
                      <strong className="positive text-lg"><bdi>{formatSpecialistIncome(mult)}</bdi></strong>
                    </div>
                    <div className="row mt-3">
                      <button className="action flex-1" onClick={() => setAssigningId(owned.id)}>
                        {assignedBuilding
                          ? assignedBuilding.shortName + (' ' + tr("· Modifier"))
                          : tr("Affecter à un bâtiment")}
                      </button>
                      {assignedBuilding && (
                        <button className="min-h-[44px] px-2" onClick={() => unassignSpecialist(owned.id)}>
                          {tr("Retirer")}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Modal d'affectation 2 slots */}
      {assigningDef && assigningId && (
        <dialog
          ref={assignmentDialog}
          className="assignment-dialog"
          aria-label={tr("Affecter un spécialiste")}
          onCancel={() => setAssigningId(null)}
        >
          <div className="drawer animate-slide-up">
            <div className="drawer-head">
              <CharacterPortrait
                id={assigningId}
                name={assigningDef.name}
                frame={rarityToFrame(assigningDef.rarity)}
                size="sm"
              />
              <div className="flex-1">
                <h2>{assigningDef.name}</h2>
                <p>{tr("Choisissez un emplacement libre.")}</p>
              </div>
              <button onClick={() => setAssigningId(null)} aria-label={tr("Fermer")} className="close-sheet">
                <X size={20} />
              </button>
            </div>
            <div className="listing">
              {BUILDING_LIST.map((b) => {
                const lv = levels[b.id];
                const unlockedSlots = getUnlockedSpecialistSlots(lv, unlockedResearch);

                return (
                  <div
                    key={b.id}
                    className={`flex items-center gap-2 rounded-2xl border p-2.5 ${
                      lv > 0
                        ? 'border-[#E6DFCF] bg-white'
                        : 'border-dashed border-[#DDD3BE] bg-[#F5F1E8] opacity-60'
                    }`}
                  >
                    <div className="mini">
                      <BuildingThumbnail id={b.id} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-sm font-extrabold text-[#162235]">{b.shortName}</p>
                      <p className="text-[12px] text-[#64748B]">
                        {lv === 0 ? tr("Non construit") : tr("Niv. {}", lv)}
                      </p>
                    </div>
                    {lv > 0 && (
                      <div className="flex gap-1">
                        {([0, 1] as const).map((slotIdx) => {
                          const open = slotIdx < unlockedSlots;
                          const occupant = Object.values(specialists).find(
                            (s) => s.assignedBuildingId === b.id && s.slotIndex === slotIdx
                          );
                          return (
                            <button
                              key={slotIdx}
                              type="button"
                              disabled={!open}
                              onClick={() => {
                                assignSpecialist(assigningId, b.id, slotIdx);
                                setAssigningId(null);
                              }}
                              className={`flex min-h-[44px] items-center gap-1 rounded-xl border px-2 text-[12px] font-extrabold ${
                                !open
                                  ? 'border-[#DDD3BE] bg-[#EFE9DA] text-[#7D899C]'
                                  : occupant
                                    ? 'border-violet-300 bg-violet-100 text-violet-800'
                                    : 'border-emerald-400 bg-emerald-50 text-emerald-800'
                              }`}
                            >
                              {!open ? (
                                <>
                                  <Lock className="h-3 w-3" /> {tr("N25")}
                                </>
                              ) : occupant ? (
                                tr("Occupé {}", slotIdx + 1)
                              ) : (
                                tr("Libre {}", slotIdx + 1)
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
