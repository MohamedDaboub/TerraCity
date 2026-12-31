import { tr } from '@/i18n';
import { Worlds } from '../Worlds';
import { GameIcon } from '../components/BuildingThumbnail';
import { useEffect, useState } from 'react';
import { Coins, Play, Check } from 'lucide-react';
import { adManager, useWalletStore } from '@core/index';
import { BOOSTER_TOKEN_LIST, DAILY_REWARDS, TIME_WARPS } from '../../config/missions';
import { getCashRecruitCost, getDropRateBreakdown } from '../../config/specialists';
import { formatMoney, formatPopulation, formatTimer } from '../../engine/format';
import { getCityIncomeSummary, HUB_EPIC_CHEST_COST } from '../../engine/formulas';
import {
  AD_GLOBAL_BOOST_MAX_SEC,
  SUPREME_CHEST_HUB_COST,
  TIME_WARP_AD_SEC,
  useCityStore,
} from '../../store/useCityStore';

export function ShopHubPage() {
  const tabs = [tr("Bonus"), tr("Jetons"), tr("Coffres"), tr("Hub des jeux")] as const;
  const [tab, setTab] = useState<(typeof tabs)[number]>(tr("Bonus"));
  const [privacy, setPrivacy] = useState(adManager.getSnapshot().privacyRequired);
  useEffect(() => {
    return adManager.subscribe((snapshot) => setPrivacy(snapshot.privacyRequired));
  }, []);
  useCityStore((s) => Math.floor(s.totalPlayTimeSec));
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
  const adChestSeconds = useCityStore((s) => s.getAdChestCooldownSec());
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
  const adChestCdSec = adChestSeconds;
  const dailyWarpReady = useCityStore(
    (s) => !s.missions.blocked && lastDailyWarpDate !== new Date(s.missions.now).toISOString().slice(0, 10)
  );
  const boostFillPct = Math.min(100, Math.round((boostRemainingSec / AD_GLOBAL_BOOST_MAX_SEC) * 100));
  const boostFull = boostMultiplier > 2 || boostRemainingSec > AD_GLOBAL_BOOST_MAX_SEC - 7200;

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

  const chests = [
    {
      name: tr("Standard"),
      rates: commonRates,
      price: formatMoney(cashChestCost),
      disabled: budget < cashChestCost,
      open: () => recruitSpecialistWithCash(),
    },
    {
      name: tr("Rare+"),
      rates: getDropRateBreakdown('rare'),
      price: adChestCdSec > 0 ? formatTimer(adChestCdSec) : tr("Pub"),
      disabled: isAdLoading || adChestCdSec > 0,
      open: () => void recruitSpecialistWithAd(),
    },
    {
      name: tr("Épique"),
      rates: epicRates,
      price: HUB_EPIC_CHEST_COST + (' ' + tr("Hub")),
      disabled: hubCoins < HUB_EPIC_CHEST_COST,
      open: () => recruitSpecialistWithHubCoins('epic'),
    },
    {
      name: tr("Légendaire"),
      rates: [],
      price: SUPREME_CHEST_HUB_COST + (' ' + tr("Hub")),
      disabled: hubCoins < SUPREME_CHEST_HUB_COST,
      open: () => recruitSpecialistWithHubCoins('supreme'),
    },
  ];
  return (
    <div className="page">
      <div className="page-title">
        <h1>{tr("Boutique")}</h1>
        <span className="row">
          <Coins size={18} color="#b57612" />
          {formatPopulation(hubCoins)} {tr("Hub")}
        </span>
      </div>
      <div className="sections">
        {tabs.map((label) => (
          <button key={label} aria-pressed={tab === label} onClick={() => setTab(label)}>
            {label}
          </button>
        ))}
      </div>
      <div className="listing" key={tab}>
        {tab === tr("Bonus") && (
          <>
            <section className="feature">
              <div className="row">
                <GameIcon name="gift" />
                <div>
                  <h2>{tr("Cadeau du jour")}</h2>
                  <p>
                    {dailyReady
                      ? (tr("Jour n°") + ' ') +
                        nextDailyDay +
                        ' · ' +
                        DAILY_REWARDS[nextDailyDay - 1].hubCoins +
                        (' ' + tr("pièces du Hub")) +
                        (DAILY_REWARDS[nextDailyDay - 1].freeChest ? (' ' + tr("et un coffre")) : '')
                      : tr("Déjà récupéré. À demain !")}
                  </p>
                </div>
              </div>
              <div className="calendar">
                {DAILY_REWARDS.map((r) => {
                  const collected = r.day <= (dailyReady ? nextDailyDay - 1 : dailyStreakDay);
                  return (
                    <div key={r.day} className={dailyReady && r.day === nextDailyDay ? 'today' : ''}>
                      {tr("J")}{r.day}
                      <b>{collected ? <Check size={16} /> : '+' + r.hubCoins}</b>
                      {r.freeChest && <small>{tr("Coffre")}</small>}
                    </div>
                  );
                })}
              </div>
              {dailyReady && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    className="action gold"
                    disabled={isAdLoading}
                    onClick={() => void claimDailyReward(false)}
                  >
                    {tr("Récupérer")}
                  </button>
                  <button
                    className="action"
                    disabled={isAdLoading}
                    onClick={() => void claimDailyReward(true)}
                  >
                    <Play size={14} />
                    {tr("×2 avec pub")}
                  </button>
                </div>
              )}
            </section>
            <section className="panel">
              <div className="between">
                <div>
                  <h2>{tr("Revenus ×2")}</h2>
                  <p className="sub">{tr("+2 h par pub, jusqu’à 12 h")}</p>
                </div>
                <button
                  className="action"
                  disabled={isAdLoading || boostFull}
                  onClick={() => void activateAdBoost()}
                >
                  <Play size={14} />
                  {boostMultiplier > 2 ? tr("Jeton actif") : boostFull ? tr("Limite de 12 h") : tr("Pub · +2 h")}
                </button>
              </div>
              {boostRemainingSec > 0 && (
                <>
                  <div className="meter mt-3">
                    <i style={{ width: boostFillPct + '%' }} />
                  </div>
                  <p className="sub mt-1">
                    ×{boostMultiplier} · {formatTimer(boostRemainingSec)}
                  </p>
                </>
              )}
            </section>
            <h2 className="section-heading pt-2">{tr("Sauts dans le temps")}</h2>
            <section className="panel entries">
              <div className="between">
                <div>
                  <h3>{tr("+30 min")}</h3>
                  <span className="positive">
                    ≈ +{formatMoney(Math.max(400, Math.round(baseRate * TIME_WARP_AD_SEC)))}
                  </span>
                </div>
                <button
                  className="action"
                  disabled={!dailyWarpReady || isAdLoading}
                  onClick={() => void claimDailyAdWarp()}
                >
                  <Play size={14} />
                  {dailyWarpReady ? tr("Pub · 1/jour") : tr("Déjà reçu")}
                </button>
              </div>
              {TIME_WARPS.map((warp) => (
                <div key={warp.id} className="between">
                  <div>
                    <h3>{warp.label}</h3>
                    <span className="positive">
                      ≈ +{formatMoney(Math.max(500, Math.round(baseRate * warp.seconds)))}
                    </span>
                  </div>
                  <button
                    className="action gold min-w-[98px]"
                    disabled={hubCoins < warp.hubCost}
                    onClick={() => buyTimeWarp(warp.seconds, warp.hubCost)}
                  >
                    <Coins size={16} />
                    {warp.hubCost} {tr("Hub")}
                  </button>
                </div>
              ))}
            </section>
          </>
        )}
        {tab === tr("Jetons") && (
          <>
            <section className="feature row">
              <GameIcon name="boost" />
              <div>
                <h2>{tr("Multiplicateurs")}</h2>
                <p>{tr("Utilisez vos jetons quand vous voulez. Seuls les bonus de même valeur se cumulent.")}</p>
              </div>
            </section>
            {BOOSTER_TOKEN_LIST.map((token) => {
              const owned = boosterInventory[token.id] ?? 0;
              return (
                <article className="panel between" key={token.id}>
                  <div>
                    <h2>{token.name}</h2>
                    <p className="sub mt-1">
                      {token.durationLabel} {tr("· Stock")} {owned}
                    </p>
                  </div>
                  <div className="row">
                    <button
                      className="action gold"
                      aria-label={(tr("Acheter") + ' ') + token.name + ' · ' + token.hubCost + (' ' + tr("Hub"))}
                      disabled={hubCoins < token.hubCost}
                      onClick={() => buyBoosterToken(token.id)}
                    >
                      <Coins size={15} />
                      {token.hubCost}
                    </button>
                    <button
                      className="action"
                      disabled={
                        owned <= 0 ||
                        isAdLoading ||
                        boostRemainingSec + token.durationSec > AD_GLOBAL_BOOST_MAX_SEC ||
                        (boostRemainingSec > 0 && boostMultiplier !== token.multiplier)
                      }
                      onClick={() => activateBoosterToken(token.id)}
                    >
                      {tr("Activer")}
                    </button>
                  </div>
                </article>
              );
            })}
          </>
        )}
        {tab === tr("Coffres") && (
          <>
            <section className="feature row">
              <GameIcon name="chest" />
              <div>
                <h2>{tr("Spécialistes")}</h2>
                <p>{tr("Chaque coffre contient une recrue. Les doublons augmentent son rang.")}</p>
              </div>
            </section>
            {chests.map((chest) => (
              <article className="panel between" key={chest.name}>
                <div>
                  <h2>{chest.name}</h2>
                  <p className="sub mt-1">
                    {chest.rates.length
                      ? chest.rates.map((r) => r.label + ' ' + r.pct + ' %').join(' · ')
                      : tr("Spécialiste légendaire garanti")}
                  </p>
                </div>
                <button className="action gold min-w-[90px]" disabled={chest.disabled} onClick={chest.open}>
                  {chest.price === tr("Pub") && <Play size={15} />}
                  {chest.price}
                </button>
              </article>
            ))}
          </>
        )}
        {tab === tr("Hub des jeux") && <Worlds play={() => setActiveTab('map')} />}
        {privacy && (
          <button className="positive w-full min-h-[44px]" onClick={() => void adManager.privacyOptions()}>
            {tr("Confidentialité des annonces")}
          </button>
        )}
      </div>
    </div>
  );
}
