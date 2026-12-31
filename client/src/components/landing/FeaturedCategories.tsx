import { ArrowUpRight } from 'lucide-react';
import { POPULAR_CATEGORIES } from '../../data/landingData';

interface FeaturedCategoriesProps {
  onSelectCategory: (category: string) => void;
}

export function FeaturedCategories({ onSelectCategory }: FeaturedCategoriesProps) {
  return (
    <section id="categories" className="bg-slate-50/70 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Popular Categories
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Browse work by discipline
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Explore specialized opportunities across the skills modern teams rely on most.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_CATEGORIES.map((category) => {
            const Icon = category.icon;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelectCategory(category.title)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-orange-200 hover:shadow-md"
              >
                <div>
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white transition-colors group-hover:bg-orange-500">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-slate-900">{category.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {category.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <span className="text-xs font-semibold text-slate-500">{category.jobCount}</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-orange-500" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
