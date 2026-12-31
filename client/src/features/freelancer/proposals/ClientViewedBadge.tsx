import { Eye, EyeOff } from 'lucide-react';

interface ClientViewedBadgeProps {
  viewed: boolean;
  viewedAt?: string;
}

export function ClientViewedBadge({ viewed, viewedAt }: ClientViewedBadgeProps) {
  if (!viewed) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
        <EyeOff className="h-3.5 w-3.5" />
        Not viewed yet
      </span>
    );
  }

  return (
    <span
      title={viewedAt ? `Viewed on ${new Date(viewedAt).toLocaleString()}` : undefined}
      className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700"
    >
      <Eye className="h-3.5 w-3.5" />
      Viewed by client
    </span>
  );
}
