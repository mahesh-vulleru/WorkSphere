import type { NextFunction, Response } from 'express';
import { Types } from 'mongoose';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { Dispute } from '../models/Dispute';
import { DisputeInfoRequest } from '../models/DisputeInfoRequest';
import { Ticket, type TicketPriority, type TicketStatus } from '../models/Ticket';
import { TicketReply } from '../models/TicketReply';
import { User } from '../models/User';

const VALID_PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];
const VALID_STATUSES: TicketStatus[] = ['open', 'assigned', 'waiting', 'resolved'];

export async function getSupportMetrics(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const counts = await Ticket.aggregate<{ _id: TicketStatus; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const metrics = {
      open: 0,
      assigned: 0,
      waiting: 0,
      resolved: 0,
    };

    for (const item of counts) {
      if (item._id in metrics) {
        metrics[item._id] = item.count;
      }
    }

    res.status(200).json({
      success: true,
      data: metrics,
    });
  } catch (err) {
    next(err);
  }
}

export async function getSupportTickets(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tickets = await Ticket.find()
      .populate('requester', 'name email role')
      .populate('assignee', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: tickets,
    });
  } catch (err) {
    next(err);
  }
}

export async function createSupportTicket(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { subject, description, priority, requesterId } = req.body as {
      subject?: string;
      description?: string;
      priority?: TicketPriority;
      requesterId?: string;
    };

    if (!subject || !subject.trim() || !description || !description.trim()) {
      res.status(400).json({
        success: false,
        message: 'Subject and description are required.',
      });
      return;
    }

    if (priority && !VALID_PRIORITIES.includes(priority)) {
      res.status(400).json({
        success: false,
        message: 'Invalid priority. Must be one of: low, medium, high, urgent.',
      });
      return;
    }

    const requester = requesterId || req.user?.sub;
    if (!requester) {
      res.status(400).json({
        success: false,
        message: 'Requester is required.',
      });
      return;
    }

    const ticketNumber = `SUP-${Date.now().toString().slice(-6)}`;
    const ticket = await Ticket.create({
      ticketNumber,
      subject: subject.trim(),
      description: description.trim(),
      requester,
      priority: priority ?? 'medium',
      status: 'open',
    });

    const populated = await ticket.populate('requester', 'name email role');

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

export async function getTicketReplies(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const ticketId = String(req.params.ticketId ?? '');
    if (!Types.ObjectId.isValid(ticketId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid ticket ID.',
      });
      return;
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      res.status(404).json({
        success: false,
        message: 'Ticket not found.',
      });
      return;
    }

    const isStaff = req.user?.role === 'Support' || req.user?.role === 'Admin';
    const filter = isStaff
      ? { ticket: ticketId }
      : { ticket: ticketId, isInternal: { $ne: true } };

    const replies = await TicketReply.find(filter)
      .populate('author', 'name email role')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      data: replies,
    });
  } catch (err) {
    next(err);
  }
}

export async function createTicketReply(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const ticketId = String(req.params.ticketId ?? '');
    if (!Types.ObjectId.isValid(ticketId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid ticket ID.',
      });
      return;
    }

    const { message, isInternal } = req.body as { message?: string; isInternal?: boolean };
    if (!message || !message.trim()) {
      res.status(400).json({
        success: false,
        message: 'Reply message is required.',
      });
      return;
    }

    if (!req.user?.sub) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const isStaff = req.user.role === 'Support' || req.user.role === 'Admin';
    if (isInternal && !isStaff) {
      res.status(403).json({
        success: false,
        message: 'Forbidden. Only support staff can create internal notes.',
      });
      return;
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      res.status(404).json({
        success: false,
        message: 'Ticket not found.',
      });
      return;
    }

    const reply = await TicketReply.create({
      ticket: ticketId,
      author: req.user.sub,
      message: message.trim(),
      isInternal: Boolean(isInternal && isStaff),
    });

    const populated = await reply.populate('author', 'name email role');

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

export async function getSupportAgents(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const agents = await User.find({ role: 'Support', status: 'Active' })
      .select('name email role')
      .sort({ name: 1 });

    res.status(200).json({
      success: true,
      data: agents,
    });
  } catch (err) {
    next(err);
  }
}

export async function assignSupportTicket(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const ticketId = String(req.params.ticketId ?? '');
    if (!Types.ObjectId.isValid(ticketId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid ticket ID.',
      });
      return;
    }

    const { assigneeId } = req.body as { assigneeId?: string | null };
    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      res.status(404).json({
        success: false,
        message: 'Ticket not found.',
      });
      return;
    }

    if (assigneeId === null || assigneeId === '') {
      ticket.assignee = null;
    } else {
      if (!Types.ObjectId.isValid(String(assigneeId))) {
        res.status(400).json({
          success: false,
          message: 'Invalid agent ID.',
        });
        return;
      }

      const agent = await User.findById(assigneeId);
      if (!agent) {
        res.status(404).json({
          success: false,
          message: 'Support agent not found.',
        });
        return;
      }

      if (agent.role !== 'Support' || agent.status !== 'Active') {
        res.status(400).json({
          success: false,
          message: 'Selected user is not an eligible active support agent.',
        });
        return;
      }

      ticket.assignee = agent._id as Types.ObjectId;
    }

    await ticket.save();
    await ticket.populate('requester', 'name email role');
    await ticket.populate('assignee', 'name email role');

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSupportTicketStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const ticketId = String(req.params.ticketId ?? '');
    if (!Types.ObjectId.isValid(ticketId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid ticket ID.',
      });
      return;
    }

    const { status } = req.body as { status?: TicketStatus };
    if (!status || !VALID_STATUSES.includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: open, assigned, waiting, resolved.',
      });
      return;
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      res.status(404).json({
        success: false,
        message: 'Ticket not found.',
      });
      return;
    }

    ticket.status = status;
    await ticket.save();
    await ticket.populate('requester', 'name email role');
    await ticket.populate('assignee', 'name email role');

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSupportTicketPriority(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const ticketId = String(req.params.ticketId ?? '');
    if (!Types.ObjectId.isValid(ticketId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid ticket ID.',
      });
      return;
    }

    const { priority } = req.body as { priority?: TicketPriority };
    if (!priority || !VALID_PRIORITIES.includes(priority)) {
      res.status(400).json({
        success: false,
        message: 'Invalid priority. Must be one of: low, medium, high, urgent.',
      });
      return;
    }

    const ticket = await Ticket.findById(ticketId);
    if (!ticket) {
      res.status(404).json({
        success: false,
        message: 'Ticket not found.',
      });
      return;
    }

    ticket.priority = priority;
    await ticket.save();
    await ticket.populate('requester', 'name email role');
    await ticket.populate('assignee', 'name email role');

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (err) {
    next(err);
  }
}

export async function getSupportDisputes(
  _req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const disputes = await Dispute.find().sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      data: disputes,
    });
  } catch (err) {
    next(err);
  }
}

export async function getDisputeInfoRequests(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const disputeId = String(req.params.disputeId ?? '');
    if (!Types.ObjectId.isValid(disputeId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid dispute ID.',
      });
      return;
    }

    const dispute = await Dispute.findById(disputeId);
    if (!dispute) {
      res.status(404).json({
        success: false,
        message: 'Dispute not found.',
      });
      return;
    }

    const requests = await DisputeInfoRequest.find({ dispute: disputeId })
      .populate('requestedBy', 'name email role')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (err) {
    next(err);
  }
}

export async function createDisputeInfoRequest(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const disputeId = String(req.params.disputeId ?? '');
    if (!Types.ObjectId.isValid(disputeId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid dispute ID.',
      });
      return;
    }

    const { message } = req.body as { message?: string };
    if (!message || !message.trim()) {
      res.status(400).json({
        success: false,
        message: 'Request message is required.',
      });
      return;
    }

    if (!req.user?.sub) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    const dispute = await Dispute.findById(disputeId);
    if (!dispute) {
      res.status(404).json({
        success: false,
        message: 'Dispute not found.',
      });
      return;
    }

    const infoRequest = await DisputeInfoRequest.create({
      dispute: disputeId,
      requestedBy: req.user.sub,
      message: message.trim(),
    });

    const populated = await infoRequest.populate('requestedBy', 'name email role');

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}
