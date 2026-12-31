const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

let savedJobIds = new Set<string>(['job-1']);

export async function fetchSavedJobIds(): Promise<string[]> {
  if (USE_MOCK) {
    return Array.from(savedJobIds);
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/jobs/saved`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to load saved jobs (${res.status})`);
  return res.json() as Promise<string[]>;
}

export async function toggleSavedJob(jobId: string, shouldSave: boolean): Promise<string[]> {
  if (USE_MOCK) {
    if (shouldSave) {
      savedJobIds.add(jobId);
    } else {
      savedJobIds.delete(jobId);
    }
    return Array.from(savedJobIds);
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/jobs/${encodeURIComponent(jobId)}/save`, {
    method: shouldSave ? 'POST' : 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to update saved job (${res.status})`);
  return res.json() as Promise<string[]>;
}
