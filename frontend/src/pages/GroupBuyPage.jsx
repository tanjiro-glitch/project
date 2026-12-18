import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Users, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  TrendingDown, 
  ShoppingBag, 
  Plus, 
  ArrowRight 
} from 'lucide-react';

export default function GroupBuyPage() {
  const { user } = useAuth();
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joinQty, setJoinQty] = useState({});
  const [joiningId, setJoiningId] = useState(null);
  const [message, setMessage] = useState(null);

  // New pool modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [locality, setLocality] = useState('Bandra West Societies, Mumbai');
  const [pincode, setPincode] = useState('400050');
  const [targetQty, setTargetQty] = useState(150);

  const fetchPools = async () => {
    try {
      const res = await api.getGroupPools();
      if (res.success) {
        setPools(res.pools);
      }
    } catch (err) {
      console.error('Failed to load group pools:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPools();
    api.getProducts().then(res => {
      if (res.success) setProducts(res.products);
    });
  }, []);

  const handleJoin = async (poolId) => {
    if (!user) {
      alert('Please log in as a consumer to join this neighborhood group pool.');
      return;
    }
    const qty = parseFloat(joinQty[poolId]) || 5;
    setJoiningId(poolId);
    try {
      const res = await api.joinGroupPool(poolId, qty);
      if (res.success) {
        setMessage(res.message);
        setTimeout(() => setMessage(null), 4000);
        fetchPools();
      }
    } catch (err) {
      alert(err.message || 'Failed to join group pool');
    } finally {
      setJoiningId(null);
    }
  };

  const handleCreatePool = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to organize a neighborhood group pool.');
      return;
    }
    try {
      const res = await api.createGroupPool({
        product_id: selectedProductId || products[0]?.id,
        locality,
        pincode,
        target_quantity: targetQty,
        discount_pct: 15
      });
      if (res.success) {
        setCreateModalOpen(false);
        fetchPools();
        setMessage('Group pool created successfully! Share with your neighborhood.');
      }
    } catch (err) {
      alert(err.message || 'Failed to launch pool');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-cream-200 pb-5">
        <div>
          <div className="flex items-center gap-2 text-leaf-600 font-extrabold text-xs uppercase tracking-wider">
            <Users className="w-4 h-4" />
            <span>Core Innovation #6: Community Group Buying</span>
          </div>
          <h1 className="text-3xl font-extrabold text-forest-900 tracking-tight mt-1">
            Neighborhood Bulk Buying Pools
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Combine demand with your housing society, apartment complex, or locality to unlock 15% wholesale farm rates and 100% free collective delivery!
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          <span>Start Locality Pool</span>
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-100 border border-emerald-300 text-forest-900 font-bold text-xs rounded-2xl flex items-center gap-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Pools Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(n => (
            <div key={n} className="h-64 bg-cream-200/60 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : pools.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pools.map(pool => {
            const progress = Math.min(100, Math.round((pool.current_quantity / pool.target_quantity) * 100));
            const remaining = Math.max(0, pool.target_quantity - pool.current_quantity);

            return (
              <div
                key={pool.id}
                className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft hover:shadow-card transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                    <span className="flex items-center gap-1 font-bold text-forest-800">
                      <MapPin className="w-3.5 h-3.5 text-leaf-500" />
                      <span className="truncate max-w-[170px]">{pool.locality}</span>
                    </span>
                    <span className="bg-amber-100 text-amber-900 font-extrabold text-[10px] px-2 py-0.5 rounded">
                      PIN: {pool.pincode}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-1">
                    <img
                      src={pool.product_image}
                      alt={pool.product_title}
                      className="w-16 h-16 rounded-2xl object-cover border border-cream-200"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200';
                      }}
                    />
                    <div>
                      <h3 className="font-extrabold text-forest-900 text-base line-clamp-1">
                        {pool.product_title}
                      </h3>
                      <p className="text-xs text-slate-500">
                        By {pool.farmer_name} • {pool.village || 'Farm'}
                      </p>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-lg font-extrabold text-forest-800">
                          ₹{pool.discounted_pool_price}/{pool.unit}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          ₹{pool.base_price}
                        </span>
                        <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                          Save {pool.discount_pct}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5 pt-2 border-t border-cream-200 text-xs">
                  <div className="flex justify-between items-center text-slate-600 font-bold">
                    <span>Pool Progress: {pool.current_quantity} / {pool.target_quantity} {pool.unit}</span>
                    <span className="text-forest-800">{progress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-leaf-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {remaining > 0 ? `Need ${remaining} ${pool.unit} more to trigger bulk dispatch.` : 'Target reached! Bulk dispatch ready!'}
                  </p>
                </div>

                {/* Join Pool Action */}
                <div className="pt-2 flex items-center gap-2">
                  <div className="flex items-center border border-cream-300 rounded-xl bg-slate-50 px-2 py-1">
                    <input
                      type="number"
                      min="1"
                      max={remaining || 50}
                      defaultValue="5"
                      value={joinQty[pool.id] !== undefined ? joinQty[pool.id] : 5}
                      onChange={(e) => setJoinQty({ ...joinQty, [pool.id]: parseInt(e.target.value) || 1 })}
                      className="w-10 text-center bg-transparent font-bold text-xs text-forest-900 focus:outline-none"
                    />
                    <span className="text-[10px] text-slate-400 font-bold">{pool.unit}</span>
                  </div>

                  <button
                    onClick={() => handleJoin(pool.id)}
                    disabled={joiningId === pool.id || pool.status === 'fulfilled'}
                    className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 ${
                      pool.status === 'fulfilled'
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-forest-600 hover:bg-forest-700 text-white'
                    }`}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{joiningId === pool.id ? 'Joining...' : pool.status === 'fulfilled' ? 'Pool Complete' : 'Pledge Quantity'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-cream-300 p-12 text-center max-w-md mx-auto space-y-3">
          <Users className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="font-extrabold text-forest-900 text-base">No Active Neighborhood Pools</h3>
          <p className="text-xs text-slate-500">
            Be the first organizer to launch a pool for your society and enjoy 15% discount!
          </p>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2 bg-forest-600 text-white text-xs font-bold rounded-xl"
          >
            Launch First Pool
          </button>
        </div>
      )}

      {/* Modal to Create New Locality Pool */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePool}
            className="bg-white rounded-3xl max-w-md w-full p-6 border border-cream-300 space-y-4 animate-in fade-in"
          >
            <div className="flex items-center justify-between border-b border-cream-200 pb-3">
              <h4 className="font-extrabold text-forest-900 text-sm">Launch Society Group Pool</h4>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Select Crop</label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-cream-300 text-xs font-bold text-forest-900"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.title} (₹{p.expected_price}/{p.unit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Society Name / Locality</label>
              <input
                type="text"
                required
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                placeholder="e.g. Palm Meadows Apartments, Whitefield"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pin Code</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Volume (kg)</label>
                <input
                  type="number"
                  min="50"
                  step="10"
                  value={targetQty}
                  onChange={(e) => setTargetQty(parseInt(e.target.value) || 100)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="flex-1 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-forest-600 hover:bg-forest-700 text-white rounded-xl text-xs font-bold"
              >
                Create Pool
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
