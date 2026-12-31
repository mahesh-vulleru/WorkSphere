import mongoose from 'mongoose';
import { env } from '../config/env';
import { User, type UserRole } from '../models/User';
import { hashPassword } from '../utils/password.util';

interface DemoAccountSeed {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

const DEMO_ACCOUNTS: DemoAccountSeed[] = [
  {
    name: 'Demo Admin',
    email: 'admin@demo.worksphere.local',
    password: 'DemoPassword123!',
    role: 'Admin',
  },
  {
    name: 'Demo Client',
    email: 'client@demo.worksphere.local',
    password: 'DemoPassword123!',
    role: 'Client',
  },
  {
    name: 'Demo Freelancer',
    email: 'freelancer@demo.worksphere.local',
    password: 'DemoPassword123!',
    role: 'Freelancer',
  },
  {
    name: 'Demo Support',
    email: 'support@demo.worksphere.local',
    password: 'DemoPassword123!',
    role: 'Support',
  },
];

async function seedDemoUsers(): Promise<void> {
  if (env.nodeEnv === 'production') {
    console.error('[seed] Refusing to seed demo accounts in production environment.');
    process.exit(1);
  }

  try {
    await mongoose.connect(env.mongoUri);
    console.log('[seed] Connected to MongoDB.');

    for (const account of DEMO_ACCOUNTS) {
      const existing = await User.findOne({ email: account.email });
      if (existing) {
        console.log(`[seed] Skipped existing ${account.role}: ${account.email}`);
        continue;
      }

      const passwordHash = await hashPassword(account.password);
      await User.create({
        name: account.name,
        email: account.email,
        passwordHash,
        role: account.role,
        status: 'Active',
      });
      console.log(`[seed] Created demo ${account.role}: ${account.email}`);
    }

    console.log('[seed] Demo user seeding complete.');
  } catch (err) {
    console.error('[seed] Failed to seed demo users:', (err as Error).message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedDemoUsers();
