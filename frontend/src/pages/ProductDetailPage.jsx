import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { 
  Sprout, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  CheckCircle2, 
  Star, 
  ShoppingCart, 
  Truck, 
  Layers, 
  Coins, 
  ArrowLeft,
  Share2,
  Info,
  Clock,
  Sparkles
} from 'lucide-react';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Review state
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  useEffect(() => {
    async function fetchDetail() {
      setLoading(true);
      try {
        const res = await api.getProductById(id);
        if (res.success) {
          setProduct(res.product);
        } else {
          setError(res.message);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchDetail();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please log in to leave a review.');
      return;
    }
    setReviewSubmitting(true);
    try {
      const res = await api.addReview({
        product_id: product.id,
        rating,
        comment: reviewComment
      });
      if (res.success) {
        setReviewSuccess(true);
        // Add to review list in UI
        product.reviews.unshift({
          id: Date.now(),
          reviewer_name: user.name,
          rating,
          comment: reviewComment,
          created_at: new Date().toISOString()
        });
        setReviewComment('');
      }
    } catch (err) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-forest-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-semibold text-forest-800">Loading direct farm harvest details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-forest-900">Produce Not Found</h2>
        <p className="text-sm text-slate-500">{error || 'This harvest listing may have been sold out.'}</p>
        <Link to="/marketplace" className="inline-block px-5 py-2.5 bg-forest-600 text-white font-bold rounded-xl text-sm">
          Return to Marketplace
        </Link>
      </div>
    );
  }

  // Effective unit price with bulk discount if applicable
  const isBulkQualified = product.bulk_discount_pct > 0 && quantity >= product.bulk_min_quantity;
  const effectiveUnitPrice = isBulkQualified
    ? product.expected_price * (1 - (product.bulk_discount_pct / 100))
    : product.expected_price;

  const totalOrderPrice = effectiveUnitPrice * quantity;
  const retailTotal = product.traditional_market_price * quantity;
  const totalSavings = Math.max(0, retailTotal - totalOrderPrice);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Link to="/marketplace" className="hover:text-forest-700 flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Marketplace</span>
        </Link>
        <span>/</span>
        <span className="capitalize">{product.category}</span>
        <span>/</span>
        <span className="text-forest-900 font-bold truncate max-w-xs">{product.title}</span>
      </div>

      {/* Main Produce Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Image & Certifications */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-3xl overflow-hidden bg-slate-100 border border-cream-300 aspect-[4/3] shadow-card relative">
            <img
              src={product.image_url}
              alt={product.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800';
              }}
            />
            {product.is_organic && (
              <span className="absolute top-4 left-4 bg-emerald-600 text-white font-extrabold text-xs px-3 py-1 rounded-full shadow-md flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                Certified Organic (NPOP)
              </span>
            )}
          </div>

          {/* Value Chain Transparency Breakdown Card */}
          <div className="bg-white rounded-2xl p-5 border border-cream-300 shadow-soft space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-sm text-forest-900 flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-500" />
                <span>Price Transparency Audit (Per {product.unit})</span>
              </h4>
              <span className="text-[11px] bg-leaf-100 text-forest-800 font-bold px-2 py-0.5 rounded">
                Verified Direct Link
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Mandi Modal</span>
                <span className="text-base font-extrabold text-slate-700">
                  ₹{product.mandi_reference?.modal_price_per_kg || Math.round(product.expected_price * 0.75)}
                </span>
                <span className="text-[10px] text-slate-400 block">APMC Base</span>
              </div>

              <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-300 ring-2 ring-emerald-400/40">
                <span className="text-[10px] text-emerald-800 block uppercase font-extrabold">FarmDirect Price</span>
                <span className="text-lg font-extrabold text-forest-800">
                  ₹{product.expected_price}
                </span>
                <span className="text-[10px] text-emerald-700 font-bold block">100% to Farmer</span>
              </div>

              <div className="bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                <span className="text-[10px] text-rose-800 block uppercase font-bold">Retail Supermarket</span>
                <span className="text-base font-extrabold text-rose-700 line-through">
                  ₹{product.traditional_market_price}
                </span>
                <span className="text-[10px] text-rose-600 block">Middlemen Cut</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 italic">
              * By buying directly, you save ₹{Math.round(product.traditional_market_price - product.expected_price)} per {product.unit} while the farmer earns ~45% more than local mandi agents.
            </p>
          </div>
        </div>

        {/* Right: Produce Details & Purchase Action */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2 text-xs">
              <span className="bg-leaf-100 text-forest-800 font-bold px-2.5 py-0.5 rounded-full capitalize">
                {product.category}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600 font-medium flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-leaf-500" />
                Harvested: {new Date(product.harvest_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>

            <h1 className="text-3xl font-extrabold text-forest-900 tracking-tight">
              {product.title}
            </h1>

            {/* Farmer Mini Origin Badge */}
            <div className="mt-3 flex items-center gap-3 p-3 bg-cream-100/70 rounded-2xl border border-cream-200">
              <img
                src={product.farmer_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100'}
                alt={product.farmer_name}
                className="w-10 h-10 rounded-full object-cover border border-forest-300"
              />
              <div className="flex-1 text-xs">
                <div className="flex items-center gap-1">
                  <span className="font-extrabold text-forest-900 text-sm">{product.farmer_name}</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" title="Verified Farmer" />
                </div>
                <p className="text-slate-500">
                  {product.farm_name} • {product.village}, {product.district}, {product.state}
                </p>
              </div>
              <div className="text-right">
                <span className="text-amber-500 font-extrabold text-xs flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  {product.trust_score || 4.8}
                </span>
                <span className="text-[10px] text-slate-400">Trust Score</span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1 text-slate-700 text-sm leading-relaxed">
            <h4 className="font-bold text-forest-900 text-xs uppercase tracking-wider">Crop Information</h4>
            <p>{product.description}</p>
          </div>

          {/* Quick Specifications */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-white rounded-xl border border-cream-300">
              <span className="text-slate-400 block font-medium">Available Quantity</span>
              <strong className="text-forest-900 text-sm font-extrabold">
                {product.available_quantity} {product.unit}
              </strong>
            </div>

            <div className="p-3 bg-white rounded-xl border border-cream-300">
              <span className="text-slate-400 block font-medium">Shelf Life</span>
              <strong className="text-forest-900 text-sm font-extrabold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                {product.shelf_life_days || 7} Days
              </strong>
            </div>

            <div className="p-3 bg-white rounded-xl border border-cream-300">
              <span className="text-slate-400 block font-medium">Farming Method</span>
              <strong className="text-forest-900 text-sm font-extrabold capitalize">
                {product.farming_type || (product.is_organic ? 'Organic' : 'Natural')}
              </strong>
            </div>
          </div>

          {/* Bulk Tier Notification */}
          {product.bulk_discount_pct > 0 && (
            <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-300/80 flex items-start gap-3 text-xs">
              <Layers className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-900 block font-extrabold">
                  Bulk Wholesale Order Available for Restaurants & Kiranas
                </strong>
                <p className="text-amber-800 mt-0.5">
                  Order <strong>{product.bulk_min_quantity} {product.unit}</strong> or more to receive an automatic <strong>{product.bulk_discount_pct}% wholesale discount</strong>!
                </p>
              </div>
            </div>
          )}

          {/* Quantity Selector & Checkout Box */}
          <div className="bg-white p-5 rounded-3xl border border-cream-300 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400 font-bold block">Your Price</span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold text-forest-800">
                    ₹{effectiveUnitPrice}
                  </span>
                  <span className="text-xs font-bold text-slate-500">/ {product.unit}</span>
                  {isBulkQualified && (
                    <span className="bg-leaf-100 text-forest-800 text-[10px] font-extrabold px-2 py-0.5 rounded ml-1">
                      Bulk {product.bulk_discount_pct}% applied
                    </span>
                  )}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="flex items-center border border-cream-300 rounded-xl bg-slate-50 p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100 flex items-center justify-center text-sm"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max={product.available_quantity}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-14 text-center bg-transparent font-extrabold text-forest-900 text-sm focus:outline-none"
                />
                <button
                  onClick={() => setQuantity(Math.min(product.available_quantity, quantity + 1))}
                  className="w-8 h-8 rounded-lg bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100 flex items-center justify-center text-sm"
                >
                  +
                </button>
              </div>
            </div>

            {/* Calculations preview */}
            <div className="pt-2 border-t border-cream-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">
                Total for {quantity} {product.unit}:
              </span>
              <div className="text-right">
                <span className="text-base font-extrabold text-forest-900">
                  ₹{Math.round(totalOrderPrice)}
                </span>
                {totalSavings > 0 && (
                  <span className="block text-[11px] text-leaf-600 font-bold">
                    You save ₹{Math.round(totalSavings)} vs Retail!
                  </span>
                )}
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              className={`w-full py-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 ${
                added
                  ? 'bg-leaf-600 text-white'
                  : 'bg-forest-600 hover:bg-forest-700 text-white'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              <span>{added ? 'Added to Basket ✓' : `Add ${quantity} ${product.unit} to Cart`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <div className="pt-10 border-t border-cream-300 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-extrabold text-forest-900">
              Customer Reviews ({product.reviews?.length || 0})
            </h3>
            <p className="text-xs text-slate-500">
              Verified feedback from households and commercial bulk kitchens.
            </p>
          </div>
        </div>

        {/* Reviews List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {product.reviews && product.reviews.length > 0 ? (
            product.reviews.map((rev) => (
              <div key={rev.id} className="bg-white p-4 rounded-2xl border border-cream-300 space-y-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-forest-100 flex items-center justify-center text-forest-800 font-bold text-xs">
                      {rev.reviewer_name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <span className="font-bold text-xs text-forest-900 block">{rev.reviewer_name}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(rev.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  <div className="flex text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-500 col-span-2">No reviews yet. Be the first to try this farm harvest!</p>
          )}
        </div>

        {/* Add Review Form */}
        {user && (
          <form onSubmit={handleReviewSubmit} className="bg-cream-100/60 p-5 rounded-2xl border border-cream-300 max-w-lg space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-forest-900">
              Write a Review for {product.farmer_name}
            </h4>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600">Rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setRating(star)}
                    className="p-1 focus:outline-none"
                  >
                    <Star className={`w-5 h-5 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows="3"
              required
              placeholder="Share your experience regarding produce quality, freshness, and delivery..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full p-3 rounded-xl border border-cream-300 text-xs bg-white focus:outline-none focus:border-forest-600"
            />

            <button
              type="submit"
              disabled={reviewSubmitting}
              className="px-4 py-2 bg-forest-600 text-white rounded-xl text-xs font-bold hover:bg-forest-700"
            >
              {reviewSubmitting ? 'Posting...' : 'Submit Rating'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
