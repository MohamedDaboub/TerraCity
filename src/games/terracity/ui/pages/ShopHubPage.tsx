import { useEffect, useState } from 'react';
import {
  Calendar,
  Clock,
  Coins,
  Crown,
  Flame,
  Gamepad2,
  Gift,
  Package,
  Play,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react';
import { GAMES_LIST, useWalletStore } from '@core/index';
import { BOOSTER_TOKEN_LIST, DAILY_REWARDS, TIME_WARPS } from '../../config/missions';
import { getCashRecruitCost, getDropRateBreakdown, RARITY_META } from '../../config/specialists';
import { formatMoney, formatPopulation, formatTimer } from '../../engine/format';
import { getCityIncomeSummary, HUB_EPIC_CHEST_COST } from '../../engine/formulas';
import {
  AD_GLOBAL_BOOST_MAX_SEC,
  SUPREME_CHEST_HUB_COST,
  TIME_WARP_AD_SEC,
  useCityStore,
} from '../../store/useCityStore';

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ShopHubPage() {
  const [, setNowTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setNowTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hubCoins = useWalletStore((s) => s.coins);
  const budget = useCityStore((s) => s.budget);
  const levels = useCityStore((s) => s.levels);
  const modules = useCityStore((s) => s.modules);
  const managersHired = useCityStore((s) => s.managersHired);
  const specialists = useCityStore((s) => s.specialists);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const activeMapId = useCityStore((s) => s.activeMapId);
  const totalPulls = useCityStore((s) => s.totalPulls);
  const dailyStreakDay = useCityStore((s) => s.dailyStreakDay);
  const lastDailyWarpDate = useCityStore((s) => s.lastDailyWarpDate);
  const boostRemainingSec = useCityStore((s) => s.boostRemainingSec);
  const boostMultiplier = useCityStore((s) => s.boostMultiplier);
  const boosterInventory = useCityStore((s) => s.boosterInventory);
  const isAdLoading = useCityStore((s) => s.isAdLoading);

  const canClaimDaily = useCityStore((s) => s.canClaimDaily);
  const getAdChestCooldownSec = useCityStore((s) => s.getAdChestCooldownSec);
  const getActivePrestigeMult = useCityStore((s) => s.getActivePrestigeMult);
  const claimDailyReward = useCityStore((s) => s.claimDailyReward);
  const activateAdBoost = useCityStore((s) => s.activateAdBoost);
  const buyBoosterToken = useCityStore((s) => s.buyBoosterToken);
  const activateBoosterToken = useCityStore((s) => s.activateBoosterToken);
  const buyTimeWarp = useCityStore((s) => s.buyTimeWarp);
  const claimDailyAdWarp = useCityStore((s) => s.claimDailyAdWarp);
  const recruitSpecialistWithCash = useCityStore((s) => s.recruitSpecialistWithCash);
  const recruitSpecialistWithAd = useCityStore((s) => s.recruitSpecialistWithAd);
  const recruitSpecialistWithHubCoins = useCityStore((s) => s.recruitSpecialistWithHubCoins);
  const setActiveTab = useCityStore((s) => s.setActiveTab);

  const dailyReady = canClaimDaily();
  const nextDailyDay = (dailyStreakDay % DAILY_REWARDS.length) + 1;
  const cashChestCost = getCashRecruitCost(totalPulls);
  const adChestCdSec = getAdChestCooldownSec();
  const dailyWarpReady = lastDailyWarpDate !== todayIso();
  const boostFillPct = Math.min(100, Math.round((boostRemainingSec / AD_GLOBAL_BOOST_MAX_SEC) * 100));
  const boostFull = boostRemainingSec >= AD_GLOBAL_BOOST_MAX_SEC - 60;

  const baseRate = getCityIncomeSummary({
    levels,
    modules,
    managersHired,
    specialists,
    unlockedResearch,
    boostMultiplier: 1,
    prestigeMult: getActivePrestigeMult(),
    mapId: activeMapId,
  }).totalPotentialPerSec;

  const commonRates = getDropRateBreakdown('common');
  const epicRates = getDropRateBreakdown('epic');

  return (
    <div className="flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#FFF3E0] to-[#F7F1E3]">
      <div className="shrink-0 px-3 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-lg font-extrabold text-[#162235]">
              Marché &amp; Hub
            </h1>
            <p className="text-[11px] font-semibold text-[#5B687D]">
              Boosts cumulables, sauts temporels, coffres et multi-jeux.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-2xl border-b-2 border-amber-700 bg-amber-400 px-3 py-1.5 text-slate-950 shadow">
            <Coins className="h-4 w-4" />
            <span className="tabular-nums text-xs font-extrabold">{formatPopulation(hubCoins)}</span>
          </div>
        </div>
      </div>

      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-3 pb-3 pt-2.5">
        {/* 1. Boosts Publicitaires (Gratuits) */}
        <section className="space-y-2 rounded-[22px] border-2 border-amber-300 bg-gradient-to-br from-[#FFFDF7] to-[#FEF3C7] p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-orange-500" />
              <h2 className="font-display text-sm font-extrabold text-[#162235]">
                Boosts Publicitaires (Gratuits)
              </h2>
            </div>
            <span className="tabular-nums rounded-full bg-amber-200 px-2 py-0.5 text-[9.5px] font-extrabold text-amber-900">
              {boostRemainingSec > 0 ? `×${boostMultiplier} · ${formatTimer(boostRemainingSec)}` : 'Inactif'}
            </span>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-white/90 p-2.5">
            <div className="flex items-center justify-between text-[10px] font-bold text-[#4B5A70]">
              <span>Boost Global ×2 cumulable (+2 h / pub)</span>
              <span className="tabular-nums text-amber-800">{boostFillPct} % / 12 h</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-amber-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all"
                style={{ width: `${boostFillPct}%` }}
              />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isAdLoading || boostFull}
                onClick={() => {
                  void activateAdBoost();
                }}
                className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl border-b-[3px] border-amber-700 bg-amber-400 px-2 text-[11px] font-extrabold text-slate-950 active:translate-y-[2px] disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{boostFull ? 'Max 12 h' : '+2 h (×2 Pub)'}</span>
              </button>

              <button
                type="button"
                disabled={isAdLoading || adChestCdSec > 0}
                onClick={() => {
                  void recruitSpecialistWithAd();
                }}
                className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl border-b-[3px] border-emerald-700 bg-emerald-500 px-2 text-[11px] font-extrabold text-white active:translate-y-[2px] disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
              >
                {adChestCdSec > 0 ? (
                  <>
                    <Timer className="h-3.5 w-3.5" />
                    <span className="tabular-nums">{formatTimer(adChestCdSec)}</span>
                  </>
                ) : (
                  <>
                    <Gift className="h-3.5 w-3.5" />
                    <span>Coffre Rare+</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* 2. Sauts dans le Temps (Time Warps) */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 px-1">
            <Clock className="h-4 w-4 text-sky-600" />
            <h2 className="font-display text-sm font-extrabold text-[#162235]">
              Sauts dans le Temps
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* Saut quotidien gratuit via Pub */}
            <button
              type="button"
              disabled={!dailyWarpReady || isAdLoading}
              onClick={() => {
                void claimDailyAdWarp();
              }}
              className="flex flex-col items-start rounded-[20px] border-2 border-emerald-300 border-b-[4px] border-b-emerald-600 bg-emerald-50 p-2.5 text-left active:translate-y-[2px] disabled:opacity-60"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[9.5px] font-extrabold text-white">
                <Play className="h-2.5 w-2.5 fill-white" /> {dailyWarpReady ? 'Pub · 1/j' : 'Fait'}
              </span>
              <span className="font-display mt-1.5 text-sm font-extrabold text-[#162235]">
                +30 min
              </span>
              <span className="tabular-nums text-[10px] font-bold text-emerald-700">
                ≈ +{formatMoney(Math.max(400, Math.round(baseRate * TIME_WARP_AD_SEC)))}
              </span>
            </button>

            {TIME_WARPS.map((warp) => {
              const estCash = Math.max(500, Math.round(baseRate * warp.seconds));
              const canAfford = hubCoins >= warp.hubCost;
              return (
                <button
                  key={warp.id}
                  type="button"
                  disabled={!canAfford}
                  onClick={() => buyTimeWarp(warp.seconds, warp.hubCost)}
                  className="flex flex-col items-start rounded-[20px] border-2 border-sky-200 border-b-[4px] border-b-sky-500 bg-[#FFFDF7] p-2.5 text-left active:translate-y-[2px] disabled:opacity-55"
                >
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2 py-0.5 text-[9.5px] font-extrabold text-slate-950">
                    <Coins className="h-2.5 w-2.5" /> {warp.hubCost} Hub
                  </span>
                  <span className="font-display mt-1.5 text-sm font-extrabold text-[#162235]">
                    {warp.label}
                  </span>
                  <span className="tabular-nums text-[10px] font-bold text-sky-700">
                    ≈ +{formatMoney(estCash)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Jetons Multiplicateurs & Inventaire */}
        <section className="space-y-2">
          <div className="flex items-center gap-1.5 px-1">
            <Package className="h-4 w-4 text-violet-600" />
            <h2 className="font-display text-sm font-extrabold text-[#162235]">
              Jetons Multiplicateurs (Inventaire)
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {BOOSTER_TOKEN_LIST.map((token) => {
              const owned = boosterInventory[token.id] ?? 0;
              const canBuy = hubCoins >= token.hubCost;
              return (
                <div
                  key={token.id}
                  className="flex flex-col rounded-[20px] border-2 border-[#E6DFCF] border-b-[4px] border-b-[#DDD3BE] bg-[#FFFDF7] p-2.5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white"
                      style={{ backgroundColor: token.accentHex }}
                    >
                      <Zap className="h-2.5 w-2.5 fill-white" /> ×{token.multiplier}
                    </span>
                    <span className="tabular-nums rounded-full bg-[#EFE9DA] px-1.5 py-0.5 text-[9.5px] font-extrabold text-[#162235]">
                      Stock : {owned}
                    </span>
                  </div>
                  <p className="font-display mt-1.5 text-xs font-extrabold text-[#162235]">
                    {token.name} ({token.durationLabel})
                  </p>
                  <div className="mt-2 flex gap-1.5">
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => buyBoosterToken(token.id)}
                      className="flex min-h-[34px] flex-1 items-center justify-center gap-0.5 rounded-xl border-b-2 border-amber-700 bg-amber-400 px-1.5 text-[10px] font-extrabold text-slate-950 disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
                    >
                      <Coins className="h-3 w-3" /> {token.hubCost}
                    </button>
                    <button
                      type="button"
                      disabled={owned <= 0}
                      onClick={() => activateBoosterToken(token.id)}
                      className="min-h-[34px] flex-1 rounded-xl border-b-2 border-emerald-700 bg-emerald-500 px-1.5 text-[10px] font-extrabold text-white disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
                    >
                      Activer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Coffres de Spécialistes (Gacha transparent) */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5">
              <Crown className="h-4 w-4 text-amber-500" />
              <h2 className="font-display text-sm font-extrabold text-[#162235]">
                Coffres de Spécialistes
              </h2>
            </div>
            <span className="text-[9.5px] font-bold text-[#64748B]">Taux transparents</span>
          </div>

          <div className="space-y-2">
            {/* Standard ($) */}
            <div className="rounded-[20px] border-2 border-[#E6DFCF] bg-[#FFFDF7] p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Gift className="h-7 w-7 shrink-0 text-amber-500" />
                  <div>
                    <p className="font-display text-xs font-extrabold text-[#162235]">
                      Coffre Standard
                    </p>
                    <p className="text-[10px] text-[#5B687D]">Commun à Légendaire (×1,5–×20)</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={budget < cashChestCost}
                  onClick={() => recruitSpecialistWithCash()}
                  className="min-h-[38px] shrink-0 rounded-xl border-b-2 border-amber-700 bg-amber-400 px-3 text-[11px] font-extrabold text-slate-950 disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
                >
                  {formatMoney(cashChestCost)}
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {commonRates.map((r) => (
                  <span
                    key={r.rarity}
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${RARITY_META[r.rarity].badgeBg}`}
                  >
                    {r.label} {r.pct}%
                  </span>
                ))}
              </div>
            </div>

            {/* Coffre Or (Épique+) */}
            <div className="rounded-[20px] border-2 border-violet-300 bg-violet-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-7 w-7 shrink-0 text-violet-600" />
                  <div>
                    <p className="font-display text-xs font-extrabold text-[#162235]">
                      Coffre Or (Épique+)
                    </p>
                    <p className="text-[10px] text-violet-800">Minimum ×5 garanti !</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={hubCoins < HUB_EPIC_CHEST_COST}
                  onClick={() => recruitSpecialistWithHubCoins('epic')}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border-b-2 border-violet-700 bg-violet-500 px-3 text-[11px] font-extrabold text-white disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
                >
                  <Coins className="h-3 w-3" /> {HUB_EPIC_CHEST_COST}
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {epicRates.map((r) => (
                  <span
                    key={r.rarity}
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${RARITY_META[r.rarity].badgeBg}`}
                  >
                    {r.label} {r.pct}%
                  </span>
                ))}
              </div>
            </div>

            {/* Coffre Suprême */}
            <div className="rounded-[20px] border-2 border-amber-400 bg-gradient-to-br from-amber-50 to-orange-100 p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Crown className="h-7 w-7 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-display text-xs font-extrabold text-[#162235]">
                      Coffre Suprême
                    </p>
                    <p className="text-[10px] font-bold text-amber-900">
                      35 % de chance de Légendaire ×20 !
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={hubCoins < SUPREME_CHEST_HUB_COST}
                  onClick={() => recruitSpecialistWithHubCoins('supreme')}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border-b-2 border-amber-700 bg-gradient-to-b from-amber-300 to-amber-500 px-3 text-[11px] font-extrabold text-slate-950 disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
                >
                  <Coins className="h-3 w-3" /> {SUPREME_CHEST_HUB_COST}
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${RARITY_META.epic.badgeBg}`}>
                  Épique 65%
                </span>
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold ${RARITY_META.legendary.badgeBg}`}>
                  Légendaire 35%
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Récompenses quotidiennes 7 jours */}
        <section className="rounded-[22px] border-2 border-[#E6DFCF] bg-[#FFFDF7] p-3 shadow-sm">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-orange-500" />
            <h2 className="font-display text-sm font-extrabold text-[#162235]">
              Cadeaux quotidiens (7 jours)
            </h2>
          </div>

          <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
            {DAILY_REWARDS.map((r) => {
              const collected = r.day <= dailyStreakDay && !dailyReady;
              const isToday = r.day === nextDailyDay && dailyReady;
              return (
                <div
                  key={r.day}
                  className={`flex w-[58px] shrink-0 flex-col items-center rounded-2xl border-2 px-1 py-2 text-center ${
                    isToday
                      ? 'border-amber-400 bg-amber-50'
                      : collected
                        ? 'border-emerald-300 bg-emerald-50 opacity-75'
                        : 'border-[#EAE2D0] bg-[#F8F5EE]'
                  }`}
                >
                  <span className="text-[9px] font-extrabold text-[#64748B]">J{r.day}</span>
                  <Coins className="my-1 h-4 w-4 text-amber-500" />
                  <span className="tabular-nums text-[10px] font-extrabold text-[#162235]">
                    +{r.hubCoins}
                  </span>
                  {r.freeChest && (
                    <span className="mt-0.5 rounded bg-violet-100 px-1 text-[8px] font-extrabold text-violet-700">
                      +Coffre
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {dailyReady ? (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isAdLoading}
                onClick={() => {
                  void claimDailyReward(false);
                }}
                className="min-h-[42px] rounded-xl border border-[#DDD3BE] bg-[#F3EEE2] text-xs font-extrabold text-[#334155]"
              >
                Récupérer J{nextDailyDay}
              </button>
              <button
                type="button"
                disabled={isAdLoading}
                onClick={() => {
                  void claimDailyReward(true);
                }}
                className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl border-b-[3px] border-amber-700 bg-amber-400 text-xs font-extrabold text-slate-950 active:translate-y-[2px]"
              >
                <Play className="h-3.5 w-3.5 fill-slate-950" />
                ×2 avec Pub
              </button>
            </div>
          ) : (
            <p className="mt-1.5 text-center text-[10.5px] font-bold text-emerald-700">
              Cadeau du jour déjà récupéré — revenez demain !
            </p>
          )}
        </section>

        {/* 6. Jeux du Hub multi-jeux */}
        <section className="space-y-2 pb-1">
          <div className="flex items-center gap-1.5 px-1">
            <Gamepad2 className="h-4 w-4 text-sky-600" />
            <h2 className="font-display text-sm font-extrabold text-[#162235]">
              Jeux du Hub
            </h2>
          </div>
          {GAMES_LIST.map((game) => (
            <div
              key={game.id}
              className="flex items-center gap-3 rounded-[20px] border-2 border-[#E6DFCF] bg-[#FFFDF7] p-3"
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow"
                style={{ backgroundColor: game.accentHex }}
              >
                <Gamepad2 className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <p className="font-display truncate text-xs font-extrabold text-[#162235]">
                    {game.title}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${
                      game.implemented
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-pink-100 text-pink-800'
                    }`}
                  >
                    {game.badge ?? game.category}
                  </span>
                </div>
                <p className="truncate text-[10px] text-[#5B687D]">{game.subtitle}</p>
              </div>
              {game.id === 'terracity' ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('map')}
                  className="min-h-[36px] rounded-xl border-b-2 border-sky-700 bg-sky-500 px-3 text-[11px] font-extrabold text-white"
                >
                  Jouer
                </button>
              ) : (
                <span className="rounded-xl bg-[#EFE9DA] px-2.5 py-1.5 text-[10px] font-bold text-[#64748B]">
                  Bientôt
                </span>
              )}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
