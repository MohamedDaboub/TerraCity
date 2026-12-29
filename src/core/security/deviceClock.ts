import { Capacitor, registerPlugin } from '@capacitor/core';
import { readSignedStorage, writeSignedStorage } from './antiCheat';

type Sample = { boot: number; uptime: number; wall: number };
const clock = registerPlugin<{ sample(): Promise<Sample> }>('TerraClock');
const key = 'terracity_device_clock_v1';
let anchor: { now: number; sampledAt: number } | null = null;

// elapsedRealtime inclut la veille profonde. La référence appartient au téléphone,
// elle n'est jamais copiée dans une sauvegarde transférable.
export function estimateWall(previous: Sample | null, current: Sample) {
  if (!previous || current.boot < 0 || current.boot !== previous.boot || current.uptime < previous.uptime)
    return current.wall;
  return previous.wall + (current.uptime - previous.uptime);
}

export async function syncDeviceClock() {
  if (Capacitor.getPlatform() !== 'android') return;
  try {
    const sample = await clock.sample();
    const sampledAt = performance.now();
    const old = readSignedStorage<Sample>(key, key + '_backup').payload;
    const now = estimateWall(old, sample);
    anchor = { now, sampledAt };
    if (sample.boot >= 0 && (!old || old.boot !== sample.boot || sample.uptime < old.uptime))
      writeSignedStorage(key, key + '_backup', 1, sample);
  } catch {
    // Conserver les vérifications web si ce modèle Android refuse le compteur.
    anchor = null;
  }
}

export function deviceNow(): number | null {
  return anchor ? Math.round(anchor.now + performance.now() - anchor.sampledAt) : null;
}
