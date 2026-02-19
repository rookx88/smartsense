import { pool } from '../config/database';

export const checkTrustScore = async (userId: number): Promise<void> => {
  const result = await pool.query('SELECT trust_score FROM users WHERE id = $1', [userId]);
  
  if (result.rows.length === 0) {
    throw new Error('User not found');
  }

  const trustScore = result.rows[0].trust_score;

  if (trustScore < 30) {
    throw new Error('Trust score too low. Minimum trust score of 30 required to submit reports.');
  }
};

export const updateTrustScore = async (
  userId: number,
  action: 'approve' | 'reject' | 'spam'
): Promise<void> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const userResult = await client.query('SELECT trust_score, accurate_reports, rejected_reports FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length === 0) {
      throw new Error('User not found');
    }

    const user = userResult.rows[0];
    let newTrustScore = user.trust_score;
    let accurateReports = user.accurate_reports;
    let rejectedReports = user.rejected_reports;

    if (action === 'approve') {
      newTrustScore = Math.min(100, newTrustScore + 10);
      accurateReports += 1;
      
      // Bonus for streaks (3+ accurate reports in a row)
      if (accurateReports % 3 === 0 && rejectedReports === 0) {
        newTrustScore = Math.min(100, newTrustScore + 5);
      }
    } else if (action === 'reject') {
      newTrustScore = Math.max(0, newTrustScore - 15);
      rejectedReports += 1;
    } else if (action === 'spam') {
      newTrustScore = Math.max(0, newTrustScore - 30);
      rejectedReports += 1;
    }

    await client.query(
      `UPDATE users 
       SET trust_score = $1, 
           accurate_reports = $2, 
           rejected_reports = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [newTrustScore, accurateReports, rejectedReports, userId]
    );

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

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


