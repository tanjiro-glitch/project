const db = require('../db/database');

/**
 * Get All Products with rich filtering & farmer details
 */
async function getProducts(req, res) {
  try {
    const {
      category,
      search,
      is_organic,
      min_price,
      max_price,
      sort = 'newest',
      farmer_id,
      limit = 50
    } = req.query;

    let sql = `
      SELECT 
        p.*,
        u.name as farmer_name,
        u.avatar as farmer_avatar,
        fp.farm_name,
        fp.village,
        fp.district,
        fp.state,
        fp.pincode,
        fp.trust_score,
        fp.farming_type,
        fp.verification_status,
        (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) as review_count,
        (SELECT AVG(r.rating) FROM reviews r WHERE r.product_id = p.id) as avg_rating
      FROM products p
      JOIN users u ON p.farmer_id = u.id
      LEFT JOIN farmer_profiles fp ON u.id = fp.user_id
      WHERE p.status = 'active'
    `;

    const params = [];

    if (category && category !== 'all') {
      sql += ` AND p.category = ?`;
      params.push(category);
    }

    if (search) {
      sql += ` AND (p.title LIKE ? OR p.description LIKE ? OR fp.village LIKE ? OR fp.district LIKE ?)`;
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (is_organic === 'true' || is_organic === '1') {
      sql += ` AND p.is_organic = 1`;
    }

    if (min_price) {
      sql += ` AND p.expected_price >= ?`;
      params.push(parseFloat(min_price));
    }

    if (max_price) {
      sql += ` AND p.expected_price <= ?`;
      params.push(parseFloat(max_price));
    }

    if (farmer_id) {
      sql += ` AND p.farmer_id = ?`;
      params.push(farmer_id);
    }

    // Sorting
    if (sort === 'price_asc') {
      sql += ` ORDER BY p.expected_price ASC`;
    } else if (sort === 'price_desc') {
      sql += ` ORDER BY p.expected_price DESC`;
    } else if (sort === 'rating') {
      sql += ` ORDER BY avg_rating DESC NULLS LAST`;
    } else {
      sql += ` ORDER BY p.created_at DESC`;
    }

    sql += ` LIMIT ?`;
    params.push(parseInt(limit, 10));

    const products = await db.query(sql, params);

    // Format fields & calculate transparency savings
    const enriched = products.map(item => {
      const savings = Math.max(0, item.traditional_market_price - item.expected_price);
      const savingsPct = item.traditional_market_price > 0
        ? Math.round((savings / item.traditional_market_price) * 100)
        : 0;

      return {
        ...item,
        avg_rating: item.avg_rating ? Number(parseFloat(item.avg_rating).toFixed(1)) : 4.8,
        savings_per_unit: Number(savings.toFixed(2)),
        savings_pct: savingsPct,
        is_organic: Boolean(item.is_organic)
      };
    });

    return res.json({
      success: true,
      count: enriched.length,
      products: enriched
    });
  } catch (err) {
    console.error('getProducts error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch products.', error: err.message });
  }
}

/**
 * Get Single Product Details
 */
async function getProductById(req, res) {
  try {
    const { id } = req.params;

    const sql = `
      SELECT 
        p.*,
        u.name as farmer_name,
        u.phone as farmer_phone,
        u.avatar as farmer_avatar,
        fp.farm_name,
        fp.village,
        fp.district,
        fp.state,
        fp.pincode,
        fp.trust_score,
        fp.farming_type,
        fp.organic_cert_number,
        fp.bio as farmer_bio,
        fp.latitude,
        fp.longitude,
        fp.verification_status,
        (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) as review_count,
        (SELECT AVG(r.rating) FROM reviews r WHERE r.product_id = p.id) as avg_rating
      FROM products p
      JOIN users u ON p.farmer_id = u.id
      LEFT JOIN farmer_profiles fp ON u.id = fp.user_id
      WHERE p.id = ?
    `;

    const product = await db.get(sql, [id]);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Fetch reviews
    const reviews = await db.query(`
      SELECT r.*, u.name as reviewer_name, u.avatar as reviewer_avatar
      FROM reviews r
      JOIN users u ON r.consumer_id = u.id
      WHERE r.product_id = ?
      ORDER BY r.created_at DESC
      LIMIT 10
    `, [id]);

    // Mandi reference comparison for this crop
    const mandiRef = await db.get(`
      SELECT * FROM price_references
      WHERE crop_name LIKE ? OR category = ?
      ORDER BY id ASC LIMIT 1
    `, [`%${product.title.split(' ')[0]}%`, product.category]);

    // Value chain cost breakdown
    const farmerEarns = product.expected_price;
    const retailPrice = product.traditional_market_price;
    const consumerSaves = Math.max(0, retailPrice - farmerEarns);

    // Value breakdown simulation:
    // Traditional: Farmer gets ~35%, Middlemen get ~40%, Logistics/Packaging ~25%
    const traditionalFarmerCut = Number((retailPrice * 0.38).toFixed(1));
    const middlemenCommission = Number((retailPrice * 0.42).toFixed(1));
    const transportPackaging = Number((retailPrice * 0.20).toFixed(1));

    // FarmDirect: Farmer gets ~95%, Platform fee ~2%, Logistics direct ~3%
    const directFarmerGain = Number((farmerEarns - traditionalFarmerCut).toFixed(1));

    return res.json({
      success: true,
      product: {
        ...product,
        avg_rating: product.avg_rating ? Number(parseFloat(product.avg_rating).toFixed(1)) : 4.8,
        is_organic: Boolean(product.is_organic),
        reviews,
        mandi_reference: mandiRef || {
          mandi_name: 'Regional APMC Mandi',
          modal_price_per_kg: Number((product.expected_price * 0.75).toFixed(1)),
          retail_estimate_per_kg: product.traditional_market_price
        },
        transparency_breakdown: {
          farmer_direct_price: farmerEarns,
          traditional_retail_price: retailPrice,
          traditional_breakdown: {
            farmer_portion: traditionalFarmerCut,
            middlemen_traders_cut: middlemenCommission,
            logistics_waste: transportPackaging
          },
          direct_benefits: {
            farmer_extra_earnings_per_unit: Math.max(0, directFarmerGain),
            consumer_savings_per_unit: consumerSaves,
            consumer_savings_percentage: Math.round((consumerSaves / retailPrice) * 100)
          }
        }
      }
    });
  } catch (err) {
    console.error('getProductById error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch product details.', error: err.message });
  }
}

/**
 * Create New Product Listing (Farmer only)
 */
async function createProduct(req, res) {
  try {
    const farmer_id = req.user.id;
    const {
      title,
      category,
      description,
      image_url,
      available_quantity,
      unit = 'kg',
      harvest_date,
      expected_price,
      traditional_market_price,
      is_organic = false,
      bulk_discount_pct = 0,
      bulk_min_quantity = 0,
      shelf_life_days = 7
    } = req.body;

    if (!title || !category || !expected_price || !available_quantity) {
      return res.status(400).json({ success: false, message: 'Please provide title, category, expected price, and available quantity.' });
    }

    // Default image if none provided
    const img = image_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600';
    // If traditional_market_price not provided, estimate at ~1.65x
    const tradPrice = traditional_market_price ? parseFloat(traditional_market_price) : parseFloat(expected_price) * 1.6;

    const result = await db.execute(`
      INSERT INTO products (
        farmer_id, title, category, description, image_url, available_quantity, unit,
        harvest_date, expected_price, traditional_market_price, is_organic,
        bulk_discount_pct, bulk_min_quantity, shelf_life_days, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')
    `, [
      farmer_id,
      title,
      category,
      description || `Fresh ${title} harvested directly from our fields.`,
      img,
      parseFloat(available_quantity),
      unit,
      harvest_date || new Date().toISOString().split('T')[0],
      parseFloat(expected_price),
      tradPrice,
      is_organic ? 1 : 0,
      parseFloat(bulk_discount_pct) || 0,
      parseFloat(bulk_min_quantity) || 0,
      parseInt(shelf_life_days, 10) || 7
    ]);

    const createdProduct = await db.get('SELECT * FROM products WHERE id = ?', [result.insertId]);

    return res.status(201).json({
      success: true,
      message: 'Produce listed successfully on FarmDirect!',
      product: createdProduct
    });
  } catch (err) {
    console.error('createProduct error:', err);
    return res.status(500).json({ success: false, message: 'Failed to create product listing.', error: err.message });
  }
}

/**
 * Update Product Listing
 */
async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const product = await db.get('SELECT * FROM products WHERE id = ?', [id]);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product listing not found.' });
    }

    // Authorization check
    if (userRole !== 'admin' && product.farmer_id !== userId) {
      return res.status(403).json({ success: false, message: 'You are not authorized to update this listing.' });
    }

    const {
      title,
      category,
      description,
      image_url,
      available_quantity,
      unit,
      harvest_date,
      expected_price,
      traditional_market_price,
      is_organic,
      bulk_discount_pct,
      bulk_min_quantity,
      shelf_life_days,
      status
    } = req.body;

    await db.execute(`
      UPDATE products SET
        title = COALESCE(?, title),
        category = COALESCE(?, category),
        description = COALESCE(?, description),
        image_url = COALESCE(?, image_url),
        available_quantity = COALESCE(?, available_quantity),
        unit = COALESCE(?, unit),
        harvest_date = COALESCE(?, harvest_date),
        expected_price = COALESCE(?, expected_price),
        traditional_market_price = COALESCE(?, traditional_market_price),
        is_organic = COALESCE(?, is_organic),
        bulk_discount_pct = COALESCE(?, bulk_discount_pct),
        bulk_min_quantity = COALESCE(?, bulk_min_quantity),
        shelf_life_days = COALESCE(?, shelf_life_days),
        status = COALESCE(?, status),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [
      title || null,
      category || null,
      description || null,
      image_url || null,
      available_quantity !== undefined ? parseFloat(available_quantity) : null,
      unit || null,
      harvest_date || null,
      expected_price !== undefined ? parseFloat(expected_price) : null,
      traditional_market_price !== undefined ? parseFloat(traditional_market_price) : null,
      is_organic !== undefined ? (is_organic ? 1 : 0) : null,
      bulk_discount_pct !== undefined ? parseFloat(bulk_discount_pct) : null,
      bulk_min_quantity !== undefined ? parseFloat(bulk_min_quantity) : null,
      shelf_life_days !== undefined ? parseInt(shelf_life_days, 10) : null,
      status || null,
      id
    ]);

    const updated = await db.get('SELECT * FROM products WHERE id = ?', [id]);
    return res.json({
      success: true,
      message: 'Product listing updated successfully!',
      product: updated
    });
  } catch (err) {
    console.error('updateProduct error:', err);
    return res.status(500).json({ success: false, message: 'Failed to update listing.', error: err.message });
  }
}

/**
 * Delete Product Listing
 */
async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const product = await db.get('SELECT * FROM products WHERE id = ?', [id]);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product listing not found.' });
    }

    if (userRole !== 'admin' && product.farmer_id !== userId) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not own this product.' });
    }

    await db.execute('DELETE FROM products WHERE id = ?', [id]);

    return res.json({
      success: true,
      message: 'Product listing deleted successfully.'
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to delete product.', error: err.message });
  }
}

/**
 * Get Categories Summary with Counts
 */
async function getCategories(req, res) {
  try {
    const rows = await db.query(`
      SELECT category, COUNT(*) as count
      FROM products
      WHERE status = 'active'
      GROUP BY category
    `);

    return res.json({
      success: true,
      categories: rows
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch categories.', error: err.message });
  }
}

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories
};
