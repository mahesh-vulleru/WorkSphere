import { Link } from 'react-router-dom';
import { ArrowRight, Search, Sparkles } from 'lucide-react';
import { POPULAR_SEARCHES } from '../../data/landingData';

interface HeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
}

export function Hero({ searchQuery, onSearchChange, onSearchSubmit }: HeroProps) {
  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-slate-100 bg-white pb-20 pt-16 sm:pb-24 sm:pt-24"
    >
      {/* Subtle ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden blur-3xl"
      >
        <div className="h-[32rem] w-[70rem] rounded-full bg-gradient-to-tr from-slate-100 via-orange-50/60 to-slate-100 opacity-90" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200/80 bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-orange-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Modern freelance marketplace for ambitious teams</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Connect with top talent.{' '}
            <span className="text-orange-500">Ship great work faster.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            WorkSphere brings independent engineers, designers, writers, and strategists together
            with businesses ready to build, launch, and scale.
          </p>

          {/* Job Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit();
            }}
            className="mx-auto mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-200/50 sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-3 px-3 py-2">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search jobs by skill or title (e.g. React, Figma, Node.js)..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
                aria-label="Search jobs"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <span>Search Jobs</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Popular tags */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Popular:</span>
            {POPULAR_SEARCHES.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  onSearchChange(tag);
                  onSearchSubmit();
                }}
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-600 transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Primary CTAs */}
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="w-full rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 sm:w-auto"
            >
              Get Started Free
            </Link>
            <a
              href="#featured-jobs"
              className="w-full rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:w-auto"
            >
              Explore Open Jobs
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
