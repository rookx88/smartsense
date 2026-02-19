import { Pool } from 'pg';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Sample data
const stores = [
  { name: 'Downtown Store', address: '123 Main St, Downtown', latitude: 40.7128, longitude: -74.0060 },
  { name: 'Mall Location', address: '456 Mall Blvd, Shopping Center', latitude: 40.7589, longitude: -73.9851 },
  { name: 'Suburban Branch', address: '789 Oak Ave, Suburbia', latitude: 40.7282, longitude: -73.7949 },
];

const categories = ['Dairy', 'Produce', 'Beverages', 'Snacks', 'Household', 'Frozen', 'Bakery', 'Meat', 'Deli', 'Health & Beauty'];

const items = [
  // Dairy
  { barcode: '1234567890123', name: 'Organic Milk 1 Gallon', category: 'Dairy', brand: 'Happy Farms' },
  { barcode: '1234567890124', name: 'Whole Milk 1 Gallon', category: 'Dairy', brand: 'Farm Fresh' },
  { barcode: '1234567890125', name: '2% Milk 1 Gallon', category: 'Dairy', brand: 'Farm Fresh' },
  { barcode: '1234567890126', name: 'Skim Milk 1 Gallon', category: 'Dairy', brand: 'Farm Fresh' },
  { barcode: '1234567890127', name: 'Heavy Cream 16oz', category: 'Dairy', brand: 'Happy Farms' },
  { barcode: '1234567890128', name: 'Butter 1lb', category: 'Dairy', brand: 'Golden Butter' },
  { barcode: '1234567890129', name: 'Greek Yogurt 32oz', category: 'Dairy', brand: 'Creamy' },
  { barcode: '1234567890130', name: 'Cheddar Cheese 8oz', category: 'Dairy', brand: 'Cheese Co' },
  { barcode: '1234567890131', name: 'Mozzarella Cheese 8oz', category: 'Dairy', brand: 'Cheese Co' },
  { barcode: '1234567890132', name: 'Sour Cream 16oz', category: 'Dairy', brand: 'Happy Farms' },
  
  // Produce
  { barcode: '1234567890201', name: 'Organic Bananas 1lb', category: 'Produce', brand: 'Fresh Farm' },
  { barcode: '1234567890202', name: 'Red Apples 3lb bag', category: 'Produce', brand: 'Orchard Fresh' },
  { barcode: '1234567890203', name: 'Green Apples 3lb bag', category: 'Produce', brand: 'Orchard Fresh' },
  { barcode: '1234567890204', name: 'Organic Spinach 10oz', category: 'Produce', brand: 'Fresh Farm' },
  { barcode: '1234567890205', name: 'Romaine Lettuce', category: 'Produce', brand: 'Garden Fresh' },
  { barcode: '1234567890206', name: 'Carrots 1lb bag', category: 'Produce', brand: 'Garden Fresh' },
  { barcode: '1234567890207', name: 'Broccoli Crowns', category: 'Produce', brand: 'Garden Fresh' },
  { barcode: '1234567890208', name: 'Tomatoes on Vine 1lb', category: 'Produce', brand: 'Garden Fresh' },
  { barcode: '1234567890209', name: 'Cucumbers 1lb', category: 'Produce', brand: 'Garden Fresh' },
  { barcode: '1234567890210', name: 'Bell Peppers 3-pack', category: 'Produce', brand: 'Garden Fresh' },
  
  // Beverages
  { barcode: '1234567890301', name: 'Coca Cola 12-pack', category: 'Beverages', brand: 'Coca Cola' },
  { barcode: '1234567890302', name: 'Pepsi 12-pack', category: 'Beverages', brand: 'Pepsi' },
  { barcode: '1234567890303', name: 'Orange Juice 64oz', category: 'Beverages', brand: 'Fresh Squeezed' },
  { barcode: '1234567890304', name: 'Apple Juice 64oz', category: 'Beverages', brand: 'Fresh Squeezed' },
  { barcode: '1234567890305', name: 'Sparkling Water 12-pack', category: 'Beverages', brand: 'Bubbly' },
  { barcode: '1234567890306', name: 'Coffee Grounds 12oz', category: 'Beverages', brand: 'Morning Brew' },
  { barcode: '1234567890307', name: 'Green Tea 20ct', category: 'Beverages', brand: 'Tea Time' },
  { barcode: '1234567890308', name: 'Bottled Water 24-pack', category: 'Beverages', brand: 'Pure Water' },
  { barcode: '1234567890309', name: 'Energy Drink 4-pack', category: 'Beverages', brand: 'Power Up' },
  { barcode: '1234567890310', name: 'Sports Drink 6-pack', category: 'Beverages', brand: 'Hydrate' },
  
  // Snacks
  { barcode: '1234567890401', name: 'Potato Chips 10oz', category: 'Snacks', brand: 'Crunchy' },
  { barcode: '1234567890402', name: 'Tortilla Chips 13oz', category: 'Snacks', brand: 'Crunchy' },
  { barcode: '1234567890403', name: 'Pretzels 16oz', category: 'Snacks', brand: 'Salty' },
  { barcode: '1234567890404', name: 'Crackers 16oz', category: 'Snacks', brand: 'Salty' },
  { barcode: '1234567890405', name: 'Granola Bars 12ct', category: 'Snacks', brand: 'Healthy' },
  { barcode: '1234567890406', name: 'Cookies 18oz', category: 'Snacks', brand: 'Sweet Treats' },
  { barcode: '1234567890407', name: 'Nuts Mixed 16oz', category: 'Snacks', brand: 'Nutty' },
  { barcode: '1234567890408', name: 'Popcorn 3-pack', category: 'Snacks', brand: 'Popped' },
  { barcode: '1234567890409', name: 'Trail Mix 12oz', category: 'Snacks', brand: 'Healthy' },
  { barcode: '1234567890410', name: 'Candy Bars 6-pack', category: 'Snacks', brand: 'Sweet Treats' },
  
  // Household
  { barcode: '1234567890501', name: 'Paper Towels 8-pack', category: 'Household', brand: 'Soft Touch' },
  { barcode: '1234567890502', name: 'Toilet Paper 12-pack', category: 'Household', brand: 'Soft Touch' },
  { barcode: '1234567890503', name: 'Laundry Detergent 100oz', category: 'Household', brand: 'Clean' },
  { barcode: '1234567890504', name: 'Dish Soap 24oz', category: 'Household', brand: 'Clean' },
  { barcode: '1234567890505', name: 'Trash Bags 45ct', category: 'Household', brand: 'Strong' },
  { barcode: '1234567890506', name: 'Sponges 6-pack', category: 'Household', brand: 'Clean' },
  { barcode: '1234567890507', name: 'Batteries AA 8-pack', category: 'Household', brand: 'Power' },
  { barcode: '1234567890508', name: 'Light Bulbs 4-pack', category: 'Household', brand: 'Bright' },
  { barcode: '1234567890509', name: 'Air Freshener', category: 'Household', brand: 'Fresh' },
  { barcode: '1234567890510', name: 'Cleaning Wipes 3-pack', category: 'Household', brand: 'Clean' },
  
  // Frozen
  { barcode: '1234567890601', name: 'Frozen Pizza 16oz', category: 'Frozen', brand: 'Pizza Time' },
  { barcode: '1234567890602', name: 'Ice Cream 1.5qt', category: 'Frozen', brand: 'Creamy' },
  { barcode: '1234567890603', name: 'Frozen Vegetables 16oz', category: 'Frozen', brand: 'Garden Fresh' },
  { barcode: '1234567890604', name: 'Frozen Chicken Nuggets 24oz', category: 'Frozen', brand: 'Tasty' },
  { barcode: '1234567890605', name: 'Frozen Waffles 12ct', category: 'Frozen', brand: 'Breakfast' },
  { barcode: '1234567890606', name: 'Frozen French Fries 32oz', category: 'Frozen', brand: 'Crispy' },
  { barcode: '1234567890607', name: 'Frozen Burritos 4-pack', category: 'Frozen', brand: 'Tasty' },
  { barcode: '1234567890608', name: 'Frozen Berries 16oz', category: 'Frozen', brand: 'Garden Fresh' },
  { barcode: '1234567890609', name: 'Frozen Fish Fillets 16oz', category: 'Frozen', brand: 'Ocean Fresh' },
  { barcode: '1234567890610', name: 'Frozen Pasta 20oz', category: 'Frozen', brand: 'Pasta Time' },
  
  // Bakery
  { barcode: '1234567890701', name: 'White Bread', category: 'Bakery', brand: 'Fresh Baked' },
  { barcode: '1234567890702', name: 'Whole Wheat Bread', category: 'Bakery', brand: 'Fresh Baked' },
  { barcode: '1234567890703', name: 'Bagels 6-pack', category: 'Bakery', brand: 'Fresh Baked' },
  { barcode: '1234567890704', name: 'Croissants 4-pack', category: 'Bakery', brand: 'Fresh Baked' },
  { barcode: '1234567890705', name: 'Muffins 4-pack', category: 'Bakery', brand: 'Fresh Baked' },
  { barcode: '1234567890706', name: 'Donuts 6-pack', category: 'Bakery', brand: 'Sweet Treats' },
  { barcode: '1234567890707', name: 'Dinner Rolls 8ct', category: 'Bakery', brand: 'Fresh Baked' },
  { barcode: '1234567890708', name: 'Tortillas 10ct', category: 'Bakery', brand: 'Fresh Baked' },
  { barcode: '1234567890709', name: 'English Muffins 6-pack', category: 'Bakery', brand: 'Fresh Baked' },
  { barcode: '1234567890710', name: 'Hamburger Buns 8ct', category: 'Bakery', brand: 'Fresh Baked' },
  
  // Meat
  { barcode: '1234567890801', name: 'Ground Beef 1lb', category: 'Meat', brand: 'Farm Fresh' },
  { barcode: '1234567890802', name: 'Chicken Breast 1lb', category: 'Meat', brand: 'Farm Fresh' },
  { barcode: '1234567890803', name: 'Pork Chops 1lb', category: 'Meat', brand: 'Farm Fresh' },
  { barcode: '1234567890804', name: 'Salmon Fillet 1lb', category: 'Meat', brand: 'Ocean Fresh' },
  { barcode: '1234567890805', name: 'Ground Turkey 1lb', category: 'Meat', brand: 'Farm Fresh' },
  { barcode: '1234567890806', name: 'Bacon 12oz', category: 'Meat', brand: 'Farm Fresh' },
  { barcode: '1234567890807', name: 'Sausage Links 1lb', category: 'Meat', brand: 'Farm Fresh' },
  { barcode: '1234567890808', name: 'Steak 1lb', category: 'Meat', brand: 'Farm Fresh' },
  { barcode: '1234567890809', name: 'Drumsticks 1lb', category: 'Meat', brand: 'Farm Fresh' },
  { barcode: '1234567890810', name: 'Hot Dogs 1lb', category: 'Meat', brand: 'Farm Fresh' },
  
  // Deli
  { barcode: '1234567890901', name: 'Sliced Turkey 8oz', category: 'Deli', brand: 'Deli Fresh' },
  { barcode: '1234567890902', name: 'Sliced Ham 8oz', category: 'Deli', brand: 'Deli Fresh' },
  { barcode: '1234567890903', name: 'Sliced Cheese 8oz', category: 'Deli', brand: 'Deli Fresh' },
  { barcode: '1234567890904', name: 'Hummus 10oz', category: 'Deli', brand: 'Deli Fresh' },
  { barcode: '1234567890905', name: 'Potato Salad 16oz', category: 'Deli', brand: 'Deli Fresh' },
  { barcode: '1234567890906', name: 'Coleslaw 16oz', category: 'Deli', brand: 'Deli Fresh' },
  { barcode: '1234567890907', name: 'Pasta Salad 16oz', category: 'Deli', brand: 'Deli Fresh' },
  { barcode: '1234567890908', name: 'Sliced Roast Beef 8oz', category: 'Deli', brand: 'Deli Fresh' },
  { barcode: '1234567890909', name: 'Sliced Chicken 8oz', category: 'Deli', brand: 'Deli Fresh' },
  { barcode: '1234567890910', name: 'Sliced Salami 8oz', category: 'Deli', brand: 'Deli Fresh' },
  
  // Health & Beauty
  { barcode: '1234567891001', name: 'Shampoo 16oz', category: 'Health & Beauty', brand: 'Clean Hair' },
  { barcode: '1234567891002', name: 'Conditioner 16oz', category: 'Health & Beauty', brand: 'Clean Hair' },
  { barcode: '1234567891003', name: 'Toothpaste 6oz', category: 'Health & Beauty', brand: 'Bright Smile' },
  { barcode: '1234567891004', name: 'Soap 4-pack', category: 'Health & Beauty', brand: 'Clean' },
  { barcode: '1234567891005', name: 'Deodorant', category: 'Health & Beauty', brand: 'Fresh' },
  { barcode: '1234567891006', name: 'Body Lotion 16oz', category: 'Health & Beauty', brand: 'Soft' },
  { barcode: '1234567891007', name: 'Razors 4-pack', category: 'Health & Beauty', brand: 'Smooth' },
  { barcode: '1234567891008', name: 'Shaving Cream', category: 'Health & Beauty', brand: 'Smooth' },
  { barcode: '1234567891009', name: 'Vitamins 100ct', category: 'Health & Beauty', brand: 'Healthy' },
  { barcode: '1234567891010', name: 'Bandages 100ct', category: 'Health & Beauty', brand: 'First Aid' },
];

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('Clearing existing data...');
    // Delete in reverse order of dependencies to avoid foreign key violations
    await client.query('DELETE FROM rewards_ledger');
    await client.query('DELETE FROM inventory_audit_log');
    await client.query('DELETE FROM verifications');
    await client.query('DELETE FROM report_photos');
    await client.query('DELETE FROM discrepancy_reports');
    await client.query('DELETE FROM shelf_locations');
    await client.query('DELETE FROM store_items');
    await client.query('DELETE FROM items');
    await client.query('DELETE FROM stores');
    await client.query('DELETE FROM users');

    console.log('Seeding stores...');
    const storeIds: number[] = [];
    for (const store of stores) {
      const result = await client.query(
        `INSERT INTO stores (name, address, latitude, longitude) 
         VALUES ($1, $2, $3, $4) 
         RETURNING id`,
        [store.name, store.address, store.latitude, store.longitude]
      );
      storeIds.push(result.rows[0].id);
    }

    console.log('Seeding items...');
    const itemIds: number[] = [];
    for (const item of items) {
      const result = await client.query(
        `INSERT INTO items (barcode, name, category, brand) 
         VALUES ($1, $2, $3, $4) 
         RETURNING id`,
        [item.barcode, item.name, item.category, item.brand]
      );
      itemIds.push(result.rows[0].id);
    }

    console.log('Seeding store_items...');
    for (const storeId of storeIds) {
      for (let i = 0; i < itemIds.length; i++) {
        const onHand = Math.floor(Math.random() * 21); // 0-20
        const confidence = 40 + Math.floor(Math.random() * 51); // 40-90
        await client.query(
          `INSERT INTO store_items (store_id, item_id, on_hand, confidence) 
           VALUES ($1, $2, $3, $4)`,
          [storeId, itemIds[i], onHand, confidence]
        );
      }
    }

    console.log('Seeding users...');
    const passwordHash = await bcrypt.hash('password123', 10);
    
    // Create customers
    const customerIds: number[] = [];
    for (let i = 1; i <= 10; i++) {
      const trustScore = 30 + Math.floor(Math.random() * 71); // 30-100
      const result = await client.query(
        `INSERT INTO users (email, password_hash, username, role, trust_score) 
         VALUES ($1, $2, $3, 'customer', $4) 
         RETURNING id`,
        [`customer${i}@example.com`, passwordHash, `customer${i}`, trustScore]
      );
      customerIds.push(result.rows[0].id);
    }

    // Create associates
    const associateIds: number[] = [];
    for (let i = 1; i <= 3; i++) {
      const result = await client.query(
        `INSERT INTO users (email, password_hash, username, role) 
         VALUES ($1, $2, $3, 'associate') 
         RETURNING id`,
        [`associate${i}@example.com`, passwordHash, `associate${i}`]
      );
      associateIds.push(result.rows[0].id);
    }

    // Create admin
    const adminResult = await client.query(
      `INSERT INTO users (email, password_hash, username, role) 
       VALUES ($1, $2, $3, 'admin') 
       RETURNING id`,
      ['admin@example.com', passwordHash, 'admin']
    );
    const adminId = adminResult.rows[0].id;

    console.log('Seeding shelf_locations...');
    const locationIds: number[] = [];
    for (const storeId of storeIds) {
      for (let aisle = 1; aisle <= 5; aisle++) {
        for (let section = 1; section <= 3; section++) {
          const itemIndex = Math.floor(Math.random() * itemIds.length);
          const result = await client.query(
            `INSERT INTO shelf_locations (store_id, aisle, section, shelf_level, item_id) 
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id`,
            [storeId, `A${aisle}`, `Section ${section}`, 'middle', itemIds[itemIndex]]
          );
          locationIds.push(result.rows[0].id);
        }
      }
    }

    console.log('Seeding discrepancy_reports...');
    const issueTypes: ('empty_shelf' | 'wrong_item' | 'wrong_location' | 'unknown_item')[] = 
      ['empty_shelf', 'wrong_item', 'wrong_location', 'unknown_item'];
    
    // Create reports for each customer
    for (let customerIdx = 0; customerIdx < customerIds.length; customerIdx++) {
      const customerId = customerIds[customerIdx];
      const numReports = 20 + Math.floor(Math.random() * 21); // 20-40 reports per customer (increased for better analytics)
      
      // Get user's trust score for priority calculation
      const userResult = await client.query('SELECT trust_score FROM users WHERE id = $1', [customerId]);
      const trustScore = userResult.rows[0]?.trust_score || 50;
      
      let accurateCount = 0;
      let rejectedCount = 0;
      let totalPoints = 0;
      let lastReportTime: Date | null = null;
      
      for (let i = 0; i < numReports; i++) {
        // Random store and item
        const storeId = storeIds[Math.floor(Math.random() * storeIds.length)];
        const itemId = itemIds[Math.floor(Math.random() * itemIds.length)];
        const issueType = issueTypes[Math.floor(Math.random() * issueTypes.length)];
        
        // Determine status - more pending for better queue visibility, some verified/rejected
        let status: 'pending' | 'verified' | 'rejected' | 'needs_photo';
        const statusRoll = Math.random();
        if (statusRoll < 0.6) {
          status = 'pending'; // 60% pending for better queue
        } else if (statusRoll < 0.8) {
          status = 'verified';
          accurateCount++;
        } else if (statusRoll < 0.95) {
          status = 'rejected';
          rejectedCount++;
        } else {
          status = 'needs_photo';
        }
        
        // Location - sometimes use location_id, sometimes location_text
        let locationId: number | null = null;
        let locationText: string | null = null;
        const useLocationId = Math.random() > 0.3; // 70% use location_id
        
        if (useLocationId && locationIds.length > 0) {
          locationId = locationIds[Math.floor(Math.random() * locationIds.length)];
        } else {
          const aisle = Math.floor(Math.random() * 5) + 1;
          const section = Math.floor(Math.random() * 3) + 1;
          locationText = `Aisle ${aisle}, Section ${section}`;
        }
        
        // Calculate priority (simplified: trust score + random factor)
        const itemResult = await client.query('SELECT category FROM items WHERE id = $1', [itemId]);
        const category = itemResult.rows[0]?.category || 'general';
        const priorityMultiplier = ['Dairy', 'Produce', 'Beverages'].includes(category) ? 1.2 : 1.0;
        const priority = Math.round(trustScore * priorityMultiplier + Math.random() * 20);
        
        // Create timestamp - mix of recent (last 7 days) and older (last 30 days) for better analytics
        const daysAgo = Math.random() < 0.6 ? Math.floor(Math.random() * 7) : Math.floor(Math.random() * 30);
        const hoursAgo = Math.floor(Math.random() * 24);
        const minutesAgo = Math.floor(Math.random() * 60);
        const createdAt = new Date();
        createdAt.setDate(createdAt.getDate() - daysAgo);
        createdAt.setHours(createdAt.getHours() - hoursAgo);
        createdAt.setMinutes(createdAt.getMinutes() - minutesAgo);
        
        if (!lastReportTime || createdAt > lastReportTime) {
          lastReportTime = createdAt;
        }
        
        // Verified/rejected reports need verified_at and verified_by
        let verifiedAt: Date | null = null;
        let verifiedBy: number | null = null;
        
        if (status === 'verified' || status === 'rejected') {
          verifiedBy = associateIds[Math.floor(Math.random() * associateIds.length)];
          verifiedAt = new Date(createdAt);
          verifiedAt.setHours(verifiedAt.getHours() + Math.floor(Math.random() * 48) + 1); // 1-48 hours later
        }
        
        const result = await client.query(
          `INSERT INTO discrepancy_reports 
           (user_id, store_id, item_id, issue_type, location_id, location_text, status, priority, created_at, verified_at, verified_by)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           RETURNING id`,
          [customerId, storeId, itemId, issueType, locationId, locationText, status, priority, createdAt, verifiedAt, verifiedBy]
        );
        
        // If verified, add reward entry
        if (status === 'verified') {
          const points = 10 + Math.floor(Math.random() * 20); // 10-30 points
          totalPoints += points;
          await client.query(
            `INSERT INTO rewards_ledger (user_id, report_id, points, reason, trust_score_at_time)
             VALUES ($1, $2, $3, 'verified_report', $4)`,
            [customerId, result.rows[0].id, points, trustScore]
          );
        }
      }
      
      // Update user stats
      await client.query(
        `UPDATE users 
         SET accurate_reports = $1, 
             rejected_reports = $2, 
             total_points = $3,
             last_report_at = $4
         WHERE id = $5`,
        [accurateCount, rejectedCount, totalPoints, lastReportTime, customerId]
      );
    }

    console.log('Seed data created successfully!');
    console.log('\nTest accounts:');
    console.log('Admin: admin@example.com / password123');
    console.log('Associate: associate1@example.com / password123');
    console.log('Customer: customer1@example.com / password123');

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();


