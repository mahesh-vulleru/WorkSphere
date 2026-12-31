import { editableProfile, type ClientProfile } from './ClientProfileValidation';

export type ImageKind = 'logo' | 'avatar';
export type ProfileImages = Partial<Record<ImageKind, Blob>>;

export interface ProfileRecord {
  images?: ProfileImages;
  ownerId: string;
  profile: ClientProfile;
  updatedAt: string | null;
}

// Implementations must use the authenticated session for both operations.
export interface ClientProfileService {
  updateImage?: (kind: ImageKind, image: Blob | null, signal: AbortSignal) => Promise<ProfileRecord>;
  load: (signal: AbortSignal) => Promise<ProfileRecord>;
  update: (profile: ClientProfile, signal: AbortSignal) => Promise<ProfileRecord>;
}

export function ownRecord(record: ProfileRecord, accountId: string): ProfileRecord {
  if (!accountId.trim() || record.ownerId !== accountId) throw new Error('Profile owner mismatch');
  return {
    images: record.images,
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
          record = { ...record, profile: editableProfile(profile), updatedAt: new Date().toISOString() };
          return record;
        },
        async updateImage(kind, image, signal) {
          await new Promise(resolve => window.setTimeout(resolve, 250));
          signal.throwIfAborted();
          const images = { ...record.images };
          if (image) images[kind] = image;
          else delete images[kind];
          record = { ...record, images, updatedAt: new Date().toISOString() };
          return record;
        },
      };
    }
  : undefined;
