import { defaultPreferences, type Schedule } from './clientPreferenceValidation';
import { ClientNotificationToggle, control, type SettingsProps } from './ClientNotificationToggle';

function validOrDefault(period: Schedule, key: 'weekdays' | 'weekends') {
  if (period.start && period.end && period.start !== period.end) return period;
  return { ...defaultPreferences().quiet[key], enabled: period.enabled };
}

export function ClientQuietHours({ value, change, active }: SettingsProps & { active: boolean }) {
  const { quiet } = value;
  return (
    <div className="space-y-3 text-sm">
      <ClientNotificationToggle label="Enable quiet hours" checked={quiet.enabled}
        toggle={enabled => change({ ...value, quiet: {
          enabled,
          weekdays: validOrDefault(quiet.weekdays, 'weekdays'),
          weekends: validOrDefault(quiet.weekends, 'weekends'),
        } })} />
      <p className="text-slate-600">
        {quiet.enabled ? active ? 'Quiet hours active' : 'Outside quiet hours' : 'Quiet hours off'} · {value.timezone}
      </p>
      {quiet.enabled && (
        <>
          {(['weekdays', 'weekends'] as const).map(key => {
            const period = quiet[key];
            const label = key === 'weekdays' ? 'Weekdays' : 'Weekends';
            const update = (patch: Partial<typeof period>) =>
              change({ ...value, quiet: { ...quiet, [key]: { ...period, ...patch } } });
            return (
              <fieldset key={key} className="min-w-0 rounded-xl bg-slate-50 p-4">
                <ClientNotificationToggle label={label} checked={period.enabled}
                  toggle={enabled => update({ ...validOrDefault(period, key), enabled })} />
                {period.enabled && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(['start', 'end'] as const).map(field => (
                      <label key={field}>
                        <span className="sr-only">{label} </span>
                        {field === 'start' ? 'Start time' : 'End time'}
                        <input type="time" className={control} value={period[field]}
                          onChange={e => update({ [field]: e.target.value })} />
                      </label>
                    ))}
                    {period.end && period.start > period.end && <p className="text-xs text-slate-600">Ends the following day</p>}
                  </div>
                )}
              </fieldset>
            );
          })}
          <p className="text-xs text-slate-600">Overnight schedules follow the start day. Friday night can extend into Saturday morning.</p>
        </>
      )}
    </div>
  );
}
