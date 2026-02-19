import { pool } from '../config/database';
import { Item, StoreItem } from '../types';

export const searchItems = async (query: string, storeId?: number): Promise<Item[]> => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return [];
  }
  
  const searchTerm = `%${trimmedQuery}%`;
  
  // Debug logging
  console.log('Searching for:', trimmedQuery, 'with term:', searchTerm);
  
  try {
    const result = await pool.query(
      `SELECT i.*,
              CASE WHEN i.barcode = $2 THEN 1 ELSE 2 END as match_priority
       FROM items i
       WHERE i.barcode ILIKE $1 
          OR i.name ILIKE $1 
          OR COALESCE(i.description, '') ILIKE $1
       ORDER BY match_priority, i.name
       LIMIT 50`,
      [searchTerm, trimmedQuery]
    );

    console.log(`Found ${result.rows.length} items`);
    if (result.rows.length > 0) {
      console.log('Sample results:', result.rows.slice(0, 3).map(r => r.name));
    }
    // Remove the match_priority field that was only used for ordering
    return result.rows.map(row => {
      const { match_priority, ...item } = row;
      return item;
    });
  } catch (error: any) {
    console.error('Search query error:', error);
    throw error;
  }
};

export const getItemByBarcode = async (barcode: string): Promise<Item | null> => {
  const result = await pool.query('SELECT * FROM items WHERE barcode = $1', [barcode]);
  if (result.rows.length === 0) {
    return null;
  }
  return result.rows[0];
};

export const getItemById = async (id: number, storeId?: number): Promise<Item & { store_info?: any } | null> => {
  const result = await pool.query('SELECT * FROM items WHERE id = $1', [id]);
  if (result.rows.length === 0) {
    return null;
  }

  const item = result.rows[0];

  // If storeId provided, get store-specific info
  if (storeId) {
    const storeItemResult = await pool.query(
      `SELECT si.*, 
              sl.aisle, sl.section, sl.shelf_level
       FROM store_items si
       LEFT JOIN shelf_locations sl ON sl.item_id = si.item_id AND sl.store_id = si.store_id
       WHERE si.store_id = $1 AND si.item_id = $2`,
      [storeId, id]
    );

    if (storeItemResult.rows.length > 0) {
      const storeItem = storeItemResult.rows[0];
      item.store_info = {
        store_id: storeId,
        on_hand: storeItem.on_hand,
        confidence: storeItem.confidence,
        expected_location: storeItem.aisle ? {
          aisle: storeItem.aisle,
          section: storeItem.section,
          shelf_level: storeItem.shelf_level,
        } : null,
      };
    }
  }

  return item;
};

export const createItem = async (data: Partial<Item>): Promise<Item> => {
  const { barcode, name, description, category, brand, image_url } = data;
  
  const result = await pool.query(
    `INSERT INTO items (barcode, name, description, category, brand, image_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [barcode, name, description, category, brand, image_url]
  );

  return result.rows[0];
};

