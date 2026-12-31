import { useState, type FormEvent } from 'react';
import { ExternalLink, FileText, Plus, Trash2 } from 'lucide-react';

export interface SharedProjectFile {
  id: string;
  name: string;
  url: string;
  uploadedBy: string;
  uploadedAt: string;
}

const INITIAL_FILES: SharedProjectFile[] = [
  {
    id: 'file-1',
    name: 'API-Contract-v1.pdf',
    url: 'https://example.com/api-contract.pdf',
    uploadedBy: 'Client',
    uploadedAt: '2026-12-29T10:00:00.000Z',
  },
];

export function ProjectFileSharingPanel() {
  const [files, setFiles] = useState<SharedProjectFile[]>(INITIAL_FILES);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    setFiles((prev) => [
      {
        id: `file-${Date.now()}`,
        name: name.trim(),
        url: url.trim(),
        uploadedBy: 'You',
        uploadedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    setName('');
    setUrl('');
  };

  const handleRemove = (id: string) => setFiles((prev) => prev.filter((f) => f.id !== id));

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Shared Files</h2>
      <form onSubmit={handleAdd} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="File name"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none sm:w-44"
        />
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="File URL (https://...)"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Share
        </button>
      </form>

      <ul className="mt-4 divide-y divide-slate-100">
        {files.map((file) => (
          <li key={file.id} className="flex items-center justify-between gap-3 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <FileText className="h-4 w-4 shrink-0 text-indigo-600" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{file.name}</p>
                <p className="text-xs text-slate-500">
                  {file.uploadedBy} · {new Date(file.uploadedAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <a
                href={file.url}
                target="_blank"
                rel="noreferrer"
                aria-label="Open file"
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => handleRemove(file.id)}
                aria-label="Remove file"
                className="rounded p-1.5 text-rose-500 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
