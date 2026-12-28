import { Sparkles, Star } from 'lucide-react';
import {
  getSpecialistMultiplier,
  RARITY_META,
  SPECIALIST_BY_ID,
} from '../../config/specialists';
import { formatMultiplier } from '../../engine/format';
import { useCityStore } from '../../store/useCityStore';

export function ChestRevealModal() {
  const reveal = useCityStore((s) => s.pendingChestReveal);
  const dismiss = useCityStore((s) => s.dismissChestReveal);
  const setActiveTab = useCityStore((s) => s.setActiveTab);

  if (!reveal) return null;

  const def = SPECIALIST_BY_ID[reveal.specialistId];
  if (!def) return null;
  const meta = RARITY_META[def.rarity];
  const mult = getSpecialistMultiplier(def.id, reveal.newRank);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Nouveau Spécialiste recruté"
    >
      <div
        className={`animate-pop-in w-full max-w-xs rounded-[28px] border-2 bg-[#FFFDF7] p-6 text-center shadow-2xl ${meta.borderClass}`}
      >
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#64748B]">
          {reveal.sourceLabel}
        </p>

        <div
          className="mx-auto mt-3 flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-white text-white shadow-xl"
          style={{
            background: `linear-gradient(135deg, ${meta.hex}, #F59E0B)`,
          }}
        >
          <Sparkles className="h-9 w-9" />
        </div>

        <div className="mt-3 flex justify-center">
          <span className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold ${meta.badgeBg}`}>
            {meta.label}
          </span>
        </div>

        <h2 className="font-display mt-2 text-2xl font-extrabold text-[#162235]">
          {def.name}
        </h2>
        <p className="text-xs font-semibold text-[#5B687D]">{def.role}</p>

        <div className="mt-3 inline-flex items-center gap-1 rounded-2xl bg-amber-100 px-4 py-2 text-amber-800">
          <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
          <span className="font-display tabular-nums text-xl font-extrabold">
            {formatMultiplier(mult)}
          </span>
        </div>

        {reveal.isDuplicate && (
          <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700">
            Doublon ! Rang {reveal.newRank} atteint (bonus renforcé).
          </p>
        )}

        <p className="mt-2 text-xs text-[#5B687D]">{def.flavor}</p>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={() => {
              dismiss();
              setActiveTab('team');
            }}
            className="min-h-[44px] flex-1 rounded-2xl border-b-[3px] border-violet-700 bg-violet-500 px-3 text-xs font-extrabold text-white active:translate-y-[2px]"
          >
            Affecter
          </button>
          <button
            type="button"
            onClick={dismiss}
            className="min-h-[44px] flex-1 rounded-2xl border-b-[3px] border-amber-700 bg-amber-400 px-3 text-xs font-extrabold text-slate-950 active:translate-y-[2px]"
          >
            Super !
          </button>
        </div>
      </div>
    </div>
  );
}
