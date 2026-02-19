import { pool } from '../config/database';
import { updateTrustScore } from './trust.service';
import { calculateReward, issueReward } from './reward.service';

export interface CreateVerificationData {
  report_id: number;
  verified_by: number;
  decision: 'approved' | 'rejected' | 'corrected';
  reason?: string;
  corrected_location_id?: number;
  corrected_on_hand?: number;
  notes?: string;
}

export const createVerification = async (data: CreateVerificationData) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get report details
    const reportResult = await client.query(
      `SELECT r.*, u.id as user_id 
       FROM discrepancy_reports r
       JOIN users u ON r.user_id = u.id
       WHERE r.id = $1`,
      [data.report_id]
    );

    if (reportResult.rows.length === 0) {
      throw new Error('Report not found');
    }

    const report = reportResult.rows[0];

    // Insert verification
    const verificationResult = await client.query(
      `INSERT INTO verifications 
       (report_id, verified_by, decision, reason, corrected_location_id, corrected_on_hand, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        data.report_id,
        data.verified_by,
        data.decision,
        data.reason,
        data.corrected_location_id,
        data.corrected_on_hand,
        data.notes,
      ]
    );

    // Update report status
    const status = data.decision === 'approved' ? 'verified' : 'rejected';
    await client.query(
      `UPDATE discrepancy_reports 
       SET status = $1, verified_at = CURRENT_TIMESTAMP, verified_by = $2
       WHERE id = $3`,
      [status, data.verified_by, data.report_id]
    );

    // Handle approved reports
    if (data.decision === 'approved') {
      // Update inventory confidence and on-hand
      await updateInventoryConfidence(
        client,
        report.store_id,
        report.item_id,
        data.corrected_on_hand ?? report.on_hand ?? 0
      );

      // Update trust score
      await updateTrustScore(report.user_id, 'approve');

      // Issue reward
      const rewardPoints = await calculateReward(report.user_id, data.report_id);
      await issueReward(report.user_id, data.report_id, rewardPoints);
    } else if (data.decision === 'rejected') {
      // Update trust score
      await updateTrustScore(report.user_id, 'reject');
    }

    await client.query('COMMIT');
    return verificationResult.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const updateInventoryConfidence = async (
  client: any,
  storeId: number,
  itemId: number,
  newOnHand: number
) => {
  // Check if store_item exists
  const storeItemResult = await client.query(
    'SELECT * FROM store_items WHERE store_id = $1 AND item_id = $2',
    [storeId, itemId]
  );

  let oldOnHand = 0;
  let oldConfidence = 50;

  if (storeItemResult.rows.length > 0) {
    const storeItem = storeItemResult.rows[0];
    oldOnHand = storeItem.on_hand;
    oldConfidence = storeItem.confidence;

    // Update on-hand and confidence
    const newConfidence = Math.min(100, oldConfidence + 10); // Increase confidence when verified

    await client.query(
      `UPDATE store_items 
       SET on_hand = $1, 
           confidence = $2,
           last_customer_report_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE store_id = $3 AND item_id = $4`,
      [newOnHand, newConfidence, storeId, itemId]
    );

    // Log change
    await client.query(
      `INSERT INTO inventory_audit_log 
       (store_id, item_id, old_on_hand, new_on_hand, old_confidence, new_confidence, change_reason)
       VALUES ($1, $2, $3, $4, $5, $6, 'associate_verification')`,
      [storeId, itemId, oldOnHand, newOnHand, oldConfidence, newConfidence]
    );
  } else {
    // Create new store_item record
    await client.query(
      `INSERT INTO store_items (store_id, item_id, on_hand, confidence, last_customer_report_at)
       VALUES ($1, $2, $3, 70, CURRENT_TIMESTAMP)`,
      [storeId, itemId, newOnHand]
    );

    await client.query(
      `INSERT INTO inventory_audit_log 
       (store_id, item_id, old_on_hand, new_on_hand, old_confidence, new_confidence, change_reason)
       VALUES ($1, $2, $3, $4, $5, $6, 'associate_verification')`,
      [storeId, itemId, null, newOnHand, null, 70]
    );
  }
};

export const getVerificationQueue = async (storeId?: number, limit: number = 20) => {
  let query = `
    SELECT 
      r.id as report_id,
      r.priority,
      r.created_at,
      r.issue_type,
      i.id as item_id,
      i.name as item_name,
      u.id as user_id,
      u.username,
      u.trust_score
    FROM discrepancy_reports r
    JOIN items i ON r.item_id = i.id
    JOIN users u ON r.user_id = u.id
    WHERE r.status = 'pending'
  `;

  const params: any[] = [];
  if (storeId) {
    query += ' AND r.store_id = $1';
    params.push(storeId);
  }

  query += ` ORDER BY r.priority DESC, r.created_at ASC LIMIT $${params.length + 1}`;
  params.push(limit);

  const result = await pool.query(query, params);

  return result.rows.map(row => ({
    report_id: row.report_id,
    priority: row.priority,
    age_minutes: Math.floor((Date.now() - new Date(row.created_at).getTime()) / 60000),
    item: {
      id: row.item_id,
      name: row.item_name,
    },
    reporter: {
      trust_score: row.trust_score,
      username: row.username,
    },
    issue_type: row.issue_type,
    created_at: row.created_at,
  }));
};

