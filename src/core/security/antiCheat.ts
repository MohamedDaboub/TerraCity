const INTEGRITY_SALT = 'TC_HUB_SIG_V5_94F2A1_SECURE';

/**
 * Séparation stricte Dev / Prod.
 * En production (`import.meta.env.PROD === true`), les outils de test/triche sont TOUJOURS désactivés.
 * En développement, il faut explicitement définir `VITE_ENABLE_DEV_TOOLS=true` dans `.env.local`.
 */
export function isDevToolsEnabled(): boolean {
  if (import.meta.env.PROD) return false;
  return import.meta.env.VITE_ENABLE_DEV_TOOLS === 'true';
}

/** Hash FNV-1a double-mix avec sel applicatif pour détecter les altérations manuelles de localStorage. */
export function computeIntegritySignature(payloadJson: string, savedAt: number): string {
  const input = `${INTEGRITY_SALT}|${savedAt}|${payloadJson}|${INTEGRITY_SALT.split('').reverse().join('')}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + ((i * 31) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export interface SignedEnvelope<T> {
  payload: T;
  version: number;
  savedAt: number;
  lastRealTimestamp: number;
  signature: string;
}

export function writeSignedStorage<T>(key: string, backupKey: string, version: number, payload: T): void {
  try {
    const now = Date.now();
    const payloadJson = JSON.stringify(payload);
    const envelope: SignedEnvelope<T> = {
      payload,
      version,
      savedAt: now,
      lastRealTimestamp: now,
      signature: computeIntegritySignature(payloadJson, now),
    };
    const serialized = JSON.stringify(envelope);
    window.localStorage.setItem(key, serialized);
    window.localStorage.setItem(backupKey, serialized);
  } catch {
    // Stockage saturé : ne pas interrompre la boucle de jeu
  }
}

export interface SignedLoadResult<T> {
  payload: T | null;
  lastRealTimestamp: number | null;
  tampered: boolean;
  restoredFromBackup: boolean;
}

function tryVerifyEnvelope<T>(raw: string | null): { payload: T; lastRealTimestamp: number } | null {
  if (!raw) return null;
  try {
    const env = JSON.parse(raw) as Partial<SignedEnvelope<T>>;
    if (!env || env.payload === undefined || typeof env.savedAt !== 'number' || typeof env.signature !== 'string') {
      return null;
    }
    const payloadJson = JSON.stringify(env.payload);
    const expected = computeIntegritySignature(payloadJson, env.savedAt);
    if (env.signature !== expected) {
      return null;
    }
    return {
      payload: env.payload,
      lastRealTimestamp: typeof env.lastRealTimestamp === 'number' ? env.lastRealTimestamp : env.savedAt,
    };
  } catch {
    return null;
  }
}

/**
 * Lit et vérifie l'intégrité cryptographique légère de la sauvegarde signée.
 * En cas d'altération manuelle (ex: modification du budget dans localStorage),
 * rejette la charge altérée et restaure automatiquement le dernier snapshot valide.
 */
export function readSignedStorage<T>(key: string, backupKey: string): SignedLoadResult<T> {
  try {
    const primaryRaw = window.localStorage.getItem(key);
    if (!primaryRaw) {
      return { payload: null, lastRealTimestamp: null, tampered: false, restoredFromBackup: false };
    }

    const verified = tryVerifyEnvelope<T>(primaryRaw);
    if (verified) {
      return {
        payload: verified.payload,
        lastRealTimestamp: verified.lastRealTimestamp,
        tampered: false,
        restoredFromBackup: false,
      };
    }

    // Sauvegarde principale altérée → tentative de restauration du backup valide
    const backupRaw = window.localStorage.getItem(backupKey);
    const backupVerified = tryVerifyEnvelope<T>(backupRaw);
    if (backupVerified && backupRaw) {
      window.localStorage.setItem(key, backupRaw);
      return {
        payload: backupVerified.payload,
        lastRealTimestamp: backupVerified.lastRealTimestamp,
        tampered: true,
        restoredFromBackup: true,
      };
    }

    return { payload: null, lastRealTimestamp: null, tampered: true, restoredFromBackup: false };
  } catch {
    return { payload: null, lastRealTimestamp: null, tampered: true, restoredFromBackup: false };
  }
}

const MAX_PLAUSIBLE_ABSENCE_SEC = 30 * 24 * 3600;

/**
 * Protection anti-changement d'horloge (clock tampering).
 * Refuse tout gain hors-ligne si l'horloge système a reculé ou sauté de façon incohérente.
 */
export function evaluateSafeOfflineSeconds(
  lastRealTimestamp: number | null,
  nowMs: number,
  maxAllowedSec: number
): { safeElapsedSec: number; clockTampered: boolean } {
  if (lastRealTimestamp === null || !Number.isFinite(lastRealTimestamp)) {
    return { safeElapsedSec: 0, clockTampered: false };
  }
  const deltaSec = (nowMs - lastRealTimestamp) / 1000;
  // Horloge reculée (plus de 5s de tolérance NTP)
  if (deltaSec < -5) {
    return { safeElapsedSec: 0, clockTampered: true };
  }
  // Saut extrême incohérent (> 30 jours) → plafond strict sécurisé
  if (deltaSec > MAX_PLAUSIBLE_ABSENCE_SEC) {
    return { safeElapsedSec: Math.min(maxAllowedSec, 3600), clockTampered: true };
  }
  return {
    safeElapsedSec: Math.min(maxAllowedSec, Math.max(0, Math.floor(deltaSec))),
    clockTampered: false,
  };
}

/** Vérifie si un cooldown anti-spam (`nextAvailableAt`) est expiré. */
export function isCooldownReady(nextAvailableAt: number | undefined, nowMs = Date.now()): boolean {
  if (!nextAvailableAt || !Number.isFinite(nextAvailableAt)) return true;
  return nowMs >= nextAvailableAt;
}

export function getCooldownRemainingSec(nextAvailableAt: number | undefined, nowMs = Date.now()): number {
  if (!nextAvailableAt || !Number.isFinite(nextAvailableAt)) return 0;
  return Math.max(0, Math.ceil((nextAvailableAt - nowMs) / 1000));
}
