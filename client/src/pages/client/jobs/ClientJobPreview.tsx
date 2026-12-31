import { completionPercent, duration, formattedCost, type Errors, type Job } from './ClientJobValidation';

interface Props {
  job: Job;
  errors: Errors;
  edit?: (step: number) => void;
}

export function ClientJobPreview({ job, errors, edit }: Props) {
  const percent = completionPercent(job, errors);
  const days = duration(job.start, job.completion);
  const missing = Object.values(errors);
  const suggestions = [
    job.title.trim().length < 20 && 'Name the specific result or deliverable in your title.',
    job.description.length < 180 && 'Describe deliverables, acceptance criteria and what to include in a proposal.',
    job.description.includes('…') && 'Replace template prompts with project details.',
    job.skills.length < 3 && 'Add a few specific tools or skills that matter for the work.',
    job.workplace && job.workplace !== 'Remote' && 'Include the work location in the description.',
  ].filter(Boolean);

  function heading(label: string, step: number) {
    return (
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-900">{label}</h3>
        {edit && <button type="button" aria-label={`Edit ${label}`} onClick={() => edit(step)}
          className="px-2 py-1 font-semibold text-brand-700 hover:underline">Edit</button>}
      </div>
    );
  }

  return (
    <section aria-label="Job listing preview" className="min-w-0 space-y-4 break-words text-sm text-slate-600">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-slate-900">Listing preview</h2>
          <span className="font-semibold text-brand-700">{percent}% complete</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full bg-brand-600 motion-safe:transition-[width]" style={{ width: `${percent}%` }} />
        </div>
        <div>
          {heading('Job details', 0)}
          <p className="mb-2 text-xl font-bold tracking-tight text-slate-900">{job.title || 'Your job title'}</p>
          <p>{[job.category, job.subcategory, job.projectType, job.workplace].filter(Boolean).join(' · ')}</p>
          <p className={`mt-3 whitespace-pre-wrap leading-6 ${edit ? '' : 'max-h-48 overflow-y-auto'}`}>
            {job.description || 'Your description will appear here.'}
          </p>
        </div>
        <div className="border-t border-slate-100 pt-4">
          {heading('Skills and experience', 1)}
          <p>{job.experience}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {job.skills.map(skill => <span className="max-w-full rounded-full bg-brand-50 px-3 py-1 text-brand-700" key={skill}>{skill}</span>)}
          </div>
        </div>
        <div className="space-y-1 border-t border-slate-100 pt-4">
          {heading('Budget and timeline', 2)}
          <p>{job.budgetType === 'hourly'
            ? `${job.currency} ${job.budgetMin || '—'}–${job.budgetMax || '—'} per hour · ${job.hours || '—'} hours`
            : `Fixed price · ${job.currency}`}</p>
          <p className="font-semibold text-slate-900">Estimated total · {formattedCost(job)}</p>
          <p>Apply by {job.deadline || '—'}</p>
          <p>{job.start || '—'} to {job.completion || '—'} {days && `· ${days} ${days === 1 ? 'day' : 'days'}`}</p>
        </div>
      </div>
      {missing.length > 0 && (
        <details className="rounded-xl border border-slate-200 bg-white p-4">
          <summary className="cursor-pointer font-medium text-slate-900">Required fields to complete ({missing.length})</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">{missing.map(text => <li key={text}>{text}</li>)}</ul>
        </details>
      )}
      {suggestions.length > 0 && (
        <div className="rounded-xl bg-brand-50 p-4 text-brand-900">
          <h3 className="font-semibold">Improve your listing</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">{suggestions.map(text => <li key={String(text)}>{text}</li>)}</ul>
        </div>
      )}
    </section>
  );
}
