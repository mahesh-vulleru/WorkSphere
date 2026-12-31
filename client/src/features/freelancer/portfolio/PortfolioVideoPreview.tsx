import { Play, X } from 'lucide-react';
import { useState } from 'react';

interface PortfolioVideoPreviewProps {
  title: string;
  videoUrl: string;
  posterUrl?: string;
}

export function PortfolioVideoPreview({
  title,
  videoUrl,
  posterUrl,
}: PortfolioVideoPreviewProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="group relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-900"
      >
        {posterUrl && (
          <img
            src={posterUrl}
            alt={title}
            className="h-full w-full object-cover opacity-70 transition-opacity group-hover:opacity-55"
          />
        )}
        <span className="absolute flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-indigo-600 shadow-md transition-transform group-hover:scale-110">
          <Play className="h-5 w-5 fill-current pl-0.5" />
        </span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/85 p-4"
        >
          <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-black shadow-xl">
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close video preview"
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
            >
              <X className="h-5 w-5" />
            </button>
            <video
              src={videoUrl}
              poster={posterUrl}
              controls
              autoPlay
              className="aspect-video w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
}
