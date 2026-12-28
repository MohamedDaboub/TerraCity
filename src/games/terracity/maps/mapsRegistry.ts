import type { BuildingId } from '../types';

export type MapId = 'valley' | 'bay' | 'plateau';
export type BiomeKind = 'temperate' | 'coastal' | 'arid';
export type EnvPreset = 'park' | 'sunset' | 'city';

export interface MapBuildingPlacement {
  position: [number, number, number];
  rotationY: number;
}

export interface MapBiomeConfig {
  kind: BiomeKind;
  grassBase: string;
  grassSecondary: string;
  rockColor: string;
  sandColor: string;
  mountainColor: string;
  mountainSnow: string;
  waterShallow: string;
  waterDeep: string;
  treePrimary: string;
  treeSecondary: string;
  treeAccent: string;
  treeDensity: number;
  skyTurbidity: number;
  skyRayleigh: number;
  skyMieCoefficient: number;
  skyMieDirectionalG: number;
  sunElevation: number;
  sunAzimuth: number;
  sunColor: string;
  sunIntensity: number;
  fogColor: string;
  fogDensity: number;
  envPreset: EnvPreset;
  envIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  /** Type de plan d'eau : rivière traversante ('river') ou océan côtier ('ocean') ou lac tech ('basin') */
  waterMode: 'river' | 'ocean' | 'basin';
  riverZ: number;
  riverWidth: number;
}

export interface MapDefinition {
  id: MapId;
  name: string;
  subtitle: string;
  description: string;
  bonusLabel: string;
  bonusDescription: string;
  accentHex: string;
  unlockByDefault: boolean;
  unlockEraRequired?: { mapId: MapId; eraId: 1 | 2 | 3 | 4 };
  unlockHubCost?: number;
  comingSoon?: boolean;
  allowDevTestUnlock?: boolean;
  startingBudget: number;
  biome: MapBiomeConfig;
  /** Disposition spacieuse des 9 bâtiments dans un monde continu (440×440) */
  layout: Record<BuildingId, MapBuildingPlacement>;
}

/**
 * Registre central Multi-Maps de TerraCity Idle.
 * Chaque carte possède son biome, son tracé d'eau, ses reliefs, ses placements de bâtiments
 * et son bonus régional unique. La progression (bâtiments, argent, managers) est sauvegardée
 * indépendamment par map, tandis que les Pièces du Hub, Spécialistes et Recherches globales sont partagés.
 *
 * TODO(CODEX): Ajouter ici d'autres régions (ex. Métropole Nordique, Archipel Tropical) en Phase 2.
 */
export const MAPS_REGISTRY: Record<MapId, MapDefinition> = {
  valley: {
    id: 'valley',
    name: 'Vallée de TerraCity',
    subtitle: 'Biome tempéré & rivière',
    description:
      'Une vaste vallée verdoyante bordée de montagnes boisées et traversée par un large fleuve.',
    bonusLabel: '+15 % Population',
    bonusDescription: 'Qualité de vie naturelle augmentant la croissance démographique.',
    accentHex: '#10B981',
    unlockByDefault: true,
    startingBudget: 140,
    biome: {
      kind: 'temperate',
      grassBase: '#5C8244',
      grassSecondary: '#4A6E38',
      rockColor: '#7A7D7D',
      sandColor: '#C2B08B',
      mountainColor: '#56645F',
      mountainSnow: '#E8EEF2',
      waterShallow: '#2A7C96',
      waterDeep: '#12465D',
      treePrimary: '#365830',
      treeSecondary: '#486F38',
      treeAccent: '#5C8441',
      treeDensity: 1.0,
      skyTurbidity: 4.5,
      skyRayleigh: 1.45,
      skyMieCoefficient: 0.006,
      skyMieDirectionalG: 0.82,
      sunElevation: 32,
      sunAzimuth: 138,
      sunColor: '#FFF3DC',
      sunIntensity: 2.35,
      fogColor: '#C7D9E8',
      fogDensity: 0.0052,
      envPreset: 'park',
      envIntensity: 0.65,
      hemiSky: '#CBE5FF',
      hemiGround: '#6C644C',
      hemiIntensity: 0.78,
      waterMode: 'river',
      riverZ: 11.5,
      riverWidth: 9.5,
    },
    layout: {
      dam: { position: [0, 0, -66], rotationY: 0 },
      defense: { position: [-31, 0, -56], rotationY: 0 },
      hospital: { position: [-31, 0, -34], rotationY: 0 },
      station: { position: [31, 0, -34], rotationY: 0 },
      research: { position: [-31, 0, -10], rotationY: 0 },
      cityhall: { position: [31, 0, -10], rotationY: 0 },
      residential: { position: [-31, 0, 12], rotationY: 0 },
      commercial: { position: [31, 0, 12], rotationY: 0 },
      airport: { position: [-82, 0, -10], rotationY: 0 },
      port: { position: [38, 0, 29], rotationY: 0 },
      energy: { position: [-40, 0, 50], rotationY: 0 },
      business: { position: [0, 0, 108], rotationY: Math.PI },
    },
  },
  bay: {
    id: 'bay',
    name: 'Baie Industrielle',
    subtitle: 'Littoral & hub portuaire',
    description:
      'Un littoral ouvert sur l’océan au coucher du soleil, idéal pour le fret maritime et les grands commerces.',
    bonusLabel: '+50 % Port & Banque',
    bonusDescription: 'Le trafic maritime booste fortement la Zone Commerciale et le Port Fluvial.',
    accentHex: '#F59E0B',
    unlockByDefault: false,
    unlockEraRequired: { mapId: 'valley', eraId: 3 },
    unlockHubCost: 60,
    allowDevTestUnlock: true,
    startingBudget: 250,
    biome: {
      kind: 'coastal',
      grassBase: '#6C8451',
      grassSecondary: '#586E47',
      rockColor: '#6C6F75',
      sandColor: '#D6BE96',
      mountainColor: '#6D6560',
      mountainSnow: '#EADFD6',
      waterShallow: '#2A7288',
      waterDeep: '#0D334D',
      treePrimary: '#3F5D3A',
      treeSecondary: '#537345',
      treeAccent: '#6B8A50',
      treeDensity: 0.62,
      skyTurbidity: 7.5,
      skyRayleigh: 2.2,
      skyMieCoefficient: 0.012,
      skyMieDirectionalG: 0.88,
      sunElevation: 16,
      sunAzimuth: -125,
      sunColor: '#FFD6A5',
      sunIntensity: 2.55,
      fogColor: '#DEC4B2',
      fogDensity: 0.0056,
      envPreset: 'sunset',
      envIntensity: 0.72,
      hemiSky: '#F3C9AA',
      hemiGround: '#5A554A',
      hemiIntensity: 0.72,
      waterMode: 'ocean',
      riverZ: 12.5,
      riverWidth: 205,
    },
    layout: {
      dam: { position: [0, 0, -66], rotationY: 0 },
      defense: { position: [-31, 0, -56], rotationY: 0 },
      hospital: { position: [-31, 0, -34], rotationY: 0 },
      station: { position: [31, 0, -34], rotationY: 0 },
      research: { position: [-31, 0, -10], rotationY: 0 },
      cityhall: { position: [31, 0, -10], rotationY: 0 },
      residential: { position: [-31, 0, 12], rotationY: 0 },
      commercial: { position: [31, 0, 12], rotationY: 0 },
      airport: { position: [-82, 0, -10], rotationY: 0 },
      port: { position: [38, 0, 29], rotationY: 0 },
      energy: { position: [-40, 0, 50], rotationY: 0 },
      business: { position: [0, 0, 108], rotationY: Math.PI },
    },
  },
  plateau: {
    id: 'plateau',
    name: 'Plateau Stratégique',
    subtitle: 'Zone aride & haute tech',
    description:
      'Un haut plateau minéral cerné de canyons rouge-ocre, pensé pour la recherche et l’énergie solaire.',
    bonusLabel: '+40 % Tech & Énergie',
    bonusDescription: 'Ensoleillement maximal boostant la Centrale Énergétique et la Recherche.',
    accentHex: '#8B5CF6',
    unlockByDefault: false,
    unlockHubCost: 120,
    comingSoon: true,
    startingBudget: 400,
    biome: {
      kind: 'arid',
      grassBase: '#B98C62',
      grassSecondary: '#A1744E',
      rockColor: '#8B5A3C',
      sandColor: '#D6B185',
      mountainColor: '#915E42',
      mountainSnow: '#D9BDA2',
      waterShallow: '#37828C',
      waterDeep: '#1D4D5C',
      treePrimary: '#636D3E',
      treeSecondary: '#79814C',
      treeAccent: '#8F965D',
      treeDensity: 0.25,
      skyTurbidity: 6.2,
      skyRayleigh: 1.8,
      skyMieCoefficient: 0.009,
      skyMieDirectionalG: 0.85,
      sunElevation: 28,
      sunAzimuth: 112,
      sunColor: '#FFE8C7',
      sunIntensity: 2.5,
      fogColor: '#DEC9B3',
      fogDensity: 0.0048,
      envPreset: 'city',
      envIntensity: 0.68,
      hemiSky: '#F0DEC5',
      hemiGround: '#825F43',
      hemiIntensity: 0.76,
      waterMode: 'basin',
      riverZ: 12,
      riverWidth: 9.0,
    },
    layout: {
      dam: { position: [0, 0, -66], rotationY: 0 },
      defense: { position: [-31, 0, -56], rotationY: 0 },
      hospital: { position: [-31, 0, -34], rotationY: 0 },
      station: { position: [31, 0, -34], rotationY: 0 },
      research: { position: [-31, 0, -10], rotationY: 0 },
      cityhall: { position: [31, 0, -10], rotationY: 0 },
      residential: { position: [-31, 0, 12], rotationY: 0 },
      commercial: { position: [31, 0, 12], rotationY: 0 },
      airport: { position: [-82, 0, -10], rotationY: 0 },
      port: { position: [38, 0, 29], rotationY: 0 },
      energy: { position: [-40, 0, 50], rotationY: 0 },
      business: { position: [0, 0, 108], rotationY: Math.PI },
    },
  },
};

export const MAPS_LIST: readonly MapDefinition[] = [
  MAPS_REGISTRY.valley,
  MAPS_REGISTRY.bay,
  MAPS_REGISTRY.plateau,
] as const;

export function getMapDefinition(id: MapId): MapDefinition {
  return MAPS_REGISTRY[id] ?? MAPS_REGISTRY.valley;
}
