import type { FreelancerProfileErrors, UpdateFreelancerProfileInput } from './types';

export function validateFreelancerProfile(
  input: UpdateFreelancerProfileInput
): FreelancerProfileErrors {
  const errors: FreelancerProfileErrors = {};

  if (!input.headline.trim() || input.headline.trim().length < 5) {
    errors.headline = 'Headline must be at least 5 characters.';
  } else if (input.headline.trim().length > 100) {
    errors.headline = 'Headline must be 100 characters or fewer.';
  }

  if (!input.bio.trim() || input.bio.trim().length < 20) {
    errors.bio = 'Bio must be at least 20 characters.';
  } else if (input.bio.trim().length > 1000) {
    errors.bio = 'Bio must be 1000 characters or fewer.';
  }

  if (!input.location.trim()) {
    errors.location = 'Location is required.';
  }

  if (!input.skills.length) {
    errors.skills = 'Add at least one skill.';
  }

  if (!Number.isFinite(input.hourlyRate) || input.hourlyRate < 1 || input.hourlyRate > 1000) {
    errors.hourlyRate = 'Hourly rate must be between $1 and $1000.';
  }

  if (!['available', 'busy', 'unavailable'].includes(input.availability)) {
    errors.availability = 'Select a valid availability status.';
  }

  return errors;
}
