export type AvailabilityStatus = 'available' | 'busy' | 'unavailable';

export interface FreelancerProfileDTO {
  headline: string;
  bio: string;
  location: string;
  skills: string[];
  hourlyRate: number;
  availability: AvailabilityStatus;
  updatedAt: string;
}
