import {
  Trophy,FerrisWheel,Hotel,Drama,
  Anchor,
  Building2,
  FlaskConical,
  HeartPulse,
  Home,
  Landmark,
  Plane,
  Shield,
  TrainFront,
  Waves,
  Wind,
} from 'lucide-react';
import type { BuildingId } from '../types';

export const BUILDING_ICONS: Record<BuildingId, typeof Home> = {
  residential: Home,
  commercial: Building2,
  business: Landmark,
  defense: Shield,
  dam: Waves,
  energy: Wind,
  station: TrainFront,
  airport: Plane,
  port: Anchor,
  hospital: HeartPulse,
  research: FlaskConical,
  culture:Drama,stadium:Trophy,park:FerrisWheel,resort:Hotel,
  cityhall: Landmark,
};
