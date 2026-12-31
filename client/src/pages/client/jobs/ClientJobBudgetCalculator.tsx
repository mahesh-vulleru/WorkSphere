import { currencies, formattedCost } from './ClientJobValidation';
import { control, type StepProps } from './ClientJobBasicDetails';

export function ClientJobBudgetCalculator({ job, change, errors }: StepProps) {
  const hourly = job.budgetType === 'hourly';
  return (
    <div className="space-y-4 text-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>Budget type
          <select className={control} value={job.budgetType} onChange={e => change({ budgetType: e.target.value })}>
            <option value="fixed">Fixed price</option>
            <option value="hourly">Hourly</option>
          </select>
        </label>
        <label>Currency
          <select className={control} value={job.currency} onChange={e => change({ currency: e.target.value })}>
            {currencies.map(currency => <option key={currency}>{currency}</option>)}
          </select>
        </label>
        {(['budgetMin', 'budgetMax'] as const).map(key => (
          <label key={key}>{key === 'budgetMin' ? 'Minimum' : 'Maximum'} {hourly ? 'hourly rate' : 'budget'}
            <input className={control} inputMode="decimal" placeholder="0.00" value={job[key]}
              aria-invalid={Boolean(errors[key])} onChange={e => change({ [key]: e.target.value })} />
          </label>
        ))}
        {hourly && (
          <label>Estimated working hours
            <input className={control} inputMode="numeric" value={job.hours} aria-invalid={Boolean(errors.hours)}
              onChange={e => change({ hours: e.target.value })} />
          </label>
        )}
      </div>
      <div className="rounded-xl bg-brand-50 p-4 text-brand-900">
        Estimated project cost · {job.currency}
        <output className="mt-1 block break-words text-lg font-bold">{formattedCost(job)}</output>
      </div>
    </div>
  );
}
