import { tr } from '@/i18n';
import { version } from '../../../../package.json';
import type { CitySaveData } from '../types';

export const APP_VERSION = version.replace('-patch.', '.');
export const worlds = [
  {
    id: 'earth',
    name: tr("La Terre"),
    title: 'TerraCity',
    version: '0.8',
    available: true,
    theme: tr("Une métropole côtière, des montagnes au grand port."),
    unlock: tr("Disponible"),
  },
  {
    id: 'moon',
    name: tr("La Lune"),
    title: tr("LunaBase"),
    version: '0.9',
    available: false,
    theme: tr("Dômes lunaires, fermes solaires, hélium-3 et fusées."),
    unlock: tr("Objectif prévu · atteindre l’ère 4 sur Terre"),
  },
  {
    id: 'mars',
    name: tr("Mars"),
    title: tr("Mars Prime"),
    version: '1.0',
    available: false,
    theme: tr("Terraformation, réacteurs martiens et spatioport."),
    unlock: tr("Objectif prévu · développer LunaBase"),
  },
] as const;
export type WorldId = (typeof worlds)[number]['id'];
export type SharedProgress = Pick<
  CitySaveData,
  | 'specialists'
  | 'totalShares'
  | 'spentShares'
  | 'prestigeCount'
  | 'unlockedPrestigePerks'
  | 'isVip'
  | 'hasCompletedTutorial'
  | 'tutorialRewardClaimed'
>;
export type EarthProgress = Omit<CitySaveData, keyof SharedProgress>;
export interface WorldSaves {
  earth: EarthProgress;
  moon?: never;
  mars?: never;
}
