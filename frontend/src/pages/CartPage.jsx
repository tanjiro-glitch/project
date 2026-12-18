import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  Trash2, 
  ShoppingBag, 
  ArrowRight, 
  ShieldCheck, 
  TrendingDown, 
  Truck, 
  MapPin,
  Coins
} from 'lucide-react';

export default function CartPage() {
  const { items, updateQuantity, removeFromCart, clearCart, subtotal, traditionalTotal, estimatedSavings } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const deliveryFee = subtotal >= 1000 || items.length === 0 ? 0 : 40.0;
  const grandTotal = subtotal + deliveryFee;

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 bg-cream-200 text-forest-800 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <ShoppingBag className="w-10 h-10 text-forest-700" />
        </div>
        <h2 className="text-2xl font-extrabold text-forest-900 tracking-tight">
          {t('emptyCart')}
        </h2>
        <p className="text-sm text-slate-500 max-w-sm mx-auto">
          Support local Indian farmers directly and get the freshest harvest delivered to your doorstep.
        </p>
        <div>
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-sm shadow-md transition-all"
          >
            <span>{t('startShopping')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title */}
      <div className="border-b border-cream-200 pb-5">
        <span className="text-leaf-600 font-extrabold text-xs uppercase tracking-wider">
          Direct Farm Basket
        </span>
        <h1 className="text-3xl font-extrabold text-forest-900 tracking-tight mt-1">
          Review Your Produce Basket ({items.length} crops)
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-8 space-y-4">
          {items.map(({ product, quantity }) => {
            let unitPrice = product.expected_price;
            if (product.bulk_discount_pct > 0 && quantity >= product.bulk_min_quantity) {
              unitPrice = unitPrice * (1 - (product.bulk_discount_pct / 100));
            }
            const itemTotal = unitPrice * quantity;

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-cream-300 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                {/* Crop Thumbnail & Meta */}
                <div className="flex items-center gap-4 w-full sm:w-auto">
                  <img
                    src={product.image_url}
                    alt={product.title}
                    className="w-18 h-18 sm:w-20 sm:h-20 rounded-xl object-cover border border-cream-300 flex-shrink-0"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200';
                    }}
                  />
                  <div>
                    <h3 className="font-extrabold text-forest-900 text-base">
                      <Link to={`/products/${product.id}`} className="hover:text-forest-600">
                        {product.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-leaf-500" />
                      <span>{product.farmer_name} • {product.village || 'Farm'}</span>
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-xs font-bold text-forest-800">
                        ₹{unitPrice} / {product.unit}
                      </span>
                      {product.bulk_discount_pct > 0 && quantity >= product.bulk_min_quantity && (
                        <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-1.5 py-0.2 rounded">
                          Bulk Discount Applied
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quantity Controls & Total */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-cream-200">
                  <div className="flex items-center border border-cream-300 rounded-xl bg-slate-50 p-1">
                    <button
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-white font-bold text-slate-700 hover:bg-slate-200 flex items-center justify-center text-xs"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-extrabold text-forest-900 text-xs">
                      {quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(product.id, quantity + 1)}
                      className="w-7 h-7 rounded-lg bg-white font-bold text-slate-700 hover:bg-slate-200 flex items-center justify-center text-xs"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right min-w-[70px]">
                    <span className="text-base font-extrabold text-forest-900 block">
                      ₹{Math.round(itemTotal)}
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      ({quantity} {product.unit})
                    </span>
                  </div>

                  <button
                    onClick={() => removeFromCart(product.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="flex justify-between items-center pt-2">
            <Link to="/marketplace" className="text-xs font-bold text-forest-700 hover:underline">
              ← Add More Crops
            </Link>
            <button
              onClick={clearCart}
              className="text-xs text-slate-400 hover:text-rose-600 transition-colors"
            >
              Clear Basket
            </button>
          </div>
        </div>

        {/* Right: Price Summary & Checkout Action */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-card space-y-5">
            <h3 className="font-extrabold text-base text-forest-900 border-b border-cream-200 pb-3">
              {t('orderSummary')}
            </h3>

            {/* Price lines */}
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Produce Total (Farmer Share):</span>
                <span className="font-bold text-slate-900">₹{subtotal}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span className="flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-slate-400" />
                  <span>Direct Farm Delivery:</span>
                </span>
                <span className="font-bold text-slate-900">
                  {deliveryFee === 0 ? (
                    <span className="text-leaf-600 font-extrabold">FREE</span>
                  ) : (
                    `₹${deliveryFee}`
                  )}
                </span>
              </div>

              {subtotal < 1000 && (
                <p className="text-[11px] text-slate-400 italic">
                  Add ₹{1000 - subtotal} more for free direct doorstep delivery.
                </p>
              )}

              <div className="pt-3 border-t border-cream-200 flex justify-between items-baseline">
                <div>
                  <span className="text-sm font-extrabold text-forest-900 block">{t('totalAmount')}</span>
                  <span className="text-[10px] text-slate-400 font-medium">All local taxes included</span>
                </div>
                <span className="text-2xl font-extrabold text-forest-800">
                  ₹{Math.round(grandTotal)}
                </span>
              </div>
            </div>

            {/* Savings Callout Banner */}
            {estimatedSavings > 0 && (
              <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200 text-xs text-forest-900 space-y-1">
                <div className="flex items-center gap-1 font-extrabold text-leaf-700">
                  <TrendingDown className="w-4 h-4" />
                  <span>Transparent Disintermediation Savings</span>
                </div>
                <p className="text-[11px] text-slate-600">
                  You are saving approx <strong>₹{Math.round(estimatedSavings)}</strong> compared to typical city supermarket prices.
                </p>
              </div>
            )}

            {/* Checkout Action */}
            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <span>{t('proceedToCheckout')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 flex items-center justify-center gap-2 text-[11px] text-slate-400">
              <ShieldCheck className="w-4 h-4 text-leaf-600" />
              <span>100% Secure Sandbox Payment Facilitation</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
