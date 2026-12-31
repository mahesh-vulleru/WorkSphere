import { CheckCircle2 } from 'lucide-react';
import { fields, profileCompletion, type ClientProfile } from './ClientProfileValidation';

export function ClientProfileCompletion({ profile }: { profile: ClientProfile }) {
  const { percentage, missing } = profileCompletion(profile);
  const complete = !missing.length;
  const suggestion = missing.includes('bio') ? 'Describe your work and the kinds of freelancers you hire.'
    : missing.includes('description') ? 'Explain what your company does and who it serves.'
    : missing.includes('website') ? 'Add a company website so freelancers can explore your work.'
    : 'Complete the remaining details so freelancers know how to work with you.';

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Profile completion</h2>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${complete ? 'bg-emerald-50 text-emerald-800' : 'bg-brand-50 text-brand-700'}`}>
          {complete ? 'Complete' : percentage ? 'In progress' : 'Getting started'}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div role="progressbar" aria-label="Profile completion" aria-valuenow={percentage}
          className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-brand-600 motion-safe:transition-[width] motion-safe:duration-500"
            style={{ width: `${percentage}%` }} />
        </div>
        <span className="text-sm font-bold tabular-nums text-brand-700">{percentage}%</span>
      </div>
      {complete ? (
        <p className="mt-4 flex items-center gap-2 text-sm text-emerald-800">
          <CheckCircle2 size={18} aria-hidden /> All profile details are complete.
        </p>
      ) : (
        <>
          <p className="mt-3 text-sm text-slate-600">{suggestion}</p>
          <h3 className="mt-4 text-sm font-semibold">Missing or invalid details</h3>
          <ul className="mt-2 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
            {missing.map(key => (
              <li key={key} className="flex items-center gap-2">
                <span aria-hidden className="h-3 w-3 shrink-0 rounded border border-slate-300" />{fields[key].label}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
