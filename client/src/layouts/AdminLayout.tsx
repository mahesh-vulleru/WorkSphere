import {
  AlertTriangle,
  Briefcase,
  FolderKanban,
  LayoutDashboard,
  ShieldCheck,
  Tag,
  Users,
} from 'lucide-react';
import { DashboardShell, type SidebarNavItem } from '../components/layout/DashboardShell';

const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview Metrics', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'User Directory', to: '/admin/users', icon: Users },
  { label: 'Job Moderation', to: '/admin/jobs', icon: Briefcase },
  { label: 'Moderation Queue', to: '/admin/jobs/queue', icon: ShieldCheck },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
  { label: 'Categories', to: '/admin/categories', icon: Tag },
  { label: 'Disputes', to: '/admin/disputes', icon: AlertTriangle },
];

export function AdminLayout() {
  return <DashboardShell roleLabel="Admin" navItems={ADMIN_NAV_ITEMS} />;
}
