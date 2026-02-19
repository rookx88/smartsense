import { Response } from 'express';
import { pool } from '../config/database';
import { AuthRequest } from '../types';

export const getBalance = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const result = await pool.query(
      'SELECT total_points, trust_score FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    const totalPoints = user.total_points;
    const trustScore = user.trust_score;

    // Determine reward tier
    let rewardTier = 'new';
    let nextTierThreshold = 30;
    if (trustScore >= 91) {
      rewardTier = 'expert';
      nextTierThreshold = 100;
    } else if (trustScore >= 71) {
      rewardTier = 'trusted';
      nextTierThreshold = 91;
    } else if (trustScore >= 51) {
      rewardTier = 'standard';
      nextTierThreshold = 71;
    } else if (trustScore >= 30) {
      rewardTier = 'new';
      nextTierThreshold = 51;
    }

    res.json({
      total_points: totalPoints,
      redeemable_points: totalPoints,
      pending_points: 0,
      trust_score: trustScore,
      reward_tier: rewardTier,
      next_tier_threshold: nextTierThreshold,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const result = await pool.query(
      `SELECT * FROM rewards_ledger 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [userId]
    );

    res.json({
      transactions: result.rows.map(row => ({
        id: row.id,
        points: row.points,
        reason: row.reason,
        report_id: row.report_id,
        created_at: row.created_at,
      })),
      total: result.rows.length,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const redeem = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { points } = req.body;

    if (!points || points < 500) {
      return res.status(400).json({ error: 'Minimum redemption is 500 points ($5.00)' });
    }

    // Check user balance
    const userResult = await pool.query(
      'SELECT total_points FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const totalPoints = userResult.rows[0].total_points;

    if (points > totalPoints) {
      return res.status(400).json({ error: 'Insufficient points' });
    }

    // Generate gift card code (simulated)
    const giftCardCode = `GC-${Math.random().toString(36).substring(2, 11).toUpperCase()}`;
    const amount = points / 100; // 1 point = $0.01

    // Update user points
    await pool.query(
      'UPDATE users SET total_points = total_points - $1 WHERE id = $2',
      [points, userId]
    );

    res.json({
      redemption_id: Date.now(),
      gift_card_code: giftCardCode,
      amount: amount.toFixed(2),
      remaining_points: totalPoints - points,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};


