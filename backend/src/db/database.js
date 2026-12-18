const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

let dbType = 'sqlite'; // 'mysql' | 'sqlite'
let mysqlPool = null;
let sqliteDb = null;
let initPromise = null;

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'farmdirect';
const DB_PORT = process.env.DB_PORT || 3306;

/**
 * Initialize Database Connection (idempotent across server and seeder)
 */
function initDatabase() {
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    // First attempt MySQL connection
    try {
      const tempConn = await mysql.createConnection({
        host: DB_HOST,
        user: DB_USER,
        password: DB_PASSWORD,
        port: DB_PORT,
        connectTimeout: 2000
      });

      await tempConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
      await tempConn.end();

      mysqlPool = mysql.createPool({
        host: DB_HOST,
        user: DB_USER,
        password: DB_PASSWORD,
        database: DB_NAME,
        port: DB_PORT,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
      });

      // Test connection
      await mysqlPool.query('SELECT 1 as test');
      dbType = 'mysql';
      console.log(`[DB] Successfully connected to MySQL database: ${DB_NAME}`);
      await createMySQLTables();
      return dbType;
    } catch (err) {
      console.warn(`[DB] MySQL connection notice: ${err.message}`);
      console.log('[DB] Falling back to zero-configuration SQLite storage for flawless hackathon portability.');
      return initSQLite();
    }
  })().catch((err) => {
    initPromise = null;
    throw err;
  });

  return initPromise;
}

/**
 * Setup SQLite fallback
 */
function initSQLite() {
  return new Promise((resolve, reject) => {
    const dataDir = path.join(__dirname, '../../data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const dbPath = path.join(dataDir, 'farmdirect.sqlite');
    sqliteDb = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('[DB] SQLite initialization failed:', err);
        return reject(err);
      }
      dbType = 'sqlite';
      console.log(`[DB] SQLite database active at ${dbPath}`);
      createSQLiteTables()
        .then(() => resolve(dbType))
        .catch(reject);
    });
  });
}

/**
 * Create tables in MySQL if not exist
 */
async function createMySQLTables() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  if (fs.existsSync(schemaPath)) {
    const sql = fs.readFileSync(schemaPath, 'utf8');
    const statements = sql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--') && !s.toLowerCase().startsWith('create database') && !s.toLowerCase().startsWith('use '));

    for (const stmt of statements) {
      try {
        await mysqlPool.query(stmt);
      } catch (e) {
        // Table might already exist or slight syntax variance
      }
    }
  }
}

/**
 * Create tables in SQLite
 */
function createSQLiteTables() {
  return new Promise((resolve, reject) => {
    sqliteDb.serialize(() => {
      // 1. users
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          phone TEXT NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'consumer',
          avatar TEXT DEFAULT NULL,
          language_pref TEXT DEFAULT 'en',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 2. farmer_profiles
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS farmer_profiles (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          farm_name TEXT NOT NULL,
          village TEXT NOT NULL,
          district TEXT NOT NULL,
          state TEXT NOT NULL,
          pincode TEXT NOT NULL,
          farm_size_acres REAL DEFAULT 0.0,
          farming_type TEXT DEFAULT 'natural',
          organic_cert_number TEXT DEFAULT NULL,
          bio TEXT,
          latitude REAL DEFAULT 19.9975,
          longitude REAL DEFAULT 73.7898,
          verification_status TEXT DEFAULT 'verified',
          trust_score REAL DEFAULT 4.8,
          bank_account_holder TEXT DEFAULT NULL,
          bank_account_number TEXT DEFAULT NULL,
          bank_ifsc TEXT DEFAULT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // 3. products
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          farmer_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          category TEXT NOT NULL,
          description TEXT,
          image_url TEXT NOT NULL,
          available_quantity REAL NOT NULL DEFAULT 0.0,
          unit TEXT NOT NULL DEFAULT 'kg',
          harvest_date TEXT,
          expected_price REAL NOT NULL,
          traditional_market_price REAL NOT NULL,
          is_organic INTEGER DEFAULT 0,
          organic_cert_doc TEXT DEFAULT NULL,
          bulk_discount_pct REAL DEFAULT 0.0,
          bulk_min_quantity REAL DEFAULT 0.0,
          shelf_life_days INTEGER DEFAULT 7,
          status TEXT DEFAULT 'active',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // 4. orders
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_number TEXT NOT NULL UNIQUE,
          consumer_id INTEGER NOT NULL,
          farmer_id INTEGER NOT NULL,
          total_amount REAL NOT NULL,
          platform_fee REAL DEFAULT 0.0,
          delivery_fee REAL DEFAULT 40.0,
          delivery_type TEXT DEFAULT 'delivery',
          status TEXT DEFAULT 'placed',
          shipping_name TEXT,
          shipping_phone TEXT,
          shipping_address TEXT,
          shipping_pincode TEXT,
          payment_status TEXT DEFAULT 'paid',
          payment_method TEXT DEFAULT 'upi',
          estimated_delivery_date TEXT,
          tracking_notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (consumer_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // 5. order_items
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL,
          product_id INTEGER NOT NULL,
          quantity REAL NOT NULL,
          unit_price REAL NOT NULL,
          total_price REAL NOT NULL,
          FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
          FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
        )
      `);

      // 6. payments
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS payments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL,
          transaction_ref TEXT NOT NULL UNIQUE,
          amount REAL NOT NULL,
          payment_gateway TEXT DEFAULT 'FarmDirect-PayMock',
          status TEXT DEFAULT 'success',
          payment_mode TEXT DEFAULT 'UPI-Instant',
          paid_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
        )
      `);

      // 7. reviews
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS reviews (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER NOT NULL,
          order_id INTEGER DEFAULT NULL,
          consumer_id INTEGER NOT NULL,
          farmer_id INTEGER NOT NULL,
          rating INTEGER NOT NULL,
          comment TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
          FOREIGN KEY (consumer_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // 8. addresses
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS addresses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          label TEXT DEFAULT 'Home',
          recipient_name TEXT,
          phone TEXT,
          address_line1 TEXT NOT NULL,
          address_line2 TEXT,
          village_locality TEXT,
          city TEXT NOT NULL,
          state TEXT NOT NULL,
          pincode TEXT NOT NULL,
          is_default INTEGER DEFAULT 0,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // 9. price_references
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS price_references (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          crop_name TEXT NOT NULL,
          category TEXT NOT NULL,
          mandi_name TEXT NOT NULL,
          state TEXT NOT NULL,
          district TEXT NOT NULL,
          modal_price_per_kg REAL NOT NULL,
          min_price_per_kg REAL NOT NULL,
          max_price_per_kg REAL NOT NULL,
          retail_estimate_per_kg REAL NOT NULL,
          season TEXT DEFAULT 'Kharif',
          arrival_date TEXT DEFAULT (DATE('now'))
        )
      `);

      // 10. group_pools
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS group_pools (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER NOT NULL,
          organizer_id INTEGER NOT NULL,
          locality TEXT NOT NULL,
          pincode TEXT NOT NULL,
          target_quantity REAL NOT NULL,
          current_quantity REAL DEFAULT 0.0,
          discount_pct REAL DEFAULT 15.0,
          status TEXT DEFAULT 'open',
          expires_at DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
          FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // 11. complaints
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS complaints (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          order_id INTEGER DEFAULT NULL,
          subject TEXT NOT NULL,
          description TEXT NOT NULL,
          category TEXT DEFAULT 'other',
          status TEXT DEFAULT 'open',
          admin_notes TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          resolved_at DATETIME NULL,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);

      // 12. notifications
      sqliteDb.run(`
        CREATE TABLE IF NOT EXISTS notifications (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          type TEXT DEFAULT 'info',
          is_read INTEGER DEFAULT 0,
          link TEXT DEFAULT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  });
}

/**
 * Unified Query Function
 */
async function query(sql, params = []) {
  if (dbType === 'mysql') {
    const [rows] = await mysqlPool.execute(sql, params);
    return rows;
  } else {
    return new Promise((resolve, reject) => {
      sqliteDb.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      });
    });
  }
}

/**
 * Unified Single Row Query
 */
async function get(sql, params = []) {
  if (dbType === 'mysql') {
    const [rows] = await mysqlPool.execute(sql, params);
    return rows[0] || null;
  } else {
    return new Promise((resolve, reject) => {
      sqliteDb.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row || null);
      });
    });
  }
}

/**
 * Unified Insert / Update / Delete
 */
async function execute(sql, params = []) {
  if (dbType === 'mysql') {
    const [result] = await mysqlPool.execute(sql, params);
    return {
      insertId: result.insertId,
      affectedRows: result.affectedRows
    };
  } else {
    return new Promise((resolve, reject) => {
      sqliteDb.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve({
          insertId: this.lastID,
          affectedRows: this.changes
        });
      });
    });
  }
}

function getDbType() {
  return dbType;
}

module.exports = {
  initDatabase,
  query,
  get,
  execute,
  getDbType
};
