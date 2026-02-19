import { Response } from 'express';
import { pool } from '../config/database';
import { AuthRequest } from '../types';

export const getDailyInsights = async (req: AuthRequest, res: Response) => {
  let client;
  try {
    client = await pool.connect();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Top issue types today
    const topIssues = await client.query(`
      SELECT 
        issue_type,
        COUNT(*) as count,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
        COUNT(*) FILTER (WHERE status = 'verified') as verified_count,
        COUNT(*) FILTER (WHERE status = 'rejected') as rejected_count
      FROM discrepancy_reports
      WHERE created_at >= $1 AND created_at < $2
      GROUP BY issue_type
      ORDER BY count DESC
      LIMIT 5
    `, [today, tomorrow]);

    // Top problem items today
    const topItems = await client.query(`
      SELECT 
        i.id,
        i.name,
        i.category,
        COUNT(dr.id) as report_count,
        COUNT(dr.id) FILTER (WHERE dr.status = 'pending') as pending_count,
        AVG(dr.priority) as avg_priority
      FROM discrepancy_reports dr
      JOIN items i ON dr.item_id = i.id
      WHERE dr.created_at >= $1 AND dr.created_at < $2
      GROUP BY i.id, i.name, i.category
      ORDER BY report_count DESC, avg_priority DESC
      LIMIT 10
    `, [today, tomorrow]);

    // Top problem categories today
    const topCategories = await client.query(`
      SELECT 
        i.category,
        COUNT(dr.id) as report_count,
        COUNT(DISTINCT dr.item_id) as unique_items,
        AVG(dr.priority) as avg_priority
      FROM discrepancy_reports dr
      JOIN items i ON dr.item_id = i.id
      WHERE dr.created_at >= $1 AND dr.created_at < $2
      GROUP BY i.category
      ORDER BY report_count DESC
      LIMIT 5
    `, [today, tomorrow]);

    // Store performance today
    const storePerformance = await client.query(`
      SELECT 
        s.id,
        s.name,
        COUNT(dr.id) as report_count,
        COUNT(dr.id) FILTER (WHERE dr.status = 'pending') as pending_count,
        COUNT(dr.id) FILTER (WHERE dr.status = 'verified') as verified_count,
        AVG(dr.priority) as avg_priority
      FROM discrepancy_reports dr
      JOIN stores s ON dr.store_id = s.id
      WHERE dr.created_at >= $1 AND dr.created_at < $2
      GROUP BY s.id, s.name
      ORDER BY report_count DESC
    `, [today, tomorrow]);

    // Response time metrics
    const responseTime = await client.query(`
      SELECT 
        AVG(EXTRACT(EPOCH FROM (v.verified_at - dr.created_at)) / 60) as avg_response_minutes,
        COUNT(*) as verified_count
      FROM verifications v
      JOIN discrepancy_reports dr ON v.report_id = dr.id
      WHERE v.verified_at >= $1 AND v.verified_at < $2
    `, [today, tomorrow]);

    // Hourly distribution
    const hourlyDistribution = await client.query(`
      SELECT 
        EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as count
      FROM discrepancy_reports
      WHERE created_at >= $1 AND created_at < $2
      GROUP BY EXTRACT(HOUR FROM created_at)
      ORDER BY hour
    `, [today, tomorrow]);

    res.json({
      date: today.toISOString().split('T')[0],
      summary: {
        total_reports: topIssues.rows.reduce((sum, row) => sum + parseInt(row.count), 0),
        pending_reports: topIssues.rows.reduce((sum, row) => sum + parseInt(row.pending_count || 0), 0),
        verified_reports: topIssues.rows.reduce((sum, row) => sum + parseInt(row.verified_count || 0), 0),
        avg_response_minutes: responseTime.rows[0]?.avg_response_minutes || 0,
      },
      top_issues: topIssues.rows.map(row => ({
        issue_type: row.issue_type,
        count: parseInt(row.count),
        pending: parseInt(row.pending_count || 0),
        verified: parseInt(row.verified_count || 0),
        rejected: parseInt(row.rejected_count || 0),
      })),
      top_items: topItems.rows.map(row => ({
        id: row.id,
        name: row.name,
        category: row.category,
        report_count: parseInt(row.report_count),
        pending_count: parseInt(row.pending_count || 0),
        avg_priority: parseFloat(row.avg_priority || 0),
      })),
      top_categories: topCategories.rows.map(row => ({
        category: row.category,
        report_count: parseInt(row.report_count),
        unique_items: parseInt(row.unique_items),
        avg_priority: parseFloat(row.avg_priority || 0),
      })),
      store_performance: storePerformance.rows.map(row => ({
        id: row.id,
        name: row.name,
        report_count: parseInt(row.report_count),
        pending_count: parseInt(row.pending_count || 0),
        verified_count: parseInt(row.verified_count || 0),
        avg_priority: parseFloat(row.avg_priority || 0),
      })),
      hourly_distribution: hourlyDistribution.rows.map(row => ({
        hour: parseInt(row.hour),
        count: parseInt(row.count),
      })),
    });
  } catch (error: any) {
    console.error('Error fetching daily insights:', error);
    console.error('Error details:', error.message, error.stack);
    res.status(500).json({ error: 'Failed to fetch daily insights', details: error.message });
  } finally {
    if (client) {
      client.release();
    }
  }
};

export const getWeeklyInsights = async (req: AuthRequest, res: Response) => {
  let client;
  try {
    client = await pool.connect();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    // Weekly trends - use CAST for PostgreSQL compatibility
    const dailyTrends = await client.query(`
      SELECT 
        CAST(created_at AS DATE) as date,
        COUNT(*) as report_count,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
        COUNT(*) FILTER (WHERE status = 'verified') as verified_count,
        AVG(priority) as avg_priority
      FROM discrepancy_reports
      WHERE created_at >= $1 AND created_at < $2
      GROUP BY CAST(created_at AS DATE)
      ORDER BY date DESC
    `, [weekAgo, today]);

    // Top issue types this week
    const topIssues = await client.query(`
      SELECT 
        issue_type,
        COUNT(*) as count,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_count,
        COUNT(*) FILTER (WHERE status = 'verified') as verified_count
      FROM discrepancy_reports
      WHERE created_at >= $1 AND created_at < $2
      GROUP BY issue_type
      ORDER BY count DESC
      LIMIT 5
    `, [weekAgo, today]);

    // Top problem items this week
    const topItems = await client.query(`
      SELECT 
        i.id,
        i.name,
        i.category,
        COUNT(dr.id) as report_count,
        COUNT(dr.id) FILTER (WHERE dr.status = 'pending') as pending_count,
        AVG(dr.priority) as avg_priority
      FROM discrepancy_reports dr
      JOIN items i ON dr.item_id = i.id
      WHERE dr.created_at >= $1 AND dr.created_at < $2
      GROUP BY i.id, i.name, i.category
      ORDER BY report_count DESC, avg_priority DESC
      LIMIT 10
    `, [weekAgo, today]);

    // Category trends
    const categoryTrends = await client.query(`
      SELECT 
        i.category,
        COUNT(dr.id) as report_count,
        COUNT(DISTINCT dr.item_id) as unique_items,
        AVG(dr.priority) as avg_priority,
        COUNT(dr.id) FILTER (WHERE dr.status = 'pending') as pending_count
      FROM discrepancy_reports dr
      JOIN items i ON dr.item_id = i.id
      WHERE dr.created_at >= $1 AND dr.created_at < $2
      GROUP BY i.category
      ORDER BY report_count DESC
      LIMIT 5
    `, [weekAgo, today]);

    // Store comparison
    const storeComparison = await client.query(`
      SELECT 
        s.id,
        s.name,
        COUNT(dr.id) as report_count,
        COUNT(dr.id) FILTER (WHERE dr.status = 'pending') as pending_count,
        COUNT(dr.id) FILTER (WHERE dr.status = 'verified') as verified_count,
        AVG(dr.priority) as avg_priority
      FROM discrepancy_reports dr
      JOIN stores s ON dr.store_id = s.id
      WHERE dr.created_at >= $1 AND dr.created_at < $2
      GROUP BY s.id, s.name
      ORDER BY report_count DESC
    `, [weekAgo, today]);

    // Response time trends - use CAST for PostgreSQL compatibility
    const responseTimeTrends = await client.query(`
      SELECT 
        CAST(v.verified_at AS DATE) as date,
        AVG(EXTRACT(EPOCH FROM (v.verified_at - dr.created_at)) / 60) as avg_response_minutes,
        COUNT(*) as verified_count
      FROM verifications v
      JOIN discrepancy_reports dr ON v.report_id = dr.id
      WHERE v.verified_at >= $1 AND v.verified_at < $2
      GROUP BY CAST(v.verified_at AS DATE)
      ORDER BY date DESC
    `, [weekAgo, today]);

    res.json({
      period: {
        start: weekAgo.toISOString().split('T')[0],
        end: today.toISOString().split('T')[0],
      },
      summary: {
        total_reports: dailyTrends.rows.reduce((sum, row) => sum + parseInt(row.report_count), 0),
        pending_reports: dailyTrends.rows.reduce((sum, row) => sum + parseInt(row.pending_count || 0), 0),
        verified_reports: dailyTrends.rows.reduce((sum, row) => sum + parseInt(row.verified_count || 0), 0),
        avg_daily_reports: Math.round(dailyTrends.rows.reduce((sum, row) => sum + parseInt(row.report_count), 0) / 7),
      },
      daily_trends: dailyTrends.rows.map(row => ({
        date: row.date.toISOString().split('T')[0],
        report_count: parseInt(row.report_count),
        pending_count: parseInt(row.pending_count || 0),
        verified_count: parseInt(row.verified_count || 0),
        avg_priority: parseFloat(row.avg_priority || 0),
      })),
      top_issues: topIssues.rows.map(row => ({
        issue_type: row.issue_type,
        count: parseInt(row.count),
        pending: parseInt(row.pending_count || 0),
        verified: parseInt(row.verified_count || 0),
      })),
      top_items: topItems.rows.map(row => ({
        id: row.id,
        name: row.name,
        category: row.category,
        report_count: parseInt(row.report_count),
        pending_count: parseInt(row.pending_count || 0),
        avg_priority: parseFloat(row.avg_priority || 0),
      })),
      category_trends: categoryTrends.rows.map(row => ({
        category: row.category,
        report_count: parseInt(row.report_count),
        unique_items: parseInt(row.unique_items),
        avg_priority: parseFloat(row.avg_priority || 0),
        pending_count: parseInt(row.pending_count || 0),
      })),
      store_comparison: storeComparison.rows.map(row => ({
        id: row.id,
        name: row.name,
        report_count: parseInt(row.report_count),
        pending_count: parseInt(row.pending_count || 0),
        verified_count: parseInt(row.verified_count || 0),
        avg_priority: parseFloat(row.avg_priority || 0),
      })),
      response_time_trends: responseTimeTrends.rows.map(row => ({
        date: row.date.toISOString().split('T')[0],
        avg_response_minutes: parseFloat(row.avg_response_minutes || 0),
        verified_count: parseInt(row.verified_count),
      })),
    });
  } catch (error: any) {
    console.error('Error fetching weekly insights:', error);
    console.error('Error details:', error.message, error.stack);
    res.status(500).json({ error: 'Failed to fetch weekly insights', details: error.message });
  } finally {
    if (client) {
      client.release();
    }
  }
};

