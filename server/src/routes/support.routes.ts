import { Router } from 'express';
import {
  createSupportTicket,
  createTicketReply,
  getSupportMetrics,
  getSupportTickets,
  getTicketReplies,
} from '../controllers/support.controller';
import { authenticate, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, authorizeRoles('Support', 'Admin'));

router.get('/metrics', getSupportMetrics);
router.get('/tickets', getSupportTickets);
router.post('/tickets', createSupportTicket);
router.get('/tickets/:ticketId/replies', getTicketReplies);
router.post('/tickets/:ticketId/replies', createTicketReply);

export default router;
