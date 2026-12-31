import { Eye, TrendingUp } from 'lucide-react';

export interface ProfileViewPoint {
  label: string;
  views: number;
}

const MOCK_PROFILE_VIEWS: ProfileViewPoint[] = [
  { label: 'Mon', views: 18 },
  { label: 'Tue', views: 27 },
  { label: 'Wed', views: 22 },
  { label: 'Thu', views: 35 },
  { label: 'Fri', views: 41 },
  { label: 'Sat', views: 19 },
  { label: 'Sun', views: 24 },
];

interface ProfileViewsAnalyticsProps {
  data?: ProfileViewPoint[];
  changePercent?: number;
}

export function ProfileViewsAnalytics({
  data = MOCK_PROFILE_VIEWS,
  changePercent = 18.4,
}: ProfileViewsAnalyticsProps) {
  const totalViews = data.reduce((sum, item) => sum + item.views, 0);
  const maxViews = Math.max(...data.map((d) => d.views), 1);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-slate-500">
            <Eye className="h-4 w-4 text-indigo-600" />
            Profile Views (7d)
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{totalViews}</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
          <TrendingUp className="h-3.5 w-3.5" />
          +{changePercent.toFixed(1)}%
        </span>
      </div>

      <div className="mt-5 flex h-32 items-end gap-2">
        {data.map((point) => (
          <div key={point.label} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t-md bg-indigo-500/85 transition-all hover:bg-indigo-600"
                style={{ height: `${Math.round((point.views / maxViews) * 100)}%` }}
                title={`${point.label}: ${point.views} views`}
              />
            </div>
            <span className="text-[11px] font-medium text-slate-500">{point.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
