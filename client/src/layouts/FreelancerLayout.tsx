import { Briefcase, FolderKanban, LayoutDashboard, Wallet } from 'lucide-react';
import { DashboardShell, type SidebarNavItem } from '../components/layout/DashboardShell';

const FREELANCER_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/freelancer', icon: LayoutDashboard, end: true },
  { label: 'Find Work', to: '/freelancer/jobs', icon: Briefcase },
  { label: 'Contracts', to: '/freelancer/contracts', icon: FolderKanban },
  { label: 'Earnings', to: '/freelancer/earnings', icon: Wallet },
];

export function FreelancerLayout() {
  return <DashboardShell roleLabel="Freelancer" navItems={FREELANCER_NAV_ITEMS} />;
}
