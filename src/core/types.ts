export type GameId = 'terracity' | 'candivelle';

export type GameStatus = 'available' | 'coming_soon';

export interface GameManifest {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  accentHex: string;
  status: GameStatus;
  implemented: boolean;
  badge?: string;
}

export interface WalletTransaction {
  id: string;
  delta: number;
  reason: string;
  timestamp: number;
}

export type AdFormat = 'banner' | 'interstitial' | 'rewarded';

export type AdConsentStatus = 'unknown' | 'not_required' | 'obtained' | 'denied';

export interface AdResult {
  shown: boolean;
  rewarded: boolean;
  reason?: string;
}

export interface ActiveAdOverlay {
  format: Exclude<AdFormat, 'banner'>;
  placement: string;
  label: string;
  durationSec: number;
  remainingSec: number;
  canSkip: boolean;
}
