import { Router } from 'express';
import { getFreelancerOverview } from './freelancer.controller';
import { getFreelancerJobDetail, listFreelancerJobs } from './jobs.controller';
import {
  createPortfolio,
  deletePortfolio,
  listPortfolio,
  reorderPortfolio,
  updatePortfolio,
} from './portfolio.controller';
import { getFreelancerProfile, updateFreelancerProfile } from './profile.controller';

const router = Router();

router.get('/overview', getFreelancerOverview);
router.get('/profile', getFreelancerProfile);
router.patch('/profile', updateFreelancerProfile);
router.get('/portfolio', listPortfolio);
router.post('/portfolio', createPortfolio);
router.patch('/portfolio/reorder', reorderPortfolio);
router.patch('/portfolio/:id', updatePortfolio);
router.delete('/portfolio/:id', deletePortfolio);
router.get('/jobs', listFreelancerJobs);
router.get('/jobs/:jobId', getFreelancerJobDetail);

export default router;
