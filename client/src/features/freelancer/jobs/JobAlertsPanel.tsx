import { useState, type FormEvent } from 'react';
import { BellPlus, Trash2 } from 'lucide-react';

export interface JobAlertRule {
  id: string;
  keyword: string;
  category: string;
  enabled: boolean;
}

const INITIAL_ALERTS: JobAlertRule[] = [
  { id: 'al-1', keyword: 'React TypeScript', category: 'Web Development', enabled: true },
  { id: 'al-2', keyword: 'Node.js API', category: 'Backend Development', enabled: true },
];

export function JobAlertsPanel() {
  const [alerts, setAlerts] = useState<JobAlertRule[]>(INITIAL_ALERTS);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('Web Development');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    setAlerts((prev) => [
      { id: `al-${Date.now()}`, keyword: keyword.trim(), category, enabled: true },
      ...prev,
    ]);
    setKeyword('');
  };

  const toggleAlert = (id: string) =>
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));

  const removeAlert = (id: string) => setAlerts((prev) => prev.filter((a) => a.id !== id));

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Job Alerts</h2>
      <form onSubmit={handleAdd} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Keyword (e.g. Next.js, MongoDB)"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="Web Development">Web Development</option>
          <option value="Backend Development">Backend Development</option>
          <option value="UI/UX Design">UI/UX Design</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <BellPlus className="h-4 w-4" />
          Add Alert
        </button>
      </form>

      <ul className="mt-4 divide-y divide-slate-100">
        {alerts.length === 0 ? (
          <li className="py-4 text-sm text-slate-500">No job alerts configured.</li>
        ) : (
          alerts.map((alert) => (
            <li key={alert.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium text-slate-900">{alert.keyword}</p>
                <p className="text-xs text-slate-500">{alert.category}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleAlert(alert.id)}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    alert.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {alert.enabled ? 'On' : 'Off'}
                </button>
                <button
                  type="button"
                  onClick={() => removeAlert(alert.id)}
                  aria-label="Delete alert"
                  className="rounded p-1 text-rose-500 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}
