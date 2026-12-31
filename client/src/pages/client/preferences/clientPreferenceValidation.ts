export const categories = {
  proposals: 'New proposals',
  messages: 'Freelancer messages',
  jobs: 'Job status updates',
  projects: 'Project progress updates',
  milestones: 'Milestone completion',
  payments: 'Payment notifications',
  reviews: 'Review reminders',
  deadlines: 'Deadline reminders',
};

export type Category = keyof typeof categories;
export const categoryKeys = Object.keys(categories) as Category[];
export const frequencies = ['Instant', 'Daily digest', 'Weekly summary'] as const;
export type Frequency = (typeof frequencies)[number];
export const channels = ['Email', 'In-app', 'SMS'] as const;
export type Channel = (typeof channels)[number];
export const languages = ['English', 'Spanish', 'French', 'German', 'Hindi', 'Portuguese', 'Japanese', 'Arabic', 'Chinese'];

export interface Schedule {
  enabled: boolean;
  start: string;
  end: string;
}

export interface Preferences {
  contact: Channel;
  delivery: Record<Channel, boolean>;
  language: string;
  timezone: string;
  quiet: { enabled: boolean; weekdays: Schedule; weekends: Schedule };
  alerts: Record<Category, { enabled: boolean; frequency: Frequency }>;
}

export function defaultPreferences(): Preferences {
  const alerts = {} as Preferences['alerts'];
  for (const key of categoryKeys) alerts[key] = { enabled: true, frequency: 'Instant' };
  return {
    contact: 'In-app',
    delivery: { Email: true, 'In-app': true, SMS: false },
    language: 'English',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    quiet: {
      enabled: false,
      weekdays: { enabled: true, start: '22:00', end: '07:00' },
      weekends: { enabled: true, start: '23:00', end: '09:00' },
    },
    alerts,
  };
}

export function updateAlerts(value: Preferences, keys: Category[], patch: Partial<Preferences['alerts'][Category]>) {
  const alerts = { ...value.alerts };
  for (const key of keys) alerts[key] = { ...alerts[key], ...patch };
  return { ...value, alerts };
}

const validTime = (time: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);

export function preferenceError(value: Preferences, sms: boolean) {
  if (!languages.includes(value.language) || !channels.includes(value.contact)
    || channels.some(channel => typeof value.delivery[channel] !== 'boolean')
    || (!sms && (value.contact === 'SMS' || value.delivery.SMS))) return 'Check communication settings.';
  try {
    if (!value.timezone) return 'Select a time zone.';
    new Intl.DateTimeFormat('en', { timeZone: value.timezone });
  } catch {
    return 'Select a valid time zone.';
  }
  for (const key of categoryKeys) {
    const alert = value.alerts[key];
    if (typeof alert.enabled !== 'boolean' || !frequencies.includes(alert.frequency)) return 'Check alert settings.';
  }
  const { enabled, weekdays, weekends } = value.quiet;
  if (typeof enabled !== 'boolean') return 'Check quiet hours.';
  if (enabled && !weekdays.enabled && !weekends.enabled) return 'Enable weekdays or weekends, or turn off quiet hours.';
  for (const period of [weekdays, weekends]) {
    if (typeof period.enabled !== 'boolean' || !validTime(period.start) || !validTime(period.end)
      || period.start === period.end) return 'Choose distinct start and end times for each schedule.';
  }
  return '';
}

// Compare local wall-clock times. After midnight, the previous day's rule still applies.
export function quietNow(value: Preferences, now: Date) {
  if (!value.quiet.enabled) return false;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: value.timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find(part => part.type === type)?.value;
  const time = `${get('hour')}:${get('minute')}`;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday') ?? '');
  const schedule = (d: number) => d === 0 || d === 6 ? value.quiet.weekends : value.quiet.weekdays;
  const today = schedule(day);
  const previous = schedule((day + 6) % 7);
  const overnight = (period: Schedule) => period.start > period.end;
  return (today.enabled && time >= today.start && (overnight(today) || time < today.end))
    || (previous.enabled && overnight(previous) && time < previous.end);
}
