import { Capacitor } from '@capacitor/core';

export const android = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
const test = 'ca-app-pub-3940256099942544/';
function unit(value: string | undefined, fallback: string) {
  return import.meta.env.PROD && import.meta.env.VITE_ADMOB_LIVE === 'true' && value
    ? value
    : test + fallback;
}
export const isTestUnit = (id: string) => id.startsWith(test);
export const ADMOB_CONFIG = {
  bannerId: unit(import.meta.env.VITE_ADMOB_BANNER_ID, '6300978111'),
  interstitialId: unit(import.meta.env.VITE_ADMOB_INTERSTITIAL_ID, '1033173712'),
  rewardedId: unit(import.meta.env.VITE_ADMOB_REWARDED_ID, '5224354917'),
  isSimulationMode: !Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'web',
  interstitialCooldownMs: 180000,
} as const;
