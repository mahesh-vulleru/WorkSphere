export const PORTFOLIO_CATEGORIES = [
  'All',
  'Web Apps',
  'APIs & Backend',
  'UI/UX Design',
  'Mobile Apps',
  'Data & Analytics',
] as const;

export type PortfolioCategory = (typeof PORTFOLIO_CATEGORIES)[number];

interface PortfolioCategoryFilterProps {
  selected: PortfolioCategory;
  onSelect: (category: PortfolioCategory) => void;
}

export function PortfolioCategoryFilter({
  selected,
  onSelect,
}: PortfolioCategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {PORTFOLIO_CATEGORIES.map((category) => {
        const active = selected === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelect(category)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              active
                ? 'bg-indigo-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
