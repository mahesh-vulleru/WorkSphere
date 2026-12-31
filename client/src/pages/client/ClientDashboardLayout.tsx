import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Bell, ChevronRight, Menu, UserRound } from 'lucide-react';
import { ClientSidebar } from './ClientSidebar';
import { ClientOverview } from './ClientOverview';
import { ClientActivityTimeline } from './activity/ClientActivityTimeline';
import type { ActivitySource } from './activity/activity';
import { currentPage, navigation } from './navigation';
import { ClientProfilePage } from './profile/ClientProfilePage';
import { ClientJobCreationWizard } from './jobs/ClientJobCreationWizard';
import { ClientJobManagementPage } from './jobs/ClientJobManagementPage';
import type { ClientJobsSource, JobPublisher } from './jobs/jobService';
import { ClientNotificationPreferences } from './preferences/ClientNotificationPreferences';
import type { PreferenceService } from './preferences/preferenceService';
import { createPreviewService, type ClientProfileService } from './profile/profileService';

export interface ClientInfo {
  id?: string;
  name?: string | null;
  avatarUrl?: string | null;
}

interface ClientDashboardLayoutProps {
  client?: ClientInfo | null;
  activitySource?: ActivitySource | null;
  profileService?: ClientProfileService | null;
  preferenceService?: PreferenceService | null;
  jobsSource?: ClientJobsSource | null;
  jobPublisher?: JobPublisher;
  children?: ReactNode;
}

const preference = 'worksphere.client.sidebarCollapsed';

function readPreference() {
  try {
    return localStorage.getItem(preference) === 'true';
  } catch {
    return false;
  }
}

function ClientAvatar({ name, avatarUrl }: ClientInfo) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const words = name?.trim().split(/\s+/) ?? [];
  const initials = words
    .filter((_, index) => index === 0 || index === words.length - 1)
    .map(word => Array.from(word)[0])
    .join('').toUpperCase();

  return (
    <a
      href="#client/profile"
      aria-label="My Profile"
      className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 text-sm font-semibold text-brand-700"
    >
      {avatarUrl && failedUrl !== avatarUrl ? (
        <img src={avatarUrl} alt="" className="h-full w-full object-cover" onError={() => setFailedUrl(avatarUrl)} />
      ) : initials || <UserRound size={20} aria-hidden />}
    </a>
  );
}

export function ClientDashboardLayout({ client, children, activitySource, profileService, preferenceService, jobsSource, jobPublisher }: ClientDashboardLayoutProps) {
  const [active, setActive] = useState(currentPage);
  const [profileDirty, setProfileDirty] = useState(false);
  const [preferencesDirty, setPreferencesDirty] = useState(false);
  const [jobDirty, setJobDirty] = useState(false);
  const preview = profileService === undefined && Boolean(createPreviewService);
  const accountId = client?.id?.trim() || (preview ? 'preview' : '');
  const identity = client?.id || client;
  const service = useMemo(() => preview
    ? createPreviewService?.(accountId, client?.name ?? '')
    : profileService, [preview, accountId, identity, client?.name, profileService]);
  const [collapsed, setCollapsed] = useState(readPreference);
  const drawer = useRef<HTMLDialogElement>(null);
  const closeMenu = () => drawer.current?.close();

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    function handleNavigation() {
      const next = currentPage();
      if ((profileDirty || preferencesDirty || jobDirty) && active !== next && !window.confirm('Leave this page and discard unsaved changes?')) {
        window.history.replaceState(window.history.state, '', active.href);
        return;
      }
      setActive(next);
      closeMenu();
    }
    desktop.addEventListener('change', closeMenu);
    window.addEventListener('hashchange', handleNavigation);
    return () => {
      desktop.removeEventListener('change', closeMenu);
      window.removeEventListener('hashchange', handleNavigation);
    };
  }, [active, profileDirty, preferencesDirty, jobDirty]);

  useEffect(() => {
    const previous = document.title;
    document.title = `${active.label} | Client Dashboard | WorkSphere`;
    return () => { document.title = previous; };
  }, [active]);

  function toggleSidebar() {
    setCollapsed(!collapsed);
    try {
      localStorage.setItem(preference, String(!collapsed));
    } catch {
      // Storage can be disabled. Keep the preference in memory for this visit.
    }
  }

  return (
    <div className="flex min-h-dvh bg-slate-50 text-slate-900">
      <a
        href="#client-content"
        onClick={event => {
          event.preventDefault();
          document.getElementById('client-content')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:z-20 focus:bg-white focus:p-3"
      >
        Skip to content
      </a>
      <aside className={`sticky top-0 hidden h-dvh shrink-0 border-r border-slate-200 lg:block ${collapsed ? 'w-[73px]' : 'w-64'}`}>
        <ClientSidebar active={active} collapsed={collapsed} onToggle={toggleSidebar} />
      </aside>
      <dialog
        ref={drawer}
        aria-label="Client menu"
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[90vw] p-0 backdrop:bg-slate-900/40"
        onClick={event => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <ClientSidebar mobile active={active} onClose={closeMenu} />
      </dialog>
      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center gap-2 border-b border-slate-200 bg-white px-3 sm:gap-4 sm:px-6 lg:px-8">
          <button
            type="button"
            aria-label="Open menu"
            aria-haspopup="dialog"
            onClick={() => drawer.current?.showModal()}
            className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
          >
            <Menu aria-hidden />
          </button>
          <p className="flex-1 truncate text-sm font-semibold sm:text-base">
            Welcome, {client?.name?.trim() || 'Client'}
          </p>
          <a href="#client/notifications" aria-label="Notifications" className="rounded-full p-3 text-slate-600 hover:bg-slate-100">
            <Bell size={20} aria-hidden />
          </a>
          <ClientAvatar name={client?.name} avatarUrl={client?.avatarUrl} />
        </header>
        <main id="client-content" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:p-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-600">
            <a href={navigation[0].href} className="hover:text-brand-700">Dashboard</a>
            <ChevronRight size={16} aria-hidden />
            <span aria-current="page">{active.label}</span>
          </nav>
          <h1 className="mb-6 mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{active.label}</h1>
          {children === undefined && active === navigation[0] ? <ClientOverview /> : children}
          {children === undefined && active.href === '#client/jobs' && (
            <ClientJobManagementPage accountId={accountId} source={jobsSource} jobPublisher={jobPublisher} onDirty={setJobDirty} />
          )}
          {children === undefined && active.href === '#client/jobs/new' && (
            <ClientJobCreationWizard accountId={client?.id ?? ''} publisher={jobPublisher} onDirty={setJobDirty} />
          )}
          {children === undefined && active.href === '#client/notifications' && (
            <ClientNotificationPreferences accountId={client?.id ?? ''} service={preferenceService} onDirty={setPreferencesDirty} />
          )}
          {children === undefined && active.href === '#client/profile' && (
            <a href="#client/notifications" className="mb-4 inline-block text-sm font-medium text-brand-700 hover:underline">
              Communication and notification preferences
            </a>
          )}
          {children === undefined && active.href === '#client/profile' && (
            service && accountId ? (
              <ClientProfilePage accountId={accountId} service={service} preview={preview} onDirty={setProfileDirty} />
            ) : <p role="status">Profile management is unavailable for this session.</p>
          )}
          {active === navigation[0] && <ClientActivityTimeline source={activitySource} />}
        </main>
      </div>
    </div>
  );
}
