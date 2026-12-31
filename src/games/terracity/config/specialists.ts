import { tr } from '@/i18n';
import type { SpecialistDefinition, SpecialistRarity } from '../types';

export const RARITY_META: Record<
  SpecialistRarity,
  {
    label: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
    badgeBg: string;
    hex: string;
    pullWeight: number;
  }
> = {
  common: {
    label: tr("Commun"),
    bgClass: 'bg-slate-50',
    borderClass: 'border-slate-300',
    textClass: 'text-slate-700',
    badgeBg: 'bg-slate-200 text-slate-800',
    hex: '#64748B',
    pullWeight: 54,
  },
  rare: {
    label: tr("Rare"),
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-300',
    textClass: 'text-sky-700',
    badgeBg: 'bg-sky-100 text-sky-800',
    hex: '#0284C7',
    pullWeight: 30,
  },
  epic: {
    label: tr("Épique"),
    bgClass: 'bg-violet-50',
    borderClass: 'border-violet-300',
    textClass: 'text-violet-700',
    badgeBg: 'bg-violet-100 text-violet-800',
    hex: '#7C3AED',
    pullWeight: 12,
  },
  legendary: {
    label: tr("Légendaire"),
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-400',
    textClass: 'text-amber-700',
    badgeBg: 'bg-amber-100 text-amber-800',
    hex: '#D97706',
    pullWeight: 4,
  },
};

export const SPECIALISTS: readonly SpecialistDefinition[] = [
  // Communs (×1,5)
  {
    id: 'foreman',
    name: tr("Contremaître"),
    role: tr("Organisation de chantier"),
    rarity: 'common',
    baseMultiplier: 1.5,
    flavor: tr("Optimise chaque cycle pour ne perdre aucune seconde."),
    accentHex: '#64748B',
  },
  {
    id: 'rail_inspector',
    name: tr("Contrôleur Ferroviaire"),
    role: tr("Fluidité des lignes"),
    rarity: 'common',
    baseMultiplier: 1.5,
    flavor: tr("Garantit la ponctualité des équipes et des livraisons."),
    accentHex: '#64748B',
  },
  {
    id: 'analyst',
    name: tr("Analyste Junior"),
    role: tr("Prévisions locales"),
    rarity: 'common',
    baseMultiplier: 1.5,
    flavor: tr("Repère immédiatement les meilleurs créneaux rentables."),
    accentHex: '#64748B',
  },

  // Rares (×2 à ×3)
  {
    id: 'chief_engineer',
    name: tr("Ingénieur en Chef"),
    role: tr("Rendement mécanique"),
    rarity: 'rare',
    baseMultiplier: 2,
    flavor: tr("Double la valeur produite grâce à des process calibrés."),
    accentHex: '#0284C7',
  },
  {
    id: 'elite_pilot',
    name: tr("Pilote d’Élite"),
    role: tr("Logistique express"),
    rarity: 'rare',
    baseMultiplier: 2.5,
    flavor: tr("Accélère les connexions stratégiques de toute la cité."),
    accentHex: '#0284C7',
  },
  {
    id: 'strategist',
    name: tr("Officier Stratège"),
    role: tr("Commandement tactique"),
    rarity: 'rare',
    baseMultiplier: 3,
    flavor: tr("Triple l’efficacité du secteur auquel il est affecté."),
    accentHex: '#0284C7',
  },

  // Épiques (×5 à ×10)
  {
    id: 'harbor_director',
    name: tr("Directeur Portuaire"),
    role: tr("Commerce international"),
    rarity: 'epic',
    baseMultiplier: 5,
    flavor: tr("Négocie des contrats d’exportation hors normes."),
    accentHex: '#7C3AED',
  },
  {
    id: 'urban_architect',
    name: tr("Architecte Urbain"),
    role: tr("Design haute valeur"),
    rarity: 'epic',
    baseMultiplier: 7,
    flavor: tr("Transforme n’importe quel quartier en pôle d’attraction."),
    accentHex: '#7C3AED',
  },
  {
    id: 'defense_director',
    name: tr("Directeur de la Défense"),
    role: tr("Sécurité souveraine"),
    rarity: 'epic',
    baseMultiplier: 10,
    flavor: tr("Décuple la performance grâce à une confiance absolue."),
    accentHex: '#7C3AED',
  },

  // Légendaires (×20)
  {
    id: 'aviation_tycoon',
    name: tr("Magnat de l’Aviation"),
    role: tr("Empire mondial"),
    rarity: 'legendary',
    baseMultiplier: 20,
    flavor: tr("Propulse les bénéfices du bâtiment vers des sommets inégalés."),
    accentHex: '#D97706',
  },
  {
    id: 'finance_minister',
    name: tr("Ministre des Finances"),
    role: tr("Maître de la trésorerie"),
    rarity: 'legendary',
    baseMultiplier: 20,
    flavor: tr("Multiplie par vingt chaque cycle grâce à des réformes éclairs."),
    accentHex: '#D97706',
  },
  {
    id: 'industrial_visionary',
    name: tr("Visionnaire Industriel"),
    role: tr("Innovation radicale"),
    rarity: 'legendary',
    baseMultiplier: 20,
    flavor: tr("Fait entrer instantanément n’importe quel secteur dans le futur."),
    accentHex: '#D97706',
  },
] as const;

export const SPECIALIST_BY_ID: Record<string, SpecialistDefinition> = Object.fromEntries(
  SPECIALISTS.map((s) => [s.id, s])
);

export function getSpecialistMultiplier(id: string, rank: number): number {
  const def = SPECIALIST_BY_ID[id];
  if (!def) return 1;
  // Chaque rang supplémentaire augmente le multiplicateur de +25 %
  const scaled = def.baseMultiplier * (1 + Math.max(0, rank - 1) * 0.25);
  return Math.round(scaled * 100) / 100;
}

// Income bonuses add to prestige. Research points keep the original multiplier.
export function specialistIncomeBonus(multiplier:number) {
  return Math.log(multiplier);
}
export function formatSpecialistIncome(multiplier:number) {
  return '+'+Math.round(100*specialistIncomeBonus(multiplier))+'%';
}

export function getCopiesForNextRank(rank: number): number {
  return Math.max(2, rank + 1);
}

export function getCashRecruitCost(totalPulls: number): number {
  return Math.round(140 * Math.pow(1.42, Math.max(0, totalPulls)));
}

export function getDropRateBreakdown(minRarity: SpecialistRarity = 'common'): {
  rarity: SpecialistRarity;
  label: string;
  pct: number;
}[] {
  const allowedOrder: SpecialistRarity[] = ['common', 'rare', 'epic', 'legendary'];
  const minIdx = allowedOrder.indexOf(minRarity);
  const filtered = allowedOrder.filter((_, i) => i >= minIdx);
  const total = filtered.reduce((acc, r) => acc + RARITY_META[r].pullWeight, 0);
  return filtered.map((r) => ({
    rarity: r,
    label: RARITY_META[r].label,
    pct: Math.round((RARITY_META[r].pullWeight / total) * 100),
  }));
}

export function rollSpecialist(minRarity: SpecialistRarity = 'common', random = Math.random): SpecialistDefinition {
  const allowedOrder: SpecialistRarity[] = ['common', 'rare', 'epic', 'legendary'];
  const minIdx = allowedOrder.indexOf(minRarity);
  const candidates = SPECIALISTS.filter(
    (s) => allowedOrder.indexOf(s.rarity) >= minIdx
  );
  const totalWeight = candidates.reduce((acc, s) => acc + RARITY_META[s.rarity].pullWeight, 0);
  let ticket = random() * totalWeight;

  for (const s of candidates) {
    ticket -= RARITY_META[s.rarity].pullWeight;
    if (ticket <= 0) return s;
  }
  return candidates[0];
}
