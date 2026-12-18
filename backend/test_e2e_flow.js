// End-to-end verification script for FarmDirect workflow
async function runE2ETest() {
  console.log('--- STARTING SIH26033 END-TO-END FLOW VERIFICATION ---');

  // 1. Farmer Login
  console.log('\n[STEP 1] Farmer Login...');
  const farmerLoginRes = await (await fetch('http://localhost:5000/api/auth/demo-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'farmer' })
  })).json();
  console.log('Farmer Logged in:', farmerLoginRes.user.name, '| Role:', farmerLoginRes.user.role);
  const farmerToken = farmerLoginRes.token;

  // 2. Farmer Creates New Crop Listing
  console.log('\n[STEP 2] Farmer Listing New Crop...');
  const newCropRes = await (await fetch('http://localhost:5000/api/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${farmerToken}`
    },
    body: JSON.stringify({
      title: 'Solapur Export-Grade Bhagwa Pomegranates',
      category: 'fruits',
      description: 'Deep red, soft seeds, ultra-sweet pomegranates directly plucked from orchards.',
      image_url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600',
      available_quantity: 400,
      unit: 'kg',
      expected_price: 95.0,
      traditional_market_price: 160.0,
      is_organic: true,
      bulk_discount_pct: 12.0,
      bulk_min_quantity: 30.0,
      shelf_life_days: 20
    })
  })).json();
  console.log('Crop Created successfully! ID:', newCropRes.product.id, '| Title:', newCropRes.product.title);
  const productId = newCropRes.product.id;

  // 3. Consumer Login
  console.log('\n[STEP 3] Consumer Login...');
  const consumerLoginRes = await (await fetch('http://localhost:5000/api/auth/demo-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'consumer' })
  })).json();
  console.log('Consumer Logged in:', consumerLoginRes.user.name);
  const consumerToken = consumerLoginRes.token;

  // 4. Consumer Places Order
  console.log('\n[STEP 4] Consumer Placing Direct Farm Order...');
  const orderRes = await (await fetch('http://localhost:5000/api/orders', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${consumerToken}`
    },
    body: JSON.stringify({
      items: [{ product_id: productId, quantity: 10 }],
      shipping_name: 'Priya Sharma',
      shipping_phone: '+91 9820098765',
      shipping_address: 'Flat 402, Green Meadows Apartment, Bandra West, Mumbai',
      shipping_pincode: '400050',
      delivery_type: 'delivery',
      payment_method: 'upi'
    })
  })).json();
  console.log('Order Placed:', orderRes.primaryOrder.order_number, '| Amount: ₹', orderRes.primaryOrder.total_amount);
  const orderNumber = orderRes.primaryOrder.order_number;
  const orderId = orderRes.primaryOrder.id;

  // 5. Farmer Updates Order Status to Confirmed -> Packed -> Dispatched
  console.log('\n[STEP 5] Farmer Updating Order Workflow...');
  const updateRes = await (await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${farmerToken}`
    },
    body: JSON.stringify({
      status: 'shipped',
      tracking_notes: '10kg Pomegranates sorted, packed in corrugated ventilated carton, dispatched with direct farm express.'
    })
  })).json();
  console.log('Order Status Advanced to:', updateRes.order.status);

  // 6. Consumer Views Order Tracking Lifecycle
  console.log('\n[STEP 6] Tracking Order Lifecycle...');
  const trackRes = await (await fetch(`http://localhost:5000/api/orders/track/${orderNumber}`)).json();
  console.log('Tracked Order Current Step:', trackRes.order.status);
  console.log('Timeline completed stages:', trackRes.order.timeline.filter(t => t.isCompleted).map(t => t.label).join(' -> '));

  // 7. Admin Dashboard Overview
  console.log('\n[STEP 7] Admin Checking Disintermediated Volume & GMV...');
  const adminLoginRes = await (await fetch('http://localhost:5000/api/auth/demo-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role: 'admin' })
  })).json();
  const adminOverview = await (await fetch('http://localhost:5000/api/admin/overview', {
    headers: { 'Authorization': `Bearer ${adminLoginRes.token}` }
  })).json();
  console.log('Admin Total GMV:', adminOverview.stats.totalGMV, '| Total Orders:', adminOverview.stats.totalOrders);

  console.log('\n--- ALL 7 STEPS OF THE END-TO-END WORKFLOW SUCCEEDED 100%! ---');
}

runE2ETest().catch(e => {
  console.error('Test Failed:', e);
  process.exit(1);
});
