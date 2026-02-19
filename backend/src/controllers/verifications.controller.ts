import { Response } from 'express';
import { getVerificationQueue, createVerification } from '../services/verification.service';
import { calculateReward } from '../services/reward.service';
import { AuthRequest } from '../types';
import { pool } from '../config/database';

export const getQueue = async (req: AuthRequest, res: Response) => {
  try {
    const storeId = req.query.store_id ? parseInt(req.query.store_id as string) : undefined;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;

    const queue = await getVerificationQueue(storeId, limit);

    // Get total pending count
    const countResult = await pool.query(
      `SELECT COUNT(*) as count 
       FROM discrepancy_reports 
       WHERE status = 'pending'${storeId ? ' AND store_id = $1' : ''}`,
      storeId ? [storeId] : []
    );

    res.json({
      queue,
      total_pending: parseInt(countResult.rows[0].count),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createVerificationHandler = async (req: AuthRequest, res: Response) => {
  try {
    const verifiedBy = req.user!.id;
    const { report_id, decision, reason, corrected_location_id, corrected_on_hand, notes } = req.body;

    if (!report_id || !decision) {
      return res.status(400).json({ error: 'report_id and decision are required' });
    }

    if (!['approved', 'rejected', 'corrected'].includes(decision)) {
      return res.status(400).json({ error: 'Invalid decision. Must be approved, rejected, or corrected' });
    }

    const verification = await createVerification({
      report_id: parseInt(report_id),
      verified_by: verifiedBy,
      decision,
      reason,
      corrected_location_id: corrected_location_id ? parseInt(corrected_location_id) : undefined,
      corrected_on_hand: corrected_on_hand !== undefined ? parseInt(corrected_on_hand) : undefined,
      notes,
    });

    // Get reward info if approved
    let rewardIssued = 0;
    if (decision === 'approved') {
      const reportResult = await pool.query(
        'SELECT user_id FROM discrepancy_reports WHERE id = $1',
        [report_id]
      );
      if (reportResult.rows.length > 0) {
        rewardIssued = await calculateReward(reportResult.rows[0].user_id, report_id);
      }
    }

    // Get next report in queue
    const nextQueue = await getVerificationQueue(undefined, 1);
    const nextReportId = nextQueue.length > 0 ? nextQueue[0].report_id : null;

    res.json({
      verification_id: verification.id,
      report_status: decision === 'approved' ? 'verified' : 'rejected',
      reward_issued: rewardIssued,
      next_report_id: nextReportId,
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

