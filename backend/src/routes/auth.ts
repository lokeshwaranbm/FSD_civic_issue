import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { Router } from 'express';
import { UserModel } from '../models/User';
import { requireAuth, requireRole } from '../middleware/auth';
import { authLoginRateLimit, forgotPasswordRateLimit } from '../middleware/rateLimit';
import { SafeUser, UserRole } from '../types/auth';
import { signAuthToken } from '../utils/jwt';
import { isValidEmail, sanitizeInput } from '../utils/sanitize';

const authRouter = Router();

function toSafeUser(user: {
  _id: unknown;
  name: string;
  email: string;
  role: UserRole;
}): SafeUser {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const name = sanitizeInput(req.body?.name);
    const email = sanitizeInput(req.body?.email).toLowerCase();
    const password = sanitizeInput(req.body?.password);

    if (!name || name.length < 2) {
      res.status(400).json({ message: 'Name is required' });
      return;
    }

    if (!isValidEmail(email)) {
      res.status(400).json({ message: 'Please enter a valid email' });
      return;
    }

    if (!password || password.length < 6) {
      res.status(400).json({ message: 'Password must be at least 6 characters' });
      return;
    }

    const existing = await UserModel.findOne({ email });
    if (existing) {
      res.status(409).json({ message: 'User already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await UserModel.create({
      name,
      email,
      passwordHash,
      role: 'citizen',
    });

    const token = signAuthToken({ userId: String(user._id), role: user.role });

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: toSafeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/login', authLoginRateLimit, async (req, res, next) => {
  try {
    const identifier = sanitizeInput(req.body?.identifier).toLowerCase();
    const password = sanitizeInput(req.body?.password);
    const role = sanitizeInput(req.body?.role) as UserRole;

    if (!isValidEmail(identifier)) {
      res.status(400).json({ message: 'Please enter a valid email' });
      return;
    }

    if (!password) {
      res.status(400).json({ message: 'Password is required' });
      return;
    }

    if (!role || !['citizen', 'staff', 'admin'].includes(role)) {
      res.status(400).json({ message: 'Select your role' });
      return;
    }

    const user = await UserModel.findOne({ email: identifier });
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid || user.role !== role) {
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const token = signAuthToken({ userId: String(user._id), role: user.role });

    res.json({
      message: 'Login successful',
      token,
      user: toSafeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/forgot-password', forgotPasswordRateLimit, async (req, res, next) => {
  try {
    const email = sanitizeInput(req.body?.email).toLowerCase();

    if (!isValidEmail(email)) {
      res.status(400).json({ message: 'Please enter a valid email' });
      return;
    }

    const user = await UserModel.findOne({ email });

    if (!user) {
      res.json({ message: 'If your email is registered, a password reset link has been sent.' });
      return;
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    res.json({
      message: 'If your email is registered, a password reset link has been sent.',
      resetToken: process.env.NODE_ENV !== 'production' ? rawToken : undefined,
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post('/reset-password', async (req, res, next) => {
  try {
    const token = sanitizeInput(req.body?.token);
    const newPassword = sanitizeInput(req.body?.newPassword);

    if (!token) {
      res.status(400).json({ message: 'Reset token is required' });
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      res.status(400).json({ message: 'New password must be at least 6 characters' });
      return;
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const user = await UserModel.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      res.status(400).json({ message: 'Invalid or expired reset token' });
      return;
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const userId = req.auth?.userId;

    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    res.json({ user: toSafeUser(user) });
  } catch (error) {
    next(error);
  }
});

authRouter.get('/admin/dashboard', requireAuth, requireRole('admin'), (_req, res) => {
  res.json({ message: 'Admin dashboard data' });
});

authRouter.get('/staff/dashboard', requireAuth, requireRole('staff'), (_req, res) => {
  res.json({ message: 'Staff dashboard data' });
});

authRouter.get('/citizen/dashboard', requireAuth, requireRole('citizen'), (_req, res) => {
  res.json({ message: 'Citizen dashboard data' });
});

export default authRouter;
