import type { Request, Response } from 'express';
import type { AvailabilityStatus, FreelancerProfileDTO } from './profile.types';

const ALLOWED_AVAILABILITY: AvailabilityStatus[] = ['available', 'busy', 'unavailable'];

let profileStore: FreelancerProfileDTO = {
  headline: 'Full-Stack React & Node.js Developer',
  bio: 'Experienced engineer building scalable TypeScript web applications, REST APIs, and clean responsive dashboards.',
  location: 'Bengaluru, India',
  skills: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'Tailwind CSS'],
  hourlyRate: 45,
  availability: 'available',
  updatedAt: new Date().toISOString(),
};

/**
 * GET /api/v1/freelancer/profile
 * Integration note: Load the authenticated freelancer's own profile from the shared User/Profile model.
 */
export function getFreelancerProfile(_req: Request, res: Response): void {
  res.status(200).json(profileStore);
}

/**
 * PATCH /api/v1/freelancer/profile
 * Integration note: Scope updates to req.user.id using shared auth + freelancer role middleware.
 */
export function updateFreelancerProfile(req: Request, res: Response): void {
  const { headline, bio, location, skills, hourlyRate, availability } =
    (req.body ?? {}) as Partial<FreelancerProfileDTO>;

  if (typeof headline !== 'string' || headline.trim().length < 5 || headline.trim().length > 100) {
    res.status(400).json({ message: 'Headline must be between 5 and 100 characters.' });
    return;
  }
  if (typeof bio !== 'string' || bio.trim().length < 20 || bio.trim().length > 1000) {
    res.status(400).json({ message: 'Bio must be between 20 and 1000 characters.' });
    return;
  }
  if (typeof location !== 'string' || !location.trim()) {
    res.status(400).json({ message: 'Location is required.' });
    return;
  }
  if (!Array.isArray(skills) || skills.length === 0 || skills.some((s) => typeof s !== 'string')) {
    res.status(400).json({ message: 'Provide at least one valid skill.' });
    return;
  }
  if (typeof hourlyRate !== 'number' || !Number.isFinite(hourlyRate) || hourlyRate < 1 || hourlyRate > 1000) {
    res.status(400).json({ message: 'Hourly rate must be between 1 and 1000.' });
    return;
  }
  if (!availability || !ALLOWED_AVAILABILITY.includes(availability)) {
    res.status(400).json({ message: 'Invalid availability status.' });
    return;
  }

  profileStore = {
    headline: headline.trim(),
    bio: bio.trim(),
    location: location.trim(),
    skills: skills.map((s) => s.trim()).filter(Boolean),
    hourlyRate,
    availability,
    updatedAt: new Date().toISOString(),
  };

  res.status(200).json(profileStore);
}
