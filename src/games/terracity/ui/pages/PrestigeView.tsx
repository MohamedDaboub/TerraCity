import { BUILDINGS, NEW_SECTORS } from '../../config/buildings';
import { tr } from '@/i18n';
import { GameIcon, BuildingThumbnail } from '../components/BuildingThumbnail';
import { useState } from 'react';
import { Play, ShieldCheck, RefreshCcw } from 'lucide-react';
import {
  calculateClaimableShares,
  PRESTIGE_UNLOCK_RUN_EARNED,
  PRESTIGE_UPGRADES,
} from '../../config/prestige';
import { formatMoney, formatMultiplier } from '../../engine/format';
import { useCityStore } from '../../store/useCityStore';

export function PrestigeView() {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const levels = useCityStore((s) => s.levels);
  const runEarned = useCityStore((s) => s.runEarned);
  const totalShares = useCityStore((s) => s.totalShares);
  const prestigeCount = useCityStore((s) => s.prestigeCount);
  const unlockedPrestigePerks = useCityStore((s) => s.unlockedPrestigePerks);
  const isAdLoading = useCityStore((s) => s.isAdLoading);
  const getAvailableShares = useCityStore((s) => s.getAvailableShares);
  const getActivePrestigeMult = useCityStore((s) => s.getActivePrestigeMult);
  const performPrestige = useCityStore((s) => s.performPrestige);
  const buyPrestigePerk = useCityStore((s) => s.buyPrestigePerk);

  const availableShares = getAvailableShares();
  const prestigeMult = getActivePrestigeMult();
  const perSharePct = unlockedPrestigePerks.includes('share_boost_12') ? 12 : 10;
  const claimableShares = calculateClaimableShares(runEarned);
  const claimableWithAd = (claimableShares * 1.25).toLocaleString(tr('fr-FR'));
  const unlockPct = Math.min(100, Math.round((runEarned / PRESTIGE_UNLOCK_RUN_EARNED) * 100));
  const canPrestige = claimableShares > 0;
  const keepStarterManagers = unlockedPrestigePerks.includes('keep_starter_managers');

  return (
    <>
      <section className="feature">
        <div className="row">
          <GameIcon name="research" />
          <div>
            <h2>
              {totalShares.toLocaleString(tr('fr-FR'))}{' '}
              {tr(totalShares > 1 ? 'actions d’État' : 'action d’État')}
            </h2>
            <p>
              {tr('Prestige')} {prestigeCount} ·{' '}
              <strong>
                {tr('Revenus')} {formatMultiplier(prestigeMult)}
              </strong>
            </p>
            <p>
              {tr('Bonus initial de {} % par action, puis rendement dégressif après +100 %.',perSharePct)}
            </p>
          </div>
        </div>
        <div className="between mt-4 text-[13px]">
          <span>{tr('Revenus cumulés')}</span>
          <strong>
            {formatMoney(runEarned)}
            {!canPrestige && ' / ' + formatMoney(PRESTIGE_UNLOCK_RUN_EARNED)}
          </strong>
        </div>
        <div className="meter">
          <i style={{ width: unlockPct + '%' }} />
        </div>
        {!canPrestige && (
          <p>
            {tr('Atteignez')} {formatMoney(PRESTIGE_UNLOCK_RUN_EARNED)}{' '}
            {tr('pour entrer en bourse et recommencer avec un bonus permanent.')}
          </p>
        )}
        {canPrestige && !confirmOpen && (
          <button className="action gold mt-4 w-full" onClick={() => setConfirmOpen(true)}>
            {tr('Entrer en bourse · +')}
            {claimableShares} {tr('actions')}
          </button>
        )}
        {canPrestige && confirmOpen && (
          <div className="space-y-2">
            <p>
              {tr('Réinitialiser cette ville pour obtenir vos actions ? Cette opération est définitive.')}
            </p>
            <button
              className="action gold w-full"
              disabled={isAdLoading}
              onClick={() =>
                void performPrestige(false).then((ok) => {
                  if (ok) setConfirmOpen(false);
                })
              }
            >
              {tr('Réinitialiser · +')}
              {claimableShares} {tr('actions')}
            </button>
            <button
              className="action w-full"
              disabled={isAdLoading}
              onClick={() =>
                void performPrestige(true).then((ok) => {
                  if (ok) setConfirmOpen(false);
                })
              }
            >
              <Play size={16} />
              {tr('Réinitialiser avec pub · +')}
              {claimableWithAd} (+25 %)
            </button>
            <button
              className="min-h-[44px] w-full"
              disabled={isAdLoading}
              onClick={() => setConfirmOpen(false)}
            >
              {tr('Annuler')}
            </button>
          </div>
        )}
      </section>
      <section className="panel entries">
        <div className="row">
          <ShieldCheck size={23} color="#007a67" />
          <div>
            <strong>{tr('Vous conservez')}</strong>
            <p className="sub">
              {tr('Actions, spécialistes, pièces du Hub, technologies, avantages et cartes.')}
            </p>
          </div>
        </div>
        <div className="row">
          <RefreshCcw size={21} />
          <div>
            <strong>{tr('Vous recommencez')}</strong>
            <p className="sub">
              {tr('Budget, revenus, bâtiments, modules, population, ère et managers')}
              {keepStarterManagers ? ' ' + tr('(sauf les trois premiers)') : ''}.
            </p>
          </div>
        </div>
      </section>
      <h2 className="section-heading">{tr('Quartiers de cette partie')}</h2>
      <div className="district-progress">
        {NEW_SECTORS.map((id) => (
          <div key={id}>
            <BuildingThumbnail id={id} />
            {BUILDINGS[id].shortName}
            <bdi>{levels[id]}</bdi>
          </div>
        ))}
      </div>
      <div className="between pt-2">
        <h2 className="section-heading">{tr('Avantages à vie')}</h2>
        <span className="positive">
          {availableShares.toLocaleString(tr('fr-FR'))} {tr('dispo.')}
        </span>
      </div>
      <section className="panel entries">
        {PRESTIGE_UPGRADES.map((perk) => {
          const owned = unlockedPrestigePerks.includes(perk.id);
          return (
            <div key={perk.id}>
              <div className="between">
                <div>
                  <h3>{perk.name}</h3>
                  <span className="positive text-[13px]">{perk.effectLabel}</span>
                </div>
                {owned ? (
                  <span className="positive">{tr('Acquis')}</span>
                ) : (
                  <button
                    className="action gold"
                    disabled={availableShares < perk.costShares}
                    onClick={() => buyPrestigePerk(perk.id)}
                  >
                    {perk.costShares} {tr('act.')}
                  </button>
                )}
              </div>
              <p className="sub mt-1">{perk.description}</p>
            </div>
          );
        })}
      </section>
    </>
  );
}
