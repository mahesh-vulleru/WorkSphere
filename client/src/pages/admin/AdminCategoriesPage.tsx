import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Pencil, Plus, RefreshCw, Tag } from 'lucide-react';
import { CreateCategoryModal } from '../../components/admin/categories/CreateCategoryModal';
import { EditCategoryModal } from '../../components/admin/categories/EditCategoryModal';
import { apiRequest } from '../../services/api';

export interface MarketplaceCategory {
  id: string;
  name: string;
  description?: string;
  isActive?: boolean;
  status?: string;
  createdAt?: string;
}

interface CategoriesApiResponse {
  success: boolean;
  data: MarketplaceCategory[];
}

const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

function formatDate(value?: string): string {
  if (!value) return '—';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? value : DATE_FORMATTER.format(parsed);
}

function getCategoryStatus(category: MarketplaceCategory): { label: string; isActive: boolean } {
  if (typeof category.isActive === 'boolean') {
    return {
      label: category.isActive ? 'Active' : 'Inactive',
      isActive: category.isActive,
    };
  }
  const normalized = (category.status ?? 'Active').toLowerCase();
  return {
    label: category.status ?? 'Active',
    isActive: normalized === 'active',
  };
}

export function AdminCategoriesPage() {
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editTarget, setEditTarget] = useState<MarketplaceCategory | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiRequest<CategoriesApiResponse>('/admin/categories');
      setCategories(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setCategories([]);
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load categories. Ensure GET /api/admin/categories is available.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  const handleCreateCategory = async (payload: { name: string; description?: string }) => {
    if (isCreating) return;
    setIsCreating(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await apiRequest('/admin/categories', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setIsCreateOpen(false);
      setActionSuccess(`Category "${payload.name}" created.`);
      await loadCategories();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to create category. Ensure POST /api/admin/categories is available.'
      );
      setIsCreateOpen(false);
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditCategory = async (
    id: string,
    payload: { name: string; description?: string }
  ) => {
    if (isEditing) return;
    setIsEditing(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      await apiRequest(`/admin/categories/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setEditTarget(null);
      setActionSuccess(`Category "${payload.name}" updated.`);
      await loadCategories();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Unable to update category. Ensure PATCH /api/admin/categories/:id is available.'
      );
      setEditTarget(null);
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Admin Marketplace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Categories
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            All active and inactive marketplace categories configured in WorkSphere.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void loadCategories()}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setActionError(null);
              setActionSuccess(null);
              setIsCreateOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-slate-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Category
          </button>
        </div>
      </header>

      {/* Feedback Banners */}
      {actionSuccess && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          {actionSuccess}
        </div>
      )}
      {actionError && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          <AlertCircle className="h-4 w-4 text-rose-600" />
          {actionError}
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div
          className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
          aria-busy="true"
          aria-label="Loading categories"
        >
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="flex animate-pulse items-center justify-between gap-4 px-6 py-4">
                <div className="space-y-2">
                  <div className="h-3.5 w-40 rounded bg-slate-200" />
                  <div className="h-3 w-64 rounded bg-slate-100" />
                </div>
                <div className="h-6 w-20 rounded-full bg-slate-200" />
                <div className="hidden h-3.5 w-24 rounded bg-slate-100 sm:block" />
              </div>
            ))}
          </div>
        </div>
      ) : error ? (
        /* Error State */
        <div
          role="alert"
          className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/50 px-6 py-14 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Failed to load categories
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600">{error}</p>
          <button
            type="button"
            onClick={() => void loadCategories()}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : categories.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Tag className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">No categories yet</h2>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500">
            Marketplace categories will appear here once configured on the backend.
          </p>
        </div>
      ) : (
        /* Categories Table */
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3.5">
                    Name
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Description
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3.5">
                    Created Date
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categories.map((category) => {
                  const status = getCategoryStatus(category);
                  return (
                    <tr key={category.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900">
                        {category.name}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {category.description || <span className="text-slate-400">—</span>}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                            status.isActive
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200/80'
                              : 'bg-slate-100 text-slate-600 ring-slate-200/80'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              status.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {status.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-600">
                        {formatDate(category.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setActionError(null);
                            setActionSuccess(null);
                            setEditTarget(category);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isCreateOpen && (
        <CreateCategoryModal
          existingNames={categories.map((c) => c.name)}
          isSubmitting={isCreating}
          onCancel={() => setIsCreateOpen(false)}
          onSubmit={(payload) => void handleCreateCategory(payload)}
        />
      )}

      {editTarget && (
        <EditCategoryModal
          categoryId={editTarget.id}
          initialName={editTarget.name}
          initialDescription={editTarget.description}
          existingNames={categories.map((c) => c.name)}
          isSubmitting={isEditing}
          onCancel={() => setEditTarget(null)}
          onSubmit={(id, payload) => void handleEditCategory(id, payload)}
        />
      )}
    </div>
  );
}
