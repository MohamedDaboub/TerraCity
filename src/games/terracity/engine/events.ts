import { tr } from '@/i18n';
import type { CityEvent } from '../types';
import { DEFENSE_EVENT_SHIELD_THRESHOLD } from './formulas';

function makeEventId(): string {
  return `evt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const DEFENSE_NEUTRALIZED_SCENARIOS = [
  {
    title: tr("Incident neutralisé"),
    message: tr("Le Ministère de la Défense a bloqué une intrusion informatique."),
  },
  {
    title: tr("Sûreté exemplaire"),
    message: tr("Trafic sécurisé sans retard : la ville perçoit une prime civique."),
  },
] as const;

const SECURITY_ALERT_SCENARIOS = [
  {
    title: tr("Alerte sécurité"),
    message: tr("Défense faible : les bénéfices ralentissent (-20 %). Renforcez le Ministère !"),
  },
  {
    title: tr("Perturbation locale"),
    message: tr("Des incidents freinent les échanges commerciaux (-20 %)."),
  },
] as const;

const ECONOMIC_SCENARIOS = [
  {
    title: tr("Affluence touristique"),
    message: tr("Les visiteurs font décoller les recettes (+25 % pendant 30 s)."),
  },
  {
    title: tr("Marché florissant"),
    message: tr("Forte demande sur les transports et commerces (+25 %)."),
  },
] as const;

export function generateRandomCityEvent(
  defensePct: number,
  referencePerSec: number
): CityEvent {
  const roll = Math.random();
  const baseReward = Math.max(120, Math.round(referencePerSec * 22));

  if (roll < 0.45) {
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
        cashDelta: Math.round(baseReward * 1.3),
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
      resolveCost: Math.max(40, Math.round(referencePerSec * 8)),
    };
  }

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

  return {
    id: makeEventId(),
    kind: 'civic_grant',
    title: tr("Subvention régionale"),
    message: tr("Dotation directe pour récompenser l’expansion de TerraCity."),
    cashDelta: baseReward,
    incomeMultiplier: 1,
    durationSec: 10,
    remainingSec: 10,
    resolvedByDefense: false,
    canResolveEarly: false,
    resolveCost: 0,
  };
}
