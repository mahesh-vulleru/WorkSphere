import { Router } from 'express';
import {
  createSupportTicket,
  getSupportMetrics,
  getSupportTickets,
} from '../controllers/support.controller';
import { authenticate, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, authorizeRoles('Support', 'Admin'));

router.get('/metrics', getSupportMetrics);
router.get('/tickets', getSupportTickets);
router.post('/tickets', createSupportTicket);

export default router;
