import { hmac } from '@noble/hashes/hmac.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';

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
function legacySignature(payloadJson: string, savedAt: number): string {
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

// Contrôle d’intégrité local. Une autorité distante reste nécessaire contre un client modifié.
function keyFor(key: string, create: boolean) {
  const name = key + '_integrity';
  let secret = window.localStorage.getItem(name);
  if (!secret && create) {
    secret = bytesToHex(crypto.getRandomValues(new Uint8Array(32)));
    window.localStorage.setItem(name, secret);
  }
  return secret ? hexToBytes(secret) : null;
}

function computeIntegritySignature(
  secret: Uint8Array,
  key: string,
  version: number,
  savedAt: number,
  payload: unknown
) {
  const message = JSON.stringify([key, version, savedAt, payload]);
  return bytesToHex(hmac(sha256, secret, utf8ToBytes(message)));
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
    const secret = keyFor(key, true)!;
    const envelope: SignedEnvelope<T> = {
      payload,
      version,
      savedAt: now,
      lastRealTimestamp: now,
      signature: computeIntegritySignature(secret, key, version, now, payload),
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

function tryVerifyEnvelope<T>(
  key: string,
  raw: string | null
): { payload: T; lastRealTimestamp: number } | null {
  if (!raw) return null;
  try {
    const env = JSON.parse(raw) as Partial<SignedEnvelope<T>>;
    if (
      !env ||
      env.payload === undefined ||
      typeof env.savedAt !== 'number' ||
      typeof env.signature !== 'string'
    ) {
      return null;
    }
    if (
      !Number.isSafeInteger(env.savedAt) ||
      env.savedAt !== env.lastRealTimestamp ||
      typeof env.version !== 'number'
    )
      return null;
    const secret = keyFor(key, false);
    // Migration unique des villes v5. Une fois la clé créée, aucune rétrogradation possible.
    if (!secret && (env.version !== 5 || key !== 'terracite_game_terracity_v5')) return null;
    const expected = secret
      ? computeIntegritySignature(secret, key, env.version, env.savedAt, env.payload)
      : legacySignature(JSON.stringify(env.payload), env.savedAt);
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
    const verified = tryVerifyEnvelope<T>(key, primaryRaw);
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
    const backupVerified = tryVerifyEnvelope<T>(key, backupRaw);
    if (backupVerified && backupRaw) {
      window.localStorage.setItem(key, backupRaw);
      return {
        payload: backupVerified.payload,
        lastRealTimestamp: backupVerified.lastRealTimestamp,
        tampered: true,
        restoredFromBackup: true,
      };
    }

    return {
      payload: null,
      lastRealTimestamp: null,
      tampered: !!(primaryRaw || backupRaw),
      restoredFromBackup: false,
    };
  } catch {
    return { payload: null, lastRealTimestamp: null, tampered: true, restoredFromBackup: false };
  }
}

export const OFFLINE_LIMIT_SEC = 7200;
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
  if (!Number.isFinite(deltaSec) || deltaSec < -5) {
    return { safeElapsedSec: 0, clockTampered: true };
  }
  // Saut extrême incohérent (> 30 jours) → plafond strict sécurisé
  if (deltaSec > MAX_PLAUSIBLE_ABSENCE_SEC) {
    return { safeElapsedSec: 0, clockTampered: true };
  }
  return {
    safeElapsedSec: Math.min(OFFLINE_LIMIT_SEC, maxAllowedSec, Math.max(0, Math.floor(deltaSec))),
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

// Domaine distinct des clés locales. Ce contrôle portable détecte les modifications
// manuelles mais ne peut pas authentifier un client hostile sans service distant.
export function transferSignature(payload: unknown): string {
  return computeIntegritySignature(utf8ToBytes(INTEGRITY_SALT), 'terracity-transfer', 1, 0, payload);
}
