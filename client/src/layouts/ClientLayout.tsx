import { Briefcase, FolderKanban, LayoutDashboard, MessageSquare } from 'lucide-react';
import { DashboardShell, type SidebarNavItem } from '../components/layout/DashboardShell';

const CLIENT_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/client', icon: LayoutDashboard, end: true },
  { label: 'My Jobs', to: '/client/jobs', icon: Briefcase },
  { label: 'Projects', to: '/client/projects', icon: FolderKanban },
  { label: 'Messages', to: '/client/messages', icon: MessageSquare },
];

export function ClientLayout() {
  return <DashboardShell roleLabel="Client" navItems={CLIENT_NAV_ITEMS} />;
}
