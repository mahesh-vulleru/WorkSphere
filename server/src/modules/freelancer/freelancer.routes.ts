import { Router } from 'express';
import { getFreelancerEarnings } from './earnings.controller';
import {
  listFreelancerNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications.controller';
import { getFreelancerOverview } from './freelancer.controller';
import {
  getFreelancerJobDetail,
  listFreelancerJobs,
  listSavedJobs,
  saveJob,
  unsaveJob,
} from './jobs.controller';
import {
  createPortfolio,
  deletePortfolio,
  listPortfolio,
  reorderPortfolio,
  updatePortfolio,
} from './portfolio.controller';
import { getFreelancerProfile, updateFreelancerProfile } from './profile.controller';
import {
  getFreelancerProjectDetail,
  listFreelancerProjects,
  submitMilestoneDeliverable,
} from './projects.controller';
import { createProposal, listMyProposals, withdrawProposal } from './proposals.controller';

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
router.get('/jobs/saved', listSavedJobs);
router.post('/jobs/:jobId/save', saveJob);
router.delete('/jobs/:jobId/save', unsaveJob);
router.get('/jobs/:jobId', getFreelancerJobDetail);
router.post('/jobs/:jobId/proposals', createProposal);
router.get('/proposals', listMyProposals);
router.patch('/proposals/:proposalId/withdraw', withdrawProposal);
router.get('/projects', listFreelancerProjects);
router.get('/projects/:projectId', getFreelancerProjectDetail);
router.post('/projects/:projectId/milestones/:milestoneId/deliverables', submitMilestoneDeliverable);
router.get('/earnings', getFreelancerEarnings);
router.get('/notifications', listFreelancerNotifications);
router.patch('/notifications/read-all', markAllNotificationsRead);
router.patch('/notifications/:id/read', markNotificationRead);

export default router;
