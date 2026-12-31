import type { NextFunction, Response } from 'express';
import { Types } from 'mongoose';
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
import { Ticket, type TicketPriority, type TicketStatus } from '../models/Ticket';
import { TicketReply } from '../models/TicketReply';

const VALID_PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];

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

    const replies = await TicketReply.find({ ticket: ticketId })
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

    const { message } = req.body as { message?: string };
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
