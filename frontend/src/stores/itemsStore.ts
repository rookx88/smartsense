import { create } from 'zustand';
import { api } from '../services/api';

interface Item {
  id: number;
  barcode: string;
  name: string;
  description?: string;
  category?: string;
  brand?: string;
  image_url?: string;
  store_info?: {
    store_id: number;
    store_name: string;
    on_hand: number;
    confidence: number;
    expected_location?: {
      aisle: string;
      section: string;
      shelf_level: string;
    };
  };
}

interface ItemsStore {
  searchResults: Item[];
  selectedItem: Item | null;
  loading: boolean;
  search: (query: string, storeId?: number) => Promise<void>;
  getItemById: (id: number, storeId?: number) => Promise<void>;
  getItemByBarcode: (barcode: string) => Promise<void>;
  clearResults: () => void;
}

export const useItemsStore = create<ItemsStore>((set) => ({
  searchResults: [],
  selectedItem: null,
  loading: false,

  search: async (query: string, storeId?: number) => {
    set({ loading: true });
    try {
      const params = new URLSearchParams({ q: query.trim() });
      if (storeId) params.append('store_id', storeId.toString());
      const response = await api.get(`/items/search?${params}`);
      console.log('Search response:', response.data);
      set({ searchResults: response.data.items || [], loading: false });
    } catch (error: any) {
      console.error('Search error:', error);
      set({ loading: false, searchResults: [] });
      throw error.response?.data?.error || error.message || 'Search failed';
    }
  },

  getItemById: async (id: number, storeId?: number) => {
    set({ loading: true });
    try {
      const params = storeId ? `?store_id=${storeId}` : '';
      const response = await api.get(`/items/${id}${params}`);
      set({ selectedItem: response.data, loading: false });
    } catch (error: any) {
      set({ loading: false });
      throw error.response?.data?.error || 'Failed to fetch item';
    }
  },

  getItemByBarcode: async (barcode: string) => {
    set({ loading: true });
    try {
      const response = await api.get(`/items/barcode/${barcode}`);
      set({ selectedItem: response.data, loading: false });
    } catch (error: any) {
      set({ loading: false });
      throw error.response?.data?.error || 'Item not found';
    }
  },

  clearResults: () => {
    set({ searchResults: [], selectedItem: null });
  },
}));

