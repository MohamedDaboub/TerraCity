import { tr } from '@/i18n';
import { adManager } from '@core/index';
import { GameIcon, BuildingThumbnail } from '../components/BuildingThumbnail';
import { CheckCircle2, Coins, Lock, X } from 'lucide-react';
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

  function travel(mapId: typeof activeMapId) {
    if (switchMap(mapId) && !useCityStore.getState().isVip) void adManager.showInterstitial('region');
  }
  if (!open) return null;

  return (
    <div className="dialog-cover" role="dialog" aria-modal="true" aria-label={tr("Régions")}>
      <section className="drawer animate-slide-up">
        <div className="drawer-head">
          <GameIcon name="world" />
          <div className="flex-1">
            <h2>{tr("Régions")}</h2>
            <p>{tr("Chaque région a sa propre ville. Les pièces et les spécialistes sont partagés.")}</p>
          </div>
          <button className="close-sheet" onClick={() => setOpen(false)} aria-label={tr("Fermer")}>
            <X size={21} />
          </button>
        </div>
        <div className="listing">
          {MAPS_LIST.map((map) => {
            const isActive = activeMapId === map.id;
            const eraOnValley =
              activeMapId === 'valley' ? highestEraUnlocked : mapsState.valley.highestEraUnlocked;
            const eraUnlocked =
              map.unlockEraRequired !== undefined && eraOnValley >= map.unlockEraRequired.eraId;
            const unlocked = unlockedMapIds.includes(map.id) || eraUnlocked;
            const snap = mapsState[map.id];
            const pop = isActive ? getPopulation(levels, map.id) : getPopulation(snap.levels, map.id);

            return (
              <div key={map.id} className="panel">
                <div className="row">
                  <BuildingThumbnail
                    id={map.id === 'valley' ? 'residential' : map.id === 'bay' ? 'port' : 'defense'}
                  />
                  <div>
                    <h3>{map.name}</h3>
                    <p className="sub">{map.subtitle}</p>
                    <p className="positive">
                      {unlocked
                        ? formatPopulation(pop) + ' hab.'
                        : map.comingSoon
                          ? tr("Bientôt")
                          : map.unlockEraRequired
                            ? (tr("Dès l’ère") + ' ') + map.unlockEraRequired.eraId
                            : tr("Verrouillée")}
                    </p>
                  </div>
                </div>
                <p className="sub my-2">{map.description}</p>
                <strong>{map.bonusLabel}</strong>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {map.comingSoon ? (
                    <span className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#EAE2D0] px-3 text-[11px] font-bold text-[#64748B]">
                      <Lock className="h-3.5 w-3.5" /> {tr("Prochainement")}
                    </span>
                  ) : isActive ? (
                    <span className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-emerald-200 px-3 text-[11px] font-extrabold text-emerald-900">
                      <CheckCircle2 size={16} /> {tr("Région active")}
                    </span>
                  ) : unlocked ? (
                    <button type="button" onClick={() => travel(map.id)} className="action flex-1">
                      {tr("Rejoindre cette région")}
                    </button>
                  ) : (
                    <>
                      {map.unlockHubCost && (
                        <button
                          type="button"
                          disabled={hubCoins < map.unlockHubCost}
                          onClick={() => {
                            if (unlockMapWithHub(map.id)) travel(map.id);
                          }}
                          className="action gold flex-1"
                        >
                          <Coins className="h-3.5 w-3.5" />
                          {tr("Débloquer (")}{map.unlockHubCost} {tr("Hub)")}
                        </button>
                      )}
                      {!import.meta.env.PROD && map.allowDevTestUnlock && isDevToolsEnabled() && (
                        <button
                          type="button"
                          onClick={() => {
                            unlockMapDev(map.id);
                            travel(map.id);
                          }}
                          className="min-h-[38px] rounded-xl border border-violet-300 bg-violet-50 px-2.5 text-[10.5px] font-extrabold text-violet-700"
                        >
                          {tr("Tester (Dev)")}
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
