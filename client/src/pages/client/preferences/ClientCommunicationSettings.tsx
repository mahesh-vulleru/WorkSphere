import { channels, languages, type Channel } from './clientPreferenceValidation';
import { ClientNotificationToggle, control, type SettingsProps } from './ClientNotificationToggle';

const intl = Intl as typeof Intl & { supportedValuesOf?: (key: 'timeZone') => string[] };
const zones = intl.supportedValuesOf?.('timeZone') ?? [
  'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Paris',
  'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney', 'Africa/Lagos',
];

export function ClientCommunicationSettings({ value, change, sms }: SettingsProps & { sms: boolean }) {
  return (
    <div className="space-y-4 text-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>Preferred contact method
          <select className={control} value={value.contact}
            onChange={e => change({ ...value, contact: e.target.value as Channel })}>
            {channels.map(channel => <option key={channel} disabled={channel === 'SMS' && !sms}>{channel}</option>)}
          </select>
        </label>
        <label>Communication language
          <select className={control} value={value.language} onChange={e => change({ ...value, language: e.target.value })}>
            {languages.map(language => <option key={language}>{language}</option>)}
          </select>
        </label>
      </div>
      <label className="block">Time zone
        <select className={control} value={value.timezone} onChange={e => change({ ...value, timezone: e.target.value })}>
          {Array.from(new Set(['UTC', ...zones, value.timezone])).map(zone => <option key={zone}>{zone}</option>)}
        </select>
      </label>
      <div className="divide-y divide-slate-100">
        {channels.map(channel => (
          <ClientNotificationToggle key={channel} label={`${channel} notifications`}
            checked={value.delivery[channel]} disabled={channel === 'SMS' && !sms}
            toggle={enabled => change({ ...value, delivery: { ...value.delivery, [channel]: enabled } })} />
        ))}
      </div>
      {!sms && <p className="text-xs text-slate-600">SMS is unavailable for this account.</p>}
    </div>
  );
}
