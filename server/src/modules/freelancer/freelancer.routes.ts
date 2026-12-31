import { Router } from 'express';
import { getFreelancerOverview } from './freelancer.controller';
import { getFreelancerProfile, updateFreelancerProfile } from './profile.controller';

const router = Router();

// Mount at /api/v1/freelancer in server/src/routes/index.ts with auth + requireRole('freelancer')
router.get('/overview', getFreelancerOverview);
router.get('/profile', getFreelancerProfile);
router.patch('/profile', updateFreelancerProfile);

export default router;
