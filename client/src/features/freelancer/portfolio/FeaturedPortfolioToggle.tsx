import { Star } from 'lucide-react';

interface FeaturedToggleButtonProps {
  featured: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function FeaturedPortfolioToggle({
  featured,
  onToggle,
  disabled = false,
}: FeaturedToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-label={featured ? 'Remove from featured' : 'Mark as featured'}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
        featured
          ? 'bg-amber-50 text-amber-700 hover:bg-amber-100'
          : 'border border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
      }`}
    >
      <Star className={`h-3.5 w-3.5 ${featured ? 'fill-amber-400 text-amber-500' : ''}`} />
      {featured ? 'Featured' : 'Feature'}
    </button>
  );
}
