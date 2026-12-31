export type PayoutStatus = 'paid' | 'processing' | 'pending';

export interface EarningRecord {
  id: string;
  projectTitle: string;
  milestoneTitle: string;
  amount: number;
  currency: string;
  status: PayoutStatus;
  paidAt?: string;
  createdAt: string;
}

export interface EarningsResponse {
  totalConfirmed: number;
  totalPending: number;
  currency: string;
  records: EarningRecord[];
}
