import { tr } from '@/i18n';
import { GameIcon } from '../components/BuildingThumbnail';
import { useState } from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { calculateClaimableShares } from '../../config/prestige';
import { RESEARCH_BY_ID, RESEARCH_TREE } from '../../config/research';
import { formatPopulation } from '../../engine/format';
import { ERA_DEFINITIONS, getEraProgress, getPopulation } from '../../engine/formulas';
import { useCityStore } from '../../store/useCityStore';
import { PrestigeView } from './PrestigeView';

type ResearchSubTab = 'tech' | 'prestige';

export function ResearchPage() {
  const [subTab, setSubTab] = useState<ResearchSubTab>('prestige');

  const activeMapId = useCityStore((s) => s.activeMapId);
  const levels = useCityStore((s) => s.levels);
  const modules = useCityStore((s) => s.modules);
  const runEarned = useCityStore((s) => s.runEarned);
  const researchPoints = useCityStore((s) => s.researchPoints);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const unlockResearch = useCityStore((s) => s.unlockResearch);

  const population = getPopulation(levels, activeMapId, modules);
  const { era: currentEra, percent } = getEraProgress(population);
  const claimableShares = calculateClaimableShares(runEarned);

  return (
    <div className="page">
      <div className="page-title">
        <h1>{tr("Prestige")}</h1>
        <span className="positive">{formatPopulation(Math.floor(researchPoints))} {tr("PR")}</span>
      </div>
      <div className="sections">
        <button aria-pressed={subTab === 'prestige'} onClick={() => setSubTab('prestige')}>
          {tr("Bourse")} {claimableShares > 0 && '+' + claimableShares}
        </button>
        <button aria-pressed={subTab === 'tech'} onClick={() => setSubTab('tech')}>
          {tr("Recherche et ères")}
        </button>
      </div>
      <div className="listing" key={subTab}>
        {subTab === 'prestige' ? (
          <PrestigeView />
        ) : (
          <>
            <section className="feature">
              <div className="row">
                <GameIcon name="science" />
                <div>
                  <h2>{currentEra.name}</h2>
                  <p>
                    {currentEra.shortName} · {formatPopulation(population)} {tr('habitants')}
                  </p>
                </div>
              </div>
              <div className="meter">
                <i style={{ width: percent + '%' }} />
              </div>
              {ERA_DEFINITIONS.map((era) => (
                <div className="between py-1 text-[13px]" key={era.id}>
                  <span className="row">
                    {currentEra.id >= era.id ? (
                      <CheckCircle2 size={15} color="#7aebc4" />
                    ) : (
                      <Lock size={15} />
                    )}
                    {era.name}
                  </span>
                  <span className="shrink-0 text-right">
                    {formatPopulation(era.minPop)} {tr('hab.')}{' '}
                    {era.hubReward > 0 && (
                      <strong className="whitespace-nowrap"> +{era.hubReward} {tr("Hub")}</strong>
                    )}
                  </span>
                </div>
              ))}
            </section>
            <h2 className="section-heading pt-2">{tr("Technologies")}</h2>
            <section className="panel entries">
              {RESEARCH_TREE.map((node) => {
                const done = unlockedResearch.includes(node.id);
                const reqMet = !node.requires || unlockedResearch.includes(node.requires);
                const reqNode = node.requires ? RESEARCH_BY_ID[node.requires] : null;
                return (
                  <div key={node.id}>
                    <div className="between">
                      <div>
                        <h3>{node.name}</h3>
                        <span className="positive text-[13px]">{node.effectLabel}</span>
                      </div>
                      {done ? (
                        <span className="positive">{tr("Actif")}</span>
                      ) : (
                        <button
                          className="action gold"
                          disabled={!reqMet || researchPoints < node.costRp}
                          onClick={() => unlockResearch(node.id)}
                        >
                          {!reqMet && <Lock size={13} />}
                          {node.costRp} {tr("PR")}
                        </button>
                      )}
                    </div>
                    <p className="sub mt-1">{node.description}</p>
                    {!reqMet && reqNode && (
                      <p className="text-[13px] text-[#91561a]">{tr("Nécessite")} {reqNode.name}</p>
                    )}
                  </div>
                );
              })}
            </section>
          </>
        )}
      </div>
    </div>
  );
}
