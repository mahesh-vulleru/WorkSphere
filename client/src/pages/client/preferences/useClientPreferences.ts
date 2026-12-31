import { useEffect, useRef, useState } from 'react';
import { defaultPreferences, preferenceError, type Preferences } from './clientPreferenceValidation';
import { checkedRecord, type PreferenceRecord, type PreferenceService } from './preferenceService';

export function useClientPreferences(id: string, service: PreferenceService, onDirty?: (dirty: boolean) => void) {
  const [saved, setSaved] = useState<PreferenceRecord>();
  const [draft, setDraft] = useState<Preferences>();
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const dirty = Boolean(draft && JSON.stringify(draft) !== JSON.stringify(saved?.settings));
  const validation = draft ? preferenceError(draft, service.smsSupported) : '';

  useEffect(() => {
    const controller = new AbortController();
    setSaved(undefined);
    setDraft(undefined);
    setConfirmed(false);
    setSaving(false);
    setError('');
    async function load() {
      try {
        const record = checkedRecord(await service.load(controller.signal), id, service.smsSupported);
        if (!controller.signal.aborted) {
          setSaved(record);
          setDraft(record.settings);
        }
      } catch {
        if (!controller.signal.aborted) setError('Unable to load preferences. Check your connection or browser storage.');
      }
    }
    void load();
    return () => {
      controller.abort();
      pending.current?.abort();
      pending.current = null;
    };
  }, [id, service, attempt]);

  useEffect(() => {
    if (!dirty) return;
    onDirty?.(true);
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => {
      onDirty?.(false);
      window.removeEventListener('beforeunload', warn);
    };
  }, [dirty, onDirty]);

  function change(next: Preferences) {
    setDraft(next);
    setError('');
    setConfirmed(false);
  }

  async function save() {
    if (!draft || !dirty || validation || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setSaving(true);
    setError('');
    try {
      const result = checkedRecord(await service.update(draft, controller.signal), id, service.smsSupported);
      if (controller.signal.aborted) return;
      setSaved(result);
      setDraft(result.settings);
      setConfirmed(true);
    } catch {
      if (!controller.signal.aborted) setError('Unable to save preferences. Your changes are still available to retry.');
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setSaving(false);
      }
    }
  }

  return {
    draft, saved, saving, dirty, validation, error, confirmed, change, save,
    reset: () => change(defaultPreferences()), retry: () => setAttempt(n => n + 1),
  };
}
