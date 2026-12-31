import { useState } from 'react';
import { Building2, UserRound } from 'lucide-react';
import { fields, validateProfile, type ClientProfile, type Field } from './ClientProfileValidation';

function Details({ profile, names }: { profile: ClientProfile; names: Field[] }) {
  const errors = validateProfile(profile);
  return (
    <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
      {names.map(key => (
        <div key={key} className="min-w-0">
          <dt className="text-slate-500">{fields[key].label}</dt>
          <dd className="mt-1 font-medium">
            {key === 'website' && profile.website.trim() && !errors.website ? (
              <a className="text-brand-700 hover:underline" href={profile.website.trim()} target="_blank" rel="noopener noreferrer">
                {profile.website}
              </a>
            ) : profile[key].trim() || 'Not added'}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ClientCompanyDetails({ profile }: { profile: ClientProfile }) {
  const [expanded, setExpanded] = useState(false);
  const description = profile.description.trim();
  const long = description.length > 180;
  return (
    <section className="break-words rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Building2 size={18} aria-hidden /> Company
      </h3>
      <p className="mt-3 text-lg font-semibold">{profile.companyName.trim() || 'Company name not added'}</p>
      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
        {long && !expanded ? description.slice(0, 180) + '…' : description || 'No company description yet.'}
      </p>
      {long && (
        <button type="button" className="mt-2 text-sm font-medium text-brand-700 hover:underline"
          aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show less' : 'Read more'}
        </button>
      )}
      <Details profile={profile} names={['industry', 'companySize', 'website']} />
    </section>
  );
}

export function ClientProfilePreview({ profile }: { profile: ClientProfile }) {
  const words = profile.fullName.trim().split(/\s+/);
  const initials = words.filter((_, index) => !index || index === words.length - 1)
    .map(word => Array.from(word)[0]).join('').toUpperCase();

  return (
    <div className="min-w-0 space-y-5">
      <section className="break-words rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <span aria-hidden className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
            {initials || <UserRound />}
          </span>
          <h3 className="min-w-0 text-xl font-bold">{profile.fullName.trim() || 'Your name'}</h3>
        </div>
        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">{profile.bio.trim() || 'No professional bio yet.'}</p>
        <Details profile={profile} names={['phone', 'location', 'country']} />
      </section>
      <ClientCompanyDetails profile={profile} />
    </div>
  );
}
