import type { BuildingId, BuildingModuleDefinition } from '../types';

/**
 * Sous-améliorations internes (Modules, Niv. 0 → 10) dédiées à chaque bâtiment.
 * Chaque module renforce directement les revenus, la vitesse, les MW, la défense ou la population.
 */
export const BUILDING_MODULES: Record<BuildingId, readonly BuildingModuleDefinition[]> = {
  residential: [
    { id: 'eco_insulation', name: 'Isolation Éco', description: 'Réduit la facture énergétique et accroît la valeur.', effectLabel: '+12 % $/niv.', baseCost: 60, growth: 1.55, maxLevel: 10, incomePctPerLv: 12 },
    { id: 'public_parks', name: 'Parcs & Écoles', description: 'Renforce l’attractivité démographique.', effectLabel: '+5 % Pop/niv.', baseCost: 85, growth: 1.6, maxLevel: 10, popPctPerLv: 5 },
    { id: 'smart_parking', name: 'Parkings Souterrains', description: 'Accélère la gestion locale des loyers.', effectLabel: '+6 % vitesse/niv.', baseCost: 120, growth: 1.6, maxLevel: 10, speedPctPerLv: 6 },
  ],
  commercial: [
    { id: 'mall_wing', name: 'Galerie Marchande', description: 'Multiplie le chiffre d’affaires des boutiques.', effectLabel: '+15 % $/niv.', baseCost: 90, growth: 1.58, maxLevel: 10, incomePctPerLv: 15 },
    { id: 'express_checkout', name: 'Paiement Express', description: 'Accélère les cycles d’encaissement.', effectLabel: '+8 % vitesse/niv.', baseCost: 130, growth: 1.62, maxLevel: 10, speedPctPerLv: 8 },
    { id: 'waterfront_terrace', name: 'Terrasses Bord de Mer', description: 'Attire les touristes du front de mer.', effectLabel: '+10 % $/niv.', baseCost: 180, growth: 1.65, maxLevel: 10, incomePctPerLv: 10 },
  ],
  business: [
    { id: 'trading_floor', name: 'Salle des Marchés', description: 'Flux financiers internationaux majeurs.', effectLabel: '+20 % $/niv.', baseCost: 1800, growth: 1.65, maxLevel: 10, incomePctPerLv: 20 },
    { id: 'fiber_ring', name: 'Fibre Optique Maritime', description: 'Accélère les transactions boursières.', effectLabel: '+8 % vitesse/niv.', baseCost: 2400, growth: 1.68, maxLevel: 10, speedPctPerLv: 8 },
    { id: 'sky_lobby', name: 'Sky-Lobby Prestige', description: 'Synergie fiscale sur la métropole.', effectLabel: '+14 % $/niv.', baseCost: 3200, growth: 1.7, maxLevel: 10, incomePctPerLv: 14 },
  ],
  defense: [
    { id: 'radar_system', name: 'Système Radar', description: 'Étend la couverture de détection aérienne.', effectLabel: '+4 % Défense/niv.', baseCost: 140, growth: 1.62, maxLevel: 10, defensePctPerLv: 4 },
    { id: 'heli_fleet', name: 'Flotte d’Hélicoptères', description: 'Intervention rapide et primes sécurité.', effectLabel: '+16 % $/niv.', baseCost: 220, growth: 1.65, maxLevel: 10, incomePctPerLv: 16 },
    { id: 'cyber_defense', name: 'Cyber-Défense', description: 'Protège les banques et le réseau électrique.', effectLabel: '+3 % Déf. & +8 % $/niv.', baseCost: 300, growth: 1.68, maxLevel: 10, defensePctPerLv: 3, incomePctPerLv: 8 },
  ],
  dam: [
    { id: 'high_turbines', name: 'Turbines Haute Puissance', description: 'Augmente fortement la production en MW.', effectLabel: '+18 MW/niv.', baseCost: 120, growth: 1.56, maxLevel: 10, mwPerLv: 18 },
    { id: 'hv_grid', name: 'Réseau Haute Tension', description: 'Réduit le coût d’amélioration de toute la ville.', effectLabel: '-2 % coûts/niv.', baseCost: 180, growth: 1.64, maxLevel: 10, costReductionPctPerLv: 2 },
    { id: 'power_export', name: 'Export d’Électricité', description: 'Vend le surplus électrique aux régions voisines.', effectLabel: '+22 % $/niv.', baseCost: 260, growth: 1.65, maxLevel: 10, incomePctPerLv: 22 },
  ],
  energy: [
    { id: 'offshore_blades', name: 'Turbines Offshore Géantes', description: 'Éoliennes en mer à très haut rendement.', effectLabel: '+25 MW/niv.', baseCost: 180, growth: 1.58, maxLevel: 10, mwPerLv: 25 },
    { id: 'smart_batteries', name: 'Batteries Côtières', description: 'Optimise la stabilité et les revenus.', effectLabel: '+18 % $/niv.', baseCost: 240, growth: 1.62, maxLevel: 10, incomePctPerLv: 18 },
    { id: 'subsea_cable', name: 'Câble Sous-Marin', description: 'Réduit le coût des chantiers de la métropole.', effectLabel: '-2 % coûts/niv.', baseCost: 340, growth: 1.65, maxLevel: 10, costReductionPctPerLv: 2 },
  ],
  station: [
    { id: 'tgv_electrification', name: 'Électrification TGV', description: 'Transforme la ligne en grande vitesse !', effectLabel: '+10 % vitesse/niv.', baseCost: 220, growth: 1.6, maxLevel: 10, speedPctPerLv: 10 },
    { id: 'extra_wagons', name: 'Wagons Supplémentaires', description: 'Embarque davantage de voyageurs.', effectLabel: '+18 % $/niv.', baseCost: 300, growth: 1.62, maxLevel: 10, incomePctPerLv: 18 },
    { id: 'rail_freight', name: 'Fret Ferroviaire', description: 'Stimule aussi le Port et le Commerce.', effectLabel: '+6 % Commerce/niv.', baseCost: 420, growth: 1.66, maxLevel: 10, commerceSynergyPctPerLv: 6 },
  ],
  airport: [
    { id: 'runway_extension', name: 'Extension de Piste', description: 'Accueille les gros-porteurs long-courriers.', effectLabel: '+22 % $/niv.', baseCost: 1200, growth: 1.62, maxLevel: 10, incomePctPerLv: 22 },
    { id: 'terminal_jetbridges', name: 'Terminal & Passerelles', description: 'Augmente massivement la capacité passagers.', effectLabel: '+18 % $/niv.', baseCost: 1650, growth: 1.65, maxLevel: 10, incomePctPerLv: 18 },
    { id: 'cargo_terminal', name: 'Terminal Fret', description: 'Revenus logistiques passifs additionnels.', effectLabel: '+14 % $/niv.', baseCost: 2200, growth: 1.68, maxLevel: 10, incomePctPerLv: 14 },
    { id: 'air_traffic_ctrl', name: 'Contrôle Aérien', description: 'Accélère les cadences de vols.', effectLabel: '+9 % vitesse/niv.', baseCost: 2800, growth: 1.7, maxLevel: 10, speedPctPerLv: 9 },
  ],
  port: [
    { id: 'gantry_cranes', name: 'Grues Portiques Géantes', description: 'Double la cadence de déchargement.', effectLabel: '+9 % vitesse/niv.', baseCost: 520, growth: 1.62, maxLevel: 10, speedPctPerLv: 9 },
    { id: 'container_yard', name: 'Parc Conteneurs', description: 'Accueille des cargos de haute capacité.', effectLabel: '+20 % $/niv.', baseCost: 700, growth: 1.65, maxLevel: 10, incomePctPerLv: 20 },
    { id: 'maritime_customs', name: 'Douanes Maritimes', description: 'Taxes export boostées vers le Commerce.', effectLabel: '+6 % Commerce/niv.', baseCost: 980, growth: 1.68, maxLevel: 10, commerceSynergyPctPerLv: 6 },
  ],
  hospital: [
    { id: 'emergency_wing', name: 'Pôle Urgences', description: 'Soins continus et recettes hospitalières.', effectLabel: '+15 % $/niv.', baseCost: 150, growth: 1.6, maxLevel: 10, incomePctPerLv: 15 },
    { id: 'health_network', name: 'Santé Publique', description: 'Accélère la croissance de la population.', effectLabel: '+6 % Pop/niv.', baseCost: 220, growth: 1.65, maxLevel: 10, popPctPerLv: 6 },
    { id: 'medical_helicopters', name: 'SAMU Aérien', description: 'Réduit l’impact des incidents locaux.', effectLabel: '+3 % Défense/niv.', baseCost: 310, growth: 1.66, maxLevel: 10, defensePctPerLv: 3 },
  ],
  research: [
    { id: 'science_labs', name: 'Laboratoires Avancés', description: 'Augmente la production de PR.', effectLabel: '+20 % PR/niv.', baseCost: 200, growth: 1.62, maxLevel: 10, rpPctPerLv: 20 },
    { id: 'supercomputer', name: 'Supercalculateur', description: 'Accélère les cycles de recherche.', effectLabel: '+8 % vitesse/niv.', baseCost: 280, growth: 1.65, maxLevel: 10, speedPctPerLv: 8 },
    { id: 'patents_office', name: 'Brevets Industriels', description: 'Génère des redevances en $.', effectLabel: '+18 % $/niv.', baseCost: 360, growth: 1.66, maxLevel: 10, incomePctPerLv: 18 },
  ],
  cityhall: [
    { id: 'urban_planning', name: 'Urbanisme Stratégique', description: 'Optimise les chantiers de la métropole.', effectLabel: '-2 % coûts/niv.', baseCost: 260, growth: 1.64, maxLevel: 10, costReductionPctPerLv: 2 },
    { id: 'tourism_board', name: 'Office du Tourisme', description: 'Revenus globaux accrus.', effectLabel: '+16 % $/niv.', baseCost: 340, growth: 1.66, maxLevel: 10, incomePctPerLv: 16 },
    { id: 'civic_digital', name: 'Mairie Numérique', description: 'Accélère tous les cycles administratifs.', effectLabel: '+8 % vitesse/niv.', baseCost: 460, growth: 1.68, maxLevel: 10, speedPctPerLv: 8 },
  ],
};

export function getModuleUpgradeCost(mod: BuildingModuleDefinition, currentLv: number): number {
  return Math.max(10, Math.floor(mod.baseCost * Math.pow(mod.growth, Math.max(0, currentLv))));
}
