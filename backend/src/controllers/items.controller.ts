import { Request, Response } from 'express';
import { searchItems, getItemById, getItemByBarcode } from '../services/item.service';

export const search = async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;
    const storeId = req.query.store_id ? parseInt(req.query.store_id as string) : undefined;

    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const items = await searchItems(query, storeId);
    res.json({ items });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getItem = async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id);
    const storeId = req.query.store_id ? parseInt(req.query.store_id as string) : undefined;

    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid item ID' });
    }

    const item = await getItemById(id, storeId);
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(item);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getByBarcode = async (req: Request, res: Response) => {
  try {
    const barcode = req.params.barcode;
    const item = await getItemByBarcode(barcode);
    
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    res.json(item);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};


