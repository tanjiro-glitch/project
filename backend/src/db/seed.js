const bcrypt = require('bcryptjs');
const db = require('./database');

async function seed() {
  console.log('[SEED] Starting database initialization and seeding...');
  await db.initDatabase();

  // Check if users already exist
  const existingUsers = await db.query('SELECT COUNT(*) as count FROM users');
  const count = existingUsers[0]?.count || 0;
  if (count > 0) {
    console.log(`[SEED] Database already has ${count} users. Skipping seeding.`);
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  const adminHash = bcrypt.hashSync('Admin@123', salt);
  const farmerHash = bcrypt.hashSync('Farmer@123', salt);
  const consumerHash = bcrypt.hashSync('Consumer@123', salt);

  console.log('[SEED] Inserting users...');
  // 1. Users
  const u1 = await db.execute(`
    INSERT INTO users (name, email, phone, password_hash, role, avatar, language_pref)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, ['Rajesh Sharma (Admin)', 'admin@farmdirect.gov.in', '+91 9820011223', adminHash, 'admin', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', 'en']);

  const u2 = await db.execute(`
    INSERT INTO users (name, email, phone, password_hash, role, avatar, language_pref)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, ['Ramesh Patil', 'ramesh.patil@farmdirect.in', '+91 9422233445', farmerHash, 'farmer', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'en']);

  const u3 = await db.execute(`
    INSERT INTO users (name, email, phone, password_hash, role, avatar, language_pref)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, ['Sardar Gurpreet Singh', 'gurpreet.singh@farmdirect.in', '+91 9814055667', farmerHash, 'farmer', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'hi']);

  const u4 = await db.execute(`
    INSERT INTO users (name, email, phone, password_hash, role, avatar, language_pref)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, ['Anita Devi', 'anita.devi@farmdirect.in', '+91 9756188990', farmerHash, 'farmer', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', 'hi']);

  const u5 = await db.execute(`
    INSERT INTO users (name, email, phone, password_hash, role, avatar, language_pref)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, ['Vijay Kumar Gowda', 'vijay.kumar@farmdirect.in', '+91 9845012345', farmerHash, 'farmer', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150', 'en']);

  const u6 = await db.execute(`
    INSERT INTO users (name, email, phone, password_hash, role, avatar, language_pref)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, ['Priya Sharma', 'priya.sharma@gmail.com', '+91 9820098765', consumerHash, 'consumer', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', 'en']);

  const u7 = await db.execute(`
    INSERT INTO users (name, email, phone, password_hash, role, avatar, language_pref)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, ['Vikram Malhotra (Spice Route Kitchens)', 'bulk.spiceroute@gmail.com', '+91 9811099887', consumerHash, 'consumer', 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150', 'en']);

  console.log('[SEED] Inserting farmer profiles...');
  // 2. Farmer Profiles
  await db.execute(`
    INSERT INTO farmer_profiles (user_id, farm_name, village, district, state, pincode, farm_size_acres, farming_type, organic_cert_number, bio, latitude, longitude, verification_status, trust_score, bank_account_holder, bank_account_number, bank_ifsc)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u2.insertId,
    'Sahyadri Agro Farms',
    'Lasalgaon',
    'Nashik',
    'Maharashtra',
    '422306',
    12.5,
    'natural',
    'MAH-NPOP-2023-8910',
    '3rd generation progressive onion, tomato and grape farmer. Practicing drip irrigation and IPM to produce residue-free harvest.',
    20.1472,
    74.2263,
    'verified',
    4.9,
    'Ramesh Vithal Patil',
    '30492817492',
    'SBIN0001429'
  ]);

  await db.execute(`
    INSERT INTO farmer_profiles (user_id, farm_name, village, district, state, pincode, farm_size_acres, farming_type, organic_cert_number, bio, latitude, longitude, verification_status, trust_score, bank_account_holder, bank_account_number, bank_ifsc)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u3.insertId,
    'Golden Wheat & Grain Organics',
    'Samrala',
    'Ludhiana',
    'Punjab',
    '141114',
    25.0,
    'organic',
    'PUN-JAIVIK-4421',
    'NPOP Certified organic farmer producing premium quality Sharbati wheat, Basmati rice, and cold-pressed mustard oil with solar-powered milling.',
    30.8358,
    76.1914,
    'verified',
    4.8,
    'Gurpreet Singh',
    '60291823741',
    'PUNB0182900'
  ]);

  await db.execute(`
    INSERT INTO farmer_profiles (user_id, farm_name, village, district, state, pincode, farm_size_acres, farming_type, organic_cert_number, bio, latitude, longitude, verification_status, trust_score, bank_account_holder, bank_account_number, bank_ifsc)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u4.insertId,
    'Pahar Fresh Self-Help Cooperative',
    'Haldwani',
    'Nainital',
    'Uttarakhand',
    '263139',
    8.0,
    'organic',
    'UK-ORG-7781',
    'Women-led hill farming collective providing pure Himalayan mountain garlic, high-altitude rajma, and raw wild honey.',
    29.2183,
    79.5130,
    'verified',
    4.95,
    'Anita Devi SHG',
    '48291028471',
    'UBIN0549281'
  ]);

  await db.execute(`
    INSERT INTO farmer_profiles (user_id, farm_name, village, district, state, pincode, farm_size_acres, farming_type, organic_cert_number, bio, latitude, longitude, verification_status, trust_score, bank_account_holder, bank_account_number, bank_ifsc)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u5.insertId,
    'Kaveri Green Acres',
    'Devanahalli',
    'Bengaluru Rural',
    'Karnataka',
    '562110',
    15.0,
    'natural',
    'KAR-RESIDUE-901',
    'Specialist in naturally grown bell peppers, sweet corn, baby potatoes and fresh coriander with direct-to-consumer express supply.',
    13.2483,
    77.7126,
    'verified',
    4.7,
    'Vijay Kumar Gowda',
    '20391827491',
    'CNRB0002819'
  ]);

  console.log('[SEED] Inserting products...');
  // 3. Products
  const p1 = await db.execute(`
    INSERT INTO products (farmer_id, title, category, description, image_url, available_quantity, unit, harvest_date, expected_price, traditional_market_price, is_organic, bulk_discount_pct, bulk_min_quantity, shelf_life_days, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u2.insertId,
    'Nashik Grade-A Red Onions (Fresh Harvest)',
    'vegetables',
    'Sun-cured, firm, pungent red onions harvested directly from Lasalgaon, Nashik. Unprocessed, zero chemical sprout inhibitors. High shelf life up to 60 days in ventilated dry storage.',
    'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=600',
    3500.0,
    'kg',
    '2026-10-18',
    26.0,
    42.0,
    0,
    12.0,
    100.0,
    60,
    'active'
  ]);

  const p2 = await db.execute(`
    INSERT INTO products (farmer_id, title, category, description, image_url, available_quantity, unit, harvest_date, expected_price, traditional_market_price, is_organic, bulk_discount_pct, bulk_min_quantity, shelf_life_days, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u2.insertId,
    'Fresh Vine-Ripened Desi Tomatoes',
    'vegetables',
    'Juicy, naturally ripened farm tomatoes picked at peak maturity. Great tanginess, ideal for Indian gravies, rasam, and fresh salads. Harvested at sunrise.',
    'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600',
    1200.0,
    'kg',
    '2026-10-21',
    22.0,
    38.0,
    0,
    15.0,
    50.0,
    10,
    'active'
  ]);

  const p3 = await db.execute(`
    INSERT INTO products (farmer_id, title, category, description, image_url, available_quantity, unit, harvest_date, expected_price, traditional_market_price, is_organic, bulk_discount_pct, bulk_min_quantity, shelf_life_days, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u3.insertId,
    'Certified Organic MP Sharbati Wheat (Unpolished)',
    'grains',
    'Golden-grain Sharbati wheat, hand-cleaned and stone-milled option. High in natural dietary fiber and sweet aroma. Grown without synthetic pesticides or urea.',
    'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600',
    5000.0,
    'kg',
    '2026-10-10',
    34.0,
    55.0,
    1,
    10.0,
    100.0,
    365,
    'active'
  ]);

  const p4 = await db.execute(`
    INSERT INTO products (farmer_id, title, category, description, image_url, available_quantity, unit, harvest_date, expected_price, traditional_market_price, is_organic, bulk_discount_pct, bulk_min_quantity, shelf_life_days, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u3.insertId,
    'Cold-Pressed Kachi Ghani Mustard Oil',
    'spices',
    'Traditional wood-pressed (Kolhu) mustard oil extracted below 40°C. Retains natural pungent allyl isothiocyanate, omega-3, and natural antioxidants. Zero adulteration.',
    'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600',
    800.0,
    'kg',
    '2026-10-15',
    165.0,
    235.0,
    1,
    8.0,
    20.0,
    180,
    'active'
  ]);

  const p5 = await db.execute(`
    INSERT INTO products (farmer_id, title, category, description, image_url, available_quantity, unit, harvest_date, expected_price, traditional_market_price, is_organic, bulk_discount_pct, bulk_min_quantity, shelf_life_days, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u4.insertId,
    'Himalayan Red Kidney Beans (Chakrata Rajma)',
    'pulses',
    'Authentic high-altitude mountain Rajma from Uttarakhand. Buttery texture, cooks quickly, deeply aromatic and rich in mineral iron and plant protein.',
    'https://images.unsplash.com/photo-1551462147-37885acc36f1?w=600',
    950.0,
    'kg',
    '2026-10-05',
    145.0,
    240.0,
    1,
    10.0,
    25.0,
    365,
    'active'
  ]);

  const p6 = await db.execute(`
    INSERT INTO products (farmer_id, title, category, description, image_url, available_quantity, unit, harvest_date, expected_price, traditional_market_price, is_organic, bulk_discount_pct, bulk_min_quantity, shelf_life_days, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u4.insertId,
    'Organic Hill Single-Clove Garlic (Ek Pothi Lahsun)',
    'spices',
    'Potent Himalayan medicinal single-clove garlic grown in pristine mountain soil. Known for cardiovascular and immunity benefits.',
    'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600',
    300.0,
    'kg',
    '2026-10-12',
    280.0,
    460.0,
    1,
    15.0,
    10.0,
    90,
    'active'
  ]);

  const p7 = await db.execute(`
    INSERT INTO products (farmer_id, title, category, description, image_url, available_quantity, unit, harvest_date, expected_price, traditional_market_price, is_organic, bulk_discount_pct, bulk_min_quantity, shelf_life_days, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u5.insertId,
    'Crisp Green Capsicum (Bell Pepper)',
    'vegetables',
    'Farm-fresh glossy green bell peppers grown with precision drip irrigation. Thick flesh, crunchy, and packed with vitamin C.',
    'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600',
    750.0,
    'kg',
    '2026-10-21',
    42.0,
    75.0,
    0,
    14.0,
    40.0,
    12,
    'active'
  ]);

  const p8 = await db.execute(`
    INSERT INTO products (farmer_id, title, category, description, image_url, available_quantity, unit, harvest_date, expected_price, traditional_market_price, is_organic, bulk_discount_pct, bulk_min_quantity, shelf_life_days, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u5.insertId,
    'Sweet Golden Corn Cobs (Direct Pluck)',
    'vegetables',
    'Super sweet tender corn cobs harvested the morning of dispatch. Juicy kernels, high brix sugar level, natural sweetness.',
    'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600',
    1800.0,
    'kg',
    '2026-10-20',
    28.0,
    50.0,
    0,
    18.0,
    50.0,
    8,
    'active'
  ]);

  console.log('[SEED] Inserting Mandi reference prices...');
  // 4. Price References (Mandi Intelligence)
  const mandiData = [
    ['Red Onion', 'vegetables', 'Lasalgaon APMC', 'Maharashtra', 'Nashik', 18.0, 12.0, 24.0, 42.0, 'Kharif'],
    ['Tomato Desi', 'vegetables', 'Pimpalgaon APMC', 'Maharashtra', 'Nashik', 14.0, 10.0, 19.0, 38.0, 'Rabi'],
    ['Sharbati Wheat', 'grains', 'Khanna Mandi', 'Punjab', 'Ludhiana', 25.5, 23.0, 29.0, 55.0, 'Rabi'],
    ['Mustard Seed / Oil', 'spices', 'Alwar APMC', 'Rajasthan', 'Alwar', 110.0, 95.0, 125.0, 235.0, 'Rabi'],
    ['Rajma (Hill)', 'pulses', 'Haldwani Mandi', 'Uttarakhand', 'Nainital', 95.0, 85.0, 115.0, 240.0, 'Kharif'],
    ['Green Capsicum', 'vegetables', 'Yeshwanthpur APMC', 'Karnataka', 'Bengaluru', 28.0, 22.0, 36.0, 75.0, 'Year-Round'],
    ['Potato (Jyoti)', 'vegetables', 'Agra Mandi', 'Uttar Pradesh', 'Agra', 12.0, 9.0, 16.0, 30.0, 'Rabi'],
    ['Alphonso Mango', 'fruits', 'Ratnagiri APMC', 'Maharashtra', 'Ratnagiri', 120.0, 90.0, 160.0, 280.0, 'Zaid'],
    ['Shimla Apple', 'fruits', 'Solan Mandi', 'Himachal Pradesh', 'Solan', 65.0, 50.0, 85.0, 160.0, 'Kharif'],
    ['Basmati Rice (1121)', 'grains', 'Karnal Mandi', 'Haryana', 'Karnal', 42.0, 38.0, 48.0, 95.0, 'Kharif']
  ];

  for (const m of mandiData) {
    await db.execute(`
      INSERT INTO price_references (crop_name, category, mandi_name, state, district, modal_price_per_kg, min_price_per_kg, max_price_per_kg, retail_estimate_per_kg, season)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, m);
  }

  console.log('[SEED] Inserting sample addresses...');
  // 5. Addresses
  await db.execute(`
    INSERT INTO addresses (user_id, label, recipient_name, phone, address_line1, address_line2, village_locality, city, state, pincode, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u6.insertId,
    'Home',
    'Priya Sharma',
    '+91 9820098765',
    'Flat 402, Green Meadows Apartment',
    'Pali Hill, Near Joggers Park',
    'Bandra West',
    'Mumbai',
    'Maharashtra',
    '400050',
    1
  ]);

  await db.execute(`
    INSERT INTO addresses (user_id, label, recipient_name, phone, address_line1, address_line2, village_locality, city, state, pincode, is_default)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u7.insertId,
    'Commercial Kitchen',
    'Vikram Malhotra (Executive Chef)',
    '+91 9811099887',
    'Spice Route Central Commissary, Unit 12B',
    'Okhla Industrial Area Phase 3',
    'Okhla',
    'New Delhi',
    'Delhi',
    '110020',
    1
  ]);

  console.log('[SEED] Inserting sample orders & tracking...');
  // 6. Orders
  // Order 1: Delivered
  const o1 = await db.execute(`
    INSERT INTO orders (order_number, consumer_id, farmer_id, total_amount, platform_fee, delivery_fee, delivery_type, status, shipping_name, shipping_phone, shipping_address, shipping_pincode, payment_status, payment_method, estimated_delivery_date, tracking_notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'ORD-2026-8901',
    u6.insertId,
    u2.insertId,
    300.0,
    0.0,
    40.0,
    'delivery',
    'delivered',
    'Priya Sharma',
    '+91 9820098765',
    'Flat 402, Green Meadows Apartment, Bandra West, Mumbai, MH - 400050',
    '400050',
    'paid',
    'upi',
    '2026-10-19',
    'Delivered safely by farm logistics partner. Temperature controlled crate.'
  ]);

  await db.execute(`
    INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
    VALUES (?, ?, ?, ?, ?)
  `, [o1.insertId, p1.insertId, 10.0, 26.0, 260.0]);

  await db.execute(`
    INSERT INTO payments (order_id, transaction_ref, amount, payment_gateway, status, payment_mode)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [o1.insertId, 'PAY-UPI-8928172930', 300.0, 'FarmDirect-PayMock', 'success', 'UPI - GPay']);

  await db.execute(`
    INSERT INTO reviews (product_id, order_id, consumer_id, farmer_id, rating, comment)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [
    p1.insertId,
    o1.insertId,
    u6.insertId,
    u2.insertId,
    5,
    'Incredible freshness! Onions are tight, dry, and super sweet. Never buying from regular supermarkets again. Ramesh ji delivered right to Bandra in 2 days!'
  ]);

  // Order 2: Shipped / In Transit
  const o2 = await db.execute(`
    INSERT INTO orders (order_number, consumer_id, farmer_id, total_amount, platform_fee, delivery_fee, delivery_type, status, shipping_name, shipping_phone, shipping_address, shipping_pincode, payment_status, payment_method, estimated_delivery_date, tracking_notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'ORD-2026-9042',
    u6.insertId,
    u4.insertId,
    475.0,
    0.0,
    40.0,
    'delivery',
    'shipped',
    'Priya Sharma',
    '+91 9820098765',
    'Flat 402, Green Meadows Apartment, Bandra West, Mumbai, MH - 400050',
    '400050',
    'paid',
    'upi',
    '2026-10-24',
    'Dispatched from Haldwani mountain hub via speed farm courier. Tracking AWB: FD-IN-99214.'
  ]);

  await db.execute(`
    INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
    VALUES (?, ?, ?, ?, ?)
  `, [o2.insertId, p5.insertId, 3.0, 145.0, 435.0]);

  // Order 3: Bulk Order Confirmed
  const o3 = await db.execute(`
    INSERT INTO orders (order_number, consumer_id, farmer_id, total_amount, platform_fee, delivery_fee, delivery_type, status, shipping_name, shipping_phone, shipping_address, shipping_pincode, payment_status, payment_method, estimated_delivery_date, tracking_notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'ORD-2026-9118',
    u7.insertId,
    u3.insertId,
    6800.0,
    0.0,
    0.0,
    'delivery',
    'confirmed',
    'Vikram Malhotra (Spice Route Kitchens)',
    '+91 9811099887',
    'Spice Route Central Commissary, Unit 12B, Okhla Phase 3, New Delhi - 110020',
    '110020',
    'paid',
    'card',
    '2026-10-26',
    'Bulk wholesale order confirmed. 200kg Sharbati wheat packed in gunny bags.'
  ]);

  await db.execute(`
    INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price)
    VALUES (?, ?, ?, ?, ?)
  `, [o3.insertId, p3.insertId, 200.0, 34.0, 6800.0]);

  console.log('[SEED] Inserting group buying pool...');
  // 7. Group Pools
  await db.execute(`
    INSERT INTO group_pools (product_id, organizer_id, locality, pincode, target_quantity, current_quantity, discount_pct, status, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    p1.insertId,
    u6.insertId,
    'Bandra & Khar West Societies Pool',
    '400050',
    200.0,
    140.0,
    15.0,
    'open',
    '2026-10-25 18:00:00'
  ]);

  console.log('[SEED] Inserting complaints & disputes...');
  // 8. Complaints
  await db.execute(`
    INSERT INTO complaints (user_id, order_id, subject, description, category, status, admin_notes, resolved_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    u6.insertId,
    o1.insertId,
    'Minor package scuff during transit',
    'The outer cardboard carton had a small tear upon receipt, but produce inside was intact and undamaged.',
    'delivery',
    'resolved',
    'Spoke with customer and logistics vendor. Enhanced secondary tape lining applied.',
    '2026-10-20 14:00:00'
  ]);

  console.log('[SEED] Seeding completed successfully!');
}

if (require.main === module) {
  seed().then(() => {
    console.log('[SEED] Done.');
    process.exit(0);
  }).catch(err => {
    console.error('[SEED] Error:', err);
    process.exit(1);
  });
}

module.exports = seed;
