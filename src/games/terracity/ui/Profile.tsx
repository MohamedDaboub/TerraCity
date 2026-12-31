import { useEffect, useRef, useState } from 'react';
import {
  House,
  X,
  Trophy,
  Crown,
  Users,
  BriefcaseBusiness,
  Building2,
  Landmark,
  Medal,
} from 'lucide-react';
import { tr } from '@/i18n';
import { BUILDINGS, BUILDING_ORDER } from '../config/buildings';
import { achievements, readyAchievements } from '../engine/achievements';
import { formatMultiplier, formatMoney, formatPopulation } from '../engine/format';
import { getPopulation, getEraProgress } from '../engine/formulas';
import { getMapDefinition } from '../maps/mapsRegistry';
import { useCityStore } from '../store/useCityStore';
import { MedalArt } from './components/Medal';
import { TrophyList } from './modals/MissionsModal';
import { BuildingThumbnail } from './components/BuildingThumbnail';
import './profile.css';

export function Profile({ close, home }: { close: () => void; home: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState(0);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const levels = useCityStore((s) => s.levels);
  const best = useCityStore((s) => s.records);
  const claimed = useCityStore((s) => s.claimedAchievements);
  const managers = useCityStore((s) => s.managersHired);
  const specialists = useCityStore((s) => s.specialists);
  const map = useCityStore((s) => s.activeMapId);
  const modules = useCityStore((s) => s.modules);
  const earned = useCityStore((s) => s.runEarned);
  const prestige = useCityStore((s) => s.prestigeCount);
  const mult = useCityStore((s) => s.getActivePrestigeMult());
  const population = getPopulation(levels, map, modules);
  const { era } = getEraProgress(population);
  const ready = readyAchievements(best, claimed);
  const next = achievements
    .filter((a) => !claimed.includes(a.id))
    .sort(
      (a, b) => Math.min(1, (best[b.key] ?? 0) / b.target) - Math.min(1, (best[a.key] ?? 0) / a.target),
    )[0];
  const crew = Object.values(specialists);
  const count = BUILDING_ORDER.length;
  const target = 5000;
  const numbers = Object.values(levels);
  const progress = numbers.reduce((sum, n) => sum + Math.min(n, target), 0);
  const total = count * target;
  const stats = [
    [Building2, tr('Bâtiments construits'), numbers.filter((n) => n > 0).length + '/' + count],
    [
      BriefcaseBusiness,
      tr('Managers recrutés'),
      Object.values(managers).filter(Boolean).length + '/' + count,
    ],
    [Users, tr('Équipe affectée'), crew.filter((sp) => sp.assignedBuildingId).length + '/' + crew.length],
    [Landmark, tr('Revenus cumulés'), formatMoney(earned)],
    [Crown, tr('Prestige'), prestige + ' · ' + formatMultiplier(mult)],
    [Medal, tr('Meilleur niveau'), best.best ?? 0],
    [Trophy, tr('Secteurs au niveau 5 000'), (best.masters ?? 0) + '/' + count],
  ] as const;
  return (
    <dialog
      ref={ref}
      className="mayor"
      aria-label={tr('Mon profil')}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section className="drawer animate-slide-up">
        <div className="mayor-head">
          <img src="/terracity/logo.png" width={60} height={60} alt="" />
          <div>
            <h2>{tr('Mon profil')}</h2>
            <strong>{getMapDefinition(map).name}</strong>
            <p>
              {era.name} · <Users size={14} /> {formatPopulation(population)}
            </p>
          </div>
          <button className="close-sheet" aria-label={tr('Fermer')} onClick={close}>
            <X size={20} />
          </button>
        </div>
        <div className="sections">
          {[tr('Ma ville'), tr('Bâtiments'), tr('Succès')].map((label, i) => (
            <button key={i} aria-pressed={tab === i} onClick={() => setTab(i)}>
              {label}
              {i === 2 && (
                <bdi>
                  {claimed.length + ready}/{achievements.length}
                </bdi>
              )}
              {i === 2 && ready > 0 && <i />}
            </button>
          ))}
        </div>
        <div className="listing" key={tab}>
          {tab === 0 && (
            <>
              <div className="city-goal">
                <div className="between">
                  <strong>{tr('Niveaux cumulés')}</strong>
                  <bdi>
                    {progress.toLocaleString(tr('fr-FR'))} / {total.toLocaleString(tr('fr-FR'))}
                  </bdi>
                </div>
                <div className="meter">
                  <i style={{ width: (100 * progress) / total + '%' }} />
                </div>
              </div>
              {stats.map(([Icon, label, value], idx) => (
                <div key={label} className="stat-entry">
                  {idx === 4 && <h3>{tr('Mes records')}</h3>}
                  <span>
                    <Icon size={18} />
                    {label}
                    <bdi>{value}</bdi>
                  </span>
                </div>
              ))}
              {next && (
                <button className="next-medal" onClick={() => setTab(2)}>
                  <MedalArt id={next.id} />
                  <span>
                    <small>{ready ? tr('Récupérer') : tr('Prochain succès')}</small>
                    {next.title}
                  </span>
                  <bdi>
                    {Math.min(best[next.key] ?? 0, next.target)}/{next.target}
                  </bdi>
                </button>
              )}
            </>
          )}
          {tab === 1 && (
            <div className="city-districts">
              {BUILDING_ORDER.map((id) => (
                <div key={id}>
                  <BuildingThumbnail id={id} />
                  <div className="flex-1">
                    <div className="between">
                      <strong>{BUILDINGS[id].shortName}</strong>
                      <bdi>{tr('Niv. {}', levels[id])}</bdi>
                    </div>
                    <div className="meter">
                      <i style={{ width: Math.min(100, (100 * levels[id]) / target) + '%' }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {tab === 2 && <TrophyList />}
        </div>
        <button className="mayor-home" onClick={home}>
          <House size={17} />
          {tr('Retour à l’accueil')}
        </button>
      </section>
    </dialog>
  );
}
