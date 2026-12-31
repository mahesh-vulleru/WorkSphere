import { CheckCircle2, Clock, Eye, Send, XCircle } from 'lucide-react';

export type ProposalEventType = 'submitted' | 'viewed' | 'shortlisted' | 'accepted' | 'rejected' | 'withdrawn';

export interface ProposalTimelineEvent {
  id: string;
  type: ProposalEventType;
  label: string;
  timestamp: string;
}

const ICON_MAP: Record<ProposalEventType, typeof Send> = {
  submitted: Send,
  viewed: Eye,
  shortlisted: Clock,
  accepted: CheckCircle2,
  rejected: XCircle,
  withdrawn: XCircle,
};

const COLOR_MAP: Record<ProposalEventType, string> = {
  submitted: 'bg-indigo-50 text-indigo-600',
  viewed: 'bg-sky-50 text-sky-600',
  shortlisted: 'bg-amber-50 text-amber-600',
  accepted: 'bg-emerald-50 text-emerald-600',
  rejected: 'bg-rose-50 text-rose-600',
  withdrawn: 'bg-slate-100 text-slate-600',
};

interface ProposalActivityTimelineProps {
  events: ProposalTimelineEvent[];
}

export function ProposalActivityTimeline({ events }: ProposalActivityTimelineProps) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-900">Proposal Timeline</h3>
      {events.length === 0 ? (
        <p className="mt-3 text-xs text-slate-500">No events recorded yet.</p>
      ) : (
        <ol className="mt-4 space-y-3">
          {events.map((event) => {
            const Icon = ICON_MAP[event.type];
            return (
              <li key={event.id} className="flex items-center gap-3">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${COLOR_MAP[event.type]}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">{event.label}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(event.timestamp).toLocaleString()}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
