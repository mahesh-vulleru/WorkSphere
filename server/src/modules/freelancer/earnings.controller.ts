import type { Request, Response } from 'express';

const EARNINGS_RESPONSE = {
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

export function getFreelancerEarnings(_req: Request, res: Response): void {
  res.status(200).json(EARNINGS_RESPONSE);
}
