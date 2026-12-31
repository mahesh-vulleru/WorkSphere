import { Router } from 'express';
import { getFreelancerOverview } from './freelancer.controller';

const router = Router();

// Mount at /api/v1/freelancer in server/src/routes/index.ts with auth + requireRole('freelancer')
router.get('/overview', getFreelancerOverview);

export default router;
