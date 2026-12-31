import { Search, X } from 'lucide-react';
import { categories, initialFilters, type Filters } from './activity';

interface Props {
  value: Filters;
  change: (next: Filters) => void;
}

const input = 'block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-brand-600';

export function ClientActivitySearch({ value, change }: Props) {
  return (
    <div className="relative sm:col-span-2">
      <Search size={16} aria-hidden className="absolute left-3 top-3 text-slate-400" />
      <input
        aria-label="Search activity titles and descriptions"
        placeholder="Search activities"
        className={`${input} pl-9 pr-10`}
        value={value.query}
        onChange={event => change({ ...value, query: event.target.value })}
      />
      {value.query && (
        <button type="button" aria-label="Clear search" className="absolute right-0 top-0 p-2.5"
          onClick={() => change({ ...value, query: '' })}>
          <X size={18} aria-hidden />
        </button>
      )}
    </div>
  );
}

export function ClientActivityFilters({ value, change }: Props) {
  return (
    <div className="space-y-3 text-sm text-slate-700">
      <div className="grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <ClientActivitySearch value={value} change={change} />
        <select aria-label="Activity category" className={input} value={value.category}
          onChange={event => change({ ...value, category: event.target.value as Filters['category'] })}>
          <option value="All">All activities</option>
          {categories.map(category => <option key={category}>{category}</option>)}
        </select>
        <label>From
          <input type="date" className={input} value={value.from} max={value.to}
            onChange={event => change({ ...value, from: event.target.value })} />
        </label>
        <label>Through
          <input type="date" className={input} value={value.to} min={value.from}
            onChange={event => change({ ...value, to: event.target.value })} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2">
          <input type="checkbox" className="h-4 w-4 accent-brand-600" checked={value.bookmarked}
            onChange={event => change({ ...value, bookmarked: event.target.checked })} />
          Bookmarked only
        </label>
        <button type="button" className="font-medium text-brand-700 hover:underline"
          onClick={() => change(initialFilters)}>Reset filters</button>
      </div>
    </div>
  );
}
