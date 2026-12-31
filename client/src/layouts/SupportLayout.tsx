import { AlertTriangle, LayoutDashboard, LifeBuoy, ShieldCheck } from 'lucide-react';
import { DashboardShell, type SidebarNavItem } from '../components/layout/DashboardShell';

const SUPPORT_NAV_ITEMS: SidebarNavItem[] = [
  { label: 'Overview', to: '/support', icon: LayoutDashboard, end: true },
  { label: 'Tickets', to: '/support/tickets', icon: LifeBuoy },
  { label: 'Disputes', to: '/support/disputes', icon: AlertTriangle },
  { label: 'Trust & Safety', to: '/support/safety', icon: ShieldCheck },
];

export function SupportLayout() {
  return <DashboardShell roleLabel="Support" navItems={SUPPORT_NAV_ITEMS} />;
}
