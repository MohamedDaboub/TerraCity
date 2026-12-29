import { tr } from '@/i18n';
import { useLayoutEffect, useRef, useState } from 'react';
import { CharacterPortrait } from './components/CharacterPortrait';
import { useCityStore } from '../store/useCityStore';

const lessons = [
  [
    '.zoom-tools',
    tr("Bienvenue, Maire !"),
    tr("Glissez pour explorer la ville. Pincez ou utilisez + et − pour zoomer. Votre objectif est de bâtir le Capitole à 1,00 T $."),
  ],
  [
    '[data-nav="buildings"]',
    tr("Récolter et améliorer"),
    tr("Dans Ville, construisez votre premier logement pour 20 $. Touchez la pièce à la fin du cycle pour récolter le loyer et développer les 16 secteurs."),
  ],
  [
    '.stats',
    tr("Surveillez les réseaux"),
    tr("Si la consommation dépasse la production en MW, renforcez le barrage ou les éoliennes. Une bonne défense limite les incidents et augmente les gains."),
  ],
  [
    '[data-nav="team"]',
    tr("Entourez-vous"),
    tr("Les managers récoltent automatiquement et ont un pouvoir à activer. Affectez des spécialistes pour multiplier les revenus de ×1,5 à ×20."),
  ],
  [
    '.map-tools',
    tr("Profitez des bonus"),
    tr("Les missions du jour et de la semaine offrent des coffres. La vidéo Boost double vos revenus pendant deux heures."),
  ],
  [
    '[data-nav="research"]',
    tr("Investissez dans l’avenir"),
    tr("En bourse, réinitialisez votre ville pour gagner des actions. Chacune ajoute 10 % à vie, pour viser le trillion puis la Lune et Mars."),
  ],
] as const;
export function Tutorial({ close }: { close: () => void }) {
  const [step, setStep] = useState(0);
  const [selector, title, copy] = lessons[step];
  const frame = useRef<HTMLDivElement>(null);
  const last = step === lessons.length - 1;
  const paid = useCityStore((s) => s.tutorialRewardClaimed);
  useLayoutEffect(() => {
    const focus = frame.current!;
    const container = focus.closest('.city')!;
    const target = container.querySelector(selector);
    if (!target) return;
    function position() {
      const a = container.getBoundingClientRect(),
        b = target!.getBoundingClientRect();
      Object.assign(focus.style, {
        left: b.left - a.left + 'px',
        top: b.top - a.top + 'px',
        width: b.width + 'px',
        height: b.height + 'px',
      });
    }
    const resize = new ResizeObserver(position);
    resize.observe(container);
    resize.observe(target);
    position();
    return () => resize.disconnect();
  }, [selector]);
  function end(reward: boolean) {
    useCityStore.getState().finishTutorial(reward);
    close();
  }
  return (
    <div className={'lesson step-' + step} role="dialog" aria-modal="true" aria-label={tr("Tutoriel")}>
      <div className="spot" ref={frame} />
      <div className="panel coach" key={step}>
        <div className="row">
          <CharacterPortrait id="mgr_cityhall" name="Camille Roche" size="md" />
          <div>
            <p className="positive text-xs">{tr("Camille · Cabinet du maire ·")} {step + 1}/6</p>
            <h2>{title}</h2>
          </div>
        </div>
        <p className="my-3">{copy}</p>
        {last && !paid && <p className="positive mb-2">{tr("Bienvenue · +250 $ et 10 pièces du Hub")}</p>}
        <div className="between">
          <button className="min-h-[44px] sub" onClick={() => end(false)}>
            {tr("Passer le tutoriel")}
          </button>
          <button className="action gold" onClick={() => (last ? end(true) : setStep(step + 1))}>
            {last ? tr("Terminer") : tr("Suivant")}
          </button>
        </div>
      </div>
    </div>
  );
}
