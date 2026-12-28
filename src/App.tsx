import { useEffect } from 'react';
import { AdSimulationModal, adManager, getAvailableGames } from '@core/index';

/**
 * Coquille racine mobile-first (format portrait 9:16 centré sur écran desktop).
 * TODO(CODEX): Ajouter ici l'écran d'accueil du Hub multi-jeux (`HubHome`),
 * la navigation entre `TerraCity Idle` et `Candivelle`, et le listener du bouton
 * retour matériel Android (`@capacitor/app`).
 */
export default function App() {
  const games = getAvailableGames();

  useEffect(() => {
    void adManager.initialize();
  }, []);

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#060A12]">
      <main className="relative h-full w-full max-w-[430px] overflow-hidden bg-slate-950 shadow-2xl sm:my-0 sm:h-[min(100vh,900px)] sm:rounded-[28px] sm:border sm:border-white/10">
        <div className="flex h-full flex-col items-center justify-center p-6 text-center">
          <h1 className="font-display text-2xl font-bold text-white">TerraCity Hub</h1>
          <p className="mt-2 text-sm text-slate-300">
            Initialisation du cœur terminée ({games.length} jeu prêt).
          </p>
        </div>
        <AdSimulationModal />
      </main>
    </div>
  );
}
