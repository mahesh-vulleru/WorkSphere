import { Link } from 'react-router-dom';
import { Globe } from 'lucide-react';

const FOOTER_COLUMNS = [
  {
    heading: 'Marketplace',
    links: [
      { label: 'Find Work', to: '/#featured-jobs' },
      { label: 'Find Talent', to: '/#featured-freelancers' },
      { label: 'Categories', to: '/#categories' },
      { label: 'How It Works', to: '/#how-it-works' },
    ],
  },
  {
    heading: 'For Clients',
    links: [
      { label: 'Post a Project', to: '/register' },
      { label: 'Client Sign In', to: '/login' },
      { label: 'Browse Specialists', to: '/#featured-freelancers' },
    ],
  },
  {
    heading: 'For Freelancers',
    links: [
      { label: 'Create Profile', to: '/register' },
      { label: 'Freelancer Sign In', to: '/login' },
      { label: 'Open Jobs', to: '/#featured-jobs' },
    ],
  },
  {
    heading: 'Platform',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Login', to: '/login' },
      { label: 'Sign Up', to: '/register' },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500 text-white">
                <Globe className="h-5 w-5" />
              </span>
              <span className="text-lg font-bold tracking-tight">WorkSphere</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              A modern freelance marketplace connecting independent specialists with teams building
              ambitious products worldwide.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-4">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading}>
                <h3 className="text-sm font-semibold text-white">{column.heading}</h3>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.to.startsWith('/#') ? (
                        <a
                          href={link.to.slice(1)}
                          className="text-sm text-slate-400 transition-colors hover:text-orange-400"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.to}
                          className="text-sm text-slate-400 transition-colors hover:text-orange-400"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {year} WorkSphere. All rights reserved.</p>
          <p>Connecting independent talent with ambitious teams.</p>
        </div>
      </div>
    </footer>
  );
}
