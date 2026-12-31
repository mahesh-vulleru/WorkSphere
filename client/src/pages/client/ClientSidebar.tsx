import { Globe, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { navigation, type DashboardLink } from './navigation';

type SidebarProps = { active: DashboardLink } & (
  | { mobile: true; onClose: () => void }
  | { mobile?: false; collapsed: boolean; onToggle: () => void }
);

export function ClientSidebar(props: SidebarProps) {
  const compact = !props.mobile && props.collapsed;
  const close = props.mobile ? props.onClose : undefined;

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4">
        <a
          href={navigation[0].href}
          onClick={close}
          aria-label="WorkSphere client overview"
          className="flex items-center gap-2.5 rounded-xl text-lg font-bold tracking-tight"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-900 text-white">
            <Globe size={20} aria-hidden />
          </span>
          {!compact && <span>Work<span className="text-brand-600">Sphere</span></span>}
        </a>
        {props.mobile && (
          <button type="button" aria-label="Close menu" onClick={close} className="rounded-lg p-2 hover:bg-slate-100">
            <X aria-hidden />
          </button>
        )}
      </div>
      <nav aria-label="Client dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {navigation.map(({ label, href, icon: Icon }) => {
          const selected = props.active.href === href;
          return (
            <a
              key={href}
              href={href}
              onClick={close}
              title={compact ? label : undefined}
              aria-current={selected ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors
                focus-visible:outline-brand-600 ${compact ? 'justify-center' : ''}
                ${selected ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
            >
              <Icon size={20} aria-hidden />
              <span className={compact ? 'sr-only' : undefined}>{label}</span>
            </a>
          );
        })}
      </nav>
      {!props.mobile && (
        <button
          type="button"
          onClick={props.onToggle}
          aria-expanded={!compact}
          aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
          className="flex items-center justify-center gap-3 border-t border-slate-200 p-4 text-sm text-slate-600 hover:bg-slate-50"
        >
          {compact ? <PanelLeftOpen aria-hidden /> : <><PanelLeftClose aria-hidden />Collapse sidebar</>}
        </button>
      )}
    </div>
  );
}
