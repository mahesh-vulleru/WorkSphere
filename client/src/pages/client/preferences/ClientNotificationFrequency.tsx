import { categories, categoryKeys, frequencies, updateAlerts, type Category, type Frequency } from './clientPreferenceValidation';
import { ClientNotificationToggle, control, type SettingsProps } from './ClientNotificationToggle';

export function ClientNotificationFrequency({ value, change, visible }: SettingsProps & { visible: Category[] }) {
  const all = categoryKeys.every(key => value.alerts[key].enabled);
  const same = categoryKeys.every(key => value.alerts[key].frequency === value.alerts.proposals.frequency);
  return (
    <div className="space-y-3 text-sm">
      <ClientNotificationToggle label="All optional alerts" checked={all}
        toggle={enabled => change(updateAlerts(value, categoryKeys, { enabled }))} />
      <label className="block pb-2">Frequency for all categories
        <select className={control} value={same ? value.alerts.proposals.frequency : ''}
          onChange={event => change(updateAlerts(value, categoryKeys, { frequency: event.target.value as Frequency }))}>
          <option disabled value="">Custom frequencies</option>
          {frequencies.map(frequency => <option key={frequency}>{frequency}</option>)}
        </select>
      </label>
      <p className="text-xs text-slate-600">Both controls above apply to all categories, including hidden search results.</p>
      <div className="divide-y divide-slate-100">
        {visible.map(key => {
          const { enabled, frequency } = value.alerts[key];
          return (
            <div key={key} className="grid items-center gap-x-5 py-3 sm:grid-cols-[1fr_10rem]">
              <ClientNotificationToggle label={categories[key]} checked={enabled}
                toggle={next => change(updateAlerts(value, [key], { enabled: next }))} />
              <select className={control} disabled={!enabled} aria-label={`${categories[key]} frequency`}
                value={frequency} onChange={e => change(updateAlerts(value, [key], { frequency: e.target.value as Frequency }))}>
                {frequencies.map(option => <option key={option}>{option}</option>)}
              </select>
            </div>
          );
        })}
      </div>
    </div>
  );
}
