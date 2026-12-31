import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import { SAMPLE_FREELANCERS } from '../../data/landingData';

export function FeaturedFreelancers() {
  return (
    <section id="featured-freelancers" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
              Featured Talent
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Discover independent specialists
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Sample freelancer profiles displayed as a preview of the upcoming talent directory.
            </p>
          </div>
          <Link
            to="/register"
            className="text-sm font-semibold text-slate-900 underline decoration-orange-500 underline-offset-4 hover:text-orange-600"
          >
            Join as talent
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_FREELANCERS.map((person) => {
            const initials = person.name
              .split(' ')
              .slice(0, 2)
              .map((p) => p[0])
              .join('')
              .toUpperCase();

            return (
              <article
                key={person.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {person.name}
                      </h3>
                      <p className="truncate text-xs text-slate-500">{person.role}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {person.location}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      <Star className="h-3.5 w-3.5 fill-orange-400 text-orange-400" />
                      {person.rating}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {person.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm font-bold text-slate-900">{person.hourlyRate}</span>
                  <span className="text-xs text-slate-500">{person.completedJobs} jobs</span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
