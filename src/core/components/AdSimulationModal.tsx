import { useEffect, useState } from 'react';
import { Play, ShieldCheck, X } from 'lucide-react';
import { adManager, type AdSnapshot } from '../AdManager';

/**
 * Modal de simulation publicitaire affiché uniquement en mode développement Web.
 * TODO(CODEX): Désactiver ce modal lorsque `Capacitor.isNativePlatform()` est vrai
 * et que les vrais formats `@capacitor-community/admob` prennent le relais.
 */
export function AdSimulationModal() {
  const [snapshot, setSnapshot] = useState<AdSnapshot>(() => adManager.getSnapshot());

  useEffect(() => {
    return adManager.subscribe(setSnapshot);
  }, []);

  const overlay = snapshot.activeOverlay;
  if (!overlay) return null;

  const progressPct =
    overlay.durationSec > 0
      ? Math.min(100, ((overlay.durationSec - overlay.remainingSec) / overlay.durationSec) * 100)
      : 100;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-5 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Simulation de publicité"
    >
      <div className="glass-panel animate-pop-in relative w-full max-w-xs overflow-hidden rounded-3xl p-6 text-center shadow-float">
        <button
          type="button"
          onClick={() => adManager.cancelSimulatedAd()}
          aria-label="Fermer la simulation publicitaire"
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-300 transition hover:bg-white/20 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-glowGold">
          <Play className="h-7 w-7 fill-slate-950" />
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300">
          {overlay.format === 'rewarded' ? 'Vidéo récompensée • Dev' : 'Interstitiel • Dev'}
        </p>
        <h3 className="font-display mt-1 text-lg font-bold text-white">{overlay.label}</h3>
        <p className="mt-2 text-xs leading-relaxed text-slate-300">
          Simulation locale AdMob (<code className="text-sky-300">{overlay.placement}</code>). Sur
          Android, la vraie annonce SDK s&apos;affichera ici.
        </p>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-700 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
          <span className="inline-flex items-center gap-1 text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> RGPD / UMP OK
          </span>
          <span className="tabular-nums font-semibold text-white">
            {overlay.remainingSec > 0 ? `${overlay.remainingSec} s` : 'Terminé'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => adManager.completeSimulatedAd(overlay.format === 'rewarded')}
          className="mt-5 w-full rounded-2xl bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300 active:scale-[0.98]"
        >
          {overlay.format === 'rewarded'
            ? overlay.remainingSec > 0
              ? 'Valider maintenant (Dev)'
              : 'Récupérer la récompense'
            : 'Fermer'}
        </button>
      </div>
    </div>
  );
}
