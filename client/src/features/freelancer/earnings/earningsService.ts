import type { EarningsResponse } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const MOCK_EARNINGS: EarningsResponse = {
  totalConfirmed: 2300,
  totalPending: 1600,
  currency: 'USD',
  records: [
    {
      id: 'pay-1',
      projectTitle: 'Node.js Auth Microservice',
      milestoneTitle: 'Auth Endpoints & Tests',
      amount: 1500,
      currency: 'USD',
      status: 'paid',
      paidAt: '2026-12-21T10:00:00.000Z',
      createdAt: '2026-12-20T09:00:00.000Z',
    },
    {
      id: 'pay-2',
      projectTitle: 'React Analytics Portal',
      milestoneTitle: 'UI Wireframes & Layout',
      amount: 800,
      currency: 'USD',
      status: 'paid',
      paidAt: '2026-12-28T15:30:00.000Z',
      createdAt: '2026-12-27T11:00:00.000Z',
    },
    {
      id: 'pay-3',
      projectTitle: 'React Analytics Portal',
      milestoneTitle: 'Dashboard Charts & API Integration',
      amount: 1600,
      currency: 'USD',
      status: 'pending',
      createdAt: '2026-12-30T14:00:00.000Z',
    },
  ],
};

export async function fetchFreelancerEarnings(): Promise<EarningsResponse> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 150));
    return MOCK_EARNINGS;
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/earnings`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to load earnings (${res.status})`);
  return res.json() as Promise<EarningsResponse>;
}
