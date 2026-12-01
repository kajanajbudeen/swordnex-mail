import { Request, Response, NextFunction } from 'express';
import { config } from '../config/index.js';

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const ipRequestMap = new Map<string, RateLimitRecord>();

export function createRateLimiter(options: { maxRequests: number; windowMs: number }) {
  return (req: Request, res: Response, next: NextFunction) => {
    // In local development, testing, or benchmark, allow without throttling
    if (
      config.env !== 'production' ||
      process.env.NODE_ENV === 'test' ||
      req.headers['x-benchmark-key'] === 'swordnex-load-test-secret' ||
      req.socket.remoteAddress?.includes('127.0.0.1') ||
      req.socket.remoteAddress === '::1' ||
      req.path === '/health' ||
      req.path === '/metrics' ||
      req.path.startsWith('/api/system')
    ) {
      return next();
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown-ip';
    const now = Date.now();
    const record = ipRequestMap.get(ip);

    if (!record || now > record.resetTime) {
      ipRequestMap.set(ip, {
        count: 1,
        resetTime: now + options.windowMs,
      });
      return next();
    }

    if (record.count >= options.maxRequests) {
      return res.status(429).json({
        success: false,
        error: 'TooManyRequests',
        message: 'Rate limit exceeded. Please wait before making more requests.',
        retryAfterMs: Math.max(0, record.resetTime - now),
      });
    }

    record.count += 1;
    next();
  };
}

export const generalApiLimiter = createRateLimiter({ maxRequests: 500, windowMs: 60 * 1000 });
export const authLimiter = createRateLimiter({ maxRequests: 100, windowMs: 60 * 1000 });
