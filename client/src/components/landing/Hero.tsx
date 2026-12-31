import { Search, Sparkles, ArrowRight } from 'lucide-react';
import { HERO_METRICS, POPULAR_SEARCHES } from '../../data/landingData';

export function Hero() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden border-b border-slate-100 bg-white pb-20 pt-16 sm:pb-28 sm:pt-24"
    >
      {/* Subtle ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden blur-3xl"
      >
        <div className="h-[34rem] w-[72rem] rounded-full bg-gradient-to-tr from-indigo-100/70 via-white to-sky-100/70 opacity-80" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          {/* Announcement badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-medium text-brand-700">
            <Sparkles className="h-3.5 w-3.5" />
            <span>The modern marketplace for independent talent</span>
          </div>

          {/* Headline */}
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Hire world-class talent,{' '}
            <span className="bg-gradient-to-r from-brand-600 to-sky-600 bg-clip-text text-transparent">
              faster than ever.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            WorkSphere connects ambitious teams with vetted engineers, designers, marketers, and
            strategists ready to ship your next milestone with clarity and speed.
          </p>

          {/* Search Bar UI */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mx-auto mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-200/50 sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-3 px-3 py-2">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="text"
                placeholder="Try 'React developer', 'Brand design', or 'SEO audit'..."
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-base"
                aria-label="Search freelance services"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              <span>Search</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Popular tags */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">Popular:</span>
            {POPULAR_SEARCHES.map((tag) => (
              <a
                key={tag}
                href="#categories"
                className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-600 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
              >
                {tag}
              </a>
            ))}
          </div>
        </div>

        {/* Metrics Row */}
        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-1 gap-6 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6 sm:grid-cols-3 sm:p-8">
          {HERO_METRICS.map((metric) => (
            <div key={metric.label} className="text-center">
              <p className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                {metric.value}
              </p>
              <p className="mt-1 text-sm font-medium text-slate-500">{metric.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
