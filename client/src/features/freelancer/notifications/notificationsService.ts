import type { FreelancerNotification } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

let mockNotifications: FreelancerNotification[] = [
  {
    id: 'ntf-1',
    kind: 'proposal',
    title: 'Proposal shortlisted',
    message: 'Your proposal for "Node.js REST API & MongoDB Schema" was shortlisted.',
    read: false,
    createdAt: '2026-12-31T08:30:00.000Z',
  },
  {
    id: 'ntf-2',
    kind: 'payment',
    title: 'Payout confirmed',
    message: '$800 was confirmed for milestone "UI Wireframes & Layout".',
    read: false,
    createdAt: '2026-12-28T15:30:00.000Z',
  },
  {
    id: 'ntf-3',
    kind: 'project',
    title: 'Milestone approved',
    message: 'Northstar Labs approved "UI Wireframes & Layout".',
    read: true,
    createdAt: '2026-12-27T12:00:00.000Z',
  },
];

export async function fetchFreelancerNotifications(): Promise<FreelancerNotification[]> {
  if (USE_MOCK) {
    await new Promise((r) => setTimeout(r, 150));
    return mockNotifications.map((n) => ({ ...n }));
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/notifications`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to load notifications (${res.status})`);
  return res.json() as Promise<FreelancerNotification[]>;
}

export async function markNotificationRead(id: string): Promise<FreelancerNotification> {
  if (USE_MOCK) {
    const found = mockNotifications.find((n) => n.id === id);
    if (!found) throw new Error('Notification not found.');
    found.read = true;
    return { ...found };
  }
  const res = await fetch(
    `${API_BASE_URL}/v1/freelancer/notifications/${encodeURIComponent(id)}/read`,
    { method: 'PATCH', credentials: 'include' }
  );
  if (!res.ok) throw new Error(`Failed to mark notification read (${res.status})`);
  return res.json() as Promise<FreelancerNotification>;
}

export async function markAllNotificationsRead(): Promise<FreelancerNotification[]> {
  if (USE_MOCK) {
    mockNotifications = mockNotifications.map((n) => ({ ...n, read: true }));
    return mockNotifications.map((n) => ({ ...n }));
  }
  const res = await fetch(`${API_BASE_URL}/v1/freelancer/notifications/read-all`, {
    method: 'PATCH',
    credentials: 'include',
  });
  if (!res.ok) throw new Error(`Failed to mark all notifications read (${res.status})`);
  return res.json() as Promise<FreelancerNotification[]>;
}
