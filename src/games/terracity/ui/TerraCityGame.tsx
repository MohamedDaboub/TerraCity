import { useEffect, useState } from 'react';
import { TerraCityScene } from '../scene';
import { useCityStore } from '../store/useCityStore';
import { BoostButton } from './BoostButton';
import { BottomPanel } from './BottomPanel';
import { EraUpModal } from './EraUpModal';
import { EventToast } from './EventToast';
import { FloatingTexts } from './FloatingTexts';
import { OfflineModal } from './OfflineModal';
import { TopHud } from './TopHud';

const TICK_INTERVAL_MS = 250;

/**
 * Écran complet du jeu principal "TerraCity Idle".
 * Superpose proprement la scène 3D interactive plein écran et le HUD mobile portrait.
 */
export function TerraCityGame() {
  const hydrate = useCityStore((s) => s.hydrate);
  const tick = useCityStore((s) => s.tick);
  const persistNow = useCityStore((s) => s.persistNow);
  const [panelCollapsed, setPanelCollapsed] = useState(false);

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
    <div className="relative h-full w-full overflow-hidden select-none">
      {/* Scène 3D interactive plein écran */}
      <div className="absolute inset-0 z-0">
        <TerraCityScene />
      </div>

      {/* Textes flottants (+X $) */}
      <FloatingTexts />

      {/* Interface supérieure flottante */}
      <TopHud />
      <EventToast />

      {/* Indice discret de geste 3D quand le panneau est réduit */}
      {panelCollapsed && (
        <div className="pointer-events-none absolute inset-x-0 bottom-20 z-10 flex justify-center">
          <span className="glass-panel-soft rounded-full px-3 py-1 text-[10px] font-medium text-slate-100">
            Touchez un bâtiment pour récolter • Glissez pour tourner
          </span>
        </div>
      )}

      {/* Bouton flottant Boost x2 (Pub) */}
      <BoostButton bottomOffsetClass={panelCollapsed ? 'bottom-[74px]' : 'bottom-[318px]'} />

      {/* Panneau d'amélioration rétractable */}
      <BottomPanel
        collapsed={panelCollapsed}
        onToggleCollapse={() => setPanelCollapsed((prev) => !prev)}
      />

      {/* Modaux contextuels */}
      <EraUpModal />
      <OfflineModal />
    </div>
  );
}
