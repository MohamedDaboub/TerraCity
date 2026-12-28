import {
  Anchor,
  Building2,
  FlaskConical,
  Home,
  Landmark,
  Plane,
  Shield,
  TrainFront,
  Zap,
} from 'lucide-react';
import type { BuildingId } from '../types';

export const BUILDING_ICONS: Record<BuildingId, typeof Home> = {
  residential: Home,
  commercial: Building2,
  defense: Shield,
  station: TrainFront,
  port: Anchor,
  airport: Plane,
  energy: Zap,
  research: FlaskConical,
  cityhall: Landmark,
};
