import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { ClientJobBasicDetails, secondary } from './ClientJobBasicDetails';
import { ClientJobBudgetCalculator } from './ClientJobBudgetCalculator';
import { ClientJobPreview } from './ClientJobPreview';
import { ClientJobProgress, steps } from './ClientJobProgress';
import { ClientJobSkillsSelector } from './ClientJobSkillsSelector';
import { ClientJobTimeline } from './ClientJobTimeline';
import { stepFields } from './ClientJobValidation';
import { useClientJobCreation, type WizardProps } from './useClientJobCreation';

export function AuthenticatedClientJobCreation() {
  const { user, isAuthenticated, isInitializing } = useAuth();
  if (isInitializing) return <p role="status">Loading session…</p>;
  if (!isAuthenticated || user?.role !== 'Client' || user.status !== 'Active') {
    return <p role="alert">Sign in with an active client account to create jobs.</p>;
  }
  return <ClientJobCreationWizard accountId={user.id} />;
}

export function ClientJobCreationWizard(props: WizardProps) {
  const safeAccountId = (props.accountId ?? '').trim();
  if (!safeAccountId) return <p role="status">Sign in to create a job.</p>;
  return (
    <Wizard
      key={`${Boolean(props.publisher)}:${safeAccountId}`}
      {...props}
      accountId={safeAccountId}
    />
  );
}

function Wizard(props: WizardProps) {
  const wizard = useClientJobCreation(props);
  const { step, job, errors, change, go, busy, dirty, published, local, notice, error } = wizard;
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [generation, setGeneration] = useState(0);
  useEffect(() => { title.current?.focus(); }, [step, generation]);
  const review = step === 3;
  const problems = (stepFields[step] ?? []).filter(key => errors[key]);
  const fields = { job, change, errors: wizard.attempted ? errors : {} };
  const available = local || Boolean(props.publisher);

  function startOver() {
    dialog.current?.close();
    wizard.reset();
    setGeneration(n => n + 1);
  }

  function handleCancel() {
    if (!props.onCancel) return;
    if (dirty && !window.confirm('Leave this draft editor and discard unsaved changes?')) return;
    props.onCancel();
  }

  if (published) return (
    <section className="space-y-4 rounded-xl bg-white p-6">
      <p role="status" className="font-semibold text-emerald-800">{notice}</p>
      <div className="flex flex-wrap gap-2">
        {props.onCancel && (
          <button type="button" className={secondary} onClick={props.onCancel}>Back to Manage Jobs</button>
        )}
        <button type="button" className={secondary} onClick={startOver}>Create another job</button>
      </div>
    </section>
  );

  return (
    <div className="min-w-0">
      {props.contextNotice && (
        <p role="status" className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {props.contextNotice}
        </p>
      )}
      {local && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
        Development only · Save a draft for this account in the current browser tab. Publication is unavailable.
      </p>}
      {!available && <p role="status">You can review your listing, but publication is unavailable.</p>}
      <ClientJobProgress step={step} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 tabIndex={-1} ref={title} className="text-lg font-semibold outline-none">
          Step {step + 1} of 4 · {steps[step]}
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          {dirty && <span className="text-sm font-medium text-amber-800">Unsaved changes</span>}
          {props.onCancel && (
            <button type="button" className={secondary} disabled={busy} onClick={handleCancel}>Back to Manage Jobs</button>
          )}
          <button type="button" className={secondary} disabled={busy} onClick={() => dialog.current?.showModal()}>Reset form</button>
        </div>
      </div>
      <form noValidate onSubmit={event => { event.preventDefault(); void wizard.advance(); }}>
        <fieldset disabled={busy} className="min-w-0">
          <div className={review ? '' : 'grid items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'}>
            {!review && (
              <section key={generation} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                {step === 0 && <ClientJobBasicDetails {...fields} />}
                {step === 1 && <ClientJobSkillsSelector {...fields} />}
                {step === 2 && <><ClientJobBudgetCalculator {...fields} /><ClientJobTimeline {...fields} /></>}
                {wizard.attempted && problems.length > 0 && (
                  <ul role="alert" className="mt-4 list-disc space-y-1 rounded-xl bg-rose-50 p-4 pl-8 text-sm text-rose-800">
                    {problems.map(key => <li key={key}>{errors[key]}</li>)}
                  </ul>
                )}
              </section>
            )}
            <ClientJobPreview job={job} errors={errors} edit={review ? go : undefined} />
          </div>
          <div className="sticky bottom-0 mt-5 space-y-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
            {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
            {notice && <p role="status" className="text-sm text-brand-700">{notice}</p>}
            <div className="flex flex-wrap justify-between gap-2">
              <button type="button" className={secondary} disabled={step === 0} onClick={() => go(step - 1)}>Previous</button>
              <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
                disabled={busy || (review && (!available || (local && !dirty)))}>
                {busy ? 'Submitting…' : !review ? 'Next' : local ? 'Save session draft' : 'Publish job'}
              </button>
            </div>
          </div>
        </fieldset>
      </form>
      <dialog ref={dialog} aria-label="Reset job form" className="w-96 max-w-[90vw] rounded-2xl p-6 backdrop:bg-slate-900/40">
        <h3 className="text-lg font-semibold">Reset this job?</h3>
        <p className="my-4 text-sm text-slate-600">This clears all entered details{local && ' and the saved session draft'}.</p>
        <div className="flex justify-end gap-3">
          <button type="button" className={secondary} onClick={() => dialog.current?.close()}>Cancel</button>
          <button type="button" className="rounded-lg bg-rose-700 px-4 py-2 text-sm text-white" onClick={startOver}>Reset job</button>
        </div>
      </dialog>
    </div>
  );
}
