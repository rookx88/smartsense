import { Response } from 'express';
import { createReport, getMyReports, getReportById } from '../services/report.service';
import { checkRateLimit, checkTrustScore } from '../services/trust.service';
import { calculateEstimatedReward } from '../services/reward.service';
import { AuthRequest } from '../types';
import { upload } from '../config/storage';

export const createReportHandler = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { item_id, store_id, issue_type, location_id, location_text } = req.body;
    const photo = req.file;

    if (!item_id || !store_id || !issue_type) {
      return res.status(400).json({ error: 'item_id, store_id, and issue_type are required' });
    }

    if (!photo) {
      return res.status(400).json({ error: 'Photo is required' });
    }

    // Validate rate limit and trust score
    await checkRateLimit(userId);
    await checkTrustScore(userId);

    // Create report
    const report = await createReport({
      user_id: userId,
      item_id: parseInt(item_id),
      store_id: parseInt(store_id),
      issue_type,
      location_id: location_id ? parseInt(location_id) : undefined,
      location_text,
      photo,
    });

    // Calculate estimated reward
    const estimatedReward = await calculateEstimatedReward(userId);

    res.status(201).json({
      report_id: report.id,
      status: report.status,
      estimated_reward: estimatedReward,
      message: 'Report submitted. Associate will verify within 2 hours.',
    });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const getMyReportsHandler = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    console.log(`[getMyReportsHandler] User ID: ${userId}, Email: ${req.user!.email}`);
    const reports = await getMyReports(userId);
    console.log(`[getMyReportsHandler] Found ${reports.length} reports for user ${userId}`);
    res.json({ reports, total: reports.length });
  } catch (error: any) {
    console.error('[getMyReportsHandler] Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const getReportByIdHandler = async (req: AuthRequest, res: Response) => {
  try {
    const reportId = parseInt(req.params.id);
    if (isNaN(reportId)) {
      return res.status(400).json({ error: 'Invalid report ID' });
    }

    const report = await getReportById(reportId);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    res.json(report);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};


