import { MedalArt } from '../components/Medal';
import { Play } from 'lucide-react';
import { achievements, descriptions, readyAchievements, type Trophy } from '../../engine/achievements';
import { tr } from '@/i18n';
import { useState } from 'react';
import { completed, ready, goals, milestones, countdown, type Period } from '../../engine/missionsEngine';
import { GameIcon } from '../components/BuildingThumbnail';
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

  const [period, setPeriod] = useState<Period | 'trophies'>('day');
  const count = useCityStore((s) => readyAchievements(s.records, s.claimedAchievements));
  if (!open) return null;

  return (
    <div className="dialog-cover" role="dialog" aria-modal="true" aria-label={tr('Missions')}>
      <section className="drawer animate-slide-up">
        <div className="drawer-head">
          <GameIcon name="missions" />
          <div className="flex-1">
            <h2>{tr('Missions')}</h2>
            <p>{tr('Objectifs et récompenses')}</p>
          </div>
          <button className="close-sheet" onClick={() => setOpen(false)} aria-label={tr('Fermer')}>
            <X size={21} />
          </button>
        </div>
        <div className="sections">
          <button aria-pressed={period === 'day'} onClick={() => setPeriod('day')}>
            {tr('Jour')}
          </button>
          <button aria-pressed={period === 'week'} onClick={() => setPeriod('week')}>
            {tr('Semaine')}
          </button>
          <button aria-pressed={period === 'trophies'} onClick={() => setPeriod('trophies')}>
            {tr('Succès')}
            {count > 0 ? ' · ' + count : ''}
          </button>
        </div>
        <div className="listing" key={period}>
          {period === 'trophies' ? (
            <TrophyList />
          ) : (
            <>
              <PeriodGoals period={period} />
              <details className="space-y-3">
                <summary className="section-heading py-3 cursor-pointer">
                  {tr('Carrière ·')} {claimedMissionIds.length}/{MISSIONS.length}
                </summary>
                {MISSIONS.map((mission) => {
                  const claimed = claimedMissionIds.includes(mission.id);
                  const progress = Math.min(mission.target, getMissionProgress(mission.id));
                  const pct = Math.round((progress / Math.max(1, mission.target)) * 100);
                  const ready = !claimed && progress >= mission.target;

                  return (
                    <article className="panel" key={mission.id}>
                      <div className="between">
                        <h3>{mission.title}</h3>
                        {claimed ? (
                          <CheckCircle2 className="positive" size={19} />
                        ) : (
                          <span className="row shrink-0 text-[13px] text-[#91561a]">
                            {mission.rewardKind === 'hub' && <Coins size={15} />}
                            {mission.rewardKind === 'rp' && <FlaskConical size={15} />}
                            {mission.rewardKind === 'chest' && <Gift size={15} />}
                            {mission.rewardKind === 'cash'
                              ? formatMoney(mission.rewardAmount)
                              : mission.rewardKind === 'hub'
                                ? '+' + mission.rewardAmount + (' ' + tr('Hub'))
                                : mission.rewardKind === 'rp'
                                  ? '+' + mission.rewardAmount + (' ' + tr('PR'))
                                  : tr('1 coffre')}
                          </span>
                        )}
                      </div>
                      <p className="sub mt-1">{mission.description}</p>
                      {ready ? (
                        <button className="action gold mt-2 w-full" onClick={() => claimMission(mission.id)}>
                          {tr('Récupérer')}
                        </button>
                      ) : (
                        !claimed && (
                          <div className="row mt-2">
                            <div className="meter flex-1 mt-0">
                              <i style={{ width: pct + '%' }} />
                            </div>
                            <span className="sub">
                              {formatPopulation(progress)}/{formatPopulation(mission.target)}
                            </span>
                          </div>
                        )
                      )}
                    </article>
                  );
                })}
              </details>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function PeriodGoals({ period }: { period: Period }) {
  const m = useCityStore((s) => s.missions);
  const claimTier = useCityStore((s) => s.claimTier);
  const done = completed(m, period);
  const list = goals[period];
  const status = m[period];
  return (
    <>
      <section className="feature">
        <div className="between">
          <strong>
            {done}/{list.length}
          </strong>
          <span>
            {period === 'day' ? tr('Temps restant') : tr('Jours restants')} ·{' '}
            {countdown(status.end - m.now, period)}
          </span>
        </div>
        <div className="meter">
          <i style={{ width: (100 * done) / list.length + '%' }} />
        </div>
        {m.blocked && (
          <p role="alert">
            {tr(
              'Horloge incohérente. Rétablissez la date automatique pour renouveler les missions et réclamer les paliers.',
            )}
          </p>
        )}
        <div className="grid grid-cols-3 gap-2">
          {milestones[period].map(([value, label], i) => (
            <button
              key={i}
              className="action gold flex-col text-[13px]"
              disabled={!ready(m, period, i)}
              onClick={() => claimTier(period, i)}
            >
              {label}
              <span className="text-xs">
                {status.claimed.includes(i)
                  ? tr('Obtenu')
                  : ready(m, period, i)
                    ? tr('Réclamer')
                    : value + '/' + list.length}
              </span>
            </button>
          ))}
        </div>
      </section>
      <div className="panel entries">
        {list.map(([key, target, title]) => {
          const value = Math.min(target, Math.floor(status.counts[key]));
          const fmt = key === 'earned' ? formatMoney : formatPopulation;
          return (
            <div key={key}>
              <div className="between">
                <strong>{title}</strong>
                {value >= target ? (
                  <CheckCircle2 className="positive" size={18} />
                ) : (
                  <span className="sub shrink-0">
                    {fmt(value)}/{fmt(target)}
                  </span>
                )}
              </div>
              <div className="meter">
                <i style={{ width: (100 * value) / target + '%' }} />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function TrophyList() {
  const best = useCityStore((s) => s.records);
  const claimed = useCityStore((s) => s.claimedAchievements);
  const unlocked = claimed.length + readyAchievements(best,claimed);
  const collect = useCityStore((s) => s.claimAchievement);
  const busy = useCityStore((s) => s.isAdLoading);
  const score = (a: Trophy) => (claimed.includes(a.id) ? 2 : (best[a.key] ?? 0) >= a.target ? 0 : 1);
  return (
    <div className="trophy-list">
      <div className="trophy-total">
        <MedalArt id="cup" />
        <strong>
          {tr('Succès')} · {unlocked}/{achievements.length}
        </strong>
        <p>{tr('Les records restent après le prestige.')}</p>
      </div>
      {[...achievements]
        .sort((a, b) => score(a) - score(b))
        .map((a) => {
          const n = Math.min(a.target, best[a.key] ?? 0);
          return (
            <article className="panel" key={a.id}>
              <div className="medal-summary">
                <MedalArt id={a.id} />
                <div>
                <h3>{a.title}</h3>
                <p className="sub">{descriptions[a.key]}</p>
                </div>
                {claimed.includes(a.id) ? (
                  <CheckCircle2 className="positive" size={21} />
                ) : (
                  <b className="row">
                    <Coins color="#bc7614" size={17} />+{a.coins}
                  </b>
                )}
              </div>
              <div className="row mt-2">
                <div className="meter flex-1 mt-0">
                  <i style={{ width: (100 * n) / a.target + '%' }} />
                </div>
                <bdi>
                  {n}/{a.target}
                </bdi>
              </div>
              {score(a) === 0 && (
                <div className="row mt-2">
                  <button className="action flex-1" disabled={busy} onClick={() => void collect(a.id, false)}>
                    {tr('Récupérer')}
                  </button>
                  <button
                    className="action gold flex-1"
                    disabled={busy}
                    onClick={() => void collect(a.id, true)}
                  >
                    <Play size={14} />
                    {tr('Pub · {} pièces', a.coins * 2)}
                  </button>
                </div>
              )}
            </article>
          );
        })}
    </div>
  );
}
