import { Router, type Response } from 'express';
import {
  authenticate,
  authorizeRoles,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware';
import { Category } from '../models/Category';
import { Dispute } from '../models/Dispute';
import { Job } from '../models/Job';
import { Project } from '../models/Project';
import { User } from '../models/User';

const router = Router();

router.use(authenticate, authorizeRoles('Admin'));

// GET /api/admin/metrics
router.get('/metrics', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const [
      totalUsers,
      totalClients,
      totalFreelancers,
      totalJobs,
      totalProjects,
      totalDisputes,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'Client' }),
      User.countDocuments({ role: 'Freelancer' }),
      Job.countDocuments(),
      Project.countDocuments(),
      Dispute.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalClients,
        totalFreelancers,
        totalJobs,
        totalProjects,
        totalDisputes,
      },
    });
  } catch (err) {
    console.error('[admin] metrics error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to load admin metrics.' });
  }
});

// ==========================================
// Users
// ==========================================

// GET /api/admin/users?search=&role=&status=&page=1&limit=10
router.get('/users', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { search, role, status, page: rawPage, limit: rawLimit } = req.query as {
      search?: string;
      role?: string;
      status?: string;
      page?: string;
      limit?: string;
    };

    const page = Math.max(1, Number.parseInt(rawPage ?? '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(rawLimit ?? '10', 10) || 10));

    const filter: Record<string, unknown> = {};
    if (role && ['Admin', 'Client', 'Freelancer', 'Support'].includes(role)) {
      filter.role = role;
    }
    if (status && ['Active', 'Suspended'].includes(status)) {
      filter.status = status;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const total = await User.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);

    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * limit)
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      data: users.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        createdAt: u.createdAt,
      })),
      pagination: { page: safePage, limit, total, totalPages },
    });
  } catch (err) {
    console.error('[admin] list users error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to load users.' });
  }
});

// GET /api/admin/users/:id
router.get('/users/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.params.id).lean();
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (err) {
    console.error('[admin] get user error:', (err as Error).message);
    res.status(404).json({ success: false, message: 'User not found.' });
  }
});

// PATCH /api/admin/users/:id/suspend
router.patch('/users/:id/suspend', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.sub === req.params.id) {
      res.status(400).json({
        success: false,
        message: 'You cannot suspend your own administrator account.',
      });
      return;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: 'Suspended' },
      { new: true }
    ).lean();

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error('[admin] suspend user error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to suspend user.' });
  }
});

// PATCH /api/admin/users/:id/reactivate
router.patch('/users/:id/reactivate', async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.sub === req.params.id) {
      res.status(400).json({
        success: false,
        message: 'You cannot change the status of your own administrator account.',
      });
      return;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: 'Active' },
      { new: true }
    ).lean();

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    console.error('[admin] reactivate user error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to reactivate user.' });
  }
});

// ==========================================
// Categories
// ==========================================

// GET /api/admin/categories
router.get('/categories', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      data: categories.map((c) => ({
        id: String(c._id),
        name: c.name,
        description: c.description,
        isActive: c.isActive,
        status: c.isActive ? 'Active' : 'Inactive',
        createdAt: c.createdAt,
      })),
    });
  } catch (err) {
    console.error('[admin] list categories error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to load categories.' });
  }
});

// POST /api/admin/categories
router.post('/categories', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, description } = req.body as { name?: unknown; description?: unknown };
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ success: false, message: 'Category name must be at least 2 characters.' });
      return;
    }

    const trimmedName = name.trim();
    const existing = await Category.findOne({
      name: new RegExp(`^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
    if (existing) {
      res.status(409).json({ success: false, message: `Category "${trimmedName}" already exists.` });
      return;
    }

    const created = await Category.create({
      name: trimmedName,
      description: typeof description === 'string' ? description.trim() || undefined : undefined,
      isActive: true,
    });

    res.status(201).json({
      success: true,
      data: {
        id: String(created._id),
        name: created.name,
        description: created.description,
        isActive: created.isActive,
        status: 'Active',
        createdAt: created.createdAt,
      },
    });
  } catch (err) {
    console.error('[admin] create category error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
});

// PATCH /api/admin/categories/:id
router.patch('/categories/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, description } = req.body as { name?: unknown; description?: unknown };
    const updates: Record<string, unknown> = {};

    if (typeof name === 'string') {
      const trimmed = name.trim();
      if (trimmed.length < 2) {
        res.status(400).json({ success: false, message: 'Category name must be at least 2 characters.' });
        return;
      }
      updates.name = trimmed;
    }
    if (typeof description === 'string') {
      updates.description = description.trim() || undefined;
    }

    const updated = await Category.findByIdAndUpdate(req.params.id, updates, { new: true }).lean();
    if (!updated) {
      res.status(404).json({ success: false, message: 'Category not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: String(updated._id),
        name: updated.name,
        description: updated.description,
        isActive: updated.isActive,
        status: updated.isActive ? 'Active' : 'Inactive',
        createdAt: updated.createdAt,
      },
    });
  } catch (err) {
    console.error('[admin] update category error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to update category.' });
  }
});

// PATCH /api/admin/categories/:id/deactivate
router.patch('/categories/:id/deactivate', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await Category.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    ).lean();
    if (!updated) {
      res.status(404).json({ success: false, message: 'Category not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: String(updated._id),
        name: updated.name,
        description: updated.description,
        isActive: updated.isActive,
        status: 'Inactive',
        createdAt: updated.createdAt,
      },
    });
  } catch (err) {
    console.error('[admin] deactivate category error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to deactivate category.' });
  }
});

// ==========================================
// Jobs (Moderation)
// ==========================================

// GET /api/admin/jobs?status=Pending
router.get('/jobs', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { status } = req.query as { status?: string };
    const filter: Record<string, unknown> = {};
    if (status && status !== 'All') {
      filter.status = status;
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      data: jobs.map((j) => ({
        id: String(j._id),
        title: j.title,
        description: j.description,
        clientName: j.clientName,
        clientEmail: j.clientEmail,
        category: j.category,
        skills: j.skills,
        budgetMin: j.budgetMin,
        budgetMax: j.budgetMax,
        budget: j.budget,
        budgetType: j.budgetType,
        deadline: j.deadline,
        status: j.status,
        hidden: j.hidden,
        reported: j.reported,
        createdAt: j.createdAt,
        submittedAt: j.createdAt,
      })),
    });
  } catch (err) {
    console.error('[admin] list jobs error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to load jobs.' });
  }
});

// GET /api/admin/jobs/:id
router.get('/jobs/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const j = await Job.findById(req.params.id).lean();
    if (!j) {
      res.status(404).json({ success: false, message: 'Job not found.' });
      return;
    }
    res.status(200).json({
      success: true,
      data: {
        id: String(j._id),
        title: j.title,
        description: j.description,
        clientName: j.clientName,
        clientEmail: j.clientEmail,
        category: j.category,
        skills: j.skills,
        budgetMin: j.budgetMin,
        budgetMax: j.budgetMax,
        budget: j.budget,
        budgetType: j.budgetType,
        deadline: j.deadline,
        status: j.status,
        hidden: j.hidden,
        reported: j.reported,
        createdAt: j.createdAt,
        submittedAt: j.createdAt,
      },
    });
  } catch (err) {
    console.error('[admin] get job error:', (err as Error).message);
    res.status(404).json({ success: false, message: 'Job not found.' });
  }
});

// PATCH /api/admin/jobs/:id/approve
router.patch('/jobs/:id/approve', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = await Job.findByIdAndUpdate(
      req.params.id,
      { status: 'Approved', hidden: false },
      { new: true }
    ).lean();
    if (!updated) {
      res.status(404).json({ success: false, message: 'Job not found.' });
      return;
    }
    res.status(200).json({ success: true, data: { id: String(updated._id), status: updated.status } });
  } catch (err) {
    console.error('[admin] approve job error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to approve job.' });
  }
});

// PATCH /api/admin/jobs/:id/reject
router.patch('/jobs/:id/reject', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { reason } = req.body as { reason?: unknown };
    if (typeof reason !== 'string' || !reason.trim()) {
      res.status(400).json({ success: false, message: 'Rejection reason is required.' });
      return;
    }
    const updated = await Job.findByIdAndUpdate(
      req.params.id,
      { status: 'Rejected', rejectionReason: reason.trim() },
      { new: true }
    ).lean();
    if (!updated) {
      res.status(404).json({ success: false, message: 'Job not found.' });
      return;
    }
    res.status(200).json({ success: true, data: { id: String(updated._id), status: updated.status } });
  } catch (err) {
    console.error('[admin] reject job error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to reject job.' });
  }
});

// PATCH /api/admin/jobs/:id/hide
router.patch('/jobs/:id/hide', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { reason } = req.body as { reason?: unknown };
    const updated = await Job.findByIdAndUpdate(
      req.params.id,
      {
        hidden: true,
        status: 'Hidden',
        ...(typeof reason === 'string' && reason.trim() ? { hideReason: reason.trim() } : {}),
      },
      { new: true }
    ).lean();
    if (!updated) {
      res.status(404).json({ success: false, message: 'Job not found.' });
      return;
    }
    res.status(200).json({
      success: true,
      data: { id: String(updated._id), status: updated.status, hidden: updated.hidden },
    });
  } catch (err) {
    console.error('[admin] hide job error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to hide job.' });
  }
});

// ==========================================
// Projects (Oversight)
// ==========================================

// GET /api/admin/projects
router.get('/projects', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      data: projects.map((p) => ({
        id: String(p._id),
        title: p.title,
        description: p.description,
        clientName: p.clientName,
        clientEmail: p.clientEmail,
        freelancerName: p.freelancerName,
        freelancerEmail: p.freelancerEmail,
        budget: p.budget,
        status: p.status,
        startDate: p.startDate,
        deadline: p.deadline,
        milestones: p.milestones,
      })),
    });
  } catch (err) {
    console.error('[admin] list projects error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to load projects.' });
  }
});

// GET /api/admin/projects/:id
router.get('/projects/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const p = await Project.findById(req.params.id).lean();
    if (!p) {
      res.status(404).json({ success: false, message: 'Project not found.' });
      return;
    }
    res.status(200).json({
      success: true,
      data: {
        id: String(p._id),
        title: p.title,
        description: p.description,
        clientName: p.clientName,
        clientEmail: p.clientEmail,
        freelancerName: p.freelancerName,
        freelancerEmail: p.freelancerEmail,
        budget: p.budget,
        status: p.status,
        startDate: p.startDate,
        deadline: p.deadline,
        milestones: p.milestones,
      },
    });
  } catch (err) {
    console.error('[admin] get project error:', (err as Error).message);
    res.status(404).json({ success: false, message: 'Project not found.' });
  }
});

// ==========================================
// Disputes
// ==========================================

// GET /api/admin/disputes
router.get('/disputes', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const disputes = await Dispute.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      data: disputes.map((d) => ({
        id: String(d._id),
        projectTitle: d.projectTitle,
        projectId: d.projectId,
        clientName: d.clientName,
        clientEmail: d.clientEmail,
        freelancerName: d.freelancerName,
        freelancerEmail: d.freelancerEmail,
        reason: d.reason,
        description: d.description,
        status: d.status,
        submittedAt: d.createdAt,
        createdAt: d.createdAt,
      })),
    });
  } catch (err) {
    console.error('[admin] list disputes error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to load disputes.' });
  }
});

// GET /api/admin/disputes/:id
router.get('/disputes/:id', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const d = await Dispute.findById(req.params.id).lean();
    if (!d) {
      res.status(404).json({ success: false, message: 'Dispute not found.' });
      return;
    }
    res.status(200).json({
      success: true,
      data: {
        id: String(d._id),
        projectTitle: d.projectTitle,
        projectId: d.projectId,
        clientName: d.clientName,
        clientEmail: d.clientEmail,
        freelancerName: d.freelancerName,
        freelancerEmail: d.freelancerEmail,
        reason: d.reason,
        description: d.description,
        status: d.status,
        decisionOutcome: d.decisionOutcome,
        decisionNotes: d.decisionNotes,
        decidedAt: d.decidedAt,
        attachments: d.attachments,
        submittedAt: d.createdAt,
        createdAt: d.createdAt,
      },
    });
  } catch (err) {
    console.error('[admin] get dispute error:', (err as Error).message);
    res.status(404).json({ success: false, message: 'Dispute not found.' });
  }
});

// PATCH /api/admin/disputes/:id/decision
router.patch('/disputes/:id/decision', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { outcome, notes } = req.body as { outcome?: unknown; notes?: unknown };
    const allowedOutcomes = [
      'Favor Client',
      'Favor Freelancer',
      'Split Settlement',
      'Dismissed',
    ];

    if (typeof outcome !== 'string' || !allowedOutcomes.includes(outcome)) {
      res.status(400).json({ success: false, message: 'Please select a valid decision outcome.' });
      return;
    }

    if (typeof notes !== 'string' || !notes.trim()) {
      res.status(400).json({ success: false, message: 'Decision notes are required.' });
      return;
    }

    const updated = await Dispute.findByIdAndUpdate(
      req.params.id,
      {
        status: 'Resolved',
        decisionOutcome: outcome,
        decisionNotes: notes.trim(),
        decidedAt: new Date(),
      },
      { new: true }
    ).lean();

    if (!updated) {
      res.status(404).json({ success: false, message: 'Dispute not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: String(updated._id),
        status: updated.status,
        decisionOutcome: updated.decisionOutcome,
        decisionNotes: updated.decisionNotes,
        decidedAt: updated.decidedAt,
      },
    });
  } catch (err) {
    console.error('[admin] record dispute decision error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to record dispute decision.' });
  }
});

export default router;
