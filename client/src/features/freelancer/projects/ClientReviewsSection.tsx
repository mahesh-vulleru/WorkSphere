import { Star } from 'lucide-react';

export interface ClientReviewItem {
  id: string;
  clientName: string;
  projectTitle: string;
  rating: number;
  comment: string;
  createdAt: string;
}

const DEFAULT_REVIEWS: ClientReviewItem[] = [
  {
    id: 'rev-1',
    clientName: 'Northstar Labs',
    projectTitle: 'React Analytics Portal',
    rating: 5,
    comment: 'Clean code, responsive UI, and clear updates at every milestone.',
    createdAt: '2026-12-28T16:00:00.000Z',
  },
  {
    id: 'rev-2',
    clientName: 'Peak Commerce',
    projectTitle: 'Node.js Auth Microservice',
    rating: 4.8,
    comment: 'Delivered on schedule with solid security practices.',
    createdAt: '2026-12-21T12:00:00.000Z',
  },
];

interface ClientReviewsSectionProps {
  reviews?: ClientReviewItem[];
}

export function ClientReviewsSection({ reviews = DEFAULT_REVIEWS }: ClientReviewsSectionProps) {
  const avg =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0';

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">Client Feedback &amp; Reviews</h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {avg} ({reviews.length})
        </span>
      </div>
      {reviews.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No client reviews yet.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{review.clientName}</p>
                  <p className="text-xs text-slate-500">{review.projectTitle}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {review.rating.toFixed(1)}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{review.comment}</p>
              <p className="mt-2 text-[11px] text-slate-400">
                {new Date(review.createdAt).toLocaleDateString()}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
