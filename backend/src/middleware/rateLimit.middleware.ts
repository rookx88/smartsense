import rateLimit from 'express-rate-limit';
import { Request, Response, NextFunction } from 'express';
import { pool } from '../config/database';
import { AuthRequest } from '../types';

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

// Report submission rate limiter
export const reportLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 10, // Max 10 reports per day (will be further restricted by trust score)
  message: 'Daily report limit reached. Please try again tomorrow.',
  keyGenerator: (req: Request): string => {
    const authReq = req as AuthRequest;
    return authReq.user?.id?.toString() || req.ip || 'unknown';
  },
});

// Check rate limit based on user trust score
export const checkRateLimit = async (userId: number): Promise<void> => {
  const userResult = await pool.query(
    'SELECT trust_score, last_report_at FROM users WHERE id = $1',
    [userId]
  );

  if (userResult.rows.length === 0) {
    throw new Error('User not found');
  }

  const user = userResult.rows[0];
  const trustScore = user.trust_score;
  const lastReportAt = user.last_report_at;

  // Calculate reports in last 24 hours
  const reportsResult = await pool.query(
    `SELECT COUNT(*) as count 
     FROM discrepancy_reports 
     WHERE user_id = $1 AND created_at > NOW() - INTERVAL '24 hours'`,
    [userId]
  );

  const reportsCount = parseInt(reportsResult.rows[0].count);

  // Rate limits based on trust score
  let maxReports = 2; // New users
  if (trustScore >= 91) {
    maxReports = 15;
  } else if (trustScore >= 71) {
    maxReports = 12;
  } else if (trustScore >= 51) {
    maxReports = 8;
  } else if (trustScore >= 30) {
    maxReports = 5;
  } else if (trustScore < 20) {
    throw new Error('Account restricted. Trust score too low.');
  }

  if (reportsCount >= maxReports) {
    throw new Error(`Daily report limit reached (${maxReports} reports/day). Please try again tomorrow.`);
  }
};

// Middleware to check rate limit before report submission
export const rateLimitReports = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }
    await checkRateLimit(req.user.id);
    next();
  } catch (error: any) {
    return res.status(429).json({ error: error.message });
  }
};

