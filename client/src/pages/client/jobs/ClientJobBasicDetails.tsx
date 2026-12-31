import { useState } from 'react';
import { catalog, locations, projectTypes, type Errors, type Job } from './ClientJobValidation';

export interface StepProps {
  job: Job;
  change: (patch: Partial<Job>) => void;
  errors: Errors;
}

export const control = 'mt-1.5 block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base font-normal focus:outline-brand-600 disabled:opacity-60 sm:text-sm';
export const secondary = 'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50 disabled:opacity-50';

const templates = {
  'Build a product': 'We need help building…\n\nThe main users are…\n\nCore features and technical requirements…\n\nPlease deliver source files, tests and setup instructions. Include relevant examples in your proposal.',
  'Design a brand': 'Our audience and brand personality…\n\nDesigns and formats needed…\n\nReference materials and brand guidelines…\n\nPlease describe your review process and share a relevant portfolio.',
  'Create content': 'We are looking for content about…\n\nAudience, tone and goals…\n\nDeliverables, length and sources…\n\nPlease include two relevant writing samples and your proposed timeline.',
};

export function ClientJobTemplates({ job, change }: Pick<StepProps, 'job' | 'change'>) {
  const [choice, setChoice] = useState<keyof typeof templates>('Build a product');
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select aria-label="Description template" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white p-2"
        value={choice} onChange={e => setChoice(e.target.value as keyof typeof templates)}>
        {Object.keys(templates).map(key => <option key={key}>{key}</option>)}
      </select>
      <button type="button" className={secondary} onClick={() => {
        if (!job.description.trim() || window.confirm('Replace the current description with this template?')) {
          change({ description: templates[choice] });
        }
      }}>Use template</button>
    </div>
  );
}

export function ClientJobBasicDetails({ job, change, errors }: StepProps) {
  const areas = catalog.find(item => item.name === job.category)?.areas ?? [];
  const selects = [
    ['category', 'Category', catalog.map(item => item.name)],
    ['subcategory', 'Subcategory', areas],
    ['projectType', 'Project type', projectTypes],
    ['workplace', 'Work arrangement', locations],
  ] as const;
  return (
    <div className="space-y-5 text-sm">
      <label className="block font-medium">Job title
        <span className="float-right text-xs text-slate-500">{job.title.length}/120</span>
        <input className={control} maxLength={120} value={job.title} aria-invalid={Boolean(errors.title)}
          placeholder="e.g. Build a responsive booking website" onChange={e => change({ title: e.target.value })} />
      </label>
      <ClientJobTemplates job={job} change={change} />
      <label className="block font-medium">Detailed job description
        <span className="float-right text-xs text-slate-500">{job.description.length}/5000</span>
        <textarea className={control} maxLength={5000} rows={8} value={job.description} aria-invalid={Boolean(errors.description)}
          placeholder="Explain your goals, deliverables and what a successful result looks like." onChange={e => change({ description: e.target.value })} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {selects.map(([key, label, choices]) => (
          <label key={key} className="min-w-0 font-medium">{label}
            <select value={job[key]} disabled={!choices.length} aria-invalid={Boolean(errors[key])} className={control}
              onChange={e => change(key === 'category' ? { category: e.target.value, subcategory: '' } : { [key]: e.target.value })}>
              <option value="">Select {label.toLowerCase()}</option>
              {choices.map(choice => <option key={choice}>{choice}</option>)}
            </select>
          </label>
        ))}
      </div>
    </div>
  );
}
