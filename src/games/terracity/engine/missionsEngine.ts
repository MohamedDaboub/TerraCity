import { tr } from '@/i18n';
import { z } from 'zod';
import { evaluateSafeOfflineSeconds } from '@core/security/antiCheat';
const DAY = 86400000;
export type Period = 'day' | 'week';
const blank = () => ({
  levels: 0,
  harvest: 0,
  powers: 0,
  chests: 0,
  boosts: 0,
  earned: 0,
  dailies: 0,
  prestige: 0,
  defense: 0,
});
type Counts = ReturnType<typeof blank>;
export const goals = {
  day: [
    ['levels', 15, tr("Améliorer 15 niveaux de bâtiments")],
    ['harvest', 20, tr("Récolter 20 cycles")],
    ['powers', 1, tr("Activer un pouvoir de manager")],
    ['chests', 1, tr("Ouvrir un coffre de spécialiste")],
    ['boosts', 1, tr("Activer le boost vidéo")],
  ],
  week: [
    ['levels', 150, tr("Construire ou améliorer 150 niveaux")],
    ['earned', 1000000, tr("Gagner 1,00 M $")],
    ['dailies', 10, tr("Terminer 10 missions du jour")],
    ['prestige', 1, tr("Entrer en bourse")],
    ['powers', 5, tr("Utiliser 5 pouvoirs")],
    ['defense', 80, tr("Atteindre 80 % de défense")],
  ],
} as const;
export const milestones = {
  day: [
    [2, '500 $'],
    [4, tr("15 Hub")],
    [5, tr("Rare+")],
  ],
  week: [
    [2, tr("60 Hub")],
    [4, tr("Saut +4 h")],
    [6, tr("Épique+")],
  ],
} as const;
const n = z.number().nonnegative();
const periodSchema = z.strictObject({
  end: z.int().positive(),
  claimed: z.array(z.int().min(0).max(2)).max(3),
  counts: z.strictObject({
    levels: n,
    harvest: n,
    powers: n,
    chests: n,
    boosts: n,
    earned: n,
    dailies: n,
    prestige: n,
    defense: n,
  }),
});
export const missionsSchema = z.strictObject({
  now: n,
  blocked: z.boolean(),
  day: periodSchema,
  week: periodSchema,
});
export type Missions = z.infer<typeof missionsSchema>;
function fresh(period: Period, now: number) {
  const day = Math.floor(now / DAY);
  const end = period === 'day' ? day + 1 : day + 7 - ((day + 3) % 7);
  return { end: end * DAY, claimed: [] as number[], counts: blank() };
}
export function initMissions(now = Date.now()): Missions {
  return { now, blocked: false, day: fresh('day', now), week: fresh('week', now) };
}
export function completed(m: Missions, p: Period) {
  return goals[p].filter(([key, target]) => m[p].counts[key] >= target).length;
}
export function ready(m: Missions, p: Period, tier: number) {
  const threshold = milestones[p][tier]?.[0];
  return (
    !m.blocked && threshold !== undefined && !m[p].claimed.includes(tier) && completed(m, p) >= threshold
  );
}
export function available(m: Missions) {
  return (['day', 'week'] as const).reduce(
    (sum, p) => sum + milestones[p].filter((_, i) => ready(m, p, i)).length,
    0
  );
}
// Pendant une session, le temps monotone sert de référence, même après un passage en arrière-plan.
export function stepMissions(
  prev: Missions,
  wall: number,
  elapsedMs: number | null,
  delta: Partial<Counts> = {}
): Missions {
  const invalid = evaluateSafeOfflineSeconds(prev.now, wall, 7200).clockTampered;
  const expected = prev.now + Math.max(0, elapsedMs ?? 0);
  const blocked = invalid || ((elapsedMs !== null || prev.blocked) && Math.abs(wall - expected) > 5000);
  const now = elapsedMs === null && !blocked ? Math.max(wall, prev.now) : expected;
  const m = { now, blocked, day: prev.day, week: prev.week };
  for (const p of ['day', 'week'] as const) {
    if (!blocked && now >= prev[p].end) m[p] = fresh(p, now);
  }
  const before = completed(m, 'day');
  for (const p of ['day', 'week'] as const) {
    const counts = { ...m[p].counts };
    for (const key of Object.keys(delta) as (keyof Counts)[]) {
      const value = delta[key] ?? 0;
      counts[key] = key === 'defense' ? Math.max(value, counts[key]) : counts[key] + Math.max(0, value);
    }
    m[p] = { ...m[p], counts };
  }
  m.week.counts.dailies += completed(m, 'day') - before;
  return m;
}
export function countdown(ms: number, period: Period) {
  const sec = Math.max(0, Math.ceil(ms / 1000)),
    hours = Math.floor(sec / 3600);
  const pad = (v: number) => String(v).padStart(2, '0');
  return period === 'week'
    ? tr('{}j {}h', Math.floor(hours / 24), pad(hours % 24))
    : pad(hours) + ':' + pad(Math.floor(sec / 60) % 60) + ':' + pad(sec % 60);
}
