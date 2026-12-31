import { Router } from 'express';
import {
  assignSupportTicket,
  createDisputeInfoRequest,
  createSupportTicket,
  createTicketReply,
  getDisputeInfoRequests,
  getSupportAgents,
  getSupportDisputes,
  getSupportMetrics,
  getSupportTickets,
  getTicketReplies,
  updateSupportTicketPriority,
  updateSupportTicketStatus,
} from '../controllers/support.controller';
import { authenticate, authorizeRoles } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate, authorizeRoles('Support', 'Admin'));

router.get('/metrics', getSupportMetrics);
router.get('/agents', getSupportAgents);
router.get('/disputes', getSupportDisputes);
router.get('/disputes/:disputeId/info-requests', getDisputeInfoRequests);
router.post('/disputes/:disputeId/info-requests', createDisputeInfoRequest);
router.get('/tickets', getSupportTickets);
router.post('/tickets', createSupportTicket);
router.patch('/tickets/:ticketId/assign', assignSupportTicket);
router.patch('/tickets/:ticketId/status', updateSupportTicketStatus);
router.patch('/tickets/:ticketId/priority', updateSupportTicketPriority);
router.get('/tickets/:ticketId/replies', getTicketReplies);
router.post('/tickets/:ticketId/replies', createTicketReply);

export default router;
