import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  ShoppingBag, 
  CheckCircle2, 
  MapPin, 
  Calendar, 
  ShieldCheck, 
  Star, 
  ArrowRight,
  TrendingDown,
  Layers
} from 'lucide-react';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isLowBandwidth } = useLanguage();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const savingsPct = product.traditional_market_price > product.expected_price
    ? Math.round(((product.traditional_market_price - product.expected_price) / product.traditional_market_price) * 100)
    : 0;

  // Format harvest date
  const harvestText = product.harvest_date
    ? new Date(product.harvest_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : 'Recent';

  if (isLowBandwidth) {
    // Ultra-lightweight low-bandwidth rendering
    return (
      <div className="bg-white border border-slate-300 rounded-lg p-3 hover:border-forest-600 transition-colors">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold text-sm text-forest-900">
              <Link to={`/products/${product.id}`} className="hover:underline">
                {product.title}
              </Link>
            </h3>
            <p className="text-xs text-slate-600">
              {product.farmer_name} • {product.village}, {product.state}
            </p>
          </div>
          <span className="font-extrabold text-forest-800 text-sm">
            ₹{product.expected_price}/{product.unit}
          </span>
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>Avail: {product.available_quantity} {product.unit}</span>
          <button
            onClick={handleAdd}
            className="px-2.5 py-1 bg-forest-700 text-white rounded font-bold hover:bg-forest-800"
          >
            {added ? 'Added ✓' : 'Add to Cart'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white rounded-2xl border border-cream-300 hover:border-leaf-400 shadow-soft hover:shadow-card transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* Top badges */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={product.image_url}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600';
          }}
        />

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
          {product.is_organic && (
            <span className="bg-emerald-600/95 text-white text-[11px] font-extrabold px-2.5 py-0.5 rounded-full shadow-sm backdrop-blur-sm flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-200" />
              100% Organic
            </span>
          )}
          {savingsPct > 0 && (
            <span className="bg-amber-500/95 text-slate-900 text-[11px] font-extrabold px-2 py-0.5 rounded-full shadow-sm backdrop-blur-sm flex items-center gap-1">
              <TrendingDown className="w-3 h-3" />
              Save {savingsPct}% vs Retail
            </span>
          )}
        </div>

        {/* Bulk Wholesale Indicator */}
        {product.bulk_discount_pct > 0 && (
          <div className="absolute bottom-2 left-2 right-2 bg-forest-900/85 backdrop-blur-md text-amber-300 text-[11px] font-semibold py-1 px-2 rounded-md flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Layers className="w-3 h-3" />
              Bulk: {product.bulk_discount_pct}% OFF
            </span>
            <span className="text-white">Min {product.bulk_min_quantity} {product.unit}</span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Farmer & Location Origin */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <div className="flex items-center gap-1 font-medium truncate max-w-[170px]">
              <MapPin className="w-3.5 h-3.5 text-leaf-500 flex-shrink-0" />
              <span className="truncate">{product.village || 'Farm'}, {product.state}</span>
            </div>
            <div className="flex items-center gap-1 text-amber-500 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
              <Star className="w-3 h-3 fill-amber-400" />
              <span>{product.avg_rating || 4.8}</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="font-extrabold text-base text-forest-900 group-hover:text-forest-600 transition-colors line-clamp-1">
            <Link to={`/products/${product.id}`}>
              {product.title}
            </Link>
          </h3>

          {/* Farmer Name & Harvest info */}
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
            <span>By <strong>{product.farmer_name}</strong></span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-400" />
              {harvestText}
            </span>
          </p>
        </div>

        {/* Pricing and Action */}
        <div className="mt-4 pt-3 border-t border-cream-200">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="text-xs text-slate-400 block font-medium">Farmer Direct Price</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-extrabold text-forest-800">
                  ₹{product.expected_price}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  / {product.unit}
                </span>
              </div>
            </div>

            {product.traditional_market_price > product.expected_price && (
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Retail MRP</span>
                <span className="text-xs font-semibold line-through text-slate-400">
                  ₹{product.traditional_market_price}/{product.unit}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleAdd}
              className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                added
                  ? 'bg-leaf-600 text-white'
                  : 'bg-forest-600 hover:bg-forest-700 text-white active:scale-95'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              {added ? 'Added to Basket ✓' : 'Add to Cart'}
            </button>

            <Link
              to={`/products/${product.id}`}
              className="p-2.5 rounded-xl border border-cream-400 hover:border-forest-600 hover:bg-cream-100 text-forest-800 transition-colors"
              title="View Produce & Farmer Details"
            >
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
