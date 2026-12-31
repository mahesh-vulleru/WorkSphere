import { useRef } from 'react';

export function ClientLogoRemoveModal({ label, confirm }: { label: string; confirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="rounded-lg px-3 py-2 text-rose-700 hover:bg-rose-50"
        onClick={() => dialog.current?.showModal()}>Remove</button>
      <dialog ref={dialog} aria-label={`Remove ${label}`}
        className="w-96 max-w-[92vw] rounded-2xl p-6 shadow-xl backdrop:bg-slate-950/40">
        <h3 className="text-lg font-semibold">Remove {label}?</h3>
        <p className="my-4 text-sm text-slate-600">Your initials will appear instead. Save changes to finish removal.</p>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={() => dialog.current?.close()} className="px-3 py-2">Cancel</button>
          <button type="button" className="rounded-lg bg-rose-700 px-4 py-2 text-white"
            onClick={() => { dialog.current?.close(); confirm(); }}>Remove image</button>
        </div>
      </dialog>
    </>
  );
}
