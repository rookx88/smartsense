import { pool } from '../config/database';

export const calculateReward = async (userId: number, reportId: number): Promise<number> => {
  // Get user trust score
  const userResult = await pool.query('SELECT trust_score FROM users WHERE id = $1', [userId]);
  const trustScore = userResult.rows[0].trust_score;

  // Get item category (simplified velocity score)
  const reportResult = await pool.query(
    `SELECT i.category 
     FROM discrepancy_reports r
     JOIN items i ON r.item_id = i.id
     WHERE r.id = $1`,
    [reportId]
  );
  const category = reportResult.rows[0]?.category || 'general';
  
  // Priority multiplier (high-velocity categories)
  const priorityMultiplier = ['Dairy', 'Produce', 'Beverages'].includes(category) ? 1.2 : 1.0;

  // Base reward
  const baseReward = 50;
  
  // Trust multiplier (0.3 to 1.0)
  const trustMultiplier = Math.max(0.3, trustScore / 100);
  
  const finalReward = Math.round(baseReward * trustMultiplier * priorityMultiplier);
  
  return finalReward;
};

export const calculateEstimatedReward = async (userId: number): Promise<number> => {
  const userResult = await pool.query('SELECT trust_score FROM users WHERE id = $1', [userId]);
  const trustScore = userResult.rows[0]?.trust_score || 50;
  
  const baseReward = 50;
  const trustMultiplier = Math.max(0.3, trustScore / 100);
  
  return Math.round(baseReward * trustMultiplier);
};

export const issueReward = async (userId: number, reportId: number, points: number) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Get trust score snapshot
    const userResult = await client.query('SELECT trust_score FROM users WHERE id = $1', [userId]);
    const trustScoreAtTime = userResult.rows[0].trust_score;
    
    // Insert into ledger
    await client.query(
      `INSERT INTO rewards_ledger (user_id, report_id, points, reason, trust_score_at_time)
       VALUES ($1, $2, $3, 'verified_report', $4)`,
      [userId, reportId, points, trustScoreAtTime]
    );
    
    // Update user points
    await client.query(
      `UPDATE users 
       SET total_points = total_points + $1 
       WHERE id = $2`,
      [points, userId]
    );
    
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};


