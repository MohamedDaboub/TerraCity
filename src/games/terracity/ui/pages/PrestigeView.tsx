import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Play,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  calculateClaimableShares,
  PRESTIGE_UNLOCK_RUN_EARNED,
  PRESTIGE_UPGRADES,
} from '../../config/prestige';
import { formatMoney, formatMultiplier, formatPopulation } from '../../engine/format';
import { useCityStore } from '../../store/useCityStore';

export function PrestigeView() {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const runEarned = useCityStore((s) => s.runEarned);
  const totalShares = useCityStore((s) => s.totalShares);
  const prestigeCount = useCityStore((s) => s.prestigeCount);
  const unlockedPrestigePerks = useCityStore((s) => s.unlockedPrestigePerks);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const getAvailableShares = useCityStore((s) => s.getAvailableShares);
  const getActivePrestigeMult = useCityStore((s) => s.getActivePrestigeMult);
  const performPrestige = useCityStore((s) => s.performPrestige);
  const buyPrestigePerk = useCityStore((s) => s.buyPrestigePerk);

  const availableShares = getAvailableShares();
  const prestigeMult = getActivePrestigeMult();
  const perSharePct = unlockedPrestigePerks.includes('share_boost_12') ? 12 : 10;
  const claimableShares = calculateClaimableShares(runEarned);
  const claimableWithAd = claimableShares > 0 ? Math.max(claimableShares, Math.round(claimableShares * 1.25)) : 0;
  const unlockPct = Math.min(100, Math.round((runEarned / PRESTIGE_UNLOCK_RUN_EARNED) * 100));
  const canPrestige = claimableShares > 0;
  const keepStarterManagers = unlockedPrestigePerks.includes('keep_starter_managers');

  return (
    <div className="space-y-3">
      {/* Carte Bourse / Actions d'État */}
      <section className="rounded-[24px] border-2 border-amber-300 bg-gradient-to-br from-[#FFFDF7] via-[#FFF6DE] to-[#FDEFC7] p-3.5 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-2 py-0.5 text-[9.5px] font-extrabold text-slate-950">
              <TrendingUp className="h-3 w-3" /> Cotation en Bourse
            </span>
            <h2 className="font-display mt-1.5 text-base font-extrabold text-[#162235]">
              Actions d’État
            </h2>
            <p className="text-[10.5px] font-semibold text-[#5B687D]">
              +{perSharePct} % de revenus permanents par Action • Prestige #{prestigeCount}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-amber-400 bg-white px-3 py-1.5 text-center shadow-sm">
            <p className="text-[9px] font-extrabold uppercase tracking-wide text-amber-700">
              Bonus actif
            </p>
            <p className="font-display tabular-nums text-lg font-extrabold leading-tight text-[#162235]">
              {formatMultiplier(prestigeMult)}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-2xl border border-amber-200 bg-white/90 px-3 py-2">
            <p className="text-[9.5px] font-bold text-[#64748B]">Actions détenues</p>
            <p className="font-display tabular-nums text-base font-extrabold text-[#162235]">
              {formatPopulation(totalShares)}
            </p>
            <p className="text-[9.5px] font-bold text-amber-700">
              +{totalShares * perSharePct} % permanent
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-white/90 px-3 py-2">
            <p className="text-[9.5px] font-bold text-[#64748B]">Disponibles (Boutique)</p>
            <p className="font-display tabular-nums text-base font-extrabold text-emerald-700">
              {formatPopulation(availableShares)}
            </p>
            <p className="text-[9.5px] font-bold text-[#64748B]">Dépensables sans perdre le bonus</p>
          </div>
        </div>

        {/* Progression vers 1 M $ / gain instantané */}
        <div className="mt-3 rounded-2xl border border-[#E6DFCF] bg-white/95 p-3">
          <div className="flex items-center justify-between text-[10.5px] font-extrabold text-[#162235]">
            <span>Revenus cumulés (partie)</span>
            <span className="tabular-nums text-sky-700">
              {formatMoney(runEarned)} / {formatMoney(PRESTIGE_UNLOCK_RUN_EARNED)}
            </span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EAE2D0]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${unlockPct}%` }}
            />
          </div>

          {canPrestige ? (
            <div className="mt-2.5 flex items-center justify-between rounded-xl bg-emerald-50 px-2.5 py-2">
              <span className="text-[11px] font-bold text-emerald-900">
                Prêt pour une entrée en Bourse !
              </span>
              <span className="font-display tabular-nums rounded-lg bg-emerald-500 px-2 py-0.5 text-xs font-extrabold text-white">
                +{claimableShares} Actions
              </span>
            </div>
          ) : (
            <p className="mt-2 text-[10px] font-semibold text-[#5B687D]">
              Atteignez <strong>1,00 M $</strong> cumulés sur cette partie pour émettre vos premières Actions d’État.
            </p>
          )}
        </div>

        {/* Bouton déclencheur ou confirmation */}
        {canPrestige && !confirmOpen && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-b-[4px] border-amber-700 bg-gradient-to-b from-amber-300 to-amber-500 px-4 text-sm font-extrabold text-slate-950 shadow active:translate-y-[2px] active:border-b-0"
          >
            <RefreshCcw className="h-4 w-4" />
            <span>Entrer en Bourse (+{claimableShares} Actions)</span>
          </button>
        )}

        {canPrestige && confirmOpen && (
          <div className="mt-3 space-y-2 rounded-2xl border-2 border-amber-400 bg-white p-3 shadow-md">
            <div className="flex items-start gap-2 text-[10.5px] font-bold text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Confirmez la réinitialisation de votre ville pour encaisser vos Actions d’État permanentes.
              </span>
            </div>
            <button
              type="button"
              disabled={isAdLoading}
              onClick={() => {
                void performPrestige(true).then(() => setConfirmOpen(false));
              }}
              className="flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-xl border-b-[3px] border-emerald-700 bg-emerald-500 px-3 text-xs font-extrabold text-white active:translate-y-[2px] disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5 fill-white" />
              <span>Réinitialiser avec Pub (+{claimableWithAd} Actions, +25 % !)</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isAdLoading}
                onClick={() => {
                  void performPrestige(false).then(() => setConfirmOpen(false));
                }}
                className="min-h-[40px] rounded-xl border-b-2 border-amber-700 bg-amber-400 px-2 text-[11px] font-extrabold text-slate-950 active:translate-y-[1px]"
              >
                Réinitialiser (+{claimableShares})
              </button>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="min-h-[40px] rounded-xl border border-[#DFD6C2] bg-[#F3EEE2] px-2 text-[11px] font-extrabold text-[#334155]"
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Ce qui est réinitialisé vs conservé */}
      <section className="grid grid-cols-2 gap-2">
        <div className="rounded-[20px] border-2 border-rose-200 bg-rose-50/80 p-2.5">
          <h3 className="font-display text-[11px] font-extrabold text-rose-800">
            Réinitialisé
          </h3>
          <ul className="mt-1.5 space-y-1 text-[10px] font-semibold text-rose-900/90">
            <li>• Budget &amp; revenus run</li>
            <li>• Niveaux des 12 bâtiments</li>
            <li>• Population &amp; Ère</li>
            <li>
              • Managers en ${keepStarterManagers ? ' (sauf 3 premiers)' : ''}
            </li>
          </ul>
        </div>
        <div className="rounded-[20px] border-2 border-emerald-200 bg-emerald-50/80 p-2.5">
          <h3 className="font-display flex items-center gap-1 text-[11px] font-extrabold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" /> Conservé à vie
          </h3>
          <ul className="mt-1.5 space-y-1 text-[10px] font-semibold text-emerald-900/90">
            <li>• Actions d’État (+{perSharePct} %)</li>
            <li>• Spécialistes (×1,5–×20)</li>
            <li>• Pièces communes Hub</li>
            <li>• Techs, Perks &amp; Maps</li>
          </ul>
        </div>
      </section>

      {/* Boutique de Prestige */}
      <section className="space-y-2 pb-1">
        <div className="flex items-center justify-between px-1">
          <h2 className="font-display text-sm font-extrabold text-[#162235]">
            Boutique de Prestige
          </h2>
          <span className="tabular-nums rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
            {availableShares} dispo.
          </span>
        </div>

        {PRESTIGE_UPGRADES.map((perk) => {
          const owned = unlockedPrestigePerks.includes(perk.id);
          const canBuy = !owned && availableShares >= perk.costShares;

          return (
            <div
              key={perk.id}
              className={`flex items-center gap-2.5 rounded-[22px] border-2 p-3 shadow-sm ${
                owned
                  ? 'border-emerald-300 bg-emerald-50/85'
                  : 'border-[#E6DFCF] border-b-[4px] border-b-[#DDD3BE] bg-[#FFFDF7]'
              }`}
            >
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow"
                style={{ backgroundColor: owned ? '#10B981' : perk.accentHex }}
              >
                {owned ? <CheckCircle2 className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <h3 className="font-display text-xs font-extrabold leading-tight text-[#162235]">
                    {perk.name}
                  </h3>
                  <span className="shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-800">
                    {perk.effectLabel}
                  </span>
                </div>
                <p className="mt-0.5 text-[10px] leading-snug text-[#5B687D]">
                  {perk.description}
                </p>
              </div>
              {owned ? (
                <span className="shrink-0 rounded-xl bg-emerald-200 px-2.5 py-1.5 text-[10px] font-extrabold text-emerald-900">
                  Acquis
                </span>
              ) : (
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => buyPrestigePerk(perk.id)}
                  className={`flex min-h-[42px] shrink-0 items-center gap-1 rounded-xl border-b-[3px] px-2.5 text-[10.5px] font-extrabold transition active:translate-y-[2px] active:border-b-0 ${
                    canBuy
                      ? 'border-amber-700 bg-amber-400 text-slate-950'
                      : 'border-[#D4CCB8] bg-[#EAE2D0] text-[#6E7A8D]'
                  }`}
                >
                  <Coins className="h-3 w-3" />
                  <span>{perk.costShares} Act.</span>
                </button>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
