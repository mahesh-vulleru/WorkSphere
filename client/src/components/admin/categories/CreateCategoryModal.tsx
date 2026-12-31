import { useState, type FormEvent } from 'react';
import { Tag, X } from 'lucide-react';

interface CreateCategoryModalProps {
  existingNames: string[];
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (payload: { name: string; description?: string }) => void;
}

export function CreateCategoryModal({
  existingNames,
  isSubmitting,
  onCancel,
  onSubmit,
}: CreateCategoryModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (trimmedName.length < 2) {
      setValidationError('Category name must be at least 2 characters.');
      return;
    }

    const isDuplicate = existingNames.some(
      (existing) => existing.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (isDuplicate) {
      setValidationError(`A category named "${trimmedName}" already exists.`);
      return;
    }

    setValidationError(null);
    onSubmit({
      name: trimmedName,
      description: description.trim() || undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-category-title"
      onClick={isSubmitting ? undefined : onCancel}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Tag className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-60"
            aria-label="Close create category dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h2 id="create-category-title" className="mt-4 text-lg font-semibold text-slate-900">
          Create Category
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Add a new marketplace category for job postings and talent discovery.
        </p>

        {validationError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
          >
            {validationError}
          </div>
        )}

        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="category-name" className="block text-xs font-semibold text-slate-700">
              Category Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (validationError) setValidationError(null);
              }}
              disabled={isSubmitting}
              placeholder="e.g., Cloud & DevOps"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:opacity-60"
              required
            />
          </div>

          <div>
            <label
              htmlFor="category-description"
              className="block text-xs font-semibold text-slate-700"
            >
              Description (optional)
            </label>
            <textarea
              id="category-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              placeholder="Briefly describe the types of projects in this category..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:opacity-60"
            />
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Creating...' : 'Create Category'}
          </button>
        </div>
      </form>
    </div>
  );
}
