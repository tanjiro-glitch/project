const db = require('../db/database');

/**
 * Add a Review for a Product/Farmer
 */
async function addReview(req, res) {
  try {
    const consumerId = req.user.id;
    const { product_id, order_id, rating, comment } = req.body;

    if (!product_id || !rating) {
      return res.status(400).json({ success: false, message: 'Product ID and Rating (1-5) are required.' });
    }

    const prod = await db.get('SELECT farmer_id FROM products WHERE id = ?', [product_id]);
    if (!prod) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const numRating = Math.max(1, Math.min(5, parseInt(rating, 10) || 5));

    const result = await db.execute(`
      INSERT INTO reviews (product_id, order_id, consumer_id, farmer_id, rating, comment)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      product_id,
      order_id || null,
      consumerId,
      prod.farmer_id,
      numRating,
      comment || 'Fresh, high quality produce direct from the farm.'
    ]);

    // Recalculate farmer trust score
    const avgScore = await db.get(`
      SELECT AVG(rating) as avg_rating FROM reviews WHERE farmer_id = ?
    `, [prod.farmer_id]);

    if (avgScore && avgScore.avg_rating) {
      await db.execute(`
        UPDATE farmer_profiles
        SET trust_score = ?
        WHERE user_id = ?
      `, [Number(parseFloat(avgScore.avg_rating).toFixed(2)), prod.farmer_id]);
    }

    return res.status(201).json({
      success: true,
      message: 'Thank you for your rating and review!',
      reviewId: result.insertId
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to submit review.', error: err.message });
  }
}

/**
 * Submit Complaint / Grievance
 */
async function submitComplaint(req, res) {
  try {
    const userId = req.user.id;
    const { order_id, subject, description, category = 'quality' } = req.body;

    if (!subject || !description) {
      return res.status(400).json({ success: false, message: 'Subject and description are required.' });
    }

    const result = await db.execute(`
      INSERT INTO complaints (user_id, order_id, subject, description, category, status)
      VALUES (?, ?, ?, ?, ?, 'open')
    `, [userId, order_id || null, subject, description, category]);

    return res.status(201).json({
      success: true,
      message: 'Your ticket has been logged with FarmDirect Admin team. We resolve all farmer & consumer issues within 24 hours.',
      complaintId: result.insertId
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to submit complaint.', error: err.message });
  }
}

module.exports = {
  addReview,
  submitComplaint
};
