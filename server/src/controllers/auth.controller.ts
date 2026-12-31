import crypto from 'node:crypto';
import type { Request, Response } from 'express';
<<<<<<< HEAD
import { env } from '../config/env';
=======
import type { AuthenticatedRequest } from '../middleware/auth.middleware';
>>>>>>> origin/main
import { User, type UserRole } from '../models/User';
import { signJwt } from '../utils/jwt.util';
import { hashPassword, verifyPassword } from '../utils/password.util';

const SELF_REGISTER_ROLES: UserRole[] = ['Client', 'Freelancer'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user: {
  _id: unknown;
  name: string;
  email: string;
  role: UserRole;
  status: string;
  createdAt: Date;
}) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, password, role } = req.body as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
      role?: unknown;
    };

    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
      return;
    }

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
      res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
      return;
    }

    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
      return;
    }

    const assignedRole: UserRole =
      typeof role === 'string' && SELF_REGISTER_ROLES.includes(role as UserRole)
        ? (role as UserRole)
        : 'Client';

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
      return;
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: assignedRole,
      status: 'Active',
    });

    const token = signJwt({
      sub: String(user._id),
      email: user.email,
      role: user.role,
    });

    res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('[auth] Register error:', (err as Error).message);
    res.status(500).json({
      success: false,
      message: 'Failed to register user. Please try again later.',
    });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body as {
      email?: unknown;
      password?: unknown;
    };

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
      res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
      return;
    }

    if (typeof password !== 'string' || password.length === 0) {
      res.status(400).json({ success: false, message: 'Password is required.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!user || !user.passwordHash) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const isPasswordValid = await verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    if (user.status === 'Suspended') {
      res.status(403).json({
        success: false,
        message: 'Your account has been suspended. Please contact support.',
      });
      return;
    }

    const token = signJwt({
      sub: String(user._id),
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('[auth] Login error:', (err as Error).message);
    res.status(500).json({
      success: false,
      message: 'Authentication failed. Please try again later.',
    });
  }
}

export async function requestPasswordReset(req: Request, res: Response): Promise<void> {
  try {
    const { email } = req.body as { email?: unknown };

    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
      res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.passwordResetTokenHash = tokenHash;
      user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
      await user.save();

      if (env.nodeEnv !== 'production') {
        console.log(`[auth] Password reset requested for ${normalizedEmail}`);
      }
    }

    // Always return a generic message so email existence is never disclosed.
    res.status(200).json({
      success: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (err) {
    console.error('[auth] requestPasswordReset error:', (err as Error).message);
    res.status(500).json({
      success: false,
      message: 'Unable to process password reset request right now.',
    });
  }
}

export async function getCurrentUser(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }

    const user = await User.findById(req.user.sub);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('[auth] getCurrentUser error:', (err as Error).message);
    res.status(500).json({ success: false, message: 'Failed to load current user.' });
  }
}
