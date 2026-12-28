import { CheckCircle2, Coins, FlaskConical, Gift, X } from 'lucide-react';
import { MISSIONS } from '../../config/missions';
import { formatMoney, formatPopulation } from '../../engine/format';
import { useCityStore } from '../../store/useCityStore';

export function MissionsModal() {
  const open = useCityStore((s) => s.showMissionsModal);
  const setOpen = useCityStore((s) => s.setShowMissionsModal);
  const claimedMissionIds = useCityStore((s) => s.claimedMissionIds);
  const getMissionProgress = useCityStore((s) => s.getMissionProgress);
  const claimMission = useCityStore((s) => s.claimMission);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Missions"
    >
      <div className="animate-slide-up flex max-h-[82vh] w-full max-w-[390px] flex-col overflow-hidden rounded-[28px] border-2 border-[#E6DFCF] bg-[#FFFDF7] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EAE2D0] px-4 py-3">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#162235]">Missions</h2>
            <p className="text-[11px] font-medium text-[#5B687D]">
              Remplissez ces objectifs pour gagner des coffres et pièces Hub.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fermer les missions"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFE9DA] text-[#334155]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="no-scrollbar space-y-2.5 overflow-y-auto p-3">
          {MISSIONS.map((mission) => {
            const claimed = claimedMissionIds.includes(mission.id);
            const progress = Math.min(mission.target, getMissionProgress(mission.id));
            const pct = Math.round((progress / Math.max(1, mission.target)) * 100);
            const ready = !claimed && progress >= mission.target;

            return (
              <div
                key={mission.id}
                className={`flex items-center gap-2.5 rounded-2xl border p-3 ${
                  claimed
                    ? 'border-emerald-200 bg-emerald-50/70 opacity-75'
                    : ready
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-[#E6DFCF] bg-white'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display truncate text-xs font-extrabold text-[#162235]">
                      {mission.title}
                    </h3>
                    {claimed && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-[#5B687D]">{mission.description}</p>

                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E5DEC9]">
                      <div
                        className="h-full rounded-full bg-sky-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="tabular-nums text-[9.5px] font-bold text-[#4B5A70]">
                      {formatPopulation(progress)}/{formatPopulation(mission.target)}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F3EEE2] px-2 py-0.5 text-[10px] font-extrabold text-[#162235]">
                    {mission.rewardKind === 'hub' && <Coins className="h-3 w-3 text-amber-500" />}
                    {mission.rewardKind === 'rp' && <FlaskConical className="h-3 w-3 text-violet-500" />}
                    {mission.rewardKind === 'chest' && <Gift className="h-3 w-3 text-violet-600" />}
                    {mission.rewardKind === 'cash'
                      ? formatMoney(mission.rewardAmount)
                      : mission.rewardKind === 'hub'
                        ? `+${mission.rewardAmount} Hub`
                        : mission.rewardKind === 'rp'
                          ? `+${mission.rewardAmount} PR`
                          : '1 Coffre'}
                  </span>
                  {ready && (
                    <button
                      type="button"
                      onClick={() => claimMission(mission.id)}
                      className="min-h-[34px] rounded-xl border-b-2 border-emerald-700 bg-emerald-500 px-3 text-[11px] font-extrabold text-white active:translate-y-[1px]"
                    >
                      Récupérer
                    </button>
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
