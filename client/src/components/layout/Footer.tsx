import { Globe } from 'lucide-react';

const FOOTER_COLUMNS = [
  {
    heading: 'Marketplace',
    links: ['Development', 'Design & Creative', 'AI & Machine Learning', 'Growth & Marketing'],
  },
  {
    heading: 'For Clients',
    links: ['How to Hire', 'Enterprise Solutions', 'Project Scoping', 'Trust & Safety'],
  },
  {
    heading: 'For Talent',
    links: ['Join as a Freelancer', 'Community Hub', 'Resources', 'Success Stories'],
  },
  {
    heading: 'Company',
    links: ['About WorkSphere', 'Careers', 'Privacy Policy', 'Terms of Service'],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="footer" className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-6">
          {/* Brand summary */}
          <div className="lg:col-span-2">
            <a href="#hero" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Globe className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight">WorkSphere</span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              A modern freelance marketplace connecting independent experts with teams building
              ambitious products around the world.
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-4">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading}>
                <h3 className="text-sm font-semibold text-white">{column.heading}</h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((label) => (
                    <li key={label}>
                      <a
                        href="#hero"
                        className="text-sm text-slate-400 transition-colors hover:text-white"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {year} WorkSphere. All rights reserved.</p>
          <p>Built with React, TypeScript, Express, and MongoDB.</p>
        </div>
      </div>
    </footer>
  );
}
