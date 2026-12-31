import { useCallback, useState } from 'react';
import type { ProposalInput } from './types';

const storageKey = (jobId: string) => `worksphere:proposal-draft:${jobId}`;

export function loadProposalDraft(jobId: string): Partial<ProposalInput> | null {
  try {
    const raw = window.localStorage.getItem(storageKey(jobId));
    return raw ? (JSON.parse(raw) as Partial<ProposalInput>) : null;
  } catch {
    return null;
  }
}

export function useProposalDraft(jobId: string) {
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const saveDraft = useCallback(
    (draft: Partial<ProposalInput>) => {
      try {
        window.localStorage.setItem(storageKey(jobId), JSON.stringify(draft));
        setSavedAt(new Date().toISOString());
      } catch {
        setSavedAt(null);
      }
    },
    [jobId]
  );

  const clearDraft = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey(jobId));
    } catch {
      return;
    } finally {
      setSavedAt(null);
    }
  }, [jobId]);

  return { savedAt, saveDraft, clearDraft, loadDraft: () => loadProposalDraft(jobId) };
}
