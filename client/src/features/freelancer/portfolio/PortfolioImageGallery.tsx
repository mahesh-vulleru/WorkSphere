import { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface PortfolioImageGalleryProps {
  images: string[];
  title: string;
}

export function PortfolioImageGallery({ images, title }: PortfolioImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (images.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-400">
        No images uploaded
      </div>
    );
  }

  const showPrev = () =>
    setActiveIndex((idx) => (idx === null ? null : (idx - 1 + images.length) % images.length));
  const showNext = () =>
    setActiveIndex((idx) => (idx === null ? null : (idx + 1) % images.length));

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((src, index) => (
          <button
            key={`${src}-${index}`}
            type="button"
            onClick={() => setActiveIndex(index)}
            className="overflow-hidden rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <img
              src={src}
              alt={`${title} screenshot ${index + 1}`}
              className="h-28 w-full object-cover transition-transform hover:scale-105"
            />
          </button>
        ))}
      </div>

      {activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4"
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            aria-label="Close gallery"
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          {images.length > 1 && (
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous image"
              className="mr-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <img
            src={images[activeIndex]}
            alt={`${title} preview ${activeIndex + 1}`}
            className="max-h-[80vh] max-w-[80vw] rounded-xl object-contain"
          />
          {images.length > 1 && (
            <button
              type="button"
              onClick={showNext}
              aria-label="Next image"
              className="ml-3 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
