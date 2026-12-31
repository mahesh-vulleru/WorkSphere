import {
  Briefcase,
  FileText,
  FolderKanban,
  LayoutDashboard,
  UserCircle,
} from 'lucide-react';
import { DashboardShell, type SidebarNavItem } from '../components/layout/DashboardShell';

const FREELANCER_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/freelancer', icon: LayoutDashboard, end: true },
  { label: 'Find Jobs', to: '/freelancer/jobs', icon: Briefcase },
  { label: 'My Proposals', to: '/freelancer/proposals', icon: FileText },
  { label: 'Projects', to: '/freelancer/projects', icon: FolderKanban },
  { label: 'Profile', to: '/freelancer/profile', icon: UserCircle },
];

export function FreelancerLayout() {
  return <DashboardShell roleLabel="Freelancer" navItems={FREELANCER_NAV_ITEMS} />;
}
