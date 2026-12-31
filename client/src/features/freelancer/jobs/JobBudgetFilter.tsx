import type { JobBudgetType } from './types';

export interface JobBudgetFilterValue {
  budgetType: '' | JobBudgetType;
  minBudget: string;
  maxBudget: string;
}

interface JobBudgetFilterProps {
  value: JobBudgetFilterValue;
  onChange: (value: JobBudgetFilterValue) => void;
}

export function JobBudgetFilter({ value, onChange }: JobBudgetFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Filter by budget type"
        value={value.budgetType}
        onChange={(e) =>
          onChange({ ...value, budgetType: e.target.value as '' | JobBudgetType })
        }
        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
      >
        <option value="">All budgets</option>
        <option value="fixed">Fixed</option>
        <option value="hourly">Hourly</option>
      </select>
      <input
        type="number"
        min={0}
        placeholder="Min $"
        value={value.minBudget}
        onChange={(e) => onChange({ ...value, minBudget: e.target.value })}
        className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
      />
      <input
        type="number"
        min={0}
        placeholder="Max $"
        value={value.maxBudget}
        onChange={(e) => onChange({ ...value, maxBudget: e.target.value })}
        className="w-24 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
      />
    </div>
  );
}
