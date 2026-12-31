import { useEffect, useRef, useState } from 'react';
import { editableProfile, keys, validateProfile } from './ClientProfileValidation';
import { ownRecord, type ClientProfileService, type ImageKind, type ProfileRecord } from './profileService';

export function useClientProfile(accountId: string, service: ClientProfileService, onDirty?: (dirty: boolean) => void) {
  const [record, setRecord] = useState<ProfileRecord>();
  const [draft, setDraft] = useState(() => editableProfile({}));
  const [editing, setEditing] = useState(false);
  const [imageDirty, setImageDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const pending = useRef<AbortController | null>(null);
  const dirty = imageDirty || (editing && keys.some(key => draft[key] !== record?.profile[key]));
  const errors = validateProfile(draft);

  useEffect(() => {
    const controller = new AbortController();
    setRecord(undefined);
    setEditing(false);
    setSaving(false);
    setError('');
    setMessage('');
    async function fetchProfile() {
      try {
        const result = ownRecord(await service.load(controller.signal), accountId);
        if (controller.signal.aborted) return;
        setRecord(result);
        setDraft(result.profile);
      } catch {
        if (!controller.signal.aborted) setError('Could not load your profile. Please retry.');
      }
    }
    void fetchProfile();
    return () => {
      controller.abort();
      pending.current?.abort();
      pending.current = null;
    };
  }, [accountId, service, attempt]);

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

  function reset(exit: boolean) {
    if (!record || saving || (dirty && !window.confirm('Discard your unsaved profile changes?'))) return;
    setDraft(record.profile);
    setEditing(!exit);
    setMessage('');
    setError('');
  }

  async function save() {
    if (!dirty || pending.current || Object.keys(errors).length) return;
    const controller = new AbortController();
    pending.current = controller;
    setSaving(true);
    setError('');
    try {
      const result = ownRecord(await service.update(editableProfile(draft), controller.signal), accountId);
      if (controller.signal.aborted) return;
      setRecord(result);
      setDraft(result.profile);
      setEditing(false);
      setMessage('Profile saved.');
    } catch {
      if (!controller.signal.aborted) setError('Could not save your profile. Your edits are still here. Please retry.');
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setSaving(false);
      }
    }
  }

  async function saveImage(kind: ImageKind, image: Blob | null, signal: AbortSignal) {
    if (!service.updateImage) throw new Error('Image service unavailable');
    const updated = ownRecord(await service.updateImage(kind, image, signal), accountId);
    signal.throwIfAborted();
    setRecord(updated);
    setDraft(updated.profile);
    setMessage('');
  }

  return {
    saveImage, setImageDirty, imageDirty,
    record, draft, setDraft, editing, saving, dirty, errors, error, message,
    retry: () => setAttempt(value => value + 1), reset, save,
  };
}
