import { fields, keys, options } from './ClientProfileValidation';
import type { useClientProfile } from './useClientProfile';

export function ClientProfileForm({ editor }: { editor: ReturnType<typeof useClientProfile> }) {
  const { draft, setDraft, errors, saving, dirty, save, reset } = editor;
  const control = 'mt-1.5 block w-full rounded-lg border bg-white px-3 py-2.5 text-base text-slate-900 focus:outline-brand-600 sm:text-sm';

  return (
    <form noValidate onSubmit={event => { event.preventDefault(); void save(); }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold">Edit profile</h2>
      <p className="mt-1 text-sm text-slate-600">Only your full name is required.</p>
      <fieldset disabled={saving} className="mt-5 grid min-w-0 gap-4 sm:grid-cols-2">
        {keys.map(key => {
          const { label, limit } = fields[key];
          const choices = options[key];
          const multiline = key === 'description' || key === 'bio';
          const props = {
            id: `profile-${key}`,
            value: draft[key],
            className: `${control} ${errors[key] ? 'border-rose-500' : 'border-slate-300'}`,
            'aria-invalid': Boolean(errors[key]),
            'aria-describedby': `hint-${key}`,
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
              setDraft({ ...draft, [key]: event.target.value }),
          };
          return (
            <div key={key} className={multiline || key === 'fullName' || key === 'website' ? 'sm:col-span-2' : ''}>
              <label htmlFor={props.id} className="text-sm font-medium text-slate-700">{label}</label>
              {choices ? (
                <select {...props}>
                  <option value="">Select {label.toLowerCase()}</option>
                  {choices.map(choice => <option key={choice}>{choice}</option>)}
                </select>
              ) : multiline ? (
                <textarea {...props} rows={4} maxLength={limit} />
              ) : (
                <input {...props} required={key === 'fullName'} maxLength={limit}
                  type={key === 'website' ? 'url' : key === 'phone' ? 'tel' : 'text'} />
              )}
              <div id={`hint-${key}`} className="mt-1 flex justify-between gap-2 text-xs text-slate-500">
                <span className="text-rose-700" aria-live="polite">{errors[key]}</span>
                {!choices && <span>{draft[key].length}/{limit}</span>}
              </div>
            </div>
          );
        })}
      </fieldset>
      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 text-sm font-medium">
        <button type="submit" disabled={!dirty || saving || Boolean(Object.keys(errors).length)}
          className="rounded-lg bg-brand-600 px-4 py-2.5 text-white hover:bg-brand-700 disabled:opacity-50">
          {saving ? 'Saving…' : 'Save changes'}
        </button>
        <button type="button" disabled={saving} onClick={() => reset(true)}
          className="rounded-lg border border-slate-300 px-4 py-2.5 hover:bg-slate-50">Cancel</button>
        <button type="button" disabled={!dirty || saving} onClick={() => reset(false)}
          className="p-2 text-brand-700 hover:underline disabled:opacity-50">Reset fields</button>
      </div>
    </form>
  );
}
