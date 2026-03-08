import { NextFunction, Request, Response } from 'express';
import { UserRole } from '../types/auth';
import { verifyAuthToken } from '../utils/jwt';

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Unauthorized' });
    return;
  }

  const token = authHeader.slice(7);

  try {
    req.auth = verifyAuthToken(token);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const role = req.auth?.role;

    if (!role || !allowedRoles.includes(role)) {
      res.status(403).json({ message: 'Forbidden' });
      return;
    }

    next();
  };
}
