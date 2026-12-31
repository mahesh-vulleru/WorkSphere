import {
  Activity,
  Bell,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  UserCircle,
} from 'lucide-react';
import { DashboardShell, type SidebarNavItem } from '../components/layout/DashboardShell';

const CLIENT_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/client', icon: LayoutDashboard, end: true },
  { label: 'Activity Timeline', to: '/client/activity', icon: Activity },
  { label: 'Post a Job', to: '/client/jobs/new', icon: PlusCircle },
  { label: 'Company Profile', to: '/client/profile', icon: UserCircle },
  { label: 'Notifications', to: '/client/preferences', icon: Bell },
  { label: 'Communication', to: '/client/communication', icon: MessageSquare },
];

export function ClientLayout() {
  return <DashboardShell roleLabel="Client" navItems={CLIENT_NAV_ITEMS} />;
}
