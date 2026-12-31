import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { ClientCommunicationSettings } from './ClientCommunicationSettings';
import { ClientQuietHours } from './ClientQuietHours';
import { ClientNotificationFrequency } from './ClientNotificationFrequency';
import { ClientNotificationPreview, ClientPreferenceSummary } from './ClientNotificationPreview';
import { categories, categoryKeys, quietNow } from './clientPreferenceValidation';
import { developmentService, type PreferenceService } from './preferenceService';
import { useClientPreferences } from './useClientPreferences';

interface Props {
  accountId?: string;
  service?: PreferenceService | null;
  onDirty?: (dirty: boolean) => void;
}

export function AuthenticatedClientPreferences() {
  const { user, isAuthenticated, isInitializing } = useAuth();
  if (isInitializing) return <p role="status">Loading session…</p>;
  if (!isAuthenticated || user?.role !== 'Client' || user.status !== 'Active') {
    return <p role="alert">Sign in with an active client account to manage preferences.</p>;
  }
  return <ClientNotificationPreferences accountId={user.id} />;
}

export function ClientNotificationPreferences({ accountId = '', service, onDirty }: Props) {
  const safeAccountId = (accountId ?? '').trim();
  const source = useMemo(
    () => (service === undefined && safeAccountId ? developmentService?.(safeAccountId) : service),
    [safeAccountId, service]
  );
  if (!safeAccountId) return <p role="status">Sign in to manage notification preferences.</p>;
  if (!source) return <p role="status">Notification settings are unavailable for this account.</p>;
  const local = service === undefined;
  return (
    <Editor
      key={`${local}:${safeAccountId}`}
      accountId={safeAccountId}
      service={source}
      local={local}
      onDirty={onDirty}
    />
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details open className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <summary className="cursor-pointer font-semibold">{title}</summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}

function Editor({ accountId, service, local, onDirty }: Props & { accountId: string; service: PreferenceService; local: boolean }) {
  const editor = useClientPreferences(accountId, service, onDirty);
  const { draft, saved, error, validation, saving, dirty, confirmed, change } = editor;
  const [query, setQuery] = useState('');
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  if (!draft || !saved) return error ? (
    <div role="alert">{error} <button type="button" className="text-brand-700 underline" onClick={editor.retry}>Retry</button></div>
  ) : <p role="status">Loading preferences…</p>;

  const search = query.trim().toLowerCase();
  const terms = search.split(/\s+/);
  const matches = (text: string) => terms.every(term => text.toLowerCase().includes(term));
  const communication = matches('Communication preferences preferred contact method email in-app sms language timezone time zone notifications');
  const quiet = matches('Quiet hours schedule start end time weekdays weekends overnight');
  const visible = categoryKeys.filter(key =>
    matches(`Notifications categories frequency optional alerts instant daily digest weekly summary ${categories[key]} ${key}`));
  const active = !validation && quietNow(draft, now);
  const settings = { value: draft, change };

  return (
    <section className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">Communication preferences</h2>
        <p className="mt-1 text-sm text-slate-600">
          {local ? 'Development only · Saved in this browser for your account. No server settings or deliveries are changed.'
            : 'Settings for your signed-in account on the server.'}
        </p>
      </div>
      <div className="relative">
        <Search size={18} aria-hidden className="absolute left-3 top-3.5 text-slate-500" />
        <input value={query} onChange={e => setQuery(e.target.value)} aria-label="Search notification settings"
          placeholder="Search notification settings" className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-12 text-sm focus:outline-brand-600" />
        {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="absolute right-0 top-0 p-3"><X size={20} aria-hidden /></button>}
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[1fr_20rem]">
        <fieldset disabled={saving} className="min-w-0 space-y-4" key={search ? 'results' : 'all'}>
          {communication && <Section title="Contact and delivery"><ClientCommunicationSettings {...settings} sms={service.smsSupported} /></Section>}
          {Boolean(visible.length) && <Section title="Categories and frequency"><ClientNotificationFrequency {...settings} visible={visible} /></Section>}
          {quiet && <Section title="Quiet hours"><ClientQuietHours {...settings} active={active} /></Section>}
          {!communication && !visible.length && !quiet && <p role="status">No matching settings. Try another search.</p>}
        </fieldset>
        <div className="min-w-0 space-y-4 xl:sticky xl:top-5">
          <ClientPreferenceSummary value={draft} dirty={dirty} savedAt={saved.savedAt} />
          <ClientNotificationPreview value={draft} quiet={active} />
        </div>
      </div>
      <div className="sticky bottom-0 space-y-2 rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
        {(validation || error) && <p role="alert" className="text-rose-700">{validation || error}</p>}
        <p role="status" className="text-brand-700 empty:hidden">
          {confirmed ? local ? 'Saved locally in this browser.' : 'Preferences saved to your account.' : dirty && 'Unsaved changes'}
        </p>
        <div className="flex flex-wrap items-center gap-3 font-medium">
          <button type="button" disabled={saving} className="py-2 text-brand-700 hover:underline"
            onClick={() => { editor.reset(); setQuery(''); }}>Restore defaults</button>
          <button type="button" disabled={saving || !dirty} onClick={() => change(saved.settings)}
            className="rounded-lg border border-slate-300 px-3 py-2 disabled:opacity-50">Discard changes</button>
          <button type="button" disabled={saving || !dirty || Boolean(validation)} onClick={editor.save}
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-white hover:bg-brand-700 disabled:opacity-50">
            {saving ? 'Saving…' : local ? 'Save locally' : 'Save preferences'}
          </button>
        </div>
      </div>
    </section>
  );
}
