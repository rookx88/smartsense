export interface User {
  id: number;
  email: string;
  username?: string;
  role: 'customer' | 'associate' | 'admin';
  trust_score: number;
  total_points: number;
  accurate_reports: number;
  rejected_reports: number;
  last_report_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface Store {
  id: number;
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  timezone: string;
  is_active: boolean;
  created_at: Date;
}

export interface Item {
  id: number;
  barcode: string;
  name: string;
  description?: string;
  category?: string;
  brand?: string;
  image_url?: string;
  created_at: Date;
  updated_at: Date;
}

export interface StoreItem {
  id: number;
  store_id: number;
  item_id: number;
  on_hand: number;
  confidence: number;
  last_audit_at?: Date;
  last_customer_report_at?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface ShelfLocation {
  id: number;
  store_id: number;
  aisle?: string;
  section?: string;
  shelf_level?: string;
  item_id?: number;
  created_at: Date;
}

export interface DiscrepancyReport {
  id: number;
  user_id: number;
  store_id: number;
  item_id: number;
  issue_type: 'empty_shelf' | 'wrong_item' | 'wrong_location' | 'unknown_item';
  location_id?: number;
  location_text?: string;
  status: 'pending' | 'verified' | 'rejected' | 'needs_photo';
  priority: number;
  created_at: Date;
  verified_at?: Date;
  verified_by?: number;
}

export interface ReportPhoto {
  id: number;
  report_id: number;
  photo_url: string;
  storage_key?: string;
  file_size?: number;
  width?: number;
  height?: number;
  uploaded_at: Date;
}

export interface Verification {
  id: number;
  report_id: number;
  verified_by: number;
  decision: 'approved' | 'rejected' | 'corrected';
  reason?: string;
  corrected_location_id?: number;
  corrected_on_hand?: number;
  notes?: string;
  verified_at: Date;
}

export interface RewardsLedger {
  id: number;
  user_id: number;
  report_id: number;
  points: number;
  reason: string;
  trust_score_at_time: number;
  created_at: Date;
}

export interface InventoryAuditLog {
  id: number;
  store_id: number;
  item_id: number;
  report_id?: number;
  old_on_hand?: number;
  new_on_hand?: number;
  old_confidence?: number;
  new_confidence?: number;
  changed_by?: number;
  change_reason?: string;
  created_at: Date;
}

import { Request } from 'express';

export interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

