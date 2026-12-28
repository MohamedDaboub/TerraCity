import { ClipboardList, Gift, Play, Zap } from 'lucide-react';
import { MISSIONS } from '../config/missions';
import { formatTimer } from '../engine/format';
import { useCityStore } from '../store/useCityStore';

export function MapSideButtons() {
  const boostRemainingSec = useCityStore((s) => s.boostRemainingSec);
  const boostMultiplier = useCityStore((s) => s.boostMultiplier);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const activateAdBoost = useCityStore((s) => s.activateAdBoost);
  const recruitSpecialistWithAd = useCityStore((s) => s.recruitSpecialistWithAd);
  const setShowMissionsModal = useCityStore((s) => s.setShowMissionsModal);
  const claimedMissionIds = useCityStore((s) => s.claimedMissionIds);
  const getMissionProgress = useCityStore((s) => s.getMissionProgress);

  const isBoostActive = boostRemainingSec > 0;
  const claimableMissions = MISSIONS.filter(
    (m) => !claimedMissionIds.includes(m.id) && getMissionProgress(m.id) >= m.target
  ).length;

  return (
    <div className="pointer-events-none absolute right-2.5 top-2 z-20 flex flex-col items-end gap-2">
      {/* Boost x2 / x5 */}
      <button
        type="button"
        disabled={isAdLoading}
        onClick={() => {
          void activateAdBoost();
        }}
        className={`pointer-events-auto flex min-h-[48px] min-w-[78px] flex-col items-center justify-center rounded-2xl border-b-[3px] px-2.5 py-1.5 shadow-lg transition active:translate-y-[2px] active:border-b-0 disabled:opacity-60 ${
          isBoostActive
            ? 'border-emerald-700 bg-emerald-500 text-white'
            : 'border-amber-700 bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950'
        }`}
      >
        <div className="flex items-center gap-1">
          {isBoostActive ? (
            <Zap className="h-3.5 w-3.5 fill-white" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-slate-950" />
          )}
          <span className="font-display text-[11px] font-extrabold leading-none">
            {isBoostActive ? `×${boostMultiplier}` : 'Boost ×2'}
          </span>
        </div>
        <span className="tabular-nums mt-0.5 text-[9.5px] font-bold leading-none opacity-90">
          {isBoostActive ? formatTimer(boostRemainingSec) : 'Pub 2 min'}
        </span>
      </button>

      {/* Coffre / Recrutement rapide via Pub */}
      <button
        type="button"
        disabled={isAdLoading}
        onClick={() => {
          void recruitSpecialistWithAd();
        }}
        className="pointer-events-auto flex min-h-[46px] min-w-[68px] flex-col items-center justify-center rounded-2xl border-b-[3px] border-violet-700 bg-gradient-to-b from-violet-400 to-violet-600 px-2.5 py-1 text-white shadow-lg transition active:translate-y-[2px] active:border-b-0 disabled:opacity-60"
      >
        <Gift className="h-4 w-4" />
        <span className="mt-0.5 text-[9.5px] font-extrabold leading-none">Coffre</span>
      </button>

      {/* Missions */}
      <button
        type="button"
        onClick={() => setShowMissionsModal(true)}
        className="pointer-events-auto relative flex min-h-[46px] min-w-[68px] flex-col items-center justify-center rounded-2xl border-b-[3px] border-sky-700 bg-gradient-to-b from-sky-400 to-sky-600 px-2.5 py-1 text-white shadow-lg transition active:translate-y-[2px] active:border-b-0"
      >
        <ClipboardList className="h-4 w-4" />
        <span className="mt-0.5 text-[9.5px] font-extrabold leading-none">Missions</span>
        {claimableMissions > 0 && (
          <span className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-rose-500 text-[10px] font-extrabold text-white shadow">
            {claimableMissions}
          </span>
        )}
      </button>
    </div>
  );
}
