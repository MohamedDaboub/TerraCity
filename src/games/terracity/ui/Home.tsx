import { tr, language, languages, changeLanguage, type Language } from '@/i18n';
import { ADMOB_CONFIG } from '@core/index';
import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Settings, Globe2, Archive, Play, ChevronRight } from 'lucide-react';
import { getMapDefinition } from '../maps/mapsRegistry';
import { formatMoney } from '../engine/format';
import { useCityStore } from '../store/useCityStore';
import { APP_VERSION } from '../worlds/worldsRegistry';
import { Worlds } from './Worlds';
import { Transfer } from './Transfer';
import { adManager } from '@core/index';

function LanguagePicker() {
  const [failed,setFailed] = useState(false);
  return (
    <label className="language-picker">
      <Globe2 size={18} aria-hidden />
      <select aria-label={tr('Langue')} value={language} onChange={(event) => {
        try { changeLanguage(event.target.value as Language); }
        catch { setFailed(true); }
      }}>
        {Object.entries(languages).map(([id,name]) =>
          <option key={id} lang={id} dir={id==='ar'?'rtl':'ltr'} value={id}>{name}</option>
        )}
      </select>
      {failed && <span role="alert">{tr('Impossible de mémoriser la langue.')}</span>}
    </label>
  );
}

const titles = {
  main: tr("Accueil"),
  worlds: tr("Hub des Mondes"),
  settings: tr("Paramètres"),
  save: tr("Sauvegarde & transfert"),
};
export function Home({ play }: { play: (tutorial?: boolean) => void }) {
  const [screen, setScreen] = useState<keyof typeof titles>('main');
  const [previous, setPrevious] = useState<'main' | 'settings'>('main');
  const [notice, setNotice] = useState('');
  const city = useCityStore((s) => s.activeMapId);
  const offline = useCityStore((s) => s.pendingOffline);
  const played = useCityStore((s) => s.totalPlayTimeSec > 0 || s.hasCompletedTutorial);
  const [motion, setMotion] = useState(() => localStorage.getItem('tc_motion') !== 'off');
  const vip = useCityStore((s) => s.isVip);
  const banner = screen === 'worlds' && !vip;
  useEffect(() => {
    if (!banner) return;
    void adManager.banner(true);
    return () => {
      void adManager.banner(false);
    };
  }, [banner]);
  const saveButton = (
    <button
      onClick={() => {
        setPrevious(screen === 'settings' ? 'settings' : 'main');
        setScreen('save');
      }}
    >
      <Archive size={20} />
      {tr("Sauvegarde & transfert")}
      <ChevronRight />
    </button>
  );
  const tutorialButton = (
    <button onClick={() => play(true)}>
      <BookOpen size={20} />
      {tr("Revoir le tutoriel")}
      <ChevronRight />
    </button>
  );
  if (screen !== 'main')
    return (
      <div className="page safe-top safe-bottom">
        <div className="page-title">
          <button
            className="close-sheet"
            aria-label={tr("Retour")}
            onClick={() => {
              setScreen(screen === 'save' ? previous : 'main');
              setNotice('');
            }}
          >
            <ArrowLeft />
          </button>
          <h1 className="flex-1">{titles[screen]}</h1>
        </div>
        <div key={screen} className="listing">
          {screen === 'worlds' && <Worlds play={() => play()} />}
          {screen === 'save' && (
            <Transfer
              onImported={() => {
                useCityStore.getState().pause();
                setNotice(tr("Sauvegarde importée."));
                setScreen('main');
              }}
            />
          )}
          {screen === 'settings' && (
            <div className="panel home-links">
              <LanguagePicker />
              {saveButton}
              {tutorialButton}
              <button
                aria-pressed={!motion}
                onClick={() => {
                  localStorage.setItem('tc_motion', motion ? 'off' : 'on');
                  document.documentElement.classList.toggle('still', motion);
                  setMotion(!motion);
                }}
              >
                {tr("Réduire les animations des menus")} <strong>{motion ? tr("Non") : tr("Oui")}</strong>
              </button>
              <button onClick={() => void adManager.privacyOptions()}>
                {tr("Gérer mes préférences de pubs (RGPD)")}
                <ChevronRight />
              </button>
            </div>
          )}
        </div>
        {banner && (
          <div className="shrink-0 h-[68px] grid place-items-center text-xs text-slate-500">
            {ADMOB_CONFIG.isSimulationMode ? tr("Bannière de test · Simulation web") : ''}
          </div>
        )}
      </div>
    );
  return (
    <div className="landing safe-bottom">
      <div className="coast">
        <LanguagePicker />
        <div dir="ltr" className="game-brand"><img src="/terracity/logo.png" width="72" height="72" alt="" />
        <h1>
          Terra<span>City</span>
          <small>IDLE</small>
        </h1></div>
      </div>
      <div className="home-actions">
        {notice && (
          <p role="status" className="positive text-center">
            {notice}
          </p>
        )}
        <button className="start-game" onClick={() => play()}>
          <Play fill="currentColor" />
          <span>
            {played ? tr("Reprendre la partie") : tr("Jouer")}
            <small>
              {getMapDefinition(city).name}
              {offline ? ' · +' + formatMoney(offline.baseEarned) + (' ' + tr("hors ligne")) : ''}
            </small>
          </span>
        </button>
        <div className="home-links">
          <button onClick={() => setScreen('worlds')}>
            <Globe2 size={20} />
            {tr("Hub des Mondes")}
            <ChevronRight />
          </button>
          {saveButton}
          <button onClick={() => setScreen('settings')}>
            <Settings size={20} />
            {tr("Paramètres")}
            <ChevronRight />
          </button>
          {tutorialButton}
        </div>
        <footer dir="ltr">TerraCity Idle • v{APP_VERSION} {tr("(Terre)")}</footer>
      </div>
    </div>
  );
}
