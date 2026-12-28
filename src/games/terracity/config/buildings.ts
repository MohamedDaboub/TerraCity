import type { BuildingCategory, BuildingDefinition, BuildingId, BuildingLevels } from '../types';

export const BUILDING_ORDER: readonly BuildingId[] = [
  'residential',
  'commercial',
  'defense',
  'energy',
  'research',
  'cityhall',
] as const;

export const INITIAL_BUILDING_LEVELS: BuildingLevels = {
  residential: 1,
  commercial: 1,
  defense: 0,
  energy: 0,
  research: 0,
  cityhall: 1,
};

export interface CategoryTab {
  id: BuildingCategory;
  label: string;
}

export const CATEGORY_TABS: readonly CategoryTab[] = [
  { id: 'all', label: 'Tous' },
  { id: 'population', label: 'Population' },
  { id: 'economy', label: 'Économie' },
  { id: 'defense', label: 'Défense' },
  { id: 'infrastructure', label: 'Infrastructures' },
  { id: 'research', label: 'Recherche' },
] as const;

/**
 * Définition des 6 bâtiments cliquables sur la maquette 3D.
 * Les coordonnées sont calibrées pour éviter tout chevauchement avec la rivière
 * qui traverse le sud du plateau autour de `z ≈ 1.85 + 0.35 * sin(x * 0.55)`.
 *
 * TODO(CODEX): Pour remplacer un bâtiment procédural par un fichier `.glb` (Meshy/Tripo3D),
 * déposer le fichier dans `public/models/terracity/` puis renseigner `modelUrl` ou `modelUrls`.
 */
export const BUILDINGS: Record<BuildingId, BuildingDefinition> = {
  residential: {
    id: 'residential',
    name: 'Quartier Résidentiel',
    shortName: 'Résidentiel',
    category: 'population',
    categoryLabel: 'Population',
    description: 'Logements lumineux qui font croître la ville et débloquent les 4 Ères.',
    roleSummary: 'Débloque les seuils d’Ère',
    accentHex: '#0EA5E9',
    baseCost: 15,
    growth: 1.32,
    position: [-3.35, 0, -0.3],
    rotationY: 0.14,
    footprint: [2.25, 2.05],
    // modelUrls: { 1: '/models/terracity/residential_t1.glb' },
  },
  commercial: {
    id: 'commercial',
    name: 'Zone Commerciale',
    shortName: 'Banque',
    category: 'economy',
    categoryLabel: 'Économie',
    description: 'Marchés, boutiques et tours financières qui génèrent le cœur de vos $/s.',
    roleSummary: 'Revenus passifs $/s',
    accentHex: '#F59E0B',
    baseCost: 25,
    growth: 1.34,
    position: [3.3, 0, -0.2],
    rotationY: -0.18,
    footprint: [2.2, 2.05],
  },
  defense: {
    id: 'defense',
    name: 'Ministère de la Défense',
    shortName: 'Défense',
    category: 'defense',
    categoryLabel: 'Défense',
    description: 'Neutralise les incidents et active un bonus ×1,5 dès 80 % de sécurité.',
    roleSummary: 'Radar actif dès Niv. 5',
    accentHex: '#10B981',
    baseCost: 60,
    growth: 1.36,
    position: [-2.35, 0, -3.55],
    rotationY: 0.25,
    footprint: [2.15, 1.95],
  },
  energy: {
    id: 'energy',
    name: 'Centrale Énergétique',
    shortName: 'Énergie',
    category: 'infrastructure',
    categoryLabel: 'Infrastructures',
    description: 'Réduit le coût de toutes les améliorations (-3 % / niv., max -35 %).',
    roleSummary: 'Réduit les coûts & +8 %/niv.',
    accentHex: '#06B6D4',
    baseCost: 85,
    growth: 1.38,
    position: [-2.35, 0, 3.65],
    rotationY: -0.1,
    footprint: [2.25, 1.95],
  },
  research: {
    id: 'research',
    name: 'Centre de Recherche',
    shortName: 'Recherche',
    category: 'research',
    categoryLabel: 'Recherche',
    description: 'Bonus permanent +14 % $/s par niveau et +30 min de gains hors-ligne.',
    roleSummary: 'Bonus permanent & hors-ligne',
    accentHex: '#8B5CF6',
    baseCost: 120,
    growth: 1.4,
    position: [2.35, 0, -3.45],
    rotationY: -0.22,
    footprint: [2.1, 1.95],
  },
  cityhall: {
    id: 'cityhall',
    name: 'Hôtel de Ville',
    shortName: 'Mairie',
    category: 'infrastructure',
    categoryLabel: 'Infrastructures',
    description: 'Cœur administratif central qui amplifie revenus, population et sécurité.',
    roleSummary: 'Bonus global de la cité',
    accentHex: '#F97316',
    baseCost: 200,
    growth: 1.44,
    position: [0, 0, -0.55],
    rotationY: 0,
    footprint: [2.4, 2.2],
  },
};

export const BUILDING_LIST: readonly BuildingDefinition[] = BUILDING_ORDER.map(
  (id) => BUILDINGS[id]
);
