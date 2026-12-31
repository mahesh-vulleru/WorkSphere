import { Link } from 'react-router-dom';
import { Clock, SearchX, ArrowRight } from 'lucide-react';
import { SAMPLE_FEATURED_JOBS } from '../../data/landingData';

interface FeaturedJobsProps {
  searchQuery: string;
  selectedCategory: string | null;
  onClearFilters: () => void;
}

export function FeaturedJobs({
  searchQuery,
  selectedCategory,
  onClearFilters,
}: FeaturedJobsProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredJobs = SAMPLE_FEATURED_JOBS.filter((job) => {
    const matchesCategory = !selectedCategory || job.category === selectedCategory;
    const matchesQuery =
      !normalizedQuery ||
      job.title.toLowerCase().includes(normalizedQuery) ||
      job.company.toLowerCase().includes(normalizedQuery) ||
      job.category.toLowerCase().includes(normalizedQuery) ||
      job.skills.some((skill) => skill.toLowerCase().includes(normalizedQuery));
    return matchesCategory && matchesQuery;
  });

  const hasFilter = normalizedQuery.length > 0 || Boolean(selectedCategory);

  return (
    <section id="featured-jobs" className="bg-slate-50/70 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
              Featured Jobs
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Explore sample opportunities
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Showing clearly marked demo job listings until the public job discovery API is connected.
            </p>
          </div>

          {hasFilter && (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Clear filter
            </button>
          )}
        </div>

        {filteredJobs.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <SearchX className="h-8 w-8 text-slate-400" />
            <h3 className="mt-3 text-base font-semibold text-slate-900">No matching demo jobs</h3>
            <p className="mt-1 text-sm text-slate-500">
              Try another keyword or clear your active filter.
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Show all sample jobs
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job) => (
              <article
                key={job.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                      {job.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {job.postedAgo}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-semibold text-slate-900">{job.title}</h3>
                  <p className="mt-1 text-xs font-medium text-slate-500">{job.company}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-medium text-orange-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{job.budget}</p>
                    <p className="text-[11px] text-slate-500">{job.type} price</p>
                  </div>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700"
                  >
                    Apply
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
