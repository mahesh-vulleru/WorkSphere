import type { Request, Response } from 'express';
import type { FreelancerOverviewResponse } from './freelancer.types';

/**
 * GET /api/v1/freelancer/overview
 * Integration note: Replace placeholder metrics with queries against shared
 * User/Profile, Proposal, Project, and Payment models once merged.
 * Enforce auth + freelancer role middleware when mounted in server/src/routes/index.ts.
 */
export function getFreelancerOverview(_req: Request, res: Response): void {
  const payload: FreelancerOverviewResponse = {
    freelancerName: 'Alex Morgan',
    summary: {
      profileCompleteness: 82,
      missingProfileFields: ['Portfolio item #3', 'Hourly rate confirmation'],
      submittedProposals: 14,
      pendingProposals: 5,
      activeProjects: 3,
      completedProjects: 19,
      totalEarnings: 18450,
      pendingPayout: 1200,
      currency: 'USD',
    },
    updatedAt: new Date().toISOString(),
  };

  res.status(200).json(payload);
}
