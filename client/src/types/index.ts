import type { LucideIcon } from 'lucide-react';

export interface NavLink {
  label: string;
  href: string;
}

export interface Category {
  id: string;
  title: string;
  description: string;
  talentCount: string;
  icon: LucideIcon;
  accentClass: string;
}

export interface Metric {
  value: string;
  label: string;
}
