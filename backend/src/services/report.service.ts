import { pool } from '../config/database';
import { DiscrepancyReport, ReportPhoto } from '../types';
import { storageService } from '../config/storage';
import sharp from 'sharp';

export interface CreateReportData {
  user_id: number;
  item_id: number;
  store_id: number;
  issue_type: 'empty_shelf' | 'wrong_item' | 'wrong_location' | 'unknown_item';
  location_id?: number;
  location_text?: string;
  photo?: Express.Multer.File;
}

export const createReport = async (data: CreateReportData): Promise<DiscrepancyReport> => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Calculate priority (simplified: based on trust score and item category)
    const userResult = await client.query('SELECT trust_score FROM users WHERE id = $1', [data.user_id]);
    const trustScore = userResult.rows[0]?.trust_score || 50;

    const itemResult = await client.query('SELECT category FROM items WHERE id = $1', [data.item_id]);
    const category = itemResult.rows[0]?.category || 'general';
    const priorityMultiplier = ['Dairy', 'Produce', 'Beverages'].includes(category) ? 1.2 : 1.0;
    const priority = Math.round(trustScore * priorityMultiplier);

    // Insert report
    const reportResult = await client.query(
      `INSERT INTO discrepancy_reports 
       (user_id, store_id, item_id, issue_type, location_id, location_text, priority, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending')
       RETURNING *`,
      [data.user_id, data.store_id, data.item_id, data.issue_type, data.location_id, data.location_text, priority]
    );

    const report = reportResult.rows[0];

    // Upload photo if provided
    if (data.photo) {
      const { url, key } = await storageService.uploadPhoto(data.photo);
      
      // Get image dimensions
      const metadata = await sharp(data.photo.path).metadata();

      await client.query(
        `INSERT INTO report_photos (report_id, photo_url, storage_key, file_size, width, height)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [report.id, url, key, data.photo.size, metadata.width, metadata.height]
      );
    }

    // Update user's last_report_at
    await client.query(
      'UPDATE users SET last_report_at = CURRENT_TIMESTAMP WHERE id = $1',
      [data.user_id]
    );

    await client.query('COMMIT');
    return report;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

export const getMyReports = async (userId: number): Promise<any[]> => {
  console.log(`[getMyReports] Querying reports for user_id: ${userId}`);
  const result = await pool.query(
    `SELECT 
       r.*,
       i.id as item_id, i.name as item_name, i.barcode as item_barcode,
       s.id as store_id, s.name as store_name,
       v.decision as verification_decision,
       rl.points as reward_issued
     FROM discrepancy_reports r
     JOIN items i ON r.item_id = i.id
     JOIN stores s ON r.store_id = s.id
     LEFT JOIN verifications v ON v.report_id = r.id
     LEFT JOIN rewards_ledger rl ON rl.report_id = r.id
     WHERE r.user_id = $1
     ORDER BY r.created_at DESC`,
    [userId]
  );

  console.log(`[getMyReports] Found ${result.rows.length} reports in database`);
  return result.rows.map(row => ({
    id: row.id,
    item: {
      id: row.item_id,
      name: row.item_name,
      barcode: row.item_barcode,
    },
    store: {
      id: row.store_id,
      name: row.store_name,
    },
    issue_type: row.issue_type,
    status: row.status,
    created_at: row.created_at,
    verified_at: row.verified_at,
    reward_issued: row.reward_issued,
  }));
};

export const getReportById = async (reportId: number): Promise<any> => {
  const result = await pool.query(
    `SELECT 
       r.*,
       u.id as user_id, u.username, u.trust_score,
       i.id as item_id, i.name as item_name, i.barcode as item_barcode,
       s.id as store_id, s.name as store_name,
       sl.aisle, sl.section, sl.shelf_level
     FROM discrepancy_reports r
     JOIN users u ON r.user_id = u.id
     JOIN items i ON r.item_id = i.id
     JOIN stores s ON r.store_id = s.id
     LEFT JOIN shelf_locations sl ON sl.id = r.location_id
     WHERE r.id = $1`,
    [reportId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];

  // Get photos
  const photosResult = await pool.query(
    'SELECT * FROM report_photos WHERE report_id = $1',
    [reportId]
  );

  return {
    id: row.id,
    user: {
      id: row.user_id,
      username: row.username,
      trust_score: row.trust_score,
    },
    item: {
      id: row.item_id,
      name: row.item_name,
      barcode: row.item_barcode,
    },
    store: {
      id: row.store_id,
      name: row.store_name,
    },
    issue_type: row.issue_type,
    location: row.aisle ? {
      aisle: row.aisle,
      section: row.section,
    } : null,
    photos: photosResult.rows,
    status: row.status,
    created_at: row.created_at,
    priority: row.priority,
  };
};

