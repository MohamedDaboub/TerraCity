import { tr } from '@/i18n';
import type { ResearchNodeDefinition } from '../types';

export const RESEARCH_TREE: readonly ResearchNodeDefinition[] = [
  {
    id: 'production_speed_1',
    name: tr("Cadences optimisées"),
    description: tr("Accélère de +25 % la vitesse de production de tous les bâtiments."),
    costRp: 12,
    effectLabel: tr("Vitesse +25 %"),
    accentHex: '#0EA5E9',
  },
  {
    id: 'cost_reduction_1',
    name: tr("Achats groupés"),
    description: tr("Réduit durablement le coût de toutes les améliorations de -15 %."),
    costRp: 24,
    effectLabel: tr("Coûts -15 %"),
    accentHex: '#10B981',
    requires: 'production_speed_1',
  },
  {
    id: 'train_express',
    name: tr("Logistique Express"),
    description: tr("Booste les revenus de la Gare, du Port et de l’Aéroport de +50 % et la vitesse du train."),
    costRp: 38,
    effectLabel: tr("Transports +50 %"),
    accentHex: '#EF4444',
    requires: 'production_speed_1',
  },
  {
    id: 'offline_extension',
    name: tr("Veille automatisée"),
    description: tr("Augmente de 15 points le rendement des Managers pendant vos absences."),
    costRp: 55,
    effectLabel: tr("Rendement hors ligne +15 pts"),
    accentHex: '#8B5CF6',
    requires: 'cost_reduction_1',
  },
  {
    id: 'extra_specialist_slot',
    name: tr("Double affectation"),
    description: tr("Débloque immédiatement le 2e emplacement Spécialiste sur TOUS les bâtiments."),
    costRp: 80,
    effectLabel: tr("+1 slot Spécialiste"),
    accentHex: '#F59E0B',
    requires: 'train_express',
  },
  {
    id: 'global_boom',
    name: tr("Économie de Capitale"),
    description: tr("Augmente définitivement tous les revenus de TerraCity de +60 %."),
    costRp: 130,
    effectLabel: tr("Revenus +60 %"),
    accentHex: '#F97316',
    requires: 'offline_extension',
  },
] as const;

export const RESEARCH_BY_ID: Record<ResearchNodeDefinition['id'], ResearchNodeDefinition> =
  Object.fromEntries(RESEARCH_TREE.map((node) => [node.id, node])) as Record<
    ResearchNodeDefinition['id'],
    ResearchNodeDefinition
  >;
