export const categories = ['Jobs', 'Proposals', 'Projects', 'Payments', 'Milestones'] as const;
export type Category = (typeof categories)[number];

export interface Activity {
  id: string;
  title: string;
  description: string;
  category: Category;
  timestamp: number; // Unix milliseconds
  read: boolean;
  bookmarked: boolean;
}

export interface ActivitySource {
  accountKey: string;
  load: (signal: AbortSignal) => Promise<Activity[]>;
}

export interface Filters {
  category: Category | 'All';
  query: string;
  from: string;
  to: string;
  bookmarked: boolean;
}

export const initialFilters: Filters = { category: 'All', query: '', from: '', to: '', bookmarked: false };

export function localDay(timestamp: number) {
  const date = new Date(timestamp);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(value => String(value).padStart(2, '0')).join('-');
}

export function filterActivities(items: Activity[], filters: Filters) {
  const query = filters.query.trim().toLowerCase();
  return items.filter(item => {
    const day = localDay(item.timestamp);
    return (filters.category === 'All' || item.category === filters.category)
      && (!filters.bookmarked || item.bookmarked)
      && (!filters.from || day >= filters.from)
      && (!filters.to || day <= filters.to)
      && [item.title, item.description].some(field => field.toLowerCase().includes(query));
  });
}

export function statistics(items: Activity[], now: number) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 6);
  const today = localDay(now);
  return {
    Today: items.filter(item => localDay(item.timestamp) === today).length,
    'Last 7 days': items.filter(item => item.timestamp >= start.getTime() && item.timestamp <= now).length,
    Unread: items.filter(item => !item.read).length,
    Bookmarked: items.filter(item => item.bookmarked).length,
  };
}

export type Preferences = Record<string, Partial<Pick<Activity, 'read' | 'bookmarked'>>>;
export type Action = { type: 'all' } | { type: 'read' | 'bookmarked'; item: Activity };

export function applyPreferences(items: Activity[], preferences: Preferences) {
  return items.map(item => {
    const flags = preferences[item.id];
    return {
      ...item,
      read: typeof flags?.read === 'boolean' ? flags.read : item.read,
      bookmarked: typeof flags?.bookmarked === 'boolean' ? flags.bookmarked : item.bookmarked,
    };
  });
}

export function updatePreferences(previous: Preferences, items: Activity[], action: Action): Preferences {
  if (action.type === 'all') {
    const updates = items.map(({ id }) => [id, { ...previous[id], read: true }]);
    return { ...previous, ...Object.fromEntries(updates) };
  }
  const { item, type } = action;
  return { ...previous, [item.id]: { ...previous[item.id], [type]: !item[type] } };
}

function csvCell(value: string) {
  const safe = /^[\s\p{C}]*[=+@\-＝＋＠－]|^[\t\r\n]/u.test(value) ? "'" + value : value;
  return '"' + safe.replace(/"/g, '""') + '"';
}

export function activitiesCsv(items: Activity[]) {
  const rows = items.map(item => [
    new Date(item.timestamp).toISOString(), item.category, item.title, item.description,
    item.read ? 'Yes' : 'No', item.bookmarked ? 'Yes' : 'No',
  ]);
  return [['Date (UTC)', 'Category', 'Title', 'Description', 'Read', 'Bookmarked'], ...rows]
    .map(row => row.map(csvCell).join(',')).join('\r\n');
}
