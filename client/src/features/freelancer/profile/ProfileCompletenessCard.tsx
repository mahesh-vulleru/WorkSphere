import { CheckCircle2, Circle } from 'lucide-react';
import type { UpdateFreelancerProfileInput } from './types';

interface ProfileCompletenessCardProps {
  profile: UpdateFreelancerProfileInput;
}

export function ProfileCompletenessCard({ profile }: ProfileCompletenessCardProps) {
  const checks = [
    { label: 'Headline', done: profile.headline.trim().length >= 5 },
    { label: 'Bio (20+ chars)', done: profile.bio.trim().length >= 20 },
    { label: 'Location', done: profile.location.trim().length > 0 },
    { label: 'At least one skill', done: profile.skills.length > 0 },
    { label: 'Hourly rate', done: profile.hourlyRate >= 1 },
    { label: 'Availability', done: Boolean(profile.availability) },
  ];

  const completed = checks.filter((c) => c.done).length;
  const percent = Math.round((completed / checks.length) * 100);
  const missing = checks.filter((c) => !c.done);

  return (
    <aside className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Profile Completeness</h2>
          <p className="text-xs text-slate-500">
            {missing.length === 0
              ? 'Your profile is complete and ready for clients.'
              : `${missing.length} field${missing.length > 1 ? 's' : ''} remaining to reach 100%.`}
          </p>
        </div>
        <span className="text-lg font-bold text-indigo-600">{percent}%</span>
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ul className="mt-4 grid gap-2 text-xs sm:grid-cols-2">
        {checks.map((check) => (
          <li
            key={check.label}
            className={`flex items-center gap-1.5 ${
              check.done ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            {check.done ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Circle className="h-3.5 w-3.5 text-slate-300" />
            )}
            {check.label}
          </li>
        ))}
      </ul>
    </aside>
  );
}
