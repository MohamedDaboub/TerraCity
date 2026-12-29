import { tr } from '@/i18n';
import { AdMob, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';
import type { ActiveAdOverlay, AdConsentStatus, AdFormat, AdResult } from '../types';

import { ADMOB_CONFIG, android, isTestUnit } from './adConfig';
export { ADMOB_CONFIG } from './adConfig';

export interface AdSnapshot {
  initialized: boolean;
  notice: string | null;
  privacyRequired: boolean;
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

class AdManagerService {
  private setup?: Promise<void>;
  private busy = false;
  private notice: string | null = null;
  private privacyRequired = false;
  private noticeTimer?: number;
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
      notice: this.notice,
      privacyRequired: this.privacyRequired,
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

  public async initialize(): Promise<void> {
    if (this.initialized) return;
    if (!this.setup) {
      this.setup = this.start()
        .catch(() => {
          this.consentStatus = 'unknown';
        })
        .finally(() => {
          this.setup = undefined;
          this.emit();
        });
    }
    await this.setup;
  }

  private async start() {
    if (android) {
      let info = await AdMob.requestConsentInfo();
      if (info.status === 'REQUIRED' && info.isConsentFormAvailable) {
        info = await AdMob.showConsentForm();
      }
      this.privacyRequired = info.privacyOptionsRequirementStatus === 'REQUIRED';
      if (!info.canRequestAds) {
        this.consentStatus = 'denied';
        return;
      }
      this.consentStatus = info.status === 'NOT_REQUIRED' ? 'not_required' : 'obtained';
      await AdMob.initialize({
        initializeForTesting: [
          ADMOB_CONFIG.bannerId,
          ADMOB_CONFIG.interstitialId,
          ADMOB_CONFIG.rewardedId,
        ].every(isTestUnit),
      });
    } else if (ADMOB_CONFIG.isSimulationMode) {
      this.consentStatus = 'not_required';
    } else return;
    this.initialized = true;
  }

  public async privacyOptions() {
    if (!android) {
      this.unavailable(tr("Simulation web · aucune annonce personnalisée."));
      return;
    }
    if (this.busy) return;
    await this.initialize();
    if (!this.privacyRequired) {
      this.unavailable(tr("Aucun formulaire de préférences disponible pour le moment."));
      return;
    }
    try {
      await AdMob.showPrivacyOptionsForm();
      this.initialized = false;
      await this.initialize();
    } catch {
      this.unavailable(tr("Options de confidentialité indisponibles."));
    }
  }

  private unavailable(reason: string): AdResult {
    this.notice = reason;
    this.emit();
    window.clearTimeout(this.noticeTimer);
    this.noticeTimer = window.setTimeout(() => {
      this.notice = null;
      this.emit();
    }, 3500);
    return { shown: false, rewarded: false, reason };
  }

  public async showRewarded(placement: string, label = tr("Vidéo récompensée")): Promise<AdResult> {
    if (this.activeOverlay || this.busy) return { shown: false, rewarded: false, reason: tr("Vidéo en cours") };
    this.busy = true;
    try {
      await this.initialize();
      if (ADMOB_CONFIG.isSimulationMode) {
        return await this.openSimulatedAd('rewarded', placement, label, 3);
      }
      if (!android) return this.unavailable(tr("Vidéos disponibles dans l’application Android."));
      if (!this.initialized)
        return this.unavailable(tr("Publicité indisponible. Vérifiez votre connexion ou vos préférences."));
      const adId = ADMOB_CONFIG.rewardedId;
      await AdMob.prepareRewardVideoAd({ adId, isTesting: isTestUnit(adId) });
      // AdMob 9.1.2 résout cette promesse dans onUserEarnedReward et rejette à la fermeture anticipée.
      const reward = await AdMob.showRewardVideoAd({ adId });
      this.lastFullscreenAdAt = Date.now();
      return { shown: true, rewarded: reward?.amount > 0 };
    } catch (error) {
      if ((error as { code?: string })?.code === 'REWARDED_AD_CANCELLED') {
        this.lastFullscreenAdAt = Date.now();
        return { shown: true, rewarded: false };
      }
      return this.unavailable(tr("Vidéo indisponible pour le moment. Réessayez plus tard."));
    } finally {
      this.busy = false;
    }
  }

  private bannerQueue = Promise.resolve();
  public banner(show: boolean) {
    this.bannerQueue = this.bannerQueue
      .then(async () => {
        if (show === this.bannerVisible) return;
        if (show) {
          await this.initialize();
          if (!this.initialized) return;
          const adId = ADMOB_CONFIG.bannerId;
          if (android)
            await AdMob.showBanner({
              adId,
              isTesting: isTestUnit(adId),
              position: BannerAdPosition.BOTTOM_CENTER,
              adSize: BannerAdSize.BANNER,
            });
        } else if (android) await AdMob.removeBanner();
        this.bannerVisible = show;
        this.emit();
      })
      .catch(() => {
        this.bannerVisible = false;
        this.emit();
      });
    return this.bannerQueue;
  }

  public async showInterstitial(placement: string): Promise<AdResult> {
    const skipped = { shown: false, rewarded: false };
    if (this.busy || this.activeOverlay || this.getInterstitialCooldownRemainingSec()) return skipped;
    this.busy = true;
    try {
      await this.initialize();
      if (!this.initialized) return skipped;
      if (ADMOB_CONFIG.isSimulationMode)
        return await this.openSimulatedAd('interstitial', placement, tr("Pause sponsorisée (simulation)"), 2);
      const adId = ADMOB_CONFIG.interstitialId;
      await AdMob.prepareInterstitial({ adId, isTesting: isTestUnit(adId) });
      await AdMob.showInterstitial({ adId });
      this.lastFullscreenAdAt = Date.now();
      return { shown: true, rewarded: false };
    } catch {
      return skipped;
    } finally {
      this.busy = false;
    }
  }

  /** Permet de fermer/réclamer la simulation manuellement depuis le modal dev. */
  public completeSimulatedAd(claimReward: boolean): void {
    if (!ADMOB_CONFIG.isSimulationMode || !this.pending || !this.activeOverlay) return;
    if (claimReward && this.activeOverlay.remainingSec > 0) return;
    const isRewarded = this.activeOverlay.format === 'rewarded';
    const finished = this.pending;
    this.clearTimers(finished);

    this.lastFullscreenAdAt = Date.now();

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
    this.lastFullscreenAdAt = Date.now();
    const current = this.pending;
    this.clearTimers(current);
    this.activeOverlay = null;
    this.pending = null;
    this.emit();

    current.resolve({
      shown: true,
      rewarded: false,
      reason: tr("Publicité fermée avant la fin"),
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

      pending.timerId = window.setTimeout(
        () => {
          if (this.activeOverlay) this.activeOverlay = { ...this.activeOverlay, remainingSec: 0 };
          this.completeSimulatedAd(format === 'rewarded');
        },
        durationSec * 1000 + 80
      );
    });
  }

  private clearTimers(pending: PendingAdResolver): void {
    if (pending.intervalId !== null) window.clearInterval(pending.intervalId);
    if (pending.timerId !== null) window.clearTimeout(pending.timerId);
  }
}

export const adManager = new AdManagerService();
