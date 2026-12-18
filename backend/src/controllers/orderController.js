const db = require('../db/database');

/**
 * Place a New Order
 */
async function createOrder(req, res) {
  try {
    const consumerId = req.user.id;
    const {
      items, // array of { product_id, quantity }
      shipping_name,
      shipping_phone,
      shipping_address,
      shipping_pincode,
      delivery_type = 'delivery', // 'delivery' | 'pickup' | 'group_pool'
      payment_method = 'upi' // 'upi' | 'card' | 'cod'
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
    }

    if (!shipping_name || !shipping_phone || !shipping_address) {
      return res.status(400).json({ success: false, message: 'Shipping name, phone and address are required.' });
    }

    // Process items and group by farmer
    // To support multiple farmers, we create an order per farmer or a primary order
    const productIds = items.map(i => i.product_id);
    const placeholders = productIds.map(() => '?').join(',');
    const products = await db.query(`SELECT * FROM products WHERE id IN (${placeholders})`, productIds);
    const productMap = new Map(products.map(p => [p.id, p]));

    // Group items by farmer_id
    const farmerGroups = {};
    for (const item of items) {
      const prod = productMap.get(item.product_id);
      if (!prod) {
        return res.status(400).json({ success: false, message: `Product ID ${item.product_id} not found.` });
      }
      if (prod.available_quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for "${prod.title}". Only ${prod.available_quantity} ${prod.unit} available.`
        });
      }

      if (!farmerGroups[prod.farmer_id]) {
        farmerGroups[prod.farmer_id] = [];
      }
      farmerGroups[prod.farmer_id].push({
        ...item,
        product: prod
      });
    }

    const createdOrders = [];

    // Create order for each farmer group
    for (const [farmerId, farmerItems] of Object.entries(farmerGroups)) {
      let subtotal = 0;
      for (const fi of farmerItems) {
        let unitPrice = fi.product.expected_price;
        // Check bulk discount
        if (fi.product.bulk_discount_pct > 0 && fi.quantity >= fi.product.bulk_min_quantity) {
          unitPrice = unitPrice * (1 - (fi.product.bulk_discount_pct / 100));
        }
        subtotal += unitPrice * fi.quantity;
      }

      // Delivery fee logic
      let deliveryFee = delivery_type === 'pickup' || delivery_type === 'group_pool' || subtotal >= 1000 ? 0 : 40.0;
      const totalAmount = subtotal + deliveryFee;

      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const orderNumber = `FD-${new Date().getFullYear()}-${randomSuffix}`;
      const estDate = new Date();
      estDate.setDate(estDate.getDate() + 3);
      const estDateStr = estDate.toISOString().split('T')[0];

      const orderResult = await db.execute(`
        INSERT INTO orders (
          order_number, consumer_id, farmer_id, total_amount, platform_fee,
          delivery_fee, delivery_type, status, shipping_name, shipping_phone,
          shipping_address, shipping_pincode, payment_status, payment_method,
          estimated_delivery_date, tracking_notes
        ) VALUES (?, ?, ?, ?, 0.0, ?, ?, 'placed', ?, ?, ?, ?, 'paid', ?, ?, ?)
      `, [
        orderNumber,
        consumerId,
        parseInt(farmerId, 10),
        totalAmount,
        deliveryFee,
        delivery_type,
        shipping_name,
        shipping_phone,
        shipping_address,
        shipping_pincode || '400001',
        payment_method,
        estDateStr,
        `Order placed directly with farmer. Direct farm packaging initiated.`
      ]);

      const orderId = orderResult.insertId;

      // Insert Order Items and decrement available inventory
      for (const fi of farmerItems) {
        let unitPrice = fi.product.expected_price;
        if (fi.product.bulk_discount_pct > 0 && fi.quantity >= fi.product.bulk_min_quantity) {
          unitPrice = unitPrice * (1 - (fi.product.bulk_discount_pct / 100));
        }
        const itemTotal = unitPrice * fi.quantity;

        await db.execute(`
          INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
          VALUES (?, ?, ?, ?, ?)
        `, [orderId, fi.product.id, fi.quantity, unitPrice, itemTotal]);

        // Decrement stock
        await db.execute(`
          UPDATE products
          SET available_quantity = MAX(0, available_quantity - ?)
          WHERE id = ?
        `, [fi.quantity, fi.product.id]);
      }

      // Record simulated payment
      const txnRef = `TXN-${payment_method.toUpperCase()}-${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 900 + 100)}`;
      await db.execute(`
        INSERT INTO payments (order_id, transaction_ref, amount, payment_gateway, status, payment_mode)
        VALUES (?, ?, ?, 'FarmDirect-SandboxGateway', 'success', ?)
      `, [orderId, txnRef, totalAmount, payment_method.toUpperCase()]);

      // Create farmer notification
      await db.execute(`
        INSERT INTO notifications (user_id, title, message, type, link)
        VALUES (?, ?, ?, 'order', ?)
      `, [
        parseInt(farmerId, 10),
        'New Direct Farm Order!',
        `Order ${orderNumber} received for ₹${totalAmount}. Please pack fresh produce.`,
        `/farmer/orders`
      ]);

      createdOrders.push({
        id: orderId,
        order_number: orderNumber,
        total_amount: totalAmount,
        farmer_id: parseInt(farmerId, 10),
        status: 'placed'
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully directly from farm!',
      orders: createdOrders,
      primaryOrder: createdOrders[0]
    });
  } catch (err) {
    console.error('createOrder error:', err);
    return res.status(500).json({ success: false, message: 'Failed to place order.', error: err.message });
  }
}

/**
 * Get Orders for Consumer
 */
async function getUserOrders(req, res) {
  try {
    const userId = req.user.id;

    const orders = await db.query(`
      SELECT 
        o.*,
        u.name as farmer_name,
        u.phone as farmer_phone,
        fp.farm_name,
        fp.village,
        fp.district,
        fp.state
      FROM orders o
      JOIN users u ON o.farmer_id = u.id
      LEFT JOIN farmer_profiles fp ON u.id = fp.user_id
      WHERE o.consumer_id = ?
      ORDER BY o.created_at DESC
    `, [userId]);

    for (const order of orders) {
      order.items = await db.query(`
        SELECT oi.*, p.title, p.image_url, p.unit, p.category
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `, [order.id]);
    }

    return res.json({
      success: true,
      orders
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch orders.', error: err.message });
  }
}

/**
 * Get Orders for Farmer
 */
async function getFarmerOrders(req, res) {
  try {
    const farmerId = req.user.id;

    const orders = await db.query(`
      SELECT 
        o.*,
        u.name as consumer_name,
        u.email as consumer_email,
        u.phone as consumer_phone
      FROM orders o
      JOIN users u ON o.consumer_id = u.id
      WHERE o.farmer_id = ?
      ORDER BY o.created_at DESC
    `, [farmerId]);

    for (const order of orders) {
      order.items = await db.query(`
        SELECT oi.*, p.title, p.image_url, p.unit
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `, [order.id]);
    }

    return res.json({
      success: true,
      orders
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch farmer orders.', error: err.message });
  }
}

/**
 * Update Order Tracking Status (Farmer or Admin)
 */
async function updateOrderStatus(req, res) {
  try {
    const { id } = req.params;
    const { status, tracking_notes } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;

    const validStatuses = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const order = await db.get('SELECT * FROM orders WHERE id = ?', [id]);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    // Role check
    if (userRole !== 'admin' && order.farmer_id !== userId) {
      return res.status(403).json({ success: false, message: 'Forbidden. You do not manage this order.' });
    }

    await db.execute(`
      UPDATE orders
      SET status = ?,
          tracking_notes = COALESCE(?, tracking_notes),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [status, tracking_notes || null, id]);

    // Send notification to consumer
    const statusMessages = {
      confirmed: 'Farmer confirmed your harvest request and is preparing the crops.',
      packed: 'Your fresh farm produce has been packed in eco-friendly crates.',
      shipped: 'Produce is dispatched from the farm and in-transit to your doorstep.',
      delivered: 'Your order has been delivered! Enjoy fresh farm produce.',
      cancelled: 'Order has been cancelled.'
    };

    if (statusMessages[status]) {
      await db.execute(`
        INSERT INTO notifications (user_id, title, message, type, link)
        VALUES (?, ?, ?, 'order_status', ?)
      `, [
        order.consumer_id,
        `Order Update: ${status.toUpperCase()}`,
        statusMessages[status],
        `/orders/track/${order.order_number}`
      ]);
    }

    const updatedOrder = await db.get('SELECT * FROM orders WHERE id = ?', [id]);

    return res.json({
      success: true,
      message: `Order status updated to ${status}.`,
      order: updatedOrder
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update order status.', error: err.message });
  }
}

/**
 * Get Single Order / Tracking Info by order_number or id
 */
async function getOrderTracking(req, res) {
  try {
    const { identifier } = req.params;

    const order = await db.get(`
      SELECT 
        o.*,
        f.name as farmer_name,
        f.phone as farmer_phone,
        fp.farm_name,
        fp.village,
        fp.district,
        fp.state,
        c.name as consumer_name,
        c.phone as consumer_phone,
        p.transaction_ref,
        p.payment_mode
      FROM orders o
      JOIN users f ON o.farmer_id = f.id
      JOIN users c ON o.consumer_id = c.id
      LEFT JOIN farmer_profiles fp ON f.id = fp.user_id
      LEFT JOIN payments p ON o.id = p.order_id
      WHERE o.order_number = ? OR o.id = ?
    `, [identifier, identifier]);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const items = await db.query(`
      SELECT oi.*, p.title, p.image_url, p.unit, p.expected_price, p.traditional_market_price
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [order.id]);

    // Build timeline progression
    const steps = [
      { key: 'placed', label: 'Order Placed', desc: 'Received directly by farmer' },
      { key: 'confirmed', label: 'Confirmed', desc: 'Harvest planned & confirmed' },
      { key: 'packed', label: 'Packed at Farm', desc: 'Cleaned, graded, & crated' },
      { key: 'shipped', label: 'In Transit', desc: 'Direct express farm logistics' },
      { key: 'delivered', label: 'Delivered', desc: 'Arrived at your doorstep' }
    ];

    const currentIdx = steps.findIndex(s => s.key === order.status);

    return res.json({
      success: true,
      order: {
        ...order,
        items,
        timeline: steps.map((s, idx) => ({
          ...s,
          isCompleted: currentIdx >= idx && order.status !== 'cancelled',
          isCurrent: s.key === order.status,
          date: currentIdx >= idx ? order.updated_at || order.created_at : null
        }))
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch order tracking.', error: err.message });
  }
}

module.exports = {
  createOrder,
  getUserOrders,
  getFarmerOrders,
  updateOrderStatus,
  getOrderTracking
};
