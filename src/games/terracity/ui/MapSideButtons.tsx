import {readyAchievements} from '../engine/achievements';
import { tr } from '@/i18n';
import { available } from '../engine/missionsEngine';
import { GameIcon } from './components/BuildingThumbnail';
import { Play } from 'lucide-react';
import { MISSIONS } from '../config/missions';
import { formatTimer } from '../engine/format';
import { AD_GLOBAL_BOOST_MAX_SEC, useCityStore } from '../store/useCityStore';

export function MapSideButtons() {
  useCityStore((s) => Math.floor(s.totalPlayTimeSec));
  const boostRemainingSec = useCityStore((s) => s.boostRemainingSec);
  const boostMultiplier = useCityStore((s) => s.boostMultiplier);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const activateAdBoost = useCityStore((s) => s.activateAdBoost);
  const recruitSpecialistWithAd = useCityStore((s) => s.recruitSpecialistWithAd);
  const adChestSeconds = useCityStore((s) => s.getAdChestCooldownSec());
  const setShowMissionsModal = useCityStore((s) => s.setShowMissionsModal);
  const claimedMissionIds = useCityStore((s) => s.claimedMissionIds);
  const getMissionProgress = useCityStore((s) => s.getMissionProgress);

  const boostFull = boostMultiplier > 2 || boostRemainingSec > AD_GLOBAL_BOOST_MAX_SEC - 7200;
  const adChestCdSec = adChestSeconds;
  const tiers = useCityStore((s) => available(s.missions));
  const claimableMissions =
    tiers + useCityStore(s=>readyAchievements(s.records,s.claimedAchievements)) +
    MISSIONS.filter((m) => !claimedMissionIds.includes(m.id) && getMissionProgress(m.id) >= m.target).length;

  return (
    <div className="map-tools">
      <button onClick={() => setShowMissionsModal(true)}>
        <GameIcon name="missions" />
        {tr("Missions")}
        {claimableMissions > 0 && <b>{claimableMissions}</b>}
      </button>
      <button
        disabled={isAdLoading || boostFull}
        onClick={() => void activateAdBoost()}
        aria-label={tr("Boost par publicité, deux heures")}
        title={tr("Publicité · +2 h de boost, jusqu’à 12 h")}
      >
        <GameIcon name="boost" />
        <span>
          <Play size={11} fill="currentColor" />
          {boostMultiplier > 2 ? '×' + boostMultiplier : tr("Boost ×2")}
        </span>
      </button>
      <button
        disabled={isAdLoading || adChestCdSec > 0}
        onClick={() => void recruitSpecialistWithAd()}
        aria-label={tr("Coffre par publicité")}
        title={tr("Coffre par publicité")}
      >
        <GameIcon name="chest" />
        <span>
          {adChestCdSec > 0 ? (
            formatTimer(adChestCdSec)
          ) : (
            <>
              <Play size={11} fill="currentColor" />
              {tr("Coffre")}
            </>
          )}
        </span>
      </button>
    </div>
  );
}
