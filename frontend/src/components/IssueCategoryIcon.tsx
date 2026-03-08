import React from 'react';
import { Construction, Droplets, Lightbulb, Trash2, Waves, LucideIcon } from 'lucide-react';
import { IssueCategory } from '../types';

const iconMap: Record<IssueCategory, LucideIcon> = {
  garbage: Trash2,
  road_damage: Construction,
  water_leakage: Droplets,
  street_light_failure: Lightbulb,
  drainage_blockage: Waves,
};

interface IssueCategoryIconProps {
  category: IssueCategory;
  size?: number;
}

export function IssueCategoryIcon({ category, size = 20 }: IssueCategoryIconProps): React.JSX.Element {
  const Icon = iconMap[category];
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />;
}
