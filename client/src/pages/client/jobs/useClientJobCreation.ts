import { useEffect, useRef, useState } from 'react';
import { emptyJob, nextStep, validateJob, type Job } from './ClientJobValidation';
import { developmentDrafts, type JobPublisher } from './jobService';

export interface WizardProps {
  accountId: string;
  publisher?: JobPublisher;
  onDirty?: (dirty: boolean) => void;
  initialJob?: Job;
  initialStep?: number;
  initialAttempted?: boolean;
  contextNotice?: string;
  onCancel?: () => void;
  onPublished?: (jobId: string) => void;
}

export function useClientJobCreation({
  accountId,
  publisher,
  onDirty,
  initialJob,
  initialStep = 0,
  initialAttempted = false,
  onPublished,
}: WizardProps) {
  const drafts = publisher || initialJob ? undefined : developmentDrafts;
  const [initial] = useState(() => {
    if (initialJob) {
      return { job: { ...initialJob, skills: [...initialJob.skills] }, error: '' };
    }
    try {
      return { job: drafts?.load(accountId) ?? emptyJob(), error: '' };
    } catch {
      return { job: emptyJob(), error: 'Could not read your session draft. Check browser storage.' };
    }
  });
  const [job, setJob] = useState(initial.job);
  const [saved, setSaved] = useState(initial.job);
  const [step, setStep] = useState(() => Math.min(Math.max(0, Math.floor(initialStep)), 3));
  const [attempted, setAttempted] = useState(initialAttempted);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initial.error);
  const [notice, setNotice] = useState('');
  const [published, setPublished] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const dirty = JSON.stringify(job) !== JSON.stringify(saved);
  const errors = validateJob(job);

  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (!dirty) return;
    onDirty?.(true);
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      onDirty?.(false);
    };
  }, [dirty, onDirty]);

  function change(patch: Partial<Job>) {
    setJob(current => ({ ...current, ...patch }));
    setNotice('');
    setError('');
  }

  function go(target: number) {
    setAttempted(false);
    setError('');
    setStep(target);
  }

  function reset() {
    try {
      drafts?.clear(accountId);
      const blank = emptyJob();
      setJob(blank);
      setSaved(blank);
      setPublished(false);
      setNotice('');
      go(0);
    } catch {
      setError('Could not clear your session draft. Check browser storage.');
    }
  }

  async function advance() {
    if (pending.current || published) return;
    const target = nextStep(step, validateJob(job));
    if (target <= step && target < 3) {
      setStep(target);
      setAttempted(true);
      return;
    }
    if (step < 3) {
      go(target);
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    try {
      if (publisher) {
        const result = await publisher.publish({
          ...job, title: job.title.trim(), description: job.description.trim(),
          hours: job.budgetType === 'hourly' ? job.hours : '',
        }, controller.signal);
        if (controller.signal.aborted) return;
        if (result.status === 'rejected') {
          setError(result.message || 'The server rejected this job. Check the job details.');
          return;
        }
        if (result.status !== 'published' || !result.jobId.trim()) throw new Error('Missing confirmation');
        setPublished(true);
        setNotice(`Job published. Reference: ${result.jobId}`);
        onPublished?.(result.jobId);
      } else if (drafts) {
        await drafts.save(accountId, job, controller.signal);
        if (controller.signal.aborted) return;
        setNotice('Draft saved in this browser tab. No job was published.');
      } else {
        setError('Publication is unavailable.');
        return;
      }
      setSaved(job);
    } catch {
      if (!controller.signal.aborted) setError(drafts
        ? 'Draft could not be saved. Check browser storage and retry.'
        : 'Publication could not be confirmed. Check your jobs before retrying.');
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return { job, change, errors, step, attempted, advance, go, reset, dirty, busy, error, notice, published, local: Boolean(drafts) };
}
