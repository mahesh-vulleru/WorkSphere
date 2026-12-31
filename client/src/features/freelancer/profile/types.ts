export type AvailabilityStatus = 'available' | 'busy' | 'unavailable';

export interface FreelancerProfile {
  headline: string;
  bio: string;
  location: string;
  skills: string[];
  hourlyRate: number;
  availability: AvailabilityStatus;
  updatedAt: string;
}

export interface UpdateFreelancerProfileInput {
  headline: string;
  bio: string;
  location: string;
  skills: string[];
  hourlyRate: number;
  availability: AvailabilityStatus;
}

export type FreelancerProfileErrors = Partial<
  Record<keyof UpdateFreelancerProfileInput, string>
>;
