import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  ShoppingBag, 
  Truck, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  Star, 
  ArrowRight,
  TrendingDown,
  ShieldCheck,
  Coins
} from 'lucide-react';

export default function ConsumerDashboardPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Review modal
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await api.getUserOrders();
      if (res.success) {
        setOrders(res.orders);
      }
    } catch (err) {
      console.error('Failed to load user orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleOpenReview = (item, orderId) => {
    setSelectedProduct(item);
    setSelectedOrderId(orderId);
    setRating(5);
    setComment('');
    setReviewModalOpen(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await api.addReview({
        product_id: selectedProduct.product_id,
        order_id: selectedOrderId,
        rating,
        comment
      });
      if (res.success) {
        setReviewModalOpen(false);
        alert('Thank you for rating your farm produce!');
      }
    } catch (err) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Cumulative savings calculation
  const totalSpent = orders.reduce((acc, o) => acc + (parseFloat(o.total_amount) || 0), 0);
  const totalSavedApprox = Math.round(totalSpent * 0.32);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Consumer Profile Header */}
      <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-leaf-600 font-extrabold text-xs uppercase tracking-wider">
            Consumer Account
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 mt-0.5">
            Welcome, {user?.name || 'Consumer'}!
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {user?.email} • Supporting Indian direct-farm agriculture
          </p>
        </div>

        <Link
          to="/marketplace"
          className="px-5 py-2.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Shop Fresh Crops</span>
        </Link>
      </div>

      {/* Summary Impact Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Total Farm Orders</span>
          <p className="text-2xl font-extrabold text-forest-900">{orders.length}</p>
          <span className="text-[10px] text-slate-400">Direct from field</span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-slate-400">Direct Farmer Payout</span>
          <p className="text-2xl font-extrabold text-forest-800">₹{Math.round(totalSpent)}</p>
          <span className="text-[10px] text-emerald-600 font-bold">100% paid to growers</span>
        </div>

        <div className="bg-emerald-50 p-5 rounded-3xl border border-emerald-300 shadow-soft space-y-1">
          <span className="text-[11px] font-bold uppercase text-emerald-800">Your Disintermediation Savings</span>
          <p className="text-2xl font-extrabold text-forest-900">₹{totalSavedApprox}</p>
          <span className="text-[10px] text-emerald-700 font-bold">~32% vs Supermarket MRP</span>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-3xl border border-cream-300 shadow-soft p-6 space-y-6">
        <div className="flex items-center justify-between border-b border-cream-200 pb-4">
          <div>
            <h3 className="font-extrabold text-base text-forest-900">
              My Orders & Live Lifecycle Tracking
            </h3>
            <p className="text-xs text-slate-500">
              Track fulfillment stage from farm harvest packing to your doorstep.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading your farm orders...</div>
        ) : orders.length > 0 ? (
          <div className="space-y-4">
            {orders.map(order => (
              <div
                key={order.id}
                className="p-5 rounded-2xl border border-cream-300 bg-cream-50/30 hover:border-leaf-300 transition-all space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-cream-200 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-forest-900 text-sm">
                        #{order.order_number}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        order.status === 'delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.status === 'shipped'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Farmer: <strong>{order.farmer_name}</strong> ({order.farm_name}, {order.village || 'Farm'})
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-extrabold text-forest-800">
                      ₹{order.total_amount}
                    </span>
                    <Link
                      to={`/orders/track/${order.order_number}`}
                      className="px-3 py-1.5 bg-forest-600 hover:bg-forest-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-sm"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Track Dispatch</span>
                    </Link>
                  </div>
                </div>

                {/* Items in order */}
                <div className="space-y-2">
                  {order.items?.map(item => (
                    <div key={item.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="w-10 h-10 rounded-lg object-cover border border-cream-200"
                        />
                        <div>
                          <span className="font-bold text-forest-900 block">{item.title}</span>
                          <span className="text-[10px] text-slate-400">{item.quantity} {item.unit} @ ₹{item.unit_price}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-800">₹{item.total_price}</span>
                        {order.status === 'delivered' && (
                          <button
                            onClick={() => handleOpenReview(item, order.id)}
                            className="px-2 py-1 rounded-lg border border-amber-300 bg-amber-50 text-amber-800 text-[10px] font-bold hover:bg-amber-100 flex items-center gap-1"
                          >
                            <Star className="w-3 h-3 fill-amber-400" />
                            <span>Rate Crop</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center space-y-3">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-xs text-slate-500">You haven't placed any farm orders yet.</p>
            <Link to="/marketplace" className="inline-block px-4 py-2 bg-forest-600 text-white rounded-xl text-xs font-bold">
              Browse Fresh Crops
            </Link>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleReviewSubmit}
            className="bg-white rounded-3xl max-w-md w-full p-6 border border-cream-300 space-y-4 animate-in fade-in"
          >
            <div className="flex items-center justify-between border-b border-cream-200 pb-3">
              <h4 className="font-extrabold text-forest-900 text-sm">
                Rate Produce: {selectedProduct.title}
              </h4>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-slate-400 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Quality Rating</label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1"
                  >
                    <Star className={`w-6 h-6 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Your Review</label>
              <textarea
                rows="3"
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was the freshness, taste, and packaging?"
                className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="flex-1 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReview}
                className="flex-1 py-2.5 bg-forest-600 hover:bg-forest-700 text-white rounded-xl text-xs font-bold"
              >
                {submittingReview ? 'Submitting...' : 'Post Review'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
