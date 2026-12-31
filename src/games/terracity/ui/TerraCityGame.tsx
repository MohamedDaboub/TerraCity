import { tr } from '@/i18n';
import './menus.css';
import './home.css';
import { Home } from './Home';
import { Tutorial } from './Tutorial';
import { Plus, Minus, LocateFixed, MapPinned } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { TerraCityScene } from '../scene';
import { useCityStore } from '../store/useCityStore';
import { BottomNavBar } from './BottomNavBar';
import { BuildingQuickCard } from './BuildingQuickCard';
import { EraUpModal } from './EraUpModal';
import { EventToast } from './EventToast';
import { FloatingTexts } from './FloatingTexts';
import { MapSideButtons } from './MapSideButtons';
import { ChestRevealModal } from './modals/ChestRevealModal';
import { MapsModal } from './modals/MapsModal';
import { MissionsModal } from './modals/MissionsModal';
import { OfflineModal } from './OfflineModal';
import { BuildingsPage } from './pages/BuildingsPage';
import { ResearchPage } from './pages/ResearchPage';
import { ShopHubPage } from './pages/ShopHubPage';
import { TeamPage } from './pages/TeamPage';
import { Profile } from './Profile';
import { TopHud } from './TopHud';
import { VipOfferButton } from './VipOfferButton';

const TICK_INTERVAL_MS = 200;

export function TerraCityGame() {
  const [home, setHome] = useState(true);
  const [profile,setProfile] = useState(false);
  const [tutorial, setTutorial] = useState(false);
  function play(guide = false) {
    const game = useCityStore.getState();
    game.setActiveTab('map');
    game.selectBuilding(null);
    setTutorial(guide || !game.hasCompletedTutorial);
    setHome(false);
  }
  const hydrate = useCityStore((s) => s.hydrate);
  const tick = useCityStore((s) => s.tick);
  const persistNow = useCityStore((s) => s.persistNow);
  const activeTab = useCityStore((s) => s.activeTab);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const integrityWarning = useCityStore((s) => s.integrityWarning);
  const dismissIntegrityWarning = useCityStore((s) => s.dismissIntegrityWarning);

  useEffect(() => {
    hydrate();
    document.documentElement.classList.toggle('still', localStorage.getItem('tc_motion') === 'off');
    if (home) {
      useCityStore.getState().pause();
      return;
    }

    let lastTs = performance.now();

    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const dtSec = Math.min(5, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      tick(dtSec);
    }, TICK_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        useCityStore.getState().pause();
      } else {
        useCityStore.getState().resume();
        lastTs = performance.now();
      }
    };

    handleVisibility();
    const handleBeforeUnload = () => persistNow();

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      persistNow();
    };
  }, [hydrate, tick, persistNow, home]);

  if (home)
    return (
      <div className="relative h-full city">
        <Home play={play} />
      </div>
    );
  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden city select-none ${tutorial ? 'guiding' : ''}`}
    >
      {/* Zone principale : Carte 3D plein écran OU page dédiée */}
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {activeTab === 'map' && (
          <div className="absolute inset-0 z-0">
            <TerraCityScene />
          </div>
        )}

        {/* HUD supérieur léger partagé sur toutes les pages */}
        <TopHud profile={() => setProfile(true)} />

        {/* Bannière discrète d'intégrité anti-triche */}
        {integrityWarning && (
          <div className="pointer-events-auto relative z-30 mx-2.5 mt-1.5 flex items-center gap-2 rounded-2xl border border-amber-400 bg-amber-50 px-3 py-1.5 text-[10.5px] font-bold text-amber-950 shadow-sm">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
            <span className="min-w-0 flex-1 leading-snug">{integrityWarning}</span>
            <button
              type="button"
              onClick={dismissIntegrityWarning}
              aria-label={tr("Fermer l’avertissement")}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-200/70 text-amber-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {activeTab === 'map' ? (
          <div className="pointer-events-none relative flex-1">
            <div className="zoom-tools">
              {['in', 'out'].map((direction) => (
                <button
                  key={direction}
                  aria-label={direction === 'in' ? tr("Zoom avant") : tr("Zoom arrière")}
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent('city-zoom', { detail: direction === 'in' ? 0.78 : 1.28 })
                    )
                  }
                >
                  {direction === 'in' ? <Plus /> : <Minus />}
                </button>
              ))}
              <button aria-label={tr("Recentrer la carte")} onClick={() => window.dispatchEvent(new CustomEvent('city-zoom', { detail: 0 }))}>
                <LocateFixed />
              </button>
              {!selectedBuildingId&&<button aria-label={tr("Nouvelle rive")} title={tr("Nouvelle rive")} onClick={()=>window.dispatchEvent(new CustomEvent('city-zoom',{detail:'south'}))}><MapPinned/></button>}
            </div>
            {!tutorial && <EventToast />}
            {(tutorial || !selectedBuildingId) && <MapSideButtons />}
            {!tutorial && !selectedBuildingId && <VipOfferButton />}
            {!tutorial && <BuildingQuickCard key={selectedBuildingId} />}
          </div>
        ) : (
          <div className="relative z-10 min-h-0 flex-1 overflow-hidden">
            {activeTab === 'buildings' && <BuildingsPage />}
            {activeTab === 'team' && <TeamPage />}
            {activeTab === 'research' && <ResearchPage />}
            {activeTab === 'shop' && <ShopHubPage />}
          </div>
        )}
      </div>

      {/* Barre de navigation fixe 5 onglets */}
      <BottomNavBar />

      {/* Textes flottants (+X $, +PR) */}
      <FloatingTexts />

      {/* Modaux */}
      {tutorial ? (
        <Tutorial close={() => setTutorial(false)} />
      ) : (
        <>
          {profile && <Profile close={()=>setProfile(false)} home={()=>{setProfile(false);setHome(true)}}/>}
          <EraUpModal />
          <OfflineModal />
          <ChestRevealModal />
          <MissionsModal />
          <MapsModal />
        </>
      )}
    </div>
  );
}
