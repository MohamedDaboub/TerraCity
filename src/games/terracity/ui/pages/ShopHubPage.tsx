import { Calendar, Coins, Gamepad2, Gift, Play, Sparkles, Zap } from 'lucide-react';
import { GAMES_LIST, useWalletStore } from '@core/index';
import { DAILY_REWARDS } from '../../config/missions';
import { getCashRecruitCost } from '../../config/specialists';
import { formatMoney, formatPopulation } from '../../engine/format';
import { HUB_EPIC_CHEST_COST, HUB_X5_BOOST_COST } from '../../engine/formulas';
import { useCityStore } from '../../store/useCityStore';

export function ShopHubPage() {
  const hubCoins = useWalletStore((s) => s.coins);
  const budget = useCityStore((s) => s.budget);
  const totalPulls = useCityStore((s) => s.totalPulls);
  const dailyStreakDay = useCityStore((s) => s.dailyStreakDay);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const canClaimDaily = useCityStore((s) => s.canClaimDaily);
  const claimDailyReward = useCityStore((s) => s.claimDailyReward);
  const activateAdBoost = useCityStore((s) => s.activateAdBoost);
  const buyBoosterToken = useCityStore((s) => s.buyBoosterToken);
  const activateBoosterToken = useCityStore((s) => s.activateBoosterToken);
  const recruitSpecialistWithCash = useCityStore((s) => s.recruitSpecialistWithCash);
  const recruitSpecialistWithAd = useCityStore((s) => s.recruitSpecialistWithAd);
  const recruitSpecialistWithHubCoins = useCityStore((s) => s.recruitSpecialistWithHubCoins);
  const setActiveTab = useCityStore((s) => s.setActiveTab);

  const dailyReady = canClaimDaily();
  const nextDailyDay = (dailyStreakDay % DAILY_REWARDS.length) + 1;
  const cashChestCost = getCashRecruitCost(totalPulls);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#FFF3E0] to-[#F7F1E3]">
      <div className="shrink-0 px-3 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-lg font-extrabold text-[#162235]">
              Boutique &amp; Hub
            </h1>
            <p className="text-[11px] font-semibold text-[#5B687D]">
              Monnaie partagée entre TerraCity Idle et les futurs jeux.
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-2xl border-b-2 border-amber-700 bg-amber-400 px-3 py-1.5 text-slate-950 shadow">
            <Coins className="h-4 w-4" />
            <span className="tabular-nums text-xs font-extrabold">{formatPopulation(hubCoins)}</span>
          </div>
        </div>
      </div>

      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-3 pb-3 pt-2.5">
        {/* Récompenses quotidiennes 7 jours */}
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

        {/* Boosts temporaires */}
        <section className="space-y-2">
          <h2 className="font-display px-1 text-sm font-extrabold text-[#162235]">
            Boosts Temporaires
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isAdLoading}
              onClick={() => {
                void activateAdBoost();
              }}
              className="flex flex-col items-start rounded-[22px] border-2 border-amber-300 border-b-[4px] border-b-amber-500 bg-gradient-to-br from-amber-50 to-amber-100 p-3 text-left active:translate-y-[2px]"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                <Play className="h-2.5 w-2.5 fill-slate-950" /> Pub 2 min
              </span>
              <span className="font-display mt-2 text-lg font-extrabold text-[#162235]">
                Boost ×2
              </span>
              <span className="text-[10px] font-semibold text-[#5B687D]">
                Double tous vos cycles
              </span>
            </button>

            <button
              type="button"
              disabled={hubCoins < HUB_X5_BOOST_COST}
              onClick={() => {
                if (buyBoosterToken('x5_30m')) activateBoosterToken('x5_30m');
              }}
              className="flex flex-col items-start rounded-[22px] border-2 border-violet-300 border-b-[4px] border-b-violet-600 bg-gradient-to-br from-violet-50 to-fuchsia-100 p-3 text-left active:translate-y-[2px] disabled:opacity-55"
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                <Coins className="h-2.5 w-2.5" /> {HUB_X5_BOOST_COST} Hub
              </span>
              <span className="font-display mt-2 inline-flex items-center gap-1 text-lg font-extrabold text-[#162235]">
                <Zap className="h-4 w-4 fill-violet-500 text-violet-600" /> ×5
              </span>
              <span className="text-[10px] font-semibold text-[#5B687D]">
                Méga-boost 3 minutes
              </span>
            </button>
          </div>
        </section>

        {/* Coffres Spécialistes */}
        <section className="space-y-2">
          <h2 className="font-display px-1 text-sm font-extrabold text-[#162235]">
            Coffres de Spécialistes
          </h2>
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-[20px] border-2 border-[#E6DFCF] bg-[#FFFDF7] p-3">
              <div className="flex items-center gap-2.5">
                <Gift className="h-7 w-7 text-amber-500" />
                <div>
                  <p className="font-display text-xs font-extrabold text-[#162235]">
                    Recrutement Standard
                  </p>
                  <p className="text-[10px] text-[#5B687D]">Commun à Légendaire (×1,5–×20)</p>
                </div>
              </div>
              <button
                type="button"
                disabled={budget < cashChestCost}
                onClick={() => recruitSpecialistWithCash()}
                className="min-h-[38px] rounded-xl border-b-2 border-amber-700 bg-amber-400 px-3 text-[11px] font-extrabold text-slate-950 disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
              >
                {formatMoney(cashChestCost)}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-[20px] border-2 border-emerald-200 bg-emerald-50/80 p-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-7 w-7 text-emerald-600" />
                <div>
                  <p className="font-display text-xs font-extrabold text-[#162235]">
                    Coffre Sponsorisé (Rare+)
                  </p>
                  <p className="text-[10px] text-emerald-800">Gratuit via vidéo récompensée</p>
                </div>
              </div>
              <button
                type="button"
                disabled={isAdLoading}
                onClick={() => {
                  void recruitSpecialistWithAd();
                }}
                className="flex min-h-[38px] items-center gap-1 rounded-xl border-b-2 border-emerald-700 bg-emerald-500 px-3 text-[11px] font-extrabold text-white"
              >
                <Play className="h-3 w-3 fill-white" /> Pub
              </button>
            </div>

            <div className="flex items-center justify-between rounded-[20px] border-2 border-violet-300 bg-violet-50 p-3">
              <div className="flex items-center gap-2.5">
                <Gift className="h-7 w-7 text-violet-600" />
                <div>
                  <p className="font-display text-xs font-extrabold text-[#162235]">
                    Coffre Épique (Épique/Légendaire)
                  </p>
                  <p className="text-[10px] text-violet-800">Minimum ×5 garanti !</p>
                </div>
              </div>
              <button
                type="button"
                disabled={hubCoins < HUB_EPIC_CHEST_COST}
                onClick={() => recruitSpecialistWithHubCoins()}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border-b-2 border-violet-700 bg-violet-500 px-3 text-[11px] font-extrabold text-white disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
              >
                <Coins className="h-3 w-3" /> {HUB_EPIC_CHEST_COST}
              </button>
            </div>
          </div>
        </section>

        {/* Catalogue du Hub multi-jeux */}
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
