import type { Request, Response } from 'express';

let notificationsStore = [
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
];

export function listFreelancerNotifications(_req: Request, res: Response): void {
  res.status(200).json(notificationsStore);
}

export function markNotificationRead(req: Request, res: Response): void {
  const { id } = req.params;
  const item = notificationsStore.find((n) => n.id === id);
  if (!item) {
    res.status(404).json({ message: 'Notification not found.' });
    return;
  }
  item.read = true;
  res.status(200).json(item);
}

export function markAllNotificationsRead(_req: Request, res: Response): void {
  notificationsStore = notificationsStore.map((n) => ({ ...n, read: true }));
  res.status(200).json(notificationsStore);
}
