import { useEffect } from 'react';
import { AdSimulationModal, adManager } from '@core/index';
import { TerraCityGame } from '@games/terracity';

/**
 * Coquille racine mobile-first (format portrait 9:16 centré sur écran desktop).
 *
 * TODO(CODEX): En Phase 2 :
 * 1. Ajouter l'écran d'accueil du Hub (`src/core/components/HubHome.tsx`) avec navigation
 *    entre TerraCity Idle et le futur Match-3 Candivelle (`src/games/candivelle/`).
 * 2. Ajouter le bouton retour matériel Android (`@capacitor/app`).
 * 3. Activer `adManager.showBanner()` en tenant compte de la safe-area basse Android.
 */
export default function App() {
  useEffect(() => {
    void adManager.initialize();
  }, []);

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#060A12]">
      <main className="relative h-full w-full max-w-[430px] overflow-hidden bg-slate-950 shadow-2xl sm:h-[min(100vh,900px)] sm:rounded-[28px] sm:border sm:border-white/10">
        <TerraCityGame />
        <AdSimulationModal />
      </main>
    </div>
  );
}
