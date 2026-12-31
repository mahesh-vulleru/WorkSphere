import type { ProposalInput } from './types';

export type ProposalValidationErrors = Partial<Record<keyof ProposalInput, string>>;

export function validateProposalInput(input: ProposalInput): ProposalValidationErrors {
  const errors: ProposalValidationErrors = {};

  if (!input.coverLetter.trim() || input.coverLetter.trim().length < 20) {
    errors.coverLetter = 'Cover letter must be at least 20 characters.';
  } else if (input.coverLetter.trim().length > 2000) {
    errors.coverLetter = 'Cover letter must be 2000 characters or fewer.';
  }

  if (!Number.isFinite(input.bidAmount) || input.bidAmount <= 0) {
    errors.bidAmount = 'Enter a valid bid amount greater than 0.';
  }

  if (input.bidType !== 'fixed' && input.bidType !== 'hourly') {
    errors.bidType = 'Select a valid bid type.';
  }

  if (
    !Number.isFinite(input.estimatedDeliveryDays) ||
    !Number.isInteger(input.estimatedDeliveryDays) ||
    input.estimatedDeliveryDays < 1 ||
    input.estimatedDeliveryDays > 365
  ) {
    errors.estimatedDeliveryDays = 'Delivery days must be a whole number between 1 and 365.';
  }

  if (input.attachmentUrl) {
    try {
      const parsed = new URL(input.attachmentUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.attachmentUrl = 'Attachment URL must start with http:// or https://.';
      }
    } catch {
      errors.attachmentUrl = 'Enter a valid attachment URL.';
    }
  }

  return errors;
}
