import { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Gift,
  Lock,
  Play,
  RotateCcw,
  Star,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { useWalletStore } from '@core/index';
import { BUILDING_LIST, BUILDINGS } from '../../config/buildings';
import { MANAGER_LIST } from '../../config/managers';
import {
  getCashRecruitCost,
  getCopiesForNextRank,
  getDropRateBreakdown,
  getSpecialistMultiplier,
  RARITY_META,
  SPECIALIST_BY_ID,
} from '../../config/specialists';
import { formatMoney, formatMultiplier, formatTimer } from '../../engine/format';
import {
  getUnlockedSpecialistSlots,
  HUB_EPIC_CHEST_COST,
} from '../../engine/formulas';
import { SUPREME_CHEST_HUB_COST, useCityStore } from '../../store/useCityStore';
import { BUILDING_ICONS } from '../buildingIcons';
import { CharacterPortrait, rarityToFrame } from '../components/CharacterPortrait';

export function TeamPage() {
  const [subTab, setSubTab] = useState<'managers' | 'specialists'>('managers');
  const [assigningId, setAssigningId] = useState<string | null>(null);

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
  const getAdChestCooldownSec = useCityStore((s) => s.getAdChestCooldownSec);
  const assignSpecialist = useCityStore((s) => s.assignSpecialist);
  const unassignSpecialist = useCityStore((s) => s.unassignSpecialist);
  const hubCoins = useWalletStore((s) => s.coins);

  const now = Date.now();
  const cashCost = getCashRecruitCost(totalPulls);
  const adChestCd = getAdChestCooldownSec();
  const rareRates = getDropRateBreakdown('rare');

  const ownedList = Object.values(specialists).sort((a, b) => {
    const multA = getSpecialistMultiplier(a.id, a.rank);
    const multB = getSpecialistMultiplier(b.id, b.rank);
    return multB - multA;
  });

  const assigningDef = assigningId ? SPECIALIST_BY_ID[assigningId] : null;

  return (
    <div className="flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#EAF8F1] to-[#F7F1E3]">
      <div className="shrink-0 px-3 pt-2">
        <h1 className="font-display text-lg font-extrabold text-[#162235]">
          Managers &amp; Équipe
        </h1>
        <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#DDD3BE] bg-[#EFE9DA] p-1">
          <button
            type="button"
            onClick={() => setSubTab('managers')}
            className={`min-h-[38px] rounded-xl text-xs font-extrabold transition ${
              subTab === 'managers'
                ? 'bg-emerald-500 text-white shadow-[0_2px_0_#047857]'
                : 'text-[#4B5A70]'
            }`}
          >
            Managers (12)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('specialists')}
            className={`min-h-[38px] rounded-xl text-xs font-extrabold transition ${
              subTab === 'specialists'
                ? 'bg-violet-500 text-white shadow-[0_2px_0_#5B21B6]'
                : 'text-[#4B5A70]'
            }`}
          >
            Spécialistes ({ownedList.length})
          </button>
        </div>
      </div>

      <div className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto px-3 pb-3 pt-2.5">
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
              <div
                key={mgr.id}
                className={`rounded-[22px] border-2 p-3 shadow-sm ${
                  hired
                    ? 'border-emerald-300 bg-emerald-50/75'
                    : 'border-[#E6DFCF] border-b-[4px] border-b-[#DDD3BE] bg-[#FFFDF7]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <CharacterPortrait
                    id={mgr.id}
                    name={mgr.name}
                    frame={isActive ? 'gold' : hired ? 'silver' : 'bronze'}
                    size="md"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <h2 className="font-display truncate text-xs font-extrabold text-[#162235]">
                        {mgr.title}
                      </h2>
                      {hired && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />}
                    </div>
                    <p className="text-[10.5px] font-bold text-[#4B5A70]">
                      {mgr.name} • {building.shortName}
                    </p>
                    <p className="mt-0.5 text-[10px] leading-snug text-[#64748B]">
                      {hired ? 'Auto-collecte activée !' : mgr.description}
                    </p>
                  </div>

                  {!hired && (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => hireManager(mgr.buildingId)}
                      className={`flex min-h-[44px] min-w-[82px] shrink-0 flex-col items-center justify-center rounded-xl border-b-[3px] px-2 py-1 text-center text-[10px] font-extrabold transition active:translate-y-[2px] active:border-b-0 ${
                        !built
                          ? 'border-[#D4CCB8] bg-[#EAE2D0] text-[#7D899C]'
                          : canAfford
                            ? 'border-emerald-700 bg-emerald-500 text-white'
                            : 'border-[#D4CCB8] bg-[#EAE2D0] text-[#64748B]'
                      }`}
                    >
                      {!built ? (
                        <span>Bâtir d&apos;abord</span>
                      ) : (
                        <>
                          <span>Embaucher</span>
                          <span className="tabular-nums">{formatMoney(mgr.hireCost)}</span>
                        </>
                      )}
                    </button>
                  )}
                  {hired && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-200 px-2 py-1 text-[9.5px] font-extrabold text-emerald-900">
                      <UserCheck className="h-3 w-3" /> Auto
                    </span>
                  )}
                </div>

                {/* Pouvoir actif façon Idle Miner Tycoon (visible avant & après embauche) */}
                {!hired ? (
                  <div className="mt-2 flex items-center gap-1.5 rounded-xl border border-amber-200/80 bg-amber-50/75 px-2.5 py-1.5">
                    <Zap className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span className="truncate text-[10px] font-extrabold text-amber-950">
                      {mgr.power.name}
                    </span>
                    <span className="ml-auto shrink-0 rounded-full bg-amber-200/90 px-2 py-0.5 text-[9.5px] font-extrabold text-amber-900">
                      {mgr.power.effectLabel}
                    </span>
                  </div>
                ) : (
                  <div className="mt-2 flex items-center gap-2 rounded-xl border border-emerald-200 bg-white/80 px-2.5 py-1.5">
                    <Zap className="h-4 w-4 shrink-0 text-amber-500" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10.5px] font-extrabold text-[#162235]">
                        {mgr.power.name}
                      </p>
                      <p className="truncate text-[9.5px] font-semibold text-[#5B687D]">
                        {mgr.power.effectLabel}
                      </p>
                    </div>
                    {isActive ? (
                      <span className="tabular-nums rounded-lg bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold text-slate-950">
                        Actif {formatTimer(activeRemSec)}
                      </span>
                    ) : onCooldown ? (
                      <div className="flex items-center gap-1">
                        <span className="tabular-nums rounded-lg bg-[#EAE2D0] px-2 py-1 text-[10px] font-bold text-[#64748B]">
                          {formatTimer(cdRemSec)}
                        </span>
                        <button
                          type="button"
                          disabled={isAdLoading}
                          onClick={() => {
                            void resetManagerPowerWithAd(mgr.buildingId);
                          }}
                          title="Réinitialiser la recharge avec une pub"
                          className="flex min-h-[30px] items-center gap-0.5 rounded-lg border-b-2 border-amber-700 bg-amber-400 px-2 text-[9.5px] font-extrabold text-slate-950"
                        >
                          <RotateCcw className="h-3 w-3" /> Pub
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => activateManagerPower(mgr.buildingId)}
                        className="min-h-[32px] rounded-lg border-b-2 border-emerald-700 bg-emerald-500 px-3 text-[10.5px] font-extrabold text-white active:translate-y-[1px]"
                      >
                        Activer
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <>
            {/* Recrutement transparent */}
            <div className="rounded-[22px] border-2 border-violet-200 bg-gradient-to-br from-violet-600 to-indigo-700 p-3 text-white shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-extrabold">
                    Recruter un Spécialiste
                  </h2>
                  <p className="text-[10px] text-violet-100">
                    Rare+ : {rareRates.map((r) => `${r.label} ${r.pct}%`).join(' • ')}
                  </p>
                </div>
                <Gift className="h-7 w-7 text-amber-300" />
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  disabled={budget < cashCost}
                  onClick={() => recruitSpecialistWithCash()}
                  className="flex min-h-[48px] flex-col items-center justify-center rounded-xl border-b-[3px] border-amber-700 bg-amber-400 px-1.5 py-1 text-slate-950 disabled:border-violet-800 disabled:bg-white/20 disabled:text-white/60"
                >
                  <span className="text-[10px] font-extrabold">Standard</span>
                  <span className="tabular-nums text-[10px] font-bold">{formatMoney(cashCost)}</span>
                </button>
                <button
                  type="button"
                  disabled={isAdLoading || adChestCd > 0}
                  onClick={() => {
                    void recruitSpecialistWithAd();
                  }}
                  className="flex min-h-[48px] flex-col items-center justify-center rounded-xl border-b-[3px] border-emerald-700 bg-emerald-400 px-1.5 py-1 text-slate-950 disabled:border-violet-800 disabled:bg-white/20 disabled:text-white/70"
                >
                  <span className="flex items-center gap-0.5 text-[10px] font-extrabold">
                    <Play className="h-2.5 w-2.5 fill-slate-950" /> Rare+
                  </span>
                  <span className="tabular-nums text-[10px] font-bold">
                    {adChestCd > 0 ? formatTimer(adChestCd) : 'Pub (CD 30m)'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={hubCoins < HUB_EPIC_CHEST_COST}
                  onClick={() => recruitSpecialistWithHubCoins('epic')}
                  className="flex min-h-[48px] flex-col items-center justify-center rounded-xl border-b-[3px] border-fuchsia-800 bg-fuchsia-400 px-1.5 py-1 text-slate-950 disabled:border-violet-800 disabled:bg-white/20 disabled:text-white/60"
                >
                  <span className="text-[10px] font-extrabold">Or Épique</span>
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold">
                    <Coins className="h-2.5 w-2.5" /> {HUB_EPIC_CHEST_COST} Hub
                  </span>
                </button>
              </div>
              <button
                type="button"
                disabled={hubCoins < SUPREME_CHEST_HUB_COST}
                onClick={() => recruitSpecialistWithHubCoins('supreme')}
                className="mt-1.5 flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border-b-2 border-amber-700 bg-gradient-to-r from-amber-300 to-yellow-400 text-[10.5px] font-extrabold text-slate-950 disabled:opacity-45"
              >
                <Star className="h-3.5 w-3.5 fill-slate-950" />
                Coffre Suprême (35 % Légendaire ×20) — {SUPREME_CHEST_HUB_COST} Hub
              </button>
            </div>

            {/* Grille des spécialistes avec portraits humains */}
            <div className="grid grid-cols-2 gap-2">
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
                  <div
                    key={owned.id}
                    className={`flex flex-col rounded-[22px] border-2 p-2.5 shadow-sm ${meta.borderClass} ${meta.bgClass}`}
                  >
                    <div className="flex items-center gap-2">
                      <CharacterPortrait
                        id={owned.id}
                        name={def.name}
                        frame={rarityToFrame(def.rarity)}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <span className={`inline-block rounded-full px-1.5 py-0.5 text-[8.5px] font-extrabold ${meta.badgeBg}`}>
                          {meta.label}
                        </span>
                        <p className="text-[9.5px] font-extrabold text-[#475569]">Rg {owned.rank}</p>
                      </div>
                    </div>

                    <h3 className="font-display mt-1.5 truncate text-xs font-extrabold text-[#162235]">
                      {def.name}
                    </h3>

                    <div className="mt-1 inline-flex w-fit items-center gap-0.5 rounded-lg bg-white/85 px-2 py-0.5 text-amber-700 shadow-sm">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                      <span className="font-display tabular-nums text-xs font-extrabold">
                        {formatMultiplier(mult)}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center gap-1 text-[9px] font-bold text-[#64748B]">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-black/10">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, Math.round((owned.copies / needed) * 100))}%`,
                            backgroundColor: meta.hex,
                          }}
                        />
                      </div>
                      <span className="tabular-nums">
                        {owned.copies}/{needed}
                      </span>
                    </div>

                    <div className="mt-2 flex gap-1">
                      <button
                        type="button"
                        onClick={() => setAssigningId(owned.id)}
                        className="min-h-[34px] flex-1 rounded-xl border-b-2 border-violet-700 bg-violet-500 px-2 text-[10px] font-extrabold text-white active:translate-y-[1px]"
                      >
                        {assignedBuilding ? assignedBuilding.shortName : 'Affecter'}
                      </button>
                      {assignedBuilding && (
                        <button
                          type="button"
                          onClick={() => unassignSpecialist(owned.id)}
                          aria-label="Retirer"
                          className="flex h-[34px] w-[30px] items-center justify-center rounded-xl border border-[#D4CCB8] bg-white text-[#475569]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Modal d'affectation 2 slots */}
      {assigningDef && assigningId && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="animate-slide-up flex max-h-[80vh] w-full max-w-[390px] flex-col overflow-hidden rounded-[26px] border-2 border-[#E6DFCF] bg-[#FFFDF7] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EAE2D0] px-4 py-3">
              <div className="flex items-center gap-2">
                <CharacterPortrait
                  id={assigningId}
                  name={assigningDef.name}
                  frame={rarityToFrame(assigningDef.rarity)}
                  size="sm"
                />
                <div>
                  <h2 className="font-display text-sm font-extrabold text-[#162235]">
                    {assigningDef.name}
                  </h2>
                  <p className="text-[10.5px] font-semibold text-[#5B687D]">
                    Choisissez un bâtiment construit.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssigningId(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFE9DA] text-[#334155]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="no-scrollbar space-y-2 overflow-y-auto p-3">
              {BUILDING_LIST.map((b) => {
                const lv = levels[b.id];
                const unlockedSlots = getUnlockedSpecialistSlots(lv, unlockedResearch);
                const Icon = BUILDING_ICONS[b.id];
                return (
                  <div
                    key={b.id}
                    className={`flex items-center gap-2 rounded-2xl border p-2.5 ${
                      lv > 0 ? 'border-[#E6DFCF] bg-white' : 'border-dashed border-[#DDD3BE] bg-[#F5F1E8] opacity-60'
                    }`}
                  >
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: b.accentHex }}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display truncate text-xs font-extrabold text-[#162235]">
                        {b.name}
                      </p>
                      <p className="text-[10px] text-[#64748B]">
                        {lv === 0 ? 'Non construit' : `Niv. ${lv}`}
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
                              className={`flex min-h-[34px] items-center gap-1 rounded-xl border px-2 text-[10px] font-extrabold ${
                                !open
                                  ? 'border-[#DDD3BE] bg-[#EFE9DA] text-[#7D899C]'
                                  : occupant
                                    ? 'border-violet-300 bg-violet-100 text-violet-800'
                                    : 'border-emerald-400 bg-emerald-50 text-emerald-800'
                              }`}
                            >
                              {!open ? (
                                <>
                                  <Lock className="h-3 w-3" /> N25
                                </>
                              ) : occupant ? (
                                `Slot ${slotIdx + 1}`
                              ) : (
                                `Libre ${slotIdx + 1}`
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
        </div>
      )}
    </div>
  );
}
