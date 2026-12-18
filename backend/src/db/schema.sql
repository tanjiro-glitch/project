-- ========================================================
-- FarmDirect Database Schema (MySQL 8.0 Compatible)
-- SIH26033: Elimination of Intermediaries in Agriculture
-- ========================================================

CREATE DATABASE IF NOT EXISTS farmdirect;
USE farmdirect;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('farmer', 'consumer', 'admin') NOT NULL DEFAULT 'consumer',
  avatar VARCHAR(255) DEFAULT NULL,
  language_pref VARCHAR(10) DEFAULT 'en',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Farmer Profiles Table
CREATE TABLE IF NOT EXISTS farmer_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  farm_name VARCHAR(200) NOT NULL,
  village VARCHAR(150) NOT NULL,
  district VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  farm_size_acres DECIMAL(6, 2) DEFAULT 0.0,
  farming_type ENUM('organic', 'natural', 'conventional') DEFAULT 'natural',
  organic_cert_number VARCHAR(100) DEFAULT NULL,
  bio TEXT,
  latitude DECIMAL(10, 6) DEFAULT 19.9975,
  longitude DECIMAL(10, 6) DEFAULT 73.7898,
  verification_status ENUM('pending', 'verified', 'rejected') DEFAULT 'verified',
  trust_score DECIMAL(3, 2) DEFAULT 4.8,
  bank_account_holder VARCHAR(150) DEFAULT NULL,
  bank_account_number VARCHAR(50) DEFAULT NULL,
  bank_ifsc VARCHAR(20) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Products Table
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  farmer_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  category ENUM('vegetables', 'fruits', 'grains', 'pulses', 'spices', 'dairy', 'organic') NOT NULL,
  description TEXT,
  image_url VARCHAR(500) NOT NULL,
  available_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0.0,
  unit ENUM('kg', 'quintal', 'tonne', 'dozen', 'box', 'crate') NOT NULL DEFAULT 'kg',
  harvest_date DATE,
  expected_price DECIMAL(10, 2) NOT NULL,
  traditional_market_price DECIMAL(10, 2) NOT NULL,
  is_organic BOOLEAN DEFAULT FALSE,
  organic_cert_doc VARCHAR(255) DEFAULT NULL,
  bulk_discount_pct DECIMAL(5, 2) DEFAULT 0.0,
  bulk_min_quantity DECIMAL(10, 2) DEFAULT 0.0,
  shelf_life_days INT DEFAULT 7,
  status ENUM('active', 'sold_out', 'hidden') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  consumer_id INT NOT NULL,
  farmer_id INT NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  platform_fee DECIMAL(10, 2) DEFAULT 0.0,
  delivery_fee DECIMAL(10, 2) DEFAULT 40.0,
  delivery_type ENUM('delivery', 'pickup', 'group_pool') DEFAULT 'delivery',
  status ENUM('placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled') DEFAULT 'placed',
  shipping_name VARCHAR(150),
  shipping_phone VARCHAR(20),
  shipping_address TEXT,
  shipping_pincode VARCHAR(10),
  payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'paid',
  payment_method ENUM('upi', 'card', 'cod') DEFAULT 'upi',
  estimated_delivery_date DATE,
  tracking_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (consumer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- 6. Payments Table
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  transaction_ref VARCHAR(100) NOT NULL UNIQUE,
  amount DECIMAL(10, 2) NOT NULL,
  payment_gateway VARCHAR(50) DEFAULT 'FarmDirect-PayMock',
  status ENUM('success', 'pending', 'failed') DEFAULT 'success',
  payment_mode VARCHAR(50) DEFAULT 'UPI-Instant',
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- 7. Reviews Table
CREATE TABLE IF NOT EXISTS reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  order_id INT DEFAULT NULL,
  consumer_id INT NOT NULL,
  farmer_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (consumer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (farmer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 8. Addresses Table
CREATE TABLE IF NOT EXISTS addresses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  label VARCHAR(50) DEFAULT 'Home',
  recipient_name VARCHAR(150),
  phone VARCHAR(20),
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  village_locality VARCHAR(150),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 9. Price References (Mandi Intelligence) Table
CREATE TABLE IF NOT EXISTS price_references (
  id INT AUTO_INCREMENT PRIMARY KEY,
  crop_name VARCHAR(150) NOT NULL,
  category VARCHAR(50) NOT NULL,
  mandi_name VARCHAR(150) NOT NULL,
  state VARCHAR(100) NOT NULL,
  district VARCHAR(100) NOT NULL,
  modal_price_per_kg DECIMAL(8, 2) NOT NULL,
  min_price_per_kg DECIMAL(8, 2) NOT NULL,
  max_price_per_kg DECIMAL(8, 2) NOT NULL,
  retail_estimate_per_kg DECIMAL(8, 2) NOT NULL,
  season VARCHAR(50) DEFAULT 'Kharif',
  arrival_date DATE DEFAULT (CURRENT_DATE)
);

-- 10. Group Buying Pools Table
CREATE TABLE IF NOT EXISTS group_pools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  organizer_id INT NOT NULL,
  locality VARCHAR(150) NOT NULL,
  pincode VARCHAR(10) NOT NULL,
  target_quantity DECIMAL(10, 2) NOT NULL,
  current_quantity DECIMAL(10, 2) DEFAULT 0.0,
  discount_pct DECIMAL(5, 2) DEFAULT 15.0,
  status ENUM('open', 'fulfilled', 'closed') DEFAULT 'open',
  expires_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL 3 DAY),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 11. Complaints & Support Table
CREATE TABLE IF NOT EXISTS complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  order_id INT DEFAULT NULL,
  subject VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category ENUM('quality', 'delivery', 'payment', 'fraud', 'other') DEFAULT 'other',
  status ENUM('open', 'under_review', 'resolved') DEFAULT 'open',
  admin_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 12. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  link VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
