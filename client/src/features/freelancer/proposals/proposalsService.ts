import type { FreelancerProposal, ProposalInput } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const mockProposals: FreelancerProposal[] = [
  {
    id: 'prop-1',
    jobId: 'job-2',
    jobTitle: 'Node.js REST API & MongoDB Schema',
    coverLetter: 'I have 4+ years building Node.js + MongoDB APIs with JWT role auth.',
    bidAmount: 45,
    bidType: 'hourly',
    estimatedDeliveryDays: 21,
    status: 'pending',
    submittedAt: '2026-12-30T11:00:00.000Z',
  },
];

export async function fetchMyProposals(): Promise<FreelancerProposal[]> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 150));
    return [...mockProposals];
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/proposals`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to load proposals (${res.status})`);
  return res.json() as Promise<FreelancerProposal[]>;
}

export async function submitProposal(
  jobId: string,
  jobTitle: string,
  input: ProposalInput
): Promise<FreelancerProposal> {
  if (USE_MOCK) {
    const duplicate = mockProposals.find(
      (p) => p.jobId === jobId && (p.status === 'pending' || p.status === 'shortlisted')
    );
    if (duplicate) throw new Error('You already have an active proposal for this job.');
    const created: FreelancerProposal = {
      ...input,
      id: `prop-${Date.now()}`,
      jobId,
      jobTitle,
      status: 'pending',
      submittedAt: new Date().toISOString(),
    };
    mockProposals.unshift(created);
    return created;
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/jobs/${encodeURIComponent(jobId)}/proposals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message || `Failed to submit proposal (${res.status})`);
  }
  return res.json() as Promise<FreelancerProposal>;
}

export async function withdrawProposal(proposalId: string): Promise<FreelancerProposal> {
  if (USE_MOCK) {
    const found = mockProposals.find((p) => p.id === proposalId);
    if (!found) throw new Error('Proposal not found.');
    if (found.status !== 'pending' && found.status !== 'shortlisted') {
      throw new Error('Only pending or shortlisted proposals can be withdrawn.');
    }
    found.status = 'withdrawn';
    return { ...found };
  }
  const res = await fetch(
    `${API_BASE_URL}/v1/freelancer/proposals/${encodeURIComponent(proposalId)}/withdraw`,
    { method: 'PATCH', credentials: 'include' }
  );
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message || `Failed to withdraw proposal (${res.status})`);
  }
  return res.json() as Promise<FreelancerProposal>;
}
