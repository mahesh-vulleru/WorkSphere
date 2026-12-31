import { useState, type FormEvent } from 'react';
import { UploadCloud } from 'lucide-react';

interface MilestoneDeliverableFormProps {
  onSubmit: (note: string, url: string) => Promise<void>;
  onCancel: () => void;
}

export function MilestoneDeliverableForm({
  onSubmit,
  onCancel,
}: MilestoneDeliverableFormProps) {
  const [note, setNote] = useState('');
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim()) {
      setError('Add a short summary of your deliverable.');
      return;
    }
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(note, url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit deliverable.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
    >
      {error && <p className="text-xs text-rose-600">{error}</p>}
      <textarea
        rows={2}
        placeholder="Describe what you delivered..."
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
      />
      <input
        type="url"
        placeholder="Deliverable or media URL (optional)"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
      />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <UploadCloud className="h-3.5 w-3.5" />
          {isSubmitting ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </form>
  );
}
