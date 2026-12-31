import { useState } from 'react';
import { Copy, Pencil } from 'lucide-react';
import { ClientProfileCompletion } from './ClientProfileCompletion';
import { ClientProfileForm } from './ClientProfileForm';
import { ClientProfilePreview } from './ClientProfilePreview';
import { fields, keys } from './ClientProfileValidation';
import type { ClientProfileService } from './profileService';
import { useClientProfile } from './useClientProfile';

interface Props {
  accountId: string;
  service: ClientProfileService;
  preview?: boolean;
  onDirty?: (dirty: boolean) => void;
}

export function ClientProfilePage(props: Props) {
  return <ProfileEditor key={props.accountId} {...props} />;
}

function ProfileEditor({ accountId, service, preview, onDirty }: Props) {
  const editor = useClientProfile(accountId, service, onDirty);
  const { record, draft, editing, dirty, error, message, retry, reset } = editor;
  const [copyStatus, setCopyStatus] = useState('');

  async function copyProfile() {
    const text = keys.filter(key => draft[key].trim())
      .map(key => `${fields[key].label}: ${draft[key].trim()}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('Profile copied.');
    } catch {
      setCopyStatus('Unable to copy. Check your clipboard permissions.');
    }
  }

  if (!record) {
    return error ? (
      <div role="alert" className="text-rose-700">
        {error}
        <button type="button" className="ml-3 font-medium underline" onClick={retry}>Retry</button>
      </div>
    ) : <p role="status">Loading profile…</p>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-slate-600">
          {preview && <p className="font-medium text-amber-800">Development preview · Changes last until you leave the dashboard or reload.</p>}
          {record.updatedAt ? (
            <time dateTime={record.updatedAt}>Last updated {new Date(record.updatedAt).toLocaleString()}</time>
          ) : 'No updates yet'}
          {dirty && <p className="font-medium text-amber-800">Unsaved changes</p>}
        </div>
        {!editing && (
          <div className="flex flex-wrap gap-2 text-sm font-medium">
            <button type="button" disabled={!keys.some(key => draft[key].trim())} onClick={copyProfile}
              className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 hover:bg-slate-100 disabled:opacity-50">
              <Copy size={16} aria-hidden /> Copy profile
            </button>
            <button type="button" onClick={() => { setCopyStatus(''); reset(false); }}
              className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-white hover:bg-brand-700">
              <Pencil size={16} aria-hidden /> Edit profile
            </button>
          </div>
        )}
      </div>
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <p role="status" className="text-sm font-medium text-brand-700 empty:hidden">{copyStatus || message}</p>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {editing ? <ClientProfileForm editor={editor} /> : <ClientProfilePreview profile={draft} />}
        <div className="min-w-0 space-y-5">
          <ClientProfileCompletion profile={draft} />
          {editing && (
            <>
              <h2 className="text-lg font-semibold">Live preview</h2>
              <ClientProfilePreview profile={draft} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
