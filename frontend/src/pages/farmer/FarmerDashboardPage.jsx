import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { 
  Sprout, 
  Coins, 
  ShoppingBag, 
  Clock, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Edit3, 
  ShieldCheck, 
  MapPin, 
  TrendingUp, 
  Layers, 
  AlertCircle,
  Truck
} from 'lucide-react';

export default function FarmerDashboardPage() {
  const { user, farmerProfile, refreshProfile } = useAuth();
  const [metrics, setMetrics] = useState(null);
  const [orders, setOrders] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // New crop modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'vegetables',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600',
    available_quantity: 500,
    unit: 'kg',
    harvest_date: new Date().toISOString().split('T')[0],
    expected_price: 24,
    traditional_market_price: 40,
    is_organic: false,
    bulk_discount_pct: 10,
    bulk_min_quantity: 50,
    shelf_life_days: 14
  });

  const fetchData = async () => {
    try {
      const [mRes, oRes, lRes] = await Promise.all([
        api.getFarmerMetrics(),
        api.getFarmerOrders(),
        api.getProducts({ farmer_id: user?.id })
      ]);
      if (mRes.success) setMetrics(mRes);
      if (oRes.success) setOrders(oRes.orders);
      if (lRes.success) setListings(lRes.products);
    } catch (err) {
      console.error('Failed to load farmer dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const res = await api.updateOrderStatus(orderId, {
        status: newStatus,
        tracking_notes: `Status advanced to ${newStatus} by farmer.`
      });
      if (res.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.message || 'Status update failed');
    }
  };

  const handleSaveCrop = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.updateProduct(editingProduct.id, formData);
      } else {
        await api.createProduct(formData);
      }
      setModalOpen(false);
      setEditingProduct(null);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to save product');
    }
  };

  const handleDeleteListing = async (productId) => {
    if (!confirm('Are you sure you want to delete this crop listing?')) return;
    try {
      await api.deleteProduct(productId);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to delete listing');
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      title: '',
      category: 'vegetables',
      description: '',
      image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600',
      available_quantity: 500,
      unit: 'kg',
      harvest_date: new Date().toISOString().split('T')[0],
      expected_price: 24,
      traditional_market_price: 40,
      is_organic: false,
      bulk_discount_pct: 10,
      bulk_min_quantity: 50,
      shelf_life_days: 14
    });
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    setFormData({
      title: p.title,
      category: p.category,
      description: p.description,
      image_url: p.image_url,
      available_quantity: p.available_quantity,
      unit: p.unit,
      harvest_date: p.harvest_date,
      expected_price: p.expected_price,
      traditional_market_price: p.traditional_market_price,
      is_organic: p.is_organic,
      bulk_discount_pct: p.bulk_discount_pct,
      bulk_min_quantity: p.bulk_min_quantity,
      shelf_life_days: p.shelf_life_days
    });
    setModalOpen(true);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-12 h-12 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-bold text-forest-900">Loading Kisan Command Dashboard...</p>
      </div>
    );
  }

  const stats = metrics?.stats || {};
  const profile = metrics?.profile || farmerProfile;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Farmer Profile Header */}
      <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={profile?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
            alt={profile?.name}
            className="w-16 h-16 rounded-2xl object-cover border-2 border-forest-400"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-forest-900">{profile?.name}</h1>
              <span className="bg-emerald-100 text-forest-800 text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 border border-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified Farm
              </span>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5 text-leaf-500" />
              <span>{profile?.farm_name} • {profile?.village}, {profile?.district}, {profile?.state}</span>
              <span>•</span>
              <span>{profile?.farm_size_acres || 12} Acres</span>
            </p>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className="px-6 py-3 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>List New Harvest</span>
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Total Net Earnings</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-forest-800">
              ₹{stats.totalEarnings?.toLocaleString('en-IN') || '38,400'}
            </span>
          </div>
          <span className="text-[10px] text-leaf-600 font-bold block">+44% vs APMC Mandi</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Active Crop Listings</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-forest-900">
              {stats.totalListings || listings.length}
            </span>
          </div>
          <span className="text-[10px] text-slate-500 font-medium block">In-stock for delivery</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Pending Orders</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-amber-600">
              {stats.pendingOrders || orders.filter(o => o.status !== 'delivered').length}
            </span>
          </div>
          <span className="text-[10px] text-amber-700 font-medium block">Requires farm packing</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Kisan Trust Score</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-forest-900">
              ★ {stats.trustScore || 4.9}
            </span>
          </div>
          <span className="text-[10px] text-emerald-600 font-bold block">Top 5% rated seller</span>
        </div>
      </div>

      {/* Analytics Chart & Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Monthly Earnings Chart */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-cream-300 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-forest-900">
              Earnings Performance Trend (2026)
            </h3>
            <span className="text-xs text-slate-400">Direct to Consumer Revenue</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics?.monthlyEarnings || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis unit="₹" tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => [`₹${val}`, 'Earnings']} />
                <Bar dataKey="earnings" fill="#2d6a4f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best-Selling Crops */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-cream-300 shadow-soft space-y-4">
          <h3 className="font-extrabold text-base text-forest-900">
            Top Performing Crops
          </h3>

          <div className="space-y-3">
            {metrics?.bestSellers && metrics.bestSellers.length > 0 ? (
              metrics.bestSellers.map((crop) => (
                <div key={crop.id} className="flex items-center justify-between text-xs pb-2 border-b border-cream-200">
                  <div>
                    <h4 className="font-bold text-forest-900">{crop.title}</h4>
                    <span className="text-slate-400">{crop.total_sold_quantity || 120} {crop.unit} sold</span>
                  </div>
                  <span className="font-extrabold text-forest-800">
                    ₹{crop.total_revenue || crop.expected_price * 120}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">All current crops are performing well.</p>
            )}
          </div>
        </div>
      </div>

      {/* Orders Management Queue */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-soft overflow-hidden space-y-0">
        <div className="p-6 border-b border-cream-200 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-forest-900">
              Incoming Orders & Harvest Fulfillment
            </h3>
            <p className="text-xs text-slate-500">
              Update order progress: Order Placed → Confirmed → Packed → Shipped → Delivered.
            </p>
          </div>
          <span className="text-xs font-bold text-forest-800 bg-leaf-100 px-3 py-1 rounded-full">
            {orders.length} Active Direct Orders
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-cream-100/80 text-forest-900 font-extrabold border-b border-cream-300">
              <tr>
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Crops</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Advance Workflow Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-200">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-cream-50/50">
                  <td className="py-3 px-4 font-mono font-bold text-forest-900">
                    {order.order_number}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-bold text-slate-800 block">{order.consumer_name}</span>
                    <span className="text-[10px] text-slate-400">{order.consumer_phone}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {order.items?.map(i => `${i.quantity} ${i.unit} ${i.title}`).join(', ') || 'Fresh Produce'}
                  </td>
                  <td className="py-3 px-4 font-extrabold text-forest-900">
                    ₹{order.total_amount}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      order.status === 'delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : order.status === 'shipped'
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1">
                    {order.status === 'placed' && (
                      <button
                        onClick={() => handleStatusUpdate(order.id, 'confirmed')}
                        className="px-2.5 py-1 bg-forest-600 text-white rounded-lg font-bold hover:bg-forest-700 text-[11px]"
                      >
                        Confirm Harvest
                      </button>
                    )}
                    {order.status === 'confirmed' && (
                      <button
                        onClick={() => handleStatusUpdate(order.id, 'packed')}
                        className="px-2.5 py-1 bg-amber-600 text-white rounded-lg font-bold hover:bg-amber-700 text-[11px]"
                      >
                        Mark Packed
                      </button>
                    )}
                    {order.status === 'packed' && (
                      <button
                        onClick={() => handleStatusUpdate(order.id, 'shipped')}
                        className="px-2.5 py-1 bg-sky-600 text-white rounded-lg font-bold hover:bg-sky-700 text-[11px]"
                      >
                        Dispatch Crate
                      </button>
                    )}
                    {order.status === 'shipped' && (
                      <button
                        onClick={() => handleStatusUpdate(order.id, 'delivered')}
                        className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 text-[11px]"
                      >
                        Confirm Delivered
                      </button>
                    )}
                    {order.status === 'delivered' && (
                      <span className="text-emerald-600 font-bold text-[11px]">Completed ✓</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Active Crop Listings Management */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-soft p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-base text-forest-900">
            My Active Crop Listings ({listings.length})
          </h3>
          <button
            onClick={openCreateModal}
            className="text-xs font-bold text-forest-700 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New Listing</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map(p => (
            <div key={p.id} className="p-4 rounded-2xl border border-cream-300 bg-cream-50/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src={p.image_url}
                  alt={p.title}
                  className="w-14 h-14 rounded-xl object-cover border border-cream-300"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=100';
                  }}
                />
                <div>
                  <h4 className="font-extrabold text-forest-900 text-xs line-clamp-1">{p.title}</h4>
                  <p className="text-[11px] text-slate-500">
                    ₹{p.expected_price}/{p.unit} • {p.available_quantity} {p.unit} left
                  </p>
                  <span className="text-[10px] font-bold text-emerald-700">
                    {p.is_organic ? 'Organic Certified' : 'Natural Produce'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => openEditModal(p)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
                  title="Edit Listing"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteListing(p.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  title="Delete Listing"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add / Edit Listing Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveCrop}
            className="bg-white rounded-3xl max-w-lg w-full p-6 border border-cream-300 space-y-4 max-h-[90vh] overflow-y-auto animate-in fade-in"
          >
            <div className="flex items-center justify-between border-b border-cream-200 pb-3">
              <h4 className="font-extrabold text-forest-900 text-sm">
                {editingProduct ? 'Edit Crop Listing' : 'List New Fresh Harvest'}
              </h4>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Crop Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                placeholder="e.g. Nashik Grade-A Red Onions"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                >
                  <option value="vegetables">Vegetables</option>
                  <option value="fruits">Fruits</option>
                  <option value="grains">Grains</option>
                  <option value="pulses">Pulses</option>
                  <option value="spices">Spices</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Unit</label>
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                >
                  <option value="kg">kg</option>
                  <option value="quintal">quintal</option>
                  <option value="box">box</option>
                  <option value="crate">crate</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Selling Price (₹)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  value={formData.expected_price}
                  onChange={(e) => setFormData({ ...formData, expected_price: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Retail Supermarket MRP (₹)</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.traditional_market_price}
                  onChange={(e) => setFormData({ ...formData, traditional_market_price: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Available Quantity</label>
                <input
                  type="number"
                  required
                  value={formData.available_quantity}
                  onChange={(e) => setFormData({ ...formData, available_quantity: parseFloat(e.target.value) || 0 })}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Harvest Date</label>
                <input
                  type="date"
                  value={formData.harvest_date}
                  onChange={(e) => setFormData({ ...formData, harvest_date: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="is_organic"
                checked={formData.is_organic}
                onChange={(e) => setFormData({ ...formData, is_organic: e.target.checked })}
                className="w-4 h-4 text-forest-600 rounded"
              />
              <label htmlFor="is_organic" className="text-xs font-bold text-slate-700 cursor-pointer">
                Certified 100% Organic (NPOP / Jaivik Bharat)
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Crop Image URL</label>
              <input
                type="text"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-forest-600 hover:bg-forest-700 text-white rounded-xl text-xs font-bold"
              >
                {editingProduct ? 'Save Changes' : 'Publish Listing'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
