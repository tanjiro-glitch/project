const db = require('../db/database');

/**
 * Get Active Group Buying Pools
 */
async function getGroupPools(req, res) {
  try {
    const pools = await db.query(`
      SELECT 
        gp.*,
        p.title as product_title,
        p.image_url as product_image,
        p.expected_price as base_price,
        p.unit,
        p.category,
        u.name as organizer_name,
        f.name as farmer_name,
        fp.farm_name,
        fp.village,
        fp.district,
        ROUND(p.expected_price * (1 - (gp.discount_pct / 100)), 2) as discounted_pool_price
      FROM group_pools gp
      JOIN products p ON gp.product_id = p.id
      JOIN users u ON gp.organizer_id = u.id
      JOIN users f ON p.farmer_id = f.id
      LEFT JOIN farmer_profiles fp ON f.id = fp.user_id
      WHERE gp.status = 'open'
      ORDER BY gp.created_at DESC
    `);

    return res.json({
      success: true,
      pools
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch group pools.', error: err.message });
  }
}

/**
 * Join an existing Group Pool
 */
async function joinGroupPool(req, res) {
  try {
    const { id } = req.params;
    const { quantity } = req.body;
    const qty = parseFloat(quantity) || 5;

    const pool = await db.get('SELECT * FROM group_pools WHERE id = ?', [id]);
    if (!pool) {
      return res.status(404).json({ success: false, message: 'Group pool not found.' });
    }

    const newQty = pool.current_quantity + qty;
    const isFulfilled = newQty >= pool.target_quantity;
    const newStatus = isFulfilled ? 'fulfilled' : 'open';

    await db.execute(`
      UPDATE group_pools
      SET current_quantity = ?,
          status = ?
      WHERE id = ?
    `, [newQty, newStatus, id]);

    return res.json({
      success: true,
      message: isFulfilled
        ? 'Target achieved! Direct bulk dispatch unlocked for all neighborhood participants!'
        : `Joined pool successfully! Added ${qty} kg. Total pool progress: ${newQty}/${pool.target_quantity} kg.`,
      current_quantity: newQty,
      status: newStatus
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to join group pool.', error: err.message });
  }
}

/**
 * Create a new Group Pool for locality
 */
async function createGroupPool(req, res) {
  try {
    const organizerId = req.user.id;
    const { product_id, locality, pincode, target_quantity, discount_pct = 15 } = req.body;

    if (!product_id || !locality || !target_quantity) {
      return res.status(400).json({ success: false, message: 'Product ID, locality, and target quantity are required.' });
    }

    const result = await db.execute(`
      INSERT INTO group_pools (
        product_id, organizer_id, locality, pincode, target_quantity, current_quantity, discount_pct, status, expires_at
      ) VALUES (?, ?, ?, ?, ?, 0.0, ?, 'open', datetime('now', '+3 days'))
    `, [
      product_id,
      organizerId,
      locality,
      pincode || '400001',
      parseFloat(target_quantity),
      parseFloat(discount_pct)
    ]);

    return res.status(201).json({
      success: true,
      message: 'Group buying pool launched! Share with your neighborhood society.',
      poolId: result.insertId
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to create group pool.', error: err.message });
  }
}

module.exports = {
  getGroupPools,
  joinGroupPool,
  createGroupPool
};
