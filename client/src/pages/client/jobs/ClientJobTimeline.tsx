import { duration, localDate } from './ClientJobValidation';
import { control, type StepProps } from './ClientJobBasicDetails';

export function ClientJobTimeline({ job, change, errors }: StepProps) {
  const today = localDate();
  const days = duration(job.start, job.completion);
  const dates = [
    ['deadline', 'Application deadline', today],
    ['start', 'Project start date', job.deadline],
    ['completion', 'Expected completion date', job.start],
  ] as const;

  return (
    <section className="mt-6 border-t border-slate-200 pt-5 text-sm">
      <h3 className="mb-3 font-semibold">Timeline</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        {dates.map(([key, label, earliest]) => (
          <label key={key} className="min-w-0">{label}
            <input type="date" className={control} value={job[key]} min={earliest > today ? earliest : today}
              aria-invalid={Boolean(errors[key])} onChange={e => change({ [key]: e.target.value })} />
          </label>
        ))}
      </div>
      {days && <p className="mt-3 font-medium text-brand-700">{days} calendar {days === 1 ? 'day' : 'days'}, including start and completion dates</p>}
    </section>
  );
}
