import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware.js';

export function requireSuperAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'SUPERADMIN') {
    return res.status(403).json({
      success: false,
      error: 'Forbidden',
      message: 'Access denied: Super Admin privileges required',
    });
  }
  next();
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user || (req.user.role !== 'SUPERADMIN' && req.user.role !== 'ADMIN')) {
    return res.status(403).json({
      success: false,
      error: 'Forbidden',
      message: 'Access denied: Administrator privileges required',
    });
  }
  next();
}
