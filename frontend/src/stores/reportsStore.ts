import { create } from 'zustand';
import { api } from '../services/api';

interface Report {
  id: number;
  item: { id: number; name: string; barcode: string };
  store: { id: number; name: string };
  issue_type: string;
  status: string;
  created_at: string;
  verified_at?: string;
  reward_issued?: number;
}

interface ReportsStore {
  reports: Report[];
  loading: boolean;
  fetchMyReports: () => Promise<void>;
  createReport: (data: FormData) => Promise<number>;
}

export const useReportsStore = create<ReportsStore>((set) => ({
  reports: [],
  loading: false,

  fetchMyReports: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/reports/my-reports');
      console.log('Reports API response:', response.data);
      set({ reports: response.data.reports || [], loading: false });
    } catch (error: any) {
      console.error('Error fetching reports:', error);
      set({ loading: false });
      throw error.response?.data?.error || error.message || 'Failed to fetch reports';
    }
  },

  createReport: async (data: FormData) => {
    try {
      const response = await api.post('/reports', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.report_id;
    } catch (error: any) {
      throw error.response?.data?.error || 'Failed to create report';
    }
  },
}));


