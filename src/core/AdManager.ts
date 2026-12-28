import type { ActiveAdOverlay, AdConsentStatus, AdFormat, AdResult } from './types';

/**
 * Configuration AdMob à renseigner lors du branchement APK Android.
 * Utiliser les IDs officiels de TEST Google pendant les phases QA !
 */
export const ADMOB_CONFIG = {
  // TODO(CODEX): Remplacer par vos vrais Ad Unit IDs Android depuis la console AdMob
  // (conserver les IDs de test Google en environnement non-production).
  androidAppId: 'ca-app-pub-3940256099942544~3347511713',
  bannerId: 'ca-app-pub-3940256099942544/6300978111',
  interstitialId: 'ca-app-pub-3940256099942544/1033173712',
  rewardedId: 'ca-app-pub-3940256099942544/5224354917',
  /** Cooldown strict entre deux publicités plein écran (interstitiels) en millisecondes. */
  interstitialCooldownMs: 180_000,
  /** Mode développement web : simule proprement les pubs via overlay React. */
  isSimulationMode: true,
} as const;

export interface AdSnapshot {
  initialized: boolean;
  consentStatus: AdConsentStatus;
  bannerVisible: boolean;
  activeOverlay: ActiveAdOverlay | null;
  interstitialCooldownRemainingSec: number;
}

type AdListener = (snapshot: AdSnapshot) => void;

interface PendingAdResolver {
  resolve: (result: AdResult) => void;
  timerId: number | null;
  intervalId: number | null;
}

/**
 * Service publicitaire centralisé pour tout le Hub.
 * - Gère le cooldown entre pubs plein écran
 * - Simule les 3 formats (Bannière, Interstitiel, Vidéo Récompensée) en dev
 * - Expose des points d'ancrage explicites pour `@capacitor-community/admob` + Google UMP
 */
class AdManagerService {
  private initialized = false;
  private consentStatus: AdConsentStatus = 'unknown';
  private bannerVisible = false;
  private lastFullscreenAdAt = 0;
  private activeOverlay: ActiveAdOverlay | null = null;
  private pending: PendingAdResolver | null = null;
  private listeners = new Set<AdListener>();

  public subscribe(listener: AdListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): AdSnapshot {
    return {
      initialized: this.initialized,
      consentStatus: this.consentStatus,
      bannerVisible: this.bannerVisible,
      activeOverlay: this.activeOverlay,
      interstitialCooldownRemainingSec: this.getInterstitialCooldownRemainingSec(),
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    this.listeners.forEach((listener) => listener(snap));
  }

  public getInterstitialCooldownRemainingSec(): number {
    if (this.lastFullscreenAdAt === 0) return 0;
    const elapsed = Date.now() - this.lastFullscreenAdAt;
    return Math.max(0, Math.ceil((ADMOB_CONFIG.interstitialCooldownMs - elapsed) / 1000));
  }

  /**
   * Initialise le SDK publicitaire après recueil du consentement RGPD (UMP).
   */
  public async initialize(): Promise<void> {
    if (this.initialized) return;

    await this.requestConsent();

    // TODO(CODEX): Sur plateforme native Android (Capacitor.isNativePlatform()),
    // importer et appeler `AdMob.initialize({ initializeForTesting: __DEV__ })`
    // depuis `@capacitor-community/admob`.
    this.initialized = true;
    this.emit();
  }

  /**
   * Demande de consentement RGPD via Google UMP (User Messaging Platform).
   */
  public async requestConsent(): Promise<AdConsentStatus> {
    // TODO(CODEX): Brancher `AdMob.requestConsentInfo()` et `AdMob.showConsentForm()`
    // lorsque `consentInfo.isConsentFormAvailable && status === 'REQUIRED'`.
    // En simulation dev web, on suppose le consentement obtenu.
    this.consentStatus = 'obtained';
    this.emit();
    return this.consentStatus;
  }

  public async showBanner(placement = 'hub_bottom'): Promise<void> {
    if (!this.initialized) {
      await this.initialize();
    }
    if (this.consentStatus === 'denied') return;

    // TODO(CODEX): Appeler `AdMob.showBanner({ adId: ADMOB_CONFIG.bannerId, position: BannerAdPosition.BOTTOM_CENTER, margin: 0 })`
    // et ajuster la safe-area basse si `placement` l'exige.
    void placement;
    this.bannerVisible = true;
    this.emit();
  }

  public async hideBanner(): Promise<void> {
    // TODO(CODEX): Appeler `AdMob.hideBanner()` en natif Android.
    this.bannerVisible = false;
    this.emit();
  }

  public async showInterstitial(placement: string): Promise<AdResult> {
    if (!this.initialized) {
      await this.initialize();
    }

    const remaining = this.getInterstitialCooldownRemainingSec();
    if (remaining > 0) {
      return {
        shown: false,
        rewarded: false,
        reason: `Cooldown actif (${remaining}s restantes)`,
      };
    }

    if (this.activeOverlay) {
      return { shown: false, rewarded: false, reason: 'Une publicité est déjà affichée' };
    }

    // TODO(CODEX): Sur Android natif, appeler `AdMob.prepareInterstitial({ adId: ADMOB_CONFIG.interstitialId })`
    // puis `AdMob.showInterstitial()` et mettre à jour `this.lastFullscreenAdAt` au dismiss.
    return this.openSimulatedAd('interstitial', placement, 'Pause sponsorisée (simulation)', 2);
  }

  public async showRewarded(placement: string, label = 'Vidéo récompensée'): Promise<AdResult> {
    if (!this.initialized) {
      await this.initialize();
    }

    if (this.activeOverlay) {
      return { shown: false, rewarded: false, reason: 'Une publicité est déjà affichée' };
    }

    // TODO(CODEX): Sur Android natif, écouter `RewardAdPluginEvents.Rewarded` avant
    // d'appeler `AdMob.prepareRewardVideoAd({ adId: ADMOB_CONFIG.rewardedId })`
    // puis `AdMob.showRewardVideoAd()`. Ne retourner `rewarded: true` que sur callback SDK !
    return this.openSimulatedAd('rewarded', placement, label, 3);
  }

  /** Permet de fermer/réclamer la simulation manuellement depuis le modal dev. */
  public completeSimulatedAd(claimReward: boolean): void {
    if (!this.pending || !this.activeOverlay) return;
    const isRewarded = this.activeOverlay.format === 'rewarded';
    const finished = this.pending;
    this.clearTimers(finished);

    if (this.activeOverlay.format === 'interstitial') {
      this.lastFullscreenAdAt = Date.now();
    }

    this.activeOverlay = null;
    this.pending = null;
    this.emit();

    finished.resolve({
      shown: true,
      rewarded: isRewarded ? claimReward : false,
    });
  }

  public cancelSimulatedAd(): void {
    if (!this.pending) return;
    const current = this.pending;
    this.clearTimers(current);
    this.activeOverlay = null;
    this.pending = null;
    this.emit();

    current.resolve({
      shown: true,
      rewarded: false,
      reason: 'Publicité fermée avant la fin',
    });
  }

  private openSimulatedAd(
    format: Exclude<AdFormat, 'banner'>,
    placement: string,
    label: string,
    durationSec: number
  ): Promise<AdResult> {
    return new Promise((resolve) => {
      this.activeOverlay = {
        format,
        placement,
        label,
        durationSec,
        remainingSec: durationSec,
        canSkip: format === 'interstitial',
      };

      const pending: PendingAdResolver = { resolve, timerId: null, intervalId: null };
      this.pending = pending;
      this.emit();

      pending.intervalId = window.setInterval(() => {
        if (!this.activeOverlay) return;
        const nextRemaining = Math.max(0, this.activeOverlay.remainingSec - 1);
        this.activeOverlay = {
          ...this.activeOverlay,
          remainingSec: nextRemaining,
          canSkip: nextRemaining === 0 || format === 'interstitial',
        };
        this.emit();
      }, 1000);

      pending.timerId = window.setTimeout(() => {
        this.completeSimulatedAd(format === 'rewarded');
      }, durationSec * 1000 + 80);
    });
  }

  private clearTimers(pending: PendingAdResolver): void {
    if (pending.intervalId !== null) window.clearInterval(pending.intervalId);
    if (pending.timerId !== null) window.clearTimeout(pending.timerId);
  }
}

export const adManager = new AdManagerService();
