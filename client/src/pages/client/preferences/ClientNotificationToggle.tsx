import type { Preferences } from './clientPreferenceValidation';

export interface SettingsProps {
  value: Preferences;
  change: (value: Preferences) => void;
}

export const control = 'mt-1 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:outline-brand-600 disabled:opacity-60';

interface ToggleProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  toggle: (enabled: boolean) => void;
}

export function ClientNotificationToggle({ label, checked, disabled, toggle }: ToggleProps) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled}
      onClick={() => toggle(!checked)}
      className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg text-left text-sm font-medium focus-visible:outline-brand-600 disabled:opacity-60">
      {label}
      <span aria-hidden className={`flex h-6 w-11 shrink-0 items-center rounded-full p-1 ${checked ? 'bg-brand-600' : 'bg-slate-400'}`}>
        <span className={`h-4 w-4 rounded-full bg-white shadow-sm motion-safe:transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  );
}
