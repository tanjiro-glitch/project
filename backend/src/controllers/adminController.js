const db = require('../db/database');

/**
 * Get Platform Overview Metrics for Admin
 */
async function getAdminOverview(req, res) {
  try {
    // Total users grouped by role
    const usersCount = await db.query(`
      SELECT role, COUNT(*) as count FROM users GROUP BY role
    `);

    const userMap = {};
    usersCount.forEach(u => { userMap[u.role] = u.count; });

    // Orders stats & GMV
    const orderStats = await db.get(`
      SELECT 
        COUNT(*) as total_orders,
        COALESCE(SUM(total_amount), 0) as total_gmv,
        COALESCE(SUM(CASE WHEN status = 'delivered' THEN total_amount ELSE 0 END), 0) as completed_gmv
      FROM orders
    `);

    // Products stats
    const productStats = await db.get(`
      SELECT 
        COUNT(*) as total_products,
        COALESCE(SUM(CASE WHEN is_organic = 1 THEN 1 ELSE 0 END), 0) as organic_products
      FROM products
      WHERE status = 'active'
    `);

    // Verification queue
    const pendingVerifications = await db.get(`
      SELECT COUNT(*) as count
      FROM farmer_profiles
      WHERE verification_status = 'pending'
    `);

    // Active complaints
    const complaintsCount = await db.get(`
      SELECT 
        COUNT(*) as total,
        COALESCE(SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END), 0) as open_count
      FROM complaints
    `);

    // Sales Trends for Recharts (Simulated historical platform volume)
    const salesTrends = [
      { month: 'May', gmv: 68000, orders: 85, farmers: 12 },
      { month: 'Jun', gmv: 94000, orders: 120, farmers: 18 },
      { month: 'Jul', gmv: 142000, orders: 175, farmers: 24 },
      { month: 'Aug', gmv: 215000, orders: 240, farmers: 32 },
      { month: 'Sep', gmv: 310000, orders: 360, farmers: 45 },
      { month: 'Oct', gmv: Number(orderStats.total_gmv) + 380000, orders: Number(orderStats.total_orders) + 420, farmers: (userMap.farmer || 4) + 52 }
    ];

    // Popular Categories breakdown
    const categoryBreakdown = await db.query(`
      SELECT category, COUNT(*) as product_count
      FROM products
      GROUP BY category
    `);

    // Recent 5 transactions
    const recentOrders = await db.query(`
      SELECT 
        o.id,
        o.order_number,
        o.total_amount,
        o.status,
        o.created_at,
        c.name as consumer_name,
        f.name as farmer_name
      FROM orders o
      JOIN users c ON o.consumer_id = c.id
      JOIN users f ON o.farmer_id = f.id
      ORDER BY o.created_at DESC
      LIMIT 8
    `);

    return res.json({
      success: true,
      stats: {
        totalFarmers: userMap.farmer || 0,
        totalConsumers: userMap.consumer || 0,
        totalProducts: productStats.total_products || 0,
        organicProducts: productStats.organic_products || 0,
        totalOrders: orderStats.total_orders || 0,
        totalGMV: Number(orderStats.total_gmv) || 0,
        pendingVerifications: pendingVerifications.count || 0,
        openComplaints: complaintsCount.open_count || 0
      },
      salesTrends,
      categoryBreakdown,
      recentOrders
    });
  } catch (err) {
    console.error('getAdminOverview error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch admin overview.', error: err.message });
  }
}

/**
 * Get All Farmers for Verification & Audit
 */
async function getFarmersList(req, res) {
  try {
    const farmers = await db.query(`
      SELECT 
        u.id as user_id,
        u.name,
        u.email,
        u.phone,
        u.created_at as joined_at,
        fp.id as profile_id,
        fp.farm_name,
        fp.village,
        fp.district,
        fp.state,
        fp.pincode,
        fp.farm_size_acres,
        fp.farming_type,
        fp.organic_cert_number,
        fp.verification_status,
        fp.trust_score,
        (SELECT COUNT(*) FROM products p WHERE p.farmer_id = u.id) as total_products,
        (SELECT COUNT(*) FROM orders o WHERE o.farmer_id = u.id) as total_orders
      FROM users u
      LEFT JOIN farmer_profiles fp ON u.id = fp.user_id
      WHERE u.role = 'farmer'
      ORDER BY fp.verification_status ASC, u.created_at DESC
    `);

    return res.json({
      success: true,
      farmers
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch farmers.', error: err.message });
  }
}

/**
 * Verify or Reject Farmer Account
 */
async function updateFarmerVerification(req, res) {
  try {
    const { userId } = req.params;
    const { verification_status, trust_score } = req.body;

    if (!['verified', 'rejected', 'pending'].includes(verification_status)) {
      return res.status(400).json({ success: false, message: 'Invalid verification status.' });
    }

    await db.execute(`
      UPDATE farmer_profiles
      SET verification_status = ?,
          trust_score = COALESCE(?, trust_score)
      WHERE user_id = ?
    `, [verification_status, trust_score || null, userId]);

    // Send notification to farmer
    await db.execute(`
      INSERT INTO notifications (user_id, title, message, type)
      VALUES (?, ?, ?, 'verification')
    `, [
      userId,
      `Account Verification ${verification_status.toUpperCase()}`,
      verification_status === 'verified'
        ? 'Congratulations! Your farm profile has been verified with Green Shield Trust status.'
        : 'Your verification status has been updated by the state agricultural admin.'
    ]);

    return res.json({
      success: true,
      message: `Farmer status updated to ${verification_status}.`
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update verification.', error: err.message });
  }
}

/**
 * Get Complaints and Disputes
 */
async function getComplaints(req, res) {
  try {
    const complaints = await db.query(`
      SELECT 
        c.*,
        u.name as user_name,
        u.email as user_email,
        u.role as user_role,
        o.order_number,
        o.total_amount
      FROM complaints c
      JOIN users u ON c.user_id = u.id
      LEFT JOIN orders o ON c.order_id = o.id
      ORDER BY c.status ASC, c.created_at DESC
    `);

    return res.json({
      success: true,
      complaints
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch complaints.', error: err.message });
  }
}

/**
 * Update Complaint Resolution
 */
async function resolveComplaint(req, res) {
  try {
    const { id } = req.params;
    const { status, admin_notes } = req.body;

    await db.execute(`
      UPDATE complaints
      SET status = ?,
          admin_notes = ?,
          resolved_at = CASE WHEN ? = 'resolved' THEN CURRENT_TIMESTAMP ELSE NULL END
      WHERE id = ?
    `, [status, admin_notes || 'Resolved by admin support.', status, id]);

    return res.json({
      success: true,
      message: 'Complaint status updated.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update complaint.', error: err.message });
  }
}

module.exports = {
  getAdminOverview,
  getFarmersList,
  updateFarmerVerification,
  getComplaints,
  resolveComplaint
};
