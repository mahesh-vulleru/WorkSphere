import { Router, type Response } from 'express';
import {
  authenticate,
  authorizeRoles,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware';
import { User } from '../models/User';

const router = Router();

router.use(authenticate, authorizeRoles('Admin'));

// GET /api/admin/metrics
router.get('/metrics', async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const [totalUsers, totalClients, totalFreelancers] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'Client' }),
      User.countDocuments({ role: 'Freelancer' }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalClients,
        totalFreelancers,
        totalJobs: 0,
        totalProjects: 0,
        totalDisputes: 0,
      },
    });
  } catch (err) {
    console.error('[admin] metrics error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to load admin metrics.' });
  }
});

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
      pagination: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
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

export default router;
