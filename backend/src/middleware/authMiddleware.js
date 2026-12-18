const jwt = require('jsonwebtoken');
const db = require('../db/database');

const JWT_SECRET = process.env.JWT_SECRET || 'farmdirect_sih26033_super_secret_jwt_token_2026_xyz';

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await db.get(
      'SELECT id, name, email, phone, role, avatar, language_pref FROM users WHERE id = ?',
      [decoded.id]
    );

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid token: User no longer exists.' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session. Please login again.', error: err.message });
  }
}

// Optional Auth (for public routes that can personalize if logged in)
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await db.get(
        'SELECT id, name, email, phone, role, avatar, language_pref FROM users WHERE id = ?',
        [decoded.id]
      );
      if (user) req.user = user;
    }
  } catch (e) {
    // Ignore error for optional
  }
  next();
}

module.exports = {
  authMiddleware,
  optionalAuth
};
