import { Briefcase, DollarSign, FileText, UserCheck } from 'lucide-react';
import type { ActivityType, DashboardActivityItem } from './activityTypes';

const ICON_MAP: Record<ActivityType, typeof FileText> = {
  proposal: FileText,
  project: Briefcase,
  payment: DollarSign,
  profile: UserCheck,
};

const COLOR_MAP: Record<ActivityType, string> = {
  proposal: 'bg-amber-50 text-amber-600',
  project: 'bg-sky-50 text-sky-600',
  payment: 'bg-emerald-50 text-emerald-600',
  profile: 'bg-indigo-50 text-indigo-600',
};

const MOCK_ACTIVITIES: DashboardActivityItem[] = [
  {
    id: 'act-1',
    type: 'proposal',
    title: 'Proposal shortlisted',
    description: 'Node.js REST API & MongoDB Schema',
    timestamp: '2026-12-31T08:30:00.000Z',
  },
  {
    id: 'act-2',
    type: 'payment',
    title: 'Payment confirmed',
    description: '$800 released for UI Wireframes & Layout',
    timestamp: '2026-12-28T15:30:00.000Z',
  },
  {
    id: 'act-3',
    type: 'project',
    title: 'Milestone approved',
    description: 'Northstar Labs approved milestone #1',
    timestamp: '2026-12-27T12:00:00.000Z',
  },
  {
    id: 'act-4',
    type: 'profile',
    title: 'Profile updated',
    description: 'Added Tailwind CSS to skills list',
    timestamp: '2026-12-26T10:15:00.000Z',
  },
];

interface DashboardActivityTimelineProps {
  items?: DashboardActivityItem[];
}

export function DashboardActivityTimeline({
  items = MOCK_ACTIVITIES,
}: DashboardActivityTimelineProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Recent Activity</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No recent activity yet.</p>
      ) : (
        <ol className="mt-4 space-y-4">
          {items.map((item) => {
            const Icon = ICON_MAP[item.type];
            return (
              <li key={item.id} className="flex items-start gap-3">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${COLOR_MAP[item.type]}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{item.title}</p>
                  <p className="truncate text-xs text-slate-500">{item.description}</p>
                </div>
                <time className="shrink-0 text-xs text-slate-400">
                  {new Date(item.timestamp).toLocaleDateString()}
                </time>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
