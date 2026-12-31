import { defaultPreferences, preferenceError, type Preferences } from './clientPreferenceValidation';

export interface PreferenceRecord {
  ownerId: string;
  settings: Preferences;
  savedAt: string | null;
}

// The server adapter must derive ownership from the authenticated session.
// Mandatory security alerts are intentionally absent from this optional settings model.
export interface PreferenceService {
  smsSupported: boolean;
  load: (signal: AbortSignal) => Promise<PreferenceRecord>;
  update: (settings: Preferences, signal: AbortSignal) => Promise<PreferenceRecord>;
}

export function checkedRecord(record: PreferenceRecord, id: string, sms: boolean) {
  if (record.ownerId !== id || !id.trim() || preferenceError(record.settings, sms)
    || (record.savedAt !== null && !Number.isFinite(Date.parse(record.savedAt)))) {
    throw new Error('Invalid preference record');
  }
  return record;
}

export const developmentService = import.meta.env.DEV
  ? (ownerId: string): PreferenceService => {
      const key = `worksphere.client.preferences.v1.${ownerId}`;
      return {
        smsSupported: false,
        async load(signal) {
          signal.throwIfAborted();
          const raw = localStorage.getItem(key);
          return raw === null ? { ownerId, settings: defaultPreferences(), savedAt: null }
            : checkedRecord(JSON.parse(raw), ownerId, false);
        },
        async update(settings, signal) {
          signal.throwIfAborted();
          const record = checkedRecord({ ownerId, settings, savedAt: new Date().toISOString() }, ownerId, false);
          localStorage.setItem(key, JSON.stringify(record));
          return record;
        },
      };
    }
  : undefined;
