import { useState } from 'react';
import { Bell, ShieldCheck } from 'lucide-react';
import { categories, categoryKeys, channels, type Category, type Preferences } from './clientPreferenceValidation';
import { control } from './ClientNotificationToggle';

export function ClientPreferenceSummary({ value, savedAt, dirty }: {
  value: Preferences; savedAt: string | null; dirty: boolean;
}) {
  const count = categoryKeys.filter(key => value.alerts[key].enabled).length;
  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm">
      <h3 className="font-semibold">Active preferences</h3>
      <p><span className="text-3xl font-bold text-brand-700">{count}</span> of {categoryKeys.length} optional categories</p>
      <p className="text-slate-600">{savedAt ? (
        <time dateTime={savedAt}>Last saved {new Date(savedAt).toLocaleString()}</time>
      ) : 'No saved changes yet'}</p>
      {dirty && <p className="font-medium text-amber-800">Unsaved changes</p>}
      <div className="flex gap-2 border-t border-slate-100 pt-3 text-slate-600">
        <ShieldCheck className="shrink-0 text-emerald-700" size={18} aria-hidden />
        Security alerts always stay on and bypass quiet hours.
      </div>
    </section>
  );
}

export function ClientNotificationPreview({ value, quiet }: { value: Preferences; quiet: boolean }) {
  const [key, setKey] = useState<Category>('proposals');
  const enabled = channels.filter(channel => value.delivery[channel]);
  const alert = value.alerts[key];
  return (
    <section className="space-y-3 rounded-2xl border border-brand-100 bg-brand-50 p-5 text-sm">
      <h3 className="flex items-center gap-2 font-semibold"><Bell size={18} aria-hidden /> Notification preview</h3>
      <select aria-label="Preview category" className={control} value={key}
        onChange={event => setKey(event.target.value as Category)}>
        {categoryKeys.map(item => <option key={item} value={item}>{categories[item]}</option>)}
      </select>
      <div className="space-y-2 rounded-xl bg-white p-4 text-slate-700">
        <p className="font-semibold">{categories[key]}</p>
        <p>{!alert.enabled ? 'Category disabled' : !enabled.length ? 'No channels enabled'
          : `${alert.frequency} · ${enabled.join(', ')} · ${value.language}`}</p>
        {quiet && alert.enabled && enabled.length > 0 && <p>Paused during quiet hours</p>}
      </div>
      <p className="text-xs text-slate-600">Preview only. No message is sent.</p>
    </section>
  );
}
