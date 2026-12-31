import { Bookmark, BriefcaseBusiness, CreditCard, Files, Flag, FolderKanban, Mail, MailOpen } from 'lucide-react';
import type { Action, Activity } from './activity';

const icons = { Jobs: BriefcaseBusiness, Payments: CreditCard, Projects: FolderKanban, Proposals: Files, Milestones: Flag };
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

function relativeTime(timestamp: number, now: number) {
  const minutes = Math.trunc((timestamp - now) / 60000);
  if (!minutes) return 'Just now';
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute');
  if (Math.abs(minutes) < 1440) return relative.format(Math.trunc(minutes / 60), 'hour');
  return relative.format(Math.trunc(minutes / 1440), 'day');
}

interface Props {
  item: Activity;
  now: number;
  manage: (action: Action) => void;
}

export function ClientActivityCard({ item, now, manage }: Props) {
  const Icon = icons[item.category];
  const ReadIcon = item.read ? Mail : MailOpen;
  const date = new Date(item.timestamp);
  const readLabel = item.read ? 'Mark as unread' : 'Mark as read';

  return (
    <li className="relative ml-5 border-l border-slate-200 pb-4 pl-7 last:border-transparent">
      <span className="absolute -left-5 top-2 grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700 ring-4 ring-white">
        <Icon size={18} aria-hidden />
      </span>
      <article className={`flex flex-wrap items-start gap-2 rounded-xl p-3 hover:bg-slate-50 ${item.read ? '' : 'bg-brand-50/60'}`}>
        <div className="min-w-0 flex-1 basis-52 break-words">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            {!item.read && <span className="font-semibold text-brand-700">Unread</span>}
            {item.category}
            <time dateTime={date.toISOString()} title={date.toLocaleString()}>{relativeTime(item.timestamp, now)}</time>
          </div>
          <h4 className="mt-1 text-sm font-semibold">{item.title}</h4>
          <p className="mt-1 text-sm text-slate-600">{item.description}</p>
        </div>
        <div className="flex text-slate-600">
          <button type="button" className="rounded-lg p-3 hover:bg-white hover:text-brand-700"
            title={readLabel} aria-label={`${readLabel}: ${item.title}`}
            onClick={() => manage({ type: 'read', item })}>
            <ReadIcon size={18} aria-hidden />
          </button>
          <button type="button" className="rounded-lg p-3 hover:bg-white hover:text-brand-700"
            title={item.bookmarked ? 'Remove bookmark' : 'Bookmark'} aria-pressed={item.bookmarked}
            aria-label={`Bookmark: ${item.title}`} onClick={() => manage({ type: 'bookmarked', item })}>
            <Bookmark size={18} aria-hidden className={item.bookmarked ? 'fill-brand-600 text-brand-600' : ''} />
          </button>
        </div>
      </article>
    </li>
  );
}
