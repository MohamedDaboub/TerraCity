import type { CityEvent } from '../types';
import { DEFENSE_EVENT_SHIELD_THRESHOLD } from './formulas';

function makeEventId(): string {
  return `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const DEFENSE_NEUTRALIZED_SCENARIOS = [
  {
    title: 'Incident neutralisé',
    message: 'Le Ministère de la Défense a bloqué une cyber-intrusion bancaire.',
  },
  {
    title: 'Sûreté exemplaire',
    message: 'Une panne de signalisation a été contenue avant de ralentir le trafic.',
  },
  {
    title: 'Audit de sécurité réussi',
    message: 'La ville reçoit une prime civique pour sa protection optimale.',
  },
] as const;

const SECURITY_ALERT_SCENARIOS = [
  {
    title: 'Alerte sécurité',
    message: 'Défense insuffisante : des perturbations freinent les revenus (-20 %).',
  },
  {
    title: 'Perturbation du réseau',
    message: 'Des incidents locaux ralentissent les commerces. Renforcez la Défense !',
  },
] as const;

const ECONOMIC_SCENARIOS = [
  {
    title: 'Marché florissant',
    message: 'Les commerçants attirent de nouveaux visiteurs (+25 % $/s).',
  },
  {
    title: 'Foire régionale',
    message: 'L’affluence dope temporairement la fiscalité locale (+25 % $/s).',
  },
] as const;

export function generateRandomCityEvent(
  defensePct: number,
  incomePerSec: number
): CityEvent {
  const roll = Math.random();
  const baseReward = Math.max(85, Math.round(incomePerSec * 24));

  // 50 % d'événements liés à la Défense
  if (roll < 0.5) {
    if (defensePct >= DEFENSE_EVENT_SHIELD_THRESHOLD) {
      const pick =
        DEFENSE_NEUTRALIZED_SCENARIOS[
          Math.floor(Math.random() * DEFENSE_NEUTRALIZED_SCENARIOS.length)
        ];
      return {
        id: makeEventId(),
        kind: 'defense_neutralized',
        title: pick.title,
        message: pick.message,
        cashDelta: Math.round(baseReward * 1.25),
        incomeMultiplier: 1,
        durationSec: 12,
        remainingSec: 12,
        resolvedByDefense: true,
        canResolveEarly: false,
        resolveCost: 0,
      };
    }

    const pick =
      SECURITY_ALERT_SCENARIOS[Math.floor(Math.random() * SECURITY_ALERT_SCENARIOS.length)];
    return {
      id: makeEventId(),
      kind: 'security_alert',
      title: pick.title,
      message: pick.message,
      cashDelta: 0,
      incomeMultiplier: 0.8,
      durationSec: 25,
      remainingSec: 25,
      resolvedByDefense: false,
      canResolveEarly: true,
      resolveCost: Math.max(30, Math.round(incomePerSec * 8)),
    };
  }

  // 28 % boom économique temporaire
  if (roll < 0.78) {
    const pick = ECONOMIC_SCENARIOS[Math.floor(Math.random() * ECONOMIC_SCENARIOS.length)];
    return {
      id: makeEventId(),
      kind: 'economic_boom',
      title: pick.title,
      message: pick.message,
      cashDelta: 0,
      incomeMultiplier: 1.25,
      durationSec: 30,
      remainingSec: 30,
      resolvedByDefense: false,
      canResolveEarly: false,
      resolveCost: 0,
    };
  }

  // 22 % subvention civique instantanée
  return {
    id: makeEventId(),
    kind: 'civic_grant',
    title: 'Subvention civique',
    message: 'La région récompense le dynamisme de votre cité par une dotation directe.',
    cashDelta: baseReward,
    incomeMultiplier: 1,
    durationSec: 10,
    remainingSec: 10,
    resolvedByDefense: false,
    canResolveEarly: false,
    resolveCost: 0,
  };
}
