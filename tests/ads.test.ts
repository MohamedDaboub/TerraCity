import { afterEach, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => ({
  requestConsentInfo: vi.fn(),
  showConsentForm: vi.fn(),
  initialize: vi.fn(),
  prepareInterstitial: vi.fn(),
  showInterstitial: vi.fn(),
  showBanner: vi.fn(),
  removeBanner: vi.fn(),
  prepareRewardVideoAd: vi.fn(),
  showRewardVideoAd: vi.fn(),
}));
vi.mock('@capacitor/core', () => ({
  Capacitor: { isNativePlatform: () => true, getPlatform: () => 'android' },
}));
vi.mock('@capacitor-community/admob', () => ({
  AdMob: sdk,
  BannerAdSize: { BANNER: 'BANNER' },
  BannerAdPosition: { BOTTOM_CENTER: 'BOTTOM_CENTER' },
}));
afterEach(() => {
  vi.resetModules();
  vi.resetAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('n’accordera jamais de simulation ni de déblocage de test en production', async () => {
  vi.stubEnv('PROD', true);
  vi.stubEnv('VITE_ENABLE_DEV_TOOLS', 'true');
  const { isDevToolsEnabled } = await import('@core/security/antiCheat');
  const { ADMOB_CONFIG } = await import('@core/AdManager');
  expect(isDevToolsEnabled()).toBe(false);
  expect(ADMOB_CONFIG.isSimulationMode).toBe(false);
});

it('attend UMP avant le SDK et refuse tout chargement sans autorisation', async () => {
  const { adManager } = await import('@core/AdManager');
  sdk.requestConsentInfo.mockResolvedValue({ status: 'REQUIRED', isConsentFormAvailable: true });
  sdk.showConsentForm.mockResolvedValue({ canRequestAds: false });
  vi.stubGlobal('window', { setTimeout: vi.fn(), clearTimeout: vi.fn() });
  expect((await adManager.showRewarded('test')).rewarded).toBe(false);
  expect(sdk.showConsentForm).toHaveBeenCalledOnce();
  expect(sdk.initialize).not.toHaveBeenCalled();
  expect(sdk.prepareRewardVideoAd).not.toHaveBeenCalled();
});

it('verrouille les doubles clics et attend la récompense du SDK Android', async () => {
  const { adManager } = await import('@core/AdManager');
  sdk.requestConsentInfo.mockResolvedValue({ status: 'NOT_REQUIRED', canRequestAds: true });
  sdk.showRewardVideoAd
    .mockRejectedValueOnce({ code: 'REWARDED_AD_CANCELLED' })
    .mockResolvedValueOnce({ amount: 1, type: 'reward' });
  const request = adManager.showRewarded('test');
  expect((await adManager.showRewarded('test')).shown).toBe(false);
  expect((await request).rewarded).toBe(false);
  expect((await adManager.showRewarded('test')).rewarded).toBe(true);
  expect(sdk.initialize).toHaveBeenCalledOnce();
  expect(sdk.prepareRewardVideoAd).toHaveBeenCalledTimes(2);
});

it('affiche la bannière après UMP, la retire et limite les pauses', async () => {
  sdk.requestConsentInfo.mockResolvedValue({ status: 'NOT_REQUIRED', canRequestAds: true });
  const { adManager } = await import('@core/AdManager');
  await adManager.banner(true);
  await adManager.banner(false);
  expect(sdk.showBanner).toHaveBeenCalledOnce();
  expect(sdk.removeBanner).toHaveBeenCalledOnce();
  expect((await adManager.showInterstitial('region')).shown).toBe(true);
  expect((await adManager.showInterstitial('region')).shown).toBe(false);
  expect(sdk.showInterstitial).toHaveBeenCalledOnce();
});
