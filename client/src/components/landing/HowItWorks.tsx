import { useState } from 'react';
import { Briefcase, UserCheck } from 'lucide-react';
import { CLIENT_STEPS, FREELANCER_STEPS } from '../../data/landingData';

export function HowItWorks() {
  const [activeTab, setActiveTab] = useState<'client' | 'freelancer'>('client');
  const steps = activeTab === 'client' ? CLIENT_STEPS : FREELANCER_STEPS;

  return (
    <section id="how-it-works" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            How It Works
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Simple workflow for both sides
          </h2>

          {/* Toggle tabs */}
          <div
            className="mt-8 inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
            role="tablist"
            aria-label="Workflow role"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'client'}
              onClick={() => setActiveTab('client')}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'client'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              For Clients
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'freelancer'}
              onClick={() => setActiveTab('freelancer')}
              className={`inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
                activeTab === 'freelancer'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              For Freelancers
            </button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-7 transition-shadow hover:shadow-md"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-sm font-bold text-white">
                {item.step}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
