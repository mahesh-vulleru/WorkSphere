import type { AuthRole } from '../services/authService';

export interface DemoAccountOption {
  role: AuthRole;
  label: string;
  email: string;
  password: string;
  description: string;
}

/**
 * Development-only demo accounts matching `server/src/scripts/seedDemoUsers.ts`.
 * Strictly omitted in production builds via `import.meta.env.DEV`.
 */
export const DEMO_ACCOUNTS: DemoAccountOption[] = import.meta.env.DEV
  ? [
      {
        role: 'Admin',
        label: 'Admin',
        email: 'admin@demo.worksphere.local',
        password: 'DemoPassword123!',
        description: 'Platform overview, users & job moderation',
      },
      {
        role: 'Client',
        label: 'Client',
        email: 'client@demo.worksphere.local',
        password: 'DemoPassword123!',
        description: 'Post jobs & manage hired talent',
      },
      {
        role: 'Freelancer',
        label: 'Freelancer',
        email: 'freelancer@demo.worksphere.local',
        password: 'DemoPassword123!',
        description: 'Discover work & manage contracts',
      },
      {
        role: 'Support',
        label: 'Support',
        email: 'support@demo.worksphere.local',
        password: 'DemoPassword123!',
        description: 'Resolve disputes & assist members',
      },
    ]
  : [];
