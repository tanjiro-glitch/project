import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import confetti from 'canvas-confetti';
import { 
  ShieldCheck, 
  Truck, 
  MapPin, 
  CreditCard, 
  CheckCircle2, 
  Smartphone, 
  Lock, 
  Building2, 
  Users, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [deliveryType, setDeliveryType] = useState('delivery'); // 'delivery' | 'pickup' | 'group_pool'
  const [shippingName, setShippingName] = useState(user?.name || 'Priya Sharma');
  const [shippingPhone, setShippingPhone] = useState(user?.phone || '+91 9820098765');
  const [shippingAddress, setShippingAddress] = useState('Flat 402, Green Meadows Apartment, Bandra West, Mumbai, Maharashtra');
  const [shippingPincode, setShippingPincode] = useState('400050');
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'cod'

  // Payment modal state
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [upiId, setUpiId] = useState('priyasharma@okhdfcbank');

  const deliveryFee = deliveryType === 'pickup' || deliveryType === 'group_pool' || subtotal >= 1000 ? 0 : 40.0;
  const grandTotal = subtotal + deliveryFee;

  const handleStartCheckout = (e) => {
    e.preventDefault();
    if (items.length === 0) {
      alert('Your basket is empty.');
      navigate('/marketplace');
      return;
    }
    setPaymentModalOpen(true);
  };

  const handleSimulatePayment = async () => {
    setIsProcessing(true);
    try {
      // Prepare payload
      const orderData = {
        items: items.map(i => ({
          product_id: i.product.id,
          quantity: i.quantity
        })),
        shipping_name: shippingName,
        shipping_phone: shippingPhone,
        shipping_address: shippingAddress,
        shipping_pincode: shippingPincode,
        delivery_type: deliveryType,
        payment_method: paymentMethod
      };

      // Call API
      const res = await api.createOrder(orderData);
      if (res.success) {
        // Trigger celebratory confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        clearCart();
        setPaymentModalOpen(false);
        const targetOrderNumber = res.primaryOrder?.order_number || res.orders[0]?.order_number;
        navigate(`/orders/track/${targetOrderNumber}`);
      }
    } catch (err) {
      alert(err.message || 'Payment processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Title */}
      <div className="border-b border-cream-200 pb-4">
        <span className="text-leaf-600 font-extrabold text-xs uppercase tracking-wider">
          Direct Supply Chain Checkout
        </span>
        <h1 className="text-3xl font-extrabold text-forest-900 tracking-tight mt-1">
          Complete Your Farm Order
        </h1>
      </div>

      <form onSubmit={handleStartCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Shipping & Delivery Method */}
        <div className="lg:col-span-8 space-y-6">
          {/* Delivery Method Options */}
          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft space-y-4">
            <h3 className="font-extrabold text-base text-forest-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-forest-600" />
              <span>Select Fulfillment Method</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Option 1: Doorstep Delivery */}
              <label
                onClick={() => setDeliveryType('delivery')}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  deliveryType === 'delivery'
                    ? 'border-forest-600 bg-forest-50/50 ring-2 ring-forest-500/20'
                    : 'border-cream-300 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-extrabold text-xs text-forest-900">Doorstep Delivery</span>
                  <input
                    type="radio"
                    name="deliveryType"
                    checked={deliveryType === 'delivery'}
                    onChange={() => setDeliveryType('delivery')}
                    className="text-forest-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Delivered straight from farm to your door in 24-48 hours.
                </p>
                <span className="mt-2 block text-xs font-bold text-forest-800">
                  {subtotal >= 1000 ? 'FREE Delivery' : '₹40 Delivery Fee'}
                </span>
              </label>

              {/* Option 2: Farm Gate Pickup */}
              <label
                onClick={() => setDeliveryType('pickup')}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  deliveryType === 'pickup'
                    ? 'border-forest-600 bg-forest-50/50 ring-2 ring-forest-500/20'
                    : 'border-cream-300 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-extrabold text-xs text-forest-900">Farm Gate Pickup</span>
                  <input
                    type="radio"
                    name="deliveryType"
                    checked={deliveryType === 'pickup'}
                    onChange={() => setDeliveryType('pickup')}
                    className="text-forest-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Collect harvest directly at farm gate. Meet the farmer!
                </p>
                <span className="mt-2 block text-xs font-bold text-leaf-600">
                  FREE (₹0 Fee)
                </span>
              </label>

              {/* Option 3: Group Locality Pool */}
              <label
                onClick={() => setDeliveryType('group_pool')}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                  deliveryType === 'group_pool'
                    ? 'border-forest-600 bg-forest-50/50 ring-2 ring-forest-500/20'
                    : 'border-cream-300 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-extrabold text-xs text-forest-900">Society Pool Dispatch</span>
                  <input
                    type="radio"
                    name="deliveryType"
                    checked={deliveryType === 'group_pool'}
                    onChange={() => setDeliveryType('group_pool')}
                    className="text-forest-600"
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  Dispatched with neighborhood cluster orders for zero waste.
                </p>
                <span className="mt-2 block text-xs font-bold text-leaf-600">
                  FREE + 15% Group Discount
                </span>
              </label>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft space-y-4">
            <h3 className="font-extrabold text-base text-forest-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-forest-600" />
              <span>Recipient & Delivery Address</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Recipient Name</label>
                <input
                  type="text"
                  required
                  value={shippingName}
                  onChange={(e) => setShippingName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  required
                  value={shippingPhone}
                  onChange={(e) => setShippingPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Street Address / Apartment</label>
                <textarea
                  rows="2"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pin Code</label>
                <input
                  type="text"
                  required
                  value={shippingPincode}
                  onChange={(e) => setShippingPincode(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs focus:ring-2 focus:ring-forest-500"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-soft space-y-4">
            <h3 className="font-extrabold text-base text-forest-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-forest-600" />
              <span>Choose Payment Method</span>
            </h3>

            <div className="space-y-2">
              <label
                onClick={() => setPaymentMethod('upi')}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer ${
                  paymentMethod === 'upi' ? 'border-forest-600 bg-forest-50/40' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-forest-700" />
                  <div>
                    <span className="font-extrabold text-xs text-forest-900 block">UPI Instant (GPay / PhonePe / Paytm / BHIM)</span>
                    <span className="text-[10px] text-slate-400">Zero transaction charges. Direct instant transfer.</span>
                  </div>
                </div>
                <input type="radio" name="paymentMethod" checked={paymentMethod === 'upi'} onChange={() => {}} />
              </label>

              <label
                onClick={() => setPaymentMethod('card')}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer ${
                  paymentMethod === 'card' ? 'border-forest-600 bg-forest-50/40' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-forest-700" />
                  <div>
                    <span className="font-extrabold text-xs text-forest-900 block">Credit / Debit Card / Net Banking</span>
                    <span className="text-[10px] text-slate-400">Visa, Mastercard, RuPay, Maestro accepted.</span>
                  </div>
                </div>
                <input type="radio" name="paymentMethod" checked={paymentMethod === 'card'} onChange={() => {}} />
              </label>

              <label
                onClick={() => setPaymentMethod('cod')}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer ${
                  paymentMethod === 'cod' ? 'border-forest-600 bg-forest-50/40' : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Building2 className="w-5 h-5 text-forest-700" />
                  <div>
                    <span className="font-extrabold text-xs text-forest-900 block">Cash On Delivery (Pay on Inspection)</span>
                    <span className="text-[10px] text-slate-400">Verify crop freshness at doorstep before payment.</span>
                  </div>
                </div>
                <input type="radio" name="paymentMethod" checked={paymentMethod === 'cod'} onChange={() => {}} />
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Summary Confirmation */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-cream-300 shadow-card space-y-5 sticky top-28">
            <h3 className="font-extrabold text-base text-forest-900 border-b border-cream-200 pb-3">
              Order Breakdown
            </h3>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex justify-between items-center text-xs">
                  <div className="truncate max-w-[180px]">
                    <span className="font-bold text-slate-800 block truncate">{product.title}</span>
                    <span className="text-[10px] text-slate-400">{quantity} {product.unit} × ₹{product.expected_price}</span>
                  </div>
                  <span className="font-extrabold text-forest-900">
                    ₹{Math.round(product.expected_price * quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-cream-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Produce Value:</span>
                <span className="font-bold">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery:</span>
                <span className="font-bold">
                  {deliveryFee === 0 ? <span className="text-leaf-600 font-bold">FREE</span> : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="pt-2 border-t border-cream-200 flex justify-between items-baseline text-sm font-extrabold">
                <span className="text-forest-900">Total Payable:</span>
                <span className="text-2xl text-forest-800">₹{Math.round(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
            >
              <Lock className="w-4 h-4" />
              <span>Confirm & Pay ₹{Math.round(grandTotal)}</span>
            </button>

            <p className="text-[11px] text-center text-slate-400">
              By confirming, direct payment is credited to the farmer's escrow upon verified delivery.
            </p>
          </div>
        </div>
      </form>

      {/* Mock Payment Gateway Dialog Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-cream-300 space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between border-b border-cream-200 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-forest-600 flex items-center justify-center text-white font-bold text-xs">
                  FD
                </div>
                <div>
                  <h4 className="font-extrabold text-forest-900 text-sm">FarmDirect Sandbox Payment</h4>
                  <p className="text-[10px] text-slate-400">SIH26033 Simulated Gateway</p>
                </div>
              </div>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded">
                Test Mode
              </span>
            </div>

            <div className="bg-forest-50 p-4 rounded-2xl border border-forest-200 space-y-1 text-center">
              <span className="text-xs text-forest-800 font-medium">Paying directly to Farmers</span>
              <p className="text-3xl font-extrabold text-forest-900">₹{Math.round(grandTotal)}</p>
              <span className="text-[10px] text-slate-500">Method: {paymentMethod.toUpperCase()}</span>
            </div>

            {paymentMethod === 'upi' && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">Simulated UPI Virtual ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-cream-300 text-xs bg-slate-50 font-mono"
                />
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                disabled={isProcessing}
                className="flex-1 py-3 rounded-xl border border-slate-300 font-bold text-xs text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSimulatePayment}
                disabled={isProcessing}
                className="flex-1 py-3 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-extrabold text-xs shadow flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>Authorize Payment</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
