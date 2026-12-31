import { Bookmark } from 'lucide-react';

interface SaveJobButtonProps {
  saved: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function SaveJobButton({ saved, onToggle, disabled = false }: SaveJobButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-label={saved ? 'Remove from saved jobs' : 'Save job'}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
        saved
          ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
      }`}
    >
      <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-indigo-600' : ''}`} />
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}
