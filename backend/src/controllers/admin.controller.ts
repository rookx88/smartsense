import { Response } from 'express';
import { pool } from '../config/database';
import { AuthRequest } from '../types';

export const getMetrics = async (req: AuthRequest, res: Response) => {
  try {
    const storeId = req.query.store_id ? parseInt(req.query.store_id as string) : undefined;
    const startDate = req.query.start_date as string || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = req.query.end_date as string || new Date().toISOString().split('T')[0];

    let whereClause = `WHERE r.created_at >= $1 AND r.created_at <= $2`;
    const params: any[] = [startDate, endDate];

    if (storeId) {
      whereClause += ' AND r.store_id = $3';
      params.push(storeId);
    }

    // Summary metrics
    const summaryResult = await pool.query(
      `SELECT 
         COUNT(*) as total_reports,
         COUNT(CASE WHEN r.status = 'verified' THEN 1 END) as verified_reports,
         COUNT(CASE WHEN r.status = 'rejected' THEN 1 END) as rejected_reports,
         AVG(EXTRACT(EPOCH FROM (v.verified_at - r.created_at))/60) as avg_verification_time_minutes,
         SUM(COALESCE(rl.points, 0)) as total_rewards_issued,
         COUNT(DISTINCT r.user_id) as active_reporters
       FROM discrepancy_reports r
       LEFT JOIN verifications v ON v.report_id = r.id
       LEFT JOIN rewards_ledger rl ON rl.report_id = r.id
       ${whereClause}`,
      params
    );

    const summary = summaryResult.rows[0];
    const verificationRate = summary.total_reports > 0
      ? (parseInt(summary.verified_reports) / parseInt(summary.total_reports) * 100).toFixed(1)
      : '0';

    // Top SKUs
    const topSkusResult = await pool.query(
      `SELECT 
         i.id as item_id,
         i.name as item_name,
         COUNT(*) as report_count,
         COUNT(CASE WHEN r.status = 'verified' THEN 1 END)::float / NULLIF(COUNT(*), 0) * 100 as verification_rate
       FROM discrepancy_reports r
       JOIN items i ON r.item_id = i.id
       ${whereClause}
       GROUP BY i.id, i.name
       ORDER BY report_count DESC
       LIMIT 10`,
      params
    );

    // Top reporters
    const topReportersResult = await pool.query(
      `SELECT 
         u.id as user_id,
         u.username,
         u.trust_score,
         COUNT(CASE WHEN r.status = 'verified' THEN 1 END) as accurate_reports,
         SUM(COALESCE(rl.points, 0)) as total_rewards
       FROM users u
       JOIN discrepancy_reports r ON r.user_id = u.id
       LEFT JOIN rewards_ledger rl ON rl.report_id = r.id
       ${whereClause}
       GROUP BY u.id, u.username, u.trust_score
       ORDER BY accurate_reports DESC
       LIMIT 10`,
      params
    );

    // Get store info if storeId provided
    let store = null;
    if (storeId) {
      const storeResult = await pool.query('SELECT * FROM stores WHERE id = $1', [storeId]);
      if (storeResult.rows.length > 0) {
        store = {
          id: storeResult.rows[0].id,
          name: storeResult.rows[0].name,
        };
      }
    }

    res.json({
      period: {
        start: startDate,
        end: endDate,
      },
      store,
      summary: {
        total_reports: parseInt(summary.total_reports),
        verified_reports: parseInt(summary.verified_reports),
        rejected_reports: parseInt(summary.rejected_reports),
        verification_rate: parseFloat(verificationRate),
        avg_verification_time_minutes: summary.avg_verification_time_minutes
          ? Math.round(parseFloat(summary.avg_verification_time_minutes))
          : 0,
        total_rewards_issued: parseInt(summary.total_rewards_issued) || 0,
        active_reporters: parseInt(summary.active_reporters),
      },
      top_skus: topSkusResult.rows.map(row => ({
        item_id: row.item_id,
        item_name: row.item_name,
        report_count: parseInt(row.report_count),
        verification_rate: parseFloat(row.verification_rate).toFixed(1),
      })),
      top_reporters: topReportersResult.rows.map(row => ({
        user_id: row.user_id,
        username: row.username,
        trust_score: row.trust_score,
        accurate_reports: parseInt(row.accurate_reports),
        total_rewards: parseInt(row.total_rewards) || 0,
      })),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

