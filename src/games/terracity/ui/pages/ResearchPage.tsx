import { useState } from 'react';
import { CheckCircle2, Coins, FlaskConical, Lock, Sparkles, TrendingUp } from 'lucide-react';
import { calculateClaimableShares } from '../../config/prestige';
import { RESEARCH_BY_ID, RESEARCH_TREE } from '../../config/research';
import { formatPopulation } from '../../engine/format';
import { ERA_DEFINITIONS, getEraProgress, getPopulation } from '../../engine/formulas';
import { useCityStore } from '../../store/useCityStore';
import { PrestigeView } from './PrestigeView';

type ResearchSubTab = 'tech' | 'prestige';

export function ResearchPage() {
  const [subTab, setSubTab] = useState<ResearchSubTab>('tech');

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
    <div className="flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#F0ECFC] to-[#F7F1E3]">
      <div className="shrink-0 px-3 pt-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-lg font-extrabold text-[#162235]">
              {subTab === 'tech' ? 'Recherche & Ères' : 'Bourse & Prestige'}
            </h1>
            <p className="text-[11px] font-semibold text-[#5B687D]">
              {subTab === 'tech'
                ? 'Faites évoluer TerraCity et débloquez des technologies.'
                : 'Convertissez vos revenus en Actions d’État permanentes.'}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-2xl border-b-2 border-violet-700 bg-violet-500 px-3 py-1.5 text-white shadow">
            <FlaskConical className="h-4 w-4" />
            <span className="tabular-nums text-xs font-extrabold">
              {formatPopulation(Math.floor(researchPoints))} PR
            </span>
          </div>
        </div>

        {/* Sous-onglets Tech / Prestige */}
        <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#DDD3BE] bg-[#ECE5D5] p-1">
          <button
            type="button"
            onClick={() => setSubTab('tech')}
            className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
              subTab === 'tech'
                ? 'bg-violet-500 text-white shadow-[0_2px_0_#5B21B6]'
                : 'text-[#4B5A70]'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Tech &amp; Ères</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('prestige')}
            className={`relative flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
              subTab === 'prestige'
                ? 'bg-amber-400 text-slate-950 shadow-[0_2px_0_#B45309]'
                : 'text-[#4B5A70]'
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Prestige</span>
            {claimableShares > 0 && (
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white">
                +{claimableShares}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-3 pb-3 pt-2.5">
        {subTab === 'prestige' ? (
          <PrestigeView />
        ) : (
          <>
            {/* Progression des 4 Ères */}
            <section className="rounded-[22px] border-2 border-[#E6DFCF] bg-[#FFFDF7] p-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-extrabold text-[#162235]">
                  Les 4 Ères de TerraCity
                </h2>
                <span className="tabular-nums text-[10.5px] font-bold text-sky-700">
                  {formatPopulation(population)} hab.
                </span>
              </div>

              <div className="mt-2 space-y-2">
                {ERA_DEFINITIONS.map((era) => {
                  const reached = currentEra.id >= era.id;
                  const isCurrent = currentEra.id === era.id;
                  return (
                    <div
                      key={era.id}
                      className={`rounded-2xl border p-2.5 ${
                        isCurrent
                          ? 'border-sky-400 bg-sky-50'
                          : reached
                            ? 'border-emerald-300 bg-emerald-50/70'
                            : 'border-[#EAE2D0] bg-[#F8F5EE]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: era.accentHex }}
                          />
                          <span className="font-display text-xs font-extrabold text-[#162235]">
                            {era.shortName} · {era.name}
                          </span>
                          {reached && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                        </div>
                        {era.hubReward > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[9.5px] font-extrabold text-amber-800">
                            <Coins className="h-2.5 w-2.5" /> +{era.hubReward} Hub
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[10px] text-[#5B687D]">{era.unlockSummary}</p>
                      {isCurrent && era.nextThreshold !== null && (
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#DCE6EF]">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${percent}%`, backgroundColor: era.accentHex }}
                            />
                          </div>
                          <span className="tabular-nums text-[9.5px] font-bold text-[#4B5A70]">
                            {formatPopulation(population)}/{formatPopulation(era.nextThreshold)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Arbre technologique */}
            <section className="space-y-2">
              <h2 className="font-display px-1 text-sm font-extrabold text-[#162235]">
                Arbre Technologique
              </h2>
              {RESEARCH_TREE.map((node) => {
                const done = unlockedResearch.includes(node.id);
                const reqMet = !node.requires || unlockedResearch.includes(node.requires);
                const canBuy = !done && reqMet && researchPoints >= node.costRp;
                const reqNode = node.requires ? RESEARCH_BY_ID[node.requires] : null;

                return (
                  <div
                    key={node.id}
                    className={`flex items-center gap-2.5 rounded-[22px] border-2 p-3 shadow-sm ${
                      done
                        ? 'border-emerald-300 bg-emerald-50/80'
                        : 'border-[#E6DFCF] border-b-[4px] border-b-[#DDD3BE] bg-[#FFFDF7]'
                    }`}
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow"
                      style={{ backgroundColor: done ? '#10B981' : node.accentHex }}
                    >
                      {done ? <Sparkles className="h-5 w-5" /> : reqMet ? <FlaskConical className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display truncate text-xs font-extrabold text-[#162235]">
                          {node.name}
                        </h3>
                        <span className="shrink-0 rounded-full bg-violet-100 px-2 py-0.5 text-[9px] font-extrabold text-violet-800">
                          {node.effectLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] leading-snug text-[#5B687D]">
                        {node.description}
                      </p>
                      {!reqMet && reqNode && (
                        <p className="mt-0.5 text-[9.5px] font-bold text-rose-600">
                          Requiert : {reqNode.name}
                        </p>
                      )}
                    </div>

                    {done ? (
                      <span className="shrink-0 rounded-xl bg-emerald-200 px-2.5 py-1.5 text-[10px] font-extrabold text-emerald-900">
                        Actif
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canBuy}
                        onClick={() => unlockResearch(node.id)}
                        className={`min-h-[42px] shrink-0 rounded-xl border-b-[3px] px-2.5 text-[10.5px] font-extrabold transition active:translate-y-[2px] active:border-b-0 ${
                          canBuy
                            ? 'border-violet-700 bg-violet-500 text-white'
                            : 'border-[#D4CCB8] bg-[#EAE2D0] text-[#6E7A8D]'
                        }`}
                      >
                        {node.costRp} PR
                      </button>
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
