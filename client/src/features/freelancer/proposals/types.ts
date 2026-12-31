export type ProposalBidType = 'fixed' | 'hourly';
export type ProposalStatus = 'pending' | 'shortlisted' | 'accepted' | 'rejected' | 'withdrawn';

export interface ProposalInput {
  coverLetter: string;
  bidAmount: number;
  bidType: ProposalBidType;
  estimatedDeliveryDays: number;
  attachmentUrl?: string;
}

export interface FreelancerProposal extends ProposalInput {
  id: string;
  jobId: string;
  jobTitle: string;
  status: ProposalStatus;
  submittedAt: string;
}
