import { syncDeviceClock } from './core/security/deviceClock';
import { useEffect } from 'react';
import { AdSimulationModal, adManager } from '@core/index';
import { TerraCityGame } from '@games/terracity';

import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { useCityStore } from './games/terracity/store/useCityStore';

export default function App() {
  useEffect(() => {
    void adManager.initialize();
    if (!Capacitor.isNativePlatform()) return;
    void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    let active = true;
    const listener = NativeApp.addListener('appStateChange', async ({ isActive }) => {
      active = isActive;
      if (!isActive) useCityStore.getState().pause();
      else {
        await syncDeviceClock();
        if (active && document.querySelector('.city-nav')) useCityStore.getState().resume();
      }
    });
    return () => {
      active = false;
      void listener.then((l) => l.remove());
    };
  }, []);

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#060A12]">
      <main className="relative h-full w-full max-w-[430px] overflow-hidden bg-slate-950 shadow-2xl sm:h-[min(100vh,900px)] sm:rounded-[28px] sm:border sm:border-white/10">
        <TerraCityGame />
        <AdSimulationModal />
      </main>
    </div>
  );
}
