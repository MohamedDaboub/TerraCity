import { loadEnv } from 'vite';
export function adEnv(mode) {
  const env = loadEnv(mode, process.cwd(), ['ADMOB_', 'VITE_ADMOB_']);
  const test = 'ca-app-pub-3940256099942544~3347511713';
  const app = env.ADMOB_ANDROID_APP_ID || test;
  if (!/^ca-app-pub-\d{16}~\d{10}$/.test(app)) throw Error('App ID AdMob Android invalide.');
  const live = app !== test;
  for (const format of ['BANNER', 'INTERSTITIAL', 'REWARDED']) {
    const key = 'VITE_ADMOB_' + format + '_ID';
    const id = env[key];
    if (live && id && (!/^ca-app-pub-\d{16}\/\d{10}$/.test(id) || app.split('~')[0] !== id.split('/')[0]))
      throw Error('Vérifier ' + key + ' et le compte AdMob.');
  }
  return { app, live };
}
