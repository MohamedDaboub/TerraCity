import { CheckCircle2, Coins, Globe2, Lock, Sparkles, X } from 'lucide-react';
import { useWalletStore } from '@core/index';
import { isDevToolsEnabled } from '@core/index';
import { formatPopulation } from '../../engine/format';
import { getPopulation } from '../../engine/formulas';
import { MAPS_LIST } from '../../maps/mapsRegistry';
import { useCityStore } from '../../store/useCityStore';

export function MapsModal() {
  const open = useCityStore((s) => s.showMapsModal);
  const setOpen = useCityStore((s) => s.setShowMapsModal);
  const activeMapId = useCityStore((s) => s.activeMapId);
  const unlockedMapIds = useCityStore((s) => s.unlockedMapIds);
  const mapsState = useCityStore((s) => s.mapsState);
  const levels = useCityStore((s) => s.levels);
  const highestEraUnlocked = useCityStore((s) => s.highestEraUnlocked);
  const switchMap = useCityStore((s) => s.switchMap);
  const unlockMapWithHub = useCityStore((s) => s.unlockMapWithHub);
  const unlockMapDev = useCityStore((s) => s.unlockMapDev);
  const hubCoins = useWalletStore((s) => s.coins);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Monde et cartes régionales"
    >
      <div className="animate-slide-up flex max-h-[84vh] w-full max-w-[390px] flex-col overflow-hidden rounded-[28px] border-2 border-[#E6DFCF] bg-[#FFFDF7] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EAE2D0] px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white shadow">
              <Globe2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-[#162235]">
                Monde / Cartes
              </h2>
              <p className="text-[10.5px] font-medium text-[#5B687D]">
                Chaque région sauvegarde sa propre ville. Pièces Hub &amp; Spécialistes partagés !
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fermer"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFE9DA] text-[#334155]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="no-scrollbar space-y-2.5 overflow-y-auto p-3">
          {MAPS_LIST.map((map) => {
            const isActive = activeMapId === map.id;
            const eraOnValley =
              activeMapId === 'valley'
                ? highestEraUnlocked
                : mapsState.valley.highestEraUnlocked;
            const eraUnlocked =
              map.unlockEraRequired !== undefined && eraOnValley >= map.unlockEraRequired.eraId;
            const unlocked = unlockedMapIds.includes(map.id) || eraUnlocked;
            const snap = mapsState[map.id];
            const pop = isActive
              ? getPopulation(levels, map.id)
              : getPopulation(snap.levels, map.id);

            return (
              <div
                key={map.id}
                className={`overflow-hidden rounded-[22px] border-2 p-3 shadow-sm ${
                  isActive
                    ? 'border-emerald-400 bg-emerald-50/70'
                    : map.comingSoon
                      ? 'border-dashed border-[#D6CEBA] bg-[#F5F1E8] opacity-80'
                      : 'border-[#E6DFCF] bg-white'
                }`}
              >
                {/* Bandeau biome aperçu */}
                <div
                  className="mb-2 flex items-center justify-between rounded-xl px-2.5 py-2 text-white"
                  style={{
                    background: `linear-gradient(135deg, ${map.biome.grassBase} 0%, ${map.biome.waterShallow} 100%)`,
                  }}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-sm font-extrabold drop-shadow">
                        {map.name}
                      </h3>
                      {isActive && <CheckCircle2 className="h-4 w-4 text-emerald-200" />}
                    </div>
                    <p className="text-[10px] font-semibold text-white/90">{map.subtitle}</p>
                  </div>
                  <span className="rounded-full bg-black/30 px-2 py-0.5 text-[9.5px] font-extrabold backdrop-blur-sm">
                    {unlocked ? `${formatPopulation(pop)} hab.` : map.comingSoon ? 'Bientôt' : 'Verrouillée'}
                  </span>
                </div>

                <p className="text-[11px] leading-snug text-[#4B5A70]">{map.description}</p>

                <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-800">
                  <Sparkles className="h-3 w-3" />
                  <span>Bonus : {map.bonusLabel}</span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {map.comingSoon ? (
                    <span className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#EAE2D0] px-3 text-[11px] font-bold text-[#64748B]">
                      <Lock className="h-3.5 w-3.5" /> Disponible en Phase 2
                    </span>
                  ) : isActive ? (
                    <span className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-emerald-200 px-3 text-[11px] font-extrabold text-emerald-900">
                      Région active
                    </span>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() => switchMap(map.id)}
                      className="min-h-[38px] flex-1 rounded-xl border-b-[3px] border-sky-700 bg-sky-500 px-3 text-xs font-extrabold text-white active:translate-y-[1px]"
                    >
                      Voyager vers cette carte
                    </button>
                  ) : (
                    <>
                      {map.unlockHubCost && (
                        <button
                          type="button"
                          disabled={hubCoins < map.unlockHubCost}
                          onClick={() => {
                            if (unlockMapWithHub(map.id)) switchMap(map.id);
                          }}
                          className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl border-b-[3px] border-amber-700 bg-amber-400 px-3 text-[11px] font-extrabold text-slate-950 disabled:border-[#D4CCB8] disabled:bg-[#EAE2D0] disabled:text-[#6E7A8D]"
                        >
                          <Coins className="h-3.5 w-3.5" />
                          Débloquer ({map.unlockHubCost} Hub)
                        </button>
                      )}
                      {map.allowDevTestUnlock && isDevToolsEnabled() && (
                        <button
                          type="button"
                          onClick={() => {
                            unlockMapDev(map.id);
                            switchMap(map.id);
                          }}
                          className="min-h-[38px] rounded-xl border border-violet-300 bg-violet-50 px-2.5 text-[10.5px] font-extrabold text-violet-700"
                        >
                          Tester (Dev)
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
