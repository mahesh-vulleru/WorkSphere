import { useMemo, useState } from 'react';
import { Copy, Pencil } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { ClientProfileCompletion } from './ClientProfileCompletion';
import { ClientProfileForm } from './ClientProfileForm';
import { ClientProfilePreview } from './ClientProfilePreview';
import { fields, keys } from './ClientProfileValidation';
import { createPreviewService, type ClientProfileService, type ImageKind } from './profileService';
import { ClientLogoUploader } from './images/ClientLogoUploader';
import { useClientProfile } from './useClientProfile';

interface Props {
  accountId: string;
  service: ClientProfileService;
  preview?: boolean;
  onDirty?: (dirty: boolean) => void;
}

export function AuthenticatedClientProfile() {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const service = useMemo(
    () => (user?.id ? createPreviewService?.(user.id, user.name) : undefined),
    [user?.id, user?.name]
  );

  if (isInitializing) return <p role="status">Loading session…</p>;
  if (!isAuthenticated || user?.role !== 'Client') {
    return <p role="alert">Sign in with an active client account to view your profile.</p>;
  }
  if (!service) {
    return <p role="status">Profile service is unavailable in this environment.</p>;
  }

  return <ClientProfilePage accountId={user.id} service={service} preview />;
}

export function ClientProfilePage(props: Props) {
  return <ProfileEditor key={props.accountId} {...props} />;
}

function ProfileEditor({ accountId, service, preview, onDirty }: Props) {
  const editor = useClientProfile(accountId, service, onDirty);
  const { record, draft, editing, dirty, error, message, retry, reset } = editor;
  const [copyStatus, setCopyStatus] = useState('');
  const [kind, setKind] = useState<ImageKind>('avatar');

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
            <button type="button" disabled={editor.imageDirty} onClick={() => { setCopyStatus(''); reset(false); }}
              className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-white hover:bg-brand-700 disabled:opacity-50">
              <Pencil size={16} aria-hidden /> Edit profile
            </button>
          </div>
        )}
      </div>
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <p role="status" className="text-sm font-medium text-brand-700 empty:hidden">{copyStatus || message}</p>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {editing ? <ClientProfileForm editor={editor} /> : <ClientProfilePreview profile={draft} images={record.images} />}
        <div className="min-w-0 space-y-5">
          <ClientProfileCompletion profile={draft} />
          {!editing && service.updateImage && (
            <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold">Profile images</h2>
              <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-medium">
                {(['avatar', 'logo'] as const).map(value => (
                  <button type="button" key={value} disabled={editor.imageDirty && value !== kind}
                    aria-pressed={value === kind} onClick={() => setKind(value)}
                    className="flex-1 rounded-lg p-2 aria-pressed:bg-white aria-pressed:text-brand-700 aria-pressed:shadow-sm disabled:opacity-50">
                    {value === 'avatar' ? 'Profile photo' : 'Company logo'}
                  </button>
                ))}
              </div>
              <ClientLogoUploader key={kind} company={kind === 'logo'} preview={Boolean(preview)}
                name={kind === 'logo' ? draft.companyName : draft.fullName} saved={record.images?.[kind]}
                onSave={(image, signal) => editor.saveImage(kind, image, signal)} onDirty={editor.setImageDirty} />
            </section>
          )}
          {editing && (
            <>
              <h2 className="text-lg font-semibold">Live preview</h2>
              <ClientProfilePreview profile={draft} images={record.images} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
