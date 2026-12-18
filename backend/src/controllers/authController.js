const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db/database');

const JWT_SECRET = process.env.JWT_SECRET || 'farmdirect_sih26033_super_secret_jwt_token_2026_xyz';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

/**
 * Register User (Farmer or Consumer)
 */
async function register(req, res) {
  try {
    const {
      name,
      email,
      phone,
      password,
      role = 'consumer',
      language_pref = 'en',
      // Farmer specific details
      farm_name,
      village,
      district,
      state,
      pincode,
      farm_size_acres,
      farming_type,
      organic_cert_number,
      bio
    } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields: name, email, phone, password.' });
    }

    // Check duplicate
    const existing = await db.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const password_hash = bcrypt.hashSync(password, salt);
    const validRole = ['farmer', 'consumer'].includes(role) ? role : 'consumer';

    const userResult = await db.execute(`
      INSERT INTO users (name, email, phone, password_hash, role, language_pref)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [name, email.toLowerCase().trim(), phone, password_hash, validRole, language_pref]);

    const userId = userResult.insertId;

    // If Farmer, create farmer_profile
    if (validRole === 'farmer') {
      await db.execute(`
        INSERT INTO farmer_profiles (
          user_id, farm_name, village, district, state, pincode,
          farm_size_acres, farming_type, organic_cert_number, bio, verification_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified')
      `, [
        userId,
        farm_name || `${name}'s Farm`,
        village || 'Village Central',
        district || 'District Center',
        state || 'State',
        pincode || '400001',
        parseFloat(farm_size_acres) || 5.0,
        farming_type || 'natural',
        organic_cert_number || null,
        bio || `Independent farmer committed to sustainable practices and direct supply.`
      ]);
    }

    const newUser = await db.get('SELECT id, name, email, phone, role, avatar, language_pref FROM users WHERE id = ?', [userId]);
    const token = generateToken(newUser);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: newUser
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ success: false, message: 'Registration failed.', error: err.message });
  }
}

/**
 * Standard Login
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = await db.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    delete user.password_hash;
    const token = generateToken(user);

    // If farmer, fetch profile
    let farmerProfile = null;
    if (user.role === 'farmer') {
      farmerProfile = await db.get('SELECT * FROM farmer_profiles WHERE user_id = ?', [user.id]);
    }

    return res.json({
      success: true,
      message: 'Login successful!',
      token,
      user,
      farmerProfile
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Login failed.', error: err.message });
  }
}

/**
 * Demo Login (Instant switch for Hackathon review)
 */
async function demoLogin(req, res) {
  try {
    const { role } = req.body; // 'farmer' | 'consumer' | 'admin'
    let targetEmail = 'ramesh.patil@farmdirect.in';

    if (role === 'admin') {
      targetEmail = 'admin@farmdirect.gov.in';
    } else if (role === 'consumer') {
      targetEmail = 'priya.sharma@gmail.com';
    } else {
      targetEmail = 'ramesh.patil@farmdirect.in';
    }

    const user = await db.get('SELECT * FROM users WHERE email = ?', [targetEmail]);
    if (!user) {
      return res.status(404).json({ success: false, message: `Demo user for role ${role} not found.` });
    }

    delete user.password_hash;
    const token = generateToken(user);

    let farmerProfile = null;
    if (user.role === 'farmer') {
      farmerProfile = await db.get('SELECT * FROM farmer_profiles WHERE user_id = ?', [user.id]);
    }

    return res.json({
      success: true,
      message: `Switched to Demo ${role.toUpperCase()} account successfully!`,
      token,
      user,
      farmerProfile
    });
  } catch (err) {
    console.error('Demo login error:', err);
    return res.status(500).json({ success: false, message: 'Demo login failed.', error: err.message });
  }
}

/**
 * Get Current Logged In User Profile
 */
async function getProfile(req, res) {
  try {
    const user = req.user;
    let farmerProfile = null;
    if (user.role === 'farmer') {
      farmerProfile = await db.get('SELECT * FROM farmer_profiles WHERE user_id = ?', [user.id]);
    }
    const defaultAddress = await db.get('SELECT * FROM addresses WHERE user_id = ? AND is_default = 1', [user.id]);

    return res.json({
      success: true,
      user,
      farmerProfile,
      defaultAddress
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch profile.', error: err.message });
  }
}

/**
 * Update Profile
 */
async function updateProfile(req, res) {
  try {
    const userId = req.user.id;
    const { name, phone, language_pref, farm_name, village, district, state, pincode, bio } = req.body;

    if (name || phone || language_pref) {
      await db.execute(`
        UPDATE users
        SET name = COALESCE(?, name),
            phone = COALESCE(?, phone),
            language_pref = COALESCE(?, language_pref)
        WHERE id = ?
      `, [name || null, phone || null, language_pref || null, userId]);
    }

    if (req.user.role === 'farmer' && (farm_name || village || district || state || pincode || bio)) {
      await db.execute(`
        UPDATE farmer_profiles
        SET farm_name = COALESCE(?, farm_name),
            village = COALESCE(?, village),
            district = COALESCE(?, district),
            state = COALESCE(?, state),
            pincode = COALESCE(?, pincode),
            bio = COALESCE(?, bio)
        WHERE user_id = ?
      `, [farm_name || null, village || null, district || null, state || null, pincode || null, bio || null, userId]);
    }

    const updatedUser = await db.get('SELECT id, name, email, phone, role, avatar, language_pref FROM users WHERE id = ?', [userId]);
    let farmerProfile = null;
    if (updatedUser.role === 'farmer') {
      farmerProfile = await db.get('SELECT * FROM farmer_profiles WHERE user_id = ?', [userId]);
    }

    return res.json({
      success: true,
      message: 'Profile updated successfully!',
      user: updatedUser,
      farmerProfile
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Update failed.', error: err.message });
  }
}

module.exports = {
  register,
  login,
  demoLogin,
  getProfile,
  updateProfile
};
