import { useEffect } from 'react';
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
import { TopHud } from './TopHud';
import { VipOfferButton } from './VipOfferButton';

const TICK_INTERVAL_MS = 200;

/**
 * Orchestrateur multi-pages de TerraCity Idle (Vrai Tycoon Mobile 5 onglets).
 * - Page 1 (`map`) : carte 3D Stylized Lush plein écran (~85% hauteur) + HUD léger + fiche rapide au clic.
 * - Page 2 (`buildings`) : gestion complète des 9 infrastructures.
 * - Page 3 (`team`) : Managers (auto-collecte) & Spécialistes (×1,5..×20).
 * - Page 4 (`research`) : 4 Ères & Arbre technologique en PR.
 * - Page 5 (`shop`) : Boutique, Boosts ×2/×5, Récompenses quotidiennes & Hub multi-jeux.
 */
export function TerraCityGame() {
  const hydrate = useCityStore((s) => s.hydrate);
  const tick = useCityStore((s) => s.tick);
  const persistNow = useCityStore((s) => s.persistNow);
  const activeTab = useCityStore((s) => s.activeTab);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const integrityWarning = useCityStore((s) => s.integrityWarning);
  const dismissIntegrityWarning = useCityStore((s) => s.dismissIntegrityWarning);

  useEffect(() => {
    hydrate();
    let lastTs = performance.now();

    const intervalId = window.setInterval(() => {
      const now = performance.now();
      const dtSec = Math.min(5, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      tick(dtSec);
    }, TICK_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        persistNow();
      } else {
        lastTs = performance.now();
      }
    };

    const handleBeforeUnload = () => persistNow();

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      persistNow();
    };
  }, [hydrate, tick, persistNow]);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#3887D9] via-[#7DC4F2] to-[#DDF2FA] select-none">
      {/* Zone principale : Carte 3D plein écran OU page dédiée */}
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {activeTab === 'map' && (
          <div className="absolute inset-0 z-0">
            <TerraCityScene />
          </div>
        )}

        {/* HUD supérieur léger partagé sur toutes les pages */}
        <TopHud />

        {/* Bannière discrète d'intégrité anti-triche */}
        {integrityWarning && (
          <div className="pointer-events-auto relative z-30 mx-2.5 mt-1.5 flex items-center gap-2 rounded-2xl border border-amber-400 bg-amber-50 px-3 py-1.5 text-[10.5px] font-bold text-amber-950 shadow-sm">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
            <span className="min-w-0 flex-1 leading-snug">{integrityWarning}</span>
            <button
              type="button"
              onClick={dismissIntegrityWarning}
              aria-label="Fermer l’avertissement"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-200/70 text-amber-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {activeTab === 'map' ? (
          <div className="pointer-events-none relative flex-1">
            <EventToast />
            <MapSideButtons />
            {!selectedBuildingId && <VipOfferButton />}
            {!selectedBuildingId && (
              <div className="pointer-events-none absolute bottom-2 left-3 z-10">
                <span className="inline-flex items-center rounded-full border border-white/75 bg-[#FFFDF7]/90 px-3 py-1 text-[10px] font-bold text-[#334155] shadow-sm">
                  Touchez une pièce ou un bâtiment
                </span>
              </div>
            )}
            <BuildingQuickCard />
          </div>
        ) : (
          <div className="relative z-10 mt-1.5 min-h-0 flex-1 overflow-hidden rounded-t-[26px] border-t-2 border-[#E6DFCF] shadow-[0_-8px_24px_-10px_rgba(15,23,42,0.2)]">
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
      <EraUpModal />
      <OfflineModal />
      <ChestRevealModal />
      <MissionsModal />
      <MapsModal />
    </div>
  );
}
