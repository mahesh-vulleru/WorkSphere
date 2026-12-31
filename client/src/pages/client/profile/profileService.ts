import { editableProfile, type ClientProfile } from './ClientProfileValidation';

export interface ProfileRecord {
  ownerId: string;
  profile: ClientProfile;
  updatedAt: string | null;
}

// Implementations must use the authenticated session for both operations.
export interface ClientProfileService {
  load: (signal: AbortSignal) => Promise<ProfileRecord>;
  update: (profile: ClientProfile, signal: AbortSignal) => Promise<ProfileRecord>;
}

export function ownRecord(record: ProfileRecord, accountId: string): ProfileRecord {
  if (!accountId.trim() || record.ownerId !== accountId) throw new Error('Profile owner mismatch');
  return {
    ownerId: accountId,
    profile: editableProfile(record.profile),
    updatedAt: record.updatedAt && Number.isFinite(Date.parse(record.updatedAt)) ? record.updatedAt : null,
  };
}

export const createPreviewService = import.meta.env.DEV
  ? (ownerId: string, fullName: string): ClientProfileService => {
      let record: ProfileRecord = { ownerId, profile: editableProfile({ fullName }), updatedAt: null };
      return {
        async load(signal) {
          signal.throwIfAborted();
          return record;
        },
        async update(profile, signal) {
          await new Promise(resolve => window.setTimeout(resolve, 250));
          signal.throwIfAborted();
          record = { ownerId, profile: editableProfile(profile), updatedAt: new Date().toISOString() };
          return record;
        },
      };
    }
  : undefined;
