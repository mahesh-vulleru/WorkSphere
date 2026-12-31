export type NotificationKind = 'proposal' | 'project' | 'payment' | 'system';

export interface FreelancerNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}
