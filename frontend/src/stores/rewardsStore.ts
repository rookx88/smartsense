import { create } from 'zustand';
import { api } from '../services/api';

interface Balance {
  total_points: number;
  redeemable_points: number;
  pending_points: number;
  trust_score: number;
  reward_tier: string;
  next_tier_threshold: number;
}

interface Transaction {
  id: number;
  points: number;
  reason: string;
  report_id: number;
  created_at: string;
}

interface RewardsStore {
  balance: Balance | null;
  history: Transaction[];
  loading: boolean;
  fetchBalance: () => Promise<void>;
  fetchHistory: () => Promise<void>;
  redeem: (points: number) => Promise<string>;
}

export const useRewardsStore = create<RewardsStore>((set) => ({
  balance: null,
  history: [],
  loading: false,

  fetchBalance: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/rewards/balance');
      set({ balance: response.data, loading: false });
    } catch (error: any) {
      set({ loading: false });
      throw error.response?.data?.error || 'Failed to fetch balance';
    }
  },

  fetchHistory: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/rewards/history');
      set({ history: response.data.transactions, loading: false });
    } catch (error: any) {
      set({ loading: false });
      throw error.response?.data?.error || 'Failed to fetch history';
    }
  },

  redeem: async (points: number) => {
    try {
      const response = await api.post('/rewards/redeem', { points });
      await useRewardsStore.getState().fetchBalance();
      return response.data.gift_card_code;
    } catch (error: any) {
      throw error.response?.data?.error || 'Failed to redeem points';
    }
  },
}));


