import {
  Bell, BriefcaseBusiness, CirclePlus, CreditCard, Files, FolderKanban,
  LayoutDashboard, Star, UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { NavLink } from '../../types';

export const navigation = [
  { label: 'Overview', href: '#client', icon: LayoutDashboard },
  { label: 'My Profile', href: '#client/profile', icon: UserRound },
  { label: 'Manage Jobs', href: '#client/jobs', icon: BriefcaseBusiness },
  { label: 'Post New Job', href: '#client/jobs/new', icon: CirclePlus },
  { label: 'Proposals', href: '#client/proposals', icon: Files },
  { label: 'My Projects', href: '#client/projects', icon: FolderKanban },
  { label: 'Payments', href: '#client/payments', icon: CreditCard },
  { label: 'Reviews', href: '#client/reviews', icon: Star },
  { label: 'Notifications', href: '#client/notifications', icon: Bell },
] as const satisfies readonly (NavLink & { icon: LucideIcon })[];

export type DashboardLink = (typeof navigation)[number];

export function currentPage(): DashboardLink {
  const hash = window.location.hash.split('?')[0].replace(/\/$/, '');
  return navigation.find(({ href }) => href === hash) ?? navigation[0];
}
