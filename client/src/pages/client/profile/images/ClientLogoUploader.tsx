import { useEffect, useRef, useState } from 'react';
import { Download, UploadCloud } from 'lucide-react';
import { acceptedTypes } from './ClientImageValidator';
import { ClientImageEditor } from './ClientImageEditor';
import { ClientLogoPreview, useImageUrl } from './ClientLogoPreview';
import { ClientLogoRemoveModal } from './ClientLogoRemoveModal';
import { useClientLogo } from './useClientLogo';

interface Props {
  company: boolean;
  name: string;
  saved?: Blob;
  preview: boolean;
  onSave: (image: Blob | null, signal: AbortSignal) => Promise<void>;
  onDirty: (dirty: boolean) => void;
}

const button = 'rounded-lg border border-slate-300 bg-white px-3 py-2 font-medium hover:bg-slate-50 disabled:opacity-50';

export function ClientLogoUploader({ company, name, saved, preview, onSave, onDirty }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [circle, setCircle] = useState(!company);
  const editor = useClientLogo(onSave, preview);
  const { selection, output, removed, busy, error, message, dirty, reset, select, save } = editor;
  const current = removed ? undefined : selection ? output : saved;
  const download = useImageUrl(current);
  const label = company ? 'company logo' : 'profile photo';

  useEffect(() => {
    onDirty(dirty || Boolean(busy));
    return () => onDirty(false);
  }, [dirty, busy, onDirty]);

  return (
    <section className="space-y-4 text-sm" aria-label={label} aria-busy={Boolean(busy)}>
      <fieldset disabled={Boolean(busy)} className="min-w-0 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <ClientLogoPreview image={current} name={name} company={company} circle={circle} />
          <div className="flex flex-wrap items-center gap-2">
            {['Square', 'Circle'].map(mode => (
              <button type="button" key={mode} aria-pressed={circle === (mode === 'Circle')}
                onClick={() => setCircle(mode === 'Circle')}
                className={`${button} aria-pressed:border-brand-500 aria-pressed:text-brand-700`}>{mode}</button>
            ))}
            {download && current && (
              <a className="flex items-center gap-1 p-2 text-brand-700 hover:underline" href={download}
                download={`${company ? 'logo' : 'profile'}.${current.type.split('/')[1]}`}>
                <Download size={16} aria-hidden /> Download
              </a>
            )}
            {saved && !removed && <ClientLogoRemoveModal label={label} confirm={() => reset(true)} />}
          </div>
        </div>
        <div className={`rounded-xl border-2 border-dashed p-5 text-center ${dragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300'}`}
          onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={event => {
            event.preventDefault();
            setDragging(false);
            void select(event.dataTransfer.files);
          }}>
          <UploadCloud className="mx-auto mb-2 text-brand-600" aria-hidden />
          <p className="font-medium">Drop a new {label} here</p>
          <p className="my-2 text-xs text-slate-600">JPG, PNG or WebP · Up to 5 MB · 64–8192 px per side · Up to 25 MP</p>
          <input ref={input} type="file" hidden accept={acceptedTypes.join(',')}
            onChange={event => {
              if (event.target.files) void select(event.target.files);
              event.target.value = '';
            }} />
          <button type="button" className={button} onClick={() => input.current?.click()}>Browse files</button>
        </div>
        <ClientImageEditor editor={editor} circle={circle} />
        {removed && <p>Removal pending. Save to apply it.</p>}
        {dirty && (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" disabled={!removed && !output} onClick={save}
              className="rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-50">
              {preview ? 'Save preview' : 'Save image'}
            </button>
            <button type="button" className={button} onClick={() => reset()}>Cancel</button>
            {saved && <button type="button" className="py-2 text-brand-700 hover:underline"
              onClick={() => reset()}>Restore previous image</button>}
          </div>
        )}
      </fieldset>
      <p role="status" className="text-brand-700 empty:hidden">
        {busy || (selection && !output && !error ? 'Compressing…' : message)}
      </p>
      {error && <p role="alert" className="text-rose-700">{error}</p>}
    </section>
  );
}
