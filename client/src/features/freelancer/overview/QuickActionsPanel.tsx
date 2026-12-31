import { Briefcase, DollarSign, FolderPlus, Search, UserPen } from 'lucide-react';

interface QuickActionItem {
  label: string;
  description: string;
  route: string;
  icon: typeof Search;
  iconClassName: string;
}

const ACTIONS: QuickActionItem[] = [
  {
    label: 'Browse Jobs',
    description: 'Discover new projects',
    route: '/freelancer/jobs',
    icon: Search,
    iconClassName: 'bg-indigo-50 text-indigo-600',
  },
  {
    label: 'Edit Profile',
    description: 'Update skills & rate',
    route: '/freelancer/profile',
    icon: UserPen,
    iconClassName: 'bg-sky-50 text-sky-600',
  },
  {
    label: 'Add Portfolio',
    description: 'Showcase your work',
    route: '/freelancer/portfolio',
    icon: FolderPlus,
    iconClassName: 'bg-violet-50 text-violet-600',
  },
  {
    label: 'Active Projects',
    description: 'Submit deliverables',
    route: '/freelancer/projects',
    icon: Briefcase,
    iconClassName: 'bg-amber-50 text-amber-600',
  },
  {
    label: 'View Earnings',
    description: 'Track payout status',
    route: '/freelancer/earnings',
    icon: DollarSign,
    iconClassName: 'bg-emerald-50 text-emerald-600',
  },
];

interface QuickActionsPanelProps {
  onNavigate?: (route: string) => void;
}

export function QuickActionsPanel({ onNavigate }: QuickActionsPanelProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.route}
              type="button"
              onClick={() => onNavigate?.(action.route)}
              className="flex flex-col items-start rounded-xl border border-slate-200/80 p-3.5 text-left transition-colors hover:border-indigo-200 hover:bg-indigo-50/40"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${action.iconClassName}`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="mt-2.5 text-sm font-semibold text-slate-900">{action.label}</span>
              <span className="text-xs text-slate-500">{action.description}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
