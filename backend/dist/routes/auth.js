"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const express_1 = require("express");
const User_1 = require("../models/User");
const auth_1 = require("../middleware/auth");
const rateLimit_1 = require("../middleware/rateLimit");
const jwt_1 = require("../utils/jwt");
const sanitize_1 = require("../utils/sanitize");
const authRouter = (0, express_1.Router)();
function toSafeUser(user) {
    return {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
    };
}
authRouter.post('/register', async (req, res, next) => {
    try {
        const name = (0, sanitize_1.sanitizeInput)(req.body?.name);
        const email = (0, sanitize_1.sanitizeInput)(req.body?.email).toLowerCase();
        const password = (0, sanitize_1.sanitizeInput)(req.body?.password);
        if (!name || name.length < 2) {
            res.status(400).json({ message: 'Name is required' });
            return;
        }
        if (!(0, sanitize_1.isValidEmail)(email)) {
            res.status(400).json({ message: 'Please enter a valid email' });
            return;
        }
        if (!password || password.length < 6) {
            res.status(400).json({ message: 'Password must be at least 6 characters' });
            return;
        }
        const existing = await User_1.UserModel.findOne({ email });
        if (existing) {
            res.status(409).json({ message: 'User already exists' });
            return;
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        const user = await User_1.UserModel.create({
            name,
            email,
            passwordHash,
            role: 'citizen',
        });
        const token = (0, jwt_1.signAuthToken)({ userId: String(user._id), role: user.role });
        res.status(201).json({
            message: 'Registration successful',
            token,
            user: toSafeUser(user),
        });
    }
    catch (error) {
        next(error);
    }
});
authRouter.post('/login', rateLimit_1.authLoginRateLimit, async (req, res, next) => {
    try {
        const identifier = (0, sanitize_1.sanitizeInput)(req.body?.identifier).toLowerCase();
        const password = (0, sanitize_1.sanitizeInput)(req.body?.password);
        const role = (0, sanitize_1.sanitizeInput)(req.body?.role);
        if (!(0, sanitize_1.isValidEmail)(identifier)) {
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
        const user = await User_1.UserModel.findOne({ email: identifier });
        if (!user) {
            res.status(401).json({ message: 'Invalid email or password' });
            return;
        }
        const isPasswordValid = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isPasswordValid || user.role !== role) {
            res.status(401).json({ message: 'Invalid email or password' });
            return;
        }
        const token = (0, jwt_1.signAuthToken)({ userId: String(user._id), role: user.role });
        res.json({
            message: 'Login successful',
            token,
            user: toSafeUser(user),
        });
    }
    catch (error) {
        next(error);
    }
});
authRouter.post('/forgot-password', rateLimit_1.forgotPasswordRateLimit, async (req, res, next) => {
    try {
        const email = (0, sanitize_1.sanitizeInput)(req.body?.email).toLowerCase();
        if (!(0, sanitize_1.isValidEmail)(email)) {
            res.status(400).json({ message: 'Please enter a valid email' });
            return;
        }
        const user = await User_1.UserModel.findOne({ email });
        if (!user) {
            res.json({ message: 'If your email is registered, a password reset link has been sent.' });
            return;
        }
        const rawToken = crypto_1.default.randomBytes(32).toString('hex');
        const tokenHash = crypto_1.default.createHash('sha256').update(rawToken).digest('hex');
        user.resetPasswordTokenHash = tokenHash;
        user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();
        res.json({
            message: 'If your email is registered, a password reset link has been sent.',
            resetToken: process.env.NODE_ENV !== 'production' ? rawToken : undefined,
        });
    }
    catch (error) {
        next(error);
    }
});
authRouter.post('/reset-password', async (req, res, next) => {
    try {
        const token = (0, sanitize_1.sanitizeInput)(req.body?.token);
        const newPassword = (0, sanitize_1.sanitizeInput)(req.body?.newPassword);
        if (!token) {
            res.status(400).json({ message: 'Reset token is required' });
            return;
        }
        if (!newPassword || newPassword.length < 6) {
            res.status(400).json({ message: 'New password must be at least 6 characters' });
            return;
        }
        const tokenHash = crypto_1.default.createHash('sha256').update(token).digest('hex');
        const user = await User_1.UserModel.findOne({
            resetPasswordTokenHash: tokenHash,
            resetPasswordExpiresAt: { $gt: new Date() },
        });
        if (!user) {
            res.status(400).json({ message: 'Invalid or expired reset token' });
            return;
        }
        user.passwordHash = await bcryptjs_1.default.hash(newPassword, 12);
        user.resetPasswordTokenHash = undefined;
        user.resetPasswordExpiresAt = undefined;
        await user.save();
        res.json({ message: 'Password reset successful' });
    }
    catch (error) {
        next(error);
    }
});
authRouter.get('/me', auth_1.requireAuth, async (req, res, next) => {
    try {
        const userId = req.auth?.userId;
        if (!userId) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        const user = await User_1.UserModel.findById(userId);
        if (!user) {
            res.status(401).json({ message: 'Unauthorized' });
            return;
        }
        res.json({ user: toSafeUser(user) });
    }
    catch (error) {
        next(error);
    }
});
authRouter.get('/admin/dashboard', auth_1.requireAuth, (0, auth_1.requireRole)('admin'), (_req, res) => {
    res.json({ message: 'Admin dashboard data' });
});
authRouter.get('/staff/dashboard', auth_1.requireAuth, (0, auth_1.requireRole)('staff'), (_req, res) => {
    res.json({ message: 'Staff dashboard data' });
});
authRouter.get('/citizen/dashboard', auth_1.requireAuth, (0, auth_1.requireRole)('citizen'), (_req, res) => {
    res.json({ message: 'Citizen dashboard data' });
});
exports.default = authRouter;
