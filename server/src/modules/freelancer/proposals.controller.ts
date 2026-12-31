import type { Request, Response } from 'express';

interface ProposalRecord {
  id: string;
  jobId: string;
  coverLetter: string;
  bidAmount: number;
  bidType: 'fixed' | 'hourly';
  estimatedDeliveryDays: number;
  attachmentUrl?: string;
  status: 'pending' | 'shortlisted' | 'accepted' | 'rejected' | 'withdrawn';
  submittedAt: string;
}

export const proposalStore: ProposalRecord[] = [
  {
    id: 'prop-1',
    jobId: 'job-2',
    coverLetter: 'I have 4+ years building Node.js + MongoDB APIs with JWT role auth.',
    bidAmount: 45,
    bidType: 'hourly',
    estimatedDeliveryDays: 21,
    status: 'pending',
    submittedAt: '2026-12-30T11:00:00.000Z',
  },
];

export function listMyProposals(_req: Request, res: Response): void {
  res.status(200).json(proposalStore);
}

export function createProposal(req: Request, res: Response): void {
  const { jobId } = req.params;
  const duplicate = proposalStore.find(
    (p) => p.jobId === jobId && (p.status === 'pending' || p.status === 'shortlisted')
  );
  if (duplicate) {
    res.status(409).json({ message: 'You already have an active proposal for this job.' });
    return;
  }

  const { coverLetter, bidAmount, bidType, estimatedDeliveryDays, attachmentUrl } =
    (req.body ?? {}) as Partial<ProposalRecord>;

  if (typeof coverLetter !== 'string' || coverLetter.trim().length < 20) {
    res.status(400).json({ message: 'Cover letter must be at least 20 characters.' });
    return;
  }
  if (typeof bidAmount !== 'number' || !Number.isFinite(bidAmount) || bidAmount < 1) {
    res.status(400).json({ message: 'Bid amount must be a positive number.' });
    return;
  }
  if (bidType !== 'fixed' && bidType !== 'hourly') {
    res.status(400).json({ message: 'Bid type must be fixed or hourly.' });
    return;
  }
  if (
    typeof estimatedDeliveryDays !== 'number' ||
    !Number.isFinite(estimatedDeliveryDays) ||
    estimatedDeliveryDays < 1
  ) {
    res.status(400).json({ message: 'Estimated delivery days must be at least 1.' });
    return;
  }

  const record: ProposalRecord = {
    id: `prop-${Date.now()}`,
    jobId,
    coverLetter: coverLetter.trim(),
    bidAmount,
    bidType,
    estimatedDeliveryDays,
    attachmentUrl: typeof attachmentUrl === 'string' && attachmentUrl.trim() ? attachmentUrl.trim() : undefined,
    status: 'pending',
    submittedAt: new Date().toISOString(),
  };

  proposalStore.unshift(record);
  res.status(201).json(record);
}

export function withdrawProposal(req: Request, res: Response): void {
  const { proposalId } = req.params;
  const proposal = proposalStore.find((p) => p.id === proposalId);
  if (!proposal) {
    res.status(404).json({ message: 'Proposal not found.' });
    return;
  }
  if (proposal.status !== 'pending' && proposal.status !== 'shortlisted') {
    res.status(400).json({ message: 'Only pending or shortlisted proposals can be withdrawn.' });
    return;
  }
  proposal.status = 'withdrawn';
  res.status(200).json(proposal);
}
