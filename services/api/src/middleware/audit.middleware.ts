import { Request } from 'express';
import { AuthenticatedRequest } from './auth.middleware.js';

export interface AuditLogData {
  action: string;
  targetType: string;
  targetId?: string;
  details?: Record<string, any>;
}

export const inMemoryAuditLogs: Array<{
  id: string;
  userId?: string;
  userEmail?: string;
  action: string;
  targetType: string;
  targetId?: string;
  ipAddress?: string;
  userAgent?: string;
  details?: any;
  createdAt: Date;
}> = [];

export function recordAuditLog(req: Request, data: AuditLogData) {
  const authReq = req as AuthenticatedRequest;
  const logEntry = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId: authReq.user?.sub,
    userEmail: authReq.user?.email,
    action: data.action,
    targetType: data.targetType,
    targetId: data.targetId,
    ipAddress: req.ip || req.socket.remoteAddress || '127.0.0.1',
    userAgent: req.headers['user-agent'] || 'Unknown Client',
    details: data.details,
    createdAt: new Date(),
  };

  inMemoryAuditLogs.unshift(logEntry);
  if (inMemoryAuditLogs.length > 1000) {
    inMemoryAuditLogs.pop();
  }
}
